/* The loose sheets behind the opening. They fly about, a question files them into a row,
   and then they stop. Nothing here knows about answers. */
import { calm } from './pictures.js';
import { seeded } from './scenes.js';

const rnd = seeded(41);
const { sin, cos, sqrt, abs, hypot } = Math;

/* Six kinds of messy page: letter, table, chart, form, bad scan, scribbled notes. */
function face(k) {
  const c = document.createElement('canvas');
  c.width = 300;
  c.height = 424;
  const g = c.getContext('2d');
  const line = (x, y, w, h = 5, colour = '#9aa7ba') => {
    g.fillStyle = colour;
    g.fillRect(x, y, w, h);
  };
  const title = (w) => line(30, 34, w, 12, '#5d6c86');
  line(0, 0, 300, 424, ['#fff', '#fff', '#fdfdfb', '#f3f6fa', '#e9e6de', '#fffbe8'][k]);
  if (k === 0 || k === 4) {
    title(120);
    for (let i = 0; i < 20; i++) line(30, 72 + i * 16, i % 6 === 5 ? 120 + rnd() * 60 : 200 + rnd() * 40);
  }
  if (k === 4) {
    line(0, 0, 70, 424, '#00000012');
    line(0, 300, 300, 60, '#00000012');
  }
  if (k === 1) {
    title(90);
    for (let r = 0; r < 13; r++) {
      line(30, 76 + r * 25, 240, 1, '#c3ccd8');
      for (let q = 0; q < 4; q++) line(34 + q * 62, 84 + r * 25, 18 + rnd() * 32, 6);
    }
  }
  if (k === 2) {
    title(150);
    for (let i = 0; i < 7; i++) {
      const h = 40 + rnd() * 110;
      line(36 + i * 34, 230 - h, 22, h, i === 4 ? '#2453d6' : '#b3c2dc');
    }
    for (let i = 0; i < 8; i++) line(30, 262 + i * 16, 190 + rnd() * 50);
  }
  if (k === 3) {
    g.strokeStyle = '#9aa7ba';
    for (let i = 0; i < 8; i++) {
      line(30, 40 + i * 46, 60 + rnd() * 30);
      g.strokeRect(30, 52 + i * 46, 240, 22);
      if (i % 2) line(38, 60 + i * 46, 60 + rnd() * 100, 6, '#5d6c86');
    }
  }
  if (k === 5) {
    g.strokeStyle = '#4a5a75';
    g.lineWidth = 2.4;
    for (let i = 0; i < 11; i++) {
      const y = 50 + i * 32;
      const end = 120 + rnd() * 140;
      g.beginPath();
      g.moveTo(30, y);
      for (let x = 30; x < end; x += 7) g.lineTo(x, y + (rnd() - 0.5) * 16);
      g.stroke();
    }
  }
  return `url(${c.toDataURL()})`;
}

export function desk(box) {
  const faces = [0, 1, 2, 3, 4, 5].map(face);
  const count = innerWidth <= 860 ? 16 : 34;
  let W = 0;
  let H = 0;
  let filed = false;
  let time = 0;
  let raf = 0;
  let last = 0;
  let seen = true;

  /* p: x, y, z, then the three turns. v: how fast each is changing. */
  const sheets = Array.from({ length: count }, () => {
    const el = document.createElement('div');
    el.className = 'sheet';
    el.style.backgroundImage = faces[Math.floor(rnd() * 6)];
    box.append(el);
    return {
      el,
      a: rnd() * 6.28,
      b: rnd() * 6.28,
      w: 0.25 + rnd() * 0.5,
      rx: 0.16 + rnd() * 0.5,
      ry: 0.15 + rnd() * 0.42,
      z: -700 + rnd() * 700,
      k: 18 + rnd() * 16,
      p: [0, 0, 0, 0, 0, 0],
      v: [0, 0, 0, 0, 0, 0],
    };
  });

  const goal = (s, i) => {
    if (!filed) {
      const a = s.a + time * s.w;
      return [
        W * 0.5 + cos(a) * W * s.rx,
        H * 0.5 + sin(a * 1.3 + s.b) * H * s.ry,
        s.z + sin(a) * 120,
        sin(time * 0.9 + s.b) * 50,
        cos(time * 0.7 + s.a) * 60,
        sin(time * 0.5 + s.a) * 70,
      ];
    }
    const u = i / (count - 1) - 0.5;
    return [W * 0.5 + u * W * 0.96, H * 0.5 - u * 40, -200 + u * 120, 0, -56, 0];
  };
  const put = ({ el, p }) => {
    const [x, y, z, a, b, c] = p.map((n) => n.toFixed(1));
    el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateX(${a}deg) rotateY(${b}deg) rotateZ(${c}deg)`;
  };
  const settle = () =>
    sheets.forEach((s, i) => {
      s.p = goal(s, i);
      s.v.fill(0);
      put(s);
    });

  function frame(now) {
    raf = 0;
    const dt = Math.min(0.033, (now - last) / 1000);
    last = now;
    time += dt;
    let moving = !filed;
    sheets.forEach((s, i) => {
      const g = goal(s, i);
      const drag = 2 * sqrt(s.k);
      for (let d = 0; d < 6; d++) {
        s.v[d] += ((g[d] - s.p[d]) * s.k - s.v[d] * drag) * dt;
        s.p[d] += s.v[d] * dt;
        moving = moving || abs(s.v[d]) > 0.5 || abs(g[d] - s.p[d]) > 0.5;
      }
      put(s);
    });
    if (moving && seen) raf = requestAnimationFrame(frame);
  }
  const wake = () => {
    if (raf || calm.matches || !seen) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  };

  new ResizeObserver(() => {
    const first = !W;
    W = box.clientWidth;
    H = box.clientHeight;
    if (first || calm.matches) settle();
    wake();
  }).observe(box);
  new IntersectionObserver(([e]) => {
    seen = e.isIntersecting;
    wake();
  }).observe(box);

  /* a mouse can push the sheets about */
  let at = null;
  box.parentElement.addEventListener('pointermove', (e) => {
    const r = box.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (at && !calm.matches && e.pointerType === 'mouse') {
      for (const s of sheets) {
        const near = hypot(s.p[0] - x, s.p[1] - y);
        if (near > 240) continue;
        const f = (1 - near / 240) * 9;
        s.v[0] += (x - at[0]) * f;
        s.v[1] += (y - at[1]) * f;
        s.v[4] += (x - at[0]) * f * 0.35;
      }
      wake();
    }
    at = [x, y];
  });
  box.parentElement.addEventListener('pointerleave', () => (at = null));

  let riffling = [];
  return {
    /* Put the sheets in a row and run a finger along them. Called for each page looked at. */
    riffle() {
      filed = true;
      if (calm.matches) return settle();
      riffling.forEach(clearTimeout);
      riffling = sheets.map((s, n) =>
        setTimeout(() => {
          s.v[1] -= 420;
          s.v[4] += 160;
          wake();
        }, n * 12),
      );
      wake();
    },
  };
}
