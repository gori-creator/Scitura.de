/**
 * Ansicht „Verdopplung“: die laufende Replikationsgabel.
 *
 * Gezeichnet wird in Gabel-Koordinaten (u entlang der DNA, w quer dazu). Am Handy
 * wird das ganze Bild um 90° gedreht (keine Spiegelung, der Drehsinn bleibt).
 */
import { drawArrowHead, mixColor, roundRect, seededRandom, type Rect } from '../../../sim-core';
import { baseColor, complementDna, drawNucleotide, label, paragraph, type BioView, type DnaBase, type RnaBase } from '../../../sim-core/bio';
import { ball, dnaColors, rod, smooth, tag, type DnaColors } from './common';
import { drawHelix } from './helix3d';
import {
  addTime,
  connected,
  FORK_BP,
  forkAt,
  fragments,
  FRAGMENT,
  GROOVE_DEG,
  kopieTime,
  ntState,
  phaseOf,
  TAU_END,
  TEMPLATE,
  working,
  BP_PER_TURN,
  type Enzyme,
  type NewStrand,
  type Strand,
} from './model';

export interface KopieState {
  /** Fortschritt 0–100 (stufenlos) */
  t: number;
  deep: boolean;
  hide: boolean;
}

interface Geo {
  vertical: boolean;
  pitch: number;
  /** halbe Breite eines Doppelstrangs = Länge einer Base */
  R: number;
  /** zusätzlicher Abstand der Arme */
  H: number;
  /** Bildpunkt zu (u, w) */
  to: (u: number, w: number) => { x: number; y: number };
}

const PARTNER = complementDna(TEMPLATE);

export function drawKopieView(v: BioView, r: Rect, s: KopieState): void {
  const narrow = r.w < 620;
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const { tau, wind } = kopieTime(s.t);
  const headH = narrow ? 76 : 54;
  const footH = s.deep ? (narrow ? 92 : 62) : narrow ? 44 : 32;
  const area: Rect = { x: r.x, y: r.y + headH, w: r.w, h: r.h - headH - footH };
  const along = narrow ? area.h : area.w;
  const across = narrow ? area.w : area.h;
  const pitch = (along - (narrow ? 40 : 64)) / FORK_BP;
  const R = Math.min(pitch * 1.75, across * 0.11);
  const H = Math.min(across / 2 - R - (narrow ? 22 : 30), R * 2.6);
  const u0 = (along - FORK_BP * pitch) / 2;
  const geo: Geo = {
    vertical: narrow,
    pitch,
    R,
    H,
    to: (u, w) => (narrow ? { x: area.x + area.w / 2 - w, y: area.y + u0 + u } : { x: area.x + u0 + u, y: area.y + area.h / 2 + w }),
  };
  const g = v.g;
  const local = <X>(draw: () => X): X => {
    const o = geo.to(0, 0);
    g.save();
    g.translate(o.x, o.y);
    if (geo.vertical) g.rotate(Math.PI / 2);
    const out = draw();
    g.restore();
    return out;
  };

  pool(v, geo, col, tau, wind);
  if (wind > 0) local(() => daughters(v, geo, col, wind));
  else fork(v, geo, col, tau, s, local);
  ends(v, geo, col, tau, wind, s);
  header(v, { x: r.x, y: r.y, w: r.w, h: headH }, s, col);
  footer(v, { x: r.x, y: r.y + r.h - footH, w: r.w, h: footH }, s, col, tau, wind);
  if (s.deep && wind === 0 && tau > 0.2 && tau < FORK_BP) {
    const p = geo.to(forkAt(tau) * pitch, geo.vertical ? 0 : -R * 1.05 - 8);
    tag(v, s.hide ? '?' : T('Helikase', 'helicase'), p.x, geo.vertical ? p.y + R * 0.2 : p.y, { color: col.helicase, min: r.x + 4, max: r.x + r.w - 4 });
  }
}

