/** Ansichten: Reise, Bodenbakterien, Topfversuch, Acker, weltweite Zufuhr. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { card, cardTitle, chipRow, cover, fit, frame, L, label, loc, meter, num, paragraph, photo, photoRow, plate, row, slider, split, T, type PanelView } from '../../../sim-core/bio';
import { arc, atom, clipBox, disc, pot, rod, soil, TAU, tuft } from './draw';
import { AIR, choices, denitrify, fed, isOn, LIMIT, nitrate, nitrify, nodules, PLACES, POTS, rotation, size, SOURCES, total, trip, WAYS, WEEKS, year, type Crop, type Place, type Stock } from './model';
import { CROP_NAMES, CROP_PIC, PLACE, SOURCE, WAY } from './names';

const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
type Set = (x: Record<string, number | string | boolean>) => void;

/* ---------- Reise eines Stickstoffatoms ---------- */
const SPOT: Record<Place, readonly [number, number]> = {
  luft: [0.5, 0.13],
  pflanze: [0.44, 0.45],
  tier: [0.76, 0.36],
  reste: [0.12, 0.43],
  ammonium: [0.24, 0.86],
  nitrat: [0.6, 0.86],
  wasser: [0.88, 0.69],
};
const PIC: Partial<Record<Place, string>> = { pflanze: 'klee', tier: 'kuh', reste: 'komposthaufen', wasser: 'algenbluete' };
const BEND: Record<string, number> = { a: 0.24, b: 0.02, c: 0, d: 0.02, e: -0.02, f: 0.14, g: 0, h: 0, i: 0, j: -0.46, k: 0, l: 0.42, m: -0.3 };
export function drawTrip(v: PanelView, r: Rect, text: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.63, 0.54);
  const blue = v.th.series[0]!;
  const steps = trip(text);
  const last = steps.at(-1);
  const here: Place = last?.to ?? 'luft';
  const used = new Set(steps.map((x) => x.id));
  const next = new Set(choices(here).map((x) => x.id));
  card(v, a, blue);
  const y = cardTitle(v, a, `${T(v, 'Das Atom ist hier', 'The atom is here')}: ${loc(v, PLACE[here].name)}`, blue);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 8 - y };
  const R = f.narrow ? 27 : Math.min(46, q.h * 0.098);
  const at = (p: Place) => ({ x: q.x + SPOT[p][0] * q.w, y: q.y + SPOT[p][1] * q.h });
  clipBox(v, q, () => {
    const gy = q.y + q.h * 0.62;
    soil(v, q, gy);
    // See rechts
    const c = g.createLinearGradient(0, gy, 0, q.y + q.h);
    c.addColorStop(0, '#5fa7cf');
    c.addColorStop(1, '#1f4f78');
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(q.x + q.w * 0.76, gy);
    g.bezierCurveTo(q.x + q.w * 0.79, gy + q.h * 0.2, q.x + q.w * 0.86, gy + q.h * 0.25, q.x + q.w, gy + q.h * 0.25);
    g.lineTo(q.x + q.w, gy);
    g.closePath();
    g.fill();
    for (const w of WAYS) {
      const [p1, p2] = [at(w.from), at(w.to)];
      const on = used.has(w.id);
      const open = next.has(w.id);
      const color = on ? '#ffd23f' : open ? '#ffffff' : withAlpha('#ffffff', 0.4);
      const bend = (BEND[w.id] ?? 0) * q.h;
      arc(v, p1.x, p1.y, p2.x, p2.y, bend, withAlpha('#0f1c2c', on || open ? 0.55 : 0.14), on ? 6.5 : 4.5, R + 5);
      arc(v, p1.x, p1.y, p2.x, p2.y, bend, color, on ? 3.6 : 2, R + 5);
    }
    for (const p of PLACES) {
      const { x, y: py } = at(p);
      const on = p === here;
      disc(g, x, py, R + (on ? 5 : 2.5), on ? '#ffd23f' : '#ffffff');
      const pic = PIC[p];
      g.save();
      g.beginPath();
      g.arc(x, py, R, 0, TAU);
      g.clip();
      g.fillStyle = p === 'luft' ? '#cfe8fa' : p === 'ammonium' || p === 'nitrat' ? '#5f4430' : '#e8f2e0';
      g.fillRect(x - R, py - R, 2 * R, 2 * R);
      if (pic === 'algenbluete') cover(v, pic, { x: x - R, y: py - R, w: 2 * R, h: 2 * R }, 0);
      else if (pic) photo(v, pic, { x: x - R * 0.82, y: py - R * 0.82, w: R * 1.64, h: R * 1.64 });
      else if (p === 'luft')
        for (const [dx, dy] of [
          [-0.45, -0.25],
          [0.35, 0.3],
        ] as const) {
          disc(g, x + dx * R - R * 0.14, py + dy * R, R * 0.22, '#3f63d8');
          disc(g, x + dx * R + R * 0.14, py + dy * R, R * 0.22, '#5d7fe8');
        }
      else {
        // Ammonium: vier Wasserstoffe, Nitrat: drei Sauerstoffe
        const n = p === 'ammonium' ? 4 : 3;
        for (let k = 0; k < n; k++) disc(g, x + Math.cos((k / n) * TAU - 1.57) * R * 0.48, py + Math.sin((k / n) * TAU - 1.57) * R * 0.48, n === 4 ? R * 0.2 : R * 0.29, n === 4 ? '#f2f4f7' : '#d8402f');
        disc(g, x, py, R * 0.34, '#3f63d8');
      }
      g.restore();
      const name = loc(v, PLACE[p].name);
      const pw = f.narrow ? 74 : 92;
      const below = p !== 'ammonium' && p !== 'nitrat';
      plate(v, { x: clampTo(x - pw / 2, q.x + 3, q.x + q.w - pw - 3), y: below ? py + R - 2 : py - R - 20, w: pw, h: 22 }, name, on ? '#e0a100' : v.th.muted, f.narrow ? 12 : 13);
      if (on) atom(v, x + R * 0.78, py - R * 0.72, R * 0.36);
      const ways = choices(here).filter((w) => w.to === p);
      if (ways.length === 1) v.hit(`weg-${ways[0]!.id}`, { x: x - R, y: py - R, w: 2 * R, h: 2 * R }, name);
    }
  });

  card(v, b);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Wie geht es weiter?', 'What comes next?') : loc(v, PLACE[here].form), v.th.series[4]!);
  const [x, w] = [b.x + 14, b.w - 28];
  const list = choices(here);
  const cols = f.narrow && list.length > 2 ? 2 : 1;
  const chips = list.map((k) => ({ id: `weg-${k.id}`, name: WAY[k.id]!.name, on: false, color: v.th.series[4]! }));
  let cy = y1 + chipRow(v, x, y1, w, chips, cols) + 12;
  if (!f.narrow) cy = Math.max(cy, y1 + 126);
  if (last) {
    const t = WAY[last.id]!;
    label(v, v.hide ? T(v, 'Wie heißt dieser Vorgang?', 'What is this process called?') : loc(v, t.short), x, cy + 6, { size: 16, weight: 700, color: v.hide ? v.th.muted : v.th.series[3]! });
    cy += 22;
    if (!v.hide) cy += paragraph(v, loc(v, t.why), x, cy, w, { size: f.narrow ? 14 : 15, maxH: f.narrow ? 76 : 130 }) + 10;
  } else cy += paragraph(v, T(v, 'Folge einem Atom aus der Luft. Wähle, was als Nächstes geschieht.', 'Follow an atom from the air. Choose what happens next.'), x, cy, w, { size: 15, maxH: 70 }) + 10;
  const by = b.y + b.h - 36;
  meter(v, x, by, w, T(v, 'entdeckte Wege', 'ways discovered'), `${used.size} ${T(v, 'von', 'of')} ${WAYS.length}`, used.size / WAYS.length, '#e0a100');
}

