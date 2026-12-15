/**
 * Ansicht „Leiter, Halbleiter, Isolator“: Stoff wählen, Bänderschema mit
 * Valenzband (gefüllt), Leitungsband und Bandlücke; Elektronen springen mit
 * Temperatur oder passendem Licht ins Leitungsband und lassen Löcher zurück.
 * Zeiger „Leitfähigkeit“; vertieft mit eV-Werten und Grenzwellenlänge.
 */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, loc, measure, T, type View } from './common';
import { drawElectron, drawHole, drawMaterialIcon, drawTiles, drawWave, lightColor, lightName } from './devices';
import {
  classify,
  copperConductivity,
  cutoffWavelength,
  excitedDots,
  MATERIAL_IDS,
  MATERIALS,
  PHOTO_BOOST,
  photonEnergy,
  relativeCarriers,
  type MaterialClass,
  type MaterialId,
} from './model';
import { drawSide, testLayout, type GuessOption, type SideSpec } from './scene-side';

export type BandGuess = 'steigt' | 'sinkt' | 'gleich';

export const BAND_GUESS_NAME: Record<BandGuess, { de: string; en: string }> = {
  steigt: { de: 'steigt', en: 'rises' },
  sinkt: { de: 'sinkt', en: 'falls' },
  gleich: { de: 'bleibt etwa gleich', en: 'stays about the same' },
};

/** Zieltemperatur des Versuchs „Erwärmen“ in °C */
export const HEAT_TARGET = 150;

/** Richtige Vermutung zum Erwärmen */
export function bandRight(cls: MaterialClass): BandGuess {
  return cls === 'conductor' ? 'sinkt' : cls === 'semiconductor' ? 'steigt' : 'gleich';
}

export interface BandViewState {
  mat: MaterialId;
  tc: number;
  light: boolean;
  wl: number;
  ask: boolean;
  guess: string;
  heated: boolean;
  heating: boolean;
  simple: boolean;
  warn: boolean;
  seed: number;
}

/** Leitfähigkeit relativ: Metall zu 25 °C, sonst zu Silicium bei 25 °C; Licht mit genug Energie addiert einen festen Modellwert (Photoleitung) */
export function relConductivity(mat: MaterialId, tc: number, light = false, nm = 600): number {
  const g = MATERIALS[mat].gap;
  if (g <= 0) return copperConductivity(tc);
  const extra = light && photonEnergy(nm) >= g ? PHOTO_BOOST : 0;
  return relativeCarriers(g, tc) + extra;
}

/** Zehnerpotenz als Text, z. B. 3,2·10² */
export function sci(v: View, x: number): string {
  if (!(x > 0)) return '0';
  const e = Math.floor(Math.log10(x));
  if (e >= -1 && e <= 2) return v.fmt.num(x, e >= 1 ? 0 : 2);
  const sup = String(Math.abs(e))
    .split('')
    .map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[Number(c)])
    .join('');
  return `${v.fmt.num(x / Math.pow(10, e), 1)}·10${e < 0 ? '⁻' : ''}${sup}`;
}

/** Ein Wort für die Größe der Leitfähigkeit (Einstieg) */
export function condWord(v: View, mat: MaterialId, rel: number): string {
  const g = MATERIALS[mat].gap;
  if (g <= 0) return T(v, 'sehr gut', 'very good');
  const lg = Math.log10(rel);
  if (lg < -9) return T(v, 'praktisch null', 'practically zero');
  if (lg < -2) return T(v, 'sehr klein', 'very small');
  if (lg < 1) return T(v, 'klein', 'small');
  if (lg < 3) return T(v, 'mittel', 'medium');
  return T(v, 'groß', 'large');
}

/** Foto je Stoff (Ersatz: gezeichnetes Symbol) */
const MAT_IMAGE: Partial<Record<MaterialId, string>> = { cu: 'kupfer', si: 'wafer', quarz: 'quarz', diamant: 'diamant', ge: 'germanium', gaas: 'galliumarsenid', sic: 'siliciumcarbid' };

