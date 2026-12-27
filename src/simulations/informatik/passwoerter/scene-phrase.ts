/**
 * Ansicht „Merksätze und Passwortsätze“: Wörter auswürfeln, aus einem Satz
 * ein Passwort bilden oder alles dem Passwortmanager überlassen.
 */
import { type Rect } from '../../../sim-core';
import { banner, box, card, glue, measure, paragraph, text, title, wrap, type View, type Words } from './common';
import { acronym, ALL_CHARS, bigWords, charsEquivalent, DICE_WORDS, exactOrScientific, groupDigits, phraseCount, possibilities, powerText, SENTENCES, SERVICES, throwDice, vaultPassword } from './model';
import { drawTile, drawTiles } from './tiles';

export interface PhraseState {
  art: 'wuerfel' | 'merk' | 'manager';
  words: number;
  list: number;
  seed: number;
  sentence: number;
  step: number;
  hidden: boolean;
}

export const phraseLength = (s: Pick<PhraseState, 'art' | 'words'>): number => (s.art === 'wuerfel' ? s.words + 1 : 1);

export const phraseText = (s: PhraseState, lang: 'de' | 'en', upTo = s.words): string =>
  throwDice(s.seed, s.words)
    .slice(0, upTo)
    .map((t) => DICE_WORDS[lang][t.index]!)
    .join('-');

export function phraseMessage(v: Words, s: PhraseState): { text: string } {
  if (s.art === 'merk') return { text: v.tr('merkMsg', { p: acronym(SENTENCES[v.lang][s.sentence]!).password }) };
  if (s.art === 'manager') return { text: v.tr('mgrMsg') };
  if (s.step <= s.words) {
    const t = throwDice(s.seed, s.words)[s.step - 1]!;
    return { text: v.tr('diceStep', { i: s.step, a: t.a, b: t.b, w: DICE_WORDS[v.lang][t.index]! }) };
  }
  if (s.hidden) return { text: v.tr('phraseHidden') };
  return { text: v.tr('phraseDone', { n: bigWords(phraseCount(s.list, s.words), v.lang), l: groupDigits(BigInt(s.list), v.lang), w: s.words }) };
}

function dice(v: View, r: Rect, s: PhraseState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const drawn = Math.min(s.step, s.words);
  const throws = throwDice(s.seed, s.words).slice(0, drawn);
  y += title(v, v.tr('diceTable'), x, y, w) + 2;
  const lab = v.compact ? 14 : 24;
  const cw = (w - lab) / 6;
  const ch = v.compact ? 24 : 26;
  for (let c = 0; c < 6; c++) text(v, String(c + 1), x + lab + c * cw + cw / 2, y + 13, { size: 12.5, weight: 700, align: 'center', color: v.th.muted });
  y += 18;
  for (let row = 0; row < 6; row++) {
    text(v, String(row + 1), x + lab / 2 - 2, y + ch / 2, { size: 12.5, weight: 700, color: v.th.muted, base: 'middle' });
    for (let c = 0; c < 6; c++) {
      const idx = row * 6 + c;
      const on = throws.some((t) => t.index === idx);
      const now = s.step <= s.words && throws.at(-1)?.index === idx;
      const rr = { x: x + lab + c * cw + 1, y: y + 1, w: cw - 2, h: ch - 2 };
      box(v, rr, on ? v.th.series[0]! : v.th.text, { alpha: on ? 0.28 : 0.03, width: now ? 2.5 : 1, radius: 4 });
      text(v, DICE_WORDS[v.lang][idx]!, rr.x + rr.w / 2, rr.y + rr.h / 2 + 1, { size: v.compact ? 12 : 12.5, weight: on ? 700 : 400, align: 'center', base: 'middle', max: rr.w - 2 });
    }
    y += ch;
  }
  y += 6;
  // Würfe als Kärtchen
  const cols = Math.min(s.words, v.compact ? 5 : 10);
  const tw = (w - (cols - 1) * 5) / cols;
  for (let i = 0; i < s.words; i++) {
    const t = throws[i];
    const bx = x + (i % cols) * (tw + 5);
    const by = y + Math.floor(i / cols) * 46;
    box(v, { x: bx, y: by, w: tw, h: 41 }, v.th.series[0]!, { alpha: t ? 0.12 : 0.03, dash: !t, radius: 5 });
    text(v, t ? `${t.a} | ${t.b}` : '? | ?', bx + tw / 2, by + 16, { size: 13, weight: 700, mono: true, align: 'center', max: tw - 4 });
    text(v, t ? DICE_WORDS[v.lang][t.index]! : '…', bx + tw / 2, by + 33, { size: 12.5, align: 'center', max: tw - 4 });
  }
  y += Math.ceil(s.words / cols) * 46 + 4;
  const h = 92;
  card(v, { x, y, w, h }, v.th.series[2]!);
  const n = phraseCount(s.list, s.words);
  const done = s.step > s.words;
  text(v, v.tr('listCalc', { l: groupDigits(BigInt(s.list), v.lang), w: s.words, f: s.hidden ? '?' : powerText(s.list, s.words) }), x + 12, y + 21, { size: 13, max: w - 24 });
  text(v, done && !s.hidden ? bigWords(n, v.lang) + ' ' + v.tr('possibilities') : '? ' + v.tr('possibilities'), x + 12, y + 44, { size: 18, weight: 700, max: w - 24 });
  text(v, done && !s.hidden ? exactOrScientific(n, v.lang, 19) : '', x + 12, y + 63, { size: 12.5, color: v.th.muted, mono: true, max: w - 24 });
  text(v, done && !s.hidden ? v.tr('charsLike', { c: String(charsEquivalent(n)).replace('.', v.lang === 'de' ? ',' : '.') }) : v.tr(done ? 'thinkFirst' : 'charsWait'), x + 12, y + 82, { size: 12.5, max: w - 24 });
  y += h + 6;
  const msg = phraseMessage(v, s).text;
  y += banner(v, x, y, w, msg, done && !s.hidden ? 'ok' : 'info') + 6;
  if (done && y + 40 < r.y + r.h) y += paragraph(v, v.tr('madeUp'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['wuerfel', 'notiz', 'tresor']);
}

function sentence(v: View, r: Rect, s: PhraseState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const { parts, password } = acronym(SENTENCES[v.lang][s.sentence]!);
  y += title(v, v.tr('merkIntro'), x, y, w) + 4;
  // Wörter als Kärtchen: oben das Wort, unten was ins Passwort kommt
  let cx = x;
  const h = 52;
  for (const p of parts) {
    const cw = Math.max(46, measure(v, p.word, 14, 600) + 16);
    if (cx + cw > x + w) {
      cx = x;
      y += h + 6;
    }
    box(v, { x: cx, y, w: cw, h }, v.th.series[0]!, { alpha: 0.08, radius: 6 });
    text(v, p.word, cx + cw / 2, y + 19, { size: 14, weight: 600, align: 'center' });
    text(v, p.take, cx + cw / 2, y + 42, { size: 17, weight: 700, mono: true, align: 'center', color: v.th.series[0]! });
    cx += cw + 6;
  }
  y += h + 10;
  card(v, { x, y, w, h: 74 }, v.th.series[2]!);
  text(v, v.tr('merkPw', { n: password.length }), x + 12, y + 22, { size: 12.5, color: v.th.muted, max: w - 24 });
  text(v, password, x + 12, y + 53, { size: 22, weight: 700, mono: true, max: w - 24 });
  y += 82;
  y += banner(v, x, y, w, v.tr('merkWarn'), 'no') + 8;
  const max = possibilities(ALL_CHARS.length, password.length);
  y += paragraph(v, s.hidden ? v.tr('merkUpperHidden') : v.tr('merkUpper', { n: bigWords(max, v.lang) }), x, y, w, { size: 13 }) + 8;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['notiz', 'buch', 'zettel']);
}

