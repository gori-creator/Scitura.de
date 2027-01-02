/** Ansichten „Ganze Sätze“ (Genommutation) und „Mutation oder Modifikation?“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, fit, frame, label, loc, paragraph, plate, veil, type BiText, type PanelView, L } from '../../../sim-core/bio';
import { chipGrid, chips } from './common';
import { arm, art, hydrangea, landscape, rabbit, scaleBar } from './draw';
import { balancedShare, chromosomes, GENOMES, PLANTS, type Plant } from './model';
import { PLANT } from './names';

/* ---------- Ganze Sätze ---------- */

/** kleines Chromosomenstäbchen */
function rod(v: PanelView, x: number, y: number, w: number, h: number, color: string): void {
  const g = v.g;
  g.save();
  roundRect(g, x - w / 2, y - h / 2, w, h, w / 2);
  g.fillStyle = color;
  g.fill();
  g.fillStyle = withAlpha('#ffffff', 0.35);
  roundRect(g, x - w * 0.28, y - h * 0.4, w * 0.22, h * 0.8, w * 0.11);
  g.fill();
  g.restore();
}

export function drawGenome(v: PanelView, r: Rect, bsp: Plant, form: 'wild' | 'kultur'): void {
  const g = v.g;
  const f = frame(r);
  const acc = v.th.series[2]!;
  const G = GENOMES[bsp];
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  chips(v, { x, y: r.y + f.pad, w: W, h: 32 }, PLANTS.map((p) => [p, PLANT[p].title] as const), bsp, 'bsp', acc, 14);
  const top = r.y + f.pad + 32 + f.gap;
  const meiH = f.narrow ? 176 : 132;
  const h = r.y + r.h - f.pad - meiH - f.gap - top;
  const cw = (W - f.gap) / 2;
  const imgH = Math.min(h * 0.4, 130);
  // beide Früchte im selben Maßstab: die Gartenfrucht füllt die Höhe
  const px = Math.min(imgH / (bsp === 'banane' ? G.cm[1] / 1.3 : G.cm[1]), (cw - 20) / (G.cm[1] * (bsp === 'banane' ? 0.8 : 0.85)));
  const boxH = (cm: number) => (cm * px) / (bsp === 'banane' ? 1.3 : 1);
  (['wild', 'kultur'] as const).forEach((which, i) => {
    const box: Rect = { x: x + i * (cw + f.gap), y: top, w: cw, h };
    const on = which === form;
    card(v, box, on ? acc : undefined);
    const name = loc(v, PLANT[bsp][which]);
    const title = name.charAt(0).toUpperCase() + name.slice(1);
    label(v, title, box.x + box.w / 2, box.y + 18, { size: fit(v, title, 15, box.w - 12, 700), weight: 700, align: 'center' });
    const key = which === 'wild' ? (bsp === 'erdbeere' ? 'walderdbeere' : 'wildbanane') : bsp === 'erdbeere' ? 'gartenerdbeere' : 'kulturbanane';
    const base = box.y + 32 + imgH;
    art(v, key, box.x + box.w / 2, base, boxH(G.cm[i]!));
    v.hit(`f-${which}`, box, `${title}${on ? T(v, ', gewählt', ', chosen') : ''}`);
    const sets = which === 'wild' ? G.wild : G.kultur;
    const formula = `${sets}n = ${chromosomes(bsp, which === 'kultur')}`;
    const fy = base + 16;
    label(v, v.hide ? '?n = ?' : formula, box.x + box.w / 2, fy, { size: 16, weight: 750, align: 'center', color: which === 'kultur' ? v.th.series[1] : v.th.text });
    // Chromosomensätze: je Spalte eine Sorte, je Zeile ein Satz
    const gx = box.x + 10;
    const gy = fy + 14;
    const gw = box.w - 20;
    const gh = box.y + box.h - gy - 20;
    if (v.hide) veil(v, { x: gx, y: gy, w: gw, h: gh + 10 }, T(v, 'Wie viele Sätze?', 'How many sets?'));
    else {
      const rowH = Math.min(gh / Math.max(sets, 3), 26);
      const colW = gw / G.x;
      for (let s = 0; s < sets; s++) for (let c = 0; c < G.x; c++) rod(v, gx + colW * (c + 0.5), gy + rowH * (s + 0.5), Math.min(7, colW * 0.5), rowH * (0.55 + ((c * 3) % 5) * 0.07), v.th.series[c % 6]!);
      label(v, T(v, `${sets} Sätze zu je ${G.x}`, `${sets} sets of ${G.x}`), box.x + box.w / 2, box.y + box.h - 10, { size: fit(v, T(v, `${sets} Sätze zu je ${G.x}`, `${sets} sets of ${G.x}`), 12.5, box.w - 10), align: 'center', color: v.th.muted });
    }
  });
  scaleBar(v, x + 10, top + 42, px * (bsp === 'banane' ? 5 : 1), `${bsp === 'banane' ? 5 : 1} cm`);

  // Keimzellen: eine Sorte von Chromosomen auf zwei Zellen verteilen
  const box: Rect = { x, y: top + h + f.gap, w: W, h: meiH };
  card(v, box, acc);
  const name = loc(v, PLANT[bsp][form]);
  cardTitle(v, box, T(v, `Keimzellen bilden: ${name}`, `Making gametes: ${name}`), acc, T(v, 'Keimzellen bilden', 'Making gametes'));
  const sets = form === 'wild' ? G.wild : G.kultur;
  const a = Math.ceil(sets / 2);
  const parts = [a, sets - a] as const;
  const cy = box.y + 78;
  const drawCell = (cx: number, n: number) => {
    g.save();
    g.beginPath();
    g.ellipse(cx, cy, 38, 32, 0, 0, Math.PI * 2);
    g.fillStyle = withAlpha(v.th.series[5]!, 0.16);
    g.fill();
    g.strokeStyle = v.th.series[5]!;
    g.lineWidth = 2;
    g.stroke();
    g.restore();
    for (let i = 0; i < n; i++) rod(v, cx + (i - (n - 1) / 2) * 11, cy, 7, 26, v.th.series[2]!);
  };
  const textX = f.narrow ? box.x + 14 : box.x + 320;
  const textY = f.narrow ? box.y + 112 : box.y + 40;
  const tw = box.x + box.w - textX - 12;
  if (v.hide) {
    veil(v, { x: box.x + 10, y: box.y + 38, w: box.w - 20, h: box.h - 46 }, T(v, 'Lässt sich der Satz gleich teilen?', 'Can the sets be split evenly?'));
    return;
  }
  const mx = f.narrow ? box.x + box.w / 2 : box.x + 160;
  for (let i = 0; i < sets; i++) rod(v, mx - 112 + (i % 4) * 11, cy - 14 + Math.floor(i / 4) * 30, 7, 26, v.th.series[2]!);
  label(v, '→', mx - 58, cy, { size: 22, align: 'center' });
  drawCell(mx - 8, parts[0]);
  drawCell(mx + 78, parts[1]);
  const even = parts[0] === parts[1];
  const text =
    form === 'wild' || even
      ? bsp === 'banane'
        ? T(v, `${sets} Sätze: gleich verteilt (${parts[0]} und ${parts[1]}). Es entstehen Samen.`, `${sets} sets: split evenly (${parts[0]} and ${parts[1]}). Seeds form.`)
        : T(v, `${sets} Sätze: gleich verteilt (${parts[0]} und ${parts[1]}). Die Pflanze bildet Samen (die gelben Nüsschen).`, `${sets} sets: split evenly (${parts[0]} and ${parts[1]}). The plant forms seeds (the yellow nutlets).`)
      : T(
          v,
          `3 Sätze: nicht gleich teilbar. Bei ${G.x} Sorten hat im Modell nur etwa 1 von ${Math.round(1 / balancedShare(G.x))} Keimzellen von jeder Sorte gleich viele. Kaum Samen.`,
          `3 sets: no even split. With ${G.x} kinds, in the model only about 1 in ${Math.round(1 / balancedShare(G.x))} gametes has the same number of every kind. Hardly any seeds.`,
        );
  paragraph(v, text, textX, textY, tw, { size: 13.5, maxH: box.y + box.h - textY - 6 });
}

