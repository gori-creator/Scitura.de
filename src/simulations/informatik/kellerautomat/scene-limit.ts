/**
 * Ansicht „Grenzen“: ein endlicher Automat mit k Zuständen bei aⁿbⁿ
 * (Schubfachprinzip) und der Kellerautomat bei aⁿbⁿcⁿ.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { accepts as dfaAccepts, dfaFit, drawDfa, layoutDfa, MONO_FONT, monoFont } from '../../../sim-core/info';
import { banner, buttonRow, card, paragraph, text, wrap, type Button, type Tone, type View } from './common';
import { nextRule } from './describe';
import { drawDiagram, drawRules, tableHeight } from './diagram';
import { DEA_MAX, DEA_MIN, type LimitDea, type Pigeon, type Strategy } from './judge';
import { ATTEMPTS } from './machines';
import { isAnBnCn, stateName, type Config, type Pda } from './model';
import { drawStack, drawWord, type StackAnim } from './stack';
import { drawTile } from './tiles';

/** Wort aus a und b kurz geschrieben: „a³b²“, leeres Wort „ε“. */
export function powers(word: string): string {
  if (!word) return 'ε';
  const sup = (n: number) => [...String(n)].map((d) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(d)]).join('');
  return word.replace(/(.)\1*/g, (run: string, c: string) => (run.length > 1 ? c + sup(run.length) : c));
}

export interface DeaView {
  k: number;
  strategy: Strategy;
  lim: LimitDea;
  pigeon: Pigeon;
  hidden: boolean;
}

function strategyButtons(v: View, s: Strategy): Button[] {
  return (['genau', 'kreis'] as const).map((id) => ({ id: `ds${id}`, label: v.tr(id === 'genau' ? 'sGenau' : 'sKreis'), active: s === id }));
}

const kButtons = (v: View, k: number): Button[] =>
  Array.from({ length: DEA_MAX - DEA_MIN + 1 }, (_, i) => i + DEA_MIN).map((n) => ({ id: `zk${n}`, label: `${n}`, aria: v.tr('kStates', { k: n }), active: n === k }));

/** Schubfächer: je Zustand ein Fach, darin die Wörter aⁱ, die dort landen. */
function boxes(v: View, r: Rect, s: DeaView): void {
  const g = v.g;
  const th = v.th;
  const { after, i, j } = s.pigeon;
  const k = s.k;
  const cols = r.w >= k * (v.compact ? 36 : 62) ? k : Math.ceil(k / 2);
  const rows = Math.ceil(k / cols);
  const bw = (r.w - (cols - 1) * 6) / cols;
  const bh = (r.h - (rows - 1) * 6) / rows;
  for (let q = 0; q < k; q++) {
    const box: Rect = { x: r.x + (q % cols) * (bw + 6), y: r.y + Math.floor(q / cols) * (bh + 6), w: bw, h: bh };
    const hot = !s.hidden && q === after[i];
    g.save();
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fillStyle = withAlpha(hot ? th.series[1]! : th.text, hot ? (th.dark ? 0.28 : 0.13) : 0.04);
    g.fill();
    g.strokeStyle = hot ? th.series[1]! : withAlpha(th.text, 0.3);
    g.lineWidth = hot ? 2.5 : 1;
    g.stroke();
    g.restore();
    text(v, s.lim.names[q]!, box.x + box.w / 2, box.y + 14, { size: 13, weight: 700, mono: true, align: 'center' });
    // Verdeckt (Aufgaben-Link): leere Fächer, sonst stünde die Antwort darin
    const inside = s.hidden ? [] : after.map((z, n) => ({ z, n })).filter((e) => e.z === q);
    const lh = Math.min(16, (box.h - 20) / Math.max(1, inside.length));
    inside.forEach((e, row) => {
      const label = powers('a'.repeat(e.n));
      const marked = e.n === i || e.n === j;
      if (lh >= 11 || row < Math.floor((box.h - 20) / 11)) text(v, label, box.x + box.w / 2, box.y + 30 + row * Math.max(11, lh), { size: 13, weight: marked ? 700 : 400, mono: true, align: 'center', color: marked ? th.series[1] : th.text });
    });
  }
}