function matTileName(v: View, id: MaterialId): string {
  if (id === 'sic') return T(v, 'Silicium­carbid', 'Silicon carbide');
  if (id === 'gaas') return T(v, 'Gallium­arsenid', 'Gallium arsenide');
  if (id === 'quarz') return T(v, 'Quarzglas', 'Fused quartz');
  return loc(v, MATERIALS[id].name).replace(/^./, (c) => c.toUpperCase());
}

export function drawBandView(v: View, r: Rect, s: BandViewState): void {
  const lay = testLayout(r, 1, true);
  drawTiles(
    v,
    lay.tiles,
    MATERIAL_IDS.map((id) => ({ id: `mt:${id}`, text: matTileName(v, id), sel: id === s.mat, image: MAT_IMAGE[id], icon: (b: Rect) => drawMaterialIcon(v, b, id) })),
    v.th.series[0],
  );
  drawExperiment(v, lay.exp, s);
  drawSide(v, lay.side, sideSpec(v, s));
}

/** Satz zum Licht (leer, wenn aus) */
export function lightSentence(v: View, s: Pick<BandViewState, 'mat' | 'light' | 'wl'>, simple: boolean): string {
  if (!s.light) return '';
  const gap = MATERIALS[s.mat].gap;
  const e = photonEnergy(s.wl);
  const f = v.fmt;
  if (gap <= 0) return T(v, 'Im Metall sind die Elektronen schon frei: Das Licht braucht keine Mindestenergie.', 'In a metal the electrons are already free: the light needs no minimum energy.');
  if (e >= gap) {
    return simple
      ? T(v, 'Das Photon hat genug Energie: Ein Elektron springt über die Bandlücke ins Leitungsband.', 'The photon has enough energy: an electron jumps across the band gap into the conduction band.')
      : T(v, `Das Photon hat ${f.num(e, 2)} eV, die Bandlücke ${f.num(gap, 2)} eV: Ein Elektron springt ins Leitungsband.`, `The photon has ${f.num(e, 2)} eV, the band gap ${f.num(gap, 2)} eV: an electron jumps into the conduction band.`);
  }
  return simple
    ? T(v, 'Das Photon hat zu wenig Energie für die Bandlücke: Das Licht geht hindurch.', 'The photon has too little energy for the band gap: the light passes through.')
    : T(v, `Das Photon hat nur ${f.num(e, 2)} eV, die Bandlücke ${f.num(gap, 2)} eV: Das Licht geht hindurch. Grenzwellenlänge ${f.num(cutoffWavelength(gap), 0)} nm.`, `The photon has only ${f.num(e, 2)} eV, the band gap ${f.num(gap, 2)} eV: the light passes through. Cutoff wavelength ${f.num(cutoffWavelength(gap), 0)} nm.`);
}

/** Halbleiter mit so großer Lücke, dass die Leitfähigkeit auch warm winzig bleibt */
function tiny(mat: MaterialId): boolean {
  return classify(MATERIALS[mat].gap) === 'semiconductor' && relConductivity(mat, HEAT_TARGET) < 1e-6;
}

