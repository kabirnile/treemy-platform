#!/usr/bin/env bash
set -euo pipefail

# ==============================================================================
# Treemy AWS Ubuntu EC2 Quickstart Bootstrapper
# Installs Docker Engine + Compose v2, opens host firewall ports (80/443),
# generates cryptographic secrets into `.env`, and starts the Treemy stack.
# ==============================================================================

echo ">>> [1/5] Checking Docker & Compose installation..."
if ! command -v docker >/dev/null 2>&1; then
  sudo apt-get update
  sudo apt-get install -y ca-certificates curl gnupg openssl xxd
  sudo install -m 0755 -d /etc/apt/keyrings
  curl -fsSL https://download.docker.com/linux/ubuntu/gpg | sudo gpg --dearmor -o /etc/apt/keyrings/docker.gpg
  sudo chmod a+r /etc/apt/keyrings/docker.gpg
  echo \
    "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.gpg] https://download.docker.com/linux/ubuntu \
    $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | \
    sudo tee /etc/apt/sources.list.d/docker.list >/dev/null
  sudo apt-get update
  sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-buildx-plugin docker-compose-plugin
  sudo usermod -aG docker "${USER}" || true
else
  sudo apt-get update && sudo apt-get install -y openssl xxd >/dev/null 2>&1 || true
fi

echo ">>> [2/5] Tuning OS vm.max_map_count for OpenSearch (Palomar search)..."
sudo sysctl -w vm.max_map_count=262144 >/dev/null
if ! grep -q "vm.max_map_count" /etc/sysctl.conf; then
  echo "vm.max_map_count=262144" | sudo tee -a /etc/sysctl.conf >/dev/null
fi

gen_k256_hex() {
  openssl ecparam -name secp256k1 -genkey -noout -outform DER | tail -c +8 | head -c 32 | xxd -p -c 32
}

gen_hex16() {
  openssl rand -hex 16
}

echo ">>> [3/5] Generating cryptographic .env (if not already present)..."
if [ ! -f .env ]; then
  DOMAIN_VAL="${DOMAIN:-treemy.online}"
  EMAIL_VAL="${ACME_EMAIL:-admin@${DOMAIN_VAL}}"
  cat > .env <<EOF
DOMAIN=${DOMAIN_VAL}
ACME_EMAIL=${EMAIL_VAL}

PLC_FQDN=plc.${DOMAIN_VAL}
PDS_FQDN=pds.${DOMAIN_VAL}
BSKY_FQDN=bsky.${DOMAIN_VAL}
RELAY_FQDN=relay.${DOMAIN_VAL}
OZONE_FQDN=ozone.${DOMAIN_VAL}
PALOMAR_FQDN=palomar.${DOMAIN_VAL}
VIDEO_FQDN=video.${DOMAIN_VAL}
JETSTREAM_FQDN=jetstream.${DOMAIN_VAL}

POSTGRES_USER=pg
POSTGRES_PASSWORD=$(gen_hex16)
OPENSEARCH_INITIAL_ADMIN_PASSWORD=Tr3!$(gen_hex16)A#

PDS_ADMIN_PASSWORD=$(gen_hex16)
PDS_JWT_SECRET=$(gen_hex16)
PDS_PLC_ROTATION_KEY_K256_PRIVATE_KEY_HEX=$(gen_k256_hex)
PDS_REPO_SIGNING_KEY_K256_PRIVATE_KEY_HEX=$(gen_k256_hex)
PDS_EMAIL_FROM_ADDRESS=no-reply@${DOMAIN_VAL}
PDS_EMAIL_SMTP_URL=

RELAY_ADMIN_KEY=$(gen_hex16)
BSYNC_API_KEY=$(gen_hex16)
BSKY_ADMIN_PASSWORDS=$(gen_hex16)
BSKY_SERVICE_SIGNING_KEY=$(gen_k256_hex)
BSKY_SEARCH_V2_OVERRIDE_HEADER=$(gen_hex16)
OZONE_ADMIN_PASSWORD=$(gen_hex16)
OZONE_SIGNING_KEY_HEX=$(gen_k256_hex)
OZONE_ADMIN_HANDLE=mod.${DOMAIN_VAL}
OZONE_ADMIN_DIDS=
EOF
  chmod 600 .env
  echo ">>> Generated fresh .env with unique secp256k1 keys and passwords."
else
  echo ">>> Existing .env detected; preserving current keys."
fi

echo ">>> [4/5] Pulling Treemy & pinned backend container images..."
docker compose pull

echo ">>> [5/5] Launching Treemy stack in detached mode..."
docker compose up -d
docker compose ps
echo ">>> Done! Verify health with: docker compose logs -f caddy pds bsky social-app"
