"use strict";

const captureStack = () => {
    try {
        const lines = new Error().stack?.split('\n').slice(3, 10) || [];
        return lines.map(line => line.trim());
    } catch {
        return [];
    }
};

class TimerRegistry {
    constructor() {
        this._enabled = false;
        this._entries = new Map();
        this._reportHandle = null;
        this._orig = null;
        this._diagId = 0;
        this._options = {
            threshold: 1000,
            interval: 10000,
            sample: 3,
            logger: console.log,
        };
    }

    enable(options = {}) {
        if (this._enabled) return;
        const flag = options.enabled ?? (process.env.DEBUG_TIMERS === 'true');
        if (!flag) return;

        this._options = {
            threshold: Number(process.env.DEBUG_TIMERS_THRESHOLD) || options.threshold || 1000,
            interval: Math.max(1000, Number(process.env.DEBUG_TIMERS_INTERVAL) || options.interval || 10000),
            sample: Math.max(1, Number(process.env.DEBUG_TIMERS_SAMPLE) || options.sample || 3),
            logger: options.logger || console.log,
        };

        if (global.__TIMERS_DIAGNOSTICS_ENABLED__) return;
        global.__TIMERS_DIAGNOSTICS_ENABLED__ = true;

        this._enabled = true;
        this._orig = {
            setTimeout: global.setTimeout,
            clearTimeout: global.clearTimeout,
            setInterval: global.setInterval,
            clearInterval: global.clearInterval,
        };

        global.setTimeout = this._wrapSetTimeout();
        global.setInterval = this._wrapSetInterval();
        global.clearTimeout = this._wrapClearTimeout();
        global.clearInterval = this._wrapClearInterval();

        this._reportHandle = this._orig.setInterval.call(global, () => this._logSnapshot(), this._options.interval);
        global.__cleanupTimers__ = () => {
            try {
                this.clearAll();
            } catch (err) {
                console.error('[timers] cleanup failed:', err?.stack || err);
            }
        };
    }

    disable() {
        if (!this._enabled) return;
        this._enabled = false;
        if (this._reportHandle) {
            this._orig.clearInterval.call(global, this._reportHandle);
            this._reportHandle = null;
        }
        if (this._orig) {
            global.setTimeout = this._orig.setTimeout;
            global.clearTimeout = this._orig.clearTimeout;
            global.setInterval = this._orig.setInterval;
            global.clearInterval = this._orig.clearInterval;
        }
        this.clearAll();
        delete global.__cleanupTimers__;
        delete global.__TIMERS_DIAGNOSTICS_ENABLED__;
    }

    snapshot(sampleSize = this._options.sample) {
        const entries = Array.from(this._entries.values()).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        return entries.slice(0, sampleSize);
    }

    clearAll() {
        for (const id of this._entries.keys()) {
            this._orig?.clearTimeout?.call(global, id);
            this._orig?.clearInterval?.call(global, id);
        }
        this._entries.clear();
    }

    _wrapSetTimeout() {
        return (fn, delay, ...rest) => {
            let timerId;
            const wrapped = (...cbArgs) => {
                this._unregister(timerId);
                this._invoke(fn, cbArgs);
            };
            timerId = this._orig.setTimeout.call(global, wrapped, delay, ...rest);
            this._register(timerId, { type: 'timeout' });
            return timerId;
        };
    }

    _wrapSetInterval() {
        return (fn, delay, ...rest) => {
            const wrapped = (...cbArgs) => {
                this._invoke(fn, cbArgs);
            };
            const id = this._orig.setInterval.call(global, wrapped, delay, ...rest);
            this._register(id, { type: 'interval' });
            return id;
        };
    }

    _wrapClearTimeout() {
        return (id, ...rest) => {
            this._unregister(id);
            return this._orig.clearTimeout.call(global, id, ...rest);
        };
    }

    _wrapClearInterval() {
        return (id, ...rest) => {
            this._unregister(id);
            return this._orig.clearInterval.call(global, id, ...rest);
        };
    }

    _register(id, meta) {
        if (!id) return;
        this._entries.set(id, { ...meta, createdAt: Date.now(), stack: captureStack(), diagId: ++this._diagId });
    }

    _unregister(id) {
        if (!id) return;
        this._entries.delete(id);
    }

    _invoke(fn, cbArgs) {
        if (typeof fn === 'function') {
            try {
                return fn(...cbArgs);
            } catch (err) {
                console.error('[timers] callback error:', err?.stack || err);
            }
            return;
        }
        if (typeof fn === 'string') {
            try {
                // eslint-disable-next-line no-eval
                return eval(fn);
            } catch (err) {
                console.error('[timers] eval error:', err?.stack || err);
            }
            return;
        }
    }

    _logSnapshot() {
        const size = this._entries.size;
        if (size === 0 || size < this._options.threshold) return;
        const samples = this.snapshot();
        this._options.logger(`[timers] active=${size}`, samples);
    }
}

const timerRegistry = new TimerRegistry();

module.exports = timerRegistry;

// Make the singleton methods available as real CommonJS named exports so
// `import { enable } from "node-timer-registry"` works in Node.js ESM too.
module.exports.enable = timerRegistry.enable.bind(timerRegistry);
module.exports.disable = timerRegistry.disable.bind(timerRegistry);
module.exports.snapshot = timerRegistry.snapshot.bind(timerRegistry);
module.exports.clearAll = timerRegistry.clearAll.bind(timerRegistry);
