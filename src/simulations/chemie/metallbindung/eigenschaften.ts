/**
 * Ansicht „Eigenschaften“: Metalle im Vergleich als Balken (elektrische
 * Leitfähigkeit, Wärmeleitfähigkeit, Schmelztemperatur, Dichte mit Grenze
 * Leicht-/Schwermetall). Balken antippen: Steckbrief des Metalls. Vertieft:
 * Schmelztemperatur gegen Zahl der Valenzelektronen (Trend).
 */

import { drawImageFit, roundRect, subText, withAlpha } from '../../../sim-core';
import { drawSphere } from '../../../sim-core/chem';
import {
  celsiusText,
  chartMetal,
  chartMetals,
  HEAVY_LIMIT,
  latticeText,
  METAL_FACTS,
  metalColor,
  num,
  PROPERTIES,
  PROPERTY_LABEL,
  PROPERTY_UNIT,
  propertyText,
  TREND_ROWS,
  type ChartMetal,
  type Level,
  type Property,
} from './model';
import { card, drawLines, fitFont, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface PropertySceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  property: Property;
  /** hervorgehobenes Metall (Symbol) */
  metal: string;
  hide: boolean;
  adv: boolean;
  /** Foto des hervorgehobenen Metalls (sonst gezeichnete Kugel) */
  photo?: HTMLImageElement | null;
}

export interface PropertyHits {
  tabs: { property: Property; box: Box; label: string }[];
  bars: { symbol: string; box: Box }[];
}

const SHORT: Record<Property, { de: string; en: string }> = {
  el: { de: 'Strom', en: 'Current' },
  wl: { de: 'Wärme', en: 'Heat' },
  mp: { de: 'Schmelzen', en: 'Melting' },
  rho: { de: 'Dichte', en: 'Density' },
};

export function drawPropertyScene(g: CanvasRenderingContext2D, o: PropertySceneOptions): PropertyHits {
  const b = o.box;
  const gap = 12;
  let chart: Box;
  let metal: Box;
  let extra: Box;
  if (o.narrow) {
    const h1 = b.h * (o.adv ? 0.42 : 0.48);
    const h2 = b.h * (o.adv ? 0.31 : 0.32);
    chart = { x: b.x, y: b.y, w: b.w, h: h1 };
    metal = { x: b.x, y: b.y + h1 + gap, w: b.w, h: h2 - gap };
    extra = { x: b.x, y: b.y + h1 + h2 + gap, w: b.w, h: b.h - h1 - h2 - gap };
  } else {
    const w1 = b.w * 0.6;
    chart = { x: b.x, y: b.y, w: w1, h: b.h };
    const h2 = b.h * 0.56;
    metal = { x: b.x + w1 + gap, y: b.y, w: b.w - w1 - gap, h: h2 };
    extra = { x: b.x + w1 + gap, y: b.y + h2 + gap, w: b.w - w1 - gap, h: b.h - h2 - gap };
  }
  const level: Level = o.adv ? 'adv' : 'basic';
  const list = chartMetals(level, o.property);
  const sel = list.find((m) => m.symbol === o.metal) ?? list.find((m) => m.symbol === 'Cu') ?? list[0]!;
  const hits = drawChart(g, chart, o, list, sel.symbol);
  drawMetalCard(g, metal, o, sel);
  if (o.adv) drawTrend(g, extra, o, sel.symbol);
  else drawWhy(g, extra, o);
  return hits;
}