/** freie Nukleotide als Vorrat rund um die Gabel */
function pool(v: BioView, geo: Geo, col: DnaColors, tau: number, wind: number): void {
  if (wind > 0.5) return;
  const rand = seededRandom(11);
  const bases = ['A', 'T', 'G', 'C'] as const;
  for (let i = 0; i < 14; i++) {
    const u = (0.04 + 0.92 * rand()) * FORK_BP * geo.pitch;
    const side = i % 2 ? 1 : -1;
    const fork = forkAt(tau) * geo.pitch;
    // nur dort, wo gerade Platz ist: hinter der Gabel zwischen den Armen, davor außen
    const w = u > fork + geo.R ? side * (geo.R * 1.7 + rand() * geo.H) : side * rand() * Math.max(0, geo.H - geo.R * 1.6);
    const bob = v.still ? 0 : Math.sin(v.time * 0.9 + i) * 4;
    const p = geo.to(u, w + bob);
    const g = v.g;
    g.save();
    g.globalAlpha = 0.42 * (1 - wind * 2);
    ball(g, p.x - 7, p.y - 3, Math.min(6, geo.pitch * 0.22), col.phosphate);
    roundRect(g, p.x - 4, p.y - 2, Math.min(15, geo.pitch * 0.6), Math.min(20, geo.pitch * 0.85), 4);
    g.fillStyle = baseColor(v.th, bases[i % 4]!);
    g.fill();
    g.restore();
  }
}

function letter(v: BioView, geo: Geo, base: string, u: number, w: number, color: string): void {
  if (geo.pitch < 13) return;
  const p = geo.to(u, w);
  const g = v.g;
  g.save();
  g.font = `800 ${Math.min(14, Math.max(11, geo.pitch * 0.46))}px ${v.th.font}`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.lineWidth = 3;
  g.strokeStyle = 'rgba(0,0,0,0.55)';
  g.strokeText(base, p.x, p.y + 0.5);
  g.fillStyle = color;
  g.fillText(base, p.x, p.y + 0.5);
  g.restore();
}

