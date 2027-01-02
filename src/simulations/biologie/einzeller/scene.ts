/** Ansichten: Heuaufguss, Pantoffeltierchen, Amöbe, Zellverbände, Oberfläche, Ebenen. */
import { roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chipRow, curve, fit, frame, handle, label, legend, lineIcon, loc, paragraph, photo, plate, row, sortAnswer, split, type PanelView } from '../../../sim-core/bio';
import { alga, AMOEBA_FILL, AMOEBA_RIM, amoeba, blob, diatom, euglena, foot, granules, heart, heartCell, leafCell, line, oval, paramecium } from './draw';
import { beatTime, centred, COLONIES, COLONY, CREATURES, digest, DROP, EDGE_MAX, EXAMPLES, FIELD, KEY, LENGTH, LEVELS5, phaseOf, PHASES, present, ratio, reach, rightSteps, SHUFFLED, STONE, surface, swim, SWIMMERS, track, volume, wrapAround, type Colony, type Example, type Level5 } from './model';
import { ALONE_TEXT, COLONY_NAMES, COLONY_TEXT, CREATURE_NAMES, CREATURE_TEXT, EXAMPLE_NAMES, LEVEL_NAMES, LEVEL_TEXT, PART_NAMES, PHASE_NAMES, PHASE_TEXT } from './names';

const clampTo = (x: number, lo: number, hi: number): number => Math.min(hi, Math.max(lo, x));
const WATER = '#e9edf0';