/* ---------- Bodenbakterien ---------- */
export function drawSoilLife(v: PanelView, r: Rect, o: number, s: Stock, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.52, 0.46);
  const orange = v.th.series[3]!;
  const violet = v.th.series[4]!;
  const blue = v.th.series[0]!;
  const wet = 1 - o / AIR;
  card(v, a, orange);
  const state = o >= 15 ? T(v, 'Lockerer Boden mit viel Luft', 'Loose soil with plenty of air') : o <= 4 ? T(v, 'Nasser Boden ohne Luft', 'Wet soil without air') : T(v, 'Feuchter Boden', 'Moist soil');
  const y = cardTitle(v, a, state, orange);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 54 - y };
  const time = v.still ? 0.4 : v.time;
  clipBox(v, q, () => {
    // Poren: Luft oben, Wasser steigt von unten
    g.fillStyle = v.th.dark ? '#b9cfdd' : '#e6f1f8';
    g.fillRect(q.x, q.y, q.w, q.h);
    const level = q.y + q.h * (1 - 0.15 - 0.85 * wet);
    g.fillStyle = '#5fa9db';
    g.fillRect(q.x, level, q.w, q.h);
    const rnd = seededRandom(21);
    const cell = Math.min(74, q.w / 5.5);
    for (let j = -1; j * cell * 0.86 < q.h + cell; j++)
      for (let i = -1; i * cell < q.w + cell; i++) {
        const cx = q.x + (i + (j % 2 ? 0.5 : 0)) * cell + (rnd() - 0.5) * 10;
        const cy = q.y + j * cell * 0.86 + (rnd() - 0.5) * 10;
        const rr = cell * (0.33 + rnd() * 0.1);
        g.beginPath();
        for (let k = 0; k <= 9; k++) {
          const an = (k / 9) * TAU;
          const m = rr * (0.86 + 0.14 * Math.sin(k * 2.7 + i + j));
          if (k) g.lineTo(cx + Math.cos(an) * m, cy + Math.sin(an) * m);
          else g.moveTo(cx + Math.cos(an) * m, cy + Math.sin(an) * m);
        }
        g.closePath();
        g.fillStyle = ['#6b4a31', '#7d5a3d', '#57391f'][(i + j + 9) % 3]!;
        g.fill();
        g.strokeStyle = '#3c2818';
        g.lineWidth = 1.5;
        g.stroke();
      }
    for (let i = 0; i < 16; i++) {
      const nit = (i + Math.floor(i / 4)) % 2 === 0;
      const px = q.x + ((i % 4) + 0.28 + 0.44 * rnd()) * (q.w / 4);
      const py = q.y + (Math.floor(i / 4) + 0.25 + 0.5 * rnd()) * (q.h / 4);
      const active = v.hide || (nit ? o > 2 : o < AIR - 2);
      const k = active ? time : 0;
      rod(g, px + Math.sin(k * 1.3 + i) * 5, py + Math.cos(k * 1.1 + i * 2) * 4, f.narrow ? 11 : 14, i * 0.9 + Math.sin(k + i) * 0.25, nit ? orange : violet, active);
    }
    // Gasblasen bei Denitrifikation
    const m = v.hide ? 0 : Math.round(9 * denitrify(o) * 4 * Math.min(1, s.no / 30));
    for (let i = 0; i < m; i++) {
      const k = (i / 9 + time * 0.13) % 1;
      const px = q.x + (((i * 0.618) % 1) * 0.9 + 0.05) * q.w;
      g.beginPath();
      g.arc(px, q.y + (1 - k) * q.h, 6, 0, TAU);
      g.fillStyle = 'rgba(255,255,255,0.75)';
      g.fill();
      g.strokeStyle = violet;
      g.lineWidth = 1.5;
      g.stroke();
    }
  });
  slider(v, { x: a.x + 14, y: a.y + a.h - 46, w: a.w - 28, h: 40 }, { id: 'o', text: T(v, 'Sauerstoff in der Bodenluft', 'Oxygen in the soil air'), value: `${Math.round(o)} %`, min: 0, max: AIR, x: o, color: blue, set: (k) => set({ luft: Math.round(k) }) });

  card(v, b);
  const y1 = cardTitle(v, b, T(v, 'Stickstoff in kg je Hektar', 'Nitrogen in kg per hectare'), blue);
  const [x, w] = [b.x + 14, b.w - 28];
  const low = f.narrow ? 112 : 150;
  const z: Rect = { x, y: y1 + 20, w, h: b.y + b.h - low - y1 - 44 };
  const bars = [
    { name: T(v, 'Ammonium', 'ammonium'), value: s.nh, color: orange },
    { name: T(v, 'Nitrat', 'nitrate'), value: s.no, color: blue },
    { name: T(v, 'Gas in der Luft', 'gas in the air'), value: s.gas, color: violet },
  ];
  const bw = Math.min(86, w / 4.4);
  bars.forEach((k, i) => {
    const bx = x + (w * (i + 0.5)) / 3 - bw / 2;
    roundRect(g, bx, z.y, bw, z.h, 8);
    g.fillStyle = withAlpha(v.th.text, 0.07);
    g.fill();
    const h = clampTo(k.value / 100, 0, 1) * z.h;
    if (!v.hide && h > 1) {
      roundRect(g, bx, z.y + z.h - h, bw, h, Math.min(8, h / 2));
      g.fillStyle = k.color;
      g.fill();
    }
    label(v, v.hide ? '?' : num(k.value, v.lang, 0), bx + bw / 2, z.y - 11, { size: 15, weight: 700, align: 'center' });
    label(v, k.name, bx + bw / 2, z.y + z.h + 14, { size: fit(v, k.name, 13.5, w / 3 - 6, 600), weight: 600, align: 'center' });
  });
  let cy = b.y + b.h - low + 2;
  const wn = nitrify(o);
  const wd = denitrify(o);
  const tell = (px: number, py: number, color: string, text: string, on: boolean) => {
    rod(g, px + 12, py, 10, 0, color, on);
    label(v, text, px + 30, py, { size: fit(v, text, 14, w - 34, 600), weight: 600, color: on ? v.th.text : v.th.muted });
  };
  const rest = T(v, 'ruhen', 'rest');
  tell(x, cy + 8, orange, `${T(v, 'Ammonium zu Nitrat', 'ammonium to nitrate')}: ${v.hide ? '?' : wn > 0.01 ? T(v, 'mit Sauerstoff', 'with oxygen') : rest}`, v.hide || wn > 0.01);
  tell(x, cy + 32, violet, `${T(v, 'Nitrat zu Gas', 'nitrate to gas')}: ${v.hide ? '?' : wd > 0.01 ? T(v, 'ohne Sauerstoff', 'without oxygen') : rest}`, v.hide || wd > 0.01);
  cy += 50;
  const say = v.hide
    ? T(v, 'Welche Bakterien arbeiten hier? Was geschieht mit dem Nitrat?', 'Which bacteria work here? What happens to the nitrate?')
    : wd > wn
      ? T(v, 'Ohne Luft nutzen Bakterien Nitrat statt Sauerstoff. Den Pflanzen geht Stickstoff verloren.', 'Without air bacteria use nitrate instead of oxygen. Plants lose nitrogen.')
      : T(v, 'Mit Luft entsteht Nitrat, das Pflanzen gut aufnehmen. Regen kann es aber auswaschen.', 'With air nitrate forms, which plants take up well. But rain can wash it out.');
  paragraph(v, say, x, cy, w, { size: f.narrow ? 14 : 15, maxH: b.y + b.h - cy - 5 });
}

