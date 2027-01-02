/** Ansichten „Endosymbiose“ (Schritt für Schritt) und „Belege prüfen“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, bioColors, card, cardTitle, chip, cover, drawOrganelle, fit, frame, label, loc, paragraph, split, wrap, type PanelView } from '../../../sim-core/bio';
import { TAU, bacterium, ball, capsule, centered, dnaRing, gradient, organelle, paper, ribosome, tag } from './draw';
import { FEATURES, LIKE, membranes, parseAnswers, type Feature, type Organelle, type Side } from './model';
import { ANCESTOR, FEATURE, ORG } from './names';

export interface Drag {
  x: number;
  y: number;
}

const STEP_TITLE = [
  ['Zwei Lebewesen', 'Two organisms'],
  ['Aufnahme', 'Uptake'],
  ['Leben zu zweit', 'Living together'],
  ['Gene wandern', 'Genes move'],
  ['Heute', 'Today'],
] as const;

const stepText = (v: PanelView, s: number, org: Organelle): string => {
  const a = loc(v, ANCESTOR[org]);
  const o = loc(v, ORG[org]);
  return [
    org === 'mito'
      ? T(v, `Eine große Wirtszelle (vermutlich mit den Archaeen verwandt) trifft auf ein ${a}. Ziehe das Bakterium in die Zelle.`, `A large host cell (probably related to the archaea) meets an ${a}. Drag the bacterium into the cell.`)
      : T(v, `Eine Zelle, die schon Mitochondrien hat, trifft auf ein ${a}. Ziehe es in die Zelle.`, `A cell that already has mitochondria meets a ${a}. Drag it into the cell.`),
    T(v, 'Die Zelle umschließt das Bakterium, ohne es zu verdauen. Wie das genau ablief, ist offen.', 'The cell encloses the bacterium without digesting it. How exactly this happened is open.'),
    T(v, 'Das Bakterium lebt und teilt sich im Inneren. Beide Partner haben Vorteile: Es entsteht eine dauerhafte Symbiose.', 'The bacterium lives and divides inside. Both partners benefit: a lasting symbiosis arises.'),
    T(v, 'Im Lauf sehr vieler Generationen gehen Gene verloren oder wandern in den Zellkern.', 'Over very many generations, genes are lost or move into the nucleus.'),
    T(v, `Aus dem Bakterium ist ein ${o} geworden. Allein kann es nicht mehr leben.`, `The bacterium has become a ${o.toLowerCase()}. It can no longer live on its own.`),
  ][s]!;
};

/** Wirtszelle mit Membran und Kern */
function host(v: PanelView, cx: number, cy: number, rx: number, ry: number, pocket: number, angle: number): void {
  const g = v.g;
  const c = bioColors(v.th);
  const path = (): void => {
    g.beginPath();
    for (let i = 0; i <= 90; i++) {
      const a = (i / 90) * TAU;
      let d = a - angle;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      // Einstülpung und zwei Lippen daneben
      const s = 1 + 0.025 * Math.sin(a * 5 + 1) - pocket * 0.5 * Math.exp(-((d / 0.36) ** 4)) + pocket * 0.14 * Math.exp(-(((Math.abs(d) - 0.54) / 0.13) ** 2));
      const x = cx + Math.cos(a) * rx * s;
      const y = cy + Math.sin(a) * ry * s;
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    }
    g.closePath();
  };
  path();
  g.fillStyle = gradient(v, cx, cy, Math.max(rx, ry), v.th.series[5]!, 0.86);
  g.fill();
  g.lineJoin = 'round';
  g.strokeStyle = c.membrane;
  g.lineWidth = Math.max(3, rx * 0.035);
  g.stroke();
}

