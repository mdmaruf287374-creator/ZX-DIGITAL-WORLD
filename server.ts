import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const PORT = 3000;
const DATA_DIR = path.resolve(process.cwd(), 'data');
const ADMIN_AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const SITE_OVERRIDES_FILE = path.resolve(DATA_DIR, 'site-overrides.json');
const SESSION_SECRET = process.env.ADMIN_SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 1000 * 60 * 60 * 12;

interface StoredAdminHash {
  email: string;
  salt: string;
  hash: string;
  claimedAt: string;
}

export interface SkillOverrideData {
  skillId: string;
  titleBn: string;
  subtitleBn?: string;
  appName: string;
  launchUrl?: string;
  downloadUrl?: string;
  stepVideoIds?: Record<string, string>;
}

export interface SiteConfigPayload {
  announcementBn: string;
  skillOverrides: Record<string, SkillOverrideData>;
  updatedAt: string;
}

function getConfiguredAdminEmail(): string {
  return (process.env.ADMIN_EMAIL || 'hassankhan333871@gmail.com').trim().toLowerCase();
}

function ensureDataDir(): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function safeReadJson<T>(targetPath: string, fallback: T): T {
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    return fallback;
  }
  try {
    if (!fs.existsSync(resolved)) return fallback;
    return JSON.parse(fs.readFileSync(resolved, 'utf8')) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(targetPath: string, payload: unknown): void {
  ensureDataDir();
  const resolved = path.resolve(targetPath);
  if (!resolved.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  fs.writeFileSync(resolved, JSON.stringify(payload, null, 2), 'utf8');
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

function issueAdminToken(email: string): string {
  const payload = Buffer.from(
    JSON.stringify({ email, exp: Date.now() + TOKEN_TTL_MS }),
    'utf8',
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function verifyAdminToken(token: string): { email: string } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payload, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(payload)
    .digest('base64url');
  if (!constantTimeMatch(sig, expectedSig)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8')) as {
      email?: string;
      exp?: number;
    };
    if (!parsed.email || !parsed.exp || parsed.exp < Date.now()) return null;
    if (parsed.email.toLowerCase() !== getConfiguredAdminEmail()) return null;
    return { email: parsed.email.toLowerCase() };
  } catch {
    return null;
  }
}

function sanitizeHttpUrl(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const trimmed = raw.trim().slice(0, 300);
  if (!trimmed) return undefined;
  try {
    const u = new URL(trimmed);
    if (u.protocol === 'https:' || u.protocol === 'http:') {
      return u.toString();
    }
  } catch {
    return undefined;
  }
  return undefined;
}

function sanitizeSiteConfigInput(body: unknown): SiteConfigPayload {
  const input = (body && typeof body === 'object' ? body : {}) as Record<string, unknown>;
  const announcementBn =
    typeof input.announcementBn === 'string' ? input.announcementBn.trim().slice(0, 240) : '';

  const rawOverrides =
    input.skillOverrides && typeof input.skillOverrides === 'object'
      ? (input.skillOverrides as Record<string, unknown>)
      : {};

  const skillOverrides: Record<string, SkillOverrideData> = {};
  for (const [skillId, val] of Object.entries(rawOverrides).slice(0, 50)) {
    if (!/^[a-zA-Z0-9_-]{1,64}$/.test(skillId) || !val || typeof val !== 'object') continue;
    const item = val as Record<string, unknown>;
    const titleBn = typeof item.titleBn === 'string' ? item.titleBn.trim().slice(0, 140) : '';
    const appName = typeof item.appName === 'string' ? item.appName.trim().slice(0, 100) : '';
    if (!titleBn || !appName) continue;

    const cleanStepVideos: Record<string, string> = {};
    if (item.stepVideoIds && typeof item.stepVideoIds === 'object') {
      for (const [k, vid] of Object.entries(item.stepVideoIds as Record<string, unknown>)) {
        if (/^[1-4]$/.test(k) && typeof vid === 'string' && /^[a-zA-Z0-9_-]{11}$/.test(vid.trim())) {
          cleanStepVideos[k] = vid.trim();
        }
      }
    }

    skillOverrides[skillId] = {
      skillId,
      titleBn,
      subtitleBn:
        typeof item.subtitleBn === 'string' ? item.subtitleBn.trim().slice(0, 240) : undefined,
      appName,
      launchUrl: sanitizeHttpUrl(item.launchUrl),
      downloadUrl: sanitizeHttpUrl(item.downloadUrl),
      stepVideoIds: cleanStepVideos,
    };
  }

  return {
    announcementBn,
    skillOverrides,
    updatedAt: new Date().toISOString(),
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '256kb' }));

  const defaultSiteConfig: SiteConfigPayload = {
    announcementBn: '',
    skillOverrides: {},
    updatedAt: new Date().toISOString(),
  };

  app.get('/api/admin/status', (_req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const stored = safeReadJson<StoredAdminHash | null>(ADMIN_AUTH_FILE, null);
    res.json({
      configured: Boolean(envPass),
      claimed: Boolean(stored?.hash),
      adminEmail: getConfiguredAdminEmail(),
    });
  });

  app.post('/api/admin/setup', (req, res) => {
    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    const existing = safeReadJson<StoredAdminHash | null>(ADMIN_AUTH_FILE, null);
    if (envPass || existing?.hash) {
      res.status(409).json({ error: 'Admin credential is already configured.' });
      return;
    }

    const body = req.body as { email?: unknown; password?: unknown };
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const expectedEmail = getConfiguredAdminEmail();

    if (email !== expectedEmail) {
      res.status(403).json({ error: 'Only the authorized admin Gmail can access this panel.' });
      return;
    }
    if (password.length < 6 || password.length > 128) {
      res.status(400).json({ error: 'Password must be 6 to 128 characters.' });
      return;
    }

    const { salt, hash } = hashPassword(password);
    safeWriteJson(ADMIN_AUTH_FILE, {
      email: expectedEmail,
      salt,
      hash,
      claimedAt: new Date().toISOString(),
    });

    const token = issueAdminToken(expectedEmail);
    res.json({ token, adminEmail: expectedEmail });
  });

  app.post('/api/admin/login', (req, res) => {
    const body = req.body as { email?: unknown; password?: unknown };
    const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
    const password = typeof body?.password === 'string' ? body.password : '';
    const expectedEmail = getConfiguredAdminEmail();

    if (email !== expectedEmail) {
      res.status(403).json({ error: 'শুধুমাত্র অনুমোদিত অ্যাডমিন জিমেইল দিয়েই প্রবেশ করা যাবে।' });
      return;
    }

    const envPass = (process.env.ADMIN_PASSCODE || '').trim();
    if (envPass) {
      if (!constantTimeMatch(password, envPass)) {
        res.status(401).json({ error: 'ভুল পাসওয়ার্ড দেওয়া হয়েছে।' });
        return;
      }
      res.json({ token: issueAdminToken(expectedEmail), adminEmail: expectedEmail });
      return;
    }

    const stored = safeReadJson<StoredAdminHash | null>(ADMIN_AUTH_FILE, null);
    if (!stored?.hash || !stored?.salt) {
      res.status(428).json({ error: 'Admin passcode is not set up yet.' });
      return;
    }

    const attempt = hashPassword(password, stored.salt);
    if (!constantTimeMatch(attempt.hash, stored.hash)) {
      res.status(401).json({ error: 'ভুল পাসওয়ার্ড দেওয়া হয়েছে।' });
      return;
    }

    res.json({ token: issueAdminToken(expectedEmail), adminEmail: expectedEmail });
  });

  app.get('/api/admin/verify', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyAdminToken(token) : null;
    if (!verified) {
      res.status(401).json({ isAdmin: false });
      return;
    }
    res.json({ isAdmin: true, email: verified.email });
  });

  app.get('/api/site-config', (_req, res) => {
    const data = safeReadJson<SiteConfigPayload>(SITE_OVERRIDES_FILE, defaultSiteConfig);
    res.json(data);
  });

  app.put('/api/admin/site-config', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
    const verified = token ? verifyAdminToken(token) : null;
    if (!verified) {
      res.status(401).json({ error: 'Unauthorized admin request.' });
      return;
    }

    const clean = sanitizeSiteConfigInput(req.body);
    safeWriteJson(SITE_OVERRIDES_FILE, clean);
    res.json(clean);
  });

  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

void startServer();
