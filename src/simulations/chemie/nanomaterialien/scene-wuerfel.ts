/**
 * Ansicht „Würfel teilen“: Ein Würfel mit 1 cm Kante wird Schritt für Schritt
 * in Würfel mit 1/10 der Kante zerlegt. Die Gesamtoberfläche wächst je
 * Schritt um das Zehnfache, das Volumen bleibt. Größenleiter mit
 * Nanobereich und Grenze des Lichtmikroskops; vertieft ein Würfel aus
 * Goldatomen mit markierten Oberflächenatomen.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawSphere, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, measure, T, zoomCircle, type View } from './common';
import { safetyNote } from './devices';
import {
  areaCompare,
  atomsPerEdge,
  CUBE_STEPS,
  CUBE_RIGHT,
  cubeArea,
  cubeCountExp,
  cubeEdge,
  cubeEdgeNm,
  edgeText,
  isNano,
  LIGHT_MICROSCOPE_M,
  SIZE_LADDER,
  surfaceFraction,
  type CubeGuess,
  type CubeStep,
} from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface CubeViewState {
  step: CubeStep;
  /** Teilen läuft: 0…1 oder null */
  anim: number | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const CUBE_GUESS_NAME: Record<CubeGuess, { de: string; en: string }> = {
  groesser: { de: 'wird größer', en: 'gets bigger' },
  gleich: { de: 'bleibt gleich', en: 'stays the same' },
  kleiner: { de: 'wird kleiner', en: 'gets smaller' },
};

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹';
/** Hochzahl als hochgestellte Ziffern */
export const sup = (n: number): string =>
  String(n)
    .split('')
    .map((c) => (c === '-' ? '⁻' : SUP[Number(c)] ?? c))
    .join('');

/** Zehnerpotenz als Text (1, 1000, 10⁶ …) */
export function powText(v: View, exp: number): string {
  if (exp === 0) return '1';
  if (exp <= 3) return v.fmt.num(10 ** exp, 0);
  return `10${sup(exp)}`;
}

/** Fläche lesbar: unter 1 m² in cm² */
export function areaText(v: View, m2: number): string {
  if (m2 < 0.99) return `${v.fmt.num(m2 * 1e4, 0)} cm²`;
  return `${v.fmt.num(m2, m2 < 10 ? 1 : 0)} m²`;
}

/** Kantenlänge lesbar */
export function edgeLabel(v: View, s: CubeStep): string {
  const e = edgeText(s);
  return `${v.fmt.num(e.value, 0)} ${e.unit}`;
}

/** Länge in Metern lesbar (für die Größenleiter) */
function lengthText(v: View, m: number): string {
  if (m >= 1e-2) return `${v.fmt.num(m * 100, 0)} cm`;
  if (m >= 1e-3) return `${v.fmt.num(m * 1000, 0)} mm`;
  if (m >= 1e-6) return `${v.fmt.num(m * 1e6, 0)} µm`;
  return `${v.fmt.num(m * 1e9, 0)} nm`;
}

/** sichtbarer Schritt (während des Teilens noch der alte) */
const shownStep = (s: CubeViewState): CubeStep => s.step;

export function drawCubeView(v: View, r: Rect, s: CubeViewState): void {
  const lay = testLayout(r, 1, false);
  drawExperiment(v, lay.exp, s, lay.narrow);
  drawSide(v, lay.side, sideSpec(v, s));
}

function cubeHead(v: View, step: CubeStep): string {
  if (step === 0) return T(v, 'Ein Würfel: 6 cm² Oberfläche.', 'One cube: 6 cm² of surface.');
  return T(v, `Die Oberfläche ist jetzt ${powText(v, step)}-mal so groß.`, `The surface is now ${powText(v, step)} times as large.`);
}

