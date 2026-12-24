/* Ordered dithering: every tone becomes a pattern of on/off pixels. */
import { scenes, seconds } from './scenes.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* 8 x 8 Bayer thresholds, 0 to 255 */
export const BAYER = [];
for (let y = 0; y < 8; y++) {
  for (let x = 0; x < 8; x++) {
    let v = 0;
    for (let b = 0; b < 3; b++) {
      const a = (x >> b) & 1;
      const c = (y >> b) & 1;
      v = v * 4 + ((a ^ c) * 2 + c);
    }
    BAYER.push(((v + 0.5) / 64) * 255);
  }
}

/* screen pixels per drawn pixel */
export const cell = () => (innerWidth < 700 ? 2 : 3);

/* Colours come from the CSS variables, packed the way ImageData wants them. */
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const pack = (colour) => {
  probe.fillStyle = '#000';
  probe.fillStyle = colour;
  probe.fillRect(0, 0, 1, 1);
  const [r, g, b] = probe.getImageData(0, 0, 1, 1).data;
  return (255 << 24) | (b << 16) | (g << 8) | r;
};
export const tones = (el) => {
  const s = getComputedStyle(el);
  return { ink: pack(s.color), bg: pack(s.backgroundColor), key: pack(s.getPropertyValue('--key').trim()) };
};

/* One picture. It rests on its last frame, plays when asked, and always finishes what it started.
   options: once  play() does not loop
            tick  called with p on every frame
            game  live state for the playable runner */
export function picture(box, id, { once, tick, game } = {}) {
  const name = scenes[id] ? id : 'fallback';
  const full = seconds[name] * 1000;
  const canvas = box.querySelector('canvas');
  const screen = canvas.getContext('2d');
  const sketch = document.createElement('canvas');
  const g = sketch.getContext('2d', { willReadFrequently: true });
  let W = 0;
  let H = 0;
  let image, colours;
  let raf = 0;
  let last = 0;
  let clock = 0;
  let p = 1;
  let from = 0;
  let to = 1;
  let began = 0;
  let length = full;
  let rest = 0;
  let wanted = false;

  function paint() {
    if (!W) return;
    colours = colours || tones(box);
    const s = Math.min(W / 200, H / 130);
    const tx = (W - 200 * s) / 2;
    const ty = (H - 130 * s) / 2;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#000';
    g.fillRect(0, 0, W, H);
    g.setTransform(s, 0, 0, s, tx, ty);
    g.save();
    scenes[name](g, p, clock, { l: -tx / s, r: 200 + tx / s, t: -ty / s, b: 130 + ty / s }, game);
    g.restore();
    const from = g.getImageData(0, 0, W, H).data;
    const out = new Uint32Array(image.data.buffer);
    for (let y = 0, i = 0; y < H; y++) {
      const row = (y & 7) * 8;
      for (let x = 0; x < W; x++, i++) {
        const m = BAYER[row + (x & 7)];
        out[i] = from[i * 4 + 1] > m ? colours.key : from[i * 4] > m ? colours.ink : colours.bg;
      }
    }
    screen.putImageData(image, 0, 0);
    if (tick) tick(p);
  }

  function resize() {
    const k = cell();
    const w = Math.ceil(box.offsetWidth / k);
    const h = Math.ceil(box.offsetHeight / k);
    if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = sketch.width = w;
    H = canvas.height = sketch.height = h;
    image = screen.createImageData(W, H);
    paint();
  }

  /* about 20 frames a second: pixels should step, not glide */
  function step(now) {
    raf = 0;
    if (now - last > 45) {
      clock += Math.min(0.1, (now - last) / 1000);
      last = now;
      if (game && game.on) {
        game.step();
      } else {
        const k = Math.min(1, (now - began) / length);
        p = from + (to - from) * k;
        if (k >= 1) {
          if (!wanted || once) return paint();
          if (game) {
            began = now;
          } else {
            rest = rest || now;
            if (now - rest > 1500) {
              rest = 0;
              began = now;
            }
          }
        }
      }
      paint();
    }
    raf = requestAnimationFrame(step);
  }

  function run() {
    if (raf) return;
    last = performance.now() - 60;
    raf = requestAnimationFrame(step);
  }

  new ResizeObserver(resize).observe(box);
  resize();
  addEventListener('tint', () => {
    colours = null;
    paint();
  });

  return {
    run,
    play() {
      if (calm.matches) return;
      wanted = true;
      if (raf) return;
      from = 0;
      to = 1;
      length = full;
      rest = 0;
      began = performance.now();
      run();
    },
    stop() {
      wanted = false;
    },
    /* play from a to b, for the step buttons on a project page */
    go(a, b, scale = 1) {
      if (calm.matches) {
        p = b;
        return paint();
      }
      wanted = false;
      from = a;
      to = b;
      length = full * (b - a) * scale;
      began = performance.now();
      run();
      return length;
    },
  };
}
