import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { rateLimit } from 'express-rate-limit';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { db } from './db.js';
import { requireAuth, requireWorkspaceAccess, JWT_SECRET } from './middleware/auth.js';
import { safeFetch } from './security/urlGuard.js';

// Demo login is only available outside production unless explicitly enabled.
const DEMO_LOGIN_ENABLED = process.env.ENABLE_DEMO_LOGIN === 'true' ||
  (process.env.ENABLE_DEMO_LOGIN !== 'false' && process.env.NODE_ENV !== 'production');

const app = express();
const PORT = process.env.PORT || 5189;

const allowedOrigin = process.env.CORS_ORIGIN;
app.use(helmet());
app.use(cors(allowedOrigin ? { origin: allowedOrigin } : undefined));
app.use(express.json({ limit: '1mb' }));

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false
});

app.use(['/api/auth/login', '/api/auth/register', '/api/auth/demo'], authLimiter);

// Seed initial default demo data if needed
const seedInitialDataIfNeeded = () => {
  let demoUser = db.getUserByEmail('demo@kissurl.dev');
  const salt = bcrypt.genSaltSync(10);
  const demoPasswordHash = bcrypt.hashSync('demo1234', salt);

  if (!demoUser) {
    demoUser = db.createUser({
      email: 'demo@kissurl.dev',
      passwordHash: demoPasswordHash,
      name: 'Alex Rivera'
    });

    const wsPersonal = db.createWorkspace({
      name: 'Personal Space',
      ownerId: demoUser.id,
      icon: 'user',
      color: '#6366f1',
      description: 'Default personal projects and short links'
    });

    const wsMarketing = db.createWorkspace({
      name: 'Growth & Marketing',
      ownerId: demoUser.id,
      icon: 'rocket',
      color: '#10b981',
      description: 'Campaign, social media, and ad tracking links'
    });

    // Add initial links
    db.createLink({
      workspaceId: wsPersonal.id,
      creatorId: demoUser.id,
      slug: 'docs',
      domain: 'kiss.url',
      targetUrl: 'https://developer.mozilla.org',
      title: 'Developer Documentation',
      tags: ['Docs', 'Resources']
    });

    db.createLink({
      workspaceId: wsMarketing.id,
      creatorId: demoUser.id,
      slug: 'promo-2026',
      domain: 'kiss.url',
      targetUrl: 'https://kissurl.dev',
      title: 'Summer Launch Campaign',
      tags: ['Marketing', 'Promo']
    });

    // Add initial bio page
    db.saveBioPage({
      workspaceId: wsPersonal.id,
      handle: 'alexdev',
      name: 'Alex Rivera',
      tagline: 'Staff Product Engineer & Design Architect',
      bio: 'Building high-performance web applications and minimal design systems.',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=400&auto=format&fit=crop&q=80',
      theme: 'minimal',
      socials: {
        twitter: 'alexrivera_dev',
        linkedin: 'alexrivera',
        website: 'https://alexrivera.dev',
        email: 'alex@example.com'
      },
      links: [
        { id: 'bl_1', type: 'link', title: 'Developer Tools & Libraries', subtitle: 'Explore high-performance web utilities', url: 'https://developer.mozilla.org', highlight: true },
        { id: 'bl_2', type: 'newsletter', title: 'Design Engineering Digest', subtitle: 'Read by 12,000+ front-end developers', url: '' }
      ]
    });
  } else {
    // Ensure password hash matches
    demoUser.passwordHash = demoPasswordHash;
    db.save();
  }
};

seedInitialDataIfNeeded();

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), version: '2.0.0' });
});

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

// Register
app.post('/api/auth/register', (req, res) => {
  const { email, password, name } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const existing = db.getUserByEmail(email);
  if (existing) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }

  const salt = bcrypt.genSaltSync(10);
  const passwordHash = bcrypt.hashSync(password, salt);

  const newUser = db.createUser({ email, passwordHash, name });

  // First-time user flow: create default workspace server-side
  const defaultWs = db.createWorkspace({
    name: 'Personal Space',
    ownerId: newUser.id,
    icon: 'user',
    color: '#6366f1',
    description: 'Personal projects and short links'
  });

  const token = jwt.sign({ userId: newUser.id, email: newUser.email }, JWT_SECRET, { expiresIn: '30d' });

  return res.status(201).json({
    user: { id: newUser.id, email: newUser.email, name: newUser.name },
    token,
    workspaces: [defaultWs],
    activeWorkspaceId: defaultWs.id
  });
});

