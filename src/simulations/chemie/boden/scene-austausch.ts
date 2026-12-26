/**
 * Ansicht „Ionenaustausch“: ein Tonteilchen (Plättchen) mit 24 negativen
 * Ladungen, darauf gebundene Kationen als Kugeln mit Ladung; darunter die
 * Bodenlösung mit freien Ionen und unten das Sickerwasser-Rohr mit einem
 * Zähler „ausgewaschen“ je Ion (Nitrat hervorgehoben). Nach jeder Aktion
 * wandern die Ionen weich vom alten zum neuen Zustand.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { formulaText, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, darkTone, label, loc, measure, paragraph, T, tabBar, type View } from './common';
import { drawIon, ionColor, waterColor } from './devices';
import { ACTIONS, ANIONS, CATIONS, IONS, particles, SITES, type ExchangeAction, type ExchangeState, type IonId } from './model';

export interface AusViewState {
  cur: ExchangeState;
  /** Zustand vor der letzten Aktion, solange die Bewegung läuft */
  prev: ExchangeState | null;
  /** Fortschritt der Bewegung 0…1 (1: fertig) */
  t: number;
  last: ExchangeAction | null;
  count: number;
  simple: boolean;
  /** Reiter auf schmaler Bühne: 0 Tonteilchen, 1 Erklärung */
  tab: number;
}

/** Erläuterung je Aktion (nach dem Satz aus `ACTIONS`) */
const WHY: Record<ExchangeAction, { de: string; en: string }> = {
  acidRain: {
    de: 'Oxonium-Ionen werden am Tonteilchen stärker gehalten als Calcium und Magnesium und verdrängen sie. Die verdrängten Ionen gehen in die Lösung und werden ausgewaschen. Der Boden versauert. Der Regen bringt auch Nitrat- und Sulfat-Ionen mit (aus Salpeter- und Schwefelsäure).',
    en: 'Oxonium ions are held more strongly by the clay particle than calcium and magnesium and displace them. The displaced ions go into the solution and are washed out. The soil acidifies. The rain also brings nitrate and sulfate ions (from nitric and sulfuric acid).',
  },
  rain: {
    de: 'Das Sickerwasser nimmt gelöste Ionen mit, auch Nitrat. Was am Tonteilchen haftet, bleibt vorerst.',
    en: 'Seepage water carries dissolved ions away, nitrate too. What sticks to the clay particle stays for now.',
  },
  lime: {
    de: 'Die neuen Calcium-Ionen verdrängen gebundene Oxonium-Ionen vom Tonteilchen; diese reagieren wieder mit Kalk. Am Ende sitzt mehr Calcium am Tonteilchen, der Boden ist weniger sauer.',
    en: 'The new calcium ions displace bound oxonium ions from the clay particle; these react with lime again. In the end more calcium sits on the clay particle and the soil is less acidic.',
  },
  potash: {
    de: 'Kalium-Ionen binden schwächer als Calcium, verdrängen es aber, weil sie in großer Zahl kommen (Massenwirkung). Chlorid-Ionen werden nicht gebunden und bleiben in der Lösung.',
    en: 'Potassium ions bind more weakly than calcium but displace it because they arrive in large numbers (mass action). Chloride ions are not bound and stay in the solution.',
  },
  ammoniumNitrate: {
    de: 'Ammonium-Ionen werden gebunden. Nitrat-Ionen nicht: Sie bleiben in der Lösung und werden beim nächsten Regen ausgewaschen.',
    en: 'Ammonium ions are bound. Nitrate ions are not: they stay in the solution and are washed out by the next rain.',
  },
  root: {
    de: 'Die Wurzel nimmt Kalium-Ionen auf und gibt dafür Oxonium-Ionen ab. Am Tonteilchen sitzt weniger Kalium, dafür mehr Oxonium; der Boden wird saurer.',
    en: 'The root takes up potassium ions and gives off oxonium ions in return. Less potassium sits on the clay particle, more oxonium instead; the soil becomes more acidic.',
  },
};