/* ---------- Tropfen Heuaufguss ---------- */
export function drawDrop(v: PanelView, r: Rect, x: number, y: number, day: number, state: string, o: { target: (i: number | null) => void; pan: (dx: number, dy: number, first: boolean) => void; jump: (x: number, y: number) => void }): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.56);
  const t = v.still ? 0 : v.time;
  const idx = centred(x, y, day, t);
  o.target(idx);
  const there = SWIMMERS.filter((s) => present(s, day)).length;
  const named = SWIMMERS.filter((s, i) => present(s, day) && sortAnswer(state, i) !== null).length;
  const right = SWIMMERS.filter((s, i) => present(s, day) && sortAnswer(state, i) === KEY[s.kind]).length;
  card(v, a, v.th.series[0]!);
  const y0 = cardTitle(v, a, T(v, 'Blick durch das Mikroskop', 'View through the microscope'), v.th.series[0]!, T(v, 'Im Mikroskop', 'In the microscope'));
  const th = f.narrow ? 50 : 62;
  const rad = Math.min((a.w - 24) / 2, (a.y + a.h - th - y0 - 6) / 2);
  const cx = a.x + a.w / 2;
  const cy = y0 + rad;
  const k = (2 * rad) / FIELD;
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.clip();
  g.fillStyle = WATER;
  g.fillRect(cx - rad, cy - rad, 2 * rad, 2 * rad);
  // Halme und Bakterien liegen fest im Tropfen und wandern beim Schieben mit
  const q = seededRandom(5);
  for (let i = 0; i < 22; i++) {
    const hx = cx + (q() * DROP.w - x) * k;
    const hy = cy + (q() * DROP.h - y) * k;
    const w = q() * 3.1;
    const l = 300 * k;
    line(g, [[hx - Math.cos(w) * l, hy - Math.sin(w) * l], [hx + Math.cos(w) * l, hy + Math.sin(w) * l]], withAlpha('#c9a95e', 0.55), 16 * k);
    line(g, [[hx - Math.cos(w) * l, hy - Math.sin(w) * l], [hx + Math.cos(w) * l, hy + Math.sin(w) * l]], withAlpha('#a58340', 0.5), 2);
  }
  for (let i = 0; i < 620; i++) {
    const bx = cx + (q() * DROP.w - x + Math.sin(t * 1.3 + i) * 5) * k;
    const by = cy + (q() * DROP.h - y + Math.cos(t * 1.1 + i * 2) * 5) * k;
    if (Math.hypot(bx - cx, by - cy) < rad) oval(g, bx, by, 2.1, 1.1, '#6d7480', i);
  }
  SWIMMERS.forEach((s, i) => {
    if (!present(s, day)) return;
    const p = swim(s, t);
    const px = cx + (p.x - x) * k;
    const py = cy + (p.y - y) * k;
    const len = LENGTH[s.kind] * k;
    if (Math.hypot(px - cx, py - cy) > rad + len) return;
    if (s.kind === 'pantoffeltierchen') paramecium(g, px, py, len, p.a, t, { fill: (t / 10) % 1 });
    else if (s.kind === 'amoebe') amoeba(g, px, py, len, t, i);
    else if (s.kind === 'euglena') euglena(g, px, py, len, p.a, t);
    else {
      diatom(g, px, py, len, p.a, false);
      diatom(g, px + 90 * k, py + 70 * k, len * 0.9, 0, true);
    }
  });
  if (idx !== null) {
    const p = swim(SWIMMERS[idx]!, t);
    g.strokeStyle = '#2f6fd0';
    g.lineWidth = 2.5;
    g.setLineDash([7, 5]);
    g.beginPath();
    g.arc(cx + (p.x - x) * k, cy + (p.y - y) * k, Math.max(26, LENGTH[SWIMMERS[idx]!.kind] * k * 0.62), 0, Math.PI * 2);
    g.stroke();
    g.setLineDash([]);
  }
  // Maßstab
  const bar = 100 * k;
  line(g, [[cx - bar / 2, cy + rad * 0.84], [cx + bar / 2, cy + rad * 0.84]], '#1c2733', 3);
  g.restore();
  g.strokeStyle = v.th.dark ? '#46566b' : '#26303c';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.stroke();
  label(v, '100 µm', cx, cy + rad * 0.84 - 11, { size: 13, weight: 650, align: 'center', color: '#1c2733' });
  v.grab('sehfeld', { x: cx - rad, y: cy - rad, w: 2 * rad, h: 2 * rad }, (px, py) => o.pan(px / k, py / k, false), () => o.pan(0, 0, true));
  const got = idx === null ? null : sortAnswer(state, idx);
  const kind = idx === null ? null : SWIMMERS[idx]!.kind;
  const ok = kind !== null && got === KEY[kind];
  const text =
    there === 0
      ? v.hide
        ? T(v, 'Nur winzige Punkte sind zu sehen. Was ist das? Warum fehlen die anderen noch?', 'Only tiny dots can be seen. What are they? Why are the others still missing?')
        : T(v, 'Nur winzige Punkte: Bakterien. Sie vermehren sich zuerst und sind später das Futter für andere.', 'Only tiny dots: bacteria. They multiply first and later become food for others.')
      : kind === null
        ? T(v, 'Schiebe den Tropfen, bis ein Lebewesen in der Mitte liegt.', 'Move the drop until a living thing is in the middle.')
        : got === null
          ? T(v, 'Was ist das? Tippe auf die passende Karte.', 'What is it? Tap the matching card.')
          : v.hide
            ? T(v, 'Antwort gemerkt. Suche das nächste Lebewesen.', 'Answer saved. Look for the next living thing.')
            : ok
              ? `${loc(v, CREATURE_NAMES[kind])}: ${loc(v, CREATURE_TEXT[kind])}`
              : T(v, 'Das passt nicht. Achte auf Form, Farbe und Bewegung.', 'That does not fit. Look at shape, colour and movement.');
  paragraph(v, text, a.x + 14, a.y + a.h - th + 4, a.w - 28, { size: 15, maxH: th - 8, color: !v.hide && got !== null && !ok ? v.th.series[1]! : v.th.text });

  card(v, b, v.th.series[2]!);
  const y1 = cardTitle(v, b, there === 0 ? T(v, 'Vier Einzeller zum Suchen', 'Four protozoa to look for') : v.hide ? T(v, `${named} von ${there} benannt`, `${named} of ${there} named`) : T(v, `${right} von ${there} bestimmt`, `${right} of ${there} identified`), v.th.series[2]!);
  const nc = 2;
  const pad = 12;
  const gap = 7;
  const w = (b.w - 2 * pad - (nc - 1) * gap) / nc;
  const rest = b.y + b.h - 12 - y1;
  const h = f.narrow ? rest * 0.25 : rest * 0.3;
  CREATURES.forEach((c, i) => {
    const z: Rect = { x: b.x + pad + (i % nc) * (w + gap), y: y1 + Math.floor(i / nc) * (h + gap), w, h };
    const on = got === KEY[c];
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = withAlpha(v.th.series[0]!, on ? 0.2 : 0.05);
    g.fill();
    g.strokeStyle = on ? v.th.series[0]! : withAlpha(v.th.text, 0.2);
    g.lineWidth = on ? 2.5 : 1.2;
    g.stroke();
    const n = loc(v, CREATURE_NAMES[c]);
    if (f.narrow) {
      // flache Karte: Foto links, Name rechts
      photo(v, c, { x: z.x + 3, y: z.y + 4, w: 48, h: z.h - 8 });
      label(v, n, z.x + 54, z.y + z.h / 2, { size: fit(v, n, 13.5, z.w - 58, 650), weight: 650 });
    } else {
      photo(v, c, { x: z.x + 5, y: z.y + 5, w: z.w - 10, h: z.h - 27 });
      label(v, n, z.x + z.w / 2, z.y + z.h - 11, { size: fit(v, n, 13.5, z.w - 6, 650), weight: 650, align: 'center' });
    }
    v.hit(`art-${KEY[c]}`, z, n);
  });
  // Übersicht über den ganzen Tropfen
  const my = y1 + Math.ceil(4 / nc) * (h + gap) + 6;
  const mh = b.y + b.h - 12 - my - 18;
  const s = Math.min((b.w - 2 * pad) / DROP.w, mh / DROP.h);
  const m: Rect = { x: b.x + (b.w - DROP.w * s) / 2, y: my + 18, w: DROP.w * s, h: DROP.h * s };
  label(v, T(v, 'Der ganze Tropfen', 'The whole drop'), m.x, my + 7, { size: 13, color: v.th.muted });
  roundRect(g, m.x, m.y, m.w, m.h, Math.min(m.h * 0.3, 30));
  g.fillStyle = v.th.dark ? '#24415a' : '#d5e9f5';
  g.fill();
  SWIMMERS.forEach((c, i) => {
    const ans = sortAnswer(state, i);
    if (ans === null || !present(c, day)) return;
    oval(g, m.x + c.x * s, m.y + c.y * s, 5, 5, v.hide ? v.th.muted : ans === KEY[c.kind] ? v.th.series[2]! : v.th.series[1]!);
  });
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(m.x + x * s, m.y + y * s, (FIELD / 2) * s, 0, Math.PI * 2);
  g.stroke();
  v.grab('karte', m, (px, py) => o.jump((px - m.x) / s, (py - m.y) / s));
}

