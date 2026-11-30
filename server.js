import express from 'express';
import fs from 'fs';
import net from 'net';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';

dotenv.config({ quiet: true });

const ROOT = path.dirname(fileURLToPath(import.meta.url));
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

// https://www.cloudflare.com/ips/ — CF-Connecting-IP is only trusted from these addresses.
const CLOUDFLARE_RANGES = [
  '173.245.48.0/20', '103.21.244.0/22', '103.22.200.0/22', '103.31.4.0/22', '141.101.64.0/18', '108.162.192.0/18',
  '190.93.240.0/20', '188.114.96.0/20', '197.234.240.0/22', '198.41.128.0/17', '162.158.0.0/15', '104.16.0.0/13',
  '104.24.0.0/14', '172.64.0.0/13', '131.0.72.0/22', '2400:cb00::/32', '2606:4700::/32', '2803:f800::/32',
  '2405:b500::/32', '2405:8100::/32', '2a06:98c0::/29', '2c0f:f248::/32',
];
const cloudflare = new net.BlockList();
for (const range of CLOUDFLARE_RANGES) {
  const [address, prefix] = range.split('/');
  cloudflare.addSubnet(address, Number(prefix), address.includes(':') ? 'ipv6' : 'ipv4');
}

/** Where content lives. With DATA_DIR (Docker volume) everything persistent sits in one directory. */
export const resolvePaths = (env = process.env) => {
  if (env.DATA_DIR) {
    const dataDir = path.resolve(env.DATA_DIR);
    return { dataFile: path.join(dataDir, 'data.json'), uploadDir: path.join(dataDir, 'images'), dataDir };
  }
  return { dataFile: path.join(ROOT, 'data.json'), uploadDir: path.join(ROOT, 'public', 'images'), dataDir: ROOT };
};

