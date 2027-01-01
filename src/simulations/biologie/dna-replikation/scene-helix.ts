/** Ansicht „Doppelhelix“: drehbare, entwindbare Helix und ein einzelnes Nukleotid. */
import { drawArrowHead, mixColor, roundRect, type Rect } from '../../../sim-core';
import { baseColor, card, cardTitle, label, paragraph, type BioView } from '../../../sim-core/bio';
import { ball, dnaColors, tag } from './common';
import { drawHelix, helixAt, type HelixSpec, type Part } from './helix3d';
import { BP_PER_TURN, GROOVE_DEG, strandAngle, TEMPLATE } from './model';

export interface HelixState {
  rot: number;
  windung: number;
  part: Part;
  hide: boolean;
}

const BP = 20;

export interface HelixLayout {
  /** Bereich, in dem Ziehen die Helix dreht */
  drag: Rect;
}

export function drawHelixView(v: BioView, r: Rect, s: HelixState): HelixLayout {
  const narrow = r.w < 620;
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const pad = 10;
  const left: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: r.h * 0.63 } : { x: pad, y: pad, w: r.w * 0.62 - pad, h: r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + 6, w: r.w - 2 * pad, h: r.h - left.h - pad * 2 - 6 } : { x: left.x + left.w + 10, y: pad, w: r.w - left.w - 2 * pad - 10, h: r.h - 2 * pad };

  const rise = Math.min((left.h - 84) / BP, narrow ? 19 : 29);
  const radius = Math.min(rise / 0.34, left.w * (narrow ? 0.19 : 0.2));
  const spec: HelixSpec = {
    orient: 'vertical',
    seq: TEMPLATE.slice(0, BP),
    cx: left.x + left.w * (narrow ? 0.47 : 0.5),
    cy: left.y + left.h / 2,
    rise,
    radius,
    rot: s.rot,
    windung: s.windung,
    colors: [col.old, col.partner],
    phosphate: col.phosphate,
    letters: rise >= 17,
    part: s.part,
  };
  drawHelix(v, spec);

  // Richtungen an allen vier Enden
  const end = (strand: 'a' | 'b', bp: number, text: string) => {
    const p = helixAt(spec, strand, bp);
    const side = p.x < spec.cx - 2 ? -1 : 1;
    tag(v, text, p.x + side * 16, p.y + (bp < 0 ? 10 : -10), { color: spec.colors[strand === 'a' ? 0 : 1], size: 13, min: left.x, max: left.x + left.w });
  };
  end('a', -0.4, '5′');
  end('a', BP - 0.6, '3′');
  end('b', -0.4, '3′');
  end('b', BP - 0.6, '5′');

  if (s.windung > 0.85) {
    if (!s.hide) drawGrooves(v, spec, left, narrow);
    // Maße rechts
    const x = Math.min(spec.cx + radius + (narrow ? 14 : 30), left.x + left.w - 62);
    const h = BP_PER_TURN * rise;
    const y0 = spec.cy - h / 2;
    bracket(v, x, y0, y0 + h);
    const turn = s.hide ? '?' : `${v.fmt.num(3.4, 1)} nm`;
    label(v, turn, x + 8, spec.cy - 8, { size: 13, weight: 700, halo: true });
    label(v, narrow || s.hide ? T('1 Windung', '1 turn') : T('1 Windung ≈ 10 Paare', '1 turn ≈ 10 pairs'), x + 8, spec.cy + 9, { size: 11.5, color: v.th.muted, halo: true });
  }
  // Dicke oben, Abstand unten
  const top = spec.cy - (BP / 2) * rise - 24;
  if (top > left.y + 6) {
    hBracket(v, spec.cx - radius, spec.cx + radius, top);
    label(v, s.hide ? '?' : '2 nm', spec.cx, top - 9, { size: 12.5, weight: 700, align: 'center', halo: true });
  }
  label(v, s.hide ? T('Basenpaar-Abstand: ?', 'pair spacing: ?') : T(`Basenpaar-Abstand ${v.fmt.num(0.34, 2)} nm`, `pair spacing ${v.fmt.num(0.34, 2)} nm`), left.x + 2, left.y + left.h - 6, { size: 11.5, color: v.th.muted });
  if (s.windung < 0.05) label(v, T('entwunden: eine Leiter', 'untwisted: a ladder'), left.x + 2, left.y + 8, { size: 13, weight: 650 });

  // unten rechts neben der Helix: echte DNA, falls Platz ist
  const px = spec.cx + radius + 40;
  const py = spec.cy + (BP_PER_TURN * rise) / 2 + 10;
  drawStrawberry(v, { x: px, y: py, w: left.x + left.w - px, h: left.y + left.h - py - 2 });

  drawNucleotideCard(v, right, s, narrow);
  return { drag: left };
}

