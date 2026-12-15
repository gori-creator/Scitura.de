/**
 * Ansicht „Lampen vergleichen“ (Standardansicht): vier Lampen mit gleicher
 * Helligkeit (806 lm). Erst vermuten, wie viel Strom die sparsamste Lampe
 * braucht, dann messen: Leistungsmessgerät, Wärmebild, Anteil Licht und
 * Wärme, Lichtausbeute, Lebensdauer; Tabelle mit Energie und CO₂ im Jahr.
 */
import { roundRect, textOn, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, label, loc, measure, paragraph, T, wrap, type View } from './common';
import { bar, heatBg, drawHeatImage, drawLampImage, drawLamp, drawPowerMeter, drawTiles, heatColor, lightColor, safetyNote } from './devices';
import { co2PerYear, efficacy, energyPerYear, LAMPS, LAMP_IDS, LUMEN, lightShare, mostEfficient, powerRatio, type LampId, type Localized } from './model';
import { drawSide, type GuessOption, type SideSpec } from './scene-side';

export interface VergleichState {
  lamp: LampId;
  hd: number;
  co: number;
  ask: boolean;
  guess: string;
  /** Leistungswerte sichtbar */
  measured: boolean;
  /** Messvorgang 0…1 oder null */
  measure: number | null;
  simple: boolean;
  warn: boolean;
  /** Lösung verdeckt (Aufgabenmodus) */
  hideKey: boolean;
}

export type PowerGuess = 'halb' | 'viertel' | 'achtel';

export const GUESS_NAME: Record<PowerGuess, Localized> = {
  halb: { de: 'halb so viel', en: 'half as much' },
  viertel: { de: 'ein Viertel', en: 'a quarter' },
  achtel: { de: 'ein Achtel', en: 'an eighth' },
};

const GUESS_FACTOR: Record<PowerGuess, number> = { halb: 2, viertel: 4, achtel: 8 };

/** Richtige Vermutung: nächster Wert zum Verhältnis Glühlampe : sparsamste Lampe (logarithmisch) */
export function powerGuessRight(): PowerGuess {
  const r = powerRatio(mostEfficient());
  let best: PowerGuess = 'achtel';
  let d = Infinity;
  for (const k of Object.keys(GUESS_FACTOR) as PowerGuess[]) {
    const e = Math.abs(Math.log(GUESS_FACTOR[k] / r));
    if (e < d) {
      d = e;
      best = k;
    }
  }
  return best;
}

/** Kurznamen für die schmale Tabelle */
const SHORT_NAME: Record<LampId, Localized> = {
  gluehlampe: { de: 'Glühlampe', en: 'Incandescent' },
  halogen: { de: 'Halogen', en: 'Halogen' },
  leuchtstoff: { de: 'Leuchtstoff', en: 'Fluorescent' },
  led: { de: 'LED-Lampe', en: 'LED lamp' },
};

/** Kachelname mit weichem Trennzeichen */
function tileName(v: View, id: LampId): string {
  const de: Record<LampId, string> = { gluehlampe: 'Glüh­lampe', halogen: 'Halogen­lampe', leuchtstoff: 'Leucht­stofflampe', led: 'LED-Lampe' };
  const en: Record<LampId, string> = { gluehlampe: 'Incandes­cent lamp', halogen: 'Halogen lamp', leuchtstoff: 'Fluorescent lamp', led: 'LED lamp' };
  return (v.lang === 'de' ? de : en)[id];
}

interface Lay {
  narrow: boolean;
  tiles: Rect;
  lamp: Rect;
  side: Rect;
  table: Rect | null;
}

function layout(r: Rect, measured: boolean): Lay {
  const pad = 10;
  const narrow = r.w < 560;
  if (!narrow) {
    const th = Math.round(Math.max(78, Math.min(104, r.h * 0.19)));
    const y = pad + th + pad;
    const H = r.h - y - pad;
    const lw = Math.round((r.w - 3 * pad) * 0.5);
    const rx = 2 * pad + lw;
    const rw = r.w - rx - pad;
    const tiles = { x: pad, y: pad, w: r.w - 2 * pad, h: th };
    const lamp = { x: pad, y, w: lw, h: H };
    if (!measured) return { narrow, tiles, lamp, side: { x: rx, y, w: rw, h: H }, table: null };
    const sh = Math.round(H * 0.45);
    return { narrow, tiles, lamp, side: { x: rx, y, w: rw, h: sh }, table: { x: rx, y: y + sh + pad, w: rw, h: H - sh - pad } };
  }
  const th = 84;
  const y = pad + th + pad;
  const lh = measured ? 236 : 250;
  const tiles = { x: pad, y: pad, w: r.w - 2 * pad, h: th };
  const lamp = { x: pad, y, w: r.w - 2 * pad, h: lh };
  const y2 = y + lh + pad;
  const rest = r.h - y2 - pad;
  if (!measured) return { narrow, tiles, lamp, side: { x: pad, y: y2, w: r.w - 2 * pad, h: rest }, table: null };
  const sh = Math.min(190, Math.round(rest * 0.5));
  return { narrow, tiles, lamp, side: { x: pad, y: y2, w: r.w - 2 * pad, h: sh }, table: { x: pad, y: y2 + sh + pad, w: r.w - 2 * pad, h: rest - sh - pad } };
}

