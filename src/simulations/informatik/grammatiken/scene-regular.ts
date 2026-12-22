/**
 * Ansicht „Reguläre Grammatik und Automat“: Regeln und Pfeile gehören
 * zusammen. Antippen hebt das Gegenstück hervor; beim Lesen eines Wortes
 * wandern Zustand und Satzform gemeinsam.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { dfaFit, drawDfa, layoutDfa, monoFont, run, type Dfa } from '../../../sim-core/info';
import { card, chipRow, heading, paragraph, symbolRow, t, text, measure, type View } from './common';
import { formAfter, type Automaton, type RegularDef } from './automata';
import { joinSymbols, type Grammar } from './model';
import { drawTile, imageKey } from './tiles';

export interface RegularState {
  def: RegularDef;
  a: Automaton;
  /** Gewählte Regel (-1: keine). */
  rule: number;
  word: string;
  k: number;
  hidden: boolean;
}

/** Zustandsdiagramm mit antippbaren Zuständen und Pfeilen. */
export function drawAutomaton(v: View, r: Rect, a: Automaton, o: { current?: number | null; active?: { from: number; sym: number } | null; selected?: number | null; tap?: boolean; mark?: number | null }): void {
  const g = v.g;
  const d: Dfa = a.dfa;
  const gm = dfaFit(r, d);
  g.save();
  g.font = `700 14px ${monoFont(14).replace(/^\d+ \d+px /, '')}`;
  const lay = layoutDfa(d, gm, (s) => g.measureText(s).width, (s) => d.alphabet[s]!, r, a.names);
  g.restore();
  drawDfa(g, v.th, d, lay, {
    current: o.current ?? null,
    active: o.active ?? null,
    selected: o.selected ?? o.mark ?? null,
    names: a.names,
    mono: monoFont(14).replace(/^\d+ \d+px /, ''),
  });
  if (!o.tap) return;
  lay.edges.forEach((e) => v.hit(`edge${e.from}-${e.to}`, e.label, t(v, `Pfeil ${a.names[e.from]} nach ${a.names[e.to]} mit ${e.text}`, `arrow ${a.names[e.from]} to ${a.names[e.to]} with ${e.text}`)));
  lay.centers.forEach((p, i) => v.hit(`node${i}`, { x: p.x - gm.r, y: p.y - gm.r, w: 2 * gm.r, h: 2 * gm.r }, t(v, `Zustand ${a.names[i]}`, `state ${a.names[i]}`)));
}

function ruleLabel(g: Grammar, i: number): string {
  const rule = g.rules[i]!;
  return `${joinSymbols(g, rule.l)} → ${joinSymbols(g, rule.r)}`;
}

