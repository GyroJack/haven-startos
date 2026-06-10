import { setupManifest } from '@start9labs/start-sdk'
import { long, short } from './i18n'

export const manifest = setupManifest({
  id: 'haven',
  title: 'HAVEN',
  license: 'MIT',
  packageRepo: 'https://github.com/barrydeen/haven',
  upstreamRepo: 'https://github.com/barrydeen/haven',
  marketingUrl: 'https://github.com/barrydeen/haven',
  donationUrl: null,
  description: { short, long },
  volumes: ['main'],
  images: {
    haven: {
      source: {
        dockerBuild: {
          dockerfile: 'Dockerfile',
          workdir: '.',
        },
      },
      arch: ['x86_64', 'aarch64'],
      emulateMissingAs: null,
    },
  },
  alerts: {
    install: null,
    update: null,
    uninstall: null,
    restore: null,
    start: null,
    stop: null,
  },
  dependencies: {},
})