/** Lage der Wirtszelle in der Fläche (breit: Bakterium rechts daneben, schmal: darunter) */
function layout(m: Rect, step: number) {
  const tall = m.w < 420;
  // schmal und schon aufgenommen: die Zelle füllt die ganze Fläche
  const alone = tall && step > 0;
  const rx = tall ? m.w * 0.44 : m.w * 0.33;
  const ry = alone ? m.h * 0.43 : tall ? m.h * 0.33 : m.h * 0.42;
  const cx = tall ? m.x + m.w / 2 : m.x + rx + 8;
  const cy = alone ? m.y + m.h * 0.5 : tall ? m.y + ry + 6 : m.y + m.h * 0.48;
  const l = tall ? Math.min(m.w * 0.27, m.h * 0.34) : Math.min(rx * 0.62, m.w * 0.24);
  const out: Drag = tall ? { x: m.x + m.w - l / 2 - 14, y: m.y + m.h - l * 0.5 - 6 } : { x: m.x + m.w - l / 2 - 16, y: cy };
  return { tall, rx, ry, cx, cy, l, out };
}

function cellScene(v: PanelView, m: Rect, step: number, org: Organelle, drag: Drag | null, drop: () => void, move: (d: Drag | null) => void): void {
  const g = v.g;
  const { tall, rx, ry, cx, cy, l, out } = layout(m, step);
  const h = l * 0.5;
  const angle = tall ? 1.35 : 0;
  const ux = Math.cos(angle);
  const uy = Math.sin(angle);
  host(v, cx, cy, rx, ry, step === 1 ? 1 : 0, angle);
  const nx = cx - rx * 0.38;
  const ny = cy - ry * 0.18;
  const nr = Math.min(rx, ry) * 0.33;
  drawOrganelle(g, v.th, 'nucleus', nx, ny, nr);
  if (org === 'plastid') for (const [fx, fy, a] of [[-0.35, 0.55, 0.3], [0.1, -0.68, -0.25], [0.55, -0.4, 0.9]] as const) drawOrganelle(g, v.th, 'mitochondrion', cx + fx * rx, cy + fy * ry, Math.min(rx, ry) * 0.14, { angle: a });
  const inX = cx + rx * 0.3;
  const inY = cy + ry * 0.28;
  const sac = (x: number, y: number, w: number, hh: number): void => {
    // Vesikelmembran aus der Wirtszelle
    g.beginPath();
    g.ellipse(x, y, w, hh, 0, 0, TAU);
    g.fillStyle = withAlpha(paper(v), 0.55);
    g.fill();
    g.strokeStyle = bioColors(v.th).membrane;
    g.lineWidth = Math.max(2.5, rx * 0.022);
    g.stroke();
  };
  if (step === 0) {
    const pos = drag ?? out;
    if (!drag && !v.still) pos.y += Math.sin(v.time * 1.6) * 3;
    // Geißel
    g.strokeStyle = mixColor(org === 'mito' ? bioColors(v.th).mitochondrion : v.th.series[5]!, '#000000', 0.15);
    g.lineWidth = 2;
    if (org === 'mito') {
      g.beginPath();
      for (let i = 0; i <= 24; i++) g.lineTo(pos.x + (i / 24) * l * 0.34 - l * 0.08, pos.y + h / 2 + (i / 24) * h * 0.8 + Math.sin(i * 0.8 + v.time * 5) * 4);
      g.stroke();
    }
    bacterium(v, pos.x, pos.y, l, h, org);
    if (tall) tag(v, loc(v, ANCESTOR[org]), pos.x - l / 2 - 78, pos.y + h * 0.3, m);
    else tag(v, loc(v, ANCESTOR[org]), pos.x, pos.y - h / 2 - 14, m);
    // Pfeil zur Zelle
    if (!drag) {
      const from: Drag = tall ? { x: out.x - l * 0.6, y: out.y - h * 0.5 } : { x: out.x - 6, y: out.y + h / 2 + 34 };
      const to: Drag = { x: cx + rx * ux * 0.72, y: cy + ry * uy * 0.72 + (tall ? 0 : ry * 0.2) };
      g.strokeStyle = v.th.muted;
      g.lineWidth = 2;
      g.setLineDash([6, 5]);
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.quadraticCurveTo((from.x + to.x) / 2, tall ? from.y : Math.max(from.y, to.y) + 18, to.x, to.y);
      g.stroke();
      g.setLineDash([]);
      ball(v, to.x, to.y, 4.5, v.th.muted);
    }
    const zone: Rect = { x: pos.x - l / 2 - 8, y: pos.y - h / 2 - 12, w: l + 16, h: h + 24 };
    v.grab(
      'bakterium',
      zone,
      (x, y) => move({ x: Math.max(m.x + l / 2, Math.min(m.x + m.w - l / 2, x)), y: Math.max(m.y + h, Math.min(m.y + m.h - h, y)) }),
      // erst beim Loslassen zählt, ob es in der Zelle liegt
      drop,
    );
  } else if (step === 1) {
    // das Bakterium liegt in der Einstülpung, die Membran der Wirtszelle legt sich darum
    const x = cx + rx * ux * 0.78;
    const y = cy + ry * uy * 0.78;
    bacterium(v, x, y, l * 0.8, h * 0.8, org);
    tag(v, T(v, 'Einstülpung', 'infolding'), tall ? x : x - l * 0.5, tall ? y - h * 0.4 - 30 : y - h * 0.4 - 30, m);
  } else if (step === 2 || step === 3) {
    const list = step === 2 ? ([[inX, inY - ry * 0.12, 1], [cx + rx * 0.1, cy + ry * 0.62, 0.72]] as const) : ([[inX, inY, 1]] as const);
    for (const [x, y, s] of list) {
      sac(x, y, l * 0.57 * s, l * 0.41 * s);
      bacterium(v, x, y, l * 0.86 * s, h * 0.86 * s, org, { pinch: step === 2 && s === 1 ? 0.5 : 0 });
    }
    if (step === 3) {
      for (let i = 0; i < 4; i++) {
        const u = (i / 4 + (v.still ? 0.12 : v.time * 0.14)) % 1;
        const x = inX + (nx - inX) * u;
        const y = inY + (ny - inY) * u - Math.sin(u * Math.PI) * ry * 0.34;
        dnaRing(v, x, y, 8, 5, 2.2);
      }
      tag(v, T(v, 'DNA-Stücke', 'pieces of DNA'), (inX + nx) / 2, (inY + ny) / 2 + 12, m);
    }
  } else {
    const draw = org === 'mito' ? 'mito' : 'plastid';
    for (const [x, y, s] of [[inX, inY, 1], [cx + rx * 0.22, cy - ry * 0.52, 0.62], [cx - rx * 0.3, cy + ry * 0.58, 0.62]] as const) organelle(v, x, y, l * 1.05 * s, h * 1.05 * s, draw, s === 1);
    tag(v, loc(v, ORG[org]), inX, inY + h * 0.55 + 14, m);
  }
  tag(v, T(v, 'Zellkern', 'nucleus'), nx, ny - nr - 12, m);
  tag(v, T(v, 'Wirtszelle', 'host cell'), cx - rx * 0.6, cy + ry * 0.27, m);
}

