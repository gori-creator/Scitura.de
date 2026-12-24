/**
 * Fotokacheln mit gezeichneter Ersatzgrafik: Solange ein Foto fehlt, steht die
 * Zeichnung an seiner Stelle. Die Zeichnungen der Körper kommen aus denselben
 * Koordinaten wie die Ansichten.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { panel, text, wrap, L, type Txt, type View } from './common';
import { archimedean, platonic, prism, scale, type ArchId, type PlatonicId, type Poly, PLATONIC_IDS, centroid, facePoints, hull, type V3 } from './model';
import { dotAt, drawSolid, fixedProjector, line, radiusOf } from './render';

export const IMAGES = {
  // vorhandene Fotos aus anderen Simulationen
  spielwuerfel: 'spielwuerfel.webp',
  faltschachtel: 'faltschachtel.webp',
  salzkristall: 'salzkristall.webp',
  steinsalz: 'steinsalz.webp',
  alaun: 'alaunkristall.webp',
  fluorit: 'fluorit.webp',
  fussball: 'fussball.webp',
  zelt: 'zelt.webp',
  dose: 'dose.webp',
  zucker: 'zuckerwuerfel.webp',
  holzwuerfel: 'wuerfel-holz.webp',
  kupferwuerfel: 'wuerfel-kupfer.webp',
  eiswuerfel: 'eiswuerfel.webp',
  kochsalz: 'kochsalz.webp',
  lupe: 'lupe.webp',
  fliesen: 'fliesen.webp',
  bausteine: 'bausteine.webp',
  orange: 'orange.webp',
  karopapier: 'karopapier.webp',
  // neu bestellt (Runde 162)
  holzkoerper: 'holzkoerper.webp',
  wuerfelsatz: 'wuerfelsatz.webp',
  pyritwuerfel: 'pyritwuerfel.webp',
  pyritdodeka: 'pyritdodekaeder.webp',
  fluoritokta: 'fluorit-oktaeder.webp',
  teebeutel: 'teebeutel.webp',
  virus: 'virusmodell.webp',
  kuppel: 'kuppel.webp',
  kalender: 'kalender-dodekaeder.webp',
  papiermodell: 'papiermodell.webp',
  methan: 'methanmodell.webp',
  verpackung: 'tetraederverpackung.webp',
} as const;
export type ImageKey = keyof typeof IMAGES;

export const CAPTIONS: Record<ImageKey, Txt> = {
  spielwuerfel: L('Spielwürfel', 'A die'),
  faltschachtel: L('Schachtel als Netz', 'A box as a net'),
  salzkristall: L('Kochsalzkristall', 'Crystal of table salt'),
  steinsalz: L('Steinsalz', 'Rock salt'),
  alaun: L('Alaunkristall', 'Alum crystal'),
  fluorit: L('Fluorit (Flussspat)', 'Fluorite'),
  fussball: L('Fußball', 'Football'),
  zelt: L('Zelt als Prisma', 'A tent as a prism'),
  dose: L('Dose (Zylinder)', 'A can (cylinder)'),
  zucker: L('Zuckerwürfel', 'Sugar cube'),
  holzwuerfel: L('Holzwürfel', 'Wooden cube'),
  kupferwuerfel: L('Kupferwürfel', 'Copper cube'),
  eiswuerfel: L('Eiswürfel', 'Ice cube'),
  kochsalz: L('Salz aus der Nähe', 'Salt close up'),
  lupe: L('Genau hinsehen', 'Look closely'),
  fliesen: L('Fliesen um eine Ecke', 'Tiles around a corner'),
  bausteine: L('Bausteine', 'Building blocks'),
  orange: L('Fast eine Kugel', 'Almost a sphere'),
  karopapier: L('Zeichnen auf Karopapier', 'Drawing on squared paper'),
  holzkoerper: L('Körper aus Holz', 'Wooden solids'),
  wuerfelsatz: L('Würfel mit 4 bis 20 Flächen', 'Dice with 4 to 20 faces'),
  pyritwuerfel: L('Pyrit als Würfel', 'Pyrite cube'),
  pyritdodeka: L('Pyrit mit 12 Fünfecken', 'Pyrite with 12 pentagons'),
  fluoritokta: L('Fluorit-Oktaeder', 'Fluorite octahedron'),
  teebeutel: L('Teebeutel', 'Tea bag'),
  virus: L('Modell einer Virushülle', 'Model of a virus shell'),
  kuppel: L('Kuppel aus Dreiecken', 'Dome made of triangles'),
  kalender: L('Kalender mit 12 Flächen', 'Calendar with 12 faces'),
  papiermodell: L('Körper aus Papier falten', 'Folding solids from paper'),
  methan: L('Modell von Methan', 'Model of methane'),
  verpackung: L('Verpackung', 'Packaging'),
};

export function drawPicture(v: View, r: Rect, key: ImageKey): void {
  const img = v.image(key);
  if (img && img.naturalWidth > 0) {
    const s = Math.min(r.w / img.naturalWidth, r.h / img.naturalHeight);
    const w = img.naturalWidth * s;
    const h = img.naturalHeight * s;
    v.g.drawImage(img, r.x + (r.w - w) / 2, r.y + (r.h - h) / 2, w, h);
  } else drawFallback(v, r, key);
}

/** Kachel mit Foto (oder Ersatzgrafik) und Bildunterschrift. */
export function drawTile(v: View, r: Rect, key: ImageKey, caption?: string): void {
  const cap = caption ?? CAPTIONS[key][v.lang];
  const lines = wrap(v, cap, r.w - 6, 12).slice(0, 3);
  const capH = lines.length * 15 + 4;
  const pic: Rect = { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: Math.max(20, r.h - capH - 8) };
  panel(v, r, 0.035);
  v.g.save();
  roundRect(v.g, r.x, r.y, r.w, r.h, 10);
  v.g.strokeStyle = withAlpha(v.th.text, 0.18);
  v.g.lineWidth = 1;
  v.g.stroke();
  v.g.restore();
  drawPicture(v, pic, key);
  lines.forEach((ln, i) => text(v, ln, r.x + r.w / 2, r.y + r.h - capH + 12 + i * 15, { size: 12, color: v.th.muted, align: 'center' }));
}

