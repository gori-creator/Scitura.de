/** Ansicht „Schutz in der Gruppe“: 200 Punkte, Ansteckungen Runde für Runde. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, clipTo, fit, frame, label, legend, paragraph, type PanelView } from '../../../sim-core/bio';
import { cellColor } from './cells';
import { PEOPLE, rEff, threshold, type Outbreak } from './model';

export interface HerdState {
  quote: number;
  r0: number;
  o: Outbreak;
  /** gezeigte Runde, stufenlos */
  round: number;
  setQuote: (q: number) => void;
}

/** die Werte von R₀ zum Antippen */
export const R0_PRESETS = [2, 4, 5, 15] as const;

const jitter = (i: number, k: number): number => ((Math.sin(i * 127.1 + k * 311.7) * 43758.5453) % 1) * 0.5;

export function drawHerd(v: PanelView, r: Rect, s: HerdState): void {
  const { pad, gap, inner, narrow } = frame(r);
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const h0 = Math.round((H - gap) * 0.44);
  const w0 = Math.round((full - gap) * 0.6);
  const pic: Rect = narrow ? { x: pad, y: pad, w: full, h: h0 } : { x: pad, y: pad, w: w0, h: H };
  const info: Rect = narrow ? { x: pad, y: pad + h0 + gap, w: full, h: H - h0 - gap } : { x: pad + w0 + gap, y: pad, w: full - w0 - gap, h: H };
  const g = v.g;
  const col = {
    immune: cellColor(v, 'antikoerper'),
    sick: v.th.series[3]!,
    done: cellColor(v, 'virus'),
    open: v.th.muted,
  };
  const { o } = s;
  const now = v.hide ? -1 : Math.floor(s.round + 1e-9);
  const last = o.fresh.length - 1;
  const state = (i: number): 'immune' | 'sick' | 'done' | 'open' => {
    if (o.immune[i]) return 'immune';
    const k = o.round[i]!;
    if (v.hide || k < 0 || k > now) return 'open';
    return k === now && s.round < last + 0.9 ? 'sick' : 'done';
  };
  const dot = (kind: 'immune' | 'sick' | 'done' | 'open', x: number, y: number, rad: number) => {
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    if (kind === 'open') {
      g.fillStyle = v.th.dark ? '#1a2331' : '#ffffff';
      g.fill();
      g.strokeStyle = col.open;
      g.lineWidth = Math.max(1.2, rad * 0.22);
      g.stroke();
      return;
    }
    const c = col[kind];
    const gr = g.createRadialGradient(x - rad * 0.35, y - rad * 0.4, rad * 0.1, x, y, rad);
    gr.addColorStop(0, withAlpha(c, 0.6));
    gr.addColorStop(1, c);
    g.fillStyle = gr;
    g.fill();
    if (kind === 'immune') {
      g.beginPath();
      g.arc(x, y, rad * 0.48, 0, Math.PI * 2);
      g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
      g.lineWidth = Math.max(1, rad * 0.2);
      g.stroke();
    } else if (kind === 'sick') {
      g.beginPath();
      g.arc(x, y, rad * (1.35 + (v.still ? 0 : 0.18 * Math.sin(v.time * 6))), 0, Math.PI * 2);
      g.strokeStyle = withAlpha(c, 0.7);
      g.lineWidth = 2;
      g.stroke();
    }
  };

  card(v, pic, col.immune);
  clipTo(v, pic, () => {
    let y = cardTitle(v, pic, v.tr('herdTitle'), col.immune);
    const items = (v.hide ? (['immune', 'open'] as const) : (['immune', 'open', 'sick', 'done'] as const)).map((k) => ({
      text: v.tr(k === 'immune' ? 'lgImmune' : k === 'open' ? 'lgOpen' : k === 'sick' ? 'lgSick' : 'lgDone'),
      icon: (x: number, cy: number) => dot(k, x, cy, 6),
    }));
    y += legend(v, items, pic.x + 14, y - 4, pic.w - 28);
    const area: Rect = { x: pic.x + 12, y: y + 2, w: pic.w - 24, h: pic.y + pic.h - y - 26 };
    const cols = Math.max(10, Math.min(25, Math.round(Math.sqrt((PEOPLE * area.w) / area.h))));
    const rows = Math.ceil(PEOPLE / cols);
    const cw = area.w / cols;
    const ch = area.h / rows;
    const rad = Math.min(cw, ch) * 0.32;
    const pos = (i: number) => [area.x + cw * ((i % cols) + 0.5) + jitter(i, 1) * cw * 0.3, area.y + ch * (Math.floor(i / cols) + 0.5) + jitter(i, 2) * ch * 0.3] as const;
    // wer steckt in dieser Runde wen an
    if (now >= 1 && now <= last) {
      const k = v.still ? 1 : Math.min(1, (s.round - now) * 2.5);
      g.strokeStyle = withAlpha(col.sick, 0.55);
      g.lineWidth = 1.3;
      g.beginPath();
      for (let i = 0; i < PEOPLE; i++) {
        if (o.round[i] !== now) continue;
        const [x1, y1] = pos(o.from[i]!);
        const [x2, y2] = pos(i);
        g.moveTo(x1, y1);
        g.lineTo(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k);
      }
      g.stroke();
    }
    for (let i = 0; i < PEOPLE; i++) {
      const [x, cy] = pos(i);
      dot(state(i), x, cy, rad);
    }
    const foot = v.hide ? v.tr('modelNote') : v.tr('roundN', { k: Math.min(now, last) });
    label(v, foot, pic.x + 14, pic.y + pic.h - 13, { size: 12.5, weight: 650, color: v.th.muted });
  });

  card(v, info, col.done);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = info.y + 10;
    const bottom = info.y + info.h - 8;
    // R₀ zum Antippen
    label(v, 'R₀', x, y + 14, { size: 14, weight: 700 });
    const bw = (w - 30 - 3 * 6) / 4;
    R0_PRESETS.forEach((value, i) => {
      const b: Rect = { x: x + 30 + i * (bw + 6), y, w: bw, h: 28 };
      chip(v, b, String(value), s.r0 === value, col.done);
      v.hit(`r_${value}`, b, `R₀ = ${value}`);
    });
    y += 36;
    // bei sehr hohen Werten das Lehrbuchbeispiel dazu
    const word = v.tr('r0Word', { r: v.fmt.num(s.r0, s.r0 % 1 ? 1 : 0) });
    y += paragraph(v, s.r0 >= 12 ? `${word} ${v.tr('measles')}` : word, x, y, w, { size: 13, maxH: narrow ? 52 : 72 }) + 6;
    // Anteil Immuner mit Schwelle
    const th = threshold(s.r0);
    label(v, `${v.tr('quoteBar')}: ${v.fmt.num(s.quote, 0)} %`, x, y + 8, { size: 13.5, weight: 700 });
    const barY = y + 20;
    roundRect(g, x, barY, w, 12, 6);
    g.fillStyle = withAlpha(v.th.text, 0.09);
    g.fill();
    if (s.quote > 0) {
      roundRect(g, x, barY, Math.max(8, (w * s.quote) / 100), 12, 6);
      g.fillStyle = col.immune;
      g.fill();
    }
    if (!v.hide) {
      const tx = x + w * th;
      g.strokeStyle = col.done;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(tx, barY - 4);
      g.lineTo(tx, barY + 16);
      g.stroke();
      const t = v.tr('thresholdWord');
      label(v, t, Math.max(x + 26, Math.min(x + w - 26, tx)), barY + 25, { size: 12, align: 'center', weight: 650 });
    }
    v.grab('quote', { x: x - 6, y: barY - 10, w: w + 12, h: 32 }, (px) => s.setQuote(Math.round(Math.max(0, Math.min(1, (px - x) / w)) * 100)));
    y = barY + 37;
    if (v.hide) {
      paragraph(v, v.tr('herdAsk'), x, y, w, { size: 14, maxH: bottom - y });
      return;
    }
    const q = s.quote / 100;
    const R = rEff(s.r0, q);
    const num = (n: number, d: number) => v.fmt.num(Math.round(n * 10 ** d) / 10 ** d, d);
    const thText = v.tr('threshLine', { s: num(th * 100, (th * 1000) % 10 < 0.01 || (th * 1000) % 10 > 9.99 ? 0 : 1) });
    label(v, thText, x, y + 8, { size: fit(v, thText, 13.5, w) });
    const reff = v.tr('reffLine', { q: v.fmt.num(s.quote, 0), r0: v.fmt.num(s.r0, s.r0 % 1 ? 1 : 0), d: num(q, 2), r: num(R, 2).replace(/([,.]\d)0$/, '$1') });
    label(v, reff, x, y + 27, { size: fit(v, reff, 13.5, w) });
    y += 40;
    const above = q > th + 1e-9;
    const at = Math.abs(q - th) <= 1e-9;
    y += paragraph(v, v.tr(above ? 'above' : at ? 'atT' : 'below'), x, y, w, { size: 13.5, weight: 650, color: above ? v.th.series[2] : col.done, maxH: 40 }) + 6;
    const sus = o.immune.filter((b) => !b).length;
    const sofar = o.fresh.slice(0, Math.min(now, last) + 1).reduce((a, b) => a + b, 0);
    const result = v.tr('result', { t: sofar, s: sus });
    // Balken: neue Ansteckungen je Runde
    const room = bottom - y - 22;
    if (room >= 44) {
      label(v, v.tr('newBars'), x, y + 8, { size: 12.5, color: v.th.muted });
      const assumeH = narrow ? 0 : paragraph(v, v.tr('assume'), x, 0, w, { size: 12.5, draw: false, maxH: 54 }) + 6;
      const ch = Math.min(96, bottom - y - 18 - 22 - (room > 110 ? assumeH : 0));
      const base = y + 18 + ch;
      const n = Math.max(8, o.fresh.length);
      const slot = w / n;
      const max = Math.max(6, ...o.fresh);
      o.fresh.forEach((value, k) => {
        if (k > now) return;
        const h = Math.max(2, (value / max) * (ch - 14));
        const b: Rect = { x: x + k * slot + slot * 0.12, y: base - h, w: slot * 0.76, h };
        g.fillStyle = k === now ? col.sick : col.done;
        g.fillRect(b.x, b.y, b.w, b.h);
        if (slot > 17) label(v, String(value), b.x + b.w / 2, b.y - 7, { size: 11.5, align: 'center', color: v.th.muted });
      });
      g.strokeStyle = v.th.axis;
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(x, base);
      g.lineTo(x + w, base);
      g.stroke();
      y = base + 6;
    }
    label(v, result, x, y + 8, { size: fit(v, result, 13.5, w, 700), weight: 700 });
    y += 22;
    if (!narrow && bottom - y > 30) paragraph(v, v.tr('assume'), x, y, w, { size: 12.5, color: v.th.muted, maxH: bottom - y });
    else if (narrow && bottom - y > 14) paragraph(v, v.tr('assume'), x, y, w, { size: 11.5, color: v.th.muted, maxH: bottom - y });
  });
}