/* ---------- Klee und Gras ---------- */
function potName(v: PanelView, i: number): string {
  const p = POTS[i]!;
  const plant = p.clover ? T(v, 'Klee', 'Clover') : T(v, 'Gras', 'Grass');
  const extra = [p.bacteria ? T(v, 'Bakterien', 'bacteria') : '', p.fertiliser ? T(v, 'Dünger', 'fertiliser') : ''].filter(Boolean).join(' + ');
  return `${plant}, ${extra || T(v, 'ohne Zusatz', 'nothing added')}`;
}
export function drawPots(v: PanelView, r: Rect, t: number, sel: number, tip: string, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.62, 0.52);
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  card(v, a, green);
  const y = cardTitle(v, a, t === 0 ? T(v, 'Tippe an, welche Töpfe klein bleiben', 'Tap the pots that will stay small') : T(v, `Nach ${num(t, v.lang, 0)} Wochen`, `After ${num(t, v.lang, 0)} weeks`), green, t === 0 ? T(v, 'Welche bleiben klein?', 'Which stay small?') : undefined);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 54 - y };
  const done = t >= WEEKS;
  clipBox(v, q, () => {
    const c = g.createLinearGradient(0, q.y, 0, q.y + q.h);
    c.addColorStop(0, v.th.dark ? '#25384a' : '#eef6fb');
    c.addColorStop(1, v.th.dark ? '#1c2a38' : '#dfeaf0');
    g.fillStyle = c;
    g.fillRect(q.x, q.y, q.w, q.h);
    const cw = q.w / 4;
    const ch = q.h / 2;
    POTS.forEach((p, i) => {
      const cx = q.x + ((i % 4) + 0.5) * cw;
      const top = q.y + Math.floor(i / 4) * ch;
      const base = top + ch - 24;
      g.fillStyle = v.th.dark ? '#5b4636' : '#c7a47c';
      g.fillRect(q.x, base, q.w, 5);
      const ph = Math.min(ch * 0.3, cw * 0.5);
      const pw = ph * 1.25;
      const py = base - ph;
      const k = size(p, t);
      const room = py - top - 8;
      if (i === sel) {
        roundRect(g, cx - cw / 2 + 3, top + 3, cw - 6, ch - 4, 9);
        g.fillStyle = withAlpha(v.th.series[0]!, 0.16);
        g.fill();
        g.strokeStyle = v.th.series[0]!;
        g.lineWidth = 2;
        g.stroke();
      }
      pot(v, cx, py, pw, ph);
      const hungry = !fed(p) && t > 1;
      if (p.clover) {
        const s = Math.min(room, cw * 0.98) * k;
        g.save();
        if (hungry) g.filter = 'sepia(0.55) saturate(1.3) brightness(1.15)';
        photo(v, 'klee', { x: cx - s / 2, y: py - s + 3, w: s, h: s });
        g.restore();
      } else tuft(g, cx, py + 2, Math.min(room, cw * 1.1) * k, hungry ? '#b9b548' : '#4f9a3a', i + 3);
      const tags = [p.bacteria ? 'B' : '', p.fertiliser ? 'N' : ''].filter(Boolean);
      tags.forEach((x, j) => {
        const tx = cx + (j - (tags.length - 1) / 2) * 24;
        disc(g, tx, py + ph * 0.6, 10, x === 'B' ? '#ffd7a8' : '#cfe0ff');
        label(v, x, tx, py + ph * 0.6 + 0.5, { size: 12.5, weight: 750, align: 'center', color: '#2a2118' });
      });
      const small = tip.includes(String(i));
      if (small) {
        const ok = !fed(p);
        plate(v, { x: cx - cw * 0.44, y: base + 2, w: cw * 0.88, h: 20 }, `${done && !v.hide ? (ok ? '✓ ' : '✗ ') : ''}${T(v, 'klein', 'small')}`, done && !v.hide ? (ok ? green : red) : v.th.series[4]!, 12.5, true);
      }
      v.hit(`topf-${i}`, { x: cx - cw / 2, y: top, w: cw, h: ch }, potName(v, i));
    });
  });
  slider(v, { x: a.x + 14, y: a.y + a.h - 46, w: a.w - 28, h: 40 }, { id: 't', text: T(v, 'Zeit', 'Time'), value: t === 1 ? T(v, '1 Woche', '1 week') : `${num(t, v.lang, 0)} ${T(v, 'Wochen', 'weeks')}`, min: 0, max: WEEKS, x: t, color: green, set: (k) => set({ t: Math.round(k) }) });

  const p = POTS[sel]!;
  const nod = nodules(p);
  card(v, b);
  const name = potName(v, sel);
  const y1 = cardTitle(v, b, name, v.th.series[0]!);
  const [x, w] = [b.x + 14, b.w - 28];
  row(v, x, y1 + 8, w, '#f0a95a', T(v, 'B: Knöllchenbakterien', 'B: root nodule bacteria'), p.bacteria ? T(v, 'ja', 'yes') : T(v, 'nein', 'no'));
  row(v, x, y1 + 30, w, '#6f95e8', T(v, 'N: Dünger mit Nitrat', 'N: fertiliser with nitrate'), p.fertiliser ? T(v, 'ja', 'yes') : T(v, 'nein', 'no'));
  const low = f.narrow ? 72 : 132;
  const z: Rect = { x: b.x + 10, y: y1 + 48, w: b.w - 20, h: b.y + b.h - low - y1 - 52 };
  clipBox(v, z, () => {
    g.fillStyle = '#6a4a33';
    g.fillRect(z.x, z.y, z.w, z.h);
    const rnd = seededRandom(6);
    for (let i = 0; i < 60; i++) {
      g.beginPath();
      g.ellipse(z.x + rnd() * z.w, z.y + rnd() * z.h, 3 + rnd() * 7, 2 + rnd() * 5, rnd() * 3, 0, TAU);
      g.fillStyle = ['#553a26', '#82603f', '#9a7a57'][i % 3]!;
      g.fill();
    }
    const show = nod > 0 && t >= 2 && !v.hide;
    // gezeichnete Wurzel, Knöllchen sitzen daran
    const ry = z.y + z.h * 0.46;
    const root = (k: number) => ry + Math.sin(k * 5) * z.h * 0.06;
    g.strokeStyle = '#ead9b3';
    g.lineCap = 'round';
    for (const [lw, off] of [
      [z.h * 0.1, 0],
      [z.h * 0.035, 1],
      [z.h * 0.03, 2],
    ] as const) {
      g.lineWidth = lw;
      g.beginPath();
      for (let k = 0; k <= 30; k++) {
        const u = k / 30;
        const px = off ? z.x + z.w * (0.2 + off * 0.2 + u * 0.28) : z.x + u * z.w;
        const py = off ? root(0.2 + off * 0.2) + (off === 1 ? 1 : -1) * u * z.h * 0.42 : root(u);
        if (k) g.lineTo(px, py);
        else g.moveTo(px, py);
      }
      g.stroke();
    }
    if (show) {
      const n = nod === 1 ? 7 : 2;
      const grow = clampTo((t - 1) / 4, 0.3, 1);
      const s = z.h * 0.12 * grow;
      for (let i = 0; i < n; i++) {
        const u = nod === 1 ? 0.1 + i * 0.13 : 0.3 + i * 0.35;
        const nx = z.x + u * z.w;
        const ny = root(u) + (i % 2 ? 1 : -1) * (z.h * 0.05 + s * 0.8);
        const c = g.createRadialGradient(nx - s * 0.3, ny - s * 0.3, s * 0.1, nx, ny, s);
        c.addColorStop(0, '#f6cdbb');
        c.addColorStop(1, '#c9796a');
        disc(g, nx, ny, s, '#c9796a');
        g.beginPath();
        g.arc(nx, ny, s, 0, TAU);
        g.fillStyle = c;
        g.fill();
        for (let k = 0; k < 3; k++) rod(g, nx + Math.cos(k * 2.1) * s * 0.4, ny + Math.sin(k * 2.1) * s * 0.4, s * 0.24, k, '#e8912d', true);
      }
      plate(v, { x: z.x + 8, y: z.y + 8, w: Math.min(150, z.w * 0.46), h: 24 }, T(v, 'Zucker hinein', 'sugar in'), green, 13, true);
      plate(v, { x: z.x + z.w - 8 - Math.min(170, z.w * 0.48), y: z.y + z.h - 32, w: Math.min(170, z.w * 0.48), h: 24 }, T(v, 'Ammonium heraus', 'ammonium out'), v.th.series[3]!, 13, true);
    }
  });
  const ty = b.y + b.h - low + 2;
  const right = POTS.filter((k, i) => !fed(k) === tip.includes(String(i))).length;
  const say = v.hide
    ? T(v, 'Woher bekommt diese Pflanze ihren Stickstoff?', 'Where does this plant get its nitrogen from?')
    : t === 0
      ? T(v, 'Alle Töpfe stehen in Luft mit 78 % Stickstoff. Die Erde enthält kaum Nitrat.', 'All pots stand in air with 78% nitrogen. The soil contains hardly any nitrate.')
      : !fed(p)
        ? T(v, 'Stickstoffmangel: Die Pflanze bleibt klein und gelblich, mitten in Stickstoffluft.', 'Nitrogen shortage: the plant stays small and yellowish in the middle of nitrogen air.')
        : nod === 1
          ? T(v, 'Partnerschaft: Die Bakterien im Knöllchen bekommen Zucker und liefern Ammonium.', 'Partnership: the bacteria in the nodule get sugar and deliver ammonium.')
          : nod > 0
            ? T(v, 'Der Dünger reicht. Klee bildet dann nur wenige Knöllchen.', 'The fertiliser is enough. Then clover forms only a few nodules.')
            : T(v, 'Der Dünger liefert Nitrat über die Wurzel.', 'The fertiliser supplies nitrate through the root.');
  const h = paragraph(v, say, x, ty, w, { size: f.narrow ? 14 : 15, maxH: f.narrow ? 44 : 84 });
  if (done && tip && !v.hide) label(v, T(v, `${right} von 8 richtig vorhergesagt`, `${right} of 8 predicted correctly`), x, ty + h + 12, { size: 14, weight: 700, color: right === 8 ? green : v.th.series[4]! });
}

