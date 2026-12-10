import test from 'node:test';
import assert from 'node:assert/strict';

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
  removeItem: (key) => storage.delete(key)
};

const { auditUrlSafety } = await import('../src/services/storageService.js');

test('describes a basic URL heuristic review without claiming verification', () => {
  const result = auditUrlSafety('https://example.com');

  assert.equal(result.status, 'safe');
  assert.equal(result.label, 'No obvious warning patterns found');
  assert.ok(result.checks.some(({ label, detail }) => label === 'Hostname format' && detail.includes('DNS was not queried')));
  assert.ok(result.checks.some(({ label }) => label === 'HTTPS URL scheme'));
});

test('flags missing, insecure, and listed keyword patterns for review', () => {
  const empty = auditUrlSafety('');
  const insecure = auditUrlSafety('http://example.com');
  const suspicious = auditUrlSafety('https://example.com/login-verification');

  assert.equal(empty.status, 'warning');
  assert.equal(insecure.status, 'warning');
  assert.equal(suspicious.status, 'warning');
  assert.ok(suspicious.checks.some(({ label }) => label.includes('Listed keyword pattern')));
});
