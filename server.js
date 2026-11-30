import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const PORT = process.env.PORT || 3001;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'vinola123';
const DATA_FILE = path.join(__dirname, 'data.json');
const UPLOAD_DIR = path.join(__dirname, 'public', 'images');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const MAX_UPLOAD_BYTES = 10 * 1024 * 1024;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const LOGIN_MAX_ATTEMPTS = 10;
const REQUIRED_SECTIONS = ['hero', 'about', 'education', 'experience', 'skills', 'training', 'contact'];
// Images for the site, plus PDF so the CV can be replaced from the CMS.
const UPLOAD_TYPES = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'image/avif': '.avif',
  'application/pdf': '.pdf',
};

if (!process.env.ADMIN_PASSWORD) {
  console.warn('ADMIN_PASSWORD is not set; using the default password. Set it in .env before going live.');
}

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const app = express();
// nginx runs on the same host and forwards the client IP (used by the login rate limit).
app.set('trust proxy', 'loopback');
app.use(express.json({ limit: '1mb' }));

/* ---------- Auth: short-lived session tokens instead of sending the password on every request ---------- */

const sessions = new Map(); // token -> expiresAt
const loginAttempts = new Map(); // ip -> { count, resetAt }

const passwordMatches = (input) => {
  const a = crypto.createHash('sha256').update(String(input ?? '')).digest();
  const b = crypto.createHash('sha256').update(ADMIN_PASSWORD).digest();
  return crypto.timingSafeEqual(a, b);
};

const tokenFrom = (req) => {
  const header = req.get('authorization') || '';
  return header.startsWith('Bearer ') ? header.slice(7) : null;
};

const requireAuth = (req, res, next) => {
  const token = tokenFrom(req);
  const expiresAt = token && sessions.get(token);
  if (!expiresAt || expiresAt < Date.now()) {
    if (token) sessions.delete(token);
    return res.status(401).json({ error: 'Sesi berakhir. Silakan masuk lagi.' });
  }
  next();
};

app.post('/api/login', (req, res) => {
  const now = Date.now();
  const entry = loginAttempts.get(req.ip);
  const attempts = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + LOGIN_WINDOW_MS };
  if (attempts.count >= LOGIN_MAX_ATTEMPTS) {
    return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
  }
  if (!passwordMatches(req.body?.password)) {
    attempts.count += 1;
    loginAttempts.set(req.ip, attempts);
    return res.status(401).json({ error: 'Password salah.' });
  }
  loginAttempts.delete(req.ip);
  for (const [token, expiresAt] of sessions) if (expiresAt < now) sessions.delete(token);
  const token = crypto.randomBytes(32).toString('base64url');
  sessions.set(token, now + SESSION_TTL_MS);
  res.json({ token, expiresAt: now + SESSION_TTL_MS });
});

app.get('/api/session', requireAuth, (req, res) => res.json({ ok: true }));

app.post('/api/logout', (req, res) => {
  const token = tokenFrom(req);
  if (token) sessions.delete(token);
  res.json({ ok: true });
});

/* ---------- Portfolio data ---------- */

app.get('/api/data', (req, res) => {
  try {
    res.set('Cache-Control', 'no-store');
    res.json(JSON.parse(fs.readFileSync(DATA_FILE, 'utf8')));
  } catch (error) {
    console.error('Error reading data:', error);
    res.status(500).json({ error: 'Gagal membaca data.' });
  }
});

const validateData = (data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Format data tidak valid.';
  const missing = REQUIRED_SECTIONS.filter((key) => !(key in data));
  if (missing.length) return `Bagian berikut hilang: ${missing.join(', ')}.`;
  for (const key of ['experience', 'training']) {
    if (!Array.isArray(data[key])) return `Bagian "${key}" harus berupa daftar.`;
  }
  return null;
};

app.post('/api/data', requireAuth, (req, res) => {
  const problem = validateData(req.body);
  if (problem) return res.status(400).json({ error: problem });
  try {
    // Write to a temp file first so a crash mid-write can never leave a half-written data.json.
    const tmp = `${DATA_FILE}.${process.pid}.tmp`;
    fs.writeFileSync(tmp, JSON.stringify(req.body, null, 2), 'utf8');
    fs.renameSync(tmp, DATA_FILE);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving data:', error);
    res.status(500).json({ error: 'Gagal menyimpan data.' });
  }
});

/* ---------- File upload (served by nginx from public/images) ---------- */

const upload = multer({
  storage: multer.diskStorage({
    destination: UPLOAD_DIR,
    filename: (req, file, cb) => {
      const prefix = file.mimetype === 'application/pdf' ? 'file' : 'img';
      cb(null, `${prefix}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${UPLOAD_TYPES[file.mimetype]}`);
    },
  }),
  limits: { fileSize: MAX_UPLOAD_BYTES, files: 1 },
  fileFilter: (req, file, cb) => cb(null, Boolean(UPLOAD_TYPES[file.mimetype])),
});

app.post('/api/upload', requireAuth, (req, res) => {
  upload.single('file')(req, res, (err) => {
    if (err?.code === 'LIMIT_FILE_SIZE') return res.status(413).json({ error: 'Ukuran file maksimal 10 MB.' });
    if (err) {
      console.error('Error uploading file:', err);
      return res.status(500).json({ error: 'Gagal mengunggah file.' });
    }
    if (!req.file) return res.status(400).json({ error: 'Pilih file JPG, PNG, WEBP, GIF, AVIF, atau PDF.' });
    res.json({ success: true, url: `/images/${req.file.filename}` });
  });
});

app.listen(PORT, () => {
  console.log(`Backend server running on http://localhost:${PORT}`);
});
