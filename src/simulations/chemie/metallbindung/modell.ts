/**
 * Ansicht „Modell“: Ein Stück Metall aus Atomen; die Valenzelektronen lösen
 * sich und bilden das Elektronengas zwischen den positiven Atomrümpfen.
 * Ladungsbilanz, Anziehung in alle Richtungen (Rumpf antippen), vertieft
 * Metallradius gegen Rumpfradius und Packung. Foto mit gezeichnetem Ersatz.
 */

import { roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { chargeBalance, coreNeighbours, corePositions, electronAt, ionText, latticeText, num, pieceSize, signed, SUBSTANCE_COLORS, type ModelMetal } from './model';
import { arrow, card, drawLines, ease, fitFont, ionColors, linesCard, roleColors, solidPill, type Box, type CardLine, type Lang, type Pt, type Theme } from './util';

export interface ModelSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  metal: ModelMetal;
  /** Größe des Stücks (1 … 3) */
  size: number;
  /** Fortschritt Atome → Elektronengas, 0 … 1 */
  gas: number;
  /** angetippter Rumpf oder −1 */
  selected: number;
  time: number;
  hide: boolean;
  adv: boolean;
  photo: CanvasImageSource | null;
  /** Elementsymbol, wenn das Foto genau dieses Metall zeigt (sonst allgemeines Bild „Metalle glänzen“) */
  metalPhoto?: string | null;
}

export interface ModelHits {
  cores: { index: number; x: number; y: number; r: number }[];
}

export interface PlacedCore {
  index: number;
  x: number;
  y: number;
}

/** Lage der Rümpfe im Feld und Teilung (Abstand benachbarter Rümpfe). */
export function placeCores(field: Box, cols: number, rows: number): { cores: PlacedCore[]; d: number; area: Box } {
  const d = Math.min(field.w / (cols + 0.5), field.h / (rows * 0.866 + 0.3));
  const w = d * (cols + 0.5);
  const h = d * (rows * 0.866 + 0.3);
  const area: Box = { x: field.x + (field.w - w) / 2, y: field.y + (field.h - h) / 2, w, h };
  const norm = corePositions(cols, rows);
  const cores = norm.map((p, index) => ({ index, x: area.x + p.x * w, y: area.y + d * (0.15 + 0.5 + Math.floor(index / cols) * 0.866) }));
  return { cores, d, area };
}

/** Elektronen eines Atoms auf seinem Außenring (Winkel dreht langsam). */
export function ringElectron(core: Pt, r: number, k: number, valence: number, index: number, time: number): Pt {
  const a = (k / valence) * Math.PI * 2 + time * 0.7 + index * 0.9;
  return { x: core.x + Math.cos(a) * r, y: core.y + Math.sin(a) * r };
}

export function drawModelScene(g: CanvasRenderingContext2D, o: ModelSceneOptions): ModelHits {
  const b = o.box;
  const gap = 12;
  let main: Box;
  let info: Box;
  let photo: Box;
  if (o.narrow) {
    const mh = b.h * 0.44;
    main = { x: b.x, y: b.y, w: b.w, h: mh };
    const ih = b.h * 0.37;
    info = { x: b.x, y: b.y + mh + gap, w: b.w, h: ih - gap };
    photo = { x: b.x, y: b.y + mh + ih + gap, w: b.w, h: b.h - mh - ih - gap };
  } else {
    const mw = b.w * 0.62;
    main = { x: b.x, y: b.y, w: mw, h: b.h };
    const side = { x: b.x + mw + gap, w: b.w - mw - gap };
    const ih = b.h * 0.6;
    info = { x: side.x, y: b.y, w: side.w, h: ih };
    photo = { x: side.x, y: b.y + ih + gap, w: side.w, h: b.h - ih - gap };
  }
  const hits = drawPiece(g, main, o);
  drawInfo(g, info, o);
  drawPhoto(g, photo, o);
  return hits;
}

