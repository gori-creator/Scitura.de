/**
 * Ansicht „Selbst bedienen“: Die Person entscheidet für jedes Zeichen, was mit
 * dem Keller passiert, und am Ende, ob das Wort angenommen wird.
 */
import type { Rect } from '../../../sim-core';
import { banner, buttonRow, heading, paragraph, rowHeight, text, type Button, type Tone, type View } from './common';
import { nextRule } from './describe';
import { drawRules, tableHeight } from './diagram';
import type { Example } from './machines';
import { bracketLegend, stateName, sym, type Config, type Pda } from './model';
import { sampleButtons, wordButtons } from './scene-run';
import { drawStack, drawWord, type StackAnim } from './stack';
import { drawTile } from './tiles';

export interface SelfView {
  m: Pda;
  example: Example;
  word: string;
  config: Config;
  /** `ask`: Aktion wählen; `end`: annehmen/ablehnen; `done`: fertig. */
  phase: 'ask' | 'end' | 'done';
  message: string;
  tone: Tone;
  right: number;
  total: number;
  anim: StackAnim | null;
  showRules: boolean;
}

export function decisionButtons(v: View, phase: SelfView['phase']): Button[] {
  if (phase === 'ask') return (['aPush', 'aPop', 'aKeep', 'aError'] as const).map((k) => ({ id: k, label: v.tr(k) }));
  if (phase === 'end') return (['aYes', 'aNo'] as const).map((k) => ({ id: k, label: v.tr(k) }));
  return [];
}

export function drawSelf(v: View, r: Rect, s: SelfView): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const question = s.phase === 'ask' ? v.tr('selfAsk', { a: sym(s.word[s.config.pos] ?? '', v.lang), x: s.config.stack[0] ?? '–' }) : s.phase === 'end' ? v.tr('selfEnd') : v.tr('selfDone');
  const score = v.tr('selfScore', { k: s.right, n: s.total });
  const rules = s.showRules ? s.m.rules.filter((q) => q.q === s.config.q) : [];
  const next = s.showRules ? nextRule(s.m, s.word, s.config) : null;
  const compact = v.compact;
  let y = r.y + (compact ? 4 : pad);
  y += paragraph(v, v.tr('selfTitle'), x, y, w, { size: compact ? 14.5 : 17, weight: 700, maxLines: 2 }) + 2;
  y += paragraph(v, `${s.example.title[v.lang]}: ${s.example.language[v.lang]}`, x, y, w, { size: 12.5, color: v.th.muted, maxLines: 2 }) + 6;
  const legend = bracketLegend(s.m.inputs, v.lang);
  if (legend) y += paragraph(v, legend, x, y - 4, w, { size: 12.5, weight: 700, maxLines: 2 }) + 2;

  const stackW = compact ? 106 : 140;
  const stackH = compact ? Math.min(300, r.h * 0.42) : r.y + r.h - pad - y;
  drawStack(v, { x, y, w: stackW, h: stackH }, s.config.stack, { anim: s.anim });
  const mx = x + stackW + 10;
  const side = compact ? 0 : 184;
  const mw = w - stackW - 10 - (side ? side + 10 : 0);
  let my = y;
  my += drawWord(v, mx, my, mw, s.word, s.config.pos, compact ? 28 : 36);
  text(v, `${v.tr('state')}: ${stateName(s.config.q)}`, mx, my + 14, { size: 15, weight: 700, mono: true, color: v.th.series[0] });
  my += 22;
  my += paragraph(v, question, mx, my, mw, { size: compact ? 13.5 : 16, weight: 600, maxLines: 4 }) + 8;
  my += buttonRow(v, mx, my, mw, decisionButtons(v, s.phase), compact ? 96 : 90, compact ? 44 : 46) + 8;

  let lx = mx;
  let lw = mw;
  if (compact) {
    my = Math.max(my, y + stackH + 6);
    lx = x;
    lw = w;
  }
  if (s.message) my += banner(v, lx, my, lw, s.message, s.tone, compact ? 58 : 64) + 8;
  text(v, score, lx, my + 12, { size: 13, weight: 700 });
  my += 20;
  if (rules.length) {
    heading(v, v.tr('selfHint', { q: stateName(s.config.q) }), lx, my + 11);
    my += 17;
    const cap = Math.min(tableHeight(rules.length, lw >= 320 ? 2 : 1, 22), Math.max(40, r.y + r.h - my - (compact ? 110 : 6)));
    my += drawRules(v, lx, my, lw, cap, rules, { next: null, used: next && s.phase === 'done' ? next : null }) + 6;
  }

  if (compact) {
    my += buttonRow(v, x, my, w, wordButtons(v, s.m.inputs, s.word), 52) + 6;
    if (r.y + r.h - my >= rowHeight(v, w, s.example.samples.length, 90)) my += buttonRow(v, x, my, w, sampleButtons(v, s.example.samples, s.word), 90) + 6;
    const rest = r.y + r.h - 4 - my;
    if (rest >= 70) {
      const tw = (w - 8) / 2;
      drawTile(v, { x, y: my, w: tw, h: Math.min(130, rest) }, 'teller');
      drawTile(v, { x: x + tw + 8, y: my, w: tw, h: Math.min(130, rest) }, 'buecher');
    }
    return;
  }
  const rest = r.y + r.h - pad - my;
  if (rest >= 76) {
    const tw = (mw - 16) / 3;
    (['teller', 'buecher', 'korb'] as const).forEach((key, i) => drawTile(v, { x: mx + i * (tw + 8), y: my + 4, w: tw, h: Math.min(150, rest - 4) }, key));
  }
  const sx = mx + mw + 10;
  let sy = y;
  heading(v, v.tr('input'), sx, sy + 11);
  sy += 16;
  sy += buttonRow(v, sx, sy, side, wordButtons(v, s.m.inputs, s.word), 40) + 6;
  sy += buttonRow(v, sx, sy, side, sampleButtons(v, s.example.samples, s.word), 80) + 8;
  const left = r.y + r.h - pad - sy;
  if (left >= 70) drawTile(v, { x: sx, y: sy, w: side, h: Math.min(160, left) }, 'treppe');
}
