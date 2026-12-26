/** Kleidung und Wind sowie der Versuch „Eiswürfel im Wolltuch“: Dämmen heißt bremsen, nicht wärmen. */
import { drawPersonPhoto, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { arrow, coldColor, cover, foot, hotColor, layout, nf, okColor, q, table, tag, text, wrap, type Chart, type Params, type View } from './common';
import { airTransfer, BODY_MAKES, bodyLoss, CLO, iceLeft, iceMeltHours } from './model';
import { drawTile } from './tiles';

export function bodyState(P: number, M: number): 'bCold' | 'bWarm' | 'bOk' {
  // Ohne Schwitzen gibt der Körper etwa 20 % seiner Wärme auch über den Atem ab
  return P > M * 1.15 ? 'bCold' : P < M * 0.6 ? 'bWarm' : 'bOk';
}

/** Gezeigte Stunde im Eisversuch: läuft mit 1 h je Sekunde und beginnt nach 8 h neu. */
export const iceHour = (t: number): number => (t % 9 > 8 ? 8 : t % 9);

function person(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const P = bodyLoss(p.kclo, p.kta, p.kv);
  const M = BODY_MAKES[p.kakt as 'ruhe' | 'gehen'];
  const state = bodyState(P, M);
  const winter = cover(v, 'winter', r);
  const cx = r.x + r.w * 0.45;
  const s0 = Math.max(0.42, Math.min((r.h - 70) / 240, r.w / 260, 1.5));
  const headY = r.y + 10 + 22 * s0;
  if (winter) {
    g.save();
    g.beginPath();
    g.ellipse(cx, headY + 207 * s0, 29 * s0, 3 * s0, 0, 0, Math.PI * 2);
    g.fillStyle = 'rgba(32,36,44,0.24)';
    g.fill();
    g.restore();
  }
  const torso = (pad: number) => roundRect(g, cx - 30 * s0 - pad, headY + 26 * s0 - pad * 0.5, 60 * s0 + 2 * pad, 110 * s0 + pad, 18 * s0 + pad);
  const layersN = Math.round(p.kclo * 2);
  for (let i = layersN; i >= 1; i--) {
    torso(i * 5 * s0);
    g.fillStyle = withAlpha(v.th.series[i % 2 === 0 ? 0 : 3]!, 0.18 + 0.06 * i);
    g.fill();
  }
  const thermal = v.image('thermal');
  if (thermal) drawPersonPhoto(g, thermal, { x: cx, footY: headY + 207 * s0, h: 227 * s0, top: 25, bottom: 998, footX: 256, dpr: v.dpr, veil: v.th.dark ? withAlpha(v.th.bg, 0.2) : undefined });
  else drawTile(v, { x: cx - 60 * s0, y: headY - 20 * s0, w: 120 * s0, h: 227 * s0 }, 'thermal');
  const w = Math.max(1.5, Math.min(7, P / 60));
  const col = state === 'bCold' ? coldColor(v) : state === 'bWarm' ? hotColor(v) : okColor(v);
  const pulse = 0.5 + 0.5 * Math.sin(v.t * 3);
  for (const [dx, dy] of [
    [1, -0.5],
    [1, 0.3],
    [-1, -0.2],
    [-1, 0.5],
  ] as const) {
    const x0 = cx + dx * (36 * s0 + layersN * 5 * s0);
    const y0 = headY + 80 * s0 + dy * 50 * s0;
    arrow(v, x0, y0, x0 + dx * (26 + 10 * pulse) * s0, y0 + dy * 8, hotColor(v), w);
  }
  if (p.kv > 0) {
    g.save();
    g.strokeStyle = withAlpha(v.th.muted, 0.8);
    g.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) {
      const y = r.y + r.h * (0.14 + i * 0.12);
      const len = 16 + p.kv * 3;
      const x = r.x + 8 + ((v.t * (20 + p.kv * 12) + i * 47) % Math.max(40, cx - r.x - 70 * s0 - len));
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + len, y);
      g.stroke();
    }
    g.restore();
  }
  tag(v, `${nf(v, p.kta)}\u00a0°C`, r.x + r.w - 6, r.y + 16, v.th.text, r, 'right');
  const lines = wrap(v, v.tr(state), r.w - 40, 13, 700);
  const cardH = lines.length * 17 + 10;
  g.save();
  roundRect(g, r.x + 8, r.y + r.h - cardH - 4, r.w - 16, cardH, 8);
  g.fillStyle = withAlpha(v.th.bg, 0.93);
  g.fill();
  g.restore();
  lines.forEach((ln, i) => text(v, ln, r.x + 18, r.y + r.h - cardH + 12 + i * 17, { size: 13, weight: 700, color: col }));
}

function iceCube(v: View, cx: number, base: number, size: number, left: number, wrapped: boolean): void {
  const g = v.g;
  const k = size * Math.cbrt(Math.max(0, left));
  // Pfütze wächst mit dem geschmolzenen Anteil
  g.save();
  g.beginPath();
  g.ellipse(cx, base, size * (0.35 + 0.4 * (1 - left)), 7, 0, 0, Math.PI * 2);
  g.fillStyle = withAlpha(coldColor(v), 0.35);
  g.fill();
  g.restore();
  if (k > 6) drawTile(v, { x: cx - k / 2, y: base - k, w: k, h: k }, 'ice');
  if (wrapped) {
    g.save();
    roundRect(g, cx - size * 0.66, base - size * 1.12, size * 1.32, size * 1.14, size * 0.3);
    g.fillStyle = withAlpha(hotColor(v), 0.22);
    g.fill();
    g.setLineDash([3, 4]);
    g.strokeStyle = withAlpha(hotColor(v), 0.8);
    g.lineWidth = 2;
    g.stroke();
    g.restore();
  }
}