export function drawEndo(v: PanelView, r: Rect, step: number, org: Organelle, drag: Drag | null, move: (d: Drag | null) => void, dropped: (inside: boolean) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.6, 0.55);
  card(v, p, v.th.series[0]);
  const y0 = cardTitle(v, p, `${T(v, 'Endosymbiose', 'Endosymbiosis')}: ${loc(v, ORG[org])}`, v.th.series[0], loc(v, ORG[org]));
  const m: Rect = { x: p.x + 8, y: y0, w: p.w - 16, h: p.y + p.h - y0 - 24 };
  // letzte Lage beim Ziehen: zwischen zwei Bildern kann schon losgelassen werden
  let last = drag;
  cellScene(
    v,
    m,
    step,
    org,
    drag,
    () => {
      const a = layout(m, step);
      const d = last ?? a.out;
      dropped(((d.x - a.cx) / a.rx) ** 2 + ((d.y - a.cy) / a.ry) ** 2 < 1.1);
    },
    (d) => {
      last = d;
      move(d);
    },
  );
  label(v, T(v, 'Modell, Größen nicht maßstäblich', 'model, sizes not to scale'), p.x + p.w / 2, p.y + p.h - 13, { size: 11.5, align: 'center', color: v.th.muted });

  card(v, q);
  const x = q.x + 12;
  const w = q.w - 24;
  let top = q.y + 10;
  (['mito', 'plastid'] as const).forEach((o, i) => {
    const z: Rect = { x: x + i * ((w - 6) / 2 + 6), y: top, w: (w - 6) / 2, h: 30 };
    chip(v, z, loc(v, ORG[o]), o === org, o === 'mito' ? bioColors(v.th).mitochondrion : bioColors(v.th).chloroplast, 13);
    v.hit(`org-${o}`, z, loc(v, ORG[o]));
  });
  top += 37;
  const sw = (w - 4 * 6) / 5;
  STEP_TITLE.forEach(([de, en], i) => {
    const z: Rect = { x: x + i * (sw + 6), y: top, w: sw, h: 30 };
    chip(v, z, String(i + 1), i === step, v.th.series[0]!, 14);
    v.hit(`s-${i}`, z, `${i + 1}. ${T(v, de, en)}`);
  });
  top += 38;
  label(v, T(v, STEP_TITLE[step]![0], STEP_TITLE[step]![1]), x, top + 8, { size: 15, weight: 700 });
  top += 21;
  const hide = v.hide;
  // Lupe auf das Organell: Hüllen zählen
  const magH = f.narrow ? 0 : Math.min(150, q.h * 0.34);
  const count = membranes(step);
  const factH = f.narrow ? 74 : 92;
  const textH = q.y + q.h - 10 - top - magH - factH;
  paragraph(v, stepText(v, step, org), x, top, w, { size: f.narrow ? 13 : 14, maxH: textH - 4 });
  if (magH > 60) {
    const y = top + textH;
    const oh = Math.min(magH - 30, w * 0.36);
    const ox = x + w / 2;
    const oy = y + (magH - 22) / 2;
    if (step >= 4) organelle(v, ox, oy, oh * 2.2, oh, org);
    else if (step >= 2) {
      g.beginPath();
      g.ellipse(ox, oy, oh * 1.25, oh * 0.64, 0, 0, TAU);
      g.strokeStyle = bioColors(v.th).membrane;
      g.lineWidth = 4;
      g.stroke();
      bacterium(v, ox, oy, oh * 2.05, oh * 0.96, org);
    } else bacterium(v, ox, oy, oh * 2.05, oh, org);
    label(v, step >= 4 ? T(v, 'im Anschnitt vergrößert', 'enlarged section') : T(v, 'vergrößert', 'enlarged'), ox, y + magH - 9, { size: 11.5, align: 'center', color: v.th.muted });
  }
  const fy = q.y + q.h - factH - 6;
  roundRect(g, x, fy, w, factH, 9);
  g.fillStyle = withAlpha(v.th.text, 0.045);
  g.fill();
  const head = step === 0 ? T(v, 'Eigene Membran des Bakteriums: 1', 'The bacterium’s own membrane: 1') : step === 1 ? T(v, 'Eine zweite Hülle entsteht', 'A second envelope is forming') : T(v, `Hüllen ums Bakterium: ${hide ? '?' : count}`, `Envelopes around the bacterium: ${hide ? '?' : count}`);
  label(v, head, x + 8, fy + 13, { size: fit(v, head, 13.5, w - 16, 700), weight: 700 });
  const note = hide
    ? T(v, 'Zähle die Hüllen und erkläre, woher jede stammen könnte.', 'Count the envelopes and explain where each might come from.')
    : step === 0
      ? T(v, 'Gezeichnet ist die Membran vereinfacht als eine Linie.', 'For simplicity the membrane is drawn as one line.')
      : T(v, 'Schulbuchmodell: innen die Membran des Bakteriums, außen die der Wirtszelle. Neuere Befunde: Auch die äußere stammt wohl vom Bakterium (offen).', 'Textbook model: inner membrane from the bacterium, outer from the host. Newer findings: the outer one probably also comes from the bacterium (open).');
  paragraph(v, note, x + 8, fy + 24, w - 16, { size: 12, maxH: factH - 27 });
}

