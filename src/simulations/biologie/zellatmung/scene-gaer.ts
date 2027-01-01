/** Ansichten „Ohne Sauerstoff: Gärung“ und „Energie im Vergleich“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, fluidCard, frame, label, measure, paragraph, T, type PanelView } from '../../../sim-core/bio';
import { arrow, C, chain, co2, coin, mitochondrion, photo, plate } from './draw';
import { ATP_KJ, efficiency, GLUCOSE_KJ, pathAtp, PATHS, PER_CARRIER, totalAtp, type Count, type Path } from './model';

export const pathName = (v: PanelView, w: Path): string =>
  ({ atmung: T(v, 'Zellatmung', 'Cellular respiration'), milch: T(v, 'Milchsäuregärung', 'Lactic acid fermentation'), alkohol: T(v, 'alkoholische Gärung', 'Alcoholic fermentation') })[w];

/** Auswahl der drei Wege als Tasten im Bild */
function tabs(v: PanelView, r: Rect, w: Path): void {
  const gap = 6;
  const names = PATHS.map((p) => (r.w < 480 ? { atmung: T(v, 'mit O₂', 'with O₂'), milch: T(v, 'Milchsäure', 'lactic acid'), alkohol: T(v, 'Alkohol', 'alcohol') }[p] : pathName(v, p)));
  const bw = (r.w - 2 * gap) / 3;
  const size = Math.min(...names.map((n) => fit(v, n, 13.5, bw - 14, 650)));
  PATHS.forEach((p, i) => {
    const b: Rect = { x: r.x + i * (bw + gap), y: r.y, w: bw, h: r.h };
    chip(v, b, names[i]!, p === w, v.th.series[0]!, size);
    v.hit(`weg-${p}`, b, pathName(v, p));
  });
}

