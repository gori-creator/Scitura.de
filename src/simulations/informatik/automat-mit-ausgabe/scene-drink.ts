/**
 * Ansicht „Getränkeautomat“: gezeichneter Automat mit Guthabenanzeige und
 * Ausgabefach, Münzknöpfe, Zustandsdiagramm, Kassenbuch und Karte „Was weiß
 * der Automat?“.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { banner, buttonRow, measure, panel, paragraph, text, type View } from './common';
import { coinWays, DRINK_KEYS, drinkLabels, EPS, incoming, ledger, money, runMealy, zName, type Drinks, type Labels, type Ledger } from './model';
import { drawGraph, drawTable } from './parts';
import { drawTile } from './tiles';

export interface DrinkState {
  a: Drinks;
  word: string;
  /** Fortschritt der letzten Eingabe (0…1) für Münze und Flasche. */
  t: number;
  /** Zustand, Ausgabe, Kassenbuch und Karte verdeckt (Aufgaben-Links). */
  hidden: boolean;
}

/** Letzte Eingabe als Satz. */
export function drinkText(v: Pick<View, 'tr' | 'fmt' | 'lang'>, a: Drinks, word: string, hidden = false): string {
  if (!word) return v.tr('gStart', { p: money(a.price, v.fmt) });
  if (hidden) {
    // Verdeckt: nur die Eingaben nennen (höchstens die letzten fünf)
    const { inputs } = drinkLabels(a, v.lang, v.fmt);
    return v.tr('gVeiled', { w: (word.length > 5 ? '… ' : '') + [...word.slice(-5)].map((c) => inputs[DRINK_KEYS.indexOf(c)]!).join(', ') });
  }
  const l = ledger(a, word);
  const last = word[word.length - 1]!;
  if (last === 'r') return l.last ? v.tr('gCancel', { r: money(l.last.change, v.fmt) }) : v.tr('gCancelNone');
  const coin = money([50, 100, 200][DRINK_KEYS.indexOf(last)]!, v.fmt);
  if (!l.last) return v.tr('gCoin', { c: coin, s: money(l.credit, v.fmt) });
  return v.tr(l.last.change ? 'gDrinkChange' : 'gDrink', { c: coin, r: money(l.last.change, v.fmt) });
}

export function ledgerText(v: Pick<View, 'tr' | 'fmt'>, a: Drinks, l: Ledger): string {
  return v.tr('gLedger', { in: money(l.paid, v.fmt), n: l.drinks, p: money(a.price, v.fmt), r: money(l.change, v.fmt), s: money(l.credit, v.fmt) });
}

/** Sätze der Karte „Was weiß der Automat?“: gleiche Zustände, verschiedene Wege und Ausgaben. */
export function memoryText(v: Pick<View, 'tr' | 'fmt' | 'lang'>, a: Drinks, word: string): { ways: string; arrows: string } {
  const l = ledger(a, word);
  const labels = drinkLabels(a, v.lang, v.fmt);
  const ways = coinWays(l.state);
  const names = ways.map((w) => [...w].map((c) => labels.inputs[DRINK_KEYS.indexOf(c)]!).join(', '));
  const outs = [...new Set(incoming(a.m, l.state).map((e) => (e.out === null ? EPS : labels.outputs[e.out]!)))];
  return {
    ways: v.tr(!l.state ? 'gZero' : ways.length > 1 ? 'gWays' : 'gWay', { z: zName(l.state), s: money(l.credit, v.fmt), w: names.join(v.tr('or')) }),
    arrows: v.tr('gArrows', { z: zName(l.state), o: outs.join(' · ') }),
  };
}

function coin(v: View, x: number, y: number, r: number, label: string): void {
  const g = v.g;
  const grad = g.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
  grad.addColorStop(0, withAlpha(v.th.series[3]!, v.th.dark ? 0.75 : 0.35));
  grad.addColorStop(1, withAlpha(v.th.series[3]!, v.th.dark ? 0.45 : 0.85));
  g.save();
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 1.5;
  g.stroke();
  g.restore();
  text(v, label, x, y + 1, { size: 11, weight: 700, align: 'center', base: 'middle', maxWidth: 2 * r - 3 });
}

