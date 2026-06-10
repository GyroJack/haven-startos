import { sdk } from './sdk'
import { relayPort } from './utils'

export const setInterfaces = sdk.setupInterfaces(async ({ effects }) => {
  // HAVEN serves everything — the web landing page, the Blossom media server, and the
  // Nostr relay websockets (/, /private, /chat, /inbox) — over a single HTTP port.
  const relayMulti = sdk.MultiHost.of(effects, 'relay-multi')
  const relayOrigin = await relayMulti.bindPort(relayPort, {
    protocol: 'http',
  })

  const relay = sdk.createInterface(effects, {
    name: 'Relay & Web UI',
    id: 'relay',
    description:
      'The HAVEN web page, Blossom media server, and Nostr relay endpoints. Point a Nostr client at this address (wss://) to use the relay, or open it in a browser to see the landing page.',
    type: 'ui',
    masked: false,
    schemeOverride: null,
    username: null,
    path: '',
    query: {},
  })

  const relayReceipt = await relayOrigin.export([relay])

  return [relayReceipt]
})
