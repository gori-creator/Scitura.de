/** Ansicht „Resonator“: Spiegel, Verstärkung gegen Verluste, Schwelle, Anschwingen und Moden. */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { axes, badColor, card, chips, dot, mainColor, okColor, packet, polyline, say, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { bestReflectance, GAIN_WIDTH_HZ, LOSS, lasingModes, lineGain, modeSpacing, outputRel, roundFactor, roundTripTime, roundTrips, SEED, steadyIntensity, thresholdGain } from './model';

export type Chart = 'zeit' | 'spiegel' | 'moden';

export interface CavityState {
  /** Kleinsignalverstärkung je Durchgang (Anteil, z. B. 0,02). */
  gain: number;
  /** Reflexion des Auskoppelspiegels (Anteil). */
  R: number;
  /** Länge in m. */
  L: number;
  chart: Chart;
  hidden: boolean;
}

/** Zahl der gezeigten Umläufe: genug bis zum Einschwingen, höchstens 6000. */
export function tripCount(s: Pick<CavityState, 'gain' | 'R'>): number {
  const F = roundFactor(s.gain, s.R);
  if (F <= 1) return 300;
  const I = steadyIntensity(s.gain, s.R);
  const need = Math.log(Math.max(I, 1e-3) / SEED) / Math.log(F);
  return Math.min(6000, Math.max(100, Math.round((need * 1.7 + 20) / 10) * 10));
}

export function cavityRows(t: Pick<Tv, 'lang' | 'fmt'>, s: CavityState): string[][] {
  const gth = thresholdGain(s.R);
  const modes = lasingModes(s.gain, s.R, s.L).length;
  const hide = (x: string): string => (s.hidden ? '?' : x);
  return [
    [say(t, 'Verstärkung je Durchgang g₀', 'Gain per pass g₀'), `${t.fmt.fixed(s.gain * 100, 2)} %`],
    [say(t, 'Schwelle g_th', 'Threshold g_th'), hide(`${t.fmt.fixed(gth * 100, 2)} %`)],
    [say(t, 'Faktor je Umlauf (schwaches Licht)', 'Factor per round trip (weak light)'), hide(t.fmt.fixed(roundFactor(s.gain, s.R), 4))],
    [say(t, 'Licht im Resonator I (relativ)', 'Light in the resonator I (relative)'), hide(t.fmt.fixed(steadyIntensity(s.gain, s.R), 2))],
    [say(t, 'Ausgang (1 − R)·I', 'Output (1 − R)·I'), hide(t.fmt.fixed(outputRel(s.gain, s.R), 4))],
    [say(t, 'Umlaufzeit 2L/c', 'Round-trip time 2L/c'), `${t.fmt.fixed(roundTripTime(s.L) * 1e9, 2)} ns`],
    [say(t, 'Modenabstand c/(2L)', 'Mode spacing c/(2L)'), `${t.fmt.fixed(modeSpacing(s.L) / 1e6, 0)} MHz`],
    [say(t, 'Moden über der Schwelle', 'Modes above threshold'), hide(t.fmt.num(modes, 0))],
  ];
}

export function cavityMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: CavityState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Reicht die Verstärkung, um die Verluste auszugleichen?', 'Predict: is the gain enough to make up for the losses?') };
  const gth = thresholdGain(s.R);
  if (s.gain <= gth)
    return {
      tone: 'no',
      text: say(t, `Unter der Schwelle: Spiegel und Verluste (${t.fmt.num(LOSS * 100, 1)} %) nehmen mehr, als die Verstärkung bringt. Es bleibt bei etwas spontanem Licht.`, `Below threshold: mirror and losses (${t.fmt.num(LOSS * 100, 1)} %) take more than the gain adds. Only a little spontaneous light remains.`),
    };
  const best = bestReflectance(s.gain);
  const hint = best !== null && s.R > best + 0.004 ? say(t, ` Mehr Spiegelung ist nicht immer besser: Die größte Ausgangsleistung gäbe es etwa bei R = ${t.fmt.fixed(best * 100, 1)} %.`, ` More reflection is not always better: the largest output would be near R = ${t.fmt.fixed(best * 100, 1)} %.`) : '';
  return { tone: 'ok', text: say(t, `Laser läuft: Das Licht wächst, bis es die Verstärkung auf den Schwellenwert gedrückt hat.`, `The laser runs: the light grows until it has pushed the gain down to threshold.`) + hint };
}

export function cavityShots(v: Pick<View, 'lang'>, s: CavityState): Shot[] {
  const list: Shot[] = [
    { key: 'hene', caption: say(v, 'He-Ne-Röhre im Resonator', 'He–Ne tube in the resonator') },
    { key: 'spiegel', caption: say(v, `Spiegel: hier R = ${v.fmt.fixed(s.R * 100, 1)} %`, `mirror: here R = ${v.fmt.fixed(s.R * 100, 1)} %`) },
    { key: 'optiklaser', caption: say(v, 'Laser für den Versuch', 'laser for experiments') },
    { key: 'glasfaser', caption: say(v, 'auch Faserlaser haben Resonatoren', 'fibre lasers also use resonators') },
  ];
  return list;
}

