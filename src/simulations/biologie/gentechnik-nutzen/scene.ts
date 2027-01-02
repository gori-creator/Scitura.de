/** Ansichten: Insulin aus Bakterien, Genschere, Bt-Mais, Goldener Reis, Abwägen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, baseColor, card, cardTitle, chart, chip, chipRow, complementDna, curve, drawNucleotide, fit, frame, handle, ink, label, loc, paragraph, photo, plate, row, sortAnswer, split, T, type AminoCode, type Base, type PanelView } from '../../../sim-core/bio';
import { aminos, binds, CARDS_N, CASES, CUT, eaters, failsAt, GEN_MAX, GENES, GUIDE, halfAt, isPam, lossOf, matches, MOLECULES, outcome, pamAt, POS_MAX, PROMOTERS, reached, repaired, resistance, SEQ, SIDES, STEPS, type Case, type Gene, type Molecule, type Promoter, type Repair, type Step } from './model';
import { CARDS, CASE_NAMES, CASE_PICS, CASE_TEXT, ENZYME_NAMES, FAIL_TEXT, GENE_NAMES, MOLECULE_HINT, MOLECULE_NAMES, PROMOTER_NAMES, SIDE_NAMES, STEP_NAMES, STEP_TEXT } from './names';

const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
function disc(g: CanvasRenderingContext2D, x: number, y: number, r: number, color: string): void {
  g.beginPath();
  g.arc(x, y, r, 0, Math.PI * 2);
  g.fillStyle = color;
  g.fill();
}
function arrow(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, w = 2.5): void {
  const a = Math.atan2(y1 - y0, x1 - x0);
  g.strokeStyle = color;
  g.lineWidth = w;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0, y0);
  g.lineTo(x1, y1);
  g.moveTo(x1 - 8 * Math.cos(a - 0.5), y1 - 8 * Math.sin(a - 0.5));
  g.lineTo(x1, y1);
  g.lineTo(x1 - 8 * Math.cos(a + 0.5), y1 - 8 * Math.sin(a + 0.5));
  g.stroke();
}

/* ---------- Insulin ---------- */
interface Build {
  p: Promoter;
  gene: Gene;
  res: boolean;
}
/** Plasmidring mit den eingebauten Abschnitten; Winkel im Uhrzeigersinn ab oben */
export function drawPlasmid(v: PanelView, x: number, y: number, r: number, b: Build, names: boolean): void {
  const g = v.g;
  const w = r * 0.2;
  const arc = (a: number, z: number, color: string, width = w): void => {
    g.beginPath();
    g.arc(x, y, r, a - Math.PI / 2, z - Math.PI / 2);
    g.strokeStyle = color;
    g.lineWidth = width;
    g.lineCap = 'butt';
    g.stroke();
  };
  arc(0, Math.PI * 2, v.th.dark ? '#64748b' : '#b6c1cf', w * 0.62);
  const gap = (a: number, z: number): void => {
    g.setLineDash([5, 5]);
    arc(a, z, v.th.muted, 2);
    g.setLineDash([]);
  };
  const [pc, gc, rc] = [v.th.series[3]!, v.th.series[4]!, v.th.series[2]!];
  if (b.p === 'ohne') gap(-1.05, -0.5);
  else arc(-1.05, -0.5, b.p === 'bakterium' ? pc : withAlpha(pc, 0.45));
  if (b.gene === 'ohne') gap(-0.42, 1.2);
  else if (b.gene === 'cdna') arc(-0.42, 1.2, gc);
  else for (let i = 0; i < 5; i++) arc(-0.42 + i * 0.324, -0.42 + (i + 1) * 0.324, i % 2 ? withAlpha(v.th.text, 0.28) : gc);
  if (b.res) arc(2.4, 3.9, rc);
  else gap(2.4, 3.9);
  if (!names) return;
  const at = (a: number, s: string, color: string, k = 1): void => {
    const q = a - Math.PI / 2;
    const right = Math.cos(q) > 0;
    label(v, s, x + Math.cos(q) * (r + w * 0.8 + 6) * k, y + Math.sin(q) * (r + w * 0.8 + 6), { size: 13.5, weight: 650, align: Math.abs(Math.cos(q)) < 0.3 ? 'center' : right ? 'left' : 'right', color });
  };
  at(-0.8, T(v, 'Promotor', 'promoter'), pc);
  at(0.6, T(v, 'Insulin-Gen', 'insulin gene'), gc);
  label(v, T(v, 'Resistenzgen', 'resistance gene'), x, y + r + w * 0.5 + 13, { size: 13.5, weight: 650, align: 'center', color: rc });
  label(v, 'Plasmid', x, y, { size: 14, align: 'center', color: v.th.muted });
}
function bacterium(v: PanelView, x: number, y: number, w: number, a: number, ring: Build | null): void {
  const g = v.g;
  const h = w * 0.42;
  g.save();
  g.translate(x, y);
  g.rotate(a);
  roundRect(g, -w / 2, -h / 2, w, h, h / 2);
  g.fillStyle = '#f3d9a8';
  g.fill();
  g.strokeStyle = '#b98a3a';
  g.lineWidth = Math.max(1.5, w * 0.025);
  g.stroke();
  // eigenes Chromosom als geknäuelter Ring
  g.beginPath();
  for (let i = 0; i <= 60; i++) {
    const t = (i / 60) * Math.PI * 2;
    const q = 1 + 0.35 * Math.sin(t * 5);
    g.lineTo(-w * 0.14 + Math.cos(t) * w * 0.15 * q, Math.sin(t) * h * 0.24 * q);
  }
  g.strokeStyle = '#5e7fb5';
  g.lineWidth = Math.max(1.2, w * 0.016);
  g.stroke();
  g.restore();
  if (ring) drawPlasmid(v, x + Math.cos(a) * w * 0.25, y + Math.sin(a) * w * 0.25, w * 0.085, ring, false);
}
export function drawInsulin(v: PanelView, r: Rect, b: Build, step: Step): void {
  const g = v.g;
  const f = frame(r);
  const [a, z] = split(r, f, 0.52, 0.54);
  card(v, a, v.th.series[4]!);
  const y0 = cardTitle(v, a, T(v, 'Bau den Plasmidring', 'Build the plasmid ring'), v.th.series[4]!);
  const rows = [
    { name: T(v, 'Promotor', 'Promoter'), id: 'prom', items: PROMOTERS.map((k) => ({ k, name: PROMOTER_NAMES[k], on: k === b.p })), color: v.th.series[3]! },
    { name: T(v, 'Gen', 'Gene'), id: 'gen', items: GENES.map((k) => ({ k, name: GENE_NAMES[k], on: k === b.gene })), color: v.th.series[4]! },
    { name: T(v, 'Resistenz', 'Resistance'), id: 'res', items: [{ k: '0', name: GENE_NAMES.ohne, on: !b.res }, { k: '1', name: { de: 'eingebaut', en: 'built in' }, on: b.res }], color: v.th.series[2]! },
  ];
  const rh = 39;
  const ry = a.y + a.h - 8 - rows.length * rh;
  const lw = f.narrow ? 76 : 80;
  rows.forEach((q, i) => {
    const y = ry + i * rh;
    label(v, q.name, a.x + 12, y + 16, { size: f.narrow ? 13 : 14, weight: 600 });
    const w = (a.w - 24 - lw - (q.items.length - 1) * 6) / q.items.length;
    q.items.forEach((it, j) => {
      const c: Rect = { x: a.x + 12 + lw + j * (w + 6), y, w, h: 32 };
      const n = loc(v, it.name);
      chip(v, c, n, it.on, q.color, 13.5);
      v.hit(`${q.id}-${it.k}`, c, `${q.name}: ${n}`);
    });
  });
  const R = Math.min((ry - y0 - 44) / 2.3, a.w * 0.26);
  drawPlasmid(v, a.x + a.w / 2, y0 + 12 + R * 1.15 + Math.max(0, ry - y0 - 44 - R * 2.3) / 2, R, b, true);

  const o = outcome(b.p, b.gene, b.res);
  const n = Number(step);
  const bad = failsAt(o);
  const fail = o !== 'ok' && n >= bad;
  card(v, z, v.th.series[2]!);
  let y = cardTitle(v, z, v.hide ? T(v, 'Was kommt heraus?', 'What comes out?') : n < 4 || fail ? (fail ? T(v, 'Kein Insulin', 'No insulin') : loc(v, STEP_NAMES[step]).slice(2)) : T(v, 'Insulin ist fertig', 'Insulin is ready'), v.hide ? v.th.series[0]! : fail ? v.th.series[1]! : v.th.series[2]!) + 2;
  y += chipRow(v, z.x + 12, y, z.w - 24, STEPS.map((s) => ({ id: `schritt-${s}`, name: STEP_NAMES[s], on: s === step, color: v.th.series[2]! })), 2) + 8;
  const th = f.narrow ? 62 : 92;
  const p: Rect = { x: z.x + 12, y, w: z.w - 24, h: z.y + z.h - th - y - 6 };
  const cx = p.x + p.w / 2;
  const cy = p.y + p.h / 2;
  const t = v.still ? 0 : v.time;
  if (n === 1) {
    const w = Math.min(p.w * 0.4, p.h * 0.85);
    bacterium(v, cx - w * 0.72, cy - p.h * 0.1, w, -0.15, null);
    bacterium(v, cx + w * 0.62, cy + p.h * 0.1, w, 0.12, b);
    const q = (t * 0.35) % 1;
    drawPlasmid(v, cx - w * 0.05 + q * w * 0.5, cy - p.h * 0.36 + q * p.h * 0.3, w * 0.09, b, false);
  } else if (n === 2) {
    const R2 = Math.min(p.w * 0.36, p.h * 0.72);
    g.save();
    g.translate(cx, cy);
    g.scale(1, 0.62);
    disc(g, 0, 8, R2, v.th.dark ? '#5b6b7d' : '#c3ced9');
    disc(g, 0, 0, R2, v.th.dark ? '#93a4b5' : '#e6edf3');
    disc(g, 0, 0, R2 * 0.92, '#e9d6a2');
    if (b.res) {
      const q = seededRandom(9);
      for (let i = 0; i < 11; i++) {
        const w = q() * 7;
        const d = Math.sqrt(q()) * R2 * 0.78;
        disc(g, Math.cos(w) * d, Math.sin(w) * d + 2, R2 * 0.07, '#a98c50');
        disc(g, Math.cos(w) * d, Math.sin(w) * d, R2 * 0.07, '#fbf4df');
      }
    }
    g.restore();
  } else if (n === 3 && bad > 2) {
    const h = p.h;
    photo(v, 'bioreaktor', { x: cx - h * 0.4, y: p.y, w: h * 0.8, h });
    const q = seededRandom(4);
    for (let i = 0; i < 26; i++) {
      const bx = cx + (q() - 0.5) * h * 0.24;
      const by = p.y + h * (0.56 + q() * 0.25) + Math.sin(t * 1.4 + i) * 2;
      g.save();
      g.translate(bx, by);
      g.rotate(q() * 3 + t * 0.2);
      roundRect(g, -h * 0.017, -h * 0.008, h * 0.034, h * 0.016, h * 0.008);
      g.fillStyle = '#c98f2f';
      g.fill();
      g.restore();
      if (o === 'ok' && i % 3 === 0) disc(g, bx + h * 0.022, by - h * 0.012, h * 0.008, v.th.series[4]!);
    }
  } else if (o === 'ok' && !v.hide) photo(v, 'insulin', { x: p.x, y: p.y, w: p.w, h: p.h });
  else {
    const k = Math.min(p.h, p.w) * 0.34;
    disc(g, cx, cy, k, withAlpha(v.hide ? v.th.series[0]! : v.th.series[1]!, 0.14));
    label(v, v.hide ? '?' : '✗', cx, cy, { size: k, weight: 700, align: 'center', color: v.hide ? v.th.series[0]! : v.th.series[1]! });
  }
  const text = v.hide ? T(v, 'Gelingt die Herstellung mit diesem Plasmid? Begründe.', 'Does production work with this plasmid? Give reasons.') : fail ? loc(v, FAIL_TEXT[o as 'gen']) : loc(v, STEP_TEXT[step]);
  paragraph(v, text, z.x + 14, z.y + z.h - th, z.w - 28, { size: 15, maxH: th - 8 });
}

