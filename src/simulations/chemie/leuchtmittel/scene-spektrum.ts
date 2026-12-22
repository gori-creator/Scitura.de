/**
 * Ansicht „Spektren“: Intensität gegen Wellenlänge (250–2500 nm; ab 800 nm
 * gestaucht und so beschriftet), sichtbarer Bereich als Regenbogen,
 * Augenempfindlichkeit gestrichelt. Temperaturstrahler mit Regler und
 * Maximum nach Wien, Leuchtstofflampe mit Quecksilberlinien, LEDs. Antippen
 * im Diagramm zeigt Wellenlänge und Farbname. Erst vermuten, wo das Maximum
 * liegt (nur Temperaturstrahler).
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, wavelengthColor, type View } from './common';
import { bar, drawImageFit, drawSpecIcon, drawSpectroscope, drawTiles } from './devices';
import { colorName, eyeSensitivity, HG_LINES, isThermal, photonEnergy, SPECTRA, spectrum, thermalEfficacy, VIS_MAX, VIS_MIN, visibleEfficacy, visibleFraction, wienPeak, WIEN, type Localized, type SpectrumId } from './model';
import { drawSide, type GuessOption, type SideSpec } from './scene-side';

export type MaxGuess = 'uv' | 'sichtbar' | 'infrarot';

export const MAX_GUESS_NAME: Record<MaxGuess, Localized> = {
  uv: { de: 'im UV (unsichtbar)', en: 'in the UV (invisible)' },
  sichtbar: { de: 'im sichtbaren Licht', en: 'in visible light' },
  infrarot: { de: 'im Infraroten (Wärme)', en: 'in the infrared (heat)' },
};

export const SPECTRUM_IDS: SpectrumId[] = ['gluehlampe', 'halogen', 'sonne', 'leuchtstoff', 'ledweiss', 'ledrot', 'ledgruen', 'ledblau'];

/** Geometrie des Diagramms (für das Antippen) */
export interface PlotGeo {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
  /** Wellenlänge in nm an der Pixelstelle x */
  nmAt: (x: number) => number;
}

export interface SpektrumState {
  id: SpectrumId;
  kelvin: number;
  ask: boolean;
  guess: string;
  /** Kurve sichtbar (nach dem Aufdecken oder ohne Vermuten) */
  shown: boolean;
  simple: boolean;
  warn: boolean;
  /** angetippte Wellenlänge oder null */
  sel: number | null;
  /** Lösung verdeckt (Aufgabenmodus) */
  hideKey: boolean;
  /** wird vom Zeichnen gesetzt */
  geo: { current: PlotGeo | null };
}

const NM_MIN = 250;
const NM_MAX = 2500;
const NM_BREAK = 800;
/** Anteil der Diagrammbreite für 250–800 nm */
const LEFT_FRAC = 0.62;

/** Bereich, in dem das Maximum liegt */
export function maxRegion(nm: number): MaxGuess {
  return nm < VIS_MIN ? 'uv' : nm <= VIS_MAX ? 'sichtbar' : 'infrarot';
}

/** Temperatur des Spektrums (Regler) für Temperaturstrahler */
export function kelvinOf(id: SpectrumId, tk: number): number | undefined {
  return isThermal(id) ? tk : undefined;
}

const fracCache = new Map<number, { vis: number; eff: number }>();
export function thermalStats(k: number): { vis: number; eff: number } {
  const key = Math.round(k);
  let c = fracCache.get(key);
  if (!c) {
    c = { vis: visibleFraction(key), eff: thermalEfficacy(key) };
    fracCache.set(key, c);
  }
  return c;
}

/** Spektrum auf den Höchstwert im Diagrammbereich bezogen */
function normOf(id: SpectrumId, kelvin?: number): number {
  let m = 0;
  for (let nm = NM_MIN; nm <= NM_MAX; nm += 4) m = Math.max(m, spectrum(id, nm, kelvin));
  return m || 1;
}

