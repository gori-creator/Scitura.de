/** Ansicht „Schmecken und riechen“: Kopfschnitt mit Nasen- und Mundhöhle, Duft über den Rachen, Zunge mit allen fünf Richtungen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, loc, paragraph, photo, split, T, type PanelView } from '../../../sim-core/bio';
import { PROBES, perceive, TASTES, type Probe } from './model';
import { PROBE_NAME, TASTE } from './names';
import { along, brain, head, HEAD_H, HEAD_W, skin, smooth, tongue, type Pt } from './shapes';

const TAU = Math.PI * 2;

export const tasteColors = (v: PanelView): string[] => [v.th.series[3]!, v.th.series[2]!, v.th.series[0]!, v.th.series[4]!, v.th.series[5]!];

const NOSE_CAVITY: Pt[] = [[14, 122], [28, 100], [40, 84], [62, 78], [92, 86], [104, 112], [106, 132], [90, 130], [70, 132], [40, 130], [24, 128]];
const MOUTH: Pt[] = [[26, 142], [50, 138], [84, 140], [102, 150], [100, 164], [66, 172], [34, 162]];
const THROAT: Pt[] = [[94, 112], [112, 122], [118, 170], [118, 248], [100, 248], [100, 170], [88, 150]];
/** Weg des Duftes vom Mund über den Rachen nach oben zur Riechschleimhaut */
const AROMA: Pt[] = [[52, 150], [84, 150], [104, 150], [106, 122], [90, 104], [68, 90], [56, 84]];