/* ---------- Genschere ---------- */
/** Basen als Nukleotide nebeneinander; x: Mitte der ersten Base */
function strand(v: PanelView, s: string, x: number, y: number, pitch: number, h: number, dir: 1 | -1, backbone: string, dim = 1): void {
  [...s].forEach((b, i) => drawNucleotide(v.g, v.th, b as Base, x + i * pitch, y, { pitch, height: h, dir, backbone, alpha: dim }));
}
function aminoRow(v: PanelView, x: number, y: number, w: number, h: number, chain: readonly (AminoCode | null | '-')[], ref: readonly (AminoCode | null)[] | null, from: number, n: number): void {
  const g = v.g;
  const cw = w / n;
  for (let i = 0; i < n; i++) {
    const a = chain[from + i];
    const q: Rect = { x: x + i * cw + 1, y, w: cw - 2, h };
    const other = ref !== null && a !== ref[from + i];
    roundRect(g, q.x, q.y, q.w, q.h, 7);
    if (a === undefined || a === '-') {
      g.strokeStyle = a ? v.th.series[3]! : withAlpha(v.th.text, 0.12);
      g.lineWidth = a ? 2 : 1;
      g.stroke();
      if (a) label(v, '–', q.x + q.w / 2, y + h / 2, { size: 15, weight: 700, align: 'center', color: v.th.series[3]! });
      continue;
    }
    const c = a === null ? v.th.series[1]! : other ? v.th.series[3]! : v.th.series[0]!;
    g.fillStyle = withAlpha(c, a === null ? 0.3 : other ? 0.26 : 0.13);
    g.fill();
    g.strokeStyle = withAlpha(c, 0.7);
    g.lineWidth = a === null ? 2 : 1;
    g.stroke();
    const t = a === null ? T(v, 'Stopp', 'Stop') : AMINO_ACIDS[a].short;
    label(v, t, q.x + q.w / 2, y + h / 2 + 0.5, { size: fit(v, t, 13, q.w - 3, 650), weight: 650, align: 'center' });
  }
}
export function drawScissors(v: PanelView, r: Rect, pos: number, cut: boolean, rep: Repair, seed: number, set: (pos: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, { ...f, narrow: true }, 0, f.narrow ? 0.5 : 0.56);
  const ok = binds(pos);
  const done = ok && cut;
  const violet = v.th.series[4]!;
  const red = v.th.series[1]!;
  card(v, a, violet);
  const m = matches(pos);
  const title = done ? T(v, 'Geschnitten: beide Stränge sind getrennt', 'Cut: both strands are separated') : v.hide ? T(v, 'Passt die Leit-RNA hier?', 'Does the guide RNA fit here?') : ok ? T(v, 'Gefunden: Die Leit-RNA hat sich angelagert', 'Found: the guide RNA has paired') : T(v, `${m} von 20 Basen passen`, `${m} of 20 bases match`);
  const y0 = cardTitle(v, a, title, violet, done ? T(v, 'Geschnitten', 'Cut') : ok && !v.hide ? T(v, 'Stelle gefunden', 'Site found') : undefined);
  const vis = f.narrow ? 25 : 37;
  const from = clampTo(pos - Math.round((vis - 23) / 2), 0, SEQ.length - vis);
  const pitch = (a.w - 28) / vis;
  const X = (i: number) => a.x + 14 + (i - from + 0.5) * pitch;
  const bar = a.y + a.h - 38;
  const th = f.narrow ? 56 : 30;
  const room = bar - th - y0 - 8;
  const h = Math.min(pitch * 1.35, room / 7);
  const mid = y0 + 12 + 4.3 * h + Math.max(0, room - 34 - 5 * h) * 0.5;
  const grey = v.th.dark ? '#7c8ba0' : '#8b98a8';
  const shown = SEQ.slice(from, from + vis);
  // Cas9 als Hülle um 23 Basen
  const cas: Rect = { x: X(pos) - pitch * 0.9, y: y0 + 2, w: pitch * 23.8, h: room + 2 };
  roundRect(g, cas.x, cas.y, cas.w, cas.h, 26);
  g.fillStyle = withAlpha(violet, v.th.dark ? 0.2 : 0.1);
  g.fill();
  g.strokeStyle = withAlpha(violet, 0.55);
  g.lineWidth = 2;
  g.stroke();
  label(v, T(v, 'Cas9 mit Leit-RNA', 'Cas9 with guide RNA'), cas.x + 16, cas.y + cas.h - 13, { size: 14, weight: 700, color: violet });
  const low = complementDna(shown);
  const rna = GUIDE.replace(/T/g, 'U');
  const shift = done ? pitch * 0.34 : 0;
  const part = (s: string, x0: number, y: number, dir: 1 | -1, color: string): void => {
    [...s].forEach((c, i) => {
      const at = x0 + i;
      drawNucleotide(g, v.th, c as Base, X(at) + (at < CUT ? -shift : shift), y, { pitch, height: h, dir, backbone: color });
    });
  };
  const top = mid - 2 * h;
  if (ok && !done) {
    // Strang oben geöffnet, Leit-RNA paart mit dem unteren Strang
    const up = top - h * 1.9;
    part(shown.slice(0, pos - from), from, top, 1, grey);
    part(shown.slice(pos - from, pos - from + 20), pos, up, 1, grey);
    part(shown.slice(pos - from + 20), pos + 20, top, 1, grey);
    strand(v, rna, X(pos), top, pitch, h, 1, violet);
  } else {
    part(shown, from, top, 1, grey);
    const gy = top - h * 2.2 - 4;
    strand(v, rna, X(pos), gy, pitch, h, 1, violet, 0.9);
    if (!v.hide && !done) for (let i = 0; i < 20; i++) disc(g, X(pos + i), top - h * 0.55, Math.min(4, pitch * 0.2), GUIDE[i] === SEQ[pos + i] ? v.th.series[2]! : withAlpha(red, 0.75));
  }
  part(low, from, mid, -1, grey);
  // PAM
  const pam = pamAt(pos);
  const pok = isPam(pam);
  const pc = v.hide ? v.th.series[0]! : pok ? v.th.series[2]! : red;
  const px = X(pos + 20) - pitch * 0.5 + shift;
  roundRect(g, px, top - 5, pitch * 3, mid - top + 10, 6);
  g.strokeStyle = pc;
  g.lineWidth = 2.5;
  g.stroke();
  label(v, v.hide ? 'PAM?' : pok ? 'PAM ✓' : T(v, 'kein PAM', 'no PAM'), px + pitch * 1.5, mid + 15, { size: fit(v, T(v, 'kein PAM', 'no PAM'), 13, pitch * 5, 650), weight: 650, align: 'center', color: pc });
  if (ok && !done) {
    g.strokeStyle = red;
    g.lineWidth = 2;
    g.setLineDash([5, 4]);
    g.beginPath();
    g.moveTo(X(CUT) - pitch / 2, cas.y + 26);
    g.lineTo(X(CUT) - pitch / 2, mid + 8);
    g.stroke();
    g.setLineDash([]);
  }
  const hint = v.hide && !done
    ? T(v, 'Suche die Stelle, an der die Genschere schneiden kann. Woran erkennst du sie?', 'Look for the place where the gene scissors can cut. How do you recognise it?')
    : done
      ? T(v, 'Die Schere ist fertig. Jetzt repariert die Zelle den Bruch.', 'The scissors are done. Now the cell repairs the break.')
      : ok
        ? T(v, 'Die Leit-RNA paart mit dem unteren Strang, daneben steht NGG. Hier kann Cas9 schneiden.', 'The guide RNA pairs with the lower strand and NGG is next to it. Here Cas9 can cut.')
        : pok
          ? T(v, 'NGG ist da, aber die Leit-RNA passt nicht zum unteren Strang. Cas9 schneidet nicht.', 'NGG is there, but the guide RNA does not fit the lower strand. Cas9 does not cut.')
          : T(v, 'Schiebe Cas9 über das Gen, bis die Leit-RNA passt und daneben NGG steht.', 'Move Cas9 along the gene until the guide RNA fits and NGG is next to it.');
  paragraph(v, hint, a.x + 14, bar - th + 4, a.w - 28, { size: 15, maxH: th });
  // ganzes Gen zum Schieben
  const gx = a.x + 24;
  const gw = a.w - 48;
  const u = gw / SEQ.length;
  roundRect(g, gx, bar + 8, gw, 10, 5);
  g.fillStyle = withAlpha(v.th.text, 0.16);
  g.fill();
  roundRect(g, gx + pos * u, bar + 1, 23 * u, 24, 9);
  g.fillStyle = withAlpha(violet, 0.9);
  g.fill();
  label(v, 'Cas9', gx + (pos + 11.5) * u, bar + 13.5, { size: 13.5, weight: 700, align: 'center', color: ink(v) });
  v.grab('cas', { x: gx - 10, y: bar - 6, w: gw + 20, h: 40 }, (x) => set(Math.round(clampTo((x - gx) / u - 11.5, 0, POS_MAX))));

  card(v, b, v.th.series[2]!);
  const before = aminos(SEQ);
  const loss = lossOf(seed);
  const made = aminos(repaired(rep, seed));
  // ganze Aminosäuren verloren: Lücke zeigen, der Rest bleibt an seinem Platz
  const after = rep === 'fehler' && loss > 0 && loss % 3 === 0 ? [...made.slice(0, CUT / 3), ...Array.from({ length: loss / 3 }, () => '-' as const), ...made.slice(CUT / 3)] : made;
  const head = !done ? T(v, 'Das Protein', 'The protein') : rep === 'vorlage' ? T(v, 'Reparatur nach Vorlage', 'Repair from a template') : loss < 0 ? T(v, 'Reparatur: eine Base zu viel', 'Repair: one extra base') : T(v, `Reparatur: ${loss} ${loss === 1 ? 'Base fehlt' : 'Basen fehlen'}`, `Repair: ${loss} ${loss === 1 ? 'base' : 'bases'} missing`);
  let y = cardTitle(v, b, head, v.th.series[2]!) + 2;
  const n = f.narrow ? 11 : 21;
  const first = f.narrow ? 9 : 0;
  const ah = 27;
  label(v, T(v, 'vorher', 'before'), b.x + 14, y + 6, { size: 13, color: v.th.muted });
  aminoRow(v, b.x + 12, y + 16, b.w - 24, ah, before, null, first, n);
  y += 16 + ah + 6;
  label(v, T(v, 'nachher', 'after'), b.x + 14, y + 6, { size: 13, color: v.th.muted });
  if (done && !v.hide) aminoRow(v, b.x + 12, y + 16, b.w - 24, ah, after, before, first, n);
  else {
    roundRect(g, b.x + 13, y + 16, b.w - 26, ah, 7);
    g.fillStyle = withAlpha(v.th.text, 0.05);
    g.fill();
    label(v, '?', b.x + b.w / 2, y + 16 + ah / 2, { size: 15, weight: 700, align: 'center', color: v.th.muted });
  }
  y += 16 + ah + 8;
  const text = !done
    ? T(v, 'Erst schneiden, dann zeigt sich, was die Reparatur aus dem Protein macht.', 'Cut first, then you will see what the repair does to the protein.')
    : v.hide
      ? T(v, 'Was ändert sich am Protein? Denke an das Leseraster.', 'What changes in the protein? Think of the reading frame.')
      : rep === 'vorlage'
        ? T(v, 'Die Zelle schreibt eine mitgelieferte Vorlage ab. Genau eine Aminosäure ändert sich: Serin wird zu Glycin.', 'The cell copies a template supplied with the scissors. Exactly one amino acid changes: serine becomes glycine.')
        : loss > 0 && loss % 3 === 0
          ? T(v, `Es fehlen ${loss} Basen, also ${loss / 3 === 1 ? 'eine Aminosäure' : `${loss / 3} Aminosäuren`}. Das Leseraster bleibt erhalten.`, `${loss} bases are missing, so ${loss / 3 === 1 ? 'one amino acid' : `${loss / 3} amino acids`}. The reading frame stays intact.`)
          : T(v, 'Das Leseraster ist verschoben. Ab hier stimmen die Aminosäuren nicht mehr, oft folgt ein zu frühes Stopp. Das Gen ist ausgeschaltet.', 'The reading frame is shifted. From here the amino acids are wrong, often followed by an early stop. The gene is switched off.');
  paragraph(v, text, b.x + 14, y, b.w - 28, { size: 15, maxH: b.y + b.h - y - 8 });
}

