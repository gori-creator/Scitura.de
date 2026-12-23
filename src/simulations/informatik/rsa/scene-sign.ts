/**
 * Ansicht „Signieren“: Alice unterschreibt mit ihrem privaten Schlüssel, Bob
 * prüft mit dem öffentlichen; Eve ändert unterwegs etwas.
 */
import type { Rect } from '../../../sim-core';
import type { SmallKeyPair } from '../../../sim-core/info';
import { banner, paragraph, paragraphHeight, title, type Tone, type View } from './common';
import { photos } from './fill-photos';
import { signRun, type SignAttack } from './model';
import { keyStrip } from './parts';
import { drawActors } from './scene-actors';

export const SIGN_STEPS = 4;

export interface SignState {
  key: SmallKeyPair;
  m: number;
  attack: SignAttack;
  step: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr'>;

export function signMessage(v: Tr, s: SignState): { text: string; tone: Tone } {
  const run = signRun(s.key, s.m, s.attack);
  const vars = { m: run.m, s: s.hidden ? '?' : run.s, gm: run.gotM, gs: s.hidden ? '?' : run.gotS, check: run.check, n: s.key.n, e: s.key.e };
  if (s.step === 1) return { text: v.tr('sStep1', vars), tone: 'info' };
  if (s.step === 2) return { text: v.tr('sStep2', vars), tone: 'info' };
  if (s.step === 3) return { text: v.tr(`sEve_${s.attack}`, vars), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (run.valid) return { text: v.tr(s.attack === 'keiner' ? 'sOk' : 'sLucky', vars), tone: s.attack === 'keiner' ? 'ok' : 'bad' };
  return { text: v.tr('sFail', vars), tone: 'bad' };
}

export function drawSign(v: View, r: Rect, s: SignState): void {
  const x = 8;
  const w = r.w - 16;
  const run = signRun(s.key, s.m, s.attack);
  const { n, e, d } = s.key;
  const h = s.hidden;
  let y = title(v, v.tr('sTitle'), x, w, v.tr('stepOf', { i: s.step, n: SIGN_STEPS }));
  y += keyStrip(v, x, y, w, s.key, 'alice', h, s.step === 2 ? 'priv' : s.step >= 3 ? 'pub' : null) + 8;
  const sv = h ? '?' : String(run.s);
  y += drawActors(
    v,
    x,
    y,
    w,
    [
      { who: 'alice', role: v.tr('rSigner'), note: v.tr('sAliceNote'), lines: [`m = ${run.m}`, `s = m^d mod n`, `  = ${run.m}^${h ? '?' : d} mod ${n}`, `  = ${sv}`], short: [`m = ${run.m},  s = m^d mod n`, `s = ${run.m}^${h ? '?' : d} mod ${n} = ${sv}`], at: 2, photo: 'fueller', caption: 'pPen' },
      { who: 'eve', role: v.tr('rLine'), note: v.tr(`sEveNote_${s.attack}`), lines: [`m = ${run.gotM}`, `s = ${h ? '?' : run.gotS}`], short: [`m = ${run.gotM},  s = ${h ? '?' : run.gotS}`], at: 3, photo: 'lupe', caption: 'pLoupe', mark: s.attack === 'keiner' ? null : 'bad', markText: s.attack === 'keiner' ? undefined : v.tr('sChanged') },
      {
        who: 'bob',
        role: v.tr('rChecker'),
        note: v.tr('sBobNote'),
        lines: [`s^e mod n`, `  = ${h ? '?' : run.gotS}^${e} mod ${n}`, `  = ${h ? '?' : run.check}`],
        short: [`s^e mod n`, `  = ${h ? '?' : run.gotS}^${e} mod ${n} = ${h ? '?' : run.check}`],
        at: 4,
        photo: 'siegel',
        caption: 'pSeal',
        mark: h ? null : run.valid ? 'ok' : 'bad',
        markText: h ? undefined : v.tr(run.valid ? 'sValid' : 'sInvalid', { gm: run.gotM }),
      },
    ],
    s.step,
  );
  const msg = signMessage(v, s);
  y += banner(v, x, y, w, msg.text, msg.tone) + 8;
  if (y + paragraphHeight(v, v.tr('sHash'), w, 12.5) <= r.h) y += paragraph(v, v.tr('sHash'), x, y, w, { size: 12.5, color: v.th.muted }) + 8;
  photos(v, x, y, w, r.h - 4, [
    { key: 'siegel', caption: 'pSeal' },
    { key: 'fueller', caption: 'pPen' },
    { key: 'brief', caption: 'pLetter' },
  ]);
}
