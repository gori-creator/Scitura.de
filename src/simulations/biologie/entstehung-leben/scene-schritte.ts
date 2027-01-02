/** Ansicht „Schritte zur Zelle“: Ort wählen, Karten in eine denkbare Reihenfolge legen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, cover, frame, label, loc, paragraph, photo, split, wrap, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { TAU, atom, badge, ball, centered, paper, rnd, tag, vesicle } from './draw';
import { CARDS, OFFER, parseOrder, PLACES, plausible, SHOWN, type Card, type Place } from './model';
import { CARD, CARD_TEXT, PLACE, PLACE_TEXT } from './names';

function scene(v: PanelView, m: Rect, place: Place): void {
  const g = v.g;
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 11);
  g.clip();
  const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  if (place === 'teich') {
    sky.addColorStop(0, v.th.dark ? '#33283a' : '#c9d6e8');
    sky.addColorStop(1, v.th.dark ? '#6a3f33' : '#f6d9b4');
  } else if (place === 'tiefsee') {
    sky.addColorStop(0, '#0a1c33');
    sky.addColorStop(1, '#04070f');
  } else {
    sky.addColorStop(0, '#0b1024');
    sky.addColorStop(1, '#1d2545');
  }
  g.fillStyle = sky;
  g.fillRect(m.x, m.y, m.w, m.h);
  if (place === 'teich') {
    const ground = m.y + m.h * 0.62;
    const box: Rect = { x: m.x - m.w * 0.06, y: m.y + m.h * 0.06, w: m.w * 0.72, h: ground - m.y - m.h * 0.04 };
    if (!photo(v, 'vulkankegel', box)) {
      g.fillStyle = '#5a4a48';
      g.beginPath();
      g.moveTo(box.x + box.w * 0.08, ground);
      g.lineTo(box.x + box.w * 0.42, box.y + box.h * 0.2);
      g.lineTo(box.x + box.w * 0.58, box.y + box.h * 0.2);
      g.lineTo(box.x + box.w * 0.92, ground);
      g.fill();
    }
    const soil = g.createLinearGradient(0, ground, 0, m.y + m.h);
    soil.addColorStop(0, v.th.dark ? '#4e3d30' : '#a98c68');
    soil.addColorStop(1, v.th.dark ? '#2b221c' : '#73593f');
    g.fillStyle = soil;
    g.fillRect(m.x, ground, m.w, m.y + m.h - ground);
    for (let i = 0; i < 26; i++) ball(v, m.x + rnd(i) * m.w, ground + 8 + rnd(i + 9) * (m.y + m.h - ground - 10), 2 + 4 * rnd(i + 3), v.th.dark ? '#6d5a4b' : '#c2ab8c');
    // Tümpel mit trockenem Rand
    const cx = m.x + m.w * 0.36;
    const cy = ground + (m.y + m.h - ground) * 0.5;
    const ry = (m.y + m.h - ground) * 0.34;
    for (const [s, col] of [[1.18, v.th.dark ? '#8a7866' : '#e6d6bb'], [1, '']] as const) {
      g.beginPath();
      g.ellipse(cx, cy, m.w * 0.27 * s, ry * s, 0, 0, TAU);
      if (col) g.fillStyle = col;
      else {
        const water = g.createLinearGradient(0, cy - ry, 0, cy + ry);
        water.addColorStop(0, v.th.dark ? '#2f6f86' : '#8fd0e0');
        water.addColorStop(1, v.th.dark ? '#163d4f' : '#3f93ab');
        g.fillStyle = water;
      }
      g.fill();
    }
    g.strokeStyle = withAlpha('#ffffff', 0.6);
    g.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      g.beginPath();
      g.ellipse(cx - m.w * 0.09 + i * m.w * 0.08, cy - ry * 0.3 + i * ry * 0.3, m.w * 0.05, 2.5, 0, Math.PI, TAU);
      g.stroke();
    }
  } else if (place === 'tiefsee') {
    if (!cover(v, 'schwarzer-raucher', m)) {
      g.fillStyle = '#4a4038';
      g.beginPath();
      g.moveTo(m.x + m.w * 0.2, m.y + m.h);
      g.lineTo(m.x + m.w * 0.38, m.y + m.h * 0.34);
      g.lineTo(m.x + m.w * 0.46, m.y + m.h * 0.34);
      g.lineTo(m.x + m.w * 0.64, m.y + m.h);
      g.fill();
      for (let i = 0; i < 16; i++) ball(v, m.x + m.w * (0.42 + 0.14 * (rnd(i) - 0.5) + i * 0.012), m.y + m.h * (0.32 - i * 0.02), 5 + i, '#5b5f6a');
    }
  } else {
    for (let i = 0; i < 60; i++) {
      g.fillStyle = withAlpha('#ffffff', 0.3 + 0.6 * rnd(i + 4));
      g.fillRect(m.x + rnd(i) * m.w, m.y + rnd(i + 30) * m.h, 1.6, 1.6);
    }
    const s = Math.min(m.w * 0.62, m.h * 0.75);
    const box: Rect = { x: m.x + m.w * 0.04, y: m.y + m.h * 0.08, w: s, h: s };
    const trail = g.createLinearGradient(box.x + s * 0.5, box.y + s * 0.5, m.x + m.w, m.y + m.h);
    trail.addColorStop(0, withAlpha('#ff9b45', 0.55));
    trail.addColorStop(1, withAlpha('#ff9b45', 0));
    g.strokeStyle = trail;
    g.lineWidth = s * 0.5;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(box.x + s * 0.5, box.y + s * 0.5);
    g.lineTo(m.x + m.w, m.y + m.h * 0.98);
    g.stroke();
    if (!photo(v, 'meteorit', box)) {
      g.beginPath();
      for (let i = 0; i < 11; i++) {
        const a = (i / 11) * TAU;
        const rr = s * (0.34 + 0.1 * rnd(i));
        g.lineTo(box.x + s / 2 + Math.cos(a) * rr, box.y + s / 2 + Math.sin(a) * rr);
      }
      g.closePath();
      g.fillStyle = '#5c544e';
      g.fill();
    }
  }
  g.restore();
}

/** Kugel-Stab-Modell: Atome [Element, x, y] und Bindungen */
function model(v: PanelView, x: number, y: number, s: number, atoms: readonly (readonly ['C' | 'H' | 'O' | 'N', number, number])[], bonds: readonly (readonly [number, number])[]): void {
  const g = v.g;
  g.strokeStyle = v.th.dark ? '#a6b0bf' : '#6b7482';
  g.lineWidth = s * 0.16;
  g.beginPath();
  for (const [a, b] of bonds) {
    g.moveTo(x + atoms[a]![1] * s, y + atoms[a]![2] * s);
    g.lineTo(x + atoms[b]![1] * s, y + atoms[b]![2] * s);
  }
  g.stroke();
  for (const [e, ax, ay] of atoms) ball(v, x + ax * s, y + ay * s, s * (e === 'H' ? 0.25 : 0.4), atom(v, e));
}

