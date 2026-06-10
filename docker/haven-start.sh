#!/bin/sh
# HAVEN reads templates/, db/, blossom/, .env, and the JSON list files relative to its
# working directory. We run it in /data (the persistent volume) so all state is backed up,
# and link in the read-only web assets that ship inside the image.
set -e

cd /data

# Expose the image's read-only templates inside the working directory.
ln -sfn /opt/haven/templates templates

# HAVEN calls log.Fatalf if these files are missing, so seed them on first run.
[ -f relays_import.json ] || cp /opt/haven/defaults/relays_import.json relays_import.json
[ -f relays_blastr.json ] || cp /opt/haven/defaults/relays_blastr.json relays_blastr.json
[ -f whitelisted_npubs.json ] || printf '[]\n' > whitelisted_npubs.json
[ -f blacklisted_npubs.json ] || printf '[]\n' > blacklisted_npubs.json

exec haven
