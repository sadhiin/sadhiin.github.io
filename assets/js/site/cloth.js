/* Jamdani, the Dhaka weave: a picture made on a grid of threads, long before pixels. */
import { BAYER, calm, cell, tones } from './pixels.js';
import { seeded } from './scenes.js';

const mod = (a, n) => ((a % n) + n) % n;
const clamp = (v) => Math.max(0, Math.min(1, v));
const smooth = (v) => ((v = clamp(v)), v * v * (3 - 2 * v));

/* ---------- opening ----------
   A length of cloth. Disturb it and it puts itself back in order. */
const REPEAT = 26;

/* 0 plain ground, 1 pattern thread, 2 marigold thread */
function field(x, y) {
  const row = Math.floor(y / (REPEAT / 2));
  let best = 99;
  let a = 0;
  let b = 0;
  /* the motifs sit like bricks, so the nearest one is in this half row or the next */
  for (const r of [row, row + 1]) {
    const X = Math.abs(mod(x + (r & 1) * (REPEAT / 2) + REPEAT / 2, REPEAT) - REPEAT / 2);
    const Y = Math.abs(y - r * (REPEAT / 2));
    if (X + Y < best) {
      best = X + Y;
      a = X;
      b = Y;
    }
  }
  if (best <= 2) return 2;
  if (best === 11 || (best === 9 && a & 1)) return 1;
  if (a === b && a < 6) return 1;
  if ((a < 2 && b < 8) || (b < 2 && a < 8)) return 1;
  return 0;
}

export function openingCloth(canvas) {
  const box = canvas.parentElement;
  const screen = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let ink, key, mess, rx, ry, image, colours;
  let raf = 0;
  let last = 0;
  let began = 0;
  let wake = 0;
  let seen = true;
  let px = -1;
  let py = -1;
  let lx = -1;
  let ly = -1;

  /* it assembles itself on the first visit; after that it is simply there */
  let intro = !calm.matches;
  try {
    if (sessionStorage.getItem('cloth')) intro = false;
    sessionStorage.setItem('cloth', '1');
  } catch (e) {
    /* storage blocked: the intro just plays again */
  }

  function build() {
    const k = cell();
    const w = Math.ceil(box.clientWidth / k);
    const h = Math.ceil(box.clientHeight / k);
    if (!w || (w === W && h === H)) return;
    W = canvas.width = w;
    H = canvas.height = h;
    image = screen.createImageData(W, H);
    ink = new Uint8Array(W * H);
    key = new Uint8Array(W * H);
    mess = new Float32Array(W * H);
    rx = new Int16Array(W * H);
    ry = new Int16Array(W * H);
    const random = seeded(3);
    const small = innerWidth <= 860;
    const thread = small ? 3 : 4;
    for (let y = 0, i = 0; y < H; y++) {
      for (let x = 0; x < W; x++, i++) {
        rx[i] = (random() - 0.5) * 90;
        ry[i] = (random() - 0.5) * 70;
        /* fades out before it reaches the words */
        const show = small ? 1 - smooth((y / H - 0.3) / 0.2) : smooth((x / W - 0.46) / 0.34);
        if (!show) continue;
        /* hanging folds: they shade the cloth and pull its pattern sideways */
        const fold = x * (small ? 0.075 : 0.052) + 0.9 * Math.sin(y * 0.011 + x * 0.006);
        const light = 0.56 + 0.44 * Math.sin(fold);
        const u = Math.round((x + 5 * Math.cos(fold)) / thread);
        const v = Math.round((y + 3 * Math.sin(fold + 0.8)) / thread);
        const kind = field(u, v);
        ink[i] = 255 * show * (kind === 1 ? 0.5 + 0.5 * light : 0.14 * light * light);
        key[i] = kind === 2 ? 255 * show * (0.6 + 0.4 * light) : 0;
      }
    }
    if (intro && !began) {
      mess.fill(1);
      began = performance.now();
    }
    paint(0);
  }

  function paint(t) {
    colours = colours || tones(box);
    const out = new Uint32Array(image.data.buffer);
    for (let y = 0, i = 0; y < H; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < W; x++, i++) {
        let s = i;
        const m = mess[i];
        if (m > 0.02) {
          let a = Math.abs(x + ((rx[i] * m) | 0));
          let b = Math.abs(y + ((ry[i] * m) | 0));
          if (a >= W) a = 2 * W - 2 - a;
          if (b >= H) b = 2 * H - 2 - b;
          s = b * W + a;
        }
        const th = BAYER[row + (x & 7)];
        const glint = 0.76 + 0.24 * Math.sin(t * 1.3 + (x >> 4) * 1.7 + (y >> 4) * 2.3);
        out[i] = key[s] * glint > th ? colours.key : ink[s] > th ? colours.ink : colours.bg;
      }
    }
    screen.putImageData(image, 0, 0);
  }

  function settle(now, dt) {
    const t = (now - began) / 1000;
    if (began && t < 1.9) {
      for (let y = 0; y < H; y++) {
        const z = clamp(1 - (t * 1.05 - (y / H) * 0.95) * 1.55);
        for (let i = y * W; i < (y + 1) * W; i++) mess[i] = Math.min(mess[i], z * z);
      }
    } else {
      const f = Math.exp(-dt * 2.7);
      for (let i = 0; i < mess.length; i++) if (mess[i]) mess[i] = mess[i] < 0.02 ? 0 : mess[i] * f;
    }
  }

  function scatter() {
    const r = innerWidth < 700 ? 17 : 26;
    const X = (px / cell()) | 0;
    const Y = (py / cell()) | 0;
    for (let y = Math.max(0, Y - r); y < Math.min(H, Y + r); y++) {
      for (let x = Math.max(0, X - r); x < Math.min(W, X + r); x++) {
        const d = ((x - X) ** 2 + (y - Y) ** 2) / (r * r);
        if (d < 1) mess[y * W + x] = Math.max(mess[y * W + x], (1 - d) * 0.62);
      }
    }
  }

  function step(now) {
    raf = 0;
    if (!seen) return;
    if (now - last > 42) {
      const dt = Math.min(0.12, (now - last) / 1000);
      last = now;
      settle(now, dt);
      if (px >= 0 && (px !== lx || py !== ly)) {
        scatter();
        lx = px;
        ly = py;
        wake = now;
      }
      paint(now / 1000);
      if (now - wake > 5000) return; /* left alone, it rests */
    }
    raf = requestAnimationFrame(step);
  }

  function stir() {
    wake = performance.now();
    if (raf || calm.matches) return;
    last = wake - 50;
    raf = requestAnimationFrame(step);
  }

  const touch = (e) => {
    const r = canvas.getBoundingClientRect();
    px = e.clientX - r.left;
    py = e.clientY - r.top;
    stir();
  };
  box.addEventListener('pointermove', touch);
  box.addEventListener('pointerdown', touch);
  box.addEventListener('pointerleave', () => (px = py = -1));
  new IntersectionObserver((e) => {
    seen = e[0].isIntersecting;
    if (seen) stir();
  }).observe(box);
  new ResizeObserver(build).observe(box);
  addEventListener('tint', () => {
    colours = null;
    paint(0);
  });
  build();
  stir();
}

