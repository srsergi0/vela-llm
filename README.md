# WaChat

> LLM chat interface with on-screen keyboard for Redmi Watch 5

QuickApp / Vela app for Xiaomi HyperOS wearables. Chat with an LLM API
directly from your wrist, with a custom on-screen QWERTY keyboard and
streaming responses rendered to the small display.

## Build

```sh
npm install
npm run build
```

Output: `dist/com.wachat.vela.debug.<version>.rpk`

## Install

Sideload the `.rpk` via AIoT IDE or `aiot install` on a paired watch.

## Configuration

Set the API base URL and key in `src/manifest.json` under `config`. The watch
talks to the LLM endpoint over HTTPS.

## Requirements

- Node.js >= 8.10
- [aiot-toolkit](https://www.npmjs.com/package/aiot-toolkit) ^2.0.5
- A Xiaomi Vela / HyperOS device (e.g. Redmi Watch 5)

See [LEARNINGS.md](./LEARNINGS.md) for technical notes on the on-screen
keyboard and rendering pipeline.