function tileName(v: View, id: SpectrumId): string {
  const de: Record<SpectrumId, string> = { gluehlampe: 'Glüh­lampe', halogen: 'Halogen­lampe', sonne: 'Sonne', leuchtstoff: 'Leucht­stofflampe', ledweiss: 'LED weiß', ledrot: 'LED rot', ledgruen: 'LED grün', ledblau: 'LED blau' };
  const en: Record<SpectrumId, string> = { gluehlampe: 'Incandes­cent', halogen: 'Halogen lamp', sonne: 'Sun', leuchtstoff: 'Fluores­cent', ledweiss: 'white LED', ledrot: 'red LED', ledgruen: 'green LED', ledblau: 'blue LED' };
  return (v.lang === 'de' ? de : en)[id];
}

interface Lay {
  narrow: boolean;
  tiles: Rect;
  chart: Rect;
  side: Rect;
}

function layout(r: Rect): Lay {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const th = Math.round(Math.max(70, Math.min(92, r.h * 0.16)));
    const y = pad + th + pad;
    const H = r.h - y - pad;
    const cw = Math.round((r.w - 3 * pad) * 0.64);
    return { narrow, tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, chart: { x: pad, y, w: cw, h: H }, side: { x: 2 * pad + cw, y, w: r.w - 3 * pad - cw, h: H } };
  }
  const th = 124;
  const y = pad + th + pad;
  const rest = r.h - y - pad;
  const ch = Math.round(rest * 0.6);
  return { narrow, tiles: { x: pad, y: pad, w: r.w - 2 * pad, h: th }, chart: { x: pad, y, w: r.w - 2 * pad, h: ch }, side: { x: pad, y: y + ch + pad, w: r.w - 2 * pad, h: rest - ch - pad } };
}

export function drawSpektrumView(v: View, r: Rect, s: SpektrumState): void {
  const lay = layout(r);
  drawTiles(
    v,
    lay.tiles,
    SPECTRUM_IDS.map((id) => ({ id: `sp:${id}`, text: tileName(v, id), sel: id === s.id, icon: !s.shown && isThermal(id) ? undefined : (b: Rect) => drawSpecIcon(v, b, id) })),
    v.th.series[0],
  );
  drawChart(v, lay.chart, s);
  const thermal = isThermal(s.id);
  if (thermal && s.ask) drawSide(v, lay.side, guessSpec(v, lay.side, s));
  else drawInfo(v, lay.side, s);
  drawFooter(v, lay.side, s);
}

/* ------------------------------------------------------------------ */
/* Diagramm                                                            */
/* ------------------------------------------------------------------ */

