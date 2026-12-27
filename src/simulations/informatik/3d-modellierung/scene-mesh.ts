/** Ansicht „Dreiecksnetz“: Körper aus Dreiecken, Abweichung vom runden Körper und Dateigröße. */
import { withAlpha, type Rect } from '../../../sim-core';
import { fitCamera, toScreen, type Camera } from './camera';
import type { View } from './common';
import { meshInfo, SIZE, triNormal, dot, type MeshInfo } from './mesh';
import { badColor, footer, mainColor, titleRow, valueRows, type Message, type Tv } from './parts';
import { bed, drawLines, rgb } from './render';
import type { Vec } from './solids';
import { drawTile, type ImageKey } from './tiles';

export interface MeshState extends MeshInfo {
  hidden: boolean;
  turn: number;
  tilt: number;
}
export const meshView = meshInfo;
/** Dateigröße mit passender Einheit. */
export const bytesText = (v: Tv, n: number): string => (n < 1000 ? v.tr('nBytes', { n: v.fmt.num(n, 0) }) : `${v.fmt.num(n / 1000, 1)} kB`);
export function meshMessage(v: Tv, s: MeshState): Message {
  if (s.hidden) return { text: v.tr(s.kind === 'quader' ? 'nAskBox' : 'nAsk', { n: s.n }), tone: 'info' };
  if (s.open.length) return { text: v.tr('nOpen', { n: s.open.length }), tone: 'no' };
  if (s.kind === 'quader') return { text: v.tr('nBox'), tone: 'ok' };
  return { text: v.tr(s.missing > 5 ? 'nRough' : 'nFine', { n: s.triangles, p: v.fmt.num(s.missing, 1) }), tone: s.missing > 5 ? 'no' : 'ok' };
}
const PICTURE: Record<MeshInfo['kind'], ImageKey> = { quader: 'bausteine', zylinder: 'dose', kugel: 'fussball' };
export function drawMesh(v: View, r: Rect, s: MeshState): Rect {
  const wide = !v.compact;
  titleRow(v, `${v.tr('nTitle')}: ${v.tr(`mesh_${s.kind}`)}`, r.w);
  const end = footer(v, r, meshMessage(v, s));
  const top = 32;
  const box: Rect = wide ? { x: 4, y: top, w: r.w - 300, h: end - top - 4 } : { x: 4, y: top, w: r.w - 8, h: (end - top) * 0.5 };
  const cam = fitCamera(s.turn, s.tilt, { lo: [-20, -20, 0], hi: [20, 20, SIZE] }, box);
  const g = v.g;
  g.save();
  g.beginPath();
  g.rect(box.x, box.y, box.w, box.h);
  g.clip();
  drawLines(v, box, cam, bed(30), withAlpha(v.th.text, 0.1), 1);
  drawFaces(v, box, cam, s);
  g.restore();
  const q = (x: string) => (s.hidden ? '?' : x);
  const rows: [string, string][] = [
    [v.tr('nTriangles'), q(v.fmt.num(s.triangles, 0))],
    [v.tr('nCorners'), q(v.fmt.num(s.corners, 0))],
    [v.tr('nVolume'), q(`${v.fmt.num(s.volume / 1000, 1)} cm³`)],
    [v.tr('nReal'), `${v.fmt.num(s.real / 1000, 1)} cm³`],
    [v.tr('nMissing'), q(`${v.fmt.num(s.missing, 1)}${v.lang === 'de' ? ' %' : '%'}`)],
    [v.tr('nFile'), q(bytesText(v, s.bytes))],
  ];
  const p: Rect = wide ? { x: r.w - 286, y: top + 6, w: 278, h: 0 } : { x: 12, y: box.y + box.h + 6, w: r.w - 24, h: 0 };
  const used = valueRows(v, p, rows, wide ? 27 : 23);
  const ty = p.y + used + 10;
  if (end - ty > 60) drawTile(v, { x: p.x, y: ty, w: p.w, h: Math.min(190, end - ty - 6) }, PICTURE[s.kind]);
  return box;
}
/** Dreiecke von hinten nach vorn; durch ein Loch sieht man die Innenseite. */
function drawFaces(v: View, box: Rect, cam: Camera, s: MeshState): void {
  const g = v.g;
  const c = rgb(g, mainColor(v));
  const depth = (p: Vec) => dot(p, cam.dir);
  const faces = s.mesh.tris
    .map((t) => {
      const n = triNormal(s.mesh, t);
      const pts = t.map((i) => s.mesh.points[i]!);
      return { pts, front: dot(n, cam.dir) < 0, light: 0.45 + 0.55 * Math.max(0, n[0] * -0.35 + n[1] * -0.45 + n[2] * 0.8), z: pts.reduce((a, p) => a + depth(p), 0) / 3 };
    })
    .sort((a, b) => b.z - a.z);
  g.save();
  g.lineJoin = 'round';
  for (const f of faces) {
    if (!f.front && !s.open.length) continue;
    g.beginPath();
    f.pts.forEach((p, i) => {
      const [x, y] = toScreen(cam, box, p);
      if (i) g.lineTo(x, y);
      else g.moveTo(x, y);
    });
    g.closePath();
    const k = f.front ? f.light : 0.3;
    g.fillStyle = `rgb(${c.map((x) => Math.round(x * k + (v.th.dark ? 20 : 255) * (1 - k) * 0.55)).join(' ')})`;
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, s.triangles > 600 ? 0.3 : 0.6);
    g.lineWidth = s.triangles > 600 ? 0.6 : 1;
    g.stroke();
  }
  g.restore();
  if (s.open.length)
    drawLines(
      v,
      box,
      cam,
      s.open.map(([a, b]) => [s.mesh.points[a]!, s.mesh.points[b]!]),
      badColor(v),
      4,
    );
}
