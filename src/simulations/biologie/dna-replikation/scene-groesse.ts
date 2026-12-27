/** Ansicht „Größen“: von der Doppelhelix zum Chromosom, Länge und Dauer der Verdopplung. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, drawChromosome, label, paragraph, type BioView } from '../../../sim-core/bio';
import { ball, dnaColors, rod, type DnaColors } from './common';
import { drawHelix } from './helix3d';
import { ECOLI, HUMAN, HUMAN_HAPLOID_BP, lengthM, NUCLEUS_UM, project, replicationSeconds, TEMPLATE, wrapPoint } from './model';

export interface SizeState {
  stage: number;
  org: 'mensch' | 'ecoli';
  origins: number;
  hide: boolean;
}

export const STAGES: readonly { name: [string, string]; width: string; text: [string, string] }[] = [
  { name: ['Doppelhelix', 'double helix'], width: '2 nm', text: ['Die nackte DNA ist nur 2 nm dick.', 'Bare DNA is only 2 nm thick.'] },
  { name: ['Nukleosomen', 'nucleosomes'], width: '11 nm', text: ['DNA ist etwa 1,7-mal um Histon-Proteine gewickelt: eine Perlenkette.', 'DNA is wrapped about 1.7 times around histone proteins: beads on a string.'] },
  { name: ['Faser', 'fibre'], width: '30 nm', text: ['Nukleosomen lagern sich zu einer dickeren Faser zusammen. Modell: In lebenden Zellen ist sie unregelmäßiger.', 'Nucleosomes pack into a thicker fibre. A model: in living cells it is less regular.'] },
  { name: ['Schleifen', 'loops'], width: '300 nm', text: ['Die Faser bildet Schleifen an einem Gerüst aus Proteinen.', 'The fibre forms loops on a protein scaffold.'] },
  { name: ['Chromosom', 'chromosome'], width: '1400 nm', text: ['Vor der Teilung ist alles dicht gepackt: zwei Chromatiden nach der Verdopplung.', 'Before division everything is packed tightly: two chromatids after replication.'] },
];

function histone(v: BioView, col: DnaColors, x: number, y: number, rad: number, dna = true): void {
  const g = v.g;
  const core = mixColor(v.th.series[3]!, v.th.muted, 0.35);
  if (!dna || rad < 14) {
    ball(g, x, y, rad, core);
    if (dna) {
      g.strokeStyle = col.old;
      g.lineWidth = Math.max(1.5, rad * 0.22);
      for (const dy of [-0.35, 0.3]) {
        g.beginPath();
        g.moveTo(x - rad * 0.95, y + rad * (dy - 0.18));
        g.quadraticCurveTo(x, y + rad * (dy + 0.3), x + rad * 0.95, y + rad * (dy + 0.18));
        g.stroke();
      }
    }
    return;
  }
  const pieces: { d: number; pts: { x: number; y: number }[] }[] = [];
  const at = (t: number) => {
    const q = project(wrapPoint(t, rad * 1.04, rad * 1.1), 'vertical');
    return { x: x + q.x, y: y - q.y + q.d * 0.18, d: q.d / rad };
  };
  for (let i = 0; i < 60; i++) {
    const a = at(i / 60);
    const b = at((i + 1.3) / 60);
    pieces.push({ d: a.d, pts: [a, b] });
  }
  const draw = (front: boolean) => {
    for (const p of pieces) if (p.d >= 0 === front) rod(g, p.pts, rad * 0.22, front ? col.old : mixColor(col.old, v.th.bg, 0.4));
  };
  draw(false);
  ball(g, x, y, rad * 0.92, core);
  draw(true);
}

/** ein Bild je Packungsstufe */
function drawStage(v: BioView, col: DnaColors, stage: number, r: Rect): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  if (stage === 0) {
    const n = 22;
    const rise = Math.min((r.w - 24) / n, r.h * 0.11);
    drawHelix(v, { orient: 'horizontal', seq: TEMPLATE.slice(0, n), cx, cy, rise, radius: Math.min(rise / 0.34, r.h * 0.3), rot: 0, windung: 1, colors: [col.old, col.partner] });
  } else if (stage === 1) {
    const n = r.w < 340 ? 3 : 4;
    const rad = Math.min(r.w / (n * 3.4), r.h * 0.22);
    const pts = Array.from({ length: n }, (_, i) => ({ x: r.x + (r.w * (i + 0.5)) / n, y: cy + (i % 2 ? 1 : -1) * r.h * 0.13 }));
    const all = [{ x: r.x + 6, y: cy + r.h * 0.12 }, ...pts, { x: r.x + r.w - 6, y: cy - r.h * 0.1 }];
    rod(g, all, Math.max(3, rad * 0.22), col.old);
    for (const p of pts) histone(v, col, p.x, p.y, rad);
  } else if (stage === 2) {
    // Wendel aus dicht gepackten Nukleosomen (etwa sechs je Windung)
    const rad = Math.min(r.h * 0.14, r.w / 20);
    const step = rad * 0.5;
    const n = Math.floor((r.w - 4 * rad) / step);
    const list = Array.from({ length: n }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return { x: cx + (i - (n - 1) / 2) * step, y: cy + Math.sin(a) * rad * 1.7, z: Math.cos(a) };
    });
    for (const p of list.sort((a, b) => a.z - b.z)) histone(v, col, p.x, p.y, rad * (1 + 0.12 * p.z));
  } else if (stage === 3) {
    const n = Math.max(5, Math.floor(r.w / 62));
    const thick = Math.max(5, r.h * 0.04);
    for (let i = 0; i < n; i++) {
      const x = r.x + (r.w * (i + 0.5)) / n;
      const up = i % 2 ? 1 : -1;
      const hh = r.h * (0.34 + 0.08 * ((i * 7) % 3) / 2);
      g.save();
      g.lineCap = 'round';
      for (const [color, width] of [[mixColor(col.old, '#000000', 0.4), thick + 2], [col.old, thick]] as const) {
        g.strokeStyle = color;
        g.lineWidth = width;
        g.beginPath();
        g.moveTo(x - 8, cy);
        g.bezierCurveTo(x - 46, cy + up * hh * 1.25, x + 46, cy + up * hh * 1.25, x + 8, cy);
        g.stroke();
      }
      g.setLineDash([1, thick * 1.1]);
      g.strokeStyle = withAlpha('#ffffff', 0.55);
      g.lineWidth = thick * 0.45;
      g.stroke();
      g.restore();
    }
    rod(g, [{ x: r.x + 8, y: cy }, { x: r.x + r.w - 8, y: cy }], thick * 2.2, mixColor(v.th.series[3]!, v.th.muted, 0.35));
  } else {
    const len = r.h * 0.9;
    const piece = [{ to: 1, color: col.old }];
    drawChromosome(g, v.th, cx, r.y + r.h * 0.05 + len * 0.42, { length: len, width: Math.min(34, len * 0.14), chromatids: [piece, piece] });
  }
}