function drawChart(v: View, r: Rect, s: SpektrumState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const thermal = isThermal(s.id);
  const nm = loc(v, SPECTRA[s.id].name);
  const title = thermal ? `${nm} · ${v.fmt.num(s.kelvin, 0)} K` : nm;
  const y0 = cardTitle(v, r, T(v, `Spektrum: ${title}`, `Spectrum: ${title}`), accent, title);
  clipTo(v, r, () => {
    const g = v.g;
    const th = v.th;
    const kel = kelvinOf(s.id, s.kelvin);
    // Legende
    let lx = r.x + 14;
    const ly = y0 + 2;
    g.save();
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx + 18, ly);
    g.stroke();
    g.strokeStyle = th.muted;
    g.lineWidth = 1.6;
    g.setLineDash([4, 3]);
    const t1 = T(v, 'Strahlung (auf Maximum = 1 bezogen)', 'radiation (maximum = 1)');
    const t1b = T(v, 'Strahlung', 'radiation');
    const t2 = T(v, 'Augenempfindlichkeit', 'eye sensitivity');
    const wide = r.w > 470;
    const l1 = wide ? t1 : t1b;
    label(v, l1, lx + 24, ly, { size: 11.5, color: th.muted });
    lx += 24 + measure(v, l1, 11.5) + 16;
    g.beginPath();
    g.moveTo(lx, ly);
    g.lineTo(lx + 18, ly);
    g.stroke();
    g.restore();
    label(v, t2, lx + 24, ly, { size: 11.5, color: th.muted });

    const P = { x: r.x + 16, y: y0 + 18, w: r.w - 32, h: r.y + r.h - y0 - 18 - 74 };
    const baseY = P.y + P.h;
    const X = (n: number) => (n <= NM_BREAK ? P.x + P.w * LEFT_FRAC * ((n - NM_MIN) / (NM_BREAK - NM_MIN)) : P.x + P.w * (LEFT_FRAC + (1 - LEFT_FRAC) * ((n - NM_BREAK) / (NM_MAX - NM_BREAK))));
    const nmAt = (x: number) => {
      const f = (x - P.x) / P.w;
      return f <= LEFT_FRAC ? NM_MIN + (f / LEFT_FRAC) * (NM_BREAK - NM_MIN) : NM_BREAK + ((f - LEFT_FRAC) / (1 - LEFT_FRAC)) * (NM_MAX - NM_BREAK);
    };
    s.geo.current = { x0: P.x, x1: P.x + P.w, y0: P.y, y1: baseY, nmAt };
    const Y = (f: number) => baseY - (baseY - P.y - 14) * Math.max(0, Math.min(1.02, f));

    // gestauchter Bereich: leicht getönt
    g.save();
    g.fillStyle = withAlpha(th.text, 0.045);
    g.fillRect(X(NM_BREAK), P.y, P.x + P.w - X(NM_BREAK), P.h);
    g.restore();
    // sichtbarer Bereich: Regenbogen als blasse Spalten
    const x380 = X(VIS_MIN);
    const x780 = X(VIS_MAX);
    const cols = Math.max(20, Math.round(x780 - x380));
    g.save();
    for (let i = 0; i < cols; i++) {
      const c = wavelengthColor(VIS_MIN + ((VIS_MAX - VIS_MIN) * (i + 0.5)) / cols);
      if (!c) continue;
      g.globalAlpha = th.dark ? 0.22 : 0.16;
      g.fillStyle = c;
      g.fillRect(x380 + ((x780 - x380) * i) / cols, P.y, (x780 - x380) / cols + 0.6, P.h);
    }
    g.restore();
    // Achse
    g.save();
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.lineWidth = 1.2;
    g.beginPath();
    g.moveTo(P.x, P.y);
    g.lineTo(P.x, baseY);
    g.lineTo(P.x + P.w, baseY);
    g.stroke();
    // Achsenbruch
    const bx = X(NM_BREAK);
    g.setLineDash([2, 3]);
    g.strokeStyle = withAlpha(th.text, 0.35);
    g.beginPath();
    g.moveTo(bx, P.y);
    g.lineTo(bx, baseY);
    g.stroke();
    g.setLineDash([]);
    g.strokeStyle = th.text;
    g.lineWidth = 1.4;
    for (const dx of [-2.5, 2.5]) {
      g.beginPath();
      g.moveTo(bx + dx - 3, baseY + 4);
      g.lineTo(bx + dx + 3, baseY - 4);
      g.stroke();
    }
    g.restore();
    // Regenbogenband unter der Achse
    g.save();
    for (let i = 0; i < cols; i++) {
      const c = wavelengthColor(VIS_MIN + ((VIS_MAX - VIS_MIN) * (i + 0.5)) / cols);
      if (!c) continue;
      g.fillStyle = c;
      g.fillRect(x380 + ((x780 - x380) * i) / cols, baseY + 3, (x780 - x380) / cols + 0.6, 7);
    }
    g.restore();
    // Teilstriche und Zahlen
    const ticks = [250, 400, 500, 600, 700, 800, 1000, 1500, 2000, 2500];
    const narrow = r.w < 420;
    for (const t of ticks) {
      const x = X(t);
      g.save();
      g.strokeStyle = withAlpha(th.text, 0.5);
      g.beginPath();
      g.moveTo(x, baseY);
      g.lineTo(x, baseY + 3);
      g.stroke();
      g.restore();
      if (narrow && (t === 500 || t === 700 || t === 1000 || t === 1500 || t === 2000)) continue;
      const tx = Math.min(P.x + P.w - 10, Math.max(P.x + 8, x));
      label(v, v.fmt.num(t, 0), t === 800 ? x - 4 : t === 1000 ? x + 3 : tx, baseY + 21, { size: 11, align: t === 800 ? 'right' : t === 1000 ? 'left' : 'center', color: th.muted });
    }
    label(v, T(v, 'Wellenlänge in nm (ab 800 nm gestaucht)', 'wavelength in nm (compressed beyond 800 nm)'), P.x + P.w / 2, baseY + 37, { size: 11.5, align: 'center', color: th.muted });
    label(v, T(v, 'sichtbar', 'visible'), (x380 + x780) / 2, P.y + 8, { size: 11, align: 'center', color: th.muted });

    // Augenempfindlichkeit
    g.save();
    g.strokeStyle = th.muted;
    g.lineWidth = 1.6;
    g.setLineDash([4, 3]);
    g.beginPath();
    for (let x = x380 - 20; x <= x780 + 20; x += 2) {
      const n = nmAt(x);
      const y = Y(eyeSensitivity(n) / 1.02);
      if (x === x380 - 20) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.stroke();
    g.restore();

    const thermal = isThermal(s.id);
    if (!s.shown) {
      label(v, T(v, 'Vermute zuerst: Wo liegt das Maximum?', 'Predict first: where is the maximum?'), P.x + P.w / 2, P.y + P.h * 0.4, { size: 14, align: 'center', weight: 650, color: th.text, halo: true });
      label(v, T(v, 'Dann „Spektrum zeigen“.', 'Then “Show spectrum”.'), P.x + P.w / 2, P.y + P.h * 0.4 + 20, { size: 12.5, align: 'center', color: th.muted, halo: true });
      drawSpectroscopeRow(v, r, s, kel, false);
      return;
    }
    // Kurve mit Füllung
    const norm = normOf(s.id, kel);
    g.save();
    g.beginPath();
    let first = true;
    for (let x = P.x; x <= P.x + P.w; x += 1) {
      const n = nmAt(x);
      const f = spectrum(s.id, n, kel) / norm;
      const y = Y(f);
      if (first) {
        g.moveTo(x, y);
        first = false;
      } else g.lineTo(x, y);
    }
    g.strokeStyle = th.series[0]!;
    g.lineWidth = 2.6;
    g.lineJoin = 'round';
    g.stroke();
    g.restore();
    g.save();
    for (let x = P.x; x < P.x + P.w; x += 1) {
      const n = nmAt(x + 0.5);
      const f = spectrum(s.id, n, kel) / norm;
      const y = Y(f);
      const c = wavelengthColor(n);
      g.globalAlpha = c ? 0.5 : 0.14;
      g.fillStyle = c ?? th.muted;
      g.fillRect(x, y, 1.2, baseY - y);
    }
    g.restore();

    // Marken
    if (thermal && !s.hideKey) {
      const pk = wienPeak(s.kelvin);
      const inRange = pk >= NM_MIN && pk <= NM_MAX;
      const x = inRange ? X(pk) : P.x + P.w - 4;
      const yTop = inRange ? Y(1) : Y(spectrum(s.id, NM_MAX, kel) / norm);
      g.save();
      g.strokeStyle = th.series[1]!;
      g.lineWidth = 1.6;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(x, baseY);
      g.lineTo(x, yTop);
      g.stroke();
      g.setLineDash([]);
      g.fillStyle = th.series[1]!;
      g.beginPath();
      g.arc(x, yTop, 4.5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      const txt = inRange ? T(v, `Maximum ${v.fmt.num(pk, 0)} nm`, `maximum ${v.fmt.num(pk, 0)} nm`) : T(v, `Maximum ${v.fmt.num(pk, 0)} nm (rechts außerhalb)`, `maximum ${v.fmt.num(pk, 0)} nm (off to the right)`);
      const right = x > P.x + P.w * 0.55;
      label(v, txt, right ? x - 8 : x + 8, Math.max(P.y + 22, yTop + 14), { size: 12, weight: 700, color: th.series[1], align: right ? 'right' : 'left', halo: true });
    } else if (s.id === 'leuchtstoff') {
      const x = X(254);
      g.save();
      g.strokeStyle = th.series[4]!;
      g.lineWidth = 2;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(x + 1, baseY);
      g.lineTo(x + 1, Y(1));
      g.stroke();
      g.restore();
      label(v, T(v, '254 nm: UV im Rohr (wird umgewandelt)', '254 nm: UV inside the tube (converted)'), x + 8, Y(1) + 8, { size: 11.5, weight: 650, color: th.series[4], halo: true });
      HG_LINES.slice(1).forEach((n, i) => {
        const hx = X(n);
        g.save();
        g.fillStyle = wavelengthColor(n) ?? th.text;
        g.strokeStyle = withAlpha(th.text, 0.5);
        g.beginPath();
        g.moveTo(hx, baseY - 1);
        g.lineTo(hx - 4, baseY - 9);
        g.lineTo(hx + 4, baseY - 9);
        g.closePath();
        g.fill();
        g.stroke();
        g.restore();
        label(v, String(n), hx, baseY - 17 - (i % 2) * 11, { size: 11, align: 'center', color: th.muted, halo: true });
      });
      if (r.w >= 420) label(v, T(v, 'Hg-Linien', 'Hg lines'), X(HG_LINES[1]!) - 22, baseY - 28, { size: 11, align: 'right', color: th.muted, halo: true });
    } else if (s.id === 'ledweiss' && r.w > 470) {
      label(v, T(v, 'blaue Spitze', 'blue peak'), X(450) - 6, Y(0.62) + 2, { size: 11.5, weight: 650, align: 'right', halo: true });
      label(v, T(v, 'breite gelbe Bande', 'broad yellow band'), X(565) + 4, Y(1.0) + 12, { size: 11.5, weight: 650, halo: true });
    }
    // angetippte Wellenlänge
    if (s.sel !== null) {
      const x = X(s.sel);
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, P.y);
      g.lineTo(x, baseY);
      g.stroke();
      g.restore();
      const cn = loc(v, colorName(s.sel));
      const txt = `${v.fmt.num(s.sel, 0)} nm · ${cn}`;
      const tw = measure(v, txt, 12, 700) + 14;
      const bx2 = Math.max(P.x + 2, Math.min(P.x + P.w - tw - 2, x - tw / 2));
      g.save();
      roundRect(g, bx2, P.y + 14, tw, 22, 6);
      g.fillStyle = th.bg;
      g.fill();
      g.strokeStyle = th.text;
      g.lineWidth = 1;
      g.stroke();
      g.restore();
      label(v, txt, bx2 + 7, P.y + 25, { size: 12, weight: 700 });
    }
    drawSpectroscopeRow(v, r, s, kel, true);
  });
}

