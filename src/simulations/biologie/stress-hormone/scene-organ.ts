/** Ansichten: Organe bei Alarm, passende Empfänger, Cortisol am Tag. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, curve, fit, frame, handle, label, loc, paragraph, split, veil, type PanelView } from '../../../sim-core/bio';
import { calm, clip, drawBody, drawOrgan, drift, hormoneColor, particle, rnd, smooth, tag, vessel, type Pt } from './draw';
import { CELLS, daily, HORMONES, organ, ORGANS, RANGE, REFERENCE, TARGETS, type Cell, type Hormone, type Organ } from './model';
import { CELL, HORMONE, HORMONE_TEXT, ORGAN, ORGAN_TEXT, QUANTITY } from './names';

const TAU = Math.PI * 2;
const SPOT_OF: Record<Organ, Pt> = { herz: [226, 274], bronchien: [250, 226], pupille: [200, 62], leber: [180, 362], muskel: [70, 300], verdauung: [215, 440] };
const amount = (v: PanelView, o: Organ, s: number): string => {
  const [, unit, d] = QUANTITY[o];
  const t = v.fmt.num(organ(o, s), d);
  return unit === '×' ? `${t}-${v.lang === 'de' ? 'fach' : 'fold'}` : unit ? `${t} ${unit}` : t;
};
export function drawOrgans(v: PanelView, r: Rect, o: Organ, s: number, set: (s: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.56, 0.54);
  const red = hormoneColor(v, 'adrenalin');
  card(v, p, red);
  const y0 = cardTitle(v, p, v.hide ? loc(v, ORGAN[o]) : `${loc(v, ORGAN[o])}: ${amount(v, o, s)}`, red);
  const th = f.narrow ? 46 : 54;
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - th - y0 - 8 };
  clip(v, m, () => {
    calm(v, m);
    const bw = m.w * 0.44;
    const b = drawBody(v, { x: m.x, y: m.y + 6, w: bw, h: m.h - 6 }, {});
    const at = b.P(SPOT_OF[o]);
    const R = Math.min(m.h * 0.45, (m.w - bw) * 0.49);
    const cx = m.x + bw + (m.w - bw) / 2;
    const cy = m.y + m.h / 2;
    g.strokeStyle = withAlpha(red, 0.55);
    g.lineWidth = 1.6;
    for (const d of [-1, 1]) {
      g.beginPath();
      g.moveTo(at[0], at[1]);
      g.lineTo(cx - R * 0.5, cy + d * R * 0.86);
      g.stroke();
    }
    g.beginPath();
    g.arc(at[0], at[1], 9, 0, TAU);
    g.strokeStyle = red;
    g.lineWidth = 2.5;
    g.stroke();
    g.save();
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.fillStyle = v.th.dark ? '#22303f' : '#fbfdff';
    g.fill();
    g.clip();
    // bei verdeckter Lösung bleibt das Organ in Ruhe
    const share = v.hide ? 0 : s / 100;
    drawOrgan(v, o, cx, cy, R * (o === 'leber' || o === 'pupille' ? 0.66 : 0.72), share, organ(o, share * 100));
    g.restore();
    g.beginPath();
    g.arc(cx, cy, R, 0, TAU);
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.lineWidth = 2.4;
    g.stroke();
  });
  const calmText = T(v, 'In Ruhe überwiegt der Parasympathikus. Ziehe den Regler nach rechts.', 'At rest the parasympathetic system dominates. Drag the slider to the right.');
  paragraph(v, v.hide ? T(v, 'Was ändert sich an diesem Organ bei Alarm?', 'What changes in this organ during alarm?') : s < 10 ? calmText : loc(v, ORGAN_TEXT[o]), p.x + 14, m.y + m.h + 8, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 4 });

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Ruhe oder Alarm?', 'Rest or alarm?'));
  // Regler
  const X0 = q.x + 24;
  const X1 = q.x + q.w - 24;
  const sy = y1 + 14;
  const gr = g.createLinearGradient(X0, 0, X1, 0);
  gr.addColorStop(0, v.th.series[2]!);
  gr.addColorStop(1, red);
  roundRect(g, X0, sy - 4, X1 - X0, 8, 4);
  g.fillStyle = gr;
  g.fill();
  const kx = X0 + ((X1 - X0) * s) / 100;
  g.beginPath();
  g.arc(kx, sy, 12, 0, TAU);
  g.fillStyle = mixColor(v.th.series[2]!, red, s / 100);
  g.fill();
  g.strokeStyle = v.th.bg;
  g.lineWidth = 3;
  g.stroke();
  label(v, T(v, 'Ruhe', 'rest'), X0, sy + 24, { size: 13, color: v.th.muted });
  label(v, T(v, 'Alarm', 'alarm'), X1, sy + 24, { size: 13, color: v.th.muted, align: 'right' });
  v.grab('s', { x: X0 - 16, y: sy - 18, w: X1 - X0 + 32, h: 34 }, (x) => set(Math.round(Math.max(0, Math.min(100, ((x - X0) / (X1 - X0)) * 100)))));
  const top = sy + 40;
  const foot = f.narrow ? 18 : 40;
  const cols = f.narrow ? 2 : 1;
  const rows = 6 / cols;
  const gap = 6;
  const h = (q.y + q.h - 8 - foot - top - gap * (rows - 1)) / rows;
  const w = (q.w - 24 - gap * (cols - 1)) / cols;
  ORGANS.forEach((x, i) => {
    const z: Rect = { x: q.x + 12 + (i % cols) * (w + gap), y: top + Math.floor(i / cols) * (h + gap), w, h };
    const on = x === o;
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = on ? withAlpha(red, v.th.dark ? 0.26 : 0.1) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? red : withAlpha(v.th.text, 0.16);
    g.lineWidth = on ? 2.2 : 1.1;
    g.stroke();
    const val = v.hide ? '?' : amount(v, x, s);
    label(v, loc(v, ORGAN[x]), z.x + 10, z.y + h * 0.36, { size: f.narrow ? 13.5 : 14.5, weight: 650 });
    label(v, val, z.x + z.w - 10, z.y + h * 0.36, { size: f.narrow ? 13.5 : 14.5, weight: 650, align: 'right' });
    if (!v.hide) {
      const [a, b] = RANGE[x];
      const hi = Math.max(a, b);
      const bx = z.x + 10;
      const bw = z.w - 20;
      const by = z.y + h * 0.72;
      roundRect(g, bx, by - 3, bw, 6, 3);
      g.fillStyle = withAlpha(v.th.text, 0.12);
      g.fill();
      roundRect(g, bx, by - 3, (bw * organ(x, s)) / hi, 6, 3);
      g.fillStyle = b > a ? red : v.th.series[2]!;
      g.fill();
    }
    v.hit(`org-${x}`, z, loc(v, ORGAN[x]));
  });
  paragraph(v, f.narrow ? T(v, 'Zahlen sind Modellwerte.', 'Numbers are model values.') : T(v, 'Zahlen sind Modellwerte. Bei jedem Menschen sind sie anders.', 'Numbers are model values. They differ from person to person.'), q.x + 14, q.y + q.h - foot - 2, q.w - 28, { size: 12.5, color: v.th.muted, maxH: foot });
}

/** Empfänger in der Membran mit passender Öffnung */
function receptor(v: PanelView, h: Hormone, x: number, y: number, r: number, full: boolean): void {
  const g = v.g;
  const c = hormoneColor(v, h);
  g.save();
  roundRect(g, x - r * 1.7, y - r * 0.5, r * 3.4, r * 3, r * 0.6);
  g.fillStyle = mixColor(c, v.th.dark ? '#10161f' : '#ffffff', 0.35);
  g.fill();
  g.strokeStyle = mixColor(c, '#000000', 0.2);
  g.lineWidth = 1.3;
  g.stroke();
  g.restore();
  if (full) particle(v, h, x, y + r * 0.3, r);
  else {
    // leere Tasche in Form des Hormons
    g.save();
    g.globalAlpha = 1;
    particle(v, h, x, y + r * 0.3, r, 0.18);
    g.restore();
  }
}
export function drawTargets(v: PanelView, r: Rect, h: Hormone, guess: string): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.64, 0.66);
  const acc = hormoneColor(v, h);
  const mine = guess.split('.');
  const hitCell = (c: Cell): boolean => (v.hide ? mine.includes(c) : TARGETS[h].includes(c));
  const count = TARGETS[h].length;
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? T(v, `Wo wirkt ${HORMONE[h].de}?`, `Where does ${HORMONE[h].en.toLowerCase()} act?`) : T(v, `${HORMONE[h].de}: ${count} von 4 Zellarten reagieren`, `${HORMONE[h].en}: ${count} of 4 cell types react`), acc, v.hide ? undefined : T(v, `${HORMONE[h].de}: ${count} von 4 Zellen`, `${HORMONE[h].en}: ${count} of 4 cells`));
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: p.y + p.h - y0 - 14 };
  clip(v, m, () => {
    calm(v, m);
    const ves: Rect = { x: m.x, y: m.y, w: m.w, h: m.h * (f.narrow ? 0.2 : 0.34) };
    vessel(v, ves);
    drift(v, ves, h, f.narrow ? 0.7 : 0.8, 3, f.narrow ? 5.5 : 7);
    tag(v, T(v, 'Blut', 'blood'), ves.x + 28, ves.y + 14, ves);
    const cols = f.narrow ? 2 : 4;
    const rows = 4 / cols;
    const gap = 10;
    const top = ves.y + ves.h + 26;
    const cw = (m.w - 20 - gap * (cols - 1)) / cols;
    const ch = (m.y + m.h - 8 - top - (rows - 1) * 26) / rows;
    CELLS.forEach((c, i) => {
      const z: Rect = { x: m.x + 10 + (i % cols) * (cw + gap), y: top + Math.floor(i / cols) * (ch + 26), w: cw, h: ch };
      const on = hitCell(c);
      const base = { herzzelle: '#d9776a', leberzelle: '#c08a62', rindenzelle: '#e6b557', schilddruese: '#c792b4' }[c];
      const cx = z.x + cw / 2;
      const cy = z.y + ch / 2;
      const body = mixColor(base, v.th.dark ? '#121a24' : '#ffffff', on ? 0.25 : 0.62);
      // Zellkörper je nach Art
      const shape = (): void => {
        if (c === 'herzzelle') smooth(g, ([[-0.48, -0.44], [0, -0.48], [0.48, -0.42], [0.5, 0.1], [0.46, 0.46], [0.16, 0.44], [0, 0.34], [-0.2, 0.47], [-0.48, 0.44], [-0.5, 0]] as Pt[]).map(([a, b]): Pt => [cx + a * cw, cy + b * ch]), true);
        else if (c === 'leberzelle') smooth(g, ([[-0.34, -0.46], [0.34, -0.46], [0.5, 0], [0.34, 0.46], [-0.34, 0.46], [-0.5, 0]] as Pt[]).map(([a, b]): Pt => [cx + a * cw, cy + b * ch]), true);
        else if (c === 'rindenzelle') {
          g.beginPath();
          g.ellipse(cx, cy, cw * 0.49, ch * 0.47, 0, 0, TAU);
        } else roundRect(g, z.x + 2, z.y + ch * 0.04, cw - 4, ch * 0.92, 12);
      };
      if (on) {
        g.save();
        g.shadowColor = acc;
        g.shadowBlur = v.still ? 14 : 12 + 5 * Math.sin(v.time * 3 + i);
        shape();
        g.fillStyle = body;
        g.fill();
        g.restore();
      }
      shape();
      g.fillStyle = body;
      g.fill();
      g.strokeStyle = on ? acc : mixColor(base, '#000000', 0.25);
      g.lineWidth = on ? 3 : 1.8;
      g.stroke();
      g.save();
      shape();
      g.clip();
      // Kennzeichen der Zellart im Inneren
      if (c === 'herzzelle') {
        g.strokeStyle = 'rgba(120,30,25,0.3)';
        g.lineWidth = 2;
        for (let j = 1; j < 14; j++) {
          g.beginPath();
          g.moveTo(z.x + (j * cw) / 14, z.y);
          g.lineTo(z.x + (j * cw) / 14, z.y + ch);
          g.stroke();
        }
      } else
        for (let j = 0; j < 16; j++) {
          g.beginPath();
          g.arc(z.x + cw * (0.12 + 0.76 * ((j * 0.7549) % 1)), z.y + ch * (0.3 + 0.6 * rnd(j * 3 + i)), c === 'rindenzelle' ? 5 : 3, 0, TAU);
          g.fillStyle = c === 'rindenzelle' ? 'rgba(255,246,205,0.85)' : c === 'leberzelle' ? 'rgba(110,60,25,0.35)' : 'rgba(110,40,90,0.3)';
          g.fill();
        }
      g.restore();
      // Zellkern
      const ny = cy + ch * 0.12;
      g.beginPath();
      g.ellipse(cx, ny, Math.min(cw, ch) * 0.17, Math.min(cw, ch) * 0.14, 0, 0, TAU);
      g.fillStyle = mixColor('#7a5aa8', body, 0.25);
      g.fill();
      g.strokeStyle = 'rgba(60,30,100,0.5)';
      g.lineWidth = 1.3;
      g.stroke();
      // Empfänger: außen, bei Cortisol innen
      const has = on;
      const rr = f.narrow ? 6 : 7;
      if (h === 'cortisol') {
        if (has) for (const d of [-1, 1]) receptor(v, h, cx + d * cw * 0.3, cy - ch * 0.12, rr, true);
      } else if (has) for (const d of [-1, 0, 1]) receptor(v, h, cx + d * cw * 0.26, z.y + ch * 0.06, rr, d !== 0 || v.still || Math.sin(v.time * 2 + i) > 0);
      const t = loc(v, CELL[c]);
      tag(v, t, cx, z.y + ch - 15, undefined, fit(v, t, 13, cw - 2, 600));
      v.hit(`zelle-${c}`, z, `${t}${on ? `, ${v.hide ? T(v, 'gewählt', 'chosen') : T(v, 'reagiert', 'reacts')}` : ''}`);
    });
  });

  card(v, q);
  const y1 = cardTitle(v, q, T(v, 'Welches Hormon?', 'Which hormone?'));
  const cols = 2;
  const rows = 2;
  const gap = 7;
  const th = f.narrow ? 64 : 150;
  const bh = Math.min(f.narrow ? 60 : 92, (q.y + q.h - 12 - th - y1 - gap) / rows);
  const bw = (q.w - 24 - gap) / cols;
  HORMONES.forEach((x, i) => {
    const z: Rect = { x: q.x + 12 + (i % cols) * (bw + gap), y: y1 + 2 + Math.floor(i / cols) * (bh + gap), w: bw, h: bh };
    const c = hormoneColor(v, x);
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = x === h ? withAlpha(c, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = x === h ? c : withAlpha(v.th.text, 0.18);
    g.lineWidth = x === h ? 2.2 : 1.1;
    g.stroke();
    const t = loc(v, HORMONE[x]);
    if (f.narrow) {
      particle(v, x, z.x + 20, z.y + bh / 2, 8);
      label(v, t, z.x + 36, z.y + bh / 2 + 0.5, { size: fit(v, t, 14.5, bw - 42, 650), weight: 650 });
    } else {
      particle(v, x, z.x + bw / 2, z.y + bh * 0.34, 11);
      label(v, t, z.x + bw / 2, z.y + bh * 0.74, { size: fit(v, t, 14.5, bw - 10, 650), weight: 650, align: 'center' });
    }
    v.hit(`horm-${x}`, z, t);
  });
  const ty = y1 + 2 + rows * (bh + gap) + 8;
  paragraph(v, v.hide ? T(v, 'Tippe alle Zellen an, die passende Empfänger haben.', 'Tap all cells that have matching receptors.') : loc(v, HORMONE_TEXT[h]), q.x + 14, ty, q.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: q.y + q.h - ty - 6 });
  if (!f.narrow) paragraph(v, T(v, 'Alle Hormone kommen mit dem Blut an jeder Zelle vorbei. Nur Zellen mit passendem Empfänger reagieren. Formen sind Modelle.', 'All hormones pass every cell with the blood. Only cells with a matching receptor react. Shapes are models.'), q.x + 14, q.y + q.h - 88, q.w - 28, { size: 13, color: v.th.muted, maxH: 84 });
}

