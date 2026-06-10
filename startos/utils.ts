// Shared constants for the HAVEN package.

// The TCP port HAVEN's HTTP server (relay websockets + web UI + Blossom) listens on.
// Matches RELAY_PORT in the generated .env.
export const relayPort = 3355

// Absolute path to the 'main' volume as seen by the StartOS JS runtime.
// The same volume is mounted at /data inside the service container (see main.ts),
// which is where HAVEN reads its .env, JSON list files, db/, and blossom/ from.
export const mainVolume = '/media/startos/volumes/main'

// Marker key written into .env purely for our own prefill bookkeeping. HAVEN ignores
// unknown environment variables, so this is safe to persist alongside its real config.
export const RELAY_NAME_KEY = 'STARTOS_RELAY_NAME'
