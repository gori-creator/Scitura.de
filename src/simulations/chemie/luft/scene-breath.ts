/**
 * Ansicht „Atmen“: Einatemluft und Ausatemluft nebeneinander als Balken und
 * je 100 Teilchen. Erst vermuten, wie viel Sauerstoff in der Ausatemluft
 * ist. Dazu die Ergebnisse von Glimmspan und Kalkwasser und (vertieft) der
 * Sauerstoffverbrauch pro Minute.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { cap, card, cardTitle, clipTo, label, loc, measure, paragraph, T, type View } from './common';
import { limeColor } from './devices';
import { AIR_SIMPLE, breath, EXHALED, GAS, jarLime, LIME_WORDS, PART_NAME, PART_SHORT, PARTS, particleCounts, splint, SPLINT_WORDS, VAPOUR, type Mix } from './model';
import { drawParticleGrid, partColor } from './particles';
import { drawSide, type GuessOption } from './scene-side';

export interface BreathState {
  perMin: number;
  volume: number;
  ask: boolean;
  guess: string;
  particles: boolean;
  simple: boolean;
  warn: boolean;
}

export function breathRevealed(s: Pick<BreathState, 'ask' | 'guess'>): boolean {
  return !s.ask || s.guess !== 'offen';
}

export function breathOptions(v: View): GuessOption[] {
  return [
    { id: 'kein', text: T(v, 'kein Sauerstoff mehr', 'no oxygen left') },
    { id: 'weniger', text: T(v, 'etwas weniger (etwa 16 %)', 'a bit less (about 16%)') },
    { id: 'gleich', text: T(v, 'genauso viel (21 %)', 'just as much (21%)') },
  ];
}

export function drawBreathView(v: View, r: Rect, s: BreathState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const main: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.round((r.h - 3 * pad) * 0.52) } : { x: pad, y: pad, w: Math.round((r.w - 3 * pad) * 0.6), h: r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: main.y + main.h + pad, w: r.w - 2 * pad, h: r.h - main.h - 3 * pad } : { x: main.x + main.w + pad, y: pad, w: r.w - main.w - 3 * pad, h: r.h - 2 * pad };
  const gap = 8;
  const cw = (main.w - gap) / 2;
  const inR: Rect = { x: main.x, y: main.y, w: cw, h: main.h };
  const outR: Rect = { x: main.x + cw + gap, y: main.y, w: cw, h: main.h };
  const revealed = breathRevealed(s);
  clipTo(v, inR, () => drawColumn(v, inR, T(v, 'Einatemluft', 'Inhaled air'), AIR_SIMPLE, VAPOUR.room, true, s, v.th.series[2]!));
  clipTo(v, outR, () => drawColumn(v, outR, T(v, 'Ausatemluft', 'Exhaled air'), EXHALED, VAPOUR.exhaled, revealed, s, v.th.series[3]!));
  clipTo(v, side, () => drawBreathSide(v, side, s));
}

function drawColumn(v: View, r: Rect, title: string, mix: Mix, vapour: number, shown: boolean, s: BreathState, accent: string): void {
  card(v, r, accent);
  const y0 = cardTitle(v, r, title, accent);
  const x0 = r.x + 12;
  const w = r.w - 24;
  const bottom = r.y + r.h - 10;
  const g = v.g;
  const rowH = Math.max(22, Math.min(30, (r.h - 60) * 0.09));
  const nameW = Math.min(w * 0.45, 92);
  const valW = Math.min(52, w * 0.22);
  const bw = Math.max(20, w - nameW - valW - 6);
  let y = y0;
  for (const p of PARTS) {
    const name = cap(loc(v, measure(v, cap(loc(v, PART_NAME[p])), 12.5, 600) > nameW - 4 ? PART_SHORT[p] : PART_NAME[p]));
    let size = 12.5;
    while (size > 11 && measure(v, name, size, 600) > nameW - 4) size -= 0.5;
    label(v, name, x0, y + rowH / 2, { size, weight: 600 });
    const hidden = !shown && p !== 'n2' && p !== 'ar';
    g.save();
    roundRect(g, x0 + nameW, y + rowH * 0.2, bw, rowH * 0.6, 3);
    g.fillStyle = withAlpha(v.th.text, 0.06);
    g.fill();
    if (!hidden) {
      roundRect(g, x0 + nameW, y + rowH * 0.2, Math.max(1.5, (mix[p] / 100) * bw), rowH * 0.6, 3);
      g.fillStyle = partColor(v, p);
      g.fill();
    }
    g.restore();
    const val = hidden ? '?' : `${v.fmt.num(mix[p], mix[p] < 1 ? 2 : 0)} %`;
    label(v, val, x0 + w, y + rowH / 2, { size: 12.5, weight: 650, align: 'right', color: hidden ? v.th.series[1] : undefined });
    y += rowH;
  }
  // Wasserdampf als Hinweis
  label(v, T(v, `+ Wasserdampf etwa ${v.fmt.num(vapour, 0)} %`, `+ water vapour about ${v.fmt.num(vapour, 0)}%`), x0, y + 10, { size: 11.5, color: v.th.muted });
  y += 24;
  if (s.particles && bottom - y > 60) {
    const box: Rect = { x: x0 + 4, y: y + 4, w: w - 8, h: Math.min(bottom - y - 30, (w - 8) * 0.95) };
    if (shown) {
      drawParticleGrid(v, box, { counts: particleCounts(100, mix), time: v.time, still: v.still, seed: mix === EXHALED ? 5 : 7, water: Math.round(vapour) });
    } else {
      g.save();
      roundRect(g, box.x - 4, box.y - 4, box.w + 8, box.h + 8, 8);
      g.fillStyle = withAlpha(v.th.text, 0.05);
      g.fill();
      g.restore();
      label(v, '?', box.x + box.w / 2, box.y + box.h / 2, { size: 40, align: 'center', weight: 700, color: v.th.muted });
    }
    const cap2 = shown ? T(v, `100 Teilchen (+ ${vapour} Wasser)`, `100 particles (+ ${vapour} water)`) : T(v, 'erst vermuten', 'predict first');
    if (box.y + box.h + 18 < bottom) label(v, cap2, box.x + box.w / 2, box.y + box.h + 14, { size: 11.5, align: 'center', color: v.th.muted });
  }
}

function drawBreathSide(v: View, r: Rect, s: BreathState): void {
  const revealed = breathRevealed(s);
  if (!revealed) {
    drawSide(v, r, {
      accent: v.th.series[3]!,
      question: T(v, 'Wie viel Sauerstoff ist noch in der Luft, die du ausatmest?', 'How much oxygen is still in the air you breathe out?'),
      options: breathOptions(v),
      guess: s.guess,
      ask: s.ask,
      done: false,
      started: false,
      hintIdle: '',
      warn: s.warn,
      result: { head: '', right: 'weniger', text: '' },
    });
    return;
  }
  const accent = v.th.series[3]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Was hat sich geändert?', 'What has changed?'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  if (s.ask) {
    const ok = s.guess === 'weniger';
    label(v, ok ? T(v, '✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : T(v, '✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is not right.'), x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 26;
  }
  y +=
    paragraph(
      v,
      T(v, 'Ausatemluft enthält noch etwa 16 % Sauerstoff. Der Körper behält nur einen Teil. Dafür kommen Kohlenstoffdioxid (etwa 4 %) und Wasserdampf dazu. Stickstoff bleibt gleich.', 'Exhaled air still contains about 16% oxygen. The body keeps only part of it. Carbon dioxide (about 4%) and water vapour are added. Nitrogen stays the same.'),
      x0,
      y,
      w,
      { size: 13.5, maxH: Math.max(20, (bottom - y) * 0.45) },
    ) + 8;
  // Proben: Glimmspan und Kalkwasser
  const rows: [string, string, string, string][] = [
    [T(v, 'Glimmspan', 'Splint'), cap(loc(v, SPLINT_WORDS[splint(GAS.luft.mix.o2)])), cap(loc(v, SPLINT_WORDS[splint(GAS.ausatem.mix.o2)])), ''],
    [T(v, 'Kalkwasser', 'Limewater'), cap(loc(v, LIME_WORDS[jarLime('luft')])), cap(loc(v, LIME_WORDS[jarLime('ausatem')])), 'lime'],
  ];
  const colW = (w - 8) / 2;
  if (y + 60 < bottom) {
    label(v, T(v, 'ein', 'in'), x0 + colW * 0.5, y + 8, { size: 12, align: 'center', color: v.th.muted, weight: 600 });
    label(v, T(v, 'aus', 'out'), x0 + 8 + colW * 1.5, y + 8, { size: 12, align: 'center', color: v.th.muted, weight: 600 });
    y += 18;
    for (const [name, a, b, kind] of rows) {
      if (y + 40 > bottom) break;
      label(v, name, x0, y + 8, { size: 12.5, weight: 650 });
      y += 18;
      [a, b].forEach((txt, i) => {
        const cx = x0 + i * (colW + 8);
        const rr = { x: cx, y, w: colW, h: 26 };
        v.g.save();
        roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 6);
        v.g.fillStyle = kind === 'lime' ? limeColor(v, i === 0 ? 0 : 0.5) : withAlpha(v.th.text, 0.05);
        v.g.fill();
        v.g.strokeStyle = withAlpha(v.th.text, 0.2);
        v.g.lineWidth = 1;
        v.g.stroke();
        v.g.restore();
        let size = 12;
        while (size > 11 && measure(v, txt, size) > rr.w - 8) size -= 0.5;
        const shown = measure(v, txt, size) > rr.w - 6 ? txt.split(' ').slice(0, 2).join(' ') : txt;
        label(v, shown, rr.x + rr.w / 2, rr.y + rr.h / 2, { size, align: 'center', color: kind === 'lime' && v.th.dark ? '#10151c' : undefined });
      });
      y += 32;
    }
  }
  if (!s.simple && y + 30 < bottom) {
    const b = breath(s.perMin, s.volume);
    const nf = (x: number, d = 1) => v.fmt.num(x, d);
    paragraph(
      v,
      T(
        v,
        `${nf(s.perMin, 0)} Atemzüge zu je ${nf(s.volume, 1)} L: ${nf(b.airPerMin, 1)} L Luft pro Minute. Der Körper behält je Atemzug ${nf(b.o2PerBreathML, 0)} mL Sauerstoff, pro Minute ${nf(b.o2PerMin, 2)} L. Ausgeatmet werden ${nf(b.co2PerMin, 2)} L Kohlenstoffdioxid pro Minute.`,
        `${nf(s.perMin, 0)} breaths of ${nf(s.volume, 1)} L each: ${nf(b.airPerMin, 1)} L of air per minute. The body keeps ${nf(b.o2PerBreathML, 0)} mL of oxygen per breath, ${nf(b.o2PerMin, 2)} L per minute. ${nf(b.co2PerMin, 2)} L of carbon dioxide is breathed out per minute.`,
      ),
      x0,
      y,
      w,
      { size: 13, color: v.th.muted, maxH: bottom - y },
    );
  } else if (s.simple && y + 30 < bottom) {
    paragraph(v, T(v, 'Deshalb kann man bei der Atemspende mit der eigenen Ausatemluft helfen.', 'That is why your own exhaled air can help in rescue breathing.'), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
  }
}
