/** Ansichten: Reaktion auf Licht, Wachsen von Kristall und Pflanze. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, frame, label, paragraph, photo, slider, type PanelView } from '../../../sim-core/bio';
import { clip, desk, lamp, noise, pot, seedling, tumbler } from './draw';
import { bend, cells, GROW_DAYS, layers } from './model';

const TAU = Math.PI * 2;
const inset = (r: Rect): Rect => ({ x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 });
export function drawLight(v: PanelView, r0: Rect, pos: number, h: number, set: (o: { lampe?: number; h?: number }) => void): void {
  const g = v.g;
  const f = frame(r0);
  const r = inset(r0);
  const acc = v.th.series[3]!;
  const gap = 10;
  const foot = 62;
  const W = f.narrow ? r.w : (r.w - gap * 2) / 3;
  const H = f.narrow ? (r.h - foot - gap * 3) / 3 : r.h - foot - gap;
  const list = [
    [T(v, 'Pflanze', 'Plant'), T(v, 'Die Spitze wächst in einigen Stunden zum Licht. Die Schattenseite wird länger.', 'The tip grows towards the light within hours. The shaded side gets longer.')],
    [T(v, 'Roboter', 'Robot'), T(v, 'Fährt sofort zum Licht. Sein Programm hat ein Mensch geschrieben.', 'Drives to the light at once. A person wrote its program.')],
    [T(v, 'Kristall', 'Crystal'), T(v, 'Keine Reaktion. Er glitzert nur, weil er Licht zurückwirft.', 'No reaction. It only glitters because it reflects light.')],
  ] as const;
  list.forEach(([name, text], i) => {
    const c: Rect = f.narrow ? { x: r.x, y: r.y + i * (H + gap), w: W, h: H } : { x: r.x + i * (W + gap), y: r.y, w: W, h: H };
    card(v, c, acc);
    const y0 = cardTitle(v, c, name, acc);
    const th = f.narrow ? 0 : 84;
    const tw = f.narrow ? c.w * 0.38 : c.w - 28;
    const m: Rect = f.narrow ? { x: c.x + 12 + tw, y: c.y + 10, w: c.w - tw - 24, h: c.h - 20 } : { x: c.x + 12, y: y0 + 2, w: c.w - 24, h: c.y + c.h - y0 - th - 8 };
    clip(v, m, () => {
      desk(v, m, 0.78);
      const cx = m.x + m.w / 2;
      const ground = m.y + m.h * 0.93;
      const s = Math.min(46, m.h * 0.2);
      const reach = m.w * 0.4;
      const lx = cx + pos * reach;
      const ly = m.y + s * 0.75;
      const ph = m.h * 0.5;
      lamp(v, lx, ly, s, pos * 0.55, m.h * 0.75);
      if (i === 0) pot(g, cx, ground, ph, v.hide ? 0 : bend(pos, h));
      else if (i === 1) {
        const w = Math.min(m.w * 0.36, m.h * 0.5);
        const x = cx + (v.hide || h === 0 ? 0 : pos * (m.w / 2 - w / 2 - 6));
        photo(v, 'lernroboter', { x: x - w / 2, y: ground - w * 0.75, w, h: w * 0.78 });
      } else {
        const w = Math.min(m.w * 0.4, m.h * 0.48);
        photo(v, 'alaunkristall', { x: cx - w / 2, y: ground - w * 0.94, w, h: w });
        g.save();
        g.fillStyle = '#ffffff';
        for (const k of [0, 1]) {
          const X = cx + w * (0.06 * pos + (k ? 0.06 : -0.08));
          const Y = ground - w * (k ? 0.62 : 0.4);
          const q = w * (k ? 0.07 : 0.05);
          g.beginPath();
          for (let a = 0; a < 8; a++) {
            const R = a % 2 ? q * 0.25 : q;
            g.lineTo(X + Math.cos((a * Math.PI) / 4) * R, Y + Math.sin((a * Math.PI) / 4) * R);
          }
          g.fill();
        }
        g.restore();
      }
      if (v.hide) label(v, '?', m.x + m.w - 18, m.y + m.h * 0.5, { size: 34, weight: 750, align: 'center', color: v.th.series[4]! });
      v.grab(`lampe${i}`, { x: m.x, y: m.y, w: m.w, h: m.h * 0.42 }, (x) => set({ lampe: Math.round(Math.max(-1, Math.min(1, (x - cx) / reach)) * 10) / 10 }));
    });
    const body = v.hide ? T(v, 'Was passiert, wenn das Licht von der Seite kommt?', 'What happens when the light comes from the side?') : text;
    paragraph(v, body, c.x + 14, f.narrow ? y0 + 2 : c.y + c.h - th + 2, f.narrow ? tw - 10 : tw, { size: f.narrow ? 13.5 : 14.5, maxH: f.narrow ? c.y + c.h - y0 - 6 : th - 4 });
  });
  const z: Rect = { x: r.x, y: r.y + r.h - foot, w: r.w, h: foot };
  card(v, z);
  slider(v, { x: z.x + 16, y: z.y + 10, w: z.w - 32, h: 40 }, { id: 'h', text: T(v, 'Lampe ziehen. Zeit seit dem Einschalten', 'Drag the lamp. Time since switching on'), value: `${v.fmt.num(h, 0)} h`, min: 0, max: 12, x: h, color: acc, set: (x) => set({ h: Math.round(x) }) });
}

export function drawGrowth(v: PanelView, r0: Rect, day: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r0);
  const r = inset(r0);
  const acc = v.th.series[4]!;
  const gap = 10;
  const foot = 62;
  const W = f.narrow ? r.w : (r.w - gap) / 2;
  const H = f.narrow ? (r.h - foot - gap * 2) / 2 : r.h - foot - gap;
  const n = cells(day);
  for (let i = 0; i < 2; i++) {
    const c: Rect = f.narrow ? { x: r.x, y: r.y + i * (H + gap), w: W, h: H } : { x: r.x + i * (W + gap), y: r.y, w: W, h: H };
    card(v, c, acc);
    const crystal = i === 0;
    const y0 = cardTitle(
      v,
      c,
      crystal
        ? v.hide
          ? T(v, 'Kristall in der Lösung', 'Crystal in solution')
          : T(v, `Kristall: ${v.fmt.num(layers(day), 0)} ${layers(day) === 1 ? 'Schicht' : 'Schichten'} angelagert`, `Crystal: ${v.fmt.num(layers(day), 0)} ${layers(day) === 1 ? 'layer' : 'layers'} added`)
        : v.hide
          ? T(v, 'Keimling der Bohne', 'Bean seedling')
          : T(v, `Bohne: aus 1 Zelle ${n === 1 ? 'wird bald mehr' : `werden ${v.fmt.num(n, 0)}`}`, `Bean: 1 cell ${n === 1 ? 'will soon be more' : `becomes ${v.fmt.num(n, 0)}`}`),
      acc,
    );
    const th = f.narrow ? 44 : 66;
    const m: Rect = { x: c.x + 12, y: y0 + 2, w: c.w - 24, h: c.y + c.h - y0 - th - 8 };
    clip(v, m, () => {
      desk(v, m, 0.82);
      const ground = m.y + m.h * 0.93;
      const gx = m.x + m.w * 0.26;
      // Lupe: Ausschnitt rechts
      const R = Math.min(m.w * 0.25, m.h * 0.42);
      const lx = m.x + m.w * 0.73;
      const ly = m.y + m.h * 0.47;
      let sx = gx;
      let sy = ground;
      if (crystal) {
        const bw = Math.min(m.w * 0.42, m.h * 0.66);
        const bh = bw * 1.05;
        const z: Rect = { x: gx - bw / 2, y: ground - bh, w: bw, h: bh };
        const s = bw * (0.3 + (0.42 * day) / GROW_DAYS);
        g.fillStyle = v.th.dark ? 'rgba(90,160,210,0.28)' : 'rgba(120,190,230,0.32)';
        g.fillRect(z.x + 2, z.y + bh * 0.2, bw - 4, bh * 0.79);
        g.strokeStyle = v.th.dark ? '#d8c9a8' : '#8a6b3c';
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(gx, z.y - 4);
        g.lineTo(gx, z.y + bh * 0.6 - s * 0.34);
        g.stroke();
        roundRect(g, z.x - bw * 0.06, z.y - 8, bw * 1.12, 6, 3);
        g.fillStyle = '#9b6b3d';
        g.fill();
        photo(v, 'alaunkristall', { x: gx - s / 2, y: z.y + bh * 0.6 - s / 2, w: s, h: s });
        g.strokeStyle = v.th.dark ? 'rgba(210,230,245,0.75)' : 'rgba(70,105,130,0.7)';
        g.lineWidth = 2.2;
        g.beginPath();
        g.moveTo(z.x, z.y);
        g.lineTo(z.x, ground - 7);
        g.quadraticCurveTo(z.x, ground, z.x + 7, ground);
        g.lineTo(z.x + bw - 7, ground);
        g.quadraticCurveTo(z.x + bw, ground, z.x + bw, ground - 7);
        g.lineTo(z.x + bw, z.y);
        g.stroke();
        sx = gx + s * 0.28;
        sy = z.y + bh * 0.6;
      } else {
        const k = Math.min(m.h / 19, m.w / 22);
        const w = k * 8;
        const z: Rect = { x: gx - w / 2, y: ground - k * 8.4, w, h: k * 8.4 };
        const by = z.y + k * 2;
        tumbler(v, z, true, () => seedling(g, gx, by, k, k * 2.6, 1.2 + day * 0.75, Math.max(0, day - 1) * 1.55));
        sx = gx;
        sy = by + k * (1.2 + day * 0.75);
      }
      // Strahlen zur Lupe
      g.strokeStyle = withAlpha(v.th.text, 0.35);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(sx, sy);
      g.lineTo(lx - R * 0.72, ly - R * 0.7);
      g.moveTo(sx, sy);
      g.lineTo(lx - R * 0.72, ly + R * 0.7);
      g.stroke();
      g.beginPath();
      g.arc(sx, sy, 5, 0, TAU);
      g.strokeStyle = acc;
      g.lineWidth = 2;
      g.stroke();
      g.save();
      g.beginPath();
      g.arc(lx, ly, R, 0, TAU);
      g.fillStyle = crystal ? (v.th.dark ? '#16324a' : '#dff0fa') : v.th.dark ? '#26331f' : '#f1f6e4';
      g.fill();
      g.clip();
      if (v.hide) label(v, '?', lx, ly, { size: 52, weight: 750, align: 'center', color: acc });
      else if (crystal) lattice(v, lx, ly, R, day);
      else tissue(v, lx, ly, R, n);
      g.restore();
      g.beginPath();
      g.arc(lx, ly, R, 0, TAU);
      g.strokeStyle = v.th.dark ? '#aab6c2' : '#55636f';
      g.lineWidth = 4;
      g.stroke();
    });
    paragraph(
      v,
      v.hide
        ? T(v, 'Was geschieht beim Größerwerden? Zeichne es in die Lupe.', 'What happens as it gets larger? Draw it in the lens.')
        : crystal
          ? T(v, 'Gleiche Teilchen lagern sich außen an. Innen ändert sich nichts.', 'Identical particles attach to the outside. Nothing changes inside.')
          : T(v, 'Zellen teilen sich und wachsen. Dafür nutzt der Keimling Nährstoffe aus dem Samen.', 'Cells divide and grow. The seedling uses nutrients from the seed for this.'),
      c.x + 14,
      c.y + c.h - th,
      c.w - 28,
      { size: f.narrow ? 13.5 : 15, maxH: th - 4 },
    );
  }
  const z: Rect = { x: r.x, y: r.y + r.h - foot, w: r.w, h: foot };
  card(v, z);
  slider(v, { x: z.x + 16, y: z.y + 10, w: z.w - 32, h: 40 }, { id: 'wt', text: T(v, 'Zeit', 'Time'), value: T(v, `Tag ${v.fmt.num(day, 0)}`, `day ${v.fmt.num(day, 0)}`), min: 0, max: GROW_DAYS, x: day, color: acc, set: (x) => set(Math.round(x)) });
}
/** Teilchengitter; die jüngste Schicht ist hervorgehoben */
function lattice(v: PanelView, x: number, y: number, R: number, day: number): void {
  const g = v.g;
  const n = layers(day);
  const s = (R * 1.3) / (2 * layers(GROW_DAYS) + 1);
  const dot = (X: number, Y: number, c: string): void => {
    const b = g.createRadialGradient(X - s * 0.15, Y - s * 0.15, 0.5, X, Y, s * 0.5);
    b.addColorStop(0, '#ffffff');
    b.addColorStop(1, c);
    g.fillStyle = b;
    g.beginPath();
    g.arc(X, Y, s * 0.46, 0, TAU);
    g.fill();
  };
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) dot(x + i * s, y + j * s, Math.max(Math.abs(i), Math.abs(j)) === n ? '#e08a2e' : '#4f8fc4');
  // freie Teilchen in der Lösung
  for (let i = 0; i < 26; i++) {
    const a = i * 2.4;
    const q = R * (0.55 + 0.42 * noise(i + 7));
    const X = x + Math.cos(a) * q;
    const Y = y + Math.sin(a) * q;
    if (Math.max(Math.abs(X - x), Math.abs(Y - y)) > (n + 1.1) * s) dot(X, Y, '#4f8fc4');
  }
}
/** Gewebe aus `n` Zellen mit Zellkern; eine Zelle gerade in Teilung */
function tissue(v: PanelView, x: number, y: number, R: number, n: number): void {
  const g = v.g;
  const k = Math.round(Math.log2(n));
  const cols = 2 ** Math.floor(k / 2);
  const rows = n / cols;
  const side = R * (0.5 + 0.85 * Math.min(1, k / 5));
  const w = side / cols;
  const h = side / rows;
  const u = Math.min(w, h);
  for (let i = 0; i < n; i++) {
    const X = x - side / 2 + (i % cols) * w;
    const Y = y - side / 2 + Math.floor(i / cols) * h;
    roundRect(g, X + 0.8, Y + 0.8, w - 1.6, h - 1.6, u * 0.2);
    const c = mixColor('#a9cf7c', '#dcecb9', noise(i));
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = '#5d8a3a';
    g.lineWidth = Math.max(1.2, u * 0.06);
    g.stroke();
    const two = n > 1 && i === Math.floor(n * 0.6);
    for (const d of two ? [-0.2, 0.2] : [0]) {
      g.beginPath();
      g.arc(X + w / 2, Y + h / 2 + d * h, u * (two ? 0.13 : 0.18), 0, TAU);
      g.fillStyle = '#7a4f9c';
      g.fill();
    }
  }
}
