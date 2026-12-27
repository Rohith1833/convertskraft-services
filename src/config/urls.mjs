import fs from 'node:fs';
import path from 'node:path';

const DEFAULT_SITE_URL = 'http://localhost:4322';
const DEFAULT_PORTFOLIO_URL = 'http://localhost:4321';

function readDotEnv() {
  const env = {};
  if (typeof process === 'undefined' || !process.versions?.node) {
    return env;
  }
  for (const filename of ['.env', '.env.local']) {
    const filePath = path.resolve(process.cwd(), filename);
    if (!fs.existsSync(filePath)) continue;
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);
    for (const raw of lines) {
      const line = raw.trim();
      if (!line || line.startsWith('#')) continue;
      const eqIdx = line.indexOf('=');
      if (eqIdx <= 0) continue;
      const key = line.slice(0, eqIdx).trim();
      let val = line.slice(eqIdx + 1).trim();
      if (
        (val.startsWith('"') && val.endsWith('"')) ||
        (val.startsWith("'") && val.endsWith("'"))
      ) {
        val = val.slice(1, -1);
      }
      env[key] = val;
    }
  }
  return env;
}

export function isLocalUrl(rawUrl) {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    return (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '0.0.0.0' ||
      host === '::1' ||
      host.endsWith('.localhost') ||
      rawUrl.toLowerCase().includes('localhost')
    );
  } catch {
    return true;
  }
}

function resolveEnvUrl(name, fallback) {
  const dotEnv = readDotEnv();
  const isCloudflarePages =
    process.env.CF_PAGES === '1' || process.env.CF_PAGES === 'true';
  const raw = (process.env[name] ?? dotEnv[name] ?? '').trim();

  if (isCloudflarePages) {
    if (!raw) {
      throw new Error(
        `[ConvertsKraft Services] Missing required environment variable ${name} for Cloudflare Pages build.`
      );
    }
    let parsed;
    try {
      parsed = new URL(raw);
    } catch {
      throw new Error(
        `[ConvertsKraft Services] Invalid URL in ${name} for Cloudflare Pages build: "${raw}".`
      );
    }
    if (isLocalUrl(parsed.href)) {
      throw new Error(
        `[ConvertsKraft Services] ${name} must not contain localhost in a Cloudflare Pages build (got "${raw}").`
      );
    }
    return parsed.href.replace(/\/$/, '');
  }

  const resolved = raw || fallback;
  return resolved.replace(/\/$/, '');
}

export const SITE_URL = resolveEnvUrl('PUBLIC_SITE_URL', DEFAULT_SITE_URL);
export const PORTFOLIO_URL = resolveEnvUrl('PUBLIC_PORTFOLIO_URL', DEFAULT_PORTFOLIO_URL);

export function getDisplayHost(url) {
  try {
    const parsed = new URL(url);
    if (isLocalUrl(parsed.href)) return null;
    return parsed.hostname;
  } catch {
    return null;
  }
}
