import assert from 'node:assert/strict';
import { db } from './db.js';
import { isPrivateAddress, resolveSafePublicUrl } from './security/urlGuard.js';

const blockedAddresses = [
  '127.0.0.1',
  '10.0.0.1',
  '169.254.169.254',
  '::1',
  'fc00::1',
  'fe80::1',
  '::ffff:7f00:1',
  '::127.0.0.1'
];

for (const address of blockedAddresses) {
  assert.equal(isPrivateAddress(address), true, `blocked ${address}`);
}

await assert.rejects(resolveSafePublicUrl('http://[::ffff:7f00:1]/'), /private|reserved/i);
await assert.rejects(resolveSafePublicUrl('http://127.0.0.1/'), /private|reserved/i);
await assert.rejects(resolveSafePublicUrl('file:///etc/passwd'), /Only http and https/i);

const user = db.createUser({ email: `security_${Date.now()}@test.com`, passwordHash: 'unused', name: 'Security' });
const workspaceA = db.createWorkspace({ name: 'A', ownerId: user.id });
const workspaceB = db.createWorkspace({ name: 'B', ownerId: user.id });

const link = db.createLink({
  workspaceId: workspaceA.id,
  creatorId: user.id,
  targetUrl: 'https://example.com',
  slug: `security-link-${Date.now()}`
});
db.updateLink(link.id, {
  workspaceId: workspaceB.id,
  creatorId: 'attacker',
  id: 'changed',
  clicks: 999,
  createdAt: 'changed',
  title: 'Safe update'
});
const updatedLink = db.getLinkById(link.id);
assert.equal(updatedLink.workspaceId, workspaceA.id);
assert.equal(updatedLink.creatorId, user.id);
assert.equal(updatedLink.id, link.id);
assert.equal(updatedLink.clicks, 0);
assert.equal(updatedLink.title, 'Safe update');

db.updateWorkspace(workspaceA.id, {
  ownerId: 'attacker',
  id: 'changed',
  createdAt: 'changed',
  name: 'Safe workspace update'
});
const updatedWorkspace = db.getWorkspaceById(workspaceA.id);
assert.equal(updatedWorkspace.ownerId, user.id);
assert.equal(updatedWorkspace.id, workspaceA.id);
assert.equal(updatedWorkspace.name, 'Safe workspace update');

const hook = db.createWorkspaceWebhook({
  workspaceId: workspaceA.id,
  name: 'A hook',
  url: 'https://example.com/hook'
});
assert.equal(db.updateWorkspaceWebhook(workspaceB.id, hook.id, { name: 'Cross-workspace update' }), null);
assert.equal(db.deleteWorkspaceWebhook(workspaceB.id, hook.id), true);
assert.ok(db.getWorkspaceWebhooks(workspaceA.id).some((item) => item.id === hook.id));

console.log('Security regressions: all checks passed');
