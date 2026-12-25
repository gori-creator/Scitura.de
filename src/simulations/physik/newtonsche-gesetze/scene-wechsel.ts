/** Ansicht 3: Wechselwirkung – Wagen, Rollbretter, Gleichgewicht gegen Wechselwirkungspaare. */
import { drawPersonPhoto, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, box, chips, ground, layout, q, tag, text, values, type Message, type Row, type View } from './common';
import { BOARD_PUSH, G, pushOff, restingForces, towing, TRACTOR, TRAILER } from './model';
import { duration, PUSH, type Run, type Settings } from './run';
import { cart } from './scene-grund';
import { drawTile, foot, type ImageKey } from './tiles';

export const WECHSEL_TOPICS = ['wagen', 'board', 'paare'] as const;
export const PAIR_IDS = ['apfel', 'lampe', 'gespann'] as const;

/** Einstellungen, die nur diese Ansicht braucht. */
export interface PairSettings extends Settings {
  wp: string;
  wm: boolean;
  pv: string;
  ks: string;
  pk: number;
  hf: number;
  hr: number;
}

export function wechselMessage(v: View, p: PairSettings): Message {
  if (p.wv === 'wagen') return { tone: 'info', text: v.tr('mCarts') };
  if (p.wv === 'board') {
    if (p.wm) return { tone: 'no', text: v.tr('mHeavyMyth') };
    return { tone: 'ok', text: v.tr(`mBoard_${p.wp}`) };
  }
  if (p.pv === 'gespann') return { tone: p.ks === 'gg' ? 'info' : 'ok', text: v.tr(p.hf > p.hr ? 'mTow' : 'mTowStill') };
  return { tone: p.ks === 'gg' ? 'info' : 'ok', text: v.tr(p.ks === 'gg' ? 'mBalance' : 'mPairs') };
}

export function drawWechsel(v: View, r: Rect, p: PairSettings, s: Run): Rect | null {
  const head = chips(v, r.x + 8, r.y + 4, r.w - 16, WECHSEL_TOPICS.map((id) => ({ id: `wv-${id}`, label: v.tr(`wv_${id}`), active: p.wv === id })));
  if (p.wv === 'paare') {
    drawPairs(v, { x: r.x, y: r.y + head + 8, w: r.w, h: r.h - head - 8 }, p);
    return null;
  }
  const L = layout(v, r, head);
  v.g.save();
  roundRect(v.g, L.a.x, L.a.y, L.a.w, L.a.h, 9);
  v.g.clip();
  if (p.wv === 'wagen') drawCarts(v, L.a, p, s);
  else drawBoards(v, L.a, p, s);
  v.g.restore();
  values(v, L.t, p.wv === 'wagen' ? cartRows(v, p, s) : boardRows(v, p, s));
  const keys: ImageKey[] = p.wv === 'wagen' ? ['boot', 'start', 'fussball', 'rollbrett'] : ['rollbrett', 'rollstuhl', 'boot', 'fussball'];
  foot(v, L.foot, wechselMessage(v, p), keys);
  return L.b;
}

function cartRows(v: View, p: Settings, s: Run): Row[] {
  const th = v.th;
  const e = pushOff(p.m1, p.m2, p.F, PUSH);
  return [
    { label: v.tr('rF1'), value: `−${v.fmt.num(p.F, 0)}\u00A0N`, color: th.series[0] },
    { label: v.tr('rF2'), value: `+${v.fmt.num(p.F, 0)}\u00A0N`, color: th.series[2] },
    { label: v.tr('rA1'), value: q(v, -p.F / p.m1, 'm/s²', 1) },
    { label: v.tr('rA2'), value: q(v, p.F / p.m2, 'm/s²', 1) },
    { label: v.tr('rV12'), value: `${q(v, e.v1, 'm/s')} · ${q(v, e.v2, 'm/s')}` },
    { label: v.tr('rTime'), value: q(v, s.t, 's') },
  ];
}

