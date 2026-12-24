/** Ansicht „Laserlicht“: Vergleich von Lampe, LED und Laser (Farbe, Bündelung, Kohärenz). */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { axes, badColor, card, chips, dot, mainColor, nice, okColor, polyline, say, sci, table, text, title, warnColor, type Message, type Tv, type View } from './common';
import { page, tail, type Shot } from './layout';
import { coherenceLength, divergence, irradiance, LIGHT_POWER_W, SPECTRA, spectrumRel, spotDiameter, type Source } from './model';

export interface LightState {
  source: Source;
  /** Entfernung zur Wand in m. */
  D: number;
  /** Durchmesser des Laserstrahls beim Austritt in m. */
  d0: number;
  hidden: boolean;
}

export const sourceName = (t: Pick<Tv, 'lang'>, s: Source): string => (s === 'lamp' ? say(t, 'Glühlampe', 'bulb') : s === 'led' ? 'LED' : say(t, 'Laser', 'laser'));

/** Länge in passender Einheit. */
export function lengthText(t: Pick<Tv, 'fmt'>, m: number): string {
  if (m >= 1) return `${nice(t, m)} m`;
  if (m >= 0.01) return `${nice(t, m * 100)} cm`;
  if (m >= 0.001) return `${nice(t, m * 1000)} mm`;
  return `${nice(t, m * 1e6)} µm`;
}

export function lightRows(t: Pick<Tv, 'lang' | 'fmt'>, s: LightState): string[][] {
  const spec = SPECTRA[s.source];
  const d = spotDiameter(s.source, s.D, s.d0);
  const I = irradiance(s.source, s.D, s.d0);
  const hide = (x: string): string => (s.hidden ? '?' : x);
  const width = spec.width < 0.01 ? sci(t, spec.width) : t.fmt.num(spec.width, 0);
  return [
    [say(t, 'Wellenlänge (Mitte)', 'Wavelength (centre)'), `${t.fmt.num(spec.nm, 1)} nm`],
    [say(t, 'Linienbreite Δλ', 'Line width Δλ'), hide(`${width} nm`)],
    [say(t, 'Kohärenzlänge λ²/Δλ', 'Coherence length λ²/Δλ'), hide(lengthText(t, coherenceLength(s.source)))],
    [say(t, 'Lichtfleck an der Wand', 'Light spot on the wall'), hide(d === null ? say(t, 'alle Richtungen', 'all directions') : lengthText(t, d))],
    [say(t, 'Bestrahlungsstärke', 'Irradiance'), hide(I >= 0.001 ? `${nice(t, I)} W/m²` : `${sci(t, I)} W/m²`)],
  ];
}

export function lightMessage(t: Pick<Tv, 'lang' | 'fmt'>, s: LightState): Message {
  if (s.hidden) return { tone: 'info', text: say(t, 'Sage voraus: Welche Lichtquelle bringt an der Wand die meiste Energie auf eine kleine Stelle?', 'Predict: which source puts the most energy on a small spot on the wall?') };
  const mW = t.fmt.num(LIGHT_POWER_W * 1000, 0);
  if (s.source === 'laser') {
    const th = divergence(SPECTRA.laser.nm * 1e-9, s.d0) * 1000;
    return { tone: 'ok', text: say(t, `Nur ${mW} mW Licht, aber auf einer kleinen Stelle. Völlig parallel ist der Strahl nicht: Beugung öffnet ihn (hier θ ≈ ${t.fmt.fixed(th, 2)} mrad). Ein dünnerer Strahl läuft stärker auseinander.`, `Only ${mW} mW of light, but on a small spot. The beam is not perfectly parallel: diffraction spreads it (here θ ≈ ${t.fmt.fixed(th, 2)} mrad). A thinner beam spreads more.`) };
  }
  if (s.source === 'led') return { tone: 'info', text: say(t, `Gleiche ${mW} mW: Die Linse bündelt die LED nur grob (30°), und ihr Licht ist nicht nur eine Farbe.`, `Same ${mW} mW: the lens focuses the LED only roughly (30°), and its light is not a single colour.`) };
  return { tone: 'info', text: say(t, `Gleiche ${mW} mW Licht verteilen sich auf eine Kugel. Die Farben sind breit gemischt.`, `The same ${mW} mW of light spread over a sphere. Its colours are widely mixed.`) };
}

