/** Familienstammbaum zeichnen: Quadrat = Mann, Kreis = Frau, gefüllt = mit Merkmal. */
import { withAlpha } from '../draw';
import type { Rect } from '../surface';
import { mixColor } from '../view3d';
import { label, type BioView } from './view';

export interface PedigreePerson {
  id: number;
  sex: 'm' | 'f';
  affected: boolean;
  /** Generation ab 0 */
  gen: number;
  /** Lage waagrecht, 0 … 1 */
  x: number;
  parents?: [number, number];
}
type Spot = { x: number; y: number };
export type PedigreePath = { from: Spot; to: Spot; mid: number };

/** Mittelpunkte aller Personen; `size` ist die Breite eines Zeichens */
export function pedigreeLayout(ped: readonly PedigreePerson[], r: Rect, size: number): Map<number, Spot> {
  const gens = Math.max(...ped.map((p) => p.gen)) + 1;
  const out = new Map<number, Spot>();
  const top = r.y + size * 0.7;
  const step = gens > 1 ? (r.h - size * 2.6) / (gens - 1) : 0;
  for (const p of ped) out.set(p.id, { x: r.x + p.x * r.w, y: top + p.gen * step });
  return out;
}

export function pedigreeSymbol(v: BioView, p: Pick<PedigreePerson, 'id' | 'sex' | 'affected'>, x: number, y: number, s: number, o: { color: string; mark?: string; text?: string }): void {
  const g = v.g;
  g.save();
  if (o.mark) {
    g.shadowColor = o.mark;
    g.shadowBlur = 16;
  }
  const base = p.affected ? o.color : mixColor(v.th.bg, v.th.text, 0.04);
  const gr = g.createRadialGradient(x - s * 0.2, y - s * 0.25, s * 0.05, x, y, s * 0.75);
  gr.addColorStop(0, mixColor(base, '#ffffff', v.th.dark ? 0.12 : 0.35));
  gr.addColorStop(1, mixColor(base, '#000000', p.affected ? 0.15 : v.th.dark ? 0 : 0.04));
  g.fillStyle = gr;
  g.beginPath();
  if (p.sex === 'm') g.rect(x - s / 2, y - s / 2, s, s);
  else g.arc(x, y, s * 0.54, 0, Math.PI * 2);
  g.fill();
  g.shadowBlur = 0;
  g.strokeStyle = o.mark ?? v.th.text;
  g.lineWidth = o.mark ? 3.5 : 2;
  g.stroke();
  g.restore();
  label(v, o.text ?? String(p.id), x, y + 1, { size: Math.max(12, s * 0.38), weight: 700, align: 'center', color: p.affected ? (v.th.dark ? v.th.bg : '#ffffff') : v.th.text });
}

/** Verbindungslinien: Paar (waagrecht), Senkrechte zu den Kindern, Geschwisterlinie */
export function pedigreeLinks(v: BioView, ped: readonly PedigreePerson[], at: Map<number, Spot>, size: number): PedigreePath[] {
  const g = v.g;
  const families = new Map<string, PedigreePerson[]>();
  for (const p of ped) if (p.parents) families.set(p.parents.join('-'), [...(families.get(p.parents.join('-')) ?? []), p]);
  const paths: PedigreePath[] = [];
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 2;
  for (const [key, kids] of families) {
    const [a, b] = key.split('-').map(Number) as [number, number];
    const pa = at.get(a)!;
    const pb = at.get(b)!;
    const mx = (pa.x + pb.x) / 2;
    const first = at.get(kids[0]!.id)!;
    const barY = first.y - size * 0.95;
    g.beginPath();
    g.moveTo(pa.x, pa.y);
    g.lineTo(pb.x, pb.y);
    g.moveTo(mx, pa.y);
    g.lineTo(mx, barY);
    const xs = kids.map((k) => at.get(k.id)!.x);
    g.moveTo(Math.min(mx, ...xs), barY);
    g.lineTo(Math.max(mx, ...xs), barY);
    for (const k of kids) {
      const q = at.get(k.id)!;
      g.moveTo(q.x, barY);
      g.lineTo(q.x, q.y);
      paths.push({ from: { x: mx, y: pa.y }, to: q, mid: barY });
    }
    g.stroke();
  }
  g.restore();
  return paths;
}

/** Wandernde Punkte entlang der Linien: Weg der Keimzellen (ohne Aussage über Allele) */
export function pedigreeFlow(v: BioView, paths: readonly PedigreePath[], color: string): void {
  if (v.still) return;
  const g = v.g;
  paths.forEach((p, i) => {
    const pts = [p.from, { x: p.from.x, y: p.mid }, { x: p.to.x, y: p.mid }, p.to];
    const lens = pts.slice(1).map((q, k) => Math.hypot(q.x - pts[k]!.x, q.y - pts[k]!.y));
    const total = lens.reduce((a, b) => a + b, 0);
    let d = ((v.time * 0.3 + i * 0.13) % 1) * total;
    let k = 0;
    while (k < lens.length - 1 && d > lens[k]!) d -= lens[k++]!;
    const t = lens[k]! > 0 ? d / lens[k]! : 0;
    g.fillStyle = withAlpha(color, 0.85);
    g.beginPath();
    g.arc(pts[k]!.x + (pts[k + 1]!.x - pts[k]!.x) * t, pts[k]!.y + (pts[k + 1]!.y - pts[k]!.y) * t, 3.5, 0, Math.PI * 2);
    g.fill();
  });
}
