import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';

/* a small stand-in for Cloudflare's module */
registerHooks({
  resolve: (name, ctx, next) =>
    name === 'cloudflare:workers'
      ? { url: 'data:text/javascript,export class DurableObject{constructor(ctx){this.ctx=ctx}}', shortCircuit: true }
      : next(name, ctx),
});
const { Gate, network } = await import('../src/gate.js');
const { body } = await import('../src/index.js');

const limits = { visitor: 12, day: 200, month: 5 };
const gate = () => {
  const kv = new Map();
  return new Gate({ storage: { kv: { get: (k) => structuredClone(kv.get(k)), put: (k, v) => kv.set(k, structuredClone(v)) } } });
};

test('one IPv6 network is one visitor', async () => {
  assert.equal(network('2001:db8:1:2:aaaa::1'), network('2001:0db8:1:2:ffff:1:2:3'));
  assert.notEqual(network('2001:db8:1:2::1'), network('2001:db8:1:3::1'));
  assert.equal(network('2001:db8::1'), '2001:db8:0:0');
  assert.equal(network('::1'), '0:0:0:0');
  assert.equal(network('::ffff:203.0.113.9'), '203.0.113.9');
  assert.notEqual(network('203.0.113.9'), network('203.0.113.8'));
  const g = gate();
  for (let i = 0; i < 12; i++) g.done((await g.take(`2001:db8:1:2::${i + 1}`, limits, 0.5)).id);
  assert.deepEqual(await g.take('2001:db8:1:2:9:9:9:9', limits, 0.5), { full: 'visitor' });
});
test('a visitor can have two questions running', async () => {
  const g = gate();
  const { id } = await g.take('a', limits, 0.5);
  await g.take('a', limits, 0.5);
  assert.deepEqual(await g.take('a', limits, 0.5), { full: 'at once' });
  g.done(id);
  assert.ok((await g.take('a', limits, 0.5)).id);
});
test('a question that was cut off lets go of its money, but what it spent still counts', async (t) => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-25T12:00:00Z') });
  t.after(() => mock.timers.reset());
  const g = gate();
  const ids = [];
  for (let i = 0; i < 5; i++) ids.push((await g.take(`v${i}`, limits, 1)).id);
  assert.deepEqual(await g.take('w', limits, 1), { full: 'month' });
  g.spend(ids[0], 0.3);
  mock.timers.tick(91000);
  assert.equal(g.now().dollars, 0.3);
  assert.deepEqual(g.now().held, {});
  assert.ok((await g.take('w', limits, 1)).id);
});
test('a model call that never told its cost counts at its highest price', async (t) => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-25T12:00:00Z') });
  t.after(() => mock.timers.reset());
  const g = gate();
  const a = (await g.take('a', limits, 1)).id;
  g.calling(a, 0.25);
  g.spend(a, 0.125);
  g.done(a);
  assert.equal(g.now().dollars, 0.125); /* cost known: only that */
  const b = (await g.take('b', limits, 1)).id;
  g.calling(b, 0.25);
  g.done(b);
  g.done(b);
  assert.equal(g.now().dollars, 0.375); /* timed out: once, not twice */
  const c = (await g.take('c', limits, 1)).id;
  g.calling(c, 0.25);
  mock.timers.tick(91000);
  assert.equal(g.now().dollars, 0.625); /* cut off: when the hold runs out */
  assert.throws(() => g.calling(c, 0.25));
});
test('spending never passes the month, and a new month starts again', async (t) => {
  mock.timers.enable({ apis: ['Date'], now: Date.parse('2026-12-31T12:00:00Z') });
  t.after(() => mock.timers.reset());
  const g = gate();
  const { id } = await g.take('a', limits, 1);
  g.spend(id, 4.5);
  g.done(id);
  assert.deepEqual(await g.take('b', limits, 1), { full: 'month' });
  mock.timers.tick(86400000);
  assert.ok((await g.take('b', limits, 1)).id);
});
test('a big body is stopped even when its size is not stated', async () => {
  const send = (n) => new Request('http://x', { method: 'POST', duplex: 'half', body: new ReadableStream({
    start(c) { for (let i = 0; i < n; i++) c.enqueue(new Uint8Array(1000).fill(97)); c.close(); } }) });
  assert.equal(send(9).headers.get('content-length'), null);
  assert.equal(await body(send(9)), null);
  assert.equal((await body(send(8))).length, 8000);
});
