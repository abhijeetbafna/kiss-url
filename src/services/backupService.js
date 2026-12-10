import { initializeLocalStore } from './storageService.js';

const BACKUP_FORMAT = 'caturl-encrypted-backup';
const PAYLOAD_FORMAT = 'caturl-browser-data';
const BACKUP_VERSION = 1;
const KDF_ITERATIONS = 310000;
const MIN_PASSPHRASE_LENGTH = 12;
const AUTH_TOKEN_KEY = 'kissurl_auth_token_v1';
const BACKUP_KEYS = [
  'kissurl_links_v1',
  'kissurl_workspaces_v1',
  'kissurl_active_workspace_id_v1',
  'kissurl_active_ws_v1',
  'kissurl_bio_pages_v1',
  'kissurl_bio_leads_v1',
  'kissurl_custom_domains_v1',
  'kissurl_error_branding_v1',
  'kissurl_workspace_pixels_v1',
  'kissurl_theme'
];
const ARRAY_KEYS = new Set([
  'kissurl_links_v1',
  'kissurl_workspaces_v1',
  'kissurl_bio_pages_v1',
  'kissurl_bio_leads_v1',
  'kissurl_custom_domains_v1'
]);
const OBJECT_KEYS = new Set([
  'kissurl_error_branding_v1',
  'kissurl_workspace_pixels_v1'
]);
const encoder = new TextEncoder();
const decoder = new TextDecoder();

const getCrypto = () => {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Encrypted backups require a secure browser context, such as HTTPS or localhost.');
  }
  return globalThis.crypto;
};

const assertPassphrase = (passphrase) => {
  if (typeof passphrase !== 'string' || passphrase.length < MIN_PASSPHRASE_LENGTH) {
    throw new Error(`Use a passphrase with at least ${MIN_PASSPHRASE_LENGTH} characters.`);
  }
};

const encodeBase64 = (bytes) => {
  let binary = '';
  const chunkSize = 0x8000;
  for (let offset = 0; offset < bytes.length; offset += chunkSize) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + chunkSize));
  }
  return btoa(binary);
};

const decodeBase64 = (value) => {
  if (typeof value !== 'string' || !/^[A-Za-z0-9+/]+={0,2}$/.test(value)) {
    throw new Error('The encrypted backup file is invalid or damaged.');
  }

  const binary = atob(value);
  return Uint8Array.from(binary, character => character.charCodeAt(0));
};

const deriveKey = async (passphrase, salt, usage) => {
  const cryptoApi = getCrypto();
  const material = await cryptoApi.subtle.importKey(
    'raw',
    encoder.encode(passphrase),
    'PBKDF2',
    false,
    ['deriveKey']
  );
  return cryptoApi.subtle.deriveKey(
    { name: 'PBKDF2', salt, iterations: KDF_ITERATIONS, hash: 'SHA-256' },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    [usage]
  );
};

const validateSnapshot = (data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('The backup does not contain valid CatURL data.');
  }

  const keys = Object.keys(data);
  if (keys.length !== BACKUP_KEYS.length || BACKUP_KEYS.some(key => !Object.hasOwn(data, key))) {
    throw new Error('The backup is incomplete or was created by an unsupported version.');
  }

  for (const key of BACKUP_KEYS) {
    const value = data[key];
    if (value !== null && typeof value !== 'string') {
      throw new Error(`The backup contains invalid data for ${key}.`);
    }

    if (value === null || key === 'kissurl_theme') continue;

    if (ARRAY_KEYS.has(key) || OBJECT_KEYS.has(key)) {
      let parsed;
      try {
        parsed = JSON.parse(value);
      } catch {
        throw new Error(`The backup contains invalid data for ${key}.`);
      }

      if (ARRAY_KEYS.has(key) && !Array.isArray(parsed)) {
        throw new Error(`The backup contains invalid data for ${key}.`);
      }
      if (ARRAY_KEYS.has(key) && parsed.some(item => !item || typeof item !== 'object' || Array.isArray(item))) {
        throw new Error(`The backup contains invalid data for ${key}.`);
      }
      if (OBJECT_KEYS.has(key) && (!parsed || typeof parsed !== 'object' || Array.isArray(parsed))) {
        throw new Error(`The backup contains invalid data for ${key}.`);
      }
    }
  }

  for (const key of ['kissurl_active_workspace_id_v1', 'kissurl_active_ws_v1']) {
    if (data[key] !== null && !data[key].trim()) {
      throw new Error(`The backup contains invalid data for ${key}.`);
    }
  }

  if (data.kissurl_theme !== null && !['light', 'dark'].includes(data.kissurl_theme)) {
    throw new Error('The backup contains an unsupported theme setting.');
  }

  return data;
};

