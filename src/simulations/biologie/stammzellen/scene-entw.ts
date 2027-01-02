/** Ansicht „Von der Eizelle zum Gewebe“: Teilungen, Blastozyste, Einnistung, Keimblätter. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, cover, fit, frame, label, loc, split, type PanelView } from '../../../sim-core/bio';
import { blob, cell, icon, palette, shadow, TAU } from './draw';
import { descends, generation, isInner, offspring, stageAt, T_MAX, type Stage } from './model';
import { STAGE, STAGE_TEXT } from './names';
import { badge, block, track } from './ui';

type Pos = readonly [number, number];
/** Lage der Zellen je Teilung im Kreis mit Radius 1; Töchter liegen bei ihrer Mutter */
const EIGHT: readonly Pos[] = [[-0.48, -0.46], [0, -0.56], [-0.48, 0.46], [-0.28, 0], [0.48, -0.46], [0.28, 0], [0, 0.56], [0.48, 0.46]];
const SIXTEEN: readonly Pos[] = (() => {
  const free: Pos[] = [
    ...[-0.34, 0, 0.34].map((x): Pos => [x, -0.54]),
    ...[-0.64, -0.32, 0, 0.32, 0.64].map((x): Pos => [x, -0.18]),
    ...[-0.64, -0.32, 0, 0.32, 0.64].map((x): Pos => [x, 0.18]),
    ...[-0.34, 0, 0.34].map((x): Pos => [x, 0.54]),
  ];
  const out: Pos[] = [];
  // äußere Mütter zuerst, damit ihre Töchter beieinander bleiben
  for (const j of [0, 2, 4, 7, 1, 6, 3, 5]) {
    const [px, py] = EIGHT[j]!;
    for (let k = 0; k < 2; k++) {
      let best = 0;
      free.forEach((q, i) => {
        if (Math.hypot(q[0] - px, q[1] - py) < Math.hypot(free[best]![0] - px, free[best]![1] - py)) best = i;
      });
      out[2 * j + k] = free.splice(best, 1)[0]!;
    }
  }
  return out;
})();
const CLUSTER: readonly { r: number; at: readonly Pos[] }[] = [
  { r: 0.8, at: [[0, 0]] },
  { r: 0.46, at: [[-0.39, 0], [0.39, 0]] },
  { r: 0.39, at: [[-0.36, -0.34], [-0.36, 0.34], [0.36, -0.34], [0.36, 0.34]] },
  { r: 0.3, at: EIGHT },
  { r: 0.215, at: SIXTEEN },
];
const ICM: readonly Pos[] = [[-0.34, -0.48], [-0.22, -0.3], [-0.11, -0.54], [-0.04, -0.2], [0.02, -0.38], [0.14, -0.54], [0.2, -0.28], [0.34, -0.46]];

function zona(v: PanelView, cx: number, cy: number, R: number): void {
  const g = v.g;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = withAlpha(v.th.series[5]!, 0.1);
  g.fill();
  g.strokeStyle = withAlpha(v.th.muted, 0.5);
  g.lineWidth = Math.max(4, R * 0.07);
  g.stroke();
}

/** Zellen einer Teilungsstufe (1 bis 16), antippbar */
export function cluster(v: PanelView, cx: number, cy: number, R: number, gen: number, mark: number, tap: boolean): void {
  const p = palette(v);
  const c = CLUSTER[gen]!;
  zona(v, cx, cy, R);
  c.at
    .map((q, i) => ({ q, heap: 2 ** gen + i }))
    .sort((a, b) => a.q[1] - b.q[1] || a.q[0] - b.q[0])
    .forEach(({ q, heap }) => {
      const x = cx + q[0] * R;
      const y = cy + q[1] * R;
      const r = c.r * R;
      cell(v, x, y, r, p.cell, descends(heap, mark));
      if (tap) v.hit(`z-${heap}`, { x: x - r * 0.7, y: y - r * 0.7, w: r * 1.4, h: r * 1.4 }, T(v, `Zelle ${heap - 2 ** gen + 1} markieren`, `mark cell ${heap - 2 ** gen + 1}`));
    });
}