// 1-Click Demo Login Route (Guaranteed Instant Setup & Access)
app.post('/api/auth/demo', (req, res) => {
  if (!DEMO_LOGIN_ENABLED) {
    return res.status(404).json({ error: 'Not found' });
  }
  seedInitialDataIfNeeded();
  let demoUser = db.getUserByEmail('demo@kissurl.dev');
  if (!demoUser) {
    const salt = bcrypt.genSaltSync(10);
    const demoPasswordHash = bcrypt.hashSync('demo1234', salt);
    demoUser = db.createUser({
      email: 'demo@kissurl.dev',
      passwordHash: demoPasswordHash,
      name: 'Alex Rivera'
    });
  }

  let workspaces = db.getWorkspacesForUser(demoUser.id);
  if (workspaces.length === 0) {
    const wsPersonal = db.createWorkspace({
      name: 'Personal Space',
      ownerId: demoUser.id,
      icon: 'user',
      color: '#6366f1',
      description: 'Default personal projects and short links'
    });
    workspaces = [wsPersonal];
  }

  const token = jwt.sign({ userId: demoUser.id, email: demoUser.email }, JWT_SECRET, { expiresIn: '30d' });

  return res.json({
    user: { id: demoUser.id, email: demoUser.email, name: demoUser.name },
    token,
    workspaces,
    activeWorkspaceId: workspaces[0].id
  });
});

// Login
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  // If attempting demo login, ensure demo account is initialized
  if (email === 'demo@kissurl.dev') {
    seedInitialDataIfNeeded();
  }

  const user = db.getUserByEmail(email);
  if (!user) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  const isValid = bcrypt.compareSync(password, user.passwordHash);
  if (!isValid) {
    return res.status(401).json({ error: 'Invalid email or password' });
  }

  let workspaces = db.getWorkspacesForUser(user.id);
  // If user has no workspaces, create default
  if (workspaces.length === 0) {
    const defaultWs = db.createWorkspace({
      name: 'Personal Space',
      ownerId: user.id,
      icon: 'user',
      color: '#6366f1'
    });
    workspaces = [defaultWs];
  }

  const token = jwt.sign({ userId: user.id, email: user.email }, JWT_SECRET, { expiresIn: '30d' });

  return res.json({
    user: { id: user.id, email: user.email, name: user.name },
    token,
    workspaces,
    activeWorkspaceId: workspaces[0].id
  });
});

// Current User (Me)
app.get('/api/auth/me', requireAuth, (req, res) => {
  let workspaces = db.getWorkspacesForUser(req.user.id);
  if (workspaces.length === 0) {
    const defaultWs = db.createWorkspace({
      name: 'Personal Space',
      ownerId: req.user.id,
      icon: 'user',
      color: '#6366f1'
    });
    workspaces = [defaultWs];
  }

  return res.json({
    user: req.user,
    workspaces,
    activeWorkspaceId: workspaces[0].id
  });
});

// ==========================================
// 2. WORKSPACE MANAGEMENT ROUTES
// ==========================================

// List user's workspaces
app.get('/api/workspaces', requireAuth, (req, res) => {
  const workspaces = db.getWorkspacesForUser(req.user.id);
  return res.json(workspaces);
});

// Create workspace
app.post('/api/workspaces', requireAuth, (req, res) => {
  const { name, icon, color, description } = req.body;
  if (!name || !name.trim()) {
    return res.status(400).json({ error: 'Workspace name is required' });
  }

  const created = db.createWorkspace({
    name,
    ownerId: req.user.id,
    icon: icon || '📁',
    color: color || '#3b82f6',
    description: description || ''
  });

  return res.status(201).json(created);
});