function drawSpectroscopeRow(v: View, r: Rect, s: SpektrumState, kel: number | undefined, on: boolean): void {
  const y = r.y + r.h - 28;
  const lab = T(v, 'Spektroskop:', 'Spectroscope:');
  label(v, lab, r.x + 14, y + 8, { size: 11.5, color: v.th.muted });
  const x = r.x + 14 + measure(v, lab, 11.5) + 8;
  const rect = { x, y, w: r.x + r.w - 14 - x, h: 16 };
  if (on) drawSpectroscope(v, rect, s.id, kel);
  else {
    v.g.save();
    roundRect(v.g, rect.x, rect.y, rect.w, rect.h, 5);
    v.g.strokeStyle = withAlpha(v.th.text, 0.3);
    v.g.setLineDash([4, 3]);
    v.g.stroke();
    v.g.restore();
  }
}

/* ------------------------------------------------------------------ */
/* Seitenkarten                                                        */
/* ------------------------------------------------------------------ */

export function thermalFacts(v: View, s: SpektrumState): string {
  const f = v.fmt;
  if (s.hideKey) return T(v, 'Lies das Maximum im Diagramm ab: Bei welcher Wellenlänge ist die Kurve am höchsten?', 'Read the maximum from the chart: at which wavelength is the curve highest?');
  const pk = wienPeak(s.kelvin);
  const st = thermalStats(s.kelvin);
  const vis = st.vis * 100;
  const regionDe = pk < VIS_MIN ? 'im UV' : pk <= VIS_MAX ? 'im sichtbaren Bereich' : 'im Infraroten';
  const regionEn = pk < VIS_MIN ? 'in the UV' : pk <= VIS_MAX ? 'in the visible range' : 'in the infrared';
  let t = T(
    v,
    `Bei ${f.num(s.kelvin, 0)} K liegt das Maximum bei ${f.num(pk, 0)} nm, also ${regionDe}. Sichtbar ist nur etwa ${f.num(vis, vis < 10 ? 1 : 0)} % der Strahlung.`,
    `At ${f.num(s.kelvin, 0)} K the maximum is at ${f.num(pk, 0)} nm, so ${regionEn}. Only about ${f.num(vis, vis < 10 ? 1 : 0)} % of the radiation is visible.`,
  );
  if (pk > VIS_MAX) t += T(v, ' Der Rest ist fast nur Infrarot (Wärmestrahlung). Vorsicht: Rechts ist die Achse gestaucht, die Fläche dort ist in Wirklichkeit viel größer.', ' The rest is almost all infrared (thermal radiation). Careful: the axis is compressed on the right, so the area there is really much larger.');
  else t += T(v, ' Heißer heißt: das Maximum wandert nach links, zu kürzeren Wellenlängen.', ' Hotter means: the maximum moves left, to shorter wavelengths.');
  if (!s.simple) t += T(v, ` λ_max = ${f.num(WIEN / 1000, 0)} µm·K : ${f.num(s.kelvin, 0)} K = ${f.num(pk / 1000, 2)} µm. Lichtausbeute der Strahlung: etwa ${f.num(st.eff, 0)} lm/W.`, ` λ_max = ${f.num(WIEN / 1000, 0)} µm·K ÷ ${f.num(s.kelvin, 0)} K = ${f.num(pk / 1000, 2)} µm. Luminous efficacy of the radiation: about ${f.num(st.eff, 0)} lm/W.`);
  if (!s.simple && s.id === 'gluehlampe' && Math.round(s.kelvin) === 2700) t += T(v, ' Modellgrenze: Im Lampenvergleich steht etwa 9 % Licht, mehr als diese 8,4 %. Wolfram strahlt im Sichtbaren stärker als ein idealer Schwarzer Körper.', ' Model limit: the lamp comparison says about 9 % light, more than these 8.4 %. Tungsten radiates more strongly in the visible than an ideal black body.');
  return t;
}