/** Der Automat: Anzeige, Flaschen im Fenster, Ausgabefach; flach (Handy) stehen Anzeige und Fach nebeneinander. */
function machine(v: View, r: Rect, s: DrinkState): void {
  const g = v.g;
  const th = v.th;
  const l = ledger(s.a, s.word);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 14);
  const body = g.createLinearGradient(r.x, 0, r.x + r.w, 0);
  body.addColorStop(0, withAlpha(th.series[0]!, th.dark ? 0.42 : 0.3));
  body.addColorStop(0.3, withAlpha(th.series[0]!, th.dark ? 0.3 : 0.16));
  body.addColorStop(1, withAlpha(th.series[0]!, th.dark ? 0.5 : 0.42));
  g.fillStyle = body;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.35);
  g.lineWidth = 1.5;
  g.stroke();
  // Anzeige
  const flat = r.h < 120;
  const dh = flat ? r.h - 20 : Math.min(44, r.h * 0.2);
  const dw = flat ? r.w * 0.42 : r.w - 20;
  roundRect(g, r.x + 10, r.y + 10, dw, dh, 7);
  g.fillStyle = th.bg;
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.3);
  g.stroke();
  g.restore();
  const veiled = s.hidden && !!s.word;
  const credit = veiled ? '?' : money(l.credit, v.fmt);
  if (flat) {
    text(v, v.tr('gCredit'), r.x + 10 + dw / 2, r.y + 25, { size: 12, align: 'center', color: th.muted });
    text(v, credit, r.x + 10 + dw / 2, r.y + r.h - 22, { size: 20, weight: 700, mono: true, align: 'center' });
  } else {
    text(v, v.tr('gCredit'), r.x + 18, r.y + 10 + dh / 2, { size: 12, base: 'middle', color: th.muted });
    text(v, credit, r.x + r.w - 18, r.y + 11 + dh / 2, { size: Math.min(21, dh * 0.55), weight: 700, mono: true, align: 'right', base: 'middle' });
  }

  const trayH = flat ? r.h - 20 : Math.max(46, r.h * 0.26);
  if (!flat) drawTile(v, { x: r.x + 10, y: r.y + dh + 18, w: r.w - 20, h: r.h - dh - trayH - 34 }, 'automat');
  // Ausgabefach
  const tray: Rect = flat ? { x: r.x + 18 + dw, y: r.y + 10, w: r.w - dw - 28, h: trayH } : { x: r.x + 10, y: r.y + r.h - trayH - 8, w: r.w - 20, h: trayH };
  g.save();
  roundRect(g, tray.x, tray.y, tray.w, tray.h, 8);
  g.fillStyle = th.bg;
  g.fill();
  g.fillStyle = withAlpha(th.text, th.dark ? 0.2 : 0.14);
  g.fill();
  g.clip();
  const out = s.word && !veiled ? l.last : null;
  const drop = (1 - s.t) * -trayH;
  if (out?.drink) drawTile(v, { x: tray.x + 6, y: tray.y + 4 + drop, w: Math.min(56, tray.w * 0.3), h: trayH - 8 }, 'flasche');
  if (out?.change) {
    let rest = out.change;
    let x = tray.x + tray.w - 20;
    for (const c of [200, 100, 50])
      while (rest >= c) {
        coin(v, x, tray.y + tray.h - 17 + drop, 15, money(c, v.fmt));
        rest -= c;
        x -= 33;
      }
  }
  g.restore();
  if (!out) text(v, s.word ? `${v.tr('gOut')}: ${veiled ? '?' : EPS}` : v.tr('gOut'), tray.x + tray.w / 2, tray.y + tray.h / 2 + 1, { size: 13, align: 'center', base: 'middle', color: th.muted });
}

function coinButtons(v: View, x: number, y: number, w: number, labels: Labels): number {
  return buttonRow(
    v,
    x,
    y,
    w,
    labels.inputs.map((label, i) => ({ id: `coin${i}`, label, aria: i < 3 ? v.tr('gInsert', { c: label }) : v.tr('gCancelAria') })),
    110,
  );
}

/** Höhe der Tafelzeile des aktuellen Zustands. */
const ROW_H = 24 + 38;

/** Diagramm (beschriftet ist der letzte Übergang) und darunter die Tafelzeile des Zustands. */
function diagram(v: View, r: Rect, s: DrinkState, labels: Labels): void {
  const run = runMealy(s.a.m, s.word);
  // Verdeckt: weder Zustand noch Übergang markieren, darunter steht die Startzeile
  const veiled = s.hidden && !!s.word;
  const now = veiled ? null : run.path[run.path.length - 1]!;
  const active = s.word && !veiled ? { from: run.path[run.path.length - 2]!, sym: DRINK_KEYS.indexOf(s.word[s.word.length - 1]!) } : null;
  drawGraph(v, { ...r, h: r.h - ROW_H - 4 }, s.a.m, labels, { current: now, active, onlyActive: true, inset: Math.min(70, r.w * 0.14) });
  drawTable(v, r.x, r.y + r.h - ROW_H, r.w, s.a.m, labels, { only: now ?? 0, current: now, rowH: 38 });
}