function plant(v: PanelView, r: Rect, w: Path, recycle: boolean): void {
  const g = v.g;
  const c = C(v);
  const k = Math.min(1, r.w / 430, r.h / 270);
  const cr = 7.5 * k;
  const stuck = !recycle;
  const run = v.still || stuck ? 0.55 : (v.time / 5) % 1;
  const X = (f: number): number => r.x + r.w * f;
  const y1 = r.y + r.h * 0.34;
  const x1 = X(0.13);
  const x2 = X(0.47);
  const x3 = X(0.83);
  const soft = withAlpha(v.th.text, 0.6);
  // Glucose → Pyruvat
  label(v, 'Glucose', x1, y1 + 21 * k, { size: 13.5, weight: 650, align: 'center' });
  chain(v, x1, y1, 6, cr);
  arrow(v, x1 + 44 * k, y1, x2 - 32 * k, y1, soft, 3);
  label(v, T(v, 'Glykolyse', 'Glycolysis'), (x1 + x2) / 2 + 6 * k, y1 - 12 * k, { size: 12.5, align: 'center', color: v.th.muted });
  chain(v, x2, y1 - 9 * k, 3, cr, stuck ? 0.35 : 1);
  chain(v, x2, y1 + 9 * k, 3, cr, stuck ? 0.35 : 1);
  label(v, T(v, '2 Pyruvat', '2 pyruvate'), x2, y1 + 29 * k, { size: 13, weight: 600, align: 'center' });
  const show = !v.hide;
  if (show && !stuck) {
    coin(v, (x1 + x2) / 2 - 8 * k, y1 - 42 * k, 14 * k, 'ATP', c.atp);
    coin(v, (x1 + x2) / 2 + 23 * k, y1 - 42 * k, 14 * k, 'ATP', c.atp);
  }
  // zweiter Teil
  arrow(v, x2 + 30 * k, y1, x3 - (w === 'atmung' ? 54 : 34) * k, y1, stuck ? withAlpha(soft, 0.2) : soft, 3);
  if (w === 'atmung') {
    mitochondrion(v, { x: x3 - 50 * k, y: y1 - 27 * k, w: 100 * k, h: 54 * k }, 4);
    label(v, '6 CO₂ + 6 H₂O', x3, y1 + 42 * k, { size: 12.5, weight: 650, align: 'center' });
    label(v, '+ 6 O₂', x3, y1 - 40 * k, { size: 13, weight: 700, align: 'center', color: c.o2 });
  } else {
    const n = w === 'milch' ? 3 : 2;
    chain(v, x3, y1 - 9 * k, n, cr, stuck ? 0.25 : 1);
    chain(v, x3, y1 + 9 * k, n, cr, stuck ? 0.25 : 1);
    const name = w === 'milch' ? T(v, '2 Milchsäure', '2 lactic acid') : T(v, '2 Ethanol', '2 ethanol');
    label(v, name, x3, y1 + 29 * k, { size: 13, weight: 600, align: 'center' });
    if (w === 'alkohol' && !stuck)
      for (let i = 0; i < 2; i++) {
        const u = v.still ? 0.5 + i * 0.3 : (run + i * 0.5) % 1;
        co2(v, (x2 + x3) / 2 + (i * 22 - 8) * k, y1 - (10 + u * 46) * k, 5.5 * k, 1 - u * 0.5);
      }
  }
  // Kreislauf NAD⁺ / NADH
  const ly = r.y + r.h * 0.95;
  const lx = (x1 + x2) / 2 + 6 * k;
  const rx = (x2 + x3) / 2;
  const col = c.nadh;
  g.save();
  g.lineWidth = 3;
  g.strokeStyle = withAlpha(col, 0.8);
  g.beginPath();
  g.moveTo(lx + 10 * k, y1 + 8 * k);
  g.bezierCurveTo(lx + 20 * k, ly - 16 * k, rx - 20 * k, ly - 16 * k, rx - 10 * k, y1 + 8 * k);
  g.stroke();
  if (stuck) g.setLineDash([5, 6]);
  g.strokeStyle = withAlpha(col, stuck ? 0.25 : 0.8);
  g.beginPath();
  g.moveTo(rx + 8 * k, y1 + 8 * k);
  g.bezierCurveTo(rx + 16 * k, ly + 26 * k, lx - 16 * k, ly + 26 * k, lx - 8 * k, y1 + 8 * k);
  g.stroke();
  g.restore();
  const bez = (t: number, a: number, b: number, d: number, e: number): number => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * d + t ** 3 * e;
  const u = Math.min(1, run * 2);
  const q = Math.max(0, run * 2 - 1);
  const top: [number, number] = [bez(u, lx + 10 * k, lx + 20 * k, rx - 20 * k, rx - 10 * k), bez(u, y1 + 8 * k, ly - 16 * k, ly - 16 * k, y1 + 8 * k)];
  const back: [number, number] = [bez(q, rx + 8 * k, rx + 16 * k, lx - 16 * k, lx - 8 * k), bez(q, y1 + 8 * k, ly + 26 * k, ly + 26 * k, y1 + 8 * k)];
  if (stuck) {
    for (let i = 0; i < 2; i++) coin(v, (lx + rx) / 2 + (i * 54 - 27) * k, 0.75 * ly + 0.25 * y1 - 34 * k, 19 * k, 'NADH', col);
    label(v, T(v, 'Alles NAD⁺ ist zu NADH geworden', 'All NAD⁺ has become NADH'), (lx + rx) / 2, r.y + r.h - 16, { size: 13, weight: 650, align: 'center' });
  } else {
    if (run < 0.5) coin(v, top[0], top[1], 19 * k, 'NADH', col);
    else coin(v, back[0], back[1], 19 * k, 'NAD⁺', col, 0.75);
    label(v, T(v, 'NAD⁺ zurück', 'NAD⁺ back'), (lx + rx) / 2, 0.75 * (ly + 26 * k) + 0.25 * (y1 + 8 * k) + 17 * k, { size: 13, weight: 700, align: 'center' });
  }
}

const tale = (v: PanelView, w: Path, recycle: boolean): string => {
  if (!recycle)
    return T(v, 'Die Glykolyse braucht NAD⁺. Wird es nicht zurückgebildet, ist es nach kurzer Zeit verbraucht. Dann steht auch die Glykolyse still, und es entsteht gar kein ATP mehr.', 'Glycolysis needs NAD⁺. If it is not regenerated, it is used up after a short time. Then glycolysis stops as well and no more ATP is made at all.');
  return {
    atmung: T(v, 'Mit Sauerstoff wird das Pyruvat im Mitochondrium vollständig abgebaut. Das NADH gibt seine Elektronen an die Atmungskette ab und wird wieder zu NAD⁺.', 'With oxygen, pyruvate is broken down completely in the mitochondrion. NADH passes its electrons to the respiratory chain and becomes NAD⁺ again.'),
    milch: T(v, 'Pyruvat nimmt die Elektronen vom NADH auf und wird zu Milchsäure (in der Zelle: Lactat). Das tun Milchsäurebakterien in Joghurt und Sauerkraut, und auch unsere Muskeln bei einem Sprint.', 'Pyruvate takes the electrons from NADH and becomes lactic acid (in the cell: lactate). Lactic acid bacteria in yoghurt and sauerkraut do this, and so do our muscles in a sprint.'),
    alkohol: T(v, 'Hefe spaltet aus Pyruvat CO₂ ab. Der Rest nimmt die Elektronen vom NADH auf und wird zu Ethanol. Das CO₂ lockert den Brotteig, der Alkohol verdampft beim Backen größtenteils.', 'Yeast splits CO₂ from pyruvate. The rest takes the electrons from NADH and becomes ethanol. The CO₂ makes bread dough rise; most of the alcohol evaporates during baking.'),
  }[w];
};

