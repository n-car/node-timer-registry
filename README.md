# node-timer-registry

Monkey-patches Node’s global `setTimeout/setInterval` to keep a registry of active timers, capture their creation stack, and periodically log snapshots when the number of timers explodes. Great for spotting leaks in long–running services.

## Install

```bash
npm install node-timer-registry
```

## Usage

```js
const timerRegistry = require('node-timer-registry');

timerRegistry.enable({
  enabled: true,        // or rely on DEBUG_TIMERS env var
  threshold: 100,       // min timers before logging
  interval: 5_000,      // snapshot frequency
  sample: 5,            // how many entries per snapshot
  logger: console.warn, // custom logger
});

// ... application code ...

timerRegistry.disable(); // restores original timers and clears state
```

### Options
- `enabled` (default `process.env.DEBUG_TIMERS === 'true'`)
- `threshold` (default `1000`)
- `interval` (default `10000` ms)
- `sample` (default `3`)
- `logger` (default `console.log`)

### API
- `enable(options?)` — wraps timers once and schedules periodic reporting.
- `disable()` — restores original timer functions, clears registry, removes hooks.
- `snapshot(sampleSize?)` — returns the latest active timers (metadata + captured stack).
- `clearAll()` — cancels every tracked timer.

## License

MIT © Nicola Carpanese