function drawChart(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions, list: ChartMetal[], selected: string): PropertyHits {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const hits: PropertyHits = { tabs: [], bars: [] };
  card(g, t, b);
  // Reiter
  const tabH = 30;
  const tw = (b.w - 28 - 3 * 6) / 4;
  PROPERTIES.forEach((p, i) => {
    const box: Box = { x: b.x + 14 + i * (tw + 6), y: b.y + 12, w: tw, h: tabH };
    const active = p === o.property;
    g.save();
    g.fillStyle = active ? rc.accent : withAlpha(t.muted, 0.12);
    roundRect(g, box.x, box.y, box.w, box.h, 8);
    g.fill();
    g.restore();
    const label = SHORT[p][o.lang];
    subText(g, label, box.x + box.w / 2, box.y + box.h / 2 + 1, { size: fitFont(g, label, box.w - 10, 12.5, t.font) || 10, family: t.font, weight: 700, color: active ? '#fff' : t.text });
    hits.tabs.push({ property: p, box, label: PROPERTY_LABEL[p][o.lang] });
  });
  const head = `${PROPERTY_LABEL[o.property][o.lang]} (${PROPERTY_UNIT[o.property]})`;
  subText(g, head, b.x + 14, b.y + tabH + 30, { size: 12.5, family: t.font, weight: 700, color: t.muted, align: 'left' });

  const top = b.y + tabH + 46;
  const bottom = b.y + b.h - (o.property === 'rho' ? 30 : 14);
  const labelW = o.narrow ? 88 : 118;
  const x0 = b.x + 14 + labelW;
  const valueW = o.narrow ? 70 : 92;
  const x1 = b.x + b.w - 14 - valueW;
  const max = Math.max(...list.map((m) => m[o.property]));
  const rowH = (bottom - top) / list.length;
  const barH = Math.min(22, rowH * 0.68);
  const scale = (v: number) => ((x1 - x0) * Math.max(0, v)) / max;

  // Grenze Leicht-/Schwermetall
  if (o.property === 'rho') {
    const gx = x0 + scale(HEAVY_LIMIT);
    g.save();
    g.strokeStyle = rc.warn;
    g.setLineDash([5, 4]);
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(gx, top - 4);
    g.lineTo(gx, bottom + 2);
    g.stroke();
    g.restore();
    subText(g, de ? `← leicht | schwer → (${HEAVY_LIMIT} g/cm³)` : `← light | heavy → (${HEAVY_LIMIT} g/cm³)`, gx, bottom + 16, { size: 11, family: t.font, weight: 700, color: rc.warn });
  }

  list.forEach((m, i) => {
    const y = top + rowH * i + (rowH - barH) / 2;
    const w = scale(m[o.property]);
    const active = m.symbol === selected;
    const name = `${m.symbol} ${m.element.name[o.lang]}`;
    subText(g, name, x0 - 8, y + barH / 2 + 1, {
      size: fitFont(g, name, labelW - 8, 12, t.font, active ? 700 : 600) || 9.5,
      family: t.font,
      weight: active ? 700 : 600,
      color: t.text,
      align: 'right',
    });
    const mc = metalColor(m.symbol);
    g.save();
    const grad = g.createLinearGradient(0, y, 0, y + barH);
    grad.addColorStop(0, withAlpha(mc, 0.75));
    grad.addColorStop(0.5, mc);
    grad.addColorStop(1, withAlpha(mc, 0.85));
    g.fillStyle = grad;
    roundRect(g, x0, y, Math.max(3, w), barH, 4);
    g.fill();
    if (active) {
      g.strokeStyle = rc.accent;
      g.lineWidth = 2.5;
      roundRect(g, x0 - 2, y - 2, Math.max(3, w) + 4, barH + 4, 5);
      g.stroke();
    }
    g.restore();
    const text = o.hide && active ? '?' : propertyText(m, o.property, o.lang);
    subText(g, text, x0 + Math.max(3, w) + 8, y + barH / 2 + 1, { size: 11.5, family: t.font, weight: active ? 700 : 500, color: active ? t.text : t.muted, align: 'left' });
    hits.bars.push({ symbol: m.symbol, box: { x: b.x + 8, y: top + rowH * i, w: b.w - 16, h: rowH } });
  });
  return hits;
}