function cubeExplain(v: View, s: CubeViewState): string {
  const st = shownStep(s);
  const area = cubeArea(st);
  let t = T(
    v,
    `Beim Teilen entstehen neue Schnittflächen, das Volumen bleibt 1 cm³. ${powText(v, cubeCountExp(st))} Würfel mit ${edgeLabel(v, st)} Kante haben zusammen ${areaText(v, area)} Oberfläche – so viel wie ${loc(v, areaCompare(st))}.`,
    `Cutting creates new faces, the volume stays 1 cm³. ${powText(v, cubeCountExp(st))} cubes with ${edgeLabel(v, st)} edges have ${areaText(v, area)} of surface in total – as much as ${loc(v, areaCompare(st))}.`,
  );
  const nm = cubeEdgeNm(st);
  if (isNano(nm))
    t += T(v, ' Das ist der Nanobereich (1 bis 100 nm): Hier liegt ein großer Teil der Atome an der Oberfläche, darum verhalten sich Nanoteilchen anders.', ' This is the nanoscale (1 to 100 nm): a large share of the atoms is at the surface, which is why nanoparticles behave differently.');
  else if (cubeEdge(st) < LIGHT_MICROSCOPE_M * 5 && cubeEdge(st) >= 1e-7) t += T(v, ' Noch einmal teilen, dann ist der Nanobereich erreicht.', ' Divide once more to reach the nanoscale.');
  if (!s.simple && st >= 5) {
    const n = atomsPerEdge(nm);
    t += T(v, ` Ein Goldwürfel dieser Größe hat etwa ${n} Atome je Kante; ${v.fmt.num(surfaceFraction(n) * 100, 1)} % davon liegen außen.`, ` A gold cube of this size has about ${n} atoms per edge; ${v.fmt.num(surfaceFraction(n) * 100, 1)} % of them are at the surface.`);
  }
  return t;
}

