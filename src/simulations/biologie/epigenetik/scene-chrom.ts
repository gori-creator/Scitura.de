/** Ansicht „Chromatin“: Nukleosomenkette, die sich öffnet oder verdichtet; Anhänge an DNA und Histonen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, meter, paragraph, split, T, veil, type PanelView } from '../../../sim-core/bio';
import { acetylTail, COL, helix, methyl, mrna, nucleosome, tag, type Pt } from './draw';
import { chromatinState, MARKS, openness } from './model';

/** Reihenfolge, in der Anhänge verteilt werden, damit sie nicht alle an einem Ende sitzen */
const SPREAD = [0, 5, 2, 7, 1, 4, 3, 6] as const;
const has = (i: number, count: number): boolean => SPREAD.indexOf(i as 0) < count;

const STATE = {
  zu: ['verdichtet: Polymerase kommt kaum heran', 'condensed: polymerase can hardly get in', 'verdichtet', 'condensed'],
  teils: ['teils offen', 'partly open', 'teils offen', 'partly open'],
  offen: ['offen: Gene sind ablesbar', 'open: genes can be read', 'offen', 'open'],
} as const;

/** Kette aus acht Nukleosomen; `o` = Öffnungsgrad 0…1 */
export function chain(v: PanelView, r: Rect, o: number, me: number, ac: number): void {
  const R = Math.min(34, r.w / 10.6, r.h / 6.4);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2;
  const breathe = v.still ? 0 : Math.sin(v.time * 1.6);
  const pos: Pt[] = Array.from({ length: MARKS }, (_, i) => {
    const row = i < 4 ? 0 : 1;
    const col = row === 0 ? i : 7 - i;
    // offen: Perlenkette in zwei Reihen; dicht: eng gepackt im Zickzack
    const open: Pt = [cx + (col - 1.5) * Math.min(r.w / 4.3, R * 3.7), cy + (row - 0.5) * Math.min(r.h * 0.46, R * 4.4) + (col % 2 ? R * 0.35 : -R * 0.35)];
    const dense: Pt = [cx + (col - 1.5) * R * 1.72 + (row ? R * 0.45 : -R * 0.45), cy + (row - 0.5) * R * 1.75 + (col % 2 ? R * 0.22 : -R * 0.22)];
    const k = 1 - o;
    return [open[0] * o + dense[0] * k, open[1] * o + dense[1] * k + breathe * o * 2 * (i % 2 ? 1 : -1)];
  });
  /** Verbindungsstück zwischen zwei Nukleosomen, quer zur Richtung ausgebeult */
  const linker = (a: Pt, b: Pt, bend: number): Pt[] => {
    const upright = Math.abs(b[0] - a[0]) < Math.abs(b[1] - a[1]);
    return Array.from({ length: 13 }, (_, i) => {
      const t = i / 12;
      const s = Math.sin(t * Math.PI) * bend;
      return [a[0] + (b[0] - a[0]) * t + (upright ? s : 0), a[1] + (b[1] - a[1]) * t + (upright ? 0 : s)] as Pt;
    });
  };
  const dna = { amp: R * 0.13, turn: R * 0.62, color: COL.dna(v), width: Math.max(1.6, R * 0.09) };
  const start: Pt = [pos[0]![0] - R * 1.7, pos[0]![1] + R * 0.6];
  const end: Pt = [pos[7]![0] - R * 1.7, pos[7]![1] - R * 0.2];
  const links: Pt[][] = [linker(start, pos[0]!, R * 0.3)];
  for (let i = 0; i < 7; i++) links.push(linker(pos[i]!, pos[i + 1]!, i === 3 ? R * 0.9 * o : R * 0.45 * o * (i < 3 ? 1 : -1)));
  links.push(linker(pos[7]!, end, R * 0.3));
  for (const l of links) helix(v, l, dna);
  pos.forEach(([x, y], i) => {
    const up = i < 4 ? -1 : 1;
    nucleosome(v, x, y, R);
    acetylTail(v, x + R * 0.5, y + up * R * 0.65, R * 0.5, up * R * 0.62, R * 0.24, has(i, ac));
  });
  // Methylgruppen sitzen an der DNA (am Nukleosom und an den Verbindungsstücken)
  pos.forEach(([x, y], i) => {
    if (!has(i, me)) return;
    const up = i < 4 ? -1 : 1;
    methyl(v, x - R * 0.42, y + up * R * 0.42, R * 0.24, up as 1 | -1);
  });
}

/** Regler im Bild: − Wert + */
function stepper(v: PanelView, r: Rect, id: string, name: string, value: number, color: string): void {
  label(v, name, r.x, r.y + 8, { size: fit(v, name, 13, r.w) });
  const y = r.y + 19;
  const b = 30;
  const minus: Rect = { x: r.x, y, w: b, h: 28 };
  const plus: Rect = { x: r.x + r.w - b, y, w: b, h: 28 };
  chip(v, minus, '−', false, color, 17);
  chip(v, plus, '+', false, color, 17);
  const n = MARKS;
  const x0 = r.x + b + 8;
  const w = r.w - 2 * b - 16;
  for (let i = 0; i < n; i++) {
    roundRect(v.g, x0 + (i * w) / n + 1, y + 7, w / n - 2, 14, 3);
    v.g.fillStyle = i < value ? color : withAlpha(v.th.text, 0.1);
    v.g.fill();
  }
  v.hit(`${id}-minus`, minus, `${name}: −`);
  v.hit(`${id}-plus`, plus, `${name}: +`);
}

