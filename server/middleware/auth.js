import crypto from 'node:crypto';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const resolveJwtSecret = () => {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET;
  if (process.env.NODE_ENV === 'production') {
    throw new Error('JWT_SECRET must be set when NODE_ENV=production');
  }
  // Dev fallback: random per process. Tokens are invalidated on restart.
  console.warn('[auth] JWT_SECRET not set; using a random per-process secret (dev only).');
  return crypto.randomBytes(48).toString('hex');
};

export const JWT_SECRET = resolveJwtSecret();

export const requireAuth = (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Unauthorized: Authentication token is required' });
  }

  const token = authHeader.split(' ')[1];
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    const user = db.getUserById(decoded.userId);
    if (!user) {
      return res.status(401).json({ error: 'Unauthorized: User account no longer exists' });
    }

    req.user = {
      id: user.id,
      email: user.email,
      name: user.name
    };
    next();
  } catch (err) {
    return res.status(401).json({ error: 'Unauthorized: Invalid or expired token' });
  }
};

export const requireWorkspaceAccess = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const workspaceId = req.params.workspaceId || req.headers['x-workspace-id'] || req.body?.workspaceId || req.query?.workspaceId;
  if (!workspaceId) {
    return res.status(400).json({ error: 'Missing workspaceId in request' });
  }

  const hasAccess = db.userHasWorkspaceAccess(req.user.id, workspaceId);
  if (!hasAccess) {
    return res.status(403).json({ error: 'Forbidden: You do not have permission to access this workspace' });
  }

  req.workspaceId = workspaceId;
  next();
};
