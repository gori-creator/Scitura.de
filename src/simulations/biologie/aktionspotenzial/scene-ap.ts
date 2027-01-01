/** Ansicht „Aktionspotenzial“: Kurve und Kanäle zeigen denselben Augenblick. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chart, clipTo, curve, drawStraightMembrane, fit, fluidCard, frame, handle, label, measure, paragraph, type Axes, type PanelView } from '../../../sim-core/bio';
import { at, AXON_D, HH, kOpen, naGate, phaseAt, PHASES, phases, REST, share, single, START, T_AP, type PhaseId } from './model';
import { tag } from './scene-ruhe';
import { drawKChannel, drawNaChannel, drawPump, flow, ionColor, row, wrap1 } from './shapes';

export interface ApState {
  t: number;
  reiz: number;
  pump: boolean;
  setT: (t: number) => void;
}

export const phaseColor = (v: PanelView, p: PhaseId): string => (p === 'ruhe' ? v.th.muted : v.th.series[p === 'reiz' ? 3 : p === 'auf' ? 1 : p === 'ab' ? 0 : 4]!);

/** waagerechte Hilfslinie mit Beschriftung am rechten Rand */
export function level(v: PanelView, a: Axes, y: number, text: string, color: string): void {
  const g = v.g;
  g.save();
  g.strokeStyle = withAlpha(color, 0.8);
  g.lineWidth = 1.3;
  g.setLineDash([5, 4]);
  g.beginPath();
  g.moveTo(a.left, a.Y(y));
  g.lineTo(a.right, a.Y(y));
  g.stroke();
  g.restore();
  label(v, text, a.right - 3, a.Y(y) - 8, { size: 12, align: 'right', color, halo: true });
}

/** Mikroelektrode senkrecht, Spitze bei (x, y), Länge len: Foto (gedreht) oder gezeichnet */
function electrode(v: PanelView, x: number, y: number, len: number): void {
  const g = v.g;
  const img = v.image('electrode');
  g.save();
  g.translate(x, y);
  if (img && img.width > 0) {
    // im Foto liegt die Spitze bei (69, 246) und die Achse 31° über der Waagerechten (Bild 512 × 256)
    const k = img.width / 512;
    const s = len / 425;
    g.rotate((-59 * Math.PI) / 180);
    g.scale(s / k, s / k);
    g.drawImage(img, -69 * k, -246 * k);
  } else {
    const w = Math.max(5, len * 0.045);
    g.beginPath();
    g.moveTo(0, 0);
    g.lineTo(-w, -len * 0.62);
    g.lineTo(w, -len * 0.62);
    g.closePath();
    g.fillStyle = withAlpha(v.th.series[0]!, 0.25);
    g.fill();
    g.strokeStyle = v.th.muted;
    g.lineWidth = 1.2;
    g.stroke();
    roundRect(g, -w * 1.7, -len, w * 3.4, len * 0.4, 3);
    g.fillStyle = v.th.muted;
    g.fill();
  }
  g.restore();
}

