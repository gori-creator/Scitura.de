/**
 * Ansicht „Detektiv“: drei farblose, unbekannte Flüssigkeiten A, B, C. Jede
 * mit Rotkohlsaft prüfen (antippen), dann sauer / neutral / alkalisch
 * zuordnen. „Prüfen“ zeigt richtig und falsch und verrät die Stoffe.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, loc, measure, paragraph, T, type View } from './common';
import { cabbageColor, drawTube, kindColor, kindWord, waterColor } from './devices';
import { BOTTLES, cabbageHue, detCase, detScore, HUE_NAME, KINDS, SAMPLE, sampleKind, type Kind } from './model';

export interface DetState {
  n: number;
  tested: boolean[];
  answers: (Kind | null)[];
  checked: boolean;
  simple: boolean;
  warn: boolean;
}

export function detInfo(v: View, s: DetState): { head: string; text: string; color?: string } {
  const c = detCase(s.n);
  if (!s.checked) {
    const left = s.tested.filter((x) => !x).length;
    return {
      head: T(v, 'Drei Flaschen ohne Etikett', 'Three bottles without labels'),
      text:
        left > 0
          ? T(
              v,
              'Alle drei Flüssigkeiten sind farblos und sehen gleich aus. Probieren ist verboten! Tippe ein Glas an: Dann kommt Rotkohlsaft dazu. Danach wählst du unter dem Glas: sauer, neutral oder alkalisch.',
              'All three liquids are colourless and look the same. Tasting is forbidden! Tap a tube: red cabbage juice is added. Then choose below the tube: acidic, neutral or alkaline.',
            )
          : T(v, 'Alle drei Gläser sind geprüft. Ordne jedes Glas zu und tippe dann „Prüfen“.', 'All three tubes are tested. Classify each tube and then tap “Check”.'),
    };
  }
  const sc = detScore(s.n, s.answers);
  const names = c.map((id, i) => `${BOTTLES[i]}: ${loc(v, SAMPLE[id].name)}`).join(', ');
  return {
    head: sc.right === 3 ? T(v, 'Alle drei richtig erkannt!', 'All three identified correctly!') : T(v, `${sc.right} von 3 richtig`, `${sc.right} of 3 right`),
    text: T(v, `Die Flaschen enthielten ${names}. `, `The bottles contained ${names}. `) + T(v, 'Mit „Neuer Fall“ bekommst du drei andere Flaschen.', 'With “New case” you get three other bottles.'),
    color: sc.right === 3 ? v.th.series[2] : v.th.series[1],
  };
}

export function drawDetView(v: View, r: Rect, s: DetState): void {
  const pad = 10;
  if (r.w >= 560) {
    const lw = Math.round((r.w - 3 * pad) * 0.62);
    drawBench(v, { x: pad, y: pad, w: lw, h: r.h - 2 * pad }, s);
    drawInfo(v, { x: 2 * pad + lw, y: pad, w: r.w - 3 * pad - lw, h: r.h - 2 * pad }, s);
  } else {
    const th = Math.round((r.h - 3 * pad) * 0.62);
    drawBench(v, { x: pad, y: pad, w: r.w - 2 * pad, h: th }, s);
    drawInfo(v, { x: pad, y: 2 * pad + th, w: r.w - 2 * pad, h: r.h - 3 * pad - th }, s);
  }
}

function drawBench(v: View, r: Rect, s: DetState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, `Fall ${s.n}: Welche Flüssigkeit ist was?`, `Case ${s.n}: which liquid is which?`), accent, T(v, `Fall ${s.n}`, `Case ${s.n}`));
  const c = detCase(s.n);
  const colW = (r.w - 28) / 3;
  const btnH = 30;
  const btnArea = KINDS.length * (btnH + 5) + 6;
  const tubeH = Math.max(50, Math.min(150, r.y + r.h - y0 - btnArea - 56));
  c.forEach((id, i) => {
    const cx = r.x + 14 + colW * (i + 0.5);
    const base = y0 + 14 + tubeH;
    const tested = s.tested[i]!;
    const col = tested ? cabbageColor(v, SAMPLE[id].pH) : waterColor(v);
    const ok = s.checked && s.answers[i] ? s.answers[i] === sampleKind(id) : null;
    drawTube(v, cx, base, tubeH, col, { level: 0.5, ring: ok === null ? undefined : ok ? v.th.series[2] : v.th.series[1] });
    label(v, BOTTLES[i]!, cx - tubeH * 0.22 - 12, base - tubeH + 12, { size: 16, weight: 800, align: 'center' });
    const capY = base + 18;
    const cap = tested ? loc(v, HUE_NAME[cabbageHue(SAMPLE[id].pH)]) : T(v, 'antippen', 'tap');
    label(v, cap, cx, capY, { size: 12.5, align: 'center', weight: tested ? 700 : 400, color: tested ? v.th.text : v.th.muted });
    v.hit(`test:${i}`, { x: cx - colW / 2 + 4, y: base - tubeH - 6, w: colW - 8, h: tubeH + 30 }, T(v, `Glas ${BOTTLES[i]} prüfen`, `Test tube ${BOTTLES[i]}`));
    // Zuordnen
    let y = capY + 14;
    const bw = Math.min(colW - 10, 140);
    for (const k of KINDS) {
      const sel = s.answers[i] === k;
      const right = s.checked && sampleKind(id) === k;
      const rr: Rect = { x: cx - bw / 2, y, w: bw, h: btnH };
      const g = v.g;
      const kc = kindColor(v, k);
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 8);
      g.fillStyle = sel ? withAlpha(kc, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, tested ? 0.04 : 0.02);
      g.fill();
      g.strokeStyle = right ? v.th.series[2]! : sel ? kc : withAlpha(v.th.text, tested ? 0.22 : 0.1);
      g.lineWidth = sel || right ? 2 : 1;
      g.stroke();
      g.restore();
      const word = kindWord(v, k);
      let size = 13;
      while (size > 10 && measure(v, word, size, 600) > bw - 8) size -= 0.5;
      label(v, word, rr.x + rr.w / 2, rr.y + rr.h / 2, { size, align: 'center', weight: 600, color: tested ? (sel ? kc : v.th.text) : v.th.muted });
      v.hit(`ans:${i}:${k}`, rr, `${BOTTLES[i]}: ${word}`);
      y += btnH + 5;
    }
    if (s.checked) label(v, loc(v, SAMPLE[id].short), cx, y + 8, { size: 12, align: 'center', color: v.th.muted });
  });
}

function drawInfo(v: View, r: Rect, s: DetState): void {
  const info = detInfo(v, s);
  const accent = info.color ?? v.th.series[4]!;
  card(v, r, accent);
  let y = cardTitle(v, r, s.checked ? T(v, 'Ergebnis', 'Result') : T(v, 'So gehst du vor', 'What to do'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  y += paragraph(v, info.head, x0, y, w, { size: 16, weight: 700, color: info.color, maxH: 44 }) + 8;
  y += paragraph(v, info.text, x0, y, w, { size: 13.5, maxH: Math.max(20, bottom - y) }) + 8;
  if (s.warn && bottom - y > 20) paragraph(v, T(v, 'Erst das Glas prüfen, dann zuordnen.', 'Test the tube first, then classify.'), x0, y, w, { size: 13.5, weight: 700, color: v.th.series[1], maxH: bottom - y });
}
