/* The question box in the opening.
   Two things can answer: the AI agent (agent/ in this repository, switched on by
   `agent.url` in _config.yml) or the answers written by hand in _data/ask.yml.
   Both give the same events, so the page shows the same thing: which sheet was
   opened, which line proves it, and what was checked. */
import { check, locate } from './proof.js';
import { desk } from './desk.js';
import { calm } from './pictures.js';

const wait = (ms) => new Promise((r) => setTimeout(r, calm.matches ? 0 : ms));
const make = (tag, props) => Object.assign(document.createElement(tag), props);

/* ---------- answers written by hand ---------- */
async function* written(q, { answers, unknown }, pages) {
  await wait(700);
  const rules = answers.map((a) => ({ ...a, test: new RegExp(a.match, 'i') }));
  const named = pages.find((p) => p.url.startsWith('/portfolio/') && q.toLowerCase().includes(p.title.toLowerCase()));
  const rule = rules.find((r) => (r.first || !named) && r.test.test(q));
  const hit = rule || (named && { text: named.lines[0], page: named.id, quote: named.lines[0] });
  if (!hit) return yield { type: 'none', why: 'No written answer fits that question', text: unknown };
  yield { type: 'open', page: hit.page };
  await wait(900);
  yield { type: 'answer', text: hit.text, page: hit.page, quote: hit.quote };
}

/* ---------- the AI agent ---------- */
let turnstile;
/* Cloudflare's "are you a person" check. Loaded with the first question, and only if it is set up. */
function human(sitekey) {
  if (!sitekey) return '';
  turnstile ||= new Promise((ok, no) => {
    const s = make('script', { src: 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit', onerror: no });
    s.onload = () => ok(window.turnstile);
    document.head.append(s);
  });
  return turnstile.then(
    (t) =>
      new Promise((ok, no) => {
        const box = make('div', { className: 'human' });
        document.querySelector('.ask').after(box);
        const id = t.render(box, {
          sitekey,
          appearance: 'interaction-only',
          callback: (token) => (ok(token), setTimeout(() => (t.remove(id), box.remove()))),
          'error-callback': () => (no(new Error('human check failed')), box.remove(), true),
        });
      }),
  );
}
async function* live(q, before, { url, sitekey }) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ q, before, human: await human(sitekey) }),
    signal: AbortSignal.timeout(60000),
  });
  if (!res.ok) throw new Error((await res.text()).slice(0, 200));
  /* one JSON event on each line */
  const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
  let rest = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) return;
    const lines = (rest + value).split('\n');
    rest = lines.pop();
    for (const l of lines) if (l) yield JSON.parse(l);
  }
}