function sideSpec(v: View, s: CubeViewState): SideSpec {
  const accent = v.th.series[0]!;
  const st = shownStep(s);
  return {
    accent,
    question: T(v, 'Der Würfel (1 cm Kante) wird in 1000 kleine Würfel geteilt. Was passiert mit der Oberfläche aller Würfel zusammen?', 'The cube (1 cm edge) is cut into 1000 small cubes. What happens to the total surface of all cubes?'),
    options: (['groesser', 'gleich', 'kleiner'] as CubeGuess[]).map((id) => ({ id, text: loc(v, CUBE_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done: st > 0 && s.anim === null,
    started: st > 0 || s.anim !== null,
    hintIdle: T(v, 'Jetzt „Teilen“ antippen.', 'Now tap “Divide”.'),
    hintRun: T(v, 'Der Würfel wird geteilt …', 'The cube is being divided …'),
    warn: s.warn,
    result: { head: cubeHead(v, st), right: CUBE_RIGHT, text: cubeExplain(v, s) },
    table: {
      head: ['', T(v, 'am Anfang', 'at the start'), T(v, 'jetzt', 'now')],
      rows: [
        [T(v, 'Kante', 'Edge'), '1 cm', edgeLabel(v, st), st > 0],
        [T(v, 'Würfel', 'Cubes'), '1', powText(v, cubeCountExp(st)), st > 0],
        [T(v, 'Oberfläche', 'Surface'), '6 cm²', areaText(v, cubeArea(st)), st > 0],
        [T(v, 'Volumen', 'Volume'), '1 cm³', '1 cm³', false],
      ],
    },
  };
}

function drawExperiment(v: View, r: Rect, s: CubeViewState, narrow: boolean): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Würfel teilen: Wie groß ist die Oberfläche?', 'Dividing a cube: how big is the surface?'), accent, T(v, 'Würfel teilen', 'Dividing a cube'));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const noteH = area.h > 330 ? 30 : 0;
    const chartH = Math.min(110, Math.max(78, area.h * 0.28));
    const ladderW = area.w < 360 ? 0 : Math.min(190, Math.max(130, area.w * 0.33));
    const top: Rect = { x: area.x, y: area.y, w: area.w - ladderW - (ladderW ? 10 : 0), h: area.h - chartH - noteH - 8 };
    drawCubeScene(v, top, s, narrow);
    if (ladderW) drawLadder(v, { x: area.x + area.w - ladderW, y: area.y, w: ladderW, h: top.h }, shownStep(s), s.simple);
    drawAreaChart(v, { x: area.x, y: top.y + top.h + 8, w: area.w, h: chartH }, s);
    if (noteH) safetyNote(v, area.x, area.y + area.h - 26, area.w, T(v, 'Nanopulver nicht einatmen und nicht verstreuen.', 'Do not inhale or scatter nanopowders.'));
  });
}

/** isometrischer Würfel; Fußpunkt vorne unten (cx, cy), Kante s; Gitter mit n Teilen */
export function drawIsoCube(v: View, cx: number, cy: number, s: number, o: { color: string; n: number; alpha: number; fine?: number }): void {
  const g = v.g;
  const P = (i: number, j: number, k: number) => ({ x: cx + (i - j) * 0.866 * s, y: cy - k * s - (i + j) * 0.5 * s });
  const faces: { pts: { x: number; y: number }[]; shade: number; grid: (t: number) => [{ x: number; y: number }, { x: number; y: number }][] }[] = [
    { pts: [P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1)], shade: 0.15, grid: (t) => [[P(t, 0, 0), P(t, 0, 1)], [P(0, 0, t), P(1, 0, t)]] },
    { pts: [P(0, 0, 0), P(0, 1, 0), P(0, 1, 1), P(0, 0, 1)], shade: 0.32, grid: (t) => [[P(0, t, 0), P(0, t, 1)], [P(0, 0, t), P(0, 1, t)]] },
    { pts: [P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1)], shade: -0.2, grid: (t) => [[P(t, 0, 1), P(t, 1, 1)], [P(0, t, 1), P(1, t, 1)]] },
  ];
  g.save();
  g.lineJoin = 'round';
  // weicher Bodenschatten (Stil „Glossy 3D“)
  {
    const sx = cx + s * 0.12;
    const sy = cy - s * 0.46;
    g.save();
    g.translate(sx, sy);
    g.scale(1, 0.42);
    const sh = g.createRadialGradient(0, 0, 0, 0, 0, s * 1.05);
    sh.addColorStop(0, v.th.dark ? 'rgba(0,0,0,0.5)' : 'rgba(15,25,45,0.26)');
    sh.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = sh;
    g.beginPath();
    g.arc(0, 0, s * 1.05, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }
  for (const f of faces) {
    g.beginPath();
    f.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.closePath();
    const base = f.shade > 0 ? mixColor(o.color, v.th.text, f.shade * (v.th.dark ? 0.6 : 0.5)) : mixColor(o.color, '#ffffff', -f.shade);
    // Verlauf je Fläche: hell oben links, dunkler unten rechts
    const lg = g.createLinearGradient(f.pts[0]!.x, f.pts[0]!.y, f.pts[2]!.x, f.pts[2]!.y);
    lg.addColorStop(0, mixColor(base, '#ffffff', 0.22));
    lg.addColorStop(1, mixColor(base, '#000000', 0.14));
    g.fillStyle = lg;
    g.fill();
    // Glanzstreifen quer über die Fläche
    const sg = g.createLinearGradient(f.pts[0]!.x, f.pts[0]!.y, f.pts[2]!.x, f.pts[2]!.y);
    sg.addColorStop(0.28, 'rgba(255,255,255,0)');
    sg.addColorStop(0.4, `rgba(255,255,255,${f.shade < 0 ? 0.3 : 0.16})`);
    sg.addColorStop(0.5, 'rgba(255,255,255,0.03)');
    sg.addColorStop(0.58, `rgba(255,255,255,${f.shade < 0 ? 0.16 : 0.08})`);
    sg.addColorStop(0.68, 'rgba(255,255,255,0)');
    g.fillStyle = sg;
    g.fill();
    if (o.fine && o.fine > 1) {
      g.strokeStyle = withAlpha(v.th.bg, 0.25);
      g.lineWidth = 0.6;
      for (let t = 1; t < o.fine; t++) for (const [a, b] of f.grid(t / o.fine)) {
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    }
    if (o.n > 1 && o.alpha > 0) {
      g.strokeStyle = withAlpha(v.th.dark ? '#000000' : '#ffffff', 0.75 * o.alpha);
      g.lineWidth = 1.2;
      for (let t = 1; t < o.n; t++) for (const [a, b] of f.grid(t / o.n)) {
        g.beginPath();
        g.moveTo(a.x, a.y);
        g.lineTo(b.x, b.y);
        g.stroke();
      }
    }
    // helle Kante innen, dunkler Umriss außen
    g.strokeStyle = withAlpha('#ffffff', 0.5);
    g.lineWidth = 2.4;
    g.beginPath();
    f.pts.forEach((p, i) => (i ? g.lineTo(p.x, p.y) : g.moveTo(p.x, p.y)));
    g.closePath();
    g.stroke();
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 1.2;
    g.stroke();
  }
  g.restore();
}

function drawCubeScene(v: View, r: Rect, s: CubeViewState, narrow: boolean): void {
  const st = shownStep(s);
  const p = s.anim;
  const col = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.15 : 0.25);
  // großer Würfel: das ganze Material (1 cm³)
  // Höhe der isometrischen Ansicht: 2 · side; darüber „Schritt …“, darunter die Beschriftung
  const side = Math.max(24, Math.min((r.h - 50) / 2, r.w * (narrow ? 0.3 : 0.34)));
  const cx = r.x + side * 0.95;
  const cy = r.y + r.h - 22;
  const n = st >= 1 || p !== null ? 10 : 1;
  const gridA = st >= 1 ? 1 : p ?? 0;
  drawIsoCube(v, cx, cy, side, { color: col, n, alpha: gridA, fine: st >= 2 || (st === 1 && p !== null) ? (st >= 2 ? 50 : 50 * (p ?? 0)) : 0 });
  label(v, T(v, 'das ganze Material: 1 cm³', 'all the material: 1 cm³'), cx, cy + 12, { size: 12, align: 'center', color: v.th.muted });
  // Zoom: ein einzelner der kleinen Würfel
  const zr = Math.max(26, Math.min(r.h * 0.3, (r.w - (cx + side * 0.9 - r.x)) * 0.4, 78));
  const zx = Math.min(r.x + r.w - zr - 6, cx + side * 0.87 + zr + 18);
  const zy = r.y + zr + 18;
  if (zx - zr > cx + side * 0.5) {
    const cornerX = cx + side * 0.6;
    const cornerY = cy - side * 1.25;
    zoomCircle(
      v,
      zx,
      zy,
      zr,
      (box) => {
        const ss = box.w * 0.34;
        const ccx = box.x + box.w / 2;
        const ccy = box.y + box.h * 0.78;
        const showAtoms = !s.simple && st >= 5;
        if (showAtoms) drawAtomCube(v, box, atomsPerEdge(cubeEdgeNm(st)));
        else drawIsoCube(v, ccx, ccy, ss, { color: col, n: p !== null ? 10 : 1, alpha: p ?? 0 });
      },
      { x: cornerX, y: cornerY },
    );
    const cap = st === 0 ? T(v, 'ein Würfel', 'one cube') : T(v, `einer von ${powText(v, cubeCountExp(st))}`, `one of ${powText(v, cubeCountExp(st))}`);
    label(v, cap, zx, zy + zr + 13, { size: 12, align: 'center', weight: 650 });
    label(v, T(v, `Kante ${edgeLabel(v, st)}`, `edge ${edgeLabel(v, st)}`), zx, zy + zr + 29, { size: 12, align: 'center', color: isNano(cubeEdgeNm(st)) ? v.th.series[4] : v.th.muted, weight: isNano(cubeEdgeNm(st)) ? 700 : 400 });
  } else {
    label(v, T(v, `Kante ${edgeLabel(v, st)}`, `edge ${edgeLabel(v, st)}`), r.x, r.y + 10, { size: 13, weight: 700, color: isNano(cubeEdgeNm(st)) ? v.th.series[4] : v.th.text });
  }
  // Schritt-Zähler
  const stepTxt = T(v, `Schritt ${st} von ${CUBE_STEPS}`, `step ${st} of ${CUBE_STEPS}`);
  label(v, stepTxt, r.x, r.y + 10, { size: 12, color: v.th.muted });
}

