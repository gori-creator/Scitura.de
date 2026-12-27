/**
 * Ansicht „Teilmengenkonstruktion“: Tabelle und wachsender DEA nebeneinander,
 * der NEA hebt die betroffene Zustandsmenge hervor. Beim Selbermachen wird die
 * Zielmenge aus den Zustandsknöpfen zusammengestellt.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, buttonRow, chip, measure, paragraph, text, type Button, type Tone, type View } from './common';
import { drawDea, drawNfa, drawSetGrid, nfaHeight } from './graph';
import { acceptMask, dfaName, DRAW_LIMIT, has, hasEps, members, setShort, setText, subsets, subsetState, subsetSteps, toDfa, usedArrows, type Example, type Mask, type SubsetStep } from './model';
import { drawTile } from './tiles';

export interface SubsetViewState {
  ex: Example;
  /** Nummer des gezeigten Schritts. */
  at: number;
  /** Selbst machen: nächste Zelle ausfüllen. */
  self: boolean;
  /** Ausgewählte Zielzustände. */
  pick: Mask;
  /** Rückmeldung zum letzten Versuch. */
  feedback: { ok: boolean; missing: number; extra: number } | null;
  hidden: boolean;
  /** Gesperrtes „Weiter“ angetippt (nur verdeckt). */
  blocked?: boolean;
}

/** Zustand des DEA ansagen: „B = {q0, q1}“. */
const named = (ex: Example, m: Mask) => {
  const s = subsets(ex.nfa);
  const i = s.sets.indexOf(m);
  return m ? `${dfaName(s.sets, i)} = ${setText(m)}` : '∅';
};

/** Woher die Ziele kommen: „q0 → {q0, q1}, q1 → ∅“. */
export function sources(ex: Example, from: Mask, k: number): string {
  return members(from)
    .map((q) => `q${q} → ${setShort(ex.nfa.delta[q]![k]!)}`)
    .join(', ');
}

export function stepText(v: Pick<View, 'tr'>, ex: Example, step: SubsetStep): { text: string; tone: Tone } {
  const s = subsets(ex.nfa);
  if (step.kind === 'start') return { text: v.tr(hasEps(ex.nfa) ? 'sStartEps' : 'sStart', { m: setText(step.target) }), tone: 'plain' };
  if (step.kind === 'done') {
    const ends = s.sets.map((_, i) => i).filter((i) => s.accept[i]);
    const names = ends.map((i) => dfaName(s.sets, i)).join(', ');
    return { text: v.tr(ends.length ? 'sDone' : 'sDoneNone', { n: s.sets.length, e: names, f: setText(acceptMask(ex.nfa)) }), tone: 'ok' };
  }
  const vars = { a: named(ex, s.sets[step.i]!), c: ex.nfa.alphabet[step.k]!, b: named(ex, step.target), m: setText(step.target), r: setText(step.move), w: sources(ex, s.sets[step.i]!, step.k) || '–' };
  const eps = step.move !== step.target ? ` ${v.tr('sClose', vars)}` : '';
  const first = v.tr(s.sets[step.i] ? 'sCell' : 'sCellEmpty', vars) + eps;
  const second = v.tr(!step.target ? (step.isNew ? 'sTrap' : 'sTrapOld') : step.isNew ? 'sNew' : 'sOld', vars);
  return { text: `${first} ${second}`, tone: 'plain' };
}

/** Frage beim Selbermachen. */
export function askText(v: Pick<View, 'tr'>, ex: Example, next: SubsetStep): string {
  if (next.kind !== 'cell') return v.tr('sNothing');
  const s = subsets(ex.nfa);
  return v.tr(hasEps(ex.nfa) ? 'sAskEps' : 'sAsk', { a: named(ex, s.sets[next.i]!), c: ex.nfa.alphabet[next.k]! });
}

