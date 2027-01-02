/** Ansicht „Weg des Schalls“: Welle, Schwingungen und Signal bis zum Gehirn, in sechs Stationen. */
import { withAlpha, type Rect } from '../../../sim-core';
import { card, chip, clipTo, frame, label, paragraph, photo, T, type PanelView } from '../../../sim-core/bio';
import { at, drawEar, EAR_H, palette, spiral, type EarPos } from './ear';
import { AREA_RATIO, LEVER_RATIO, placeOf, PRESSURE_GAIN } from './model';
import { STEPS } from './names';

export interface WegState {
  /** Fortschritt 0 bis 100 */
  t: number;
  hz: number;
  db: number;
  /** Schwingungsphase in Sekunden */
  phase: number;
}

export const stepOf = (t: number): number => Math.max(0, Math.min(STEPS.length - 1, Math.floor((t / 100) * STEPS.length)));

/** Weg des Signals in Bild-Einheiten, je Station ein Abschnitt */
function route(hz: number): [number, number][][] {
  const u = 1 - placeOf(hz);
  const coil = Array.from({ length: 30 }, (_, i) => {
    const q = spiral((u * i) / 29);
    return [q.x, q.y] as [number, number];
  });
  const end = coil[coil.length - 1]!;
  return [
    [[-8, 39], [8, 39], [23, 38.5]],
    [[23, 38.5], [30, 36.5], [40, 40], [52.8, 39.5]],
    [[52.8, 39.5], [57, 28], [61, 27.5], [61.8, 37], [65.5, 38.8]],
    [[65.5, 38.8], [69.5, 43], [69, 50], ...coil.slice(0, 12)],
    coil.slice(11).length > 1 ? coil.slice(11) : [end, end],
    [end, [85, 46], [90, 42], [99, 41.5]],
  ];
}

function along(line: readonly [number, number][], k: number): [number, number] {
  const len = line.slice(1).map((q, i) => Math.hypot(q[0] - line[i]![0], q[1] - line[i]![1]));
  let d = k * len.reduce((a, b) => a + b, 0);
  for (let i = 0; i < len.length; i++) {
    if (d <= len[i]! || i === len.length - 1) {
      const f = len[i]! ? Math.min(1, d / len[i]!) : 0;
      return [line[i]![0] + (line[i + 1]![0] - line[i]![0]) * f, line[i]![1] + (line[i + 1]![1] - line[i]![1]) * f];
    }
    d -= len[i]!;
  }
  return line[line.length - 1]!;
}

function scene(v: PanelView, r: Rect, s: WegState): void {
  card(v, r);
  const g = v.g;
  const c = palette(v);
  clipTo(v, r, () => {
    // links Platz für die Stimmgabel und die Luftwellen
    const sc = Math.min((r.w - 16) / 122, (r.h - 44) / EAR_H);
    const p: EarPos = { s: sc, x: r.x + (r.w - 122 * sc) / 2 + 22 * sc, y: r.y + 30 + (r.h - 44 - EAR_H * sc) / 2 };
    const amp = Math.max(0, Math.min(1, (s.db - 10) / 80));
    // sichtbare Schwingung: stark verlangsamt, hohe Töne etwas schneller
    const f = 0.7 + placeOf(s.hz) * 1.8;
    const w = s.phase * 2 * Math.PI * f;
    const idx = stepOf(s.t);
    drawEar(v, p, { push: Math.sin(w) * amp, glow: idx >= 3 && !v.hide ? 1 - placeOf(s.hz) : null, glowAmp: 0.5 + 0.5 * amp });

    const fork = { x: Math.max(r.x + 6, p.x - 27 * sc), y: p.y + 18 * sc, w: Math.max(14, 11 * sc), h: 42 * sc };
    if (!photo(v, 'gabel', fork)) {
      g.strokeStyle = v.th.muted;
      g.lineWidth = Math.max(2, sc);
      g.beginPath();
      const m = fork.x + fork.w / 2;
      g.moveTo(m - fork.w / 3, fork.y);
      g.lineTo(m - fork.w / 3, fork.y + fork.h * 0.5);
      g.quadraticCurveTo(m, fork.y + fork.h * 0.68, m + fork.w / 3, fork.y + fork.h * 0.5);
      g.lineTo(m + fork.w / 3, fork.y);
      g.moveTo(m, fork.y + fork.h * 0.6);
      g.lineTo(m, fork.y + fork.h);
      g.stroke();
    }
    // Wellenfronten in der Luft (Verdichtungen) bis zum Eingang, dann im Gehörgang
    const gap = 7.5 - 3 * placeOf(s.hz);
    const shift = (s.phase * f * gap) % gap;
    for (let x = -16 + shift; x < 51; x += gap) {
      const q = at(p, x, 38.8 + (x > 24 ? 0.4 : 0));
      const h = x < 22 ? 9 : 4.2;
      g.strokeStyle = withAlpha(c.wave, (x < 22 ? 0.75 : 0.95) * (0.35 + 0.65 * amp));
      g.lineWidth = Math.max(1.5, sc * (0.4 + 0.9 * amp));
      g.beginPath();
      g.arc(q.x - h * sc, q.y, h * sc, -0.65, 0.65);
      g.stroke();
    }
    // Signal: Spur und Punkt
    const lines = route(s.hz);
    const k = Math.max(0, Math.min(1, (s.t / 100) * STEPS.length - idx));
    g.lineJoin = 'round';
    g.lineCap = 'round';
    g.strokeStyle = withAlpha(c.mark, 0.85);
    g.lineWidth = Math.max(2, 0.6 * sc);
    g.beginPath();
    for (let i = 0; i <= idx; i++) {
      const n = i === idx ? k : 1;
      for (let j = 0; j <= 20; j++) {
        const q = at(p, ...along(lines[i]!, (n * j) / 20));
        if (i === 0 && j === 0) g.moveTo(q.x, q.y);
        else g.lineTo(q.x, q.y);
      }
    }
    g.stroke();
    const head = at(p, ...along(lines[idx]!, k));
    g.fillStyle = c.mark;
    g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
    g.lineWidth = 2;
    g.beginPath();
    g.arc(head.x, head.y, Math.max(5, 1.5 * sc), 0, 2 * Math.PI);
    g.fill();
    g.stroke();
    // Nervenimpulse
    if (idx >= 4) {
      for (let i = 0; i < 4; i++) {
        const q = at(p, ...along([[84, 47], [90, 42], [99, 41.5]], (s.phase * 0.6 + i / 4) % 1));
        g.fillStyle = c.mark;
        g.beginPath();
        g.arc(q.x, q.y, Math.max(2.5, 0.7 * sc), 0, 2 * Math.PI);
        g.fill();
      }
      label(v, T(v, 'zum Gehirn', 'to the brain'), at(p, 100, 34).x, at(p, 100, 33).y, { size: 11.5, align: 'right', weight: 700, halo: true });
    }
  });
  label(v, T(v, 'Bewegung stark verlangsamt und übertrieben', 'Movement much slowed and exaggerated'), r.x + r.w / 2, r.y + 16, { size: 12, align: 'center', color: v.th.muted });
}

