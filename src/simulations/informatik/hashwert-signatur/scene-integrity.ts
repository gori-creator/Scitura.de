/**
 * Ansicht „Integrität“: Datei übertragen, Hashwert vergleichen. Fünf Schritte.
 */
import type { Rect } from '../../../sim-core';
import type { Tone, View } from './common';
import { hex, transfer, type Channel, type Fault } from './model';
import { drawTransfer, type Scene } from './scene-transfer';

export const INTEGRITY_STEPS = 5;

export interface IntegrityState {
  fault: Fault;
  channel: Channel;
  step: number;
  hidden: boolean;
}

type Tr = Pick<View, 'tr' | 'lang'>;

export function integrityMessage(v: Tr, s: IntegrityState): { text: string; tone: Tone } {
  const t = transfer(s.fault, s.channel, v.lang);
  if (s.step === 1) return { text: v.tr('iStep1', { h: hex(t.published, 16) }), tone: 'info' };
  if (s.step === 2) return { text: v.tr(s.channel === 'mit' ? 'iStep2' : 'iStep2sep'), tone: 'info' };
  if (s.step === 3) return { text: v.tr(`iStep3_${s.fault === 'faelscher' ? `faelscher_${s.channel}` : s.fault}`), tone: s.fault === 'keiner' ? 'info' : 'no' };
  if (s.step === 4) return { text: v.tr('iStep4'), tone: 'info' };
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  if (!t.equal) return { text: v.tr(s.fault === 'faelscher' ? 'iCaughtForge' : 'iCaught'), tone: 'ok' };
  return { text: v.tr(t.unchanged ? 'iFine' : 'iFooled'), tone: t.unchanged ? 'ok' : 'no' };
}

export function integrityScene(v: View, s: IntegrityState): Scene {
  const t = transfer(s.fault, s.channel, v.lang);
  const at = (n: number) => s.step >= n;
  const h = (x: number) => hex(x, 16);
  const done = at(5) && !s.hidden;
  const equal = t.equal;
  return {
    title: v.tr('iTitle'),
    step: v.tr('stepShort', { i: s.step, n: INTEGRITY_STEPS }),
    left: {
      name: 'Alice',
      role: v.tr('iSender'),
      color: v.th.series[0]!,
      rows: [
        { label: v.tr('iFile'), value: t.sent },
        { label: v.tr('iHash'), value: at(1) ? h(t.published) : null, mono: true },
      ],
    },
    right: {
      name: 'Bob',
      role: v.tr('iReceiver'),
      color: v.th.series[3]!,
      rows: [
        { label: v.tr('iGot'), value: at(3) ? t.got : null, changed: at(3) && !t.unchanged },
        { label: v.tr('iRef'), value: at(3) ? h(t.reference) : null, mono: true },
        { label: v.tr('iOwn'), value: at(4) && !(s.hidden && at(5)) ? h(t.computed) : null, mono: true },
      ],
    },
    lanes: [
      { label: v.tr('iLaneFile'), value: v.tr(at(3) && !t.unchanged ? 'changedWord' : 'sameWord'), active: at(2), changed: at(3) && !t.unchanged },
      { label: v.tr(s.channel === 'mit' ? 'iLaneHash' : 'iLaneSep'), value: h(at(3) ? t.reference : t.published), active: at(2), dashed: s.channel === 'getrennt', changed: at(3) && t.reference !== t.published },
    ],
    attacker: s.fault === 'faelscher' && at(3) ? 'Mallory' : undefined,
    compare: done ? { text: v.tr(equal ? 'iEqual' : 'iUnequal', { a: h(t.computed), b: h(t.reference) }), tone: equal ? (t.unchanged ? 'ok' : 'no') : 'no' } : { text: v.tr('iCompare'), tone: 'open' },
    message: integrityMessage(v, s),
    tiles: [
      ['paket', v.tr('tileParcel')],
      ['lupe', v.tr('tileLupe')],
    ],
  };
}

export function drawIntegrity(v: View, r: Rect, s: IntegrityState): void {
  drawTransfer(v, r, integrityScene(v, s));
}
