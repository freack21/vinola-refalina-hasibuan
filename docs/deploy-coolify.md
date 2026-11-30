# Deploying with Docker and Coolify

The portfolio and its CMS run on the shared DIGISION [Coolify](https://coolify.io) instance at `https://coolify.digision.dev`. Coolify builds the app from GitHub with Docker, serves it behind its Traefik proxy with HTTPS, and redeploys it when CI passes.

**What gets deployed:** the `main` branch of `https://github.com/freack21/vinola-refalina-hasibuan`, built by the Coolify **Docker Compose** build pack from `/docker-compose.yml`, as the application `vinola-refalina-hasibuan` in project **DIGISION-DEV** (environment `production`).

One container (`app`, port **3001**) runs `server.js`, which serves the built site, the CMS at `/admin`, the API under `/api` and uploaded files under `/images`. Everything the CMS changes lives on the named volume **`vinola-data`** mounted at `/app/data`:

```
/app/data/data.json   all site content (seeded from the repository's data.json on first start)
/app/data/images/     photos and PDFs uploaded through the CMS
/app/data/backups/    daily copies of data.json (14 kept)
```

| Step | Who | Time |
| --- | --- | --- |
| 1. Check the server | `setup.sh check` | 1 min |
| 2. Point the domain at the server | you, in Cloudflare | 2 min |
| 3. Create a Coolify API token | you, in Coolify | 2 min |
| 4. Create and deploy the app | `setup.sh deploy` | 3–5 min |
| 5. Move existing content (once) | you, on the server | 5 min |
| 6. Deploy automatically after CI passes | you, in GitHub | 3 min |

## 1. Check the server

```bash
curl -fsSL https://raw.githubusercontent.com/freack21/vinola-refalina-hasibuan/main/deploy/coolify/setup.sh -o setup.sh
sudo bash setup.sh check
```

The check is read-only: OS, CPU/RAM/disk, ports 80/443/8000/6001/6002 (owned by Coolify's proxy once it is installed) and the firewall. Coolify is already installed on the DIGISION server, so `setup.sh install` only prints "already installed".

## 2. Point the domain at the server

In Cloudflare, set the record for `vinola.refandi.my.id`:

| Type | Name | Value | Proxy |
| --- | --- | --- | --- |
| `A` | `vinola` | the Coolify server's public IP | Proxied (orange cloud) |

SSL/TLS mode **Full (strict)**. If Let's Encrypt fails on the first deploy, switch the record to **DNS only** (grey cloud), deploy, then turn the proxy back on.

The canonical and Open Graph URLs in `index.html` and `public/sitemap.xml` point to `https://vinola.refandi.my.id/`; update them if the domain changes.

## 3. Create a Coolify API token

In `https://coolify.digision.dev`:

1. **Settings → Advanced → API**: API access **Enabled**. Leave *Allowed IPs* empty, or include the `coolify` Docker network that `setup.sh` reports in a 403 error.
2. **Keys & Tokens → API tokens**: create a token named `setup` with the **root** permission and copy it.

Type the token only into the hidden prompt of `setup.sh`, never into a chat, an issue or a file in Git.

## 4. Create and deploy the app

```bash
sudo bash setup.sh deploy --domain vinola.refandi.my.id
```

The script asks for the Coolify API token (input hidden), then:

1. checks that the domain points to the server or is proxied by Cloudflare;
2. downloads `deploy/coolify/provision.mjs` pinned to the current commit of `main` and runs it in a throwaway `node:22-alpine` container;
3. creates the application in **DIGISION-DEV** (an existing app is reused, never moved);
4. **generates the CMS password** (`ADMIN_PASSWORD`) the first time and prints it once — store it in a password manager. Later runs keep the stored password;
5. schedules the daily backup task `backup-data` (03:00, `node scripts/backup-data.js --keep 14`, container `app`);
6. sets branch `main`, compose file `/docker-compose.yml` and the domain `https://<domain>:3001` on the `app` service (`:3001` is the container port; visitors use plain `https://<domain>`);
7. deploys and waits for the build. On a brand-new app whose compose file Coolify has not loaded yet, it deploys once to load it, then attaches the domain and deploys again.

The token and domain are saved to `/etc/vinola-portfolio/coolify.env` (root-only), so later runs are just `sudo bash setup.sh deploy`.

| Option | Purpose |
| --- | --- |
| `--domain <host>` | Site domain. Without it the first run asks; empty gives a temporary `sslip.io` domain |
| `--set-password` | Choose a new CMS password (asked twice, hidden). Takes effect after the redeploy the script runs |
| `--branch <name>` | Deploy another branch (default `main`) |
| `--project <name>` | Coolify project for a **new** app (default `DIGISION-DEV`) |
| `--mirror` | Build from `mirror.gcr.io` when Docker Hub answers `429 Too Many Requests` |
| `--reset` | Forget the saved token and domain |
| `--yes` | Skip confirmations |

Check the result:

```bash
curl -fsS https://vinola.refandi.my.id/healthz
```

Then open `https://vinola.refandi.my.id/admin` and sign in with the printed password.

## 5. Move existing content (once)

On first start the volume is seeded with the `data.json` from the repository. If the old VPS deployment has newer content or uploaded photos, copy them into the volume once. On the old server:

```bash
cd /var/www/vinola-refalina-hasibuan && tar czf ~/vinola-content.tgz data.json public/images
```

Copy `vinola-content.tgz` to the Coolify server. There, find the container: Coolify names it `app-<application uuid>-…`, and `setup.sh deploy` prints the uuid in the webhook URL (`…deploy?uuid=<uuid>…`):

```bash
CONTAINER=$(docker ps --format '{{.Names}}' | grep '^app-<application uuid>' | head -n1); echo "$CONTAINER"
```

Then copy the content into the volume:

```bash
mkdir -p /tmp/vinola && tar xzf vinola-content.tgz -C /tmp/vinola
docker cp /tmp/vinola/data.json "$CONTAINER":/app/data/data.json
docker cp /tmp/vinola/public/images/. "$CONTAINER":/app/data/images/
docker exec -u 0 "$CONTAINER" chown -R node:node /app/data
```

No restart is needed: the site reads `data.json` on every request.

## 6. Deploy automatically after CI passes

`.github/workflows/ci.yml` runs on every push and pull request: lint, server and provisioner tests, the Vite build, `bash -n` + `shellcheck` for `setup.sh`, then a Docker build and a container smoke test (health, site, CMS route, API, login, non-root user, refusing to start without a password). For pushes to **`main`**, the `deploy` job then calls the Coolify webhook.

1. Coolify → **Keys & Tokens → API tokens**: create a token with only the **deploy** permission.
2. GitHub → repository **Settings → Secrets and variables → Actions**:
   - `COOLIFY_DEPLOY_WEBHOOK`: `https://coolify.digision.dev/api/v1/deploy?uuid=<uuid printed by setup.sh>&force=false`
   - `COOLIFY_TOKEN`: the deploy-only token.
3. Keep Coolify's own auto-deploy on push **off**, otherwise each push is deployed twice.

Without the secrets the deploy job is skipped with a notice.

## Runtime details

| Item | Value |
| --- | --- |
| Compose service | `app` (Node 22 Alpine, user `node`, uid 1000) |
| Container port | `3001` |
| Health check | `GET /healthz` → `{"ok":true}` when `data.json` is readable and the upload folder is writable |
| Volume | `vinola-data` → `/app/data` (content, uploads, backups) |
| Replicas | **One.** CMS sessions and the login rate limit live in memory |
| Login | 12 h session tokens; 10 failed attempts per 15 min per visitor (`CF-Connecting-IP` is trusted only from Cloudflare's IP ranges) |

### Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `ADMIN_PASSWORD` | generated by `setup.sh` | CMS password. The server refuses to start in production without it |
| `NODE_IMAGE` | `node:22-alpine` | Base image; `mirror.gcr.io/library/node:22-alpine` on Docker Hub rate limits |
| `TRUST_PROXY` | `loopback, uniquelocal` | Proxies trusted for `X-Forwarded-*` (Traefik on the Docker network) |

## Day-to-day operations

| Task | How |
| --- | --- |
| Edit content | `https://vinola.refandi.my.id/admin` |
| Update the code | Push to `main`; CI deploys when green |
| Change the CMS password | `sudo bash setup.sh deploy --set-password` |
| Logs | Application → **Logs** (runtime) or **Deployments** (build) |
| Run a backup now | Application → **Terminal** → `node scripts/backup-data.js` |
| Restore a backup | Terminal: `cp /app/data/backups/<file>.json /app/data/data.json` |
| Copy everything off the server | `docker cp <container>:/app/data ./vinola-data-backup` |

Deleting the application's volumes in Coolify deletes all content and uploads.

## Troubleshooting

| Symptom | Fix |
| --- | --- |
| `setup.sh deploy`: `403 … API access must be Enabled` | Enable API access; empty *Allowed IPs* or add the `coolify` Docker network shown in the error; use a **root** token |
| `setup.sh deploy`: `401` | Token mistyped or deleted. Create a new one and run with `--reset` |
| Container restarts, log says `ADMIN_PASSWORD must be set in production` | The env var is missing in Coolify. Run `sudo bash setup.sh deploy --set-password` |
| Lost the CMS password | `sudo bash setup.sh deploy --set-password` |
| Traefik `404 page not found` | The domain must be `https://<domain>:3001` on the `app` service; re-run `setup.sh deploy --domain <domain>` |
| `waiting for Coolify to load /docker-compose.yml`, then `running a first deployment` | Normal on a new app; the script handles it. If the first deployment fails, its log in **Deployments** shows why |
| Build fails with `429 Too Many Requests` | `sudo bash setup.sh deploy --mirror` |
| HTTPS error / redirect loop | Cloudflare SSL/TLS **Full (strict)**; grey cloud for the first certificate if issuance fails |
| Uploads fail with "Ukuran file maksimal 10 MB" | Expected limit; compress the image |
| CI deploy: `Could not resolve host` | `COOLIFY_DEPLOY_WEBHOOK` must start with `https://coolify.digision.dev/` |