/** Würfel aus n × n × n Atomen, Oberflächenatome hell, innen dunkel (nur sichtbare Seiten) */
function drawAtomCube(v: View, box: Rect, n: number): void {
  const k = Math.min(n, 7);
  const a = (box.w * 0.62) / (k * 1.7);
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h * 0.82;
  const surf = v.th.series[3]!;
  // nur die drei sichtbaren Flächen zeichnen, hinten zuerst
  const pts: { x: number; y: number; d: number }[] = [];
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++)
      for (let z = 0; z < k; z++) {
        if (i !== 0 && j !== 0 && z !== k - 1) continue;
        const x = cx + (i - j) * 0.866 * a;
        const y = cy - z * a - (i + j) * 0.5 * a;
        pts.push({ x, y, d: -(i + j) + z });
      }
  pts.sort((p, q) => p.d - q.d);
  for (const p of pts) drawSphere(v.g, p.x, p.y, a * 0.55, surf, { dark: v.th.dark });
  if (n > k) label(v, `${n} × ${n} × ${n}`, cx, box.y + box.h * 0.12, { size: 11, align: 'center', weight: 650, halo: true });
}

/** senkrechte Größenleiter (log), Nanobereich und Lichtmikroskop */
function drawLadder(v: View, r: Rect, st: CubeStep, simple: boolean): void {
  const g = v.g;
  const lo = -10;
  const hi = -1.6;
  const Y = (m: number) => r.y + 14 + (1 - (Math.log10(m) - lo) / (hi - lo)) * (r.h - 28);
  const ax = r.x + 8;
  g.save();
  // Nanobereich
  const yNa = Y(1e-7);
  const yNb = Y(1e-9);
  roundRect(g, ax - 6, yNa, 12, yNb - yNa, 4);
  g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.45 : 0.3);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(ax, r.y + 8);
  g.lineTo(ax, r.y + r.h - 8);
  g.stroke();
  // Lichtmikroskop
  const yL = Y(LIGHT_MICROSCOPE_M);
  g.setLineDash([4, 3]);
  g.strokeStyle = withAlpha(v.th.series[1]!, 0.8);
  g.beginPath();
  g.moveTo(ax - 84, yL);
  g.lineTo(ax + 8, yL);
  g.stroke();
  g.setLineDash([]);
  g.restore();
  label(v, 'Nano', ax - 2, (yNa + yNb) / 2, { size: 11, align: 'right', weight: 700, color: v.th.series[4] });
  label(v, T(v, 'Lichtmikroskop', 'light microscope'), ax - 10, yL - 7, { size: 11, align: 'right', color: v.th.series[1], weight: 600, halo: true });
  label(v, T(v, 'sieht nur darüber', 'sees only above'), ax - 10, yL + 8, { size: 11, align: 'right', color: v.th.series[1], halo: true });
  // Dinge
  const items = simple ? SIZE_LADDER.filter((_, i) => i !== 1 && i !== 6) : SIZE_LADDER;
  let lastY = Infinity;
  for (const it of items) {
    const y = Y(it.m);
    g.fillStyle = v.th.text;
    g.beginPath();
    g.arc(ax, y, 2.6, 0, Math.PI * 2);
    g.fill();
    if (Math.abs(y - lastY) >= 13 && Math.abs(y - yL) > 8) {
      let s = 11;
      const t = loc(v, it.name);
      while (s > 9 && measure(v, t, s) > r.w - 16) s -= 0.5;
      label(v, t, ax + 8, y, { size: s, color: v.th.muted });
      lastY = y;
    }
  }
  // aktueller Würfel
  const yC = Y(cubeEdge(st));
  g.save();
  g.fillStyle = v.th.series[0]!;
  g.beginPath();
  g.moveTo(ax - 4, yC);
  g.lineTo(ax - 14, yC - 6);
  g.lineTo(ax - 14, yC + 6);
  g.closePath();
  g.fill();
  g.restore();
  label(v, lengthText(v, cubeEdge(st)), ax - 16, yC, { size: 11, align: 'right', weight: 700, color: v.th.series[0] });
}