/** Foto: aus Erdbeeren gewonnene DNA (ohne Foto entfällt der Hinweis samt Bild) */
function drawStrawberry(v: BioView, r: Rect): void {
  const img = v.image('strawberry');
  if (!img || img.width <= 0 || r.w < 104 || r.h < 74) return;
  // Ausschnitt ohne durchsichtigen Rand: 353 × 377 von 384 × 512
  const h = Math.min(100, r.h - 16);
  const w = h * (353 / 377);
  const k = img.width / 384;
  const cx = r.x + r.w / 2;
  const y = r.y + r.h - h - 16;
  v.g.drawImage(img, 16 * k, 68 * k, 353 * k, 377 * k, cx - w / 2, y, w, h);
  label(v, v.lang === 'de' ? 'DNA aus Erdbeeren' : 'DNA from strawberries', cx, y + h + 9, { size: 11, align: 'center', color: v.th.muted });
}

function bracket(v: BioView, x: number, y0: number, y1: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x - 5, y0);
  g.lineTo(x, y0);
  g.lineTo(x, y1);
  g.lineTo(x - 5, y1);
  g.stroke();
  g.restore();
}

function hBracket(v: BioView, x0: number, x1: number, y: number): void {
  const g = v.g;
  g.save();
  g.strokeStyle = v.th.muted;
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(x0, y + 4);
  g.lineTo(x0, y);
  g.lineTo(x1, y);
  g.lineTo(x1, y + 4);
  g.stroke();
  g.restore();
}

/** Große und kleine Furche auf der Vorderseite mit Zeigern markieren */
function drawGrooves(v: BioView, spec: HelixSpec, box: Rect, narrow: boolean): void {
  const mid = (spec.seq.length - 1) / 2;
  // Platz, an dem Strang a ganz vorn ist (θ = 3π/2 im senkrechten Bild)
  const k = strandAngle('a', 1, 0, spec.windung) - strandAngle('a', 0, 0, spec.windung);
  const front = (strand: 'a' | 'b') => mid + (1.5 * Math.PI - strandAngle(strand, 0, spec.rot, spec.windung)) / k;
  const per = (2 * Math.PI) / k;
  const gap = (GROOVE_DEG * Math.PI) / 180 / k;
  const wrapNear = (bp: number, goal: number) => bp + Math.round((goal - bp) / per) * per;
  const a = front('a');
  const minor = wrapNear(a - gap / 2, mid + 3.5);
  const major = wrapNear(a + (per - gap) / 2, mid - 3.5);
  for (const [bp, text] of [
    [minor, v.lang === 'de' ? 'kleine Furche' : 'minor groove'],
    [major, v.lang === 'de' ? 'große Furche' : 'major groove'],
  ] as const) {
    const y = spec.cy - (bp - mid) * spec.rise;
    const x1 = spec.cx - spec.radius - (narrow ? 4 : 22);
    const g = v.g;
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.3;
    g.beginPath();
    g.moveTo(x1, y);
    g.lineTo(spec.cx - spec.radius * 0.35, y);
    g.stroke();
    drawArrowHead(g, spec.cx - spec.radius * 0.35, y, 0, 8, v.th.text);
    g.restore();
    const parts = text.split(' ');
    if (narrow) parts.forEach((t, i) => label(v, t, box.x + 2, y - 7 + i * 15, { size: 12, weight: 650, halo: true }));
    else label(v, text, x1 - 6, y, { size: 13, weight: 650, align: 'right', halo: true });
  }
}

