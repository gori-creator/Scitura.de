/** Ansichten „Ausbreitung“, „DNA vergleichen“ und „Kultur“. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chart, chip, curve, frame, label, lineIcon, legend, loc, meter, paragraph, photo, split, veil, type BiText, type PanelView } from '../../../sim-core/bio';
import { BERINGIA, LAND } from './map';
import { byGenes, byLearning, ARRIVAL, CULTURE, DIFF, halfGenes, halfLearning, PAIRS, progress, reached, ROUTES, type CultureId, type Land, type Pair } from './model';

export const LAND_NAMES: Record<Land, BiText> = { afrika: L('Afrika', 'Africa'), asien: L('Asien', 'Asia'), australien: L('Australien', 'Australia'), europa: L('Europa', 'Europe'), amerika: L('Amerika', 'America'), neuseeland: L('Neuseeland', 'New Zealand') };

/** Zeitleiste mit gestauchter Skala: 300 Tausend Jahre links, heute rechts */
const SQ = Math.sqrt(300);
export const toU = (ka: number): number => 1 - Math.sqrt(ka) / SQ;
export const fromU = (u: number): number => ((1 - u) * SQ) ** 2;

export function drawSpread(v: PanelView, r: Rect, ka: number, set: (ka: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const a: Rect = { x: r.x + f.pad, y: r.y + f.pad, w: W, h: f.narrow ? Math.min(r.h * 0.5, W * 0.56 + 96) : r.h - 2 * f.pad - 92 };
  const acc = v.th.series[3]!;
  card(v, a, acc);
  const years = ka < 1 ? T(v, `vor ${v.fmt.num(Math.round(ka * 1000), 0)} Jahren`, `${v.fmt.num(Math.round(ka * 1000), 0)} years ago`) : T(v, `vor ${v.fmt.num(Math.round(ka), 0)} 000 Jahren`, `${v.fmt.num(Math.round(ka), 0)},000 years ago`);
  const when = ka < 0.05 ? T(v, 'Heute', 'Today') : years.charAt(0).toUpperCase() + years.slice(1);
  const y0 = cardTitle(v, a, T(v, `Homo sapiens ${ka < 0.05 ? 'heute' : years}`, `Homo sapiens ${ka < 0.05 ? 'today' : years}`), acc, when);
  const m: Rect = { x: a.x + 8, y: y0 + 2, w: a.w - 16, h: a.y + a.h - y0 - 50 };
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 10);
  g.clip();
  const sea = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  sea.addColorStop(0, v.th.dark ? '#14283c' : '#d6ebf7');
  sea.addColorStop(1, v.th.dark ? '#0f2030' : '#bcdcef');
  g.fillStyle = sea;
  g.fillRect(m.x, m.y, m.w, m.h);
  const k = Math.min(m.w / 348, m.h / 136);
  const ox = m.x + (m.w - 348 * k) / 2;
  const oy = m.y + (m.h - 136 * k) / 2;
  const P = (lon: number, lat: number): [number, number] => [ox + (lon + 20) * k, oy + (80 - lat) * k];
  const poly = (p: readonly number[]) => {
    g.beginPath();
    for (let i = 0; i < p.length; i += 2) g.lineTo(...P(p[i]!, p[i + 1]!));
    g.closePath();
  };
  const land = v.th.dark ? '#4a5b47' : '#cfd9b0';
  g.lineJoin = 'round';
  // Landbrücke, solange viel Wasser als Eis gebunden war
  if (ka < 35 && ka > 11) {
    poly(BERINGIA);
    g.fillStyle = mixColor(land, v.th.dark ? '#14283c' : '#d6ebf7', 0.35);
    g.fill();
  }
  for (const p of LAND) {
    poly(p);
    g.fillStyle = land;
    g.fill();
    g.strokeStyle = v.th.dark ? '#71856c' : '#8fa072';
    g.lineWidth = 1;
    g.stroke();
  }
  // Wege
  if (!v.hide)
    for (const q of ROUTES) {
      const u = progress(q, ka);
      if (u <= 0) continue;
      const pts: [number, number][] = [];
      const n = 60;
      const at = (t: number): [number, number] => {
        const s = t * (q.pts.length - 1);
        const i = Math.min(q.pts.length - 2, Math.floor(s));
        const e = s - i;
        const c = (j: 0 | 1) => {
          const z = (d: number) => q.pts[Math.max(0, Math.min(q.pts.length - 1, i + d))]![j];
          return 0.5 * (2 * z(0) + (z(1) - z(-1)) * e + (2 * z(-1) - 5 * z(0) + 4 * z(1) - z(2)) * e * e + (3 * z(0) - z(-1) - 3 * z(1) + z(2)) * e ** 3);
        };
        return P(c(0), c(1));
      };
      for (let i = 0; i <= n; i++) pts.push(at((i / n) * u));
      for (const [col, w] of [[v.th.dark ? '#0f1620' : '#ffffff', 5.5], [acc, 3]] as const) {
        g.beginPath();
        for (const pt of pts) g.lineTo(...pt);
        g.strokeStyle = col;
        g.lineWidth = w;
        g.lineCap = 'round';
        g.stroke();
      }
      const e = pts[n]!;
      const d = pts[n - 4]!;
      const w = Math.atan2(e[1] - d[1], e[0] - d[0]);
      g.beginPath();
      g.moveTo(e[0] + Math.cos(w) * 8, e[1] + Math.sin(w) * 8);
      g.lineTo(e[0] + Math.cos(w + 2.3) * 7, e[1] + Math.sin(w + 2.3) * 7);
      g.lineTo(e[0] + Math.cos(w - 2.3) * 7, e[1] + Math.sin(w - 2.3) * 7);
      g.closePath();
      g.fillStyle = acc;
      g.fill();
    }
  g.restore();
  // Zeitleiste
  const x0 = a.x + 22;
  const x1 = a.x + a.w - 22;
  const yy = a.y + a.h - 30;
  const X = (q: number) => x0 + toU(q) * (x1 - x0);
  roundRect(g, x0, yy - 3, x1 - x0, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.14);
  g.fill();
  roundRect(g, x0, yy - 3, Math.max(5, X(ka) - x0), 6, 3);
  g.fillStyle = acc;
  g.fill();
  for (const q of f.narrow ? [300, 100, 50, 15, 0] : [300, 200, 100, 50, 20, 5, 0]) label(v, q === 0 ? T(v, 'heute', 'today') : q === 300 ? T(v, '300 Tsd.', '300 k') : String(q), X(q), yy + 19, { size: 12, align: q === 300 ? 'left' : q === 0 ? 'right' : 'center', color: v.th.muted });
  g.beginPath();
  g.arc(X(ka), yy, 9, 0, Math.PI * 2);
  g.fillStyle = acc;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('ka', { x: x0 - 12, y: yy - 18, w: x1 - x0 + 24, h: 46 }, (q) => {
    const z = fromU(Math.max(0, Math.min(1, (q - x0) / (x1 - x0))));
    set(z < 2 ? Math.round(z * 20) / 20 : Math.round(z));
  });

  const b: Rect = { x: a.x, y: a.y + a.h + f.gap, w: W, h: r.y + r.h - f.pad - a.y - a.h - f.gap };
  card(v, b);
  const got = reached(ka);
  const names = v.hide ? '?' : got.map((l) => loc(v, LAND_NAMES[l])).join(', ');
  const h = paragraph(v, T(v, `Schon bewohnt: ${names}`, `Already inhabited: ${names}`), b.x + 14, b.y + 12, b.w - 28, { size: 14, weight: 650, maxH: f.narrow ? 60 : 22 });
  const text = v.hide
    ? T(v, 'In welcher Reihenfolge erreichte Homo sapiens die Erdteile? Vermute und begründe.', 'In which order did Homo sapiens reach the continents? Guess and give reasons.')
    : ka > 75
      ? T(v, 'Homo sapiens entstand in Afrika. Frühe Gruppen kamen schon bis in den Nahen Osten, blieben aber nicht dauerhaft.', 'Homo sapiens emerged in Africa. Early groups already reached the Middle East but did not stay for good.')
      : ka > 30
        ? T(v, 'Kleine Gruppen zogen in vielen Generationen weiter. Nach Australien brauchten sie Boote oder Flöße. In Europa trafen sie auf Neandertaler.', 'Small groups moved on over many generations. To reach Australia they needed boats or rafts. In Europe they met Neanderthals.')
        : ka > 11
          ? T(v, 'In der Eiszeit lag der Meeresspiegel viel tiefer. Zwischen Asien und Amerika war Land.', 'In the ice age the sea level was much lower. There was land between Asia and America.')
          : T(v, 'Zuletzt erreichten Menschen mit Booten die Inseln im Pazifik. Alle heutigen Menschen haben gemeinsame Vorfahren in Afrika.', 'Last of all people reached the Pacific islands by boat. All people today share ancestors in Africa.');
  const th = paragraph(v, text, b.x + 14, b.y + 12 + h + 6, b.w - 28, { size: 14, maxH: b.h - h - 24 });
  if (!f.narrow) return;
  // am Handy ist Platz für die Liste der ersten Nachweise
  const all = Object.keys(ARRIVAL) as Land[];
  const y1 = b.y + 12 + h + 6 + th + 12;
  const rh = Math.min(30, (b.y + b.h - 8 - y1) / all.length);
  if (rh < 18) return;
  // verdeckt nach dem Alphabet, sonst verrät die Liste die Reihenfolge
  [...all].sort((i, j) => (v.hide ? loc(v, LAND_NAMES[i]).localeCompare(loc(v, LAND_NAMES[j])) : ARRIVAL[j] - ARRIVAL[i])).forEach((l, i) => {
    const y = y1 + (i + 0.5) * rh;
    const on = !v.hide && got.includes(l);
    const n = ARRIVAL[l] < 1 ? v.fmt.num(ARRIVAL[l] * 1000, 0) : T(v, `${v.fmt.num(ARRIVAL[l], 0)} 000`, `${v.fmt.num(ARRIVAL[l], 0)},000`);
    g.beginPath();
    g.arc(b.x + 21, y, 5.5, 0, Math.PI * 2);
    g.fillStyle = on ? acc : withAlpha(v.th.text, 0.2);
    g.fill();
    label(v, loc(v, LAND_NAMES[l]), b.x + 36, y, { size: 13.5, weight: on ? 700 : 500 });
    label(v, v.hide ? '?' : T(v, `vor etwa ${n} Jahren`, `about ${n} years ago`), b.x + b.w - 14, y, { size: 13, align: 'right', color: v.th.muted });
  });
}

