/**
 * Ansicht „Zwei-Faktor-Anmeldung“: der Ablauf als nummerierte Nachrichten,
 * dazu die verlangten Faktoren und das Ergebnis.
 */
import { type Rect } from '../../../sim-core';
import { banner, box, card, glue, markColor, text, title, wrap, type View, type Words } from './common';
import { factorsOf, login, type Factor, type Scenario, type Second } from './model';
import { drawTiles } from './tiles';

export interface FactorState {
  second: Second;
  scenario: Scenario;
  step: number;
  hidden: boolean;
}

export const FACTOR_STEPS = 4;

export type Party = 'du' | 'angreifer' | 'seite' | 'fake';
export interface Message {
  step: number;
  from: Party;
  to: Party;
  /** Schlüssel des Textes. */
  key: string;
}

/** Alle Nachrichten des Ablaufs; jede hat den Schritt, ab dem sie zu sehen ist. */
export function loginMessages(second: Second, scenario: Scenario): Message[] {
  const out: Message[] = [];
  const add = (step: number, from: Party, to: Party, key: string) => out.push({ step, from, to, key });
  const { outcome } = login(second, scenario);
  const who: Party = scenario === 'ich' ? 'du' : 'angreifer';
  if (scenario === 'phishing') {
    add(1, 'du', 'fake', 'mPwFake');
    add(1, 'fake', 'seite', 'mPwRelay');
    if (second !== 'keiner') {
      add(2, 'seite', 'du', second === 'code' ? 'mAskCodeFake' : 'mPushFake');
      add(3, 'du', second === 'code' ? 'fake' : 'seite', second === 'code' ? 'mCodeFake' : 'mPushOk');
      if (second === 'code') add(3, 'fake', 'seite', 'mCodeRelay');
    }
  } else if (scenario === 'geraet') {
    add(1, 'angreifer', 'seite', 'mGuess');
    add(2, 'seite', 'angreifer', 'mWrongPw');
  } else {
    add(1, who, 'seite', 'mPw');
    if (second !== 'keiner') {
      add(2, 'seite', who, second === 'code' ? 'mAskCode' : scenario === 'ich' ? 'mPushMe' : 'mPushOwner');
      if (scenario === 'ich') add(3, who, 'seite', second === 'code' ? 'mCode' : 'mFinger');
      else if (scenario === 'beides') add(3, who, 'seite', second === 'code' ? 'mCodeStolen' : 'mNoFinger');
      else if (second === 'code') add(3, 'angreifer', 'seite', 'mNoCode');
      else add(3, 'du', 'seite', 'mDeny');
    }
  }
  add(4, 'seite', outcome === 'angreifer' ? 'angreifer' : outcome === 'du' ? 'du' : 'angreifer', outcome === 'abgewehrt' ? 'mDenied' : 'mIn');
  return out;
}

export function factorMessage(v: Words, s: FactorState): { text: string; tone: 'info' | 'ok' | 'no' } {
  if (s.step < FACTOR_STEPS) return { text: v.tr('fStep' + s.step), tone: 'info' };
  if (s.hidden) return { text: v.tr('fHidden'), tone: 'info' };
  const l = login(s.second, s.scenario);
  return { text: v.tr('r_' + l.reason), tone: l.outcome === 'angreifer' ? 'no' : 'ok' };
}

const FACTORS: Factor[] = ['wissen', 'besitz', 'merkmal'];

export function drawFactor(v: View, r: Rect, s: FactorState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const need = factorsOf(s.second);
  y += title(v, v.tr('fNeeds'), x, y, w) + 3;
  const bw = (w - 12) / 3;
  FACTORS.forEach((f, i) => {
    const on = need.includes(f);
    const bx = x + i * (bw + 6);
    box(v, { x: bx, y, w: bw, h: 52 }, on ? v.th.series[0]! : v.th.text, { alpha: on ? 0.16 : 0.03, width: on ? 2 : 1, dash: !on, radius: 7 });
    text(v, v.tr('f_' + f), bx + bw / 2, y + 20, { size: 13.5, weight: 700, align: 'center', max: bw - 8 });
    text(v, (on ? '✓ ' : '– ') + v.tr('fx_' + f), bx + bw / 2, y + 40, { size: 12.5, color: v.th.muted, align: 'center', max: bw - 8 });
  });
  y += 62;
  const all = loginMessages(s.second, s.scenario);
  all
    .filter((m) => m.step <= s.step && !(s.hidden && (m.step > 2 || m.key === 'mWrongPw')))
    .forEach((m, i) => {
      const who = v.tr('p_' + m.from) + ' → ' + v.tr('p_' + m.to);
      const lines = wrap(v, glue(v.tr(m.key)), w - 56, 13, 400);
      const h = 24 + lines.length * 17 + 6;
      const attacker = m.from === 'angreifer' || m.from === 'fake' || m.to === 'fake';
      const col = attacker ? markColor(v, 'bad') : v.th.series[0]!;
      card(v, { x, y, w, h }, col);
      text(v, String(i + 1), x + 24, y + h / 2, { size: 16, weight: 700, color: col, align: 'center', base: 'middle' });
      text(v, who, x + 44, y + 18, { size: 12.5, weight: 700, color: col, max: w - 52 });
      lines.forEach((ln, k) => text(v, ln, x + 44, y + 37 + k * 17, { size: 13 }));
      y += h + 6;
    });
  const m = factorMessage(v, s);
  y += 2;
  y += banner(v, x, y, w, m.text, m.tone) + 8;
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['handy', 'tasten', 'karte']);
}
