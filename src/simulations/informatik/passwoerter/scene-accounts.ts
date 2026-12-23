/**
 * Ansicht „Wiederverwenden“: Ein Dienst wird gestohlen, und die Tabelle
 * zeigt Schritt für Schritt, welche Konten mitfallen.
 */
import { type Rect } from '../../../sim-core';
import { banner, box, markColor, MARK_SIGN, paragraph, text, title, type Mark, type View, type Words } from './common';
import { affectedCount, breach, SERVICES, type Account, type Fate, type ServiceId, type Strategy } from './model';
import { drawTiles } from './tiles';

export interface AccountState {
  strategy: Strategy;
  leaked: ServiceId;
  second: boolean;
  step: number;
  hidden: boolean;
}

export const ACCOUNT_STEPS = 4;

/** Ab welchem Schritt steht das Schicksal fest? */
export const revealStep = (f: Fate): number => (f === 'leck' ? 2 : f === 'reset' || f === 'sicher' ? 4 : 3);

export const accountsOf = (s: Pick<AccountState, 'strategy' | 'leaked' | 'second'>): Account[] => breach(s.strategy, s.leaked, s.second);

export const fateMark = (f: Fate): Mark => (f === 'sicher' || f === 'zf' ? 'ok' : 'bad');

export function accountMessage(v: Words, s: AccountState): { text: string; tone: 'info' | 'ok' | 'no' } {
  const name = SERVICES.find((x) => x.id === s.leaked)!.name[v.lang];
  if (s.step === 1) return { text: v.tr('acc1'), tone: 'info' };
  if (s.step === 2) return { text: v.tr('acc2', { d: name }), tone: 'no' };
  if (s.step === 3) return { text: v.tr('acc3_' + s.strategy), tone: 'no' };
  if (s.hidden) return { text: v.tr('accHidden'), tone: 'info' };
  const list = accountsOf(s);
  const n = affectedCount(list);
  const key = n === list.length ? 'acc4all' : n === 1 ? 'acc4one' : 'acc4some';
  return { text: v.tr(key, { k: n, n: list.length, d: name }), tone: n === 1 ? 'ok' : 'no' };
}

export function drawAccounts(v: View, r: Rect, s: AccountState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  let y = r.y + pad;
  const wide = w >= 620 && !v.compact;
  y += title(v, v.tr('accTitle'), x, y, w) + 3;
  const list = accountsOf(s);
  list.forEach((a, i) => {
    const sv = SERVICES[i]!;
    const shown = !s.hidden && s.step >= revealStep(a.fate);
    const mark: Mark = shown ? fateMark(a.fate) : 'plain';
    const h = wide ? 38 : 56;
    const col = shown ? markColor(v, mark) : v.th.text;
    box(v, { x, y, w, h: h - 5 }, col, { alpha: shown ? 0.12 : 0.035, width: shown && mark === 'bad' ? 2 : 1, dash: shown && a.fate === 'zf', radius: 7 });
    const pw = v.tr('pwLabel', { p: a.label }) + (a.second ? ' ' + v.tr('plusSecond') : '');
    const status = s.hidden ? v.tr('stHidden') : shown ? v.tr('fate_' + a.fate) : v.tr('fateOpen');
    const sign = shown ? MARK_SIGN[mark] + ' ' : '';
    if (wide) {
      const mid = y + 21;
      text(v, sv.name[v.lang], x + 10, mid, { size: 13.5, weight: 700, max: w * 0.24 });
      text(v, pw, x + w * 0.27, mid, { size: 12.5, color: v.th.muted, max: w * 0.3 });
      text(v, sign + status, x + w * 0.59, mid, { size: 13, weight: shown ? 700 : 400, max: w * 0.4 });
    } else {
      text(v, sv.name[v.lang], x + 10, y + 20, { size: 13.5, weight: 700, max: w * 0.42 });
      text(v, pw, x + w - 10, y + 20, { size: 12.5, color: v.th.muted, align: 'right', max: w * 0.55 });
      text(v, sign + status, x + 10, y + 41, { size: 12.5, weight: shown ? 700 : 400, max: w - 20 });
    }
    y += h;
  });
  y += 4;
  const m = accountMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone) + 8;
  if (s.step === ACCOUNT_STEPS) {
    y += paragraph(v, v.tr('accAdvice'), x, y, w, { size: 13 }) + 6;
    if (y + 36 < r.y + r.h) y += paragraph(v, v.tr('accNobody'), x, y, w, { size: 12.5, color: v.th.muted }) + 4;
  }
  drawTiles(v, { x, y, w, h: r.y + r.h - y - pad }, ['bund', 'hausschluessel', 'tuer']);
}