function scene(v: PanelView, r: Rect, probe: Probe, closed: boolean): void {
  const g = v.g;
  // bei verdeckter Lösung zeigt die Szene weder Signale noch den Weg des Duftes
  const got = v.hide ? { taste: [], aroma: false } : perceive(probe, closed);
  const c = skin(v);
  const k = Math.min(r.w / (HEAD_W + 34), r.h / (HEAD_H + 6));
  const ox = r.x + (r.w - (HEAD_W + 34) * k) / 2 + 30 * k;
  const oy = r.y + (r.h - (HEAD_H + 6) * k) / 2;
  const P = ([x, y]: Pt): [number, number] => [ox + x * k, oy + y * k];
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  head(v);
  brain(v, 112, 48, 58, 36);
  const hollow = v.th.dark ? '#6a3640' : '#a4525c';
  for (const s of [NOSE_CAVITY, MOUTH, THROAT]) {
    smooth(g, s, true);
    g.fillStyle = hollow;
    g.fill();
    g.strokeStyle = c.line;
    g.lineWidth = 1.2;
    g.stroke();
  }
  // Gaumen und Zunge
  g.strokeStyle = c.light;
  g.lineWidth = 6;
  g.lineCap = 'round';
  smooth(g, [[24, 136], [60, 136], [90, 138]]);
  g.stroke();
  g.fillStyle = v.th.dark ? '#b9656d' : '#e4838b';
  smooth(g, [[34, 158], [54, 149], [80, 152], [100, 166], [92, 176], [60, 172], [38, 168]], true);
  g.fill();
  // Riechschleimhaut mit Riechzellen
  g.strokeStyle = got.aroma ? '#ffd34d' : '#d9b25a';
  g.lineWidth = got.aroma ? 7 : 5;
  smooth(g, [[42, 83], [54, 79], [68, 80]]);
  g.stroke();
  // Nerven zum Gehirn
  const nose: Pt[] = [[56, 78], [60, 62], [76, 52]];
  const taste: Pt[] = [[70, 162], [110, 174], [136, 150], [140, 104], [126, 66]];
  for (const [path, on, col] of [
    [nose, got.aroma, '#e6a400'],
    [taste, got.taste.length > 0, v.th.series[0]!],
  ] as const) {
    g.strokeStyle = on ? col : withAlpha(v.th.text, 0.25);
    g.lineWidth = on ? 3 : 2;
    g.setLineDash(on ? [] : [4, 4]);
    smooth(g, path);
    g.stroke();
    g.setLineDash([]);
    if (on)
      for (let i = 0; i < 2; i++) {
        const [x, y] = along(path, v.still ? 0.3 + i * 0.4 : (v.time * 0.5 + i / 2) % 1);
        g.fillStyle = '#ffe27a';
        g.beginPath();
        g.arc(x, y, 3.6, 0, TAU);
        g.fill();
      }
  }
  // Duftteilchen
  if (!v.hide && perceive(probe, false).aroma) {
    for (let i = 0; i < 9; i++) {
      const q = v.still ? (i + 0.5) / 9 : (v.time * 0.16 + i / 9) % 1;
      // bei zugehaltener Nase steht die Luft: die Teilchen bleiben im Mund und Rachen
      const s = closed ? 0.04 + q * 0.34 + Math.sin(v.time + i) * 0.01 : q;
      const [x, y] = along(AROMA, s);
      g.fillStyle = '#ffd34d';
      g.strokeStyle = '#8a6200';
      g.lineWidth = 0.8;
      g.beginPath();
      g.arc(x + Math.sin(i * 2.1) * 4, y + Math.cos(i * 1.7) * 3, 3, 0, TAU);
      g.fill();
      g.stroke();
    }
  }
  // Nasenklammer
  if (closed) {
    const clip = v.th.series[0]!;
    g.strokeStyle = clip;
    g.lineWidth = 7;
    g.beginPath();
    g.moveTo(6, 106);
    g.quadraticCurveTo(24, 110, 34, 124);
    g.stroke();
    g.fillStyle = clip;
    for (const [x, y] of [[6, 106], [34, 124]] as const) {
      g.beginPath();
      g.arc(x, y, 5.5, 0, TAU);
      g.fill();
    }
  }
  g.restore();
  // Probe vor dem Mund
  const m = P([24, 152]);
  photo(v, PROBE_NAME[probe].pic, { x: ox - 30 * k, y: m[1] - 10 * k, w: 52 * k, h: 44 * k });
  const tag = (text: string, at: Pt, dx: number) => {
    const [x, y] = P(at);
    const size = fit(v, text, 12, r.w * 0.45);
    v.g.font = `600 ${size}px ${v.th.font}`;
    const tw = v.g.measureText(text).width + 10;
    const bx = Math.max(r.x, Math.min(r.x + r.w - tw, x + dx - tw / 2));
    roundRect(g, bx, y - 9, tw, 18, 6);
    g.fillStyle = v.th.dark ? 'rgba(20,28,40,0.9)' : 'rgba(255,255,255,0.92)';
    g.fill();
    label(v, text, bx + tw / 2, y + 1, { size, align: 'center', weight: 600 });
  };
  tag(T(v, 'Riechschleimhaut', 'olfactory lining'), [56, 22], 0);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1;
  g.beginPath();
  const a = P([54, 28]);
  const b = P([55, 78]);
  g.moveTo(a[0], a[1] + 4);
  g.lineTo(b[0], b[1] - 3);
  g.stroke();
  tag(T(v, 'Zunge', 'tongue'), [64, 188], 0);
  tag(T(v, 'Rachen', 'throat'), [140, 214], 0);
}