// Get single workspace details
app.get('/api/workspaces/:workspaceId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const ws = db.getWorkspaceById(req.params.workspaceId);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });
  return res.json(ws);
});

// Update workspace
app.patch('/api/workspaces/:workspaceId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const ws = db.getWorkspaceById(req.params.workspaceId);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });
  if (ws.ownerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the workspace owner can update workspace details' });
  }

  const allowed = ['name', 'icon', 'color', 'description'];
  const updates = Object.fromEntries(allowed.filter((key) => Object.hasOwn(req.body, key)).map((key) => [key, req.body[key]]));
  const updated = db.updateWorkspace(req.params.workspaceId, updates);
  return res.json(updated);
});

// Delete workspace
app.delete('/api/workspaces/:workspaceId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const ws = db.getWorkspaceById(req.params.workspaceId);
  if (!ws) return res.status(404).json({ error: 'Workspace not found' });
  if (ws.ownerId !== req.user.id) {
    return res.status(403).json({ error: 'Only the workspace owner can delete this workspace' });
  }

  const userWorkspaces = db.getWorkspacesForUser(req.user.id);
  if (userWorkspaces.length <= 1) {
    return res.status(400).json({ error: 'Cannot delete your only workspace' });
  }

  db.deleteWorkspace(req.params.workspaceId);
  return res.json({ success: true, message: 'Workspace deleted' });
});

// ==========================================
// 3. WORKSPACE LINKS ROUTES (DATA ISOLATED)
// ==========================================

// Get links for workspace
app.get('/api/workspaces/:workspaceId/links', requireAuth, requireWorkspaceAccess, (req, res) => {
  const links = db.getLinksByWorkspace(req.params.workspaceId);
  return res.json(links);
});

