/**
 * Zeichenhilfen „Merkmale der chemischen Reaktion“: Stoffe im Reagenzglas
 * (Körner, Reaktionsfront, Glühen, Schmelze), Reagenzglashalter, Tiegelzange
 * mit Magnesiumband, Hufeisenmagnet, aufsteigendes Gas und kleine Bilder der
 * Alltagsvorgänge.
 *
 * Stofffarben sind Materialfarben mit Variante für den dunklen Hintergrund
 * (wie in anderen Chemie-Simulationen); alle übrigen Farben kommen aus dem Theme.
 */
import { drawImageFit, roundRect, withAlpha } from '../../../sim-core';
import { mixColor, type ChemTheme } from '../../../sim-core/chem';
import { glowStrength, SUBSTANCES, type MaterialColor, type ProcessIcon, type Reaction, type SubstanceId } from './model';

/** Foto aus `images` */
type Photo = CanvasImageSource & { width: number; height: number };

const MATERIAL: Readonly<Record<MaterialColor, [string, string]>> = {
  grey: ['#7d838a', '#a3a9b0'],
  yellow: ['#e2c01c', '#efd440'],
  black: ['#2f3034', '#5b5d63'],
  copper: ['#b5603a', '#d27c50'],
  blueblack: ['#2a3247', '#58648a'],
  silver: ['#c4c9cf', '#d8dce1'],
  white: ['#f3f2ec', '#ebe9e2'],
  brownblack: ['#3d2b22', '#6e5546'],
  green: ['#3c9668', '#52b07f'],
  amber: ['#c2661a', '#da8434'],
  none: ['rgba(0,0,0,0)', 'rgba(0,0,0,0)'],
};

/** Materialfarbe für hellen bzw. dunklen Hintergrund */
export function materialColor(c: MaterialColor, t: Pick<ChemTheme, 'dark'>): string {
  return MATERIAL[c][t.dark ? 1 : 0];
}

export const substanceColor = (id: SubstanceId, t: Pick<ChemTheme, 'dark'>): string => materialColor(SUBSTANCES[id].color, t);

/** Kontur für helle Stoffe auf hellem Grund */
const edgeOf = (fill: string, t: ChemTheme) => mixColor(fill, t.dark ? '#ffffff' : '#000000', 0.35);

/** Deterministische Körner (Lage 0 … 1, Größe) */
export function grains(n: number, seed: number): { u: number; v: number; s: number; k: number }[] {
  let s = seed >>> 0 || 1;
  const rnd = () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
  return Array.from({ length: n }, () => ({ u: rnd(), v: rnd(), s: 0.6 + rnd() * 0.8, k: rnd() }));
}

const GRAINS = grains(170, 42);

/** Innenraum eines senkrechten Reagenzglases bis zur Höhe `fillH` (runder Boden) */
function tubeInnerPath(g: CanvasRenderingContext2D, x: number, bottom: number, hw: number, fillH: number): void {
  const top = bottom - fillH;
  g.beginPath();
  g.moveTo(x - hw, top);
  g.lineTo(x - hw, bottom - hw);
  g.arc(x, bottom - hw, hw, Math.PI, 0, true);
  g.lineTo(x + hw, top);
  g.closePath();
}

export interface TubeContentOptions {
  x: number;
  /** tiefster Punkt innen */
  bottom: number;
  /** innere halbe Breite */
  hw: number;
  /** Füllhöhe des Stoffs in px */
  fillH: number;
  theme: ChemTheme;
  reaction: Reaction;
  /** Umsatz 0 … 1 */
  X: number;
  /** Temperatur in °C */
  T: number;
  /** momentane Geschwindigkeit (für das Aufglühen an der Front) */
  rate: number;
  /** Magnet rechts am Glas: 0 = kein Magnet, 1 = Magnet angelegt */
  magnet: number;
  time: number;
}

/**
 * Stoffe im Reagenzglas: unten (dort heizt der Brenner) zuerst das Produkt,
 * darüber die Front mit Glühen, oben das Gemisch der Edukte. Beim Schmelzen
 * fließen die Körner zu einer Schmelze mit ebener Oberfläche zusammen.
 */
