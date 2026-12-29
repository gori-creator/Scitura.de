/** Ansicht „Hormone im Überblick“: Drüse, Ziel und Wirkung; Vergleich Hormon und Nerv. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, fit, frame, label, paragraph, type PanelView } from '../../../sim-core/bio';
import { along, at, BODY, CENTER, drawOrgan, drawTorso, drawVessel, type OrganId, type Placed } from './organs';
import { drawParticle, nameLines, particleColor, type ParticleId } from './parts';

export type HormoneId = 'insulin' | 'glukagon' | 'adrenalin' | 'thyroxin';
export const HORMONES: readonly HormoneId[] = ['insulin', 'glukagon', 'adrenalin', 'thyroxin'];

export const HORMONE: Record<HormoneId, { gland: OrganId; targets: readonly OrganId[] }> = {
  insulin: { gland: 'pankreas', targets: ['muskel', 'fett', 'leber'] },
  glukagon: { gland: 'pankreas', targets: ['leber'] },
  adrenalin: { gland: 'nebenniere', targets: ['herz', 'leber', 'muskel'] },
  thyroxin: { gland: 'schilddruese', targets: ['gehirn', 'herz', 'leber', 'muskel', 'fett'] },
};

const ALL: readonly OrganId[] = ['gehirn', 'schilddruese', 'herz', 'nebenniere', 'leber', 'pankreas', 'muskel', 'fett'];

/** Lage der Beschriftung: Seite und Höhe im Entwurfsraum */
const PLACE: Record<OrganId, readonly [-1 | 1, number]> = {
  gehirn: [1, 20],
  schilddruese: [-1, 74],
  herz: [1, 122],
  leber: [-1, 164],
  pankreas: [1, 202],
  nebenniere: [-1, 224],
  muskel: [1, 276],
  fett: [-1, 276],
};

export interface HormoneState {
  h: HormoneId;
}

function body(v: PanelView, r: Rect, s: HormoneState): void {
  card(v, r);
  const k = Math.min((r.h - 14) / BODY.h, (r.w - 150) / BODY.w);
  const p: Placed = { s: k, x: r.x + (r.w - BODY.w * k) / 2, y: r.y + (r.h - BODY.h * k) / 2 };
  const info = HORMONE[s.h];
  const used = new Set<OrganId>(v.hide ? [] : [info.gland, ...info.targets]);
  const color = particleColor(v, s.h);
  clipTo(v, r, () => {
    drawTorso(v, p);
    drawVessel(v, p, [[100, 56], [100, 318]], 9);
    const branch = (id: OrganId): [number, number][] => (id === 'gehirn' ? [[100, 62], [100, 38]] : [[100, CENTER[id][1]], [CENTER[id][0], CENTER[id][1]]]);
    for (const id of ALL) drawVessel(v, p, branch(id), 4.5);
    for (const id of ALL) drawOrgan(v, p, id, { alpha: v.hide || used.has(id) ? 1 : 0.28, glow: used.has(id) ? color : undefined });
    if (v.hide) return;
    const t = v.still ? 0.4 : v.time;
    info.targets.forEach((to, j) => {
      const path = [...branch(info.gland)].reverse().concat(branch(to));
      for (let i = 0; i < 3; i++) {
        const q = along(path, (i / 3 + t * 0.14 + j * 0.11) % 1);
        const w = at(p, q.x, q.y);
        drawParticle(v, s.h, w.x, w.y, Math.max(3.4, 4.4 * k));
      }
    });
  });
  const margin = (r.w - BODY.w * k) / 2;
  const w = Math.max(72, margin + 10 * k - 6);
  const size = w < 100 ? 11.5 : 13;
  for (const id of ALL) {
    if (!used.has(id)) continue;
    const [side, ly] = PLACE[id];
    const x = side < 0 ? r.x + 8 : r.x + r.w - 8;
    const align: CanvasTextAlign = side < 0 ? 'left' : 'right';
    let y = p.y + ly * k;
    const gland = id === info.gland;
    for (const line of nameLines(v, v.tr(`o_${id}`), w, size)) {
      label(v, line, x, y, { size, weight: 700, align, halo: true, color: gland ? color : v.th.text });
      y += size * 1.18;
    }
    label(v, v.tr(gland ? 'roleGland' : 'roleTarget'), x, y, { size: size - 1, align, halo: true, color: v.th.muted });
  }
}

/** kleine Zelle; `on` = sie antwortet */
function miniCell(v: PanelView, x: number, y: number, r: number, on: boolean, hasReceptor: boolean, color: string): void {
  const g = v.g;
  g.save();
  if (on) {
    g.shadowColor = color;
    g.shadowBlur = 12;
  }
  g.beginPath();
  g.ellipse(x, y, r * 1.15, r, 0, 0, Math.PI * 2);
  g.fillStyle = withAlpha(on ? color : v.th.muted, on ? 0.45 : 0.18);
  g.fill();
  g.strokeStyle = on ? color : v.th.muted;
  g.lineWidth = 1.6;
  g.stroke();
  g.restore();
  g.beginPath();
  g.arc(x, y + r * 0.15, r * 0.34, 0, Math.PI * 2);
  g.fillStyle = withAlpha(v.th.series[4]!, 0.7);
  g.fill();
  if (hasReceptor) {
    g.strokeStyle = color;
    g.lineWidth = 3;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(x, y - r);
    g.lineTo(x, y - r - 4);
    g.lineTo(x - 5, y - r - 9);
    g.moveTo(x, y - r - 4);
    g.lineTo(x + 5, y - r - 9);
    g.stroke();
  }
}