// Create link in workspace
app.post('/api/workspaces/:workspaceId/links', requireAuth, requireWorkspaceAccess, (req, res) => {
  const { targetUrl, slug, domain, title, tags, socialOg, routing, protection, splitTesting, geoRouting, pixels } = req.body;
  if (!targetUrl) {
    return res.status(400).json({ error: 'Target URL is required' });
  }

  let finalSlug = slug ? slug.trim().toLowerCase() : Math.random().toString(36).substring(2, 8);
  const existingLink = db.getLinkBySlug(finalSlug);
  if (existingLink) {
    finalSlug = `${finalSlug}-${Math.floor(100 + Math.random() * 900)}`;
  }

  const newLink = db.createLink({
    workspaceId: req.params.workspaceId,
    creatorId: req.user.id,
    targetUrl: targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`,
    slug: finalSlug,
    domain: domain || 'kiss.url',
    title: title || targetUrl,
    tags: tags || [],
    socialOg,
    routing,
    protection,
    splitTesting,
    geoRouting,
    pixels
  });

  return res.status(201).json(newLink);
});

// Update link
app.patch('/api/workspaces/:workspaceId/links/:linkId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const link = db.getLinkById(req.params.linkId);
  if (!link || link.workspaceId !== req.params.workspaceId) {
    return res.status(404).json({ error: 'Link not found in this workspace' });
  }

  const allowed = ['targetUrl', 'slug', 'domain', 'title', 'tags', 'socialOg', 'routing', 'protection', 'splitTesting', 'geoRouting', 'pixels'];
  const updates = Object.fromEntries(allowed.filter((key) => Object.hasOwn(req.body, key)).map((key) => [key, req.body[key]]));
  const updated = db.updateLink(req.params.linkId, updates);
  return res.json(updated);
});

// Delete link
app.delete('/api/workspaces/:workspaceId/links/:linkId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const link = db.getLinkById(req.params.linkId);
  if (!link || link.workspaceId !== req.params.workspaceId) {
    return res.status(404).json({ error: 'Link not found in this workspace' });
  }

  db.deleteLink(req.params.linkId);
  return res.json({ success: true });
});

// Workspace Analytics
app.get('/api/workspaces/:workspaceId/analytics', requireAuth, requireWorkspaceAccess, (req, res) => {
  const analytics = db.getAnalyticsForWorkspace(req.params.workspaceId);
  return res.json(analytics);
});

// Link specific analytics
app.get('/api/workspaces/:workspaceId/links/:linkId/analytics', requireAuth, requireWorkspaceAccess, (req, res) => {
  const link = db.getLinkById(req.params.linkId);
  if (!link || link.workspaceId !== req.params.workspaceId) {
    return res.status(404).json({ error: 'Link not found in this workspace' });
  }

  const analytics = db.getAnalyticsForLink(req.params.linkId);
  return res.json(analytics);
});

// ==========================================
// 4. WORKSPACE BIO & DOMAINS ROUTES
// ==========================================

// Bio pages for workspace
app.get('/api/workspaces/:workspaceId/bio', requireAuth, requireWorkspaceAccess, (req, res) => {
  const pages = db.getBioPagesByWorkspace(req.params.workspaceId);
  return res.json(pages);
});

// Save bio page
app.post('/api/workspaces/:workspaceId/bio', requireAuth, requireWorkspaceAccess, (req, res) => {
  const allowed = ['handle', 'name', 'tagline', 'bio', 'avatarUrl', 'theme', 'socials', 'links'];
  const pageData = Object.fromEntries(allowed.filter((key) => Object.hasOwn(req.body, key)).map((key) => [key, req.body[key]]));
  const page = db.saveBioPage({ ...pageData, workspaceId: req.params.workspaceId });
  return res.json(page);
});

// Bio leads
app.get('/api/workspaces/:workspaceId/bio/leads', requireAuth, requireWorkspaceAccess, (req, res) => {
  const { handle } = req.query;
  const leads = db.getBioLeads(handle);
  return res.json(leads);
});

// Custom Domains
app.get('/api/workspaces/:workspaceId/domains', requireAuth, requireWorkspaceAccess, (req, res) => {
  const domains = db.getCustomDomains(req.params.workspaceId);
  return res.json(domains);
});

app.post('/api/workspaces/:workspaceId/domains', requireAuth, requireWorkspaceAccess, (req, res) => {
  const { domain } = req.body;
  if (!domain) return res.status(400).json({ error: 'Domain is required' });
  const created = db.addCustomDomain({ workspaceId: req.params.workspaceId, domain });
  return res.status(201).json(created);
});

app.delete('/api/workspaces/:workspaceId/domains/:domainId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const domain = db.getCustomDomainById(req.params.domainId);
  if (!domain || domain.workspaceId !== req.params.workspaceId) {
    return res.status(404).json({ error: 'Domain not found in this workspace' });
  }
  db.deleteCustomDomain(req.params.domainId);
  return res.json({ success: true });
});

// Error Branding
app.get('/api/workspaces/:workspaceId/error-branding', (req, res) => {
  const branding = db.getErrorBranding(req.params.workspaceId);
  return res.json(branding);
});

app.post('/api/workspaces/:workspaceId/error-branding', requireAuth, requireWorkspaceAccess, (req, res) => {
  const branding = db.saveErrorBranding(req.params.workspaceId, req.body);
  return res.json(branding);
});

// Workspace Pixels & Retargeting Tags
app.get('/api/workspaces/:workspaceId/pixels', requireAuth, requireWorkspaceAccess, (req, res) => {
  const pixels = db.getWorkspacePixels(req.params.workspaceId);
  return res.json(pixels);
});

app.post('/api/workspaces/:workspaceId/pixels', requireAuth, requireWorkspaceAccess, (req, res) => {
  const pixels = db.saveWorkspacePixels(req.params.workspaceId, req.body);
  return res.json(pixels);
});

// ==========================================
// 4. WEBHOOKS & AUTOMATIONS
// ==========================================

app.get('/api/workspaces/:workspaceId/webhooks', requireAuth, requireWorkspaceAccess, (req, res) => {
  const webhooks = db.getWorkspaceWebhooks(req.params.workspaceId);
  return res.json(webhooks);
});

app.post('/api/workspaces/:workspaceId/webhooks', requireAuth, requireWorkspaceAccess, (req, res) => {
  const { name, url, events, secret } = req.body;
  if (!url) return res.status(400).json({ error: 'Webhook URL is required' });
  const hook = db.createWorkspaceWebhook({
    workspaceId: req.params.workspaceId,
    name,
    url,
    events,
    secret
  });
  return res.status(201).json(hook);
});

app.patch('/api/workspaces/:workspaceId/webhooks/:webhookId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const hook = db.getWorkspaceWebhooks(req.params.workspaceId).find((item) => item.id === req.params.webhookId);
  if (!hook) return res.status(404).json({ error: 'Webhook not found in this workspace' });
  const allowed = ['name', 'url', 'events', 'active'];
  const updates = Object.fromEntries(allowed.filter((key) => Object.hasOwn(req.body, key)).map((key) => [key, req.body[key]]));
  const updated = db.updateWorkspaceWebhook(req.params.workspaceId, req.params.webhookId, updates);
  if (!updated) return res.status(404).json({ error: 'Webhook not found' });
  return res.json(updated);
});

app.delete('/api/workspaces/:workspaceId/webhooks/:webhookId', requireAuth, requireWorkspaceAccess, (req, res) => {
  const hook = db.getWorkspaceWebhooks(req.params.workspaceId).find((item) => item.id === req.params.webhookId);
  if (!hook) return res.status(404).json({ error: 'Webhook not found in this workspace' });
  db.deleteWorkspaceWebhook(req.params.workspaceId, req.params.webhookId);
  return res.json({ success: true });
});

// Test webhook dispatch
app.post('/api/workspaces/:workspaceId/webhooks/:webhookId/test', requireAuth, requireWorkspaceAccess, async (req, res) => {
  const webhooks = db.getWorkspaceWebhooks(req.params.workspaceId);
  const hook = webhooks.find(w => w.id === req.params.webhookId);
  if (!hook) return res.status(404).json({ error: 'Webhook not found' });

  const testPayload = {
    event: 'test.ping',
    timestamp: new Date().toISOString(),
    workspaceId: req.params.workspaceId,
    data: {
      message: '⚡ KissURL Webhook Delivery Test Successful',
      webhookId: hook.id,
      webhookName: hook.name,
      sampleClick: {
        slug: 'demo-launch',
        device: 'Desktop',
        country: 'US',
        timestamp: new Date().toISOString()
      }
    }
  };

  try {
    const response = await safeFetch(hook.url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'KissURL-Webhook-Agent/2.0',
        'X-KissURL-Event': 'test.ping'
      },
      redirect: 'manual',
      body: JSON.stringify(testPayload),
      signal: AbortSignal.timeout(4000)
    }).catch(err => ({ ok: false, status: 500, statusText: err.message }));

    const success = response.ok || (response.status >= 200 && response.status < 300);
    db.recordWebhookDelivery(hook.id, success);
    return res.json({
      success,
      status: response.status || 200,
      payload: testPayload
    });
  } catch (err) {
    db.recordWebhookDelivery(hook.id, false);
    return res.json({
      success: false,
      error: err.message,
      payload: testPayload
    });
  }
});

// ==========================================
// 5. DESTINATION HEALTH SENTINEL
// ==========================================

app.post('/api/links/health-check', requireAuth, async (req, res) => {
  const { url } = req.body;
  if (!url) return res.status(400).json({ error: 'URL is required' });

  const start = Date.now();
  try {
    const candidate = url.startsWith('http') ? url : `https://${url}`;
    const fetchOpts = { redirect: 'manual', headers: { 'User-Agent': 'KissURL-Sentinel/2.0' }, signal: AbortSignal.timeout(5000) };
    const response = await safeFetch(candidate, { ...fetchOpts, method: 'HEAD' }).catch(async () => {
      // Fallback to GET
      return await safeFetch(candidate, { ...fetchOpts, method: 'GET' });
    });

    const latencyMs = Date.now() - start;
    const isHealthy = response.status >= 200 && response.status < 400;

    return res.json({
      url: candidate,
      status: response.status,
      statusText: response.statusText,
      latencyMs,
      isHealthy,
      isHttps: candidate.startsWith('https://'),
      checkedAt: new Date().toISOString()
    });
  } catch (err) {
    const latencyMs = Date.now() - start;
    return res.json({
      url,
      status: 0,
      statusText: err.message || 'Connection failed / unreachable',
      latencyMs,
      isHealthy: false,
      isHttps: url.startsWith('https://'),
      checkedAt: new Date().toISOString()
    });
  }
});

// ==========================================
// 6. PUBLIC REDIRECT & RESOLUTION ROUTES
// ==========================================

// Public link resolution
app.get('/api/public/resolve/:slug', (req, res) => {
  const slug = req.params.slug;
  const link = db.getLinkBySlug(slug);
  if (!link) {
    const defaultBranding = db.getErrorBranding('default');
    return res.status(404).json({ error: 'not_found', branding: defaultBranding });
  }

  // Parse client properties
  const userAgent = req.headers['user-agent'] || '';
  const referrer = req.headers['referer'] || req.headers['referrer'] || 'direct';

  let device = 'Desktop';
  if (/iPhone|iPad|iPod/i.test(userAgent)) device = 'iOS';
  else if (/Android/i.test(userAgent)) device = 'Android';
  else if (/Macintosh|Mac OS X/i.test(userAgent)) device = 'macOS';
  else if (/Windows/i.test(userAgent)) device = 'Windows';

  const country = req.headers['cf-ipcountry'] || req.headers['x-country-code'] || 'US';

  // Smart dynamic destination resolution
  const { targetUrl: resolvedTargetUrl, ruleApplied } = db.resolveDynamicDestination(link, { device, country });

  // Record click
  const clickEvent = db.recordClick({
    linkId: link.id,
    workspaceId: link.workspaceId,
    referrer,
    device,
    country,
    userAgent
  });

  // Async Webhook Dispatch (non-blocking)
  const webhooks = db.getWorkspaceWebhooks(link.workspaceId).filter(w => w.active);
  if (webhooks.length > 0) {
    const payload = {
      event: 'click.created',
      timestamp: new Date().toISOString(),
      workspaceId: link.workspaceId,
      link: {
        id: link.id,
        slug: link.slug,
        targetUrl: link.targetUrl,
        resolvedUrl: resolvedTargetUrl,
        ruleApplied
      },
      click: clickEvent
    };

    webhooks.forEach(hook => {
          safeFetch(hook.url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'User-Agent': 'KissURL-Webhook-Agent/2.0',
            'X-KissURL-Event': 'click.created'
          },
          body: JSON.stringify(payload),
          signal: AbortSignal.timeout(3000)
        }).then(r => {
          db.recordWebhookDelivery(hook.id, r.ok);
        }).catch(() => {
          db.recordWebhookDelivery(hook.id, false);
        });
    });
  }

  const errorBranding = db.getErrorBranding(link.workspaceId);
  const workspacePixels = db.getWorkspacePixels(link.workspaceId);
  return res.json({
    link,
    resolvedTargetUrl: resolvedTargetUrl || link.targetUrl,
    ruleApplied,
    errorBranding,
    workspacePixels
  });
});

// Public Bio page
app.get('/api/public/bio/:handle', (req, res) => {
  const handle = req.params.handle;
  const page = db.getBioPageByHandle(handle);
  if (!page) {
    return res.status(404).json({ error: 'Bio page not found' });
  }
  db.recordBioView(handle);
  return res.json(page);
});

// Public Bio Lead subscription
app.post('/api/public/bio/:handle/leads', (req, res) => {
  const { email } = req.body;
  if (!email || !email.includes('@')) {
    return res.status(400).json({ error: 'Valid email is required' });
  }
  const page = db.getBioPageByHandle(req.params.handle);
  const lead = db.recordBioLead({
    workspaceId: page ? page.workspaceId : 'unknown',
    handle: req.params.handle,
    email
  });
  return res.status(201).json(lead);
});

app.listen(PORT, () => {
  console.log(`⚡ KissURL Backend API Server running on port ${PORT}`);
});