/* ---------- Pantoffeltierchen ---------- */
export function drawSlipper(v: PanelView, r: Rect, salt: number, stone: boolean, beat: number, set: (salt: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.58);
  const t = v.still ? 3.4 : v.time;
  const now = track(t, stone);
  card(v, a, v.th.series[0]!);
  const y0 = cardTitle(v, a, !stone ? T(v, 'Freie Bahn: Es schwimmt vorwärts', 'Clear path: it swims forwards') : now.act === 'zurueck' ? T(v, 'Anstoß: Die Wimpern schlagen rückwärts', 'Bump: the cilia beat backwards') : now.act === 'drehen' ? T(v, 'Es dreht sich ein Stück', 'It turns a little') : T(v, 'Es schwimmt vorwärts', 'It swims forwards'), v.th.series[0]!, now.act === 'zurueck' ? T(v, 'Anstoß: rückwärts', 'Bump: backwards') : T(v, 'Vorwärts schwimmen', 'Swimming forwards'));
  const ah = a.h * (f.narrow ? 0.3 : 0.32);
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: ah };
  const u: Rect = { x: z.x, y: z.y + ah + 8, w: z.w, h: a.y + a.h - 12 - (z.y + ah + 8) };
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  g.fillStyle = v.th.dark ? '#2c4a60' : '#d9ebf4';
  g.fillRect(z.x, z.y, z.w, z.h);
  if (stone) {
    const sx = z.x + z.w * STONE + z.h * 0.1;
    oval(g, sx, z.y + z.h * 0.62, z.h * 0.24, z.h * 0.3, '#8b8f94');
    oval(g, sx - z.h * 0.06, z.y + z.h * 0.55, z.h * 0.13, z.h * 0.14, '#a9adb1');
  }
  paramecium(g, z.x + now.x * z.w, z.y + now.y * z.h, Math.min(z.w * 0.3, z.h * 1.05), now.a, t, { fill: beat % 1, back: now.act === 'zurueck' });
  g.restore();
  // große Zelle mit Beschriftung
  g.save();
  roundRect(g, u.x, u.y, u.w, u.h, 10);
  g.fillStyle = WATER;
  g.fill();
  g.restore();
  const len = Math.min(u.w * 0.74, u.h * 1.5);
  const cx = u.x + u.w / 2;
  const cy = u.y + u.h * 0.5;
  paramecium(g, cx, cy, len, 0, t, { fill: beat % 1 });
  const dark = '#1c2733';
  const tag = (de: string, en: string, tx: number, ty: number, px: number, py: number): void => {
    line(g, [[tx, ty + (ty < cy ? 9 : -9)], [cx + px * len, cy + py * len]], withAlpha(dark, 0.75), 1.3);
    label(v, T(v, de, en), tx, ty, { size: f.narrow ? 12.5 : 14, weight: 600, align: 'center', color: dark });
  };
  const ty1 = u.y + 14;
  const ty2 = u.y + u.h - 14;
  tag('Großkern', 'macronucleus', cx - len * 0.12, ty1, -0.07, -0.05);
  tag('Wimpern', 'cilia', cx - len * 0.42, ty1, -0.3, -0.19);
  tag('pulsierende Vakuole', 'contractile vacuole', f.narrow ? u.x + u.w - (v.lang === 'de' ? 74 : 72) : cx + len * 0.3, ty1, 0.33, -0.05);
  tag('Nahrungsbläschen', 'food vacuoles', cx - len * 0.25, ty2, -0.2, 0.08);
  tag('Mundfeld', 'mouth groove', cx + len * 0.25, ty2, 0.15, 0.1);

  const c = v.th.series[1]!;
  const every = beatTime(salt);
  const ax = chart(v, b, { title: v.hide ? T(v, 'Pulsierende Vakuole', 'Contractile vacuole') : every === null ? T(v, 'Die Vakuole steht still', 'The vacuole stands still') : T(v, `Alle ${v.fmt.num(every, every < 20 ? 1 : 0)} s eine Entleerung`, `Empties every ${v.fmt.num(every, every < 20 ? 1 : 0)} s`), short: v.hide ? T(v, 'Vakuole', 'Vacuole') : every === null ? T(v, 'Stillstand', 'Standstill') : T(v, `Alle ${v.fmt.num(every, 0)} s`, `Every ${v.fmt.num(every, 0)} s`), accent: c, x1: 100, y1: 60, xTicks: [0, 20, 40, 60, 80, 100], yTicks: [0, 10, 20, 30, 40, 50, 60], xLabel: '', yLabel: T(v, 'Sekunden zwischen zwei Entleerungen', 'seconds between two emptyings'), extraBottom: f.narrow ? 0 : 84 });
  label(v, T(v, 'Salz außen (% der Zelle)', 'salt outside (% of the cell)'), ax.right, ax.bottom + 30, { size: 12.5, align: 'right', color: v.th.muted });
  if (!v.hide) curve(v, ax, 83.3, (x) => beatTime(x) ?? 60, c, { width: 3 });
  handle(v, ax, salt, v.hide || every === null || every > 60 ? null : every, c);
  v.grab('salz', { x: ax.left - 12, y: ax.top, w: ax.right - ax.left + 24, h: ax.bottom - ax.top + 26 }, (x) => set(Math.round(clampTo(ax.invX(x), 0, 100))));
  if (!f.narrow) paragraph(v, v.hide ? T(v, 'Wie ändert sich der Takt, wenn außen mehr Salz gelöst ist? Begründe.', 'How does the rhythm change when more salt is dissolved outside? Give reasons.') : salt >= 100 ? T(v, 'Außen ist so viel gelöst wie innen. Es strömt kein Wasser mehr ein.', 'As much is dissolved outside as inside. No more water flows in.') : T(v, 'In Süßwasser strömt ständig Wasser in die Zelle. Die Vakuole pumpt es hinaus. Je mehr Salz außen, desto weniger strömt ein.', 'In fresh water, water constantly flows into the cell. The vacuole pumps it out. The more salt outside, the less flows in.'), b.x + 14, b.y + b.h - 82, b.w - 28, { size: 15, maxH: 74 });
}

