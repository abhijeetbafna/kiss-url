import test, { beforeEach } from 'node:test';
import assert from 'node:assert/strict';

class MemoryStorage {
  values = new Map();

  getItem(key) {
    return this.values.get(key) ?? null;
  }

  setItem(key, value) {
    this.values.set(key, String(value));
  }

  removeItem(key) {
    this.values.delete(key);
  }

  clear() {
    this.values.clear();
  }
}

const storage = new MemoryStorage();
globalThis.localStorage = storage;

const {
  createEncryptedBackup,
  decryptEncryptedBackup,
  restoreLocalBackup
} = await import('../src/services/backupService.js');

const PASS_PHRASE = 'correct horse battery staple';
const populateStorage = () => {
  storage.clear();
  storage.setItem('kissurl_links_v1', JSON.stringify([{ id: 'link-1', clicks: 4 }]));
  storage.setItem('kissurl_workspaces_v1', JSON.stringify([{ id: 'ws_personal' }]));
  storage.setItem('kissurl_active_workspace_id_v1', 'ws_personal');
  storage.setItem('kissurl_active_ws_v1', 'ws_personal');
  storage.setItem('kissurl_bio_pages_v1', JSON.stringify([]));
  storage.setItem('kissurl_bio_leads_v1', JSON.stringify([]));
  storage.setItem('kissurl_custom_domains_v1', JSON.stringify([]));
  storage.setItem('kissurl_error_branding_v1', JSON.stringify({}));
  storage.setItem('kissurl_workspace_pixels_v1', JSON.stringify({}));
  storage.setItem('kissurl_theme', 'dark');
};

beforeEach(populateStorage);

test('encrypts local data and excludes the auth token', async () => {
  storage.setItem('kissurl_auth_token_v1', 'private-token');
  const serializedBackup = await createEncryptedBackup(PASS_PHRASE);
  const snapshot = await decryptEncryptedBackup(serializedBackup, PASS_PHRASE);

  assert.equal(snapshot.kissurl_links_v1, JSON.stringify([{ id: 'link-1', clicks: 4 }]));
  assert.equal(Object.hasOwn(snapshot, 'kissurl_auth_token_v1'), false);
  assert.equal(serializedBackup.includes('private-token'), false);
});

test('rejects an incorrect passphrase and unsupported backup data', async () => {
  const serializedBackup = await createEncryptedBackup(PASS_PHRASE);

  await assert.rejects(
    decryptEncryptedBackup(serializedBackup, 'wrong passphrase value'),
    /Could not decrypt/
  );
  await assert.rejects(
    decryptEncryptedBackup('{"format":"unknown"}', PASS_PHRASE),
    /not supported/
  );
});

test('restores a snapshot over current data and clears authentication', async () => {
  const snapshot = await decryptEncryptedBackup(
    await createEncryptedBackup(PASS_PHRASE),
    PASS_PHRASE
  );
  storage.setItem('kissurl_links_v1', JSON.stringify([{ id: 'replacement', clicks: 0 }]));
  storage.setItem('kissurl_auth_token_v1', 'stale-token');

  restoreLocalBackup(snapshot);

  assert.equal(storage.getItem('kissurl_links_v1'), JSON.stringify([{ id: 'link-1', clicks: 4 }]));
  assert.equal(storage.getItem('kissurl_auth_token_v1'), null);
});

test('rejects malformed snapshots before changing local data', () => {
  const malformedSnapshot = {
    kissurl_links_v1: '[null]',
    kissurl_workspaces_v1: '[]',
    kissurl_active_workspace_id_v1: 'ws_personal',
    kissurl_active_ws_v1: 'ws_personal',
    kissurl_bio_pages_v1: '[]',
    kissurl_bio_leads_v1: '[]',
    kissurl_custom_domains_v1: '[]',
    kissurl_error_branding_v1: '{}',
    kissurl_workspace_pixels_v1: '{}',
    kissurl_theme: 'dark'
  };

  assert.throws(() => restoreLocalBackup(malformedSnapshot), /invalid data/);
  assert.equal(storage.getItem('kissurl_links_v1'), JSON.stringify([{ id: 'link-1', clicks: 4 }]));
});