function drawPiece(g: CanvasRenderingContext2D, b: Box, o: ModelSceneOptions): ModelHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const ic = ionColors(t);
  const m = o.metal;
  const hits: ModelHits = { cores: [] };
  card(g, t, b);
  const title = de ? `Ein Stück ${m.element.name.de} (Ausschnitt einer Schicht)` : `A piece of ${m.element.name.en} (section of one layer)`;
  const ts = fitFont(g, title, b.w - 28, 14, t.font) || 11;
  subText(g, title, b.x + 14, b.y + 20, { size: ts, family: t.font, weight: 700, color: t.text, align: 'left' });

  const legendH = 34;
  const field: Box = { x: b.x + 18, y: b.y + 40, w: b.w - 36, h: b.h - 40 - legendH - 10 };
  const [cols, rows] = pieceSize(o.size);
  const { cores, d, area } = placeCores(field, cols, rows);
  const f = ease(o.gas);
  const atomR = d * 0.5;
  const coreR = atomR * Math.max(0.3, m.coreRadius / m.metallicRadius);
  const r = atomR + (coreR - atomR) * f;

  // Elektronengas als Hintergrund
  if (f > 0.02) {
    g.save();
    g.fillStyle = withAlpha(rc.electron, (t.dark ? 0.2 : 0.12) * f);
    roundRect(g, area.x - 6, area.y - 6, area.w + 12, area.h + 12, 18);
    g.fill();
    g.strokeStyle = withAlpha(rc.electron, 0.35 * f);
    g.setLineDash([5, 5]);
    g.lineWidth = 1.2;
    g.stroke();
    g.restore();
  }

  // Atomgrenzen (verschwinden mit dem Übergang)
  if (f < 0.98) {
    g.save();
    g.strokeStyle = withAlpha(t.muted, 0.55 * (1 - f));
    g.lineWidth = 1.2;
    g.setLineDash([3, 4]);
    for (const c of cores) {
      g.beginPath();
      g.arc(c.x, c.y, atomR * 0.94, 0, Math.PI * 2);
      g.stroke();
    }
    g.restore();
  }

  // Rümpfe
  const sel = o.selected >= 0 && o.selected < cores.length ? o.selected : -1;
  const near = sel >= 0 ? new Set(coreNeighbours(cols, rows, sel)) : new Set<number>();
  for (const c of cores) {
    const dim = sel >= 0 && c.index !== sel && !near.has(c.index);
    drawSphere(g, c.x, c.y, r * 0.78, ic.cation, { dark: t.dark, alpha: dim ? 0.55 : 1 });
    const label = f > 0.5 ? ionText(m.id, m.valence) : m.id;
    const ls = Math.min(15, r * 0.52);
    // Beschriftung nur, wenn sie in die Kugel passt (der Kern zeichnet Schrift nie kleiner als 11 px)
    if (ls >= 10.5) subText(g, label, c.x, c.y + ls * 0.04, { size: ls, family: t.font, weight: 700, color: '#fff' });
    hits.cores.push({ index: c.index, x: c.x, y: c.y, r: Math.max(r * 0.8, 14) });
  }

  // Elektronen
  const v = m.valence;
  const eR = Math.max(3, Math.min(6, d * 0.07));
  const positions: Pt[] = [];
  cores.forEach((c, i) => {
    for (let k = 0; k < v; k++) {
      const id = i * v + k;
      const ring = ringElectron(c, atomR * 0.94, k, v, i, o.time);
      const p = electronAt(id, o.time * 0.9);
      const gasPt = { x: area.x + p.x * area.w, y: area.y + p.y * area.h };
      positions.push({ x: ring.x + (gasPt.x - ring.x) * f, y: ring.y + (gasPt.y - ring.y) * f });
    }
  });

  // Anziehung: Pfeile vom angetippten Rumpf zu den nächsten Elektronen
  if (sel >= 0) {
    const c = cores[sel]!;
    const nearest = positions
      .map((p, i) => ({ p, i, d: Math.hypot(p.x - c.x, p.y - c.y) }))
      .sort((a, z) => a.d - z.d)
      .slice(0, 6);
    for (const n of nearest) {
      const a = Math.atan2(n.p.y - c.y, n.p.x - c.x);
      const sx = c.x + Math.cos(a) * r * 0.85;
      const sy = c.y + Math.sin(a) * r * 0.85;
      if (n.d > r * 1.1) arrow(g, n.p.x, n.p.y, sx, sy, rc.accent, 2, 8);
    }
    g.save();
    g.strokeStyle = rc.accent;
    g.lineWidth = 2.5;
    g.beginPath();
    g.arc(c.x, c.y, r * 0.86, 0, Math.PI * 2);
    g.stroke();
    g.restore();
  }

  for (const p of positions) {
    g.save();
    g.fillStyle = rc.electron;
    g.beginPath();
    g.arc(p.x, p.y, eR, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  if (sel >= 0) {
    const c = cores[sel]!;
    const label = de ? 'Anziehung in alle Richtungen' : 'attraction in all directions';
    const py = c.y - r - 18 < area.y ? c.y + r + 18 : c.y - r - 18;
    solidPill(g, t, label, Math.max(b.x + 110, Math.min(b.x + b.w - 110, c.x)), py, rc.accent, 11.5);
  }

  // Legende
  const ly = b.y + b.h - legendH / 2 - 6;
  let lx = b.x + 18;
  const legendSize = o.narrow ? 10.5 : 11.5;
  drawSphere(g, lx + 8, ly, 8, ic.cation, { dark: t.dark });
  lx += 22;
  const coreLabel = de ? `Atomrumpf ${ionText(m.id, m.valence)}` : `atomic core ${ionText(m.id, m.valence)}`;
  subText(g, coreLabel, lx, ly, { size: legendSize, family: t.font, weight: 600, color: t.text, align: 'left' });
  g.save();
  g.font = `600 ${legendSize}px ${t.font}`;
  lx += g.measureText(coreLabel).width + 18;
  g.fillStyle = rc.electron;
  g.beginPath();
  g.arc(lx + 4, ly, 4.5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  lx += 14;
  const eLabel = f > 0.5 ? (de ? 'Elektron im Elektronengas' : 'electron in the electron gas') : de ? 'Valenzelektron' : 'valence electron';
  subText(g, eLabel, lx, ly, { size: legendSize, family: t.font, weight: 600, color: t.text, align: 'left' });
  return hits;
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: ModelSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const m = o.metal;
  const [cols, rows] = pieceSize(o.size);
  const bal = chargeBalance(m, cols * rows);
  const done = o.gas >= 0.999;
  const q = (x: string) => (o.hide ? '?' : x);
  const ion = ionText(m.id, m.valence);
  const lines: CardLine[] = [];
  lines.push({ head: true, text: de ? 'Ladungsbilanz' : 'Charge balance' });
  lines.push({ text: de ? `${bal.cores} Atomrümpfe ${ion}: ${q(signed(bal.coreCharge))}` : `${bal.cores} atomic cores ${ion}: ${q(signed(bal.coreCharge))}` });
  lines.push({ text: de ? `${q(String(bal.electrons))} Elektronen: ${q(signed(-bal.electrons))}` : `${q(String(bal.electrons))} electrons: ${q(signed(-bal.electrons))}` });
  lines.push({ text: de ? `Summe ${q('0')}: Das Stück ist neutral.` : `Sum ${q('0')}: the piece is neutral.`, color: rc.ok });
  lines.push({ head: true, text: de ? 'Was passiert?' : 'What happens?' });
  if (!done && o.gas <= 0.001) {
    lines.push({
      text: de
        ? `${m.element.name.de} steht in der ${m.valence}. Hauptgruppe: Jedes Atom hat ${m.valence} Valenzelektron${m.valence > 1 ? 'en' : ''} auf der Außenschale. „Elektronen abgeben“ zeigt, was im Metall daraus wird.`
        : `${m.element.name.en} is in main group ${m.valence}: each atom has ${m.valence} valence electron${m.valence > 1 ? 's' : ''} in its outer shell. “Release electrons” shows what becomes of them in the metal.`,
    });
  } else {
    lines.push({
      text: de
        ? `Die Valenzelektronen gehören keinem Atom mehr: Sie bilden das Elektronengas. Zurück bleiben positive Atomrümpfe ${ion} in einem regelmäßigen Gitter.`
        : `The valence electrons no longer belong to any atom: they form the electron gas. Positive atomic cores ${ion} remain in a regular lattice.`,
    });
    lines.push({
      text: de ? 'Rümpfe und Elektronen ziehen sich in alle Richtungen an – das ist die Metallbindung.' : 'Cores and electrons attract each other in all directions – that is the metallic bond.',
      bold: true,
    });
  }
  if (o.adv) {
    lines.push({ head: true, text: de ? 'Größen und Packung' : 'Sizes and packing' });
    lines.push({
      text: de
        ? `Metallradius ${m.metallicRadius} pm, Rumpf (Ionenradius) ${num(m.coreRadius, 'de', 1)} pm. Gitter: ${latticeText(m.data, 'de')}.`
        : `Metallic radius ${m.metallicRadius} pm, core (ionic radius) ${num(m.coreRadius, 'en', 1)} pm. Lattice: ${latticeText(m.data, 'en')}.`,
    });
  }
  // Titel ohne Elementnamen, wenn er sonst über die Karte hinausragt
  const longTitle = de ? `${m.element.name.de}: Elektronengasmodell` : `${m.element.name.en}: electron gas model`;
  const title = fitFont(g, longTitle, b.w - 32, 13.5, t.font) >= 13.5 ? longTitle : de ? 'Elektronengasmodell' : 'Electron gas model';
  const bottom = linesCard(g, t, b, title, lines, rc.accent, o.narrow ? 12 : 13);
  // vertieft: Größenvergleich als zwei Kreise, wenn Platz bleibt
  if (o.adv && b.y + b.h - bottom > 70 && !o.narrow) drawSizes(g, { x: b.x + 18, y: bottom + 4, w: b.w - 36, h: b.y + b.h - bottom - 14 }, o);
}

function drawSizes(g: CanvasRenderingContext2D, b: Box, o: ModelSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const ic = ionColors(t);
  const m = o.metal;
  const scale = Math.min((b.h - 22) / (2 * m.metallicRadius), b.w / (5.2 * m.metallicRadius));
  const R = m.metallicRadius * scale;
  const r = m.coreRadius * scale;
  const cy = b.y + R + 2;
  const x1 = b.x + R + 4;
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.8);
  g.setLineDash([3, 3]);
  g.beginPath();
  g.arc(x1, cy, R, 0, Math.PI * 2);
  g.stroke();
  g.restore();
  drawSphere(g, x1, cy, r, ic.cation, { dark: t.dark });
  const x2 = x1 + R + 16;
  drawLines(
    g,
    t,
    { x: x2, y: b.y, w: b.x + b.w - x2, h: b.h },
    [
      { text: de ? `gestrichelt: Atom (${m.metallicRadius} pm)` : `dashed: atom (${m.metallicRadius} pm)` },
      { text: de ? `Kugel: Rumpf ${ionText(m.id, m.valence)} (${num(m.coreRadius, o.lang, 1)} pm)` : `sphere: core ${ionText(m.id, m.valence)} (${num(m.coreRadius, o.lang, 1)} pm)` },
    ],
    11.5,
  );
}

const METAL_PHOTO_NAMES: Record<string, { de: string; en: string }> = {
  Na: { de: 'Natrium', en: 'Sodium' },
  K: { de: 'Kalium', en: 'Potassium' },
  Mg: { de: 'Magnesium', en: 'Magnesium' },
  Ca: { de: 'Calcium', en: 'Calcium' },
  Al: { de: 'Aluminium', en: 'Aluminium' },
};

function drawPhoto(g: CanvasRenderingContext2D, b: Box, o: ModelSceneOptions): void {
  const t = o.theme;
  card(g, t, b);
  // Bildunterschrift kürzer, wenn die lange nicht in die Karte passt
  const longCap = o.lang === 'de' ? 'Metalle glänzen: Kupfer, Aluminium, Eisen' : 'Metals shine: copper, aluminium, iron';
  const shortCap = o.lang === 'de' ? 'Metalle glänzen' : 'Metals shine';
  const metalName = o.metalPhoto ? METAL_PHOTO_NAMES[o.metalPhoto] : undefined;
  const caption = metalName ? metalName[o.lang] : fitFont(g, longCap, b.w - 36, 10.5, t.font) >= 10.5 ? longCap : shortCap;
  if (o.photo) {
    const img = o.photo as unknown as { width: number; height: number };
    const s = Math.min((b.w - 16) / img.width, (b.h - 16) / img.height);
    const w = img.width * s;
    const h = img.height * s;
    const x = b.x + (b.w - w) / 2;
    const y = b.y + (b.h - h) / 2;
    g.drawImage(o.photo, x, y, w, h);
    solidPill(g, t, caption, x + w / 2, y + h - 14, t.text, 10.5);
    return;
  }
  drawSamples(g, { x: b.x + 10, y: b.y + 8, w: b.w - 20, h: b.h - 36 }, t);
  subText(g, caption, b.x + b.w / 2, b.y + b.h - 15, { size: 11, family: t.font, weight: 600, color: t.muted });
}

/** Gezeichneter Ersatz: Kupferwürfel, Aluminiumblech, Eisennagel mit Glanzlichtern. */
export function drawSamples(g: CanvasRenderingContext2D, b: Box, t: Theme): void {
  const s = Math.min(b.w / 3.4, b.h * 0.9);
  const base = b.y + b.h - 4;
  const cx = b.x + b.w / 2;
  // Schatten
  g.save();
  g.fillStyle = withAlpha(t.text, t.dark ? 0.25 : 0.1);
  g.beginPath();
  g.ellipse(cx, base, b.w * 0.42, 6, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Kupferwürfel (links)
  const cu = SUBSTANCE_COLORS.copper;
  const k = s * 0.55;
  const x0 = cx - s * 1.25;
  const y0 = base - k;
  face(
    g,
    [
      [x0, y0],
      [x0 + k, y0],
      [x0 + k, base],
      [x0, base],
    ],
    cu,
    0,
  );
  face(
    g,
    [
      [x0, y0],
      [x0 + k * 0.35, y0 - k * 0.3],
      [x0 + k * 1.35, y0 - k * 0.3],
      [x0 + k, y0],
    ],
    cu,
    0.35,
  );
  face(
    g,
    [
      [x0 + k, y0],
      [x0 + k * 1.35, y0 - k * 0.3],
      [x0 + k * 1.35, base - k * 0.3],
      [x0 + k, base],
    ],
    cu,
    -0.25,
  );
  // Aluminiumblech (Mitte, schräg)
  const al = SUBSTANCE_COLORS.aluminium;
  const ax = cx - s * 0.2;
  face(
    g,
    [
      [ax, base - 6],
      [ax + s * 0.55, base - s * 0.55],
      [ax + s * 0.75, base - s * 0.5],
      [ax + s * 0.2, base - 1],
    ],
    al,
    0.15,
  );
  // Eisennagel (rechts, liegend)
  const fe = SUBSTANCE_COLORS.iron;
  const nx = cx + s * 0.55;
  g.save();
  const grad = g.createLinearGradient(0, base - 14, 0, base - 4);
  grad.addColorStop(0, mixLight(fe, 0.5));
  grad.addColorStop(0.5, fe);
  grad.addColorStop(1, mixLight(fe, -0.4));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(nx, base - 12);
  g.lineTo(nx + s * 0.75, base - 10);
  g.lineTo(nx + s * 0.88, base - 8);
  g.lineTo(nx + s * 0.75, base - 6);
  g.lineTo(nx, base - 4);
  g.closePath();
  g.fill();
  g.fillStyle = fe;
  roundRect(g, nx - 4, base - 17, 5, 18, 2);
  g.fill();
  g.restore();
  // Glanzlichter
  g.save();
  g.strokeStyle = withAlpha(SUBSTANCE_COLORS.shine, 0.75);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x0 + k * 0.15, y0 + k * 0.2);
  g.lineTo(x0 + k * 0.4, y0 + k * 0.08);
  g.moveTo(ax + s * 0.3, base - s * 0.3);
  g.lineTo(ax + s * 0.45, base - s * 0.42);
  g.stroke();
  g.restore();
}

function mixLight(c: string, f: number): string {
  return f >= 0 ? mixColor(c, SUBSTANCE_COLORS.shine, f) : mixColor(c, SUBSTANCE_COLORS.shade, -f);
}

function face(g: CanvasRenderingContext2D, pts: [number, number][], color: string, light: number): void {
  g.save();
  g.fillStyle = mixLight(color, light);
  g.beginPath();
  pts.forEach(([x, y], i) => (i === 0 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.closePath();
  g.fill();
  g.strokeStyle = mixLight(color, -0.45);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
}
