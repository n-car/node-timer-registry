'use strict';

const assert = require('node:assert/strict');
const test = require('node:test');

test('package entrypoint supports CommonJS and ESM named imports', async () => {
  const registry = require('node-timer-registry');
  const esm = await import('node-timer-registry');

  assert.equal(esm.default, registry);
  assert.equal(esm.enable, registry.enable);
  assert.equal(esm.disable, registry.disable);
  assert.equal(esm.snapshot, registry.snapshot);
  assert.equal(esm.clearAll, registry.clearAll);
});