/** Die beiden Kacheln einer Ansicht. */
export function drawTiles(v: View, slots: readonly [Rect, Rect], keys: readonly [ImageKey, ImageKey]): void {
  slots.forEach((s, i) => drawTile(v, s, keys[i]!));
}

/* ---------------- Ersatzgrafiken ---------------- */

function body(v: View, r: Rect, p: Poly, color: string, az = 24, el = 22, alpha = 0.45): void {
  drawSolid(v.g, fixedProjector(r, radiusOf(p) * 1.02, az, el), p, v.th, { color, alpha, lineWidth: 1.5, hidden: false });
}
const solidTile = (v: View, r: Rect, id: PlatonicId, c: number, az?: number) => body(v, r, platonic(id), v.th.series[c]!, az);
const archTile = (v: View, r: Rect, id: ArchId, c: number) => body(v, r, archimedean(id), v.th.series[c]!);
/** Zwei bis fünf Körper nebeneinander. */
function row(v: View, r: Rect, ids: readonly PlatonicId[]): void {
  const cols = Math.ceil(ids.length / (ids.length > 3 ? 2 : 1));
  const rows = Math.ceil(ids.length / cols);
  ids.forEach((id, i) => {
    const w = r.w / cols;
    const h = r.h / rows;
    solidTile(v, { x: r.x + (i % cols) * w + 2, y: r.y + Math.floor(i / cols) * h + 2, w: w - 4, h: h - 4 }, id, i % 4);
  });
}

