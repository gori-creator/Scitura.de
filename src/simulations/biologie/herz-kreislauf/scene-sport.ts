/** Ansicht „Belastung“: Puls, Schlagvolumen, Herzminutenvolumen und Verteilung des Blutes. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { palette } from './heart';
import { heartAt, load, ORGANS, type OrganId } from './model';

export interface SportState {
  /** Belastung 0…100 % */
  b: number;
  beats: number;
  setB: (b: number) => void;
}

const COLOR = (v: PanelView, o: OrganId): string => ({ muskeln: v.th.series[1]!, gehirn: v.th.series[4]!, herz: palette(v).rich, nieren: v.th.series[3]!, verdauung: v.th.series[2]!, haut: v.th.series[5]!, rest: v.th.muted })[o];

/** Stellen im Körperbild (Anteile von Breite und Höhe) */
const PLACE: Record<Exclude<OrganId, 'rest' | 'haut'>, readonly (readonly [number, number, number])[]> = {
  muskeln: [[0.38, 0.62, 0.13], [0.64, 0.62, 0.13], [0.36, 0.82, 0.08], [0.66, 0.82, 0.08], [0.24, 0.37, 0.07], [0.8, 0.37, 0.07]],
  gehirn: [[0.52, 0.065, 0.09]],
  herz: [[0.53, 0.272, 0.08]],
  nieren: [[0.44, 0.375, 0.05], [0.6, 0.375, 0.05]],
  verdauung: [[0.52, 0.45, 0.1]],
};