export function drawTubeContents(g: CanvasRenderingContext2D, o: TubeContentOptions): void {
  const t = o.theme;
  const r = o.reaction;
  const X = Math.max(0, Math.min(1, o.X));
  const solidReactants = r.reactants.filter((e) => SUBSTANCES[e].phase === 's');
  const solidProducts = r.products.filter((e) => SUBSTANCES[e].phase !== 'g');
  g.save();
  // Schmelzen: flüssiger Anteil sinkt zusammen (Schmelze dichter gepackt)
  if (!r.chemical) {
    const liquidH = o.fillH * 0.78 * X;
    const solidH = o.fillH * (1 - X);
    tubeInnerPath(g, o.x, o.bottom, o.hw, o.fillH);
    g.clip();
    if (liquidH > 0.5) {
      const amber = materialColor('amber', t);
      const yellow = materialColor('yellow', t);
      // je heißer, desto dunkler (braunrot) – nur angedeutet
      const hot = Math.max(0, Math.min(1, (o.T - 119) / 40));
      const lg = g.createLinearGradient(o.x - o.hw, 0, o.x + o.hw, 0);
      const col = mixColor(mixColor(yellow, amber, 0.55), amber, hot);
      lg.addColorStop(0, mixColor(col, '#000000', 0.2));
      lg.addColorStop(0.45, mixColor(col, '#ffffff', 0.15));
      lg.addColorStop(1, mixColor(col, '#000000', 0.25));
      g.fillStyle = lg;
      g.fillRect(o.x - o.hw - 1, o.bottom - liquidH, o.hw * 2 + 2, liquidH + 1);
      g.strokeStyle = withAlpha('#ffffff', 0.55);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(o.x - o.hw, o.bottom - liquidH);
      g.lineTo(o.x + o.hw, o.bottom - liquidH);
      g.stroke();
    }
    // feste Körner oben auf der Schmelze
    drawGrains(g, o, ['s'], o.bottom - liquidH, solidH, 0);
    g.restore();
    return;
  }
  tubeInnerPath(g, o.x, o.bottom, o.hw, o.fillH);
  g.clip();
  // Produkt unten: kompakter (zusammengebacken)
  const prodH = o.fillH * X;
  if (prodH > 0.2 && solidProducts.length) {
    const pc = substanceColor(solidProducts[0]!, t);
    const lg = g.createLinearGradient(o.x - o.hw, 0, o.x + o.hw, 0);
    lg.addColorStop(0, mixColor(pc, '#000000', 0.18));
    lg.addColorStop(0.4, mixColor(pc, '#ffffff', SUBSTANCES[solidProducts[0]!].shiny ? 0.45 : 0.12));
    lg.addColorStop(1, mixColor(pc, '#000000', 0.22));
    g.fillStyle = lg;
    g.fillRect(o.x - o.hw - 1, o.bottom - prodH, o.hw * 2 + 2, prodH + 1);
    // Struktur: kleine Risse/Poren
    g.fillStyle = withAlpha(mixColor(pc, t.dark ? '#ffffff' : '#000000', 0.4), 0.35);
    for (const q of GRAINS.slice(0, 40)) {
      const y = o.bottom - q.v * prodH;
      if (y < o.bottom - prodH + 2) continue;
      g.fillRect(o.x - o.hw + q.u * o.hw * 2, y, 1.6 * q.s, 1.2);
    }
  }
  // Edukte oben als Körnergemisch
  drawGrains(g, o, solidReactants, o.bottom - prodH, o.fillH - prodH, o.magnet);
  // Glühen: um die Front und im gerade entstandenen Produkt
  const glow = glowStrength(o.T);
  if (glow > 0 && r.light !== 'none') {
    const front = o.bottom - prodH;
    const band = Math.max(8, o.fillH * 0.35);
    const flick = 0.85 + 0.15 * Math.sin(o.time * 9);
    const rg = g.createLinearGradient(0, front - band * 0.3, 0, front + band);
    const hot = mixColor('#ff5a1a', '#ffd34a', Math.min(1, glow * 1.2));
    rg.addColorStop(0, withAlpha(hot, 0));
    rg.addColorStop(0.25, withAlpha(hot, 0.9 * glow * flick));
    rg.addColorStop(1, withAlpha('#d8320c', 0.25 * glow));
    g.fillStyle = rg;
    g.fillRect(o.x - o.hw - 1, front - band * 0.3, o.hw * 2 + 2, band * 1.3);
  }
  g.restore();
  // Lichtschein außen (bei hellem Glühen)
  if (glow > 0.3 && r.light !== 'none') {
    const front = o.bottom - prodH;
    const rad = o.hw * (3 + 3 * glow);
    const halo = g.createRadialGradient(o.x, front, 0, o.x, front, rad);
    halo.addColorStop(0, withAlpha('#ffb02e', 0.35 * glow));
    halo.addColorStop(1, withAlpha('#ffb02e', 0));
    g.fillStyle = halo;
    g.fillRect(o.x - rad, front - rad, rad * 2, rad * 2);
  }
}

