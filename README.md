<p align="center">
  <img src="icon.svg" alt="HAVEN Logo" width="21%">
</p>

# HAVEN on StartOS

> **Upstream repo:** <https://github.com/barrydeen/haven>

A StartOS service package for [HAVEN](https://github.com/barrydeen/haven) — a sovereign
personal Nostr relay (Private + Chat + Inbox + Outbox relays in one) with an integrated
Blossom media server, built from source and pinned to a release tag.

---

## Table of Contents

- [Image and Container Runtime](#image-and-container-runtime)
- [Volume and Data Layout](#volume-and-data-layout)
- [Installation and First-Run Flow](#installation-and-first-run-flow)
- [Configuration Management](#configuration-management)
- [Network Access and Interfaces](#network-access-and-interfaces)
- [Actions (StartOS UI)](#actions-startos-ui)
- [Backups and Restore](#backups-and-restore)
- [Health Checks](#health-checks)
- [Building](#building)
- [Quick Reference for AI Consumers](#quick-reference-for-ai-consumers)

---

## Image and Container Runtime

| Property      | Value                                                        |
| ------------- | ------------------------------------------------------------ |
| Image         | `haven` — built from source via `Dockerfile` (`dockerBuild`) |
| Upstream pin  | `HAVEN_VERSION=v1.2.2` (Dockerfile build arg)                |
| Architectures | x86_64, aarch64                                              |
| Command       | `/usr/local/bin/haven-start.sh` → `exec haven`               |

HAVEN's LMDB backend uses cgo, so the image is built with `CGO_ENABLED=1` on
`golang:1.24-bookworm` and runs on `debian:bookworm-slim`.

HAVEN resolves `templates/`, `db/`, `blossom/`, `.env`, and its JSON list files **relative
to its working directory**. The container runs in `/data` (the `main` volume) so all writable
state is persisted and backed up, while the read-only web assets shipped in the image are
linked in by the entrypoint (`docker/haven-start.sh`):

- symlinks `/opt/haven/templates` → `/data/templates`
- seeds `relays_import.json` / `relays_blastr.json` from `/opt/haven/defaults` and writes empty
  `whitelisted_npubs.json` / `blacklisted_npubs.json` if absent (HAVEN `log.Fatalf`s otherwise)

---

## Volume and Data Layout

| Volume | Mount Point | Contents                                                                 |
| ------ | ----------- | ------------------------------------------------------------------------ |
| `main` | `/data`     | `.env`, `db/` (LMDB/Badger), `blossom/` media, JSON list files, templates symlink |

The package addresses these files from the StartOS runtime at
`/media/startos/volumes/main/…` (see `startos/fileModels/havenFiles.ts`).

---

## Installation and First-Run Flow

HAVEN crashes on startup if a required env var is missing, and **panics if `OWNER_NPUB` is not
a valid npub**. So the package gates startup (`startos/main.ts`):

- **Unconfigured** (no `OWNER_NPUB` in `.env`): a holding daemon runs `sleep infinity` and the
  health check reports a **failure** telling the user to run **Configure** and set their npub.
- **Configured:** the `haven` binary launches and the health check verifies port `3355`.

---

## Configuration Management

A single **Configure** action (`startos/actions/config.ts`) renders a tiered form and writes a
*complete* `.env` (all required keys, with sensible defaults) plus the four JSON list files.

- **Simple:** Owner npub, Advertised Relay URL, Relay Name.
- **Advanced:** DB engine (LMDB/Badger), log level, Web-of-Trust depth/min-followers, inbox
  pull interval, import start date.
- **Access Control & Relay Lists:** whitelisted/blacklisted npubs, import seed relays, blastr relays.
- **Off-site Backup (S3):** optional; `S3_*` keys are only written when the provider is `s3`.

`STARTOS_RELAY_NAME` is written into `.env` purely so the action can prefill the Relay Name
field on re-edit; HAVEN ignores unknown env vars. Changes require a service **restart**.

---

## Network Access and Interfaces

| Interface | Port | Protocol | Purpose                                            |
| --------- | ---- | -------- | -------------------------------------------------- |
| `relay`   | 3355 | HTTP     | Web UI + Blossom + Nostr relay websockets (`/`, `/private`, `/chat`, `/inbox`) |

A single HTTP interface serves everything; clients connect over `wss://` (StartOS terminates TLS).

---

## Actions (StartOS UI)

| Action      | Input | Effect                                                       |
| ----------- | ----- | ------------------------------------------------------------ |
| `configure` | form  | Writes `/data/.env` and the JSON list files. Restart to apply. |

---

## Backups and Restore

The `main` volume is included in StartOS backups (`startos/backups.ts`), covering databases,
Blossom media, and config. HAVEN's own S3 backup is a separate, optional feature.

---

## Health Checks

| State        | Method                | Message                                                            |
| ------------ | --------------------- | ------------------------------------------------------------------ |
| Unconfigured | always failure        | "HAVEN needs setup. Run the 'Configure' action…"                   |
| Configured   | port listening (3355) | "The HAVEN relay is online" / "The HAVEN relay is not reachable"   |

---

## Building

```bash
npm install
sg docker -c 'make x86'   # or: make x86   (if your shell is already in the docker group)
```

`make x86` / `make arm` build per-arch `.s9pk`s; `make` builds all arches. `make install`
sideloads to the host defined in `~/.startos/config.yaml`. The Docker build clones HAVEN from
GitHub at `HAVEN_VERSION`, so it requires network access during the build.

To bump HAVEN: update `HAVEN_VERSION` in `Dockerfile` and the `version` in
`startos/versions/current.ts`.

---

## Quick Reference for AI Consumers

```yaml
package_id: haven
upstream: https://github.com/barrydeen/haven
upstream_version: v1.2.2
image: built from source (Dockerfile, dockerBuild), cgo enabled
architectures: [x86_64, aarch64]
volumes:
  main: /data           # runtime; /media/startos/volumes/main from JS
ports:
  relay: 3355           # web UI + blossom + nostr relay (http; wss via StartOS)
config_files:
  - /data/.env                      # complete; required keys always written
  - /data/relays_import.json
  - /data/relays_blastr.json
  - /data/whitelisted_npubs.json
  - /data/blacklisted_npubs.json
actions: [configure]
gating: service holds (sleep) + failing health until valid OWNER_NPUB is set
dependencies: none
```
