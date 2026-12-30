/** Ansicht „Genetischer Fingerabdruck“: STR-Muster an drei Orten vergleichen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { panel } from './common';
import { glowColor } from './gel-draw';
import { bandsOf, CASES, fits, fitsLocus, type CaseId, type Profile } from './model';

export interface FingerState {
  id: CaseId;
  /** gewählte Person ab 1, 0 = keine */
  pick: number;
}

/** Kurznamen der Spuren */
export const laneNames = (v: PanelView, id: CaseId): string[] => (id === 'spur' ? [v.tr('fTraceShort'), 'A', 'B', 'C'] : [v.tr('fChildShort'), v.tr('fMotherShort'), '1', '2']);

const REP_MIN = 5;
const REP_MAX = 18;

/** ein STR-Ort: Spuren nebeneinander, oben lange, unten kurze Stücke */
export function drawLocus(v: PanelView, r: Rect, profiles: readonly Profile[], locus: number, names: readonly string[], o: { pick?: number; marks?: (lane: number) => boolean | null } = {}): void {
  const g = v.g;
  const n = profiles.length;
  const head = 34;
  const foot = o.marks ? 20 : 0;
  const box: Rect = { x: r.x, y: r.y + head, w: r.w, h: r.h - head - foot };
  const title = v.tr('fLocus', { n: locus + 1 });
  label(v, title, r.x + r.w / 2, r.y + 8, { size: fit(v, title, 13, r.w, 700), weight: 700, align: 'center' });
  roundRect(g, box.x, box.y, box.w, box.h, 9);
  const gr = g.createLinearGradient(0, box.y, 0, box.y + box.h);
  gr.addColorStop(0, '#0b2450');
  gr.addColorStop(1, '#10336b');
  g.fillStyle = gr;
  g.fill();
  const lw = box.w / n;
  const Y = (rep: number) => box.y + 18 + ((REP_MAX - rep) / (REP_MAX - REP_MIN)) * (box.h - 30);
  const glow = glowColor(v);
  profiles.forEach((p, i) => {
    const cx = box.x + (i + 0.5) * lw;
    if (o.pick === i) {
      roundRect(g, cx - lw / 2 + 2, box.y + 2, lw - 4, box.h - 4, 7);
      g.fillStyle = 'rgba(255,255,255,0.12)';
      g.fill();
      g.strokeStyle = 'rgba(255,255,255,0.75)';
      g.lineWidth = 1.5;
      g.stroke();
    }
    label(v, names[i]!, cx, r.y + 25, { size: fit(v, names[i]!, 12.5, lw - 2, 650), weight: 650, align: 'center' });
    const bands = bandsOf(p[locus]!);
    bands.forEach((rep, k) => {
      const y = Y(rep);
      const w = Math.min(30, lw * 0.7);
      g.save();
      g.shadowColor = glow;
      g.shadowBlur = 9;
      g.fillStyle = withAlpha(glow, bands.length === 1 ? 1 : 0.85);
      roundRect(g, cx - w / 2, y - 2.5, w, bands.length === 1 ? 6 : 4.5, 3);
      g.fill();
      g.restore();
      // Anzahl der Wiederholungen; bei Nachbarn die untere unter die Bande
      const other = bands[1 - k];
      const below = other !== undefined && rep < other && Math.abs(Y(rep) - Y(other)) < 17;
      label(v, String(rep), cx, below ? y + 11 : y - 9, { size: 11, weight: 700, align: 'center', color: '#ffffff' });
    });
    const mark = o.marks?.(i);
    if (mark !== undefined && mark !== null) label(v, mark ? '✓' : '✗', cx, box.y + box.h + 11, { size: 15, weight: 800, align: 'center', color: mark ? v.th.series[2]! : v.th.series[1]! });
  });
}

