/** Ansicht „Schutzziele“: Vorfälle den vier Zielen zuordnen und prüfen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, box, fitted, paragraph, paragraphHeight, text, title, wrap, type View } from './common';
import { GOALS, INCIDENTS } from './data';
import { photos } from './fill-photos';
import { GOAL_IDS, goalsMatch, txt as L, type GoalId } from './model';
import { numberRow } from './scene-address';
import { drawTile, type ImageKey } from './tiles';

export interface GoalState {
  index: number;
  chosen: GoalId[];
  checked: boolean;
  hidden: boolean;
}

export const GOAL_PHOTO: Record<GoalId, ImageKey> = { v: 'umschlag', i: 'siegel', f: 'rauchmelder', a: 'ausweis' };

export function goalMessage(v: Pick<View, 't'>, s: GoalState): string {
  const inc = INCIDENTS[s.index - 1]!;
  if (!s.checked || s.hidden) return `${v.t(inc.story)} ${v.t(L('Gewählt: {g}.', 'Chosen: {g}.'), { g: s.chosen.map((g) => v.t(GOALS[g].name)).join(', ') || v.t(L('nichts', 'nothing')) })}`;
  const ok = goalsMatch(s.chosen, inc);
  return `${v.t(ok ? L('Richtig.', 'Correct.') : L('Noch nicht.', 'Not yet.'))} ${inc.yes.map((g) => `${v.t(GOALS[g].name)}: ${v.t(inc.why[g])}`).join(' ')}`;
}

export function drawGoals(v: View, r: Rect, s: GoalState): void {
  const x = 8;
  const w = r.w - 16;
  const inc = INCIDENTS[s.index - 1]!;
  let y = title(v, v.t(L('Welche Schutzziele sind verletzt?', 'Which security goals are hit?')), x, w);
  y += numberRow(v, x, y, w, INCIDENTS.length, s.index, 'in', (i) => `${v.t(L('Vorfall', 'Incident'))} ${i}: ${v.t(INCIDENTS[i - 1]!.title)}`) + 2;
  y += banner(v, x, y, w, `${v.t(inc.title)}: ${v.t(inc.story)}`, 'info') + 8;

  const checked = s.checked && !s.hidden;
  const cols = !v.compact && w >= 640 ? 4 : 2;
  const cw = (w - (cols - 1) * 8) / cols;
  // Schmal: Bild neben dem Häkchen, Frage darunter; nach dem Prüfen entfällt die Frage
  const flat = cols === 2;
  const ch = flat ? (checked ? 62 : 108) : 150;
  GOAL_IDS.forEach((g, i) => {
    const goal = GOALS[g];
    const cell: Rect = { x: x + (i % cols) * (cw + 8), y: y + Math.floor(i / cols) * (ch + 8), w: cw, h: ch };
    const on = s.chosen.includes(g);
    const right = inc.yes.includes(g);
    const col = checked ? (right ? v.th.series[2]! : on ? v.th.series[1]! : v.th.series[0]!) : v.th.series[0]!;
    const hl = on || (checked && right);
    box(v, cell, hl ? { fill: withAlpha(col, v.th.dark ? 0.24 : 0.13), stroke: col, width: on ? 2.5 : 1.5, dash: checked && right && !on ? [5, 3] : [] } : {});
    const mark = checked ? (right ? (on ? '✓' : '!') : on ? '✗' : '') : on ? '✓' : '';
    const ph = flat ? 32 : 60;
    drawTile(v, { x: cell.x + 8, y: cell.y + 6, w: ph * 1.3, h: ph }, GOAL_PHOTO[g]);
    if (mark) text(v, mark, cell.x + cell.w - 16, cell.y + 18, { size: 18, weight: 700, color: col, align: 'center', base: 'middle' });
    fitted(v, v.t(goal.name), cell.x + 8, cell.y + ph + 24, cell.w - 16, { size: 14, weight: 700 });
    if (!(flat && checked)) {
      const lines = wrap(v, v.t(goal.question), cell.w - 16, 12).slice(0, 3);
      lines.forEach((ln, k) => text(v, ln, cell.x + 8, cell.y + ph + 40 + k * 14, { size: 12, color: v.th.muted }));
    }
    v.hit(`gl${g}`, cell, `${v.t(goal.name)}: ${v.t(goal.question)}`);
  });
  y += Math.ceil(4 / cols) * (ch + 8);

  if (s.hidden) y += banner(v, x, y, w, v.t(L('Die Zuordnung ist verdeckt. Antippen und selbst begründen.', 'The answer is hidden. Tap and justify your choice.')), 'info') + 6;
  else if (!s.checked) y += paragraph(v, v.t(L('Antippen, dann „Prüfen“. Es kann mehr als ein Ziel betroffen sein.', 'Tap the goals, then “Check”. More than one goal can be hit.')), x, y, w, { size: 13, color: v.th.muted }) + 8;
  else {
    y += banner(v, x, y, w, goalsMatch(s.chosen, inc) ? v.t(L('Richtig zugeordnet.', 'Assigned correctly.')) : v.t(L('Noch nicht. Gestrichelt: gefehlt; ✗: zu viel.', 'Not yet. Dashed: missed; ✗: not affected.')), goalsMatch(s.chosen, inc) ? 'ok' : 'bad') + 6;
    const size = v.compact ? 13 : 13.5;
    for (const g of GOAL_IDS) {
      const line = `${v.t(GOALS[g].name)}: ${v.t(inc.why[g])}`;
      y += paragraph(v, line, x, y, w, { size, weight: inc.yes.includes(g) ? 700 : 400 }) + 4;
    }
    y += 4;
  }
  const help = v.t(L('Tipp: Briefumschlag – nur der Empfänger liest (Vertraulichkeit). Siegel – niemand hat geändert (Integrität).', 'Tip: envelope – only the recipient reads (confidentiality). Seal – nobody changed it (integrity).'));
  if (!checked && y + paragraphHeight(v, help, w, 13) < r.h - 130) y += paragraph(v, help, x, y, w, { size: 13 }) + 8;
  photos(v, x, y, w, r.h - 6, [
    { key: 'tresor', caption: L('Tresor: nur Befugte', 'Safe: authorised only') },
    { key: 'koffer', caption: L('Notfallkoffer: bereit, wenn man ihn braucht', 'First-aid kit: there when needed') },
    { key: 'briefkasten', caption: L('Briefkasten: Post kommt an', 'Letterbox: mail arrives') },
  ]);
}
