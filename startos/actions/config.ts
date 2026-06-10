import { sdk } from '../sdk'
import { RELAY_NAME_KEY } from '../utils'
import {
  havenEnv,
  whitelistFile,
  blacklistFile,
  importRelaysFile,
  blastrRelaysFile,
} from '../fileModels/havenFiles'

const { InputSpec, Value, List } = sdk

const NPUB_PATTERN = {
  regex: '^npub1[023456789acdefghjklmnpqrstuvwxyz]{58}$',
  description: 'Must be a valid bech32 npub (starts with "npub1").',
}

// Sensible default relay lists, mirroring HAVEN's shipped examples.
const DEFAULT_IMPORT_RELAYS = [
  'no.str.cr',
  'nos.lol',
  'nostr.bitcoiner.social',
  'nostr.mom',
  'nostr.oxtr.dev',
  'offchain.pub',
  'relay.damus.io',
  'relay.nos.social',
  'relay.primal.net',
  'relay.snort.social',
]
const DEFAULT_BLASTR_RELAYS = [
  'nos.lol',
  'nostr.bitcoiner.social',
  'nostr.mom',
  'nostr.oxtr.dev',
  'relay.damus.io',
  'relay.nos.social',
  'relay.primal.net',
  'relay.snort.social',
]

export const configSpec = InputSpec.of({
  ownerNpub: Value.text({
    name: 'Owner npub',
    description:
      'Your Nostr public key (npub1…). This identifies you as the relay owner; HAVEN will not start until it is set.',
    required: true,
    default: null,
    placeholder: 'npub1…',
    patterns: [NPUB_PATTERN],
  }),
  relayUrl: Value.text({
    name: 'Advertised Relay URL',
    description:
      "The public address clients use to reach this relay, without the scheme (no 'wss://'). Use the Tor or custom-domain hostname shown under this service's Interfaces.",
    required: true,
    default: null,
    placeholder: 'myrelay.example.com',
  }),
  relayName: Value.text({
    name: 'Relay Name',
    description:
      'Base display name used to label the four sub-relays (Private, Chat, Inbox, Outbox).',
    required: true,
    default: 'My HAVEN',
  }),
  advanced: Value.object(
    {
      name: 'Advanced Settings',
      description: 'Tune the database, logging, web-of-trust, and import behavior.',
    },
    InputSpec.of({
      dbEngine: Value.select({
        name: 'Database Engine',
        description:
          'LMDB is the HAVEN default. BadgerDB is an alternative pure-Go engine. Changing this after data has been stored will start a fresh, separate database.',
        default: 'lmdb',
        values: { lmdb: 'LMDB', badger: 'BadgerDB' },
      }),
      logLevel: Value.select({
        name: 'Log Level',
        default: 'INFO',
        values: {
          DEBUG: 'Debug',
          INFO: 'Info',
          WARNING: 'Warning',
          ERROR: 'Error',
        },
      }),
      wotDepth: Value.number({
        name: 'Web of Trust Depth',
        description: 'How many follow-hops out from you to include in your web of trust.',
        required: true,
        default: 3,
        integer: true,
        min: 0,
      }),
      wotMinimumFollowers: Value.number({
        name: 'Web of Trust Minimum Followers',
        description:
          'Minimum number of followers (within your web of trust) a pubkey must have to be trusted.',
        required: true,
        default: 0,
        integer: true,
        min: 0,
      }),
      inboxPullIntervalSeconds: Value.number({
        name: 'Inbox Pull Interval',
        description: 'How often (in seconds) the inbox relay pulls interactions.',
        required: true,
        default: 3600,
        integer: true,
        min: 60,
        units: 'seconds',
      }),
      importStartDate: Value.text({
        name: 'Import Start Date',
        description: 'Only import notes created on or after this date (YYYY-MM-DD).',
        required: true,
        default: '2023-01-20',
        patterns: [
          {
            regex: '^\\d{4}-\\d{2}-\\d{2}$',
            description: 'Must be a date in YYYY-MM-DD format.',
          },
        ],
      }),
    }),
  ),
  lists: Value.object(
    {
      name: 'Access Control & Relay Lists',
      description:
        'Manage who may use the relay and which external relays HAVEN imports from and broadcasts to. You are always whitelisted as the owner.',
    },
    InputSpec.of({
      whitelistedNpubs: Value.list(
        List.text(
          {
            name: 'Whitelisted npubs',
            description:
              'Additional npubs allowed to use your private/chat relays and Blossom media server.',
            default: [],
          },
          { placeholder: 'npub1…', patterns: [NPUB_PATTERN] },
        ),
      ),
      blacklistedNpubs: Value.list(
        List.text(
          {
            name: 'Blacklisted npubs',
            description: 'npubs that are blocked from the relay.',
            default: [],
          },
          { placeholder: 'npub1…', patterns: [NPUB_PATTERN] },
        ),
      ),
      importRelays: Value.list(
        List.text(
          {
            name: 'Import Seed Relays',
            description: 'Relays HAVEN pulls your existing notes from when importing.',
            default: DEFAULT_IMPORT_RELAYS,
          },
          { placeholder: 'relay.example.com' },
        ),
      ),
      blastrRelays: Value.list(
        List.text(
          {
            name: 'Blastr Relays',
            description: 'Relays your public (outbox) notes are broadcast to.',
            default: DEFAULT_BLASTR_RELAYS,
          },
          { placeholder: 'relay.example.com' },
        ),
      ),
    }),
  ),
  backups: Value.object(
    {
      name: 'Off-site Backup (S3)',
      description:
        "Optional. StartOS already backs up all of HAVEN's data; this enables HAVEN's own additional backup to an S3-compatible bucket.",
    },
    InputSpec.of({
      provider: Value.select({
        name: 'Backup Provider',
        default: 'none',
        values: { none: 'None', s3: 'S3-compatible' },
      }),
      intervalHours: Value.number({
        name: 'Backup Interval',
        required: true,
        default: 24,
        integer: true,
        min: 1,
        units: 'hours',
      }),
      s3AccessKeyId: Value.text({
        name: 'S3 Access Key ID',
        required: false,
        default: null,
      }),
      s3SecretKey: Value.text({
        name: 'S3 Secret Key',
        required: false,
        default: null,
        masked: true,
      }),
      s3Endpoint: Value.text({
        name: 'S3 Endpoint',
        required: false,
        default: null,
        placeholder: 'nyc3.digitaloceanspaces.com',
      }),
      s3Region: Value.text({
        name: 'S3 Region',
        required: false,
        default: null,
        placeholder: 'nyc3',
      }),
      s3Bucket: Value.text({
        name: 'S3 Bucket Name',
        required: false,
        default: null,
      }),
    }),
  ),
})

