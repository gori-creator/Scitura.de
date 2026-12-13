/**
 * Ansicht „Kekulé“: Benzolring mit antippbaren Positionen für Br-Atome,
 * Name des Isomers, Zahl der Isomere tatsächlich und nach einer starren
 * Kekulé-Formel, dazu die Bindungslängen im Vergleich.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, hbar, label, loc, paragraph, pill, type View } from './common';
import { BOND_LENGTHS, isomerCount, isomerName, isomers, KEKULE, kekuleGroup, locants, orthoBond, popcount, positionsOf, sameIsomer } from './model';
import { drawRing, ringNumbers } from './ring';

export type KekuleView = 'a' | 'b' | 'ring';

export interface KekuleState {
  mask: number;
  view: KekuleView;
  numbers: boolean;
  simple: boolean;
}

function subsOf(mask: number): (string | null)[] {
  return Array.from({ length: 6 }, (_, k) => (mask & (1 << k) ? 'Br' : null));
}

/** Stellungsnummern an den Ecken passend zu den niedrigsten Nummern des Isomers. */
function numbering(mask: number): (number | null)[] {
  const pos = positionsOf(mask);
  if (pos.length === 0) return Array.from({ length: 6 }, (_, k) => k + 1);
  const want = locants(mask).join(',');
  // Startecke und Richtung suchen, die die niedrigsten Nummern ergeben
  for (const start of pos) {
    for (const dir of [1, -1]) {
      const num = (k: number) => ((((k - start) * dir) % 6) + 6) % 6;
      const l = pos.map((k) => num(k) + 1).sort((a, b) => a - b);
      if (l.join(',') === want) return Array.from({ length: 6 }, (_, k) => num(k) + 1);
    }
  }
  return Array.from({ length: 6 }, (_, k) => k + 1);
}

export function drawKekule(v: View, r: Rect, s: KekuleState): void {
  const pad = 12;
  const wide = r.w >= 600 && r.w / r.h >= 1.1;
  const left: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: r.w * 0.56 - pad * 1.5, h: r.h - 2 * pad } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.min(r.h * 0.5, 440) };
  const right: Rect = wide ? { x: left.x + left.w + pad, y: r.y + pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad } : { x: r.x + pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad };
  drawMain(v, left, s);
  drawIsomers(v, right, s);
}

function drawMain(v: View, c: Rect, s: KekuleState): void {
  const accent = v.th.series[0]!;
  card(v, c, accent);
  let y = cardTitle(v, c, v.tr('kTitle'), accent);
  // Schalter der Darstellung
  const views: KekuleView[] = ['a', 'b', 'ring'];
  const pw = Math.min(150, (c.w - 40) / 3);
  views.forEach((k, i) => pill(v, `kv-${k}`, { x: c.x + 14 + i * (pw + 6), y, w: pw, h: 28 }, v.tr(`kv_${k}`), { active: s.view === k, size: 12 }));
  y += 40;
  const info = 92;
  const R = Math.max(40, Math.min((c.w - 120) / 2.6, (c.y + c.h - y - info) / 3.2, 120));
  const cx = c.x + c.w / 2;
  const cy = y + R * 1.45;
  const doubles = s.view === 'ring' ? [] : KEKULE[s.view === 'a' ? 0 : 1]!;
  const ortho = orthoBond(s.mask, s.view === 'b' ? 1 : 0);
  const between = ortho && s.view !== 'ring' ? (() => {
    const pos = positionsOf(s.mask);
    const a = pos[0]!;
    const b = pos[1]!;
    return (a + 1) % 6 === b ? a : b;
  })() : null;
  drawRing(v, cx, cy, R, {
    doubles,
    circle: s.view === 'ring',
    subs: subsOf(s.mask),
    highlight: between !== null ? [between] : [],
    highlightColor: v.th.series[1],
    hitPrefix: 'pos-',
    hitLabel: (k) => v.tr('posLabel', { n: k + 1 }),
    subSize: Math.max(12, R * 0.24),
  });
  if (s.numbers || !s.simple) ringNumbers(v, cx, cy, R, numbering(s.mask));
  // freie Ecken andeuten
  y = cy + R * 1.66 + 16;
  const name = loc(v, isomerName(s.mask));
  label(v, name, cx, y, { size: 16, weight: 650, align: 'center' });
  y += 20;
  let text: string;
  if (popcount(s.mask) === 0) text = v.tr('kHintEmpty');
  else if (ortho && s.view !== 'ring') text = v.tr(ortho === 'double' ? 'kOrthoDouble' : 'kOrthoSingle');
  else if (s.view === 'ring') text = v.tr('kRingText');
  else text = v.tr('kHint');
  paragraph(v, text, c.x + 16, y, c.w - 32, { size: 12.5, color: v.th.muted, maxLines: 3, whole: true });
}