const writeJsonAtomic = (file, value) => {
  // Write to a temp file first so a crash mid-write can never leave a half-written file.
  const tmp = `${file}.${process.pid}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(value, null, 2), 'utf8');
  fs.renameSync(tmp, file);
};

export const validateData = (data) => {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'Format data tidak valid.';
  const missing = REQUIRED_SECTIONS.filter((key) => !(key in data));
  if (missing.length) return `Bagian berikut hilang: ${missing.join(', ')}.`;
  for (const key of ['experience', 'training']) {
    if (!Array.isArray(data[key])) return `Bagian "${key}" harus berupa daftar.`;
  }
  return null;
};

/**
 * @param {object} options
 * @param {string} options.adminPassword
 * @param {string} options.dataFile     data.json the CMS edits
 * @param {string} options.uploadDir    where uploads are stored (served at /images)
 * @param {string} [options.seedFile]   copied to dataFile when it does not exist yet
 * @param {string} [options.distDir]    built site to serve (skipped when it has no index.html)
 * @param {string|boolean} [options.trustProxy]
 */
export const createApp = ({ adminPassword, dataFile, uploadDir, seedFile, distDir, trustProxy = 'loopback, uniquelocal' }) => {
  if (!adminPassword) throw new Error('adminPassword is required');
  fs.mkdirSync(uploadDir, { recursive: true });
  fs.mkdirSync(path.dirname(dataFile), { recursive: true });
  if (!fs.existsSync(dataFile) && seedFile && fs.existsSync(seedFile)) {
    fs.copyFileSync(seedFile, dataFile);
    console.log(`Seeded ${dataFile} from ${seedFile}`);
  }

  const app = express();
  app.disable('x-powered-by');
  // Requests arrive through a reverse proxy (nginx on the host, or Traefik on the Docker network).
  app.set('trust proxy', trustProxy);
  app.use(express.json({ limit: '1mb' }));

  // Behind Cloudflare, req.ip is a Cloudflare edge; use the visitor's IP it reports instead.
  const clientIp = (req) => {
    const peer = String(req.ip || '').replace(/^::ffff:/, '');
    const cf = req.get('cf-connecting-ip');
    const fromCloudflare = net.isIP(peer) && cloudflare.check(peer, net.isIPv6(peer) ? 'ipv6' : 'ipv4');
    return fromCloudflare && net.isIP(cf) ? cf : req.ip;
  };

  /* ---------- Auth: short-lived session tokens instead of sending the password on every request ---------- */

  const sessions = new Map(); // token -> expiresAt
  const loginAttempts = new Map(); // ip -> { count, resetAt }
  const expected = crypto.createHash('sha256').update(adminPassword).digest();
  const passwordMatches = (input) => crypto.timingSafeEqual(crypto.createHash('sha256').update(String(input ?? '')).digest(), expected);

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

  app.get('/healthz', (req, res) => {
    try {
      JSON.parse(fs.readFileSync(dataFile, 'utf8'));
      fs.accessSync(uploadDir, fs.constants.W_OK);
      res.set('Cache-Control', 'no-store').json({ ok: true });
    } catch (error) {
      res.status(503).json({ ok: false, error: error.message });
    }
  });

  app.post('/api/login', (req, res) => {
    const ip = clientIp(req);
    const now = Date.now();
    const entry = loginAttempts.get(ip);
    const attempts = entry && entry.resetAt > now ? entry : { count: 0, resetAt: now + LOGIN_WINDOW_MS };
    if (attempts.count >= LOGIN_MAX_ATTEMPTS) {
      return res.status(429).json({ error: 'Terlalu banyak percobaan. Coba lagi dalam 15 menit.' });
    }
    if (!passwordMatches(req.body?.password)) {
      attempts.count += 1;
      loginAttempts.set(ip, attempts);
      return res.status(401).json({ error: 'Password salah.' });
    }
    loginAttempts.delete(ip);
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
      res.json(JSON.parse(fs.readFileSync(dataFile, 'utf8')));
    } catch (error) {
      console.error('Error reading data:', error);
      res.status(500).json({ error: 'Gagal membaca data.' });
    }
  });

  app.post('/api/data', requireAuth, (req, res) => {
    const problem = validateData(req.body);
    if (problem) return res.status(400).json({ error: problem });
    try {
      writeJsonAtomic(dataFile, req.body);
      res.json({ success: true });
    } catch (error) {
      console.error('Error saving data:', error);
      res.status(500).json({ error: 'Gagal menyimpan data.' });
    }
  });

  /* ---------- File upload (served at /images) ---------- */

  const upload = multer({
    storage: multer.diskStorage({
      destination: uploadDir,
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

  app.use('/api', (req, res) => res.status(404).json({ error: 'Not found' }));

  /* ---------- Built site (Docker / single-process deploys; nginx serves it on the VPS setup) ---------- */

  const indexHtml = distDir && path.join(distDir, 'index.html');
  if (indexHtml && fs.existsSync(indexHtml)) {
    // Uploaded files first, then the images that ship with the site.
    app.use('/images', express.static(uploadDir, { maxAge: '7d', index: false }));
    app.use(
      express.static(distDir, {
        index: false,
        setHeaders: (res, file) => {
          if (file.includes(`${path.sep}assets${path.sep}`)) res.set('Cache-Control', 'public, max-age=31536000, immutable');
        },
      }),
    );
    // SPA fallback: client-side routes such as /admin are served by index.html.
    app.use((req, res, next) => {
      if (req.method !== 'GET' && req.method !== 'HEAD') return next();
      if (path.extname(req.path)) return res.status(404).end();
      res.set('Cache-Control', 'no-cache').sendFile(indexHtml);
    });
  }

  return app;
};

const main = () => {
  const production = process.env.NODE_ENV === 'production';
  let adminPassword = process.env.ADMIN_PASSWORD;
  if (!adminPassword) {
    if (production) {
      console.error('ADMIN_PASSWORD must be set in production.');
      process.exit(1);
    }
    adminPassword = 'vinola123';
    console.warn('ADMIN_PASSWORD is not set; using the development default.');
  }

  const { dataFile, uploadDir } = resolvePaths();
  const app = createApp({
    adminPassword,
    dataFile,
    uploadDir,
    seedFile: path.join(ROOT, 'data.json'),
    distDir: process.env.SERVE_STATIC === '0' ? null : path.join(ROOT, 'dist'),
    trustProxy: process.env.TRUST_PROXY || 'loopback, uniquelocal',
  });

  const port = Number(process.env.PORT) || 3001;
  const host = process.env.HOST || '0.0.0.0';
  const server = app.listen(port, host, () => console.log(`Server running on http://${host}:${port} (data: ${dataFile})`));

  const shutdown = (signal) => {
    console.log(`${signal} received, shutting down`);
    server.close(() => process.exit(0));
    setTimeout(() => process.exit(0), 5000).unref();
  };
  process.on('SIGTERM', shutdown);
  process.on('SIGINT', shutdown);
};

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
