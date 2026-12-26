/** Ansicht „Modulation“: Ton, Träger, moduliertes Signal und was der Empfänger daraus macht. */
import { withAlpha, type Rect } from '../../../sim-core';
import { banner, bannerHeight, box, layout, legend, mythMessage, say, segment, text, values, type View } from './common';
import { am, amBandwidth, fm, fmBandwidth, noise } from './model';
import { photos } from './tiles';

export interface ModState {
  art: 'am' | 'fm';
  m: number;
  hub: number;
  ton: number;
  /** Stärke der Störung 0…1 */
  st: number;
}

/** Trägerfrequenz in den (relativen) Einheiten der Bilder. */
export const CARRIER = 24;
const N = 720;
const AMP = 0.35;

/** Gestörtes Empfangssignal: Träger mit Ton plus Rauschen. */
export function received(s: ModState, t: number, i: number): number {
  const clean = s.art === 'am' ? am(t, CARRIER, s.ton, s.m) : fm(t, CARRIER, s.ton, s.hub * CARRIER);
  return clean + AMP * s.st * noise(i);
}

/**
 * Was der Empfänger als Ton hört (stark vereinfacht): Bei AM steckt der Ton in der Höhe, also
 * trifft ihn die Störung direkt. Bei FM schneidet der Begrenzer Höhenschwankungen ab.
 */
export function heard(s: ModState, t: number, i: number): number {
  const tone = Math.sin(2 * Math.PI * s.ton * t);
  return s.art === 'am' ? tone + (s.m > 0 ? (AMP * s.st * noise(i)) / s.m : 0) : tone + 0.08 * AMP * s.st * noise(i);
}

interface Trace {
  f: (t: number, i: number) => number;
  color: string;
  width: number;
  dash?: number[];
}