function deaDiagram(v: View, r: Rect, s: DeaView): void {
  const { lim } = s;
  const g = v.g;
  // Pfeile in den Fehlerzustand weglassen (sonst wird es unlesbar)
  const shown = { ...lim.d, delta: lim.d.delta.map((row) => row.map((t) => (t === lim.trap ? null : t))) };
  g.save();
  g.font = monoFont(14, 600);
  const gm = dfaFit(r, shown);
  const lay = layoutDfa(shown, gm, (t) => g.measureText(t).width, (i) => shown.alphabet[i]!, r);
  g.restore();
  drawDfa(g, v.th, shown, lay, { mono: MONO_FONT, stateLabels: lim.names });
}

export function drawDea(v: View, r: Rect, s: DeaView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const compact = v.compact;
  const { word, expected, i, j, after } = s.pigeon;
  const says = dfaAccepts(s.lim.d, word);
  const say = (ok: boolean) => v.tr(ok ? 'accepted' : 'rejected');
  const pair = s.hidden ? '' : v.tr('deaPair', { u: powers('a'.repeat(i)), w: powers('a'.repeat(j)), z: s.lim.names[after[i]!]! });
  const wrong = s.hidden ? v.tr('hiddenResult') : v.tr('deaWrong', { w: powers(word), t: v.tr(expected ? 'deaYes' : 'deaNo'), d: say(says), p: say(expected) });
  const mode = s.hidden ? '' : s.strategy === 'kreis' ? v.tr('deaKreis') : v.tr('deaExact', { n: s.lim.upTo });
  let y = r.y + (compact ? 4 : pad);
  y += paragraph(v, v.tr('deaTitle'), x, y, w, { size: compact ? 15 : 17, weight: 700, maxLines: 2 }) + 6;
  const kw = compact ? w : w * 0.55;
  const kh = buttonRow(v, x, y, kw, kButtons(v, s.k), compact ? 40 : 36);
  if (compact) {
    y += kh + 6;
    y += buttonRow(v, x, y, w, strategyButtons(v, s.strategy), 130) + 8;
  } else {
    buttonRow(v, x + kw + 12, y, w - kw - 12, strategyButtons(v, s.strategy), 130);
    y += kh + 10;
  }
  // Verdeckt ohne diesen Satz: Er nennt die Zahl der Wörter
  if (!compact && !s.hidden) y += paragraph(v, v.tr('deaBoxes', { m: s.k + 1, k: s.k }), x, y, w, { size: 13, maxLines: 3 }) + 6;
  const boxH = compact ? 108 : 112;
  boxes(v, { x, y, w, h: boxH }, s);
  y += boxH + 8;
  if (pair) y += paragraph(v, pair, x, y, w, { size: 13.5, weight: 600, maxLines: 3 }) + 6;
  const tone: Tone = s.hidden ? 'plain' : 'no';
  y += banner(v, x, y, w, wrong, tone, compact ? 76 : 48) + 6;

  const rest = r.y + r.h - pad - y;
  if (compact) {
    const dh = Math.max(120, Math.min(220, rest - 110));
    deaDiagram(v, { x, y, w, h: dh }, s);
    y += dh + 2;
    y += paragraph(v, `${mode} ${s.lim.trap === null ? '' : v.tr('trapNote')}`, x, y, w, { size: 11.5, color: v.th.muted, maxLines: 3 }) + 2;
    y += paragraph(v, (s.hidden ? '' : v.tr('deaProof')), x, y, w, { size: 12, maxLines: 4 }) + 4;
    const left = r.y + r.h - 4 - y;
    if (left >= 70) drawTile(v, { x, y, w, h: Math.min(130, left) }, 'schubfach');
    return;
  }
  const dw = w - 214;
  deaDiagram(v, { x, y, w: dw, h: rest }, s);
  const sx = x + dw + 10;
  let sy = y;
  sy += paragraph(v, `${mode} ${s.lim.trap === null ? '' : v.tr('trapNote')}`, sx, sy, 204, { size: 12, color: v.th.muted, maxLines: 4 }) + 4;
  sy += paragraph(v, (s.hidden ? '' : v.tr('deaProof')), sx, sy, 204, { size: 12.5, maxLines: 5 }) + 6;
  const left = r.y + r.h - pad - sy;
  if (left >= 56) drawTile(v, { x: sx, y: sy, w: 204, h: Math.min(140, left) }, 'schubfach');
}

export interface AbcView {
  attempt: (typeof ATTEMPTS)[number];
  word: string;
  config: Config;
  k: number;
  message: string;
  tone: Tone;
  counter: { word: string; expected: boolean } | null;
  anim: StackAnim | null;
  hidden: boolean;
}