export function bandExplain(v: View, s: BandViewState): string {
  const m = MATERIALS[s.mat];
  const cls = classify(m.gap);
  let t: string;
  if (cls === 'conductor')
    t = T(
      v,
      'Im Metall überlappen die Bänder: Viele Elektronen sind schon frei. Wird es warm, schwingen die Atomrümpfe stärker und stoßen die Elektronen öfter. Die Leitfähigkeit sinkt etwas (etwa 0,4 % je Kelvin).',
      'In a metal the bands overlap: many electrons are already free. When it gets warm, the atomic cores vibrate more and collide with the electrons more often. The conductivity falls a little (about 0.4 % per kelvin).',
    );
  else if (cls === 'semiconductor' && tiny(s.mat)) {
    const name = loc(v, m.name).replace(/^./, (c) => c.toUpperCase());
    t = T(
      v,
      `${name} hat eine große Bandlücke (${v.fmt.num(m.gap, 2)} eV). Beim Erwärmen springen zwar viel mehr Elektronen als vorher, aber immer noch fast keine. Erst bei sehr hoher Temperatur leitet der Stoff merklich. Bauteile aus ${name} werden deshalb dotiert.`,
      `${name} has a wide band gap (${v.fmt.num(m.gap, 2)} eV). On heating, many more electrons jump than before, but still almost none. Only at very high temperature does it conduct noticeably. Components made of ${name} are therefore doped.`,
    );
  } else if (cls === 'semiconductor') {
    t = T(
      v,
      'Beim Erwärmen springen mehr Elektronen über die Bandlücke ins Leitungsband und lassen Löcher im Valenzband zurück. Mehr Ladungsträger: Die Leitfähigkeit steigt stark. Ein Halbleiter leitet kalt kaum, warm viel besser.',
      'On heating, more electrons jump across the band gap into the conduction band and leave holes in the valence band. More charge carriers: the conductivity rises strongly. A semiconductor hardly conducts when cold and much better when warm.',
    );
    if (!s.simple) t += T(v, ' Modell: n ∝ T^1,5 · e^(−E_g / (2kT)).', ' Model: n ∝ T^1.5 · e^(−E_g / (2kT)).');
  } else
    t = T(
      v,
      'Die Bandlücke ist so groß, dass auch beim Erwärmen praktisch kein Elektron springt. Ein Isolator bleibt ein Isolator.',
      'The band gap is so wide that practically no electron jumps even when heated. An insulator stays an insulator.',
    );
  const l = lightSentence(v, s, s.simple);
  return l ? `${t} ${l}` : t;
}

function sideSpec(v: View, s: BandViewState): SideSpec {
  const accent = v.th.series[0]!;
  const m = MATERIALS[s.mat];
  const cls = classify(m.gap);
  const right = bandRight(cls);
  const options: GuessOption[] = (['steigt', 'sinkt', 'gleich'] as BandGuess[]).map((id) => ({ id, text: loc(v, BAND_GUESS_NAME[id]) }));
  const name = loc(v, m.name);
  const head =
    right === 'steigt' && tiny(s.mat)
      ? T(v, 'Die Leitfähigkeit steigt, bleibt aber winzig.', 'The conductivity rises but stays tiny.')
      : right === 'steigt'
      ? T(v, 'Die Leitfähigkeit steigt stark.', 'The conductivity rises strongly.')
      : right === 'sinkt'
        ? T(v, 'Die Leitfähigkeit sinkt etwas.', 'The conductivity falls a little.')
        : T(v, 'Die Leitfähigkeit bleibt praktisch null.', 'The conductivity stays practically zero.');
  const lightHint = lightSentence(v, s, s.simple);
  const lightOnly = s.light && !s.heated && !s.heating;
  return {
    accent,
    question: lightOnly
      ? T(v, 'Licht an: Reicht die Energie der Photonen, damit Elektronen über die Bandlücke springen?', 'Light on: do the photons have enough energy for electrons to jump across the band gap?')
      : T(v, `Was passiert mit der Leitfähigkeit von ${name}, wenn du es erwärmst?`, `What happens to the conductivity of ${name} when you heat it?`),
    options: lightOnly ? [] : options,
    guess: s.guess,
    ask: s.ask && !lightOnly,
    done: s.heated && !s.heating,
    started: s.heating,
    hintIdle: lightOnly
      ? `${lightHint}${T(v, ' „Erwärmen“ schaltet das Licht aus und zeigt nur die Wirkung der Wärme.', ' “Heat” switches the light off and shows only the effect of heat.')}`
      : T(v, 'Jetzt „Erwärmen“ antippen. Du kannst auch Temperatur und Licht selbst einstellen.', 'Now tap “Heat”. You can also set temperature and light yourself.'),
    hintRun: T(v, 'Der Stoff wird erwärmt …', 'The material is being heated …'),
    warn: s.warn,
    result: { head, right, text: bandExplain(v, s) },
  };
}

/* ------------------------------------------------------------------ */
/* Bänderschema                                                        */
/* ------------------------------------------------------------------ */

function drawExperiment(v: View, r: Rect, s: BandViewState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Bänderschema: Energie der Elektronen', 'Band diagram: electron energy'), accent, T(v, 'Bänderschema', 'Band diagram'));
  clipTo(v, r, () => {
    const pad = 12;
    const area: Rect = { x: r.x + pad, y: y0 - 2, w: r.w - 2 * pad, h: r.y + r.h - y0 - 6 };
    const gaugeH = 74;
    const scheme: Rect = { x: area.x, y: area.y, w: area.w, h: area.h - gaugeH - 4 };
    drawBands(v, scheme, s);
    drawGauge(v, { x: area.x, y: area.y + area.h - gaugeH, w: area.w, h: gaugeH }, s);
  });
}

