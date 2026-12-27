/**
 * Zufall: viele Nachkommen ziehen, Zahlen gegen die Erwartung, Verlauf des
 * Anteils und Mendels eigene Ergebnisse.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, label, paragraph, type BioView } from '../../../sim-core/bio';
import { fit, WIDE } from './common';
import { palette } from './draw';
import { drawPheno } from './scene-kreuzung';
import { cross, MENDEL, P_FOUR_3_TO_1, reduceRatio, TRAITS, type Geno, type Trait } from './model';

export interface RandomState {
  trait: Trait;
  p1: Geno;
  p2: Geno;
  n: number;
  /** alle n Nachkommen */
  kids: readonly string[];
  /** wie viele schon erschienen sind */
  shown: number;
  hidden: boolean;
}

function traitColors(v: BioView, trait: Trait): [string, string] {
  const p = palette(v);
  if (trait === 'bluete') return [p.purple, v.th.dark ? p.white : '#b9b4c9'];
  if (trait === 'farbe') return [p.yellow, p.green];
  return [p.yellow, v.th.series[3]!];
}

function field(v: BioView, r: Rect, s: RandomState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const top = cardTitle(v, r, de ? `${s.p1} × ${s.p2}: ${v.fmt.num(s.shown, 0)} von ${v.fmt.num(s.n, 0)} ${TRAITS[s.trait].unit.de}` : `${s.p1} × ${s.p2}: ${v.fmt.num(s.shown, 0)} of ${v.fmt.num(s.n, 0)} ${TRAITS[s.trait].unit.en}`, accent, `${s.p1} × ${s.p2}: n = ${v.fmt.num(s.n, 0)}`);
  const box = { x: r.x + 12, y: top, w: r.w - 24, h: r.y + r.h - top - 10 };
  // Spalten so, dass alle n Felder die Fläche füllen
  const n = Math.max(1, s.n);
  let cols = Math.max(1, Math.round(Math.sqrt((n * box.w) / box.h)));
  while (cols < n && Math.ceil(n / cols) * (box.w / cols) > box.h) cols++;
  const cell = Math.min(box.w / cols, box.h / Math.ceil(n / cols), 90);
  const rows = Math.ceil(n / cols);
  const x0 = box.x + (box.w - cell * cols) / 2;
  const y0 = box.y + Math.max(0, (box.h - cell * rows) / 2);
  const colors = traitColors(v, s.trait);
  const g = v.g;
  for (let i = 0; i < s.shown; i++) {
    const x = x0 + (i % cols) * cell + cell / 2;
    const y = y0 + Math.floor(i / cols) * cell + cell / 2;
    const geno = s.kids[i]!;
    const dom = geno.includes('A');
    if (cell >= 17) {
      drawPheno(v, s.trait, geno, x, y, cell * 1.08, 1, i % 7);
    } else {
      const rad = cell * 0.42;
      g.fillStyle = dom ? colors[0] : colors[1];
      g.beginPath();
      if (!dom && s.trait === 'form') g.rect(x - rad * 0.85, y - rad * 0.85, rad * 1.7, rad * 1.7);
      else g.arc(x, y, rad, 0, Math.PI * 2);
      g.fill();
    }
  }
}

function bars(v: BioView, r: Rect, s: RandomState, dom: number): void {
  const de = v.lang === 'de';
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const top = cardTitle(v, r, de ? 'Gezählt' : 'Counted', accent);
  const rez = s.shown - dom;
  const exp = cross(s.p1, s.p2);
  const colors = traitColors(v, s.trait);
  const g = v.g;
  const names = [TRAITS[s.trait].dom[v.lang], TRAITS[s.trait].rez[v.lang]];
  const vals = [dom, rez];
  const share = [exp.dom / 4, exp.rez / 4];
  const foot = 38;
  const rowH = Math.min(56, (r.y + r.h - top - foot) / 2);
  const x = r.x + 14;
  const w = r.w - 28;
  vals.forEach((n, i) => {
    const y = top + i * rowH;
    const txt = `${names[i]}: ${v.fmt.num(n, 0)}`;
    label(v, txt, x, y + 8, { size: fit(v, txt, w, 13.5, 600), weight: 600 });
    const bh = Math.min(16, rowH - 24);
    roundRect(g, x, y + 19, w, bh, 4);
    g.fillStyle = withAlpha(v.th.text, 0.08);
    g.fill();
    if (s.shown && n) {
      roundRect(g, x, y + 19, Math.max(3, (w * n) / s.shown), bh, 4);
      g.fillStyle = colors[i]!;
      g.fill();
    }
    if (!s.hidden) {
      g.fillStyle = v.th.text;
      g.fillRect(x + share[i]! * w - 1, y + 16, 2.5, bh + 6);
    }
  });
  const y = top + 2 * rowH + 8;
  const ratio = rez > 0 ? `${v.fmt.num(dom / rez, 2)} : 1` : de ? 'kein rezessiver' : 'no recessive';
  const want = reduceRatio([exp.dom, exp.rez]).join(' : ');
  const txt = s.hidden ? (de ? `gezählt ${v.fmt.num(dom, 0)} : ${v.fmt.num(rez, 0)}` : `counted ${v.fmt.num(dom, 0)} : ${v.fmt.num(rez, 0)}`) : de ? `${ratio} · erwartet ${want}` : `${ratio} · expected ${want}`;
  label(v, txt, x, y + 4, { size: fit(v, txt, w, 14, 700), weight: 700 });
  if (!s.hidden) label(v, de ? 'Strich = Erwartung' : 'line = expectation', x, y + 21, { size: 11.5, color: v.th.muted });
}

