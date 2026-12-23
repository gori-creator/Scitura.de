/** Ansicht „Abschirmung“: Alpha, Beta und Gamma durch Material; Teilchen, Kurve und Kennwerte. */
import { seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { banner, card, chips, columns, lengthText, line, mainColor, nice, say, table, text, title, warnColor, badColor, type Message, type View } from './common';
import {
  ALPHA_ENERGY,
  alphaRangeAir,
  alphaRangeTissue,
  alphaTransmission,
  BETA_EMAX,
  betaRange,
  betaTransmission,
  bremsFraction,
  GAMMA_ENERGY,
  GAMMA_MATERIALS,
  gammaTransmission,
  halfValueLayer,
  PAPER_MM,
  type AlphaSource,
  type BetaMaterial,
  type BetaSource,
  type GammaMaterial,
  type GammaSource,
  type Ray,
} from './model';
import { photoGrid, type ImageKey } from './tiles';

export interface ShieldState {
  ray: Ray;
  alpha: AlphaSource;
  /** Abstand in Luft in cm (Alpha). */
  air: number;
  paper: boolean;
  beta: BetaSource;
  betaMat: BetaMaterial;
  /** Dicke in mm (Beta). */
  betaD: number;
  gamma: GammaSource;
  gammaMat: GammaMaterial;
  /** Dicke in mm (Gamma). */
  gammaD: number;
  hidden: boolean;
}

/** Materialien zum Antippen (Luft steht mit ihrer Reichweite in der Tabelle). */
export const BETA_SHOWN: readonly BetaMaterial[] = ['water', 'plexiglass', 'aluminium', 'lead'];

export function transmissionOf(s: ShieldState): number {
  if (s.ray === 'alpha') return alphaTransmission(s.alpha, s.air, s.paper);
  if (s.ray === 'beta') return betaTransmission(s.beta, s.betaMat, s.betaD);
  return gammaTransmission(s.gammaMat, s.gamma, s.gammaD);
}

/** Dicke als Anteil der Skala (für Bild und Kurve). */
/** Nächstes „rundes“ Achsenende, dessen Viertel sich gut lesen lassen. */
function niceMax(x: number): number {
  const mag = 10 ** Math.floor(Math.log10(Math.max(1e-9, x)));
  const step = [1, 1.2, 1.6, 2, 2.4, 3.2, 4, 6, 8, 10].find((f) => f * mag >= x - 1e-9) ?? 10;
  return step * mag;
}

export function scaleMax(s: ShieldState): number {
  if (s.ray === 'alpha') return 9;
  if (s.ray === 'beta') return niceMax(Math.max(betaRange(s.beta, s.betaMat) * 1.4, s.betaD));
  return niceMax(Math.max(halfValueLayer(s.gammaMat, s.gamma) * 6, s.gammaD));
}

export const materialName = (v: Pick<View, 'lang'>, m: GammaMaterial | BetaMaterial): string =>
  ({
    air: say(v, 'Luft', 'Air'),
    water: say(v, 'Wasser', 'Water'),
    plexiglass: say(v, 'Plexiglas', 'Acrylic'),
    aluminium: say(v, 'Aluminium', 'Aluminium'),
    concrete: say(v, 'Beton', 'Concrete'),
    lead: say(v, 'Blei', 'Lead'),
  })[m];

export const alphaName = (a: AlphaSource): string => ({ po210: 'Po-210', am241: 'Am-241', po214: 'Po-214' })[a];
export const betaName = (b: BetaSource): string => ({ c14: 'C-14', cs137: 'Cs-137', sr90: 'Sr-90 / Y-90' })[b];
export const gammaName = (g: GammaSource): string => ({ tc99m: 'Tc-99m', cs137: 'Cs-137', co60: 'Co-60' })[g];

export function shieldMessage(v: Pick<View, 'lang' | 'fmt'>, s: ShieldState): Message {
  if (s.hidden) return { tone: 'info', text: say(v, 'Sage voraus: Was kommt noch durch?', 'Predict: what still gets through?') };
  const T = transmissionOf(s);
  if (s.ray === 'alpha') {
    if (s.paper) return { tone: 'ok', text: say(v, 'Schon ein Blatt Papier hält alle Alphateilchen auf. Außen ist auch die tote Hornschicht der Haut dick genug.', 'A single sheet of paper stops all alpha particles. Outside the body the dead skin layer is thick enough too.') };
    if (!T) return { tone: 'ok', text: say(v, `Nach ${nice(v, alphaRangeAir(s.alpha))} cm Luft ist die Bewegungsenergie verbraucht: Weiter kommt kein Alphateilchen.`, `After ${nice(v, alphaRangeAir(s.alpha))} cm of air the energy is used up: no alpha particle gets further.`) };
    return { tone: 'info', text: say(v, 'So nah am Präparat kommen Alphateilchen noch an. Eingeatmet oder verschluckt wirken sie ohne Schutzschicht direkt auf Gewebe.', 'This close to the source, alpha particles still arrive. Inhaled or swallowed, they act on tissue without any protective layer.') };
  }
  if (s.ray === 'beta') {
    if (!T) return { tone: 'ok', text: say(v, `Die Dicke liegt über der größten Reichweite: Kein Elektron kommt durch. Es bleibt aber Bremsstrahlung (${nice(v, bremsFraction(s.beta, s.betaMat) * 100)} % der Energie).`, `The thickness exceeds the maximum range: no electron gets through. Bremsstrahlung remains, though (${nice(v, bremsFraction(s.beta, s.betaMat) * 100)} % of the energy).`) };
    if (s.betaMat === 'lead') return { tone: 'no', text: say(v, 'Blei stoppt Elektronen, erzeugt aber besonders viel Bremsstrahlung. Zum Abschirmen von Beta nimmt man erst Plexiglas, dahinter bei Bedarf Blei.', 'Lead stops electrons but produces much bremsstrahlung. To shield beta, use acrylic first and, if needed, lead behind it.') };
    return { tone: 'info', text: say(v, 'Betastrahlung wird schon von wenigen Millimetern bis Zentimetern Material ganz gestoppt, je nach Energie.', 'Beta radiation is stopped completely by a few millimetres to centimetres of material, depending on its energy.') };
  }
  if (s.gammaMat === 'lead')
    return { tone: 'no', text: say(v, 'Auch Blei hält nicht alles auf: Jede Halbwertsdicke halbiert den Anteil, null wird er nie.', 'Even lead does not stop everything: every half-value layer halves the fraction, it never reaches zero.') };
  return { tone: 'info', text: say(v, 'Gammastrahlung nimmt exponentiell ab. Dichtes Material braucht weniger Dicke, ganz null wird der Anteil nie.', 'Gamma radiation decreases exponentially. Dense material needs less thickness; the fraction never becomes zero.') };
}

/** Fest aus Nummern abgeleitete Streuhöhen der Teilchen. */
const LANES = Array.from({ length: 14 }, (_, i) => {
  const r = seededRandom(i * 31 + 5);
  return { y: r() - 0.5, phase: (i + r() * 0.6) / 14, rank: (i * 5 + 3) % 14 };
});

/** Quelle, Material, Zählrohr und fliegende Teilchen. `phase` 0…1 bewegt die Teilchen. */
function beam(v: View, rr: Rect, s: ShieldState, phase: number): void {
  const g = v.g;
  const T = transmissionOf(s);
  const cy = rr.y + rr.h / 2 - 6;
  const sx = rr.x + 24;
  const dx = rr.x + rr.w - 34;
  const max = scaleMax(s);
  const d = s.ray === 'beta' ? s.betaD : s.ray === 'gamma' ? s.gammaD : 0;
  const slabX = rr.x + rr.w * 0.42;
  const slabW = s.ray === 'alpha' ? (s.paper ? 5 : 0) : Math.min(rr.w * 0.3, (d / max) * rr.w * 0.3);
  const air = s.ray === 'alpha' ? sx + ((dx - sx) * s.air) / 9 : dx;
  const stopAir = s.ray === 'alpha' ? sx + ((dx - sx) * alphaRangeAir(s.alpha)) / 9 : Infinity;
  const end = s.ray === 'alpha' ? air : dx;
  // Quelle
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.75);
  g.fillRect(sx - 16, cy - 22, 16, 44);
  g.fillStyle = warnColor(v);
  g.beginPath();
  g.arc(sx + 2, cy, 5, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // Material (bleibt über den Beschriftungen am unteren Rand)
  const half = Math.min(40, rr.h / 2 - 20);
  if (slabW > 0) {
    g.save();
    const color = s.ray === 'alpha' ? v.th.muted : s.ray === 'beta' ? matColor(v, s.betaMat) : matColor(v, s.gammaMat);
    g.fillStyle = withAlpha(color, 0.55);
    g.strokeStyle = v.th.text;
    g.fillRect(slabX, cy - half, slabW, half * 2);
    g.strokeRect(slabX, cy - half, slabW, half * 2);
    g.restore();
  }
  // Zählrohr
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.2);
  g.strokeStyle = v.th.text;
  g.fillRect(end, cy - 26, 20, 52);
  g.strokeRect(end, cy - 26, 20, 52);
  g.restore();
  const color = s.ray === 'alpha' ? badColor(v) : s.ray === 'beta' ? mainColor(v) : warnColor(v);
  const span = end - sx;
  for (const q of LANES) {
    const passes = q.rank / 14 < T || (s.ray === 'alpha' && s.air < alphaRangeAir(s.alpha) && !s.paper);
    const p = (q.phase + phase) % 1;
    const x = sx + p * span;
    const stop = passes ? Infinity : s.ray === 'alpha' && !s.paper ? stopAir : slabX + Math.min(slabW, 4 + q.rank);
    if (x > stop) continue;
    const y = cy + q.y * 46;
    g.save();
    g.strokeStyle = color;
    g.fillStyle = color;
    if (s.ray === 'gamma') {
      g.lineWidth = 2;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const xx = x - 14 + i * 2;
        const yy = y + 3 * Math.sin(i * 1.6);
        if (i) g.lineTo(xx, yy);
        else g.moveTo(xx, yy);
      }
      g.stroke();
    } else {
      g.beginPath();
      g.arc(x, y, s.ray === 'alpha' ? 5 : 3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // Bremsstrahlung: Wellen hinter dem Material, je höher Z desto mehr
  if (s.ray === 'beta' && slabW > 0 && !s.hidden) {
    const n = Math.min(5, Math.round(bremsFraction(s.beta, s.betaMat) * 60));
    g.save();
    g.strokeStyle = warnColor(v);
    g.lineWidth = 1.6;
    for (let k = 0; k < n; k++) {
      const x0 = slabX + slabW + 6 + ((phase + k / 5) % 1) * Math.max(10, dx - slabX - slabW - 30);
      const y0 = cy - 26 + k * 13;
      g.beginPath();
      for (let i = 0; i <= 8; i++) {
        const xx = x0 + i * 2;
        const yy = y0 + 3 * Math.sin(i * 1.6);
        if (i) g.lineTo(xx, yy);
        else g.moveTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }
  text(v, say(v, 'Quelle', 'source'), sx - 14, rr.y + rr.h - 8, { color: v.th.muted });
  text(v, say(v, 'Zählrohr', 'counter'), rr.x + rr.w - 6, rr.y + rr.h - 8, { align: 'right', color: v.th.muted });
  if (slabW > 0) {
    const label = s.ray === 'alpha' ? say(v, 'Papier', 'Paper') : materialName(v, s.ray === 'beta' ? s.betaMat : s.gammaMat);
    text(v, label, slabX + slabW / 2, rr.y + rr.h - 8, { align: 'center', weight: 700 });
  }
}

function matColor(v: View, m: GammaMaterial | BetaMaterial): string {
  return { air: v.th.series[5]!, water: v.th.series[0]!, plexiglass: v.th.series[5]!, aluminium: v.th.series[4]!, concrete: v.th.series[3]!, lead: v.th.muted }[m];
}

/** Durchlass über der Dicke. */
function curve(v: View, rr: Rect, s: ShieldState): void {
  const g = v.g;
  const px = rr.x + 44;
  const pw = rr.w - 56;
  const py = rr.y + 24;
  const ph = rr.h - 62;
  const max = scaleMax(s);
  const f = (d: number) => (s.ray === 'gamma' ? gammaTransmission(s.gammaMat, s.gamma, d) : betaTransmission(s.beta, s.betaMat, d));
  const d0 = s.ray === 'gamma' ? s.gammaD : s.betaD;
  const X = (d: number) => px + (pw * d) / max;
  const Y = (t: number) => py + ph - ph * t;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.18);
  for (const t of [0.25, 0.5, 0.75, 1]) {
    g.beginPath();
    g.moveTo(px, Y(t));
    g.lineTo(px + pw, Y(t));
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.beginPath();
  g.moveTo(px, py);
  g.lineTo(px, py + ph);
  g.lineTo(px + pw, py + ph);
  g.stroke();
  g.restore();
  for (const t of [0, 0.5, 1]) text(v, `${t * 100} %`, px - 6, Y(t) + 4, { align: 'right', color: v.th.muted });
  const unit = max >= 30 ? 'cm' : 'mm';
  const div = unit === 'cm' ? 10 : 1;
  for (let i = 0; i <= 4; i++) text(v, nice(v, (max * i) / 4 / div), X((max * i) / 4), py + ph + 16, { align: 'center', color: v.th.muted });
  text(v, say(v, `Dicke in ${unit}`, `thickness in ${unit}`), px + pw / 2, py + ph + 34, { align: 'center', color: v.th.muted });
  line(v, s.ray === 'beta' ? say(v, 'Elektronen dahinter (Kurve schematisch)', 'electrons behind (curve schematic)') : say(v, 'ungestreute Gammaquanten dahinter', 'unscattered gamma quanta behind'), rr.x + 8, rr.y + 15, rr.w - 16, { color: v.th.muted });
  if (s.hidden) return;
  g.save();
  g.strokeStyle = mainColor(v);
  g.lineWidth = 2.6;
  g.beginPath();
  for (let i = 0; i <= 120; i++) {
    const d = (max * i) / 120;
    if (i) g.lineTo(X(d), Y(f(d)));
    else g.moveTo(X(d), Y(f(d)));
  }
  g.stroke();
  // Halbwertsdicken als Punkte (Gamma) bzw. Reichweite (Beta)
  g.fillStyle = v.th.text;
  if (s.ray === 'gamma') {
    const h = halfValueLayer(s.gammaMat, s.gamma);
    for (let n = 1; n * h <= max; n++) {
      g.beginPath();
      g.arc(X(n * h), Y(0.5 ** n), 3.5, 0, Math.PI * 2);
      g.fill();
    }
  } else {
    const range = betaRange(s.beta, s.betaMat);
    g.strokeStyle = badColor(v);
    g.setLineDash([6, 4]);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(X(range), py + 10);
    g.lineTo(X(range), py + ph);
    g.stroke();
    g.setLineDash([]);
  }
  g.fillStyle = warnColor(v);
  g.beginPath();
  g.arc(X(Math.min(d0, max)), Y(f(d0)), 6, 0, Math.PI * 2);
  g.fill();
  g.restore();
}

/** Kennwerte als Tabellenzeilen (rechnerisch aus den angezeigten Werten nachvollziehbar). */
export function factRows(v: Pick<View, 'lang' | 'fmt'>, s: ShieldState): string[][] {
  const T = transmissionOf(s);
  const hide = (x: string) => (s.hidden ? '?' : x);
  if (s.ray === 'alpha')
    return [
      [say(v, 'Energie', 'Energy'), `${v.fmt.num(ALPHA_ENERGY[s.alpha], 2)} MeV`],
      [say(v, 'Reichweite in Luft', 'Range in air'), hide(`${nice(v, alphaRangeAir(s.alpha))} cm`)],
      [say(v, 'Reichweite in Gewebe', 'Range in tissue'), hide(lengthText(v, alphaRangeTissue(s.alpha)))],
      [say(v, 'Papier', 'Paper'), `${v.fmt.num(PAPER_MM, 1)} mm`],
      [say(v, 'Am Zählrohr', 'At the counter'), hide(T ? say(v, 'Treffer', 'hits') : say(v, 'nichts', 'nothing'))],
    ];
  if (s.ray === 'beta')
    return [
      [say(v, 'Höchste Energie', 'Maximum energy'), `${v.fmt.num(BETA_EMAX[s.beta], 3)} MeV`],
      [say(v, 'Größte Reichweite', 'Maximum range'), hide(lengthText(v, betaRange(s.beta, s.betaMat)))],
      [say(v, 'Reichweite in Luft', 'Range in air'), hide(lengthText(v, betaRange(s.beta, 'air')))],
      [say(v, 'Dicke jetzt', 'Thickness now'), lengthText(v, s.betaD)],
      [say(v, 'Elektronen dahinter', 'Electrons behind'), hide(`${nice(v, T * 100)} %`)],
      [say(v, 'Bremsstrahlung', 'Bremsstrahlung'), hide(`≈ ${nice(v, bremsFraction(s.beta, s.betaMat) * 100)} %`)],
    ];
  const h = halfValueLayer(s.gammaMat, s.gamma);
  return [
    [say(v, 'Photonenenergie', 'Photon energy'), `${v.fmt.num(GAMMA_ENERGY[s.gamma] * 1000, 0)} keV`],
    [say(v, 'Halbwertsdicke d½', 'Half-value layer d½'), hide(lengthText(v, h))],
    [say(v, 'Dicke jetzt', 'Thickness now'), lengthText(v, s.gammaD)],
    [say(v, 'Anzahl d½', 'Number of d½'), hide(nice(v, s.gammaD / h))],
    [say(v, 'Kommt durch', 'Gets through'), hide(`${nice(v, T * 100)} %`)],
  ];
}

export function drawShield(v: View, r: Rect, s: ShieldState, phase: number): void {
  title(v, say(v, 'Abschirmung', 'Shielding'), r.w);
  const w = r.w - 16;
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    w,
    [
      { id: 'ray-alpha', label: 'Alpha α', active: s.ray === 'alpha' },
      { id: 'ray-beta', label: 'Beta β', active: s.ray === 'beta' },
      { id: 'ray-gamma', label: 'Gamma γ', active: s.ray === 'gamma' },
    ],
    3,
  ) + 6;
  if (s.ray === 'alpha')
    y += chips(v, r.x + 8, y, w, [{ id: 'pa-' + (s.paper ? '0' : '1'), label: say(v, 'Blatt Papier davor', 'Sheet of paper in front'), active: s.paper }], 1);
  else if (s.ray === 'beta')
    y += chips(v, r.x + 8, y, w, BETA_SHOWN.map((m) => ({ id: `bm-${m}`, label: materialName(v, m), active: s.betaMat === m })), v.compact ? 2 : 4);
  else y += chips(v, r.x + 8, y, w, GAMMA_MATERIALS.map((m) => ({ id: `gm-${m}`, label: materialName(v, m), active: s.gammaMat === m })), v.compact ? 2 : 4);
  y += 8;
  const col = columns(v, r, y, 0.54);
  const bottom = r.y + r.h - 6;
  const beamH = col.wide ? 170 : 100;
  card(v, { x: col.left.x, y, w: col.left.w, h: beamH });
  beam(v, { x: col.left.x + 4, y, w: col.left.w - 8, h: beamH }, s, phase);
  let yr = col.wide ? y : y + beamH + 8;
  const rx = col.wide ? col.right.x : col.left.x;
  const rw = col.wide ? col.right.w : col.left.w;
  if (s.ray !== 'alpha') {
    if (col.wide) {
      const ch = Math.min(300, bottom - y - beamH - 14);
      card(v, { x: col.left.x, y: y + beamH + 8, w: col.left.w, h: ch });
      curve(v, { x: col.left.x, y: y + beamH + 8, w: col.left.w, h: ch }, s);
    } else {
      card(v, { x: rx, y: yr, w: rw, h: 140 });
      curve(v, { x: rx, y: yr, w: rw, h: 140 }, s);
      yr += 148;
    }
  }
  yr += table(v, rx, yr, rw, [say(v, 'Größe', 'Quantity'), say(v, 'Wert', 'Value')], factRows(v, s), { widths: [1.2, 1], rowH: col.wide ? 24 : 19 }) + 8;
  if (col.wide || r.h - (yr - r.y) > 185) yr += banner(v, rx, yr, rw, shieldMessage(v, s)) + 8;
  const list = tiles(v, s);
  if (col.wide) {
    if (s.ray === 'alpha') photoGrid(v, col.left.x, y + beamH + 8, col.left.w, bottom, list.slice(0, 3), 200);
    if (bottom - yr > 90) photoGrid(v, rx, yr, rw, bottom, list.slice(s.ray === 'alpha' ? 3 : 0), 170);
  } else photoGrid(v, rx, yr, rw, bottom, list, 120);
}

function tiles(v: Pick<View, 'lang'>, s: ShieldState): { key: ImageKey; caption: string }[] {
  const pick = (key: ImageKey, de: string, en: string) => ({ key, caption: say(v, de, en) });
  if (s.ray === 'alpha')
    return [
      pick('papier', 'Papier stoppt Alpha', 'paper stops alpha'),
      pick('zaehlrohr', 'Zählrohr', 'counter'),
      pick('handschuhe', 'Haut schützt außen', 'skin protects outside'),
      pick('behaelter', 'sicher verwahrt', 'stored safely'),
      pick('zaehlgeraet', 'zählt Treffer', 'counts hits'),
      pick('radonmesser', 'Radon: Alphastrahler', 'radon: alpha emitter'),
    ];
  if (s.ray === 'beta')
    return [pick('plexi', 'Plexiglas', 'acrylic'), pick('aluplatte', 'Aluminium', 'aluminium'), pick('bleiblock', 'Blei: mehr Bremsstrahlung', 'lead: more bremsstrahlung')];
  return [pick('bleiblock', 'Blei', 'lead'), pick('beton', 'Beton', 'concrete'), pick('wasser', 'Wasser', 'water')];
}