interface Pt {
  x: number;
  y: number;
}

interface Geo {
  card: Rect;
  area: Rect;
  r: number;
  plate: Rect;
  topY: number;
  botY: number;
  sol: Rect;
  pipe: Rect;
}

function geometry(_v: View, c: Rect): Geo {
  const area: Rect = { x: c.x + 12, y: c.y + 46, w: c.w - 24, h: c.h - 46 - 10 };
  const plateW = area.w - 16;
  const r = Math.max(10, Math.min(15.5, (plateW / 12) * 0.42));
  const pipeH = Math.max(66, Math.min(110, area.h * 0.28));
  const topY = area.y + r + 12;
  const plate: Rect = { x: area.x + 8, y: topY + r + 3, w: plateW, h: 36 };
  const botY = plate.y + plate.h + r + 13;
  // bei versetzter Unterreihe (schmales Plättchen) reicht diese um 1,1 r tiefer
  const solTop = botY + (plateW / 12 < 2.6 * r ? 2.1 * r : r) + 8;
  const pipe: Rect = { x: area.x, y: area.y + area.h - pipeH, w: area.w, h: pipeH };
  const sol: Rect = { x: area.x, y: solTop, w: area.w, h: Math.max(30, pipe.y - 8 - solTop) };
  return { card: c, area, r, plate, topY, botY, sol, pipe };
}

const SOL_IDS: readonly IonId[] = [...CATIONS, ...ANIONS];

/** gerundete Teilchenzahlen am Tonteilchen und in der Lösung */
const countCache = new WeakMap<ExchangeState, Record<IonId, number>>();

/** Teilchenzahlen am Tonteilchen: abgerundet, dann nach größtem Rest aufgefüllt, bis die Ladungssumme stimmt */
function boundCounts(s: ExchangeState): Record<IonId, number> {
  const hit = countCache.get(s);
  if (hit) return hit;
  const n = {} as Record<IonId, number>;
  const frac = {} as Record<IonId, number>;
  let used = 0;
  let total = 0;
  for (const id of [...CATIONS, ...ANIONS]) {
    const z = Math.abs(IONS[id].charge);
    const exact = s.bound[id] / z;
    n[id] = Math.floor(exact + 1e-9);
    frac[id] = exact - n[id];
    used += n[id] * z;
    total += s.bound[id];
  }
  const target = Math.round(total);
  for (;;) {
    let best: IonId | null = null;
    for (const id of CATIONS) if (frac[id] > 1e-6 && Math.abs(IONS[id].charge) <= target - used && (best === null || frac[id] > frac[best])) best = id;
    if (!best) break;
    n[best]++;
    used += Math.abs(IONS[best].charge);
    frac[best] = 0;
  }
  countCache.set(s, n);
  return n;
}
const boundN = (s: ExchangeState, id: IonId) => boundCounts(s)[id];
const solN = (s: ExchangeState, id: IonId) => particles(id, s.solution[id]);

/** Positionen der gebundenen Teilchen (nach Ionenfolge auf die Plätze verteilt) */
function platePositions(g: Geo, s: ExchangeState): Map<string, Pt> {
  const out = new Map<string, Pt>();
  const p = g.plate.w / 12;
  let u = 0;
  for (const id of CATIONS) {
    const z = Math.abs(IONS[id].charge);
    for (let j = 0; j < boundN(s, id); j++) {
      const c = u + z / 2;
      const top = c < 12;
      const col = top ? c : c - 12;
      out.set(`${id}#${j}`, { x: Math.min(g.plate.x + g.plate.w - g.r, Math.max(g.plate.x + g.r, g.plate.x + col * p)), y: (top ? g.topY : g.botY) + (p < 2.6 * g.r && Math.floor(c) % 2 === 1 ? (top ? -1.1 : 1.1) * g.r : 0) });
      u += z;
    }
  }
  return out;
}

interface SolLayout {
  /** Platz je Teilchen (Schlüssel `Ion#Nummer`) */
  pos: Map<string, Pt>;
  /** Kugelradius in der Lösung (kleiner, wenn es eng wird) */
  r: number;
}

