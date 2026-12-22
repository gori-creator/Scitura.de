/**
 * Ansicht „Ableiten“: Zielwort, Satzform zum Antippen, Regeln, bisherige
 * Ableitung, Rückmeldung (fertig, Sackgasse, Hinweis) und weitere Wörter
 * derselben Grammatik.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chipRow, heading, paragraph, stepCount, symbolRow, t, text, measure, wrap, type View } from './common';
import { isContextFree, isNonterminal, joinSymbols, matches, rulesAt, treeOf, type Derivation, type Grammar, type Reach, type Step } from './model';
import { drawTree } from './scene-tree';
import { drawTile, imageKey } from './tiles';

export interface DeriveState {
  g: Grammar;
  title: string;
  about: string;
  target: string[];
  d: Derivation;
  /** Angetippte Stelle in der Satzform oder null. */
  sel: number | null;
  reach: Reach;
  done: boolean;
  hint: Step | null;
  /** Weitere Wörter der Grammatik (Beispiele). */
  words: string[];
  picture: string;
  /** Lösung verdeckt (Aufgabenlink). */
  hidden: boolean;
  /** Fehlertext der eigenen Grammatik. */
  error: string;
}

/** Stellen, an denen eine Regel passt. */
export function positions(g: Grammar, form: readonly string[]): number[] {
  return form.map((_, i) => i).filter((i) => rulesAt(g, form, i).length > 0);
}

/** Die Stelle, an der das Antippen einer Regel wirkt: die gewählte, sonst die linkste passende. */
export function targetPos(g: Grammar, form: readonly string[], sel: number | null, rule: number): number {
  if (sel !== null && matches(form, g.rules[rule]!, sel)) return sel;
  return form.findIndex((_, i) => matches(form, g.rules[rule]!, i));
}

export function message(v: View, s: DeriveState): { text: string; tone: 'ok' | 'no' | 'plain' } {
  const form = s.d.forms[s.d.forms.length - 1]!;
  const goal = joinSymbols(s.g, s.target);
  if (s.done) return { tone: 'ok', text: t(v, `Geschafft: ${goal} in ${s.d.steps.length === 1 ? '1 Schritt' : `${s.d.steps.length} Schritten`} abgeleitet.`, `Done: ${goal} derived in ${stepCount('en', s.d.steps.length)}.`) };
  if (s.hidden) return { tone: 'plain', text: t(v, `Leite ${goal} ab: Zeichen antippen, dann Regel.`, `Derive ${goal}: tap a symbol, then a rule.`) };
  if (s.reach === 'no') {
    const word = form.every((x) => !isNonterminal(s.g, x));
    return {
      tone: 'no',
      text: word
        ? t(v, `Das Wort ${joinSymbols(s.g, form)} ist fertig, aber nicht ${goal}. Gehe einen Schritt zurück.`, `The word ${joinSymbols(s.g, form)} is finished but it is not ${goal}. Go one step back.`)
        : t(v, `Sackgasse: Von ${joinSymbols(s.g, form)} kommt man nicht mehr zu ${goal}. Gehe zurück.`, `Dead end: ${goal} can no longer be reached from ${joinSymbols(s.g, form)}. Go back.`),
    };
  }
  if (s.hint) {
    const rule = s.g.rules[s.hint.rule]!;
    return {
      tone: 'plain',
      text: t(
        v,
        `Hinweis: Wende ${rule.l.join('')} → ${joinSymbols(s.g, rule.r)} an Stelle ${s.hint.pos + 1} an.`,
        `Hint: apply ${rule.l.join('')} → ${joinSymbols(s.g, rule.r)} at position ${s.hint.pos + 1}.`,
      ),
    };
  }
  if (s.reach === 'unknown') return { tone: 'plain', text: t(v, 'Ob das Ziel noch erreichbar ist, lässt sich hier nicht sicher sagen.', 'Whether the target can still be reached cannot be told for sure here.') };
  return { tone: 'plain', text: t(v, 'Das Ziel ist noch erreichbar. Tippe ein Zeichen und eine Regel an.', 'The target can still be reached. Tap a symbol and a rule.') };
}