/** Hormon (im Blut, langsam, an viele Zellen) und Nerv (entlang der Faser, schnell, gezielt) */
function compare(v: PanelView, r: Rect, h: HormoneId): void {
  const g = v.g;
  const color = particleColor(v, h);
  const t = v.still ? 3 : v.time % 6;
  const cr = Math.max(7, Math.min(12, (r.h - 73) / 4));
  const x0 = r.x + 6;
  const x1 = r.x + r.w - 6;
  // Hormonweg
  const ty = r.y + 24;
  label(v, v.tr('hormoneWay'), r.x, r.y + 6, { size: fit(v, v.tr('hormoneWay'), 12.5, r.w, 650), weight: 650 });
  g.save();
  roundRect(g, x0, ty - 7, x1 - x0, 14, 7);
  g.fillStyle = withAlpha(v.th.series[1]!, 0.25);
  g.fill();
  g.restore();
  const front = x0 + (x1 - x0) * Math.min(1, t / 4);
  for (let i = 0; i < 12; i++) {
    const x = x0 + (x1 - x0) * ((i / 12 + t * 0.1) % 1);
    if (x <= front) drawParticle(v, h, x, ty + ((i % 3) - 1) * 3, 3.4);
  }
  [0.16, 0.39, 0.62, 0.85].forEach((q, i) => {
    const has = i !== 1;
    const x = x0 + (x1 - x0) * q;
    miniCell(v, x, ty + 7 + cr + 9, cr, has && front > x, has, color);
  });
  // Nervenweg
  const top = ty + 2 * cr + 29;
  const ny = top + 14 + cr;
  label(v, v.tr('nerveWay'), r.x, top, { size: fit(v, v.tr('nerveWay'), 12.5, r.w, 650), weight: 650 });
  const end = x0 + (x1 - x0) * 0.62;
  g.save();
  g.strokeStyle = v.th.series[3]!;
  g.lineWidth = 5;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(x0 + 8, ny);
  g.lineTo(end - cr * 1.5, ny);
  g.stroke();
  g.beginPath();
  g.arc(x0 + 10, ny, 7, 0, Math.PI * 2);
  g.fillStyle = v.th.series[3]!;
  g.fill();
  g.restore();
  const u = (t % 2) / 0.6;
  if (u < 1) {
    g.beginPath();
    g.arc(x0 + 10 + (end - cr * 1.5 - x0 - 10) * u, ny, 6, 0, Math.PI * 2);
    g.fillStyle = v.th.dark ? '#fff7b0' : '#e8a200';
    g.fill();
  }
  miniCell(v, end, ny, cr, u >= 1 && u < 2.4, false, v.th.series[3]!);
  miniCell(v, x0 + (x1 - x0) * 0.86, ny, cr, false, false, v.th.series[3]!);
}

export function drawHormone(v: PanelView, r: Rect, s: HormoneState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const bw = f.narrow ? full : Math.round((full - gap) * 0.55);
  const bh = f.narrow ? Math.round((H - gap) * 0.44) : H;
  body(v, { x: pad, y: pad, w: bw, h: bh }, s);
  const info: Rect = f.narrow ? { x: pad, y: pad + bh + gap, w: full, h: H - bh - gap } : { x: pad + bw + gap, y: pad, w: full - bw - gap, h: H };
  const color = particleColor(v, s.h);
  card(v, info);
  clipTo(v, info, () => {
    const x = info.x + inner;
    const w = info.w - 2 * inner;
    let y = info.y + 8;
    const half = (w - 6) / 2;
    const bhh = info.h < 300 ? 25 : 30;
    HORMONES.forEach((h, i) => {
      const b = { x: x + (i % 2) * (half + 6), y: y + Math.floor(i / 2) * (bhh + 5), w: half, h: bhh };
      chip(v, b, v.tr(`p_${h}`), s.h === h, particleColor(v, h), 13);
      v.hit(`h_${h}`, b, v.tr(`p_${h}`));
    });
    y += 2 * (bhh + 5) + 4;
    if (v.hide) {
      y += paragraph(v, v.tr('hormoneAsk'), x, y, w, { size: 13.5, maxH: 60 }) + 6;
    } else {
      drawParticle(v, s.h, x + 8, y + 8, 6.5);
      label(v, v.tr(`p_${s.h}`), x + 22, y + 9, { size: 15, weight: 750, color });
      y += 22;
      for (const key of ['gland', 'target', 'effect'] as const) {
        const head = `${v.tr(`k_${key}`)}: `;
        const size = info.h < 300 ? 11.5 : 12.5;
        y += paragraph(v, `${head}${v.tr(`${key}_${s.h}`)}`, x, y, w, { size, maxH: size * 3.8 }) + 3;
      }
    }
    const room = info.y + info.h - 6 - y;
    if (room >= 100) compare(v, { x, y: y + (room > 170 ? 14 : 2), w, h: Math.min(120, room) }, s.h);
    if (room > 170) paragraph(v, v.tr('speed'), x, y + 148, w, { size: 12, color: v.th.muted, maxH: info.y + info.h - 6 - y - 148 });
  });
}