/**
 * Plätze in der Bodenlösung: Raster, in dem jedes Teilchen die freie Zelle
 * nimmt, die seiner festen Wunschstelle am nächsten liegt. So überdecken sich
 * die Kugeln nicht, und vorhandene Teilchen bleiben möglichst an ihrem Platz.
 */
function solLayout(g: Geo, s: ExchangeState): SolLayout {
  const list: { id: IonId; j: number }[] = [];
  const max = Math.max(0, ...SOL_IDS.map((id) => solN(s, id)));
  for (let j = 0; j < max; j++) for (const id of SOL_IDS) if (j < solN(s, id)) list.push({ id, j });
  // unten bleibt ein Streifen für die Beschriftung „Bodenlösung“ frei
  const w = g.sol.w - 8;
  const h = Math.max(20, g.sol.h - 20);
  let cell = 2.6 * g.r;
  while (cell > 12 && Math.floor(w / cell) * Math.floor(h / cell) < list.length) cell -= 1;
  const cols = Math.max(1, Math.floor(w / cell));
  const rows = Math.max(1, Math.floor(h / cell));
  const cw = w / cols;
  const ch = h / rows;
  const r = Math.max(5, Math.min(g.r, (Math.min(cw, ch) - 5) / 2));
  const used = new Array<number>(cols * rows).fill(0);
  const pos = new Map<string, Pt>();
  for (const { id, j } of list) {
    const k = SOL_IDS.indexOf(id) * 23 + j + 1;
    const fx = ((k * 0.7548776662) % 1) * cols - 0.5;
    const fy = ((k * 0.5698402909) % 1) * rows - 0.5;
    let best = 0;
    let bestD = Infinity;
    for (let c = 0; c < used.length; c++) {
      const d = used[c]! * 1e6 + ((c % cols) - fx) ** 2 + (Math.floor(c / cols) - fy) ** 2;
      if (d < bestD) {
        bestD = d;
        best = c;
      }
    }
    used[best]!++;
    // jede zweite Zeile leicht versetzt, damit es nicht wie ein Gitter aussieht
    const row = Math.floor(best / cols);
    const shift = (row % 2 === 0 ? -1 : 1) * Math.max(0, Math.min(cw / 2 - r - 2, cw * 0.16));
    pos.set(`${id}#${j}`, { x: g.sol.x + 4 + ((best % cols) + 0.5) * cw + shift, y: g.sol.y + (row + 0.5) * ch });
  }
  return { pos, r };
}

/** Platz aus dem Raster plus leichtes Treiben */
function solPosition(layout: SolLayout, v: View, id: IonId, j: number): Pt {
  const k = SOL_IDS.indexOf(id) * 23 + j + 1;
  const p = layout.pos.get(`${id}#${j}`) ?? { x: 0, y: 0 };
  const t = v.still ? 0 : v.time;
  return { x: p.x + 1.8 * Math.sin(t * 0.9 + k * 1.7), y: p.y + 1.5 * Math.cos(t * 0.7 + k * 2.3) };
}

const smooth = (t: number): number => {
  const x = Math.max(0, Math.min(1, t));
  return x * x * (3 - 2 * x);
};

interface Item {
  id: IonId;
  x: number;
  y: number;
  alpha: number;
  ring?: boolean;
  /** abweichender Radius (Teilchen in der Lösung) */
  r?: number;
}