const DOTS = Array.from({ length: 26 }, (_, i) => {
  const r = seededRandom(i * 29 + 5);
  return { x: r(), y: r() - 0.5, dir: i % 2 ? 1 : -1 };
});

/** Resonator mit Medium, zwei Spiegeln, Photonen und austretendem Strahl. */
function cavity(v: View, rr: Rect, s: CavityState, trip: number, series: number[], phase: number): void {
  card(v, rr);
  const g = v.g;
  const I = series[Math.min(series.length - 1, trip)]!;
  const Imax = Math.max(1, steadyIntensity(s.gain, s.R));
  const x0 = rr.x + 22;
  const x1 = rr.x + rr.w - Math.min(70, rr.w * 0.16);
  const cy = rr.y + rr.h * 0.52;
  const hh = Math.min(rr.h * 0.26, 34);
  g.save();
  g.fillStyle = withAlpha(warnColor(v), 0.1 + Math.min(0.35, s.gain * 6));
  g.fillRect(x0 + 22, cy - hh, x1 - x0 - 44, hh * 2);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.strokeRect(x0 + 22, cy - hh, x1 - x0 - 44, hh * 2);
  // Spiegel: 100 % links, teildurchlässig rechts
  g.fillStyle = v.th.text;
  g.fillRect(x0, cy - hh - 8, 6, hh * 2 + 16);
  g.fillStyle = withAlpha(mainColor(v), 0.8);
  g.fillRect(x1 - 6, cy - hh - 8, 6, hh * 2 + 16);
  g.restore();
  const count = s.hidden ? 0 : Math.max(0, Math.min(DOTS.length, Math.round(DOTS.length * Math.sqrt(I / Imax))));
  for (const d of DOTS.slice(0, count)) {
    let u = (d.x + d.dir * phase) % 1;
    if (u < 0) u += 1;
    const px = x0 + 30 + u * (x1 - x0 - 60);
    packet(v, px, cy + d.y * hh * 1.5, 0, 9, badColor(v), 4, 20);
  }
  const out = s.hidden ? 0 : outputRel(s.gain, s.R) * (I / Math.max(1e-9, steadyIntensity(s.gain, s.R)));
  if (out > 1e-6 && steadyIntensity(s.gain, s.R) > 0) {
    g.save();
    g.strokeStyle = withAlpha(badColor(v), Math.min(1, 0.25 + out * 40));
    g.lineWidth = 4;
    g.beginPath();
    g.moveTo(x1 + 3, cy);
    g.lineTo(rr.x + rr.w - 8, cy);
    g.stroke();
    g.restore();
  }
  text(v, say(v, '≈100 %', '≈100 %'), x0, rr.y + 17, { color: v.th.muted, size: 12 });
  text(v, `R = ${v.fmt.fixed(s.R * 100, 1)} %`, x1, rr.y + 17, { color: mainColor(v), size: 12, align: 'right' });
  text(v, say(v, 'Lasermedium', 'laser medium'), (x0 + x1) / 2, cy + hh + 18, { align: 'center', color: v.th.muted, size: 12 });
}

function timeChart(v: View, rr: Rect, s: CavityState, trip: number, series: number[]): void {
  card(v, rr);
  const n = series.length - 1;
  const steady = steadyIntensity(s.gain, s.R);
  const yMax = Math.max(0.01, steady * 1.25);
  const a = axes(v, rr, { xMax: n, yMax, xLabel: say(v, 'Umläufe', 'round trips'), yLabel: say(v, 'Licht im Resonator I', 'light in the resonator I'), yNumbers: true });
  if (s.hidden) return;
  if (steady > 0) polyline(v, [[a.x(0), a.y(steady)], [a.x(n), a.y(steady)]], v.th.muted, 1.4, [5, 4]);
  const step = Math.max(1, Math.floor(n / 200));
  const pts: [number, number][] = [];
  for (let i = 0; i <= n; i += step) pts.push([a.x(i), a.y(Math.min(yMax, series[i]!))]);
  polyline(v, pts, badColor(v), 2.4);
  dot(v, a.x(trip), a.y(Math.min(yMax, series[trip]!)), 5, mainColor(v));
}