/* ---------- DNA ---------- */

export const PAIR_NAMES: Record<Pair, BiText> = {
  nachbarn: L('zwei Menschen aus einem Ort', 'two people from one town'),
  kontinente: L('zwei Menschen von verschiedenen Kontinenten', 'two people from different continents'),
  neandertaler: L('Mensch und Neandertaler', 'human and Neanderthal'),
  schimpanse: L('Mensch und Schimpanse', 'human and chimpanzee'),
};
const PAIR_SHORT: Record<Pair, BiText> = { nachbarn: L('gleicher Ort', 'same town'), kontinente: L('andere Kontinente', 'other continents'), neandertaler: L('Neandertaler', 'Neanderthal'), schimpanse: L('Schimpanse', 'chimpanzee') };
const PAIR_TEXT: Record<Pair, BiText> = {
  nachbarn: L('Selbst Nachbarn unterscheiden sich. Der größte Teil der Unterschiede zwischen Menschen liegt innerhalb jeder Gruppe.', 'Even neighbours differ. Most of the differences between people are found within every group.'),
  kontinente: L('Gerundet ist der Unterschied genauso klein. Menschen lassen sich biologisch nicht in Rassen einteilen. Die Übergänge sind fließend.', 'Rounded, the difference is just as small. People cannot be divided into biological races. The transitions are gradual.'),
  neandertaler: L('Neandertaler und Homo sapiens hatten gemeinsame Kinder. Viele heutige Menschen tragen 1 bis 2 % Neandertaler-DNA.', 'Neanderthals and Homo sapiens had children together. Many people today carry 1 to 2 % Neanderthal DNA.'),
  schimpanse: L('Wir stammen nicht vom Schimpansen ab. Beide haben gemeinsame Vorfahren, die vor etwa 6 bis 7 Millionen Jahren lebten.', 'We do not descend from chimpanzees. Both share ancestors that lived about 6 to 7 million years ago.'),
};