/** alle Teilchen zum Zeitpunkt t (0…1) der Bewegung vom Zustand `a` zum Zustand `b` */
function items(g: Geo, v: View, a: ExchangeState | null, b: ExchangeState, t: number): Item[] {
  const out: Item[] = [];
  const plateB = platePositions(g, b);
  const plateA = a ? platePositions(g, a) : plateB;
  const pipeFall = (id: IonId, j: number): Pt => ({ x: g.pipe.x + 24 + ((j * 53 + SOL_IDS.indexOf(id) * 29) % Math.max(40, g.pipe.w - 60)), y: g.pipe.y + 8 });
  const ids: readonly IonId[] = SOL_IDS;
  const solB = solLayout(g, b);
  const solA = a ? solLayout(g, a) : solB;
  const ringOf = (id: IonId) => id === 'NO3';
  const leachedMore = (id: IonId) => (a ? b.leached[id] - a.leached[id] > 1e-6 : false);
  for (const id of ids) {
    const nbA = a ? boundN(a, id) : boundN(b, id);
    const nbB = boundN(b, id);
    const nsA = a ? solN(a, id) : solN(b, id);
    const nsB = solN(b, id);
    // Teilchen am Tonteilchen
    for (let j = 0; j < Math.min(nbA, nbB); j++) {
      const pa = plateA.get(`${id}#${j}`)!;
      const pb = plateB.get(`${id}#${j}`)!;
      const e = smooth(t);
      out.push({ id, x: pa.x + (pb.x - pa.x) * e, y: pa.y + (pb.y - pa.y) * e, alpha: 1 });
    }
    // Lösung
    for (let j = 0; j < Math.min(nsA, nsB); j++) {
      const pa = solPosition(solA, v, id, j);
      const pb = solPosition(solB, v, id, j);
      const e = smooth(t);
      out.push({ id, x: pa.x + (pb.x - pa.x) * e, y: pa.y + (pb.y - pa.y) * e, r: solA.r + (solB.r - solA.r) * e, alpha: 1, ring: ringOf(id) });
    }
    if (!a) continue;
    // verlassen das Tonteilchen
    const gone = Math.max(0, nbA - nbB);
    const fromPlateToSol = Math.min(gone, Math.max(0, nsB - nsA));
    for (let k = 0; k < gone; k++) {
      const pa = plateA.get(`${id}#${nbB + k}`)!;
      const e = smooth((t - 0.04 * k) / (1 - 0.04 * k));
      if (k < fromPlateToSol) {
        const ps = solPosition(solB, v, id, nsA + k);
        out.push({ id, x: pa.x + (ps.x - pa.x) * e, y: pa.y + (ps.y - pa.y) * e, r: g.r + (solB.r - g.r) * e, alpha: 1, ring: ringOf(id) });
      } else out.push({ id, x: pa.x, y: pa.y - 14 * e, alpha: 1 - e });
    }
    // kommen aufs Tonteilchen
    const gain = Math.max(0, nbB - nbA);
    const fromSol = Math.min(gain, Math.max(0, nsA - nsB));
    for (let k = 0; k < gain; k++) {
      const pb = plateB.get(`${id}#${nbA + k}`)!;
      const e = smooth((t - 0.04 * k) / (1 - 0.04 * k));
      if (k < fromSol) {
        const ps = solPosition(solA, v, id, nsA - 1 - k);
        out.push({ id, x: ps.x + (pb.x - ps.x) * e, y: ps.y + (pb.y - ps.y) * e, r: solA.r + (g.r - solA.r) * e, alpha: 1 });
      } else out.push({ id, x: pb.x, y: pb.y - (1 - e) * 14, alpha: e });
    }
    // verlassen die Lösung (ausgewaschen, aufgenommen oder verbraucht)
    const leaveSol = Math.max(0, nsA - nsB) - fromSol;
    for (let k = 0; k < leaveSol; k++) {
      const ps = solPosition(solA, v, id, nsB + k);
      const e = smooth((t - 0.03 * k) / (1 - 0.03 * k));
      if (leachedMore(id)) {
        const pp = pipeFall(id, k);
        out.push({ id, x: ps.x + (pp.x - ps.x) * e, y: ps.y + (pp.y - ps.y) * e, r: solA.r, alpha: 1 - 0.4 * e, ring: ringOf(id) });
      } else out.push({ id, x: ps.x, y: ps.y, r: solA.r, alpha: 1 - e });
    }
    // kommen in die Lösung (Dünger von oben)
    const enterSol = Math.max(0, nsB - nsA) - fromPlateToSol;
    for (let k = 0; k < enterSol; k++) {
      const ps = solPosition(solB, v, id, nsA + fromPlateToSol + k);
      const e = smooth((t - 0.03 * k) / (1 - 0.03 * k));
      out.push({ id, x: ps.x, y: g.area.y + (ps.y - g.area.y) * e, r: solB.r, alpha: e, ring: ringOf(id) });
    }
  }
  return out;
}