type ConfigInput = typeof configSpec._TYPE

function buildEnvRecord(input: ConfigInput): Record<string, string> {
  const npub = input.ownerNpub
  const name = input.relayName
  const adv = input.advanced
  const bk = input.backups

  const env: Record<string, string> = {
    [RELAY_NAME_KEY]: name,

    OWNER_NPUB: npub,
    RELAY_URL: input.relayUrl,
    RELAY_PORT: '3355',
    RELAY_BIND_ADDRESS: '0.0.0.0',
    DB_ENGINE: adv.dbEngine,
    LMDB_MAPSIZE: '0',
    BLOSSOM_PATH: 'blossom',
    HAVEN_LOG_LEVEL: adv.logLevel,

    PRIVATE_RELAY_NAME: `${name} (Private)`,
    PRIVATE_RELAY_NPUB: npub,
    PRIVATE_RELAY_DESCRIPTION: 'A safe place to store my drafts and ecash',
    PRIVATE_RELAY_ICON: '',
    CHAT_RELAY_NAME: `${name} (Chat)`,
    CHAT_RELAY_NPUB: npub,
    CHAT_RELAY_DESCRIPTION: 'A relay for my private direct messages',
    CHAT_RELAY_ICON: '',
    OUTBOX_RELAY_NAME: `${name} (Outbox)`,
    OUTBOX_RELAY_NPUB: npub,
    OUTBOX_RELAY_DESCRIPTION:
      'A relay and Blossom server for my public notes and media',
    OUTBOX_RELAY_ICON: '',
    INBOX_RELAY_NAME: `${name} (Inbox)`,
    INBOX_RELAY_NPUB: npub,
    INBOX_RELAY_DESCRIPTION: 'Send your interactions with my notes here',
    INBOX_RELAY_ICON: '',
    INBOX_PULL_INTERVAL_SECONDS: String(adv.inboxPullIntervalSeconds),

    IMPORT_START_DATE: adv.importStartDate,
    IMPORT_OWNER_NOTES_FETCH_TIMEOUT_SECONDS: '60',
    IMPORT_TAGGED_NOTES_FETCH_TIMEOUT_SECONDS: '120',
    IMPORT_SEED_RELAYS_FILE: 'relays_import.json',

    BLASTR_RELAYS_FILE: 'relays_blastr.json',
    BLASTR_TIMEOUT_SECONDS: '5',

    WHITELISTED_NPUBS_FILE: 'whitelisted_npubs.json',
    BLACKLISTED_NPUBS_FILE: 'blacklisted_npubs.json',

    WOT_DEPTH: String(adv.wotDepth),
    WOT_MINIMUM_FOLLOWERS: String(adv.wotMinimumFollowers),
    WOT_FETCH_TIMEOUT_SECONDS: '30',
    WOT_REFRESH_INTERVAL: '24h',

    BACKUP_PROVIDER: bk.provider,
    BACKUP_INTERVAL_HOURS: String(bk.intervalHours),
  }

  if (bk.provider === 's3') {
    env.S3_ACCESS_KEY_ID = bk.s3AccessKeyId ?? ''
    env.S3_SECRET_KEY = bk.s3SecretKey ?? ''
    env.S3_ENDPOINT = bk.s3Endpoint ?? ''
    env.S3_REGION = bk.s3Region ?? ''
    env.S3_BUCKET_NAME = bk.s3Bucket ?? ''
  }

  return env
}

