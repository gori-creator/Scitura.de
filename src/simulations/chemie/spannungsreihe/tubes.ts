/**
 * Ansichten „Metalle“ und „Halogene“: ein großes Reagenzglas im Ständer mit
 * Tropfflasche daneben und Lupe auf die Teilchen; dazu die Versuchsmatrix,
 * die sich mit den beobachteten Ergebnissen füllt.
 *
 * Der Versuch läuft über `progress` (0 = gerade zusammengegeben, 1 = fertig):
 * Belag wächst, Lösungsfarbe wechselt, Bläschen steigen, bei Halogenen
 * färbt sich die Lösung und (mit Heptan) die obere Phase.
 * Alle Reaktionen laufen gleich schnell – die Reihe sagt nichts über die
 * Geschwindigkeit (wird im Seitenfeld dazugesagt).
 */
import { mixColor, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawTestTube, metalSurfaceColor, redoxRoleColors, type ChemTheme } from '../../../sim-core/chem';
import { drawBench } from './measure';
import { HALOGENS, productIonTint, type HalogenKey, type HalogenResult, type MetalOption, type SolutionOption, type TubeResult } from './model';
import { beginLens, drawHalogenLens, drawLensCaption, drawMetalLens, type Point } from './particles';
import { tintColor, type Box, type Lang } from './util';

type Img = HTMLImageElement | null;

export interface TubeImages {
  bench: Img;
  rack: Img;
  dropper: Img;
  plate: (symbol: string) => Img;
}

/** Geometrie der Szene (Reagenzglas, Flasche, Lupe). */
export interface TubeLayout {
  base: number;
  tube: { x: number; y: number; h: number; w: number };
  bottle: { x: number; y: number; h: number };
  lens: { c: Point; r: number };
  /** Ausschnitt-Ursprung im Glas */
  focus: Point;
}

export function tubeLayout(r: Box): TubeLayout {
  const base = r.y + r.h * 0.9;
  const tubeH = Math.min(r.h * 0.74, r.w * 0.62);
  const tubeW = Math.max(30, tubeH * 0.2);
  const tubeX = r.x + r.w * 0.33;
  const lensR = Math.max(56, Math.min(r.w * 0.2, r.h * 0.28));
  return {
    base,
    tube: { x: tubeX, y: base - tubeH * 0.04, h: tubeH, w: tubeW },
    bottle: { x: r.x + Math.max(36, r.w * 0.1), y: base, h: Math.min(r.h * 0.34, 150) },
    lens: { c: { x: r.x + r.w * 0.73, y: r.y + Math.max(lensR + 46, r.h * 0.38) }, r: lensR },
    focus: { x: tubeX, y: base - tubeH * 0.28 },
  };
}

/** Reagenzglasständer: Foto oder gezeichnete Holzleiste mit Bohrung. */
function drawRack(g: CanvasRenderingContext2D, t: ChemTheme, img: Img, L: TubeLayout): void {
  const w = L.tube.h * 0.72;
  const x = L.tube.x;
  if (img) {
    const scale = w / img.width;
    const ih = img.height * scale;
    g.drawImage(img, x - w / 2, L.base - ih, w, ih);
    return;
  }
  const wood = t.dark ? mixColor(t.series[3]!, '#000000', 0.55) : mixColor(t.series[3]!, '#ffffff', 0.45);
  const barH = Math.max(10, L.tube.h * 0.05);
  const barY = L.base - L.tube.h * 0.42;
  g.save();
  g.fillStyle = mixColor(wood, '#000000', 0.12);
  // Füße und Bodenbrett
  roundRect(g, x - w / 2, L.base - barH, w, barH, 3);
  g.fill();
  g.fillRect(x - w / 2 + 6, barY, barH * 0.8, L.base - barY);
  g.fillRect(x + w / 2 - 6 - barH * 0.8, barY, barH * 0.8, L.base - barY);
  g.restore();
  // obere Leiste wird nach dem Glas gezeichnet (vorn)
}