function manager(v: View, r: Rect, s: PhraseState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const wide = w >= 620 && !v.compact;
  const tileW = wide ? 110 : 80;
  const tw = w - tileW - 30;
  const rows: [string, number, number, string?][] = [
    [v.tr('mgrMaster'), 13.5, 700, v.th.series[2]!],
    [v.tr('mgrMaster1'), 12.5, 400],
    [v.tr('mgrMaster2'), 12.5, 400],
  ];
  const heights = rows.map(([t, size, weight]) => wrap(v, glue(t), tw, size, weight).length * Math.round(size * 1.4) + 2);
  const headH = Math.max(84, heights.reduce((a, b) => a + b, 14));
  card(v, { x, y, w, h: headH }, v.th.series[2]!);
  drawTile(v, { x: x + w - tileW - 8, y: y + 6, w: tileW, h: 72 }, 'tresor');
  let ly = y + 7;
  rows.forEach(([t, size, weight, color], i) => {
    paragraph(v, t, x + 12, ly, tw, { size, weight, color });
    ly += heights[i]!;
  });
  y += headH + 8;
  y += title(v, v.tr('mgrList'), x, y, w) + 3;
  SERVICES.forEach((sv, i) => {
    const h = wide ? 30 : 40;
    box(v, { x, y, w, h: h - 3 }, v.th.text, { alpha: 0.035, radius: 6 });
    const pw = vaultPassword(s.seed, i);
    if (wide) {
      text(v, sv.name[v.lang], x + 10, y + 19, { size: 13, max: w * 0.4 });
      text(v, pw, x + w - 10, y + 19, { size: 13.5, mono: true, align: 'right', max: w * 0.55 });
    } else {
      text(v, sv.name[v.lang], x + 10, y + 15, { size: 12.5, color: v.th.muted, max: w - 20 });
      text(v, pw, x + 10, y + 31, { size: 13, mono: true, max: w - 20 });
    }
    y += h;
  });
  y += 6;
  y += banner(v, x, y, w, v.tr('mgrMsg'), 'ok') + 8;
  if (y + 40 < r.y + r.h) y += paragraph(v, v.tr('mgrCare'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['bund', 'laptop', 'handy']);
}

export function drawPhrase(v: View, r: Rect, s: PhraseState): void {
  if (s.art === 'merk') sentence(v, r, s);
  else if (s.art === 'manager') manager(v, r, s);
  else dice(v, r, s);
}