export function drawDna(v: PanelView, r: Rect, pair: Pair): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.46);
  const n = DIFF[pair];
  const warm = v.th.series[3]!;
  const acc = v.th.series[1]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, v.hide ? T(v, '1000 Bausteine: ? verschieden', '1000 building blocks: ? different') : T(v, `1000 Bausteine: etwa ${n} verschieden`, `1000 building blocks: about ${n} different`), acc);
  const m: Rect = { x: a.x + 12, y: y0 + 4, w: a.w - 24, h: a.y + a.h - y0 - 14 };
  const cols = m.w > m.h * 1.2 ? 40 : 32;
  const rows = Math.ceil(1000 / cols);
  const c = Math.min(m.w / cols, m.h / rows);
  const ox = m.x + (m.w - c * cols) / 2;
  const oy = m.y + (m.h - c * rows) / 2;
  const rnd = seededRandom(11);
  const base = ['#4b8fd6', '#58a56a', '#d2a23c', '#a877c9'];
  for (let i = 0; i < 1000; i++) {
    const x = ox + (i % cols) * c;
    const y = oy + Math.floor(i / cols) * c;
    g.fillStyle = withAlpha(base[Math.floor(rnd() * 4)]!, v.th.dark ? 0.5 : 0.38);
    g.fillRect(x + c * 0.08, y + c * 0.08, c * 0.84, c * 0.84);
    // Unterschiede gleichmäßig verteilt
    if (!v.hide && Array.from({ length: n }, (_, j) => Math.floor(((j + 0.5) / n) * 1000 + ((j * 7) % 19) - 9)).includes(i)) {
      roundRect(g, x - c * 0.3, y - c * 0.3, c * 1.6, c * 1.6, 3);
      g.fillStyle = warm;
      g.fill();
      g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
      g.lineWidth = 2;
      g.stroke();
    }
  }
  card(v, b, warm);
  const y1 = cardTitle(v, b, T(v, 'Wen vergleichen?', 'Compare whom?'), warm);
  const cw = (b.w - 36) / 2;
  PAIRS.forEach((p, i) => {
    const q: Rect = { x: b.x + 14 + (i % 2) * (cw + 8), y: y1 + 2 + Math.floor(i / 2) * 40, w: cw, h: 33 };
    chip(v, q, loc(v, PAIR_SHORT[p]), p === pair, warm, 13);
    v.hit(`paar-${p}`, q, loc(v, PAIR_NAMES[p]));
  });
  let y = y1 + 90;
  const big = loc(v, PAIR_NAMES[pair]);
  y += paragraph(v, big.charAt(0).toUpperCase() + big.slice(1), b.x + 14, y, b.w - 28, { size: 14.5, weight: 700, maxH: 42 }) + 8;
  meter(v, b.x + 14, y, b.w - 28, T(v, 'gleiche Bausteine', 'same building blocks'), `${v.fmt.num(100 - n / 10, 1)} %`, v.hide ? null : 1 - n / 1000, v.th.series[2]!);
  y += 42;
  paragraph(v, v.hide ? T(v, 'Schätze: Wie viele von 1000 Bausteinen sind verschieden?', 'Guess: how many of 1000 building blocks differ?') : loc(v, PAIR_TEXT[pair]), b.x + 14, y, b.w - 28, { size: 14, maxH: b.y + b.h - y - (f.narrow ? 6 : 42) });
  if (!f.narrow) paragraph(v, T(v, 'Gerundet, nur ausgetauschte einzelne Bausteine.', 'Rounded, only single exchanged building blocks.'), b.x + 14, b.y + b.h - 38, b.w - 28, { size: 12.5, color: v.th.muted, maxH: 34 });
}

