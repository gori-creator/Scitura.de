/**
 * Ansicht „Signatur“: Alice unterschreibt den Hashwert mit dem privaten
 * Schlüssel, Bob prüft mit dem öffentlichen. Fünf Schritte, acht Fälle.
 */
import type { Rect } from '../../../sim-core';
import type { Tone, View } from './common';
import { hex, KEYS, signRun, type SigCase } from './model';
import { drawTransfer, type Scene } from './scene-transfer';

export const SIGN_STEPS = 5;

export interface SignState {
  kind: SigCase;
  nr: number;
  step: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

export function signMessage(v: Tr, s: SignState): { text: string; tone: Tone } {
  const c = signRun(s.kind, s.nr, v.lang);
  const vars = { n: KEYS.alice.n, e: KEYS.alice.e, h: c.hash, s: c.signature };
  if (s.step === 1) return { text: v.tr('sStep1', vars), tone: 'info' };
  if (s.step === 2) return { text: v.tr(s.kind === 'faelscher' ? 'sStep2_faelscher' : s.kind === 'oeffentlich' ? 'sStep2_oeffentlich' : s.hidden ? 'sStep2Hidden' : 'sStep2', vars), tone: s.kind === 'faelscher' || s.kind === 'oeffentlich' ? 'no' : 'info' };
  if (s.step === 3) {
    const attacked = s.kind === 'text' || s.kind === 'sig' || s.kind === 'kopiert' || s.kind === 'kollision';
    return { text: v.tr(attacked ? `sStep3_${s.kind}` : s.hidden ? 'sStep3Hidden' : 'sStep3', vars), tone: attacked ? 'no' : 'info' };
  }
  if (s.step === 4) return { text: v.tr(s.kind === 'schluessel' ? 'sStep4_schluessel' : 'sStep4', vars), tone: s.kind === 'schluessel' ? 'no' : 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  return { text: v.tr(`sEnd_${s.kind}`, vars), tone: c.valid && c.unchanged ? 'ok' : 'no' };
}

export function signScene(v: View, s: SignState): Scene {
  const c = signRun(s.kind, s.nr, v.lang);
  const at = (n: number) => s.step >= n;
  const done = at(5) && !s.hidden;
  const who = c.signer === 'alice' ? 'Alice' : 'Mallory';
  const key = KEYS[c.checkKey];
  const keyName = c.checkKey === 'alice' ? 'Alice' : 'Mallory';
  const signLabel = s.kind === 'oeffentlich' ? v.tr('sSigPub') : v.tr('sSigPriv', { p: who });
  const hx = (n: number) => `${n} (${hex(n, 16)}₁₆)`;
  return {
    title: v.tr('sTitle'),
    step: v.tr('stepShort', { i: s.step, n: SIGN_STEPS }),
    left: {
      name: who,
      role: v.tr(s.kind === 'faelscher' ? 'sAsAlice' : 'sSigns'),
      color: v.th.series[c.signer === 'alice' ? 0 : 1]!,
      rows: [
        { label: v.tr(s.hidden ? 'sMsgHidden' : 'sMsg'), value: c.message },
        { label: v.tr('sHash'), value: at(1) ? String(c.hash) : null, mono: true },
        { label: signLabel, value: at(2) ? String(c.signature) : null, mono: true, changed: at(2) && (s.kind === 'oeffentlich' || s.kind === 'faelscher') },
      ],
    },
    right: {
      name: 'Bob',
      role: v.tr('sChecks'),
      color: v.th.series[3]!,
      rows: [
        { label: v.tr('sGot'), value: at(3) ? c.got : null, changed: at(3) && !c.unchanged },
        { label: v.tr('sHashGot'), value: at(4) ? (s.hidden ? '?' : String(c.computed)) : null, mono: true },
        { label: v.tr('sOpen', { p: keyName }), value: at(4) ? (s.hidden ? '?' : String(c.opened)) : null, mono: true, changed: at(4) && c.checkKey !== 'alice' },
      ],
    },
    lanes: [
      { label: v.tr(s.hidden ? 'sMsgHidden' : 'sLaneMsg'), value: v.tr(at(3) && !c.unchanged ? 'changedWord' : 'sameWord'), active: at(3), changed: at(3) && !c.unchanged },
      { label: v.tr('sLaneSig'), value: String(at(3) ? c.gotSignature : c.signature), active: at(3), changed: at(3) && c.gotSignature !== c.signature },
    ],
    attacker: (s.kind === 'text' || s.kind === 'sig' || s.kind === 'kopiert' || s.kind === 'kollision') && at(3) ? 'Mallory' : undefined,
    compare: done ? { text: v.tr(c.valid ? 'sEqual' : 'sUnequal', { o: hx(c.opened), k: hx(c.computed), n: key.n }), tone: c.valid ? (c.unchanged ? 'ok' : 'no') : 'no' } : { text: v.tr('sCompare'), tone: 'open' },
    message: signMessage(v, s),
    tiles: [
      ['briefsiegel', v.tr('tileSeal')],
      ['stempel', v.tr('tileSign')],
    ],
  };
}

export function drawSign(v: View, r: Rect, s: SignState): void {
  drawTransfer(v, r, signScene(v, s));
}
