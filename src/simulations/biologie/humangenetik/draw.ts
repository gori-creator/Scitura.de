/** Zeichnungen: Stammbaum mit Zeichen, Chromosomen, Blutröhrchen als Ersatzgrafik. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { label, measure, photo, type PanelView } from '../../../sim-core/bio';
import type { Pedigree, Person } from './model';

const TAU = Math.PI * 2;

/** Farbe für Merkmalsträger */
export const markColor = (v: PanelView): string => v.th.series[4]!;

/** Quadrat oder Kreis, plastisch; `ring` hebt eine Person hervor, `num` schreibt die Nummer hinein */
export function symbol(v: PanelView, sex: 'm' | 'f', aff: boolean, x: number, y: number, s: number, o: { ring?: string; num?: string; carrier?: boolean; unknown?: boolean } = {}): void {
  const g = v.g;
  g.save();
  const base = aff ? markColor(v) : v.th.dark ? '#2a3545' : '#ffffff';
  const gr = g.createRadialGradient(x - s * 0.22, y - s * 0.28, s * 0.05, x, y, s * 0.8);
  gr.addColorStop(0, mixColor(base, '#ffffff', v.th.dark ? 0.16 : 0.42));
  gr.addColorStop(1, mixColor(base, '#000000', aff ? 0.18 : v.th.dark ? 0.1 : 0.08));
  const path = (k: number) => {
    g.beginPath();
    if (sex === 'm') roundRect(g, x - (s * k) / 2, y - (s * k) / 2, s * k, s * k, 3);
    else g.arc(x, y, s * 0.54 * k, 0, TAU);
  };
  if (o.ring) {
    path(1.34);
    g.strokeStyle = o.ring;
    g.lineWidth = 3;
    g.stroke();
  }
  g.shadowColor = 'rgba(0,0,0,0.28)';
  g.shadowBlur = 6;
  g.shadowOffsetY = 2;
  path(1);
  g.fillStyle = gr;
  g.fill();
  g.shadowColor = 'transparent';
  g.strokeStyle = v.th.text;
  g.lineWidth = 1.8;
  g.stroke();
  if (o.carrier) {
    g.beginPath();
    g.arc(x, y, s * 0.13, 0, TAU);
    g.fillStyle = markColor(v);
    g.fill();
  }
  g.restore();
  const t = o.unknown ? '?' : o.num;
  if (t) label(v, t, x, y + 1, { size: Math.max(12, s * 0.4), weight: 700, align: 'center', color: aff ? (v.th.dark ? '#10161f' : '#ffffff') : v.th.text });
}

export interface TreeOptions {
  /** Text unter jeder Person (Genotyp) */
  note?: (p: Person) => string | null;
  /** Personen hervorheben */
  mark?: ReadonlySet<number>;
  selected?: number | null;
  /** Personen antippbar, mit Beschriftung für die Tastatur */
  hit?: (p: Person) => string;
  maxSize?: number;
}