/* ---------- Belege prüfen ---------- */

type Column = 'b' | 'o' | 'z';

function figure(v: PanelView, m: Rect, col: Column, feat: Feature, org: Organelle): string {
  const g = v.g;
  const c = bioColors(v.th);
  const cx = m.x + m.w / 2;
  const cy = m.y + m.h / 2;
  const s = Math.min(m.w / 2.1, m.h / 1.35);
  const orgColor = org === 'mito' ? c.mitochondrion : c.chloroplast;
  const blob = (x: number, y: number, rx: number, ry: number, color: string, width = 2.5): void => {
    g.beginPath();
    g.ellipse(x, y, rx, ry, 0, 0, TAU);
    g.fillStyle = gradient(v, x, y, Math.max(rx, ry), color, 0.82);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = width;
    g.stroke();
  };
  /** Bakterium bzw. Organell als Kapsel; das Organell mit doppelter Hülle */
  const capsuleBody = (x: number, y: number, w: number, h: number, color: string, double = false): void => {
    capsule(g, x, y, w, h);
    g.fillStyle = gradient(v, x, y, w / 2, color, 0.82);
    g.fill();
    g.strokeStyle = color;
    g.lineWidth = 2.5;
    g.stroke();
    if (!double) return;
    capsule(g, x, y, w - 11, h - 11);
    g.lineWidth = 1.6;
    g.stroke();
  };
  const cellBlob = (): void => blob(cx, cy, Math.min(m.w * 0.46, s), m.h * 0.46, v.th.series[5]!, 3);
  const bac = (pinch = 0): void => bacterium(v, cx, cy, s * 1.7, s * 0.85, org, { pinch });
  const orgBody = (): void => organelle(v, cx, cy, s * 1.8, s * 0.95, org, false);
  if (feat === 'dna') {
    if (col === 'z') {
      cellBlob();
      drawOrganelle(g, v.th, 'nucleus', cx, cy, Math.min(m.h * 0.34, s * 0.6), { alpha: 0.35 });
      g.strokeStyle = v.th.series[4]!;
      g.lineWidth = 2.6;
      for (let i = 0; i < 4; i++) {
        g.beginPath();
        for (let k = 0; k <= 14; k++) g.lineTo(cx - s * 0.34 + (k / 14) * s * 0.68, cy + (i - 1.5) * s * 0.2 + Math.sin(k * 0.9 + i) * s * 0.05);
        g.stroke();
      }
      return T(v, 'linear, im Zellkern', 'linear, in the nucleus');
    }
    if (col === 'b') capsuleBody(cx, cy, Math.min(m.w * 0.92, s * 2.1), Math.min(m.h * 0.8, s * 1.15), org === 'mito' ? c.mitochondrion : v.th.series[5]!);
    else capsuleBody(cx, cy, Math.min(m.w * 0.92, s * 2.1), Math.min(m.h * 0.8, s * 1.15), orgColor, true);
    for (const d of col === 'o' ? [-0.4, 0.4] : [0]) dnaRing(v, cx + d * s, cy, s * (col === 'o' ? 0.24 : 0.46), s * (col === 'o' ? 0.18 : 0.3), 2.8);
    return T(v, 'ringförmig, kein Kern', 'circular, no nucleus');
  }
  if (feat === 'rib') {
    const big = col === 'z';
    if (col === 'z') cellBlob();
    else capsuleBody(cx, cy, Math.min(m.w * 0.92, s * 2.1), Math.min(m.h * 0.86, s * 1.2), col === 'b' ? (org === 'mito' ? c.mitochondrion : v.th.series[5]!) : orgColor, col === 'o');
    const rr = s * (big ? 0.11 : 0.082);
    for (const [fx, fy] of [[-0.45, -0.12], [0, 0.2], [0.45, -0.14], [-0.1, -0.28], [0.3, 0.26], [-0.4, 0.24]] as const) ribosome(v, cx + fx * s, cy + fy * s, rr, big);
    return big ? T(v, 'größer: 80S', 'larger: 80S') : T(v, 'klein: 70S', 'small: 70S');
  }
  if (feat === 'teil') {
    if (col === 'z') {
      cellBlob();
      g.strokeStyle = withAlpha(v.th.muted, 0.9);
      g.lineWidth = 1.5;
      const w = Math.min(m.w * 0.34, s * 0.75);
      for (let i = -2; i <= 2; i++) {
        g.beginPath();
        g.moveTo(cx - w, cy);
        g.quadraticCurveTo(cx, cy + i * s * 0.36, cx + w, cy);
        g.stroke();
      }
      for (let i = -1; i <= 1; i++)
        for (const d of [-1, 1]) {
          roundRect(g, cx + d * w * 0.4 - 3, cy + i * s * 0.17 - s * 0.07, 6, s * 0.14, 3);
          g.fillStyle = v.th.series[4]!;
          g.fill();
        }
      return T(v, 'Mitose mit Spindel', 'mitosis with spindle');
    }
    if (col === 'b') bac(0.75);
    else for (const d of [-1, 1]) organelle(v, cx + d * s * 0.47, cy, s * 0.96, s * 0.72, org, false);
    return T(v, 'schnürt sich durch', 'pinches in two');
  }
  if (feat === 'huelle') {
    if (col === 'z') {
      cellBlob();
      return T(v, 'Zellmembran: 1', 'cell membrane: 1');
    }
    if (col === 'b') {
      bacterium(v, cx, cy, s * 1.65, s * 0.82, org, { outer: true, inside: false });
      dnaRing(v, cx, cy, s * 0.3, s * 0.15);
    }
    else orgBody();
    return T(v, '2 Membranen', '2 membranes');
  }
  if (feat === 'folge') {
    // kleiner Stammbaum: Welche Folgen ähneln sich?
    const names = col === 'b' ? [loc(v, ANCESTOR[org]), T(v, 'andere Bakterien', 'other bacteria')] : col === 'o' ? [loc(v, ORG[org]), loc(v, ANCESTOR[org])] : [T(v, 'Zellkern', 'nucleus'), T(v, 'Archaeen', 'archaea')];
    const colr = col === 'z' ? v.th.series[5]! : orgColor;
    const y1 = m.y + m.h * 0.28;
    const y2 = m.y + m.h * 0.72;
    const x0 = m.x + 4;
    const x1 = x0 + Math.min(34, m.w * 0.1);
    const x2 = x1 + Math.min(26, m.w * 0.08);
    g.strokeStyle = v.th.text;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x0, cy);
    g.lineTo(x1, cy);
    g.moveTo(x2, y1);
    g.lineTo(x1, y1);
    g.lineTo(x1, y2);
    g.lineTo(x2, y2);
    g.stroke();
    [y1, y2].forEach((y, i) => {
      ball(v, x2, y, 4, i === 1 && col === 'b' ? v.th.muted : colr);
      const room = m.x + m.w - x2 - 8;
      const size = Math.min(...names[i]!.split(' ').map((word) => fit(v, word, 12.5, room, 600)));
      const lines = wrap(v, names[i]!, room, size, 600);
      lines.forEach((ln, j) => label(v, ln, x2 + 8, y + (j - (lines.length - 1) / 2) * 14, { size, weight: 600 }));
    });
    return col === 'o' ? T(v, 'nächste Verwandte: Bakterien', 'closest relatives: bacteria') : col === 'b' ? T(v, 'Gruppe der Bakterien', 'among the bacteria') : T(v, 'anderer Zweig', 'another branch');
  }
  // Proteine: wo werden die meisten gebaut?
  if (col === 'b') {
    bac();
    return T(v, 'an eigenen Ribosomen', 'on its own ribosomes');
  }
  if (col === 'o') {
    if (v.hide) {
      orgBody();
      return '?';
    }
    organelle(v, cx + s * 0.22, cy, s * 1.4, s * 0.76, org, false);
    const x0 = m.x + s * 0.24;
    for (const d of [-0.34, 0.34]) ribosome(v, x0, cy + d * s, s * 0.09, true);
    g.strokeStyle = v.th.series[3]!;
    g.lineWidth = 2.4;
    for (const d of [-0.34, 0.34]) {
      g.beginPath();
      g.moveTo(x0 + s * 0.14, cy + d * s);
      g.lineTo(x0 + s * 0.36, cy + d * s * 0.5);
      g.stroke();
      ball(v, x0 + s * 0.38, cy + d * s * 0.46, 3.5, v.th.series[3]!);
    }
    return T(v, 'meist im Zellplasma gebaut', 'mostly built in the cytoplasm');
  }
  cellBlob();
  drawOrganelle(g, v.th, 'nucleus', cx - s * 0.36, cy, Math.min(m.h * 0.24, s * 0.34));
  for (const [fx, fy] of [[0.2, -0.18], [0.46, 0.1], [0.18, 0.24]] as const) ribosome(v, cx + fx * s, cy + fy * s, s * 0.09, true);
  return T(v, '80S-Ribosomen im Plasma', '80S ribosomes in cytoplasm');
}

