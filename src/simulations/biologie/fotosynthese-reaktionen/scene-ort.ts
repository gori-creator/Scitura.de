/** Ansicht „Chloroplast“: Blatt, Zelle und Chloroplast in drei Stufen, Teile zum Antippen. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, chip, drawOrganelle, fit, fluidCard, frame, label, photo, plate, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, info } from './draw';

export type Part = 'huelle' | 'stroma' | 'membran' | 'innen';
export const PARTS: readonly Part[] = ['huelle', 'stroma', 'membran', 'innen'];

export const PART_NAME: Record<Part, { de: string; en: string }> = {
  huelle: { de: 'Doppelte Hülle', en: 'Double envelope' },
  stroma: { de: 'Stroma', en: 'Stroma' },
  membran: { de: 'Thylakoidmembran', en: 'Thylakoid membrane' },
  innen: { de: 'Thylakoid-Innenraum', en: 'Thylakoid lumen' },
};

const PART_TEXT: Record<Part, { de: string; en: string }> = {
  huelle: { de: 'Zwei Membranen umschließen den Chloroplasten. Sie regeln, welche Stoffe hinein und hinaus gelangen.', en: 'Two membranes surround the chloroplast. They control which substances get in and out.' },
  stroma: { de: 'Die Grundflüssigkeit. Hier läuft der Calvin-Zyklus: Aus CO₂ wird ein Zucker aufgebaut. Dazu braucht er ATP und NADPH.', en: 'The ground fluid. The Calvin cycle runs here: a sugar is built from CO₂. It needs ATP and NADPH.' },
  membran: { de: 'Flache Säckchen, oft zu Stapeln (Grana) geschichtet. In ihrer Membran sitzen die Farbstoffe. Hier laufen die Lichtreaktionen.', en: 'Flat sacs, often piled into stacks (grana). The pigments sit in their membrane. The light reactions take place here.' },
  innen: { de: 'Der Raum im Inneren der Säckchen. Bei Licht sammeln sich hier Protonen (H⁺). Er wird sauer, etwa pH 5, das Stroma hat etwa pH 8.', en: 'The space inside the sacs. In the light protons (H⁺) collect here. It turns acidic, about pH 5; the stroma is about pH 8.' },
};

function scaleBar(v: PanelView, x: number, y: number, len: number, text: string): void {
  const g = v.g;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(x, y - 4);
  g.lineTo(x, y + 4);
  g.moveTo(x, y);
  g.lineTo(x + len, y);
  g.moveTo(x + len, y - 4);
  g.lineTo(x + len, y + 4);
  g.stroke();
  label(v, text, x + len / 2, y - 12, { size: 12, align: 'center', halo: true });
}

function drawnLeaf(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = bioColors(v.th).chloroplast;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const w = Math.min(r.w, r.h * 1.8) * 0.46;
  const h = w * 0.52;
  const gr = g.createLinearGradient(cx, cy - h, cx, cy + h);
  gr.addColorStop(0, mixColor(c, '#ffffff', 0.25));
  gr.addColorStop(1, mixColor(c, '#000000', 0.25));
  g.fillStyle = gr;
  g.beginPath();
  g.moveTo(cx - w, cy);
  g.bezierCurveTo(cx - w * 0.4, cy - h * 1.5, cx + w * 0.4, cy - h, cx + w, cy);
  g.bezierCurveTo(cx + w * 0.4, cy + h, cx - w * 0.4, cy + h * 1.5, cx - w, cy);
  g.fill();
  g.strokeStyle = mixColor(c, '#ffffff', 0.55);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - w, cy);
  g.lineTo(cx + w * 0.85, cy);
  for (let i = -2; i <= 2; i++) {
    const x = cx + i * w * 0.28;
    g.moveTo(x - w * 0.12, cy);
    g.lineTo(x + w * 0.08, cy - h * 0.55);
    g.moveTo(x - w * 0.12, cy);
    g.lineTo(x + w * 0.08, cy + h * 0.55);
  }
  g.stroke();
}

/** Palisadenzelle, etwa 60 µm × 25 µm, mit Zellwand, Vakuole, Kern und Chloroplasten von etwa 5 µm */
function cell(v: PanelView, r: Rect): void {
  const g = v.g;
  const c = bioColors(v.th);
  const upright = r.h > r.w * 0.9;
  const um = upright ? Math.min(r.h / 72, r.w / 36) : Math.min(r.w / 72, r.h / 36);
  g.save();
  g.translate(r.x + r.w / 2, r.y + r.h / 2);
  if (upright) g.rotate(Math.PI / 2);
  const w = 60 * um;
  const h = 26 * um;
  roundRect(g, -w / 2, -h / 2, w, h, 7 * um);
  g.fillStyle = c.cytoplasm;
  g.fill();
  g.strokeStyle = c.wall;
  g.lineWidth = 1.4 * um;
  g.stroke();
  roundRect(g, -w / 2 + um, -h / 2 + um, w - 2 * um, h - 2 * um, 6 * um);
  g.strokeStyle = c.membrane;
  g.lineWidth = 0.4 * um;
  g.stroke();
  roundRect(g, -w * 0.33, -h * 0.2, w * 0.66, h * 0.4, 5 * um);
  g.fillStyle = withAlpha(c.vacuole, 0.25);
  g.fill();
  g.strokeStyle = withAlpha(c.vacuole, 0.7);
  g.stroke();
  drawOrganelle(g, v.th, 'nucleus', -w * 0.38, 2.4 * um, 4 * um);
  const spots: [number, number, number][] = [];
  for (let i = 0; i < 9; i++) {
    const x = -w / 2 + (7 + i * 5.8) * um;
    spots.push([x, -h / 2 + 3.9 * um, 0], [x + 1.5 * um, h / 2 - 3.9 * um, 0]);
  }
  spots.push([w / 2 - 4 * um, 0, Math.PI / 2], [-w / 2 + 3.6 * um, -4.2 * um, Math.PI / 2]);
  for (const [x, y, a] of spots) drawOrganelle(g, v.th, 'chloroplast', x, y, 2.7 * um, { angle: a });
  g.restore();
  scaleBar(v, r.x + 8, r.y + r.h - 6, 10 * um, '10 µm');
}