/* ---------- Amöbe ---------- */
export function drawAmoeba(v: PanelView, r: Rect, t: number, fx: number, fy: number, set: (x: number, y: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.56);
  const phase = phaseOf(t);
  card(v, a, v.th.series[4]!);
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Was macht die Amöbe?', 'What is the amoeba doing?') : `${T(v, 'Amöbe frisst', 'Amoeba eating')}: ${loc(v, PHASE_NAMES[phase])}`, v.th.series[4]!, v.hide ? T(v, 'Was macht die Amöbe?', 'What is it doing?') : loc(v, PHASE_NAMES[phase]));
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - y0 - 12 };
  g.save();
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.clip();
  g.fillStyle = WATER;
  g.fillRect(z.x, z.y, z.w, z.h);
  const q = seededRandom(21);
  for (let i = 0; i < 50; i++) oval(g, z.x + q() * z.w, z.y + q() * z.h, 1.6, 1.2, '#b9c0c8');
  const time = v.still ? 0 : v.time;
  const R = Math.min(z.h * 0.17, z.w * 0.13);
  const fr = R * 0.34;
  const sx = z.x + z.w * 0.27;
  const sy = z.y + z.h * 0.55;
  const X = z.x + (fx / 100) * z.w;
  const Y = z.y + (fy / 100) * z.h;
  const d = Math.hypot(X - sx, Y - sy) || 1;
  const w = Math.atan2(Y - sy, X - sx);
  const go = Math.max(0, d - R * 1.45) * reach(t) + R * 0.7 * digest(t);
  const cx = sx + Math.cos(w) * go;
  const cy = sy + Math.sin(w) * go;
  const dots: (readonly [number, number, number])[] = [[cx, cy, R], [cx - Math.cos(w) * R * 0.5, cy - Math.sin(w) * R * 0.5, R * 0.8]];
  // kleine Füßchen ringsum
  for (let i = 0; i < 5; i++) {
    const p = w + 1.1 + i * 1.02;
    dots.push(...foot(cx + Math.cos(p) * R * 0.5, cy + Math.sin(p) * R * 0.5, p, R * (0.95 + 0.25 * Math.sin(time * 0.5 + i * 2)), R * 0.5, R * 0.24, Math.sin(i * 3) * 0.5));
  }
  const arm = wrapAround(t);
  const near = reach(t);
  // zwei Scheinfüßchen wachsen zur Nahrung und schließen sich dahinter
  if (near > 0 && digest(t) < 1) {
    const ring = fr + R * 0.34;
    for (const s of [-1, 1]) {
      const n = 26;
      const end = Math.PI * (0.35 * near + 0.65 * arm);
      const from = Math.hypot(X - cx, Y - cy);
      const open = from < R * 1.9;
      if (open) for (let i = 0; i <= n; i++) {
        const p = w + Math.PI + s * (end * i) / n;
        dots.push([X + Math.cos(p) * ring, Y + Math.sin(p) * ring, R * (0.3 - 0.08 * (i / n) * (1 - arm))]);
      }
      else dots.push(...foot(cx + Math.cos(w + s * 0.5) * R * 0.5, cy + Math.sin(w + s * 0.5) * R * 0.5, w + s * 0.35, R * (0.7 + near * 0.6), R * 0.45, R * 0.24, -s * 0.5));
    }
  }
  const inside = arm >= 1;
  if (inside) dots.push([X, Y, fr + R * 0.4]);
  blob(g, dots, AMOEBA_FILL, AMOEBA_RIM, 2.2);
  granules(g, cx, cy, R * 1.05, 7, time, 30);
  oval(g, cx - Math.cos(w) * R * 0.35, cy - Math.sin(w) * R * 0.35, R * 0.3, R * 0.27, '#a58bbd');
  oval(g, cx - Math.cos(w) * R * 0.33, cy - Math.sin(w) * R * 0.33, R * 0.11, R * 0.1, '#7d5f9c');
  const dg = digest(t);
  if (inside) {
    oval(g, X, Y, fr * 1.5 * (1 - 0.2 * dg), fr * 1.5 * (1 - 0.2 * dg), '#f0e3c4');
    g.strokeStyle = '#a58340';
    g.lineWidth = 1.6;
    g.stroke();
  }
  // Nahrung: eine Grünalge, beim Verdauen kleiner und bräunlich
  const s = fr * (1 - 0.65 * dg);
  g.save();
  g.globalAlpha = 1 - 0.5 * dg;
  alga(g, X, Y, s, -0.6, time, !inside);
  g.restore();
  if (phase === 'reiz') for (let i = 1; i <= 3; i++) {
    g.strokeStyle = withAlpha('#5b8a35', 0.45 / i);
    g.lineWidth = 2;
    g.beginPath();
    g.arc(X, Y, fr + i * R * 0.45 + (v.still ? 0 : ((time * 8) % (R * 0.45))), 0, Math.PI * 2);
    g.stroke();
  }
  g.restore();
  if (t === 0) plate(v, { x: z.x + 8, y: z.y + 8, w: Math.min(z.w - 16, 232), h: 26 }, T(v, 'Tippe, wo das Futter liegen soll', 'Tap where the food should be'), v.th.series[0]!, 13.5);
  v.grab('futter', z, (x, y) => set(Math.round(clampTo(((x - z.x) / z.w) * 100, 55, 90)), Math.round(clampTo(((y - z.y) / z.h) * 100, 18, 84))));

  card(v, b, v.th.series[0]!);
  let y = cardTitle(v, b, T(v, 'Vier Schritte', 'Four steps'), v.th.series[0]!) + 2;
  y += chipRow(v, b.x + 14, y, b.w - 28, PHASES.map((p) => ({ id: `schritt-${p}`, name: v.hide && p !== phase ? { de: '?', en: '?' } : v.hide ? { de: '?', en: '?' } : PHASE_NAMES[p], on: p === phase, color: v.th.series[4]! })), 2) + 12;
  const ph = f.narrow ? 0 : Math.min(150, (b.y + b.h - y) * 0.42);
  paragraph(v, v.hide ? T(v, 'Beschreibe, was die Amöbe gerade tut. Welches Kennzeichen des Lebendigen zeigt sie?', 'Describe what the amoeba is doing. Which sign of life does it show?') : loc(v, PHASE_TEXT[phase]), b.x + 14, y, b.w - 28, { size: 15, maxH: b.y + b.h - y - ph - 14 });
  if (ph) {
    photo(v, 'amoebe', { x: b.x + 14, y: b.y + b.h - ph - 8, w: b.w - 28, h: ph - 16 });
    label(v, T(v, 'Foto einer Amöbe', 'photo of an amoeba'), b.x + b.w / 2, b.y + b.h - 14, { size: 13, align: 'center', color: v.th.muted });
  }
}