/** die Zeichnung einer Karte im Quadrat um den Lupenkreis */
function draw(v: PanelView, box: Rect, c: Card): void {
  const g = v.g;
  const R = box.w / 2;
  const cx = box.x + R;
  const cy = box.y + R;
  const u = R / 100;
  const name = (de: string, en: string, x: number, y: number) => tag(v, T(v, de, en), cx + x * u, cy + y * u, box, Math.max(11, Math.min(13, 12.5 * u)));
  if (c === 1) {
    // Glycin
    model(v, cx - 32 * u, cy - 50 * u, 19 * u, [['N', -1.5, 0.2], ['C', -0.4, -0.3], ['C', 0.8, 0.2], ['O', 0.9, 1.4], ['O', 1.9, -0.6], ['H', -2.2, -0.5], ['H', -1.9, 1.1], ['H', -0.4, -1.5], ['H', -0.5, 0.9], ['H', 2.7, -0.2]], [[0, 1], [1, 2], [2, 3], [2, 4], [0, 5], [0, 6], [1, 7], [1, 8], [4, 9]]);
    name('Aminosäure', 'amino acid', -30, 0);
    // Base: Adenin ohne Wasserstoff; die NH₂-Gruppe sitzt an einem C
    model(v, cx + 44 * u, cy + 6 * u, 13 * u, [['N', -1.2, -0.7], ['C', -1.2, 0.7], ['N', 0, 1.4], ['C', 1.2, 0.7], ['C', 1.2, -0.7], ['C', 0, -1.4], ['N', 2.55, -1.1], ['C', 3.3, 0], ['N', 2.55, 1.1], ['N', 0, -2.75]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0], [4, 6], [6, 7], [7, 8], [8, 3], [5, 9]]);
    name('Base', 'base', 70, -30);
    // Fettsäure
    const chain: (readonly ['C' | 'O', number, number])[] = Array.from({ length: 9 }, (_, i) => ['C', i * 0.95, i % 2 ? -0.5 : 0.1] as const);
    chain.push(['O', 8.3, -1.2], ['O', 8.5, 0.9]);
    model(v, cx - 66 * u, cy + 62 * u, 13 * u, chain, [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 6], [6, 7], [7, 8], [8, 9], [8, 10]]);
    name('Fettsäure', 'fatty acid', -20, 82);
  } else if (c === 2) {
    // Aminosäurekette
    const col = [v.th.series[0]!, v.th.series[2]!, v.th.series[3]!, v.th.series[4]!, v.th.series[5]!];
    let prev: [number, number] | null = null;
    for (let i = 0; i < 9; i++) {
      const p: [number, number] = [cx + (-72 + i * 18) * u, cy + (-42 + 17 * Math.sin(i * 1.15)) * u];
      if (prev) {
        g.strokeStyle = v.th.muted;
        g.lineWidth = 4 * u;
        g.beginPath();
        g.moveTo(...prev);
        g.lineTo(...p);
        g.stroke();
      }
      prev = p;
    }
    for (let i = 0; i < 9; i++) ball(v, cx + (-72 + i * 18) * u, cy + (-42 + 17 * Math.sin(i * 1.15)) * u, 10.5 * u, col[(i * 3) % 5]!);
    name('Peptid', 'peptide', 0, -10);
    strand(v, cx, cy + 36 * u, u, 9);
    name('RNA-Stück', 'piece of RNA', 0, 74);
  } else if (c === 3) {
    vesicle(v, cx - 3 * u, cy - 6 * u, 74 * u);
    strand(v, cx - 3 * u, cy - 4 * u, u * 0.55, 7);
    for (let i = 0; i < 12; i++) ball(v, cx + (rnd(i) - 0.5) * 70 * u, cy + (rnd(i + 7) - 0.6) * 60 * u, 3.4 * u, v.th.series[i % 2 ? 2 : 3]!);
    name('Doppelschicht', 'double layer', 0, 80);
  } else {
    strand(v, cx, cy - 26 * u, u, 10);
    strand(v, cx, cy + 30 * u, u, 6, true);
    name('Vorlage (RNA)', 'template (RNA)', 0, -62);
    name('Kopie entsteht', 'copy forming', -14, 66);
    centered(v, '?', cx + 62 * u, cy + 30 * u, 40, 30 * u, { color: v.th.series[3], weight: 800 });
  }
}

