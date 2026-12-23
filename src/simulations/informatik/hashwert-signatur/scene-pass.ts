/**
 * Ansicht „Passwörter“: gespeichert als Klartext, als Hashwert oder mit Salt.
 * Die Tabelle zeigt, was ein Angreifer mit einer Wortliste findet.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, paragraph, text, title, type Tone, type View } from './common';
import { ACCOUNTS, attack, hex, login, stored, toyHash, WORDLIST, type Store } from './model';
import { drawTile } from './tiles';

export interface PassState {
  store: Store;
  typed: string;
  who: number;
  hidden: boolean;
}

export function passMessage(v: Pick<View, 'tr'>, s: PassState): { text: string; tone: Tone } {
  if (s.hidden) return { text: v.tr('guess'), tone: 'info' };
  const a = attack(s.store);
  const k = a.found.filter((f) => f !== null).length;
  return { text: v.tr(`pAttack_${s.store}`, { k, n: ACCOUNTS.length, h: a.hashes, w: WORDLIST.length }), tone: s.store === 'klar' ? 'no' : s.store === 'hash' ? 'no' : 'info' };
}

export function drawPass(v: View, r: Rect, s: PassState): void {
  const wide = !v.compact;
  const side = wide ? 240 : 0;
  const x = 8;
  const w = r.w - 16 - (side ? side + 14 : 0);
  let y = title(v, r, v.tr(`pTitle_${s.store}`));
  const g = v.g;
  const salted = s.store === 'salt';
  const cols = salted ? [0, 0.17, 0.36, 0.62] : [0, 0.2, 0.2, 0.62];
  const px = (i: number) => x + 6 + cols[i]! * (w - 12);
  const heads = [v.tr('pName'), salted ? v.tr('pSalt') : '', v.tr(s.store === 'klar' ? 'pPlain' : 'pStored'), v.tr('pFinds')];
  heads.forEach((h, i) => {
    if (h) text(v, h, px(i), y + 12, { size: 12, weight: 700, color: v.th.muted });
  });
  y += 18;
  const res = attack(s.store);
  ACCOUNTS.forEach((a, i) => {
    const st = stored(a, s.store);
    const found = res.found[i];
    g.save();
    roundRect(g, x, y, w, 28, 6);
    g.fillStyle = i === s.who ? withAlpha(v.th.series[0]!, v.th.dark ? 0.24 : 0.12) : withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
    g.fill();
    g.restore();
    v.hit(`acc${i}`, { x, y, w, h: 28 }, `${a.name}`);
    text(v, a.name, px(0), y + 19, { size: 13.5, weight: 700 });
    if (salted) text(v, st.salt, px(1), y + 19, { size: 13.5, mono: true });
    text(v, st.value, px(2), y + 19, { size: 13.5, mono: true });
    text(v, s.hidden ? '?' : (found ?? '–'), px(3), y + 19, { size: 13.5, mono: true, weight: found ? 700 : 400, color: !s.hidden && found ? v.th.series[1]! : v.th.muted });
    y += 32;
  });
  y += 2;
  const acc = ACCOUNTS[s.who]!;
  const ok = login(acc, s.typed, s.store);
  const typedShown = s.typed === '' ? v.tr('emptyText') : s.typed;
  const how = s.store === 'klar' ? v.tr('pLoginPlain', { p: acc.name, t: typedShown }) : v.tr(salted ? 'pLoginSalt' : 'pLoginHash', { p: acc.name, t: typedShown, s: acc.salt, h: hex(toyHash(stored(acc, s.store).salt + s.typed, 16), 16) });
  y += paragraph(v, how, x, y, w, { size: 13, maxLines: 3 }) + 4;
  y += banner(v, x, y, w, v.tr(s.hidden ? 'guess' : ok ? 'pYes' : 'pNo'), s.hidden ? 'info' : ok ? 'ok' : 'no') + 8;
  const m = passMessage(v, s);
  y += banner(v, x, y, w, m.text, m.tone, 110) + 6;
  const key = salted ? 'salz' : s.store === 'hash' ? 'finger' : 'kartei';
  const cap = v.tr(salted ? 'tileSalt' : s.store === 'hash' ? 'tileLock' : 'tileBox');
  if (wide) {
    drawTile(v, { x: r.w - 8 - side, y: 40, w: side, h: 200 }, key, cap);
    paragraph(v, v.tr('pList', { w: WORDLIST.length, l: WORDLIST.join(', ') }), r.w - 8 - side, 250, side, { size: 12.5, color: v.th.muted, maxLines: 8 });
    paragraph(v, v.tr('pSlow'), r.w - 8 - side, 370, side, { size: 12.5, color: v.th.muted, maxLines: 6 });
    if (r.h - y > 70) drawTile(v, { x, y, w, h: r.h - y - 4 }, s.store === 'klar' ? 'kartei' : 'zahlen', v.tr(s.store === 'klar' ? 'tileBox' : 'tileLock'));
  } else {
    y += paragraph(v, v.tr('pList', { w: WORDLIST.length, l: WORDLIST.join(', ') }), x, y, w, { size: 12, color: v.th.muted, maxLines: 3 }) + 4;
    if (r.h - y > 80) drawTile(v, { x, y, w, h: Math.min(160, r.h - y - 4) }, key, cap);
  }
}