function panel(v: PanelView, r: Rect, s: WegState): void {
  card(v, r, v.th.series[1]!);
  const idx = stepOf(s.t);
  const st = STEPS[idx]!;
  clipTo(v, r, () => {
    const w = r.w - 24;
    const wide = r.w > 500;
    const cols = wide ? 6 : 3;
    const bw = (w - (cols - 1) * 6) / cols;
    STEPS.forEach((step, i) => {
      const q = { x: r.x + 12 + (i % cols) * (bw + 6), y: r.y + 12 + Math.floor(i / cols) * 36, w: bw, h: 31 };
      const text = v.hide ? String(i + 1) : `${i + 1} ${step.name[v.lang]}`;
      chip(v, q, text, i === idx, v.th.series[1]!, 13);
      v.hit(`st-${i}`, q, text);
    });
    const y = r.y + 12 + Math.ceil(STEPS.length / cols) * 36 + 4;
    const room = r.y + r.h - y - 8;
    const gain = !v.hide && (idx === 2 || idx === 3);
    const textW = gain && wide ? w * 0.58 : w;
    const used = paragraph(v, v.hide ? T(v, 'Was geschieht an dieser Station? Beschreibe den Weg.', 'What happens at this station? Describe the path.') : st.text[v.lang], r.x + 12, y, textW, { size: 14, maxH: gain && !wide ? room - 40 : room });
    if (!gain) return;
    const x = wide ? r.x + 12 + w * 0.6 : r.x + 12;
    const gy = wide ? y : y + used + 6;
    const gw = wide ? w * 0.4 : w;
    const a = `${T(v, 'Fläche', 'Area')} ≈ ${AREA_RATIO}× · ${T(v, 'Hebel', 'lever')} ≈ ${v.fmt.num(LEVER_RATIO, 1)}×`;
    const b = `${T(v, 'Druck', 'Pressure')} ≈ ${v.fmt.num(PRESSURE_GAIN, 0)}×`;
    paragraph(v, a, x, gy, gw, { size: 13, color: v.th.muted, maxH: r.y + r.h - gy - 22 });
    label(v, b, x, gy + 28, { size: 16, weight: 750 });
  });
}

export function drawWeg(v: PanelView, r: Rect, s: WegState): void {
  const f = frame(r);
  const W = r.w - 2 * f.pad;
  const H = r.h - 2 * f.pad;
  const ph = f.narrow ? Math.round(Math.min(W * 0.62 + 40, H * 0.52)) : Math.round(H * 0.68);
  scene(v, { x: f.pad, y: f.pad, w: W, h: ph }, s);
  panel(v, { x: f.pad, y: f.pad + ph + f.gap, w: W, h: H - ph - f.gap }, s);
}

