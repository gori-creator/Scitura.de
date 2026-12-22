/** Ansicht „Vom Text zum Modell“: markierte Wörter einordnen, daneben wächst das Diagramm. */
import { withAlpha, type Rect } from '../../../sim-core';
import { chip, heading, measure, text, type View } from './common';
import { modelOf, type Model } from './erm';
import { badColor, deepColor, footer, mainColor, okColor, titleRow, warmColor, type Message, type Tv } from './parts';
import { drawEr } from './scene-er';
import { foundTargets, readRoles, readStory, ROLES, type Mark, type Piece, type Role } from './story';
import { drawTile, MODEL_TILE } from './tiles';
import { say } from './words';

export interface TextView {
  model: Model;
  pieces: Piece[];
  marks: Mark[];
  roles: (Role | null)[];
  /** Aktuelles Wort. */
  at: number;
  hidden: boolean;
}
export function textView(key: string, raw: string, at: number, lang: 'de' | 'en'): Omit<TextView, 'hidden'> {
  const model = modelOf(key);
  const { pieces, marks } = readStory(model.key, lang);
  return { model, pieces, marks, roles: readRoles(raw, marks.length), at: Math.min(Math.max(0, at), marks.length - 1) };
}
export const allRight = (s: Pick<TextView, 'marks' | 'roles'>): boolean => s.marks.every((m, i) => s.roles[i] === m.role);
/** Nächstes noch nicht richtig eingeordnetes Wort ab `at` (rundherum), sonst `at`. */
export function nextOpen(s: Pick<TextView, 'marks' | 'roles'>, at: number): number {
  for (let k = 1; k <= s.marks.length; k++) {
    const i = (at + k) % s.marks.length;
    if (s.roles[i] !== s.marks[i]!.role) return i;
  }
  return at;
}
/** Begründung, warum ein Wort seine Rolle hat. */
export function reason(tv: Tv, m: Model, k: Mark): string {
  const [i, n] = k.target.slice(1).split('.').map(Number) as [number, number];
  const e = (j: number) => say(m.entities[j]!.name, tv.lang);
  if (k.role === 'e') return tv.tr('tWhyE', { w: k.word });
  if (k.role === 'r') return tv.tr('tWhyR', { w: k.word, a: e(i), b: e(i + 1) });
  if (k.role === 'w') return tv.tr('tWhyW', { w: k.word });
  if (k.target[0] === 'x') return tv.tr('tWhyX', { w: k.word, r: say(m.relations[i]!.name, tv.lang) });
  return tv.tr('tWhyA', { w: k.word, e: e(i), n });
}
export function textMessage(tv: Tv, s: TextView): Message {
  const { tr } = tv;
  const k = s.marks[s.at]!;
  const mine = s.roles[s.at];
  if (s.hidden) return { text: tr('hiddenMsg'), tone: 'info' };
  if (mine && mine !== k.role) return { text: tr(`tNo_${mine}`, { w: k.word }), tone: 'no' };
  if (mine) return { text: reason(tv, s.model, k) + (allRight(s) ? ` ${tr('tDone')}` : ''), tone: 'ok' };
  return { text: tr('tAsk', { w: k.word }), tone: 'info' };
}
const roleColor = (v: View, r: Role): string => ({ e: mainColor(v), a: okColor(v), r: deepColor(v), w: v.th.muted })[r];