/** Chloroplast im Schnitt (etwa 6 µm lang) mit Hülle, Stroma, Grana und Lamellen */
function chloroplast(v: PanelView, r: Rect, sel: Part): void {
  const g = v.g;
  const c = bioColors(v.th).chloroplast;
  const base = v.th.dark ? '#0f1a14' : '#ffffff';
  const w = Math.min(r.w * 0.96, r.h * 1.9);
  const h = w * 0.5;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const mark = v.th.series[3]!;
  const oval = (rx: number, ry: number) => {
    g.beginPath();
    g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  };
  g.save();
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 14;
  g.shadowOffsetY = 5;
  oval(w / 2, h / 2);
  g.fillStyle = mixColor(c, base, 0.45);
  g.fill();
  g.restore();
  const stroma = g.createRadialGradient(cx - w * 0.15, cy - h * 0.2, h * 0.1, cx, cy, w * 0.52);
  stroma.addColorStop(0, mixColor(c, base, 0.86));
  stroma.addColorStop(1, mixColor(c, base, sel === 'stroma' ? 0.6 : 0.72));
  oval(w / 2 - 7, h / 2 - 7);
  g.fillStyle = stroma;
  g.fill();
  for (const d of [0, 7]) {
    oval(w / 2 - d, h / 2 - d);
    g.strokeStyle = sel === 'huelle' ? mark : mixColor(c, '#000000', 0.3);
    g.lineWidth = sel === 'huelle' ? 3.5 : 2;
    g.stroke();
  }
  const membrane = sel === 'membran' ? mark : mixColor(c, '#000000', 0.35);
  const lumen = sel === 'innen' ? mark : mixColor(c, '#ffffff', 0.45);
  // Grana: Durchmesser etwa 0,5 µm bei 6 µm Länge
  const dw = w * 0.1;
  const dh = Math.max(5, h * 0.062);
  const stacks = [
    [-0.3, -0.04, 5], [-0.14, 0.17, 4], [-0.1, -0.2, 4], [0.06, 0.03, 6], [0.21, -0.17, 4], [0.24, 0.17, 4], [0.36, -0.01, 3],
  ] as const;
  g.lineCap = 'round';
  for (const [col, lw] of [[membrane, dh * 0.8], [lumen, dh * 0.3]] as const) {
    g.strokeStyle = col;
    g.lineWidth = lw;
    g.beginPath();
    for (let i = 1; i < stacks.length; i++) {
      const [x0, y0] = stacks[i - 1]!;
      const [x1, y1] = stacks[i]!;
      g.moveTo(cx + x0 * w, cy + y0 * h);
      g.lineTo(cx + x1 * w, cy + y1 * h);
    }
    g.stroke();
  }
  for (const [x, y, n] of stacks)
    for (let k = 0; k < n; k++) {
      const py = cy + y * h + (k - (n - 1) / 2) * dh * 1.12;
      roundRect(g, cx + x * w - dw / 2, py - dh / 2, dw, dh, dh / 2);
      g.fillStyle = lumen;
      g.fill();
      g.strokeStyle = membrane;
      g.lineWidth = Math.max(1.5, dh * 0.24);
      g.stroke();
    }
  // Tippflächen: Hülle außen, Stroma, Stapel und Innenraum
  v.hit('teil-stroma', { x: cx - w * 0.47, y: cy - h * 0.4, w: w * 0.94, h: h * 0.8 }, PART_NAME.stroma[v.lang]);
  v.hit('teil-huelle', { x: cx - w / 2, y: cy - h * 0.15, w: w * 0.08, h: h * 0.3 }, PART_NAME.huelle[v.lang]);
  v.hit('teil-membran', { x: cx - w * 0.36, y: cy - h * 0.22, w: w * 0.12, h: h * 0.36 }, PART_NAME.membran[v.lang]);
  v.hit('teil-innen', { x: cx + w * 0.005, y: cy - h * 0.14, w: w * 0.11, h: h * 0.34 }, PART_NAME.innen[v.lang]);
  // Zeiger zum gewählten Teil
  const to: Record<Part, [number, number]> = {
    huelle: [cx - w * 0.42, cy + h * 0.27],
    stroma: [cx - w * 0.28, cy + h * 0.26],
    membran: [cx - w * 0.3 + dw * 0.2, cy + h * 0.13],
    innen: [cx + w * 0.06, cy + h * 0.19],
  };
  const [tx, ty] = to[sel];
  const name = PART_NAME[sel][v.lang];
  const pw = Math.min(190, w * 0.55);
  const px = Math.max(r.x + 2, Math.min(r.x + r.w - pw - 2, tx - pw / 2));
  const py = Math.min(r.y + r.h - 26, cy + h / 2 + 10);
  arrow(v, px + pw / 2, py, tx, ty, mark, 2);
  plate(v, { x: px, y: py, w: pw, h: 24 }, name, mark, 13, true);
  scaleBar(v, r.x + r.w - w / 6 - 6, Math.max(r.y + 16, cy - h / 2 - 8), w / 6, '1 µm');
}

