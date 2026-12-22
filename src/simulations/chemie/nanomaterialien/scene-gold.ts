/**
 * Ansicht „Gold-Farbe“: Durchmesser der Goldteilchen wählen, Lösung
 * herstellen. Kleine Teilchen färben die Lösung rubinrot, größere violett;
 * Salz lässt sie verklumpen, die Lösung wird blau. Vergleich mit einem
 * Goldbarren, Teilchen in der Lupe; vertieft mit Absorptionsspektrum.
 *
 * Feste Farben: Weiß/Schwarz für Glanzlichter und Schatten sowie Stoff- und Gerätefarben
 * (Gold, Salzgelb, Spektrum) sind bewusst nicht aus dem Theme, sie stellen Material dar.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, label, loc, T, zoomCircle, type View } from './common';
import { chipRow, goldMetal, safetyNote } from './devices';
import {
  AGG_PEAK,
  goldAbsorbance,
  goldAtoms,
  goldColor,
  goldColorName,
  GOLD_RIGHT,
  GOLD_SIZES,
  hash,
  plasmonPeak,
  rgbHex,
  sphereSurfaceFraction,
  wavelengthRGB,
  type GoldGuess,
} from './model';
import { drawSide, testLayout, type SideSpec } from './scene-side';

export interface GoldViewState {
  d: number;
  made: boolean;
  salt: boolean;
  /** Herstellen bzw. Salz zugeben läuft (0…1) oder null */
  anim: number | null;
  animKind: 'make' | 'salt' | null;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

export const GOLD_GUESS_NAME: Record<GoldGuess, { de: string; en: string }> = {
  golden: { de: 'golden wie ein Ring', en: 'golden like a ring' },
  rot: { de: 'rot bis violett', en: 'red to violet' },
  farblos: { de: 'farblos wie Wasser', en: 'colourless like water' },
};

/** Gelb der Goldsalz-Lösung vor der Reduktion */
const saltYellow = (v: View): string => mixColor(v.th.series[3]!, '#fff6c2', 0.6);

/** aktuelle Farbe der Lösung (auch während des Ablaufs) */
export function solutionColor(v: View, s: GoldViewState): string {
  const red = rgbHex(goldColor(s.d, false));
  if (s.animKind === 'make' && s.anim !== null) return mixColor(saltYellow(v), red, s.anim);
  if (!s.made) return saltYellow(v);
  if (s.animKind === 'salt' && s.anim !== null) return mixColor(red, rgbHex(goldColor(s.d, true)), s.anim);
  return rgbHex(goldColor(s.d, s.salt));
}

