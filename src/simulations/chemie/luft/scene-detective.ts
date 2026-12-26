/**
 * Ansicht „Gas-Detektiv“: ein unbekanntes Gas in einem Standzylinder, zwei
 * Proben (Glimmspan, Kalkwasser), Ergebnistabelle und Tipp. Ein
 * erlöschender Span allein unterscheidet Stickstoff nicht von
 * Kohlenstoffdioxid – erst beide Proben zusammen.
 */
import { roundRect, type Rect } from '../../../sim-core';
import { benchStage, bigButton, cap, card, cardTitle, clipTo, label, loc, paragraph, pill, statusLine, T, type View } from './common';
import { drawSplint, gasJar, limeColor, limeTube } from './devices';
import { GAS, jarLime, LIME_WORDS, milkiness, MYSTERY, splint, SPLINT_WORDS, JAR_L, type GasId } from './model';
import { splintIcon, splintLook } from './scene-splint';

export interface DetectiveState {
  gas: GasId;
  /** erledigte Proben 0 … 2 */
  done: number;
  /** Nummer der Probe */
  n: number;
  /** Tipp oder 'offen' */
  guess: string;
  simple: boolean;
}

export function drawDetective(v: View, r: Rect, s: DetectiveState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const left: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.round((r.h - 3 * pad) * 0.4) } : { x: pad, y: pad, w: Math.round((r.w - 3 * pad) * 0.56), h: r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawBench(v, left, s));
  clipTo(v, right, () => drawTable(v, right, s));
}

function drawBench(v: View, r: Rect, s: DetectiveState): void {
  const bottom = r.y + r.h - 56;
  const y0 = benchStage(v, r, T(v, `Unbekanntes Gas Nr. ${s.n}`, `Unknown gas no. ${s.n}`), bottom - r.h * 0.1, bottom + 4) + 12;
  if (r.h < 120) return;
  const colW = (r.w - 20) / 2;
  const jarH = Math.max(50, Math.min(bottom - y0 - 24, colW * 1.5));
  const mix = GAS[s.gas].mix;
  // 1. Glimmspan
  const x1 = r.x + 10 + colW * 0.5;
  pill(v, T(v, '1. Glimmspan', '1. Glowing splint'), x1, y0 + 2, { size: 14 });
  const jar1 = gasJar(v, s.gas, x1, bottom, jarH, s.done < 1);
  if (s.done >= 1) {
    const res = splint(mix.o2);
    const look0 = splintLook(res, mix.o2, 4);
    const look = { ...look0, flame: look0.flame * jarH * 0.3 };
    const tipX = x1;
    const tipY = jar1.top + jarH * 0.42;
    drawSplint(v, tipX + 4, Math.max(y0 + 22, jar1.top - jarH * 0.5), tipX, tipY, look);
    label(v, cap(loc(v, SPLINT_WORDS[res === 'schwach' ? 'glimmt' : res])), x1, bottom + 17, { size: 13.5, align: 'center', weight: 700 });
  } else label(v, '?', x1, jar1.top + jarH * 0.45, { size: Math.min(64, jarH * 0.26), align: 'center', weight: 800, color: v.th.series[0], halo: true });
  // 2. Kalkwasser im Zylinder
  const x2 = r.x + 10 + colW * 1.5;
  pill(v, T(v, '2. Kalkwasser', '2. Limewater'), x2, y0 + 2, { size: 14 });
  const jar2 = gasJar(v, s.gas, x2, bottom, jarH, true);
  if (s.done >= 2) {
    const m = milkiness(JAR_L * 1000 * (mix.co2 / 100));
    const lh = jarH * 0.16;
    v.g.save();
    v.g.fillStyle = limeColor(v, m);
    v.g.globalAlpha = 0.85;
    v.g.fillRect(jar2.left + 1, jar2.bottom - lh, jar2.right - jar2.left - 2, lh - 1);
    v.g.restore();
    label(v, cap(loc(v, LIME_WORDS[jarLime(s.gas)])), x2, bottom + 17, { size: 13.5, align: 'center', weight: 700 });
  } else label(v, '?', x2, jar2.top + jarH * 0.45, { size: Math.min(64, jarH * 0.26), align: 'center', weight: 800, color: v.th.series[0], halo: true });
  const st = s.done === 0 ? T(v, '„Nächste Probe“: erst der Glimmspan.', '“Next test”: first the splint.') : s.done === 1 ? T(v, 'Reicht das schon? Dann noch Kalkwasser.', 'Is that enough? Then limewater.') : T(v, 'Beide Proben gemacht. Welches Gas ist es?', 'Both tests done. Which gas is it?');
  statusLine(v, r, st, v.th.muted);
}