export function drawVergleichView(v: View, r: Rect, s: VergleichState): void {
  const lay = layout(r, s.measured);
  const accent = v.th.series[3]!;
  drawTiles(
    v,
    lay.tiles,
    LAMP_IDS.map((id) => ({ id: `lp:${id}`, text: tileName(v, id), sel: id === s.lamp, image: id, icon: (b: Rect) => drawLamp(v, b, id, 1) })),
    accent,
  );
  drawLampCard(v, lay.lamp, s);
  drawSide(v, lay.side, sideSpec(v, s));
  if (lay.table) drawTable(v, lay.table, s);
}

/** Beschreibung der Art der Lichterzeugung */
function kindText(v: View, id: LampId): string {
  const k = LAMPS[id].kind;
  if (k === 'thermal') return T(v, 'Ein Wolframdraht glüht. Er strahlt Licht und viel Wärme aus.', 'A tungsten wire glows. It radiates light and a lot of heat.');
  if (k === 'gas') return T(v, 'Gasentladung mit Quecksilber, ein Leuchtstoff macht das UV-Licht sichtbar.', 'Gas discharge with mercury; a phosphor makes the UV light visible.');
  return T(v, 'Ein Halbleiter sendet beim Stromfluss Licht aus (p-n-Übergang).', 'A semiconductor emits light when current flows (p-n junction).');
}