/** Fließtext mit hervorgehobenen Wörtern; gibt die Höhe zurück. */
function drawStory(v: View, x0: number, y0: number, w: number, s: TextView, size: number): number {
  const g = v.g;
  const lh = Math.round(size * 1.62);
  let x = x0;
  let y = y0 + size;
  const space = measure(v, ' ', size);
  for (const p of s.pieces) {
    // Markierte Wörter bleiben zusammen, übriger Text bricht an Leerzeichen um
    const words = p.mark >= 0 ? [p.text] : p.text.split(/( )/).filter(Boolean);
    for (const word of words) {
      if (word === ' ') {
        x += space;
        continue;
      }
      const bold = p.mark >= 0;
      if (bold && x > x0) x += 2;
      const ww = measure(v, word, size, bold ? 700 : 400);
      // Satzzeichen nie allein an den Zeilenanfang
      if (x + ww > x0 + w && x > x0 && !/^[.,;]/.test(word)) {
        x = x0;
        y += lh;
      }
      if (bold) {
        const role = s.roles[p.mark];
        const known = !s.hidden && role === s.marks[p.mark]!.role;
        const now = p.mark === s.at;
        g.save();
        g.fillStyle = withAlpha(known ? roleColor(v, role!) : v.th.text, known ? (v.th.dark ? 0.38 : 0.2) : 0.08);
        g.fillRect(x - 2, y - size + 1, ww + 4, size + 5);
        if (now) {
          g.strokeStyle = warmColor(v);
          g.lineWidth = 2.4;
          g.strokeRect(x - 3, y - size, ww + 6, size + 7);
        }
        g.restore();
        if (known) text(v, v.tr(`tag_${role!}`), x + ww + 3, y - size * 0.42, { size: 11, weight: 700 });
        text(v, word, x, y, { size, weight: 700 });
        if (known) x += 11;
      } else text(v, word, x, y, { size });
      x += ww + (bold ? 2 : 0);
    }
  }
  return y - y0 + 8;
}

/** `praise`: Begründung zum eben richtig eingeordneten Wort; sie bleibt stehen, während schon das nächste dran ist. */
export function drawText(v: View, r: Rect, s: TextView, praise = ''): void {
  const wide = !v.compact;
  titleRow(v, `${v.tr('tTitle')}: ${s.model.title[v.lang]}`, r.w, v.tr('tCount', { n: s.hidden ? '?' : s.marks.filter((m, i) => s.roles[i] === m.role).length, m: s.marks.length }));
  const bottom = footer(v, r, praise && !s.hidden ? { text: praise, tone: 'ok' } : textMessage(v, s));
  const w = wide ? 384 : r.w - 16;
  let y = wide ? 44 : 32;
  y += drawStory(v, 8, y, w, s, wide ? 15 : 13) + (wide ? 14 : 6);
  if (wide) {
    heading(v, v.tr('tRoles', { w: s.marks[s.at]!.word }), 8, y + 8);
    y += 16;
  }
  const gap = 6;
  const cols = wide ? 2 : 4;
  const cw = (w - gap * (cols - 1)) / cols;
  const h = 48;
  ROLES.forEach((role, i) => {
    const q: Rect = { x: 8 + (i % cols) * (cw + gap), y: y + Math.floor(i / cols) * (h + gap), w: cw, h };
    const mine = s.roles[s.at] === role;
    const mark = mine && !s.hidden ? (role === s.marks[s.at]!.role ? 'ok' : 'no') : null;
    const label = v.tr(wide ? `role_${role}` : `roleS_${role}`);
    chip(v, q, label, { active: mine, accent: roleColor(v, role), mark: wide ? mark : null, size: wide ? 13.5 : 12 });
    // Schmal passt das Zeichen nicht mehr neben das Wort und steht darüber
    if (!wide && mark) text(v, mark === 'ok' ? '✓' : '✗', q.x + q.w - 5, q.y + 14, { size: 13, weight: 700, align: 'right', color: mark === 'ok' ? okColor(v) : badColor(v) });
    v.hit(`w-${role}`, q, `${s.marks[s.at]!.word}: ${v.tr(`role_${role}`)}`);
  });
  y += wide ? 2 * h + gap : h;
  if (wide && bottom - y > 80) drawTile(v, { x: 8, y: y + 12, w, h: bottom - y - 12 }, MODEL_TILE[s.model.key]!);
  const found = s.hidden ? new Set<string>() : foundTargets(s.marks, s.roles);
  // Gesuchte, noch offene Attribute kennzeichnen (der Rest erscheint mit seinem Typ)
  for (const m of s.marks) if (m.target[0] === 'a') found.add(`?${m.target}`);
  const area: Rect = wide ? { x: 416, y: 38, w: r.w - 424, h: bottom - 38 } : { x: 8, y: y + 8, w: r.w - 16, h: bottom - y - 8 };
  drawEr(v, area, s.model, { cards: [s.model.relations[0].card, s.model.relations[1].card], found });
}
