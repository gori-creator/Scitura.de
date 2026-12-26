/**
 * Ansicht „Wege“: Kreisprozess mit Anfangs-, Zwischen- und Endzustand im
 * Enthalpie-Niveauschema. Weg A direkt, Weg B in zwei Schritten; beim
 * Abspielen läuft eine Markierung die Wege ab und zeigt die laufende Summe.
 * Dazu Stoffkarten und die Berg-Analogie (Höhenunterschied hängt nicht vom
 * Wanderweg ab).
 */
import { drawCard, drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawLevelDiagram, type EnthalpyArrow, type EnthalpyLevel } from '../../../sim-core/chem';
import { coefText, cycleHasDiamond, cycleValues, sideText, walkPhase, type Cycle } from './model';
import { drawSpeciesStrip } from './samples';
import { walkSum, waysLines } from './texts';
import { badge, drawLevelLabels, ownLevels, drawPanel, inset, kj, splitX, splitY, type Box } from './util';
import { textContext, type View } from './view';

export interface WaysState {
  cycle: Cycle;
  path: 'a' | 'b' | 'ab';
  /** Fortschritt des Ablaufens; 0 = alles ruhig gezeigt. */
  u: number;
  analogy: boolean;
  /** Hervorgehobener Pfeil (angetippt). */
  focus: string | null;
}

/** Niveaus und Pfeile des Kreisprozesses (ohne Zeichnen, testbar). */
export function waysDiagram(v: Pick<View, 'lang' | 'colors' | 'hide'>, s: WaysState): { levels: EnthalpyLevel[]; arrows: EnthalpyArrow[] } {
  const c = s.cycle;
  const val = cycleValues(c);
  const g = cycleHasDiamond(c);
  const de = v.lang === 'de';
  const levels: EnthalpyLevel[] = [
    {
      id: 'start',
      H: val.Hstart,
      label: sideText(c.start, v.lang, g),
      x0: 0.02,
      x1: 0.58,
      strong: true,
    },
    {
      id: 'mid',
      H: val.Hmid,
      label: sideText(c.mid, v.lang, g),
      x0: 0.5,
      x1: 0.98,
      color: v.colors.b,
    },
    {
      id: 'end',
      H: val.Hend,
      label: sideText(c.end, v.lang, g),
      x0: 0.02,
      x1: 0.98,
      strong: true,
    },
  ];
  // Beschriftungen nicht übereinander: liegen Start und Ende dicht, Endbeschriftung links neben die Linie
  const span = Math.max(Math.abs(val.Hstart - val.Hend), Math.abs(val.Hmid - val.Hend), Math.abs(val.Hmid - val.Hstart), 1);
  if (Math.abs(val.Hstart - val.Hend) / span < 0.08) levels[2]!.x0 = 0.12;
  // Weg A nach oben (endotherm): der Pfeil beginnt über der Startlinie, ihre Beschriftung darunter
  if (val.Hend > val.Hstart) levels[0]!.labelBelow = true;
  const ph = s.u > 0 ? walkPhase(s.u, s.path) : null;
  const prog = (route: 'a' | 'b', step: 0 | 1 | 2): number => {
    if (!ph) return 1;
    if (route === 'a') return s.path === 'b' ? 0 : ph.route === 'a' ? ph.frac : 1;
    if (s.path === 'a') return 0;
    if (ph.route === 'a') return 0;
    if (step === 1) return ph.step === 1 ? ph.frac : 1;
    return ph.step === 2 ? ph.frac : 0;
  };
  const showA = s.path !== 'b';
  const showB = s.path !== 'a';
  const arrows: EnthalpyArrow[] = [];
  if (showA)
    arrows.push({
      id: 'a',
      from: 'start',
      to: 'end',
      x: 0.24,
      label: de ? 'Weg A' : 'Route A',
      color: v.colors.a,
      dashed: !!c.directNotMeasurable,
      highlight: s.focus === 'a',
      progress: prog('a', 0),
      hideValue: v.hide,
    });
  if (showB) {
    arrows.push({
      id: 'b1',
      from: 'start',
      to: 'mid',
      x: 0.54,
      label: de ? 'Schritt 1' : 'Step 1',
      color: v.colors.b,
      highlight: s.focus === 'b1',
      progress: prog('b', 1),
      labelLeft: true,
    });
    arrows.push({
      id: 'b2',
      from: 'mid',
      to: 'end',
      x: 0.8,
      label: de ? 'Schritt 2' : 'Step 2',
      color: v.colors.b,
      highlight: s.focus === 'b2',
      progress: prog('b', 2),
      // links vom Pfeil: rechts liegt der Rand, dort wurde „kJ/mol“ abgeschnitten
      labelLeft: true,
    });
  }
  // Langer erster Schritt: seine Beschriftung höher, damit sie nicht in „Weg A“ läuft
  const b1 = arrows.find((a) => a.id === 'b1');
  if (b1 && Math.abs(val.Hmid - val.Hstart) / span > 0.7) b1.labelAt = 0.28;
  return { levels, arrows };
}