export function drawAp(v: PanelView, r: Rect, s: ApState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const run = single(s.reiz);
  const x = at(run, s.t);
  const ph = phaseAt(run, s.t);
  const st = phases(run);
  const c = v.hide ? v.th.series[4]! : phaseColor(v, ph);
  const w1 = f.narrow ? full : Math.round((full - gap) * 0.52);
  const top: Rect = { x: pad, y: pad, w: w1, h: f.narrow ? Math.round((H - 2 * gap) * 0.33) : Math.round((H - gap) * 0.62) };
  const mem: Rect = f.narrow ? { x: pad, y: top.y + top.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.29) } : { x: pad + w1 + gap, y: pad, w: full - gap - w1, h: Math.round((H - gap) * 0.62) };
  const info: Rect = f.narrow ? { x: pad, y: mem.y + mem.h + gap, w: full, h: r.h - pad - mem.y - mem.h - gap } : { x: pad, y: top.y + top.h + gap, w: full, h: H - top.h - gap };

  /* Kurve */
  const a = chart(v, top, { title: v.tr('apTitle'), short: v.tr('apShort'), accent: c, x1: T_AP, y0: -100, y1: 60, xTicks: [0, 2, 4, 6, 8], yTicks: [-80, -40, 0, 40], xLabel: v.tr('axMs'), yLabel: v.tr('axMv') });
  if (st && !v.hide) {
    const ends: Record<PhaseId, number> = { ruhe: st.reiz, reiz: st.auf, auf: st.ab, ab: st.nach, nach: T_AP };
    for (const p of PHASES) {
      if (p === 'ruhe') continue;
      g.fillStyle = withAlpha(phaseColor(v, p), v.th.dark ? 0.2 : 0.12);
      g.fillRect(a.X(st[p]), a.top, a.X(ends[p]) - a.X(st[p]), a.bottom - a.top);
    }
  }
  curve(v, a, T_AP, (t) => at(run, t).V, v.th.text, { width: 2.8 });
  // Reizmarke
  if (s.reiz > 0) {
    g.fillStyle = v.th.series[3]!;
    g.beginPath();
    g.moveTo(a.X(START), a.bottom - 14);
    g.lineTo(a.X(START) - 6, a.bottom - 2);
    g.lineTo(a.X(START) + 6, a.bottom - 2);
    g.closePath();
    g.fill();
    label(v, v.tr('stim'), a.X(START) + 10, a.bottom - 9, { size: 12, color: v.th.series[3], halo: true });
  }
  handle(v, a, s.t, x.V, c);
  v.grab('zeit', { x: a.left - 8, y: a.top - 8, w: a.right - a.left + 16, h: a.bottom - a.top + 28 }, (px) => s.setT(Math.max(0, Math.min(T_AP, a.invX(px)))));

  /* Membran */
  const my = mem.y + mem.h * 0.52;
  const th = f.narrow ? 36 : 50;
  const gate = naGate(x);
  const ko = Math.min(1, x.n ** 4 / 0.12);
  fluidCard(v, mem, () => {
    g.fillStyle = withAlpha(v.th.dark ? '#2b2330' : '#fdeee0', 0.85);
    g.fillRect(mem.x, my, mem.w, mem.h);
    const xs = [0.22, 0.52, 0.82].map((q) => mem.x + mem.w * q) as [number, number, number];
    const cw = f.narrow ? 40 : 50;
    drawStraightMembrane(g, v.th, mem.x, my, mem.x + mem.w, my, { thickness: th, time: v.still ? undefined : v.time, gaps: [{ at: xs[0] - mem.x, width: cw + 4 }, { at: xs[1] - mem.x, width: cw + 4 }, { at: xs[2] - mem.x, width: cw * 1.2 + 4 }] });
    drawNaChannel(v, xs[0], my, cw, th * 1.45, gate);
    drawKChannel(v, xs[1], my, cw, th * 1.45, kOpen(x) ? Math.max(0.45, ko) : 0);
    drawPump(v, xs[2], my, cw * 1.2, th * 1.6, s.pump ? (v.still ? 0.2 : wrap1(v.time * 0.2)) : null);
    if (gate === 'offen') flow(v, xs[0], my, th * 0.7, 'na', x.V < HH.eNa ? 1 : -1, Math.min(1, 0.35 + Math.abs(x.iNa) / 500), v.time * 0.9, 5.5);
    if (kOpen(x)) flow(v, xs[1], my, th * 0.7, 'k', -1, Math.min(1, 0.2 + x.iK / 700), v.time * 0.7, 5.5);
    // Messelektrode: Spitze im Zellinneren, von oben durch die Membran gestochen
    const ex = mem.x + mem.w * 0.37;
    const tipY = my + th / 2 + 14;
    const probe = tipY - mem.y - 8 >= 90;
    if (probe) electrode(v, ex, tipY, tipY - mem.y - 8);
    // Ladungen an der Membran (unter der Elektrode keine)
    for (const q of probe ? [0.06, 0.67, 0.95] : [0.06, 0.37, 0.67, 0.95])
      for (const up of [true, false]) {
        const plus = up === x.V < 0;
        const k = Math.min(1, 0.25 + Math.abs(x.V) / 60);
        g.globalAlpha = k;
        label(v, plus ? '+' : '−', mem.x + mem.w * q, my + (up ? -1 : 1) * (th / 2 + 10), { size: 20, weight: 750, align: 'center', color: plus ? v.th.series[1] : v.th.series[0] });
        g.globalAlpha = 1;
      }
    tag(v, v.tr('outside'), mem.x + 10, mem.y + 14);
    tag(v, v.tr(f.narrow ? 'insideS' : 'inside'), mem.x + 10, mem.y + mem.h - (f.narrow ? 32 : 34));
    label(v, `${v.fmt.num(x.V, 0)} mV`, mem.x + mem.w - 12, mem.y + 16, { size: 17, weight: 750, align: 'right', halo: true });
    const name = v.lang === 'de' ? 'Messelektrode' : 'electrode';
    if (probe && ex + 20 + measure(v, name, 12, 650) < mem.x + mem.w - 80) label(v, name, ex + 18, mem.y + 16, { size: 12, weight: 650, color: v.th.muted, halo: true });
    const names = [v.tr('chNa'), v.tr('chK'), v.tr('pumpS')];
    names.forEach((t, i) => label(v, t, xs[i]!, mem.y + mem.h - 13, { size: fit(v, t, 13, mem.w * 0.31, 650), weight: 650, align: 'center', color: i === 0 ? ionColor(v, 'na') : i === 1 ? ionColor(v, 'k') : s.pump ? v.th.series[4] : v.th.muted, halo: true }));
  });

  /* Erklärung */
  card(v, info, c);
  clipTo(v, info, () => {
    const colW = f.narrow ? info.w : info.w * 0.56;
    const col: Rect = { ...info, w: colW };
    const none = !st && s.reiz > 0;
    const title = v.hide ? v.tr('phAsk') : none && ph !== 'ruhe' ? v.tr('phNone') : v.tr(`ph_${ph}`);
    let y = cardTitle(v, col, title, c);
    // Phasen antippen
    if (st) {
      const n = PHASES.length;
      const bw = (colW - 2 * inner - (n - 1) * 5) / n;
      PHASES.forEach((p, i) => {
        const b: Rect = { x: info.x + inner + i * (bw + 5), y, w: bw, h: 24 };
        const on = !v.hide && p === ph;
        roundRect(g, b.x, b.y, b.w, b.h, 8);
        g.fillStyle = withAlpha(v.hide ? v.th.text : phaseColor(v, p), on ? 0.34 : 0.1);
        g.fill();
        if (on) {
          g.strokeStyle = phaseColor(v, p);
          g.lineWidth = 2;
          g.stroke();
        }
        label(v, v.hide ? String(i + 1) : f.narrow ? `${i + 1}` : v.tr(`pc_${p}`), b.x + b.w / 2, b.y + 12.5, { size: v.hide || f.narrow ? 13 : fit(v, v.tr(`pc_${p}`), 12.5, bw - 6, 650), weight: 650, align: 'center' });
        v.hit(`ph_${i}`, b, v.tr('goPhase', { p: v.tr(`ph_${p}`) }));
      });
      y += 32;
    }
    const text = v.hide ? v.tr('apAsk') : none && ph !== 'ruhe' ? v.tr('apNone') : v.tr(`pt_${ph}`);
    y += paragraph(v, text, info.x + inner, y, colW - 2 * inner, { size: 13.5, maxH: info.y + info.h - y - 6 }) + 8;
    const rx = f.narrow ? info.x + inner : info.x + colW + 4;
    const rw = f.narrow ? info.w - 2 * inner : info.w - colW - inner - 4;
    let ry = f.narrow ? y + 6 : info.y + 22;
    const step = f.narrow ? 20 : 24;
    const room = (n: number) => ry + n * step < info.y + info.h;
    const q = (t: string) => (v.hide ? '?' : t);
    if (room(0)) row(v, rx, ry, rw, ionColor(v, 'na'), v.tr('chNa'), q(v.tr(`gate_${gate}`)));
    ry += step;
    if (room(0)) row(v, rx, ry, rw, ionColor(v, 'k'), v.tr('chK'), q(v.tr(kOpen(x) ? 'gate_offen' : 'gate_zu')));
    ry += step;
    if (f.narrow) return;
    row(v, rx, ry, rw, ionColor(v, 'na'), v.tr('naIn'), q(`${v.fmt.num(share(x.na, REST.naI) * 100, 2)} %`));
    ry += step;
    row(v, rx, ry, rw, ionColor(v, 'k'), v.tr('kOut'), q(`${v.fmt.num(share(x.k, REST.kI) * 100, 3)} %`));
    ry += step - 6;
    paragraph(v, v.tr('shareNote', { d: AXON_D }), rx, ry, rw, { size: 12, color: v.th.muted, maxH: info.y + info.h - ry - 4, lineHeight: 15 });
  });
}
