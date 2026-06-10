# TODO

- [ ] Sideload `haven_x86_64.s9pk` to a StartOS server and verify: install → "Setup Required" health → run **Configure** → restart → "Relay" health → reachable as a relay over Tor.
- [ ] Build and test the `aarch64` package (`make arm`) on an ARM StartOS device.
- [ ] Add a dedicated HAVEN `icon.svg` (currently the template icon).
- [ ] Consider exposing per-relay rate limits in the Advanced config section.
- [ ] Track upstream HAVEN releases and bump `HAVEN_VERSION` (Dockerfile) + package version (`startos/versions/current.ts`).