function fork(v: BioView, geo: Geo, col: DnaColors, tau: number, s: KopieState, local: <X>(draw: () => X) => X): void {
  const g = v.g;
  const { pitch, R, H } = geo;
  // die Gabel läuft gedanklich über den Ausschnitt hinaus, damit sich die Arme am Ende ganz öffnen
  const f = Math.max(0, tau);
  const n = FORK_BP;
  const end = Math.min(f, n);
  /** Abstand der Vorlage von der Mittellinie am Platz u (in Basenpaaren) */
  const out = (u: number) => R + H * smooth((f - u) / 3.5);
  const templW = (strand: NewStrand, u: number) => (strand === 'lag' ? -out(u) : out(u));
  const newW = (strand: NewStrand, u: number) => (strand === 'lag' ? -out(u) + 2 * R : out(u) - 2 * R);

  // noch nicht getrennte DNA: Doppelhelix, an der Gabel entdreht
  if (f < n) {
    const k = (2 * Math.PI) / BP_PER_TURN;
    local(() =>
      drawHelix(v, {
        orient: 'horizontal',
        seq: TEMPLATE,
        cx: 0,
        cy: 0,
        rise: pitch,
        radius: R,
        rot: 0,
        windung: 1,
        colors: [col.old, col.old],
        from: f - 0.5,
        at: (strand: Strand, bp: number) => {
          const d = Math.max(0, bp + 0.5 - f);
          const twist = k * (d < 3 ? (d * d) / 6 : d - 1.5);
          const delta = ((180 - (180 - GROOVE_DEG) * smooth(d / 3)) * Math.PI) / 180;
          const theta = twist + Math.PI / 2 + (strand === 'a' ? -delta / 2 : delta / 2);
          return { x: (bp + 0.5) * pitch, y: -R * Math.cos(theta), d: Math.sin(theta) };
        },
      }),
    );
  }

  // Basen der getrennten Stränge und angelagerte Nukleotide
  const state = (strand: NewStrand, i: number) => ntState(strand, i, tau);
  const nucleotide = (base: DnaBase | RnaBase, u: number, w: number, dir: 1 | -1, slope: number, alpha = 1) => {
    local(() => {
      g.save();
      g.translate(u, w);
      g.rotate(slope);
      drawNucleotide(g, v.th, base, 0, 0, { pitch, height: R, dir, backbone: 'transparent', blank: true, alpha });
      g.restore();
    });
    letter(v, geo, base, u - Math.sin(slope) * dir * R * 0.55, w + Math.cos(slope) * dir * R * 0.55, '#ffffff');
  };
  for (const strand of ['lag', 'lead'] as const) {
    const dir = strand === 'lag' ? 1 : -1;
    const templ = strand === 'lag' ? TEMPLATE : PARTNER;
    const fresh = strand === 'lag' ? PARTNER : TEMPLATE;
    for (let i = 0; i < n && i + 0.5 < f; i++) {
      const slope = Math.atan2(templW(strand, i + 1) - templW(strand, i), pitch);
      const u = (i + 0.5) * pitch;
      nucleotide(templ[i] as DnaBase, u, templW(strand, i + 0.5), dir, slope);
      const st = state(strand, i);
      const when = addTime(strand, i);
      const base = (rna: boolean): DnaBase | RnaBase => (rna && fresh[i] === 'T' ? 'U' : (fresh[i] as DnaBase));
      if (st !== 'none') {
        nucleotide(base(s.deep && st === 'rna'), u, newW(strand, i + 0.5), dir === 1 ? -1 : 1, slope);
      } else if (when - tau < 0.9) {
        // ein freies Nukleotid schwebt an seinen Platz
        const p = smooth(1 - (when - tau) / 0.9);
        const w = newW(strand, i + 0.5) * p;
        nucleotide(base(s.deep && ntState(strand, i, when) === 'rna'), u + pitch * 1.4 * (1 - p), w, dir === 1 ? -1 : 1, slope * p, 0.4 + 0.6 * p);
      }
    }
  }

  // Rückgrate
  const thick = Math.max(5, pitch * 0.26);
  for (const strand of ['lag', 'lead'] as const) {
    local(() => {
      const pts: { x: number; y: number }[] = [];
      for (let u = 0; u < end; u += 0.25) pts.push({ x: u * pitch, y: templW(strand, u) });
      pts.push({ x: end * pitch, y: templW(strand, end) });
      rod(g, pts, thick, col.old);
      for (let i = 0; i < n; i++) {
        const st = state(strand, i);
        if (st === 'none') continue;
        const joined = (b: number) => (s.deep ? connected(strand, b, tau) : b > 0 && b < n && ntState(strand, b - 1, tau) !== 'none' && ntState(strand, b, tau) !== 'none');
        const a = i + (joined(i) ? 0 : 0.14);
        const b = i + 1 - (joined(i + 1) ? 0 : 0.14);
        const piece = [a, (a + b) / 2, b].map((u) => ({ x: u * pitch, y: newW(strand, u) }));
        rod(g, piece, thick, s.deep && st === 'rna' ? col.rna : col.fresh, 'butt');
      }
    });
  }

  if (s.deep) enzymes(v, geo, col, tau, newW, local);

  // wachsende 3′-Enden
  const arrow = (strand: NewStrand, i: number) => {
    const to = strand === 'lead' ? 1 : -1;
    const u = (i + 0.5 + to * 0.75) * pitch;
    const w = newW(strand, i + 0.5 + to * 0.5);
    local(() => drawArrowHead(g, u, w, to === 1 ? 0 : Math.PI, Math.max(9, pitch * 0.55), s.deep && ntState(strand, i, tau) === 'rna' ? col.rna : col.fresh));
    if (s.deep) {
      const p = geo.to(u, w);
      const side = strand === 'lag' ? 1 : -1;
      const q = geo.to(u, w + side * (R * 0.45));
      label(v, '3′', geo.vertical ? q.x : p.x, geo.vertical ? p.y : q.y, { size: 12, weight: 800, align: 'center', halo: true });
    }
  };
  if (tau < TAU_END) {
    let lead = -1;
    for (let i = 0; i < n; i++) if (addTime('lead', i) <= tau) lead = i;
    if (lead >= 0 && lead < n - 1) arrow('lead', lead);
    for (let k = 0; k < fragments; k++) {
      for (let i = k * FRAGMENT; i < (k + 1) * FRAGMENT; i++) {
        if (addTime('lag', i) <= tau) {
          if (i > k * FRAGMENT) arrow('lag', i);
          break;
        }
      }
    }
  }
}