function ruleList(v: View, r: Rect, s: DeriveState, columns: number): number {
  const form = s.d.forms[s.d.forms.length - 1]!;
  const gr = s.g;
  const used = gr.rules.map((_, i) => s.d.steps.filter((x) => x.rule === i).length);
  const gap = 6;
  const cw = (r.w - gap * (columns - 1)) / columns;
  const rows = Math.ceil(gr.rules.length / columns);
  const h = Math.max(22, Math.min(34, (r.h - gap * (rows - 1)) / rows));
  gr.rules.forEach((rule, i) => {
    const col = Math.floor(i / rows);
    const row = i % rows;
    const box = { x: r.x + col * (cw + gap), y: r.y + row * (h + gap), w: cw, h };
    const pos = targetPos(gr, form, s.sel, i);
    const usable = !s.done && pos >= 0 && (s.sel === null || matches(form, rule, s.sel));
    const hinted = !s.hidden && s.hint?.rule === i;
    const g = v.g;
    const th = v.th;
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = hinted ? withAlpha(th.series[3]!, 0.22) : usable ? withAlpha(th.series[0]!, th.dark ? 0.18 : 0.09) : withAlpha(th.text, 0.03);
    g.fill();
    g.strokeStyle = hinted ? th.series[3]! : usable ? th.series[0]! : withAlpha(th.text, 0.16);
    g.lineWidth = usable ? 1.8 : 1;
    g.setLineDash(hinted ? [5, 3] : []);
    g.stroke();
    g.restore();
    const label = `${joinSymbols(gr, rule.l)} → ${joinSymbols(gr, rule.r)}`;
    // lange Regeln verkleinern, damit sie samt Zähler ins Feld passen
    const room = box.w - 18 - (used[i] ? 24 : 0);
    const base = Math.min(14, h * 0.5);
    const size = Math.max(9, Math.min(base, (base * room) / measure(v, label, base, 700, true)));
    text(v, label, box.x + 9, box.y + box.h / 2 + 1, { size, weight: 700, mono: true, base: 'middle', color: usable ? th.text : th.muted });
    if (used[i]) text(v, `${used[i]}×`, box.x + box.w - 8, box.y + box.h / 2 + 1, { size: 12, color: th.series[4]!, weight: 700, align: 'right', base: 'middle' });
    if (usable) v.hit(`rule${i}`, box, t(v, `Regel ${label} anwenden`, `Apply rule ${label}`));
  });
  return rows * (h + gap) - gap;
}