/* ---------- Zellverbände ---------- */
function plateOfCells(v: PanelView, x: number, y: number, s: number, skip = -1): void {
  const g = v.g;
  const t = v.still ? 0 : v.time;
  roundRect(g, x - s * 0.62, y - s * 0.62, s * 1.24, s * 1.24, s * 0.3);
  g.fillStyle = withAlpha('#cfe3b0', 0.4);
  g.fill();
  const spot = [[-1, -3], [1, -3], [-3, -1], [-1, -1], [1, -1], [3, -1], [-3, 1], [-1, 1], [1, 1], [3, 1], [-1, 3], [1, 3], [-2.9, -2.9], [2.9, -2.9], [-2.9, 2.9], [2.9, 2.9]] as const;
  spot.forEach(([i, j], n) => {
    if (n !== skip) alga(g, x + i * s * 0.145, y + j * s * 0.145, s * 0.115, Math.atan2(j, i), t + n);
  });
}
function ball(v: PanelView, x: number, y: number, s: number, n: number, skip = -1): void {
  const g = v.g;
  oval(g, x, y, s * 0.6, s * 0.6, withAlpha('#cfe3b0', 0.45));
  const t = v.still ? 0 : v.time;
  const pts = Array.from({ length: n }, (_, i) => {
    const h = 1 - (2 * (i + 0.5)) / n;
    const w = i * 2.39996 + t * 0.15;
    const q = Math.sqrt(1 - h * h);
    return { x: q * Math.cos(w), y: h, z: q * Math.sin(w), i };
  }).sort((p, q) => p.z - q.z);
  for (const p of pts) {
    if (p.i === skip) continue;
    g.save();
    g.globalAlpha = 0.45 + 0.27 * (p.z + 1);
    alga(g, x + p.x * s * 0.5, y + p.y * s * 0.5, s * (0.075 + 0.015 * p.z), Math.atan2(p.y, p.x), t + p.i, Math.hypot(p.x, p.y) > 0.75);
    g.restore();
  }
}
export function drawColony(v: PanelView, r: Rect, kind: Colony, loose: boolean): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.55, 0.5);
  const c = v.th.series[2]!;
  const info = COLONY[kind];
  card(v, a, c);
  const y0 = cardTitle(v, a, loose ? T(v, 'Eine Zelle allein', 'One cell alone') : loc(v, COLONY_NAMES[kind]), c);
  const th = f.narrow ? 64 : 84;
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - th - y0 - 6 };
  roundRect(g, z.x, z.y, z.w, z.h, 10);
  g.fillStyle = WATER;
  g.fill();
  const t = v.still ? 0 : v.time;
  const cy = z.y + z.h / 2;
  const whole = (x: number, y: number, s: number, skip: boolean): void => {
    if (kind === 'chlamydomonas') alga(g, x, y, s * 0.34, -Math.PI / 2, t);
    else if (kind === 'gonium') plateOfCells(v, x, y, s, skip ? 5 : -1);
    else if (kind === 'eudorina') ball(v, x, y, s, 32, skip ? 15 : -1);
    else {
      g.save();
      g.beginPath();
      g.arc(x, y, s * 0.6, 0, Math.PI * 2);
      g.clip();
      // Foto so gelegt, dass die Kugel den Kreis füllt
      const img = v.image('volvox');
      if (img) {
        const k = (s * 1.22) / 0.74 / img.width;
        g.drawImage(img, x - img.width * 0.49 * k, y - img.height * 0.5 * k, img.width * k, img.height * k);
      } else ball(v, x, y, s, 200);
      g.restore();
    }
  };
  if (!loose) whole(z.x + z.w / 2, cy, Math.min(z.w, z.h) * 0.76, false);
  else {
    const s = Math.min(z.w * 0.24, z.h * 0.6);
    const X = [z.x + z.w * 0.2, z.x + z.w * 0.51, z.x + z.w * 0.81] as const;
    const dark = '#1c2733';
    whole(X[0], cy, s, true);
    alga(g, X[1], cy, s * 0.2, -Math.PI / 2, t);
    for (const [p, q] of [[X[0] + s * 0.76, X[1] - s * 0.3], [X[1] + s * 0.28, X[2] - s * 0.68]] as const) {
      line(g, [[p, cy], [q, cy]], dark, 2.5);
      line(g, [[q - 7, cy - 6], [q, cy], [q - 7, cy + 6]], dark, 2.5);
    }
    if (v.hide || info.alone === 'offen') label(v, '?', X[2], cy, { size: s * 0.6, weight: 700, align: 'center', color: dark });
    else if (kind === 'chlamydomonas') for (const [dx, dy] of [[-0.25, -0.25], [0.25, -0.25], [-0.25, 0.28], [0.25, 0.28]] as const) alga(g, X[2] + dx * s, cy + dy * s, s * 0.17, -Math.PI / 2, t + dx);
    else if (kind === 'gonium') plateOfCells(v, X[2], cy, s * 0.8);
    else {
      g.save();
      g.globalAlpha = 0.75;
      oval(g, X[2], cy, s * 0.17, s * 0.13, '#b9b7a4');
      oval(g, X[2] + s * 0.03, cy, s * 0.08, s * 0.05, '#8e8a70');
      g.restore();
    }
    const cap = (x: number, de: string, en: string) => label(v, T(v, de, en), x, z.y + z.h - 13, { size: 13, align: 'center', color: dark, weight: 600 });
    cap(X[0], kind === 'chlamydomonas' ? 'Einzeller' : 'Verband', kind === 'chlamydomonas' ? 'single cell' : 'group');
    cap(X[1], 'eine Zelle', 'one cell');
    cap(X[2], 'später', 'later');
  }
  paragraph(v, v.hide ? T(v, 'Kolonie oder Vielzeller? Prüfe, ob eine Zelle allein zurechtkommt und ob alle Zellen gleich sind.', 'Colony or multicellular? Check whether one cell manages alone and whether all cells are the same.') : loc(v, loose ? ALONE_TEXT[kind] : COLONY_TEXT[kind]), a.x + 14, a.y + a.h - th + 2, a.w - 28, { size: 15, maxH: th - 8 });

  card(v, b, v.th.series[0]!);
  let y = cardTitle(v, b, T(v, 'Vier Grünalgen im Vergleich', 'Four green algae compared'), v.th.series[0]!, T(v, 'Vier Grünalgen', 'Four green algae')) + 2;
  y += chipRow(v, b.x + 14, y, b.w - 28, COLONIES.map((k) => ({ id: `alge-${k}`, name: COLONY_NAMES[k], on: k === kind, color: c })), 2) + 20;
  const [lo, hi] = info.cells;
  const cells = lo === hi ? `${lo}` : T(v, `${v.fmt.num(lo)} bis ${v.fmt.num(hi)}`, `${v.fmt.num(lo)} to ${v.fmt.num(hi)}`);
  const alone = { ja: T(v, 'ja', 'yes'), nein: T(v, 'nein', 'no'), offen: T(v, 'umstritten', 'disputed') }[info.alone];
  const step = f.narrow ? 27 : 34;
  for (const [n, x] of [[T(v, 'Zellen', 'cells'), cells], [T(v, 'Arten von Zellen', 'kinds of cells'), v.hide ? '?' : `${info.types}`], [T(v, 'Zelle überlebt allein', 'cell survives alone'), v.hide ? '?' : alone]] as const) {
    row(v, b.x + 14, y, b.w - 28, c, n, x);
    y += step;
  }
  const verdict = info.alone === 'nein' ? T(v, 'Ein Vielzeller: Die Zellen haben verschiedene Aufgaben und brauchen einander.', 'A multicellular organism: the cells have different tasks and need each other.') : kind === 'chlamydomonas' ? T(v, 'Ein Einzeller.', 'A single-celled organism.') : info.alone === 'ja' ? T(v, 'Eine Zellkolonie: Die Zellen bleiben zusammen, brauchen einander aber nicht.', 'A cell colony: the cells stay together but do not need each other.') : T(v, 'Ein Übergang zwischen Kolonie und Vielzeller.', 'A transition between colony and multicellular organism.');
  y += 2;
  const used = v.hide ? 0 : paragraph(v, verdict, b.x + 14, y, b.w - 28, { size: 15, weight: 600, maxH: b.y + b.h - y - 8 });
  if (b.y + b.h - y - used > 84) paragraph(v, T(v, 'Alle vier leben heute. Sie zeigen Stufen der Zusammenarbeit, keinen Stammbaum.', 'All four live today. They show steps of cooperation, not a family tree.'), b.x + 14, b.y + b.h - 62, b.w - 28, { size: 14, color: v.th.muted, maxH: 56 });
}