function drawCarts(v: View, r: Rect, p: Settings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.74;
  const cx = r.x + r.w / 2;
  const cw = Math.min(120, r.w * 0.22);
  const e = pushOff(p.m1, p.m2, p.F, PUSH);
  const maxDist = Math.max(Math.abs(e.v1), Math.abs(e.v2)) * duration(p);
  const size = (m: number) => 0.7 + 0.15 * m;
  const sx = Math.min(120, Math.max(1, (r.w / 2 - cw * 1.3 - 16) / maxDist));
  const x1 = cx - 6 + s.x * sx - cw * size(p.m1);
  const x2 = cx + 6 + s.x2 * sx;
  ground(v, r, gy);
  const a = cart(v, x1, gy, cw * size(p.m1));
  const b = cart(v, x2, gy, cw * size(p.m2));
  tag(v, r, `${v.fmt.num(p.m1, 1)}\u00A0kg`, x1 + (cw * size(p.m1)) / 2, a.top - 14, th.text);
  tag(v, r, `${v.fmt.num(p.m2, 1)}\u00A0kg`, x2 + (cw * size(p.m2)) / 2, b.top - 14, th.text);
  if (s.t < PUSH) {
    g.strokeStyle = th.text;
    g.lineWidth = 2;
    g.beginPath();
    const from = x1 + cw * size(p.m1);
    const yy = Math.max(a.mid, b.mid);
    g.moveTo(from, yy);
    for (let k = 1; k <= 6; k++) g.lineTo(from + ((x2 - from) * k) / 6, yy + (k % 2 ? -6 : 6));
    g.stroke();
    const len = 20 + 2.6 * p.F;
    const ay = Math.min(a.top, b.top) - 40;
    arrow(v, x1 + (cw * size(p.m1)) / 2, ay, -len, 0, th.series[0]!);
    arrow(v, x2 + (cw * size(p.m2)) / 2, ay, len, 0, th.series[2]!);
    tag(v, r, `F₁ = ${q(v, p.F, 'N', 0)}`, x1 + (cw * size(p.m1)) / 2 - len / 2, ay - 18, th.series[0]!);
    tag(v, r, `F₂ = ${q(v, p.F, 'N', 0)}`, x2 + (cw * size(p.m2)) / 2 + len / 2, ay - 18, th.series[2]!);
  }
}

function boardRows(v: View, p: PairSettings, s: Run): Row[] {
  const th = v.th;
  const e = pushOff(p.bm1, p.bm2, p.bf, BOARD_PUSH);
  const rows: Row[] = [
    { label: v.tr('rForceBoth'), value: q(v, p.bf, 'N', 0), strong: true },
    { label: v.tr('rA1'), value: q(v, -p.bf / p.bm1, 'm/s²'), color: th.series[0] },
    { label: v.tr('rA2'), value: q(v, p.bf / p.bm2, 'm/s²'), color: th.series[2] },
    { label: v.tr('rV12'), value: `${q(v, e.v1, 'm/s')} · ${q(v, e.v2, 'm/s')}` },
    { label: v.tr('rMomentum'), value: `${q(v, p.bm1 * e.v1, 'kg·m/s', 0)} · ${q(v, p.bm2 * e.v2, 'kg·m/s', 0)}` },
    { label: v.tr('rTime'), value: q(v, s.t, 's') },
  ];
  if (p.wm) rows.splice(1, 0, { label: v.tr('rGuess'), value: `${v.fmt.num((p.bf * p.bm1) / (p.bm1 + p.bm2) * 2, 0)} / ${v.fmt.num((p.bf * p.bm2) / (p.bm1 + p.bm2) * 2, 0)}\u00A0N`, color: th.series[1] });
  return rows;
}

