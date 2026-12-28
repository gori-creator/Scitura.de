/** Ansicht „Ruhepotenzial“: Membran mit Ionen, offenen Kanälen und Pumpe; Spannung nach Goldman. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, clipTo, drawChannel, drawStraightMembrane, fit, fluidCard, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { goldman, nernst, REST } from './model';
import { drawIon, drawKChannel, drawPump, flow, ionColor, slider, type Ion, wrap1 } from './shapes';

export interface RestState {
  kA: number;
  naA: number;
  pna: number;
  set: (key: 'kA' | 'naA' | 'pna', x: number) => void;
}

function ions(v: PanelView, r: Rect, list: readonly (readonly [Ion, number])[], seed: number, size: number): void {
  const total = list.reduce((s, [, n]) => s + n, 0);
  if (!total) return;
  // Gitterplätze mit leichtem Zittern, damit sich nichts überdeckt
  const cols = Math.max(1, Math.round(Math.sqrt((total * 1.1 * r.w) / Math.max(1, r.h))));
  const rows = Math.max(1, Math.ceil((total * 1.1) / cols));
  const cells = cols * rows;
  // Schrittweite teilerfremd zur Zahl der Plätze: jeder Platz kommt genau einmal vor
  const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
  let step = Math.max(1, Math.round(cells * 0.618));
  while (gcd(step, cells) !== 1) step++;
  const all = list.flatMap(([ion, n]) => Array.from({ length: n }, () => ion));
  all.forEach((ion, i) => {
    const slot = (i * step + seed) % cells;
    const x = r.x + ((slot % cols) + 0.5) * (r.w / cols) + Math.sin(v.time * 1.7 + i * 2.1) * 3;
    const y = r.y + (Math.floor(slot / cols) + 0.5) * (r.h / rows) + Math.cos(v.time * 1.4 + i * 1.3) * 3;
    drawIon(v, x, y, size, ion);
  });
}

export function drawRest(v: PanelView, r: Rect, s: RestState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const V = goldman(s);
  const pic: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - gap) * 0.43) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.56), h: H };
  const info: Rect = f.narrow ? { x: pad, y: pic.y + pic.h + gap, w: full, h: H - pic.h - gap } : { x: pic.x + pic.w + gap, y: pad, w: full - gap - pic.w, h: H };
  const my = pic.y + pic.h * 0.5;
  const th = f.narrow ? 34 : 46;
  fluidCard(v, pic, () => {
    const inside = v.th.dark ? '#2b2330' : '#fdeee0';
    g.fillStyle = withAlpha(inside, 0.85);
    g.fillRect(pic.x, my, pic.w, pic.h / 2);
    const x1 = pic.x + pic.w * 0.2;
    const x2 = pic.x + pic.w * 0.42;
    const x3 = pic.x + pic.w * 0.62;
    const x4 = pic.x + pic.w * 0.84;
    const cw = f.narrow ? 30 : 38;
    const pw = f.narrow ? 46 : 58;
    drawStraightMembrane(g, v.th, pic.x, my, pic.x + pic.w, my, {
      thickness: th,
      time: v.still ? undefined : v.time,
      gaps: [
        { at: x1 - pic.x, width: cw + 4 },
        { at: x2 - pic.x, width: cw + 4 },
        { at: x3 - pic.x, width: cw + 4 },
        { at: x4 - pic.x, width: pw + 4 },
      ],
    });
    const ch = th * 1.5;
    drawKChannel(v, x1, my, cw, ch, 1);
    drawKChannel(v, x2, my, cw, ch, 1);
    const naC = mixColor(ionColor(v, 'na'), v.th.series[5]!, 0.35);
    // wenige offene Na⁺-Kanäle: Öffnung wächst mit der Durchlässigkeit
    drawChannel(g, v.th, x3, my, { width: cw, height: ch, open: Math.min(1, 0.22 + s.pna * 0.8), color: naC });
    drawPump(v, x4, my, pw, th * 1.7, v.still ? 0.2 : wrap1(v.time * 0.22));
    const t = v.time;
    const eK = nernst(s.kA, REST.kI);
    const eNa = nernst(s.naA, REST.naI);
    const out = Math.min(0.5, 0.18 + Math.abs(V - eK) / 120);
    flow(v, x1, my, th * 0.62, 'k', V >= eK ? -1 : 1, out, t * 0.35);
    flow(v, x2, my, th * 0.62, 'k', V >= eK ? -1 : 1, out, t * 0.35 + 0.4);
    flow(v, x3, my, th * 0.62, 'na', V <= eNa ? 1 : -1, Math.min(1, 0.17 + s.pna * 0.8), t * 0.3);
    // Ladungsüberschuss an der Membran
    if (!v.hide) {
      const n = Math.min(12, Math.round(Math.abs(V) / 8));
      for (let i = 0; i < n; i++) {
        const x = pic.x + ((i + 0.5) / n) * pic.w;
        if ([x1, x2, x3, x4].some((q) => Math.abs(q - x) < pw * 0.62)) continue;
        for (const up of [true, false]) {
          const plus = up === V < 0;
          label(v, plus ? '+' : '−', x, my + (up ? -1 : 1) * (th / 2 + 9), { size: 17, weight: 750, align: 'center', color: plus ? v.th.series[1] : v.th.series[0] });
        }
      }
    }
    // große negativ geladene Eiweiße innen
    for (const [fx, fy] of [[0.09, 0.74], [0.5, 0.78], [0.91, 0.72]] as const) {
      const x = pic.x + fx * pic.w;
      const y = my + fy * (pic.h / 2) - 8;
      g.fillStyle = withAlpha(bioColors(v.th).nucleus, 0.35);
      g.beginPath();
      g.ellipse(x, y, 17, 11, 0.3, 0, Math.PI * 2);
      g.fill();
      label(v, 'A⁻', x, y, { size: 12, weight: 700, align: 'center' });
    }
    const size = f.narrow ? 4.2 : 5.4;
    const off = th / 2 + 24;
    const hOut = my - off - pic.y - 26;
    ions(v, { x: pic.x + 8, y: pic.y + 26, w: pic.w - 16, h: hOut }, [['k', Math.max(1, Math.round(s.kA / 5))], ['na', Math.round(s.naA / 5)], ['cl', 22]], 11, size);
    ions(v, { x: pic.x + 8, y: my + off, w: pic.w - 16, h: pic.y + pic.h - my - off - 26 }, [['k', 28], ['na', 2], ['cl', 2]], 5, size);
    tag(v, v.tr('outside'), pic.x + 10, pic.y + 14);
    tag(v, v.tr('inside'), pic.x + 10, pic.y + pic.h - 13);
    label(v, v.tr('pump'), pic.x + pic.w - 10, pic.y + 14, { size: 12.5, weight: 650, align: 'right', color: v.th.series[4], halo: true });
    // Legende der Ionen
    let lx = pic.x + pic.w - 12;
    for (const [ion, text] of [['cl', 'Cl⁻'], ['na', 'Na⁺'], ['k', 'K⁺']] as const) {
      const w = label(v, text, lx, pic.y + pic.h - 13, { size: 13, weight: 650, align: 'right', halo: true });
      drawIon(v, lx - w - 10, pic.y + pic.h - 13, 6, ion);
      lx -= w + 28;
    }
  });
  const accent = v.th.series[4]!;
  card(v, info, accent);
  clipTo(v, info, () => {
    let y = cardTitle(v, info, v.tr('restTitle'), accent);
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    const big = v.hide ? '?' : `${v.fmt.num(V, 0)} mV`;
    label(v, v.tr('innerVs'), x, y + 12, { size: fit(v, v.tr('innerVs'), 13, w - 90), color: v.th.muted });
    label(v, big, x + w, y + 12, { size: 24, weight: 750, align: 'right', color: v.hide ? accent : undefined });
    y += 34;
    // Spannungsskala mit den Gleichgewichten von K⁺ und Na⁺
    const lo = -100;
    const hi = 80;
    const X = (q: number) => x + 6 + ((Math.max(lo, Math.min(hi, q)) - lo) / (hi - lo)) * (w - 12);
    const sy = y + 34;
    g.strokeStyle = v.th.axis;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(lo), sy);
    g.lineTo(X(hi), sy);
    g.stroke();
    for (let q = lo; q <= hi; q += 20) {
      g.lineWidth = q % 40 ? 1 : 1.6;
      g.beginPath();
      g.moveTo(X(q), sy - 4);
      g.lineTo(X(q), sy + 4);
      g.stroke();
      if (q % 40 === 0) label(v, v.fmt.num(q, 0), X(q), sy + 15, { size: 12, align: 'center', color: v.th.muted });
    }
    if (!v.hide) {
      const mark = (q: number, ion: 'k' | 'na', text: string) => {
        const px = X(q);
        const c = ionColor(v, ion);
        g.fillStyle = c;
        g.beginPath();
        g.moveTo(px, sy - 5);
        g.lineTo(px - 6, sy - 15);
        g.lineTo(px + 6, sy - 15);
        g.closePath();
        g.fill();
        const right = px > x + w - 70;
        label(v, text, right ? x + w : Math.max(x, px - 14), sy - 24, { size: 12.5, weight: 650, color: c, align: right ? 'right' : 'left' });
      };
      mark(nernst(s.kA, REST.kI), 'k', v.tr('eqK'));
      mark(nernst(s.naA, REST.naI), 'na', v.tr('eqNa'));
      g.fillStyle = accent;
      g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(X(V), sy, 7.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
    y = sy + 30;
    const sl = (key: 'kA' | 'naA' | 'pna', text: string, value: string, min: number, max: number, color: string) => {
      slider(v, { x, y, w, h: 40 }, { id: `sl_${key}`, text, value, min, max, x: s[key], color, set: (q) => s.set(key, q) });
      y += f.narrow ? 43 : 46;
    };
    sl('kA', v.tr('slK'), `${v.fmt.num(s.kA, 0)} mmol/L`, 1, 60, ionColor(v, 'k'));
    sl('naA', v.tr('slNa'), `${v.fmt.num(s.naA, 0)} mmol/L`, 10, 200, ionColor(v, 'na'));
    sl('pna', v.tr('slP'), v.fmt.num(s.pna, 2), 0, 1, v.th.series[5]!);
    y += 4;
    const left = info.y + info.h - y - 6;
    if (left > 30) paragraph(v, v.hide ? v.tr('restAsk') : v.tr(s.pna > 0.4 ? 'restNa' : s.kA > 25 ? 'restK' : 'restText'), x, y, w, { size: 13, maxH: left });
  });
}

/** Ortsangabe auf ruhigem Grund */
export function tag(v: PanelView, text: string, x: number, y: number): void {
  label(v, text, x, y, { size: 12.5, weight: 650, halo: true });
}
