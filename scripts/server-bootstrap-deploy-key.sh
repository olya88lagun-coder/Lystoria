#!/usr/bin/env bash
# Optional: allow GitHub Actions SSH (not required for the VPS timer deploy).
set -euo pipefail

PUBKEY='ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIHkXIXYQNgLOCOatWjd9mieZHgy+/K24ZFFAhXb6lfJ/ github-actions-lystoria-deploy'

mkdir -p "$HOME/.ssh"
chmod 700 "$HOME/.ssh"
touch "$HOME/.ssh/authorized_keys"
chmod 600 "$HOME/.ssh/authorized_keys"

if grep -qF 'github-actions-lystoria-deploy' "$HOME/.ssh/authorized_keys"; then
  echo "Deploy key already present in authorized_keys."
else
  printf '%s\n' "$PUBKEY" >> "$HOME/.ssh/authorized_keys"
  echo "Deploy key added."
fi

echo "VPS auto-deploy does not need this key; it is only for optional SSH from Actions."