function drawBoards(v: View, r: Rect, p: PairSettings, s: Run): void {
  const g = v.g;
  const th = v.th;
  const gy = r.y + r.h * 0.86;
  const cx = r.x + r.w / 2;
  const e = pushOff(p.bm1, p.bm2, p.bf, BOARD_PUSH);
  const bw = Math.min(100, r.w * 0.2);
  const far = Math.max(Math.abs(e.v1), Math.abs(e.v2)) * 2;
  const sx = Math.min(70, Math.max(1, (r.w / 2 - bw * 1.2) / Math.max(0.1, far)));
  ground(v, r, gy);
  const figure = (side: -1 | 1, mass: number, x: number, color: string) => {
    const mid = x;
    const bh = Math.min(16, bw * 0.16);
    const board = v.image('rollbrett');
    if (board) g.drawImage(board, mid - bw / 2, gy - bh * 2.2, bw, bh * 2.2);
    else {
      roundRect(g, mid - bw / 2, gy - bh - 8, bw, bh * 0.7, 4);
      g.fillStyle = color;
      g.fill();
      g.fillStyle = th.text;
      for (const wx of [-0.3, 0.3]) {
        g.beginPath();
        g.arc(mid + bw * wx, gy - 5, 5, 0, Math.PI * 2);
        g.fill();
      }
    }
    // Größe der Person (Foto) bzw. der Kiste (Ersatz) wächst mit der Masse
    const h = r.h * (0.34 + 0.22 * (mass / 100));
    const foot = gy - bh * 1.5;
    const person = v.image('person');
    if (person) drawPersonPhoto(g, person, { x: mid, footY: foot, h, top: 25, bottom: 990, footX: 190, dpr: v.dpr, veil: th.dark ? withAlpha(th.bg, 0.25) : undefined });
    else {
      const side2 = h * 0.45;
      const crate = v.image('crate');
      if (crate) g.drawImage(crate, mid - side2 / 2, foot - side2, side2, side2);
      else {
        roundRect(g, mid - side2 / 2, foot - side2, side2, side2, 4);
        g.fillStyle = withAlpha(color, 0.6);
        g.fill();
      }
    }
    tag(v, r, `${v.fmt.num(mass, 0)}\u00A0kg`, mid, gy + 12, th.text);
    const top = foot - h * 0.55;
    if (s.t < BOARD_PUSH) {
      const len = 26 + p.bf * 0.55;
      arrow(v, mid + side * bw * 0.35, top, side * len, 0, color);
      tag(v, r, `${q(v, p.bf, 'N', 0)}`, mid + side * (bw * 0.35 + len / 2), top - 18, color);
      if (p.wm) {
        const guess = (p.bf * mass * 2) / (p.bm1 + p.bm2);
        g.setLineDash([5, 4]);
        arrow(v, mid + side * bw * 0.35, top + 20, side * (26 + guess * 0.55), 0, withAlpha(th.series[1]!, 0.8), 3);
        g.setLineDash([]);
        tag(v, r, `${v.tr('guess')} ${q(v, guess, 'N', 0)}`, mid + side * (bw * 0.35 + 50), top + 38, th.series[1]!);
      }
    }
  };
  figure(-1, p.bm1, cx - bw * 0.62 + s.x * sx, th.series[0]!);
  figure(1, p.bm2, cx + bw * 0.62 + s.x2 * sx, th.series[2]!);
  const who = p.wp === 'beide' ? v.tr('who_beide') : v.tr(p.wp === 'a' ? 'who_a' : 'who_b');
  tag(v, r, who, cx, r.y + 14, th.text);
}

/* ---------------- Gleichgewicht gegen Wechselwirkung ---------------- */

interface Body {
  name: string;
  /** Foto (Apfel, Lampe) oder gezeichnetes Sinnbild. */
  key: 'apfel' | 'lampe' | Icon;
  /** Kräfte auf diesen Körper: Richtung (+1 = nach oben bzw. vorwärts), Betrag, Ursache, Farbe. */
  forces: { dir: 1 | -1; value: number; from: string; color: string; faded: boolean }[];
}

function bodiesFor(v: View, p: PairSettings): { bodies: Body[]; horizontal: boolean } {
  const th = v.th;
  const gg = p.ks === 'gg';
  if (p.pv === 'gespann') {
    const H = p.hf * 1000;
    const R = p.hr * 1000;
    const t = towing(TRACTOR, TRAILER, H, R);
    const [a, b, c] = [th.series[2]!, th.series[4]!, th.series[3]!];
    // Gleichgewichtsansicht: die äußeren Kräfte auf das ganze Gespann
    return {
      horizontal: true,
      bodies: [
        {
          name: v.tr('bTractor'),
          key: 'tractor',
          forces: [
            { dir: 1, value: Math.max(H, 0), from: v.tr('fGround'), color: a, faded: false },
            { dir: -1, value: t.S, from: v.tr('fTrailer'), color: b, faded: gg },
          ],
        },
        {
          name: v.tr('bTrailer'),
          key: 'trailer',
          forces: [
            { dir: 1, value: t.S, from: v.tr('fTractor'), color: b, faded: gg },
            { dir: -1, value: Math.min(R, H), from: v.tr('fRoll'), color: c, faded: false },
          ],
        },
      ],
    };
  }
  const f = restingForces(p.pk);
  const lamp = p.pv === 'lampe';
  const [earth, hold] = [th.series[1]!, th.series[2]!];
  return {
    horizontal: false,
    bodies: [
      {
        name: v.tr(lamp ? 'bLamp' : 'bApple'),
        key: lamp ? 'lampe' : 'apfel',
        forces: [
          { dir: 1, value: f.support, from: v.tr(lamp ? 'fCord' : 'fTable'), color: hold, faded: false },
          { dir: -1, value: f.weight, from: v.tr('fEarth'), color: earth, faded: false },
        ],
      },
      {
        name: v.tr(lamp ? 'bCord' : 'bTable'),
        key: lamp ? 'ceiling' : 'table',
        forces: [{ dir: -1, value: f.onSupport, from: v.tr(lamp ? 'fByLamp' : 'fByApple'), color: hold, faded: gg }],
      },
      {
        name: v.tr('bEarth'),
        key: 'earth',
        forces: [{ dir: 1, value: f.onEarth, from: v.tr(lamp ? 'fByLamp' : 'fByApple'), color: earth, faded: gg }],
      },
    ],
  };
}

