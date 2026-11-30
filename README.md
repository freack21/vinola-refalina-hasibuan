# Vinola Refalina Hasibuan — Portfolio

Personal portfolio with a built-in CMS, live at [vinola.refandi.my.id](https://vinola.refandi.my.id/).

- **Site:** React 19 + Vite + Tailwind CSS 4, clean white design (Plus Jakarta Sans, indigo accent).
- **CMS:** `/admin`, edits every section of the site without touching code.
- **Backend:** a small Express server (`server.js`) that stores content in `data.json` and uploads in `public/images/`.

## Getting started

```bash
cp .env.example .env   # then set a strong ADMIN_PASSWORD
npm ci
npm run dev            # Vite on http://localhost:5173 + API on :3001
```

| Script | Purpose |
| --- | --- |
| `npm run dev` | Frontend and backend together, `/api` proxied to the backend |
| `npm run build` | Production build to `dist/` |
| `npm run lint` | Oxlint |
| `npm test` | Server tests and Coolify provisioner tests |
| `npm start` | Production server (serves `dist/` when it exists) |

### Environment variables (`.env`)

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3001` | Backend port |
| `ADMIN_PASSWORD` | `vinola123` in development only | Password for the CMS. Required when `NODE_ENV=production` |
| `DATA_DIR` | unset | Put `data.json`, uploads and backups in this folder (the Docker volume). Unset: `data.json` and `public/images/` in the repo |
| `HOST` | `0.0.0.0` | Bind address |
| `TRUST_PROXY` | `loopback, uniquelocal` | Proxies trusted for `X-Forwarded-*` |

## Using the CMS

1. Open `/admin` and sign in with `ADMIN_PASSWORD`. The browser keeps a session token for 12 hours (the password itself is never stored).
2. Pick a section on the left (on phones: the tabs at the top): Beranda, Tentang saya, Fokus karier, Pendidikan, Pengalaman, Keahlian, Pelatihan, Kontak.
3. Edit the fields. Every field has a short explanation underneath.
   - **Photos:** click or drag an image onto the box; it is uploaded and placed immediately. "Pakai URL" accepts an external link instead.
   - **Galleries:** add several photos at once, reorder with the arrows, remove with ×.
   - **Lists** (bullet points, courses, highlights): press Enter (Ctrl+Enter in multi-line points) to add the next line; reorder with the arrows.
   - **Experience / training / skills:** each item is a card. Open it to edit, use the arrows to change the order shown on the site, and the trash icon (with confirmation) to delete.
   - **Icons:** "Ganti ikon" opens a picker.
   - **About text:** select words and press **B** / *I* for bold or italic. Pasted text from Word/Docs is cleaned automatically.
   - **CV:** upload a new PDF in Beranda; the "Unduh CV" button uses it.
4. The top bar shows **Tersimpan** / **Belum disimpan**, and an orange dot marks every section with unsaved changes. Click **Simpan** (or press Ctrl+S). "Batalkan" reverts to the last saved version. Leaving the page with unsaved changes asks for confirmation.

Uploads accept JPG, PNG, WEBP, GIF, AVIF and PDF up to 10 MB.

## How content is served

- `data.json` is bundled into the site at build time, so the page renders instantly and still works if the API is down. The browser then loads the latest content from `GET /api/data`, which is what the CMS edits.
- The CMS saves through `POST /api/data` (session token required). The file is written atomically, so a crash never leaves it half-written.
- Uploaded files go to `public/images/` and are served by nginx at `/images/` (see [deploy.md](deploy.md)). They are **not** part of `dist/`, so back up `data.json` and `public/images/` together.

## API

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/data` | — | Portfolio content |
| `POST` | `/api/login` | — | `{ password }` → `{ token }`; 10 failed attempts per 15 min per IP |
| `GET` | `/api/session` | Bearer | Checks a token |
| `POST` | `/api/logout` | Bearer | Ends the session |
| `POST` | `/api/data` | Bearer | Saves content (validated) |
| `POST` | `/api/upload` | Bearer | Multipart field `file`; returns `{ url }` |

Sessions live in memory, so restarting the backend signs everyone out.

## Deployment

Production runs on the DIGISION Coolify instance (`Dockerfile` + `docker-compose.yml`, one Node container with content on a volume). CI deploys every green push to `main`. First-time setup on the server:

```bash
curl -fsSL https://raw.githubusercontent.com/freack21/vinola-refalina-hasibuan/main/deploy/coolify/setup.sh -o setup.sh
sudo bash setup.sh check
sudo bash setup.sh deploy --domain vinola.refandi.my.id
```

See [docs/deploy-coolify.md](docs/deploy-coolify.md) for DNS, the CMS password, moving existing content, backups and troubleshooting. [deploy.md](deploy.md) describes the older VPS setup with nginx and PM2, which still works (without `DATA_DIR`, content stays in `data.json` and `public/images/`).

`npm test` runs the server and Coolify provisioner tests.