export function drawAbc(v: View, r: Rect, s: AbcView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const compact = v.compact;
  const m: Pda = s.attempt.machine;
  const say = (ok: boolean) => v.tr(ok ? 'accepted' : 'rejected');
  const c = s.counter;
  const counter = c && !s.hidden ? v.tr(compact ? 'abcCounterShort' : 'abcCounter', { w: c.word, r: say(c.expected), a: say(!c.expected) }) : v.tr(s.hidden ? 'abcVeiled' : 'abcText');
  const next = nextRule(m, s.word, s.config);
  let y = r.y + (compact ? 4 : pad);
  y += paragraph(v, v.tr('abcTitle'), x, y, w, { size: compact ? 15 : 17, weight: 700, maxLines: 2 }) + 6;
  y += buttonRow(v, x, y, w, ATTEMPTS.map((a) => ({ id: `tv${a.id}`, label: a.title[v.lang], active: a.id === s.attempt.id })), 150) + 6;
  // Handy: ohne den Ideensatz, sonst läuft die Ansicht unten hinaus (die Reiter nennen den Versuch)
  if (!compact) y += paragraph(v, v.tr('abcIdea', { s: s.attempt.idea[v.lang] }), x, y, w, { size: 13, color: v.th.muted, maxLines: 2 }) + 8;

  const stackW = compact ? 100 : 120;
  const stackH = compact ? 170 : r.y + r.h - pad - y;
  drawStack(v, { x, y, w: stackW, h: stackH }, s.config.stack, { anim: s.anim });
  const mx = x + stackW + 10;
  const side = compact ? 0 : 200;
  const mw = w - stackW - 10 - (side ? side + 10 : 0);
  let my = y;
  my += drawWord(v, mx, my, mw, s.word, s.config.pos, compact ? 28 : 32);
  text(v, `${v.tr('state')}: ${stateName(s.config.q)}  ${v.tr('steps')}: ${s.k}`, mx, my + 13, { size: 13, weight: 700, mono: true });
  my += 19;
  let lx = mx;
  let lw = mw;
  if (compact) {
    banner(v, mx, my, mw, s.message, s.tone, y + stackH - my);
    lx = x;
    lw = w;
    my = y + stackH + 4;
  }
  const dh = compact ? 156 : 190;
  drawDiagram(v, { x: lx, y: my, w: lw, h: dh }, m, s.attempt.at, { current: s.config.q, used: s.config.used });
  my += dh + 4;
  if (!compact) my += banner(v, lx, my, lw, s.message, s.tone, 50) + 6;
  const shown = compact ? m.rules.filter((q) => q.q === s.config.q && q.X === s.config.stack[0]) : m.rules;
  const cap = compact ? tableHeight(shown.length, 2, 18) : Math.max(60, r.y + r.h - pad - my);
  my += drawRules(v, lx, my, lw, cap, shown, { next, used: s.config.used }) + 8;

  const sx = compact ? x : mx + mw + 10;
  let sy = compact ? my : y;
  const sw = compact ? w : side;
  const cardH = Math.min(6, wrap(v, counter, sw - 20, 13, 600).length) * 18 + 18;
  card(v, { x: sx, y: sy, w: sw, h: cardH }, v.th.series[1]);
  paragraph(v, counter, sx + 10, sy + 8, sw - 20, { size: 13, weight: 600, maxLines: 6 });
  sy += cardH + 6;
  if (c && !s.hidden) sy += buttonRow(v, sx, sy, sw, [{ id: 'usecounter', label: v.tr('abcUse'), active: s.word === c.word }], 150) + 6;
  if (!s.hidden && (!compact || r.y + r.h - sy >= 72)) sy += buttonRow(v, sx, sy, sw, ['aabbcc', 'abc', 'aabbc'].map((word) => ({ id: `smp${word}`, label: word, aria: v.tr('sample', { w: word }), active: word === s.word && isAnBnCn(word) })), 60) + 6;
  sy += paragraph(v, v.tr(compact ? 'abcTmShort' : 'abcTm'), sx, sy, sw, { size: 12.5, color: v.th.muted, maxLines: 5 }) + 6;
  const left = r.y + r.h - pad - sy;
  if (left >= 60) drawTile(v, { x: sx, y: sy, w: sw, h: Math.min(130, left) }, 'kartei');
}
