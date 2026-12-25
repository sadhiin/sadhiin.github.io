import test from 'node:test';
import assert from 'node:assert/strict';
import { ask, MODELS, worstCase } from '../src/ask.js';
import { check, locate } from '../../assets/js/site/proof.js';
import { reply } from './fake-claude.mjs';

const page = (id, ...lines) => ({ id, title: id, about: '', url: `/${id}/`, lines });
const pages = [
  page('askturing', 'I led the team.', 'Citations that point to the right place: 62% to 88%', 'Tokens for one question: 208k to 104.5k'),
  page('about', 'I’m an AI engineer in Dhaka.', 'Inument, Mid-AI Engineer, April 2026 to now'),
  page('cv', 'CV of Shanjidul Islam Sadhin'),
  page('contact', 'Email is the fastest way to reach me.'),
  page('inument', 'An AI hiring platform.'),
];

/* Runs one script and returns its events and the requests that were sent. */
async function run(script, model = 'claude-opus-5-6') {
  const sent = [];
  let dollars = 0;
  const create = async (body) => {
    sent.push(structuredClone(body));
    return typeof script === 'string' ? reply(script, body.messages) : script;
  };
  const events = [];
  const client = { beta: { messages: { create } } };
  for await (const e of ask({ client, model, pages, q: 'x', spent: (d) => (dollars += d) })) events.push(e);
  return { events, sent, dollars, types: events.map((e) => e.type).join(' '), last: events.at(-1) };
}

test('an honest answer goes through, with its proof and its cost', async () => {
  const r = await run('honest');
  assert.equal(r.types, 'open answer');
  assert.equal(r.last.quote, 'Citations that point to the right place: 62% to 88%');
  assert.ok(Math.abs(r.dollars - 2 * (2000 * 4 + 100 * 20) / 1e6) < 1e-9);
});
test('a wrong number is stopped, and one correction is allowed', async () => {
  assert.equal((await run('wrong number, then fixed')).types, 'open retry answer');
  assert.equal((await run('wrong number twice')).types, 'open retry none');
});
test('a made-up quote never reaches the visitor', async () => {
  const r = await run('made-up quote');
  assert.equal(r.types, 'open retry none');
  assert.ok(!JSON.stringify(r.events).includes('worked at Google'));
});
test('it cannot answer from a page it did not open', async () => assert.equal((await run('never opened the page')).types, 'retry none'));
test('private questions go to Sadhin', async () => assert.match((await run('private')).last.text, /for Sadhin/));
test('it can open four pages, not five', async () => assert.equal((await run('too many pages')).types, 'open open open open none'));
test('it stops after five turns', async () => {
  const r = await run('only talks');
  assert.equal(r.types, 'none');
  assert.equal(r.sent.length, 5);
});
test('links are stopped', async () => assert.equal((await run('link')).types, 'open retry none'));
test('a refusal is a plain no, and a cut-off reply is an error', async () => {
  const cut = (stop_reason) => ({ content: [], stop_reason, usage: { input_tokens: 1, output_tokens: 1 } });
  assert.equal((await run(cut('refusal'))).types, 'none');
  await assert.rejects(run(cut('max_tokens')));
  await assert.rejects(run(cut('schema_enforcement_failed')));
});
test('each call is announced at its highest price, and only a call that surely cost nothing is cleared', async () => {
  const log = async (error) => {
    const said = [];
    const create = async () => { said.push('call'); throw error; };
    const events = ask({ client: { beta: { messages: { create } } }, model: 'claude-opus-5-6', pages, q: 'x',
      calling: (d) => said.push(d), spent: (d) => said.push(d) });
    await assert.rejects(events.next(), error);
    return said;
  };
  const most = 0.115; /* 15,000 tokens written to cache and 2,000 of output */
  const failed = (status) => Object.assign(new Error('failed'), { status });
  for (const status of [400, 429, 529]) assert.deepEqual(await log(failed(status)), [most, 'call', 0]);
  for (const status of [undefined, 500, 504]) assert.deepEqual(await log(failed(status)), [most, 'call']);
});
test('the conversation only ever grows, and every call gets a result', async () => {
  const { sent } = await run('wrong number, then fixed');
  for (let i = 1; i < sent.length; i++) assert.deepEqual(sent[i].messages.slice(0, sent[i - 1].messages.length), sent[i - 1].messages);
  const { sent: many } = await run('too many pages');
  assert.equal(many[1].messages.at(-1).content.length, 5);
});
test('fallbacks are sent only to models that take them', async () => {
  assert.equal((await run('honest')).sent[0].fallbacks, 'default');
  assert.ok(!('fallbacks' in (await run('honest', 'claude-haiku-5-5')).sent[0]));
});
test('the money set aside covers the dearest possible question', () => {
  for (const [name, m] of Object.entries(MODELS)) assert.ok(worstCase(name) >= (5 * 2000 * m.write) / 1e6);
});

const p = pages[0];
test('the checker reads numbers with their units', () => {
  const cited = p.lines[1];
  for (const ok of ['Up to 88%.', 'From 208k to 104.5k tokens.', 'Now 88 % are right.']) assert.ok(check(p, ok, cited).ok, ok);
  for (const no of ['Up to 88.', '104k tokens.', 'In 2024.', '208,000 tokens.', 'It said “trust me” twice.']) assert.ok(!check(p, no, cited).ok, no);
});
test('quotes match across curly marks and spacing, but not across words', () => {
  assert.deepEqual(locate(pages[1], "I'm an AI engineer in Dhaka"), { line: 0, from: 0, to: 27 });
  assert.equal(locate(p, 'I led a team.'), null);
  assert.equal(locate(p, 'the'), null);
  assert.equal(locate(p, ''), null);
});