/* ---------- Oberfläche und Volumen ---------- */
function cubes(v: PanelView, x: number, y: number, s: number, k: number, cut: boolean): void {
  const g = v.g;
  const c = Math.cos(Math.PI / 6);
  const at = (i: number, j: number, h: number) => [x + (i - j) * c * s, y + (i + j) * 0.5 * s - h * s] as const;
  const gap = cut ? 0.14 : 0;
  const face = (p: readonly (readonly [number, number])[], color: string): void => {
    g.beginPath();
    p.forEach(([px, py], n) => (n ? g.lineTo(px, py) : g.moveTo(px, py)));
    g.closePath();
    g.fillStyle = color;
    g.fill();
    g.strokeStyle = withAlpha('#3f5c1e', cut ? 0.7 : 0.35);
    g.lineWidth = cut ? 1 : 0.8;
    g.stroke();
  };
  const [top, left, right] = ['#c6e08f', '#8fbd4e', '#6a9a34'];
  if (cut) {
    // Lücken zeigen dahinter dunkle Spalten
    face([at(0, 0, k), at(k, 0, k), at(k, k, k), at(0, k, k)], '#4d6f27');
    face([at(0, k, k), at(k, k, k), at(k, k, 0), at(0, k, 0)], '#44631f');
    face([at(k, 0, k), at(k, k, k), at(k, k, 0), at(k, 0, 0)], '#3a561a');
  }
  const e = gap / 2;
  for (let i = 0; i < k; i++)
    for (let j = 0; j < k; j++) {
      face([at(i + e, j + e, k), at(i + 1 - e, j + e, k), at(i + 1 - e, j + 1 - e, k), at(i + e, j + 1 - e, k)], top);
      face([at(i + e, k, j + e), at(i + 1 - e, k, j + e), at(i + 1 - e, k, j + 1 - e), at(i + e, k, j + 1 - e)], left);
      face([at(k, i + e, j + e), at(k, i + 1 - e, j + e), at(k, i + 1 - e, j + 1 - e), at(k, i + e, j + 1 - e)], right);
    }
}
/** Würfel als Bild zu einer Aufgabe */
export function drawCube(v: PanelView, r: Rect, k: number, cut: boolean): void {
  cubes(v, r.x + r.w / 2, r.y + r.h / 2, Math.min((r.w - 24) / (2 * k * Math.cos(Math.PI / 6)), (r.h - 24) / (2 * k), 46), k, cut);
}
export function drawSize(v: PanelView, r: Rect, k: number, cut: boolean, set: (k: number) => void): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.52);
  const c = v.th.series[2]!;
  const n = k ** 3;
  card(v, a, c);
  const y0 = cardTitle(v, a, k === 1 ? T(v, 'Eine kleine Zelle', 'One small cell') : cut ? T(v, `${v.fmt.num(n)} kleine Zellen`, `${v.fmt.num(n)} small cells`) : T(v, 'Eine große Zelle', 'One large cell'), c);
  const th = f.narrow ? 76 : 104;
  const z: Rect = { x: a.x + 12, y: y0, w: a.w - 24, h: a.y + a.h - th - y0 - 8 };
  const s = Math.min(z.w / (2 * EDGE_MAX * Math.cos(Math.PI / 6)), z.h / (2 * EDGE_MAX));
  cubes(v, z.x + z.w / 2, z.y + z.h / 2, s, k, cut);
  const q = '?';
  let y = a.y + a.h - th + 4;
  const step = f.narrow ? 22 : 29;
  for (const [name, val] of [[T(v, 'Oberfläche', 'surface'), v.fmt.num(surface(k, cut))], [T(v, 'Volumen', 'volume'), v.fmt.num(volume(k))], [T(v, 'Oberfläche je Volumen', 'surface per volume'), v.fmt.num(ratio(k, cut), 2)]] as const) {
    row(v, a.x + 14, y + 6, a.w - 28, c, name, v.hide ? q : val);
    y += step;
  }
  const d = v.th.series[1]!;
  const ax = chart(v, b, { title: T(v, 'Oberfläche je Volumen', 'Surface per volume'), accent: d, x1: EDGE_MAX, y1: 7, xTicks: [0, 2, 4, 6, 8, 10], yTicks: [0, 1, 2, 3, 4, 5, 6, 7], xLabel: '', yLabel: '', extraTop: 18, extraBottom: f.narrow ? 0 : 88 });
  if (!v.hide) {
    legend(v, [{ text: T(v, 'eine Zelle', 'one cell'), icon: lineIcon(v, d) }, { text: T(v, 'geteilt', 'divided'), icon: lineIcon(v, c) }], b.x + 14, b.y + 38, b.w - 28);
    curve(v, ax, EDGE_MAX, (x) => 6 / x, d, { x0: 0.86, width: 3 });
    curve(v, ax, EDGE_MAX, () => 6, c, { x0: 1, width: 3 });
  }
  label(v, T(v, 'Kantenlänge (Kästchen)', 'edge length (units)'), ax.right, ax.bottom + 30, { size: 12.5, align: 'right', color: v.th.muted });
  handle(v, ax, k, v.hide ? null : ratio(k, cut), cut ? c : d);
  v.grab('kante', { x: ax.left - 10, y: ax.top, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 26 }, (x) => set(Math.round(clampTo(ax.invX(x), 1, EDGE_MAX))));
  if (!f.narrow) paragraph(v, v.hide ? T(v, 'Berechne Oberfläche und Volumen. Warum bestehen große Tiere aus vielen kleinen Zellen?', 'Work out surface and volume. Why are large animals made of many small cells?') : T(v, 'Stoffe gelangen nur durch die Oberfläche hinein. Eine große Zelle hat davon im Verhältnis zu wenig. Viele kleine Zellen lösen das Problem.', 'Substances only enter through the surface. A large cell has too little of it for its size. Many small cells solve the problem.'), b.x + 14, b.y + b.h - 82, b.w - 28, { size: 15, maxH: 74 });
}