export const createEncryptedBackup = async (passphrase) => {
  assertPassphrase(passphrase);
  const cryptoApi = getCrypto();
  const data = Object.fromEntries(BACKUP_KEYS.map(key => [key, localStorage.getItem(key)]));
  validateSnapshot(data);

  const salt = cryptoApi.getRandomValues(new Uint8Array(16));
  const iv = cryptoApi.getRandomValues(new Uint8Array(12));
  const key = await deriveKey(passphrase, salt, 'encrypt');
  const payload = encoder.encode(JSON.stringify({
    format: PAYLOAD_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    data
  }));
  const ciphertext = await cryptoApi.subtle.encrypt({ name: 'AES-GCM', iv }, key, payload);

  return JSON.stringify({
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    cipher: 'AES-256-GCM',
    kdf: 'PBKDF2-SHA-256',
    iterations: KDF_ITERATIONS,
    salt: encodeBase64(salt),
    iv: encodeBase64(iv),
    ciphertext: encodeBase64(new Uint8Array(ciphertext))
  });
};

export const decryptEncryptedBackup = async (serializedBackup, passphrase) => {
  assertPassphrase(passphrase);
  const cryptoApi = getCrypto();
  let envelope;
  try {
    envelope = JSON.parse(serializedBackup);
  } catch {
    throw new Error('This is not a valid CatURL encrypted backup.');
  }

  if (
    envelope?.format !== BACKUP_FORMAT ||
    envelope.version !== BACKUP_VERSION ||
    envelope.cipher !== 'AES-256-GCM' ||
    envelope.kdf !== 'PBKDF2-SHA-256' ||
    envelope.iterations !== KDF_ITERATIONS
  ) {
    throw new Error('This backup format or version is not supported.');
  }

  let salt;
  let iv;
  let ciphertext;
  try {
    salt = decodeBase64(envelope.salt);
    iv = decodeBase64(envelope.iv);
    ciphertext = decodeBase64(envelope.ciphertext);
  } catch {
    throw new Error('The encrypted backup file is invalid or damaged.');
  }
  if (salt.length !== 16 || iv.length !== 12 || ciphertext.length < 16) {
    throw new Error('The encrypted backup file is invalid or damaged.');
  }

  let plaintext;
  try {
    const key = await deriveKey(passphrase, salt, 'decrypt');
    plaintext = await cryptoApi.subtle.decrypt({ name: 'AES-GCM', iv }, key, ciphertext);
  } catch {
    throw new Error('Could not decrypt the backup. Check the passphrase and file.');
  }

  let payload;
  try {
    payload = JSON.parse(decoder.decode(plaintext));
  } catch {
    throw new Error('The decrypted backup data is invalid.');
  }

  if (payload?.format !== PAYLOAD_FORMAT || payload.version !== BACKUP_VERSION) {
    throw new Error('The decrypted backup format or version is not supported.');
  }

  return validateSnapshot(payload.data);
};

export const restoreLocalBackup = (data) => {
  const snapshot = validateSnapshot(data);
  const previousValues = new Map(BACKUP_KEYS.map(key => [key, localStorage.getItem(key)]));
  const previousAuthToken = localStorage.getItem(AUTH_TOKEN_KEY);

  try {
    for (const key of BACKUP_KEYS) {
      const value = snapshot[key];
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    }
    localStorage.removeItem(AUTH_TOKEN_KEY);
    initializeLocalStore();
  } catch (error) {
    try {
      for (const [key, value] of previousValues) {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
      }
      if (previousAuthToken === null) localStorage.removeItem(AUTH_TOKEN_KEY);
      else localStorage.setItem(AUTH_TOKEN_KEY, previousAuthToken);
      initializeLocalStore();
    } catch (rollbackError) {
      throw new Error(`Restore failed and the previous browser data could not be fully recovered: ${rollbackError.message}`);
    }
    throw new Error(`Could not restore the backup: ${error.message}`);
  }
};
