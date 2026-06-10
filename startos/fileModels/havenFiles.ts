import { FileHelper, z } from '@start9labs/start-sdk'
import { mainVolume } from '../utils'

/**
 * HAVEN reads all of its configuration from files in its working directory (/data inside
 * the container, which is the 'main' volume). These FileHelpers let the package read and
 * write those files from the StartOS runtime.
 */

// HAVEN's main config file (KEY=VALUE). HAVEN calls log.Fatalf if a *required* variable is
// missing, so the config action always writes the complete set of required keys.
export const havenEnv = FileHelper.env(
  `${mainVolume}/.env`,
  z.record(z.string(), z.string()),
)

// JSON list files. HAVEN calls log.Fatalf if the relay-list files cannot be read, and panics
// if a whitelisted/blacklisted entry is not a valid npub — so these must always be valid.
const npubOrRelayList = z.array(z.string())

export const whitelistFile = FileHelper.json(
  `${mainVolume}/whitelisted_npubs.json`,
  npubOrRelayList,
)
export const blacklistFile = FileHelper.json(
  `${mainVolume}/blacklisted_npubs.json`,
  npubOrRelayList,
)
export const importRelaysFile = FileHelper.json(
  `${mainVolume}/relays_import.json`,
  npubOrRelayList,
)
export const blastrRelaysFile = FileHelper.json(
  `${mainVolume}/relays_blastr.json`,
  npubOrRelayList,
)
