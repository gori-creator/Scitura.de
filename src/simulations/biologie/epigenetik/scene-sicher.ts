/** Ansicht „Gesichert?“: Aussagen einordnen – gut belegt, beim Tier gezeigt oder beim Menschen offen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, frame, label, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { animal, ball, COL, helix, methyl, type Pt } from './draw';
import { CLAIMS, EVIDENCE } from './model';
import { CLAIM, EVIDENCE_NAME } from './names';
import { cellShape } from './scene-zellen';

const strand = (v: PanelView, x: number, y: number, w: number, amp: number): void => {
  const path: Pt[] = [];
  for (let i = 0; i <= w; i += 4) path.push([x + i, y]);
  helix(v, path, { amp, turn: amp * 4.6, color: COL.dna(v) });
};

/** Bild zur Aussage `i` (0…7) */
export function claimPicture(v: PanelView, i: number, r: Rect): void {
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const s = Math.min(r.h, r.w / 2.2);
  if (i === 0) {
    (['haut', 'nerv', 'leber', 'muskel'] as const).forEach((c, k) => cellShape(v, c, { x: r.x + (k * r.w) / 4, y: cy - s * 0.4, w: r.w / 4, h: s * 0.8 }, true));
  } else if (i === 1) {
    strand(v, cx - s, cy + s * 0.2, s * 2, s * 0.08);
    for (let k = 0; k < 5; k++) methyl(v, cx - s * 0.7 + k * s * 0.35, cy + s * 0.12, s * 0.07);
  } else if (i === 2) {
    animal(v, 'maus-gelb', { x: cx - s * 1.08, y: r.y, w: s * 1.04, h: r.h - 4 });
    animal(v, 'maus-braun', { x: cx + s * 0.04, y: r.y, w: s * 1.04, h: r.h - 4 });
  } else if (i === 3 || i === 6) {
    // drei Generationen: drei DNA-Stücke, dazwischen offene Fragen
    const w = r.w * 0.22;
    const names = [T(v, 'Großeltern', 'grandparents'), T(v, 'Eltern', 'parents'), T(v, 'Enkel', 'grandchildren')];
    for (let k = 0; k < 3; k++) {
      const x = r.x + r.w * (0.04 + k * 0.35);
      strand(v, x, cy, w, s * 0.08);
      if (k === 0) for (let m = 0; m < 3; m++) methyl(v, x + w * (0.2 + m * 0.3), cy - s * 0.08, s * 0.06);
      else label(v, '?', x + w / 2, cy - s * 0.27, { size: s * 0.24, weight: 750, align: 'center', color: v.th.series[4] });
      label(v, names[k]!, x + w / 2, cy + s * 0.3, { size: 12, align: 'center', color: v.th.muted });
      if (k < 2) label(v, '→', x + w + r.w * 0.065, cy, { size: 20, align: 'center', color: v.th.muted });
    }
  } else if (i === 4) {
    ball(v.g, cx - s * 0.5, cy, s * 0.4, v.th.dark ? '#a8796c' : '#f3cfc0');
    ball(v.g, cx - s * 0.5, cy, s * 0.15, '#8d6cc4');
    label(v, T(v, 'Methyl gelöscht', 'methyl erased'), cx + s * 0.55, cy + s * 0.3, { size: 12, align: 'center', color: v.th.muted });
    strand(v, cx + s * 0.05, cy - s * 0.02, s, s * 0.08);
    for (let k = 0; k < 3; k++) methyl(v, cx + s * (0.25 + k * 0.3), cy - s * 0.16 - k * s * 0.04, s * 0.06, -1, 0.35);
  } else if (i === 5) {
    animal(v, 'bienenkoenigin', { x: cx - s * 1.1, y: r.y, w: s * 1.2, h: r.h - 6 });
    animal(v, 'honigbiene', { x: cx + s * 0.18, y: r.y, w: s * 0.86, h: r.h - 6 });
  } else {
    animal(v, 'schildpattkatze', { x: cx - s, y: r.y, w: s * 2, h: r.h - 2 });
  }
}

