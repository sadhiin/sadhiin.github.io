/* The little story each project picture tells, drawn as flat paper shapes in a 200 x 130 space.
   T(v) is tone, from the desk (0) to the paper (255). K(v) is the highlighter: the one thing that matters.
   p runs 0 to 1 through the story and p = 1 is the still picture. pictures.js sets the colours. */
let desk = [0, 0, 0];
let paper = [255, 255, 255];
let key = [255, 224, 74];
export const setInks = (inks) => ({ desk, paper, key } = inks);
const mixed = (to, v) => {
  const k = Math.max(0, Math.min(1, v / 255));
  return `rgb(${desk.map((c, i) => Math.round(c + (to[i] - c) * k))})`;
};
const T = (v) => mixed(paper, v),
  K = (v) => mixed(key, v);
const S = (p, a, b) => {
    p = Math.max(0, Math.min(1, (p - a) / (b - a)));
    return p * p * (3 - 2 * p);
  },
  mixn = (a, b, k) => a + (b - a) * k;
export const seeded = (s) => () => ((s = (Math.imul(s ^ (s >>> 15), 2246822519) + 0x6d2b79f5) | 0) >>> 0) / 4294967296;
const rect = (g, x, y, w, h, c) => {
    g.fillStyle = c;
    g.fillRect(x, y, w, h);
  },
  disc = (g, x, y, r, c) => {
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, Math.max(0, r), 0, 7);
    g.fill();
  };
const lin = (g, x0, y0, x1, y1, ...s) => {
    const l = g.createLinearGradient(x0, y0, x1, y1);
    s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c));
    return l;
  },
  rad = (g, x, y, r, x1, y1, r1, ...s) => {
    const l = g.createRadialGradient(x, y, r, x1, y1, r1);
    s.forEach((c, i) => l.addColorStop(i / (s.length - 1), c));
    return l;
  };