export function lightShots(v: Pick<View, 'lang'>, s: LightState): Shot[] {
  if (s.source === 'lamp')
    return [
      { key: 'gluehlampe', caption: say(v, 'Glühlampe', 'light bulb') },
      { key: 'halogen', caption: say(v, 'Halogenlampe', 'halogen lamp') },
      { key: 'taschenlampe', caption: say(v, 'Taschenlampe mit Spiegel', 'torch with reflector') },
      { key: 'prisma', caption: say(v, 'Prisma zerlegt Weiß', 'a prism splits white light') },
    ];
  if (s.source === 'led')
    return [
      { key: 'led', caption: say(v, 'LED-Lampe', 'LED lamp') },
      { key: 'taschenlampe', caption: say(v, 'gebündelt mit Linse', 'focused by a lens') },
      { key: 'prisma', caption: say(v, 'Farben trennen', 'separating colours') },
      { key: 'neon', caption: say(v, 'auch Leuchtröhren sind farbig', 'discharge tubes are coloured') },
    ];
  return [
    { key: 'hene', caption: say(v, 'He-Ne-Laser', 'He–Ne laser') },
    { key: 'pointer', caption: say(v, 'Pointer (ausgeschaltet)', 'pointer (switched off)') },
    { key: 'diode', caption: say(v, 'Laserdiode', 'laser diode') },
    { key: 'glasfaser', caption: say(v, 'Laserlicht in Glasfasern', 'laser light in fibres') },
  ];
}

/** Quelle links, Wand rechts; das Licht breitet sich dorthin aus. */
function scene(v: View, rr: Rect, s: LightState): void {
  card(v, rr);
  const g = v.g;
  const sx = rr.x + 40;
  const wx = rr.x + rr.w - 36;
  const cy = rr.y + rr.h * 0.52;
  const color = s.source === 'lamp' ? warnColor(v) : badColor(v);
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.18);
  g.fillRect(wx, rr.y + 28, 8, rr.h - 42);
  const d = spotDiameter(s.source, s.D, s.d0);
  // Fleckhöhe schematisch (wahre Größe steht in der Tabelle): wächst mit dem Logarithmus
  const half = d === null ? rr.h : Math.min((rr.h - 50) / 2, Math.max(1.5, 14 * Math.log10(1 + d * 200)));
  if (s.source === 'lamp') {
    g.strokeStyle = withAlpha(color, 0.6);
    g.lineWidth = 2;
    for (let a = 0; a < 16; a++) {
      const w = (a * Math.PI) / 8;
      g.beginPath();
      g.moveTo(sx + 12 * Math.cos(w), cy + 12 * Math.sin(w));
      g.lineTo(sx + 34 * Math.cos(w), cy + 34 * Math.sin(w));
      g.stroke();
    }
  } else {
    g.fillStyle = withAlpha(color, s.source === 'laser' ? 0.55 : 0.18);
    g.beginPath();
    g.moveTo(sx + 6, cy - (s.source === 'laser' ? 1.5 : 6));
    g.lineTo(wx, cy - (s.hidden ? 4 : half));
    g.lineTo(wx, cy + (s.hidden ? 4 : half));
    g.lineTo(sx + 6, cy + (s.source === 'laser' ? 1.5 : 6));
    g.closePath();
    g.fill();
  }
  g.restore();
  dot(v, sx, cy, 8, color);
  text(v, sourceName(v, s.source), rr.x + 10, rr.y + 18, { weight: 700 });
  text(v, say(v, `Wand in ${v.fmt.num(s.D, 0)} m`, `wall at ${v.fmt.num(s.D, 0)} m`), wx + 8, rr.y + 18, { align: 'right', color: v.th.muted, size: 12 });
}