/** Körnergemisch der Edukte; Eisen wird zum Magneten (rechts) gezogen. */
function drawGrains(g: CanvasRenderingContext2D, o: TubeContentOptions, ids: SubstanceId[], bottom: number, h: number, magnet: number): void {
  if (h <= 0.5 || ids.length === 0) return;
  const t = o.theme;
  const rad = Math.max(1.6, o.hw * 0.16);
  // Grundfarbe als Mischung, damit keine Lücken bleiben
  const base = ids.length === 1 ? substanceColor(ids[0]!, t) : mixColor(substanceColor(ids[0]!, t), substanceColor(ids[1]!, t), 0.5);
  g.fillStyle = mixColor(base, '#000000', 0.12);
  g.fillRect(o.x - o.hw - 1, bottom - h, o.hw * 2 + 2, h + 1);
  for (const q of GRAINS) {
    const idx = ids.length === 1 ? 0 : q.k < 0.5 ? 0 : 1;
    const id = ids[idx]!;
    let u = q.u;
    // Magnet zieht magnetische Körner an die rechte Wand und etwas nach oben
    if (magnet > 0 && SUBSTANCES[id].magnetic) u = u + (0.97 - u) * Math.min(1, magnet) * 0.85;
    const x = o.x - o.hw + rad + u * (o.hw * 2 - 2 * rad);
    const y = bottom - rad - q.v * Math.max(0, h - 2 * rad);
    const c = substanceColor(id, t);
    g.fillStyle = c;
    g.beginPath();
    g.arc(x, y, rad * q.s, 0, Math.PI * 2);
    g.fill();
    if (SUBSTANCES[id].shiny) {
      g.fillStyle = withAlpha('#ffffff', 0.55);
      g.beginPath();
      g.arc(x - rad * 0.3 * q.s, y - rad * 0.3 * q.s, rad * 0.32 * q.s, 0, Math.PI * 2);
      g.fill();
    }
  }
}

