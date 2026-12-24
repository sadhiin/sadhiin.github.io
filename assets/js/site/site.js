/* Everything a visitor can press. Pages work without it; this adds the pictures and the feel. */
import { BAYER, calm, picture } from './pixels.js';
import { footerCloth, openingCloth } from './cloth.js';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement;

/* ---------- opening and footer ---------- */
const cloth = $('#cloth');
if (cloth) {
  openingCloth(cloth);
  /* the bar is green while it sits on the green opening */
  new IntersectionObserver((e) => $('#bar').classList.toggle('past', !e[0].isIntersecting), {
    rootMargin: '-64px 0px 0px',
  }).observe(cloth.parentElement);
}
footerCloth($('#jam'));

/* ---------- pictures ---------- */
function card(box) {
  const p = picture(box, box.dataset.pic);
  const a = box.closest('a');
  a.addEventListener('pointerenter', (e) => e.pointerType === 'mouse' && p.play());
  a.addEventListener('pointerleave', p.stop);
  a.addEventListener('focus', () => a.matches(':focus-visible') && p.play());
  a.addEventListener('blur', p.stop);
  /* Touch has no hover, so a card plays once as it reaches the middle of the screen.
     The three lead projects do this for everyone. */
  if (matchMedia('(hover: hover)').matches && !box.closest('#lead')) return;
  const io = new IntersectionObserver(
    (e) => {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      p.play();
      p.stop();
    },
    { rootMargin: '-28% 0px -28% 0px', threshold: 0.3 },
  );
  io.observe(box);
}

/* The big picture, with buttons that each play their part of the story. */
function stepped(box, buttons) {
  const stops = [0, ...buttons.map((b) => +b.dataset.until)];
  let current = -1;
  let auto = true;
  let timer = 0;
  const p = picture(box, box.dataset.pic, {
    once: true,
    tick(at) {
      if (current < 0 && !calm.matches) return;
      buttons.forEach((b, i) => {
        const q = (at - stops[i]) / (stops[i + 1] - stops[i]);
        b.style.setProperty('--q', Math.max(0, Math.min(1, q)).toFixed(3));
      });
    },
  });
  const go = (i) => {
    clearTimeout(timer);
    current = i;
    buttons.forEach((b, n) => b.setAttribute('aria-pressed', n === i));
    const ms = p.go(stops[i], stops[i + 1], 1.15);
    if (auto && i < buttons.length - 1) timer = setTimeout(go, ms + 1100, i + 1);
  };
  buttons.forEach((b, i) =>
    b.addEventListener('click', () => {
      auto = false;
      go(i);
    }),
  );
  if (calm.matches) return buttons.at(-1).setAttribute('aria-pressed', true);
  const io = new IntersectionObserver(
    (e) => {
      if (!e[0].isIntersecting) return;
      io.disconnect();
      timer = setTimeout(go, 480, 0);
    },
    { threshold: 0.35 },
  );
  io.observe(box);
}

/* A tiny version of the endless runner: click the picture, or press space. */
function runner(box) {
  const start = () => [230, 360, 500];
  const s = {
    on: false,
    t: 0,
    y: 0,
    v: 0,
    obs: start(),
    over: 0,
    step() {
      if (this.over) {
        if (++this.over > 16) {
          this.over = 0;
          this.obs = start();
        }
        return;
      }
      this.t += 0.05;
      this.v -= 0.62;
      this.y = Math.max(0, this.y + this.v);
      if (!this.y) this.v = 0;
      this.obs = this.obs.map((o) => o - 3.1);
      if (this.obs[0] < -60) {
        this.obs.shift();
        this.obs.push(Math.max(...this.obs) + 95 + Math.random() * 80);
      }
      if (this.obs.some((o) => Math.abs(o - 52) < 11 && this.y < 13)) this.over = 1;
    },
  };
  const p = picture(box, 'runner', { game: s });
  const jump = () => {
    if (calm.matches) return;
    s.on = true;
    p.run();
    if (!s.over && s.y < 1) s.v = 5.6;
  };
  box.style.cursor = 'pointer';
  box.addEventListener('pointerdown', jump);
  addEventListener('keydown', (e) => {
    if (e.code !== 'Space' || document.activeElement.closest('a, button, input, summary')) return;
    e.preventDefault();
    jump();
  });
  return p;
}