function drawLampCard(v: View, r: Rect, s: VergleichState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const id = s.lamp;
  const lamp = LAMPS[id];
  const y0 = cardTitle(v, r, T(v, `${loc(v, lamp.name)} · ${LUMEN} lm`, `${loc(v, lamp.name)} · ${LUMEN} lm`), accent, loc(v, lamp.name));
  clipTo(v, r, () => {
    const x0 = r.x + 14;
    const w = r.w - 28;
    const bottom = r.y + r.h - 10;
    const compact = r.h < 260;
    const topH = compact ? 84 : Math.max(100, Math.min(160, (bottom - y0) * 0.45));
    const imgW = Math.min(110, w * 0.3);
    drawLampImage(v, { x: x0, y: y0, w: imgW, h: topH }, id, 1);
    const rx = x0 + imgW + 14;
    const rw = x0 + w - rx;
    const mh = Math.round(topH * 0.52);
    const frac = s.measure ?? (s.measured ? 1 : 0);
    const shown = s.measured || s.measure !== null ? v.fmt.num(Math.round(lamp.watt * frac), 0) : '– –';
    drawPowerMeter(v, { x: rx, y: y0, w: rw, h: mh }, shown, 'W');
    const hy = y0 + mh + 8;
    const hh = topH - mh - 8;
    const level = (1 - lightShare(id)) * (lamp.watt / LAMPS.gluehlampe.watt);
    drawHeatImage(v, { x: rx, y: hy, w: rw, h: hh }, level, id);
    label(v, T(v, 'Wärmebild (Andeutung)', 'Heat image (sketch)'), rx + 8, hy + 10, { size: 11, color: textOn(heatBg(v), v.th), weight: 600 });
    let y = y0 + topH + 12;
    const noteText = lamp.mercury ? T(v, 'Enthält Quecksilber: nie in den Hausmüll!', 'Contains mercury: never in household waste!') : lamp.kind === 'thermal' ? T(v, 'Wird sehr heiß: nicht anfassen.', 'Gets very hot: do not touch.') : '';
    const noteY = bottom - 24;
    const bottomText = noteText ? noteY - 6 : bottom;
    if (!s.measured) {
      if (noteText && r.h > 220) safetyNote(v, x0, noteY, w, noteText);
      y += paragraph(v, T(v, 'Alle vier Lampen leuchten gleich hell. Schau dir das Wärmebild an, vermute und miss dann die Leistung.', 'All four lamps shine equally bright. Look at the heat image, predict, then measure the power.'), x0, y, w, { size: 13.5, maxH: bottomText - y }) + 6;
      if (y < bottomText - 20) paragraph(v, kindText(v, id), x0, y, w, { size: 13, color: v.th.muted, maxH: bottomText - y });
      return;
    }
    // Energiefluss: Anteil Licht / Wärme
    const share = lightShare(id);
    const pLight = Math.round(share * 100);
    if (!compact) {
      label(v, T(v, 'Wohin geht die elektrische Energie?', 'Where does the electrical energy go?'), x0, y + 6, { size: 12.5, color: v.th.muted });
      y += 16;
    }
    const bh = 22;
    const bw = w;
    const lw = Math.max(4, bw * share);
    v.g.save();
    roundRect(v.g, x0, y, bw, bh, 5);
    v.g.fillStyle = withAlpha(heatColor(v), 0.55);
    v.g.fill();
    roundRect(v.g, x0, y, lw, bh, 5);
    v.g.fillStyle = lightColor(v);
    v.g.fill();
    v.g.strokeStyle = withAlpha(v.th.text, 0.4);
    v.g.lineWidth = 1;
    roundRect(v.g, x0, y, bw, bh, 5);
    v.g.stroke();
    v.g.restore();
    y += bh + (compact ? 10 : 12);
    const heatLong = T(v, `Wärme und Infrarot etwa ${100 - pLight} %`, `Heat and infrared about ${100 - pLight} %`);
    const lightTxt = T(v, `Licht etwa ${pLight} %`, `Light about ${pLight} %`);
    // schmale Karte: kürzere Beschriftung statt Überlappung
    const heatTxt = measure(v, lightTxt, 12.5, 700) + measure(v, heatLong, 12.5, 700) + 14 > w ? T(v, `Wärme etwa ${100 - pLight} %`, `Heat about ${100 - pLight} %`) : heatLong;
    label(v, lightTxt, x0, y, { size: 12.5, weight: 700 });
    label(v, heatTxt, x0 + w, y, { size: 12.5, weight: 700, align: 'right' });
    y += compact ? 18 : 22;
    // Kennzahlen
    const eff = efficacy(id);
    const half = (w - 10) / 2;
    stat(v, { x: x0, y, w: half, h: compact ? 36 : 40 }, T(v, 'Lichtausbeute', 'Luminous efficacy'), `${v.fmt.num(eff, 1)} lm/W`);
    stat(v, { x: x0 + half + 10, y, w: half, h: compact ? 36 : 40 }, T(v, 'Lebensdauer', 'Lifetime'), `${v.fmt.num(lamp.life, 0)} h`);
    y += compact ? 42 : 48;
    if (noteText && y <= noteY) safetyNote(v, x0, noteY, w, noteText);
    if (!s.simple && !compact && y < bottom - 40) {
      const pl = lamp.watt * share;
      y += paragraph(v, T(v, `${v.fmt.num(eff, 1)} lm/W = ${LUMEN} lm : ${lamp.watt} W; etwa ${v.fmt.num(pl, 1)} W Licht, ${v.fmt.num(lamp.watt - pl, 1)} W Wärme.`, `${v.fmt.num(eff, 1)} lm/W = ${LUMEN} lm ÷ ${lamp.watt} W; about ${v.fmt.num(pl, 1)} W light, ${v.fmt.num(lamp.watt - pl, 1)} W heat.`), x0, y, w, { size: 12.5, color: v.th.muted, maxH: bottomText - y - 4 }) + 4;
    }
    if (y < bottomText - 16 && r.h > 280) paragraph(v, kindText(v, id), x0, y, w, { size: 12.5, maxH: bottomText - y });
  });
}

function stat(v: View, r: Rect, name: string, value: string): void {
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 8);
  v.g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.06 : 0.035);
  v.g.fill();
  v.g.restore();
  label(v, name, r.x + 10, r.y + 12, { size: 11.5, color: v.th.muted });
  label(v, value, r.x + 10, r.y + r.h - 11, { size: 16, weight: 700 });
}