/** Höhe der Bandlücke in Pixeln (nicht maßstäblich, wächst langsam mit der Lücke) */
function gapPixels(gap: number, total: number): number {
  if (gap <= 0) return 0;
  const lo = Math.max(18, total * 0.1);
  const hi = total * 0.34;
  return lo + (hi - lo) * Math.pow(Math.min(gap, 9) / 9, 0.6);
}

function drawBands(v: View, b: Rect, s: BandViewState): void {
  const g = v.g;
  const m = MATERIALS[s.mat];
  const gap = m.gap;
  const metal = gap <= 0;
  const captionH = 18;
  const H = b.h - captionH - 4;
  const axisX = b.x + 14;
  const x0 = axisX + 22;
  const x1 = b.x + b.w - 4;
  const bw = x1 - x0;
  const nCol = v.th.series[0]!;
  const gp = gapPixels(gap, H);
  const rest = H - gp;
  let cb: Rect;
  let vb: Rect;
  if (metal) {
    const over = rest * 0.26;
    cb = { x: x0, y: b.y + 2, w: bw, h: rest * 0.5 + over / 2 };
    vb = { x: x0, y: b.y + 2 + rest * 0.5 - over / 2, w: bw, h: rest * 0.5 + over / 2 };
  } else {
    cb = { x: x0, y: b.y + 2, w: bw, h: rest * 0.4 };
    vb = { x: x0, y: b.y + 2 + rest * 0.4 + gp, w: bw, h: rest * 0.6 };
  }
  // Energieachse
  g.save();
  g.strokeStyle = v.th.axis;
  g.fillStyle = v.th.axis;
  g.lineWidth = 1.6;
  g.beginPath();
  g.moveTo(axisX, b.y + H + 2);
  g.lineTo(axisX, b.y + 10);
  g.stroke();
  g.beginPath();
  g.moveTo(axisX, b.y + 2);
  g.lineTo(axisX - 4.5, b.y + 11);
  g.lineTo(axisX + 4.5, b.y + 11);
  g.closePath();
  g.fill();
  g.restore();
  label(v, b.w < 420 ? 'E' : T(v, 'Energie', 'Energy'), axisX + 7, b.y + 8, { size: 11.5, color: v.th.muted });
  // Bänder
  const band = (rc: Rect, col: string, a: number) => {
    g.save();
    roundRect(g, rc.x, rc.y, rc.w, rc.h, 6);
    g.fillStyle = withAlpha(col, v.th.dark ? a + 0.1 : a);
    g.fill();
    g.strokeStyle = withAlpha(col, 0.85);
    g.lineWidth = 1.6;
    g.stroke();
    g.restore();
  };
  band(cb, v.th.series[5]!, 0.1);
  band(vb, nCol, 0.16);
  // Elektronen im Valenzband (Gitter von Punkten, oben Löcher)
  const rows = vb.h > 70 ? 3 : 2;
  const cols = Math.max(4, Math.floor((bw - 24) / 20));
  const rand = seededRandom(Math.round(s.seed) * 97 + 13);
  const n = metal ? 0 : excitedDots(gap, s.tc, s.light, s.wl);
  const colIdx = Array.from({ length: cols }, (_, i) => i);
  for (let i = colIdx.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [colIdx[i], colIdx[j]] = [colIdx[j]!, colIdx[i]!];
  }
  const holeCols = new Set(colIdx.slice(0, Math.min(n, cols)));
  const dotX = (c: number) => vb.x + 14 + ((bw - 28) * (c + 0.5)) / cols;
  const dotY = (rw: number) => vb.y + 12 + ((vb.h - 36) * rw) / Math.max(1, rows - 1);
  for (let rw = 0; rw < rows; rw++)
    for (let c = 0; c < cols; c++) {
      if (rw === 0 && !metal && holeCols.has(c)) drawHole(v, dotX(c), dotY(rw), 4.4);
      else drawElectron(v, dotX(c), dotY(rw), 3.6, 0.9);
    }
  // Elektronen im Leitungsband (wackeln stärker bei hoher Temperatur)
  const heat = Math.max(0, (s.tc + 50) / 350);
  const wob = (k: number, ax: number) => (v.still ? 0 : Math.sin(v.time * (1.3 + heat * 2.2) + k * 2.1) * ax);
  const free = metal ? 14 : n;
  for (let k = 0; k < free; k++) {
    const px = cb.x + 14 + (cb.w - 28) * (0.06 + 0.88 * rand()) + wob(k, 2 + heat * 4);
    const yMax = metal ? Math.max(cb.y + 28, vb.y - 8) : cb.y + cb.h - 8;
    const py = cb.y + 16 + (yMax - cb.y - 16) * (0.1 + 0.8 * rand()) + wob(k + 7, 2 + heat * 3);
    drawElectron(v, px, Math.min(yMax, py), 4.2);
  }
  // Beschriftung der Bänder
  const lx = x1 - 8;
  label(v, T(v, 'Leitungsband', 'Conduction band'), lx, cb.y + 11, { size: 12, color: v.th.muted, align: 'right', weight: 600 });
  if (metal) {
    label(v, T(v, 'Valenzband', 'Valence band'), lx, vb.y + vb.h - 10, { size: 12, color: v.th.muted, align: 'right', weight: 600 });
    const oy = vb.y + (cb.y + cb.h - vb.y) / 2;
    label(v, T(v, 'Die Bänder überlappen', 'The bands overlap'), x0 + bw / 2, oy, { size: 12, align: 'center', weight: 700, halo: true });
  } else {
    label(v, free > 0 ? T(v, 'Valenzband', 'Valence band') : T(v, 'Valenzband (gefüllt)', 'Valence band (full)'), lx, vb.y + vb.h - 10, { size: 12, color: v.th.muted, align: 'right', weight: 600 });
    // Bandlücke
    const gy0 = cb.y + cb.h;
    const gy1 = vb.y;
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(x0 + 14, gy0 + 3);
    g.lineTo(x0 + 14, gy1 - 3);
    g.stroke();
    for (const [yy, dir] of [
      [gy0 + 3, -1],
      [gy1 - 3, 1],
    ] as const) {
      g.beginPath();
      g.moveTo(x0 + 14, yy);
      g.lineTo(x0 + 10, yy + dir * 0 - dir * 6);
      g.lineTo(x0 + 18, yy - dir * 6);
      g.closePath();
      g.fillStyle = withAlpha(v.th.text, 0.6);
      g.fill();
    }
    g.restore();
    const txt = s.simple ? T(v, 'Bandlücke', 'Band gap') : T(v, `Bandlücke E_g = ${v.fmt.num(gap, 2)} eV`, `Band gap E_g = ${v.fmt.num(gap, 2)} eV`);
    label(v, txt, x0 + 24, (gy0 + gy1) / 2, { size: 12.5, weight: 700, halo: true });
    if (!s.simple && gp > 34) label(v, T(v, 'Höhe nicht maßstäblich', 'height not to scale'), x1 - 6, (gy0 + gy1) / 2, { size: 11, color: v.th.muted, align: 'right', halo: true });
    // Photon
    if (s.light) drawPhoton(v, s, { cb, vb, x0, bw, holeCols, cols, dotX, dotY, gap });
  }
  if (metal && s.light) drawPhoton(v, s, { cb, vb, x0, bw, holeCols, cols, dotX, dotY, gap });
  // Fußzeile
  const cap = metal
    ? T(v, 'Metall: keine Lücke, Elektronen frei beweglich.', 'Metal: no gap, electrons move freely.')
    : free > 0
      ? b.w < 420
        ? T(v, `${free} Elektron${free === 1 ? '' : 'en'} im Leitungsband, ${free} ${free === 1 ? 'Loch' : 'Löcher'}`, `${free} electron${free === 1 ? '' : 's'} in the conduction band, ${free} hole${free === 1 ? '' : 's'}`)
        : T(v, `${free} Elektron${free === 1 ? '' : 'en'} im Leitungsband, ${free} ${free === 1 ? 'Loch' : 'Löcher'} im Valenzband`, `${free} electron${free === 1 ? '' : 's'} in the conduction band, ${free} hole${free === 1 ? '' : 's'} in the valence band`)
      : T(v, 'Kein Elektron im Leitungsband: (fast) kein Strom.', 'No electron in the conduction band: (almost) no current.');
  label(v, cap, b.x + 2, b.y + b.h - 8, { size: 12, color: v.th.muted });
}