function iceScene(v: View, r: Rect, p: Params, hour: number): void {
  const size = Math.max(36, Math.min(r.w * 0.22, r.h - 72, 130));
  const base = r.y + r.h - 46;
  (
    [
      [0.27, 0],
      [0.73, p.wd / 100],
    ] as const
  ).forEach(([f, wool], i) => {
    const cx = r.x + r.w * f;
    const left = iceLeft(p.rt, wool, hour);
    iceCube(v, cx, base, size, left, i === 1 && p.wd > 0);
    text(v, v.tr(i === 0 ? 'ice_bare' : 'ice_wool'), cx, base + 22, { size: 13, weight: 700, align: 'center' });
    text(v, v.veiled ? '?' : v.tr('ice_left', { p: nf(v, left * 100) }), cx, base + 39, { size: 12.5, color: v.th.muted, align: 'center' });
    // Wärme fließt aus dem Zimmer in das Eis; unter dem Tuch langsamer
    if (p.rt > 0 && left > 0) arrow(v, cx - size * 0.9 - 14, base - size * 0.5, cx - size * 0.7, base - size * 0.5, hotColor(v), i === 1 && p.wd > 0 ? 2 : 5);
  });
  tag(v, `${v.tr('room_t')} ${nf(v, p.rt)}\u00a0°C`, r.x + 6, r.y + 14, v.th.text, r, 'left');
  tag(v, v.tr('ice_after', { h: nf(v, hour, 1) }), r.x + r.w - 6, r.y + 14, v.th.text, r, 'right');
}

export function drawKoerper(v: View, r: Rect, p: Params, chart: Chart): void {
  const lay = layout(v, r, { a: v.compact ? 0.36 : 0.5 });
  if (p.kw === 'eis') {
    const hour = iceHour(v.t);
    iceScene(v, lay.a, p, hour);
    const series = [
      { wool: 0, color: hotColor(v), label: v.tr('ice_bare') },
      { wool: p.wd / 100, color: okColor(v), label: v.tr('ice_wool') },
    ];
    chart(lay.b, { x: [0, 8], y: [0, 100], xLabel: v.tr('ax_h'), yLabel: v.tr('ax_left') }, (plot) => {
      if (v.veiled) return;
      for (const s of series) {
        plot.fn((h) => 100 * iceLeft(p.rt, s.wool, h), { color: s.color, width: 2.6, from: 0, to: 8 });
        plot.point(hour, 100 * iceLeft(p.rt, s.wool, hour), { color: s.color, radius: 5 });
      }
    });
    const thick = [...new Set([0, 0.5, 1, 2, p.wd])].sort((a, b) => a - b);
    table(v, lay.t, {
      head: [v.tr('col_wool'), v.tr('col_melt')],
      rows: thick.map((d) => {
        const h = iceMeltHours(p.rt, d / 100);
        return { cells: [`${nf(v, d, d % 1 ? 1 : 0)}\u00a0cm`, v.veiled ? '?' : Number.isFinite(h) ? `${nf(v, h, 1)}\u00a0h` : v.tr('never')], active: d === p.wd, color: okColor(v) };
      }),
    });
    foot(v, lay.foot, v.tr(p.rt <= 0 ? 'msg_ice_cold' : 'msg_ice'), ['ice', 'blanket', 'bottle']);
    return;
  }
  person(v, lay.a, p);
  const M = BODY_MAKES[p.kakt as 'ruhe' | 'gehen'];
  const top = Math.max(300, Math.min(800, bodyLoss(0, p.kta, p.kv) * 1.05));
  chart(lay.b, { x: [0, 3], y: [0, top], xLabel: v.tr('ax_clo'), yLabel: v.tr('ax_P') }, (plot) => {
    plot.hline(M, { color: okColor(v), dash: [5, 4], width: 1.5 });
    if (v.veiled) return;
    plot.fn((c) => bodyLoss(c, p.kta, p.kv), { color: coldColor(v), width: 2.5, from: 0, to: 3 });
    plot.point(p.kclo, bodyLoss(p.kclo, p.kta, p.kv), { color: coldColor(v), radius: 6 });
  });
  const clos = [...new Set([0, 0.5, 1, 2, 3, p.kclo])].sort((a, b) => a - b);
  table(v, lay.t, {
    head: [v.tr('col_cloth'), v.tr('col_loss')],
    rows: clos.map((c) => ({ cells: [`${nf(v, c, c % 1 ? 1 : 0)}\u00a0clo`, q(v, bodyLoss(c, p.kta, p.kv), 'W')], active: c === p.kclo })),
  });
  const rc = p.kclo * CLO;
  const ra = 1 / airTransfer(p.kv);
  foot(v, lay.foot, v.tr('msg_body', { c: v.veiled ? '?' : nf(v, (rc / (rc + ra)) * 100), m: nf(v, M) }), ['sweater', 'cap', 'penguin']);
}
