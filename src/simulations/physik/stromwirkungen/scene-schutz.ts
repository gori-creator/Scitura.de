/** Ansicht „Schutz“: Gehäuseschluss, Überlast oder beide Leiter berührt – was merken Sicherung und FI? */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, coldColor, cover, foot, hotColor, layout, line, nf, segment, table, tag, text, warnColor, okColor, type Params, type View } from './common';
import { BREAKER, faultOutcome, RCD_LIMIT, supplyCurrents, type Currents, type Fault } from './model';
import { earthSign, flow, ground, person, wire, type Pt } from './parts';

export interface ProtectState {
  c: Currents;
  /** Ist (mindestens) ein Schalter gefallen? */
  off: boolean;
  touching: boolean;
}

export function protectState(p: Params, touched: boolean): ProtectState {
  const fall = p.fall as Fault;
  const touching = touched && (fall === 'beide' || (fall === 'defekt' && p.fehl));
  const c = supplyCurrents(fall, p.pe, p.fi, p.fehl, touching);
  return { c, off: c.breaker || c.rcd, touching };
}

function switchBox(v: View, x: number, y: number, w: number, label: string, tripped: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, x, y, w, 24, 5);
  g.fillStyle = v.th.bg;
  g.fill();
  g.fillStyle = withAlpha(tripped ? hotColor(v) : okColor(v), 0.2);
  g.fill();
  g.strokeStyle = tripped ? hotColor(v) : v.th.text;
  g.lineWidth = tripped ? 2.2 : 1.4;
  g.stroke();
  g.restore();
  line(v, label, x + 4, y + 16, w - 8, { size: 12, weight: 700 });
}

