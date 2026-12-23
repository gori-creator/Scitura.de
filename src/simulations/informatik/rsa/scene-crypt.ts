/**
 * Ansicht „Ver- und Entschlüsseln“: eine Zahl m (mit Eve in der Leitung) oder,
 * nur zur Anschauung, ein kurzer Text Buchstabe für Buchstabe.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import type { SmallKeyPair } from '../../../sim-core/info';
import { banner, box, fitted, paragraph, text, title, type Tone, type View } from './common';
import { photos } from './fill-photos';
import { cryptRun, encryptText, type LetterCode } from './model';
import { keyStrip } from './parts';
import { drawActors } from './scene-actors';

export const CRYPT_STEPS = 4;

export interface CryptState {
  key: SmallKeyPair;
  m: number;
  step: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr'>;

export function cryptMessage(v: Tr, s: CryptState): { text: string; tone: Tone } {
  const run = cryptRun(s.key, s.m);
  const { n, e, d } = s.key;
  const vars = { m: run.m, n, e, c: run.c, d: s.hidden ? '?' : d, back: run.back, wrong: run.wrong, rest: run.m % n };
  if (!run.fits && s.step >= 2) return { text: v.tr(s.hidden || s.step < CRYPT_STEPS ? 'cTooBig' : 'cTooBigBack', vars), tone: 'bad' };
  if (s.step === 1) return { text: v.tr('cStep1', vars), tone: 'info' };
  if (s.step === 2) return { text: v.tr('cStep2', vars), tone: 'info' };
  if (s.step === 3) {
    if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
    return run.wrong === run.m ? { text: v.tr('cEveLucky', vars), tone: 'bad' } : { text: v.tr('cEve', vars), tone: 'info' };
  }
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr('cStep4', vars), tone: 'ok' };
}

export function drawCrypt(v: View, r: Rect, s: CryptState): void {
  const x = 8;
  const w = r.w - 16;
  const run = cryptRun(s.key, s.m);
  const { n, e, d } = s.key;
  const h = s.hidden;
  let y = title(v, v.tr('cTitle'), x, w, v.tr('stepOf', { i: s.step, n: CRYPT_STEPS }));
  y += keyStrip(v, x, y, w, s.key, 'bob', h, s.step === 2 || s.step === 3 ? 'pub' : s.step === 4 ? 'priv' : null) + 8;
  const c = h ? '?' : String(run.c);
  y += drawActors(
    v,
    x,
    y,
    w,
    [
      { who: 'alice', role: v.tr('rSender'), note: v.tr('cAliceNote'), lines: [`m = ${run.m}`, `c = m^e mod n`, `  = ${run.m}^${e} mod ${n}`, `  = ${c}`], short: [`m = ${run.m},  c = m^e mod n`, `c = ${run.m}^${e} mod ${n} = ${c}`], at: 2, photo: 'brief', caption: 'pLetter', markText: run.fits ? undefined : v.tr('cNotFits', { m: run.m, n }), mark: 'bad' },
      {
        who: 'eve',
        role: v.tr('rLine'),
        note: v.tr('cEveNote'),
        lines: [`n = ${n}, e = ${e}, c = ${c}`, `c^e mod n = ${h ? '?' : run.wrong}`],
        short: [`n = ${n}, e = ${e}, c = ${c}`, `c^e mod n = ${h ? '?' : run.wrong}`],
        at: 3,
        photo: 'lupe',
        caption: 'pLoupe',
        mark: h ? null : run.wrong === run.m ? 'ok' : 'bad',
        markText: h ? undefined : v.tr(run.wrong === run.m ? 'cEqualsM' : 'cNotM', { m: run.m }),
      },
      {
        who: 'bob',
        role: v.tr('rReceiver'),
        note: v.tr('cBobNote'),
        lines: [`m = c^d mod n`, `  = ${c}^${h ? '?' : d} mod ${n}`, `  = ${h ? '?' : run.back}`],
        short: [`m = c^d mod n`, `  = ${c}^${h ? '?' : d} mod ${n} = ${h ? '?' : run.back}`],
        at: 4,
        photo: 'bund',
        caption: 'pKeys',
        mark: h ? null : run.back === run.m ? 'ok' : 'bad',
        markText: h ? undefined : v.tr(run.back === run.m ? 'cBack' : 'cLost', { m: run.m }),
      },
    ],
    s.step,
  );
  const msg = cryptMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  photos(v, x, y, w, r.h - 4, [
    { key: 'schloesser', caption: 'pPublic' },
    { key: 'briefkasten', caption: 'pBox' },
    { key: 'paket', caption: 'pParcel' },
  ]);
}

export interface TextState {
  key: SmallKeyPair;
  text: string;
  hidden: boolean;
}

export const textTooSmall = (key: SmallKeyPair): boolean => key.n <= 26;

export function textMessage(v: Tr, s: TextState): { text: string; tone: Tone } {
  if (textTooSmall(s.key)) return { text: v.tr('tSmall', { n: s.key.n }), tone: 'bad' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const list = encryptText(s.key, s.text);
  if (!list.length) return { text: v.tr('tEmpty'), tone: 'info' };
  const twice = list.find((l) => l.count > 1);
  return { text: twice ? v.tr('tSame', { l: twice.letter, k: twice.count, c: twice.cipher }) : v.tr('tDistinct'), tone: 'bad' };
}

export function drawText(v: View, r: Rect, s: TextState): void {
  const x = 8;
  const w = r.w - 16;
  let y = title(v, v.tr('tTitle'), x, w);
  y += keyStrip(v, x, y, w, s.key, 'bob', s.hidden, 'pub') + 8;
  y += banner(v, x, y, w, v.tr('tWarn'), 'bad') + 8;
  const list: LetterCode[] = textTooSmall(s.key) ? [] : encryptText(s.key, s.text);
  const cols = v.compact ? 7 : Math.max(7, Math.min(14, list.length));
  const cw = (w - (cols - 1) * 5) / cols;
  const ch = 66;
  // Gleiche Buchstaben bekommen dieselbe Farbe und dieselbe Kennzahl
  const repeated = [...new Set(list.filter((l) => l.count > 1).map((l) => l.letter))];
  if (list.length) {
    y += paragraph(v, v.tr('tLegend'), x, y - 2, w, { size: 12.5, color: v.th.muted }) + 2;
  }
  list.forEach((l, i) => {
    const cell: Rect = { x: x + (i % cols) * (cw + 5), y: y + Math.floor(i / cols) * (ch + 5), w: cw, h: ch };
    const k = repeated.indexOf(l.letter);
    const col = k >= 0 ? v.th.series[[1, 2, 3, 4, 5, 0][k % 6]!]! : undefined;
    box(v, cell, col ? { fill: withAlpha(col, v.th.dark ? 0.25 : 0.14), stroke: col, width: 2, dash: k % 2 ? [5, 3] : [] } : {});
    text(v, l.letter, cell.x + cw / 2, cell.y + 17, { size: 15, weight: 700, align: 'center' });
    text(v, String(l.code), cell.x + cw / 2, cell.y + 36, { size: 12, align: 'center', mono: true, color: v.th.muted });
    fitted(v, s.hidden ? '?' : String(l.cipher), cell.x + cw / 2, cell.y + 56, cw - 4, { size: 14, weight: 700, align: 'center', mono: true });
  });
  y += Math.ceil(list.length / cols) * (ch + 5) + 4;
  const msg = textMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  y += paragraph(v, v.tr('tHybrid'), x, y, w, { size: 13 }) + 8;
  photos(v, x, y, w, r.h - 4, [
    { key: 'brief', caption: 'pLetter' },
    { key: 'paket', caption: 'pHybrid' },
    { key: 'lupe', caption: 'pLoupe' },
  ]);
}