export function drawAustauschView(v: View, r: Rect, s: AusViewState): void {
  const pad = 10;
  if (r.w < 560) {
    // schmal: zwei Reiter, jede Karte in voller Höhe
    const y = pad + tabBar(v, { x: pad, y: pad, w: r.w - 2 * pad, h: 0 }, [T(v, 'Tonteilchen', 'Clay particle'), T(v, 'Was passiert', 'What happens')], s.tab) + pad;
    const body: Rect = { x: pad, y, w: r.w - 2 * pad, h: r.h - y - pad };
    if (s.tab === 1) drawSide(v, body, s);
    else drawScene(v, body, s);
    return;
  }
  const sceneRect: Rect = { x: pad, y: pad, w: Math.round((r.w - 3 * pad) * 0.6), h: r.h - 2 * pad };
  const sideRect: Rect = { x: sceneRect.x + sceneRect.w + pad, y: pad, w: r.w - 3 * pad - sceneRect.w, h: r.h - 2 * pad };
  drawScene(v, sceneRect, s);
  drawSide(v, sideRect, s);
}

function drawScene(v: View, c: Rect, s: AusViewState): void {
  const accent = v.th.series[3]!;
  card(v, c, accent);
  cardTitle(v, c, T(v, 'Tonteilchen und Bodenlösung', 'Clay particle and soil solution'), accent, T(v, 'Tonteilchen', 'Clay particle'));
  clipTo(v, c, () => {
    const g = v.g;
    const geo = geometry(v, c);
    // Bodenlösung als getönte Fläche
    g.save();
    roundRect(g, geo.area.x, geo.area.y, geo.area.w, geo.pipe.y - geo.area.y - 4, 10);
    g.fillStyle = withAlpha(waterColor(v), v.th.dark ? 0.35 : 0.55);
    g.fill();
    g.restore();
    // Tonteilchen (Plättchen) mit Minuszeichen
    const pl = geo.plate;
    g.save();
    roundRect(g, pl.x - 4, pl.y, pl.w + 8, pl.h, 8);
    g.fillStyle = mixColor(v.th.series[3]!, v.th.muted, v.th.dark ? 0.6 : 0.45);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.4;
    g.stroke();
    g.restore();
    const p = pl.w / 12;
    for (let i = 0; i < 12; i++) {
      const x = pl.x + (i + 0.5) * p;
      label(v, '−', x, pl.y + 9, { size: 15, weight: 800, align: 'center', color: v.th.series[0] });
      label(v, '−', x, pl.y + pl.h - 9, { size: 15, weight: 800, align: 'center', color: v.th.series[0] });
    }
    label(v, T(v, '24 negative Ladungen', '24 negative charges'), pl.x + pl.w / 2, pl.y + pl.h / 2, { size: 12, weight: 700, align: 'center', color: darkTone(v) });
    label(v, T(v, 'Bodenlösung', 'soil solution'), geo.sol.x + geo.sol.w - 8, geo.sol.y + geo.sol.h - 7, { size: 12, align: 'right', color: v.th.muted, weight: 600, halo: true });
    // Ionen
    const t = s.prev ? s.t : 1;
    const list = items(geo, v, s.prev, s.cur, t);
    // Nitrat zuletzt, damit es oben liegt
    list.sort((a, b) => Number(a.id === 'NO3') - Number(b.id === 'NO3'));
    for (const it of list) drawIon(v, it.id, it.x, it.y, it.r ?? geo.r, { alpha: it.alpha, ring: it.ring });
    drawPipe(v, geo, s);
  });
}