function drawMetalCard(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions, m: ChartMetal): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const lang = o.lang;
  card(g, t, b, rc.accent);
  const r = Math.min(26, b.h * 0.12);
  // Foto des Metallstücks (Platz für ein flaches Stück); ohne Foto die gezeichnete Kugel
  const sheet = !!o.photo && o.photo.height > 3 * o.photo.width;
  const pw = o.photo ? (sheet ? 4.4 : 3.6) * r : 2 * r;
  const ph = o.photo ? 2.7 * r : 2 * r;
  if (o.photo) {
    const img = o.photo;
    const box: Box = { x: b.x + 18, y: b.y + 12, w: pw, h: ph };
    if (sheet) {
      // schmales, hohes Blech: liegend zeichnen, damit es im Kasten nicht zum Strich wird
      g.save();
      g.translate(box.x + box.w / 2, box.y + box.h / 2);
      g.rotate(Math.PI / 2);
      drawImageFit(g, img, { x: -box.h / 2, y: -box.w / 2, w: box.h, h: box.w }, 'contain');
      g.restore();
    } else drawImageFit(g, img, box, 'contain');
  } else drawSphere(g, b.x + 18 + r, b.y + 14 + r, r, metalColor(m.symbol), { dark: t.dark });
  const tx = b.x + 18 + pw + 12;
  const cy = b.y + 14 + r + (ph - 2 * r) / 2;
  subText(g, `${m.element.name[lang]} (${m.symbol})`, tx, cy - 8, { size: 15, family: t.font, weight: 700, color: t.text, align: 'left' });
  const kind = m.heavy ? (de ? 'Schwermetall' : 'heavy metal') : de ? 'Leichtmetall' : 'light metal';
  const val =
    m.valence !== null ? (de ? `${m.valence} Valenzelektron${m.valence > 1 ? 'en' : ''}` : `${m.valence} valence electron${m.valence > 1 ? 's' : ''}`) : de ? 'Übergangsmetall' : 'transition metal';
  // Art und Valenz in zwei Zeilen, wenn sie nebeneinander nicht in die Karte passen
  const oneLine = fitFont(g, `${kind} · ${val}`, b.x + b.w - 10 - tx, 11.5, t.font, 600) >= 11.5;
  const sub = oneLine ? [`${kind} · ${val}`] : [kind, val];
  sub.forEach((s, k) => subText(g, s, tx, cy + 10 + k * 14, { size: 11.5, family: t.font, weight: 600, color: t.muted, align: 'left' }));
  const q = (s: string) => (o.hide ? '?' : s);
  const lines: CardLine[] = [
    { text: `${de ? 'Leitfähigkeit' : 'Conductivity'}: ${q(propertyText(m, 'el', lang))}` },
    { text: `${de ? 'Wärmeleitfähigkeit' : 'Thermal conductivity'}: ${q(propertyText(m, 'wl', lang))}` },
    { text: `${de ? 'Schmelztemperatur' : 'Melting point'}: ${q(celsiusText(Math.round(m.mp), lang))}` },
    { text: `${de ? 'Dichte' : 'Density'}: ${q(propertyText(m, 'rho', lang))}` },
  ];
  if (o.adv) lines.push({ text: `${de ? 'Gitter' : 'Lattice'}: ${latticeText(m.data, lang)}`, head: true });
  const facts = METAL_FACTS[m.symbol];
  if (facts) lines.push({ text: facts[lang], color: rc.accent });
  drawLines(g, t, { x: b.x + 18, y: b.y + 24 + ph, w: b.w - 32, h: b.h - 32 - ph }, lines, o.narrow ? 12 : 12.5);
}

function drawWhy(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const text: Record<Property, { de: string; en: string }> = {
    el: {
      de: 'Alle Metalle leiten, weil sie freie Elektronen haben. Wie gut, hängt vom Metall ab: Silber und Kupfer am besten, Blei deutlich schlechter.',
      en: 'All metals conduct because they have free electrons. How well depends on the metal: silver and copper best, lead much worse.',
    },
    wl: {
      de: 'Die freien Elektronen tragen auch Wärme weiter. Deshalb sind gute Stromleiter auch gute Wärmeleiter – die Reihenfolge ist fast gleich.',
      en: 'The free electrons also carry heat. That is why good electrical conductors are also good heat conductors – the order is almost the same.',
    },
    mp: {
      de: 'Je stärker Rümpfe und Elektronengas sich anziehen, desto höher die Schmelztemperatur. Natrium (ein Valenzelektron, großer Rumpf) schmilzt schon unter 100 °C.',
      en: 'The more strongly cores and electron gas attract each other, the higher the melting point. Sodium (one valence electron, large core) melts below 100 °C.',
    },
    rho: {
      de: `Die Dichte hängt von der Masse der Atome und ihrer Packung ab. Unter ${HEAVY_LIMIT} g/cm³ spricht man von Leichtmetallen.`,
      en: `The density depends on the mass of the atoms and how they are packed. Below ${HEAVY_LIMIT} g/cm³ they are called light metals.`,
    },
  };
  linesCard(g, t, b, de ? 'Warum?' : 'Why?', [{ text: text[o.property][o.lang] }], rc.accent, o.narrow ? 12 : 13);
}