/* ---------- Mutation oder Modifikation ---------- */

export const CASES = ['loewenzahn', 'braeune', 'albino', 'muskeln', 'hortensie'] as const;
export type Case = (typeof CASES)[number];
export const CASE_TEXT: Record<Case, { name: BiText; before: BiText; after: BiText; answer: 'mod' | 'mut'; why: BiText; test: BiText }> = {
  loewenzahn: {
    name: L('Löwenzahn', 'Dandelion'),
    before: L('im Tal', 'in the valley'),
    after: L('im Gebirge', 'in the mountains'),
    answer: 'mod',
    why: L('Die Umwelt prägt die Form. Beide Hälften haben dieselben Gene.', 'The environment shapes the form. Both halves have the same genes.'),
    test: L('Teile eine Pflanze, setze die Hälften an zwei Orte und später zurück.', 'Split one plant, put the halves in two places and later back.'),
  },
  braeune: {
    name: L('Bräune', 'Suntan'),
    before: L('im Winter', 'in winter'),
    after: L('nach dem Sommer', 'after summer'),
    answer: 'mod',
    why: L('Die Haut bildet mehr Melanin. Im Winter verblasst die Bräune wieder und wird nicht vererbt.', 'The skin makes more melanin. In winter the tan fades and it is not inherited.'),
    test: L('Beobachte die Haut über ein Jahr ohne viel Sonne.', 'Watch the skin for a year with little sun.'),
  },
  albino: {
    name: L('Albino-Tier', 'Albino animal'),
    before: L('braunes Kaninchen', 'brown rabbit'),
    after: L('Albino', 'albino'),
    answer: 'mut',
    why: L('Ein verändertes Gen: Es wird kein Melanin gebildet. Das Merkmal ist erblich.', 'A changed gene: no melanin is made. The trait is inherited.'),
    test: L('Züchte Nachkommen und halte sie unter gleichen Bedingungen.', 'Breed offspring and keep them under the same conditions.'),
  },
  muskeln: {
    name: L('Muskeln', 'Muscles'),
    before: L('ohne Training', 'without training'),
    after: L('nach Training', 'after training'),
    answer: 'mod',
    why: L('Beanspruchte Muskelfasern werden dicker. Ohne Training schwinden sie wieder.', 'Used muscle fibres get thicker. Without training they shrink again.'),
    test: L('Beende das Training und miss den Umfang nach einigen Monaten.', 'Stop training and measure the size after a few months.'),
  },
  hortensie: {
    name: L('Hortensie', 'Hydrangea'),
    before: L('kalkiger Boden', 'limy soil'),
    after: L('saurer Boden', 'acid soil'),
    answer: 'mod',
    why: L('Bei manchen Sorten bestimmt der Boden die Blütenfarbe: In saurem Boden mit Aluminium blau, sonst rosa.', 'In some varieties the soil sets the flower colour: blue in acid soil with aluminium, otherwise pink.'),
    test: L('Setze Stecklinge einer Pflanze in saure und in kalkige Erde.', 'Put cuttings of one plant into acid and into limy soil.'),
  },
};
const ZR = [L('Teilen', 'Split'), L('Nach 1 Jahr', 'After 1 year'), L('Zurück ins Tal', 'Back to valley')];