export function drawPlace(v: PanelView, r: Rect, z: number, part: Part): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.66, 0.66);
  const levels = [T(v, 'Blatt', 'Leaf'), T(v, 'Zelle', 'Cell'), 'Chloroplast'];
  fluidCard(v, a, () => {
    const cw = (a.w - 24 - 2 * 16) / 3;
    levels.forEach((name, i) => {
      const q: Rect = { x: a.x + 12 + i * (cw + 16), y: a.y + 10, w: cw, h: 30 };
      chip(v, q, `${i + 1}  ${name}`, z === i + 1, v.th.series[2]!);
      v.hit(`z-${i + 1}`, q, name);
      if (i < 2) label(v, '›', q.x + cw + 8, q.y + 15, { size: 20, align: 'center', color: v.th.muted });
    });
    const s: Rect = { x: a.x + 14, y: a.y + 52, w: a.w - 28, h: a.h - 82 };
    if (z === 1) {
      if (!photo(v, 'blatt', { x: s.x, y: s.y + s.h * 0.08, w: s.w, h: s.h * 0.84 })) drawnLeaf(v, s);
      const t = T(v, 'Im Blatt sitzen viele Zellen mit Chloroplasten.', 'The leaf holds many cells with chloroplasts.');
      label(v, t, a.x + a.w / 2, a.y + a.h - 16, { size: fit(v, t, 12.5, a.w - 20), align: 'center', color: v.th.muted });
    } else if (z === 2) {
      cell(v, s);
      const t = T(v, 'Palisadenzelle: Viele Chloroplasten liegen am Rand.', 'Palisade cell: many chloroplasts lie near the edge.');
      label(v, t, a.x + a.w / 2, a.y + a.h - 16, { size: fit(v, t, 12.5, a.w - 20), align: 'center', color: v.th.muted });
    } else {
      chloroplast(v, s, part);
      const t = T(v, 'Tippe die Teile an. Modellfarben.', 'Tap the parts. Model colours.');
      label(v, t, a.x + a.w / 2, a.y + a.h - 14, { size: fit(v, t, 12, a.w - 20), align: 'center', color: v.th.muted });
    }
  });
  const acc = v.th.series[2]!;
  if (z === 1)
    info(v, b, T(v, 'Ort der Fotosynthese', 'Where photosynthesis happens'), acc, T(v, 'Fotosynthese läuft vor allem in den Blättern. Dort fangen Zellen Licht ein. CO₂ kommt durch Spaltöffnungen hinein, Wasser durch die Leitbündel.', 'Photosynthesis happens mainly in the leaves. Their cells capture light. CO₂ enters through stomata, water through the veins.'), [], undefined, T(v, 'Im Blatt', 'In the leaf'));
  else if (z === 2)
    info(v, b, T(v, 'Die Pflanzenzelle', 'The plant cell'), acc, T(v, 'Die grünen Körperchen sind die Chloroplasten, jeder nur wenige Mikrometer lang. Nur dort läuft die Fotosynthese ab.', 'The green bodies are the chloroplasts, each only a few micrometres long. Photosynthesis happens only there.'));
  else
    info(
      v,
      b,
      v.hide ? T(v, 'Welcher Ort?', 'Which place?') : PART_NAME[part][v.lang],
      acc,
      v.hide ? T(v, 'Wo laufen die Lichtreaktionen, wo der Calvin-Zyklus? Überlege zuerst und decke dann auf.', 'Where do the light reactions run, where the Calvin cycle? Think first, then reveal.') : PART_TEXT[part][v.lang],
      [
        { name: T(v, 'Lichtreaktionen', 'Light reactions'), value: T(v, 'Membran', 'membrane') },
        { name: T(v, 'Calvin-Zyklus', 'Calvin cycle'), value: 'Stroma' },
        { name: T(v, 'Länge etwa', 'Length, about'), value: '5 µm' },
      ],
    );
}
