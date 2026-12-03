#!/usr/bin/env bash
# Run ONCE on the Timeweb VPS (as the user that owns the app checkout).
# Adds the GitHub Actions deploy public key to ~/.ssh/authorized_keys.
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

echo
echo "Next:"
echo "1) Ensure the app git remote points at https://github.com/olya88lagun-coder/Lystoria.git"
echo "2) Add GitHub Actions secrets (see docs/deploy-lystoria.md)"
echo "3) Merge the deploy PR or run workflow_dispatch on main"