/** Reagenzglashalter aus Holz, oben am Glas, Griff nach rechts */
export function drawTubeHolder(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  hw: number,
  len: number,
  t: ChemTheme,
  photo?: Photo | null,
  maxX?: number,
): void {
  if (photo) {
    // Foto (Griff links, Backen rechts) gespiegelt: Backen um das Glas, Griff nach rechts.
    // Nur der Backenteil kommt aus dem Foto, der Griff wird mit der Holzfarbe verlängert.
    const sx = 330;
    const cxp = (578 / 640) * photo.width;
    const cyp = (105 / 192) * photo.height;
    const k0 = (0.8 * (2 * hw + 8)) / ((56 / 640) * photo.width);
    const sxp = (sx / 640) * photo.width;
    const reach = (cxp - sxp) * k0;
    const k = maxX !== undefined && x + reach > maxX ? k0 * Math.max(0.5, (maxX - x) / reach) : k0;
    const handleTop = ((80 - 105) / 192) * photo.height * k;
    const handleH = ((38 / 192) * photo.height) * k;
    const endX = x + (cxp - sxp) * k;
    const ext = Math.max(0, Math.min(len - (endX - x - hw), (maxX ?? endX + len) - endX - 2));
    g.save();
    if (ext > 2) {
      const wood = t.dark ? '#c99a62' : '#dcab6c';
      const lg = g.createLinearGradient(0, y + handleTop, 0, y + handleTop + handleH);
      lg.addColorStop(0, mixColor(wood, '#ffffff', 0.18));
      lg.addColorStop(1, mixColor(wood, '#000000', 0.12));
      g.fillStyle = lg;
      g.fillRect(endX - 1, y + handleTop, ext + 1, handleH);
      g.fillStyle = withAlpha('#000000', 0.18);
      g.fillRect(endX - 1, y + handleTop + handleH - 1.2, ext + 1, 1.2);
      roundRect(g, endX + ext - 3, y + handleTop, 6, handleH, 2.5);
      g.fillStyle = lg;
      g.fill();
    }
    g.translate(x, y);
    g.scale(-k, k);
    g.drawImage(photo, sxp, 0, photo.width - sxp, photo.height, sxp - cxp, -cyp, photo.width - sxp, photo.height);
    g.restore();
    return;
  }
  const wood = t.dark ? '#b88a58' : '#a8743f';
  const metal = t.dark ? '#b9c0c8' : '#7d858f';
  g.save();
  // Klammer
  g.strokeStyle = metal;
  g.lineWidth = 2.4;
  g.beginPath();
  g.ellipse(x, y, hw + 3, 4, 0, 0, Math.PI * 2);
  g.stroke();
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(x + hw + 3, y);
  g.lineTo(x + hw + 18, y + 2);
  g.stroke();
  // Holzgriff
  const lg = g.createLinearGradient(0, y - 5, 0, y + 9);
  lg.addColorStop(0, mixColor(wood, '#ffffff', 0.25));
  lg.addColorStop(1, mixColor(wood, '#000000', 0.25));
  g.fillStyle = lg;
  roundRect(g, x + hw + 16, y - 4, len, 10, 4);
  g.fill();
  g.restore();
}

/**
 * Tiegelzange (von rechts) mit Magnesiumband nach links in die Flamme.
 * `X` = verbrannter Anteil vom linken Ende her; gibt die Lage der Brennstelle zurück.
 */
