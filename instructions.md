# HAVEN on StartOS

HAVEN is your **sovereign personal Nostr relay** — four relays in one (Private, Chat, Inbox, Outbox) plus a built-in Blossom media server.

## First-time setup

HAVEN will not start until you tell it who you are.

1. Go to **Actions → Configure**.
2. Enter your **Owner npub** (your Nostr public key, `npub1…`). This is required.
3. Enter an **Advertised Relay URL** — the address other people will use to reach your relay. Copy a hostname from this service's **Interfaces** section (your Tor `.onion` address, or a custom domain if you've set one up) and paste it in **without** the `wss://` prefix.
4. Optionally set a **Relay Name** and adjust anything under **Advanced Settings**, **Access Control & Relay Lists**, or **Off-site Backup**.
5. Save, then **Start** (or **Restart**) the service.

Once a valid owner npub is set, the health check switches from "Setup Required" to "Relay", and HAVEN is live.

## Connecting

This service exposes a single address under **Interfaces** that serves everything:

- **As a relay:** add it to your Nostr client using the `wss://` scheme, e.g. `wss://<your-onion-address>`. The four sub-relays live at the root and under `/private`, `/chat`, and `/inbox`.
- **In a browser:** open the same address to see the HAVEN landing page and the Blossom media server.

You are always whitelisted as the owner. To let others use your private/chat relays or upload media, add their npubs under **Access Control & Relay Lists → Whitelisted npubs**.

## Backups

All of HAVEN's data — its databases, your Blossom media, and configuration — lives on the `main` volume and is included in **StartOS backups** automatically. The optional **Off-site Backup (S3)** setting is HAVEN's own additional backup to an external S3-compatible bucket; leave it set to *None* unless you specifically want that.

## Notes

- **Database engine:** LMDB by default (HAVEN's default). BadgerDB is available under Advanced. Switching engines after data is stored starts a fresh, separate database.
- Changes made in the **Configure** action take effect after you **Restart** the service.
