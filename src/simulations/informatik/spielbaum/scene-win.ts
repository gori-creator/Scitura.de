/** Ansicht „Gewinnstellungen“: die Zahlen 0 bis n rückwärts einordnen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, banner, bannerHeight, okColor, paragraph, text, titleRow, type Message, type Tv, type View } from './common';
import { nimBest, nimMoves, nimWinning, type NimRules } from './model';
import { drawTile } from './tiles';

export interface WinState {
  /** Größte Zahl der Reihe. */
  n: number;
  rules: NimRules;
  /** Zahl der schon eingeordneten Stellungen (0 bis n + 1). */
  shown: number;
  /** Angetippte Zahl. */
  pick: number | null;
  hidden: boolean;
  /** „Weiter“ wurde verdeckt gedrückt. */
  blocked?: boolean;
}
/** Verluststellungen bis `n`, für Regel und Ergebnis. */
export const losingUpTo = (n: number, rules: NimRules): number[] => Array.from({ length: n + 1 }, (_, i) => i).filter((i) => !nimWinning(i, rules));

export function winMessage(v: Tv, s: WinState): Message {
  if (s.hidden) return { text: v.tr(s.blocked ? 'locked' : 'guess'), tone: 'info' };
  if (s.shown > s.n) return { text: v.tr(s.rules.misere ? 'winRuleLose' : 'winRuleWin', { d: s.rules.max + 1, list: losingUpTo(s.n, s.rules).join(', ') }), tone: 'ok' };
  return { text: v.tr(s.shown === 0 ? 'winStart' : 'winNext', { i: s.shown }), tone: 'info' };
}
/** Begründung zu einer angetippten Zahl. */
export function winWhy(v: Tv, s: WinState, i: number): string {
  if (s.hidden) return v.tr('guess');
  const { rules } = s;
  if (i === 0) return v.tr(rules.misere ? 'whyZeroLose' : 'whyZeroWin');
  const to = nimMoves(i, rules).map((k) => i - k);
  const list = to.join(', ');
  const best = nimBest(i, rules);
  return best === null ? v.tr('whyLose', { n: i, list, c: to.length }) : v.tr('whyWin', { n: i, list, r: i - best, c: to.length });
}

export function drawWin(v: View, r: Rect, s: WinState): void {
  titleRow(v, v.tr('winTitle'), r.w);
  const m = winMessage(v, s);
  const bh = bannerHeight(v, r.w - 16, m);
  const area: Rect = { x: 8, y: 32, w: r.w - 16, h: r.h - 32 - bh - 16 };
  let y = area.y;
  y += paragraph(v, v.tr(s.rules.misere ? 'nimRuleLose' : 'nimRuleWin', { m: s.rules.max }), area.x, y, area.w, { size: v.compact ? 13 : 14, color: v.th.muted }) + 4;
  y += paragraph(v, v.tr('winLegend'), area.x, y, area.w, { size: 12.5, weight: 600 }) + 8;
  const total = s.n + 1;
  const cols = Math.min(total, v.compact ? 6 : total > 16 ? Math.ceil(total / 2) : total);
  const rows = Math.ceil(total / cols);
  const cw = Math.min(62, area.w / cols);
  const ch = Math.min(64, Math.max(44, (area.h * 0.55) / rows));
  const x0 = area.x + (area.w - cw * cols) / 2;
  const g = v.g;
  const from = s.pick !== null && s.pick > 0 && !s.hidden ? nimMoves(s.pick, s.rules).map((k) => s.pick! - k) : [];
  for (let i = 0; i < total; i++) {
    const box: Rect = { x: x0 + (i % cols) * cw + 2, y: y + Math.floor(i / cols) * ch + 2, w: cw - 4, h: ch - 4 };
    const known = i < s.shown && !s.hidden;
    const win = nimWinning(i, s.rules);
    const col = known ? (win ? okColor(v) : badColor(v)) : withAlpha(v.th.text, 0.35);
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 7);
    g.fillStyle = known ? withAlpha(col, win ? 0.14 : 0.26) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = s.pick === i ? v.th.text : col;
    g.lineWidth = s.pick === i ? 3 : from.includes(i) ? 2.6 : 1.3;
    g.setLineDash(from.includes(i) ? [5, 3] : []);
    g.stroke();
    g.restore();
    text(v, String(i), box.x + box.w / 2, box.y + box.h * 0.38, { size: 16, weight: 700, align: 'center', base: 'middle' });
    text(v, known ? v.tr(win ? 'shortWin' : 'shortLose') : '?', box.x + box.w / 2, box.y + box.h * 0.74, { size: 13, weight: 700, align: 'center', base: 'middle', color: known ? col : v.th.muted });
    v.hit(`num-${i}`, box, v.tr('winCell', { n: i }));
  }
  y += rows * ch + 10;
  y += paragraph(v, s.pick === null ? v.tr('winTap') : winWhy(v, s, s.pick), area.x, y, area.w, { size: v.compact ? 13 : 15, weight: 600, maxLines: 6 }) + 8;
  const room = area.y + area.h - y;
  const wide = !v.compact;
  if (room > 70) {
    const w = wide ? area.w / 3 - 8 : area.w;
    drawTile(v, { x: area.x, y, w, h: Math.min(wide ? 210 : 160, room) }, 'spielsteine', v.tr('capStones'));
    if (wide) {
      drawTile(v, { x: area.x + w + 12, y, w, h: Math.min(210, room) }, 'muenzen', v.tr('capCoins'));
      drawTile(v, { x: area.x + 2 * (w + 12), y, w, h: Math.min(210, room) }, 'notizblock', v.tr('capPaper'));
    }
  }
  banner(v, 8, r.h - bh - 8, r.w - 16, m);
}
