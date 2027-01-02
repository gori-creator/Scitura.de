/** Ansichten „Im Gen“ und „Am Chromosom“. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { AMINO_ACIDS, T, baseColor, card, cardTitle, frame, label, loc, paragraph, veil, type DnaBase, type PanelView } from '../../../sim-core/bio';
import { bead, chips, tile } from './common';
import { BASES, chromosomeAfter, CHROM_TYPES, codons, geneResult, GENE, KINDS, OTHER, SEGMENTS, type Chain, type ChromType, type Kind } from './model';
import { CHROM, EFFECT, EFFECT_WHY, KIND } from './names';

export function drawGene(v: PanelView, r: Rect, art: Kind, pos: number, b: DnaBase): void {
  const g = v.g;
  const f = frame(r);
  const res = geneResult(art, pos, b);
  const acc = v.th.series[0]!;
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  const toolH = f.narrow ? 124 : 82;
  const tool: Rect = { x, y: r.y + f.pad, w: W, h: toolH };
  card(v, tool, acc);
  const ty = cardTitle(v, tool, T(v, 'Ändere eine Stelle im Gen', 'Change one spot in the gene'), acc, T(v, 'Stelle im Gen ändern', 'Change the gene'));
  const artChips = KINDS.map((k) => [k, KIND[k]] as const);
  const baseIds = BASES.map((k) => [k, k] as const);
  if (f.narrow) {
    chips(v, { x: x + 10, y: ty, w: W - 20, h: 30 }, artChips, art, 'art', acc);
    label(v, T(v, 'neue Base', 'new base'), x + 12, ty + 52, { size: 13 });
    if (art === 'verlust') label(v, '–', x + 100, ty + 52, { size: 15, color: v.th.muted });
    else chips(v, { x: x + 96, y: ty + 37, w: W - 106, h: 30 }, baseIds, b, 'nb', acc, 15);
  } else {
    chips(v, { x: x + 14, y: ty, w: W * 0.5, h: 30 }, artChips, art, 'art', acc);
    if (art !== 'verlust') {
      label(v, T(v, 'neue Base', 'new base'), x + W * 0.5 + 40, ty + 15, { size: 13 });
      chips(v, { x: x + W - 204, y: ty, w: 190, h: 30 }, baseIds, b, 'nb', acc, 15);
    }
  }

  const verdictH = f.narrow ? 100 : 78;
  const main: Rect = { x, y: tool.y + tool.h + f.gap, w: W, h: r.h - f.pad * 2 - toolH - verdictH - 2 * f.gap };
  card(v, main);
  const perRow = f.narrow ? 3 : 9;
  const rows = 9 / perRow;
  const oldC = codons(GENE);
  const newC = codons(res.dna);
  const head = f.narrow ? 46 : 58;
  const rowH = (main.h - 12) / rows;
  const cw = (main.w - 20 - head) / perRow;
  const bw = Math.min(cw / 3.25, 30);
  const bh = Math.max(15, Math.min(bw * 1.1, rowH * (f.narrow ? 0.18 : 0.14)));
  const rad = Math.max(10, Math.min(cw * 0.22, rowH * (f.narrow ? 0.12 : 0.15), 22));
  const index = Math.min(GENE.length - 1, pos - 1);
  const stopColor = v.th.series[1]!;
  const aaColor = v.th.series[5]!;
  const changed = v.th.series[3]!;
  for (let row = 0; row < rows; row++) {
    const y0 = main.y + 6 + row * rowH;
    // Höhen: Basen alt, Kugel alt, Basen neu, Kugel neu
    const free = rowH - 2 * bh - 4 * rad;
    const gapY = Math.max(2, free / 5);
    const ya = y0 + gapY;
    const yb = ya + bh + 2 + rad;
    const yc = yb + rad + gapY * 2;
    const yd = yc + bh + 2 + rad;
    const small = f.narrow ? 11 : 13;
    label(v, T(v, 'vorher', 'before'), main.x + (f.narrow ? 6 : 12), ya + bh / 2, { size: small, weight: 650 });
    label(v, T(v, 'nachher', 'after'), main.x + (f.narrow ? 6 : 12), yc + bh / 2, { size: small, weight: 650 });
    if (row > 0) {
      g.fillStyle = withAlpha(v.th.text, 0.1);
      g.fillRect(main.x + 10, y0 - 1, main.w - 20, 1);
    }
    for (let i = 0; i < perRow; i++) {
      const c = row * perRow + i;
      const left = main.x + 10 + head + i * cw - (f.narrow ? 4 : 0);
      const cx = left + cw / 2;
      const bx = (k: number) => cx + (k - 1) * (bw + 1) - bw / 2;
      // Klammer um das Codon
      g.save();
      roundRect(g, cx - 1.5 * bw - 3, ya - 2, 3 * bw + 7, bh + 4, 7);
      g.fillStyle = withAlpha(v.th.text, 0.06);
      g.fill();
      g.restore();
      for (let k = 0; k < 3; k++) {
        const n = c * 3 + k;
        const base = oldC[c]![k] as DnaBase;
        const box = { x: bx(k), y: ya, w: bw, h: bh };
        tile(v, box, base, baseColor(v.th, base), n === index);
        v.hit(`pos-${n + 1}`, { x: box.x, y: ya - 6, w: bw + 1, h: bh + 12 }, `${T(v, 'Base', 'Base')} ${n + 1}: ${base}${n === index ? T(v, ', gewählt', ', chosen') : ''}`);
        const nb = (newC[c]?.[k] ?? res.dna[n]) as DnaBase | undefined;
        if (nb) tile(v, { x: bx(k), y: yc, w: bw, h: bh }, nb, baseColor(v.th, nb), art !== 'verlust' && n === index, !newC[c]);
      }
      const old = res.before.aa[c]!;
      bead(v, cx, yb, rad, AMINO_ACIDS[old].short, aaColor);
      if (v.hide) bead(v, cx, yd, rad, '?', v.th.muted);
      else drawAfter(v, cx, yd, rad, res.after, c, old, aaColor, stopColor, changed);
    }
  }

  const box: Rect = { x, y: main.y + main.h + f.gap, w: W, h: verdictH };
  card(v, box, v.hide ? v.th.muted : res.effect === 'stumm' || res.effect === 'keine' ? v.th.series[2]! : changed);
  if (v.hide) {
    veil(v, { x: box.x + 10, y: box.y + 8, w: box.w - 20, h: box.h - 16 }, T(v, 'Welche Art ist es?', 'Which kind is it?'));
    return;
  }
  const title = loc(v, EFFECT[res.effect]);
  label(v, title.charAt(0).toUpperCase() + title.slice(1), box.x + 22, box.y + 20, { size: 16, weight: 700 });
  const why = !res.after.start ? T(v, 'Das Startcodon ATG ist zerstört. Im Modell entsteht kein Protein.', 'The start codon ATG is destroyed. In the model no protein is made.') : loc(v, EFFECT_WHY[res.effect]);
  paragraph(v, why, box.x + 22, box.y + 34, box.w - 36, { size: 13.5, maxH: box.h - 40 });
}

function drawAfter(v: PanelView, cx: number, y: number, rad: number, after: Chain, c: number, old: string, aaColor: string, stopColor: string, changed: string): void {
  if (!after.start) {
    label(v, '–', cx, y, { size: 16, align: 'center', color: v.th.muted });
    return;
  }
  const a = after.aa[c];
  if (a) bead(v, cx, y, rad, AMINO_ACIDS[a].short, a === old ? aaColor : changed, a !== old);
  else if (after.stopped && c === after.aa.length) bead(v, cx, y, rad, v.lang === 'de' ? 'Stopp' : 'Stop', stopColor, true);
  else label(v, '–', cx, y, { size: 16, align: 'center', color: v.th.muted });
}

/* ---------- Chromosom ---------- */

