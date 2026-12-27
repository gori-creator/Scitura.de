/**
 * Schnittbilder von Tier-, Pflanzen- und Bakterienzelle (Modellfarben, nicht
 * maßstäblich). Jede Zelle meldet, wo ihre Bestandteile antippbar sind.
 */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, drawOrganelle, type BioView, type OrganelleId } from '../../../sim-core/bio';
import type { CellType, PartId } from './model';

type G = CanvasRenderingContext2D;
type Theme = BioView['th'];

export interface CellOptions {
  selected?: string;
  deep: boolean;
  /** antippbare Fläche melden */
  hit?: (part: PartId, r: Rect) => void;
  time?: number;
}

const HI = 3;

/** Umriss leuchtet, wenn der Bestandteil ausgewählt ist */
function glow(g: G, th: Theme, path: () => void, width: number): void {
  path();
  g.strokeStyle = withAlpha(th.series[HI]!, 0.55);
  g.lineWidth = width + 8;
  g.stroke();
  path();
  g.strokeStyle = th.series[HI]!;
  g.lineWidth = width + 3;
  g.stroke();
}

export function drawCell(g: G, th: Theme, type: CellType, box: Rect, o: CellOptions): void {
  // Zelle im Seitenverhältnis 1,3 : 1 in die Fläche setzen
  // Das Bakterium ist flach: Es darf die Fläche in der Breite stärker nutzen
  const w = Math.min(box.w, box.h * (type === 'bakterium' ? 2.4 : 1.3));
  const h = w / 1.3;
  const cx = box.x + box.w / 2;
  const cy = box.y + box.h / 2;
  const u = w / 260;
  const c = bioColors(th);
  const sel = o.selected;
  const dim = (id: PartId) => (sel && sel !== 'none' && sel !== id && sel !== 'membrane' && sel !== 'cytoplasm' && sel !== 'wall' ? 0.45 : 1);
  const at = (fx: number, fy: number): [number, number] => [cx + fx * w, cy + fy * h];
  const hit = (id: PartId, x: number, y: number, rx: number, ry = rx) => o.hit?.(id, { x: x - rx, y: y - ry, w: 2 * rx, h: 2 * ry });
  const org = (part: PartId, id: OrganelleId, fx: number, fy: number, r: number, angle = 0) => {
    const [x, y] = at(fx, fy);
    drawOrganelle(g, th, id, x, y, r * u, { angle, active: sel === part, alpha: dim(part) });
    hit(part, x, y, Math.max(11, r * u), Math.max(11, r * u * 0.8));
  };
  const ribos = (spots: [number, number][]) => {
    if (!o.deep) return;
    for (const [fx, fy] of spots) {
      const [x, y] = at(fx, fy);
      drawOrganelle(g, th, 'ribosome', x, y, 3 * u, { active: sel === 'ribosome', alpha: dim('ribosome') });
    }
    hit('ribosome', ...at(spots[0]![0], spots[0]![1]), 12);
    hit('ribosome', ...at(spots[1]![0], spots[1]![1]), 12);
  };
  g.save();
  g.lineJoin = 'round';
  g.shadowColor = 'rgba(0,0,0,0)';

  if (type === 'tier') {
    const path = (): void => {
      g.beginPath();
      const pts: [number, number][] = [[-0.46, -0.06], [-0.34, -0.4], [-0.02, -0.46], [0.3, -0.4], [0.47, -0.1], [0.4, 0.3], [0.14, 0.46], [-0.16, 0.4], [-0.42, 0.28]];
      const n = pts.length;
      const P = (i: number) => at(...pts[(i + n) % n]!);
      const mid = (i: number): [number, number] => [(P(i)[0] + P(i + 1)[0]) / 2, (P(i)[1] + P(i + 1)[1]) / 2];
      g.moveTo(...mid(-1));
      for (let i = 0; i < n; i++) g.quadraticCurveTo(...P(i), ...mid(i));
      g.closePath();
    };
    fillBody(g, th, path, cx, cy, w, c.cytoplasm, sel === 'cytoplasm');
    hit('cytoplasm', cx, cy, w * 0.4, h * 0.4);
    if (sel === 'membrane') glow(g, th, path, 3 * u);
    path();
    g.strokeStyle = c.membrane;
    g.lineWidth = 3.2 * u;
    g.stroke();
    for (const [fx, fy] of [[-0.44, -0.06], [0.44, -0.1], [0, -0.44], [0.12, 0.43]] as const) hit('membrane', ...at(fx, fy), 12);
    if (o.deep) {
      org('er', 'er', -0.05, -0.29, 34, 0.1);
      org('golgi', 'golgi', 0.2, 0.25, 27, -0.5);
    }
    org('nucleus', 'nucleus', -0.07, 0.02, 36);
    org('mitochondrion', 'mitochondrion', 0.26, -0.2, 23, 0.7);
    org('mitochondrion', 'mitochondrion', -0.27, 0.2, 22, -0.5);
    org('mitochondrion', 'mitochondrion', 0.29, 0.06, 18, 1.8);
    ribos([[0.14, -0.04], [-0.3, -0.12], [0.02, 0.3], [0.12, 0.13], [-0.17, -0.21], [0.36, 0.2]]);
  } else if (type === 'pflanze') {
    const rect = (inset: number) => () => roundRect(g, cx - w * 0.47 + inset, cy - h * 0.47 + inset, w * 0.94 - 2 * inset, h * 0.94 - 2 * inset, Math.max(2, 20 * u - inset));
    const wallW = 9 * u;
    rect(0)();
    g.fillStyle = c.wall;
    g.fill();
    g.strokeStyle = mixColor(c.wall, '#000000', 0.35);
    g.lineWidth = 1.4;
    g.stroke();
    if (sel === 'wall') glow(g, th, rect(wallW / 2), wallW - 4);
    fillBody(g, th, rect(wallW), cx, cy, w, c.cytoplasm, sel === 'cytoplasm');
    hit('cytoplasm', ...at(0, 0.3), w * 0.3, h * 0.12);
    if (sel === 'membrane') glow(g, th, rect(wallW), 2.4 * u);
    rect(wallW)();
    g.strokeStyle = c.membrane;
    g.lineWidth = 2.6 * u;
    g.stroke();
    for (const [fx, fy] of [[-0.43, 0.1], [0.43, 0.1], [0.12, -0.43], [-0.1, 0.43]] as const) hit('membrane', ...at(fx, fy), 9);
    for (const [fx, fy] of [[-0.47, -0.15], [0.47, -0.15], [-0.2, -0.47], [0.2, 0.47]] as const) hit('wall', ...at(fx, fy), 9);
    const [vx, vy] = at(0.08, 0.0);
    drawOrganelle(g, th, 'vacuole', vx, vy, 68 * u, { alpha: dim('vacuole') });
    if (sel === 'vacuole') glow(g, th, () => { g.beginPath(); g.ellipse(vx, vy, 68 * u, 68 * 0.7 * u, 0, 0, Math.PI * 2); }, 2);
    hit('vacuole', vx, vy, 55 * u, 36 * u);
    org('nucleus', 'nucleus', -0.28, -0.19, 25);
    org('chloroplast', 'chloroplast', 0.06, -0.33, 21, 0.1);
    org('chloroplast', 'chloroplast', 0.33, -0.25, 20, 0.8);
    org('chloroplast', 'chloroplast', -0.33, 0.12, 20, 1.45);
    org('chloroplast', 'chloroplast', 0.16, 0.33, 21, -0.1);
    org('mitochondrion', 'mitochondrion', -0.19, 0.32, 15, 0.3);
    org('mitochondrion', 'mitochondrion', 0.37, 0.21, 14, -1.1);
    if (o.deep) {
      org('er', 'er', -0.1, -0.33, 16, -0.2);
      org('golgi', 'golgi', 0.36, 0.01, 17, 1.6);
    }
    ribos([[-0.17, -0.22], [-0.38, -0.02], [0.33, 0.33], [-0.02, 0.34], [0.2, -0.3], [-0.39, 0.33]]);
  } else {
    // Bakterium: Stäbchen mit Wand, Membran, freier DNA und Geißel
    const bw = w * 0.68;
    const bh = bw * 0.44;
    const bx = cx + w * 0.11 - bw / 2;
    const by = cy - bh / 2;
    const rect = (inset: number) => () => roundRect(g, bx + inset, by + inset, bw - 2 * inset, bh - 2 * inset, (bh - 2 * inset) / 2);
    const tail = (): void => {
      g.beginPath();
      g.moveTo(bx + 2, cy);
      for (let i = 1; i <= 30; i++) {
        const t = i / 30;
        g.lineTo(bx - t * w * 0.27, cy + Math.sin(t * 9 - (o.time ?? 0) * 5) * bh * 0.2 * Math.min(1, t * 3));
      }
    };
    g.globalAlpha = dim('flagellum');
    if (sel === 'flagellum') glow(g, th, tail, 3 * u);
    tail();
    g.strokeStyle = mixColor(c.protein, th.dark ? '#ffffff' : '#000000', 0.2);
    g.lineWidth = 3 * u;
    g.lineCap = 'round';
    g.stroke();
    g.globalAlpha = 1;
    hit('flagellum', bx - w * 0.14, cy, w * 0.12, bh * 0.3);
    rect(0)();
    g.fillStyle = c.wall;
    g.fill();
    g.strokeStyle = mixColor(c.wall, '#000000', 0.35);
    g.lineWidth = 1.4;
    g.stroke();
    const wallW = 7 * u;
    if (sel === 'wall') glow(g, th, rect(wallW / 2), wallW - 3);
    fillBody(g, th, rect(wallW), cx + w * 0.11, cy, w * 0.8, c.cytoplasm, sel === 'cytoplasm');
    hit('cytoplasm', cx + w * 0.11, cy + bh * 0.22, bw * 0.3, bh * 0.14);
    if (sel === 'membrane') glow(g, th, rect(wallW), 2.4 * u);
    rect(wallW)();
    g.strokeStyle = c.membrane;
    g.lineWidth = 2.6 * u;
    g.stroke();
    hit('membrane', bx + wallW, cy + bh * 0.18, 9);
    hit('membrane', bx + bw - wallW, cy - bh * 0.18, 9);
    hit('wall', bx + bw * 0.3, by + 3, 14, 9);
    hit('wall', bx + bw * 0.7, by + bh - 3, 14, 9);
    // DNA: ein langer, in sich verknäuelter Ring
    const dna = (): void => {
      g.beginPath();
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        const x = cx + w * 0.09 + Math.cos(a) * bw * 0.2 + Math.cos(a * 7) * bw * 0.055;
        const y = cy + Math.sin(a) * bh * 0.2 + Math.sin(a * 9) * bh * 0.1;
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
    };
    g.globalAlpha = dim('dna');
    if (sel === 'dna') glow(g, th, dna, 2 * u);
    dna();
    g.strokeStyle = c.nucleus;
    g.lineWidth = 2 * u;
    g.stroke();
    // Plasmid
    g.beginPath();
    g.arc(bx + bw * 0.83, cy + bh * 0.1, bh * 0.09, 0, Math.PI * 2);
    g.stroke();
    g.globalAlpha = 1;
    hit('dna', cx + w * 0.09, cy, bw * 0.22, bh * 0.2);
    ribos([[-0.08, -0.08], [0.33, -0.03], [-0.04, 0.08], [0.22, 0.09], [0.3, 0.07], [0.06, -0.11], [0.19, -0.1]]);
  }
  g.restore();
}

function fillBody(g: G, th: Theme, path: () => void, cx: number, cy: number, w: number, color: string, selected: boolean): void {
  path();
  const grad = g.createRadialGradient(cx - w * 0.15, cy - w * 0.15, w * 0.05, cx, cy, w * 0.6);
  grad.addColorStop(0, mixColor(color, th.dark ? '#3a4a5c' : '#ffffff', 0.45));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.fill();
  if (selected) {
    g.fillStyle = withAlpha(th.series[HI]!, 0.3);
    g.fill();
  }
}