export function drawFermentation(v: PanelView, r: Rect, w: Path, recycle: boolean, count: Count): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const tabH = 34;
  tabs(v, { x: f.pad, y: f.pad, w: W, h: tabH }, w);
  const y = f.pad + tabH + f.gap;
  const H = r.h - y - f.pad;
  const a: Rect = { x: f.pad, y, w: f.narrow ? W : W * 0.63, h: f.narrow ? Math.min(W * 0.72, H * 0.52) : H };
  const b: Rect = f.narrow ? { x: f.pad, y: a.y + a.h + f.gap, w: W, h: H - a.h - f.gap } : { x: a.x + a.w + f.gap, y, w: W - a.w - f.gap, h: H };
  fluidCard(v, a, () => plant(v, a, w, recycle));
  const acc = v.th.series[4]!;
  card(v, b, acc);
  const t = cardTitle(v, b, pathName(v, w).replace(/^a(?=lk)/, 'A'), acc);
  const key = { atmung: '', milch: 'milk', alkohol: 'bread' }[w];
  const pic = key && recycle && b.h > 170 ? Math.min(92, b.h * 0.3, b.w * 0.36) : 0;
  const atpH = 38;
  const x = b.x + 14;
  const bw = b.w - 28;
  const textW = f.narrow && pic ? bw - pic - 8 : bw;
  paragraph(v, tale(v, w, recycle), x, t + 2, textW, { size: 14, maxH: b.y + b.h - t - atpH - 18 - (f.narrow ? 0 : pic) });
  if (pic) photo(v, key, f.narrow ? { x: b.x + b.w - pic - 12, y: t + 4, w: pic, h: pic } : { x: b.x + b.w - pic - 14, y: b.y + b.h - atpH - pic - 16, w: pic, h: pic });
  const n = recycle ? pathAtp(w, count) : 0;
  const line = v.hide ? T(v, 'ATP je Glucose: ?', 'ATP per glucose: ?') : T(v, `${v.fmt.num(n, 0)} ATP je Glucose`, `${v.fmt.num(n, 0)} ATP per glucose`);
  plate(v, { x, y: b.y + b.h - atpH - 12, w: bw, h: atpH }, line, C(v).atp, fit(v, line, 15, bw - 16, 650), true);
}

/* ---------- Energie im Vergleich ---------- */

