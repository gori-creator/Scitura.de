/** Obst einkaufen: Zwei Einkäufe vergleichen, bis nur noch eine Sorte übrig ist (Additionsverfahren mit Gegenständen). */
import { drawImageDimmed, withAlpha, type Rect } from '../../../sim-core';
import { cost, plan, SHOPPING, type Bag } from './steps';
import { cards, label, line, measure, roundBox, split, type Card, type View } from '../../../sim-core/math-view';

export interface FruitImages {
  apple?: HTMLImageElement;
  banana?: HTMLImageElement;
}

export const SHOP_STEPS = 4;

export const euro = (v: View, cent: number): string => (v.lang === 'en' ? `€${(cent / 100).toFixed(2)}` : `${(cent / 100).toFixed(2).replace('.', ',')} €`);

/** Ausschnitt der freigestellten Fotos ohne leeren Rand. */
const CROP = { apple: [22, 8, 339, 367], banana: [8, 99, 367, 185] } as const;

function fruit(v: View, img: HTMLImageElement | undefined, kind: 'apple' | 'banana', x: number, y: number, s: number, alpha: number): void {
  const g = v.g;
  g.save();
  g.globalAlpha = alpha;
  const [cx, cy, cw, ch] = CROP[kind];
  const k = s / Math.max(cw, ch);
  const w = cw * k;
  const h = ch * k;
  if (img) {
    g.beginPath();
    g.rect(x - w / 2, y - h / 2, w, h);
    g.clip();
    drawImageDimmed(g, img, v.th.dark ? 0.88 : 1, x - w / 2 - cx * k, y - h / 2 - cy * k, img.naturalWidth * k, img.naturalHeight * k);
  } else if (kind === 'apple') {
    g.fillStyle = '#d0202a';
    g.beginPath();
    g.ellipse(x, y + s * 0.04, s * 0.42, s * 0.42, 0, 0, Math.PI * 2);
    g.fill();
    line(v, x, y - s * 0.3, x + s * 0.06, y - s * 0.46, '#6b4423', 3);
  } else {
    g.strokeStyle = '#f2c41d';
    g.lineWidth = s * 0.2;
    g.lineCap = 'round';
    g.beginPath();
    g.arc(x, y - s * 0.4, s * 0.52, Math.PI * 0.22, Math.PI * 0.78);
    g.stroke();
  }
  g.restore();
}

/** Preisschild mit Loch. */
function priceTag(v: View, r: Rect, s: string): void {
  const g = v.g;
  const c = r.y + r.h / 2;
  g.save();
  g.fillStyle = '#ffd84a';
  g.strokeStyle = '#b98d00';
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(r.x, c);
  g.lineTo(r.x + 12, r.y);
  g.lineTo(r.x + r.w, r.y);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.lineTo(r.x + 12, r.y + r.h);
  g.closePath();
  g.fill();
  g.stroke();
  g.fillStyle = v.th.bg;
  g.beginPath();
  g.arc(r.x + 12, c, 3, 0, Math.PI * 2);
  g.fill();
  g.restore();
  label(v, s, r.x + 12 + (r.w - 12) / 2 + 2, c + 0.5, r.w - 24, { size: 16, weight: 800, align: 'center', color: '#2b2200' });
}

/** Eine Reihe Obst mit Preisschild; `faded` Stücke je Sorte sind durchgestrichen. */
export function fruitRow(v: View, r: Rect, name: string, b: Bag, price: string, images: FruitImages, faded: Bag = { apples: 0, bananas: 0 }, accent?: string): void {
  const { th } = v;
  roundBox(v, r, withAlpha(accent ?? th.text, accent ? 0.1 : 0.045), withAlpha(accent ?? th.text, accent ? 0.5 : 0.14), 12);
  const pw = Math.max(74, measure(v, price, 16, 800) + 30);
  const ph = Math.min(32, r.h * 0.5);
  priceTag(v, { x: r.x + r.w - pw - 8, y: r.y + (r.h - ph) / 2, w: pw, h: ph }, price);
  const nw = measure(v, name, 15, 800) + 18;
  label(v, name, r.x + 10, r.y + r.h / 2, nw, { size: 15, weight: 800 });
  const x0 = r.x + nw + 4;
  const room = r.w - pw - nw - 24;
  const n = b.apples + b.bananas;
  if (!n) return;
  // Viel Obst liegt in zwei Reihen
  const one = Math.min(r.h * 0.74, 84, (room / n) * 1.15);
  const per = Math.ceil(n / 2);
  const two = Math.min(r.h * 0.44, 84, (room / per) * 1.15);
  const double = two > one * 1.1;
  const size = double ? two : one;
  const cols = double ? per : n;
  const step = Math.min(size * 1.08, room / cols);
  for (let i = 0; i < n; i++) {
    const apple = i < b.apples;
    const out = apple ? i >= b.apples - faded.apples : i - b.apples >= b.bananas - faded.bananas;
    const inRow = double && i >= per ? n - per : cols;
    const col = double ? i % per : i;
    const x = x0 + (room - step * inRow) / 2 + step * (col + 0.5);
    const y = r.y + r.h * (double ? (i < per ? 0.28 : 0.73) : 0.5);
    const s = apple ? size * 0.9 : size;
    fruit(v, apple ? images.apple : images.banana, apple ? 'apple' : 'banana', x, y, s, out ? 0.28 : 1);
    if (out) line(v, x - s * 0.36, y + s * 0.34, x + s * 0.36, y - s * 0.34, th.series[1]!, 3);
  }
}

