/**
 * Ansicht „Teilchenbild“: In der Lösung bewegen sich die Teilchen frei.
 * Treffen sie den Kristall, reihen sie sich in das regelmäßige Muster ein –
 * Schicht für Schicht. Der Kristall wird größer, die Teilchen bleiben gleich
 * groß, und die Form bleibt erhalten (Kochsalz Quadrat/Würfel, Alaun
 * Raute/Achtflächner, Zucker Rechteck/Säule).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColor, drawIon, drawSphere, ionColor, polyatomicParts, POLYATOMIC_ION_SHAPES } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, statusLine, T, timer, type View } from './common';
import { crystalColor, drawCrystal, drawSubstanceTiles, shapeWord, solutionColor } from './devices';
import { cellsAt, ease, freeAt, hash, LAYERS, latticeCells, layerAt, RUN_T, SUBSTANCE, SUBSTANCES, TEIL_RIGHT, type SubstanceId } from './model';
import { drawSide, testLayout, type GuessOption } from './scene-side';

export interface GitterState {
  id: SubstanceId;
  t: number;
  running: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export function teilOptions(v: View): GuessOption[] {
  return [
    { id: 'groesser', text: T(v, 'Die Teilchen werden größer.', 'The particles get bigger.') },
    { id: 'mehr', text: T(v, 'Mehr Teilchen reihen sich ein.', 'More particles line up.') },
    { id: 'weg', text: T(v, 'Die Teilchen verschwinden.', 'The particles disappear.') },
  ];
}

export function gitterExplain(v: View, id: SubstanceId, simple: boolean): string {
  const name = loc(v, SUBSTANCE[id].name);
  const shape = shapeWord(v, SUBSTANCE[id].shape);
  let t = T(
    v,
    `Die Teilchen aus der Lösung lagern sich am Kristall an – immer im selben Muster, Schicht für Schicht. Die Teilchen selbst werden nicht größer. Weil das Muster immer gleich ist, bleibt auch die Form gleich: ${name} wächst als ${shape}.`,
    `Particles from the solution attach to the crystal – always in the same pattern, layer by layer. The particles themselves do not grow. Because the pattern is always the same, the shape stays the same too: ${name.toLowerCase()} grows as a ${shape.toLowerCase()}.`,
  );
  t += T(v, ' In der Lösung bleiben weniger Teilchen übrig.', ' Fewer particles remain in the solution.');
  if (!simple) {
    if (id === 'salz')
      t += T(
        v,
        ' Kochsalz besteht aus zwei Sorten Teilchen, die sich abwechseln wie die Felder auf einem Schachbrett.',
        ' Table salt is made of two kinds of particles that alternate like the squares of a chessboard.',
      );
    t += T(
      v,
      ' Ein Salzkristall von 1 mm Kantenlänge hat etwa 3,5 Millionen Teilchen entlang einer Kante.',
      ' A salt crystal with 1 mm edges has about 3.5 million particles along one edge.',
    );
  }
  return t;
}

export function drawGitterView(v: View, r: Rect, s: GitterState): void {
  const lay = testLayout(r, 1, true);
  drawSubstanceTiles(v, lay.tiles, SUBSTANCES, s.id);
  drawGitterCard(v, lay.exp, s);
  const done = s.t >= RUN_T - 1e-9;
  drawSide(v, lay.side, {
    accent: v.th.series[4]!,
    question: T(v, 'Ein Kristall wächst. Was passiert mit den Teilchen?', 'A crystal grows. What happens to the particles?'),
    options: teilOptions(v),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.running || s.t > 0,
    hintIdle: T(v, 'Dann „Start“: Teilchen wandern zum Kristall.', 'Then “Start”: particles move to the crystal.'),
    hintRun: T(v, 'Beobachte die Teilchen am Rand des Kristalls.', 'Watch the particles at the edge of the crystal.'),
    warn: s.warn,
    result: {
      swatch: crystalColor(v, s.id),
      head: T(v, 'Mehr Teilchen reihen sich ein.', 'More particles line up.'),
      right: TEIL_RIGHT,
      text: gitterExplain(v, s.id, s.simple),
    },
  });
}

function particleColors(v: View, id: SubstanceId, simple: boolean): [string, string] {
  if (id === 'salz') return simple ? [v.th.series[0]!, v.th.series[0]!] : [v.th.series[0]!, v.th.series[2]!];
  if (id === 'alaun') return [v.th.series[5]!, v.th.series[5]!];
  return [v.th.series[3]!, v.th.series[3]!];
}

function drawGitterCard(v: View, r: Rect, s: GitterState): void {
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const name = loc(v, SUBSTANCE[s.id].name);
  const y0 = cardTitle(v, r, T(v, `${name} im Teilchenbild`, `${name} as particles`), accent, name);
  const f = ease(s.t / RUN_T);
  const done = s.t >= RUN_T - 1e-9;
  const started = s.running || s.t > 0;
  const n = cellsAt(s.id, f);
  const layer = layerAt(s.id, f);
  const status = done
    ? T(v, `Ergebnis: ${n} Teilchen im Kristall, ${layer} Schichten um den Kern.`, `Result: ${n} particles in the crystal, ${layer} layers around the core.`)
    : started
      ? T(v, `Schicht ${layer} wächst … ${n} Teilchen im Kristall`, `Layer ${layer} growing … ${n} particles in the crystal`)
      : T(v, 'Vorher: ein kleiner Kristallkeim in der Lösung.', 'Before: a tiny seed crystal in the solution.');
  const stLines = statusLine(v, r, status, undefined, false);
  const hasParticleKey = s.id !== 'salz' && r.w >= 240;
  const bottom = r.y + r.h - 22 - stLines * 17 - (hasParticleKey ? 24 : 0);
  const sc: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(60, bottom - y0 - 8) };
  // rechts ein kleines Bild: so sieht der Kristall aus
  const side = sc.w > 330 ? Math.min(110, sc.w * 0.26) : 0;
  const box: Rect = { x: sc.x, y: sc.y, w: sc.w - (side ? side + 10 : 0), h: sc.h };
  const g = v.g;
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 10);
  g.fillStyle = withAlpha(solutionColor(v, s.id), v.th.dark ? 0.35 : 0.55);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.15);
  g.stroke();
  g.clip();
  const cells = latticeCells(s.id);
  const rows = s.id === 'zucker' ? 4 * LAYERS + 2 : 2 * LAYERS + 2;
  const cols = s.id === 'zucker' ? 2 * LAYERS + 2 : 2 * LAYERS + 2;
  const c = Math.max(6, Math.min((box.h - 16) / (rows + 2), (box.w - 16) / (cols + 4), 26));
  const pr = c * 0.42;
  const ox = box.x + box.w / 2 - (s.id === 'alaun' ? 0 : c / 2);
  const oy = box.y + box.h / 2 - (s.id === 'alaun' ? 0 : c / 2);
  const [c1, c2] = particleColors(v, s.id, s.simple);
  const pos = (i: number, j: number) => ({ x: ox + i * c, y: oy + j * c });
  // Grenze des aktuellen Kristalls (für die freien Teilchen)
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (let k = 0; k < n; k++) {
    const p = pos(cells[k]!.i, cells[k]!.j);
    minX = Math.min(minX, p.x);
    maxX = Math.max(maxX, p.x);
    minY = Math.min(minY, p.y);
    maxY = Math.max(maxY, p.y);
  }
  // freie Teilchen
  const free = freeAt(f);
  const tm = v.still ? 0 : v.time;
  for (let k = 0; k < free; k++) {
    let x = box.x + 10 + hash(k * 2.1) * (box.w - 20) + Math.sin(tm * (0.7 + hash(k) * 0.8) + k) * c * 0.8;
    let y = box.y + 10 + hash(k * 3.3 + 1) * (box.h - 20) + Math.cos(tm * (0.6 + hash(k * 1.7) * 0.8) + k * 1.3) * c * 0.8;
    // nicht im Kristall: an den nächsten Rand schieben
    if (x > minX - c && x < maxX + c && y > minY - c && y < maxY + c) {
      const dl = x - (minX - c);
      const dr = maxX + c - x;
      const dt = y - (minY - c);
      const db = maxY + c - y;
      const m = Math.min(dl, dr, dt, db);
      if (m === dl) x = minX - c * 1.2;
      else if (m === dr) x = maxX + c * 1.2;
      else if (m === dt) y = minY - c * 1.2;
      else y = maxY + c * 1.2;
    }
    particle(v, x, y, pr, k % 2 === 0 ? c1 : c2, s.id, ionKind(s, k % 2 === 0));
  }
  // Kristall: besetzte Plätze; die neuesten leuchten kurz
  for (let k = 0; k < n; k++) {
    const cell = cells[k]!;
    const p = pos(cell.i, cell.j);
    const col = (cell.i + cell.j) % 2 === 0 ? c1 : c2;
    particle(v, p.x, p.y, pr, col, s.id, ionKind(s, (cell.i + cell.j) % 2 === 0));
    if (started && !done && k >= n - 3) {
      g.save();
      g.strokeStyle = withAlpha(v.th.series[3]!, 0.9);
      g.lineWidth = 2;
      g.beginPath();
      g.arc(p.x, p.y, pr + 3, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  }
  g.restore();
  if (hasParticleKey) {
    const ky = box.y + box.h + 14;
    const caption = s.id === 'alaun'
      ? T(v, 'KAl(SO₄)₂ · Schema ohne Kristallwasser', 'KAl(SO₄)₂ · schematic without crystal water')
      : T(v, 'Saccharose · zwei verbundene Ringe (Schema)', 'Sucrose · two linked rings (schematic)');
    particle(v, box.x + 10, ky, 8, c1, s.id);
    label(v, caption, box.x + 24, ky, { size: 12, color: v.th.muted });
  }
  if (!s.simple && box.w > 200) label(v, T(v, 'Lösung', 'Solution'), box.x + 8, box.y + box.h - 12, { size: 12, color: v.th.muted, halo: true });
  if (side) {
    const sx = sc.x + sc.w - side;
    label(v, T(v, 'So sieht er aus:', 'What it looks like:'), sx + side / 2, sc.y + 12, { size: 12, align: 'center', color: v.th.muted });
    const size = side * 0.14 + side * 0.22 * (layer / LAYERS);
    drawCrystal(v, SUBSTANCE[s.id].shape, sx + side / 2, sc.y + 30 + side * 0.45, size, crystalColor(v, s.id), s.id === 'zucker' ? -0.12 : 0);
    label(v, shapeWord(v, SUBSTANCE[s.id].shape), sx + side / 2, sc.y + 40 + side * 0.9, { size: 13, align: 'center', weight: 700 });
    if (!s.simple && s.id === 'salz' && sc.h > 200) {
      legend(v, sx + 4, sc.y + 70 + side, c1, 'Na⁺', 'Na');
      legend(v, sx + 4, sc.y + 92 + side, c2, 'Cl⁻', 'Cl');
    }
  }
  if (started && r.w >= 360) timer(v, r.x + 34, y0 + 26, 16, Math.min(1, s.t / RUN_T), `${layer}/${LAYERS}`);
  statusLine(v, r, status, done ? v.th.series[4] : v.th.muted);
}

/** Kochsalz im vertieften Teilchenbild: Na⁺ und Cl⁻ als Ionen im Kern-Stil. */
function ionKind(s: GitterState, first: boolean): 'Na' | 'Cl' | undefined {
  return s.id === 'salz' && !s.simple ? (first ? 'Na' : 'Cl') : undefined;
}