export function feedbackText(v: Pick<View, 'tr'>, f: NonNullable<SubsetViewState['feedback']>): string {
  if (f.ok) return v.tr('sRight');
  const parts = [];
  if (f.missing) parts.push(v.tr(f.missing === 1 ? 'sMissing1' : 'sMissing', { k: f.missing }));
  if (f.extra) parts.push(v.tr(f.extra === 1 ? 'sExtra1' : 'sExtra', { k: f.extra }));
  return `${v.tr('sWrong')} ${parts.join(' ')}`;
}

/** Die Tabelle: Name, Menge und je Zeichen die Folgemenge. */
function drawTable(v: View, r: Rect, s: Pick<SubsetViewState, 'ex' | 'hidden'>, info: { known: number; filled: number }, cell: { i: number; k: number; j: number; ask: boolean } | null): number {
  const g = v.g;
  const data = subsets(s.ex.nfa);
  const k = s.ex.nfa.alphabet.length;
  const rowH = v.compact ? Math.max(17, Math.min(24, (r.h - 20) / info.known)) : Math.max(17, Math.min(26, (r.h - 24) / info.known));
  const head = v.compact ? 20 : 24;
  const fit = Math.max(2, Math.floor((r.h - head) / rowH));
  const at = cell?.i ?? info.known - 1;
  const first = info.known <= fit ? 0 : Math.max(0, Math.min(info.known - fit, at - Math.floor(fit / 2)));
  const rows = Math.min(info.known, fit);
  const nameW = 46;
  const colW = (r.w - nameW) / (k + 1);
  const size = colW < 90 ? 11 : 12.5;
  g.save();
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.09 : 0.05);
  g.fillRect(r.x, r.y, r.w, head);
  g.restore();
  const mid = (c: number) => r.x + nameW + (c + 0.5) * colW;
  text(v, v.tr('sHeadState'), r.x + 3, r.y + head / 2 + 1, { size: 12, weight: 700, base: 'middle', color: v.th.muted, maxWidth: nameW - 4 });
  text(v, v.tr('sHeadSet'), mid(0), r.y + head / 2 + 1, { size: 12, weight: 700, base: 'middle', align: 'center', color: v.th.muted });
  s.ex.nfa.alphabet.forEach((c, i) => text(v, c, mid(i + 1), r.y + head / 2 + 1, { size: 13, weight: 700, mono: true, base: 'middle', align: 'center' }));
  for (let n = 0; n < rows; n++) {
    const i = first + n;
    const y = r.y + head + n * rowH;
    const source = cell?.i === i;
    const target = cell && !cell.ask && cell.j === i;
    if (source || target) {
      const col = source ? v.th.series[0]! : v.th.series[4]!;
      g.save();
      roundRect(g, r.x, y + 1, nameW + colW, rowH - 2, 5);
      g.fillStyle = withAlpha(col, v.th.dark ? 0.3 : 0.15);
      g.fill();
      if (target) {
        g.strokeStyle = col;
        g.setLineDash([5, 3]);
        g.lineWidth = 2;
        g.stroke();
      }
      g.restore();
    }
    const mark = `${i === 0 ? '→' : ' '}${data.accept[i] && !s.hidden ? '◎' : ' '}${dfaName(data.sets, i)}`;
    text(v, mark, r.x + 3, y + rowH / 2 + 1, { size: 12.5, weight: 700, mono: true, base: 'middle', maxWidth: nameW - 4 });
    text(v, setShort(data.sets[i]!), mid(0), y + rowH / 2 + 1, { size, mono: true, base: 'middle', align: 'center', maxWidth: colW - 4 });
    for (let c = 0; c < k; c++) {
      const here = source && cell!.k === c;
      const done = i * k + c < info.filled;
      if (here) {
        const col = v.th.series[4]!;
        g.save();
        roundRect(g, r.x + nameW + (c + 1) * colW + 1, y + 1, colW - 2, rowH - 2, 5);
        g.fillStyle = withAlpha(col, v.th.dark ? 0.35 : 0.18);
        g.fill();
        g.strokeStyle = col;
        g.lineWidth = 2;
        if (cell!.ask) g.setLineDash([4, 3]);
        g.stroke();
        g.restore();
      }
      const value = here && cell!.ask ? '?' : done ? setShort(data.sets[data.table[i]![c]!]!) : s.hidden ? '?' : '';
      text(v, value, mid(c + 1), y + rowH / 2 + 1, { size, mono: true, weight: here ? 700 : 400, base: 'middle', align: 'center', maxWidth: colW - 4 });
    }
    g.save();
    g.strokeStyle = v.th.grid;
    g.beginPath();
    g.moveTo(r.x, y + rowH);
    g.lineTo(r.x + r.w, y + rowH);
    g.stroke();
    g.restore();
  }
  let h = head + rows * rowH;
  if (info.known > rows && h + 16 <= r.h) {
    text(v, v.tr('sMore', { k: info.known - rows }), r.x + 3, r.y + h + 12, { size: 11.5, color: v.th.muted });
    h += 16;
  }
  return h;
}

