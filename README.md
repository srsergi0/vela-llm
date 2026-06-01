# WaChat

> LLM chat interface with on-screen keyboard for Redmi Watch 5

QuickApp / Vela app for Xiaomi HyperOS wearables. Chat with an LLM API
directly from your wrist, with a custom on-screen QWERTY keyboard and
streaming responses rendered to the small display.

The keyboard component is also available as a reusable library:
[vela-keyboard](https://github.com/<user>/vela-keyboard). WaChat vendors
a copy under `src/components/SplitKeyboard/` so this repo stays
self-contained.

## Build

```sh
npm install
npm run build
```

Output: `dist/com.wachat.vela.debug.<version>.rpk`

## Install

Sideload the `.rpk` via AIoT IDE or `aiot install` on a paired watch.

## Configuration

Set the API base URL and key. **Do not commit API keys** — pass them via
environment or `src/manifest.json`'s `config` block.

The `API_KEY` variable in `src/pages/index/index.ux` is intentionally empty
in the public repo. Set it locally before building, or inject it at
build time.

## Requirements

- Node.js >= 8.10
- [aiot-toolkit](https://www.npmjs.com/package/aiot-toolkit) ^2.0.5
- A Xiaomi Vela / HyperOS device (e.g. Redmi Watch 5)

See [LEARNINGS.md](./LEARNINGS.md) for technical notes on the on-screen
keyboard and rendering pipeline.

## License

MIT
