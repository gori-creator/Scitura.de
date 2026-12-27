/**
 * Ansicht „Wörterbuch“: Ein festes, erfundenes Beispiel wird in vier Stufen
 * gesucht (Liste, Wort plus Anhang, ersetzte Buchstaben, alle Zeichenfolgen).
 */
import { type Rect } from '../../../sim-core';
import { banner, box, card, glue, markColor, MARK_SIGN, paragraph, text, wrap, type Mark, type View, type Words } from './common';
import { ALL_CHARS, bigWords, dictionaryAttack, durationText, groupDigits, readExample, samples, secondsFor, STAGE_SIZE, STAGES, type ExampleId, type Hit, type Rate, type Stage } from './model';
import { drawTile, drawTiles } from './tiles';

export interface DictState {
  ex: ExampleId;
  step: number;
  rate: Rate;
  hidden: boolean;
}

const cache = new Map<string, Hit>();
export function hitOf(ex: ExampleId): Hit {
  let h = cache.get(ex);
  if (!h) cache.set(ex, (h = dictionaryAttack(readExample(ex).word)));
  return h;
}

/** Ein Schritt je Stufe bis zum Treffer, dazu der Start; verdeckt: alle Stufen. */
export const dictLength = (ex: ExampleId, hidden = false): number => (hidden ? STAGES.length + 1 : STAGES.indexOf(hitOf(ex).stage) + 2);

export function dictMessage(v: Words, s: DictState): { text: string; done: boolean } {
  const e = readExample(s.ex);
  const hit = hitOf(s.ex);
  if (s.hidden) return { text: v.tr('dictHidden', { w: e.word }), done: false };
  if (s.step === 1) return { text: v.tr('dictStart', { w: e.word }), done: false };
  const k = s.step - 2;
  const stage = STAGES[k]!;
  if (stage !== hit.stage) return { text: v.tr('dictMiss', { s: k + 1 }), done: false };
  const t = durationText(secondsFor(hit.attempt, s.rate), v.lang);
  const msg = v.tr('dictHit', { w: e.word, a: bigWords(hit.attempt, v.lang), t, rate: s.rate.note[v.lang] });
  const extra = s.ex === 'e4' ? ' ' + v.tr('dictChange') : s.ex === 'e5' ? ' ' + v.tr('dictSymbol') : s.ex === 'e8' ? ' ' + v.tr('dictRandom') : '';
  return { text: msg + extra, done: true };
}

/** Zeile mit Beispielkandidaten einer Stufe; `short` für schmale Bühnen. */
function sampleLine(v: Words, s: DictState, stage: Stage, short: boolean): string {
  if (stage === 'alles') return v.tr('dictAll', { n: ALL_CHARS.length });
  const word = !s.hidden && hitOf(s.ex).stage === stage ? readExample(s.ex).word : undefined;
  const { first, around } = samples(stage, word);
  const show = around.length ? [...first.slice(0, short ? 1 : 2), '…', ...(short ? around.slice(-1) : around)] : [...first.slice(0, short ? 2 : 3), '…'];
  return show.join('  ');
}

export function drawDict(v: View, r: Rect, s: DictState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const e = readExample(s.ex);
  const hit = hitOf(s.ex);
  card(v, { x, y, w, h: 86 }, v.th.series[1]!);
  const tile = v.compact ? 70 : 100;
  drawTile(v, { x: x + w - tile - 8, y: y + 6, w: tile, h: 64 }, 'buch');
  const tw = w - tile - 28;
  text(v, v.tr('dictExample'), x + 12, y + 18, { size: 12.5, color: v.th.muted, max: tw });
  text(v, e.word, x + 12, y + 43, { size: 22, weight: 700, mono: true, max: tw });
  paragraph(v, s.hidden ? v.tr('thinkFirst') : e.note[v.lang], x + 12, y + 46, tw, { size: 12, color: v.th.muted });
  y += 92;
  const msg = dictMessage(v, s);
  STAGES.forEach((stage, i) => {
    const seen = s.step >= i + 2;
    const found = seen && !s.hidden && stage === hit.stage;
    const mark: Mark = found ? 'bad' : 'plain';
    const h = 64;
    const col = found ? markColor(v, 'bad') : v.th.text;
    box(v, { x, y, w, h }, col, { alpha: found ? 0.14 : 0.035, width: found ? 2 : 1, dash: !seen });
    text(v, `${i + 1} · ${v.tr('stage_' + stage)}`, x + 10, y + 18, { size: 13.5, weight: 700, max: w - 20 });
    const size = stage === 'alles' ? v.tr('sizeAll') : v.tr('sizeList', { n: groupDigits(BigInt(STAGE_SIZE[stage]), v.lang) });
    text(v, seen ? sampleLine(v, s, stage, v.compact) : size, x + 10, y + 38, { size: 12.5, mono: seen && stage !== 'alles', color: seen ? v.th.text : v.th.muted, max: w - 20 });
    let status = v.tr('stPending');
    if (s.hidden) status = seen ? v.tr('stHidden') : status;
    else if (found) status = v.tr('stFound', { a: groupDigits(hit.attempt, v.lang) });
    else if (seen) status = v.tr('stMiss', { n: size });
    text(v, `${found ? MARK_SIGN[mark] + ' ' : seen ? '– ' : ''}${status}`, x + 10, y + 57, { size: 12.5, weight: found ? 700 : 400, color: found ? markColor(v, 'bad') : v.th.muted, max: w - 20 });
    y += h + 5;
  });
  const lines = wrap(v, glue(msg.text), w - 22, v.compact ? 13 : 14, 600);
  const need = lines.length * 20 + 14;
  if (y + need <= r.y + r.h - 4) y += banner(v, x, y, w, msg.text, msg.done ? 'no' : 'info') + 8;
  else y += paragraph(v, msg.text, x, y, w, { size: 13 }) + 6;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['zettel', 'notiz', 'laptop']);
}