function hero(box) {
  const buttons = $$('.steps button');
  if (buttons.length) return stepped(box, buttons);
  const game = box.dataset.pic === 'runner';
  const p = game ? runner(box) : picture(box, box.dataset.pic);
  setTimeout(() => {
    p.play();
    if (!game) p.stop();
  }, 520);
  if (game) return;
  box.addEventListener('pointerenter', p.play);
  box.addEventListener('pointerleave', p.stop);
}

$$('.pic').forEach((box) => (box.classList.contains('hero') ? hero(box) : card(box)));

/* ---------- page to page ----------
   The picture you press becomes the picture at the top of its page, and goes back again.
   The arriving half of this is in _includes/head.html, because it has to run before first paint. */
addEventListener('pageswap', (e) => {
  if (!e.viewTransition || !e.activation) return;
  const to = new URL(e.activation.entry.url).pathname;
  const box = window.pictureFor(to);
  if (!box) return;
  box.style.viewTransitionName = 'pic';
  e.viewTransition.finished.finally(() => (box.style.viewTransitionName = ''));
});
addEventListener('click', (e) => {
  const a = e.target.closest('a[href]');
  if (!a || e.metaKey || e.ctrlKey || e.shiftKey || a.hash || a.href !== location.href.split('#')[0]) return;
  e.preventDefault();
  scrollTo({ top: 0, behavior: calm.matches ? 'auto' : 'smooth' });
});

/* ---------- work filter ---------- */
const filters = $$('[data-kind-filter]');
filters.forEach((f) =>
  f.addEventListener('click', () => {
    const tiles = $$('#grid li');
    const name = () => tiles.forEach((l, i) => (l.style.viewTransitionName = l.hidden ? 'none' : `tile-${i}`));
    const apply = () => {
      filters.forEach((b) => b.setAttribute('aria-pressed', b === f));
      tiles.forEach((l) => (l.hidden = !!f.dataset.kindFilter && l.dataset.kind !== f.dataset.kindFilter));
    };
    if (!document.startViewTransition || calm.matches) return apply();
    name();
    const vt = document.startViewTransition(() => {
      apply();
      name();
    });
    vt.ready.catch(() => {});
    vt.finished.finally(() => tiles.forEach((l) => (l.style.viewTransitionName = '')));
  }),
);

/* ---------- contents list on a post ---------- */
const toc = $('.toc');
const headings = $$('.art h2');
if (toc && headings.length > 1) {
  const marks = headings.map((h) => {
    const b = document.createElement('button');
    b.textContent = h.textContent;
    b.onclick = () => h.scrollIntoView({ behavior: calm.matches ? 'auto' : 'smooth' });
    toc.append(b);
    return b;
  });
  const spy = () => {
    const at = headings.findLastIndex((h) => h.getBoundingClientRect().top < 150);
    marks.forEach((b, i) => (b.className = i === at ? 'on' : i < at ? 'was' : ''));
  };
  toc.open = innerWidth > 860;
  toc.hidden = false;
  addEventListener('scroll', spy, { passive: true });
  spy();
}

/* ---------- ask ----------
   The answers are written in _data/ask.yml and picked by keyword. Nothing leaves the page. */