/** Stammbaum in `r`; Personen in Generationen (römische Zahlen links) */
export function drawTree(v: PanelView, r: Rect, ped: Pedigree, o: TreeOptions = {}): void {
  const g = v.g;
  const gens = Math.max(...ped.map((p) => p.gen)) + 1;
  const left = 22;
  const area = { x: r.x + left, y: r.y, w: r.w - left - 4, h: r.h };
  const size = Math.max(22, Math.min(o.maxSize ?? 46, area.w * 0.12, area.h / (gens * 2.75)));
  const noteH = 20;
  const step = gens > 1 ? Math.min(size * 4, (area.h - size * 1.4 - noteH) / (gens - 1)) : 0;
  const total = step * (gens - 1) + size + noteH;
  const top = area.y + Math.max(0, (area.h - total) / 2) + size * 0.62;
  const at = new Map(ped.map((p) => [p.id, { x: area.x + p.x * area.w, y: top + p.gen * step }]));

  const families = new Map<string, Person[]>();
  for (const p of ped) if (p.parents) families.set(p.parents.join('-'), [...(families.get(p.parents.join('-')) ?? []), p]);
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.65);
  g.lineWidth = 2;
  g.lineCap = 'round';
  for (const [key, kids] of families) {
    const [a, b] = key.split('-').map(Number) as [number, number];
    const pa = at.get(a)!;
    const pb = at.get(b)!;
    const mx = (pa.x + pb.x) / 2;
    const bar = at.get(kids[0]!.id)!.y - Math.max(size * 0.9, step * 0.4);
    const xs = kids.map((k) => at.get(k.id)!.x);
    g.beginPath();
    g.moveTo(pa.x, pa.y);
    g.lineTo(pb.x, pb.y);
    g.moveTo(mx, pa.y);
    g.lineTo(mx, bar);
    g.moveTo(Math.min(mx, ...xs), bar);
    g.lineTo(Math.max(mx, ...xs), bar);
    for (const k of kids) {
      const q = at.get(k.id)!;
      g.moveTo(q.x, bar);
      g.lineTo(q.x, q.y);
    }
    g.stroke();
  }
  g.restore();

  for (let i = 0; i < gens; i++) label(v, ['I', 'II', 'III'][i]!, r.x + 6, top + i * step, { size: 13, weight: 650, color: v.th.muted });

  for (const p of ped) {
    const q = at.get(p.id)!;
    const ring = o.selected === p.id ? v.th.series[3]! : o.mark?.has(p.id) ? v.th.series[1]! : undefined;
    symbol(v, p.sex, p.aff, q.x, q.y, size, { ring, num: String(p.id) });
    const note = o.note?.(p);
    if (note) {
      const w = measure(v, note, 12.5, 650) + 8;
      const y = q.y + size * 0.54 + (ring ? 17 : 12);
      roundRect(g, q.x - w / 2, y - 9, w, 18, 6);
      g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.92);
      g.fill();
      label(v, note, q.x, y + 0.5, { size: 12.5, weight: 650, align: 'center' });
    }
    if (o.hit) {
      const h = Math.max(size * 1.3, 36);
      v.hit(`person-${p.id}`, { x: q.x - h / 2, y: q.y - h / 2, w: h, h }, o.hit(p));
    }
  }
}

/** Ein Chromosom (Metaphase): zwei Arme mit Einschnürung am Zentromer und Banden nach `seed` */
export function chromosome(v: PanelView, cx: number, cy: number, w: number, len: number, cen: number, seed: number, color: string, angle = 0): void {
  const g = v.g;
  g.save();
  g.translate(cx, cy);
  g.rotate(angle);
  const h = Math.max(len, w * 1.5);
  const y0 = -h / 2;
  const yc = y0 + Math.max(w * 0.55, h * cen);
  const y1 = y0 + h;
  const r = w / 2;
  const waist = w * 0.2;
  const path = () => {
    g.beginPath();
    g.moveTo(-r, y0 + r);
    g.arc(0, y0 + r, r, Math.PI, 0);
    g.lineTo(r, yc - w * 0.35);
    g.quadraticCurveTo(waist, yc, r, yc + w * 0.35);
    g.lineTo(r, y1 - r);
    g.arc(0, y1 - r, r, 0, Math.PI);
    g.lineTo(-r, yc + w * 0.35);
    g.quadraticCurveTo(-waist, yc, -r, yc - w * 0.35);
    g.closePath();
  };
  path();
  const gr = g.createLinearGradient(-r, 0, r, 0);
  gr.addColorStop(0, mixColor(color, '#000000', 0.25));
  gr.addColorStop(0.35, mixColor(color, '#ffffff', 0.45));
  gr.addColorStop(1, mixColor(color, '#000000', 0.3));
  g.fillStyle = gr;
  g.shadowColor = 'rgba(0,0,0,0.25)';
  g.shadowBlur = 4;
  g.shadowOffsetY = 2;
  g.fill();
  g.shadowColor = 'transparent';
  g.save();
  g.clip();
  // Banden: für beide Chromosomen eines Paares gleich
  const bands = Math.max(2, Math.round(len / 14));
  for (let i = 0; i < bands; i++) {
    const a = Math.abs(Math.sin((seed + 1) * 12.9 + i * 78.2)) % 1;
    const b = Math.abs(Math.sin((seed + 1) * 39.4 + i * 11.7)) % 1;
    g.fillStyle = withAlpha(mixColor(color, '#000000', 0.6), 0.28 + 0.35 * b);
    g.fillRect(-r, y0 + ((i + 0.25 + a * 0.4) / bands) * h, w, Math.max(1.2, (h / bands) * (0.2 + b * 0.3)));
  }
  g.restore();
  path();
  g.strokeStyle = mixColor(color, '#000000', 0.4);
  g.lineWidth = 0.8;
  g.stroke();
  g.restore();
}

