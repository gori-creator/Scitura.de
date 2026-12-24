/** Ansicht „Natur und Technik“: Kristalle, Würfel, Virushüllen, Moleküle, Fußball. */
import { withAlpha, type Rect } from '../../../sim-core';
import { footer, panel, paragraph, text, titleRow, wrap, type Message, type Txt, type View, L } from './common';
import { counts, platonic, PLATONIC_IDS, scale, solid, type SolidId } from './model';
import { NAMES } from './names';
import { dotAt, drawSolid, fixedProjector, line, radiusOf } from './render';
import { drawTiles, type ImageKey } from './tiles';

export const NATURE_IDS = ['kochsalz', 'pyrit', 'fluorit', 'virus', 'methan', 'wuerfel', 'fussball'] as const;
export type NatureId = (typeof NATURE_IDS)[number];

interface Item {
  name: Txt;
  solid: SolidId;
  tiles: [ImageKey, ImageKey];
  text: Txt;
  note: Message & { en: string };
}

const item = (name: Txt, s: SolidId, tiles: [ImageKey, ImageKey], text: Txt, tone: Message['tone'], de: string, en: string): Item => ({ name, solid: s, tiles, text, note: { tone, text: de, en } });

export const NATURE: Record<NatureId, Item> = {
  kochsalz: item(L('Kochsalz', 'Table salt'), 'hexa', ['salzkristall', 'kochsalz'], L('Die Ionen im Kochsalz sitzen in einem würfelförmigen Gitter. Darum wachsen die Kristalle oft als kleine Würfel. Schau Salz unter der Lupe an.', 'The ions in table salt sit in a cube-shaped lattice. That is why the crystals often grow as small cubes. Look at salt through a magnifying glass.'), 'info', 'Echte Kristalle sind nie ganz genau Würfel: Kanten sind abgebrochen, Flächen haben Stufen.', 'Real crystals are never perfect cubes: edges are chipped and faces have steps.'),
  pyrit: item(L('Pyrit', 'Pyrite'), 'dodeka', ['pyritwuerfel', 'pyritdodeka'], L('Pyrit (Eisensulfid) kristallisiert oft als Würfel. Manche Kristalle haben 12 Fünfecke.', 'Pyrite (iron sulfide) often forms cubes. Some crystals have 12 pentagons.'), 'no', 'Die Fünfecke im Pyrit sind nicht regelmäßig: Ein Pyrit-„Dodekaeder“ ist kein platonischer Körper.', 'The pentagons in pyrite are not regular: a pyrite “dodecahedron” is not a platonic solid.'),
  fluorit: item(L('Fluorit', 'Fluorite'), 'okta', ['fluoritokta', 'fluorit'], L('Fluorit (Flussspat) wächst oft als Würfel. Beim Spalten bricht er entlang von vier Richtungen – so entstehen Oktaeder.', 'Fluorite often grows as cubes. When split, it breaks along four directions – this gives octahedra.'), 'info', 'Würfel und Oktaeder sind dual: beide passen zur gleichen Symmetrie des Kristallgitters.', 'Cube and octahedron are dual: both match the same symmetry of the crystal lattice.'),
  virus: item(L('Virushüllen', 'Virus shells'), 'ikosa', ['virus', 'lupe'], L('Viele Viren verpacken ihr Erbgut in eine Hülle aus vielen gleichen Eiweißbausteinen. Oft hat diese Hülle die Symmetrie eines Ikosaeders.', 'Many viruses pack their genetic material in a shell made of many identical protein building blocks. This shell often has the symmetry of an icosahedron.'), 'no', 'Die Hüllen sind keine perfekten Ikosaeder, sondern nur ebenso symmetrisch.', 'The shells are not perfect icosahedra, they just share the same symmetry.'),
  methan: item(L('Methan', 'Methane'), 'tetra', ['methan', 'holzkoerper'], L('Im Methan-Molekül CH₄ sitzen die vier Wasserstoffatome an den Ecken eines Tetraeders, das Kohlenstoffatom in der Mitte.', 'In the methane molecule CH₄ the four hydrogen atoms sit at the corners of a tetrahedron, with the carbon atom at its centre.'), 'ok', 'Der Winkel zwischen zwei Bindungen ist etwa 109,47° (Tetraederwinkel).', 'The angle between two bonds is about 109.47° (the tetrahedral angle).'),
  wuerfel: item(L('Spielwürfel', 'Dice'), 'ikosa', ['wuerfelsatz', 'spielwuerfel'], L('Bei einem fairen Würfel sind alle Flächen gleichberechtigt. Platonische Körper erfüllen das: 4, 6, 8, 12 oder 20 Flächen.', 'On a fair die all faces are equivalent. Platonic solids guarantee this: 4, 6, 8, 12 or 20 faces.'), 'info', 'Der Würfel mit 10 Flächen ist auch fair, aber nicht platonisch: Seine Flächen sind keine regelmäßigen Vielecke.', 'The die with 10 faces is fair too but not platonic: its faces are not regular polygons.'),
  fussball: item(L('Fußball', 'Football'), 'fussball', ['fussball', 'lupe'], L('Der klassische Fußball hat 12 schwarze Fünfecke und 20 weiße Sechsecke: 60 Ecken, 90 Kanten, 32 Flächen.', 'The classic football has 12 black pentagons and 20 white hexagons: 60 vertices, 90 edges, 32 faces.'), 'no', 'Zwei Flächenarten: nicht platonisch, sondern archimedisch. Man erhält ihn, wenn man beim Ikosaeder alle Ecken abschneidet.', 'Two kinds of faces: not platonic but archimedean. Cut off all the corners of an icosahedron to get it.'),
};