/** Balken der Gesamtoberfläche je Schritt (jeder Balken ×10) */
function drawAreaChart(v: View, r: Rect, s: CubeViewState): void {
  const g = v.g;
  const st = shownStep(s);
  const n = CUBE_STEPS + 1;
  const gap = 5;
  const labH = 30;
  const bw = (r.w - gap * (n - 1)) / n;
  const hMax = r.h - labH - 16;
  // Vermutung offen: weder steigende Platzhalter noch „× 10“ zeigen, das würde die Antwort verraten
  const veil = s.ask && s.guess === 'offen';
  const show = (i: number) => i <= st || (s.anim !== null && i === st + 1);
  label(v, veil ? T(v, 'Oberfläche aller Würfel', 'surface of all cubes') : T(v, 'Oberfläche aller Würfel (jeder Schritt × 10)', 'surface of all cubes (each step × 10)'), r.x, r.y + 6, { size: 11.5, color: v.th.muted, weight: 600 });
  for (let i = 0; i < n; i++) {
    const x = r.x + i * (bw + gap);
    const h = veil ? hMax * 0.5 : 6 + ((hMax - 6) * i) / (n - 1);
    const y = r.y + 14 + hMax - h;
    g.save();
    roundRect(g, x, y, bw, h, 3);
    if (show(i)) {
      g.fillStyle = withAlpha(i >= 5 ? v.th.series[4]! : v.th.series[0]!, i === st ? 0.75 : 0.4);
      g.fill();
    } else {
      g.setLineDash([3, 3]);
      g.strokeStyle = withAlpha(v.th.text, 0.18);
      g.lineWidth = 1;
      g.stroke();
    }
    g.restore();
    const e = edgeLabel(v, i as CubeStep);
    let sz = 11;
    while (sz > 11 && measure(v, e, sz) > bw + gap - 1) sz -= 0.5;
    label(v, e, x + bw / 2, r.y + 14 + hMax + 9, { size: sz, align: 'center', color: i === st ? v.th.text : v.th.muted, weight: i === st ? 700 : 400 });
    if (show(i) && i === st) {
      const t = areaText(v, cubeArea(i as CubeStep));
      label(v, t, Math.min(r.x + r.w - measure(v, t, 11.5, 700) / 2, Math.max(r.x + measure(v, t, 11.5, 700) / 2, x + bw / 2)), y - 8, { size: 11.5, align: 'center', weight: 700 });
    }
  }
}
