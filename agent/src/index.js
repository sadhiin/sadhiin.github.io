/* The door. Checks who is asking and whether there is room, then streams
   one JSON event on each line as the agent works. Nothing asked is stored or logged. */
import Anthropic from '@anthropic-ai/sdk';
import { ask, worstCase } from './ask.js';

export { Gate } from './gate.js';

const LONGEST = 300;

const isPerson = async (env, token, address) => {
  if (!env.TURNSTILE_SECRET) return true;
  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ secret: env.TURNSTILE_SECRET, response: String(token || ''), remoteip: address }),
  });
  return (await res.json()).success === true;
};

const question = (body) => {
  let b;
  try {
    b = JSON.parse(body);
  } catch {
    return null;
  }
  const fits = (s) => typeof s === 'string' && s.trim() && s.length <= LONGEST;
  if (!fits(b?.q)) return null;
  return { q: b.q.trim(), before: Array.isArray(b.before) ? b.before.filter(fits).slice(-2) : [], human: b.human };
};

export default {
  async fetch(req, env, ctx) {
    const origin = req.headers.get('origin');
    if (!env.ORIGINS.split(',').includes(origin)) return new Response('This only answers its own site.', { status: 403 });
    const headers = { 'access-control-allow-origin': origin, vary: 'origin' };
    const no = (status, why) => new Response(why, { status, headers });

    if (req.method === 'OPTIONS') {
      return new Response(null, { headers: { ...headers, 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
    }
    if (req.method !== 'POST') return no(405, 'Send a question.');
    if (!(+req.headers.get('content-length') <= 8000)) return no(413, 'Too long.');
    const asked = question(await req.text());
    if (!asked) return no(400, `Send a question of up to ${LONGEST} characters.`);

    const address = req.headers.get('cf-connecting-ip') || 'local';
    if (!(await isPerson(env, asked.human, address))) return no(403, 'The person check failed.');

    const site = await fetch(`${env.SITE}/agent.json`, { cf: { cacheTtl: 300, cacheEverything: true } });
    if (!site.ok) return no(502, 'Could not read the site.');
    const { pages } = await site.json();

    const gate = env.GATE.get(env.GATE.idFromName('site'));
    const reserve = worstCase(env.MODEL);
    const full = await gate.take(address, { visitor: env.PER_VISITOR_A_DAY, day: env.PER_DAY, month: env.DOLLARS_A_MONTH }, reserve);
    if (full) return no(429, `Limit reached: ${full}.`);

    const { readable, writable } = new TransformStream();
    const out = writable.getWriter();
    const send = (event) => out.write(new TextEncoder().encode(JSON.stringify(event) + '\n'));

    const run = async () => {
      const began = Date.now();
      let dollars = 0;
      try {
        const client = new Anthropic({ apiKey: env.ANTHROPIC_API_KEY, baseURL: env.ANTHROPIC_BASE_URL, maxRetries: 1, timeout: 25000 });
        const events = ask({ client, model: env.MODEL, pages, ...asked, spent: (d) => (dollars += d) });
        for await (const e of events) await send(e.type === 'answer' ? { ...e, ms: Date.now() - began, cost: dollars } : e);
      } catch (e) {
        /* the stream ends without an answer, and the page falls back to the written ones */
        console.error('ask failed:', e.name, e.status || '', e instanceof Anthropic.APIError ? '' : e.message);
      } finally {
        await gate.giveBack(reserve - dollars);
        await out.close().catch(() => {});
      }
    };
    ctx.waitUntil(run());
    return new Response(readable, { headers: { ...headers, 'content-type': 'application/x-ndjson', 'cache-control': 'no-store' } });
  },
};