const sulfateParts = polyatomicParts(POLYATOMIC_ION_SHAPES.SO4!, 1);

function drawAlumUnit(v: View, x: number, y: number, r: number): void {
  const { g, colors, th } = v;
  const shade = { dark: th.dark };
  drawSphere(g, x - r * 0.47, y - r * 0.42, r * 0.4, ionColor(colors, 'K', 1), shade);
  drawSphere(g, x + r * 0.47, y + r * 0.42, r * 0.32, ionColor(colors, 'Al', 3), shade);
  for (const sign of [-1, 1]) {
    const cx = x + sign * r * 0.46;
    const cy = y - sign * r * 0.43;
    const scale = r * 0.49;
    for (const part of sulfateParts) {
      drawSphere(g, cx + part.x * scale, cy + part.y * scale, part.r * scale, atomColor(colors, part.symbol), shade);
    }
  }
}

function drawSucroseSymbol(v: View, x: number, y: number, r: number, color: string): void {
  const g = v.g;
  const ring = (cx: number, sides: number, radius: number, angle: number) => {
    g.beginPath();
    for (let i = 0; i < sides; i++) {
      const phi = angle + (i * 2 * Math.PI) / sides;
      const px = cx + Math.cos(phi) * radius;
      const py = y + Math.sin(phi) * radius;
      if (i === 0) g.moveTo(px, py);
      else g.lineTo(px, py);
    }
    g.closePath();
    g.stroke();
  };
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(0.65, r * 0.18);
  g.lineJoin = 'round';
  ring(x - r * 0.55, 6, r * 0.48, 0);
  ring(x + r * 0.51, 5, r * 0.44, Math.PI);
  drawSphere(g, x, y, r * 0.15, atomColor(v.colors, 'O'), { dark: v.th.dark });
  g.restore();
}

function particle(v: View, x: number, y: number, r: number, color: string, id: SubstanceId, ion?: 'Na' | 'Cl'): void {
  if (id === 'alaun') {
    drawAlumUnit(v, x, y, r);
    return;
  }
  if (id === 'zucker') {
    drawSucroseSymbol(v, x, y, r, color);
    return;
  }
  if (ion) {
    // Radien im Verhältnis der Ionenradien (Na⁺ 102 pm, Cl⁻ 181 pm), so dass sich Nachbarn berühren
    const rr = ion === 'Na' ? r * 0.78 : r * 1.1;
    drawIon(v.g, { ion, charge: ion === 'Na' ? 1 : -1, x, y, radius: rr, colors: v.colors, theme: v.th, shadow: false, label: false });
    return;
  }
  drawSphere(v.g, x, y, r, color, { dark: v.th.dark });
}

function legend(v: View, x: number, y: number, color: string, text: string, ion: 'Na' | 'Cl'): void {
  particle(v, x + 8, y, 6, color, 'salz', ion);
  label(v, text, x + 20, y, { size: 12 });
}