export function drawEvidence(v: PanelView, r: Rect, feat: Feature, org: Organelle, answers: string): void {
  const g = v.g;
  const f = frame(r);
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  const a = parseAnswers(answers);
  let top = r.y + f.pad;
  const cols = f.narrow ? 3 : 6;
  const cw = (W - (cols - 1) * 6) / cols;
  FEATURES.forEach((id, i) => {
    const z: Rect = { x: x + (i % cols) * (cw + 6), y: top + Math.floor(i / cols) * 35, w: cw, h: 30 };
    const done = !v.hide && a[id] !== undefined;
    const text = `${loc(v, FEATURE[id])}${done ? (a[id] === LIKE[id] ? ' ✓' : ' ✗') : ''}`;
    chip(v, z, text, id === feat, v.th.series[0]!, 13);
    v.hit(`m-${id}`, z, text);
  });
  top += Math.ceil(6 / cols) * 35 + 3;

  const footH = f.narrow ? 138 : 92;
  const areaH = r.y + r.h - f.pad - footH - 8 - top;
  const heads: Record<Column, string> = { b: T(v, 'Bakterium heute', 'Bacterium today'), o: loc(v, ORG[org]), z: T(v, 'Wirtszelle selbst', 'Host cell itself') };
  (['b', 'o', 'z'] as const).forEach((col, i) => {
    const q: Rect = f.narrow ? { x, y: top + i * ((areaH + 6) / 3), w: W, h: (areaH + 6) / 3 - 6 } : { x: x + i * ((W + 10) / 3), y: top, w: (W + 10) / 3 - 10, h: areaH };
    card(v, q, col === 'o' ? v.th.series[3] : undefined);
    let text: string;
    if (f.narrow) {
      const m: Rect = { x: q.x + 6, y: q.y + 4, w: q.w * 0.48, h: q.h - 8 };
      const photoShown = col === 'b' && org === 'plastid' && feat !== 'folge';
      text = figure(v, m, col, feat, org);
      const tx = q.x + q.w * 0.53;
      const tw = q.w * 0.47 - 10;
      const head = photoShown ? 20 : q.h / 2 - 16;
      label(v, heads[col], tx, q.y + head, { size: fit(v, heads[col], 13.5, tw, 700), weight: 700 });
      const used = paragraph(v, v.hide && feat === 'prot' ? '?' : text, tx, q.y + head + 10, tw, { size: 12.5, maxH: photoShown ? 34 : q.h / 2 + 4 });
      if (photoShown) {
        const pr: Rect = { x: tx, y: q.y + head + 14 + used, w: tw, h: q.h - head - used - 20 };
        if (pr.h > 24 && cover(v, 'cyanobakterien', pr, 6)) tag(v, T(v, 'Foto', 'photo'), pr.x + 22, pr.y + pr.h - 11, pr, 11);
      }
    } else {
      label(v, heads[col], q.x + q.w / 2, q.y + 18, { size: fit(v, heads[col], 15, q.w - 16, 700), weight: 700, align: 'center' });
      const withPic = col === 'b' && org === 'plastid';
      const ph = withPic ? Math.min(q.h * 0.28, 110) : 0;
      const m: Rect = { x: q.x + 10, y: q.y + 34, w: q.w - 20, h: q.h - 34 - 44 - ph };
      text = figure(v, m, col, feat, org);
      if (withPic) {
        const pr: Rect = { x: q.x + 10, y: m.y + m.h + 2, w: q.w - 20, h: ph - 20 };
        if (cover(v, 'cyanobakterien', pr, 8)) label(v, T(v, 'Foto: Cyanobakterien', 'Photo: cyanobacteria'), q.x + q.w / 2, pr.y + pr.h + 10, { size: 11, align: 'center', color: v.th.muted });
      }
      centered(v, v.hide && feat === 'prot' ? '?' : text, q.x + q.w / 2, q.y + q.h - 24, q.w - 16, 13.5);
    }
  });

  const y = r.y + r.h - f.pad - footH;
  const foot: Rect = { x, y, w: W, h: footH };
  card(v, foot);
  const ask = T(v, `${loc(v, FEATURE[feat])}: Wem gleicht das ${loc(v, ORG[org])}?`, `${loc(v, FEATURE[feat])}: which does the ${loc(v, ORG[org]).toLowerCase()} resemble?`);
  label(v, ask, x + 12, y + 17, { size: fit(v, ask, 14, W - 24, 700), weight: 700 });
  const bw = f.narrow ? (W - 30) / 2 : 200;
  const mine = a[feat];
  (
    [
      ['b', T(v, 'dem Bakterium', 'the bacterium')],
      ['z', T(v, 'der Wirtszelle', 'the host cell')],
    ] as const
  ).forEach(([side, text], i) => {
    const z: Rect = { x: x + 12 + i * (bw + 6), y: y + 32, w: bw, h: 32 };
    chip(v, z, text, mine === side, v.th.series[(side as Side) === 'b' ? 2 : 5]!, 13.5);
    v.hit(`a-${side}`, z, text);
  });
  const right = mine === LIKE[feat];
  const why = !mine
    ? T(v, 'Vergleiche die Bilder und entscheide.', 'Compare the pictures and decide.')
    : v.hide
      ? T(v, 'Begründe deine Wahl.', 'Give reasons for your choice.')
      : `${right ? T(v, 'Richtig.', 'Correct.') : T(v, 'Noch einmal prüfen.', 'Check again.')} ${right ? EXPLAIN[feat][v.lang] : ''}`;
  const wx = f.narrow ? x + 12 : x + 24 + 2 * bw;
  const wy = f.narrow ? y + 72 : y + 30;
  paragraph(v, why, wx, wy, x + W - wx - 10, { size: 12.5, maxH: y + footH - wy - 6 });
}

const EXPLAIN: Record<Feature, { de: string; en: string }> = {
  dna: { de: 'Eigene ringförmige DNA, wie bei Bakterien.', en: 'Its own circular DNA, as in bacteria.' },
  rib: { de: 'Organellen haben kleine 70S-Ribosomen wie Bakterien.', en: 'Organelles have small 70S ribosomes like bacteria.' },
  teil: { de: 'Sie entstehen nur durch Teilung aus Vorhandenen.', en: 'They arise only by division of existing ones.' },
  huelle: { de: 'Zwei Membranen passen zur Aufnahme eines Bakteriums.', en: 'Two membranes fit the uptake of a bacterium.' },
  folge: { de: 'Die Basenfolge stellt sie mitten unter die Bakterien. Ein starker Beleg.', en: 'Their base sequence places them among the bacteria. Strong evidence.' },
  prot: { de: 'Hier nicht wie ein Bakterium: Viele Gene liegen heute im Zellkern.', en: 'Here unlike a bacterium: many genes are now in the nucleus.' },
};