export function drawRegular(v: View, r: Rect, s: RegularState): void {
  const pad = 8;
  const { a, def } = s;
  const g0 = def.grammar;
  const wide = r.w >= 600 && !v.compact;
  const word = s.word;
  const res = run(a.dfa, word);
  const k = Math.min(s.k, word.length);
  const state = res.path[k] ?? null;
  const selected = s.rule >= 0 && s.rule < g0.rules.length ? a.arrows[s.rule]! : null;
  const stepArrow = k > 0 && res.path[k - 1] !== null ? { from: res.path[k - 1]!, sym: a.dfa.alphabet.indexOf(word[k - 1]!) } : null;
  const active = selected && selected.sym >= 0 ? { from: selected.from, sym: selected.sym } : selected ? null : stepArrow;
  /** Die zur gelesenen Kante gehörende Regel. */
  const usedRule = stepArrow ? a.arrows.findIndex((x) => x.from === stepArrow.from && x.sym === stepArrow.sym) : -1;

  const graph: Rect = wide ? { x: r.x + pad, y: r.y + pad, w: Math.round(r.w * 0.6), h: r.h - 2 * pad - 128 } : { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: Math.round(r.h * 0.36) };
  card(v, graph, v.th.series[0]);
  text(v, t(v, `Automat: ${def.title.de}`, `Automaton: ${def.title.en}`), graph.x + 12, graph.y + 20, { size: wide ? 14.5 : 13, weight: 700, color: v.th.series[0] });
  drawAutomaton(v, { x: graph.x + 10, y: graph.y + 30, w: graph.w - 20, h: graph.h - 52 }, a, {
    current: selected ? null : state,
    mark: selected && selected.sym < 0 ? selected.from : null,
    active,
    tap: true,
  });
  const memo = selected ? null : state === null ? t(v, 'Fehlerzustand: kein Pfeil passt', 'error state: no arrow fits') : (def.memory[state]?.[v.lang] ?? t(v, 'Ende erreicht', 'done'));
  if (memo) text(v, `${state === null ? '✗' : `${a.names[state]}:`} ${memo}`, graph.x + 12, graph.y + graph.h - 10, { size: 12.5, color: v.th.muted });

  const rules: Rect = wide
    ? { x: graph.x + graph.w + pad, y: r.y + pad, w: r.w - 3 * pad - graph.w, h: r.h - 2 * pad }
    : { x: r.x + pad, y: graph.y + graph.h + pad, w: r.w - 2 * pad, h: Math.round(r.h * 0.34) };
  card(v, rules);
  const rx = rules.x + 10;
  const rw = rules.w - 20;
  heading(v, t(v, 'Regeln ↔ Pfeile (antippen)', 'Rules ↔ arrows (tap)'), rx, rules.y + 20);
  let y = rules.y + 28;
  const cols = wide ? 1 : 2;
  const rows = Math.ceil(g0.rules.length / cols);
  const h = Math.min(34, Math.max(22, (Math.min(rules.h - 42, wide ? rules.h * 0.66 : rules.h - 42) - (rows - 1) * 5) / rows));
  const cw = (rw - (cols - 1) * 8) / cols;
  g0.rules.forEach((_, i) => {
    const box = { x: rx + Math.floor(i / rows) * (cw + 8), y: y + (i % rows) * (h + 5), w: cw, h };
    const on = s.rule === i;
    const used = !selected && usedRule === i;
    const arrow = a.arrows[i]!;
    const g = v.g;
    const color = on ? v.th.series[4]! : used ? v.th.series[0]! : null;
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = color ? withAlpha(color, v.th.dark ? 0.3 : 0.15) : withAlpha(v.th.text, 0.035);
    g.fill();
    g.strokeStyle = color ?? withAlpha(v.th.text, 0.2);
    g.lineWidth = color ? 2.4 : 1;
    g.stroke();
    g.restore();
    text(v, ruleLabel(g0, i), box.x + 10, box.y + box.h / 2 + 1, { size: Math.min(14, h * 0.52), weight: 700, mono: true, base: 'middle' });
    const hint = arrow.sym < 0 ? t(v, 'Endzustand', 'accepting') : `${a.names[arrow.from]} –${a.dfa.alphabet[arrow.sym]}→ ${a.names[arrow.to]}`;
    if (measure(v, ruleLabel(g0, i), 14, 700, true) + measure(v, hint, 11.5) + 36 < box.w) text(v, hint, box.x + box.w - 8, box.y + box.h / 2 + 1, { size: 11.5, color: v.th.muted, align: 'right', base: 'middle' });
    v.hit(`rrule${i}`, box, t(v, `Regel ${ruleLabel(g0, i)} zeigen`, `show rule ${ruleLabel(g0, i)}`));
  });
  y += rows * (h + 5) + 4;
  if (wide && rules.y + rules.h - y > 70) drawTile(v, { x: rx, y, w: rw, h: rules.y + rules.h - y - 8 }, imageKey(def.picture));

  const bot: Rect = wide
    ? { x: graph.x, y: graph.y + graph.h + pad, w: graph.w, h: r.y + r.h - pad - (graph.y + graph.h + pad) }
    : { x: r.x + pad, y: rules.y + rules.h + pad, w: r.w - 2 * pad, h: r.y + r.h - pad - (rules.y + rules.h + pad) };
  card(v, bot);
  const bx = bot.x + 12;
  const bw = bot.w - 24;
  let by = bot.y + 8;
  by += symbolRow(v, { x: bx, y: by, w: bw }, word ? [...word] : ['ε'], {
    size: 28,
    maxRows: 1,
    state: (i) => (!word ? 'dim' : res.stuck === i && k > i ? 'no' : i < k ? (i === k - 1 ? 'active' : 'ok') : 'plain'),
  });
  by += 6;
  const forms = Array.from({ length: k + 1 }, (_, i) => formAfter(a, res.path, word, i)).join(' ⇒ ');
  by += paragraph(v, forms || a.names[0]!, bx, by, bw, { size: 13, mono: true, maxLines: 2 }) + 2;
  const finished = k >= word.length;
  const verdict = !finished
    ? t(v, `${k} von ${word.length} Zeichen: Zustand und Nichtterminal stimmen überein.`, `${k} of ${word.length} characters: state and nonterminal agree.`)
    : s.hidden
      ? t(v, 'Ende erreicht. Gehört das Wort zur Sprache?', 'End reached. Is the word in the language?')
      : res.accepted
        ? t(v, `✓ ${word || 'ε'} gehört zur Sprache (Endzustand).`, `✓ ${word || 'ε'} is in the language (accepting state).`)
        : t(v, `✗ ${word || 'ε'} gehört nicht zur Sprache.`, `✗ ${word || 'ε'} is not in the language.`);
  by += paragraph(v, verdict, bx, by, bw, { size: 12.5, weight: 600, color: finished && !s.hidden ? (res.accepted ? v.th.series[2] : v.th.series[1]) : v.th.muted, maxLines: 1 }) + 4;
  if (bot.y + bot.h - by >= 30)
    chipRow(
      v,
      { x: bx, y: by, w: bw },
      def.samples.map((w) => ({ id: `ex${w}`, label: w || 'ε', active: w === word, mono: true, aria: t(v, `Wort ${w} prüfen`, `check word ${w}`) })),
      Math.min(30, bot.y + bot.h - by - 4),
      12,
    );
}