function enzymes(v: BioView, geo: Geo, col: DnaColors, tau: number, newW: (s: NewStrand, u: number) => number, local: <X>(draw: () => X) => X): void {
  const g = v.g;
  const { pitch, R } = geo;
  const blob = (u: number, w: number, rx: number, ry: number, color: string, alpha: number) => {
    local(() => {
      g.save();
      g.globalAlpha = alpha;
      g.translate(u, w);
      g.scale(1, ry / rx);
      ball(g, 0, 0, rx, color);
      g.restore();
    });
  };
  for (const work of working(tau)) {
    if (work.enzyme === 'helicase') {
      const u = work.at * pitch;
      const spin = v.still ? 0 : work.at * 1.3;
      const ring = R * 0.62;
      const parts = Array.from({ length: 6 }, (_, k) => ({ a: spin + (k * Math.PI) / 3 })).sort((p, q) => Math.sin(p.a) - Math.sin(q.a));
      for (const p of parts) blob(u + Math.sin(p.a) * pitch * 0.55, Math.cos(p.a) * ring, R * 0.36, R * 0.36, mixColor(col.helicase, v.th.bg, (1 - Math.sin(p.a)) * 0.18), 0.88);
      continue;
    }
    const strand = work.strand!;
    const u = (work.at + 0.5) * pitch;
    const w = newW(strand, work.at + 0.5);
    if (work.enzyme === 'ligase') {
      blob(u, w, pitch * 0.75, R * 0.45, col.ligase, 0.85);
    } else {
      const color = work.enzyme === 'primase' ? col.primase : col.polymerase;
      blob(u + (strand === 'lead' ? -pitch * 0.5 : pitch * 0.5), w, pitch * 1.45, R * 0.72, color, 0.6);
    }
  }
}

/** nach dem Verbinden: beide Tochtermoleküle winden sich wieder auf */
function daughters(v: BioView, geo: Geo, col: DnaColors, wind: number): void {
  const { pitch, R, H } = geo;
  for (const side of [-1, 1] as const) {
    drawHelix(v, {
      orient: 'horizontal',
      seq: TEMPLATE,
      cx: (FORK_BP * pitch) / 2,
      cy: side * H,
      rise: pitch,
      radius: R,
      rot: Math.PI,
      windung: smooth(wind),
      // oben: alter Strang a, neuer Strang b; unten umgekehrt
      colors: side < 0 ? [col.old, col.fresh] : [col.fresh, col.old],
    });
  }
}

/** 5′ und 3′ an den Enden */
function ends(v: BioView, geo: Geo, col: DnaColors, tau: number, wind: number, s: KopieState): void {
  const { pitch, R, H } = geo;
  const f = Math.max(0, tau);
  const n = FORK_BP;
  const at = (text: string, u: number, w: number, color: string) => {
    const p = geo.to(u, w);
    tag(v, text, p.x, p.y, { color, size: 12, min: 2 });
  };
  const uL = geo.vertical ? -10 : -16;
  const uR = n * pitch + (geo.vertical ? 10 : 16);
  if (wind > 0) {
    for (const side of [-1, 1] as const) {
      at('5′', uL, side * H - R * 0.7, side < 0 ? col.old : col.fresh);
      at('3′', uL, side * H + R * 0.7, side < 0 ? col.fresh : col.old);
      at('3′', uR, side * H - R * 0.7, side < 0 ? col.old : col.fresh);
      at('5′', uR, side * H + R * 0.7, side < 0 ? col.fresh : col.old);
    }
    return;
  }
  const off = f > 0.5 ? R + H * smooth((f - 0.25) / 3.5) : R;
  at('5′', uL, -off, col.old);
  at('3′', uL, off, col.old);
  if (f < n) {
    at('3′', uR, -R * 0.8, col.old);
    at('5′', uR, R * 0.8, col.old);
  } else {
    const open = R + H * smooth((f - n) / 3.5);
    at('3′', uR, -open, col.old);
    at('5′', uR, open, col.old);
  }
  if (tau >= addTime('lead', 0)) at('5′', uL, off - 2 * R, s.deep && ntState('lead', 0, tau) === 'rna' ? col.rna : col.fresh);
}

