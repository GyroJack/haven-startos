import { VersionInfo, IMPOSSIBLE } from '@start9labs/start-sdk'

export const current = VersionInfo.of({
  version: '1.2.2:0',
  releaseNotes: {
    en_US: 'Initial StartOS package for HAVEN, built from barrydeen/haven v1.2.2.',
  },
  migrations: {
    up: async ({ effects }) => {},
    down: IMPOSSIBLE,
  },
})