/* ---------- Acker über Jahre ---------- */
function field(v: PanelView, r: Rect, crop: Crop, share: number, seed: number): void {
  const g = v.g;
  soil(v, r, r.y + r.h * 0.52);
  const rnd = seededRandom(seed);
  for (let rowN = 0; rowN < 3; rowN++) {
    const h = r.h * (0.42 + rowN * 0.1) * (0.45 + 0.55 * share) * (crop === 'k' ? 0.62 : 1);
    const base = r.y + r.h * (0.62 + rowN * 0.17);
    const step = h * (crop === 'w' ? 0.38 : crop === 'm' ? 0.5 : 0.72);
    for (let x = r.x - step * (rowN % 2 ? 0.5 : 0); x < r.x + r.w; x += step) {
      const w = h * (crop === 'w' ? 0.5 : crop === 'm' ? 0.75 : 1);
      photo(v, CROP_PIC[crop], { x: x + (rnd() - 0.5) * 4, y: base - h, w, h });
    }
  }
}
export function drawFields(v: PanelView, r: Rect, text: string, dose: number, cover: boolean, rain: number, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.49);
  const green = v.th.series[2]!;
  const red = v.th.series[1]!;
  const blue = v.th.series[0]!;
  const orange = v.th.series[3]!;
  const crops = rotation(text);
  const years = crops.map((c) => year(c, dose, cover));
  const leach = years.reduce((s, k) => s + k.leach, 0) / 4;
  const no3 = nitrate(leach, rain);
  const bad = no3 > LIMIT;
  card(v, a, green);
  const y = cardTitle(v, a, T(v, 'Vier Jahre auf einem Feld', 'Four years on one field'), green);
  const q: Rect = { x: a.x + 8, y, w: a.w - 16, h: a.y + a.h - 100 - y };
  const [cw, ch] = [(q.w - 8) / 2, (q.h - 8) / 2];
  crops.forEach((c, i) => {
    const z: Rect = { x: q.x + (i % 2) * (cw + 8), y: q.y + Math.floor(i / 2) * (ch + 8), w: cw, h: ch };
    const top = { w: 160, m: 180, k: 80 }[c];
    const share = years[i]!.harvest / top;
    clipBox(v, z, () => field(v, z, c, share, i + 2), 9);
    plate(v, { x: z.x + 6, y: z.y + 6, w: Math.min(z.w - 12, f.narrow ? 76 : 118), h: f.narrow ? 20 : 24 }, `${f.narrow ? '' : T(v, 'Jahr ', 'Year ')}${i + 1}: ${loc(v, CROP_NAMES[c])}`, green, f.narrow ? 12 : 13);
    v.hit(`feld-${i}`, z, `${T(v, 'Jahr', 'Year')} ${i + 1}: ${loc(v, CROP_NAMES[c])}`);
  });
  const sx = a.x + 14;
  const sw = a.w - 28;
  const sy = a.y + a.h - 92;
  slider(v, { x: sx, y: sy, w: sw, h: 40 }, { id: 'd', text: T(v, 'Dünger je Jahr, nicht auf Klee', 'Fertiliser per year, not on clover'), value: `${dose} kg`, min: 0, max: 250, x: dose, color: orange, set: (k) => set({ d: Math.round(k / 10) * 10 }) });
  slider(v, { x: sx, y: sy + 44, w: sw, h: 40 }, { id: 'regen', text: T(v, 'Sickerwasser im Jahr', 'Seepage per year'), value: `${rain} mm`, min: 100, max: 400, x: rain, color: blue, set: (k) => set({ regen: Math.round(k / 50) * 50 }) });

  card(v, b, v.hide ? undefined : bad ? red : green);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Wie viel Nitrat im Sickerwasser?', 'How much nitrate in the seepage?') : T(v, `Sickerwasser: ${num(no3, v.lang, 0)} mg Nitrat je L`, `Seepage: ${num(no3, v.lang, 0)} mg nitrate per L`), v.hide ? blue : bad ? red : green, v.hide ? T(v, 'Wie viel Nitrat?', 'How much nitrate?') : T(v, `${num(no3, v.lang, 0)} mg Nitrat je Liter`, `${num(no3, v.lang, 0)} mg nitrate per litre`));
  const [x, w] = [b.x + 14, b.w - 28];
  // Messstreifen mit Grenzwert
  const gy = y1 + 18;
  const k = (m: number) => x + clampTo(m / 150, 0, 1) * w;
  roundRect(g, x, gy, w, 14, 7);
  g.fillStyle = withAlpha(v.th.text, 0.09);
  g.fill();
  if (!v.hide) {
    roundRect(g, x, gy, Math.max(7, k(no3) - x), 14, 7);
    g.fillStyle = bad ? red : green;
    g.fill();
  }
  g.fillStyle = v.th.text;
  g.fillRect(k(LIMIT) - 1, gy - 6, 2.5, 26);
  label(v, T(v, 'Grenzwert Trinkwasser 50', 'drinking water limit 50'), k(LIMIT) + 7, gy - 8, { size: 12.5, color: v.th.muted });
  // Bilanz je Jahr
  const ty = gy + 34;
  const low = f.narrow ? 88 : 128;
  const bh = b.y + b.h - low - ty - 22;
  const bw = w / 4;
  const max = 275;
  const H = (m: number) => (m / max) * bh;
  const base = ty + bh;
  years.forEach((n, i) => {
    const bx = x + i * bw;
    const one = (px: number, parts: readonly (readonly [number, string])[]) => {
      let py = base;
      for (const [m, c] of parts) {
        if (m < 0.5) continue;
        g.fillStyle = c;
        g.fillRect(px, py - H(m), bw * 0.34, H(m) - 1);
        py -= H(m);
      }
    };
    one(bx + bw * 0.1, [
      [n.fertiliser, orange],
      [n.fix, '#c9796a'],
      [10, v.th.muted],
    ]);
    if (v.hide) label(v, '?', bx + bw * 0.67, base - 20, { size: 18, weight: 700, align: 'center' });
    else
      one(bx + bw * 0.5, [
        [n.harvest, green],
        [n.cover, v.th.series[4]!],
        [n.leach, red],
      ]);
    label(v, loc(v, CROP_NAMES[n.crop]), bx + bw * 0.47, base + 13, { size: 13, align: 'center' });
  });
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(x, base);
  g.lineTo(x + w, base);
  g.stroke();
  // Legende in zwei Zeilen: links Zufuhr, rechts Verbleib
  const ly = base + 32;
  const keys: readonly (readonly [string, string])[] = [
    [orange, T(v, 'Dünger', 'fertiliser')],
    ['#c9796a', T(v, 'Knöllchen', 'nodules')],
    [green, T(v, 'Ernte', 'harvest')],
    [v.th.series[4]!, T(v, 'Zwischenfrucht', 'cover crop')],
    [red, T(v, 'ausgewaschen', 'leached')],
    [v.th.muted, T(v, 'aus der Luft', 'from the air')],
  ];
  keys.forEach(([c, name], i) => {
    const kx = x + (i % 3) * (w / 3);
    const ky = ly + Math.floor(i / 3) * 18;
    disc(g, kx + 5, ky, 5, c);
    label(v, name, kx + 14, ky, { size: fit(v, name, 12.5, w / 3 - 18) });
  });
  const cy = ly + 32;
  const chips = [{ id: 'zw-1', name: L('Zwischenfrucht im Winter', 'Cover crop in winter'), on: cover, color: v.th.series[4]! }];
  const end = cy + chipRow(v, x, cy, w, chips, 1) + 8;
  if (b.y + b.h - end < 20) return;
  const poor = years.some((n) => n.crop !== 'k' && n.harvest < 0.75 * { w: 160, m: 180, k: 80 }[n.crop]);
  const say = v.hide
    ? T(v, 'Rechne aus, was übrig bleibt.', 'Work out what is left over.')
    : bad
      ? T(v, 'Mehr Stickstoff, als die Pflanzen aufnehmen. Der Rest wird ausgewaschen.', 'More nitrogen than the plants take up. The rest is washed out.')
      : poor
        ? T(v, 'Wenig Nitrat im Wasser, aber auch eine kleine Ernte.', 'Little nitrate in the water, but also a small harvest.')
        : T(v, 'Gute Ernte, und das Wasser bleibt unter dem Grenzwert.', 'Good harvest, and the water stays below the limit.');
  paragraph(v, say, x, end, w, { size: 15, maxH: b.y + b.h - end - 4 });
}