function drawIsomers(v: View, c: Rect, s: KekuleState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  const n = Math.max(1, Math.min(3, popcount(s.mask) || 2));
  let y = cardTitle(v, c, v.tr('kIsoTitle', { n }), accent);
  const real = isomers(n);
  const rigid = isomers(n, kekuleGroup(0));
  const rowH = Math.max(64, Math.min(96, (c.h - 210) / 2));
  const drawRow = (masks: readonly number[], title: string, kekule: boolean) => {
    label(v, title, c.x + 16, y + 8, { size: 12.5, weight: 600 });
    y += 18;
    const cols = masks.length;
    const cw = Math.min(110, (c.w - 32) / cols);
    const rr = Math.min(cw * 0.26, rowH * 0.24);
    masks.forEach((m, i) => {
      const cx = c.x + 16 + cw * (i + 0.5);
      const cy = y + rowH * 0.42;
      const current = popcount(s.mask) === n && (kekule ? false : sameIsomer(m, s.mask));
      if (current) {
        v.g.save();
        v.g.fillStyle = withAlpha(accent, v.th.dark ? 0.2 : 0.1);
        v.g.beginPath();
        v.g.arc(cx, cy, rr * 1.55, 0, Math.PI * 2);
        v.g.fill();
        v.g.restore();
      }
      const ob = kekule ? orthoBond(m, 0) : null;
      drawRing(v, cx, cy, rr, {
        doubles: kekule ? KEKULE[0] : [],
        circle: !kekule,
        subs: subsOf(m),
        subSize: Math.max(9, rr * 0.42),
        lineWidth: 1.4,
        highlight: ob ? [positionsOf(m)[1]! === (positionsOf(m)[0]! + 1) % 6 ? positionsOf(m)[0]! : positionsOf(m)[1]!] : [],
      });
      label(v, locants(m).join(','), cx, y + rowH + 2, { size: 11, align: 'center', color: v.th.muted });
    });
    y += rowH + 14;
  };
  drawRow(real, v.tr('kReal', { k: isomerCount(n) }), false);
  drawRow(rigid, v.tr('kRigid', { k: isomerCount(n, true) }), true);
  const room = Math.floor((c.y + c.h - y - 6) / 16.5);
  if (room >= 1) y += paragraph(v, v.tr(n === 2 ? 'kIsoText2' : n === 3 ? 'kIsoText3' : 'kIsoText1'), c.x + 16, y, c.w - 32, { size: 12, color: v.th.muted, maxLines: Math.min(3, room), whole: true }) + 8;
  // Bindungslängen
  if (c.y + c.h - y < 92) return;
  label(v, v.tr('kLengths'), c.x + 16, y + 6, { size: 12.5, weight: 600 });
  y += 18;
  const max = 160;
  const min = 120;
  const colors = [v.th.series[3]!, accent, v.th.series[2]!];
  BOND_LENGTHS.forEach((b, i) => {
    hbar(v, c.x + 16, y, c.w - 32, 14, (b.pm - min) / (max - min), colors[i]!, { name: loc(v, b.name), nameW: Math.min(130, (c.w - 32) * 0.42), value: `${v.fmt.num(b.pm, 0)} pm` });
    y += 22;
  });
  label(v, v.tr('kAxis', { a: v.fmt.num(min, 0), b: v.fmt.num(max, 0) }), c.x + 16, y + 4, { size: 10.5, color: v.th.muted });
}