/** Blutprobe: Foto oder gezeichnetes Röhrchen */
export function bloodTube(v: PanelView, r: Rect): void {
  if (photo(v, 'blutroehrchen', r)) return;
  const g = v.g;
  const h = r.h * 0.94;
  const w = Math.min(r.w * 0.4, h * 0.26);
  const x = r.x + (r.w - w) / 2;
  const y = r.y + r.h - h;
  g.save();
  roundRect(g, x, y + h * 0.12, w, h * 0.88, w / 2);
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fill();
  g.clip();
  const blood = g.createLinearGradient(x, 0, x + w, 0);
  blood.addColorStop(0, '#6e1018');
  blood.addColorStop(0.35, '#c62b36');
  blood.addColorStop(1, '#5a0b12');
  g.fillStyle = blood;
  g.fillRect(x, y + h * 0.4, w, h * 0.6);
  g.fillStyle = withAlpha('#ffffff', 0.35);
  g.fillRect(x + w * 0.18, y + h * 0.14, w * 0.14, h * 0.8);
  g.restore();
  roundRect(g, x, y + h * 0.12, w, h * 0.88, w / 2);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.stroke();
  roundRect(g, x - w * 0.08, y, w * 1.16, h * 0.16, 4);
  const cap = g.createLinearGradient(x, 0, x + w, 0);
  cap.addColorStop(0, '#6c4aa8');
  cap.addColorStop(0.4, '#a683de');
  cap.addColorStop(1, '#5a3c93');
  g.fillStyle = cap;
  g.fill();
}

/** Speichelprobe: Foto oder gezeichnetes Probengefäß mit Wattestäbchen */
export function salivaTube(v: PanelView, r: Rect): void {
  if (photo(v, 'speichelprobe', r)) return;
  const g = v.g;
  const h = r.h * 0.94;
  const w = Math.min(r.w * 0.34, h * 0.32);
  const x = r.x + r.w / 2 - w;
  const y = r.y + r.h - h;
  g.save();
  roundRect(g, x, y + h * 0.14, w, h * 0.86, w * 0.35);
  g.fillStyle = withAlpha(v.th.series[5]!, 0.22);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.stroke();
  roundRect(g, x - w * 0.08, y, w * 1.16, h * 0.17, 3);
  g.fillStyle = mixColor(v.th.bg, v.th.text, 0.25);
  g.fill();
  g.stroke();
  g.fillStyle = '#ffffff';
  g.fillRect(x + w * 0.15, y + h * 0.35, w * 0.7, h * 0.28);
  // Wattestäbchen
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x + w * 1.45, y + h * 0.92);
  g.lineTo(x + w * 2, y + h * 0.18);
  g.lineWidth = 2.5;
  g.stroke();
  g.strokeStyle = mixColor(v.th.bg, v.th.text, 0.15);
  g.lineWidth = Math.max(5, w * 0.24);
  for (const [a, b] of [[1.45, 0.92], [2, 0.18]] as const) {
    g.beginPath();
    g.moveTo(x + w * a, y + h * b);
    g.lineTo(x + w * (a + (a < 1.7 ? 0.06 : -0.06)), y + h * (b + (a < 1.7 ? -0.07 : 0.07)));
    g.stroke();
  }
  g.restore();
}
