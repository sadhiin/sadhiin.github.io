/* Draws one project picture. The drawings themselves are in scenes.js. */
import { scenes, seconds, setInks } from './scenes.js';

export const calm = matchMedia('(prefers-reduced-motion: reduce)');

/* Colours come from the CSS variables, so a change in site.css reaches the pictures too. */
const probe = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
const rgb = (colour) => {
  probe.fillStyle = colour;
  probe.fillRect(0, 0, 1, 1);
  return [...probe.getImageData(0, 0, 1, 1).data.slice(0, 3)];
};
const inks = (box) => {
  const s = getComputedStyle(box);
  return { desk: rgb(s.backgroundColor), paper: rgb(s.color), key: rgb(s.getPropertyValue('--key').trim()) };
};

/* One picture. It rests on its last frame, plays when asked, and always finishes what it started.
   options: once  play() does not loop
            tick  called with p on every frame
            game  live state for the playable runner */
export function picture(box, id, { once, tick, game } = {}) {
  const name = scenes[id] ? id : 'fallback';
  const full = seconds[name] * 1000;
  const canvas = box.querySelector('canvas');
  const g = canvas.getContext('2d');
  let W = 0;
  let H = 0;
  let colours;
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
    setInks((colours = colours || inks(box)));
    const s = Math.min(W / 200, H / 130);
    const tx = (W - 200 * s) / 2;
    const ty = (H - 130 * s) / 2;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.clearRect(0, 0, W, H);
    g.setTransform(s, 0, 0, s, tx, ty);
    g.save();
    scenes[name](g, p, clock, { l: -tx / s, r: 200 + tx / s, t: -ty / s, b: 130 + ty / s }, game);
    g.restore();
    if (tick) tick(p);
  }

  function resize() {
    const k = Math.min(2, devicePixelRatio || 1);
    const w = Math.ceil(box.offsetWidth * k);
    const h = Math.ceil(box.offsetHeight * k);
    if (!w || !h || (w === W && h === H)) return;
    W = canvas.width = w;
    H = canvas.height = h;
    paint();
  }

  function step(now) {
    raf = 0;
    /* the runner's rules are written for 20 steps a second */
    if (!(game && game.on) || now - last > 45) {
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
    last = performance.now();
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