/** Kassenbuch als Gleichung; gibt die Höhe zurück. */
function account(v: View, x: number, y: number, w: number, s: DrinkState, h = 50): number {
  const l = ledger(s.a, s.word);
  const parts: [string, string][] = [
    [v.tr('gPaid'), money(l.paid, v.fmt)],
    [v.tr('gDrinks', { n: l.drinks }), money(l.drinks * s.a.price, v.fmt)],
    [v.tr('gChange'), money(l.change, v.fmt)],
    [v.tr('gCredit'), money(l.credit, v.fmt)],
  ];
  const signs = ['=', '+', '+'];
  panel(v, { x, y, w, h });
  const slot = w / 4;
  parts.forEach(([name, value], i) => {
    const cx = x + (i + 0.5) * slot;
    text(v, name, cx, y + h * 0.36, { size: 11.5, align: 'center', color: v.th.muted, maxWidth: slot - 10 });
    text(v, s.hidden ? '?' : value, cx, y + h - 9, { size: 15, weight: 700, align: 'center', mono: true, maxWidth: slot - 12 });
    if (i < 3) text(v, signs[i]!, x + (i + 1) * slot, y + h - 9, { size: 15, weight: 700, align: 'center', color: v.th.series[2]! });
  });
  return h;
}

function memory(v: View, r: Rect, s: DrinkState): void {
  const m = memoryText(v, s.a, s.word);
  panel(v, r, v.th.series[4]!);
  const x = r.x + 10;
  const w = r.w - 20;
  let y = r.y + 7;
  text(v, v.tr('gMemory'), x, y + 12, { size: 12.5, weight: 700, color: v.th.series[4]! });
  y += 18;
  if (s.hidden) return void paragraph(v, v.tr('gHidden'), x, y, w, { size: 12.5 });
  const lines = Math.max(2, Math.floor((r.h - 28) / 36));
  y += paragraph(v, m.ways, x, y, w, { size: 12.5, maxLines: lines }) + 4;
  paragraph(v, m.arrows, x, y, w, { size: 12.5, maxLines: Math.max(2, Math.floor((r.y + r.h - y) / 17)) });
}

export function drawDrink(v: View, r: Rect, s: DrinkState): void {
  const pad = 8;
  const x = r.x + pad;
  const w = r.w - 2 * pad;
  const labels = drinkLabels(s.a, v.lang, v.fmt);
  const msg = drinkText(v, s.a, s.word, s.hidden);
  const tone = ledger(s.a, s.word).last?.drink && s.word && !s.hidden ? 'ok' : 'plain';

  const flying = (to: { x: number; y: number }) => {
    const i = DRINK_KEYS.indexOf(s.word[s.word.length - 1] ?? '');
    if (s.t >= 1 || i < 0 || i > 2) return;
    coin(v, to.x, to.y - 36 * (1 - s.t), 15, labels.inputs[i]!);
  };

  if (v.compact) {
    let y = r.y + 6;
    machine(v, { x, y, w, h: 76 }, s);
    flying({ x: x + w * 0.72, y: y + 60 });
    y += 82;
    y += coinButtons(v, x, y, w, labels) + 6;
    y += banner(v, x, y, w, msg, tone, 42) + 6;
    const bottom = r.y + r.h - 6;
    const gh = Math.max(196, bottom - y - 40 - 122 - 12);
    diagram(v, { x, y, w, h: gh }, s, labels);
    y += gh + 6;
    y += account(v, x, y, w, s, 40) + 6;
    memory(v, { x, y, w, h: bottom - y }, s);
    return;
  }

  const side = 222;
  const gx = x + side + 12;
  const gw = w - side - 12;
  let y = r.y + pad;
  text(v, v.tr('gTitle', { p: money(s.a.price, v.fmt) }), x, y + 14, { size: 15.5, weight: 700, maxWidth: side });
  y += 22;
  const mh = r.h - 2 * pad - 22 - 40;
  machine(v, { x, y, w: side, h: mh }, s);
  flying({ x: x + side / 2, y: y + 66 });
  coinButtons(v, x, y + mh + 6, side, { ...labels, inputs: labels.inputs.map((c, i) => (i === 3 && measure(v, c, 14, 600) > 50 ? '↩' : c)) });

  let gy = r.y + pad;
  gy += banner(v, gx, gy, gw, msg, tone, 36) + 6;
  const bottom = r.y + r.h - pad;
  const cardH = 112;
  const gh = bottom - gy - 50 - cardH - 12;
  diagram(v, { x: gx, y: gy, w: gw, h: gh }, s, labels);
  gy += gh + 6;
  gy += account(v, gx, gy, gw, s) + 6;
  const tw = 104;
  memory(v, { x: gx, y: gy, w: gw - tw - 6, h: bottom - gy }, s);
  drawTile(v, { x: gx + gw - tw, y: gy, w: tw, h: (bottom - gy - 6) / 2 }, 'muenzen');
  drawTile(v, { x: gx + gw - tw, y: gy + (bottom - gy + 6) / 2, w: tw, h: (bottom - gy - 6) / 2 }, 'rueckgabe');
}