const part = (g, q, len, c, w = 2) => {
  if (q <= 0) return;
  g.save();
  g.strokeStyle = c;
  g.lineWidth = w;
  g.setLineDash([len * q, len * 2]);
  g.stroke();
  g.restore();
};
/* Keys match `art:` in _portfolio/*.md. A project without a scene gets `fallback`. */
export const scenes = {
  /* sheets land in a pile, and the top one has a marked line */
  fallback(g, p) {
    for (let i = 0; i < 4; i++) {
      const q = S(p, i * 0.17, i * 0.17 + 0.3);
      if (!q) continue;
      g.save();
      g.translate(100, 65 - (1 - q) * 90);
      g.rotate([-0.2, 0.14, -0.07, 0.02][i]);
      rect(g, -34, -46, 68, 92, T(120 + i * 45));
      for (let n = 0; n < 9; n++) rect(g, -25, -34 + n * 8, [50, 44, 50, 30, 48, 50, 38, 46, 22][n], 2.6, T(50));
      g.restore();
    }
    const m = S(p, 0.8, 1);
    g.save();
    g.translate(100, 65);
    g.rotate(0.02);
    rect(g, -27, -4.6, 50 * m, 6.4, K(255));
    if (m) rect(g, -25, -2.8, 46 * m, 2.6, T(30));
    g.restore();
  },
  /* a scan passes over the pages, one line lights up, and the answer keeps a thread back to it */
  askturing(g, p, t, b) {
    rect(g, b.l, b.t, b.r - b.l, b.b - b.t, lin(g, 0, b.t, 0, b.b, T(0), T(46)));
    const page = (x, y, a, c, d) => {
      g.save();
      g.translate(x, y);
      g.rotate(a);
      rect(g, 0, 0, 64, 90, lin(g, 0, 0, 64, 90, T(c), T(d)));
      for (let i = 0; i < 11; i++) {
        const w = [50, 46, 52, 30, 0, 51, 48, 52, 44, 50, 24][i];
        rect(g, 6, 9 + i * 7, w, 2.6, T(20));
      }
      g.restore();
    };
    page(8, 8, -0.13, 96, 40);
    page(20, 20, -0.05, 150, 80);
    page(38, 20, 0.02, 255, 190);
    const a = S(p, 0.03, 0.38),
      y = 22 + a * 86;
    if (p < 0.42) {
      g.save();
      g.beginPath();
      g.rect(34, 18, 72, 96);
      g.clip();
      rect(g, 30, y - 16, 80, 16, lin(g, 0, y - 16, 0, y, K(0), K(150)));
      rect(g, 30, y, 80, 1.6, K(255));
      g.restore();
    }
    const f = S(p, 0.36, 0.46);
    if (f > 0) {
      g.save();
      g.translate(38, 20);
      g.rotate(0.02);
      rect(g, 4, 56.4, 56 * f, 6.4, K(255));
      rect(g, 6, 58, 48 * f, 2.6, T(20));
      g.restore();
    }
    g.beginPath();
    g.moveTo(98, 80);
    g.bezierCurveTo(116, 82, 112, 56, 130, 56);
    part(g, S(p, 0.46, 0.6), 46, K(255), 2);
    const q = S(p, 0.56, 0.66);
    if (q > 0) {
      rect(g, 130, 28, 60 * q, 58, T(235));
      if (q > 0.98) {
        for (let i = 0; i < 5; i++) {
          const w = [46, 40, 48, 34, 26][i] * S(p, 0.66 + i * 0.05, 0.74 + i * 0.05);
          rect(g, 136, 36 + i * 8, w, 2.8, T(15));
        }
        const z = S(p, 0.92, 1);
        rect(g, 136 + 30 * 1, 66.4, 6 * z, 6 * z, K(255));
      }
    }
  },
  /* speech, then the words that earned the score */
  inument(g, p, t, b) {
    const n = Math.ceil((b.r - b.l) / 4.4),
      c = (b.l + b.r) / 2;
    for (let i = 0; i < n; i++) {
      const x = b.l + i * 4.4,
        k = i * 4.4 + b.l,
        e = 0.35 + 0.65 * Math.abs(Math.sin(k * 0.043 + 1) * Math.cos(k * 0.019)),
        h =
          (6 + 44 * e * (0.55 + 0.45 * Math.abs(Math.sin(i * 1.7 + t * 3.2 * (p < 1 ? 1 : 0))))) *
          S(p, -0.1 + (i / n) * 0.3, 0.05 + (i / n) * 0.3),
        on = x > 92 && x < 134,
        sel = S(p, 0.42, 0.54);
      const y = 84;
      rect(g, x, y - h / 2, 2.6, h, on && sel > 0.5 ? K(255) : T(on ? 230 : mixn(210, 95, sel)));
    }
    const s = S(p, 0.44, 0.56);
    if (s > 0) {
      g.strokeStyle = T(255);
      g.lineWidth = 1.6;
      const w = 48 * s;
      g.strokeRect(113 - w / 2, 50, w, 68);
      const u = S(p, 0.56, 0.68);
      g.beginPath();
      g.moveTo(113, 50);
      g.lineTo(113, 34);
      part(g, u, 16, T(255), 1.6);
    }
    for (let i = 0; i < 5; i++) {
      const z = S(p, 0.66 + i * 0.045, 0.74 + i * 0.045);
      rect(g, 75 + i * 16, 16, 12, 12, T(70));
      if (z > 0 && i < 4) rect(g, 75 + i * 16 + 6 - 6 * z, 16 + 6 - 6 * z, 12 * z, 12 * z, K(255));
    }
  },
  /* found pages are judged; the weak ones go, and a better one arrives from the web */
  crag(g, p, t, b) {
    const gx = 152,
      gy = 65,
      r = 40,
      ro = t * 0.35;
    disc(g, gx, gy, r, rad(g, gx - 14, gy - 16, 4, gx, gy, r, T(12), T(70), T(225)));
    g.save();
    g.beginPath();
    g.arc(gx, gy, r, 0, 7);
    g.clip();
    g.strokeStyle = T(255);
    g.lineWidth = 1.3;
    for (let i = 0; i < 6; i++) {
      const q = Math.cos((i / 6) * Math.PI + ro);
      g.beginPath();
      g.ellipse(gx, gy, Math.abs(q) * r, r, 0, 0, 7);
      g.stroke();
    }
    for (const y of [-24, -8, 8, 24]) {
      const w = Math.sqrt(r * r - y * y);
      g.beginPath();
      g.ellipse(gx, gy + y, w, w * 0.16, 0, 0, 7);
      g.stroke();
    }
    g.restore();
    const go = S(p, 0.62, 0.84);
    const doc = (x, y, k, key) => {
      if (k <= 0) return;
      const c = key ? K : T;
      g.save();
      g.translate(x, y);
      rect(g, -11, -14, 22, 28, key ? K(255) : T(225 * k));
      for (let i = 0; i < 4; i++) rect(g, -7, -9 + i * 5.4, [14, 11, 14, 8][i], 2, T(key ? 40 : 0));
      g.restore();
    };
    const P = [
      [22, 30],
      [52, 30],
      [22, 66],
      [52, 66],
      [37, 102],
    ];
    P.forEach(([x, y], i) => {
      const inn = S(p, i * 0.045, 0.12 + i * 0.045),
        bad = i != 1 && i != 2,
        w = S(p, 0.34 + i * 0.035, 0.46 + i * 0.035);
      if (i == 4 && go > 0) {
        return;
      }
      doc(x, y + (1 - inn) * 12, inn * (bad ? 1 - w * 0.86 : 1), false);
      if (bad && w > 0 && w <= 1) {
        g.strokeStyle = T(255 * (1 - S(p, 0.6, 0.75) * 0.6));
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(x - 6 * w, y - 6 * w);
        g.lineTo(x + 6 * w, y + 6 * w);
        g.moveTo(x + 6 * w, y - 6 * w);
        g.lineTo(x - 6 * w, y + 6 * w);
        g.stroke();
      }
    });
    if (go > 0) {
      g.beginPath();
      g.moveTo(gx - r + 4, gy + 18);
      g.quadraticCurveTo(84, 112, 56, 102);
      part(g, go, 62, K(255), 2);
      const k = S(p, 0.78, 0.96);
      doc(mixn(100, 37, k), mixn(98, 102, k), k, true);
    }
  },
  /* a question becomes a sweep over the table; matching rows stay */
  easyquery(g, p, t, b) {
    const q = S(p, 0.1, 0.62),
      x = mixn(b.l, b.r, q);
    for (let r = 0; r < 8; r++)
      for (let c = 0; c < 6; c++) {
        const X = 24 + c * 26,
          Y = 14 + r * 13.4,
          past = X + 12 < x,
          hit = r == 2 || r == 5;
        rect(g, X, Y, 22, 9.6, r == 0 ? T(230) : past && hit ? K(255) : T(past ? 26 : 120 - c * 7 + ((r * 5 + c * 3) % 4) * 18));
      }
    if (q > 0 && q < 1) {
      rect(g, x - 14, b.t, 14, b.b - b.t, lin(g, x - 14, 0, x, 0, T(0), T(200)));
      rect(g, x, b.t, 2, b.b - b.t, K(255));
    }
  },
  /* links open outward from one page */
  deepcrawl(g, p, t, b) {
    const R = seeded(5),
      N = [[100, 65, -1, 0]];
    for (let l = 1; l < 4; l++) {
      const n = [0, 6, 13, 24][l];
      for (let i = 0; i < n; i++) {
        const a = (i / n) * 6.283 + l * 0.4 + R() * 0.16,
          d = [0, 25, 47, 70][l] + R() * 7;
        const pr = N.map((q, j) => [Math.hypot(q[0] - 100 - Math.cos(a) * d * 0.66, q[1] - 65 - Math.sin(a) * d * 0.5), j])
          .filter((q) => N[q[1]][3] == l - 1)
          .sort((a, b) => a[0] - b[0])[0][1];
        N.push([100 + Math.cos(a) * d * 1.25, 65 + Math.sin(a) * d * 0.8, pr, l]);
      }
    }
    const k = N.length - 9;
    N.forEach((n, i) => {
      if (n[2] < 0) return;
      const m = N[n[2]],
        q = S(p, 0.04 + (n[3] - 1) * 0.25 + (i % 7) * 0.015, 0.24 + (n[3] - 1) * 0.25 + (i % 7) * 0.015);
      g.beginPath();
      g.moveTo(m[0], m[1]);
      g.lineTo(n[0], n[1]);
      part(g, q, 40, T(150), 1.2);
    });
    N.forEach((n, i) => {
      const q = n[3] ? S(p, 0.2 + (n[3] - 1) * 0.25 + (i % 7) * 0.015, 0.3 + (n[3] - 1) * 0.25 + (i % 7) * 0.015) : 1,
        s = [17, 10, 7, 5][n[3]] * q;
      rect(g, n[0] - s / 2, n[1] - s / 2, s, s, i == k && p > 0.9 ? K(255) : T(255));
    });
    if (p > 0.88) {
      const s = 5 + 7 * S(p, 0.88, 1);
      rect(g, N[k][0] - s / 2, N[k][1] - s / 2, s, s, K(255));
    }
  },
  /* a video plays and its words come out below */
  youtube(g, p, t, b) {
    rect(g, 38, 12, 124, 70, lin(g, 38, 12, 162, 82, T(235), T(70)));
    const z = 1 - S(p, 0.02, 0.14),
      k = p >= 1 ? 1 : Math.max(z, 0);
    if (k > 0) {
      g.fillStyle = T(0);
      g.beginPath();
      g.moveTo(90, 32);
      g.lineTo(90, 62);
      g.lineTo(116, 47);
      g.fill();
    } else {
      for (let i = 0; i < 20; i++) {
        const h = 5 + 22 * Math.abs(Math.sin(i * 1.3 + t * 4) * Math.cos(i * 0.6 - t * 2));
        rect(g, 52 + i * 4.9, 47 - h / 2, 2.8, h, T(0));
      }
    }
    const q = S(p, 0.1, 0.85);
    rect(g, 38, 86, 124, 3, T(70));
    rect(g, 38, 86, 124 * q, 3, K(255));
    for (let i = 0; i < 4; i++) rect(g, 38, 97 + i * 7, [124, 112, 120, 64][i] * S(p, 0.2 + i * 0.17, 0.4 + i * 0.17), 3, T(220));
  },
  /* a pulse that ends at the page it came from */
  medichat(g, p, t, b) {
    const bt = 1 + 0.07 * Math.pow(Math.max(0, Math.sin(t * 5.2)), 6) * (p < 1 ? 1 : 0);
    g.save();
    g.translate(100, 57);
    g.scale(bt, bt);
    g.beginPath();
    g.moveTo(0, 40);
    g.bezierCurveTo(-64, 0, -44, -44, -16, -38);
    g.bezierCurveTo(-6, -36, 0, -28, 0, -22);
    g.bezierCurveTo(0, -28, 6, -36, 16, -38);
    g.bezierCurveTo(44, -44, 64, 0, 0, 40);
    g.fillStyle = rad(g, -16, -18, 3, 0, 0, 56, T(30), T(120), T(245));
    g.fill();
    g.restore();
    g.beginPath();
    g.moveTo(b.l, 64);
    g.lineTo(72, 64);
    g.lineTo(80, 46);
    g.lineTo(92, 86);
    g.lineTo(102, 36);
    g.lineTo(110, 64);
    g.lineTo(b.r, 64);
    const L = b.r - b.l + 118;
    g.strokeStyle = T(0);
    g.lineWidth = 7;
    g.stroke();
    part(g, S(p, 0.05, 0.85), L, K(255), 2.6);
  },
  /* unlabelled images sort themselves into classes */
  spectra(g, p, t, b) {
    const R = seeded(9),
      q = S(p, 0.12, 0.8);
    for (let i = 0; i < 54; i++) {
      const c = i % 3,
        x0 = 14 + R() * 172,
        y0 = 12 + R() * 106,
        n = (i / 3) | 0,
        x1 = 30 + c * 58 + (n % 4) * 9,
        y1 = 30 + ((n / 4) | 0) * 15,
        a = q * (1 + 0),
        x = mixn(x0, x1, a),
        y = mixn(y0, y1, a) - Math.sin(a * 3.14) * 12 * (R() - 0.3),
        s = 7.2,
        co = c == 1 && q > 0.96 ? K(255) : T([255, 205, 120][c]);
      g.fillStyle = co;
      if (c == 0) rect(g, x - s / 2, y - s / 2, s, s, co);
      else if (c == 1) disc(g, x, y, s / 2 + 0.5, co);
      else {
        g.beginPath();
        g.moveTo(x, y - s * 0.6);
        g.lineTo(x + s * 0.6, y + s * 0.5);
        g.lineTo(x - s * 0.6, y + s * 0.5);
        g.fill();
      }
    }
    if (q > 0.9)
      for (let c = 0; c < 3; c++) {
        const k = S(p, 0.86, 1);
        g.strokeStyle = T(255);
        g.lineWidth = 1.4;
        const w = 46 * k;
        g.strokeRect(43.5 + c * 58 - w / 2, 20, w, 86);
      }
  },
  /* a scan finds one spot */
  kidney(g, p, t, b) {
    const q = S(p, 0.05, 0.85),
      y = mixn(b.t, b.b, q);
    for (const m of [-1, 1]) {
      g.save();
      g.translate(100 + m * 36, 65);
      g.scale(m, 1);
      g.beginPath();
      g.moveTo(-10, -44);
      g.bezierCurveTo(24, -56, 38, -16, 34, 8);
      g.bezierCurveTo(30, 42, 4, 54, -12, 42);
      g.bezierCurveTo(-24, 30, -4, 16, -8, 0);
      g.bezierCurveTo(-12, -14, -28, -32, -10, -44);
      g.fillStyle = rad(g, 16, -14, 4, 8, 0, 58, T(60), T(150), T(255));
      g.fill();
      g.restore();
    }
    const f = S(p, 0.52, 0.62);
    if (f > 0) {
      disc(g, 143, 72, 6.5, K(255));
      g.strokeStyle = K(255);
      g.lineWidth = 1.6;
      const s = mixn(30, 13, f);
      g.strokeRect(143 - s, 72 - s, s * 2, s * 2);
    }
    if (q < 1 && q > 0) {
      rect(g, b.l, y - 18, b.r - b.l, 18, lin(g, 0, y - 18, 0, y, T(0), T(120)));
      rect(g, b.l, y, b.r - b.l, 1.8, K(255));
    }
  },
  /* the expression changes and the reading follows */
  emotion(g, p, t, b) {
    disc(g, 100, 64, 46, rad(g, 84, 44, 4, 100, 64, 48, T(20), T(70), T(215)));
    const m = mixn(-1, 1, S(p, 0.25, 0.6)),
      bl = p < 1 && t % 1.9 < 0.12 ? 0.15 : 1;
    for (const x of [84, 116]) {
      g.fillStyle = T(255);
      g.beginPath();
      g.ellipse(x, 54, 4.6, 6.4 * bl, 0, 0, 7);
      g.fill();
    }
    g.strokeStyle = T(255);
    g.lineWidth = 4;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(80, 80 - m * 4);
    g.quadraticCurveTo(100, 80 + m * 16, 120, 80 - m * 4);
    g.stroke();
    for (const s of [-1, 1]) {
      g.beginPath();
      g.moveTo(100 + s * 10, 41 + (1 - m) * 0);
      g.lineTo(100 + s * 23, 41 + m * -2 + (1 - m) * 2.4);
      g.lineWidth = 2.6;
      g.stroke();
    }
    g.lineCap = 'butt';
    const k = S(p, 0.62, 0.8);
    if (k > 0) {
      const s = mixn(70, 55, k);
      g.strokeStyle = K(255);
      g.lineWidth = 2.4;
      for (const [a, c] of [
        [-1, -1],
        [1, -1],
        [1, 1],
        [-1, 1],
      ]) {
        g.beginPath();
        g.moveTo(100 + a * s, 64 + c * (s - 14));
        g.lineTo(100 + a * s, 64 + c * s);
        g.lineTo(100 + a * (s - 14), 64 + c * s);
        g.stroke();
      }
    }
  },
  /* a cap goes up */
  aig(g, p, t, b) {
    const u = p >= 1 ? 0 : Math.sin(S(p, 0.1, 0.95) * 3.1416) * 26,
      a = p >= 1 ? 0 : Math.sin(p * 6.283) * 0.22;
    for (let i = 0; i < 5; i++) rect(g, 30 + i * 28, 118 - i * 7, 28, 12 + i * 7, T(60 + i * 38));
    g.save();
    g.translate(100, 58 - u);
    g.rotate(a);
    g.fillStyle = lin(g, -30, 0, 30, 30, T(130), T(235));
    g.beginPath();
    g.moveTo(-26, 2);
    g.lineTo(-26, 24);
    g.quadraticCurveTo(0, 38, 26, 24);
    g.lineTo(26, 2);
    g.fill();
    g.fillStyle = T(255);
    g.beginPath();
    g.moveTo(0, -24);
    g.lineTo(54, -2);
    g.lineTo(0, 20);
    g.lineTo(-54, -2);
    g.fill();
    g.strokeStyle = K(255);
    g.lineWidth = 2.4;
    const w = Math.sin(t * 4) * 4 * (p < 1 ? 1 : 0);
    g.beginPath();
    g.moveTo(0, -2);
    g.lineTo(42, 3);
    g.lineTo(42 + w, 26);
    g.stroke();
    rect(g, 38.5 + w, 26, 7, 11, K(255));
    g.restore();
  },
  /* on air */
  podcast(g, p, t, b) {
    const v = p < 1 ? 0.5 + 0.5 * Math.sin(t * 7) * Math.sin(t * 2.3) : 0.6;
    for (let i = 1; i < 4; i++) {
      const q = S(p, 0.1 * i, 0.1 * i + 0.2),
        r = 26 + i * 15;
      g.strokeStyle = T(235 - i * 52);
      g.lineWidth = 3.4;
      for (const s of [0, Math.PI]) {
        g.beginPath();
        g.arc(100, 48, r + v * 3, s - 0.6 * q, s + 0.6 * q);
        g.stroke();
      }
    }
    g.fillStyle = lin(g, 82, 0, 118, 0, T(60), T(170), T(255));
    g.beginPath();
    g.roundRect(83, 12, 34, 66, 17);
    g.fill();
    for (let i = 0; i < 5; i++) rect(g, 83, 28 + i * 8, 34, 2, T(0));
    g.strokeStyle = T(255);
    g.lineWidth = 4;
    g.beginPath();
    g.arc(100, 60, 29, 0, 3.1416);
    g.stroke();
    rect(g, 98, 89, 4, 18, T(255));
    rect(g, 82, 106, 36, 5, T(255));
    disc(g, 150, 20, 6.5 * (p >= 1 || Math.sin(t * 6) > -0.2 ? 1 : 0), K(255));
  },
  /* one shirt, and the ones most like it */
  fashion(g, p, t, b) {
    const sh = (x, y, s, tone, key, n) => {
      g.save();
      g.translate(x, y);
      g.scale(s, s);
      g.beginPath();
      g.moveTo(-9, -22);
      g.quadraticCurveTo(0, -14, 9, -22);
      g.lineTo(26, -13);
      g.lineTo(20, 2);
      g.lineTo(14, -1);
      g.lineTo(14, 26);
      g.lineTo(-14, 26);
      g.lineTo(-14, -1);
      g.lineTo(-20, 2);
      g.lineTo(-26, -13);
      g.closePath();
      g.fillStyle = lin(g, -20, -20, 20, 26, T(tone * 0.5), T(tone));
      g.fill();
      if (n) for (let i = 0; i < n; i++) rect(g, -14, -2 + i * (26 / n), 28, 2.4, key ? K(255) : T(0));
      g.restore();
    };
    sh(46, 65, 1.55, 255, true, 4);
    const q = S(p, 0.1, 0.55),
      o = [
        [116, 34, 0.72, 4],
        [158, 34, 0.72, 0],
        [116, 94, 0.72, 0],
        [158, 94, 0.72, 4],
      ];
    o.forEach(([x, y, s, n], i) => {
      const k = S(p, 0.08 + i * 0.06, 0.3 + i * 0.06),
        near = n == 4,
        f = S(p, 0.6, 0.8);
      sh(x + (1 - k) * 40, y, s * (near ? 1 + 0.16 * f : 1 - 0.12 * f), k * (near ? 240 : mixn(220, 70, f)), false, n);
      if (near && f > 0) {
        g.strokeStyle = K(255 * f);
        g.lineWidth = 2;
        g.strokeRect(x - 23, y - 25, 46, 50);
      }
    });
  },
  /* it runs */
  runner(g, p, t, b, st) {
    const s = st || {},
      T0 = st ? s.t : t,
      X = T0 * 62;
    disc(g, 154, 34, 15, K(255));
    for (let i = -1; i < 8; i++) {
      const x = b.l + ((((i * 58 - X * 0.25) % (58 * 7)) + 58 * 7) % (58 * 7)) - 58;
      g.fillStyle = lin(g, 0, 62, 0, 104, T(120), T(30));
      g.beginPath();
      g.moveTo(x - 10, 104);
      g.lineTo(x + 34, 60 + (i & 1) * 14);
      g.lineTo(x + 78, 104);
      g.fill();
    }
    rect(g, b.l, 104, b.r - b.l, b.b - 104, T(255));
    for (let i = -1; i < 18; i++) {
      const x = b.l + ((((i * 17 - X) % (17 * 17)) + 17 * 17) % (17 * 17)) - 17;
      rect(g, x, 109 + ((i * 7) % 3) * 5, 8, 2, T(0));
    }
    const ph = (T0 % 2) / 2,
      ob = st
        ? s.obs
        : [
            mixn(b.r + 20, b.r + 20 - 124, ph),
            mixn(b.r + 20, b.r + 20 - 124, ph) - 124,
            mixn(b.r + 20, b.r + 20 - 124, ph) - 248,
          ],
      rx = 52;
    let y = 0;
    if (st) y = s.y;
    else
      for (const o of ob) {
        const d = (rx - o) / 26;
        if (Math.abs(d) < 1) y = Math.max(y, 30 * (1 - d * d));
      }
    for (const o of ob) {
      rect(g, o - 5, 90, 10, 14, T(255));
      rect(g, o - 9, 94, 4, 7, T(255));
      rect(g, o + 5, 92, 4, 6, T(255));
    }
    const Y = 104 - y,
      leg = y > 1 ? 0 : Math.sin(T0 * 16) * 4;
    rect(g, rx - 6, Y - 26, 13, 15, T(255));
    rect(g, rx - 3, Y - 38, 13, 12, T(255));
    rect(g, rx + 5, Y - 34, 2.4, 2.4, T(0));
    rect(g, rx - 5 + leg, Y - 11, 4.4, 11, T(255));
    rect(g, rx + 2 - leg, Y - 11, 4.4, 11, T(255));
  },
};
/* seconds each story takes */
export const seconds = {
  fallback: 2.4,
  askturing: 5.2,
  inument: 4.6,
  crag: 6,
  easyquery: 2.8,
  deepcrawl: 3.4,
  youtube: 4,
  medichat: 2.6,
  spectra: 2.8,
  kidney: 2.8,
  emotion: 3,
  aig: 2,
  podcast: 3,
  fashion: 2.6,
  runner: 4,
};