/** Zeit in verständlicher Einheit */
export function duration(lang: 'de' | 'en', num: (x: number, d: number) => string, s: number): string {
  if (s < 90) return `${num(s, 0)} s`;
  if (s < 5400) return `${num(s / 60, 0)} min`;
  if (s < 48 * 3600) return `${num(s / 3600, 1)} h`;
  if (s < 365 * 86400) return `${num(s / 86400, 0)} ${lang === 'de' ? 'Tage' : 'days'}`;
  return `${num(s / (365 * 86400), 1)} ${lang === 'de' ? 'Jahre' : 'years'}`;
}

export function drawSizeView(v: BioView, r: Rect, s: SizeState): void {
  const narrow = r.w < 620;
  const T = (de: string, en: string) => (v.lang === 'de' ? de : en);
  const col = dnaColors(v.th);
  const g = v.g;
  const pad = 10;
  const w = r.w - 2 * pad;
  const pic: Rect = narrow ? { x: pad, y: pad, w, h: r.h * 0.48 } : { x: pad, y: pad, w, h: r.h * 0.57 };
  const by = pic.y + pic.h + 8;
  const bh = r.h - by - pad;
  const lenR: Rect = narrow ? { x: pad, y: by, w, h: bh * 0.44 } : { x: pad, y: by, w: w * 0.5 - 5, h: bh };
  const timeR: Rect = narrow ? { x: pad, y: by + lenR.h + 8, w, h: bh - lenR.h - 8 } : { x: pad + lenR.w + 10, y: by, w: w - lenR.w - 10, h: bh };

  const stage = STAGES[s.stage]!;
  const k = v.lang === 'de' ? 0 : 1;
  card(v, pic, col.old);
  cardTitle(v, pic, T('So passt die DNA in den Zellkern', 'How DNA fits into the nucleus'), col.old, T('Die DNA wird gepackt', 'Packing the DNA'));
  // Stufen zum Antippen
  const chipY = pic.y + 40;
  const cw = (pic.w - 16) / STAGES.length;
  STAGES.forEach((st, i) => {
    const rr = { x: pic.x + 8 + i * cw + 2, y: chipY, w: cw - 4, h: narrow ? 40 : 44 };
    roundRect(g, rr.x, rr.y, rr.w, rr.h, 9);
    g.fillStyle = i === s.stage ? withAlpha(col.fresh, 0.18) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = i === s.stage ? col.fresh : withAlpha(v.th.text, 0.15);
    g.lineWidth = i === s.stage ? 2 : 1;
    g.stroke();
    label(v, String(i + 1), rr.x + rr.w / 2, rr.y + 13, { size: 13, weight: 800, align: 'center' });
    label(v, s.hide ? '?' : st.width, rr.x + rr.w / 2, rr.y + 30, { size: 11.5, align: 'center', color: v.th.muted });
    v.hit(`st${i}`, rr, T(`Stufe ${i + 1}: ${st.name[0]}`, `stage ${i + 1}: ${st.name[1]}`));
  });
  const textH = narrow ? 70 : 46;
  const top = chipY + (narrow ? 46 : 50);
  const art: Rect = { x: pic.x + 8, y: top, w: pic.w - 16, h: pic.y + pic.h - top - textH };
  drawStage(v, col, s.stage, art);
  const caption = s.hide
    ? T(`Stufe ${s.stage + 1}: Was ist hier zu sehen? Wie dick ist es etwa?`, `Stage ${s.stage + 1}: what can you see here? How thick is it, roughly?`)
    : `${s.stage + 1}. ${stage.name[k]!.replace(/^./, (c) => c.toUpperCase())} (${stage.width}): ${stage.text[k]}`;
  paragraph(v, caption, pic.x + 14, pic.y + pic.h - textH + 2, pic.w - 28, { size: 13.5, maxH: textH - 4 });

  const human = s.org === 'mensch';
  const org = human ? HUMAN : ECOLI;
  const bp = org.bp;
  const origins = human ? s.origins : 1;
  const num = (x: number, d: number) => v.fmt.num(x, d);
  const bpText = human ? T('6,4 Mrd. Basenpaare', '6.4 billion base pairs') : T('4,6 Mio. Basenpaare', '4.6 million base pairs');

  // Länge
  card(v, lenR, col.fresh);
  let y = cardTitle(v, lenR, T('Wie lang ist die DNA?', 'How long is the DNA?'), col.fresh);
  const line = (name: string, value: string) => {
    if (y + 16 > lenR.y + lenR.h - 4) return;
    label(v, name, lenR.x + 14, y + 7, { size: 13, color: v.th.muted });
    label(v, value, lenR.x + lenR.w - 14, y + 7, { size: 14, weight: 700, align: 'right' });
    y += narrow ? 19 : 23;
  };
  const q = (x: string) => (s.hide ? '?' : x);
  line(human ? T('Körperzelle (doppelt)', 'body cell (double)') : T('Bakterium E. coli', 'E. coli bacterium'), bpText);
  if (human) {
    line(T('Länge einfacher Satz', 'length, single set'), q(`${num(lengthM(HUMAN_HAPLOID_BP), 2)} m`));
    line(T('Länge doppelter Satz', 'length, double set'), q(`${num(lengthM(bp), 1)} m`));
    line(T('Zellkern, Durchmesser', 'nucleus, diameter'), T(`etwa ${NUCLEUS_UM} µm`, `about ${NUCLEUS_UM} µm`));
  } else {
    line(T('Länge', 'length'), q(`${num(lengthM(bp) * 1000, 1)} mm`));
    line(T('Zelle, Länge', 'cell, length'), T('etwa 2 µm', 'about 2 µm'));
  }
  if (lenR.y + lenR.h - y > 30) paragraph(v, T('Länge = Zahl der Basenpaare · 0,34 nm', 'length = number of base pairs · 0.34 nm'), lenR.x + 14, y + 4, lenR.w - 28, { size: 13, color: v.th.muted, maxH: lenR.y + lenR.h - y - 8 });

  // Dauer
  card(v, timeR, col.fresh);
  let y2 = cardTitle(v, timeR, T('Wie lange dauert die Verdopplung?', 'How long does copying take?'), col.fresh, T('Dauer der Verdopplung', 'Copying time'));
  const seconds = replicationSeconds(bp, origins, org.speed);
  const line2 = (name: string, value: string) => {
    label(v, name, timeR.x + 14, y2 + 7, { size: 13, color: v.th.muted });
    label(v, value, timeR.x + timeR.w - 14, y2 + 7, { size: 14, weight: 700, align: 'right' });
    y2 += narrow ? 19 : 23;
  };
  line2(T('Startstellen', 'origins'), num(origins, 0).replace(/(\d)(?=(\d{3})+$)/, `$1${v.lang === 'de' ? '.' : ','}`));
  line2(T('je Gabel und Sekunde', 'per fork and second'), T(`etwa ${org.speed} Paare`, `about ${org.speed} pairs`));
  line2(T('Dauer', 'time'), q(duration(v.lang, num, seconds)));
  // Schema: Startstellen öffnen sich zu Blasen
  const room = timeR.y + timeR.h - y2 - (human && !narrow ? 40 : 8);
  if (room > 16) {
    const my = y2 + room / 2;
    const bubbles = human ? Math.min(7, origins <= 1 ? 1 : origins <= 46 ? 3 : origins <= 1000 ? 5 : 7) : 1;
    const x0 = timeR.x + 16;
    const len = timeR.w - 32;
    const amp = Math.min(12, room * 0.4);
    for (const side of [-1, 1]) {
      const pts: { x: number; y: number }[] = [];
      for (let i = 0; i <= 140; i++) {
        const u = (i / 140) * bubbles;
        const f = u - Math.floor(u);
        const open = f > 0.2 && f < 0.8 && i < 140 ? Math.sin(((f - 0.2) / 0.6) * Math.PI) : 0;
        pts.push({ x: x0 + (i / 140) * len, y: my + side * (2 + amp * open) });
      }
      rod(g, pts, 3.5, col.old);
    }
    if (human && !narrow && !s.hide) paragraph(v, T('In der Zelle starten nicht alle gleichzeitig: Die S-Phase dauert etwa 8 Stunden.', 'In the cell not all start at once: S phase lasts about 8 hours.'), timeR.x + 14, timeR.y + timeR.h - 38, timeR.w - 28, { size: 12, color: v.th.muted, maxH: 34 });
  }
}