function drawRackFront(g: CanvasRenderingContext2D, t: ChemTheme, img: Img, L: TubeLayout): void {
  if (img) return;
  const w = L.tube.h * 0.72;
  const x = L.tube.x;
  const wood = t.dark ? mixColor(t.series[3]!, '#000000', 0.55) : mixColor(t.series[3]!, '#ffffff', 0.45);
  const barH = Math.max(10, L.tube.h * 0.05);
  const barY = L.base - L.tube.h * 0.42;
  g.save();
  const grad = g.createLinearGradient(0, barY, 0, barY + barH);
  grad.addColorStop(0, mixColor(wood, '#ffffff', 0.15));
  grad.addColorStop(1, mixColor(wood, '#000000', 0.1));
  g.fillStyle = grad;
  roundRect(g, x - w / 2, barY, w, barH, 3);
  g.fill();
  g.strokeStyle = withAlpha(mixColor(wood, '#000000', 0.5), 0.6);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}

/** Tropfflasche: Foto mit gezeichnetem Etikett oder gezeichnete Flasche. */
function drawBottle(g: CanvasRenderingContext2D, t: ChemTheme, img: Img, L: TubeLayout, formula: string, liquid: string): void {
  const h = L.bottle.h;
  const w = h * 0.52;
  const x = L.bottle.x;
  const y = L.bottle.y;
  if (img) {
    const scale = h / img.height;
    const iw = img.width * scale;
    g.drawImage(img, x - iw / 2, y - h, iw, h);
  } else {
    const bodyH = h * 0.62;
    g.save();
    g.fillStyle = withAlpha(mixColor(t.series[3]!, '#000000', 0.35), 0.75);
    roundRect(g, x - w / 2, y - bodyH, w, bodyH, w * 0.18);
    g.fill();
    // Inhalt (durch braunes Glas gedämpft)
    g.fillStyle = withAlpha(liquid, 0.45);
    roundRect(g, x - w / 2 + 3, y - bodyH * 0.7, w - 6, bodyH * 0.7 - 3, w * 0.12);
    g.fill();
    // Hals und Pipettenkappe
    g.fillStyle = mixColor(t.muted, t.bg, 0.3);
    g.fillRect(x - w * 0.18, y - bodyH - h * 0.08, w * 0.36, h * 0.08);
    g.fillStyle = t.dark ? mixColor(t.text, t.bg, 0.6) : '#2a2f38';
    roundRect(g, x - w * 0.14, y - h, w * 0.28, h * 0.3, w * 0.12);
    g.fill();
    g.restore();
  }
  // Etikett (immer gezeichnet, damit die Formel lesbar bleibt)
  const lw = w * 0.92;
  const lh = Math.max(20, h * 0.17);
  const ly = y - h * 0.36;
  g.save();
  g.fillStyle = t.dark ? mixColor(t.bg, '#ffffff', 0.88) : '#ffffff';
  g.strokeStyle = withAlpha(t.axis, 0.5);
  roundRect(g, x - lw / 2, ly - lh / 2, lw, lh, 3);
  g.fill();
  g.stroke();
  g.restore();
  const size = Math.min(lh * 0.6, (lw / Math.max(3, formula.length)) * 1.6);
  subText(g, formula, x, ly + 0.5, { size, family: t.font, weight: 700, color: '#1b2330', baseline: 'middle' });
}