/** Berg-Analogie: zwei Wege zwischen zwei Hütten, gleicher Höhenunterschied. */
function drawAnalogy(v: View, b: Box): void {
  const { g, t } = v;
  const de = v.lang === 'de';
  drawCard(g, b, t);
  const title = de ? 'Wie beim Wandern' : 'Like hiking';
  subText(g, title, b.x + 12, b.y + 17, {
    size: 13,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const pic: Box = { x: b.x + 10, y: b.y + 30, w: b.w - 20, h: b.h - 58 };
  g.save();
  roundRect(g, pic.x, pic.y, pic.w, pic.h, 8);
  g.clip();
  const photo = v.img('berg');
  if (photo) drawImageFit(g, photo, pic, 'cover');
  else drawMountain(v, pic);
  drawRoutes(v, pic);
  g.restore();
  // Höhenunterschied am rechten Rand (unabhängig vom Bild)
  const xh = pic.x + pic.w - 16;
  const y0 = pic.y + pic.h * 0.82;
  const y1 = pic.y + pic.h * 0.2;
  g.strokeStyle = v.colors.accent;
  g.lineWidth = 2.4;
  g.beginPath();
  g.moveTo(xh, y0);
  g.lineTo(xh, y1 + 6);
  g.stroke();
  g.fillStyle = v.colors.accent;
  g.beginPath();
  g.moveTo(xh, y1);
  g.lineTo(xh - 5, y1 + 9);
  g.lineTo(xh + 5, y1 + 9);
  g.closePath();
  g.fill();
  badge(g, t, 'Δh', xh - 8, (y0 + y1) / 2, v.colors.accent, 11, 'right');
  const long = de ? 'Höhenunterschied der Hütten: gleich, egal welcher Weg.' : 'Height difference of the huts: the same, whatever the route.';
  g.font = `500 11.5px ${t.font}`;
  const note = g.measureText(long).width <= b.w - 24 ? long : de ? 'Gleicher Höhenunterschied' : 'Same height difference';
  subText(g, note, b.x + 12, b.y + b.h - 14, {
    size: 11.5,
    family: t.font,
    weight: 500,
    color: t.muted,
    align: 'left',
    baseline: 'middle',
  });
}

/** Gezeichnete Ersatzlandschaft: Berg mit Gipfel und Schulter, Wiese im Tal. */
function drawMountain(v: View, b: Box): void {
  const { g, t } = v;
  g.fillStyle = t.dark ? '#1b2636' : '#e8f0fa';
  g.fillRect(b.x, b.y, b.w, b.h);
  const ground = t.dark ? '#2b3b2f' : '#cfe3c4';
  const rock = t.dark ? '#3d4654' : '#b9c3cf';
  g.fillStyle = rock;
  g.beginPath();
  g.moveTo(b.x, b.y + b.h);
  g.lineTo(b.x + b.w * 0.18, b.y + b.h * 0.55);
  g.lineTo(b.x + b.w * 0.42, b.y + b.h * 0.12);
  g.lineTo(b.x + b.w * 0.6, b.y + b.h * 0.38);
  g.lineTo(b.x + b.w * 0.78, b.y + b.h * 0.18);
  g.lineTo(b.x + b.w, b.y + b.h * 0.6);
  g.lineTo(b.x + b.w, b.y + b.h);
  g.closePath();
  g.fill();
  g.fillStyle = ground;
  g.beginPath();
  g.moveTo(b.x, b.y + b.h);
  g.lineTo(b.x, b.y + b.h * 0.8);
  g.quadraticCurveTo(b.x + b.w * 0.5, b.y + b.h * 0.62, b.x + b.w, b.y + b.h * 0.78);
  g.lineTo(b.x + b.w, b.y + b.h);
  g.closePath();
  g.fill();
}

/**
 * Zwei Wege und zwei Hütten über der Landschaft (Foto oder Ersatz). Die Lage
 * passt zum Bild-Prompt: Hütte A im Tal links unten, Gipfel bei 42 %,
 * Hütte B auf einer Schulter rechts oben.
 */
function drawRoutes(v: View, b: Box): void {
  const { g, t } = v;
  const hutA = { x: b.x + b.w * 0.12, y: b.y + b.h * 0.84 };
  const hutB = { x: b.x + b.w * 0.78, y: b.y + b.h * 0.24 };
  // Weg A: steil und direkt
  g.lineWidth = 2.4;
  g.setLineDash([6, 4]);
  g.strokeStyle = v.colors.a;
  g.beginPath();
  g.moveTo(hutA.x, hutA.y);
  g.lineTo(hutB.x, hutB.y);
  g.stroke();
  // Weg B: über den Gipfel
  g.strokeStyle = v.colors.b;
  g.beginPath();
  g.moveTo(hutA.x, hutA.y);
  g.quadraticCurveTo(b.x + b.w * 0.3, b.y + b.h * 0.3, b.x + b.w * 0.42, b.y + b.h * 0.14);
  g.quadraticCurveTo(b.x + b.w * 0.58, b.y + b.h * 0.42, hutB.x, hutB.y);
  g.stroke();
  g.setLineDash([]);
  for (const h of [hutA, hutB]) {
    g.fillStyle = t.dark ? '#b98a5c' : '#9a6a3c';
    g.fillRect(h.x - 7, h.y - 8, 14, 9);
    g.beginPath();
    g.moveTo(h.x - 9, h.y - 8);
    g.lineTo(h.x, h.y - 15);
    g.lineTo(h.x + 9, h.y - 8);
    g.closePath();
    g.fill();
  }
}

/** Zeichnet die Ansicht „Wege“ in die ganze Fläche. */
export function renderWays(v: View, area: Box, s: WaysState): void {
  const { g, t } = v;
  const narrow = area.w / area.h < 1.2;
  let diagram: Box;
  let strip: Box;
  let card: Box;
  let analogy: Box | null = null;
  if (narrow) {
    const [top, rest] = splitY(area, 0.44);
    diagram = top;
    const [st, cd] = splitY(rest, 0.24);
    strip = st;
    card = cd;
  } else {
    const [left, right] = splitX(area, 0.55, 10);
    diagram = left;
    const [st, rest] = splitY(right, 0.24);
    strip = st;
    // Wanderbild nur, wenn die Spalte breit genug ist – sonst braucht die Rechenkarte den Platz
    if (s.analogy && right.w >= 300) {
      const [cd, an] = splitY(rest, 0.62);
      card = cd;
      analogy = an;
    } else card = rest;
  }
  drawCard(g, diagram, t);
  subText(g, s.cycle.title[v.lang], diagram.x + 12, diagram.y + 18, {
    size: 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
    baseline: 'middle',
  });
  const inner: Box = {
    x: diagram.x + 6,
    y: diagram.y + 34,
    w: diagram.w - 12,
    h: diagram.h - 40,
  };
  const { levels, arrows } = waysDiagram(v, s);
  const res = drawLevelDiagram(g, inner, {
    theme: t,
    lang: v.lang,
    levels: ownLevels(levels),
    arrows,
    minGap: 40,
    scaleNote: v.lang === 'de' ? 'nicht maßstäblich' : 'not to scale',
  });
  drawLevelLabels(g, t, levels, res, arrows, inner);
  for (const a of res.arrows) {
    const label = a.id === 'a' ? (v.lang === 'de' ? 'Weg A' : 'Route A') : a.id === 'b1' ? (v.lang === 'de' ? 'Schritt 1' : 'Step 1') : v.lang === 'de' ? 'Schritt 2' : 'Step 2';
    v.hits.push({
      id: `arrow:${a.id}`,
      label,
      rect: { x: a.x - 14, y: a.y0, w: 28, h: Math.max(16, a.y1 - a.y0) },
    });
  }
  // Markierung und laufende Summe
  if (s.u > 0) {
    const ph = walkPhase(s.u, s.path);
    const ar = ph.route === 'a' ? res.arrows.find((a) => a.id === 'a') : res.arrows.find((a) => a.id === (ph.step === 1 ? 'b1' : 'b2'));
    const val = cycleValues(s.cycle);
    if (ar) {
      const fromH = ph.route === 'a' || ph.step === 1 ? val.Hstart : val.Hmid;
      const toH = ph.route === 'a' ? val.Hend : ph.step === 1 ? val.Hmid : val.Hend;
      const y = res.Y(fromH + (toH - fromH) * ph.frac);
      const color = ph.route === 'a' ? v.colors.a : v.colors.b;
      g.fillStyle = color;
      g.strokeStyle = t.bg;
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(ar.x, y, 7, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      const sum = walkSum(s.cycle, ph.route, ph.step, ph.frac);
      const label = `Σ = ${kj(sum, v.lang)}`;
      // oben im Diagramm unter die Markierung ausweichen (dort stehen die Niveau-Beschriftungen)
      const by = y - 16 < inner.y + 34 ? y + 18 : y - 16;
      badge(g, t, label, ar.x + 12, by, color, 11.5, ar.x > inner.x + inner.w * 0.6 ? 'right' : 'left');
    }
  }
  drawSpeciesStrip(g, t, inset(strip, 2), s.cycle.start, s.cycle.end, v.img, v.lang, (n) => coefText(n).replace(',', v.lang === 'de' ? ',' : '.'), cycleHasDiamond(s.cycle));
  drawPanel(g, t, card, v.lang === 'de' ? 'Zwei Wege, ein Ergebnis' : 'Two routes, one result', waysLines(textContext(v), s.cycle), v.colors.b, v.compact);
  if (analogy && analogy.h > 90) drawAnalogy(v, analogy);
  // dezenter Rahmen um das Diagramm, wenn ein Pfeil angetippt ist
  if (s.focus) {
    g.strokeStyle = withAlpha(t.muted, 0.25);
    g.lineWidth = 1;
    roundRect(g, diagram.x + 1, diagram.y + 1, diagram.w - 2, diagram.h - 2, 12);
    g.stroke();
  }
}