function sideSpec(v: View, s: VergleichState): SideSpec {
  const accent = v.th.series[3]!;
  const best = mostEfficient();
  const ratio = powerRatio(best);
  const options: GuessOption[] = (Object.keys(GUESS_NAME) as PowerGuess[]).map((id) => ({ id, text: loc(v, GUESS_NAME[id]) }));
  const f = v.fmt;
  const name = loc(v, LAMPS[best].name);
  let text = T(
    v,
    `Die ${name} braucht nur etwa 1/${f.num(ratio, 1)} der Leistung der Glühlampe: Mehr Watt heißt mehr Wärme, nicht mehr Licht.`,
    `The ${name} needs only about 1/${f.num(ratio, 1)} of the power of the incandescent lamp: more watts mean more heat, not more light.`,
  );
  if (!s.simple) text += T(v, ` Lichtausbeute: ${f.num(efficacy(best), 0)} gegen ${f.num(efficacy('gluehlampe'), 0)} lm/W.`, ` Luminous efficacy: ${f.num(efficacy(best), 0)} against ${f.num(efficacy('gluehlampe'), 0)} lm/W.`);
  return {
    accent,
    question: T(v, `Gleich hell (${LUMEN} lm): Wie viel Leistung braucht die sparsamste Lampe im Vergleich zur Glühlampe?`, `Equally bright (${LUMEN} lm): how much power does the most economical lamp need compared with the incandescent lamp?`),
    options,
    guess: s.guess,
    ask: s.ask && !(s.hideKey && s.measured),
    done: s.measured,
    started: s.measure !== null,
    hintIdle: T(v, 'Jetzt „Messen“ antippen.', 'Now tap “Measure”.'),
    hintRun: T(v, 'Das Messgerät zeigt die Leistung …', 'The meter shows the power …'),
    warn: s.warn,
    result: s.hideKey
      ? { head: T(v, 'Lies die Leistungen in der Tabelle ab.', 'Read the powers in the table.'), right: 'offen', text: T(v, 'Vergleiche mit deiner Vermutung: Wie viel Leistung braucht die sparsamste Lampe im Verhältnis zur Glühlampe?', 'Compare with your prediction: how much power does the most economical lamp need relative to the incandescent lamp?') }
      : { head: T(v, `Am wenigsten: ${name}, ${LAMPS[best].watt} W statt ${LAMPS.gluehlampe.watt} W.`, `Least: ${name}, ${LAMPS[best].watt} W instead of ${LAMPS.gluehlampe.watt} W.`), right: powerGuessRight(), text },
  };
}

function drawTable(v: View, r: Rect, s: VergleichState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Im Jahr', 'Per year'), accent);
  clipTo(v, r, () => {
    const g = v.g;
    const x0 = r.x + 12;
    const w = r.w - 24;
    label(v, T(v, `${s.hd} h am Tag, ${v.fmt.num(s.co, 0)} g CO₂ je kWh`, `${s.hd} h a day, ${v.fmt.num(s.co, 0)} g CO₂ per kWh`), r.x + r.w - 12, r.y + 22, { size: 12, color: v.th.muted, align: 'right' });
    const nameW = Math.min(112, w * 0.3);
    const cw = (w - nameW - 12) / 3;
    const heads = [T(v, 'Leistung', 'Power'), T(v, 'Energie', 'Energy'), 'CO₂'];
    heads.forEach((h, i) => label(v, h, x0 + nameW + 4 + i * (cw + 4), y0 + 6, { size: 11.5, color: v.th.muted, weight: 600 }));
    const rowsTop = y0 + 16;
    const avail = r.y + r.h - 10 - rowsTop;
    const rh = Math.max(24, Math.min(42, (avail - 3 * 4) / 4));
    const maxP = LAMPS.gluehlampe.watt;
    const maxE = energyPerYear('gluehlampe', s.hd);
    const maxC = co2PerYear('gluehlampe', s.hd, s.co);
    LAMP_IDS.forEach((id, i) => {
      const y = rowsTop + i * (rh + 4);
      const sel = id === s.lamp;
      g.save();
      roundRect(g, x0 - 4, y, w + 8, rh, 6);
      g.fillStyle = sel ? withAlpha(accent, v.th.dark ? 0.2 : 0.1) : withAlpha(v.th.text, 0.03);
      g.fill();
      if (sel) {
        g.strokeStyle = accent;
        g.lineWidth = 1.6;
        g.stroke();
      }
      g.restore();
      let nm = loc(v, LAMPS[id].name);
      let size = 12;
      while (size > 11 && measure(v, nm, size, 650) > nameW) size -= 0.5;
      // zu lang für die Spalte: Kurzname statt hart getrenntem Wort
      if (measure(v, nm, size, 650) > nameW) nm = SHORT_NAME[id][v.lang];
      const lines = measure(v, nm, size, 650) > nameW ? wrap(v, nm, nameW, size, 650).slice(0, 2) : [nm];
      lines.forEach((ln, k) => label(v, ln, x0, y + rh / 2 + (k - (lines.length - 1) / 2) * size * 1.2, { size, weight: sel ? 700 : 600 }));
      const P = LAMPS[id].watt;
      const E = energyPerYear(id, s.hd);
      const C = co2PerYear(id, s.hd, s.co);
      const cells: [number, string, string][] = [
        [P / maxP, `${v.fmt.num(P, 0)} W`, heatColor(v)],
        [E / maxE, `${v.fmt.num(E, E < 10 ? 1 : 0)} kWh`, v.th.series[0]!],
        [C / maxC, `${v.fmt.num(C, C < 10 ? 1 : 0)} kg`, v.th.series[2]!],
      ];
      cells.forEach(([frac, text, col], k) => bar(v, { x: x0 + nameW + 4 + k * (cw + 4), y: y + 3, w: cw, h: rh - 6 }, frac, col, text));
      v.hit(`lp:${id}`, { x: x0 - 4, y, w: w + 8, h: rh });
    });
  });
}