/** Metallstreifen im Glas: Foto des Blechs oder gezeichnet, mit Belag. */
function drawStrip(
  g: CanvasRenderingContext2D,
  t: ChemTheme,
  img: Img,
  sym: string,
  x: number,
  top: number,
  bottom: number,
  w: number,
  deposit: { metal: string; amount: number; liquidTop: number; innerHalfWidth: number } | null,
  thin: number,
): void {
  const sw = w * (1 - 0.35 * thin);
  if (img) g.drawImage(img, x - sw / 2, top, sw, bottom - top);
  else {
    const col = metalSurfaceColor(sym, t);
    const grad = g.createLinearGradient(x - sw / 2, 0, x + sw / 2, 0);
    grad.addColorStop(0, mixColor(col, '#000000', 0.25));
    grad.addColorStop(0.4, mixColor(col, '#ffffff', 0.35));
    grad.addColorStop(1, mixColor(col, '#000000', 0.3));
    g.save();
    g.fillStyle = grad;
    g.fillRect(x - sw / 2, top, sw, bottom - top);
    g.strokeStyle = withAlpha(mixColor(col, '#000000', 0.5), 0.7);
    g.lineWidth = 1;
    g.strokeRect(x - sw / 2 + 0.5, top + 0.5, sw - 1, bottom - top - 1);
    g.restore();
  }
  subText(g, sym, x, top + 14, { size: Math.max(11, Math.min(15, w * 0.7)), family: t.font, weight: 700, color: t.text, halo: t.bg, haloWidth: 4 });
  if (!deposit || deposit.amount <= 0.01) return;
  const depCol = mixColor(metalSurfaceColor(deposit.metal, t), '#000000', deposit.metal === 'Ag' ? 0.05 : 0.2);
  const a = Math.min(0.95, 0.2 + deposit.amount * 0.8);
  const y0 = deposit.liquidTop + 4;
  g.save();
  // Belag und Kristalle bleiben im Glas
  g.beginPath();
  g.rect(x - deposit.innerHalfWidth, top, deposit.innerHalfWidth * 2, bottom - top + 40);
  g.clip();
  g.globalAlpha = a;
  g.fillStyle = depCol;
  const extra = sw * 0.25 * deposit.amount;
  roundRect(g, x - sw / 2 - extra, y0, sw + extra * 2, bottom - y0 + 2, 3);
  g.fill();
  // Körnung bzw. Silberkristalle („Silberbäumchen“)
  g.fillStyle = mixColor(depCol, '#ffffff', 0.35);
  g.strokeStyle = mixColor(depCol, '#ffffff', 0.5);
  g.lineWidth = 1.2;
  const n = Math.round(10 + 30 * deposit.amount);
  for (let i = 0; i < n; i++) {
    const fy = ((i * 37) % 97) / 97;
    const yy = y0 + fy * (bottom - y0);
    const side = i % 2 === 0 ? -1 : 1;
    const xx = x + side * (sw / 2 + extra * 0.6);
    if (deposit.metal === 'Ag') {
      const room = Math.max(3, deposit.innerHalfWidth - sw / 2 - extra * 0.6);
      const len = Math.min(room, (3 + (i % 5) * 2) * deposit.amount * 1.4);
      g.beginPath();
      g.moveTo(xx, yy);
      g.lineTo(xx + side * len, yy - len * 0.3);
      g.moveTo(xx + side * len * 0.55, yy - len * 0.16);
      g.lineTo(xx + side * len * 0.75, yy - len * 0.65);
      g.stroke();
    } else {
      g.beginPath();
      g.arc(xx - side * ((i * 13) % 7), yy, 1.2 + (i % 3) * 0.5, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Aufsteigende Gasbläschen am Streifen (deterministisch aus der Zeit). */
function drawBubbles(g: CanvasRenderingContext2D, t: ChemTheme, x: number, w: number, bottom: number, surface: number, count: number, time: number): void {
  g.save();
  g.fillStyle = withAlpha(t.bg, 0.55);
  g.strokeStyle = withAlpha(t.axis, 0.7);
  g.lineWidth = 0.9;
  for (let i = 0; i < count; i++) {
    const speed = 0.25 + ((i * 17) % 10) / 25;
    const ph = (i * 0.137 + time * speed) % 1;
    const by = bottom - ph * (bottom - surface - 3);
    const bx = x + (((i * 29) % 11) / 10 - 0.5) * w * 1.3 + Math.sin(time * 3 + i) * 1.5;
    g.beginPath();
    g.arc(bx, by, 1.4 + (i % 3) * 0.8, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

export interface MetalSceneOptions {
  theme: ChemTheme;
  lang: Lang;
  metal: MetalOption;
  solution: SolutionOption;
  result: TubeResult;
  /** 0–1: Fortschritt des Versuchs */
  progress: number;
  /** Phase der Teilchenschleife */
  phase: number;
  running: boolean;
  time: number;
  images: TubeImages;
  /** Teilchen-Lupe zeigen */
  lens: boolean;
  /** Ergebnis verdeckt (Vorhersage offen): Lösung bleibt im Ausgangszustand */
  hideResult: boolean;
}

/** Versuch „Metall in Salzlösung oder Säure“. */
export function drawMetalScene(g: CanvasRenderingContext2D, r: Box, o: MetalSceneOptions): TubeLayout {
  const t = o.theme;
  const L = tubeLayout(r);
  drawBench(g, r, t, o.images.bench, L.base);
  drawRack(g, t, o.images.rack, L);
  const reacts = o.result.outcome === 'reacts' || o.result.outcome === 'inhibited';
  const pr = o.hideResult ? 0 : o.progress;
  const strength = o.result.outcome === 'inhibited' ? 0.08 : 1;
  const done = pr * strength;
  // Lösungsfarbe: Ausgangsfarbe verblasst, Farbe der neuen Metallionen kommt
  const start = tintColor(o.solution.tint, 0.7, t);
  const productTint = productIonTint(o.metal);
  const end = tintColor(productTint, 0.5, t);
  const liquid = reacts ? mixColor(start, end, done * (o.solution.product.gas ? 0.5 : 0.85)) : start;
  const geo = drawTestTube(g, { x: L.tube.x, y: L.tube.y, h: L.tube.h, w: L.tube.w, theme: t, level: 0.55, liquid });
  // Streifen
  const stripTop = geo.top - L.tube.h * 0.12;
  const stripBottom = L.tube.y - L.tube.w * 0.55;
  const deposit = reacts && o.solution.product.metal ? { metal: o.solution.product.metal, amount: done, liquidTop: geo.surface, innerHalfWidth: geo.halfWidth } : null;
  drawStrip(g, t, o.images.plate(o.metal.symbol.toLowerCase()), o.metal.symbol, L.tube.x, stripTop, stripBottom, geo.halfWidth * 0.9, deposit, reacts && o.solution.product.gas ? done * 0.6 : 0);
  // Gasbläschen: lebhafter bei großem ΔE° (nur als Bild, nicht als Geschwindigkeitsaussage)
  if (reacts && o.solution.product.gas && pr > 0 && pr < 1) {
    const n = o.result.outcome === 'inhibited' ? 2 : Math.round(6 + Math.min(14, o.result.dE0 * 6));
    drawBubbles(g, t, L.tube.x, geo.halfWidth * 0.9, stripBottom, geo.surface, n, o.time);
  }
  // Braunes NO₂ über der Öffnung (NO reagiert mit Luftsauerstoff)
  if (reacts && o.solution.product.gas === 'NO' && pr > 0.1) {
    g.save();
    const haze = g.createRadialGradient(L.tube.x, geo.top - 8, 2, L.tube.x, geo.top - 8, L.tube.w * 1.4);
    haze.addColorStop(0, withAlpha(mixColor(t.series[3]!, '#5a2a00', 0.4), 0.55 * Math.min(1, pr * 2)));
    haze.addColorStop(1, withAlpha(t.series[3]!, 0));
    g.fillStyle = haze;
    g.beginPath();
    g.arc(L.tube.x, geo.top - 8, L.tube.w * 1.4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  drawRackFront(g, t, o.images.rack, L);
  drawBottle(g, t, o.images.dropper, L, o.solution.formula, start);
  // Beschriftung über dem Glas
  const title = `${o.metal.symbol} in ${o.solution.formula}(aq)`;
  subText(g, title, L.tube.x, L.base + (r.y + r.h - L.base) / 2, { size: 14, family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 5, baseline: 'middle' });
  if (o.lens) {
    const close = beginLens(g, t, L.lens.c, L.lens.r, L.focus);
    const ion = metalIon(o.metal.symbol);
    const cap = drawMetalLens(g, L.lens.c, L.lens.r, {
      theme: t,
      lang: o.lang,
      metal: o.metal.symbol,
      metalIon: ion,
      oxidant: oxidantOf(o.solution),
      product: o.solution.product,
      zMetal: chargeOf(ion),
      zOx: o.solution.product.gas === 'NO' ? 3 : chargeOf(oxidantOf(o.solution)),
      reacts: !o.hideResult && o.result.outcome === 'reacts',
      phase: o.phase,
      running: o.running && !o.hideResult,
    });
    close();
    drawLensCaption(g, t, L.lens.c, L.lens.r, cap, Math.min(L.lens.r * 2 + 30, 2 * (r.x + r.w - L.lens.c.x) - 8));
  }
  return L;
}

/** Ion eines Metalls in der Lösung (Eisen → Fe²⁺, Silber → Ag⁺). */
export function metalIon(symbol: string): string {
  return symbol === 'Ag' ? 'Ag⁺' : `${symbol}²⁺`;
}

/** Oxidationsmittel der Lösung als Teilchen („Cu²⁺“, „H⁺“; Salpetersäure: NO₃⁻). */
export function oxidantOf(s: SolutionOption): string {
  if (s.product.gas === 'H₂') return 'H⁺';
  if (s.product.gas === 'NO') return 'NO₃⁻';
  return metalIon(s.product.metal ?? '');
}

/** Ladungszahl aus der Hochzahl („Cu²⁺“ → 2, „H⁺“ → 1). */
export function chargeOf(ion: string): number {
  const m = /([¹²³⁴])?[⁺⁻]$/.exec(ion);
  if (!m || !m[1]) return 1;
  return '¹²³⁴'.indexOf(m[1]) + 1;
}

/* ------------------------------------------------------------------ */
/* Halogene                                                             */
/* ------------------------------------------------------------------ */

/** Farbe eines freien Halogens in Wasser bzw. Heptan (aus Theme-Farben gemischt). */
export function halogenColor(key: HalogenKey, inHeptane: boolean, t: ChemTheme): string {
  const yellow = mixColor(t.series[3]!, '#ffff00', 0.45);
  if (key === 'cl2') return inHeptane ? mixColor(yellow, t.bg, 0.75) : mixColor(mixColor(yellow, t.series[2]!, 0.35), t.bg, 0.55);
  if (key === 'br2') return inHeptane ? mixColor(t.series[3]!, '#7a2e00', 0.35) : mixColor(yellow, t.series[3]!, 0.55);
  return inHeptane ? mixColor(t.series[4]!, '#6a00a0', 0.3) : mixColor(t.series[3]!, '#3a1a00', 0.5);
}

export interface HalogenSceneOptions {
  theme: ChemTheme;
  lang: Lang;
  halogen: HalogenKey;
  halide: HalogenKey;
  result: HalogenResult;
  heptane: boolean;
  progress: number;
  phase: number;
  running: boolean;
  time: number;
  images: TubeImages;
  lens: boolean;
  hideResult: boolean;
}

/**
 * Versuch „Halogenwasser zu Kaliumhalogenid-Lösung“. Ablauf über `progress`:
 * 0–0,35 Tropfen fallen hinein, bis 0,65 färbt sich die Lösung, danach
 * (mit Heptan) bildet sich die obere Phase und nimmt das freie Halogen auf.
 */
export function drawHalogenScene(g: CanvasRenderingContext2D, r: Box, o: HalogenSceneOptions): TubeLayout {
  const t = o.theme;
  const de = o.lang === 'de';
  const L = tubeLayout(r);
  drawBench(g, r, t, o.images.bench, L.base);
  drawRack(g, t, o.images.rack, L);
  const pr = o.progress;
  const added = Math.min(1, pr / 0.35);
  const mix = Math.max(0, Math.min(1, (pr - 0.35) / 0.3));
  const shake = Math.max(0, Math.min(1, (pr - 0.65) / 0.35));
  const water = tintColor('none', 0, t);
  const halogenWater = halogenColor(o.halogen, false, t);
  const freeKey = o.hideResult ? o.halogen : o.result.free;
  const freeWater = halogenColor(freeKey, false, t);
  // Unten: Kaliumhalogenid-Lösung, zuerst farblos; Halogenwasser mischt sich hinein
  let lower = mixColor(water, halogenWater, 0.7 * added);
  if (!o.hideResult) lower = mixColor(lower, freeWater, 0.75 * mix);
  // Mit Heptan: freies Halogen geht großteils in die obere Phase
  const upperColor = mixColor(mixColor(t.bg, t.series[5]!, 0.08), halogenColor(freeKey, true, t), o.hideResult ? 0.3 * shake : 0.9 * shake);
  if (o.heptane) lower = mixColor(lower, water, 0.55 * shake);
  const geo = drawTestTube(g, {
    x: L.tube.x,
    y: L.tube.y,
    h: L.tube.h,
    w: L.tube.w,
    theme: t,
    level: 0.32 + 0.12 * added,
    liquid: lower,
    upper: o.heptane ? { level: 0.16, color: upperColor } : undefined,
  });
  // Tropfen aus der Pipette
  if (pr > 0 && pr < 0.35) {
    const k = (o.time * 2.2) % 1;
    const dy = geo.top - L.tube.h * 0.08 + k * (geo.surface - geo.top + L.tube.h * 0.08);
    g.save();
    g.fillStyle = halogenWater;
    g.strokeStyle = withAlpha(t.axis, 0.5);
    g.beginPath();
    g.ellipse(L.tube.x, dy, 3.2, 4.4, 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  drawRackFront(g, t, o.images.rack, L);
  const salt = HALOGENS.find((h) => h.key === o.halide)!;
  const hal = HALOGENS.find((h) => h.key === o.halogen)!;
  drawBottle(g, t, o.images.dropper, L, hal.formula + '(aq)', halogenWater);
  const title = `${hal.formula}(aq) + ${salt.salt}(aq)`;
  subText(g, title, L.tube.x, L.base + (r.y + r.h - L.base) / 2, { size: 14, family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 5, baseline: 'middle' });
  if (o.heptane) {
    subText(g, de ? 'Heptan' : 'heptane', L.tube.x + L.tube.w * 0.75, (geo.surface + geo.boundary) / 2, { size: 11.5, family: t.font, weight: 700, color: t.muted, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
    subText(g, de ? 'Wasser' : 'water', L.tube.x + L.tube.w * 0.75, geo.boundary + 18, { size: 11.5, family: t.font, weight: 700, color: t.muted, align: 'left', baseline: 'middle', halo: t.bg, haloWidth: 3 });
  }
  if (o.lens) {
    const close = beginLens(g, t, L.lens.c, L.lens.r, { x: L.tube.x, y: geo.boundary + 14 });
    const cap = drawHalogenLens(g, L.lens.c, L.lens.r, {
      theme: t,
      lang: o.lang,
      halogen: hal.formula.replace('₂', ''),
      halide: salt.halide.replace('⁻', ''),
      reacts: !o.hideResult && o.result.outcome === 'reacts',
      phase: o.phase,
      running: o.running && !o.hideResult,
      colorOf: (el) => halogenColor((el === 'Cl' ? 'cl2' : el === 'Br' ? 'br2' : 'i2') as HalogenKey, false, t),
    });
    close();
    drawLensCaption(g, t, L.lens.c, L.lens.r, cap, Math.min(L.lens.r * 2 + 30, 2 * (r.x + r.w - L.lens.c.x) - 8));
  }
  return L;
}

/* ------------------------------------------------------------------ */
/* Versuchsmatrix                                                       */
/* ------------------------------------------------------------------ */

export type MatrixMark = 'unknown' | 'reacts' | 'none' | 'same' | 'inhibited';

export interface MatrixCell {
  row: string;
  col: string;
  rect: Box;
}

export interface MatrixOptions {
  theme: ChemTheme;
  lang: Lang;
  title: string;
  rows: readonly { key: string; label: string }[];
  cols: readonly { key: string; label: string }[];
  mark: (row: string, col: string) => MatrixMark;
  current: { row: string; col: string };
}

/**
 * Tabelle aller Kombinationen: ✓ Reaktion, – keine, (✓) kaum (gehemmt),
 * grau: gleiche Teilchen, „?“ noch nicht beobachtet. Antippen wählt die
 * Kombination. Gibt die Zellen mit Lage zurück.
 */
export function drawMatrix(g: CanvasRenderingContext2D, r: Box, o: MatrixOptions): MatrixCell[] {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = redoxRoleColors(t);
  const cells: MatrixCell[] = [];
  const widthOf = (text: string, font: string) => {
    g.save();
    g.font = font;
    const w = g.measureText(text).width;
    g.restore();
    return w;
  };
  // Zu langer Titel: Vorspann bis zum Doppelpunkt weglassen („Versuchsreihe: …“)
  const title = widthOf(o.title, `700 13px ${t.font}`) > r.w - 28 && o.title.includes(': ') ? o.title.slice(o.title.indexOf(': ') + 2) : o.title;
  subText(g, title, r.x + 14, r.y + 16, { size: 13, family: t.font, weight: 700, color: t.text, align: 'left', baseline: 'middle' });
  const headW = Math.min(64, r.w * 0.18);
  const top = r.y + 32;
  const legend = de ? '✓ Reaktion · – keine · (✓) kaum (gehemmt) · ? noch offen' : '✓ reaction · – none · (✓) hardly (inhibited) · ? not yet';
  // Passt die Legende nicht in eine Zeile, erst die Kurzform, sonst zwei Zeilen
  const shortLegend = de ? '✓ ja · – nein · (✓) kaum · ? offen' : '✓ yes · – no · (✓) hardly · ? open';
  const legendLines =
    widthOf(legend, `500 11px ${t.font}`) <= r.w - 28
      ? [legend]
      : widthOf(shortLegend, `500 11px ${t.font}`) <= r.w - 28
        ? [shortLegend]
        : de
          ? ['✓ Reaktion · – keine', '(✓) kaum (gehemmt) · ? noch offen']
          : ['✓ reaction · – none', '(✓) hardly (inhibited) · ? not yet'];
  const legendH = 6 + 14 * legendLines.length;
  const cw = (r.w - 28 - headW) / o.cols.length;
  const ch = Math.max(13, Math.min(24, (r.h - (top - r.y) - legendH - 8) / (o.rows.length + 1)));
  const size = Math.max(9.5, Math.min(12.5, cw * 0.32, ch * 0.5));
  o.cols.forEach((c, j) => {
    subText(g, c.label, r.x + 14 + headW + cw * (j + 0.5), top + ch / 2, { size, family: t.font, weight: 700, color: t.muted, baseline: 'middle' });
  });
  o.rows.forEach((row, i) => {
    const y = top + ch * (i + 1);
    subText(g, row.label, r.x + 14 + headW - 8, y + ch / 2, { size: size + 0.5, family: t.font, weight: 700, color: t.text, align: 'right', baseline: 'middle' });
    o.cols.forEach((c, j) => {
      const x = r.x + 14 + headW + cw * j;
      const mark = o.mark(row.key, c.key);
      const cur = o.current.row === row.key && o.current.col === c.key;
      g.save();
      g.fillStyle =
        mark === 'same'
          ? withAlpha(t.muted, 0.18)
          : mark === 'reacts'
            ? withAlpha(rc.ox, t.dark ? 0.22 : 0.13)
            : mark === 'inhibited'
              ? withAlpha(rc.ox, t.dark ? 0.12 : 0.07)
              : mark === 'none'
                ? withAlpha(rc.red, t.dark ? 0.16 : 0.09)
                : 'transparent';
      roundRect(g, x + 1.5, y + 1.5, cw - 3, ch - 3, 4);
      g.fill();
      if (cur) {
        g.strokeStyle = t.series[3]!;
        g.lineWidth = 2.2;
        g.stroke();
      } else {
        g.strokeStyle = withAlpha(t.grid, 0.9);
        g.lineWidth = 1;
        g.stroke();
      }
      g.restore();
      const sym = mark === 'reacts' ? '✓' : mark === 'none' ? '–' : mark === 'inhibited' ? '(✓)' : mark === 'same' ? '' : '?';
      const col = mark === 'reacts' || mark === 'inhibited' ? rc.ox : mark === 'none' ? rc.red : t.muted;
      if (sym) subText(g, sym, x + cw / 2, y + ch / 2 + 0.5, { size: size + 1, family: t.font, weight: 800, color: col, baseline: 'middle' });
      cells.push({ row: row.key, col: c.key, rect: { x, y, w: cw, h: ch } });
    });
  });
  const ly = top + ch * (o.rows.length + 1) + 12;
  legendLines.forEach((line, i) => subText(g, line, r.x + 14, ly + i * 14, { size: 11, family: t.font, weight: 500, color: t.muted, align: 'left', baseline: 'middle' }));
  return cells;
}