export function drawShop(v: View, W: number, H: number, s: { no: number; step: number; secret: boolean; images: FruitImages }): void {
  const { th, say, compact } = v;
  const { scene, side } = split(W, H, 0.58, 0.52);
  const shop = SHOPPING[s.no - 1] ?? SHOPPING[0]!;
  const pl = plan(shop);
  const k = s.step >= 2 ? pl.k : 1;
  const one = { apples: shop.one.apples * k, bananas: shop.one.bananas * k };
  const c1 = cost(one, shop);
  const c2 = cost(shop.two, shop);
  const diff = Math.abs(c1 - c2);
  const both = { apples: Math.min(one.apples, shop.two.apples), bananas: Math.min(one.bananas, shop.two.bananas) };
  const gone = s.step >= 3 ? both : { apples: 0, bananas: 0 };
  const box = { x: scene.x + 8, y: scene.y + 8, w: scene.w - 16, h: scene.h - 16 };
  const gap = 10;
  const rowH = Math.min(118, (box.h - 2 * gap) / 3);
  const y0 = box.y + Math.max(0, (box.h - 3 * rowH - 2 * gap) / 2);
  const row = (i: number): Rect => ({ x: box.x, y: y0 + i * (rowH + gap), w: box.w, h: rowH });
  const dotSign = v.lang === 'en' ? '×' : '·';
  fruitRow(v, row(0), k > 1 ? `${k} ${dotSign} I` : 'I', one, euro(v, c1), s.images, gone);
  fruitRow(v, row(1), 'II', shop.two, euro(v, c2), s.images, gone);
  const green = th.series[2]!;
  const r3 = row(2);
  if (s.step < 3) {
    roundBox(v, r3, withAlpha(th.text, 0.025), withAlpha(th.text, 0.12), 12);
    label(v, say('Was kostet ein Apfel, was eine Banane?', 'What does an apple cost, what a banana?'), r3.x + r3.w / 2, r3.y + r3.h / 2, r3.w - 20, { size: compact ? 14 : 16, weight: 650, align: 'center', color: th.muted });
  } else if (pl.useless) {
    roundBox(v, r3, withAlpha(th.series[1]!, 0.1), withAlpha(th.series[1]!, 0.5), 12);
    label(v, say('Es bleibt nichts übrig: 0 = 0', 'Nothing is left: 0 = 0'), r3.x + r3.w / 2, r3.y + r3.h / 2, r3.w - 20, { size: compact ? 15 : 17, weight: 750, align: 'center' });
  } else fruitRow(v, r3, '=', pl.rest, s.secret ? '?' : euro(v, diff), s.images, undefined, green);

  // Rechnung
  const first = pl.gone === 'bananas' ? 'apple' : 'banana';
  const count = pl.rest.apples + pl.rest.bananas;
  const nameOf = (f: 'apple' | 'banana', many: boolean) => (f === 'apple' ? (many ? say('Äpfel', 'apples') : say('Apfel', 'apple')) : many ? say('Bananen', 'bananas') : say('Banane', 'banana'));
  const eq = (b: Bag, c: number) => `${b.apples === 1 ? '' : b.apples}x + ${b.bananas === 1 ? '' : b.bananas}y = ${v.fmt.fixed(c / 100, 2)}`;
  const hide = (t: string) => (s.secret ? '?' : t);
  const left = pl.gone;
  const number = both[left];
  const list: Card[] = [
    {
      title: say('Als Gleichungen (x: Apfel, y: Banane, in €)', 'As equations (x: apple, y: banana, in €)'),
      accent: th.series[0]!,
      rows: [{ text: `${k > 1 ? `${k} ${dotSign} I` : 'I'}: ${eq(one, c1)}`, bold: true }, { text: `II: ${eq(shop.two, c2)}`, bold: true }],
    },
  ];
  const big = pl.big === 1 ? (k > 1 ? `${k} ${dotSign} I − II` : 'I − II') : k > 1 ? `II − ${k} ${dotSign} I` : 'II − I';
  if (s.step === 1)
    list.push({
      title: say('Schritt 1: Ansehen', 'Step 1: Look'),
      accent: green,
      rows: [{ text: say('Jede Sorte hat ihren festen Preis. Eine Tüte allein verrät die Einzelpreise nicht.', 'Each kind has its fixed price. One bag alone does not tell the single prices.') }],
    });
  else if (s.step === 2)
    list.push({
      title: say('Schritt 2: Gleich viele machen', 'Step 2: Make the numbers equal'),
      accent: green,
      rows: [
        { text: k > 1 ? say(`Nimm Einkauf I ${k}-mal. Dann sind in beiden Reihen gleich viele ${nameOf(left === 'apples' ? 'apple' : 'banana', true)}.`, `Take purchase I ${k} times. Then both rows have equally many ${nameOf(left === 'apples' ? 'apple' : 'banana', true)}.`) : say(`In beiden Reihen sind schon gleich viele ${nameOf(left === 'apples' ? 'apple' : 'banana', true)}.`, `Both rows already have equally many ${nameOf(left === 'apples' ? 'apple' : 'banana', true)}.`) },
      ],
    });
  else if (pl.useless)
    list.push({
      title: say('Keine eindeutige Lösung', 'No unique solution'),
      accent: th.series[1]!,
      rows: [{ text: `${big}: 0 = 0`, big: true }, { text: say('Einkauf II ist das Doppelte von I und verrät nichts Neues. Viele Preise passen: unendlich viele Lösungen.', 'Purchase II is twice purchase I and tells nothing new. Many prices fit: infinitely many solutions.') }],
    });
  else {
    const single = first === 'apple' ? shop.apple : shop.banana;
    const sym = first === 'apple' ? 'x' : 'y';
    const other = first === 'apple' ? 'banana' : 'apple';
    list.push({
      title: say('Schritt 3: Unterschied ansehen', 'Step 3: Look at the difference'),
      accent: green,
      rows: [
        { text: say(`Was gleich ist, streichen: ${number} ${nameOf(left === 'apples' ? 'apple' : 'banana', number > 1)}${both[left === 'apples' ? 'bananas' : 'apples'] ? ` und ${both[left === 'apples' ? 'bananas' : 'apples']} ${nameOf(first, both[left === 'apples' ? 'bananas' : 'apples'] > 1)}` : ''}.`, `Cross out what is equal: ${number} ${nameOf(left === 'apples' ? 'apple' : 'banana', number > 1)}${both[left === 'apples' ? 'bananas' : 'apples'] ? ` and ${both[left === 'apples' ? 'bananas' : 'apples']} ${nameOf(first, both[left === 'apples' ? 'bananas' : 'apples'] > 1)}` : ''}.`), optional: true },
        { text: `${big}: ${count === 1 ? '' : count}${sym} = ${hide(v.fmt.fixed(diff / 100, 2))}`, bold: true },
        ...(count > 1 ? [{ text: `${sym} = ${hide(v.fmt.fixed(single / 100, 2))}`, bold: true }] : []),
      ],
    });
    if (s.step >= 4) {
      const osym = other === 'apple' ? 'x' : 'y';
      const fixed = (first === 'apple' ? shop.one.apples : shop.one.bananas) * single;
      const m = other === 'apple' ? shop.one.apples : shop.one.bananas;
      list.push({
        title: say('Schritt 4: In I einsetzen', 'Step 4: Substitute into I'),
        accent: th.series[3]!,
        rows: [
          { text: `${v.fmt.fixed(fixed / 100, 2)} + ${m === 1 ? '' : m}${osym} = ${v.fmt.fixed(cost(shop.one, shop) / 100, 2)}`.replace(/^[\d.,]+/, (q) => hide(q)) },
          { text: say(`Apfel ${hide(euro(v, shop.apple))}, Banane ${hide(euro(v, shop.banana))}`, `apple ${hide(euro(v, shop.apple))}, banana ${hide(euro(v, shop.banana))}`), big: true, color: th.series[3]! },
          ...(s.secret ? [] : [{ text: `${say('Probe', 'Check')} II: ${shop.two.apples} · ${v.fmt.fixed(shop.apple / 100, 2)} + ${shop.two.bananas} · ${v.fmt.fixed(shop.banana / 100, 2)} = ${v.fmt.fixed(c2 / 100, 2)} ✓`, muted: true, optional: true }]),
        ],
      });
    }
  }
  cards(v, side, list);
}