interface PhotonCtx {
  cb: Rect;
  vb: Rect;
  x0: number;
  bw: number;
  holeCols: Set<number>;
  cols: number;
  dotX: (c: number) => number;
  dotY: (r: number) => number;
  gap: number;
}

/** Photon fliegt auf ein Valenzelektron zu; springt es, wenn die Energie reicht, sonst geht es durch. */
function drawPhoton(v: View, s: BandViewState, p: PhotonCtx): void {
  const g = v.g;
  const e = photonEnergy(s.wl);
  const absorbed = e >= p.gap;
  const { color, dashed } = lightColor(v, s.wl);
  const period = 3.6;
  const ph = v.still ? 0.45 : (v.time % period) / period;
  // Ziel: ein Elektron in der obersten Zeile, möglichst in der Mitte
  let col = Math.floor(p.cols * 0.62);
  while (p.holeCols.has(col) && col > 0) col--;
  const tx = p.dotX(col);
  const ty = p.dotY(0);
  const sx = tx - Math.min(70, p.bw * 0.2);
  const sy = p.cb.y + 4;
  const fly = Math.min(1, ph / 0.4);
  const len = 56;
  if (ph < 0.4 || (!absorbed && ph < 0.85)) {
    // Position der Spitze: bis zum Elektron, bei „geht durch“ weiter nach unten
    const pastEnd = absorbed ? 0 : Math.max(0, (ph - 0.4) / 0.45);
    const k = Math.min(1, fly) + pastEnd * 0.9;
    const hx = sx + (tx - sx) * k;
    const hy = sy + (ty - sy) * k;
    const tailK = Math.max(0, k - len / Math.hypot(tx - sx, ty - sy));
    const tx0 = sx + (tx - sx) * tailK;
    const ty0 = sy + (ty - sy) * tailK;
    g.save();
    g.globalAlpha = absorbed ? 1 : 1 - pastEnd * 0.8;
    drawWave(v, tx0, ty0, hx, hy, color, dashed, { amp: 3.6, waves: Math.max(2, Math.hypot(hx - tx0, hy - ty0) / 14), phase: v.still ? 0 : v.time * 8 });
    g.restore();
  }
  if (ph < 0.2 || fly < 1 || ph < 0.4) {
    // Beschriftung des Photons
    const nm = Math.round(s.wl);
    const txt = s.simple ? T(v, `Licht ${nm} nm`, `Light ${nm} nm`) : T(v, `Photon ${v.fmt.num(e, 2)} eV`, `Photon ${v.fmt.num(e, 2)} eV`);
    label(v, `${txt}${lightName(v, s.wl) ? ` (${lightName(v, s.wl)})` : ''}`, Math.max(p.x0 + 4, sx - 4), Math.min(p.cb.y + p.cb.h - 6, sy + 22), { size: 11.5, color, weight: 700, halo: true });
  }
  if (absorbed && ph >= 0.4) {
    // Elektron springt über die Lücke ins Leitungsband
    const jump = Math.min(1, (ph - 0.4) / 0.3);
    const ex = tx + 22 * jump;
    const ey = ty + (p.cb.y + p.cb.h * 0.55 - ty) * jump - Math.sin(jump * Math.PI) * 6;
    drawHole(v, tx, ty, 4.8);
    drawElectron(v, ex, ey, 5);
    if (jump < 1) {
      g.save();
      g.strokeStyle = withAlpha(v.th.series[0]!, 0.7);
      g.setLineDash([3, 3]);
      g.lineWidth = 1.4;
      g.beginPath();
      g.moveTo(tx, ty - 6);
      g.lineTo(ex, ey + 6);
      g.stroke();
      g.restore();
    }
  }
}