function header(v: BioView, r: Rect, s: KopieState, col: DnaColors): void {
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const phase = phaseOf(s.t);
  const texts = {
    start: T('Die DNA vor der Verdopplung: zwei alte Stränge.', 'The DNA before copying: two old strands.'),
    trennen: T('Trennen: Die beiden Stränge gehen auseinander.', 'Separating: the two strands move apart.'),
    anlagern: s.deep ? T('Anlagern: Ein Strang wächst durchgehend, der andere in Stücken.', 'Adding: one strand grows continuously, the other in pieces.') : T('Anlagern: Zu jeder Base kommt das passende Nukleotid.', 'Adding: the matching nucleotide joins each base.'),
    verbinden: s.deep ? T('RNA-Primer werden durch DNA ersetzt, die Ligase verbindet.', 'RNA primers are replaced by DNA, ligase joins the pieces.') : T('Die neuen Stränge werden fertig.', 'The new strands are completed.'),
    fertig: T('Zwei gleiche Moleküle: jedes mit einem alten und einem neuen Strang.', 'Two identical molecules: each with one old and one new strand.'),
  };
  const text = s.hide ? T('Was passiert hier? Achte auf die Farben und die Richtungen.', 'What happens here? Watch the colours and directions.') : texts[phase];
  paragraph(v, text, r.x + 12, r.y + 6, r.w - 24, { size: narrowSize(r), weight: 650, maxH: 40 });
  if (r.w < 620) {
    // Arme benennen: am Handy steht der Leitstrang links, der Folgestrang rechts
    const y = r.y + r.h - 14;
    tag(v, s.hide ? '?' : s.deep ? T('Leitstrang', 'leading strand') : T('neue DNA 1', 'new DNA 1'), r.x + 8, y, { min: r.x + 8, color: col.fresh });
    tag(v, s.hide ? '?' : s.deep ? T('Folgestrang', 'lagging strand') : T('neue DNA 2', 'new DNA 2'), r.x + r.w - 8, y, { max: r.x + r.w - 8, color: col.fresh });
  }
}

const narrowSize = (r: Rect) => (r.w < 620 ? 13.5 : 15.5);

function footer(v: BioView, r: Rect, s: KopieState, col: DnaColors, tau: number, wind: number): void {
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const g = v.g;
  let x = r.x + 12;
  let y = r.y + 14;
  const chip = (name: string, color: string, on = true) => {
    g.font = `600 12.5px ${v.th.font}`;
    const w = g.measureText(name).width + 30;
    if (x + w > r.x + r.w - 6) {
      x = r.x + 12;
      y += 20;
    }
    g.save();
    g.globalAlpha = on ? 1 : 0.4;
    ball(g, x + 7, y, 6, color);
    label(v, name, x + 18, y, { size: 12.5, weight: on ? 700 : 500 });
    g.restore();
    x += w;
  };
  chip(s.hide ? '?' : T('alter Strang', 'old strand'), col.old);
  chip(s.hide ? '?' : T('neuer Strang', 'new strand'), col.fresh);
  if (s.deep && !s.hide) {
    const active = new Set<Enzyme>(wind ? [] : working(tau).map((w) => w.enzyme));
    chip(T('RNA-Primer', 'RNA primer'), col.rna);
    y += 22;
    x = r.x + 12;
    const has = (...e: Enzyme[]) => e.some((k) => active.has(k));
    chip(T('Helikase', 'helicase'), col.helicase, has('helicase'));
    chip(T('Primase', 'primase'), col.primase, has('primase'));
    chip(T('DNA-Polymerase', 'DNA polymerase'), col.polymerase, has('polLead', 'polLag', 'polReplace'));
    chip(T('Ligase', 'ligase'), col.ligase, has('ligase'));
  }
}