export function drawTongsWithRibbon(
  g: CanvasRenderingContext2D,
  o: { tipX: number; y: number; len: number; theme: ChemTheme; X: number; burning: number; time: number; photo?: Photo | null },
): { x: number; y: number } {
  const t = o.theme;
  const metal = t.dark ? '#b9c0c8' : '#69717b';
  const ribbonStart = o.tipX;
  const ribbonEnd = o.tipX + o.len * 0.42;
  const burnX = ribbonStart + (ribbonEnd - ribbonStart) * Math.max(0, Math.min(1, o.X));
  g.save();
  // Asche (Magnesiumoxid): weiß, bröselig, hängt nach unten
  const ash = materialColor('white', t);
  if (o.X > 0.01) {
    g.fillStyle = ash;
    g.strokeStyle = edgeOf(ash, t);
    g.lineWidth = 0.8;
    const segs = Math.max(1, Math.round((burnX - ribbonStart) / 5));
    for (let i = 0; i < segs; i++) {
      const x = ribbonStart + (i / segs) * (burnX - ribbonStart);
      const droop = Math.pow(1 - i / segs, 1.5) * 10;
      g.beginPath();
      g.ellipse(x + 2.5, o.y + droop + 1, 3.2, 2.2, 0.3, 0, Math.PI * 2);
      g.fill();
      g.stroke();
    }
  }
  // unverbranntes Band: silbrig glänzend
  if (burnX < ribbonEnd) {
    const mg = materialColor('silver', t);
    const lg = g.createLinearGradient(0, o.y - 2, 0, o.y + 2);
    lg.addColorStop(0, mixColor(mg, '#ffffff', 0.5));
    lg.addColorStop(1, mixColor(mg, '#000000', 0.25));
    g.fillStyle = lg;
    g.fillRect(burnX, o.y - 1.8, ribbonEnd - burnX + 4, 3.6);
    g.strokeStyle = edgeOf(mg, t);
    g.lineWidth = 0.6;
    g.strokeRect(burnX, o.y - 1.8, ribbonEnd - burnX + 4, 3.6);
  }
  // Zange
  if (o.photo) {
    // Foto gespiegelt: Spitzen links am Band, Griffe nach rechts
    const ph = o.photo;
    const k = (o.len * 0.7) / (ph.width * (600 / 640));
    g.save();
    g.translate(ribbonEnd - 1, o.y);
    g.scale(-k, k);
    g.drawImage(ph, -(620 / 640) * ph.width, -(92 / 192) * ph.height);
    g.restore();
  } else {
    g.strokeStyle = metal;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(ribbonEnd - 4, o.y - 2);
    g.quadraticCurveTo(ribbonEnd + o.len * 0.3, o.y - 12, ribbonEnd + o.len * 0.58, o.y - 6);
    g.moveTo(ribbonEnd - 4, o.y + 2);
    g.quadraticCurveTo(ribbonEnd + o.len * 0.3, o.y + 12, ribbonEnd + o.len * 0.58, o.y + 6);
    g.stroke();
  }
  // grelles Licht an der Brennstelle
  if (o.burning > 0.02) {
    const flick = 0.85 + 0.15 * Math.sin(o.time * 23) * Math.sin(o.time * 7);
    const rad = 16 + 46 * o.burning * flick;
    const rg = g.createRadialGradient(burnX, o.y, 0, burnX, o.y, rad);
    rg.addColorStop(0, withAlpha('#ffffff', 1));
    rg.addColorStop(0.25, withAlpha('#ffffff', 0.9 * o.burning));
    rg.addColorStop(0.6, withAlpha('#e8f0ff', 0.35 * o.burning));
    rg.addColorStop(1, withAlpha('#e8f0ff', 0));
    g.fillStyle = rg;
    g.beginPath();
    g.arc(burnX, o.y, rad, 0, Math.PI * 2);
    g.fill();
    // weißer Rauch (Magnesiumoxid)
    for (let i = 0; i < 6; i++) {
      const ph = (o.time * 0.6 + i / 6) % 1;
      g.fillStyle = withAlpha(t.dark ? '#e6e6e6' : '#ffffff', 0.45 * (1 - ph) * o.burning);
      g.beginPath();
      g.arc(burnX + Math.sin(ph * 6 + i) * 6, o.y - 12 - ph * 60, 5 + ph * 10, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
  return { x: burnX, y: o.y };
}

/** Hufeisenmagnet, Pole zeigen nach links auf (x, y) */
export function drawMagnet(g: CanvasRenderingContext2D, x: number, y: number, size: number, t: ChemTheme): void {
  const red = t.dark ? '#e0504a' : '#c8322c';
  const steel = t.dark ? '#c9ced4' : '#9aa1a9';
  const arm = size * 0.26;
  const gap = size * 0.22;
  const len = size * 0.9;
  g.save();
  g.lineCap = 'butt';
  // Bogen
  g.strokeStyle = red;
  g.lineWidth = arm;
  g.beginPath();
  g.moveTo(x + size * 0.32, y - gap / 2 - arm / 2);
  g.lineTo(x + len - gap, y - gap / 2 - arm / 2);
  g.arc(x + len - gap, y, gap / 2 + arm / 2, -Math.PI / 2, Math.PI / 2);
  g.lineTo(x + size * 0.32, y + gap / 2 + arm / 2);
  g.stroke();
  // Polschuhe
  g.fillStyle = steel;
  g.fillRect(x, y - gap / 2 - arm, size * 0.32, arm);
  g.fillRect(x, y + gap / 2, size * 0.32, arm);
  g.fillStyle = t.dark ? t.bg : '#ffffff';
  g.font = `700 ${Math.round(arm * 0.7)}px ${t.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillStyle = t.dark ? '#1b1f26' : '#ffffff';
  g.fillText('N', x + size * 0.48, y - gap / 2 - arm / 2);
  g.fillText('S', x + size * 0.48, y + gap / 2 + arm / 2);
  g.restore();
}

/** Aufsteigendes, farbloses Gas als Schlieren über der Öffnung */
export function drawGasWisps(g: CanvasRenderingContext2D, x: number, y: number, amount: number, time: number, t: ChemTheme): void {
  if (amount <= 0.01) return;
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.55 * Math.min(1, amount));
  g.lineWidth = 1.6;
  g.lineCap = 'round';
  for (let i = 0; i < 4; i++) {
    const ph = (time * 0.7 + i / 4) % 1;
    const yy = y - ph * 46;
    const xx = x + (i - 1.5) * 5;
    g.globalAlpha = 1 - ph;
    g.beginPath();
    g.moveTo(xx, yy + 10);
    g.bezierCurveTo(xx + 6, yy + 4, xx - 6, yy - 2, xx + 2, yy - 10);
    g.stroke();
  }
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Kleine Bilder der Alltagsvorgänge                                   */
/* ------------------------------------------------------------------ */

/**
 * Zeichnet ein einfaches Bild des Vorgangs in ein Quadrat der Größe `s`
 * mit Mittelpunkt (x, y). `after` = Zustand nach dem Vorgang.
 */
export function drawProcessIcon(g: CanvasRenderingContext2D, icon: ProcessIcon, x: number, y: number, s: number, t: ChemTheme, after: boolean, photo?: Photo | null): void {
  if (photo) {
    drawImageFit(g, photo, { x: x - s / 2, y: y - s / 2, w: s, h: s });
    return;
  }
  const line = t.dark ? '#d6dbe2' : '#46505c';
  const water = t.dark ? '#5aa2d8' : '#7dbbe6';
  const glass = withAlpha(t.dark ? '#cfe3f5' : '#9cc3e0', 0.35);
  const u = s / 10;
  g.save();
  g.translate(x, y);
  g.lineWidth = Math.max(1, u * 0.35);
  g.strokeStyle = line;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  const flame = (fx: number, fy: number, h: number) => {
    const fg = g.createLinearGradient(0, fy - h, 0, fy);
    fg.addColorStop(0, withAlpha('#ffd23f', 0.2));
    fg.addColorStop(1, '#ff9d2e');
    g.fillStyle = fg;
    g.beginPath();
    g.moveTo(fx - h * 0.25, fy);
    g.quadraticCurveTo(fx - h * 0.35, fy - h * 0.5, fx, fy - h);
    g.quadraticCurveTo(fx + h * 0.35, fy - h * 0.5, fx + h * 0.25, fy);
    g.closePath();
    g.fill();
  };
  const bubble = (bx: number, by: number, r: number) => {
    g.beginPath();
    g.arc(bx, by, r, 0, Math.PI * 2);
    g.stroke();
  };
  switch (icon) {
    case 'candle': {
      const h = after ? 3 : 5;
      g.fillStyle = t.dark ? '#efe6cf' : '#f6efd9';
      g.fillRect(-1.2 * u, 4 * u - h * u, 2.4 * u, h * u);
      g.strokeRect(-1.2 * u, 4 * u - h * u, 2.4 * u, h * u);
      g.beginPath();
      g.moveTo(0, 4 * u - h * u);
      g.lineTo(0, 3.4 * u - h * u);
      g.stroke();
      flame(0, 3.4 * u - h * u, 3 * u);
      if (after) {
        g.strokeStyle = withAlpha(t.muted, 0.6);
        for (let i = 0; i < 2; i++) {
          g.beginPath();
          g.moveTo(i * u, -2.6 * u - h * u + 4 * u);
          g.quadraticCurveTo(1.2 * u + i * u, -4 * u, i * u, -4.6 * u);
          g.stroke();
        }
      }
      break;
    }
    case 'ice': {
      if (!after) {
        g.fillStyle = withAlpha(water, 0.45);
        roundRect(g, -2.6 * u, -1.6 * u, 5.2 * u, 5 * u, u * 0.8);
        g.fill();
        g.stroke();
        g.strokeStyle = withAlpha('#ffffff', 0.8);
        g.beginPath();
        g.moveTo(-1.6 * u, -0.6 * u);
        g.lineTo(-0.4 * u, -0.6 * u);
        g.stroke();
      } else {
        g.fillStyle = withAlpha(water, 0.7);
        g.beginPath();
        g.ellipse(0, 3 * u, 4 * u, 1.2 * u, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
      break;
    }
    case 'sugar':
    case 'salt': {
      // Glas mit Flüssigkeit, vorher Würfel/Körner daneben
      g.fillStyle = glass;
      g.beginPath();
      g.moveTo(-3 * u, -3 * u);
      g.lineTo(-2.4 * u, 4 * u);
      g.lineTo(2.4 * u, 4 * u);
      g.lineTo(3 * u, -3 * u);
      g.stroke();
      g.fillStyle = withAlpha(icon === 'sugar' ? '#c27a2c' : water, 0.45);
      g.beginPath();
      g.moveTo(-2.8 * u, -1 * u);
      g.lineTo(-2.4 * u, 4 * u);
      g.lineTo(2.4 * u, 4 * u);
      g.lineTo(2.8 * u, -1 * u);
      g.closePath();
      g.fill();
      if (!after) {
        g.fillStyle = '#ffffff';
        if (icon === 'sugar') {
          g.fillRect(-1.6 * u, 2 * u, 1.6 * u, 1.6 * u);
          g.strokeRect(-1.6 * u, 2 * u, 1.6 * u, 1.6 * u);
          g.fillRect(0.3 * u, 2.2 * u, 1.4 * u, 1.4 * u);
          g.strokeRect(0.3 * u, 2.2 * u, 1.4 * u, 1.4 * u);
        } else {
          for (let i = 0; i < 9; i++) {
            g.fillRect((-1.8 + (i % 5) * 0.8) * u, (3 - Math.floor(i / 5) * 0.6) * u, 0.5 * u, 0.5 * u);
          }
        }
      }
      break;
    }
    case 'rust': {
      const iron = materialColor('grey', t);
      const rust = t.dark ? '#c0683a' : '#a5501f';
      g.fillStyle = iron;
      g.fillRect(-4 * u, -0.5 * u, 7 * u, 1.2 * u);
      g.fillRect(-4.6 * u, -1.4 * u, 0.8 * u, 3 * u);
      g.beginPath();
      g.moveTo(3 * u, -0.5 * u);
      g.lineTo(4.6 * u, 0.1 * u);
      g.lineTo(3 * u, 0.7 * u);
      g.fill();
      if (after) {
        g.fillStyle = rust;
        for (let i = 0; i < 7; i++) {
          g.beginPath();
          g.arc((-3.4 + i * 1.0) * u, (i % 2 ? 0 : 0.4) * u, (0.55 + (i % 3) * 0.15) * u, 0, Math.PI * 2);
          g.fill();
        }
      }
      break;
    }
    case 'toast': {
      const bread = after ? (t.dark ? '#b87a3c' : '#a86a2c') : t.dark ? '#f2deb2' : '#f4e2ba';
      g.fillStyle = bread;
      g.beginPath();
      g.moveTo(-3.5 * u, 4 * u);
      g.lineTo(-3.5 * u, -1.5 * u);
      g.bezierCurveTo(-4.5 * u, -4.5 * u, 4.5 * u, -4.5 * u, 3.5 * u, -1.5 * u);
      g.lineTo(3.5 * u, 4 * u);
      g.closePath();
      g.fill();
      g.strokeStyle = after ? mixColor(bread, '#000000', 0.4) : mixColor(bread, '#000000', 0.3);
      g.lineWidth = u * 0.6;
      g.stroke();
      break;
    }
    case 'steam': {
      g.fillStyle = t.dark ? '#7f8894' : '#9aa3ad';
      g.fillRect(-3.6 * u, 0, 7.2 * u, 3.8 * u);
      g.strokeRect(-3.6 * u, 0, 7.2 * u, 3.8 * u);
      g.fillRect(-4.4 * u, 0.4 * u, 0.8 * u, 0.6 * u);
      g.fillRect(3.6 * u, 0.4 * u, 0.8 * u, 0.6 * u);
      g.strokeStyle = withAlpha(t.muted, after ? 0.9 : 0.4);
      for (let i = -1; i <= 1; i++) {
        g.beginPath();
        g.moveTo(i * 1.6 * u, -0.6 * u);
        g.bezierCurveTo((i * 1.6 + 1) * u, -2 * u, (i * 1.6 - 1) * u, -3 * u, i * 1.6 * u, -4.4 * u);
        g.stroke();
      }
      break;
    }
    case 'egg': {
      if (!after) {
        g.fillStyle = t.dark ? '#efe2cc' : '#f6ead6';
        g.beginPath();
        g.ellipse(0, 0.4 * u, 2.9 * u, 3.8 * u, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.ellipse(0, 0.4 * u, 3.6 * u, 3.4 * u, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.fillStyle = t.dark ? '#f0c23a' : '#f2b81e';
        g.beginPath();
        g.arc(0, 0.6 * u, 1.6 * u, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
    case 'fizz': {
      g.fillStyle = withAlpha(water, 0.4);
      g.fillRect(-2.8 * u, -1 * u, 5.6 * u, 5 * u);
      g.beginPath();
      g.moveTo(-3 * u, -3.4 * u);
      g.lineTo(-3 * u, 4 * u);
      g.lineTo(3 * u, 4 * u);
      g.lineTo(3 * u, -3.4 * u);
      g.stroke();
      if (!after) {
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.ellipse(0, -2.4 * u, 2 * u, 0.7 * u, 0, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      } else {
        for (let i = 0; i < 8; i++) bubble((-2 + (i % 4) * 1.3) * u, (3 - Math.floor(i / 4) * 2.2 - (i % 2) * 0.6) * u, 0.42 * u);
      }
      break;
    }
    case 'bulb': {
      if (after) {
        const rg = g.createRadialGradient(0, -1 * u, 0, 0, -1 * u, 5 * u);
        rg.addColorStop(0, withAlpha('#ffe066', 0.9));
        rg.addColorStop(1, withAlpha('#ffe066', 0));
        g.fillStyle = rg;
        g.beginPath();
        g.arc(0, -1 * u, 5 * u, 0, Math.PI * 2);
        g.fill();
      }
      g.fillStyle = glass;
      g.beginPath();
      g.arc(0, -1 * u, 3 * u, Math.PI * 0.75, Math.PI * 2.25);
      g.lineTo(1.2 * u, 3 * u);
      g.lineTo(-1.2 * u, 3 * u);
      g.closePath();
      g.fill();
      g.stroke();
      g.fillStyle = t.dark ? '#9aa1a8' : '#7d838a';
      g.fillRect(-1.3 * u, 3 * u, 2.6 * u, 1.3 * u);
      g.strokeStyle = after ? '#ffb347' : line;
      g.beginPath();
      g.moveTo(-0.8 * u, 2.6 * u);
      g.lineTo(-0.8 * u, -0.6 * u);
      g.lineTo(-0.3 * u, -1.4 * u);
      g.lineTo(0.3 * u, -0.6 * u);
      g.lineTo(0.8 * u, -1.4 * u);
      g.lineTo(0.8 * u, 2.6 * u);
      g.stroke();
      break;
    }
    case 'milk': {
      g.fillStyle = '#ffffff';
      g.beginPath();
      g.moveTo(-2 * u, 4 * u);
      g.lineTo(-2 * u, -1 * u);
      g.lineTo(-1 * u, -2.6 * u);
      g.lineTo(-1 * u, -4 * u);
      g.lineTo(1 * u, -4 * u);
      g.lineTo(1 * u, -2.6 * u);
      g.lineTo(2 * u, -1 * u);
      g.lineTo(2 * u, 4 * u);
      g.closePath();
      g.fill();
      g.stroke();
      if (after) {
        g.fillStyle = t.dark ? '#d8d2a8' : '#e7dfae';
        for (let i = 0; i < 6; i++) {
          g.beginPath();
          g.arc((-1.2 + (i % 3) * 1.2) * u, (1 + Math.floor(i / 3) * 1.6) * u, 0.55 * u, 0, Math.PI * 2);
          g.fill();
        }
      }
      break;
    }
    case 'butter': {
      g.strokeStyle = line;
      g.fillStyle = t.dark ? '#5a5f66' : '#3e434a';
      g.beginPath();
      g.ellipse(0, 2.4 * u, 4 * u, 1.3 * u, 0, 0, Math.PI * 2);
      g.fill();
      g.lineWidth = u * 0.6;
      g.beginPath();
      g.moveTo(4 * u, 2.2 * u);
      g.lineTo(5 * u, 1.6 * u);
      g.stroke();
      g.fillStyle = t.dark ? '#f2dc78' : '#f4d65a';
      if (!after) g.fillRect(-1.4 * u, 0.6 * u, 2.8 * u, 1.6 * u);
      else {
        g.beginPath();
        g.ellipse(0, 2.3 * u, 2.6 * u, 0.7 * u, 0, 0, Math.PI * 2);
        g.fill();
      }
      break;
    }
  }
  g.restore();
}
