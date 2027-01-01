/**
 * Ansicht „Wurzelspitze“: gefärbtes Modellpräparat einer Zwiebelwurzel.
 * Zellen antippen und der Phase zuordnen; aus dem Anteil der Zellen in Mitose
 * die Dauer der Mitose berechnen.
 */
import { drawImageFit, mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, loc, paragraph, T, type BioView } from '../../../sim-core/bio';
import { chip } from './common';
import { FIELD, mitosisCells, mitosisDuration, mitosisShare, rootField, ROOT_CYCLE_HOURS, ROOT_PHASES, type RootPhase } from './model';
import { SHORT } from './texts';

export interface RootState {
  /** ausgewählte Zelle (1 bis 48), 0: keine */
  sel: number;
  /** Zahl der gezählten Zellen für die Auswertung */
  n: number;
  hidden: boolean;
  /** eigene Zuordnungen je Zelle (Index ab 0) */
  answers: ReadonlyMap<number, RootPhase>;
}

/** Eine gefärbte Zelle des Präparats (Modellbild, Zwiebel hat 2n = 16) */
export function drawRootCell(v: BioView, r: Rect, phase: RootPhase, seed: number): void {
  const g = v.g;
  const rand = seededRandom(1000 + seed * 13);
  const c = bioColors(v.th);
  const stain = v.th.dark ? mixColor(c.nucleus, '#ffffff', 0.25) : mixColor(c.nucleus, '#35104a', 0.55);
  const wall = mixColor(c.nucleus, c.mitochondrion, 0.4);
  const cyto = v.th.dark ? mixColor('#141021', wall, 0.18) : mixColor('#ffffff', wall, 0.12);
  g.save();
  roundRect(g, r.x + 0.5, r.y + 0.5, r.w - 1, r.h - 1, Math.min(r.w, r.h) * 0.14);
  g.fillStyle = cyto;
  g.fill();
  g.strokeStyle = withAlpha(wall, 0.75);
  g.lineWidth = Math.max(1.4, r.w * 0.045);
  g.stroke();
  g.clip();
  // feine Körnung im Plasma
  g.fillStyle = withAlpha(wall, 0.3);
  for (let i = 0; i < 14; i++) {
    g.beginPath();
    g.arc(r.x + rand() * r.w, r.y + rand() * r.h, Math.max(0.5, r.w * 0.012), 0, Math.PI * 2);
    g.fill();
  }
  const cx = r.x + r.w / 2 + (rand() - 0.5) * r.w * 0.08;
  const cy = r.y + r.h / 2 + (rand() - 0.5) * r.h * 0.08;
  const s = Math.min(r.w, r.h);
  const thread = (x: number, y: number, len: number, a: number, bend: number): void => {
    g.beginPath();
    g.moveTo(x - (Math.cos(a) * len) / 2, y - (Math.sin(a) * len) / 2);
    g.quadraticCurveTo(x - Math.sin(a) * bend, y + Math.cos(a) * bend, x + (Math.cos(a) * len) / 2, y + (Math.sin(a) * len) / 2);
    g.stroke();
  };
  g.strokeStyle = stain;
  g.lineCap = 'round';
  g.lineWidth = Math.max(1.2, s * 0.055);
  if (phase === 'inter') {
    const rn = s * (0.27 + rand() * 0.04);
    const grad = g.createRadialGradient(cx - rn * 0.3, cy - rn * 0.3, rn * 0.1, cx, cy, rn);
    grad.addColorStop(0, withAlpha(stain, 0.45));
    grad.addColorStop(1, withAlpha(stain, 0.75));
    g.fillStyle = grad;
    g.beginPath();
    g.ellipse(cx, cy, rn, rn * 0.92, rand() * 3, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = stain;
    for (let i = 0; i < 16; i++) {
      const a = rand() * 6.28;
      const d = Math.sqrt(rand()) * rn * 0.82;
      g.beginPath();
      g.arc(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * 0.018, 0, Math.PI * 2);
      g.fill();
    }
    for (const [dx, dy] of [
      [-0.3, -0.2],
      [0.28, 0.25],
    ] as const) {
      g.beginPath();
      g.arc(cx + dx * rn, cy + dy * rn, rn * 0.17, 0, Math.PI * 2);
      g.fill();
    }
  } else if (phase === 'pro') {
    g.fillStyle = withAlpha(stain, 0.18);
    g.beginPath();
    g.arc(cx, cy, s * 0.34, 0, Math.PI * 2);
    g.fill();
    for (let i = 0; i < 12; i++) {
      const a = rand() * 6.28;
      const d = Math.sqrt(rand()) * s * 0.22;
      thread(cx + Math.cos(a) * d, cy + Math.sin(a) * d, s * 0.24, rand() * 3.14, s * (rand() - 0.5) * 0.2);
    }
  } else if (phase === 'meta') {
    for (let i = 0; i < 9; i++) thread(cx + (rand() - 0.5) * s * 0.08, cy + (i - 4) * s * 0.08, s * 0.24, (rand() - 0.5) * 0.7, s * (rand() - 0.5) * 0.08);
  } else if (phase === 'ana') {
    for (const side of [-1, 1]) {
      for (let i = 0; i < 6; i++) {
        const y = cy + (i - 2.5) * s * 0.09;
        const x = cx + side * (r.w * 0.24 - Math.abs(i - 2.5) * s * 0.012);
        // V-Form: das Centromer läuft zum Pol voraus
        g.beginPath();
        g.moveTo(x - side * s * 0.13, y - s * 0.06);
        g.lineTo(x + side * s * 0.03, y);
        g.lineTo(x - side * s * 0.13, y + s * 0.02);
        g.stroke();
      }
    }
  } else {
    for (const side of [-1, 1]) {
      const x = cx + side * r.w * 0.25;
      g.fillStyle = withAlpha(stain, 0.55);
      g.beginPath();
      g.ellipse(x, cy, s * 0.15, s * 0.25, 0, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 6; i++) thread(x + (rand() - 0.5) * s * 0.12, cy + (rand() - 0.5) * s * 0.3, s * 0.14, rand() * 3.14, 0);
    }
    g.strokeStyle = withAlpha(wall, 0.9);
    g.lineWidth = Math.max(1.4, s * 0.04);
    g.beginPath();
    g.moveTo(cx, r.y + r.h * 0.04);
    g.lineTo(cx, r.y + r.h * 0.96);
    g.stroke();
  }
  g.restore();
}

const STRIP = 76;

/** Herkunft des Präparats (Zwiebel mit Wurzeln) und ein Mikroskopbild zum Vergleich */
function compare(v: BioView, r: Rect, roots: CanvasImageSource & { width: number; height: number }, slide: CanvasImageSource & { width: number; height: number }): void {
  const g = v.g;
  const half = r.w / 2;
  const jw = (r.h * roots.width) / roots.height;
  drawImageFit(g, roots, { x: r.x, y: r.y, w: jw, h: r.h });
  paragraph(v, T(v, 'Herkunft: Wurzeln einer Zwiebel', 'Source: roots of an onion'), r.x + jw + 6, r.y + r.h / 2 - 16, half - jw - 12, { size: 12, color: v.th.muted, maxH: 48 });
  const sw = Math.min((r.h * slide.width) / slide.height, half * 0.6);
  const sh = (sw * slide.height) / slide.width;
  const box: Rect = { x: r.x + half, y: r.y + (r.h - sh) / 2, w: sw, h: sh };
  g.save();
  roundRect(g, box.x, box.y, box.w, box.h, 8);
  g.clip();
  // Ausschnitt mit Meta- und Anaphase, damit man die Chromosomen auch klein erkennt
  const u = slide.width / 768;
  g.drawImage(slide, 210 * u, 110 * u, 360 * u, 270 * u, box.x, box.y, box.w, box.h);
  if (v.th.dark) {
    g.fillStyle = withAlpha(v.th.bg, 0.3);
    g.fillRect(box.x, box.y, box.w, box.h);
  }
  g.restore();
  paragraph(v, T(v, 'So etwa sieht ein Präparat aus', 'A slide looks roughly like this'), box.x + sw + 6, r.y + r.h / 2 - 16, r.x + r.w - box.x - sw - 8, { size: 12, color: v.th.muted, maxH: 48 });
}

function field(v: BioView, r: Rect, s: RootState): void {
  card(v, r, v.th.series[4]!);
  const top = cardTitle(v, r, T(v, 'Zwiebelwurzel, gefärbt', 'Onion root, stained'), v.th.series[4]!);
  if (r.w > 420) label(v, T(v, 'Modellbild', 'model picture'), r.x + r.w - 14, r.y + 22, { size: 12, align: 'right', color: v.th.muted });
  const x0 = r.x + 10;
  const w = r.w - 20;
  let h = r.y + r.h - top - 10;
  // Vergleichsbilder unter dem Präparat, nur wenn die Zellen dafür nicht zu klein werden
  const roots = v.image('roots');
  const slide = v.image('slide');
  const stripH = roots && slide && (h - STRIP - 8) / FIELD.rows >= 40 ? STRIP : 0;
  if (stripH) {
    h -= stripH + 8;
    compare(v, { x: x0, y: r.y + r.h - 10 - stripH, w, h: stripH }, roots!, slide!);
  }
  const cw = Math.min(w / FIELD.cols, (h / FIELD.rows) * 1.45);
  const ch = Math.min(h / FIELD.rows, cw * 1.25);
  const left = x0 + (w - cw * FIELD.cols) / 2;
  const y0 = top + (h - ch * FIELD.rows) / 2;
  const phases = rootField();
  const picked: { rect: Rect; ok: boolean | null }[] = [];
  phases.forEach((phase, i) => {
    const col = i % FIELD.cols;
    const rect: Rect = { x: left + col * cw, y: y0 + Math.floor(i / FIELD.cols) * ch, w: cw, h: ch };
    drawRootCell(v, rect, phase, i);
    const ans = s.answers.get(i);
    v.hit(`z:${i + 1}`, rect, `${T(v, 'Zelle', 'Cell')} ${i + 1}`);
    if (ans) {
      const ok = ans === phase;
      label(v, ok ? '✓' : '✗', rect.x + rect.w - 9, rect.y + 10, { size: 14, weight: 800, align: 'center', color: ok ? v.th.series[2]! : v.th.series[1]!, halo: true });
    }
    if (s.sel === i + 1) picked.push({ rect, ok: null });
  });
  for (const p of picked) {
    v.g.strokeStyle = v.th.text;
    v.g.lineWidth = 3;
    roundRect(v.g, p.rect.x + 1.5, p.rect.y + 1.5, p.rect.w - 3, p.rect.h - 3, 7);
    v.g.stroke();
  }
}

function assign(v: BioView, r: Rect, s: RootState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const top = cardTitle(v, r, s.sel ? `${T(v, 'Zelle', 'Cell')} ${s.sel}: ${T(v, 'Welche Phase?', 'which phase?')}` : T(v, 'Tippe eine Zelle an', 'Tap a cell'), accent);
  const phases = rootField();
  const i = s.sel - 1;
  const narrow = r.w < 520;
  const bottom = r.y + r.h - 10;
  const zoom = Math.max(54, Math.min(narrow ? 92 : 118, bottom - top - (narrow ? 0 : 84), r.w * 0.34));
  if (s.sel) drawRootCell(v, { x: r.x + 14, y: top, w: zoom, h: zoom }, phases[i]!, i);
  else {
    v.g.setLineDash([5, 5]);
    v.g.strokeStyle = withAlpha(v.th.text, 0.3);
    roundRect(v.g, r.x + 14, top, zoom, zoom, 12);
    v.g.stroke();
    v.g.setLineDash([]);
    label(v, '?', r.x + 14 + zoom / 2, top + zoom / 2, { size: 30, align: 'center', color: v.th.muted });
  }
  const ans = s.sel ? s.answers.get(i) : undefined;
  const msg = !s.sel
    ? T(v, 'Suche Zellen, in denen man Chromosomen sieht.', 'Look for cells in which you can see chromosomes.')
    : !ans
      ? T(v, 'Wähle unten eine Phase.', 'Choose a phase below.')
      : ans === phases[i]
        ? `${T(v, 'Richtig', 'Correct')}: ${loc(v, SHORT[ans])}.`
        : T(v, 'Noch nicht. Schau auf Kern und Chromosomen.', 'Not yet. Look at the nucleus and the chromosomes.');
  const found = phases.reduce((k, p, j) => k + (p !== 'inter' && s.answers.get(j) === p ? 1 : 0), 0);
  const tx = r.x + zoom + 26;
  const tw = r.x + r.w - tx - 12;
  const h = paragraph(v, msg, tx, top + 4, tw, { size: 13.5, weight: ans ? 700 : 400, color: ans ? (ans === phases[i] ? v.th.series[2] : v.th.series[1]) : undefined, maxH: zoom - 24 });
  if (top + 4 + h + 20 < top + zoom + 8) label(v, T(v, `Mitosen erkannt: ${found} von 4`, `Mitoses identified: ${found} of 4`), tx, top + 4 + h + 14, { size: 12.5, color: v.th.muted });
  // Auswahlknöpfe
  const y = top + zoom + 10;
  const cols = 3;
  const gap = 6;
  const cw = (r.w - 28 - (cols - 1) * gap) / cols;
  const chH = Math.max(26, Math.min(34, (bottom - y - gap) / 2));
  ROOT_PHASES.forEach((p, k) => {
    const rect: Rect = { x: r.x + 14 + (k % cols) * (cw + gap), y: y + Math.floor(k / cols) * (chH + gap), w: cw, h: chH };
    chip(v, rect, loc(v, SHORT[p]), `ph:${p}`, { mark: ans === p ? (p === phases[i] ? 'ok' : 'wrong') : undefined, size: 12.5 });
  });
}

function evaluation(v: BioView, r: Rect, s: RootState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  let y = cardTitle(v, r, T(v, 'Auswertung: Wie lange dauert die Mitose?', 'Evaluation: how long does mitosis take?'), accent, T(v, 'Dauer der Mitose', 'Duration of mitosis'));
  const x = r.x + 16;
  const m = mitosisCells(s.n);
  const share = mitosisShare(m, s.n) * 100;
  const dur = mitosisDuration(m, s.n, ROOT_CYCLE_HOURS);
  const lines = [
    T(v, `Gezählt: ${s.n} Zellen, davon ${m} in Mitose`, `Counted: ${s.n} cells, ${m} of them in mitosis`),
    T(v, `Zellzyklus der Wurzel: etwa ${ROOT_CYCLE_HOURS} h`, `Cell cycle of the root: about ${ROOT_CYCLE_HOURS} h`),
    s.hidden ? T(v, 'Anteil = ?', 'Share = ?') : `${T(v, 'Anteil', 'Share')} = ${m} : ${s.n} = ${v.fmt.num(share, share % 1 ? 1 : 0)} %`,
    s.hidden ? T(v, 'Dauer der Mitose = ?', 'Duration of mitosis = ?') : `${T(v, 'Dauer', 'Duration')} = ${v.fmt.num(share, share % 1 ? 1 : 0)} % · ${ROOT_CYCLE_HOURS} h = ${v.fmt.num(dur, 1)} h`,
  ];
  const step = Math.max(17, Math.min(24, (r.y + r.h - y - 6) / lines.length));
  lines.forEach((ln, i) => {
    paragraph(v, ln, x, y, r.w - 32, { size: 13.5, weight: i === 3 ? 700 : 400, maxH: step + 2 });
    y += step;
  });
  if (r.y + r.h - y > 34) paragraph(v, T(v, 'Je häufiger man eine Phase sieht, desto länger dauert sie.', 'The more often you see a phase, the longer it lasts.'), x, y + 4, r.w - 32, { size: 12.5, color: v.th.muted, maxH: r.y + r.h - y - 10 });
}

export function drawRootView(v: BioView, r: Rect, s: RootState): void {
  const pad = 12;
  const gap = 10;
  const inner: Rect = { x: r.x + pad, y: r.y + pad, w: r.w - 2 * pad, h: r.h - 2 * pad };
  if (r.w >= 640) {
    const left = Math.round(inner.w * 0.58);
    const rw = inner.w - left - gap;
    const top = Math.round(inner.h * 0.55);
    field(v, { x: inner.x, y: inner.y, w: left, h: inner.h }, s);
    assign(v, { x: inner.x + left + gap, y: inner.y, w: rw, h: top }, s);
    evaluation(v, { x: inner.x + left + gap, y: inner.y + top + gap, w: rw, h: inner.h - top - gap }, s);
  } else {
    const fh = Math.round(Math.min(inner.h * 0.4, inner.w * 0.85));
    const eh = 172;
    field(v, { x: inner.x, y: inner.y, w: inner.w, h: fh }, s);
    assign(v, { x: inner.x, y: inner.y + fh + gap, w: inner.w, h: inner.h - fh - eh - 2 * gap }, s);
    evaluation(v, { x: inner.x, y: inner.y + inner.h - eh, w: inner.w, h: eh }, s);
  }
}