function scene(v: View, r: Rect, p: Params, s: ProtectState): void {
  const g = v.g;
  const th = v.th;
  const fall = p.fall as Fault;
  cover(v, 'utilityRoom', r);
  const floor = r.y + r.h - 12;
  const gh = Math.min(r.h * 0.56, r.w * 0.26, 150);
  const gw = gh * 0.82;
  const gx = r.x + r.w * (v.compact ? 0.44 : 0.46);
  const gy = floor - gh;
  const hot = fall === 'defekt' && p.fehl && !p.pe && !s.off;
  const washer = v.image('washer');
  if (washer && washer.naturalWidth) {
    g.save();
    drawImageFit(g, washer, { x: gx, y: gy, w: gw, h: gh });
    g.restore();
  } else box(v, { x: gx, y: gy, w: gw, h: gh }, { fill: th.bg, stroke: th.text });
  if (hot) box(v, { x: gx, y: gy, w: gw, h: gh }, { fill: withAlpha(warnColor(v), 0.3), stroke: warnColor(v), width: 2.5 });
  const lx = r.x + 6;
  const boxW = v.compact ? 50 : 70;
  const yL = gy + 10;
  const yN = gy + 36;
  const yP = gy + 62;
  const x0 = lx + 30;
  wire(v, [[x0, yL], [gx + 4, yL]], '#8a5a2b', 3.5);
  wire(v, [[x0, yN], [gx + 4, yN]], coldColor(v), 3.5);
  if (p.pe) {
    wire(v, [[x0, yP], [gx + 4, yP]], okColor(v), 3.5);
    wire(v, [[x0, yP], [x0, yP], [x0, floor - 14]], okColor(v), 3.5);
    earthSign(v, x0, floor - 8, okColor(v));
  }
  tag(v, 'L', lx + 10, yL, '#8a5a2b');
  tag(v, 'N', lx + 10, yN, coldColor(v));
  if (p.pe) tag(v, 'PE', lx + 12, yP, okColor(v));
  if (!s.off) {
    flow(v, [[x0, yL], [gx + 4, yL]], 40, '#8a5a2b', 30, 3);
    flow(v, [[gx + 4, yN], [x0, yN]], 40, coldColor(v), 30, 3);
  }
  // Schalter im Kasten: Sicherung in L, FI um L und N
  switchBox(v, x0 + 8, yL - 12, boxW, `${BREAKER}\u00a0A`, s.c.breaker);
  if (p.fi) switchBox(v, x0 + 14 + boxW, yL - 12, boxW - 14, 'FI', s.c.rcd);
  if (fall === 'defekt' && p.fehl) {
    wire(v, [[gx + 4, yL], [gx + 20, yL + 14], [gx + 14, yL + 18], [gx + 30, yL + 32]], warnColor(v), 3);
    tag(v, v.tr('fault'), gx + gw * (s.touching && v.compact ? 0.05 : 0.5), gy + gh * 0.55, warnColor(v), r);
  }
  if (fall === 'ueberlast') {
    const sw = Math.min(r.x + r.w - (gx + gw) - 10, 190);
    drawStripPhoto(v, { x: gx + gw + 6, y: gy + 6, w: sw, h: gh * 0.55 });
    tag(v, v.tr('overloadTag'), gx + gw + 6 + sw / 2, gy + gh * 0.75, hotColor(v), r);
  }
  tag(v, v.tr('casing'), gx + gw * (s.touching && v.compact ? 0.15 : 0.5), gy - 13, th.text, r);
  ground(v, r.x + 4, r.x + r.w - 4, floor);
  if (fall !== 'ueberlast') {
    const ph = Math.min(r.h - 36, gh * 1.75);
    if (fall === 'beide') {
      // Isoliermatte: kein Weg zur Erde
      g.save();
      g.fillStyle = withAlpha(th.text, 0.65);
      roundRect(g, gx + gw + 18, floor - 5, 70, 7, 3);
      g.fill();
      g.restore();
    }
    const px = s.touching ? gx + gw - 4 : gx + gw + Math.min(60, r.w * 0.1);
    const who = person(v, 'stand', px + (s.touching ? ph * 0.04 : ph * 0.1), floor - (fall === 'beide' ? 5 : 0), ph, v.tr('body'));
    if (s.touching && s.c.bodyMA > 0) {
      const col = s.off ? warnColor(v) : hotColor(v);
      const path: Pt[] = fall === 'beide' ? [who.hand, who.shoulder, who.hip] : [who.hand, who.shoulder, who.hip, who.foot];
      wire(v, path, col, 3, [6, 4]);
      if (!s.off) flow(v, path, 40, col, 28, 3.5);
      tag(v, v.veiled ? '? mA' : `${nf(v, s.c.bodyMA, 0)}\u00a0mA`, who.hip[0] + 34, who.hip[1], col, r);
    }
  }
  const verdict = v.veiled ? '?' : s.c.breaker && s.c.rcd ? v.tr('bothOff') : s.c.breaker ? v.tr('breakerTrip') : s.c.rcd ? v.tr('rcdTrip') : s.touching ? v.tr('danger') : hot ? v.tr('live') : v.tr('nothing');
  tag(v, verdict, r.x + 6, r.y + 14, v.veiled ? th.muted : s.off || !(s.touching || hot) ? okColor(v) : hotColor(v), r, 'left');
}

function drawStripPhoto(v: View, r: Rect): void {
  const img = v.image('strip');
  if (img && img.naturalWidth) drawImageFit(v.g, img, r);
  else {
    box(v, r);
    text(v, v.tr('short_strip'), r.x + r.w / 2, r.y + r.h / 2 + 4, { align: 'center', size: 12 });
  }
}

/** Unterschied mit passender Einheit (mA, ab 1 A in A). */
export const diffText = (v: View, mA: number): string => (mA >= 1000 ? `${nf(v, mA / 1000, 0)}\u00a0A` : `${nf(v, mA, 0)}\u00a0mA`);