/** Schnitt durch die Modell-Blastozyste: 24 äußere und 8 innere Zellen */
export function blastocyst(v: PanelView, cx: number, cy: number, R: number, mark: number, tap: boolean): void {
  const g = v.g;
  const p = palette(v);
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.14);
  g.fill();
  let o = 0;
  let n = 0;
  for (let heap = 32; heap < 64; heap++) {
    const marked = descends(heap, mark);
    let x: number;
    let y: number;
    let r: number;
    if (isInner(heap)) {
      const q = ICM[n++]!;
      x = cx + q[0] * R;
      y = cy + q[1] * R;
      r = R * 0.125;
      cell(v, x, y, r, p.inner, marked);
    } else {
      const a = -Math.PI / 2 - ((o++ + 0.5) / 24) * TAU;
      x = cx + Math.cos(a) * R * 0.87;
      y = cy + Math.sin(a) * R * 0.87;
      r = R * 0.12;
      blob(v, x, y, R * 0.12, R * 0.105, marked ? p.mark : p.outer, a + Math.PI / 2);
      blob(v, x, y, R * 0.04, R * 0.03, p.nucleus, a + Math.PI / 2);
    }
    if (tap) v.hit(`z-${heap}`, { x: x - r, y: y - r, w: 2 * r, h: 2 * r }, T(v, `Zelle ${heap - 31} markieren`, `mark cell ${heap - 31}`));
  }
}

/** Blastozyste ohne einzelne Zellen, sinkt in die Schleimhaut ein */
function nidation(v: PanelView, r: Rect, depth: number): void {
  const g = v.g;
  const p = palette(v);
  const R = Math.min(r.w * 0.24, r.h * 0.28);
  const cx = r.x + r.w / 2;
  const top = r.y + r.h * 0.52;
  const cy = top - R + depth * R * 1.35 + R * 0.15;
  const pink = '#d98580';
  const lining = (y0: number) => {
    g.beginPath();
    g.moveTo(r.x, r.y + r.h);
    g.lineTo(r.x, y0);
    for (let i = 1; i <= 8; i++) g.quadraticCurveTo(r.x + (r.w * (i - 0.5)) / 8, y0 - 9, r.x + (r.w * i) / 8, y0);
    g.lineTo(r.x + r.w, r.y + r.h);
    g.closePath();
    const gr = g.createLinearGradient(0, y0, 0, r.y + r.h);
    gr.addColorStop(0, mixColor(pink, '#ffffff', v.th.dark ? 0 : 0.25));
    gr.addColorStop(1, mixColor(pink, '#000000', v.th.dark ? 0.5 : 0.22));
    g.fillStyle = gr;
    g.fill();
  };
  lining(top);
  const rnd = seededRandom(4);
  for (let i = 0; i < 26; i++) blob(v, r.x + 10 + rnd() * (r.w - 20), top + 14 + rnd() * Math.max(6, r.y + r.h - top - 22), 5, 3.4, mixColor(pink, p.nucleus, 0.35), rnd() * 3);
  // die Blastozyste liegt vor der Schleimhaut, der eingesunkene Teil bleibt sichtbar
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fillStyle = mixColor(p.outer, p.base, 0.35);
  g.fill();
  g.strokeStyle = p.outer;
  g.lineWidth = R * 0.18;
  g.stroke();
  blob(v, cx, cy + R * 0.45, R * 0.52, R * 0.3, p.inner);
  label(v, T(v, 'Gebärmutterschleimhaut', 'lining of the womb'), cx, r.y + r.h - 12, { size: 12, align: 'center', halo: true });
}

const LAYERS = [
  { name: ['Ektoderm', 'ectoderm'], kinds: ['nerv', 'haut'], text: ['Nerven, Oberhaut', 'nerves, epidermis'], color: 0 },
  { name: ['Mesoderm', 'mesoderm'], kinds: ['muskel', 'rot'], text: ['Muskeln, Blut', 'muscles, blood'], color: 1 },
  { name: ['Entoderm', 'endoderm'], kinds: ['darm'], text: ['Darmwand innen', 'gut lining'], color: 3 },
] as const;