/** kleines Bild zum Fall: Pokal mit Haar oder Stammbaum */
function caseIcon(v: PanelView, x: number, y: number, size: number, id: CaseId): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  const u = size / 60;
  if (id === 'spur') {
    const gold = v.th.series[3]!;
    const gr = g.createLinearGradient(-18 * u, 0, 18 * u, 0);
    gr.addColorStop(0, mixColor(gold, '#000000', 0.25));
    gr.addColorStop(0.4, mixColor(gold, '#ffffff', 0.55));
    gr.addColorStop(1, mixColor(gold, '#000000', 0.15));
    g.fillStyle = gr;
    g.beginPath();
    g.moveTo(-18 * u, -26 * u);
    g.lineTo(18 * u, -26 * u);
    g.quadraticCurveTo(17 * u, 2 * u, 4 * u, 8 * u);
    g.lineTo(4 * u, 18 * u);
    g.lineTo(14 * u, 22 * u);
    g.lineTo(14 * u, 28 * u);
    g.lineTo(-14 * u, 28 * u);
    g.lineTo(-14 * u, 22 * u);
    g.lineTo(-4 * u, 18 * u);
    g.lineTo(-4 * u, 8 * u);
    g.quadraticCurveTo(-17 * u, 2 * u, -18 * u, -26 * u);
    g.fill();
    g.strokeStyle = mixColor(gold, '#000000', 0.2);
    g.lineWidth = 3 * u;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.arc(d * 18 * u, -16 * u, 8 * u, d > 0 ? -1.4 : 1.7, d > 0 ? 1.4 : 4.6);
      g.stroke();
    }
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(-8 * u, -20 * u);
    g.bezierCurveTo(10 * u, -18 * u, -12 * u, -4 * u, 12 * u, -2 * u);
    g.stroke();
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(-8 * u, -20 * u, 2.2 * u, 0, Math.PI * 2);
    g.fill();
  } else {
    // Stammbaum: Kreis (Frau), Quadrat (Mann), Kind mit Fragezeichen
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(-10 * u, -16 * u);
    g.lineTo(10 * u, -16 * u);
    g.moveTo(0, -16 * u);
    g.lineTo(0, 8 * u);
    g.stroke();
    g.fillStyle = withAlpha(v.th.series[4]!, 0.3);
    g.beginPath();
    g.arc(-19 * u, -16 * u, 9 * u, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    roundRect(g, 10 * u, -25 * u, 18 * u, 18 * u, 3);
    g.fill();
    g.stroke();
    g.fillStyle = withAlpha(v.th.series[2]!, 0.3);
    g.beginPath();
    g.arc(0, 18 * u, 10 * u, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    label(v, '?', 19 * u, -16 * u, { size: 14 * u, weight: 800, align: 'center' });
  }
  g.restore();
}

export function drawFinger(v: PanelView, r: Rect, s: FingerState): void {
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const c = CASES[s.id];
  const flat = !narrow && r.h < 500;
  const headH = narrow ? 144 : flat ? 86 : 102;
  const footH = narrow ? 128 : flat ? 84 : 100;
  const head = panel(v, { x: pad, y: pad, w: W, h: headH }, v.tr('fCase'), v.th.series[4]!);
  const chipW = Math.min(150, (head.w - 8) / 2);
  (['spur', 'eltern'] as const).forEach((id, i) => {
    const q: Rect = narrow ? { x: head.x + i * (chipW + 8), y: head.y, w: chipW, h: 28 } : { x: head.x + head.w - (2 - i) * (chipW + 8) + 8, y: head.y, w: chipW, h: 28 };
    chip(v, q, v.tr(`fc_${id}`), id === s.id, v.th.series[4]!);
    v.hit(`fall_${id}`, q, v.tr(`fc_${id}`));
  });
  const iy = narrow ? head.y + 36 : head.y - 2;
  const ih = head.y + head.h - iy;
  const size = Math.min(58, ih);
  caseIcon(v, head.x + size / 2, iy + ih / 2, size, s.id);
  const tw = narrow ? head.w - size - 10 : head.w - size - 10 - 2 * chipW - 20;
  paragraph(v, v.tr(`fq_${s.id}`), head.x + size + 10, iy + 4, tw, { size: 14, maxH: ih - 2 });

  const midH = H - headH - footH - 2 * gap;
  const mid = panel(v, { x: pad, y: pad + headH + gap, w: W, h: midH }, v.tr('fBands'), v.th.series[5]!, v.tr('fBandsShort'));
  const profiles: Profile[] = [c.ref, ...(c.mother ? [c.mother] : []), ...c.people];
  const names = laneNames(v, s.id);
  const first = profiles.length - c.people.length;
  const pick = s.pick >= 1 && s.pick <= c.people.length ? s.pick - 1 : -1;
  const g3 = narrow ? 8 : 16;
  const lw = (mid.w - 2 * g3) / 3;
  for (let i = 0; i < 3; i++)
    drawLocus(v, { x: mid.x + i * (lw + g3), y: mid.y, w: lw, h: mid.h }, profiles, i, names, {
      pick: pick < 0 ? undefined : first + pick,
      marks: v.hide || pick < 0 ? undefined : (lane) => (lane === first + pick ? fitsLocus(s.id, pick, i) : null),
    });

  const foot = panel(v, { x: pad, y: pad + H - footH, w: W, h: footH }, v.tr('fPick'), v.th.series[2]!);
  const n = c.people.length;
  const pw = Math.min(narrow ? 200 : 110, (foot.w - (n - 1) * 8) / n);
  c.people.forEach((_, i) => {
    const q: Rect = { x: foot.x + i * (pw + 8), y: foot.y, w: pw, h: 30 };
    const name = v.tr(`fp_${s.id}`, { x: s.id === 'spur' ? 'ABC'[i]! : i + 1 });
    chip(v, q, name, pick === i, v.th.series[2]!);
    v.hit(`wahl_${i + 1}`, q, name);
  });
  const text = v.hide ? v.tr('fHidden') : pick < 0 ? v.tr('fHint') : v.tr(fits(s.id, pick) ? `fy_${s.id}` : 'fNo');
  const tx = narrow ? foot.x : foot.x + n * (pw + 8) + 8;
  const ty = narrow ? foot.y + 36 : foot.y - 4;
  paragraph(v, text, tx, ty, foot.x + foot.w - tx, { size: 13, maxH: foot.y + foot.h - ty + 2 });
}