interface Place {
  x: number;
  lane: number;
  a: number;
}
/** Lage jedes Abschnitts (in Einheiten) bei Schritt 0 bis 3 */
export function places(typ: ChromType): Record<string, [Place, Place, Place, Place]> {
  const at = (x: number, lane = 0, a = 1): Place => ({ x, lane, a });
  const out: Record<string, [Place, Place, Place, Place]> = {};
  SEGMENTS.forEach((s, i) => {
    let p: [Place, Place, Place, Place] = [at(i), at(i), at(i), at(i)];
    if (typ === 'verlust') {
      const gone = i === 2 || i === 3;
      const broken = i < 2 ? i : i < 4 ? i + 0.3 : i + 0.6;
      p = gone ? [at(i), at(broken), at(broken, -1), at(broken, -1, 0.3)] : [at(i), at(broken), at(broken), at(i < 2 ? i : i - 2)];
    } else if (typ === 'verdopplung') p = i < 4 ? p : [at(i), at(i + 0.4), at(i + 2.6), at(i + 2)];
    else if (typ === 'umkehr') {
      const inv = i >= 2 && i <= 4;
      const broken = i < 2 ? i : i < 5 ? i + 0.3 : i + 0.6;
      p = inv ? [at(i), at(broken), at(6 - i + 0.3, -1), at(6 - i)] : [at(i), at(broken), at(broken), at(i)];
    } else if (i >= 6) p = [at(i), at(i + 0.4), at(i - 0.5, 0.5), at(5 + i - 6, 1)];
    out[s] = p;
  });
  if (typ === 'verdopplung')
    ['C', 'D'].forEach((s, i) => {
      out[`${s}2`] = [at(4 + i, -1, 0), at(4.4 + i, -1, 0), at(4.7 + i, -1), at(4 + i)];
    });
  OTHER.forEach((s, i) => {
    const p = at(i, 1, typ === 'verlagerung' ? 1 : 0);
    out[s] = [p, p, p, p];
  });
  return out;
}