export function drawBalance(v: PanelView, r: Rect, count: Count): void {
  const g = v.g;
  const c = C(v);
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const a: Rect = { x: f.pad, y: f.pad, w: f.narrow ? W : W * 0.6, h: f.narrow ? H * 0.5 : H };
  const b: Rect = f.narrow ? { x: f.pad, y: a.y + a.h + f.gap, w: W, h: H - a.h - f.gap } : { x: a.x + a.w + f.gap, y: f.pad, w: W - a.w - f.gap, h: H };
  card(v, a, c.atp);
  let y = cardTitle(v, a, T(v, 'So viel ATP liefert eine Glucose', 'ATP from one glucose'), c.atp);
  const x = a.x + 16;
  const w = a.w - 32;
  const big = totalAtp(count);
  const per = f.narrow ? 13 : 10;
  const rowsBig = Math.ceil(38 / per);
  const avail = a.y + a.h - y - 12 - 2 * (f.narrow ? 30 : 44) - 3 * 22;
  const cr = Math.min(w / per / 2.15, avail / rowsBig / 2.15, 17);
  for (const p of PATHS) {
    const n = p === 'atmung' ? big : 2;
    const name = pathName(v, p);
    label(v, name.charAt(0).toUpperCase() + name.slice(1), x, y + 9, { size: 13.5, weight: 650 });
    label(v, v.hide ? '? ATP' : `${n} ATP`, x + w, y + 9, { size: 14, weight: 750, align: 'right' });
    y += 22;
    const slots = v.hide ? 0 : n;
    for (let i = 0; i < slots; i++) coin(v, x + cr + (i % per) * cr * 2.15, y + cr + Math.floor(i / per) * cr * 2.15, cr, cr < 12 ? '' : 'ATP', c.atp); // kleine Kreise ohne Schrift, die Zahl steht darüber
    if (v.hide) label(v, '?', x + 10, y + 14, { size: 24, weight: 750, color: v.th.series[4] });
    y += p === 'atmung' ? rowsBig * cr * 2.15 + 8 : Math.max(cr * 2.15, 20) + 8;
  }

  const acc = v.th.series[0]!;
  card(v, b, acc);
  let yb = cardTitle(v, b, T(v, 'Wohin geht die Energie?', 'Where does the energy go?'), acc);
  const bx = b.x + 14;
  const bw = b.w - 28;
  const barH = f.narrow ? 20 : 26;
  const bars = [
    [T(v, 'Zellatmung', 'Respiration'), efficiency(big)],
    [T(v, 'Gärung', 'Fermentation'), efficiency(2)],
  ] as const;
  for (const [name, e] of bars) {
    label(v, name, bx, yb + 9, { size: 13 });
    const pc = v.hide ? '?' : T(v, `${v.fmt.num(e * 100, e < 0.1 ? 1 : 0)} % in ATP`, `${v.fmt.num(e * 100, e < 0.1 ? 1 : 0)} % in ATP`);
    label(v, pc, bx + bw, yb + 9, { size: 13, weight: 700, align: 'right' });
    yb += 19;
    roundRect(g, bx, yb, bw, barH, 7);
    g.fillStyle = withAlpha(name === bars[0][0] ? v.th.series[1]! : v.th.muted, v.th.dark ? 0.35 : 0.22);
    g.fill();
    const rest = name === bars[0][0] ? T(v, 'Wärme', 'heat') : T(v, 'bleibt in Milchsäure oder Ethanol', 'stays in lactic acid or ethanol');
    const len = v.hide ? 0 : e * bw;
    if (len > 2) {
      roundRect(g, bx, yb, Math.max(5, len), barH, Math.min(7, len / 2));
      g.fillStyle = c.atp;
      g.fill();
    }
    label(v, rest, bx + len + 10, yb + barH / 2, { size: fit(v, rest, 12.5, bw - len - 16) });
    yb += barH + 12;
  }
  const s = PER_CARRIER[count];
  const n = (k: number) => v.fmt.num(k, 1);
  const calc = `10 NADH · ${n(s.nadh)} + 2 FADH₂ · ${n(s.fadh2)} + 4 = ${big}`;
  const text = v.hide
    ? T(v, 'Wie viele Glucosemoleküle braucht eine gärende Zelle für ebenso viel ATP wie eine atmende? Rechne.', 'How many glucose molecules does a fermenting cell need for as much ATP as a respiring one? Calculate.')
    : count === 'alt'
      ? T(v, `Ältere Bücher rechnen mit runden Werten: ${calc} ATP. Neuere Messungen ergeben weniger, weil auch der Transport Protonen kostet.`, `Older books use round values: ${calc} ATP. Newer measurements give less, because transport also uses up protons.`)
      : T(v, `Für ebenso viel ATP muss eine gärende Zelle ${v.fmt.num(big / 2, 0)}-mal so viel Glucose abbauen. Rechnung: ${calc} ATP. Je nach Zelle sind es 30 bis 32.`, `For as much ATP a fermenting cell has to break down ${v.fmt.num(big / 2, 0)} times as much glucose. Calculation: ${calc} ATP. Depending on the cell it is 30 to 32.`);
  const note = T(v, `1 mol Glucose: ${GLUCOSE_KJ} kJ, 1 mol ATP: ${n(ATP_KJ)} kJ`, `1 mol glucose: ${GLUCOSE_KJ} kJ, 1 mol ATP: ${n(ATP_KJ)} kJ`);
  paragraph(v, text, bx, yb + 2, bw, { size: 14, maxH: b.y + b.h - yb - 34 });
  if (measure(v, note, 12) < bw + 30) label(v, note, bx, b.y + b.h - 15, { size: fit(v, note, 12, bw), color: v.th.muted });
}
