/** Ansicht „Richtung“: Kopf von oben, Laufzeitunterschied zwischen den Ohren. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, clipTo, fit, frame, label, paragraph, photo, split, T, type PanelView } from '../../../sim-core/bio';
import { mixColor } from '../../../sim-core/chem';
import { HEAD_R, SOUND_C, timeDifference } from './model';

export interface RichtungState {
  w: number;
  phase: number;
}

function head(v: PanelView, cx: number, cy: number, R: number): void {
  const g = v.g;
  const skin = v.th.dark ? '#c99274' : '#f2bd9c';
  const edge = v.th.dark ? '#7c4c3c' : '#b56d53';
  const hair = v.th.dark ? '#5d4634' : '#8a6243';
  g.fillStyle = skin;
  g.strokeStyle = edge;
  g.lineWidth = 2;
  // Ohren und Nase
  for (const side of [-1, 1]) {
    g.beginPath();
    g.ellipse(cx + side * R * 0.98, cy + R * 0.04, R * 0.16, R * 0.3, 0, 0, 2 * Math.PI);
    g.fill();
    g.stroke();
  }
  g.beginPath();
  g.moveTo(cx - R * 0.2, cy - R * 0.9);
  g.quadraticCurveTo(cx, cy - R * 1.36, cx + R * 0.2, cy - R * 0.9);
  g.fill();
  g.stroke();
  const gr = g.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
  gr.addColorStop(0, mixColor(hair, '#ffffff', 0.3));
  gr.addColorStop(1, mixColor(hair, '#000000', 0.15));
  g.beginPath();
  g.ellipse(cx, cy, R * 0.92, R, 0, 0, 2 * Math.PI);
  g.fillStyle = gr;
  g.fill();
  g.stroke();
}

function map(v: PanelView, r: Rect, s: RichtungState, drag: (w: number) => void): void {
  card(v, r);
  const g = v.g;
  clipTo(v, r, () => {
    label(v, T(v, 'Von oben gesehen: Ziehe die Glocke', 'Seen from above: drag the bell'), r.x + r.w / 2, r.y + 16, { size: fit(v, T(v, 'Von oben gesehen: Ziehe die Glocke', 'Seen from above: drag the bell'), 12.5, r.w - 12), align: 'center', color: v.th.muted });
    const cx = r.x + r.w / 2;
    const cy = r.y + r.h / 2 + 8;
    const D = Math.max(40, Math.min(r.w / 2 - 34, r.h / 2 - 42));
    const R = D * 0.34;
    const a = (s.w * Math.PI) / 180;
    const bx = cx + Math.sin(a) * D;
    const by = cy - Math.cos(a) * D;
    g.strokeStyle = withAlpha(v.th.text, 0.15);
    g.setLineDash([3, 5]);
    g.beginPath();
    g.arc(cx, cy, D, 0, 2 * Math.PI);
    g.stroke();
    g.setLineDash([]);
    // Wellenfronten von der Glocke zum Kopf
    const dir = Math.atan2(cy - by, cx - bx);
    const step = D / 4;
    for (let i = 0; i < 4; i++) {
      const rad = ((s.phase * 0.6 + i / 4) % 1) * D * 1.15 + step * 0.4;
      g.strokeStyle = withAlpha(v.th.series[0]!, Math.max(0, 0.85 - rad / (D * 1.6)));
      g.lineWidth = 2.5;
      g.beginPath();
      g.arc(bx, by, rad, dir - 0.5, dir + 0.5);
      g.stroke();
    }
    head(v, cx, cy, R);
    const box = { x: bx - 22, y: by - 24, w: 44, h: 46 };
    if (!photo(v, 'glocke', box)) {
      g.fillStyle = v.th.series[3]!;
      g.beginPath();
      g.moveTo(bx - 17, by + 14);
      g.quadraticCurveTo(bx - 10, by + 10, bx - 10, by - 6);
      g.quadraticCurveTo(bx, by - 26, bx + 10, by - 6);
      g.quadraticCurveTo(bx + 10, by + 10, bx + 17, by + 14);
      g.closePath();
      g.fill();
    }
    v.grab('bell', { x: r.x, y: r.y + 26, w: r.w, h: r.h - 26 }, (px, py) => {
      const deg = (Math.atan2(px - cx, cy - py) * 180) / Math.PI;
      drag(Math.round(deg / 5) * 5);
    });
    label(v, T(v, 'vorn', 'front'), cx, Math.max(r.y + 36, cy - D - 12), { size: 11.5, align: 'center', color: v.th.muted, halo: true });
    label(v, T(v, 'links', 'left'), r.x + 10, r.y + r.h - 12, { size: 12, color: v.th.muted });
    label(v, T(v, 'rechts', 'right'), r.x + r.w - 10, r.y + r.h - 12, { size: 12, color: v.th.muted, align: 'right' });
  });
}

function traces(v: PanelView, r: Rect, s: RichtungState): void {
  card(v, r, v.th.series[0]!);
  const g = v.g;
  clipTo(v, r, () => {
    let y = cardTitle(v, r, T(v, 'Ankunft am Ohr', 'Arrival at the ear'), v.th.series[0]!);
    const x = r.x + 14;
    const w = r.w - 28;
    const dt = timeDifference(s.w) * 1000;
    const left = x + 52;
    const span = w - 58;
    // Zeitachse: 0 bis 2 ms, der erste Ton kommt bei 0,5 ms an
    const X = (ms: number) => left + (ms / 2) * span;
    const rowH = Math.max(40, Math.min(62, (r.h - 190) / 2));
    const rows = [
      { name: T(v, 'links', 'left'), at: 0.5 + Math.max(0, dt), col: v.th.series[0]! },
      { name: T(v, 'rechts', 'right'), at: 0.5 + Math.max(0, -dt), col: v.th.series[2]! },
    ];
    rows.forEach((row, i) => {
      const mid = y + rowH * (i + 0.5);
      label(v, row.name, x, mid, { size: 13, weight: 650 });
      g.strokeStyle = v.th.grid;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(left, mid);
      g.lineTo(left + span, mid);
      g.stroke();
      if (v.hide) return;
      g.strokeStyle = row.col;
      g.lineWidth = 2.4;
      g.beginPath();
      for (let k = 0; k <= 200; k++) {
        const ms = (k / 200) * 2;
        const u = ms - row.at;
        const val = u < 0 ? 0 : Math.sin(u * 2 * Math.PI * 2.5) * Math.exp(-u * 2.2);
        if (k) g.lineTo(X(ms), mid - val * rowH * 0.4);
        else g.moveTo(X(ms), mid);
      }
      g.stroke();
    });
    if (v.hide) label(v, '?', left + span / 2, y + rowH, { size: 40, weight: 750, align: 'center', color: v.th.series[4] });
    else if (Math.abs(dt) > 0.02) {
      g.strokeStyle = v.th.series[1]!;
      g.setLineDash([4, 3]);
      g.lineWidth = 1.5;
      for (const ms of [0.5, 0.5 + Math.abs(dt)]) {
        g.beginPath();
        g.moveTo(X(ms), y + 2);
        g.lineTo(X(ms), y + rowH * 2);
        g.stroke();
      }
      g.setLineDash([]);
    }
    y += rowH * 2;
    for (const ms of [0, 1, 2]) label(v, `${ms} ms`, X(ms), y + 10, { size: 11.5, align: ms === 2 ? 'right' : 'center', color: v.th.muted });
    y += 26;
    const ms = v.fmt.num(Math.abs(dt), 2);
    const first = Math.abs(dt) < 0.005 ? T(v, 'Beide Ohren gleichzeitig', 'Both ears at the same time') : v.hide ? T(v, 'Unterschied: ? ms', 'Difference: ? ms') : T(v, `${dt > 0 ? 'Rechts' : 'Links'} ${ms} ms früher`, `${dt > 0 ? 'Right' : 'Left'} ${ms} ms earlier`);
    label(v, v.hide ? T(v, 'Unterschied: ? ms', 'Difference: ? ms') : first, x, y + 8, { size: fit(v, first, 16, w, 750), weight: 750 });
    y += 24;
    const text = T(
      v,
      `Das Gehirn vergleicht, wann und wie laut der Schall an beiden Ohren ankommt. Vorn und hinten ergeben denselben Zeitunterschied: Hier helfen die Form der Ohrmuschel und Kopfbewegungen. Modell: Kopfradius ${v.fmt.num(HEAD_R * 100, 2)} cm, Schall ${SOUND_C} m/s.`,
      `The brain compares when and how loud the sound reaches both ears. Front and back give the same time difference: the shape of the auricle and head movements help here. Model: head radius ${v.fmt.num(HEAD_R * 100, 2)} cm, sound ${SOUND_C} m/s.`,
    );
    if (!v.hide && r.y + r.h - y > 20) paragraph(v, text, x, y, w, { size: 13, color: v.th.muted, maxH: r.y + r.h - y - 8 });
  });
}

export function drawRichtung(v: PanelView, r: Rect, s: RichtungState, drag: (w: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.52);
  map(v, a, s, drag);
  traces(v, b, s);
}
