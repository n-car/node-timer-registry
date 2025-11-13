"use strict";

const test = require("node:test");
const assert = require("node:assert/strict");

const timerRegistry = require("..");

const noopLogger = () => {};

test("enable wraps global timers and snapshot reports entries", () => {
  timerRegistry.disable(); // ensure clean slate
  const originalSetTimeout = global.setTimeout;

  timerRegistry.enable({ enabled: true, threshold: 1, interval: 1000, sample: 5, logger: noopLogger });
  assert.notEqual(global.setTimeout, originalSetTimeout);

  const id = setTimeout(() => {}, 50);
  const snapshot = timerRegistry.snapshot(1);
  assert.equal(snapshot.length, 1);
  assert.equal(snapshot[0].type, "timeout");
  clearTimeout(id);

  timerRegistry.disable();
  assert.equal(global.setTimeout, originalSetTimeout);
});

test("disable clears registry and restores globals even if called twice", () => {
  timerRegistry.disable();
  timerRegistry.enable({ enabled: true, logger: noopLogger });
  timerRegistry.disable();
  // second disable should be no-op without throwing
  timerRegistry.disable();

  assert.equal(timerRegistry.snapshot().length, 0);
});