/* ---------- Kultur ---------- */

export const C_NAMES: Record<CultureId, BiText> = {
  stein: L('erste Steinwerkzeuge', 'first stone tools'),
  faustkeil: L('Faustkeil', 'hand axe'),
  feuer: L('Feuer regelmäßig genutzt', 'fire in regular use'),
  speer: L('Speere (Schöningen)', 'spears (Schöningen)'),
  kunst: L('Höhlenbilder mit Tieren', 'cave paintings of animals'),
  acker: L('Ackerbau', 'farming'),
  schrift: L('Schrift', 'writing'),
  druck: L('Buchdruck in Europa', 'book printing in Europe'),
  netz: L('World Wide Web', 'World Wide Web'),
};

export function drawCulture(v: PanelView, r: Rect, s: number, k: number): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.44, 0.48);
  const acc = v.th.series[4]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'Erfindungen folgen immer schneller', 'Inventions follow ever faster'), acc, T(v, 'Immer schneller', 'Ever faster'));
  const row = (a.y + a.h - y0 - 12) / CULTURE.length;
  // Fotos auf der Zeitleiste, wenn die Zeilen hoch genug sind; sonst Punkte
  const pic = Math.min(row - 4, 46);
  const big = pic >= 28;
  const lx = a.x + (big ? 16 + pic / 2 : 26);
  const tx = lx + (big ? pic / 2 + 10 : 16);
  g.strokeStyle = withAlpha(acc, 0.5);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(lx, y0 + row / 2);
  g.lineTo(lx, y0 + row * (CULTURE.length - 0.5));
  g.stroke();
  CULTURE.forEach((c, i) => {
    const y = y0 + (i + 0.5) * row;
    const shown = big && v.image(c.id) !== null;
    g.beginPath();
    g.arc(lx, y, shown ? pic / 2 : 6, 0, Math.PI * 2);
    g.fillStyle = shown ? (v.th.dark ? '#2a3644' : '#ffffff') : acc;
    g.fill();
    g.strokeStyle = shown ? acc : v.th.dark ? '#0f1620' : '#ffffff';
    g.lineWidth = 2;
    g.stroke();
    if (shown) photo(v, c.id, { x: lx - pic * 0.33, y: y - pic * 0.33, w: pic * 0.66, h: pic * 0.66 });
    const t = v.hide ? '?' : c.ago >= 1e6 ? T(v, `${v.fmt.num(c.ago / 1e6, 1)} Mio. Jahre`, `${v.fmt.num(c.ago / 1e6, 1)} million years`) : c.ago >= 10000 ? T(v, `${v.fmt.num(c.ago / 1000, 1)} Tsd. Jahre`, `${v.fmt.num(c.ago, 0)} years`) : T(v, `${v.fmt.num(c.ago, 0)} Jahre`, `${v.fmt.num(c.ago, 0)} years`);
    // mit Fotos stehen Name und Zeit untereinander, sonst nebeneinander
    label(v, loc(v, C_NAMES[c.id]), tx, big ? y - 9 : y, { size: 13.5, weight: 600 });
    if (big) label(v, t, tx, y + 10, { size: 13, color: v.th.muted });
    else label(v, t, a.x + a.w - 14, y, { size: 13, align: 'right', color: v.th.muted });
  });

  const cg = v.th.series[2]!;
  const cl = v.th.series[3]!;
  const items = [
    { text: T(v, 'vererbt (Gene)', 'inherited (genes)'), icon: lineIcon(v, cg) },
    { text: T(v, 'gelernt (Kultur)', 'learned (culture)'), icon: lineIcon(v, cl) },
  ];
  const lh = legend(v, items, b.x + 14, 0, b.w - 28, false);
  const th = f.narrow ? 64 : 74;
  const ax = chart(v, b, {
    title: T(v, 'Wie schnell verbreitet sich Neues?', 'How fast does something new spread?'),
    short: T(v, 'Wie schnell geht es?', 'How fast does it go?'),
    accent: cg,
    x1: 4000,
    y1: 100,
    xTicks: [0, 1000, 2000, 3000, 4000],
    yTicks: [0, 50, 100],
    xLabel: T(v, 'Jahre', 'years'),
    yLabel: T(v, 'Anteil der Menschen in %', 'share of people in %'),
    extraBottom: th,
    extraTop: lh,
  });
  legend(v, items, b.x + 14, b.y + 38, b.w - 28);
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere beide Kurven', 'Sketch both curves'));
  else {
    curve(v, ax, 4000, (x) => byGenes(x, s) * 100, cg, { fill: true });
    curve(v, ax, 4000, (x) => byLearning(x, k) * 100, cl);
  }
  const text = v.hide
    ? T(v, 'Warum kann Gelerntes schneller um die Welt gehen als Vererbtes?', 'Why can something learned travel faster than something inherited?')
    : T(v, `Bei der Hälfte angekommen: Gene nach ${v.fmt.num(Math.round(halfGenes(s) / 10) * 10, 0)} Jahren, Wissen nach ${v.fmt.num(Math.round(halfLearning(k)), 0)} Jahren. Gene gehen nur an eigene Kinder, Wissen an alle.`, `Reached half: genes after ${v.fmt.num(Math.round(halfGenes(s) / 10) * 10, 0)} years, knowledge after ${v.fmt.num(Math.round(halfLearning(k)), 0)} years. Genes only pass to one’s own children, knowledge to everyone.`);
  // Text in den freien Streifen zwischen Achsenzahlen und Achsentitel
  paragraph(v, text, b.x + 14, ax.bottom + 26, b.w - 28 - (f.narrow ? 0 : 44), { size: 13.5, maxH: th - 4 });
}