export function drawClaims(v: PanelView, r: Rect, a: number, guess: string): void {
  const f = frame(r);
  const listH = f.narrow ? 46 : 0;
  const [main, side] = f.narrow
    ? [{ x: r.x + f.pad, y: r.y + f.pad + listH, w: r.w - 2 * f.pad, h: r.h - 2 * f.pad - listH }, { x: r.x + f.pad, y: r.y + f.pad, w: r.w - 2 * f.pad, h: listH - 4 }]
    : split(r, f, 0.7, 0.5);
  const i = a - 1;
  const claim = CLAIM[i]!;
  const picked = guess === '' ? null : Number(guess);
  const right = EVIDENCE.indexOf(CLAIMS[i]!);
  const open = picked !== null && !v.hide;
  const COLORS = [v.th.series[2]!, v.th.series[3]!, v.th.series[1]!];

  card(v, main, v.th.series[4]);
  const top = cardTitle(v, main, T(v, `Aussage ${a} von 8`, `Statement ${a} of 8`), v.th.series[4]);
  const picH = Math.min(f.narrow ? 110 : 150, (main.y + main.h - top) * 0.34);
  claimPicture(v, i, { x: main.x + 16, y: top, w: main.w - 32, h: picH });
  let y = top + picH + 8;
  y += paragraph(v, claim.text[v.lang], main.x + 14, y, main.w - 28, { size: f.narrow ? 14 : 16, weight: 600, maxH: 76 }) + 10;
  const n = EVIDENCE.length;
  const bh = 34;
  const bw = f.narrow ? main.w - 24 : (main.w - 24 - 2 * 8) / n;
  EVIDENCE.forEach((e, k) => {
    const box: Rect = f.narrow ? { x: main.x + 12, y: y + k * (bh + 6), w: bw, h: bh } : { x: main.x + 12 + k * (bw + 8), y, w: bw, h: bh };
    const name = EVIDENCE_NAME[e][v.lang];
    const mark = open && k === right ? '✓ ' : open && k === picked ? '✗ ' : '';
    chip(v, box, `${mark}${name}`, open ? k === right : k === picked, open && k !== right && k === picked ? v.th.series[1]! : COLORS[k]!);
    v.hit(`ev-${k}`, box, name);
  });
  y += (f.narrow ? 3 * (bh + 6) : bh + 6) + 6;
  const rest = main.y + main.h - y - 8;
  if (v.hide) veil(v, { x: main.x + 12, y, w: main.w - 24, h: Math.max(40, rest) }, T(v, 'Begründe deine Wahl', 'Give your reasons'));
  else if (picked === null) paragraph(v, T(v, 'Was meinst du? Tippe eine Einschätzung an.', 'What do you think? Tap your judgement.'), main.x + 14, y, main.w - 28, { size: 13, color: v.th.muted, maxH: rest });
  else {
    const head = picked === right ? T(v, 'Richtig. ', 'Correct. ') : T(v, `Eher: ${EVIDENCE_NAME[CLAIMS[i]!].de}. `, `Rather: ${EVIDENCE_NAME[CLAIMS[i]!].en}. `);
    paragraph(v, head + claim.why[v.lang], main.x + 14, y, main.w - 28, { size: 13, maxH: rest });
  }

  if (!f.narrow) {
    card(v, side, v.th.series[0]);
    let sy = cardTitle(v, side, T(v, 'Alle Aussagen', 'All statements'), v.th.series[0]);
    const cw = (side.w - 24 - 3 * 8) / 4;
    for (let k = 0; k < 8; k++) {
      const box: Rect = { x: side.x + 12 + (k % 4) * (cw + 8), y: sy + Math.floor(k / 4) * 40, w: cw, h: 32 };
      chip(v, box, String(k + 1), k === i, v.th.series[4]!);
      v.hit(`a-${k + 1}`, box, T(v, `Aussage ${k + 1}`, `Statement ${k + 1}`));
    }
    sy += 92;
    const legendText = [
      [T(v, 'gut belegt', 'well established'), T(v, 'vielfach nachgewiesen', 'shown many times')],
      [T(v, 'beim Tier gezeigt', 'shown in animals'), T(v, 'im Versuch an Tieren', 'in animal experiments')],
      [T(v, 'beim Menschen offen', 'open in humans'), T(v, 'noch nicht nachgewiesen', 'not yet proven')],
    ] as const;
    legendText.forEach(([name, text], k) => {
      if (sy + 44 > side.y + side.h) return;
      roundRect(v.g, side.x + 12, sy + 2, 6, 34, 3);
      v.g.fillStyle = withAlpha(COLORS[k]!, 0.9);
      v.g.fill();
      label(v, name, side.x + 26, sy + 10, { size: 13, weight: 650 });
      paragraph(v, text, side.x + 26, sy + 20, side.w - 36, { size: 12, color: v.th.muted, maxH: 30 });
      sy += 52;
    });
  } else {
    const cw = (side.w - 7 * 4) / 8;
    for (let k = 0; k < 8; k++) {
      const box: Rect = { x: side.x + k * (cw + 4), y: side.y + 4, w: cw, h: 32 };
      chip(v, box, String(k + 1), k === i, v.th.series[4]!);
      v.hit(`a-${k + 1}`, box, T(v, `Aussage ${k + 1}`, `Statement ${k + 1}`));
    }
  }
}
