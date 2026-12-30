/** Ansicht „Aufbau des Operons“: Teil antippen, Aufgabe lesen. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chip, fit, frame, label, measure, paragraph, type PanelView } from '../../../sim-core/bio';
import { PARTS, type Part } from './model';
import { drawDna, segments, type SegId } from './operon';
import { burst, enzyme, palette, permease, polymerase, repressor, repressorHeight } from './molecules';

export const MARKS: Record<Part, readonly SegId[]> = {
  regulator: ['lacI'],
  promotor: ['promotor'],
  operator: ['operator'],
  gene: ['lacZ', 'lacY', 'lacA'],
  repressor: [],
  polymerase: [],
};

const SEG_PART: Partial<Record<SegId, Part>> = { lacI: 'regulator', promotor: 'promotor', operator: 'operator', lacZ: 'gene', lacY: 'gene', lacA: 'gene' };

/** DNA mit Repressor, Polymerase und den Produkten der Gene; `labels` aus = Aufgabenbild */
export function drawOperonMap(v: PanelView, r: Rect, mark: Part, labels = true, tap = true, defect: SegId | null = null): void {
  const g = v.g;
  const p = palette(v);
  const small = r.w < 520;
  // Zellumriss
  g.save();
  roundRect(g, r.x + 3, r.y + 3, r.w - 6, r.h - 6, Math.min(60, r.h * 0.25));
  g.fillStyle = p.cytoplasm;
  g.fill();
  g.strokeStyle = withAlpha(p.wall, 0.9);
  g.lineWidth = 8;
  g.stroke();
  g.strokeStyle = p.membrane;
  g.lineWidth = 2;
  roundRect(g, r.x + 9, r.y + 9, r.w - 18, r.h - 18, Math.min(52, r.h * 0.22));
  g.stroke();
  g.restore();

  const segs = segments('lac', r.x + (small ? 18 : 30), r.w - (small ? 36 : 60));
  const seg = (id: SegId) => segs.find((s) => s.id === id)!;
  const bh = Math.max(26, Math.min(36, r.h * 0.11));
  const dy = r.y + r.h * 0.45;
  const O = seg('operator');
  const P = seg('promotor');
  const rw = Math.min(O.w * 1.12, 100, r.h * 0.3);
  const pw = Math.min(P.w * 0.78, 80, r.h * 0.26);
  const repX = O.x + O.w / 2;
  const polX = repX - rw * 0.5 - pw * 0.5;
  drawDna(v, segs, dy, { height: bh, mark: MARKS[mark], notches: rw, labels, defect });

  const glow = (x: number, y: number, rad: number): void => {
    const gr = g.createRadialGradient(x, y, rad * 0.3, x, y, rad);
    gr.addColorStop(0, withAlpha(v.th.series[3]!, 0.55));
    gr.addColorStop(1, withAlpha(v.th.series[3]!, 0));
    g.fillStyle = gr;
    g.beginPath();
    g.arc(x, y, rad, 0, Math.PI * 2);
    g.fill();
  };
  if (mark === 'polymerase') glow(polX, dy - pw * 0.4, pw * 0.95);
  if (mark === 'repressor') glow(repX, dy - repressorHeight(rw) * 0.5, rw * 0.75);
  polymerase(v, polX, dy + 3, pw);
  repressor(v, repX, dy + 5, { w: rw, kind: 'lac', active: 1, ligand: 0 });
  if (labels) {
    const size = 12.5;
    const py = dy - pw * 0.74 - 14;
    const pt = v.tr('m_polymerase');
    // Name der Polymerase endet vor dem des Repressors
    label(v, pt, Math.max(r.x + 14 + measure(v, pt, size, 700), repX - rw * 0.3), py, { size, weight: 700, align: 'right', halo: true });
    label(v, v.tr('m_repressor'), repX - rw * 0.15, dy - repressorHeight(rw) - (small ? 34 : 12), { size, weight: 700, align: 'left', halo: true });
  }

  // Produkte der Gene, gleichmäßig verteilt und mit ihrem Abschnitt verbunden
  const prodY = dy + bh + Math.max(34, (r.y + r.h - dy - bh) * 0.4);
  const er = Math.max(14, Math.min(24, r.h * 0.07));
  const products: { from: SegId; at: number; key: string; draw: (x: number, y: number) => void }[] = [
    { from: 'lacI', at: 0.14, key: 'm_repressor', draw: (x, y) => repressor(v, x, y + repressorHeight(er * 2.4) * 0.5, { w: er * 2.4, kind: 'lac', active: 1, ligand: 0 }) },
    { from: 'lacZ', at: 0.42, key: 'm_bgal', draw: (x, y) => enzyme(v, x, y, er, 'bgal') },
    { from: 'lacY', at: 0.65, key: 'm_perm', draw: (x, y) => permease(v, x, y, er * 1.25) },
    { from: 'lacA', at: 0.86, key: 'm_trans', draw: (x, y) => enzyme(v, x, y, er * 0.9, 'trans') },
  ];
  products.forEach((q, i) => {
    const s = seg(q.from);
    const x = r.x + r.w * q.at;
    const sx = s.x + s.w / 2;
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1.4;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(sx, dy + bh + 3);
    g.quadraticCurveTo(sx, prodY - er - 8, x, prodY - er - 4);
    g.stroke();
    g.setLineDash([]);
    q.draw(x, prodY);
    if (labels) {
      const t = v.tr(q.key);
      const stagger = small ? (i % 2) * 17 : 0;
      const size = fit(v, t, 12.5, small ? r.w * 0.32 : r.w * 0.22);
      // am Rand innerhalb der Zelle halten
      const half = measure(v, t, size, 650) / 2;
      const inset = stagger ? 30 : 14; // unten ist die Zelle runder
      const tx = Math.max(r.x + inset + half, Math.min(r.x + r.w - inset - half, x));
      label(v, t, tx, prodY + er + 15 + stagger, { size, weight: 650, align: 'center', halo: true });
    }
  });
  if (defect) burst(v, seg(defect).x + seg(defect).w / 2, dy - 4, 10);

  if (!tap) return;
  for (const s of segs) {
    const part = SEG_PART[s.id];
    if (part) v.hit(`teil_${part}`, { x: s.x, y: dy - 2, w: s.w, h: bh + 6 }, v.tr(`pn_${part}`));
  }
  v.hit('teil_polymerase', { x: polX - pw / 2, y: dy - pw * 0.74, w: pw, h: pw * 0.7 }, v.tr('pn_polymerase'));
  v.hit('teil_repressor', { x: repX - rw / 2, y: dy - repressorHeight(rw), w: rw, h: repressorHeight(rw) - 4 }, v.tr('pn_repressor'));
}