/** „Stromwaage“ des FI: Hinstrom und Rückstrom als Balken, dazu der Unterschied. */
function balance(v: View, r: Rect, s: ProtectState): void {
  box(v, r);
  const g = v.g;
  line(v, v.tr('balanceTitle'), r.x + 8, r.y + 18, r.w - 16, { size: 13, weight: 700 });
  const max = Math.max(3, s.c.L, s.c.N);
  const x = r.x + 30;
  const w = r.w - 40 - 78;
  const rows: [string, number, string][] = [
    ['L →', s.c.L, '#8a5a2b'],
    ['N ←', s.c.N, coldColor(v)],
  ];
  const h = Math.min(20, (r.h - 70) / 2);
  rows.forEach(([name, I, col], i) => {
    const y = r.y + 28 + i * (h + 8);
    text(v, name, r.x + 6, y + h / 2 + 4, { size: 12, weight: 700 });
    g.save();
    roundRect(g, x + 2, y, Math.max(2, (I / max) * w), h, 3);
    g.fillStyle = withAlpha(col, 0.85);
    g.fill();
    g.restore();
    text(v, `${v.veiled ? '?' : nf(v, I, I > 20 ? 0 : 3)}\u00a0A`, r.x + r.w - 6, y + h / 2 + 4, { size: 12.5, weight: 600, align: 'right' });
  });
  const y = r.y + 28 + 2 * (h + 8) + 14;
  const bad = s.c.diffMA >= RCD_LIMIT;
  line(v, v.tr('diff', { d: v.veiled ? '?\u00a0mA' : diffText(v, s.c.diffMA) }), r.x + 8, y, r.w - 16, { size: 13.5, weight: 700, color: v.veiled ? v.th.text : bad ? hotColor(v) : okColor(v) });
  if (r.y + r.h - y > 20) line(v, v.tr('diffLimit'), r.x + 8, y + 18, r.w - 16, { size: 12, color: v.th.muted });
  segment(v, r.x + 8, y - 16, r.x + r.w - 8, y - 16, withAlpha(v.th.text, 0.15), 1);
  if (s.c.diffMA > 0 && !v.veiled) arrow(v, x + 2 + (s.c.N / max) * w, r.y + 28 + 2 * h + 12, x + 2 + (s.c.L / max) * w, r.y + 28 + 2 * h + 12, hotColor(v), 2);
}

export function drawSchutz(v: View, r: Rect, p: Params, touched: boolean): void {
  const lay = layout(v, r, { a: v.compact ? 0.33 : 0.48, t: 130 });
  const s = protectState(p, touched);
  const fall = p.fall as Fault;
  scene(v, lay.a, p, s);
  balance(v, lay.b, s);
  const yes = (b: boolean) => (v.veiled ? '?' : v.tr(b ? 'yes' : 'no'));
  table(v, lay.t, {
    head: [v.tr('col_measure'), v.tr('col_reacts'), v.tr('col_here')],
    rows: [
      { cells: [v.tr('fuse'), v.tr('re_fuse'), yes(s.c.breaker)], active: s.c.breaker },
      { cells: ['FI', v.tr('re_rcd'), p.fi ? yes(s.c.rcd) : v.tr('notFitted')], active: s.c.rcd },
      { cells: [v.tr('pe'), v.tr('re_pe'), v.tr(!p.pe ? 'notFitted' : fall === 'defekt' && p.fehl ? 'yesShort' : 'idle')], active: p.pe && fall === 'defekt' && p.fehl },
    ],
  });
  let msg: string;
  let color = coldColor(v);
  const o = faultOutcome(p.pe, p.fi, s.touching);
  if (v.veiled) msg = v.tr('msg_protectTask');
  else if (fall === 'ueberlast') {
    msg = v.tr('msg_overload');
    color = warnColor(v);
  } else if (fall === 'beide') {
    msg = v.tr(s.touching ? 'msg_bothTouch' : 'msg_bothIdle');
    color = s.touching ? hotColor(v) : warnColor(v);
  } else if (!p.fehl) msg = v.tr('sOk');
  else if (p.pe) {
    msg = v.tr('sPe');
    color = okColor(v);
  } else if (!s.touching) {
    msg = v.tr('sWait');
    color = warnColor(v);
  } else {
    msg = v.tr(o.rcd ? 'sRcd' : 'sNoPe', { mA: nf(v, o.bodyMA, 0) });
    color = o.rcd ? warnColor(v) : hotColor(v);
  }
  foot(v, lay.foot, msg, ['fusebox', 'rcd', 'breaker', 'cartridge', 'earthplug'], color);
}