/** Anteil des dominanten Merkmals nach 1, 2, …, n Ziehungen (Ziehungsachse logarithmisch) */
function curve(v: BioView, r: Rect, s: RandomState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[4]!;
  card(v, r, accent);
  const top = cardTitle(v, r, de ? 'Anteil dominant nach jeder Ziehung' : 'Share dominant after each draw', accent, de ? 'Anteil dominant' : 'Share dominant');
  const x0 = r.x + 44;
  const x1 = r.x + r.w - 14;
  const y0 = top + 6;
  const y1 = r.y + r.h - 24;
  if (y1 - y0 < 20) return;
  const g = v.g;
  const Y = (p: number): number => y1 - p * (y1 - y0);
  const max = Math.max(4, s.n);
  const X = (i: number): number => x0 + (Math.log(i) / Math.log(max)) * (x1 - x0);
  g.save();
  g.lineWidth = 1;
  g.strokeStyle = v.th.grid;
  for (const p of [0, 0.5, 1]) {
    g.beginPath();
    g.moveTo(x0, Y(p));
    g.lineTo(x1, Y(p));
    g.stroke();
    label(v, `${v.fmt.num(p * 100, 0)} %`, x0 - 5, Y(p), { size: 11, align: 'right', color: v.th.muted });
  }
  label(v, '1', x0, y1 + 11, { size: 11, color: v.th.muted, align: 'center' });
  label(v, v.fmt.num(max, 0), x1, y1 + 11, { size: 11, color: v.th.muted, align: 'right' });
  label(v, de ? 'Anzahl (logarithmisch)' : 'number (log scale)', (x0 + x1) / 2, y1 + 11, { size: 11, color: v.th.muted, align: 'center' });
  if (!s.hidden) {
    const e = cross(s.p1, s.p2).dom / 4;
    g.setLineDash([6, 5]);
    g.strokeStyle = v.th.text;
    g.lineWidth = 1.5;
    g.beginPath();
    g.moveTo(x0, Y(e));
    g.lineTo(x1, Y(e));
    g.stroke();
    g.setLineDash([]);
  }
  g.strokeStyle = accent;
  g.lineWidth = 2.5;
  g.lineJoin = 'round';
  g.beginPath();
  let sum = 0;
  for (let i = 1; i <= s.shown; i++) {
    if (s.kids[i - 1]!.includes('A')) sum++;
    if (i === 1) g.moveTo(X(i), Y(sum / i));
    else g.lineTo(X(i), Y(sum / i));
  }
  g.stroke();
  g.restore();
}

function mendel(v: BioView, r: Rect, s: RandomState): void {
  const de = v.lang === 'de';
  const accent = v.th.series[3]!;
  card(v, r, accent);
  let y = cardTitle(v, r, de ? 'Mendels eigene Zahlen (F₂)' : 'Mendel’s own numbers (F₂)', accent, de ? 'Mendel (F₂)' : 'Mendel (F₂)');
  const x = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 8;
  const rows: [string, number, number][] = [
    [de ? 'Samenform: rund : kantig' : 'Seed shape: round : wrinkled', MENDEL.form.dom, MENDEL.form.rez],
    [de ? 'Samenfarbe: gelb : grün' : 'Seed colour: yellow : green', MENDEL.farbe.dom, MENDEL.farbe.rez],
  ];
  for (const [name, a, b] of rows) {
    if (bottom - y < 30) break;
    label(v, name, x, y + 6, { size: 12, color: v.th.muted });
    const txt = `${v.fmt.plain(a, 0)} : ${v.fmt.plain(b, 0)}${s.hidden ? '' : ` = ${v.fmt.num(a / b, 2)} : 1`}`;
    label(v, txt, x, y + 24, { size: fit(v, txt, w, 14.5, 650), weight: 650 });
    y += 40;
  }
  if (!s.hidden && s.p1 === 'Aa' && s.p2 === 'Aa' && bottom - y > 16) {
    const p = v.fmt.num(P_FOUR_3_TO_1 * 100, 1);
    paragraph(v, de ? `Bei nur vier Nachkommen zeigt sich genau 3 : 1 in ${p} % der Fälle.` : `With only four offspring, exactly 3 : 1 occurs in ${p}% of cases.`, x, y, w, { size: 13, maxH: bottom - y });
  }
}

export function drawRandom(v: BioView, r: Rect, s: RandomState): void {
  const pad = 8;
  let dom = 0;
  for (let i = 0; i < s.shown; i++) if (s.kids[i]!.includes('A')) dom++;
  if (r.w >= WIDE) {
    const sw = Math.max(220, Math.min(330, r.w * 0.33));
    const fw = r.w - sw - 3 * pad;
    const ch = Math.max(150, r.h * 0.34);
    field(v, { x: pad, y: pad, w: fw, h: r.h - ch - 3 * pad }, s);
    curve(v, { x: pad, y: r.h - ch - pad, w: fw, h: ch }, s);
    const bh = Math.min(220, (r.h - 3 * pad) * 0.5);
    bars(v, { x: r.w - sw - pad, y: pad, w: sw, h: bh }, s, dom);
    mendel(v, { x: r.w - sw - pad, y: bh + 2 * pad, w: sw, h: r.h - bh - 3 * pad }, s);
  } else {
    const w = r.w - 2 * pad;
    const fh = r.h * 0.25;
    const bh = 170;
    const mh = Math.min(180, r.h * 0.23);
    field(v, { x: pad, y: pad, w, h: fh }, s);
    bars(v, { x: pad, y: fh + 2 * pad, w, h: bh }, s, dom);
    curve(v, { x: pad, y: fh + bh + 3 * pad, w, h: r.h - fh - bh - mh - 5 * pad }, s);
    mendel(v, { x: pad, y: r.h - mh - pad, w, h: mh }, s);
  }
}
