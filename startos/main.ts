import { sdk } from './sdk'
import { relayPort } from './utils'
import { havenEnv } from './fileModels/havenFiles'

export const main = sdk.setupMain(async ({ effects }) => {
  /**
   * ======================== Setup ========================
   *
   * HAVEN reads its config from /data (the 'main' volume) and will crash on startup if
   * a required variable — most importantly a valid OWNER_NPUB — is missing. So we gate
   * the service: until the user has run the Configure action and set their npub, we run
   * a holding process that reports an actionable health failure instead of crash-looping.
   */
  const env = await havenEnv.read().const(effects)
  const configured = !!env && !!env.OWNER_NPUB

  const subcontainer = await sdk.SubContainer.of(
    effects,
    { imageId: 'haven' },
    sdk.Mounts.of().mountVolume({
      volumeId: 'main',
      subpath: null,
      mountpoint: '/data',
      readonly: false,
    }),
    'haven-sub',
  )

  /**
   * ======================== Daemons ========================
   */
  if (!configured) {
    return sdk.Daemons.of(effects).addDaemon('primary', {
      subcontainer,
      exec: { command: ['sleep', 'infinity'] },
      ready: {
        display: 'Setup Required',
        fn: async () => ({
          result: 'failure',
          message:
            'HAVEN needs setup. Run the "Configure" action, set your Owner npub, then restart the service.',
        }),
      },
      requires: [],
    })
  }

  return sdk.Daemons.of(effects).addDaemon('primary', {
    subcontainer,
    // The entrypoint symlinks HAVEN's read-only templates into /data and seeds the
    // required JSON list files before launching the relay (see Dockerfile).
    exec: { command: ['/usr/local/bin/haven-start.sh'] },
    ready: {
      display: 'Relay',
      fn: () =>
        sdk.healthCheck.checkPortListening(effects, relayPort, {
          successMessage: 'The HAVEN relay is online',
          errorMessage: 'The HAVEN relay is not reachable',
        }),
    },
    requires: [],
  })
})