function mirrorChart(v: View, rr: Rect, s: CavityState): void {
  card(v, rr);
  const vals = Array.from({ length: 100 }, (_, i) => outputRel(s.gain, 0.9 + i * 0.001));
  const yMax = Math.max(0.001, ...vals) * 1.3;
  const a = axes(v, rr, { xMin: 90, xMax: 100, yMax, xTicks: [90, 92, 94, 96, 98, 100], xLabel: say(v, 'Spiegelreflexion R in %', 'mirror reflectance R in %'), yLabel: say(v, 'Ausgang (relativ)', 'output (relative)'), yNumbers: false });
  if (s.hidden) return;
  polyline(v, vals.map((val, i) => [a.x(90 + i * 0.1), a.y(val)] as const), badColor(v), 2.4);
  const best = bestReflectance(s.gain);
  if (best !== null) dot(v, a.x(best * 100), a.y(outputRel(s.gain, best)), 5, okColor(v));
  dot(v, a.x(s.R * 100), a.y(outputRel(s.gain, s.R)), 6, mainColor(v));
  text(v, say(v, 'grün: größter Ausgang', 'green: largest output'), a.area.x + a.area.w, rr.y + 16, { size: 12, color: okColor(v), align: 'right' });
}

function modeChart(v: View, rr: Rect, s: CavityState): void {
  card(v, rr);
  const span = 1.5; // GHz zu jeder Seite
  const gth = thresholdGain(s.R);
  const yMax = Math.max(s.gain, gth) * 100 * 1.3;
  const a = axes(v, rr, { xMin: -span, xMax: span, yMax, xTicks: [-1.5, -0.75, 0, 0.75, 1.5], xLabel: say(v, 'Abstand zur Linienmitte in GHz', 'offset from line centre in GHz'), yLabel: say(v, 'Verstärkung in %', 'gain in %') });
  if (s.hidden) return;
  polyline(v, Array.from({ length: 101 }, (_, i) => [a.x(-span + (i * span) / 50), a.y(lineGain(s.gain, ((-span + (i * span) / 50) * 1e9), GAIN_WIDTH_HZ) * 100)] as const), badColor(v), 2);
  polyline(v, [[a.x(-span), a.y(gth * 100)], [a.x(span), a.y(gth * 100)]], v.th.muted, 1.4, [5, 4]);
  text(v, say(v, 'Schwelle', 'threshold'), a.area.x + a.area.w, a.y(gth * 100) - 5, { size: 12, color: v.th.muted, align: 'right' });
  const spacing = modeSpacing(s.L) / 1e9;
  const lasing = new Set(lasingModes(s.gain, s.R, s.L));
  for (let k = -Math.floor(span / spacing); k <= Math.floor(span / spacing); k++) {
    const x = a.x(k * spacing);
    const on = lasing.has(k);
    polyline(v, [[x, a.y(0)], [x, a.y((on ? lineGain(s.gain, k * spacing * 1e9) : gth * 0.6) * 100)]], on ? mainColor(v) : withAlpha(v.th.text, 0.35), on ? 3 : 1.4);
  }
}

export function drawCavity(v: View, r: Rect, s: CavityState, trip: number, phase: number): void {
  title(v, say(v, 'Resonator und Schwelle', 'Resonator and threshold'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'gr-zeit', label: say(v, 'Anschwingen', 'build-up'), active: s.chart === 'zeit' },
      { id: 'gr-spiegel', label: say(v, 'Spiegel', 'mirror'), active: s.chart === 'spiegel' },
      { id: 'gr-moden', label: say(v, 'Moden', 'modes'), active: s.chart === 'moden' },
    ],
    3,
    30,
  ) + 8;
  const p = page(v, r, y);
  const series = roundTrips(s.gain, s.R, tripCount(s));
  const t = Math.min(series.length - 1, trip);
  const rows = cavityRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  const draw = (rr: Rect): void => (s.chart === 'zeit' ? timeChart(v, rr, s, t, series) : s.chart === 'spiegel' ? mirrorChart(v, rr, s) : modeChart(v, rr, s));
  if (p.wide) {
    const ch = Math.min(180, (p.bottom - y) * 0.36);
    cavity(v, { x: p.left.x, y, w: p.left.w, h: ch }, s, t, series, phase);
    draw({ x: p.left.x, y: y + ch + 8, w: p.left.w, h: Math.min(300, p.bottom - y - ch - 8) });
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.9, 1], rowH: 23 });
    tail(v, p, y + h + 8, cavityMessage(v, s), cavityShots(v, s));
  } else {
    const avail = p.limit - y;
    const ch = Math.min(130, avail * 0.3);
    cavity(v, { x: p.left.x, y, w: p.left.w, h: ch }, s, t, series, phase);
    const gh = Math.min(150, avail * 0.34);
    draw({ x: p.left.x, y: y + ch + 8, w: p.left.w, h: gh });
    const yt = y + ch + gh + 16;
    const short = rows.filter((_, i) => i === 1 || i === 3 || i === 4 || i === 7);
    const h = table(v, p.left.x, yt, p.left.w, head, short, { widths: [1.9, 1], rowH: 18 });
    tail(v, p, yt + h + 8, cavityMessage(v, s), cavityShots(v, s));
  }
}
