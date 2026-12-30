/** Ansicht „DNA schneiden“: Restriktionsenzym an der Erkennungsstelle und Längen der Stücke. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, drawNucleotide, fit, frame, label, paragraph, type DnaBase, type PanelView } from '../../../sim-core/bio';
import { panel, smooth, strandColors, tag } from './common';
import { complement, contextOf, DNA_LENGTH, ENZYME_IDS, ENZYMES, FLANKS, fragmentsOf, overhang, type EnzymeId } from './model';

export interface CutState {
  enzyme: EnzymeId;
  /** Fortschritt 0 … 1 */
  z: number;
}

const approach = (z: number): number => smooth(z / 0.35);
const cutting = (z: number): number => smooth((z - 0.35) / 0.25);
const parting = (z: number): number => smooth((z - 0.62) / 0.38);

function sequenceCard(v: PanelView, r: Rect, s: CutState): void {
  const g = v.g;
  const col = strandColors(v);
  const e = ENZYMES[s.enzyme];
  const a = panel(v, r, v.tr('sZoom'), v.th.series[4]!);
  const cw = (a.w - 16) / 3;
  ENZYME_IDS.forEach((id, i) => {
    const q: Rect = { x: a.x + i * (cw + 8), y: a.y, w: cw, h: 28 };
    chip(v, q, ENZYMES[id].name, id === s.enzyme, v.th.series[4]!);
    v.hit(`enz_${id}`, q, ENZYMES[id].name);
  });
  const textH = a.w < 420 ? 56 : 40;
  const area: Rect = { x: a.x, y: a.y + 34, w: a.w, h: a.h - 34 - textH };
  const seq = contextOf(s.enzyme);
  const comp = complement(seq);
  const n = seq.length;
  const margin = 24;
  const part = parting(s.z);
  // so weit auseinander, dass die überstehenden Enden nicht untereinander stehen
  const shift = overhang(e).length + 1.4;
  const pitch = Math.min(28, (area.w - 2 * margin) / (n + shift));
  const gapMax = shift * pitch;
  const h = Math.max(11, Math.min(pitch * 1.5, area.h / 5.6));
  const x0 = area.x + (area.w - n * pitch - gapMax * part) / 2;
  const cy = area.y + area.h / 2;
  const site0 = FLANKS[0].length;
  const cutTop = site0 + e.cut;
  const cutBot = site0 + e.site.length - e.cut;
  const X = (i: number, rightFrom: number) => x0 + (i + 0.5) * pitch + (i >= rightFrom ? gapMax * part : 0);

  // Erkennungsstelle hervorheben
  if (part < 0.05) {
    roundRect(g, x0 + site0 * pitch - 2, cy - 2 * h - 2, e.site.length * pitch + 4, 4 * h + 4, 8);
    g.fillStyle = withAlpha(v.th.series[3]!, v.th.dark ? 0.2 : 0.14);
    g.fill();
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.8);
    g.setLineDash([5, 4]);
    g.lineWidth = 1.5;
    g.stroke();
    g.setLineDash([]);
  }
  for (let i = 0; i < n; i++) {
    drawNucleotide(g, v.th, seq[i] as DnaBase, X(i, cutTop), cy - h, { pitch, height: h, dir: 1, backbone: col.old });
    drawNucleotide(g, v.th, comp[i] as DnaBase, X(i, cutBot), cy + h, { pitch, height: h, dir: -1, backbone: col.old });
  }
  // Enden
  const end = (t: string, x: number, y: number) => label(v, t, x, y, { size: 12.5, weight: 750, align: 'center', halo: true });
  const right = x0 + n * pitch + gapMax * part + 11;
  end('5′', x0 - 11, cy - h);
  end('3′', right, cy - h);
  end('3′', x0 - 11, cy + h);
  end('5′', right, cy + h);
  if (part > 0.8) {
    end('3′', x0 + cutTop * pitch + 10, cy - h);
    end('5′', x0 + cutTop * pitch + gapMax - 10, cy - h);
    end('5′', x0 + cutBot * pitch + 10, cy + h);
    end('3′', x0 + cutBot * pitch + gapMax - 10, cy + h);
  }
  // Enzym: zwei Hälften kommen von oben und unten
  const enzyme = v.th.series[4]!;
  const near = approach(s.z);
  const leave = part;
  if (leave < 1) {
    const mid = x0 + (site0 + e.site.length / 2) * pitch;
    for (const dir of [-1, 1] as const) {
      // nie über die Knöpfe oder den Text hinaus
      const y = cy + dir * Math.min(2.15 * h + (1 - near) * h * 2.6 + leave * h * 2, area.h / 2 - h * 0.76);
      const x = mid + dir * (1 - near) * pitch * 4;
      const gr = g.createRadialGradient(x - pitch, y - h * 0.5, 3, x, y, pitch * 4);
      gr.addColorStop(0, withAlpha(mixColor(enzyme, '#ffffff', 0.6), 0.95 * (1 - leave)));
      gr.addColorStop(1, withAlpha(enzyme, 0.55 * (1 - leave)));
      g.fillStyle = gr;
      g.beginPath();
      g.ellipse(x, y, pitch * (e.site.length / 2 + 0.3), h * 0.72, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = withAlpha(enzyme, 1 - leave);
      g.lineWidth = 1.6;
      g.stroke();
      if (dir < 0 && near > 0.5) label(v, e.name, x, y, { size: 13.5, weight: 750, align: 'center', halo: true });
    }
  }
  // Schnittlinie (versetzt oder glatt)
  const c = cutting(s.z);
  if (c > 0 && part < 0.05) {
    const xt = x0 + cutTop * pitch;
    const xb = x0 + cutBot * pitch;
    const pts = [
      [xt, cy - 1.75 * h],
      [xt, cy],
      [xb, cy],
      [xb, cy + 1.75 * h],
    ] as const;
    g.save();
    g.strokeStyle = v.th.series[1]!;
    g.lineWidth = 3;
    g.setLineDash([1000]);
    g.lineDashOffset = 1000 - c * (3.5 * h + Math.abs(xb - xt));
    g.beginPath();
    pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
    g.stroke();
    g.restore();
  }
  if (part > 0.9 && !v.hide) {
    const ov = overhang(e);
    tag(v, ov ? v.tr('sSticky', { s: ov }) : v.tr('sBlunt'), area.x + area.w / 2, Math.min(area.y + area.h - 12, cy + 2 * h + 22), v.th.series[1]!, area.x, area.x + area.w);
  }
  const text = v.hide ? v.tr('sHidden') : v.tr(overhang(e) ? 'sTextSticky' : 'sTextBlunt', { e: e.name, s: `5′-${e.site.slice(0, e.cut)}^${e.site.slice(e.cut)}-3′` });
  paragraph(v, text, a.x, a.y + a.h - textH + 4, a.w, { size: 13, maxH: textH - 2 });
}