export function drawBuild(v: PanelView, r: Rect, part: Part): void {
  const f = frame(r);
  const { pad, gap, narrow } = f;
  const full = r.w - 2 * pad;
  const cols = narrow ? 3 : 6;
  const cw = (full - (cols - 1) * 6) / cols;
  const ch = narrow ? 34 : 38;
  PARTS.forEach((id, i) => {
    const q: Rect = { x: pad + (i % cols) * (cw + 6), y: pad + Math.floor(i / cols) * (ch + 6), w: cw, h: ch };
    chip(v, q, v.tr(`pn_${id}`), !v.hide && id === part, v.th.series[0]!, 13.5);
    v.hit(`teil_${id}`, q, v.tr(`pn_${id}`));
  });
  const y = pad + Math.ceil(6 / cols) * (ch + 6);
  const ih = narrow ? Math.round(Math.min(230, r.h * 0.34)) : 126;
  const info: Rect = { x: pad, y: r.h - pad - ih, w: full, h: ih };
  const scene: Rect = { x: pad, y, w: full, h: info.y - gap - y };
  card(v, scene);
  drawOperonMap(v, { x: scene.x + 6, y: scene.y + 6, w: scene.w - 12, h: scene.h - 12 }, part, !v.hide);
  const col = v.th.series[0]!;
  card(v, info, col);
  const title = v.hide ? '?' : v.tr(`pn_${part}`);
  let yy = cardTitle(v, info, title, col);
  if (v.hide) {
    paragraph(v, v.tr('bauHidden'), info.x + 14, yy, info.w - 28, { size: 14, maxH: info.y + info.h - yy - 6 });
    return;
  }
  const bottom = info.y + info.h - 6;
  const taskH = narrow ? 40 : 20;
  yy += paragraph(v, v.tr(`pd_${part}`), info.x + 14, yy, info.w - 28, { size: 13.5, maxH: bottom - yy - taskH }) + 4;
  paragraph(v, v.tr(`pa_${part}`), info.x + 14, yy, info.w - 28, { size: 13.5, weight: 700, maxH: bottom - yy });
  label(v, v.tr('bauNote'), info.x + info.w - 12, info.y + 20, { size: 11.5, color: v.th.muted, align: 'right' });
}