/* ---------- Die ganze Erde ---------- */
export function drawWorld(v: PanelView, r: Rect, on: string, tip: number, open: boolean, set: Set): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.55);
  const green = v.th.series[2]!;
  const red = v.th.series[3]!;
  const show = open && !v.hide;
  card(v, a, green);
  const y = cardTitle(v, a, T(v, 'Wer bindet Stickstoff aus der Luft?', 'What fixes nitrogen from the air?'), green, T(v, 'Wer bindet Stickstoff?', 'What fixes nitrogen?'));
  const q: Rect = { x: a.x + 10, y, w: a.w - 20, h: a.y + a.h - 10 - y };
  const rh = (q.h - 4 * 6) / 5;
  SOURCES.forEach((s, i) => {
    const z: Rect = { x: q.x, y: q.y + i * (rh + 6), w: q.w, h: rh };
    const act = isOn(on, i);
    const color = s.human ? red : green;
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = withAlpha(color, act ? 0.13 : 0.04);
    g.fill();
    g.strokeStyle = withAlpha(color, act ? 0.6 : 0.2);
    g.lineWidth = 1.4;
    g.stroke();
    g.save();
    g.globalAlpha = act ? 1 : 0.3;
    const pw = Math.min(rh * 1.35, 96);
    const pic = SOURCE[s.id].pic;
    const pr: Rect = { x: z.x + 5, y: z.y + 5, w: pw, h: z.h - 10 };
    if (pic === 'meer' || pic === 'blitzeinschlag') cover(v, pic, pr, 7);
    else photo(v, pic, pr);
    const tx = z.x + pw + 16;
    const tw = z.x + z.w - tx - 12;
    const name = loc(v, SOURCE[s.id].name);
    const value = show ? `${s.amount}` : '?';
    label(v, name, tx, z.y + z.h * 0.32, { size: fit(v, name, 15, tw - 50, 650), weight: 650 });
    label(v, value, z.x + z.w - 12, z.y + z.h * 0.32, { size: 17, weight: 750, align: 'right' });
    const by = z.y + z.h * 0.62;
    const bh = Math.min(13, z.h * 0.22);
    roundRect(g, tx, by, tw, bh, bh / 2);
    g.fillStyle = withAlpha(v.th.text, 0.08);
    g.fill();
    if (show) {
      roundRect(g, tx, by, Math.max(bh, (tw * s.amount) / 140), bh, bh / 2);
      g.fillStyle = color;
      g.fill();
    }
    g.restore();
    v.hit(`quelle-${i}`, z, name);
  });

  card(v, b);
  const sum = total(on);
  const man = total(on, true);
  const share = sum ? (100 * man) / sum : 0;
  const y1 = cardTitle(v, b, show ? T(v, `Zusammen ${sum} Mio. t im Jahr`, `Together ${sum} million t a year`) : T(v, 'Wie groß ist der Anteil des Menschen?', 'How large is the human share?'), red, show ? undefined : T(v, 'Anteil des Menschen?', 'Human share?'));
  const [x, w] = [b.x + 14, b.w - 28];
  const low = f.narrow ? 112 : 170;
  const room = b.y + b.h - low - y1;
  // zwei Säulen: Natur und Mensch
  const bw = Math.min(110, w * 0.3);
  const cols = [
    { name: T(v, 'Natur', 'nature'), ids: [0, 1, 2], color: green, x: x + w * 0.27 },
    { name: T(v, 'Mensch', 'humans'), ids: [3, 4], color: red, x: x + w * 0.73 },
  ];
  const h0 = room - 44;
  const base = y1 + 22 + h0;
  for (const c of cols) {
    let py = base;
    let t = 0;
    for (const i of c.ids) {
      if (!isOn(on, i)) continue;
      const h = (SOURCES[i]!.amount / 210) * h0;
      t += SOURCES[i]!.amount;
      if (show) {
        g.fillStyle = withAlpha(c.color, 0.9 - 0.22 * (i % 3));
        g.fillRect(c.x - bw / 2, py - h, bw, h - 1.5);
      }
      py -= h;
    }
    if (!show) {
      g.strokeStyle = withAlpha(c.color, 0.6);
      g.setLineDash([6, 5]);
      g.lineWidth = 2;
      g.strokeRect(c.x - bw / 2, base - h0 * 0.5, bw, h0 * 0.5);
      g.setLineDash([]);
    }
    label(v, show ? String(t) : '?', c.x, show ? py - 12 : base - h0 * 0.25, { size: 17, weight: 750, align: 'center' });
    label(v, c.name, c.x, base + 14, { size: 14, weight: 600, align: 'center' });
  }
  const sy = b.y + b.h - low + 2;
  slider(v, { x, y: sy, w, h: 40 }, { id: 'tipp', text: T(v, 'Dein Tipp: vom Menschen', 'Your guess: from humans'), value: `${tip} %`, min: 0, max: 100, x: tip, color: v.th.series[4]!, set: (k) => set({ tipp: Math.round(k / 5) * 5 }) });
  const say = show
    ? T(v, `${Math.round(share)} % kommen vom Menschen. ${Math.abs(tip - share) <= 7 ? 'Gut geschätzt!' : tip < share ? 'Mehr, als du getippt hast.' : 'Weniger, als du getippt hast.'} Ohne Dünger wären die Ernten viel kleiner, der Überschuss belastet aber Wasser und Luft.`, `${Math.round(share)}% come from humans. ${Math.abs(tip - share) <= 7 ? 'Good guess!' : tip < share ? 'More than you guessed.' : 'Less than you guessed.'} Without fertiliser harvests would be much smaller, but the surplus pollutes water and air.`)
    : T(v, 'Stelle deinen Tipp ein und decke dann auf. Gemeint ist Stickstoff, den Lebewesen danach nutzen können.', 'Set your guess, then reveal. This is nitrogen that living things can use afterwards.');
  paragraph(v, say, x, sy + 48, w, { size: f.narrow ? 14 : 15, maxH: b.y + b.h - sy - 52 });
}

