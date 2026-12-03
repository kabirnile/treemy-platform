# Treemy Platform (`treemy.online`)

A 100% standalone, self-hosted, closed monochrome microblogging and vertical video platform powered by the AT Protocol stack — rebranded exclusively as **Treemy** (`online.treemy.app`).

---

## Architecture Overview

- **Pure Monochrome Design System (`#000000` / `#FFFFFF`):** High-contrast obsidian OLED Dark theme (`#000000`) default across web, splash HTML, and Android/iOS apps with crisp Light mode (`#FFFFFF`) inversion and zero third-party blue accents.
- **Closed Standalone Network:** Locked strictly to `pds.treemy.online`, `bsky.treemy.online`, `plc.treemy.online`, `ozone.treemy.online`, `video.treemy.online`, and `palomar.treemy.online`. Hosting provider pickers, CAPTCHA blockers, mandatory email gates, email 2FA prompts, external telemetry (Sentry, GrowthBook, Bitdrift, Geo workers), and federation are completely disabled.
- **Vertical Video Shorts (`/shorts`):** Chat/DMs (`Messages`, `chat.bsky.*`) have been completely removed and replaced with a dedicated vertical **Shorts** feed tab streaming read-only HLS reels with local AsyncStorage Like and Save persistence and a built-in Caddy fallback proxy (`/api/shorts-feed`).
- **Single-File Production Deployment:** Everything — Postgres database init SQL, Caddy Let's Encrypt reverse proxy, Hairpin NAT container DNS aliases, CORS headers, and Google Play compliance legal pages — is self-contained inside [`deploy/docker-compose.yml`](deploy/docker-compose.yml).

---

## Repository Structure

```
.
├── .github/workflows/
│   ├── build-docker.yml       # Builds & pushes ghcr.io/kabirnile/treemy-social-app:latest
│   └── build-android.yml      # Compiles signed Android APK & Play Store AAB on GitHub runners
├── deploy/
│   ├── docker-compose.yml     # Single standalone production stack (PostgreSQL, Redis, OpenSearch, PLC, PDS, Relay, Bsync, Bsky, Palomar, Ozone, Video, Jetstream, Caddy, Treemy Web)
│   ├── .env.example           # Documented secrets & domain config template
│   └── aws-quickstart.sh      # One-shot AWS Ubuntu EC2 bootstrapper + key generator
├── legal-pages/
│   ├── privacy.html           # https://treemy.online/privacy
│   ├── terms.html             # https://treemy.online/terms
│   ├── delete-account.html    # https://treemy.online/delete-account
│   └── support.html           # https://treemy.online/support
└── social-app/                # Rebranded Treemy Web, Go SPA server (bskyweb), and React Native / Expo Android client
```

---

## Quick Start: AWS Ubuntu EC2 + Cloudflare DNS

### 1. Cloudflare DNS Records
Point the following **A** records to your EC2 public IPv4 address (set SSL/TLS mode in Cloudflare to **Full (strict)**):
- `@` (`treemy.online`), `www`
- `plc`, `pds`, `bsky`, `api`, `relay`, `ozone`, `palomar`, `video`, `jetstream`, `embed`

### 2. Provision EC2 Node (Ubuntu 24.04 LTS, 8 GB+ RAM recommended)
Open security group ports **80/tcp**, **443/tcp**, and **443/udp**.

Option A — **One-line Quickstart Script**:
```bash
mkdir -p ~/treemy && cd ~/treemy
curl -fsSLO https://raw.githubusercontent.com/kabirnile/treemy-platform/main/deploy/docker-compose.yml
curl -fsSLO https://raw.githubusercontent.com/kabirnile/treemy-platform/main/deploy/aws-quickstart.sh
chmod +x aws-quickstart.sh && ./aws-quickstart.sh
```

Option B — **Manual Single-File Deploy (`docker-compose.yml` + `.env`)**:
```bash
cp .env.example .env
# Populate .env with unique secp256k1 private keys & passwords
docker compose pull
docker compose up -d
```

---

## CI/CD Pipelines

- **Web Docker Image (`build-docker.yml`):** Automatically builds [`social-app/Dockerfile`](social-app/Dockerfile) and publishes `ghcr.io/kabirnile/treemy-social-app:latest`.
- **Android APK & AAB (`build-android.yml`):** Runs `expo prebuild --platform android`, signs release binaries, and uploads `treemy-release.apk` and `treemy-release.aab` as workflow artifacts under package ID `online.treemy.app`. Add `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS`, and `ANDROID_KEY_PASSWORD` to Repository Secrets for Play Store upload signing.
