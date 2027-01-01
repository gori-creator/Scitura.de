/** Terrasse im Garten: Ein Quadrat aus Platten wird an zwei Seiten größer. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cards, line, split, tag, type View } from '../../../sim-core/math-view';
import { patio } from './views';

export interface PatioImages {
  grass?: HTMLImageElement;
  stone?: HTMLImageElement;
}

/** Wiese als Hintergrund. */
function lawn(v: View, r: Rect, img?: HTMLImageElement): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  g.fillStyle = v.th.dark ? '#22381f' : '#6fa255';
  g.fillRect(r.x, r.y, r.w, r.h);
  if (img) {
    const s = Math.max(260, Math.min(420, r.w * 0.8));
    for (let x = r.x; x < r.x + r.w; x += s) for (let y = r.y; y < r.y + r.h; y += s) g.drawImage(img, x, y, s, s);
    g.fillStyle = v.th.dark ? 'rgba(0,0,0,0.3)' : 'rgba(190,235,150,0.24)';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.restore();
}

/** Eine Steinplatte, auf Wunsch eingefärbt. */
function slab(v: View, x: number, y: number, s: number, seed: number, img?: HTMLImageElement, tint?: string): void {
  const g = v.g;
  const gap = Math.max(0.8, s * 0.035);
  g.save();
  roundRect(g, x + gap, y + gap, s - 2 * gap, s - 2 * gap, Math.min(3, s * 0.08));
  g.fillStyle = '#c9ccd0';
  g.fill();
  g.clip();
  if (img) {
    const c = 96;
    g.drawImage(img, (seed * 37) % (img.naturalWidth - c), (seed * 53) % (img.naturalHeight - c), c, c, x, y, s, s);
  }
  if (tint) {
    g.fillStyle = withAlpha(tint, 0.62);
    g.fillRect(x, y, s, s);
  }
  if (v.th.dark) {
    g.fillStyle = 'rgba(0,0,0,0.16)';
    g.fillRect(x, y, s, s);
  }
  g.restore();
}

/**
 * Terrasse n × n mit k neuen Reihen rechts und oben; `laid` (0…1) ist der Anteil
 * der schon gelegten neuen Platten.
 */
export function drawSlabs(v: View, r: Rect, n: number, k: number, laid: number, images: PatioImages, names = true): void {
  const { th } = v;
  lawn(v, r, images.grass);
  const N = n + k;
  const u = Math.min((r.w - 56) / N, (r.h - 56) / N);
  const x0 = r.x + (r.w - N * u) / 2 + (names ? 8 : 0);
  const y0 = r.y + (r.h - N * u) / 2 + (names ? -8 : 0);
  // Umriss der fertigen Terrasse
  const g = v.g;
  g.save();
  g.setLineDash([7, 5]);
  g.lineWidth = 2;
  g.strokeStyle = 'rgba(255,255,255,0.9)';
  g.strokeRect(x0, y0, N * u, N * u);
  g.restore();
  const added = patio(n, k).added;
  const done = Math.round(laid * added);
  let i = 0;
  const at = (c: number, row: number) => [x0 + c * u, y0 + (N - 1 - row) * u] as const;
  for (let row = 0; row < n; row++) for (let c = 0; c < n; c++) slab(v, ...at(c, row), u, row * 17 + c * 5 + 1, images.stone);
  const put = (c: number, row: number, tint: string) => {
    if (i++ < done) slab(v, ...at(c, row), u, row * 13 + c * 7 + 3, images.stone, tint);
  };
  for (let c = n; c < N; c++) for (let row = 0; row < n; row++) put(c, row, th.series[3]!);
  for (let row = n; row < N; row++) for (let c = 0; c < n; c++) put(c, row, th.series[3]!);
  for (let row = n; row < N; row++) for (let c = n; c < N; c++) put(c, row, th.series[1]!);
  if (!names) return;
  // Maße unten und links
  const by = y0 + N * u + 15;
  line(v, x0 + 2, by - 9, x0 + n * u - 2, by - 9, '#ffffff', 2);
  line(v, x0 + n * u + 2, by - 9, x0 + N * u - 2, by - 9, '#ffffff', 2);
  tag(v, String(n), x0 + (n * u) / 2, by + 2, r, { size: 14 });
  tag(v, String(k), x0 + (n + k / 2) * u, by + 2, r, { size: 14 });
  const lx = x0 - 13;
  line(v, lx + 8, y0 + k * u + 2, lx + 8, y0 + N * u - 2, '#ffffff', 2);
  line(v, lx + 8, y0 + 2, lx + 8, y0 + k * u - 2, '#ffffff', 2);
  tag(v, String(n), lx - 3, y0 + (k + n / 2) * u, r, { size: 14 });
  tag(v, String(k), lx - 3, y0 + (k / 2) * u, r, { size: 14 });
}

export function drawPatio(v: View, W: number, H: number, s: { n: number; k: number; laid: number; secret: boolean; images: PatioImages }): void {
  const { th, say } = v;
  const { scene, side } = split(W, H, 0.58, 0.58);
  drawSlabs(v, { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 }, s.n, s.k, s.laid, s.images);
  const p = patio(s.n, s.k);
  const q = (t: string | number) => (s.secret ? '?' : String(t));
  const dot = v.lang === 'en' ? '×' : '·';
  cards(v, side, [
    {
      title: say('Vorher', 'Before'),
      accent: th.muted,
      rows: [{ text: say(`${s.n}² = ${p.old} Platten`, `${s.n}² = ${p.old} slabs`), bold: true }],
    },
    {
      title: say('Neue Platten', 'New slabs'),
      accent: th.series[3]!,
      rows: [
        { text: say(`zwei Streifen: 2 ${dot} ${s.n} ${dot} ${s.k} = ${q(2 * p.strip)}`, `two strips: 2 ${dot} ${s.n} ${dot} ${s.k} = ${q(2 * p.strip)}`), color: th.series[3] },
        { text: say(`Ecke: ${s.k}² = ${q(p.corner)}`, `corner: ${s.k}² = ${q(p.corner)}`), color: th.series[1] },
        { text: say(`zusammen ${q(p.added)} Platten`, `${q(p.added)} slabs in total`), bold: true },
      ],
    },
    {
      title: say('Als binomische Formel', 'As a binomial formula'),
      accent: th.series[2]!,
      rows: [
        { text: `(${s.n} + ${s.k})² = ${s.n}² + 2 ${dot} ${s.n} ${dot} ${s.k} + ${s.k}²` },
        { text: `${s.n + s.k}² = ${q(`${p.old} + ${2 * p.strip} + ${p.corner} = ${p.total}`)}`, big: true },
      ],
    },
  ]);
}