function mapCard(v: PanelView, r: Rect, s: CutState): void {
  const g = v.g;
  const e = ENZYMES[s.enzyme];
  const a = panel(v, r, v.tr('sMap', { n: v.fmt.num(DNA_LENGTH, 0) }), v.th.series[0]!, v.tr('sMapShort'));
  const x0 = a.x + 34;
  const w = a.w - 62;
  const part = parting(s.z);
  // Platz für Schnittmarken darüber, Längen und Summe darunter
  const y = a.y + Math.max(22, Math.min(a.h * 0.34, a.h - 62));
  const lengths = fragmentsOf(s.enzyme);
  const spread = Math.min(10, w * 0.02);
  let start = 0;
  lengths.forEach((len, i) => {
    const c = v.th.series[[0, 2, 3, 5][i % 4]!]!;
    const off = (i - (lengths.length - 1) / 2) * spread * part;
    const x = x0 + (start / DNA_LENGTH) * w + off;
    const fw = (len / DNA_LENGTH) * w;
    const gr = g.createLinearGradient(0, y - 9, 0, y + 9);
    const base = part > 0 ? mixColor(strandColors(v).old, c, part) : strandColors(v).old;
    gr.addColorStop(0, mixColor(base, '#ffffff', 0.45));
    gr.addColorStop(0.5, base);
    gr.addColorStop(1, mixColor(base, '#000000', 0.25));
    roundRect(g, x + 0.5, y - 9, Math.max(2, fw - 1), 18, part > 0.05 ? 7 : 2);
    g.fillStyle = gr;
    g.fill();
    const t = v.hide ? '? bp' : `${v.fmt.num(len, 0)} bp`;
    if (part > 0.5) {
      g.save();
      g.globalAlpha = (part - 0.5) * 2;
      label(v, t, x + fw / 2, y + 23, { size: fit(v, t, 13, fw + spread, 700), weight: 700, align: 'center' });
      g.restore();
    }
    start += len;
  });
  // Schnittstellen
  for (const pos of e.at) {
    const x = x0 + (pos / DNA_LENGTH) * w;
    if (part < 0.5) {
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y - 18);
      g.lineTo(x, y + 13);
      g.stroke();
      g.fillStyle = v.th.series[1]!;
      g.beginPath();
      g.moveTo(x - 6, y - 24);
      g.lineTo(x + 6, y - 24);
      g.lineTo(x, y - 15);
      g.fill();
    }
  }
  label(v, '0', a.x + 8, y, { size: 12, align: 'right', color: v.th.muted });
  const textY = a.y + a.h - 8;
  const sum = v.hide ? v.tr('sSumHidden') : v.tr('sSum', { s: lengths.map((l) => v.fmt.num(l, 0)).join(' + '), n: v.fmt.num(DNA_LENGTH, 0) });
  label(v, sum, a.x + a.w / 2, textY, { size: fit(v, sum, 13, a.w), align: 'center', color: part > 0.9 ? v.th.text : v.th.muted });
}

export function drawCut(v: PanelView, r: Rect, state: CutState): void {
  // Bei verdeckter Lösung setzt das Enzym nur an: Schnittstelle und Stücke bleiben offen
  const s: CutState = { ...state, z: v.hide ? Math.min(state.z, 0.35) : state.z };
  const { pad, gap, narrow } = frame(r);
  const W = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const th = Math.round(H * (narrow ? 0.7 : 0.64));
  sequenceCard(v, { x: pad, y: pad, w: W, h: th }, s);
  mapCard(v, { x: pad, y: pad + th + gap, w: W, h: H - th - gap }, s);
}