export const configure = sdk.Action.withInput(
  'configure',

  async ({ effects }) => ({
    name: 'Configure',
    description:
      'Set your owner npub, relay URL, access lists, and other HAVEN settings. Restart the service after saving for changes to take effect.',
    warning: null,
    visibility: 'enabled',
    allowedStatuses: 'any',
    group: null,
  }),

  configSpec,

  // getInput: prefill the form from the files currently on disk.
  async ({ effects }) => {
    const env = await havenEnv.read().const(effects)
    if (!env) return null

    const whitelist = (await whitelistFile.read().const(effects)) ?? []
    const blacklist = (await blacklistFile.read().const(effects)) ?? []
    const importRelays =
      (await importRelaysFile.read().const(effects)) ?? DEFAULT_IMPORT_RELAYS
    const blastrRelays =
      (await blastrRelaysFile.read().const(effects)) ?? DEFAULT_BLASTR_RELAYS

    return {
      ownerNpub: env.OWNER_NPUB || undefined,
      relayUrl: env.RELAY_URL || undefined,
      relayName: env[RELAY_NAME_KEY] || undefined,
      advanced: {
        dbEngine: (env.DB_ENGINE === 'badger' ? 'badger' : 'lmdb') as
          | 'badger'
          | 'lmdb',
        logLevel: (env.HAVEN_LOG_LEVEL as ConfigInput['advanced']['logLevel']) || 'INFO',
        wotDepth: env.WOT_DEPTH ? Number(env.WOT_DEPTH) : 3,
        wotMinimumFollowers: env.WOT_MINIMUM_FOLLOWERS
          ? Number(env.WOT_MINIMUM_FOLLOWERS)
          : 0,
        inboxPullIntervalSeconds: env.INBOX_PULL_INTERVAL_SECONDS
          ? Number(env.INBOX_PULL_INTERVAL_SECONDS)
          : 3600,
        importStartDate: env.IMPORT_START_DATE || '2023-01-20',
      },
      lists: {
        whitelistedNpubs: whitelist,
        blacklistedNpubs: blacklist,
        importRelays,
        blastrRelays,
      },
      backups: {
        provider: (env.BACKUP_PROVIDER === 's3' ? 's3' : 'none') as 's3' | 'none',
        intervalHours: env.BACKUP_INTERVAL_HOURS
          ? Number(env.BACKUP_INTERVAL_HOURS)
          : 24,
        s3AccessKeyId: env.S3_ACCESS_KEY_ID || null,
        s3SecretKey: env.S3_SECRET_KEY || null,
        s3Endpoint: env.S3_ENDPOINT || null,
        s3Region: env.S3_REGION || null,
        s3Bucket: env.S3_BUCKET_NAME || null,
      },
    }
  },

  // run: write the complete .env plus the JSON list files.
  async ({ effects, input }) => {
    await havenEnv.write(effects, buildEnvRecord(input))
    await whitelistFile.write(effects, input.lists.whitelistedNpubs)
    await blacklistFile.write(effects, input.lists.blacklistedNpubs)
    await importRelaysFile.write(effects, input.lists.importRelays)
    await blastrRelaysFile.write(effects, input.lists.blastrRelays)
    return null
  },
)