export function natureMessage(v: Pick<View, 'lang'>, id: NatureId): Message {
  const n = NATURE[id].note;
  return { tone: n.tone, text: v.lang === 'en' ? n.en : n.text };
}

export function drawNature(v: View, r: Rect, id: NatureId): void {
  const it = NATURE[id];
  titleRow(v, it.name[v.lang], r.w);
  const bottom = footer(v, r, natureMessage(v, id));
  const top = v.top ?? 30;
  const full = bottom - top;
  let photos: [Rect, Rect];
  let model: Rect;
  let info: Rect;
  const infoH = (w: number) => Math.min(full * 0.3, wrap(v, it.text[v.lang], w - 20, 13.5).length * 19 + 16);
  if (v.compact) {
    const ph = Math.min(170, full * 0.3);
    const tw = (r.w - 24) / 2;
    photos = [
      { x: 8, y: top, w: tw, h: ph },
      { x: 16 + tw, y: top, w: tw, h: ph },
    ];
    const ih = infoH(r.w - 16);
    model = { x: 8, y: top + ph + 6, w: r.w - 16, h: full - ph - ih - 12 };
    info = { x: 8, y: bottom - ih, w: r.w - 16, h: ih };
  } else {
    const pw = Math.min(300, r.w * 0.38);
    const ph = (full - 8) / 2;
    photos = [
      { x: 8, y: top, w: pw, h: ph },
      { x: 8, y: top + ph + 8, w: pw, h: ph },
    ];
    const w = r.w - pw - 26;
    const ih = infoH(w);
    model = { x: pw + 18, y: top, w, h: full - ih - 6 };
    info = { x: pw + 18, y: bottom - ih, w, h: ih };
  }
  drawTiles(v, photos, it.tiles);
  panel(v, info);
  paragraph(v, it.text[v.lang], info.x + 10, info.y + 8, info.w - 20, { size: 13.5, maxLines: Math.floor((info.h - 12) / 18) });
  if (id === 'wuerfel') return dice(v, model);
  if (id === 'methan') return methane(v, model);
  const p = solid(it.solid);
  // Unterschrift zur Zahl der Flächen, Ecken und Kanten
  const c = counts(p);
  const cap = id === 'virus' ? v.say('Modell: Ikosaeder, 12 Fünfer-Ecken', 'Model: icosahedron, 12 five-fold vertices') : `${v.say('Modell', 'Model')}: ${c.f} ${v.say('Flächen', 'faces')}, ${c.e} ${v.say('Ecken', 'vertices')}, ${c.k} ${v.say('Kanten', 'edges')}`;
  const capLines = wrap(v, cap, model.w - 8, 12.5);
  const capH = capLines.length * 16 + 4;
  capLines.forEach((ln, i) => text(v, ln, model.x + model.w / 2, model.y + model.h - capH + 14 + i * 16, { size: 12.5, color: v.th.muted, align: 'center' }));
  v.three({ ...model, h: model.h - capH }, radiusOf(p) * 1.08, (pr, g) => {
    drawSolid(g, pr, p, v.th, {
      color: v.th.series[id === 'pyrit' ? 3 : id === 'virus' ? 2 : 0]!,
      faceColor: id === 'fussball' ? (f) => (p.faces[f]!.length === 5 ? v.th.text : undefined) : undefined,
      markVertices: id === 'virus' ? new Set(p.vertices.map((_, i) => i)) : undefined,
    });
  });
}