/** Balken „sichtbarer Anteil“ im Fuß: nur bei Platz (niedrige Karte: der Anteil steht schon im Text) und nicht im Aufgabenmodus (Lösung) */
const thermalBar = (r: Rect, s: SpektrumState): boolean => isThermal(s.id) && r.h >= 300 && !s.hideKey;

/** Höhe des Fußes der Seitenkarte (angetippte Wellenlänge, Anteil sichtbar); 0, wenn kein Platz ist */
function footerH(r: Rect, s: SpektrumState): number {
  if (!s.shown || r.h < 215) return 0;
  // schmal: der Tipp „ins Diagramm tippen“ steht schon unter der Bühne
  if (r.h < 300 && s.sel === null) return 0;
  return thermalBar(r, s) ? 78 : 42;
}

function drawFooter(v: View, r: Rect, s: SpektrumState): void {
  const h = footerH(r, s);
  if (!h) return;
  const x0 = r.x + 14;
  const w = r.w - 28;
  let y = r.y + r.h - 10 - h;
  v.g.save();
  v.g.strokeStyle = withAlpha(v.th.text, 0.15);
  v.g.beginPath();
  v.g.moveTo(x0, y - 4);
  v.g.lineTo(x0 + w, y - 4);
  v.g.stroke();
  v.g.restore();
  if (thermalBar(r, s)) {
    const frac = thermalStats(s.kelvin).vis;
    label(v, T(v, 'Sichtbarer Anteil der Strahlung', 'Visible share of the radiation'), x0, y + 7, { size: 12, color: v.th.muted });
    bar(v, { x: x0, y: y + 17, w, h: 18 }, frac, v.th.series[2]!, `${v.fmt.num(frac * 100, frac < 0.1 ? 1 : 0)} %`);
    y += 42;
  }
  if (s.sel !== null) {
    const nm = s.sel;
    const e = photonEnergy(nm);
    const cn = loc(v, colorName(nm));
    const txt = s.simple ? `${v.fmt.num(nm, 0)} nm · ${cn}` : `${v.fmt.num(nm, 0)} nm · ${cn} · E = ${v.fmt.num(e, 2)} eV`;
    paragraph(v, T(v, `Angetippt: ${txt}`, `Tapped: ${txt}`), x0, y + 4, w, { size: 12.5, weight: 650, maxH: 34 });
  } else paragraph(v, T(v, 'Tippe ins Diagramm: Wellenlänge und Farbe', 'Tap the chart: wavelength and colour'), x0, y + 4, w, { size: 12.5, color: v.th.muted, maxH: 36 });
}