/* ---------- footer ----------
   The border of the cloth, woven row by row when you reach it. */
function border(x, y, H) {
  const X = mod(x, 26) - 13;
  const a = Math.abs(X);
  const b = Math.abs(y - 14);
  const d = a + b;
  if (y < 2 || y > H - 3) return (x & 1) === (y & 1) ? 1 : 0;
  if (y === 3 || y === H - 4) return 1;
  if (y < 7) return a % 6 <= 6 - y ? 1 : 0;
  if (y > H - 8) return a % 6 <= y - (H - 7) ? 1 : 0;
  if (d === 11 || (d === 9 && a & 1)) return 1;
  if (d <= 2) return 2;
  if (a === b && a < 6) return 1;
  if ((a < 2 && b < 8) || (b < 2 && a < 8)) return 1;
  return 13 - a + b <= 2 ? 1 : 0;
}

export function footerCloth(canvas) {
  const screen = canvas.getContext('2d');
  const css = (v) => `rgb(${v & 255},${(v >> 8) & 255},${(v >> 16) & 255})`;
  let W, H, colours;
  let row = 0;
  let raf = 0;
  let last = 0;

  const line = (y) => {
    for (let x = 0; x < W; x++) {
      const v = border(x - (W >> 1), y, H);
      if (!v) continue;
      screen.fillStyle = css(v === 2 ? colours.key : colours.ink);
      screen.fillRect(x, y, 1, 1);
    }
  };
  const size = () => {
    colours = tones(canvas.parentElement);
    W = canvas.width = Math.ceil(canvas.clientWidth / 6);
    H = canvas.height = Math.ceil(canvas.clientHeight / 6);
    if (calm.matches) row = H;
    for (let y = 0; y < Math.min(row, H); y++) line(y);
  };
  const step = (now) => {
    raf = 0;
    if (now - last > 46) {
      last = now;
      screen.clearRect(0, row, W, 1);
      line(row++);
      if (row >= H) return;
      /* the thread being laid */
      screen.fillStyle = css(colours.key);
      screen.fillRect(0, row, W, 1);
    }
    raf = requestAnimationFrame(step);
  };
  const weave = () => {
    if (calm.matches || raf) return;
    row = 0;
    screen.clearRect(0, 0, W, H);
    raf = requestAnimationFrame(step);
  };

  new ResizeObserver(size).observe(canvas);
  size();
  const reached = new IntersectionObserver(
    (e) => {
      if (!e[0].isIntersecting) return;
      reached.disconnect();
      weave();
    },
    { threshold: 0.5 },
  );
  reached.observe(canvas);
  canvas.addEventListener('click', weave);
  addEventListener('tint', size);
}