/** Knöpfe zum Zusammenstellen der Zielmenge; gibt die Höhe zurück. */
function picker(v: View, x: number, y: number, w: number, s: SubsetViewState): number {
  const h = v.compact ? 44 : 32;
  const states = s.ex.nfa.states.length;
  const gap = 5;
  const bw = Math.min(56, (w - gap * (states - 1)) / states);
  for (let q = 0; q < states; q++) {
    const r: Rect = { x: x + q * (bw + gap), y, w: bw, h };
    chip(v, r, `q${q}`, { active: has(s.pick, q), accent: v.th.series[4] });
    v.hit(`tog${q}`, r, v.tr(has(s.pick, q) ? 'sUnpick' : 'sPickState', { q: `q${q}` }));
  }
  const second: Button[] = [
    { id: 'answer', label: v.tr('sCheck', { m: setShort(s.pick) }), disabled: !s.pick },
    { id: 'none', label: v.tr('sNone') },
  ];
  buttonRow(v, x, y + h + 5, w, second, 190);
  return 2 * h + 5;
}

export function drawSubset(v: View, r: Rect, s: SubsetViewState): void {
  const { ex } = s;
  const data = subsets(ex.nfa);
  const steps = subsetSteps(ex.nfa);
  const at = s.hidden ? 0 : Math.max(0, Math.min(steps.length - 1, s.at));
  const step = steps[at]!;
  const info = subsetState(ex.nfa, at);
  const next = steps[at + 1];
  const asking = s.self && !s.hidden && next?.kind === 'cell';
  const cell = asking
    ? { i: next.i, k: next.k, j: next.j, ask: true }
    : step.kind === 'cell'
      ? { i: step.i, k: step.k, j: step.j, ask: false }
      : null;
  const msg: { text: string; tone: Tone } = s.hidden
    ? { text: v.tr(s.blocked ? 'locked' : 'sHidden'), tone: 'plain' }
    : asking
      ? s.feedback && !s.feedback.ok
        ? { text: `${feedbackText(v, s.feedback)} ${askText(v, ex, next)}`, tone: 'no' }
        : { text: `${s.feedback ? `${v.tr('sRight')} ` : ''}${askText(v, ex, next)}`, tone: 'plain' }
      : stepText(v, ex, step);

  const nfa = {
    active: cell ? data.sets[cell.i]! : step.kind === 'start' ? data.sets[0]! : 0,
    marked: cell && !cell.ask ? data.sets[cell.j]! : 0,
    used: cell && !cell.ask ? usedArrows(ex.nfa, data.sets[cell.i]!, ex.nfa.alphabet[cell.k]!) : [],
  };
  const big = data.sets.length > DRAW_LIMIT;
  const dea = (box: Rect) => {
    if (big) drawSetGrid(v, box, data.sets, data.accept, { known: info.known, current: cell?.i ?? null, next: cell && !cell.ask ? cell.j : null });
    else
      drawDea(v, box, toDfa(ex.nfa, ex.dfaAt), {
        sets: data.sets,
        known: info.known,
        filled: info.filled,
        current: cell?.i ?? (step.kind === 'start' ? 0 : null),
        marked: cell && !cell.ask ? cell.j : null,
        active: cell && !cell.ask ? { from: cell.i, sym: cell.k } : null,
      });
  };
  const head = info.done && !s.hidden ? v.tr('sDea', { n: data.sets.length }) : v.tr('sDeaGrow', { n: info.known });
  // Die Zahl der Schritte verrät die Zahl der DEA-Zustände
  const progress = s.hidden ? '' : v.tr('sProgress', { k: at + 1, n: steps.length });

  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const bottom = r.y + r.h - pad;

  if (v.compact) {
    let y = r.y + 6;
    text(v, ex.title[v.lang], x, y + 14, { size: 15, weight: 700, maxWidth: w - 14 - measure(v, progress, 12) });
    text(v, progress, x + w, y + 14, { size: 12, color: v.th.muted, align: 'right' });
    y += 20;
    const gh = nfaHeight(ex.nfa, 180);
    drawNfa(v, { x, y, w, h: gh }, ex.nfa, { ...nfa, pick: asking ? (1 << ex.nfa.states.length) - 1 : undefined });
    y += gh + 5;
    y += banner(v, x, y, w, msg.text, msg.tone, 40) + 5;
    if (asking) y += picker(v, x, y, w, s) + 5;
    const tableH = Math.min(bottom - y - 180, 22 + Math.max(3, info.known) * 24);
    y += drawTable(v, { x, y, w, h: tableH }, s, info, cell) + 6;
    text(v, head, x, y + 12, { size: 12.5, weight: 700, color: v.th.muted });
    y += 17;
    dea({ x, y, w, h: bottom - y });
    return;
  }

  const side = 336;
  const rw = w - side - 14;
  let y = r.y + pad;
  text(v, ex.title[v.lang], x, y + 14, { size: 16, weight: 700, maxWidth: side });
  y += 22;
  // Das NEA-Bild bekommt alles, was die fertige Tabelle nicht braucht
  const need = 24 + data.sets.length * (data.sets.length > 8 ? 17 : 27);
  const gh = Math.max(data.sets.length > 8 ? 160 : 192, Math.min(340, bottom - y - 26 - need));
  drawNfa(v, { x, y, w: side, h: gh }, ex.nfa, { ...nfa, pick: asking ? (1 << ex.nfa.states.length) - 1 : undefined });
  y += gh + 8;
  const used = drawTable(v, { x, y, w: side, h: bottom - y - 18 }, s, info, cell);
  if (bottom - (y + used) >= 16) text(v, v.tr('sLegend'), x, bottom - 3, { size: 11.5, color: v.th.muted, maxWidth: side });

  const sx = x + side + 14;
  let sy = r.y + pad;
  text(v, head, sx, sy + 14, { size: 14, weight: 700 });
  text(v, progress, sx + rw, sy + 14, { size: 12.5, color: v.th.muted, align: 'right' });
  sy += 22;
  const msgH = 92;
  const pickH = asking ? 76 : 0;
  const dh = bottom - sy - msgH - pickH - 8;
  dea({ x: sx, y: sy, w: rw, h: dh });
  sy += dh + 8;
  if (asking) sy += picker(v, sx, sy, rw, s) + 6;
  const tw = measure(v, 'x', 13) * 12;
  banner(v, sx, sy, rw - tw - 8, msg.text, msg.tone, bottom - sy);
  drawTile(v, { x: sx + rw - tw, y: sy, w: tw, h: bottom - sy }, info.done && !s.hidden ? 'stempel' : asking ? 'schluessel' : 'karten');
}

