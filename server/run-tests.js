import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'kissurl-tests-'));
const dbFile = path.join(tempDir, 'kissurl.db.json');
fs.writeFileSync(dbFile, JSON.stringify({
  users: [],
  workspaces: [],
  workspace_members: [],
  links: [],
  clicks: [],
  bio_pages: [],
  bio_leads: [],
  custom_domains: [],
  error_branding: [],
  pixels: [],
  webhooks: []
}, null, 2));

const suites = [
  'server/test_isolation.js',
  'server/test_e2e.js',
  'server/test_security.js'
];

let failed = false;
for (const suite of suites) {
  const result = spawnSync(process.execPath, [suite], {
    cwd: process.cwd(),
    env: { ...process.env, KISSURL_DB_FILE: dbFile },
    stdio: 'inherit'
  });
  if (result.status !== 0) failed = true;
}

fs.rmSync(tempDir, { recursive: true, force: true });
if (failed) process.exit(1);