function panel(v: View, r: Rect, label: string, max: number, traces: Trace[]): void {
  const g = v.g;
  box(v, r);
  const x0 = r.x + 8;
  const w = r.w - 16;
  const cy = r.y + 18 + (r.h - 22) / 2;
  const amp = (r.h - 26) / 2 / max;
  text(v, label, r.x + 8, r.y + 14, { size: 12.5, weight: 700, color: traces[0]!.color });
  segment(v, x0, cy, x0 + w, cy, withAlpha(v.th.muted, 0.4), 1);
  g.save();
  g.beginPath();
  g.rect(r.x, r.y + 16, r.w, r.h - 17);
  g.clip();
  for (const tr of traces) {
    g.strokeStyle = tr.color;
    g.lineWidth = tr.width;
    g.setLineDash(tr.dash ?? []);
    g.beginPath();
    for (let i = 0; i <= N; i++) {
      const t = i / N;
      const x = x0 + w * t;
      const y = cy - amp * tr.f(t, i);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.stroke();
  }
  g.restore();
}

function scene(v: View, r: Rect, s: ModState): void {
  const th = v.th;
  const h = (r.h - 8) / 3;
  const tone = (t: number) => Math.sin(2 * Math.PI * s.ton * t);
  panel(v, { x: r.x, y: r.y, w: r.w, h }, say(v, 'Ton (Signal)', 'audio (signal)'), 1.15, [{ f: tone, color: th.series[1]!, width: 2.5 }]);
  panel(v, { x: r.x, y: r.y + h + 4, w: r.w, h }, say(v, 'Träger (hohe Frequenz)', 'carrier (high frequency)'), 1.15, [{ f: (t) => Math.sin(2 * Math.PI * CARRIER * t), color: th.series[0]!, width: 1.3 }]);
  const env = s.art === 'am' ? (t: number) => 1 + s.m * tone(t) : () => 1;
  const max = 1.05 + (s.art === 'am' ? s.m : 0) + AMP * s.st;
  panel(v, { x: r.x, y: r.y + 2 * (h + 4), w: r.w, h }, say(v, 'gesendet und empfangen', 'sent and received'), max, [
    { f: (t, i) => received(s, t, i), color: th.series[2]!, width: 1.6 },
    { f: env, color: th.series[1]!, width: 1.8, dash: [6, 4] },
    { f: (t) => -env(t), color: th.series[1]!, width: 1.8, dash: [6, 4] },
  ]);
}

function receiver(v: View, r: Rect, s: ModState): void {
  const th = v.th;
  const max = 1.1 + Math.min(2.5, s.art === 'am' && s.m > 0 ? (AMP * s.st) / s.m : AMP * s.st);
  const lh = r.w < 300 ? 34 : 20;
  panel(v, { x: r.x, y: r.y, w: r.w, h: r.h - lh }, say(v, 'Was der Empfänger hört', 'What the receiver hears'), max, [
    { f: (t, i) => heard(s, t, i), color: th.series[0]!, width: 1.8 },
    { f: (t) => Math.sin(2 * Math.PI * s.ton * t), color: th.series[1]!, width: 1.8, dash: [6, 4] },
  ]);
  legend(v, r.x + 8, r.y + r.h - lh + 2, r.w - 16, [
    { label: say(v, 'gesendeter Ton', 'transmitted audio'), color: th.series[1]!, dash: true },
    { label: say(v, 'empfangener Ton', 'received audio'), color: th.series[0]! },
  ]);
}

function table(v: View, r: Rect, s: ModState): void {
  const df = s.hub * CARRIER;
  const bw = s.art === 'am' ? amBandwidth(s.ton) : fmBandwidth(s.ton, df);
  values(v, r, [
    { label: say(v, 'Trägerfrequenz (relativ)', 'carrier frequency (relative)'), value: v.fmt.num(CARRIER, 0) },
    { label: say(v, 'Tonfrequenz', 'audio frequency'), value: v.fmt.num(s.ton, 0) },
    s.art === 'am' ? { label: say(v, 'Modulationsgrad m', 'modulation depth m'), value: v.fmt.num(s.m, 2) } : { label: say(v, 'Frequenzhub', 'frequency deviation'), value: v.fmt.num(df, 1) },
    { label: s.art === 'am' ? say(v, 'Bandbreite: 2 · Tonfrequenz', 'bandwidth: 2 · audio frequency') : say(v, 'Bandbreite ≈ 2 · (Hub + Ton)', 'bandwidth ≈ 2 · (deviation + audio)'), value: v.fmt.num(bw, 1), strong: true },
  ]);
}

export function drawModView(v: View, r: Rect, s: ModState): void {
  const L = layout(v, r, 0, v.compact ? { a: 0.33, b: 0.16, t: 0.14 } : { body: 0.68, wide: 0.99 });
  if (v.compact) {
    scene(v, L.a, s);
    receiver(v, L.b, s);
    table(v, L.t, s);
  } else {
    const h = L.b.h;
    scene(v, { x: L.a.x, y: L.a.y, w: L.a.w, h }, s);
    receiver(v, { x: L.b.x, y: L.b.y, w: L.b.w, h: h * 0.6 }, s);
    table(v, { x: L.b.x, y: L.b.y + h * 0.6 + 6, w: L.b.w, h: h * 0.4 - 6 }, s);
  }
  const msg = mythMessage(v, ['„Das Radio schickt den Ton als Schallwelle durch die Luft zum Empfänger.“', '“The station sends the sound through the air as a sound wave to the receiver.”'], [
    'Gesendet wird eine elektromagnetische Welle; der Ton steckt in ihrer Höhe (AM) oder Frequenz (FM). Erst der Lautsprecher macht Schall.',
    'An electromagnetic wave is sent; the audio is in its height (AM) or frequency (FM). Only the loudspeaker makes sound.',
  ]);
  const bh = bannerHeight(v, msg, L.foot.w);
  banner(v, L.foot.x, L.foot.y, L.foot.w, msg);
  photos(v, { x: L.foot.x, y: L.foot.y + bh + 5, w: L.foot.w, h: L.foot.h - bh - 5 }, ['tower', 'radio', 'speaker', 'scope', 'walkie']);
}