function methane(v: View, r: Rect): void {
  const corners = platonic('tetra').vertices;
  const hs = corners.map((q) => scale(q, 1.55));
  v.three(r, 1.25, (pr, g) => {
    for (let i = 0; i < 4; i++) for (let j = i + 1; j < 4; j++) line(g, pr.px(hs[i]!), pr.px(hs[j]!), withAlpha(v.th.text, 0.45), 1.3, [5, 5]);
    const c = pr.px([0, 0, 0]);
    const order = hs.map((h) => pr.px(h)).sort((a, b) => b[2] - a[2]);
    const atom = (q: readonly number[], rad: number, col: string, label: string, ink: string) => {
      dotAt(g, q[0]!, q[1]!, rad, col);
      text(v, label, q[0]!, q[1]! + 0.5, { size: 13, weight: 700, align: 'center', base: 'middle', color: ink });
    };
    const rad = Math.max(12, pr.scale * 0.17);
    // Hintere Atome, dann die vorderen Bindungen, dann C und zuletzt die vorderen H
    for (const h of order.filter((h) => h[2] >= c[2])) {
      line(g, c, h, v.th.muted, 6);
      atom(h, rad, v.th.series[0]!, 'H', v.th.bg);
    }
    const front = order.filter((h) => h[2] < c[2]);
    for (const h of front) line(g, c, h, v.th.muted, 6);
    atom(c, rad * 1.35, v.th.text, 'C', v.th.bg);
    for (const h of front) atom(h, rad, v.th.series[0]!, 'H', v.th.bg);
  });
}

/** Die fünf platonischen Würfel mit Namen und Wahrscheinlichkeit je Fläche. */
function dice(v: View, r: Rect): void {
  const cols = v.compact ? 3 : r.w > 380 ? 3 : 2;
  const rows = Math.ceil(PLATONIC_IDS.length / cols);
  const w = r.w / cols;
  const h = r.h / rows;
  // Die drehbare Fläche liefert nur den Drehwinkel (Abspielen und Ziehen)
  v.three(r, 1, () => {});
  const turn = v.turn();
  PLATONIC_IDS.forEach((id, i) => {
    const x = r.x + (i % cols) * w;
    const y = r.y + Math.floor(i / cols) * h;
    const p = platonic(id);
    const n = p.faces.length;
    drawSolid(v.g, fixedProjector({ x: x + 4, y: y + 2, w: w - 8, h: h - 40 }, radiusOf(p) * 1.04, 28 + turn - 30, 24), p, v.th, { color: v.th.series[i % 4]!, alpha: 0.45, lineWidth: 1.5 });
    text(v, `${NAMES[id][v.lang]}`, x + w / 2, y + h - 22, { size: 12.5, weight: 700, align: 'center' });
    text(v, v.say(`${n} Flächen: je $\\f{1}{${n}}$`, `${n} faces: $\\f{1}{${n}}$ each`), x + w / 2, y + h - 5, { size: 12, align: 'center', color: v.th.muted });
  });
}