export function drawGoldView(v: View, r: Rect, s: GoldViewState): void {
  const lay = testLayout(r, 1, true);
  const t = lay.tiles;
  label(v, T(v, 'Durchmesser der Goldteilchen', 'diameter of the gold particles'), t.x + 4, t.y + 9, { size: 12, color: v.th.muted, weight: 600 });
  chipRow(
    v,
    { x: t.x, y: t.y + 20, w: t.w, h: Math.min(44, t.h - 22) },
    GOLD_SIZES.map((d) => ({ id: `gd:${d}`, text: `${d} nm`, sel: Math.round(s.d) === d })),
    v.th.series[3]!,
  );
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

function goldExplain(v: View, s: GoldViewState): string {
  const f = v.fmt;
  const peak = plasmonPeak(s.d);
  let t = T(
    v,
    `Gold-Nanoteilchen schlucken grünes Licht (am stärksten bei ${f.num(peak, 0)} nm), durchgelassen wird vor allem Rot. Je größer die Teilchen, desto weiter rückt das Maximum ins Gelbe: Die Farbe wird violett. Erst Gold am Stück glänzt golden.`,
    `Gold nanoparticles absorb green light (most strongly at ${f.num(peak, 0)} nm) and let mainly red through. The bigger the particles, the further the maximum moves towards yellow: the colour turns violet. Only bulk gold shines golden.`,
  );
  if (s.salt) t += T(v, ` Salz lässt die Teilchen verklumpen. Die Klumpen schlucken orangerotes Licht (um ${f.num(AGG_PEAK, 0)} nm), die Lösung wird blau.`, ` Salt makes the particles clump. The clumps absorb orange-red light (around ${f.num(AGG_PEAK, 0)} nm), the solution turns blue.`);
  if (!s.simple) {
    const n = goldAtoms(s.d);
    t += T(v, ` Ein Teilchen mit ${f.num(s.d, 0)} nm enthält etwa ${atomsText(v, n)} Atome, ${f.num(sphereSurfaceFraction(s.d) * 100, 1)} % davon an der Oberfläche.`, ` A particle of ${f.num(s.d, 0)} nm contains about ${atomsText(v, n)} atoms, ${f.num(sphereSurfaceFraction(s.d) * 100, 1)} % of them at the surface.`);
  }
  return t;
}

/** große Zahlen lesbar (Tausend, Millionen) */
function atomsText(v: View, n: number): string {
  if (n >= 1e6) return T(v, `${v.fmt.num(n / 1e6, 1)} Millionen`, `${v.fmt.num(n / 1e6, 1)} million`);
  if (n >= 1e4) return v.fmt.num(Math.round(n / 1000) * 1000, 0);
  return v.fmt.num(Math.round(n / 10) * 10, 0);
}

function sideSpec(v: View, s: GoldViewState): SideSpec {
  const accent = v.th.series[3]!;
  const f = v.fmt;
  const done = s.made && s.anim === null;
  const name = loc(v, goldColorName(s.d, s.salt));
  const rows: [string, string, string, boolean][] = [
    [T(v, 'Teilchen', 'Particles'), `${f.num(s.d, 0)} nm`, s.salt ? T(v, 'verklumpt', 'clumped') : T(v, 'einzeln', 'separate'), s.salt],
    [T(v, 'schluckt', 'absorbs'), s.salt ? T(v, 'Orangerot', 'orange-red') : T(v, 'Grün', 'green'), `${f.num(s.salt ? AGG_PEAK : plasmonPeak(s.d), 0)} nm`, false],
    [T(v, 'Farbe', 'Colour'), name, '', true],
  ];
  if (!s.simple) rows.push([T(v, 'außen', 'surface'), `${f.num(sphereSurfaceFraction(s.d) * 100, 1)} %`, T(v, 'der Atome', 'of atoms'), false]);
  return {
    accent,
    question: T(v, `Eine Lösung enthält Goldteilchen mit ${f.num(s.d, 0)} nm Durchmesser. Welche Farbe hat sie?`, `A solution contains gold particles ${f.num(s.d, 0)} nm across. What colour is it?`),
    options: (['golden', 'rot', 'farblos'] as GoldGuess[]).map((id) => ({ id, text: loc(v, GOLD_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done,
    started: s.made || s.anim !== null,
    hintIdle: T(v, 'Jetzt „Lösung herstellen“ antippen.', 'Now tap “Make solution”.'),
    hintRun: T(v, 'Die Goldteilchen entstehen …', 'The gold particles are forming …'),
    warn: s.warn,
    result: { swatch: solutionColor(v, s), head: T(v, `Die Lösung ist ${name}.`, `The solution is ${name}.`), right: GOLD_RIGHT, text: goldExplain(v, s) },
    scale: done ? { colors: GOLD_SIZES.map((d) => rgbHex(goldColor(d, false))), words: GOLD_SIZES.map((d) => `${d}`), hit: s.salt ? null : GOLD_SIZES.indexOf(Math.round(s.d) as (typeof GOLD_SIZES)[number]) } : undefined,
    table: { head: ['', T(v, 'Wert', 'value'), ''], rows },
  };
}

function drawExperiment(v: View, r: Rect, s: GoldViewState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Gold: am Stück und als Nanoteilchen', 'Gold: bulk and as nanoparticles'), accent, T(v, 'Gold-Nanoteilchen', 'Gold nanoparticles'));
  clipTo(v, r, () => {
    const pad = 14;
    const area: Rect = { x: r.x + pad, y: y0, w: r.w - 2 * pad, h: r.y + r.h - y0 - 10 };
    const noteH = area.h > 300 ? 30 : 0;
    const specH = s.simple ? 0 : Math.min(110, Math.max(80, area.h * 0.32));
    const scene: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - noteH - specH - (specH ? 6 : 0) };
    drawScene(v, scene, s);
    if (specH) drawSpectrum(v, { x: area.x, y: scene.y + scene.h + 6, w: area.w, h: specH }, s);
    if (noteH) safetyNote(v, area.x, area.y + area.h - 26, area.w, T(v, 'Herstellen nur als Lehrerversuch: heiße Lösung, Schutzbrille.', 'Making it: teacher demonstration only, hot solution, goggles.'));
  });
}

function drawScene(v: View, r: Rect, s: GoldViewState): void {
  const g = v.g;
  const vh = Math.min(r.h - 30, 170);
  const vw = Math.min(vh * 0.55, r.w * 0.22);
  const vx = r.x + Math.max(10, r.w * 0.06);
  const vy = r.y + r.h - 22 - vh;
  // Fläschchen
  const col = solutionColor(v, s);
  g.save();
  roundRect(g, vx + vw * 0.3, vy - 14, vw * 0.4, 16, 3);
  g.fillStyle = mixColor(v.th.text, v.th.bg, 0.35);
  g.fill();
  roundRect(g, vx, vy, vw, vh, vw * 0.18);
  g.fillStyle = withAlpha(v.th.text, 0.05);
  g.fill();
  g.save();
  g.clip();
  g.fillStyle = col;
  g.fillRect(vx, vy + vh * 0.18, vw, vh);
  g.fillStyle = withAlpha('#ffffff', 0.25);
  g.fillRect(vx + vw * 0.12, vy + vh * 0.2, vw * 0.1, vh * 0.7);
  g.restore();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.5;
  roundRect(g, vx, vy, vw, vh, vw * 0.18);
  g.stroke();
  g.restore();
  const vLabel = s.made || s.anim !== null ? T(v, `Gold ${v.fmt.num(s.d, 0)} nm`, `gold ${v.fmt.num(s.d, 0)} nm`) : T(v, 'Goldsalz-Lösung', 'gold salt solution');
  label(v, vLabel, vx + vw / 2, vy + vh + 12, { size: 12, align: 'center', weight: 650 });
  // Goldbarren
  const bw = Math.min(90, r.w * 0.2);
  const bh = bw * 0.38;
  // Abstand der Mitten so groß, dass sich die beiden Beschriftungen nicht berühren
  const barLabel = T(v, 'Gold am Stück', 'bulk gold');
  g.save();
  g.font = `650 12px ${v.th.font}`;
  const half = (g.measureText(vLabel).width + g.measureText(barLabel).width) / 2 + 10;
  g.restore();
  const bx = Math.max(vx + vw + Math.max(18, r.w * 0.06), vx + vw / 2 + half - bw / 2);
  const by = r.y + r.h - 22 - bh;
  const barPhoto = v.image('goldbarren');
  if (barPhoto && barPhoto.width > 0) {
    // Foto (2,5 : 1) statt gezeichnetem Trapez
    const ph = Math.min(bh * 1.1, (bw * barPhoto.height) / barPhoto.width);
    const pw = (ph * barPhoto.width) / barPhoto.height;
    v.g.drawImage(barPhoto, bx + (bw - pw) / 2, by + bh - ph, pw, ph);
  } else {
    g.save();
    g.beginPath();
    g.moveTo(bx + bw * 0.15, by);
    g.lineTo(bx + bw * 0.85, by);
    g.lineTo(bx + bw, by + bh);
    g.lineTo(bx, by + bh);
    g.closePath();
    const grad = g.createLinearGradient(bx, by, bx, by + bh);
    grad.addColorStop(0, mixColor(goldMetal(v), '#ffffff', 0.45));
    grad.addColorStop(1, mixColor(goldMetal(v), v.th.text, 0.25));
    g.fillStyle = grad;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.4);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
  }
  label(v, barLabel, bx + bw / 2, by + bh + 12, { size: 12, align: 'center', color: v.th.muted });
  // Lupe mit Teilchen
  const zr = Math.max(28, Math.min(72, r.h * 0.33, (r.x + r.w - bx - bw - 20) / 2.3));
  const zx = r.x + r.w - zr - 6;
  const zy = r.y + zr + 8;
  if (zx - zr > bx + bw * 0.6) {
    zoomCircle(v, zx, zy, zr, (box) => drawParticles(v, box, s), { x: vx + vw * 0.8, y: vy + vh * 0.5 });
    label(v, T(v, 'Lupe: 300 nm breit', 'magnified: 300 nm wide'), zx, zy + zr + 12, { size: 11, align: 'center', color: v.th.muted });
  }
}

/** Goldteilchen im Ausschnitt (300 nm Breite); verklumpt in Haufen */
function drawParticles(v: View, b: Rect, s: GoldViewState): void {
  const g = v.g;
  g.fillStyle = withAlpha(solutionColor(v, s), 0.25);
  g.fillRect(b.x, b.y, b.w, b.h);
  if (!s.made && s.anim === null) {
    // schmale Lupe: zweizeilig
    const lines = b.w < 120 ? [T(v, 'gelöste', 'dissolved'), T(v, 'Gold-Ionen', 'gold ions')] : [T(v, 'gelöste Gold-Ionen', 'dissolved gold ions')];
    lines.forEach((t, i) => label(v, t, b.x + b.w / 2, b.y + b.h / 2 + (i - (lines.length - 1) / 2) * 15, { size: 12, weight: 700, align: 'center', color: v.th.text, halo: true }));
    return;
  }
  const grow = s.animKind === 'make' && s.anim !== null ? s.anim : 1;
  const clump = s.salt ? 1 : s.animKind === 'salt' && s.anim !== null ? s.anim : 0;
  const pr = Math.max(1.2, ((s.d / 300) * b.w * 0.5) * grow);
  // freie Teilchen auf einem leicht verschobenen Raster, damit sie sich nicht überlappen
  const full = Math.max(1.2, (s.d / 300) * b.w * 0.5);
  const cell = Math.max(full * 2.7, b.w / 7);
  const cols = Math.max(2, Math.floor(b.w / cell));
  const spots: { x: number; y: number }[] = [];
  for (let iy = 0; iy < cols; iy++) {
    for (let ix = 0; ix < cols; ix++) {
      const k = iy * cols + ix;
      const x = b.x + (b.w - cols * cell) / 2 + (ix + 0.5 + (hash(k * 2.7 + 1) - 0.5) * 0.3) * cell;
      const y = b.y + (b.h - cols * cell) / 2 + (iy + 0.5 + (hash(k * 5.9 + 3) - 0.5) * 0.3) * cell;
      if (Math.hypot(x - (b.x + b.w / 2), y - (b.y + b.h / 2)) < b.w * 0.42 - full * 0.4) spots.push({ x, y });
    }
  }
  const n = Math.min(26, spots.length);
  const metal = goldMetal(v);
  for (let i = 0; i < n; i++) {
    const fx = spots[i]!.x;
    const fy = spots[i]!.y;
    // Haufen: vier Sammelpunkte
    const c = i % 4;
    const hx = b.x + b.w * (0.3 + 0.4 * (c % 2)) + (hash(i * 3.1) - 0.5) * pr * 4;
    const hy = b.y + b.h * (0.3 + 0.4 * Math.floor(c / 2)) + (hash(i * 4.3) - 0.5) * pr * 4;
    const x = fx + (hx - fx) * clump;
    const y = fy + (hy - fy) * clump;
    g.beginPath();
    g.arc(x, y, pr, 0, Math.PI * 2);
    g.fillStyle = metal;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 0.8;
    g.stroke();
  }
}

/** Absorptionsspektrum mit Regenbogen-Leiste und Maximum */
function drawSpectrum(v: View, r: Rect, s: GoldViewState): void {
  const g = v.g;
  const l0 = 400;
  const l1 = 750;
  const X = (l: number) => r.x + ((l - l0) / (l1 - l0)) * r.w;
  const top = r.y + 16;
  const stripH = 8;
  const plotH = r.h - 16 - stripH - 18;
  const Y = (a: number) => top + plotH - Math.min(1, a / 2.2) * plotH;
  label(v, T(v, 'Absorption (geschlucktes Licht)', 'absorbance (absorbed light)'), r.x, r.y + 6, { size: 11.5, color: v.th.muted, weight: 600 });
  // Regenbogen
  for (let l = l0; l < l1; l += 5) {
    const [cr, cg, cb] = wavelengthRGB(l + 2.5);
    g.fillStyle = `rgb(${Math.round(cr * 255)},${Math.round(cg * 255)},${Math.round(cb * 255)})`;
    g.fillRect(X(l), top + plotH + 2, X(l + 5) - X(l) + 0.5, stripH);
  }
  const show = s.made && s.anim === null;
  if (show) {
    g.save();
    g.beginPath();
    for (let l = l0; l <= l1; l += 4) {
      const y = Y(goldAbsorbance(s.d, s.salt, l));
      if (l === l0) g.moveTo(X(l), y);
      else g.lineTo(X(l), y);
    }
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 2.2;
    g.stroke();
    const peak = s.salt ? AGG_PEAK : plasmonPeak(s.d);
    g.setLineDash([4, 3]);
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(X(peak), top);
    g.lineTo(X(peak), top + plotH);
    g.stroke();
    g.restore();
    label(v, `λmax ${v.fmt.num(peak, 0)} nm`, Math.min(X(peak) + 6, r.x + r.w - 80), top + 6, { size: 11.5, weight: 700 });
  } else label(v, T(v, 'erst nach dem Herstellen', 'only after making it'), r.x + r.w / 2, top + plotH / 2, { size: 11.5, align: 'center', color: v.th.muted });
  for (const l of [400, 500, 600, 700]) label(v, `${l}`, X(l), top + plotH + stripH + 10, { size: 11, align: 'center', color: v.th.muted });
  label(v, 'nm', r.x + r.w, top + plotH + stripH + 10, { size: 11, align: 'right', color: v.th.muted });
}
