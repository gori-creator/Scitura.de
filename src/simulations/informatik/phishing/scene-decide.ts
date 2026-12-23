/** Ansicht „Was tun?“: Entscheidungsweg für sechs Lagen, Schritt für Schritt. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, chip, paragraph, paragraphHeight, text, title, wrap, type View } from './common';
import { ACTIONS, SITUATIONS } from './data';
import { photos, type Photo } from './fill-photos';
import { txt as L } from './model';

export interface DecideState {
  /** Lage ab 1. */
  index: number;
  step: number;
}

export const stepsOf = (index: number): number => SITUATIONS[index - 1]!.steps.length;

export function decideMessage(v: Pick<View, 't'>, s: DecideState): string {
  const sit = SITUATIONS[s.index - 1]!;
  const a = ACTIONS[sit.steps[s.step - 1]!];
  return `${v.t(sit.title)}. ${v.t(L('Schritt {i} von {n}', 'Step {i} of {n}'), { i: s.step, n: sit.steps.length })}: ${v.t(a.do)} ${v.t(a.why)}`;
}

const SIT_PHOTOS: Photo[][] = [
  [
    { key: 'umschlag', caption: L('Ankommen ist nicht gefährlich', 'Arriving is not dangerous') },
    { key: 'briefkasten', caption: L('Wie Werbepost: liegen lassen', 'Like junk mail: leave it') },
  ],
  [
    { key: 'laptop', caption: L('Seite schließen', 'Close the page') },
    { key: 'rauchmelder', caption: L('Warnung ernst nehmen', 'Take warnings seriously') },
  ],
  [
    { key: 'bund', caption: L('Neues Schloss einbauen', 'Fit a new lock') },
    { key: 'haustuer', caption: L('Tür wieder abschließen', 'Lock the door again') },
  ],
  [
    { key: 'tresor', caption: L('Geld sofort sichern', 'Secure the money at once') },
    { key: 'koffer', caption: L('Notfallplan', 'Emergency plan') },
  ],
  [
    { key: 'server', caption: L('Netz trennen', 'Disconnect the network') },
    { key: 'rauchmelder', caption: L('Schnell melden', 'Report quickly') },
  ],
  [
    { key: 'koffer', caption: L('Ruhig vorgehen', 'Stay calm') },
    { key: 'handy', caption: L('Code gehört nur dir', 'The code is yours alone') },
  ],
];

export function drawDecide(v: View, r: Rect, s: DecideState): void {
  const x = 8;
  const w = r.w - 16;
  const sit = SITUATIONS[s.index - 1]!;
  let y = title(v, v.t(L('Was tun?', 'What to do?')), x, w, v.t(L('Schritt {i} von {n}', 'Step {i} of {n}'), { i: s.step, n: sit.steps.length }));
  const cols = v.compact ? 3 : 6;
  const cw = (w - (cols - 1) * 6) / cols;
  const ch = v.compact ? 40 : 44;
  SITUATIONS.forEach((c, i) => {
    const cell: Rect = { x: x + (i % cols) * (cw + 6), y: y + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    chip(v, cell, v.t(c.short), { active: i + 1 === s.index, size: 13 });
    v.hit(`sz${i + 1}`, cell, v.t(c.title));
  });
  y += Math.ceil(SITUATIONS.length / cols) * (ch + 6) + 4;
  y += banner(v, x, y, w, `${v.t(L('Lage', 'Situation'))}: ${v.t(sit.title)}`, 'info') + 8;

  const wide = !v.compact && w >= 640;
  const side = wide ? Math.min(220, w * 0.28) : 0;
  const lw = w - (wide ? side + 10 : 0);
  const top = y;
  sit.steps.forEach((id, i) => {
    const a = ACTIONS[id];
    const on = i + 1 === s.step;
    const done = i + 1 <= s.step;
    const size = v.compact ? 13 : 14;
    const inner = lw - 48;
    const lines = wrap(v, done ? v.t(a.do) : v.t(L('Weiter mit „Nächster Schritt“', 'Go on with “Next step”')), inner, size, on ? 700 : 400);
    const whyH = on ? paragraphHeight(v, v.t(a.why), inner, 12.5) + 4 : 0;
    const h = Math.max(36, lines.length * 18 + whyH + 14);
    const col = v.th.series[0]!;
    box(v, { x, y, w: lw, h }, on ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.13), stroke: col, width: 2 } : done ? {} : { dash: [4, 3] });
    box(v, { x: x + 8, y: y + 6, w: 26, h: 24 }, { fill: done ? withAlpha(col, v.th.dark ? 0.4 : 0.22) : undefined, radius: 12 });
    text(v, String(i + 1), x + 21, y + 18, { size: 14, weight: 700, align: 'center', base: 'middle' });
    lines.forEach((ln, k) => text(v, ln, x + 42, y + 22 + k * 18, { size, weight: on ? 700 : 400, color: done ? v.th.text : v.th.muted }));
    if (on) paragraph(v, v.t(a.why), x + 42, y + 14 + lines.length * 18, inner, { size: 12.5, color: v.th.muted });
    v.hit(`st${i + 1}`, { x, y, w: lw, h }, `${i + 1}: ${v.t(a.do)}`);
    y += h + 5;
  });
  const note = v.compact ? v.t(L('Das kann jeder Person passieren. Schnell handeln und reden hilft.', 'It can happen to anyone. Acting fast and talking helps.')) : v.t(L('Jede Person kann hereinfallen. Schnell handeln und darüber reden hilft, Schweigen nicht.', 'Anyone can be tricked. Acting fast and talking about it helps; silence does not.'));
  y += 3;
  y += banner(v, x, y, lw, note, 'ok') + 8;
  const list = SIT_PHOTOS[s.index - 1]!;
  if (wide) {
    photos(v, x + lw + 10, top, side, Math.min(r.h - 6, top + 210), [list[0]!]);
    photos(v, x + lw + 10, top + 220, side, Math.min(r.h - 6, top + 430), [list[1]!]);
  } else photos(v, x, y, w, r.h - 6, list);
}