/** Ein Nukleotid als Bauplan: Phosphat, Zucker (Desoxyribose), Base */
function drawNucleotideCard(v: BioView, r: Rect, s: HelixState, narrow: boolean): void {
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const g = v.g;
  card(v, r, col.phosphate);
  let y = cardTitle(v, r, T('Ein Nukleotid', 'One nucleotide'), col.phosphate);
  const hi = (p: Part) => s.part === 'aus' || s.part === p;
  const picH = narrow ? r.h - (y - r.y) - 8 : Math.min(210, r.h * 0.42);
  const picW = narrow ? Math.min(r.w * 0.6, 230) : r.w - 24;
  const u = Math.min(picW / 200, picH / 150);
  const ox = r.x + 12 + (picW - 200 * u) / 2;
  const oy = y + (picH - 150 * u) / 2;
  const X = (x: number) => ox + x * u;
  const Y = (yy: number) => oy + yy * u;
  // Zucker: Fünfring
  const ring: [number, number][] = [
    [100, 48],
    [132, 72],
    [119, 110],
    [81, 110],
    [68, 72],
  ];
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    g.strokeStyle = v.th.muted;
    g.lineWidth = 3 * u;
    g.beginPath();
    g.moveTo(X(x0), Y(y0));
    g.lineTo(X(x1), Y(y1));
    g.stroke();
  };
  g.save();
  line(40, 30, 54, 52);
  line(54, 52, 68, 72);
  line(132, 72, 146, 66);
  line(81, 110, 70, 128);
  g.globalAlpha = hi('zucker') ? 1 : 0.3;
  g.beginPath();
  ring.forEach(([x, yy], i) => (i ? g.lineTo(X(x), Y(yy)) : g.moveTo(X(x), Y(yy))));
  g.closePath();
  g.fillStyle = mixColor(col.sugar, v.th.bg, 0.45);
  g.fill();
  g.strokeStyle = col.sugar;
  g.lineWidth = (s.part === 'zucker' ? 4 : 2.5) * u;
  g.stroke();
  g.globalAlpha = hi('phosphat') ? 1 : 0.3;
  ball(g, X(36), Y(26), (s.part === 'phosphat' ? 24 : 20) * u, col.phosphate);
  label(v, s.hide ? '' : 'P', X(36), Y(26), { size: 15 * u, weight: 800, align: 'center', color: '#1a1204' });
  g.globalAlpha = hi('base') ? 1 : 0.3;
  const c = baseColor(v.th, 'A');
  roundRect(g, X(144), Y(48), 52 * u, 36 * u, 9 * u);
  g.fillStyle = c;
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.35);
  g.lineWidth = (s.part === 'base' ? 4 : 1.5) * u;
  g.stroke();
  label(v, s.hide ? '?' : T('Base', 'base'), X(170), Y(66), { size: 13 * u, weight: 700, align: 'center', color: '#ffffff' });
  g.restore();
  const small = Math.max(11, 11.5 * u);
  label(v, '5′', X(58), Y(72), { size: small, weight: 700, align: 'center', halo: true });
  label(v, '3′', X(90), Y(122), { size: small, weight: 700, align: 'center', halo: true });
  label(v, '1′', X(135), Y(86), { size: small, color: v.th.muted, align: 'center' });
  label(v, 'OH', X(68), Y(140), { size: small + 1, weight: 700, align: 'center' });
  label(v, s.hide ? '?' : T('Phosphat', 'phosphate'), X(22), Y(60), { size: small, align: 'center', halo: true });
  label(v, s.hide ? '?' : T('Zucker', 'sugar'), X(100), Y(86), { size: small, align: 'center' });
  const hit = (id: Part, x: number, yy: number, w: number, h: number, name: string) => v.hit(`nt_${id}`, { x: X(x), y: Y(yy), w: w * u, h: h * u }, name);
  hit('phosphat', 10, 2, 54, 54, T('Phosphat hervorheben', 'highlight phosphate'));
  hit('zucker', 68, 50, 64, 62, T('Zucker hervorheben', 'highlight sugar'));
  hit('base', 144, 46, 54, 40, T('Base hervorheben', 'highlight base'));

  const text = s.hide
    ? T('Aus welchen drei Teilen besteht ein Nukleotid? Wo wird das nächste angehängt?', 'Which three parts make up a nucleotide? Where is the next one added?')
    : T('Phosphat, Zucker (Desoxyribose) und Base. Das nächste Nukleotid wird an die OH-Gruppe am 3′-Ende gehängt. Basen: A, T, G, C.', 'Phosphate, sugar (deoxyribose) and base. The next nucleotide is joined to the OH group at the 3′ end. Bases: A, T, G, C.');
  if (narrow) {
    const x = r.x + 16 + picW;
    paragraph(v, text, x, y, r.x + r.w - x - 10, { size: 12.5, maxH: r.y + r.h - y - 8 });
  } else {
    y += picH + 10;
    y += paragraph(v, text, r.x + 14, y, r.w - 28, { size: 13.5, maxH: r.y + r.h - y - 8 }) + 12;
    const rest = r.y + r.h - 8 - y;
    if (rest > 40 && !s.hide) paragraph(v, T('Die beiden Stränge laufen in entgegengesetzter Richtung. Die Basen zeigen nach innen und paaren sich. Die Helix ist rechtsgängig.', 'The two strands run in opposite directions. The bases point inwards and pair up. The helix is right-handed.'), r.x + 14, y, r.w - 28, { size: 13.5, color: v.th.muted, maxH: rest });
  }
}