/* ---------- the page ---------- */
export function agent(hero) {
  const $ = (s) => hero.querySelector(s);
  const data = JSON.parse($('#ask-data').textContent);
  const asked = $('.asked');
  const did = $('.did');
  const said = $('.said');
  const note = $('.note');
  const found = $('#found');
  const input = $('.ask input');
  const sheets = desk($('#desk'));
  let text; /* agent.json, fetched once */
  let turn = 0;
  let before = [];

  const load = () =>
    (text ||= fetch(data.text)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(r.status))))
      .catch((e) => ((text = null), Promise.reject(e))));

  const busy = () => did.querySelector('.busy');
  function log(words, kind = '') {
    busy()?.remove();
    did.append(make('li', { textContent: words, className: kind }));
  }

  function lay(page, spot) {
    const [b, up, hit, down] = [$('#found b'), ...found.querySelectorAll('p')];
    const line = spot ? page.lines[spot.line] : '';
    b.textContent = page.title;
    up.textContent = spot ? page.lines[spot.line - 1] || '' : page.lines[0];
    down.textContent = spot ? page.lines[spot.line + 1] || '' : page.lines[1] || '';
    hit.replaceChildren();
    if (spot) {
      hit.append(line.slice(0, spot.from), make('mark', { textContent: line.slice(spot.from, spot.to) }), line.slice(spot.to));
    }
    /* open the real page at the same line, where the browser can do that */
    const words = line.slice(spot?.from, spot?.to).split(': ')[0];
    found.href = page.url + (spot ? '#:~:text=' + encodeURIComponent(words).replace(/-/g, '%2D') : '');
  }
  async function pull(page) {
    sheets.riffle();
    hero.classList.remove('pulled', 'lit');
    await wait(480);
    lay(page, null);
    hero.classList.add('pulled');
  }

  async function show(events, pages, me) {
    let open;
    for await (const e of events) {
      if (me !== turn) return true;
      const page = pages.find((p) => p.id === e.page);
      if (e.type === 'open' && page) {
        log(`Opened ${page.title}`);
        did.append(make('li', { textContent: 'Reading it', className: 'busy' }));
        open = page;
        await pull(page);
      }
      if (e.type === 'retry') log(`Stopped itself: ${e.why}. Looking again.`, 'no');
      if (e.type === 'answer' && page) {
        const seen = check(page, e.text, e.quote);
        /* the hand-written answers may lean on more than one page, so only their line is checked here */
        const spot = e.ai ? seen.spot : locate(page, e.quote);
        if (!spot) throw new Error('no proof for this answer');
        if (open !== page) await pull(page);
        await wait(500);
        if (me !== turn) return true;
        lay(page, spot);
        /* let the browser draw the line unmarked first, so the highlighter can be seen moving */
        found.offsetWidth;
        hero.classList.add('lit');
        const n = e.ai ? seen.numbers : [];
        log(`Checked: the line is on the page${n.length ? `, and so ${n.length > 1 ? 'are' : 'is'} ${n.join(', ')}` : ''}`);
        await wait(450);
        if (me !== turn) return true;
        said.textContent = e.text;
        note.textContent = e.ai
          ? `Answered by AI in ${(e.ms / 1000).toFixed(1)} seconds, for ${e.cost < 0.001 ? 'less than $0.001' : '$' + e.cost.toFixed(3)}.`
          : 'Sadhin wrote this answer. No AI was used for it.';
        return true;
      }
      if (e.type === 'none') {
        log(e.why || 'Stopped: no page here says that', 'no');
        hero.classList.remove('pulled', 'lit');
        said.textContent = e.text;
        note.replaceChildren(make('a', { href: 'mailto:' + data.email, textContent: 'Ask Sadhin by email' }));
        return true;
      }
    }
    return false;
  }

  async function ask(q, { demo } = {}) {
    const me = ++turn;
    asked.textContent = q;
    did.replaceChildren();
    said.textContent = '';
    note.textContent = '';
    hero.classList.toggle('now', calm.matches);
    hero.classList.remove('lit', 'pulled');
    /* on a phone the sheets are below the question, so bring them up */
    if (!demo && $('.out').getBoundingClientRect().top > innerHeight * 0.8) {
      input.blur();
      $('#desk').scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
    }
    try {
      const { pages } = await load();
      if (me !== turn) return;
      did.append(make('li', { textContent: `Looking through ${pages.length} pages`, className: 'busy' }));
      sheets.riffle();
      if (data.agent.url && !demo) {
        try {
          if (await show(live(q, before, data.agent), pages, me)) {
            before = [...before, q].slice(-2);
            return;
          }
          throw new Error('the agent stopped early');
        } catch (e) {
          console.warn('Agent:', e.message);
          if (me !== turn) return;
          log('The AI can’t answer right now, so here is what Sadhin wrote', 'no');
        }
      }
      await show(written(q, data, pages), pages, me);
    } catch (e) {
      console.warn('Ask:', e.message);
      if (me !== turn) return;
      busy()?.remove();
      said.textContent = 'That didn’t load. Check your connection and ask again.';
    }
  }

  $('.ask').addEventListener('submit', (e) => {
    e.preventDefault();
    if (input.value.trim()) ask(input.value.trim());
    else input.focus();
  });
  const tries = [...hero.querySelectorAll('.try button')];
  tries.forEach((b) =>
    b.addEventListener('click', () => {
      input.value = b.textContent;
      ask(b.textContent);
    }),
  );

  /* Show what this does once, with a hand-written answer, unless the visitor gets there first. */
  setTimeout(() => {
    if (!turn && !input.value && document.activeElement !== input) ask(tries[0].textContent, { demo: true });
  }, calm.matches ? 0 : 2200);
}