function spectrum(v: View, rr: Rect, s: LightState): void {
  card(v, rr);
  const a = axes(v, rr, { xMin: 400, xMax: 800, yMax: 1.25, xTicks: [400, 500, 600, 700, 800], xLabel: say(v, 'Wellenlänge in nm', 'wavelength in nm'), yLabel: say(v, 'Spektrum (relativ)', 'spectrum (relative)'), yNumbers: false });
  for (const src of ['lamp', 'led', 'laser'] as const) {
    const active = src === s.source;
    const color = active ? (src === 'lamp' ? warnColor(v) : src === 'led' ? okColor(v) : badColor(v)) : withAlpha(v.th.text, 0.3);
    if (src === 'laser') {
      const x = a.x(SPECTRA.laser.nm);
      polyline(v, [[x, a.y(0)], [x, a.y(1)]], color, active ? 3 : 1.5);
      continue;
    }
    polyline(v, Array.from({ length: 101 }, (_, i) => [a.x(400 + i * 4), a.y(spectrumRel(src, 400 + i * 4))] as const), color, active ? 2.4 : 1.2);
  }
  text(v, say(v, 'Lampe', 'bulb'), a.x(790), a.y(0.5), { size: 12, color: v.th.muted, align: 'right' });
  text(v, 'LED', a.x(595), a.y(0.82), { size: 12, color: v.th.muted, align: 'right' });
}

/** Wellenzug: Laser gleichmäßig, LED und Lampe mit Phasensprüngen (Länge schematisch). */
function wave(v: View, rr: Rect, s: LightState, phase: number): void {
  card(v, rr);
  const seg = s.source === 'laser' ? 100000 : s.source === 'led' ? 90 : 26;
  const x0 = rr.x + 10;
  const w = rr.w - 20;
  const cy = rr.y + rr.h * 0.62;
  const amp = Math.min(rr.h * 0.22, 20);
  const rand = seededRandom(5);
  const jumps = Array.from({ length: 40 }, () => rand() * Math.PI * 2);
  const pts: [number, number][] = [];
  for (let i = 0; i <= w; i += 2) {
    const part = Math.floor(i / seg);
    const off = seg > 1000 ? 0 : jumps[part % jumps.length]!;
    pts.push([x0 + i, cy + amp * Math.sin(i / 5 - phase * Math.PI * 2 + off)]);
  }
  polyline(v, pts, s.source === 'lamp' ? warnColor(v) : s.source === 'led' ? okColor(v) : mainColor(v), 2);
  text(v, s.source === 'laser' ? say(v, 'Welle bleibt lange im Takt', 'the wave stays in step') : say(v, 'Phase springt oft (schematisch)', 'phase jumps often (schematic)'), x0, rr.y + 18, { size: 12, color: v.th.muted });
}

export function drawLight(v: View, r: Rect, s: LightState, phase: number): void {
  title(v, say(v, 'Lampe, LED, Laser', 'Bulb, LED, laser'), r.w);
  let y = r.y + 30;
  y += chips(v, r.x + 8, y, r.w - 16, (['lamp', 'led', 'laser'] as const).map((id) => ({ id: `src-${id}`, label: sourceName(v, id), active: s.source === id })), 3, 30) + 8;
  const p = page(v, r, y);
  const rows = lightRows(v, s);
  const head = [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')];
  if (p.wide) {
    const sh = Math.min(170, (p.bottom - y) * 0.32);
    scene(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    const wh = Math.min(110, (p.bottom - y - sh) * 0.3);
    wave(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: wh }, s, phase);
    spectrum(v, { x: p.left.x, y: y + sh + wh + 16, w: p.left.w, h: Math.min(220, p.bottom - y - sh - wh - 16) }, s);
    const h = table(v, p.right.x, y, p.right.w, head, rows, { widths: [1.25, 1], rowH: 26 });
    tail(v, p, y + h + 8, lightMessage(v, s), lightShots(v, s));
  } else {
    const avail = p.limit - y;
    const sh = Math.min(120, avail * 0.28);
    scene(v, { x: p.left.x, y, w: p.left.w, h: sh }, s);
    const wh = 62;
    wave(v, { x: p.left.x, y: y + sh + 8, w: p.left.w, h: wh }, s, phase);
    let yy = y + sh + wh + 16;
    yy += table(v, p.left.x, yy, p.left.w, head, rows, { widths: [1.3, 1], rowH: 19 }) + 8;
    if (p.limit - yy >= 130) {
      const ch = Math.min(150, p.limit - yy);
      spectrum(v, { x: p.left.x, y: yy, w: p.left.w, h: ch }, s);
      yy += ch + 8;
    }
    tail(v, p, yy, lightMessage(v, s), lightShots(v, s));
  }
}