/* ------------------------------------------------------------------ */
/* Zeiger Leitfähigkeit                                                */
/* ------------------------------------------------------------------ */

function drawGauge(v: View, b: Rect, s: BandViewState): void {
  const g = v.g;
  const metal = MATERIALS[s.mat].gap <= 0;
  const rel = relConductivity(s.mat, s.tc, s.light, s.wl);
  const x0 = b.x + 6;
  const w = b.w - 12;
  const barH = 10;
  // Skala: Metall linear 0 … 1,5; sonst logarithmisch 10⁻¹² … 10⁴
  const LO = -12;
  const HI = 4;
  const pos = metal ? Math.max(0, Math.min(1, rel / 1.5)) : Math.max(0, Math.min(1, (Math.log10(Math.max(rel, 1e-300)) - LO) / (HI - LO)));
  const word = condWord(v, s.mat, rel);
  const title = metal ? T(v, 'Leitfähigkeit (bei 25 °C = 1)', 'Conductivity (at 25 °C = 1)') : T(v, 'Leitfähigkeit (Silicium bei 25 °C = 1)', 'Conductivity (silicon at 25 °C = 1)');
  const value = metal ? v.fmt.num(rel, 2) : s.simple ? word : `× ${sci(v, rel)}`;
  label(v, title, b.x + 4, b.y + 9, { size: 12.5, weight: 650 });
  const vw = measure(v, value, 13, 700);
  const room = b.w - 8 - measure(v, title, 12.5, 650) - 10;
  // passt der Wert nicht neben die Überschrift, steht er darunter und die Leiste rückt etwas nach unten
  const barY = b.y + (vw <= room ? 26 : 33);
  if (vw <= room) label(v, value, b.x + b.w - 4, b.y + 9, { size: 13, weight: 700, align: 'right', color: v.th.series[0] });
  else label(v, value, b.x + b.w - 4, b.y + 9 + 15, { size: 13, weight: 700, align: 'right', color: v.th.series[0] });
  g.save();
  roundRect(g, x0, barY, w, barH, 5);
  g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.1 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  if (pos > 0.005) {
    roundRect(g, x0, barY, Math.max(8, w * pos), barH, 5);
    g.fillStyle = withAlpha(v.th.series[0]!, 0.55);
    g.fill();
  }
  // Zeiger
  const px = x0 + w * pos;
  g.fillStyle = v.th.text;
  g.beginPath();
  g.moveTo(px, barY - 1);
  g.lineTo(px - 5, barY - 8);
  g.lineTo(px + 5, barY - 8);
  g.closePath();
  g.fill();
  g.restore();
  // Marken
  const tick = (frac: number, text: string, align: CanvasTextAlign) => {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.beginPath();
    g.moveTo(x0 + w * frac, barY + barH);
    g.lineTo(x0 + w * frac, barY + barH + 3);
    g.stroke();
    g.restore();
    label(v, text, x0 + w * frac, barY + barH + 11, { size: 11, color: v.th.muted, align });
  };
  if (metal) {
    tick(0, '0', 'left');
    tick(1 / 1.5, '1', 'center');
    tick(1, v.fmt.num(1.5, 1), 'right');
  } else if (s.simple) {
    tick(0, T(v, 'kaum', 'hardly'), 'left');
    tick((0 - LO) / (HI - LO), '1', 'center');
    tick(1, T(v, 'viel', 'much'), 'right');
  } else {
    tick(0, '10⁻¹²', 'left');
    tick((-6 - LO) / (HI - LO), '10⁻⁶', 'center');
    tick((0 - LO) / (HI - LO), '1', 'center');
    tick(1, '10⁴', 'right');
  }
  const info = T(v, `Temperatur ${v.fmt.num(s.tc, 0)} °C · Licht ${s.light ? `${v.fmt.num(s.wl, 0)} nm` : 'aus'}`, `Temperature ${v.fmt.num(s.tc, 0)} °C · light ${s.light ? `${v.fmt.num(s.wl, 0)} nm` : 'off'}`);
  label(v, info, b.x + 4, b.y + b.h - 6, { size: 12, color: v.th.muted });
}