export function germLayers(v: PanelView, r: Rect): void {
  const g = v.g;
  const row = Math.min(108, r.h / 3);
  const y0 = r.y + (r.h - row * 3) / 2;
  const disc = r.w * 0.4;
  LAYERS.forEach((l, i) => {
    const color = v.th.series[l.color]!;
    const y = y0 + i * row + row / 2;
    const x = r.x + disc / 2 + 6;
    const ry = Math.min(row * 0.24, disc * 0.2);
    shadow(v, x, y + ry * 0.75, disc / 2, ry);
    g.beginPath();
    g.ellipse(x, y + 8, disc / 2, ry, 0, 0, TAU);
    g.fillStyle = mixColor(color, '#000000', 0.35);
    g.fill();
    blob(v, x, y - 2, disc / 2, ry, mixColor(color, palette(v).base, 0.2));
    label(v, l.name[v.lang === 'de' ? 0 : 1], x, y - 2, { size: 13.5, weight: 700, align: 'center', halo: true });
    const left = x + disc / 2 + 12;
    const room = r.x + r.w - left;
    const s = Math.min(22, row * 0.25);
    l.kinds.forEach((k, j) => icon(v, k, left + s + j * (2 * s + 14), y - 10, s));
    label(v, l.text[v.lang === 'de' ? 0 : 1], left, y + s + 6, { size: fit(v, l.text[v.lang === 'de' ? 0 : 1], 12.5, room) });
  });
}

export interface EntwState {
  t: number;
  mark: number;
  setT: (t: number) => void;
}

/** Zeichnung zum Stadium, auch für Aufgaben */
export function stagePicture(v: PanelView, r: Rect, stage: Stage, t: number, mark: number, tap: boolean): void {
  const gen = generation(stage);
  const R = Math.min(r.w / 2 - 8, r.h / 2 - 8, 190);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (stage === 'einnistung') nidation(v, r, (t - 6) / 8);
  else if (stage === 'blaetter') germLayers(v, r);
  else {
    shadow(v, cx, cy + R * 0.98, R * 0.8, R * 0.09);
    if (stage === 'blasto') blastocyst(v, cx, cy, R, mark, tap);
    else cluster(v, cx, cy, R, gen!, mark, tap);
  }
}