function guessSpec(v: View, r: Rect, s: SpektrumState): SideSpec {
  const accent = v.th.series[0]!;
  const pk = wienPeak(s.kelvin);
  const right = maxRegion(pk);
  const options: GuessOption[] = (Object.keys(MAX_GUESS_NAME) as MaxGuess[]).map((id) => ({ id, text: loc(v, MAX_GUESS_NAME[id]) }));
  const name = loc(v, SPECTRA[s.id].name);
  return {
    accent,
    question: T(v, `${name} (${v.fmt.num(s.kelvin, 0)} K): Wo liegt das Maximum der Strahlung?`, `${name} (${v.fmt.num(s.kelvin, 0)} K): where is the maximum of the radiation?`),
    options,
    guess: s.guess,
    ask: s.ask && !(s.hideKey && s.shown),
    done: s.shown,
    started: false,
    hintIdle: T(v, 'Jetzt „Spektrum zeigen“ antippen.', 'Now tap “Show spectrum”.'),
    warn: s.warn,
    reserve: footerH(r, s),
    result: { head: s.hideKey ? T(v, 'Das Spektrum ist da.', 'The spectrum is shown.') : T(v, `Maximum bei ${v.fmt.num(pk, 0)} nm: ${loc(v, MAX_GUESS_NAME[right])}`, `Maximum at ${v.fmt.num(pk, 0)} nm: ${loc(v, MAX_GUESS_NAME[right])}`), right, text: thermalFacts(v, s) },
  };
}