/* ---------- Von der Zelle zum Lebewesen ---------- */
export function drawPart(v: PanelView, ex: Example, k: Level5, z: Rect): void {
  const g = v.g;
  const cx = z.x + z.w / 2;
  const cy = z.y + z.h / 2;
  const s = Math.min(z.w, z.h);
  if (ex === 'mensch') {
    if (k === 'z') heartCell(g, cx, cy, Math.min(z.w * 0.9, z.h * 1.7), Math.min(z.h * 0.6, z.w * 0.4));
    else if (k === 'g') {
      g.save();
      roundRect(g, z.x + 4, z.y + 4, z.w - 8, z.h - 8, 8);
      g.clip();
      g.fillStyle = '#8c3a36';
      g.fillRect(z.x, z.y, z.w, z.h);
      const w = z.w / 2.4;
      const h = z.h / 3.6;
      for (let i = -1; i < 4; i++) for (let j = -1; j < 5; j++) heartCell(g, z.x + (i + 0.5 + (j % 2 ? 0.45 : 0)) * w * 1.01, z.y + (j + 0.4) * h * 0.86, w, h);
      g.restore();
    } else if (k === 'o') heart(g, cx, cy, s * 0.98);
    else photo(v, k === 's' ? 'koerper' : 'eiskunstlaeuferin', z);
    return;
  }
  if (k === 'z') leafCell(g, cx, cy, s * 0.5, s * 0.84);
  else if (k === 'g') {
    g.save();
    roundRect(g, z.x + 4, z.y + 4, z.w - 8, z.h - 8, 8);
    g.clip();
    const w = Math.min(z.w / 4, z.h / 2.4);
    const n = Math.ceil(z.w / w) + 1;
    for (let i = 0; i < n; i++) for (let j = 0; j < 2; j++) leafCell(g, z.x + (i + 0.3) * w, z.y + z.h * (0.25 + j * 0.5), w, z.h * 0.5, i * 3 + j);
    g.restore();
  } else if (k === 'o') photo(v, 'blatt', z);
  else if (k === 's') photo(v, 'sonnenblume', z);
  else {
    // ganze Pflanze: Spross mit Wurzeln
    const up: Rect = { x: z.x, y: z.y, w: z.w, h: z.h * 0.68 };
    photo(v, 'sonnenblume', up);
    const q = seededRandom(6);
    const y0 = z.y + z.h * 0.66;
    g.fillStyle = withAlpha('#7a5a38', 0.3);
    roundRect(g, cx - s * 0.42, y0 + 2, s * 0.84, z.h * 0.32, 8);
    g.fill();
    for (let i = 0; i < 9; i++) {
      const a = Math.PI / 2 + (i - 4) * 0.27;
      const l = z.h * (0.2 + q() * 0.1);
      line(g, [[cx - s * 0.03, y0], [cx + Math.cos(a) * l * 0.5, y0 + Math.sin(a) * l * 0.5], [cx + Math.cos(a + 0.15) * l * 1.05, y0 + Math.sin(a) * l]], '#8a6a3d', 2);
    }
  }
}
export function drawLevels(v: PanelView, r: Rect, ex: Example, state: string): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.56, 0.54);
  const c = v.th.series[4]!;
  const ok = rightSteps(state);
  card(v, a, c);
  let y = cardTitle(v, a, T(v, 'Tippe von klein nach groß', 'Tap from small to large'), c) + 2;
  y += chipRow(v, a.x + 12, y, a.w - 24, EXAMPLES.map((e) => ({ id: `bsp-${e}`, name: EXAMPLE_NAMES[e], on: e === ex, color: v.th.series[2]! })), 2) + 9;
  const gap = 8;
  const rh = (a.y + a.h - 12 - y - gap) / 2;
  SHUFFLED.forEach((k, i) => {
    const nc = i < 3 ? 3 : 2;
    const w = (a.w - 24 - (nc - 1) * gap) / nc;
    const z: Rect = { x: a.x + 12 + (i < 3 ? i : i - 3) * (w + gap), y: y + (i < 3 ? 0 : rh + gap), w, h: rh };
    const at = state.indexOf(k);
    const good = at >= 0 && at < ok;
    const col = at < 0 ? v.th.muted : v.hide ? v.th.series[0]! : good ? v.th.series[2]! : v.th.series[1]!;
    roundRect(g, z.x, z.y, z.w, z.h, 10);
    g.fillStyle = withAlpha(col, at < 0 ? 0.05 : 0.14);
    g.fill();
    g.strokeStyle = at < 0 ? withAlpha(v.th.text, 0.2) : col;
    g.lineWidth = at < 0 ? 1.2 : 2.5;
    g.stroke();
    drawPart(v, ex, k, { x: z.x + 8, y: z.y + 8, w: z.w - 16, h: z.h - 34 });
    const n = loc(v, PART_NAMES[ex][k]);
    label(v, n, z.x + z.w / 2, z.y + z.h - 13, { size: fit(v, n, 13.5, z.w - 8, 600), weight: 600, align: 'center' });
    if (at >= 0) {
      oval(g, z.x + 16, z.y + 16, 12, 12, col);
      label(v, `${at + 1}`, z.x + 16, z.y + 16.5, { size: 14, weight: 700, align: 'center', color: v.th.dark ? '#10161f' : '#ffffff' });
    }
    v.hit(`st-${k}`, z, n);
  });
  card(v, b, v.th.series[0]!);
  const done = state.length === LEVELS5.length;
  const y1 = cardTitle(v, b, v.hide || !state ? T(v, 'Fünf Ebenen', 'Five levels') : ok < state.length ? T(v, 'Da stimmt etwas nicht', 'Something is not right') : done ? T(v, 'Richtig geordnet', 'In the right order') : T(v, `${ok} von 5 richtig`, `${ok} of 5 right`), v.th.series[0]!);
  const h = (b.y + b.h - 10 - y1) / 5;
  LEVELS5.forEach((_, i) => {
    const k = state[i] as Level5 | undefined;
    const z: Rect = { x: b.x + 12, y: y1 + i * h, w: b.w - 24, h: h - 6 };
    const good = i < ok;
    const col = !k ? v.th.muted : v.hide ? v.th.series[0]! : good ? v.th.series[2]! : v.th.series[1]!;
    roundRect(g, z.x, z.y, z.w, z.h, 9);
    g.fillStyle = withAlpha(col, k ? 0.13 : 0.05);
    g.fill();
    oval(g, z.x + 18, z.y + z.h / 2, 11, 11, withAlpha(col, k ? 1 : 0.35));
    label(v, `${i + 1}`, z.x + 18, z.y + z.h / 2 + 0.5, { size: 13.5, weight: 700, align: 'center', color: v.th.dark ? '#10161f' : '#ffffff' });
    const w = z.w - 46;
    if (!k) return;
    const name = `${!v.hide && good ? `${loc(v, LEVEL_NAMES[k])}: ` : ''}${loc(v, PART_NAMES[ex][k])}`;
    const two = !v.hide && z.h > 36;
    label(v, name, z.x + 38, z.y + z.h / 2 - (two ? 9 : 0), { size: fit(v, name, 15, w, 650), weight: 650 });
    if (two) {
      const t = good ? loc(v, LEVEL_TEXT[k]) : T(v, 'Tippe das Bild an, um es zurückzunehmen.', 'Tap the picture to take it back.');
      label(v, t, z.x + 38, z.y + z.h / 2 + 11, { size: fit(v, t, 13, w), color: v.th.muted });
    }
  });
}