/* ---------- Bt-Mais ---------- */
export function drawMaize(v: PanelView, r: Rect, zone: number, gen: number, set: (g: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.54);
  const q = resistance(zone / 100, gen);
  const live = eaters(q);
  const red = v.th.series[1]!;
  card(v, a, v.th.series[2]!);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Nach ${gen} Generationen`, `After ${gen} generations`) : live < 0.05 ? T(v, 'Der Bt-Mais wirkt', 'The Bt maize works') : live < 0.5 ? T(v, 'Die Wirkung lässt nach', 'The effect is fading') : T(v, 'Die Raupen sind resistent', 'The caterpillars are resistant'), !v.hide && live >= 0.5 ? red : v.th.series[2]!);
  const th = f.narrow ? 66 : 82;
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - th - y0 - 6 };
  const cols = 10;
  const rows = f.narrow ? 3 : 4;
  const cw = z.w / cols;
  const free = Math.round(zone / 10);
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  const sky = g.createLinearGradient(0, z.y, 0, z.y + z.h);
  sky.addColorStop(0, v.th.dark ? '#33465a' : '#dcebf3');
  sky.addColorStop(0.35, v.th.dark ? '#4a3f2e' : '#d9c6a0');
  sky.addColorStop(1, v.th.dark ? '#3a2f20' : '#b99b6b');
  g.fillStyle = sky;
  g.fillRect(z.x, z.y, z.w, z.h);
  if (zone > 0) {
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.3 : 0.2);
    g.fillRect(z.x, z.y, (z.w * zone) / 100, z.h);
  }
  const rnd = seededRandom(17);
  const order = Array.from({ length: cols * rows }, (_, i) => ({ i, k: rnd() })).sort((m, n) => m.k - n.k);
  const bt = order.filter((o) => o.i % cols >= free);
  const eaten = new Set(bt.slice(0, Math.round(live * bt.length)).map((o) => o.i));
  const t = v.still ? 0 : v.time;
  const head = 26;
  const rh = (z.h - head) / rows;
  for (let j = 0; j < rows; j++)
    for (let i = 0; i < cols; i++) {
      const x = z.x + (i + 0.5) * cw;
      const bottom = z.y + head + (j + 1) * rh - 2;
      const h = Math.min(rh * 1.25, cw * 1.9);
      photo(v, 'maispflanze', { x: x - h * 0.4, y: bottom - h, w: h * 0.8, h });
      if (i < free || (eaten.has(j * cols + i) && !v.hide)) {
        const w = Math.min(cw * 0.95, 44);
        disc(g, x, bottom - h * 0.4 + w * 0.5, w * 0.46, withAlpha('#ffffff', 0.8));
        photo(v, 'maiszuensler', { x: x - w / 2 + Math.sin(t * 0.7 + i * 2 + j) * 2, y: bottom - h * 0.4, w, h: w });
      }
    }
  g.restore();
  if (zone > 0) plate(v, { x: z.x + 5, y: z.y + 4, w: Math.max(f.narrow ? 96 : 112, (z.w * zone) / 100 - 10), h: 22 }, T(v, 'Ausweichfläche', 'refuge area'), v.th.series[0]!, 12.5);
  plate(v, { x: z.x + z.w - 76, y: z.y + 4, w: 71, h: 22 }, T(v, 'Bt-Mais', 'Bt maize'), v.th.series[2]!, 12.5);
  const y = a.y + a.h - th + 2;
  row(v, a.x + 14, y + 8, a.w - 28, red, T(v, 'Raupen, die Bt-Mais überleben', 'caterpillars surviving Bt maize'), v.hide ? '?' : `${v.fmt.num(live * 100, live < 0.1 ? 1 : 0)} %`);
  paragraph(v, v.hide ? T(v, 'Wozu dient die Ausweichfläche? Erkläre mit der Vererbung.', 'What is the refuge area for? Explain with inheritance.') : zone === 0 ? T(v, 'Ohne Ausweichfläche überleben nur Raupen mit Resistenz-Allel und paaren sich untereinander.', 'Without a refuge only caterpillars with a resistance allele survive and mate with each other.') : T(v, 'Auf der Ausweichfläche überleben empfindliche Raupen. Paaren sie sich mit resistenten, sterben die Nachkommen auf Bt-Mais meist.', 'Sensitive caterpillars survive in the refuge. If they mate with resistant ones, the offspring mostly die on Bt maize.'), a.x + 14, y + 20, a.w - 28, { size: 14.5, maxH: th - 28 });
  const half = halfAt(zone / 100);
  const ax = chart(v, b, { title: v.hide ? T(v, 'Resistenz-Allel', 'Resistance allele') : half === 1 ? T(v, 'Zur Hälfte nach 1 Generation', 'Half after 1 generation') : T(v, `Zur Hälfte nach ${half} Generationen`, `Half after ${half} generations`), short: T(v, 'Resistenz-Allel', 'Resistance allele'), accent: red, x1: GEN_MAX, y1: 100, xTicks: [0, 10, 20, 30, 40, 50, 60], yTicks: [0, 20, 40, 60, 80, 100], xLabel: '', yLabel: T(v, 'Häufigkeit des Resistenz-Allels (%)', 'frequency of the resistance allele (%)'), extraBottom: f.narrow ? 0 : 60 });
  label(v, T(v, 'Generationen', 'generations'), ax.right, ax.bottom + 30, { size: 12.5, align: 'right', color: v.th.muted });
  if (!v.hide) {
    const line = (k: number) => (x: number) => {
      const i = Math.floor(x);
      const y1 = resistance(k, i);
      return 100 * (y1 + (resistance(k, i + 1) - y1) * (x - i));
    };
    if (zone !== 5) {
      curve(v, ax, GEN_MAX, line(0.05), withAlpha(v.th.muted, 0.8), { width: 2, dash: [6, 5] });
      label(v, '5 %', ax.X(8.5), ax.Y(94), { size: 13, color: v.th.muted });
    }
    curve(v, ax, GEN_MAX, line(zone / 100), red, { width: 3 });
  }
  handle(v, ax, gen, v.hide ? null : q * 100, red);
  v.grab('zeit', { x: ax.left - 10, y: ax.top, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 26 }, (x) => set(Math.round(clampTo(ax.invX(x), 0, GEN_MAX))));
  if (!f.narrow) paragraph(v, T(v, 'Gestrichelt: nur 5 % Ausweichfläche. Alle Zahlen sind Modellwerte.', 'Dashed: only 5% refuge area. All numbers are model values.'), b.x + 14, b.y + b.h - 54, b.w - 28, { size: 14, color: v.th.muted, maxH: 46 });
}

/* ---------- Goldener Reis ---------- */
const MOL_COLOR: Record<Molecule, string> = { vorstufe: '#a9b4c0', phytoen: '#a9b4c0', lycopin: '#d8432f', carotin: '#f0a020' };
function molecule(v: PanelView, x: number, y: number, w: number, m: Molecule, on: boolean): void {
  const g = v.g;
  const n = m === 'vorstufe' ? 8 : 16;
  const l = m === 'vorstufe' ? w * 0.5 : w;
  const s = l / n;
  const rings = m === 'carotin';
  g.save();
  g.globalAlpha = on ? 1 : 0.22;
  g.strokeStyle = MOL_COLOR[m];
  g.lineWidth = 4;
  g.lineJoin = 'round';
  g.lineCap = 'round';
  g.beginPath();
  for (let i = rings ? 3 : 0; i <= (rings ? n - 3 : n); i++) g.lineTo(x - l / 2 + i * s, y + (i % 2 ? -1 : 1) * 5);
  g.stroke();
  if (rings) for (const q of [-1, 1]) {
    g.beginPath();
    for (let i = 0; i <= 6; i++) g.lineTo(x + q * (l / 2 - s * 1.3) + Math.cos((i * Math.PI) / 3) * s * 1.5, y + Math.sin((i * Math.PI) / 3) * s * 1.5);
    g.stroke();
  }
  g.restore();
}
export function drawRice(v: PanelView, r: Rect, e1: boolean, e2: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.46, 0.4);
  const last = reached(e1, e2);
  const gold = last === 3;
  card(v, a, v.th.series[3]!);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Welche Farbe hat das Korn?', 'What colour is the grain?') : gold ? T(v, 'Das Korn ist goldgelb', 'The grain is golden') : T(v, 'Das Korn bleibt weiß', 'The grain stays white'), v.th.series[3]!);
  const th = f.narrow ? 64 : 112;
  const z: Rect = { x: a.x + 14, y: y0 + 2, w: a.w - 28, h: a.y + a.h - th - y0 - 10 };
  if (v.hide) label(v, '?', z.x + z.w / 2, z.y + z.h / 2, { size: Math.min(z.h * 0.6, 120), weight: 700, align: 'center', color: v.th.series[0]! });
  else {
    const k = Math.min(z.h, z.w * 0.78);
    photo(v, gold ? 'reis-golden' : 'reis-weiss', { x: z.x, y: z.y + (z.h - k) / 2, w: z.w, h: k });
  }
  paragraph(
    v,
    v.hide
      ? T(v, 'Verfolge die Kette: Welcher Stoff entsteht zuletzt?', 'Follow the chain: which substance forms last?')
      : gold
        ? T(v, 'Beta-Carotin färbt das Korn. Der Körper kann daraus Vitamin A bilden. Den letzten Schritt schafft der Reis selbst.', 'Beta-carotene colours the grain. The body can make vitamin A from it. Rice manages the last step on its own.')
        : e1
          ? T(v, 'Es entsteht nur farbloses Phytoen. Für den nächsten Schritt fehlt Enzym 2.', 'Only colourless phytoene forms. Enzyme 2 is missing for the next step.')
          : e2
            ? T(v, 'Enzym 2 hat nichts zu tun, denn es gibt kein Phytoen. Dafür braucht es Enzym 1.', 'Enzyme 2 has nothing to do because there is no phytoene. That needs enzyme 1.')
            : T(v, 'Reis bildet Beta-Carotin in den Blättern, aber nicht im Korn. Dort fehlen zwei Schritte.', 'Rice makes beta-carotene in its leaves but not in the grain. Two steps are missing there.'),
    a.x + 14,
    a.y + a.h - th,
    a.w - 28,
    { size: 15, maxH: th - 8 },
  );
  card(v, b, v.th.series[2]!);
  const y1 = cardTitle(v, b, T(v, 'Die Kette im Reiskorn: Enzyme antippen', 'The chain in the grain: tap the enzymes'), v.th.series[2]!, T(v, 'Enzyme antippen', 'Tap the enzymes'));
  const have = [e1, e2, true];
  const h = (b.y + b.h - 10 - y1) / 7;
  const mw = Math.min(150, b.w * (f.narrow ? 0.28 : 0.36));
  const t = v.still ? 0.5 : (v.time * 0.6) % 1;
  MOLECULES.forEach((m, i) => {
    const y = y1 + (i * 2 + 0.5) * h;
    const on = v.hide ? true : i <= last;
    molecule(v, b.x + 18 + mw / 2, y, mw, m, on);
    const name = loc(v, MOLECULE_NAMES[m]);
    label(v, name, b.x + 32 + mw, y - 8, { size: 15, weight: 650, color: on ? v.th.text : v.th.muted });
    const hint = loc(v, MOLECULE_HINT[m]);
    label(v, hint, b.x + 32 + mw, y + 9, { size: fit(v, hint, 13, b.w - mw - 42), color: v.th.muted });
    if (i > 2) return;
    const ey = y + h;
    const active = have[i]! && (v.hide || i <= last);
    const c = i === 2 ? v.th.series[0]! : v.th.series[2]!;
    arrow(g, b.x + 18 + mw / 2, ey - h * 0.42, b.x + 18 + mw / 2, ey + h * 0.42, active ? c : withAlpha(v.th.text, 0.18), 3);
    if (active && !v.hide) disc(g, b.x + 18 + mw / 2, ey - h * 0.42 + t * h * 0.8, 4.5, c);
    const q: Rect = { x: b.x + 30 + mw, y: ey - 16, w: b.w - mw - 42, h: 32 };
    const en = `${have[i] ? '✓ ' : '+ '}${loc(v, ENZYME_NAMES[i]!)}`;
    chip(v, q, en, have[i]!, c, 13.5);
    if (i < 2) v.hit(`enzym-${i + 1}`, q, en);
  });
}

/* ---------- Abwägen ---------- */
const sideColor = (v: PanelView, k: string | null): string => (k === 'f' ? v.th.series[0]! : k === 'd' ? v.th.series[3]! : k === 'o' ? v.th.series[4]! : v.th.muted);
export function drawWeigh(v: PanelView, r: Rect, kind: Case, i: number, state: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.62);
  const list = CARDS[kind];
  const it = list[i]!;
  const got = sortAnswer(state, i);
  card(v, a, v.th.series[3]!);
  let y = cardTitle(v, a, T(v, 'Was spricht dafür, was dagegen?', 'What speaks for it, what against?'), v.th.series[3]!, T(v, 'Dafür oder dagegen?', 'For or against?')) + 2;
  y += chipRow(v, a.x + 12, y, a.w - 24, CASES.map((k) => ({ id: `fall-${k}`, name: CASE_NAMES[k], on: k === kind, color: v.th.series[2]! })), 2) + 8;
  const ph = f.narrow ? 54 : Math.min(130, a.h * 0.27);
  photo(v, CASE_PICS[kind], { x: a.x + 14, y, w: ph * 1.15, h: ph });
  paragraph(v, loc(v, CASE_TEXT[kind]), a.x + 24 + ph * 1.15, y + (f.narrow ? 4 : 18), a.w - 38 - ph * 1.15, { size: 15, maxH: ph - 4 });
  y += ph + 10;
  const bottom = a.y + a.h - 12 - 33;
  const q: Rect = { x: a.x + 12, y, w: a.w - 24, h: bottom - y - 9 };
  roundRect(g, q.x, q.y, q.w, q.h, 12);
  g.fillStyle = withAlpha(sideColor(v, got), got ? 0.15 : 0.07);
  g.fill();
  g.strokeStyle = withAlpha(sideColor(v, got), 0.8);
  g.lineWidth = 2;
  g.stroke();
  const tag = v.hide ? T(v, 'Beleg oder Wertung?', 'Evidence or opinion?') : it.fact ? T(v, 'Beleg', 'Evidence') : T(v, 'Wertung', 'Opinion');
  label(v, tag, q.x + 12, q.y + 15, { size: 13, weight: 700, color: v.hide ? v.th.muted : it.fact ? v.th.series[2]! : v.th.series[1]! });
  label(v, `${i + 1} / ${list.length}`, q.x + q.w - 12, q.y + 15, { size: 13, align: 'right', color: v.th.muted });
  paragraph(v, loc(v, it.text), q.x + 12, q.y + 27, q.w - 24, { size: f.narrow ? 16 : 18, weight: 600, maxH: q.h - 31 });
  chipRow(v, a.x + 12, bottom, a.w - 24, SIDES.map((k) => ({ id: `seite-${k}`, name: SIDE_NAMES[k]!, on: got === k, color: sideColor(v, k) })), 3);

  card(v, b, v.th.series[0]!);
  const placed = list.filter((_, j) => sortAnswer(state, j)).length;
  const y1 = cardTitle(v, b, T(v, `${placed} von ${CARDS_N} Karten gelegt`, `${placed} of ${CARDS_N} cards placed`), v.th.series[0]!);
  const foot = f.narrow ? 24 : 66;
  const h = (b.y + b.h - foot - y1) / list.length;
  list.forEach((c, j) => {
    const k = sortAnswer(state, j);
    const z: Rect = { x: b.x + 12, y: y1 + j * h, w: b.w - 24, h: h - 5 };
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = withAlpha(sideColor(v, k), k ? 0.17 : 0.06);
    g.fill();
    g.strokeStyle = j === i ? v.th.series[2]! : withAlpha(sideColor(v, k), 0.5);
    g.lineWidth = j === i ? 2.5 : 1;
    g.stroke();
    const s = loc(v, c.short);
    const side = k ? loc(v, SIDE_NAMES[k]!) : '…';
    label(v, s, z.x + 12, z.y + z.h / 2, { size: 14.5, weight: 600 });
    label(v, side, z.x + z.w - 12, z.y + z.h / 2, { size: 13.5, align: 'right', color: k ? v.th.text : v.th.muted });
    v.hit(`karte-${j}`, z, `${s}: ${side}`);
  });
  paragraph(v, T(v, 'Es gibt keine richtige Lösung. Begründe deine Wahl.', 'There is no right answer. Give reasons for your choice.') + (f.narrow ? '' : ` ${T(v, 'Belege kann man prüfen, Wertungen nur begründen.', 'Evidence can be checked, opinions can only be justified.')}`), b.x + 14, b.y + b.h - foot + 2, b.w - 28, { size: 13.5, color: v.th.muted, maxH: foot - 5 });
}

/** kurze DNA-Reihe zu einer Aufgabe, Base n mit Nummer */
export function drawSeqRow(v: PanelView, r: Rect, s: string): void {
  const cols = r.w > 460 ? s.length : Math.ceil(s.length / (s.length > 14 ? 2 : 1));
  const rows = Math.ceil(s.length / cols);
  const w = Math.min(38, (r.w - 20) / cols);
  const h = Math.min(54, (r.h - 16) / rows);
  [...s].forEach((b, i) => {
    const k = Math.floor(i / cols);
    const x = r.x + (r.w - cols * w) / 2 + (i % cols) * w;
    const y = r.y + (r.h - rows * h) / 2 + k * h;
    const g = v.g;
    roundRect(g, x + 1, y + 2, w - 2, h - 20, 6);
    g.fillStyle = baseColor(v.th, b as Base);
    g.fill();
    label(v, b, x + w / 2, y + 2 + (h - 20) / 2, { size: Math.min(17, w * 0.7), weight: 700, align: 'center', color: ink(v) });
    label(v, `${i + 1}`, x + w / 2, y + h - 10, { size: Math.min(12, w * 0.55), align: 'center', color: v.th.muted });
  });
}