export function drawModi(v: PanelView, r: Rect, which: Case, guess: string, zr: number): void {
  const f = frame(r);
  const acc = v.th.series[3]!;
  const c = CASE_TEXT[which];
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  const ids = CASES.map((k) => [k, CASE_TEXT[k].name] as const);
  const chipH = chipGrid(v, { x, y: r.y + f.pad, w: W, h: 0 }, ids, which, 'fall', acc, f.narrow ? 3 : 5);
  const top = r.y + f.pad + chipH + f.gap;
  const zrH = which === 'loewenzahn' ? 36 : 0;
  const askH = f.narrow ? 194 : 132;
  const stage: Rect = { x, y: top, w: W, h: r.y + r.h - f.pad - askH - f.gap - zrH - top };
  card(v, stage);
  const cw = (stage.w - 30) / 2;
  const left: Rect = { x: stage.x + 10, y: stage.y + 10, w: cw, h: stage.h - 20 };
  const right: Rect = { x: left.x + cw + 10, y: left.y, w: cw, h: left.h };
  const floor = left.y + left.h - 30;
  const cx = (z: Rect) => z.x + z.w / 2;
  const names = [c.before, c.after] as const;
  if (which === 'loewenzahn') {
    landscape(v, left, false);
    landscape(v, right, zr !== 2);
    // Maßstab: Talpflanze etwa 30 cm hoch, Bergpflanze etwa 6 cm
    const px = Math.min((left.h - 70) / 31, (cw - 16) / 30);
    const valley = (z: Rect) => art(v, 'loewenzahn-tal', cx(z), floor, 30 * px);
    valley(left);
    if (zr === 1) art(v, 'loewenzahn-berg', cx(right), floor, 6.2 * px);
    else valley(right);
    if (zr === 0) label(v, '✂', stage.x + stage.w / 2, floor - 15 * px, { size: 22, align: 'center' });
    const texts = [
      [T(v, 'Hälfte 1: Tal', 'half 1: valley'), T(v, 'Hälfte 2: noch im Tal', 'half 2: still in valley')],
      [T(v, 'Hälfte 1: Tal', 'half 1: valley'), T(v, 'Hälfte 2: Gebirge', 'half 2: mountains')],
      [T(v, 'Hälfte 1: Tal', 'half 1: valley'), T(v, 'Hälfte 2: zurück im Tal', 'half 2: back in valley')],
    ][zr]!;
    texts.forEach((t, i) => {
      const z = i ? right : left;
      plate(v, { x: z.x + 6, y: left.y + left.h - 27, w: z.w - 12, h: 23 }, t, acc, 13);
    });
    const barW = 10 * px;
    scaleBar(v, left.x + 10, left.y + 14, barW, '10 cm');
    chips(v, { x, y: stage.y + stage.h + 6, w: W, h: 30 }, ZR.map((n, i) => [String(i), n] as const), String(zr), 'zr', acc);
  } else {
    [left, right].forEach((z, i) => {
      const g = v.g;
      g.save();
      roundRect(g, z.x, z.y, z.w, z.h, 10);
      const gr = g.createLinearGradient(0, z.y, 0, z.y + z.h);
      gr.addColorStop(0, v.th.dark ? '#1d2a3d' : '#eef4fb');
      gr.addColorStop(1, v.th.dark ? '#141c2a' : '#dbe5f2');
      g.fillStyle = gr;
      g.fill();
      g.restore();
      const size = Math.min(z.h - 70, z.w - 24);
      const base = floor - Math.max(0, (z.h - 60 - size) / 2);
      if (which === 'braeune') arm(v, cx(z) - size * 0.46, base - size * 0.12, size * 0.92, 0.35, i);
      else if (which === 'muskeln') {
        arm(v, cx(z) - size * 0.46, base - size * 0.18, size * 0.92, i, 0.25, false);
        // Hantel in der Faust
        if (i === 1) {
          const d = Math.min(size * 0.26, 56);
          art(v, 'hantel', cx(z) + size * 0.31, base - size * 0.81 + d / 2, d);
        }
      } else if (which === 'albino') rabbit(v, cx(z) + size * 0.02, base, size * 0.92, i === 1);
      else hydrangea(v, cx(z), base, size, i === 1);
      plate(v, { x: z.x + 6, y: z.y + z.h - 27, w: z.w - 12, h: 23 }, loc(v, names[i]!), acc, 13);
    });
  }

  const box: Rect = { x, y: r.y + r.h - f.pad - askH, w: W, h: askH };
  card(v, box, acc);
  cardTitle(v, box, T(v, 'Mutation oder Modifikation?', 'Mutation or modification?'), acc);
  const ask = [
    ['mod', L('Modifikation', 'Modification')],
    ['mut', L('Mutation', 'Mutation')],
  ] as const;
  const bw = f.narrow ? W - 24 : 280;
  chips(v, { x: box.x + 12, y: box.y + 38, w: bw, h: 32 }, ask, guess, 'e', acc, 14);
  const tx = f.narrow ? box.x + 12 : box.x + bw + 30;
  const ty = f.narrow ? box.y + 80 : box.y + 12;
  const tw = box.x + box.w - tx - 12;
  const room = box.y + box.h - ty - 8;
  if (v.hide) {
    paragraph(v, T(v, 'Entscheide dich und nenne einen Kontrollversuch.', 'Decide and name a control experiment.'), tx, ty, tw, { size: 14, maxH: room });
    return;
  }
  if (!guess) {
    paragraph(v, T(v, 'Entscheide zuerst. Dann erscheint die Auflösung mit Kontrollversuch.', 'Decide first. Then the answer and a control experiment appear.'), tx, ty, tw, { size: 14, maxH: room, color: v.th.muted });
    return;
  }
  const right_ = guess === c.answer;
  const head = `${right_ ? T(v, 'Richtig.', 'Correct.') : T(v, 'Nicht ganz.', 'Not quite.')} ${T(v, c.answer === 'mod' ? 'Es ist eine Modifikation.' : 'Es ist eine Mutation.', c.answer === 'mod' ? 'It is a modification.' : 'It is a mutation.')}`;
  const size = fit(v, head, 14.5, tw, 700);
  label(v, head, tx, ty + 8, { size, weight: 700 });
  const used = paragraph(v, loc(v, c.why), tx, ty + 20, tw, { size: 13, maxH: (room - 20) * 0.55 });
  paragraph(v, `${T(v, 'Kontrollversuch:', 'Control:')} ${loc(v, c.test)}`, tx, ty + 24 + used, tw, { size: 13, maxH: room - 24 - used, color: v.th.muted });
}