const ask = $('.ask');
if (ask) {
  const { projects, answers, unknown, email } = JSON.parse($('#ask-data').textContent);
  const rules = answers.map((a) => ({ ...a, test: new RegExp(a.match, 'i') }));
  const squares = $$('.shelf i', ask);
  const out = $('.ans', ask);
  let turn = 0;

  const reply = (q) => {
    const p = projects.find((p) => q.toLowerCase().includes(p.label.toLowerCase()));
    if (p) return { text: p.text, links: [p] };
    return rules.find((r) => r.test.test(q)) || { text: unknown, links: [{ label: 'Email me', url: 'mailto:' + email }] };
  };
  const answer = (q) => {
    const me = ++turn;
    const { text, links } = reply(q);
    squares.forEach((s) => (s.className = ''));
    out.textContent = '';
    const done = () => {
      squares.forEach((s) => (s.className = links.some((l) => l.url === s.dataset.url) ? 'hit' : ''));
      const p = document.createElement('p');
      p.textContent = text;
      const ul = document.createElement('ul');
      for (const l of links) {
        const a = document.createElement('a');
        a.href = l.url;
        a.textContent = l.label;
        ul.appendChild(document.createElement('li')).append(a);
      }
      out.append(p, ul);
    };
    if (calm.matches) return done();
    let i = 0;
    (function look() {
      if (me !== turn) return;
      if (i >= squares.length) return done();
      squares[i].className = 'on';
      if (i > 2) squares[i - 3].className = '';
      i++;
      setTimeout(look, 38);
    })();
  };

  $('form', ask).addEventListener('submit', (e) => {
    e.preventDefault();
    const input = e.target.q;
    if (input.value.trim()) answer(input.value.trim());
    else input.focus();
  });
  $$('.try button', ask).forEach((b) =>
    b.addEventListener('click', () => {
      $('input', ask).value = b.textContent;
      answer(b.textContent);
    }),
  );
}

/* ---------- copy email ---------- */
$$('[data-copy]').forEach((b) => {
  const label = b.textContent;
  let timer;
  b.addEventListener('click', async () => {
    b.style.minWidth = b.offsetWidth + 'px';
    try {
      await navigator.clipboard.writeText(b.dataset.copy);
      b.textContent = 'Email copied';
    } catch (e) {
      b.textContent = b.dataset.copy; /* clipboard blocked: show it so it can be copied by hand */
    }
    clearTimeout(timer);
    timer = setTimeout(() => (b.textContent = label), 2600);
  });
});

/* ---------- light and dark, changed over pixel by pixel ---------- */
const system = matchMedia('(prefers-color-scheme: dark)');
const tint = () => dispatchEvent(new Event('tint'));
system.addEventListener('change', tint);

$('#theme').addEventListener('click', () => {
  if ($('#fade')) return;
  const dark = root.dataset.theme ? root.dataset.theme === 'dark' : system.matches;
  const flip = () => {
    root.dataset.theme = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset.theme);
    } catch (e) {
      /* storage blocked: the choice lasts for this page */
    }
    tint();
  };
  if (calm.matches) return flip();
  const c = document.createElement('canvas');
  const x = c.getContext('2d');
  const k = innerWidth < 700 ? 14 : 20;
  c.id = 'fade';
  c.width = Math.ceil(innerWidth / k);
  c.height = Math.ceil(innerHeight / k);
  document.body.append(c);
  x.fillStyle = dark ? '#ffffff' : '#0b1512';
  let n = 0;
  let clearing = false;
  (function frame() {
    const limit = (++n / 7) * 256;
    for (let y = 0; y < c.height; y++) {
      for (let q = 0; q < c.width; q++) {
        if (BAYER[(y & 7) * 8 + (q & 7)] >= limit) continue;
        if (clearing) x.clearRect(q, y, 1, 1);
        else x.fillRect(q, y, 1, 1);
      }
    }
    if (n >= 7) {
      if (clearing) return c.remove();
      flip();
      clearing = true;
      n = 0;
    }
    setTimeout(frame, 32);
  })();
});

/* coming back with the back button: the page may have been kept from before the theme changed */
addEventListener('pageshow', (e) => {
  if (!e.persisted) return;
  try {
    const stored = localStorage.getItem('theme');
    if (stored && stored !== root.dataset.theme) {
      root.dataset.theme = stored;
      tint();
    }
  } catch (err) {
    /* storage blocked */
  }
});
