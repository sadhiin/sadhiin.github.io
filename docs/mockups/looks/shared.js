/* Shared by the four looks: real content, one motion switch, and the card-to-page move. */
(() => {
  const projects = [
    { id: 'askturing', name: 'AskTuring', line: 'Answers for financial auditors, with the source line attached',
      sum: 'Auditors ask questions about long financial documents. I led the team that built the answering system, and more than 100 auditors use it.',
      facts: [['Citations that point to the right place', '62% to 88%'], ['Tokens for one question', '208k to 104.5k'], ['Question jobs running at once', '300+']] },
    { id: 'inument', name: 'Inument', line: 'Interview scores that show their evidence',
      sum: 'An AI hiring platform. When it scores a candidate, it shows the words in the interview that led to the score.',
      facts: [['Role', 'Mid-AI Engineer'], ['When', 'April 2026 to now'], ['Sign-ups after self-serve onboarding', 'Up 70%']] },
    { id: 'crag', name: 'Corrective RAG', line: 'Checks what it found before it answers',
      sum: 'Most RAG systems answer even when the search came back with the wrong pages. This one checks first, and searches the web if it needs to.',
      facts: [['Role', 'Personal project'], ['When', 'December 2025'], ['Built with', 'Vector search, LLM as judge']] },
  ];
  const posts = [
    ['Silent Failures I Found While Rebuilding This Site', 'August 2026'],
    ['Implementing Corrective RAG (c-RAG) for More Reliable LLM Systems', 'December 2025'],
  ];
  const root = document.documentElement;
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const embed = new URLSearchParams(location.search).has('embed');
  if (embed) root.classList.add('embed');
  const loops = [];
  const Look = (window.Look = { projects, posts, paused: calm.matches, speed: 1, embed, pic() {} });

  /* Runs only while the element is on screen, the tab is open and motion is on. */
  Look.loop = (el, frame, still = () => {}) => {
    const L = { on: false, raf: 0, last: 0, still, frame };
    const tick = (now) => {
      const dt = Math.min(0.05, (now - L.last) / 1000 || 0.016) * Look.speed;
      L.last = now;
      frame(dt);
      L.raf = requestAnimationFrame(tick);
    };
    L.sync = () => {
      cancelAnimationFrame(L.raf);
      if (Look.paused) still();
      else if (L.on && !document.hidden) { L.last = performance.now(); L.raf = requestAnimationFrame(tick); }
    };
    new IntersectionObserver(([e]) => { L.on = e.isIntersecting; L.sync(); }).observe(el);
    loops.push(L);
    return L;
  };
  Look.setPaused = (v) => {
    Look.paused = v;
    root.classList.toggle('still', v);
    loops.forEach((l) => l.sync());
    const b = document.querySelector('#pause');
    if (b) b.textContent = v ? 'Play motion' : 'Pause motion';
  };
  /* for checking by hand: Look.run(3) plays three seconds at once */
  Look.run = (s) => { for (let i = 0; i < s * 60; i++) loops.forEach((l) => l.on && l.frame(1 / 60)); };
  document.addEventListener('visibilitychange', () => loops.forEach((l) => l.sync()));
  calm.addEventListener('change', () => Look.setPaused(calm.matches));

  /* The admin preview talks to the look through messages. Only known settings are used. */
  addEventListener('message', ({ data, source }) => {
    if (source !== parent || !data || data.type !== 'look') return;
    if (/^#[0-9a-f]{6}$/i.test(data.key || '')) { root.style.setProperty('--key', data.key); dispatchEvent(new Event('recolour')); }
    if (typeof data.headline === 'string' && Look.headline) Look.headline(data.headline.slice(0, 90));
    if (['full', 'calm', 'off'].includes(data.motion)) { Look.speed = data.motion === 'calm' ? 0.4 : 1; Look.setPaused(data.motion === 'off' || calm.matches); }
  });

  const change = (fn) => (document.startViewTransition && !Look.paused ? document.startViewTransition(fn).finished : (fn(), Promise.resolve()));
  let back = 0;
  let from = null;
  const main = () => document.querySelector('main');
  const detail = () => document.querySelector('#detail');
  const mark = (el, n) => el && (el.style.viewTransitionName = n);

  Look.open = (id, card) => {
    const p = projects.find((x) => x.id === id);
    back = scrollY;
    from = card;
    mark(card.querySelector('.pic'), 'pic');
    mark(card.querySelector('h3'), 'name');
    change(() => {
      mark(card.querySelector('.pic'), '');
      mark(card.querySelector('h3'), '');
      const d = detail();
      d.innerHTML = '<div class="w"><button class="back">Back to all work</button><h1></h1><p class="sum"></p><div class="pic"></div><dl></dl></div>';
      const h = d.querySelector('h1');
      h.textContent = p.name;
      h.tabIndex = -1;
      h.style.width = 'fit-content';
      d.querySelector('.sum').textContent = p.sum;
      for (const [k, v] of p.facts) {
        const g = document.createElement('div');
        g.append(Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v }));
        d.querySelector('dl').append(g);
      }
      main().hidden = true;
      d.hidden = false;
      Look.pic(id, d.querySelector('.pic'), true);
      mark(d.querySelector('.pic'), 'pic');
      mark(h, 'name');
      scrollTo({ top: 0, behavior: 'instant' });
      h.focus({ preventScroll: true });
      d.querySelector('.back').onclick = Look.close;
    });
  };
  Look.close = () => {
    change(() => {
      detail().hidden = true;
      detail().replaceChildren();
      main().hidden = false;
      mark(from.querySelector('.pic'), 'pic');
      mark(from.querySelector('h3'), 'name');
      scrollTo({ top: back, behavior: 'instant' });
      from.focus({ preventScroll: true });
    }).then(() => { mark(from.querySelector('.pic'), ''); mark(from.querySelector('h3'), ''); });
  };
  addEventListener('keydown', (e) => e.key === 'Escape' && detail() && !detail().hidden && Look.close());

  addEventListener('DOMContentLoaded', () => {
    const work = document.querySelector('[data-work]');
    for (const p of projects) {
      const li = document.createElement('li');
      li.innerHTML = '<button class="card"><span class="pic"></span><h3></h3><p></p></button>';
      li.querySelector('h3').textContent = p.name;
      li.querySelector('p').textContent = p.line;
      const b = li.firstChild;
      b.onclick = () => Look.open(p.id, b);
      work.append(li);
      Look.pic(p.id, li.querySelector('.pic'), false);
    }
    const list = document.querySelector('[data-posts]');
    for (const [t, d] of posts) {
      const li = document.createElement('li');
      li.innerHTML = '<a href="#writing"><b></b><span></span></a>';
      li.querySelector('b').textContent = t;
      li.querySelector('span').textContent = d;
      list.append(li);
    }
    const tools = document.createElement('div');
    tools.className = 'tools';
    tools.innerHTML = '<a href="index.html">All looks</a><button id="pause"></button>';
    document.body.append(tools);
    tools.lastChild.onclick = () => Look.setPaused(!Look.paused);
    Look.setPaused(Look.paused);
  });
})();