function drawPipe(v: View, geo: Geo, s: AusViewState): void {
  const g = v.g;
  const p = geo.pipe;
  g.save();
  roundRect(g, p.x, p.y, p.w, p.h, 10);
  g.fillStyle = mixColor(v.th.series[0]!, v.th.bg, v.th.dark ? 0.6 : 0.8);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1.4;
  g.stroke();
  g.restore();
  label(v, T(v, '↓ Sickerwasser: ausgewaschen', '↓ seepage water: washed out'), p.x + 10, p.y + 14, { size: 12.5, weight: 700 });
  // Zähler je Ion (Nitrat immer, andere erst, wenn etwas ausgewaschen wurde)
  const order: IonId[] = ['NO3', ...SOL_IDS.filter((i) => i !== 'NO3')];
  let x = p.x + 10;
  let y = p.y + 36;
  const rowH = 24;
  for (const id of order) {
    const n = particles(id, s.cur.leached[id]);
    if (id !== 'NO3' && n <= 0) continue;
    const text = `${formulaText(IONS[id].formula, { state: false })} ${n}`;
    const strong = id === 'NO3';
    const w = measure(v, text, 13, strong ? 800 : 600) + 30;
    if (x + w > p.x + p.w - 6 && x > p.x + 12) {
      x = p.x + 10;
      y += rowH;
    }
    if (y + 10 > p.y + p.h) break;
    g.save();
    roundRect(g, x, y - 11, w, 22, 11);
    g.fillStyle = strong ? withAlpha(v.th.series[1]!, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.06);
    g.fill();
    if (strong) {
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2;
      g.stroke();
    }
    g.fillStyle = ionColor(v, id);
    g.beginPath();
    g.arc(x + 10, y, 5.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    label(v, text, x + 20, y + 0.5, { size: 13, weight: strong ? 800 : 600 });
    x += w + 6;
  }
}

/* ------------------------------------------------------------------ */
/* Seitenkarte                                                         */
/* ------------------------------------------------------------------ */

function drawSide(v: View, c: Rect, s: AusViewState): void {
  const accent = v.th.series[4]!;
  card(v, c, accent);
  let y = cardTitle(v, c, s.last ? T(v, 'Das ist gerade passiert', 'What just happened') : T(v, 'So fängt es an', 'How it starts'), accent, T(v, 'Gerade passiert', 'Just now'));
  clipTo(v, c, () => {
    const x0 = c.x + 14;
    const w = c.w - 28;
    const bottom = c.y + c.h - 10;
    if (s.last) {
      const act = ACTIONS[s.last];
      label(v, loc(v, act.name), x0, y + 6, { size: 15, weight: 700 });
      y += 20;
      const cap = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
      y += paragraph(v, `${cap(loc(v, act.detail))}.`, x0, y, w, { size: 13.5, maxH: Math.max(36, (bottom - y) * 0.3) }) + 4;
      y += paragraph(v, loc(v, WHY[s.last]), x0, y, w, { size: 13.5, maxH: Math.max(40, (bottom - y) * 0.42) }) + 8;
    } else {
      y += paragraph(v, T(v, 'Ein fruchtbarer Ackerboden: Am Tonteilchen sitzt vor allem Calcium. Tippe unten eine Aktion an und beobachte, welche Ionen sich verdrängen.', 'A fertile arable soil: mostly calcium sits on the clay particle. Tap an action below and watch which ions displace each other.'), x0, y, w, { size: 13.5, maxH: Math.max(40, (bottom - y) * 0.45) }) + 8;
    }
    // Belegung der 24 Plätze
    if (bottom - y > 60) y = drawOccupancy(v, { x: x0, y, w, h: bottom - y }, s);
    // vertieft: Bindungsstärke und Austauschgleichung
    if (!s.simple && bottom - y > 40) {
      const order = [...CATIONS].map((id) => formulaText(IONS[id].formula, { state: false })).join(' > ').replace('K⁺ > NH₄⁺', 'K⁺ ≈ NH₄⁺');
      y += paragraph(v, T(v, `Bindungsstärke: ${order}`, `Binding strength: ${order}`), x0, y, w, { size: 12.5, color: v.th.muted, maxH: 36 }) + 4;
      if (bottom - y > 20) {
        y += paragraph(v, T(v, 'Ton–Ca + 2 H₃O⁺ ⇌ Ton–(H₃O)₂ + Ca²⁺', 'Clay–Ca + 2 H₃O⁺ ⇌ Clay–(H₃O)₂ + Ca²⁺'), x0, y, w, { size: 13, weight: 600, color: v.th.series[4], maxH: 36 }) + 6;
      }
    }
    drawProfile(v, { x: x0, y, w, h: bottom - y });
  });
}

/** Balken der 24 Plätze nach Ionen und Zahlen darunter; gibt die neue y-Position zurück */
function drawOccupancy(v: View, r: Rect, s: AusViewState): number {
  const g = v.g;
  const used = CATIONS.reduce((a, id) => a + boundN(s.cur, id) * Math.abs(IONS[id].charge), 0);
  label(v, T(v, `${v.fmt.num(used, 0)} von ${SITES} Plätzen besetzt`, `${v.fmt.num(used, 0)} of ${SITES} sites occupied`), r.x, r.y + 8, { size: 13, weight: 650 });
  const by = r.y + 20;
  const bw = r.w;
  const bh = 20;
  g.save();
  roundRect(g, r.x, by, bw, bh, 5);
  g.fillStyle = withAlpha(v.th.text, 0.07);
  g.fill();
  g.clip();
  let x = r.x;
  for (const id of CATIONS) {
    const sw = (s.cur.bound[id] / SITES) * bw;
    if (sw <= 0.3) continue;
    g.fillStyle = ionColor(v, id);
    g.fillRect(x, by, sw, bh);
    g.fillStyle = withAlpha(darkTone(v), 0.25);
    g.fillRect(x + sw - 1, by, 1, bh);
    x += sw;
  }
  g.restore();
  g.save();
  roundRect(g, r.x, by, bw, bh, 5);
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  // Zahlen: Farbpunkt, Formel, Anzahl der Teilchen (vertieft: Ladungen)
  let cx = r.x;
  let cy = by + bh + 16;
  for (const id of CATIONS) {
    const n = boundN(s.cur, id);
    if (n <= 0) continue;
    const text = `${formulaText(IONS[id].formula, { state: false })} ${n}${s.simple ? '' : ` (${n * Math.abs(IONS[id].charge)} ${T(v, 'Lad.', 'ch.')})`}`;
    const tw = measure(v, text, 13, 600) + 24;
    if (cx + tw > r.x + r.w && cx > r.x) {
      cx = r.x;
      cy += 20;
    }
    if (cy > r.y + r.h - 4) break;
    g.save();
    g.fillStyle = ionColor(v, id);
    g.beginPath();
    g.arc(cx + 6, cy, 5.5, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 1;
    g.stroke();
    g.restore();
    label(v, text, cx + 16, cy + 0.5, { size: 13, weight: 600 });
    cx += tw + 4;
  }
  return cy + 18;
}

/** Foto „Bodenprofil“ als Streifen (zugeschnitten), wenn Platz bleibt; ohne Foto nichts. */
function drawProfile(v: View, r: Rect): void {
  const img = v.image('profil');
  if (!img || img.width <= 0 || r.h < 56 || r.w < 120) return;
  const g = v.g;
  const h = Math.min(r.h, 92, r.w * 0.34);
  const y = r.y + r.h - h;
  const sc = Math.max(r.w / img.width, h / img.height);
  const sw = r.w / sc;
  const sh = h / sc;
  g.save();
  roundRect(g, r.x, y, r.w, h, 8);
  g.clip();
  g.drawImage(img, (img.width - sw) / 2, (img.height - sh) / 2, sw, sh, r.x, y, r.w, h);
  g.restore();
  g.save();
  roundRect(g, r.x, y, r.w, h, 8);
  g.strokeStyle = withAlpha(v.th.text, 0.3);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  label(v, T(v, 'Bodenprofil', 'soil profile'), r.x + 8, y + h - 10, { size: 12, weight: 650, halo: true });
}
