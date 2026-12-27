/**
 * Ansicht „Struktur und Wärme“: Probe einer Kunststoffklasse auf der
 * Heizplatte und im Spannrahmen (Stoff), Ketten mit Vernetzungen und
 * Kristallbereichen im Teilchenbild (Teilchen), Modul-Temperatur-Kurve mit
 * Zustand (Symbol).
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawMagneticStirrer, drawThermometer, mixColor } from '../../../sim-core/chem';
import { superscript } from './format';
import { axes, card, cardTitle, clipTo, dot, label, loc, paragraph, polyline, table, type View } from './common';
import { CLASS, CLASSES, chainSet, hash, logModulus, meltFraction, mobility, stateAt, stretch, T_MAX, T_MIN, type Chains, type ClassId, type Pt, type State } from './model';

export interface StructView {
  cls: ClassId;
  T: number;
  /** Dehnung beim Ziehen (Anteil) */
  e: number;
  /** losgelassen */
  released: boolean;
  numbers: boolean;
  simple: boolean;
}

/** Farbe der Probe je Klasse */
const SAMPLE_SERIES: Record<ClassId, number> = { amorph: 5, teilkrist: 0, elastomer: 4, duroplast: 3 };

/** Bildschlüssel des Gegenstands je Klasse (Runde 20) */
const CLASS_PHOTO: Record<ClassId, string> = { amorph: 'ps', teilkrist: 'pehd', elastomer: 'gummiring', duroplast: 'bakelit' };

const cache = new Map<ClassId, Chains>();
function chainsOf(c: ClassId): Chains {
  let ch = cache.get(c);
  if (!ch) {
    ch = chainSet(c);
    cache.set(c, ch);
  }
  return ch;
}

export function drawStructure(v: View, r: Rect, s: StructView): void {
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const leftW = narrow ? r.w - 2 * pad : Math.round((r.w - 3 * pad) * 0.55);
  const left: Rect = { x: pad, y: pad, w: leftW, h: narrow ? Math.round(r.h * 0.46) : r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - leftW - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawLab(v, left, s));
  clipTo(v, right, () => drawCurve(v, right, s));
}

/** sichtbare Dehnung: beim Ziehen e, nach dem Loslassen der bleibende Teil */
export function shownStrain(s: StructView): { strain: number; broken: boolean } {
  const res = stretch(s.cls, s.T, s.e);
  if (res.broken) return { strain: 0, broken: true };
  return { strain: s.released ? res.permanent : s.e, broken: false };
}

function drawLab(v: View, r: Rect, s: StructView): void {
  const g = v.g;
  const k = CLASS[s.cls];
  card(v, r, v.th.series[2]);
  const y0 = cardTitle(v, r, `${loc(v, k.name)}: ${loc(v, k.example)}`, v.th.series[2]);
  const st = stateAt(s.cls, s.T);
  const labH = Math.min(190, (r.y + r.h - y0) * 0.48);
  const x0 = r.x + 14;
  const w = r.w - 28;
  // Heizplatte mit Probe und Thermometer
  const plateW = Math.min(170, w * 0.36);
  // Abstand links: die Zahlen am Thermometer liegen neben der Heizplatte, nicht darauf
  const px = x0 + plateW / 2 + 48;
  const floor = y0 + labH - 6;
  const { plateY } = drawMagneticStirrer(g, { x: px, y: floor, w: plateW, h: Math.min(46, labH * 0.32), theme: v.th, on: s.T > 30, image: v.image('heizruehrer') });
  drawSample(v, px, plateY, Math.min(100, plateW * 0.62), s, st);
  drawThermometer(g, { x: x0 + 8, top: y0 + 4, bottom: floor - 4, theme: v.th, lang: v.lang, value: s.T, min: T_MIN, max: T_MAX, labelStep: labH < 165 ? 150 : 100, step: 25, scale: labH > 110 });
  // Spannrahmen rechts
  const fx = px + plateW / 2 + 24;
  const fw = x0 + w - fx;
  if (fw > 90) drawFrame(v, { x: fx, y: y0 + 8, w: fw, h: labH - 20 }, s);
  // Teilchenbild
  const py = y0 + labH + 6;
  // unter dem Teilchenbild: Legende und Zustandszeile
  const pr: Rect = { x: x0, y: py, w, h: r.y + r.h - py - 48 };
  drawChains(v, pr, s, st);
  label(v, v.tr(`state_${st}`), x0, r.y + r.h - 16, { size: 12.5, weight: 650, color: stateColor(v, st) });
}