function drawTable(v: View, r: Rect, s: DetectiveState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Dein Tipp', 'Your guess'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  const res = splint(GAS[s.gas].mix.o2);
  const lime = jarLime(s.gas);
  // Ergebniszeile
  const items: [string, string][] = [
    [T(v, 'Glimmspan', 'Splint'), s.done >= 1 ? cap(loc(v, SPLINT_WORDS[res === 'schwach' ? 'glimmt' : res])) : '?'],
    [T(v, 'Kalkwasser', 'Limewater'), s.done >= 2 ? cap(loc(v, LIME_WORDS[lime])) : '?'],
  ];
  // Ergebnisse der beiden Proben als Bild und Wort
  const ph = Math.max(0, Math.min(120, r.h - 330));
  const cw = (w - 8) / 2;
  items.forEach(([k, val], i) => {
    const cx = x0 + i * (cw + 8);
    if (ph >= 50) {
      const b: Rect = { x: cx, y, w: cw, h: ph };
      const g = v.g;
      g.save();
      roundRect(g, b.x, b.y, b.w, b.h, 8);
      const back = g.createLinearGradient(0, b.y, 0, b.y + b.h);
      back.addColorStop(0, v.th.dark ? '#1b2636' : '#eef2f6');
      back.addColorStop(1, v.th.dark ? '#111a27' : '#d9e0e8');
      g.fillStyle = back;
      g.fill();
      g.clip();
      if (i === 0 && s.done >= 1) splintIcon(v, ['auf', 'glimmt', 'schwach', 'aus'].indexOf(res === 'schwach' ? 'glimmt' : res), b);
      else if (i === 1 && s.done >= 2) limeTube(v, b.x + b.w / 2, b.y + b.h - 6, b.h - 14, milkiness(JAR_L * 1000 * (GAS[s.gas].mix.co2 / 100)));
      else label(v, '?', b.x + b.w / 2, b.y + b.h / 2, { size: 34, align: 'center', weight: 800, color: v.th.muted });
      g.restore();
    }
    const ty = y + (ph >= 50 ? ph + 13 : 8);
    label(v, k, cx + 2, ty, { size: 13, color: v.th.muted });
    paragraph(v, val, cx + 2, ty + 11, cw - 4, { size: 13.5, weight: 700, maxH: 20 });
  });
  y += (ph >= 50 ? ph + 13 : 8) + 32;
  y += 6;
  const guessed = s.guess !== 'offen';
  const right = s.guess === s.gas;
  // Tipp-Knöpfe
  const per = r.w >= 300 ? 2 : 1;
  const gap = 6;
  const bw = (w - (per - 1) * gap) / per;
  const rows = Math.ceil(MYSTERY.length / per);
  const room = bottom - y - (guessed ? 70 : 20);
  const bh = Math.max(32, Math.min(42, (room - (rows - 1) * gap) / rows));
  MYSTERY.forEach((id, i) => {
    const row = Math.floor(i / per);
    const col = i % per;
    const rr = { x: x0 + col * (bw + gap), y: y + row * (bh + gap), w: bw, h: bh };
    if (rr.y + rr.h > bottom) return;
    const state: 0 | 1 | 2 | 3 = guessed && s.guess === id ? (right ? 2 : 3) : 0;
    bigButton(v, rr, cap(loc(v, GAS[id].name)), `rt:${id}`, state, accent);
  });
  y += rows * (bh + gap) + 4;
  if (guessed && y < bottom - 16) {
    const fb = right
      ? T(v, `✓ Richtig: ${loc(v, GAS[s.gas].name)}.`, `✓ Right: ${loc(v, GAS[s.gas].name)}.`)
      : s.done < 2
        ? T(v, '✗ Noch nicht. Mach erst beide Proben.', '✗ Not yet. Do both tests first.')
        : T(v, '✗ Noch nicht. Was zeigen die beiden Proben?', '✗ Not yet. What do the two tests show?');
    y += paragraph(v, fb, x0, y, w, { size: 14, weight: 700, color: right ? v.th.series[2] : v.th.series[1], maxH: 40 }) + 4;
    if (!right && s.done >= 2) {
      paragraph(v, T(v, 'Der Glimmspan zeigt Sauerstoff an, das Kalkwasser Kohlenstoffdioxid.', 'The splint shows oxygen, limewater shows carbon dioxide.'), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
    } else if (right) {
      const why = s.gas === 'stickstoff'
        ? T(v, 'Span erlischt, Kalkwasser bleibt klar: kein Sauerstoff und kein Kohlenstoffdioxid.', 'Splint goes out, limewater stays clear: no oxygen and no carbon dioxide.')
        : s.gas === 'co2'
          ? T(v, 'Span erlischt und Kalkwasser wird milchig: Kohlenstoffdioxid.', 'Splint goes out and limewater turns milky: carbon dioxide.')
          : s.gas === 'sauerstoff'
            ? T(v, 'Nur in Sauerstoff flammt der Span hell auf.', 'Only in oxygen does the splint burst into flame.')
            : s.gas === 'ausatem'
              ? T(v, 'Span glimmt, Kalkwasser wird trüb: Sauerstoff und viel Kohlenstoffdioxid – Ausatemluft.', 'Splint glows, limewater turns cloudy: oxygen and a lot of carbon dioxide – exhaled air.')
              : T(v, 'Span glimmt weiter, Kalkwasser bleibt klar: Luft.', 'Splint keeps glowing, limewater stays clear: air.');
      paragraph(v, why, x0, y, w, { size: 13, maxH: bottom - y });
    }
  } else if (!guessed && y < bottom - 16 && !s.simple) {
    paragraph(v, T(v, 'Tipp: Sauerstoff erkennt der Glimmspan, Kohlenstoffdioxid das Kalkwasser.', 'Hint: the splint finds oxygen, limewater finds carbon dioxide.'), x0, y, w, { size: 13, color: v.th.muted, maxH: bottom - y });
  }
}