export function drawDerive(v: View, r: Rect, s: DeriveState): void {
  const pad = 8;
  const wide = r.w >= 600 && !v.compact;
  const sideW = wide && !s.error ? Math.round(r.w * 0.29) : 0;
  const main: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad - (sideW ? sideW + pad : 0), h: r.h - 2 * pad };
  card(v, main, v.th.series[0]);
  const x = main.x + 14;
  const w = main.w - 28;
  let y = main.y + 10;
  const goal = joinSymbols(s.g, s.target);
  text(v, s.title, x, y + 14, { size: wide ? 15 : 13.5, weight: 700, color: v.th.series[0] });
  y += 24;
  if (s.error) {
    y += paragraph(v, s.error, x, y, w, { size: 14, color: v.th.series[1], weight: 700 }) + 8;
    y += 8 + paragraph(
      v,
      t(v, 'Schreibweise: S>aSb|ε;A>a. Großbuchstaben sind Nichtterminale, S ist der Start, „;“ trennt Regeln, „|“ Alternativen.', 'Notation: S>aSb|ε;A>a. Capital letters are nonterminals, S is the start, “;” separates rules, “|” separates alternatives.'),
      x,
      y,
      w,
      { size: 13, color: v.th.muted },
    );
    const room = main.y + main.h - y - 12;
    if (room > 70) drawTile(v, { x, y, w: Math.min(w, 320), h: Math.min(220, room) }, imageKey(s.picture));
    return;
  }
  text(v, t(v, `Zielwort: ${goal}`, `Target word: ${goal}`), x, y + 14, { size: wide ? 17 : 15, weight: 700 });
  y += 26;
  // Satzform
  heading(v, t(v, 'Satzform', 'Sentential form'), x, y + 12);
  y += 18;
  const form = s.d.forms[s.d.forms.length - 1]!;
  const usable = positions(s.g, form);
  if (!form.length) {
    text(v, 'ε (leeres Wort)'.replace('leeres Wort', t(v, 'leeres Wort', 'empty word')), x, y + 22, { size: 18, weight: 700, mono: true });
    y += 36;
  } else {
    y += symbolRow(v, { x, y, w }, form, {
      size: wide ? 40 : 34,
      maxRows: 2,
      state: (i) => (s.done ? 'ok' : s.sel === i ? 'pick' : usable.includes(i) && isNonterminal(s.g, form[i]!) ? 'active' : usable.includes(i) && s.g.rules.some((q) => q.l.length > 1 && matches(form, q, i)) ? 'next' : 'plain'),
      hit: (i) => (!s.done && usable.includes(i) ? { id: `sym${i}`, label: t(v, `Zeichen ${form[i]} an Stelle ${i + 1} wählen`, `Choose symbol ${form[i]} at position ${i + 1}`) } : null),
    });
    y += 10;
  }
  // Rückmeldung
  const m = message(v, s);
  const color = m.tone === 'ok' ? v.th.series[2]! : m.tone === 'no' ? v.th.series[1]! : v.th.muted;
  y += paragraph(v, `${m.tone === 'ok' ? '✓ ' : m.tone === 'no' ? '✗ ' : ''}${m.text}`, x, y, w, { size: wide ? 13.5 : 12.5, color, weight: 600, maxLines: 3 }) + 6;
  // Regeln
  heading(v, t(v, 'Regeln (antippen)', 'Rules (tap)'), x, y + 12);
  y += 18;
  const histH = wide ? 62 : 52;
  const room = main.y + main.h - y - histH - 8;
  // auf schmalen Flächen passen lange Regeln nur in zwei Spalten
  const long = s.g.rules.some((q) => joinSymbols(s.g, q.l).length + joinSymbols(s.g, q.r).length > 6);
  const cols = s.g.rules.length > 12 && (wide || !long) ? 3 : 2;
  y += ruleList(v, { x, y, w, h: Math.max(60, room) }, s, cols) + 10;
  // Ableitung
  heading(v, t(v, `Ableitung: ${stepCount('de', s.d.steps.length)}`, `Derivation: ${stepCount('en', s.d.steps.length)}`), x, y + 12);
  y += 18;
  const chain = s.d.forms.map((f) => joinSymbols(s.g, f));
  let line = chain.join(' ⇒ ');
  let lines = wrap(v, line, w, 13, 400, true);
  let from = 0;
  const maxLines = Math.max(1, wide ? Math.floor((main.y + main.h - y - 6) / 18) : Math.min(3, Math.floor((main.y + main.h - y - 6) / 18)));
  while (lines.length > maxLines && from < chain.length - 1) {
    from++;
    line = `… ⇒ ${chain.slice(from).join(' ⇒ ')}`;
    lines = wrap(v, line, w, 13, 400, true);
  }
  lines.slice(0, maxLines).forEach((ln, i) => text(v, ln, x, y + 13 + i * 18, { size: 13, mono: true }));
  y += Math.min(lines.length, maxLines) * 18 + 10;

  // Unter der Ableitung wächst auf breiten Flächen der Baum mit
  const treeRoom = main.y + main.h - y - 30;
  if (wide && treeRoom >= 80 && isContextFree(s.g)) {
    heading(v, t(v, 'Ableitungsbaum dazu', 'The parse tree'), x, y + 12);
    if (!s.d.steps.length) text(v, t(v, 'Er wächst mit jedem Schritt.', 'It grows with every step.'), x + w, y + 12, { size: 12.5, color: v.th.muted, align: 'right' });
    drawTree(v, { x, y: y + 20, w, h: treeRoom }, s.g, treeOf(s.g, s.d.steps), { current: s.d.steps.length });
  }

  const about = s.about;
  const list = s.words;
  if (wide) {
    const side: Rect = { x: main.x + main.w + pad, y: main.y, w: sideW, h: main.h };
    card(v, side);
    const sx = side.x + 12;
    const sw = side.w - 24;
    let sy = side.y + 10;
    drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(150, side.h * 0.34) }, imageKey(s.picture));
    sy += Math.min(150, side.h * 0.34) + 8;
    sy += paragraph(v, about, sx, sy, sw, { size: 13, maxLines: 5 }) + 10;
    heading(v, t(v, 'Weitere Wörter dieser Grammatik', 'More words of this grammar'), sx, sy + 12);
    sy += 20;
    paragraph(v, t(v, 'Eine Grammatik erzeugt viele Wörter:', 'A grammar generates many words:'), sx, sy, sw, { size: 12.5, color: v.th.muted });
    sy += wrap(v, t(v, 'Eine Grammatik erzeugt viele Wörter:', 'A grammar generates many words:'), sw, 12.5).length * 18 + 4;
    chipRow(
      v,
      { x: sx, y: sy, w: sw },
      // lange Sätze stehen einzeln untereinander: nur so viele, wie Platz haben
      list.slice(0, list.some((word) => word.length > 8) ? Math.max(0, Math.floor((side.y + side.h - sy - 6) / 36)) : 8).map((word) => ({ id: `word${word}`, label: word || 'ε', aria: t(v, `${word || 'ε'} als Zielwort`, `${word || 'ε'} as target`), mono: true })),
      30,
      12.5,
    );
  } else {
    // bleibt unten Platz, steht dort der Baum; Wörter und Foto rücken darunter
    const bottom = main.y + main.h - 8;
    const treeH = Math.min(200, bottom - y - 150);
    if (treeH >= 70 && isContextFree(s.g)) {
      heading(v, t(v, 'Ableitungsbaum dazu', 'The parse tree'), x, y + 12);
      drawTree(v, { x, y: y + 20, w, h: treeH }, s.g, treeOf(s.g, s.d.steps), { current: s.d.steps.length });
      y += treeH + 30;
    }
    const end = bottom;
    const tileH = Math.min(150, end - y);
    const tw = tileH > 50 ? Math.min(150, w * 0.4) : 0;
    if (end - y > 36) {
      heading(v, t(v, 'Weitere Wörter', 'More words'), x, y + 12);
      paragraph(v, wordsLine(list), x, y + 18, w - tw - 10, { size: 13, mono: true, maxLines: Math.max(1, Math.floor((end - y - 18) / 18)) });
    }
    if (tw) drawTile(v, { x: x + w - tw, y, w: tw, h: tileH }, imageKey(s.picture));
  }
}

/** Weitere Wörter für die schmale Ansicht. */
export function wordsLine(words: readonly string[]): string {
  return words.slice(0, 6).map((w) => w || 'ε').join(', ');
}