export function drawNase(v: PanelView, r: Rect, probe: Probe, closed: boolean): void {
  const f = frame(r);
  const [p, q] = split(r, f, 0.48, 0.45);
  const acc = v.th.series[1]!;
  card(v, p, acc);
  const y = cardTitle(v, p, T(v, 'Schmecken und riechen', 'Taste and smell'), acc, T(v, 'Nase und Mund', 'Nose and mouth'));
  scene(v, { x: p.x + 8, y: y + 2, w: p.w - 16, h: p.y + p.h - y - 10 }, probe, closed);

  card(v, q);
  const x = q.x + 10;
  const w = q.w - 20;
  let cy = q.y + 10;
  const cols = f.narrow ? 4 : 3;
  PROBES.forEach((pr, i) => {
    const bw = (w - (cols - 1) * 6) / cols;
    const rr: Rect = { x: x + (i % cols) * (bw + 6), y: cy + Math.floor(i / cols) * 34, w: bw, h: 29 };
    chip(v, rr, loc(v, PROBE_NAME[pr].name), pr === probe, acc, 12.5);
    v.hit(`probe-${pr}`, rr, loc(v, PROBE_NAME[pr].name));
  });
  const last = PROBES.length % cols;
  cy += Math.ceil(PROBES.length / cols) * 34;
  // Taste für die Nase: in der letzten Reihe, wenn dort Platz ist
  const bw = (w - (cols - 1) * 6) / cols;
  const nose: Rect = last ? { x: x + last * (bw + 6), y: cy - 34, w: w - last * (bw + 6), h: 29 } : { x, y: cy, w, h: 29 };
  if (!last) cy += 34;
  const text = closed ? T(v, 'Nase zu', 'nose closed') : T(v, 'Nase offen', 'nose open');
  chip(v, nose, text, closed, v.th.series[0]!, 12.5);
  v.hit('zu', nose, text);
  cy += 4;

  const got = perceive(probe, closed);
  const names = TASTES.map((t) => loc(v, TASTE[t]));
  const colors = tasteColors(v);
  const rest = q.y + q.h - cy - 6;
  const tw = Math.min(w * (f.narrow ? 0.38 : 0.42), rest * 0.72, 170);
  const textW = w - tw - 10;
  const rows: [string, string][] = [
    [T(v, 'Geschmack (Zunge)', 'Taste (tongue)'), v.hide ? '?' : got.taste.length ? got.taste.map((t) => loc(v, TASTE[t])).join(T(v, ' und ', ' and ')) : T(v, 'keine der fünf', 'none of the five')],
    [T(v, 'Duft (Nase)', 'Aroma (nose)'), v.hide ? '?' : got.aroma ? T(v, 'kommt an', 'arrives') : perceive(probe, false).aroma ? T(v, 'fehlt', 'missing') : T(v, 'kaum Duft', 'hardly any')],
    [T(v, 'Hautsinn', 'Skin sense'), v.hide ? '?' : got.skin === 'kuehl' ? T(v, 'Kühle (Menthol)', 'coolness (menthol)') : got.skin === 'scharf' ? T(v, 'Schärfe (Schmerz)', 'heat (pain)') : T(v, 'nichts Besonderes', 'nothing special')],
  ];
  let ty = cy + 2;
  for (const [head_, val] of rows) {
    label(v, head_, x, ty + 7, { size: fit(v, head_, 12, textW), color: v.th.muted });
    ty += 15;
    ty += paragraph(v, val, x, ty, textW, { size: 14.5, weight: 700, maxH: 38 }) + 5;
  }
  const noteH = q.y + q.h - ty - 8;
  if (noteH > 28 && !v.hide)
    paragraph(v, closed && perceive(probe, false).aroma ? T(v, 'Ohne Duft schmeckt vieles fade.', 'Without aroma many things taste dull.') : T(v, 'Alle Bereiche der Zunge schmecken alle fünf Richtungen.', 'All areas of the tongue taste all five.'), x, ty, textW, { size: 12.5, maxH: noteH, color: v.th.muted });
  const th = Math.min(tw * 1.25, rest - 50);
  const tx = x + w - tw / 2;
  tongue(v, tx, cy + 4, tw, th, colors, new Set(v.hide ? [] : got.taste.map((t) => TASTES.indexOf(t))));
  // Legende unter der Zunge
  const ly = cy + th + 14;
  const lw = tw / 2;
  names.forEach((n, i) => {
    const lx = x + w - tw + (i % 2) * lw;
    const yy = ly + Math.floor(i / 2) * 13;
    if (yy > q.y + q.h - 8) return;
    v.g.fillStyle = colors[i]!;
    v.g.beginPath();
    v.g.arc(lx + 5, yy, 4, 0, TAU);
    v.g.fill();
    label(v, n, lx + 12, yy + 1, { size: fit(v, n, 11.5, lw - 13) });
  });
}