function infoText(v: View, s: SpektrumState): { head: string; text: string } {
  const f = v.fmt;
  const id = s.id;
  if (isThermal(id)) return { head: T(v, `${loc(v, SPECTRA[id].name)}: ${f.num(s.kelvin, 0)} K`, `${loc(v, SPECTRA[id].name)}: ${f.num(s.kelvin, 0)} K`), text: thermalFacts(v, s) };
  if (id === 'leuchtstoff') {
    let t = T(v, 'Kein glattes Spektrum, sondern Linien und Banden. Die Quecksilberlinien liegen bei 405, 436, 546 und 578 nm. Die starke UV-Linie bei 254 nm bleibt im Rohr: Der Leuchtstoff macht daraus sichtbare Banden.', 'No smooth spectrum but lines and bands. The mercury lines are at 405, 436, 546 and 578 nm. The strong UV line at 254 nm stays inside the tube: the phosphor turns it into visible bands.');
    if (!s.simple) t += T(v, ` Lichtausbeute der sichtbaren Strahlung: etwa ${f.num(visibleEfficacy(id), 0)} lm/W.`, ` Luminous efficacy of the visible radiation: about ${f.num(visibleEfficacy(id), 0)} lm/W.`);
    return { head: T(v, 'Linien und Leuchtstoff', 'Lines and phosphor'), text: t };
  }
  if (id === 'ledweiss') {
    let t = T(v, 'Eine blaue LED (450 nm) und ein gelber Leuchtstoff: eine schmale blaue Spitze und eine breite gelbe Bande. Das Auge sieht zusammen Weiß. Rot ist schwach, Infrarot fehlt fast.', 'A blue LED (450 nm) and a yellow phosphor: a narrow blue peak and a broad yellow band. The eye sees white together. Red is weak, and infrared is almost missing.');
    if (!s.simple) t += T(v, ` Lichtausbeute der sichtbaren Strahlung: etwa ${f.num(visibleEfficacy(id), 0)} lm/W.`, ` Luminous efficacy of the visible radiation: about ${f.num(visibleEfficacy(id), 0)} lm/W.`);
    return { head: T(v, 'Weiße LED: blau plus gelb', 'White LED: blue plus yellow'), text: t };
  }
  const peak = id === 'ledrot' ? 629 : id === 'ledgruen' ? 525 : 456;
  return {
    head: T(v, `${loc(v, SPECTRA[id].name)}: eine Farbe`, `${loc(v, SPECTRA[id].name)}: one colour`),
    text: T(v, `Eine einzige schmale Spitze bei etwa ${peak} nm. Die Bandlücke des Halbleiters legt die Farbe fest. Im Licht steckt fast kein Infrarot; die Wärme entsteht im Chip und geht über den Kühlkörper weg.`, `A single narrow peak at about ${peak} nm. The band gap of the semiconductor fixes the colour. The light contains almost no infrared; the heat arises in the chip and leaves through the heat sink.`),
  };
}

function drawInfo(v: View, r: Rect, s: SpektrumState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const { head, text } = infoText(v, s);
  let y = cardTitle(v, r, T(v, 'Das siehst du', 'What you see'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  y += paragraph(v, head, x0, y, w, { size: 15.5, weight: 700, lineHeight: 20, maxH: 44 }) + 6;
  const fh = footerH(r, s);
  const th = paragraph(v, text, x0, y, w, { size: 13.5, maxH: bottom - fh - y });
  // Foto der Lichtquelle (farbige LEDs ohne Foto), nur wenn unter dem Text genug Platz bleibt
  const key = SPEC_PHOTO[s.id];
  const free = bottom - fh - (y + th) - 8;
  if (key && free >= 72) drawImageFit(v, key, { x: x0, y: y + th + 8, w, h: Math.min(free, 150) });
}

/** Foto-Schlüssel je Lichtquelle (farbige LEDs: keins) */
const SPEC_PHOTO: Partial<Record<SpectrumId, string>> = { gluehlampe: 'gluehlampe', halogen: 'halogen', leuchtstoff: 'leuchtstoff', ledweiss: 'led', sonne: 'sonne' };