/** RNA-Strang: Rückgrat mit Basen; `copy` mit Basen nach oben (Gegenstrang) */
function strand(v: PanelView, cx: number, cy: number, u: number, n: number, copy = false): void {
  const g = v.g;
  const full = copy ? 10 : n;
  const x = (i: number) => cx + (-76 + (i * 152) / (full - 1)) * u;
  const dir = copy ? -1 : 1;
  const col = [v.th.series[1]!, v.th.series[2]!, v.th.series[0]!, v.th.series[3]!];
  const base = (i: number) => (copy ? col[[1, 0, 3, 2][(i * 3) % 4]!]! : col[(i * 3) % 4]!);
  for (let i = 0; i < n; i++) {
    roundRect(g, x(i) - 4.5 * u, cy - (dir < 0 ? 22 * u : 0), 9 * u, 22 * u, 4 * u);
    g.fillStyle = base(i);
    g.fill();
  }
  g.strokeStyle = mixColor(v.th.series[4]!, paper(v), 0.1);
  g.lineWidth = 7 * u;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x(0) - 5 * u, cy);
  g.lineTo(x(n - 1) + 5 * u, cy);
  g.stroke();
  for (let i = 0; i < n; i++) ball(v, x(i), cy, 5.5 * u, v.th.series[4]!);
}