function drawTrend(g: CanvasRenderingContext2D, b: Box, o: PropertySceneOptions, selected: string): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, b);
  const title = de ? 'Schmelztemperatur und Valenzelektronen' : 'Melting point and valence electrons';
  subText(g, title, b.x + 14, b.y + 18, { size: fitFont(g, title, b.w - 28, 13, t.font) || 10.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  const plot: Box = { x: b.x + 58, y: b.y + 36, w: b.w - 84, h: b.h - 64 };
  const yMax = 900;
  const X = (v: number) => plot.x + ((v - 0.6) / 2.8) * plot.w;
  const Y = (c: number) => plot.y + plot.h - (Math.max(0, c) / yMax) * plot.h;
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(plot.x, plot.y);
  g.lineTo(plot.x, plot.y + plot.h);
  g.lineTo(plot.x + plot.w, plot.y + plot.h);
  g.stroke();
  g.strokeStyle = t.grid;
  for (const c of [300, 600, 900]) {
    g.beginPath();
    g.moveTo(plot.x, Y(c));
    g.lineTo(plot.x + plot.w, Y(c));
    g.stroke();
  }
  g.restore();
  for (const c of [0, 300, 600, 900]) subText(g, c === 900 ? `${num(c, o.lang)} °C` : `${num(c, o.lang)}`, plot.x - 6, Y(c), { size: 10, family: t.font, weight: 500, color: t.muted, align: 'right' });
  for (const v of [1, 2, 3]) subText(g, String(v), X(v), plot.y + plot.h + 11, { size: 10.5, family: t.font, weight: 600, color: t.muted });
  subText(g, de ? 'Valenzelektronen je Atom' : 'valence electrons per atom', plot.x + plot.w / 2, plot.y + plot.h + 24, { size: 10.5, family: t.font, weight: 600, color: t.muted });
  TREND_ROWS.forEach((row, k) => {
    const color = t.series[k === 0 ? 0 : 1]!;
    const pts = row.symbols.map((s) => {
      const m = chartMetal(s);
      return { s, x: X(m.valence ?? 1), y: Y(m.mp), mp: m.mp };
    });
    g.save();
    g.strokeStyle = color;
    g.lineWidth = 2;
    g.beginPath();
    pts.forEach((p, i) => (i === 0 ? g.moveTo(p.x, p.y) : g.lineTo(p.x, p.y)));
    g.stroke();
    for (const p of pts) {
      g.fillStyle = p.s === selected ? rc.accent : color;
      g.beginPath();
      g.arc(p.x, p.y, p.s === selected ? 6 : 4.5, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
    // Periode 3 rechts beschriften, Periode 4 links (die Linien liegen nah beieinander)
    const left = k === 1;
    for (const p of pts) subText(g, p.s, p.x + (left ? -9 : 9), p.y + (left ? 0 : -9), { size: 11, family: t.font, weight: 700, color, align: left ? 'right' : 'left' });
    const last = pts[pts.length - 1]!;
    const label = de ? `Periode ${row.period}` : `period ${row.period}`;
    if (left) subText(g, label, (pts[0]!.x + last.x) / 2 - 12, (pts[0]!.y + last.y) / 2, { size: 10.5, family: t.font, weight: 600, color, align: 'right' });
    else subText(g, label, (pts[1]!.x + last.x) / 2, Math.max(pts[1]!.y, last.y) + 14, { size: 10.5, family: t.font, weight: 600, color });
  });
}