function stateColor(v: View, st: State): string {
  return st === 'glas' ? v.th.series[0]! : st === 'zaeh' ? v.th.series[4]! : st === 'gummi' ? v.th.series[2]! : st === 'schmelze' ? v.th.series[3] ?? v.th.series[1]! : v.th.series[1]!;
}

/** Probe auf der Heizplatte: Block, durchhängend, Pfütze oder verkohlt */
function drawSample(v: View, cx: number, base: number, w: number, s: StructView, st: State): void {
  const g = v.g;
  let col = mixColor(v.th.bg, v.th.series[SAMPLE_SERIES[s.cls]]!, s.cls === 'elastomer' ? 0.6 : 0.3);
  if (s.cls === 'teilkrist' && meltFraction(s.cls, s.T) > 0.5) col = mixColor(v.th.bg, v.th.series[5]!, 0.2);
  if (st === 'zersetzt') col = mixColor(col, v.th.dark ? v.th.bg : v.th.text, 0.75);
  g.save();
  g.fillStyle = col;
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.2;
  const h = w * 0.32;
  if (st === 'schmelze') {
    // Pfütze: breit und flach
    g.beginPath();
    g.ellipse(cx, base - h * 0.18, w * 0.78, h * 0.28, 0, Math.PI, 0);
    g.closePath();
    g.globalAlpha = 0.9;
    g.fill();
    g.stroke();
  } else if (st === 'gummi' && s.cls === 'amorph') {
    // weich: Ecken sinken ein
    g.beginPath();
    g.moveTo(cx - w * 0.56, base);
    g.quadraticCurveTo(cx - w * 0.5, base - h * 0.75, cx - w * 0.3, base - h * 0.85);
    g.lineTo(cx + w * 0.3, base - h * 0.85);
    g.quadraticCurveTo(cx + w * 0.5, base - h * 0.75, cx + w * 0.56, base);
    g.closePath();
    g.fill();
    g.stroke();
  } else {
    roundRect(g, cx - w / 2, base - h, w, h, 3);
    g.fill();
    g.stroke();
    if (st === 'glas' || st === 'zaeh') {
      g.strokeStyle = withAlpha(v.th.dark ? v.th.text : v.th.bg, 0.6);
      g.beginPath();
      g.moveTo(cx - w * 0.4, base - h * 0.75);
      g.lineTo(cx + w * 0.1, base - h * 0.75);
      g.stroke();
    }
  }
  // Rauch bei Zersetzung
  if (st === 'zersetzt') {
    g.strokeStyle = withAlpha(v.th.muted, 0.55);
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const sx = cx + (i - 1) * w * 0.28;
      const ph = v.still ? 0 : v.time * 1.4 + i;
      g.beginPath();
      for (let k = 0; k <= 12; k++) {
        const yy = base - h - 4 - k * 4;
        const xx = sx + Math.sin(ph + k * 0.6) * 4;
        if (k === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
  }
  g.restore();
}

/** Spannrahmen: zwei Klemmen, Probestreifen gedehnt, nach dem Loslassen oder gebrochen */
function drawFrame(v: View, r: Rect, s: StructView): void {
  const g = v.g;
  const sh = shownStrain(s);
  const cy = r.y + r.h * 0.55;
  const L0 = Math.min(r.w * 0.3, 80);
  const maxL = r.w - 40;
  const len = Math.min(maxL, L0 * (1 + sh.strain));
  const xL = r.x + 14;
  const thick = 12 / Math.sqrt(1 + sh.strain);
  g.save();
  // Schiene
  g.strokeStyle = withAlpha(v.th.axis, 0.6);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(r.x, cy + 22);
  g.lineTo(r.x + r.w, cy + 22);
  g.stroke();
  const clamp = (x: number) => {
    g.fillStyle = mixColor(v.th.text, v.th.bg, 0.45);
    roundRect(g, x - 7, cy - 16, 14, 38, 3);
    g.fill();
  };
  g.fillStyle = mixColor(v.th.bg, v.th.series[SAMPLE_SERIES[s.cls]]!, s.cls === 'elastomer' ? 0.6 : 0.3);
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1;
  if (sh.broken) {
    const gap = 10;
    const half = L0 / 2 - gap / 2;
    roundRect(g, xL, cy - 6, half, 12, 2);
    g.fill();
    g.stroke();
    roundRect(g, xL + L0 * (1 + Math.min(s.e, 1)) - half, cy - 6, half, 12, 2);
    g.fill();
    g.stroke();
    clamp(xL);
    clamp(xL + L0 * (1 + Math.min(s.e, 1)));
  } else {
    roundRect(g, xL, cy - thick / 2, len, thick, 2);
    g.fill();
    g.stroke();
    clamp(xL);
    // rechte Klemme: beim Ziehen am Streifen, losgelassen frei daneben
    const xr = s.released ? xL + Math.min(maxL, L0 * (1 + s.e)) : xL + len;
    clamp(xr);
    if (s.released && Math.abs(xr - (xL + len)) > 3) {
      g.strokeStyle = withAlpha(v.th.muted, 0.7);
      g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(xL + len, cy);
      g.lineTo(xr - 7, cy);
      g.stroke();
    }
  }
  g.restore();
  // Beschriftung
  const txt = s.e <= 0 ? v.tr('frameIdle') : sh.broken ? v.tr('frameBroken') : s.released ? v.tr('frameReleased', { p: v.fmt.num(sh.strain * 100, 0) }) : v.tr('frameHeld', { p: v.fmt.num(s.e * 100, 0) });
  // Foto eines Gegenstands aus dem Stoff der Klasse (PS, PE-HD, Gummi, Bakelit) oben rechts über dem Spannrahmen
  const photo = v.image(CLASS_PHOTO[s.cls]);
  const ps = Math.min(48, cy - 20 - (r.y + 2));
  const showPhoto = !!photo && photo.width > 0 && ps >= 34;
  if (showPhoto) drawImageFit(g, photo!, { x: r.x + r.w - ps, y: r.y + 2, w: ps, h: ps });
  paragraph(v, txt, r.x, r.y + 4, showPhoto ? r.w - ps - 6 : r.w, { size: 11, color: v.th.muted, maxLines: 3, whole: true });
}

/** Teilchenbild: Ketten, Vernetzungen, Kristallbereiche */
function drawChains(v: View, r: Rect, s: StructView, st: State): void {
  const g = v.g;
  const ch = chainsOf(s.cls);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.07 : 0.04);
  g.fill();
  g.clip();
  const sh = shownStrain(s);
  const e = sh.broken ? 0 : sh.strain;
  const m = mobility(st);
  const melt = meltFraction(s.cls, s.T);
  const amp = v.still ? 0 : m * 0.018;
  const t = v.time;
  // Fließen: unvernetzte Ketten der Schmelze driften
  const drift = st === 'schmelze' && !v.still ? t * 0.02 : 0;
  const side = Math.min(r.w, r.h * 1.6);
  const pos = (ci: number, pi: number): Pt => {
    const a = ch.chains[ci]![pi]!;
    const b = ch.molten[ci]![pi]!;
    const f = ch.crystal[ci] ? melt : 0;
    let x = a.x + (b.x - a.x) * f;
    let y = a.y + (b.y - a.y) * f;
    x += Math.sin(t * 3.1 + ci * 1.7 + pi * 0.9) * amp + drift * Math.sin(ci * 2.3);
    y += Math.cos(t * 2.7 + ci * 1.3 + pi * 1.1) * amp + drift * Math.cos(ci * 1.9) * 0.5;
    // Dehnung: in x gestreckt, in y gestaucht (Volumen bleibt)
    x = 0.5 + (x - 0.5) * (1 + e);
    y = 0.5 + (y - 0.5) / Math.sqrt(1 + e);
    return { x: r.x + r.w / 2 + (x - 0.5) * side, y: r.y + r.h / 2 + (y - 0.5) * (side / 1.6) };
  };
  // Kristallbereiche hinterlegen
  if (s.cls === 'teilkrist' && melt < 1) {
    ch.crystal.forEach((c, ci) => {
      if (!c) return;
      const pts = ch.chains[ci]!.map((_, pi) => pos(ci, pi));
      const xs = pts.map((p) => p.x);
      const ys = pts.map((p) => p.y);
      g.fillStyle = withAlpha(v.th.series[4]!, 0.14 * (1 - melt));
      roundRect(g, Math.min(...xs) - 6, Math.min(...ys) - 6, Math.max(...xs) - Math.min(...xs) + 12, Math.max(...ys) - Math.min(...ys) + 12, 6);
      g.fill();
    });
  }
  const colors = [v.th.series[0]!, v.th.series[1]!, v.th.series[2]!, v.th.series[4]!, v.th.series[3] ?? v.th.series[0]!];
  g.lineCap = 'round';
  g.lineJoin = 'round';
  ch.chains.forEach((c, ci) => {
    g.strokeStyle = st === 'zersetzt' ? withAlpha(mixColor(colors[ci % colors.length]!, v.th.dark ? v.th.bg : v.th.text, 0.6), 0.8) : colors[ci % colors.length]!;
    g.lineWidth = 2.2;
    g.beginPath();
    for (let pi = 0; pi < c.length; pi++) {
      const p = pos(ci, pi);
      // zersetzt: Ketten in Bruchstücke zerlegt
      if (pi === 0 || (st === 'zersetzt' && hash(ci * 31 + pi) < 0.22)) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.stroke();
  });
  // Vernetzungen
  g.strokeStyle = v.th.text;
  g.fillStyle = v.th.text;
  g.lineWidth = 2.4;
  for (const [a, pa, b, pb] of ch.links) {
    if (st === 'zersetzt' && hash(a * 7 + pa) < 0.5) continue;
    const A = pos(a, pa);
    const B = pos(b, pb);
    g.beginPath();
    g.moveTo(A.x, A.y);
    g.lineTo(B.x, B.y);
    g.stroke();
    for (const P of [A, B]) {
      g.beginPath();
      g.arc(P.x, P.y, 2.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  // kleine Gasmoleküle bei der Zersetzung
  if (st === 'zersetzt') {
    g.fillStyle = withAlpha(v.th.muted, 0.8);
    for (let i = 0; i < 26; i++) {
      const yy = (hash(i * 3) - (v.still ? 0 : (t * 0.08) % 1) + 1) % 1;
      g.beginPath();
      g.arc(r.x + hash(i * 5) * r.w, r.y + yy * r.h, 2, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  // Legende
  const ly = r.y + r.h + 11;
  const items: string[] = [v.tr('legChain')];
  if (CLASS[s.cls].links) items.push(v.tr('legLink'));
  if (s.cls === 'teilkrist') items.push(v.tr('legCrystal'));
  label(v, items.join(' · '), r.x + 2, ly, { size: 11, color: v.th.muted });
}

/** Modul-Temperatur-Kurve mit Zustand und Kennzahlen */
function drawCurve(v: View, r: Rect, s: StructView): void {
  card(v, r, v.th.series[4]);
  const y = cardTitle(v, r, v.tr('curveTitle'), v.th.series[4]);
  const k = CLASS[s.cls];
  const st = stateAt(s.cls, s.T);
  // Tabelle nur, wenn die Karte hoch genug ist; sonst bekommt die Kurve den Platz
  const showTable = s.numbers && !s.simple && r.h >= 400;
  const infoH = s.simple ? 82 : showTable ? 170 : 110;
  const ax = axes(v, { x: r.x + 6, y, w: r.w - 18, h: Math.max(120, r.y + r.h - y - infoH) }, {
    x0: T_MIN,
    x1: T_MAX,
    y0: 3.5,
    y1: 10,
    xTicks: [-100, 0, 100, 200, 300],
    yTicks: [4, 5, 6, 7, 8, 9, 10],
    xLabel: v.tr('axisT'),
    yLabel: v.tr('axisE'),
    xFmt: (x) => v.fmt.num(x, 0),
    yFmt: (n) => (n % 2 === 0 ? `10${superscript(n)}` : ''),
    padLeft: 42,
  });
  const curve = (c: ClassId): [number, number][] => {
    const pts: [number, number][] = [];
    const td = CLASS[c].td;
    for (let T = T_MIN; T <= Math.min(T_MAX, td); T += 2) pts.push([T, logModulus(c, T)]);
    return pts;
  };
  for (const c of CLASSES) if (c !== s.cls) polyline(v, ax, curve(c), withAlpha(v.th.muted, 0.5), { width: 1.4, dash: [5, 4] });
  polyline(v, ax, curve(s.cls), v.th.series[4]!, { width: 2.8 });
  // Zersetzung: Kreuz am Ende
  const g = v.g;
  const tdx = ax.X(Math.min(T_MAX, k.td));
  const tdy = ax.Y(logModulus(s.cls, k.td));
  g.save();
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(tdx - 5, tdy - 5);
  g.lineTo(tdx + 5, tdy + 5);
  g.moveTo(tdx + 5, tdy - 5);
  g.lineTo(tdx - 5, tdy + 5);
  g.stroke();
  // senkrechte Linie bei T
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.6);
  g.setLineDash([4, 4]);
  g.beginPath();
  g.moveTo(ax.X(s.T), ax.top);
  g.lineTo(ax.X(s.T), ax.bottom);
  g.stroke();
  g.restore();
  // Marken Tg und Tm
  if (!s.simple) {
    label(v, 'T_g', Math.max(ax.X(k.tg), ax.left + 14), ax.top + 6, { size: 10.5, align: 'center', color: v.th.muted, halo: true });
    if (k.tm !== null) label(v, s.cls === 'teilkrist' ? 'T_m' : 'T_f', ax.X(k.tm), ax.top + 20, { size: 10.5, align: 'center', color: v.th.muted, halo: true });
  }
  if (st !== 'zersetzt') dot(v, ax.X(s.T), ax.Y(logModulus(s.cls, s.T)), v.th.series[4]!, 5, true);
  // Zustandsbereiche benennen
  const x0 = r.x + 16;
  const w = r.w - 32;
  let ty = r.y + r.h - infoH + 8;
  label(v, v.tr('nowLine', { T: v.fmt.num(s.T, 0), s: v.tr(`state_${st}`) }), x0, ty + 4, { size: 13, weight: 650, color: stateColor(v, st) });
  ty += 20;
  if (showTable) {
    const E = Math.pow(10, logModulus(s.cls, s.T));
    const rows = [
      [v.tr('rowTg'), `${v.fmt.num(k.tg, 0)} °C`],
      [v.tr(s.cls === 'teilkrist' ? 'rowTm' : 'rowTf'), k.tm === null ? v.tr('none') : `${v.fmt.num(k.tm, 0)} °C`],
      [v.tr('rowTd'), `${v.fmt.num(k.td, 0)} °C`],
      [v.tr('rowE'), st === 'zersetzt' ? '–' : E >= 1e9 ? `${v.fmt.num(E / 1e9, 1)} GPa` : E >= 1e6 ? `${v.fmt.num(E / 1e6, 0)} MPa` : `${v.fmt.num(E / 1e3, 0)} kPa`],
    ];
    ty += table(v, x0, ty - 2, w, [0, 0.62], [v.tr('colQty'), v.tr('colVal')], rows, { size: 11.5, rowH: 18, align: ['left', 'right'] }) + 6;
  }
  paragraph(v, v.tr(s.simple ? `simple_${s.cls}` : `explain_${st}`), x0, ty - 2, w, { size: 11.5, color: v.th.muted, maxLines: 3, whole: true });
}