export function drawDay(v: PanelView, r: Rect, h: number, set: (h: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.44, 0.48);
  const org = hormoneColor(v, 'cortisol');
  const c = daily(h);
  const clock = `${Math.floor(h) % 24}:${h % 1 ? '30' : '00'}`;
  card(v, p, org);
  const y0 = cardTitle(v, p, v.lang === 'de' ? `${clock} Uhr` : `Time: ${clock}`, org);
  const vh = f.narrow ? 66 : 96;
  const th = f.narrow ? 42 : 58;
  const ves: Rect = { x: p.x + 12, y: p.y + p.h - th - vh - 6, w: p.w - 24, h: vh };
  const m: Rect = { x: p.x + 12, y: y0 + 2, w: p.w - 24, h: ves.y - y0 - 10 };
  // Helligkeit: 0 Nacht bis 1 Tag
  const light = Math.max(0, Math.min(1, (Math.sin(((h - 6) / 24) * TAU) + 0.25) * 1.6));
  clip(v, m, () => {
    const sky = g.createLinearGradient(0, m.y, 0, m.y + m.h);
    sky.addColorStop(0, mixColor('#0d1a38', '#5ea9e6', light));
    sky.addColorStop(1, mixColor('#26365c', light < 0.95 ? '#f3c98e' : '#cfe7f8', light));
    g.fillStyle = sky;
    g.fillRect(m.x, m.y, m.w, m.h);
    g.globalAlpha = 1 - light;
    g.fillStyle = '#ffffff';
    for (let i = 0; i < 34; i++) {
      g.beginPath();
      g.arc(m.x + m.w * ((i * 0.7549) % 1), m.y + m.h * 0.7 * rnd(i * 3), 0.7 + rnd(i) * 0.9, 0, TAU);
      g.fill();
    }
    g.globalAlpha = 1;
    // Sonne und Mond auf einem Bogen
    const arc = (u: number): Pt => [m.x + m.w * u, m.y + m.h * (0.82 - 0.62 * Math.sin(Math.PI * u))];
    const su = (h - 5.5) / 14;
    if (su > 0 && su < 1) {
      const [x, y] = arc(su);
      const s = g.createRadialGradient(x, y, 4, x, y, 46);
      s.addColorStop(0, 'rgba(255,236,160,0.95)');
      s.addColorStop(1, 'rgba(255,220,120,0)');
      g.fillStyle = s;
      g.fillRect(x - 50, y - 50, 100, 100);
      g.beginPath();
      g.arc(x, y, 16, 0, TAU);
      g.fillStyle = '#ffe07a';
      g.fill();
    } else {
      const [x, y] = arc((((h + 24 - 19.5) % 24) / 10) % 1);
      g.beginPath();
      g.arc(x, y, 14, 0, TAU);
      g.fillStyle = '#eef1f7';
      g.fill();
      g.fillStyle = 'rgba(160,170,190,0.55)';
      for (const [a, b, e] of [[-4, -3, 3], [4, 3, 2.4], [-2, 6, 2]] as const) {
        g.beginPath();
        g.arc(x + a, y + b, e, 0, TAU);
        g.fill();
      }
    }
    // Häuser mit Fenstern: nachts dunkel, morgens und abends erleuchtet
    const gy = m.y + m.h * 0.98;
    for (let i = 0; i < 6; i++) {
      const w = m.w / 6;
      const hh = m.h * (0.24 + 0.12 * rnd(i * 7));
      const x = m.x + i * w;
      g.fillStyle = mixColor('#131c30', '#a8795c', light * 0.85);
      g.fillRect(x + 2, gy - hh, w - 4, hh + 8);
      g.beginPath();
      g.moveTo(x - 3, gy - hh);
      g.lineTo(x + w / 2, gy - hh - w * 0.34);
      g.lineTo(x + w + 3, gy - hh);
      g.closePath();
      g.fillStyle = mixColor('#0e1526', '#7d3f34', light * 0.85);
      g.fill();
      const awake = (h >= 6 && h < 8.5) || (h >= 17.5 && h < 22.5);
      for (const [a, b] of [[0.25, 0.25], [0.6, 0.25], [0.25, 0.62], [0.6, 0.62]] as const) {
        g.fillStyle = awake && light < 0.95 && rnd(i * 5 + a * 10 + b) > 0.25 ? '#ffd873' : mixColor('#0b1120', '#cfe3f2', light * 0.8);
        g.fillRect(x + w * a, gy - hh + hh * b, w * 0.16, hh * 0.22);
      }
    }
    // Uhr
    const R = Math.min(m.h * 0.2, 34);
    const [ux, uy] = [m.x + m.w - R - 12, m.y + R + 12];
    g.beginPath();
    g.arc(ux, uy, R, 0, TAU);
    g.fillStyle = '#ffffff';
    g.fill();
    g.strokeStyle = '#22303f';
    g.lineWidth = 3;
    g.stroke();
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * TAU;
      g.beginPath();
      g.moveTo(ux + Math.sin(a) * R * 0.82, uy - Math.cos(a) * R * 0.82);
      g.lineTo(ux + Math.sin(a) * R * 0.94, uy - Math.cos(a) * R * 0.94);
      g.lineWidth = 1.6;
      g.stroke();
    }
    for (const [a, l, w] of [[(h % 12) / 12, 0.5, 4], [h % 1, 0.74, 2.6]] as const) {
      g.beginPath();
      g.moveTo(ux, uy);
      g.lineTo(ux + Math.sin(a * TAU) * R * l, uy - Math.cos(a * TAU) * R * l);
      g.lineWidth = w;
      g.lineCap = 'round';
      g.stroke();
    }
  });
  clip(v, ves, () => {
    vessel(v, ves);
    if (!v.hide) drift(v, ves, 'cortisol', c / 400, 2, f.narrow ? 4.5 : 5.5);
  });
  tag(v, T(v, 'Blut', 'blood'), ves.x + 28, ves.y + 14, ves);
  const text = v.hide
    ? T(v, 'Wann ist viel Cortisol im Blut, wann wenig?', 'When is there a lot of cortisol in the blood, when little?')
    : h >= 3 && h < 7.5
      ? T(v, 'Gegen Morgen steigt Cortisol stark an, schon vor dem Aufwachen.', 'Towards morning cortisol rises sharply, even before waking.')
      : h < 12 && h >= 7.5
        ? T(v, 'Morgens ist der Wert am höchsten. Der Körper stellt Energie bereit.', 'The value is highest in the morning. The body provides energy.')
        : h >= 12 && h < 20
          ? T(v, 'Über den Tag sinkt der Wert.', 'The value falls during the day.')
          : T(v, 'Um Mitternacht ist am wenigsten Cortisol im Blut.', 'Around midnight there is least cortisol in the blood.');
  paragraph(v, text, p.x + 14, ves.y + ves.h + 8, p.w - 28, { size: f.narrow ? 13.5 : 14.5, maxH: th - 4 });

  const n = v.fmt.num(Math.round(c / 10) * 10, 0);
  const ax = chart(v, q, {
    title: v.hide ? T(v, 'Cortisol im Tagesverlauf', 'Cortisol during the day') : T(v, `Cortisol etwa ${n} nmol/l`, `Cortisol about ${n} nmol/L`),
    accent: org,
    x1: 24,
    y1: 650,
    xTicks: [0, 4, 8, 12, 16, 20, 24],
    yTicks: [0, 200, 400, 600],
    xLabel: T(v, 'Uhrzeit', 'time of day'),
    yLabel: T(v, 'Cortisol in nmol/l', 'cortisol in nmol/L'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere die Kurve', 'Sketch the curve'));
    handle(v, ax, h, null, org);
  } else {
    for (const [a, b, lo, hi] of REFERENCE) {
      roundRect(g, ax.X(a), ax.Y(hi), ax.X(b) - ax.X(a), ax.Y(lo) - ax.Y(hi), 6);
      g.fillStyle = withAlpha(v.th.series[2]!, v.th.dark ? 0.24 : 0.14);
      g.fill();
      g.strokeStyle = withAlpha(v.th.series[2]!, 0.6);
      g.lineWidth = 1.2;
      g.stroke();
    }
    label(v, T(v, 'üblicher Bereich', 'usual range'), ax.X(10) + 6, ax.Y(575), { size: 13, color: v.th.series[2]! });
    curve(v, ax, 24, daily, org, { width: 3 });
    handle(v, ax, h, c, org);
  }
  v.grab('h', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(24, ax.invX(x))) * 2) / 2));
}