/** Acht CG-Stellen der Basenfolge; methylierte tragen einen Anhang am C */
function sequence(v: PanelView, r: Rect, me: number): void {
  const parts = ['AT', 'CG', 'TA', 'CG', 'G', 'CG', 'AT', 'CG', 'T', 'CG', 'AA', 'CG', 'G', 'CG', 'TT', 'CG'];
  const total = parts.reduce((s, p) => s + p.length, 0);
  const w = Math.min(13, r.w / total);
  let x = r.x + (r.w - w * total) / 2;
  let site = 0;
  for (const p of parts) {
    const cpg = p === 'CG';
    if (cpg) {
      roundRect(v.g, x, r.y + 14, w * 2, 18, 4);
      v.g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
      v.g.fill();
      if (has(site, me)) methyl(v, x + w / 2, r.y + 15, 4.5, -1);
      site++;
    }
    [...p].forEach((ch, i) => label(v, ch, x + i * w + w / 2, r.y + 24, { size: Math.max(11, w), align: 'center', weight: cpg ? 700 : 400 }));
    x += p.length * w;
  }
}

export function drawChrom(v: PanelView, r: Rect, me: number, ac: number): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.63, 0.5);
  const o = openness(me, ac);
  const state = chromatinState(o);
  card(v, a, v.th.series[4]);
  const top = cardTitle(v, a, T(v, 'Chromatin: DNA auf Histonen', 'Chromatin: DNA on histones'), v.th.series[4], 'Chromatin');
  const seqH = f.narrow ? 0 : 58;
  const area: Rect = { x: a.x + 8, y: top + 2, w: a.w - 16, h: a.y + a.h - top - 44 - seqH };
  chain(v, area, v.hide ? 0.5 : o, me, ac);
  const st = v.hide ? T(v, 'Offen oder verdichtet?', 'Open or condensed?') : STATE[state][v.lang === 'de' ? (f.narrow ? 2 : 0) : f.narrow ? 3 : 1];
  tag(v, st, a.x + a.w / 2, a.y + a.h - seqH - 30, a, 13);
  label(v, T(v, 'Modell, Anhänge vergrößert', 'Model, tags enlarged'), a.x + a.w - 10, a.y + a.h - seqH - 9, { size: 11, align: 'right', color: v.th.muted });
  if (!f.narrow) {
    const s: Rect = { x: a.x + 12, y: a.y + a.h - seqH, w: a.w - 24, h: seqH };
    sequence(v, s, me);
    label(v, T(v, 'Die Basenfolge bleibt gleich. Nur die Anhänge wechseln.', 'The base sequence stays the same. Only the tags change.'), a.x + a.w / 2, s.y + 46, { size: fit(v, T(v, 'Die Basenfolge bleibt gleich. Nur die Anhänge wechseln.', 'The base sequence stays the same. Only the tags change.'), 12.5, a.w - 24), align: 'center', color: v.th.muted });
  }

  card(v, b, v.th.series[3]);
  let y = cardTitle(v, b, T(v, 'Anhänge setzen', 'Set the tags'), v.th.series[3]);
  const x = b.x + 14;
  const w = b.w - 28;
  stepper(v, { x, y, w, h: 48 }, 'me', T(v, `Methylgruppen an der DNA: ${me}`, `Methyl groups on DNA: ${me}`), me, COL.methyl(v));
  y += f.narrow ? 52 : 60;
  stepper(v, { x, y, w, h: 48 }, 'ac', T(v, `Acetylgruppen an Histonen: ${ac}`, `Acetyl groups on histones: ${ac}`), ac, COL.acetyl(v));
  y += f.narrow ? 54 : 70;
  meter(v, x, y, w, T(v, 'mRNA-Menge (Modell)', 'amount of mRNA (model)'), `${v.fmt.num(o * 100, 0)} %`, v.hide ? null : o, COL.mrna(v));
  y += 36;
  const rest = b.y + b.h - y - 8;
  if (!v.hide) {
    const n = Math.round(o * 8);
    for (let i = 0; i < n; i++) {
      const yy = y + 10 + Math.floor(i / 2) * 13;
      if (yy > b.y + b.h - (f.narrow ? 10 : 48)) break;
      mrna(v, x + (i % 2) * (w / 2) + 6, yy, w / 2 - 14, 3);
    }
  } else if (rest > 40) veil(v, { x, y: y + 2, w, h: Math.min(90, rest) }, T(v, 'Wie viel mRNA?', 'How much mRNA?'));
  if (!v.hide && !f.narrow && rest > 100) paragraph(v, T(v, 'Methyl am Promotor: meist weniger Ablesen. Acetyl an Histonen: lockerere Verpackung.', 'Methyl at the promoter: usually less reading. Acetyl on histones: looser packing.'), x, b.y + b.h - 44, w, { size: 12, color: v.th.muted, maxH: 38 });
}