export function drawDevelopment(v: PanelView, r: Rect, s: EntwState): void {
  const f = frame(r);
  const [main, side] = split(r, f, 0.62, 0.54);
  const p = palette(v);
  const stage = stageAt(s.t);
  const gen = generation(stage);
  card(v, main, v.th.series[5]);
  const top = cardTitle(v, main, T(v, 'Von der Eizelle zum Gewebe', 'From egg to tissue'), v.th.series[5], T(v, 'Entwicklung', 'Development'));
  const bottom = main.y + main.h - 52;
  const area: Rect = { x: main.x + 12, y: top, w: main.w - 24, h: bottom - top - 22 };
  stagePicture(v, area, stage, s.t, s.mark, true);
  const note =
    stage === 'blasto'
      ? T(v, 'Schnittbild, Modell mit 32 Zellen', 'Section, model with 32 cells')
      : gen !== null
        ? T(v, 'Modell, Zellen antippen', 'Model, tap a cell')
        : stage === 'einnistung'
          ? T(v, 'Schema, Zellen nicht einzeln gezeigt', 'Diagram, cells not shown one by one')
          : T(v, 'Schema: die Schichten von außen nach innen', 'Diagram: the layers from outer to inner');
  label(v, note, main.x + main.w / 2, bottom - 10, { size: fit(v, note, 12, main.w - 24), align: 'center', color: v.th.muted });
  track(v, 't', { x: main.x + 12, y: bottom + 6, w: main.w - 24, h: 44 }, s.t, T_MAX, [0, 3, 5, 10, 15, 21], (t) => (t === 0 ? T(v, 'Tag 0', 'day 0') : String(t)), v.th.series[5]!, s.setT);

  card(v, side);
  const x = side.x + f.inner;
  const w = side.w - 2 * f.inner;
  const end = side.y + side.h - 10;
  // Froschlaich als Blick in die Natur, unten in der Karte
  // am Handy weicht das Foto der Auskunft über die markierte Zelle
  const frog = !f.narrow || s.mark === 0 || generation(stage) === null;
  const ph = frog ? Math.round(Math.min(104, side.h * 0.23)) : 0;
  const pic: Rect = { x, y: end - ph, w: Math.round(ph * 1.2), h: ph };
  if (frog && !cover(v, 'frosch', pic)) {
    roundRect(v.g, pic.x, pic.y, pic.w, pic.h, 10);
    v.g.fillStyle = withAlpha(v.th.series[0]!, 0.12);
    v.g.fill();
    const rnd = seededRandom(8);
    for (let i = 0; i < 9; i++) {
      const px = pic.x + 22 + (i % 3) * ((pic.w - 44) / 2) + rnd() * 8 - 4;
      const py = pic.y + 22 + Math.floor(i / 3) * ((pic.h - 44) / 2) + rnd() * 8 - 4;
      blob(v, px, py, 17, 17, mixColor(v.th.series[0]!, p.base, 0.7));
      blob(v, px, py, 6, 6, v.th.dark ? '#05070a' : '#1d2430');
    }
  }
  if (frog) block(v, T(v, 'Froschlaich: In jeder Gallertkugel liegt ein Ei oder früher Keim. So lässt sich Entwicklung ohne Mikroskop beobachten.', 'Frog spawn: each jelly ball holds an egg or early embryo. Development can be watched without a microscope.'), pic.x + pic.w + 10, pic.y + 4, w - pic.w - 10, end, { size: 12, color: v.th.muted });
  const limit = frog ? pic.y - 8 : end;
  let y = side.y + 12;
  if (v.hide) {
    block(v, T(v, 'Welches Stadium ist das? Wie viele Zellen sind es?', 'Which stage is this? How many cells are there?'), x, y, w, limit, { size: 15, weight: 650 });
    return;
  }
  y = block(v, loc(v, STAGE[stage]), x, y, w, limit, { size: 15.5, weight: 700, gap: 4 });
  const day = s.t === 0 ? T(v, 'Tag 0', 'day 0') : T(v, `etwa Tag ${s.t}`, `about day ${s.t}`);
  const count = gen === null ? '' : `, ${2 ** gen} ${gen === 0 ? T(v, 'Zelle', 'cell') : T(v, 'Zellen', 'cells')}`;
  y = block(v, day + count, x, y, w, limit, { size: 13, color: v.th.muted, gap: 6 });
  const pot = gen !== null && gen <= 3 ? T(v, 'totipotent', 'totipotent') : stage === 'blasto' || stage === 'einnistung' ? T(v, 'innen pluripotent', 'inner cells pluripotent') : null;
  if (pot && y + 26 < limit) {
    badge(v, x, y, pot, v.th.series[4]!, 12.5);
    y += 32;
  }
  y = block(v, loc(v, STAGE_TEXT[stage]), x, y, w, limit);
  if (s.mark > 0 && gen !== null) {
    const o = offspring(s.mark);
    const text = s.mark >= 32
      ? T(v, `Markierte Zelle: sie liegt ${o.inner ? 'in der inneren Zellmasse' : 'in der äußeren Schicht'}.`, `Marked cell: it lies ${o.inner ? 'in the inner cell mass' : 'in the outer layer'}.`)
      : T(
          v,
          `Orange: ${o.inner + o.outer} der 32 Blastozystenzellen stammen von ihr ab, ${o.outer} außen, ${o.inner} innen (im Modell ausgedacht).`,
          `Orange: ${o.inner + o.outer} of the 32 blastocyst cells descend from it, ${o.outer} outside, ${o.inner} inside (invented for the model).`,
        );
    block(v, text, x, y, w, limit, { size: 12.5 });
  } else if (gen !== null && gen < 5) block(v, T(v, 'Tippe eine Zelle an und verfolge ihre Nachkommen.', 'Tap a cell and follow its descendants.'), x, y, w, limit, { size: 12.5, color: v.th.muted });
}