export function drawSport(v: PanelView, r: Rect, s: SportState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const g = v.g;
  const L = load(s.b);
  const R0 = load(0);
  const body: Rect = f.narrow ? { x: pad, y: pad, w: Math.round(full * 0.4), h: Math.round((H - gap) * 0.44) } : { x: pad, y: pad, w: Math.round(full * 0.3), h: H };
  const vals: Rect = { x: body.x + body.w + gap, y: pad, w: full - body.w - gap, h: f.narrow ? body.h : Math.round((H - gap) * 0.45) };
  const bars: Rect = f.narrow ? { x: pad, y: pad + body.h + gap, w: full, h: H - body.h - gap } : { x: vals.x, y: vals.y + vals.h + gap, w: vals.w, h: H - vals.h - gap };

  // Körper mit leuchtenden, stärker durchbluteten Stellen
  card(v, body);
  clipTo(v, body, () => {
    const bh = Math.min(body.h - 16, (body.w - 12) * 2);
    const bw = bh / 2;
    const bx = body.x + (body.w - bw) / 2;
    const by = body.y + (body.h - bh) / 2;
    const img = v.image('body');
    if (img) g.drawImage(img, bx, by, bw, bh);
    else {
      g.fillStyle = withAlpha(v.th.series[0]!, 0.2);
      roundRect(g, bx + bw * 0.34, by + bh * 0.17, bw * 0.36, bh * 0.35, 18);
      g.fill();
      g.beginPath();
      g.arc(bx + bw * 0.52, by + bh * 0.08, bw * 0.13, 0, Math.PI * 2);
      g.fill();
      for (const x of [0.36, 0.55]) {
        roundRect(g, bx + bw * x, by + bh * 0.5, bw * 0.13, bh * 0.47, 10);
        g.fill();
      }
    }
    if (v.hide) return;
    const pulse = heartAt(s.beats % 1).tension;
    for (const o of Object.keys(PLACE) as (keyof typeof PLACE)[]) {
      const k = o === 'muskeln' ? L.organs.muskeln / 14 : Math.min(1, L.organs[o] / 1.5);
      for (const [fx, fy, fr] of PLACE[o]) {
        const rad = bw * fr * (1.25 + (o === 'herz' ? 0.35 * pulse : 0.12 * pulse));
        const x = bx + fx * bw;
        const y = by + fy * bh;
        const gr = g.createRadialGradient(x, y, 0, x, y, rad);
        gr.addColorStop(0, withAlpha(COLOR(v, o), 0.2 + 0.6 * k));
        gr.addColorStop(1, withAlpha(COLOR(v, o), 0));
        g.fillStyle = gr;
        g.fillRect(x - rad, y - rad, 2 * rad, 2 * rad);
      }
    }
  });

  // Werte und Regler
  const accent = v.th.series[1]!;
  card(v, vals, accent);
  const y0 = cardTitle(v, vals, v.tr('sTitle'), accent, v.tr('sShort'));
  const x0 = vals.x + inner + 9;
  const x1 = vals.x + vals.w - inner - 9;
  const ty = y0 + 14;
  roundRect(g, x0, ty - 4, x1 - x0, 8, 4);
  g.fillStyle = withAlpha(v.th.text, 0.12);
  g.fill();
  const X = x0 + (s.b / 100) * (x1 - x0);
  if (s.b > 0) {
    roundRect(g, x0, ty - 4, X - x0, 8, 4);
    g.fillStyle = accent;
    g.fill();
  }
  g.beginPath();
  g.arc(X, ty, 9, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#f2f5f9' : '#ffffff';
  g.fill();
  g.strokeStyle = accent;
  g.lineWidth = 3;
  g.stroke();
  label(v, v.tr('rest'), x0 - 8, ty + 21, { size: 12, color: v.th.muted });
  label(v, v.tr('max'), x1 + 8, ty + 21, { size: 12, color: v.th.muted, align: 'right' });
  v.grab('last', { x: x0 - 14, y: ty - 18, w: x1 - x0 + 28, h: 38 }, (px) => s.setB(Math.max(0, Math.min(100, ((px - x0) / (x1 - x0)) * 100))));
  const rows: [string, string, number][] = [
    [v.tr('vRate'), v.hide ? '?' : `${v.fmt.num(L.rate, 0)} /min`, L.rate / R0.rate],
    [v.tr('vStroke'), v.hide ? '?' : `${v.fmt.num(L.stroke, 0)} mL`, L.stroke / R0.stroke],
    [v.tr('vOut'), v.hide ? '?' : `${v.fmt.num(L.output, 2)} L/min`, L.output / R0.output],
  ];
  const ry = ty + 36;
  const rh = (vals.y + vals.h - 8 - ry) / 3;
  rows.forEach(([name, val, k], i) => {
    const y = ry + (i + 0.5) * rh;
    const times = v.hide || s.b === 0 ? '' : `× ${v.fmt.num(k, 1)}`;
    if (f.narrow) {
      label(v, name, vals.x + inner, y - 9, { size: fit(v, name, 12.5, vals.w - 2 * inner), color: v.th.muted });
      label(v, val, vals.x + inner, y + 8, { size: 16, weight: 750 });
      label(v, times, vals.x + vals.w - inner, y + 8, { size: 13, weight: 650, align: 'right', color: accent });
      return;
    }
    label(v, name, vals.x + inner, y, { size: 14 });
    label(v, times, vals.x + vals.w - inner, y, { size: 14, weight: 650, align: 'right', color: accent });
    label(v, val, vals.x + vals.w - inner - 58, y, { size: 19, weight: 750, align: 'right' });
  });

  // Pulsuhr zwischen Bezeichnungen und Werten, nur wenn dort Platz ist
  const watch = v.image('watch');
  if (watch && !f.narrow) {
    const left = vals.x + inner + Math.max(...rows.map(([name]) => measure(v, name, 14))) + 14;
    const right = vals.x + vals.w - inner - 58 - 112;
    const h = Math.min(right - left, 3 * rh - 4, 92);
    if (h >= 44) {
      // Ausschnitt mit der Uhr aus dem Foto 384 × 384
      const u = watch.width / 384;
      const w = (h * 236) / 353;
      g.drawImage(watch, 74 * u, 16 * u, 236 * u, 353 * u, (left + right - w) / 2, ry + (3 * rh - h) / 2, w, h);
    }
  }

  // Verteilung
  card(v, bars, v.th.series[3]!);
  clipTo(v, bars, () => {
    const yb = cardTitle(v, bars, v.tr('oTitle'), v.th.series[3]!, v.tr('oShort'));
    const names = ORGANS.map((o) => v.tr(`o_${o}`));
    const lw = Math.max(...names.map((n) => measure(v, n, 13))) + 10;
    const note = f.narrow ? 54 : 22;
    const h = (bars.y + bars.h - yb - note) / ORGANS.length;
    const bx = bars.x + inner + lw;
    const room = bars.w - 2 * inner - lw - 46;
    ORGANS.forEach((o, i) => {
      const y = yb + (i + 0.5) * h;
      label(v, names[i]!, bars.x + inner, y, { size: 13 });
      if (v.hide) {
        label(v, '?', bx, y, { size: 14, weight: 750, color: v.th.series[4] });
        return;
      }
      const w = Math.max(2, (L.organs[o] / 14) * room);
      const t = Math.min(16, h - 5);
      roundRect(g, bx, y - t / 2, w, t, 3);
      g.fillStyle = COLOR(v, o);
      g.fill();
      // Strich: Wert in Ruhe
      const rx = bx + (R0.organs[o] / 14) * room;
      g.strokeStyle = v.th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(rx, y - t / 2 - 2);
      g.lineTo(rx, y + t / 2 + 2);
      g.stroke();
      label(v, v.fmt.num(L.organs[o], 1), Math.max(bx + w, rx) + 6, y, { size: 13, weight: 650 });
    });
    // Foto rechts neben den kurzen Balken (alle außer den Muskeln in der ersten Zeile)
    const bike = v.image('ergometer');
    if (bike) {
      const longest = Math.max(...ORGANS.slice(1).map((o) => Math.max(L.organs[o], R0.organs[o])));
      const left = bx + (v.hide ? 24 : (longest / 14) * room + 48);
      const right = bars.x + bars.w - inner;
      const top = yb + h + 4;
      const size = Math.min(right - left, bars.y + bars.h - note - top - 18, 170);
      if (size >= 60) {
        const x = right - size - Math.min(30, (right - left - size) / 2);
        g.drawImage(bike, x, top, size, size);
        const cap = v.tr('phErgo');
        label(v, cap, x + size / 2, top + size + 9, { size: fit(v, cap, 12, size + 30), align: 'center', color: v.th.muted });
      }
    }
    paragraph(v, v.tr(v.hide ? 'oHidden' : f.narrow ? 'oNoteLong' : 'oNote'), bars.x + inner, bars.y + bars.h - note + 1, bars.w - 2 * inner, { size: 12, color: v.th.muted, maxH: note - 5, lineHeight: 15 });
  });
}