type Icon = 'table' | 'ceiling' | 'earth' | 'tractor' | 'trailer';

/** Schlichtes Sinnbild eines Körpers (Tisch, Decke, Erde, Traktor, Anhänger). */
function drawIcon(v: View, r: Rect, icon: Icon): void {
  const g = v.g;
  const th = v.th;
  const u = r.w / 100;
  const at = (x: number, y: number): [number, number] => [r.x + x * u, r.y + y * u];
  const bar = (x: number, y: number, w: number, h: number, color: string) => {
    g.fillStyle = color;
    g.fillRect(...at(x, y), w * u, h * u);
  };
  const disc = (x: number, y: number, rad: number, color: string) => {
    g.beginPath();
    g.arc(...at(x, y), rad * u, 0, 2 * Math.PI);
    g.fillStyle = color;
    g.fill();
  };
  g.save();
  const ink = withAlpha(th.text, 0.7);
  if (icon === 'table') {
    bar(6, 34, 88, 12, ink);
    bar(16, 46, 8, 46, ink);
    bar(76, 46, 8, 46, ink);
  } else if (icon === 'ceiling') {
    bar(6, 22, 88, 12, ink);
    for (let x = 12; x < 90; x += 14) {
      g.strokeStyle = ink;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(...at(x, 22));
      g.lineTo(...at(x + 10, 10));
      g.stroke();
    }
    bar(48, 34, 4, 48, ink);
  } else if (icon === 'earth') {
    disc(50, 50, 44, withAlpha(th.series[0]!, 0.55));
    disc(36, 36, 15, withAlpha(th.series[2]!, 0.75));
    disc(62, 62, 19, withAlpha(th.series[2]!, 0.75));
  } else if (icon === 'tractor') {
    bar(20, 34, 34, 30, withAlpha(th.series[2]!, 0.8));
    bar(52, 48, 38, 16, withAlpha(th.series[2]!, 0.8));
    disc(32, 68, 22, ink);
    disc(78, 74, 14, ink);
  } else {
    bar(10, 36, 72, 28, withAlpha(th.series[4]!, 0.8));
    bar(82, 56, 16, 5, ink);
    disc(46, 72, 15, ink);
  }
  g.restore();
}