const SEG_COLORS = [0, 1, 2, 3, 4, 5, 0, 1];
export function drawChrom(v: PanelView, r: Rect, typ: ChromType, schritt: number, shown: number): void {
  const g = v.g;
  const f = frame(r);
  const acc = v.th.series[4]!;
  const x = r.x + f.pad;
  const W = r.w - 2 * f.pad;
  let y = r.y + f.pad;
  const typeIds = CHROM_TYPES.map((t) => [t, CHROM[t].name] as const);
  if (!v.hide) {
    if (f.narrow) {
      chips(v, { x, y, w: W, h: 30 }, typeIds.slice(0, 2), typ, 'typ', acc);
      chips(v, { x, y: y + 36, w: W, h: 30 }, typeIds.slice(2), typ, 'typ', acc);
      y += 66 + f.gap;
    } else {
      chips(v, { x, y, w: W, h: 34 }, typeIds, typ, 'typ', acc, 14);
      y += 34 + f.gap;
    }
  }
  const stepH = f.narrow ? 70 : 38;
  const textH = f.narrow ? 112 : 92;
  const stage: Rect = { x, y, w: W, h: r.y + r.h - f.pad - textH - stepH - 2 * f.gap - y };
  card(v, stage, acc);
  cardTitle(v, stage, v.hide ? T(v, 'Was passiert mit dem Chromosom?', 'What happens to the chromosome?') : loc(v, CHROM[typ].name), acc);
  const p = places(typ);
  const unit = (stage.w - 24) / 10;
  const sh = Math.max(18, Math.min(unit * (f.narrow ? 2 : 1.4), stage.h * 0.22, 72));
  const laneH = Math.max(sh + 8, (stage.h - 70) / 3.4);
  // unter dem Vergleichsstreifen muss Platz für das angehobene Stück bleiben
  // (bei der Verlagerung hebt sich nichts an, dafür liegt unten ein zweites Chromosom)
  const mid =
    typ === 'verlagerung'
      ? Math.min(stage.y + stage.h - 12 - sh / 2 - laneH, stage.y + 86 + sh / 2 + Math.max(0, (stage.h - 98 - sh - laneH) / 2))
      : Math.max(stage.y + 86 + laneH + sh / 2, stage.y + 40 + (stage.h - 40) * 0.5);
  const s = Math.max(0, Math.min(3, shown));
  const i0 = Math.min(2, Math.floor(s));
  const t = s - i0;
  const e = t * t * (3 - 2 * t);
  const after = chromosomeAfter(typ)[0].length;
  const len = SEGMENTS.length + (after - SEGMENTS.length) * Math.max(0, s - 2);
  const left = stage.x + 12 + ((10 - len) / 2) * unit;
  const cell = (px: number, py: number, text: string, color: string, alpha: number) => {
    g.save();
    g.globalAlpha = alpha;
    const gr = g.createLinearGradient(0, py - sh / 2, 0, py + sh / 2);
    gr.addColorStop(0, color);
    gr.addColorStop(0.24, '#ffffff');
    gr.addColorStop(0.42, color);
    gr.addColorStop(1, color);
    g.fillStyle = color;
    roundRect(g, px + 1, py - sh / 2, unit - 2, sh, sh * 0.28);
    g.shadowColor = 'rgba(0,0,0,0.25)';
    g.shadowBlur = 5;
    g.shadowOffsetY = 2;
    g.fill();
    g.shadowColor = 'transparent';
    g.globalAlpha = alpha * 0.35;
    g.fillStyle = gr;
    g.fill();
    g.restore();
    g.save();
    g.globalAlpha = alpha;
    label(v, text, px + unit / 2, py + 2, { size: Math.min(16, unit * 0.55), weight: 750, align: 'center', color: '#ffffff' });
    g.restore();
  };
  // Vergleich: Ausgangschromosom oben als blasser Streifen
  const ghostY = stage.y + 40;
  if (s > 0.05 && stage.h > 150) {
    label(v, T(v, 'vorher', 'before'), stage.x + 14, ghostY + 2, { size: 11.5, color: v.th.muted });
    const gl = stage.x + Math.max(64, 12 + unit);
    const gw = Math.min(unit * 8, stage.x + stage.w - 12 - gl);
    const gh = Math.max(9, sh * 0.35);
    SEGMENTS.forEach((sg, i) => {
      g.save();
      g.globalAlpha = 0.55;
      roundRect(g, gl + (gw / 8) * i + 1, ghostY + 12 - gh / 2, gw / 8 - 2, gh, 3);
      g.fillStyle = v.th.series[SEG_COLORS[i]!]!;
      g.fill();
      g.restore();
      label(v, sg, gl + (gw / 8) * (i + 0.5), ghostY + 12 + gh / 2 + 9, { size: 11, align: 'center', color: v.th.muted });
    });
  }
  Object.entries(p).forEach(([id, list]) => {
    const a = list[i0]!;
    const b = list[i0 + 1]!;
    const alpha = a.a + (b.a - a.a) * e;
    if (alpha <= 0.01) return;
    const lane = a.lane + (b.lane - a.lane) * e;
    const name = id[0]!;
    const other = OTHER.indexOf(name);
    const color = other >= 0 ? mixGray(v, other) : v.th.series[SEG_COLORS[SEGMENTS.indexOf(name)]!]!;
    // zweites Chromosom: fester Anfang, auch für das angehängte Stück
    const second = stage.x + 12 + unit * 1.5;
    const px = (q: Place) => (other >= 0 || q.lane === 1 ? second : left) + q.x * unit;
    cell(px(a) + (px(b) - px(a)) * e, mid + lane * laneH, name, color, alpha);
  });
  // Bruchstellen
  if (s > 0.4 && s < 2.6) {
    const cut = typ === 'verlust' ? [2.15, 4.45] : typ === 'umkehr' ? [2.15, 5.45] : typ === 'verdopplung' ? [4.2] : [6.2];
    for (const c of cut) label(v, '⚡', left + c * unit, mid - sh / 2 - 12, { size: 16, align: 'center' });
  }

  const steps = [T(v, 'Ausgang', 'Start'), T(v, 'Bruch', 'Break'), T(v, 'Bewegen', 'Move'), T(v, 'Verbunden', 'Joined')];
  const sy = stage.y + stage.h + f.gap;
  const ids = steps.map((n, i) => [String(i), `${i + 1}. ${n}`] as const);
  if (f.narrow) {
    chips(v, { x, y: sy, w: W, h: 32 }, ids.slice(0, 2), String(schritt), 'sch', acc);
    chips(v, { x, y: sy + 38, w: W, h: 32 }, ids.slice(2), String(schritt), 'sch', acc);
  } else chips(v, { x, y: sy, w: W, h: 38 }, ids, String(schritt), 'sch', acc, 14);
  const box: Rect = { x, y: sy + stepH + f.gap, w: W, h: textH };
  card(v, box);
  if (v.hide) veil(v, { x: box.x + 10, y: box.y + 10, w: box.w - 20, h: box.h - 20 }, T(v, 'Welche Art ist es?', 'Which kind is it?'));
  else {
    const h = paragraph(v, loc(v, CHROM[typ].why), box.x + 14, box.y + 12, box.w - 28, { size: 14.5, weight: 650, maxH: box.h * 0.45 });
    paragraph(v, loc(v, CHROM[typ].example), box.x + 14, box.y + 18 + h, box.w - 28, { size: 13.5, maxH: box.h - h - 24, color: v.th.muted });
  }
}
const mixGray = (v: PanelView, i: number): string => (v.th.dark ? ['#7b8598', '#6d7789', '#838d9f', '#717b8d', '#788295'] : ['#8b94a6', '#7b8496', '#969fb0', '#818a9c', '#8b94a6'])[i]!;