export function drawSteps(v: PanelView, r: Rect, place: Place, k: Card, order: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.52, 0.47);
  const laid = parseOrder(order);

  card(v, p, v.th.series[0]);
  const y0 = cardTitle(v, p, `${T(v, 'Ort', 'Place')}: ${loc(v, PLACE[place])}`, v.th.series[0]);
  const note = loc(v, PLACE_TEXT[place]);
  const size = f.narrow ? 12.5 : 13.5;
  const nh = Math.min(f.narrow ? 64 : 92, paragraph(v, note, 0, 0, p.w - 28, { size, draw: false }));
  const m: Rect = { x: p.x + 10, y: y0, w: p.w - 20, h: p.y + p.h - y0 - nh - 16 };
  scene(v, m, place);
  const rad = Math.min(m.h * 0.48, m.w * 0.34);
  const lx = m.x + m.w - rad - 6;
  const ly = m.y + m.h - rad - 6;
  zoomCircle(v, lx, ly, rad, (box) => draw(v, box, k));
  tag(v, `${T(v, 'Lupe', 'close-up')}: ${loc(v, CARD[k])}`, m.x + 60, m.y + 16, m);
  tag(v, T(v, 'nicht maßstäblich', 'not to scale'), m.x + 60, m.y + m.h - 14, { x: m.x, y: m.y, w: m.w - 2 * rad - 8, h: m.h });
  paragraph(v, note, p.x + 14, m.y + m.h + 8, p.w - 28, { size, maxH: nh + 4 });

  card(v, q);
  const x = q.x + 12;
  const w = q.w - 24;
  let top = q.y + 10;
  const cw3 = (w - 12) / 3;
  PLACES.forEach((id, i) => {
    const z: Rect = { x: x + i * (cw3 + 6), y: top, w: cw3, h: 30 };
    const text = loc(v, PLACE[id]);
    chip(v, z, text, id === place, v.th.series[0]!, 13);
    v.hit(`ort-${id}`, z, text);
  });
  top += 38;
  const cols = f.narrow ? 2 : 1;
  const ch = f.narrow ? 48 : 46;
  const cw = (w - (cols - 1) * 6) / cols;
  OFFER.forEach((c, i) => {
    const z: Rect = { x: x + (i % cols) * (cw + 6), y: top + Math.floor(i / cols) * (ch + 5), w: cw, h: ch };
    const pos = laid.indexOf(c);
    const on = c === k;
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = on ? withAlpha(v.th.series[0]!, v.th.dark ? 0.26 : 0.12) : withAlpha(v.th.text, 0.035);
    g.fill();
    g.strokeStyle = on ? v.th.series[0]! : withAlpha(v.th.text, 0.18);
    g.lineWidth = on ? 2.2 : 1.1;
    g.stroke();
    const ny = f.narrow ? z.y + 14 : z.y + ch / 2;
    g.beginPath();
    g.arc(z.x + 16, ny, 10.5, 0, TAU);
    g.fillStyle = pos >= 0 ? v.th.series[0]! : 'transparent';
    g.fill();
    g.strokeStyle = pos >= 0 ? v.th.series[0]! : v.th.muted;
    g.setLineDash(pos >= 0 ? [] : [3, 3]);
    g.stroke();
    g.setLineDash([]);
    if (pos >= 0) label(v, String(pos + 1), z.x + 16, ny + 0.5, { size: 13, weight: 750, align: 'center', color: paper(v) });
    label(v, loc(v, CARD[c]), z.x + 32, ny + 0.5, { size: 14, weight: 650 });
    const mark = v.hide ? null : SHOWN[c] ? 'shown' : 'open';
    const text = v.hide ? T(v, 'Marke verdeckt', 'mark hidden') : SHOWN[c] ? T(v, f.narrow ? 'im Labor gezeigt' : 'im Labor gezeigt', 'shown in the lab') : T(v, 'offen', 'open');
    const bw = badge(v, mark, text, 0, 0, false);
    badge(v, mark, text, f.narrow ? z.x + 8 : z.x + z.w - bw - 8, f.narrow ? z.y + 25 : z.y + ch / 2 - 10);
    v.hit(`karte-${c}`, z, `${loc(v, CARD[c])}${pos >= 0 ? `, ${T(v, 'Platz', 'place')} ${pos + 1}` : ''}`);
  });
  top += Math.ceil(4 / cols) * (ch + 5) + 4;

  const full = laid.length === CARDS.length;
  const status = !full
    ? T(v, `Tippe die Karten in einer denkbaren Reihenfolge an (${laid.length} von 4).`, `Tap the cards in a conceivable order (${laid.length} of 4).`)
    : v.hide
      ? T(v, 'Begründe deine Reihenfolge: Was braucht was?', 'Give reasons for your order: what needs what?')
      : plausible(laid)
        ? T(v, 'Denkbar. Eine Hypothese: Die echte Reihenfolge kennt niemand.', 'Conceivable. A hypothesis: nobody knows the real order.')
        : laid.indexOf(1) !== 0
          ? T(v, 'Ketten, Bläschen und Vererbung brauchen zuerst Bausteine.', 'Chains, vesicles and heredity need building blocks first.')
          : T(v, 'Vererbung braucht Ketten, die Information tragen.', 'Heredity needs chains that carry information.');
  const sh = wrap(v, status, w - 12, 12.5, 600).length * 16 + 12;
  const sy = q.y + q.h - sh - 8;
  const col = !full ? v.th.muted : v.hide || plausible(laid) ? v.th.series[0]! : v.th.series[3]!;
  roundRect(g, x, sy, w, sh, 9);
  g.fillStyle = withAlpha(col, 0.12);
  g.fill();
  paragraph(v, status, x + 6, sy + 6, w - 12, { size: 12.5, weight: 600, lineHeight: 16 });

  if (sy - top > 20) {
    const text = v.hide ? T(v, 'Was davon ist im Labor gezeigt, was ist offen?', 'Which of this has been shown in the lab, which is open?') : `${loc(v, CARD_TEXT[k].shown)} ${loc(v, CARD_TEXT[k].open)}`;
    paragraph(v, text, x, top, w, { size: 13, maxH: sy - top - 6 });
  }
}