/** Jeder Körper bekommt ein eigenes Feld („freigeschnitten“); Paare haben dieselbe Farbe. */
function drawPairs(v: View, r: Rect, p: PairSettings): void {
  const th = v.th;
  const x = r.x + 8;
  const w = r.w - 16;
  const ids = chips(v, x, r.y, w, PAIR_IDS.map((id) => ({ id: `pv-${id}`, label: v.tr(`pv_${id}`), active: p.pv === id })), 30);
  const kinds = chips(v, x, r.y + ids + 4, w, (['gg', 'ww'] as const).map((id) => ({ id: `ks-${id}`, label: v.tr(`ks_${id}`), active: p.ks === id })), 30);
  const top = r.y + ids + kinds + 12;
  const { bodies, horizontal } = bodiesFor(v, p);
  const bottomH = v.compact ? Math.min(210, r.h * 0.3) : Math.min(170, r.h * 0.3);
  const area: Rect = { x, y: top, w, h: r.y + r.h - top - bottomH };
  const n = bodies.length;
  const stack = v.compact && horizontal;
  const max = Math.max(1, ...bodies.flatMap((b) => b.forces.map((f) => f.value)));
  bodies.forEach((b, i) => {
    const pw = stack ? area.w : (area.w - (n - 1) * 8) / n;
    const ph = stack ? (area.h - (n - 1) * 8) / n : area.h - 4;
    const panel: Rect = { x: area.x + (stack ? 0 : i * (pw + 8)), y: area.y + (stack ? i * (ph + 8) : 0), w: pw, h: ph };
    box(v, panel);
    text(v, b.name, panel.x + panel.w / 2, panel.y + 18, { size: 13, weight: 700, align: 'center' });
    const cx = panel.x + panel.w / 2;
    const cy = panel.y + panel.h * 0.52;
    const pic = Math.min(panel.w * (horizontal ? 0.4 : 0.66), panel.h * 0.24);
    const tile = { x: cx - pic / 2, y: cy - pic / 2, w: pic, h: pic };
    if (b.key === 'apfel' || b.key === 'lampe') drawTile(v, tile, b.key);
    else drawIcon(v, tile, b.key);
    // Im Aufgabenmodus nur der erste Körper: die Gegenkräfte sind gefragt
    (v.veiled && i > 0 ? [] : b.forces).forEach((f) => {
      const color = f.faded ? withAlpha(th.muted, 0.45) : f.color;
      const label = `${q(v, f.value >= 1000 ? f.value / 1000 : f.value, f.value >= 1000 ? 'kN' : 'N', 2)}`;
      if (horizontal) {
        const len = 14 + (f.value / max) * (panel.w * 0.3 - 14);
        const y = cy + (f.dir > 0 ? -1 : 1) * (pic / 2 + 14);
        arrow(v, cx, y, f.dir * len, 0, color);
        const lx = cx + f.dir * (len / 2);
        tag(v, panel, `${f.from}: ${label}`, lx, y + (f.dir > 0 ? -18 : 18), color);
      } else {
        const room = panel.h * 0.5 - pic / 2 - 72;
        const len = Math.max(12, room * (f.value / max));
        const y = cy - f.dir * (pic / 2 + 4);
        arrow(v, cx, y, 0, -f.dir * len, color);
        const ly = y - f.dir * (len + 26);
        text(v, f.from, cx, ly, { size: 12, color: f.faded ? th.muted : color, weight: 700, align: 'center' });
        text(v, label, cx, ly + 15, { size: 12, color: f.faded ? th.muted : color, weight: 700, align: 'center' });
      }
    });
  });
  // Zusammenfassung: Summe auf den ersten Körper bzw. Paare
  const by = area.y + area.h + 4;
  const rows: Row[] =
    p.pv === 'gespann'
      ? towRows(v, p)
      : p.ks === 'gg'
        ? [
            { label: v.tr('rOnBody', { b: bodies[0]!.name }), value: `+${q(v, restingForces(p.pk).support, 'N', 2)} − ${q(v, p.pk * G, 'N', 2)}` },
            { label: v.tr('rSum'), value: v.veiled ? '?' : `0\u00A0N`, strong: true },
          ]
        : [
            { label: v.tr('pairEarth', { b: bodies[0]!.name }), value: q(v, p.pk * G, 'N', 2), color: th.series[1] },
            { label: v.tr('pairHold', { b: bodies[0]!.name, s: bodies[1]!.name }), value: q(v, p.pk * G, 'N', 2), color: th.series[2] },
          ];
  const tw = v.compact ? w : w * 0.45;
  const th2 = values(v, { x, y: by, w: tw, h: v.compact ? bottomH * 0.38 : bottomH - 8 }, rows);
  const msg = wechselMessage(v, p);
  const footR: Rect = v.compact ? { x, y: by + th2 + 6, w, h: r.y + r.h - by - th2 - 10 } : { x: x + tw + 10, y: by, w: w - tw - 10, h: r.y + r.h - by - 4 };
  foot(v, footR, msg, p.pv === 'gespann' ? ['gespann', 'schubkarre'] : p.pv === 'lampe' ? ['lampe', 'kraftmesser'] : ['apfel', 'gedeck']);
}

function towRows(v: View, p: PairSettings): Row[] {
  const H = p.hf * 1000;
  const R = p.hr * 1000;
  const t = towing(TRACTOR, TRAILER, H, R);
  return [
    { label: v.tr('rOuter'), value: q(v, Math.max(0, H - R) / 1000, 'kN') },
    { label: v.tr('rTotalM'), value: `${TRACTOR + TRAILER}\u00A0kg` },
    { label: v.tr('rA'), value: q(v, t.a, 'm/s²'), strong: true },
    { label: v.tr('rBar'), value: q(v, t.S / 1000, 'kN') },
  ];
}
