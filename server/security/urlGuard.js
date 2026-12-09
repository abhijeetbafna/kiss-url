import dns from 'node:dns/promises';
import net from 'node:net';
import ipaddr from 'ipaddr.js';
import { Agent } from 'undici';

const ipv4CompatibleAddress = (address) => {
  if (address.kind() !== 'ipv6' || typeof address.parts !== 'function') return null;
  const parts = address.parts();
  if (parts.slice(0, 6).some((part) => part !== 0)) return null;
  return ipaddr.parse([
    (parts[6] >> 8) & 0xff,
    parts[6] & 0xff,
    (parts[7] >> 8) & 0xff,
    parts[7] & 0xff
  ].join('.'));
};

export const isPrivateAddress = (ip) => {
  try {
    const address = ipaddr.parse(ip);
    let normalized = address;

    if (address.kind() === 'ipv6') {
      if (address.isIPv4MappedAddress()) normalized = address.toIPv4Address();
      else {
        const compatible = ipv4CompatibleAddress(address);
        if (compatible) normalized = compatible;
      }
    }

    if (normalized.kind() === 'ipv4') {
      const octets = normalized.octets();
      return normalized.range() !== 'unicast' ||
        octets[0] === 0 ||
        octets[0] >= 224 ||
        (octets[0] === 192 && octets[1] === 0 && octets[2] === 0);
    }

    const range = normalized.range();
    return range !== 'unicast';
  } catch {
    return true;
  }
};

// Returns the normalized http(s) URL if it is safe to fetch server-side, else throws.
export const resolveSafePublicUrl = async (rawUrl) => {
  let parsed;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('Invalid URL');
  }
  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    throw new Error('Only http and https URLs are allowed');
  }
  if (parsed.username || parsed.password) {
    throw new Error('URLs with embedded credentials are not allowed');
  }

  const hostname = parsed.hostname.replace(/^\[|\]$/g, '');
  let addresses;
  if (net.isIP(hostname)) {
    addresses = [{ address: hostname, family: net.isIPv6(hostname) ? 6 : 4 }];
  } else {
    addresses = await dns.lookup(hostname, { all: true, verbatim: true });
  }

  if (addresses.length === 0 || addresses.some((a) => isPrivateAddress(a.address))) {
    throw new Error('Target resolves to a private or reserved address');
  }

  return { url: parsed.toString(), addresses };
};

export const assertSafePublicUrl = async (rawUrl) => {
  const resolved = await resolveSafePublicUrl(rawUrl);
  return resolved.url;
};

export const safeFetch = async (rawUrl, options = {}) => {
  const resolved = await resolveSafePublicUrl(rawUrl);
  const pinned = resolved.addresses[0];
  const dispatcher = new Agent({
    connect: {
      lookup(hostname, lookupOptions, callback) {
        if (lookupOptions && lookupOptions.all) {
          callback(null, [{ address: pinned.address, family: pinned.family }]);
        } else {
          callback(null, pinned.address, pinned.family);
        }
      }
    }
  });

  return fetch(resolved.url, {
    ...options,
    redirect: 'manual',
    dispatcher
  });
};