/* ---------- Aufgabenbilder ---------- */
export type TaskFigure = { pics?: readonly string[]; way?: string; root?: boolean };
/** ein Weg als zwei Stationen mit Pfeil */
function pair(v: PanelView, r: Rect, id: string): void {
  const w = WAYS.find((x) => x.id === id)!;
  const R = Math.min(r.h * 0.26, r.w * 0.14);
  const cy = r.y + r.h * 0.44;
  const [x1, x2] = [r.x + r.w * 0.24, r.x + r.w * 0.76];
  arc(v, x1, cy, x2, cy, -R * 0.3, v.th.series[3]!, 4, R + 8);
  for (const [p, x] of [
    [w.from, x1],
    [w.to, x2],
  ] as const) {
    disc(v.g, x, cy, R, withAlpha(v.th.series[0]!, 0.16));
    const pic = PIC[p];
    if (pic === 'algenbluete') {
      v.g.save();
      v.g.beginPath();
      v.g.arc(x, cy, R, 0, TAU);
      v.g.clip();
      cover(v, pic, { x: x - R, y: cy - R, w: 2 * R, h: 2 * R }, 0);
      v.g.restore();
    } else if (pic) photo(v, pic, { x: x - R * 0.8, y: cy - R * 0.8, w: R * 1.6, h: R * 1.6 });
    else label(v, p === 'luft' ? 'N₂' : p === 'ammonium' ? 'NH₄⁺' : 'NO₃⁻', x, cy, { size: R * 0.62, weight: 750, align: 'center', color: v.th.series[0]! });
    label(v, loc(v, PLACE[p].name), x, cy + R + 16, { size: 14, weight: 600, align: 'center' });
  }
}
export function drawTaskPic(v: PanelView, r: Rect, f: TaskFigure): void {
  if (f.way) pair(v, r, f.way);
  else if (f.root) {
    // nur der Wurzelteil des Fotos
    const img = v.image('wurzelknoellchen');
    if (!img) return;
    const sh = img.height * 0.5;
    const k = Math.min((r.w - 16) / (img.width * 0.8), (r.h - 12) / sh);
    v.g.drawImage(img, img.width * 0.1, img.height - sh, img.width * 0.8, sh, r.x + (r.w - img.width * 0.8 * k) / 2, r.y + (r.h - sh * k) / 2, img.width * 0.8 * k, sh * k);
  } else photoRow(v, r, f.pics ?? []);
}