function drawFallback(v: View, r: Rect, key: ImageKey): void {
  const g = v.g;
  const th = v.th;
  switch (key) {
    case 'spielwuerfel':
    case 'holzwuerfel':
    case 'kupferwuerfel':
    case 'eiswuerfel':
    case 'zucker': {
      const c = key === 'holzwuerfel' || key === 'kupferwuerfel' ? 3 : 0;
      solidTile(v, r, 'hexa', c, 32);
      if (key === 'spielwuerfel') {
        const pr = fixedProjector(r, radiusOf(platonic('hexa')) * 1.02, 32, 22);
        const p = platonic('hexa');
        p.faces.forEach((_, f) => {
          const [x, y] = pr.px(scale(centroid(facePoints(p, f)), 1.02));
          const front = pr.facing(centroid(facePoints(p, f)), [0, 0, 0]);
          if (front) dotAt(g, x, y, Math.max(2, pr.scale * 0.08), th.text);
        });
      }
      return;
    }
    case 'salzkristall':
    case 'pyritwuerfel':
    case 'steinsalz':
    case 'bausteine': {
      const w = r.w * 0.62;
      solidTile(v, { x: r.x, y: r.y + r.h * 0.2, w, h: r.h * 0.8 }, 'hexa', key === 'pyritwuerfel' ? 3 : 0, 30);
      solidTile(v, { x: r.x + r.w * 0.45, y: r.y, w: r.w * 0.55, h: r.h * 0.65 }, 'hexa', 2, 50);
      return;
    }
    case 'alaun':
    case 'fluoritokta':
      return solidTile(v, r, 'okta', key === 'alaun' ? 0 : 2);
    case 'fluorit':
      row(v, r, ['hexa', 'hexa']);
      return;
    case 'teebeutel':
    case 'verpackung': {
      const pr = fixedProjector(r, radiusOf(platonic('tetra')) * 1.15, 20, 15);
      drawSolid(g, pr, platonic('tetra'), th, { color: th.series[key === 'teebeutel' ? 2 : 1]!, alpha: 0.4, lineWidth: 1.5 });
      return;
    }
    case 'pyritdodeka': {
      // Pyritoeder: zwölf Fünfecke, die nicht regelmäßig sind
      const h = 0.45;
      const pts: V3[] = [];
      for (const a of [-1, 1]) {
        for (const b of [-1, 1]) {
          for (const c of [-1, 1]) pts.push([a, b, c]);
          const x = a * (1 + h);
          const y = b * (1 - h * h);
          pts.push([0, x, y], [y, 0, x], [x, y, 0]);
        }
      }
      const p = hull(pts);
      drawSolid(g, fixedProjector(r, radiusOf(p) * 1.05, 24, 18), p, th, { color: th.series[3]!, alpha: 0.45, lineWidth: 1.5 });
      return;
    }
    case 'kalender':
      return solidTile(v, r, 'dodeka', 1);
    case 'virus': {
      const pr = fixedProjector(r, radiusOf(platonic('ikosa')) * 1.12);
      const p = platonic('ikosa');
      drawSolid(g, pr, p, th, { color: th.series[2]!, alpha: 0.4, lineWidth: 1.2, hidden: false, dots: true });
      return;
    }
    case 'kuppel': {
      g.save();
      g.beginPath();
      g.rect(r.x, r.y, r.w, r.h * 0.6);
      g.clip();
      body(v, { x: r.x, y: r.y, w: r.w, h: r.h * 1.15 }, platonic('ikosa'), th.series[0]!, 10, 8, 0.2);
      g.restore();
      line(g, [r.x + r.w * 0.1, r.y + r.h * 0.6], [r.x + r.w * 0.9, r.y + r.h * 0.6], th.text, 2);
      return;
    }
    case 'fussball':
      return archTile(v, r, 'fussball', 0);
    case 'holzkoerper':
    case 'wuerfelsatz':
      return row(v, r, PLATONIC_IDS);
    case 'papiermodell':
    case 'faltschachtel': {
      const s = Math.min(r.w / 4.4, r.h / 3.4);
      const x = r.x + (r.w - 4 * s) / 2;
      const y = r.y + (r.h - 3 * s) / 2;
      g.save();
      g.fillStyle = withAlpha(th.series[3]!, 0.3);
      g.strokeStyle = th.text;
      g.lineWidth = 1.5;
      for (const [i, j] of [[0, 1], [1, 1], [2, 1], [3, 1], [1, 0], [1, 2]] as const) {
        g.fillRect(x + i * s, y + j * s, s, s);
        g.strokeRect(x + i * s, y + j * s, s, s);
      }
      g.restore();
      return;
    }
    case 'zelt':
      return body(v, r, prism(3), th.series[2]!, 20, 15);
    case 'dose':
    case 'orange': {
      const rad = Math.min(r.w, r.h) * 0.36;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      g.save();
      g.strokeStyle = th.text;
      g.fillStyle = withAlpha(th.series[key === 'dose' ? 0 : 1]!, 0.45);
      g.lineWidth = 1.5;
      g.beginPath();
      if (key === 'orange') g.arc(cx, cy, rad, 0, Math.PI * 2);
      else {
        g.ellipse(cx, cy - rad * 0.8, rad * 0.7, rad * 0.22, 0, 0, Math.PI * 2);
        g.moveTo(cx - rad * 0.7, cy - rad * 0.8);
        g.lineTo(cx - rad * 0.7, cy + rad * 0.8);
        g.ellipse(cx, cy + rad * 0.8, rad * 0.7, rad * 0.22, 0, Math.PI, 0, true);
        g.lineTo(cx + rad * 0.7, cy - rad * 0.8);
      }
      g.fill();
      g.stroke();
      g.restore();
      return;
    }
    case 'kochsalz':
    case 'lupe': {
      const s = Math.min(r.w, r.h);
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      if (key === 'kochsalz') {
        for (let i = 0; i < 14; i++) solidTile(v, { x: cx - s * 0.45 + ((i * 37) % 80) * s * 0.0095, y: cy - s * 0.3 + ((i * 53) % 60) * s * 0.009, w: s * 0.16, h: s * 0.16 }, 'hexa', 0, 20 + i * 11);
        return;
      }
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = Math.max(2, s * 0.05);
      g.beginPath();
      g.arc(cx - s * 0.1, cy - s * 0.1, s * 0.25, 0, Math.PI * 2);
      g.stroke();
      line(g, [cx + s * 0.09, cy + s * 0.09], [cx + s * 0.34, cy + s * 0.34], th.text, Math.max(4, s * 0.09));
      g.restore();
      return;
    }
    case 'methan': {
      const pr = fixedProjector(r, 1.05, 24, 18);
      const hs = platonic('tetra').vertices.map((q) => scale(q, 1.45));
      const c = pr.px([0, 0, 0]);
      for (const h of hs) line(g, c, pr.px(h), th.muted, 4);
      dotAt(g, c[0], c[1], pr.scale * 0.26, th.text);
      for (const h of hs) {
        const [x, y] = pr.px(h);
        dotAt(g, x, y, pr.scale * 0.17, th.series[0]!);
      }
      return;
    }
    case 'fliesen':
    case 'karopapier': {
      const s = Math.min(r.w / 5, r.h / 4);
      const x = r.x + (r.w - 4 * s) / 2;
      const y = r.y + (r.h - 3 * s) / 2;
      g.save();
      g.strokeStyle = th.text;
      g.lineWidth = key === 'fliesen' ? 1.5 : 0.7;
      for (let i = 0; i < 4; i++)
        for (let j = 0; j < 3; j++) {
          if (key === 'fliesen') {
            g.fillStyle = withAlpha(th.series[0]!, (i + j) % 2 ? 0.45 : 0.15);
            g.fillRect(x + i * s, y + j * s, s, s);
          }
          g.strokeRect(x + i * s, y + j * s, s, s);
        }
      g.restore();
      return;
    }
  }
}
