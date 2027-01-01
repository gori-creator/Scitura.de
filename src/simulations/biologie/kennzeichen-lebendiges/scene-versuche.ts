/** Ansichten: Keimungsversuch mit Bohnen, Atemversuch im geschlossenen Glas. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chart, chip, curve, fit, frame, handle, label, loc, measure, paragraph, photo, slider, split, veil, type PanelView } from '../../../sim-core/bio';
import { bean, beans, clip, desk, flame, noise, pebbles, seedling, tag, tumbler } from './draw';
import { burning, carbon, DAYS, JARS, O2_AIR, oxygen, PROBES, root, seconds, shoot, swell, type Jar, type Probe } from './model';
import { JAR, JAR_END, PROBE, PROBE_SHORT, PROBE_WHY } from './names';

const TAU = Math.PI * 2;
export function drawSeeds(v: PanelView, r: Rect, jar: Jar, day: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.6, 0.58);
  const acc = v.th.series[2]!;
  card(v, p, acc);
  const y0 = cardTitle(v, p, v.hide ? T(v, `Welcher Samen keimt? Tag ${v.fmt.num(day, 0)}`, `Which seed germinates? Day ${v.fmt.num(day, 0)}`) : T(v, `Bohnen im Glas: Tag ${v.fmt.num(day, 0)}`, `Beans in a glass: day ${v.fmt.num(day, 0)}`), acc);
  // schmal: zwei große Gläser im Vergleich, Auswahl über Felder; breit: alle vier
  const top = f.narrow ? 76 : 0;
  const shown: readonly Jar[] = f.narrow ? ['feucht', jar === 'feucht' ? 'trocken' : jar] : JARS;
  if (f.narrow)
    JARS.forEach((j, i) => {
      const z: Rect = { x: p.x + 12 + (i % 2) * ((p.w - 24) / 2 + 3), y: y0 + Math.floor(i / 2) * 37, w: (p.w - 24) / 2 - 3, h: 32 };
      const t = loc(v, JAR[j]);
      chip(v, z, t, j === jar, acc, 14);
      v.hit(`glas-${j}`, z, t);
    });
  const m: Rect = { x: p.x + 12, y: y0 + 2 + top, w: p.w - 24, h: p.y + p.h - y0 - 62 - top };
  const cols = shown.length;
  const cw = m.w / cols;
  clip(v, m, () => {
    desk(v, m, 0.76);
    const ch = m.h;
    const top = m.y;
    shown.forEach((j, i) => {
      const cx = m.x + (i + 0.5) * cw;
      const ground = top + ch - 33;
      if (j === jar) {
        roundRect(g, cx - cw / 2 + 4, top + 4, cw - 8, ch - 8, 10);
        g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.12 : 0.4);
        g.fill();
        g.strokeStyle = acc;
        g.lineWidth = 3;
        g.stroke();
      }
      // Glas 7,6 cm hoch; darüber Platz für den Spross
      const k = Math.min((ground - top - 10) / 16.5, cw / 7.6);
      const w = Math.min(cw * 0.8, k * 6.6);
      const h = k * 7.6;
      const z: Rect = { x: cx - w / 2, y: ground - h, w, h };
      const by = z.y + k * 1.8;
      const l = k * 2.3;
      tumbler(v, z, j !== 'trocken', () => {
        if (v.hide) bean(g, cx, by, l);
        else if (j === 'feucht') seedling(g, cx, by, k, l * swell(j, day) * 0.9, root(j, day), shoot(j, day));
        else bean(g, cx, by, l * swell(j, day) * 0.9, 0, j === 'gekocht' ? '#c9a06f' : undefined);
      });
      if (v.hide) label(v, '?', cx, z.y - k * 2, { size: 34, weight: 750, align: 'center', color: v.th.series[4]! });
      if (j === 'kalt') snow(v, cx + Math.max(w * 0.36, 28), z.y - 20, 9);
      const t = loc(v, JAR[j]);
      tag(v, t, cx, top + ch - 16, fit(v, t, 13.5, cw - 22, 600));
      if (!f.narrow) v.hit(`glas-${j}`, { x: cx - cw / 2, y: top, w: cw, h: ch }, t);
    });
  });
  slider(v, { x: m.x + 2, y: m.y + m.h + 8, w: m.w - 4, h: 40 }, { id: 'd', text: T(v, 'Zeit', 'Time'), value: T(v, `Tag ${v.fmt.num(day, 0)}`, `day ${v.fmt.num(day, 0)}`), min: 0, max: DAYS, x: day, color: acc, set: (x) => set(Math.round(x)) });

  const th = f.narrow ? 46 : 96;
  const c: Rect = { x: q.x, y: q.y, w: q.w, h: q.h - th - 8 };
  const ax = chart(v, c, {
    title: loc(v, JAR[jar]),
    accent: acc,
    x1: DAYS,
    y1: 8,
    xTicks: [0, 2, 4, 6, 8, 10],
    yTicks: [0, 2, 4, 6, 8],
    xLabel: T(v, 'Tage', 'days'),
    yLabel: T(v, 'Länge in cm', 'length in cm'),
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Was wächst zuerst?', 'What grows first?'));
  else {
    const a = '#a8783c';
    curve(v, ax, DAYS, (x) => root(jar, x), a, { width: 3 });
    curve(v, ax, DAYS, (x) => shoot(jar, x), acc, { width: 3 });
    const lx = ax.right - 148;
    const names = [[T(v, 'Spross', 'shoot'), acc], [T(v, 'Wurzel', 'root'), a]] as const;
    names.forEach(([t, col], i) => {
      g.fillStyle = col;
      g.beginPath();
      g.arc(lx + 5 + i * 78, ax.top - 19, 5, 0, TAU);
      g.fill();
      label(v, t, lx + 15 + i * 78, ax.top - 19, { size: 13.5, weight: 600 });
    });
    handle(v, ax, day, Math.max(shoot(jar, day), root(jar, day)), acc);
  }
  v.grab('dc', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(DAYS, ax.invX(x))))));
  paragraph(v, v.hide ? T(v, 'Tippe das Glas an, in dem der Samen keimt. Was braucht er dazu?', 'Tap the glass in which the seed germinates. What does it need?') : loc(v, JAR_END[jar]), q.x + 8, q.y + q.h - th + 2, q.w - 16, { size: f.narrow ? 14 : 15, maxH: th });
}
function snow(v: PanelView, x: number, y: number, r: number): void {
  const g = v.g;
  g.strokeStyle = v.th.dark ? '#9ed4f5' : '#2b7fb5';
  g.lineWidth = 1.8;
  g.lineCap = 'round';
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    const at = (q: number, b: number): [number, number] => [x + Math.cos(a + b) * r * q, y + Math.sin(a + b) * r * q];
    g.moveTo(x, y);
    g.lineTo(...at(1, 0));
    g.moveTo(...at(0.95, 0.35));
    g.lineTo(...at(0.6, 0));
    g.lineTo(...at(0.95, -0.35));
  }
  g.stroke();
}

const GAS = { o2: '#d6453d', co2: '#5b6470', n2: '#8fb4d9' } as const;
function molecule(g: CanvasRenderingContext2D, x: number, y: number, s: number, a: number, k: keyof typeof GAS): void {
  const d = s * 0.55;
  const dx = Math.cos(a) * d;
  const dy = Math.sin(a) * d;
  const ball = (X: number, Y: number, q: number, c: string): void => {
    const b = g.createRadialGradient(X - q * 0.35, Y - q * 0.35, q * 0.1, X, Y, q);
    b.addColorStop(0, '#ffffff');
    b.addColorStop(0.35, c);
    b.addColorStop(1, c);
    g.fillStyle = b;
    g.beginPath();
    g.arc(X, Y, q, 0, TAU);
    g.fill();
  };
  if (k === 'co2') {
    ball(x - dx * 1.5, y - dy * 1.5, s * 0.55, GAS.o2);
    ball(x + dx * 1.5, y + dy * 1.5, s * 0.55, GAS.o2);
    ball(x, y, s * 0.7, GAS.co2);
  } else {
    ball(x - dx, y - dy, s * 0.62, GAS[k]);
    ball(x + dx, y + dy, s * 0.62, GAS[k]);
  }
}
export function drawBreath(v: PanelView, r: Rect, probe: Probe, t: number, set: (t: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [p, q] = split(r, f, 0.5, 0.52);
  const acc = v.th.series[0]!;
  const o2 = oxygen(probe, t);
  const co2 = carbon(probe, t);
  const time = probe === 'kerze' ? T(v, `nach ${v.fmt.num(seconds(t), 0)} s`, `after ${v.fmt.num(seconds(t), 0)} s`) : T(v, `nach ${v.fmt.num(t, 0)} h`, `after ${v.fmt.num(t, 0)} h`);
  card(v, p, acc);
  const y0 = cardTitle(v, p, `${loc(v, PROBE[probe])} ${time}`, acc);
  const w = (p.w - 24 - 18) / 4;
  PROBES.forEach((x, i) => {
    const z: Rect = { x: p.x + 12 + i * (w + 6), y: y0, w, h: 34 };
    const s = loc(v, PROBE_SHORT[x]);
    chip(v, z, s, x === probe, acc, fit(v, s, 14, w - 8, 650));
    v.hit(`probe-${x}`, z, loc(v, PROBE[x]));
  });
  const m: Rect = { x: p.x + 12, y: y0 + 42, w: p.w - 24, h: p.y + p.h - y0 - 42 - 38 };
  clip(v, m, () => {
    desk(v, m, 0.86);
    const jh = m.h * 0.86;
    const jw = Math.min(m.w * 0.72, jh * 1.05);
    const cx = m.x + m.w / 2;
    const ground = m.y + m.h * 0.95;
    const z: Rect = { x: cx - jw / 2, y: ground - jh, w: jw, h: jh };
    const neck = jh * 0.12;
    const path = (): void => {
      g.beginPath();
      g.moveTo(z.x + jw * 0.1, z.y + neck * 0.5);
      g.bezierCurveTo(z.x + jw * 0.1, z.y + neck, z.x, z.y + neck, z.x, z.y + neck * 2);
      g.lineTo(z.x, ground - 14);
      g.quadraticCurveTo(z.x, ground, z.x + 14, ground);
      g.lineTo(z.x + jw - 14, ground);
      g.quadraticCurveTo(z.x + jw, ground, z.x + jw, ground - 14);
      g.lineTo(z.x + jw, z.y + neck * 2);
      g.bezierCurveTo(z.x + jw, z.y + neck, z.x + jw * 0.9, z.y + neck, z.x + jw * 0.9, z.y + neck * 0.5);
      g.closePath();
    };
    path();
    g.fillStyle = v.th.dark ? 'rgba(160,200,230,0.12)' : 'rgba(255,255,255,0.55)';
    g.fill();
    // 100 Gasteilchen: Stickstoff, Sauerstoff, Kohlenstoffdioxid
    const nO = Math.round(o2);
    const nC = Math.round(co2);
    const s = Math.min(6.5, jw * 0.02);
    for (let i = 0; i < 100; i++) {
      const col = i % 10;
      const rowI = Math.floor(i / 10);
      const X = z.x + jw * (0.07 + 0.86 * ((col + 0.25 + 0.5 * noise(i)) / 10));
      const Y = z.y + neck * 1.5 + (jh * 0.97 - neck * 1.5) * ((rowI + 0.25 + 0.5 * noise(i + 300)) / 10);
      const o = (i * 37) % 100;
      const kind = v.hide ? 'n2' : o < nO ? 'o2' : o >= 21 - nC && o < 21 && o >= nO ? 'co2' : 'n2';
      g.globalAlpha = kind === 'n2' ? 0.45 : 1;
      molecule(g, X, Y, s, noise(i + 50) * TAU, kind);
      g.globalAlpha = 1;
    }
    if (probe === 'kerze') {
      const h = jh * 0.5;
      const on = burning(t);
      if (on) flame(g, cx, ground - h + h * 0.01, jh * 0.17 * (1 - (0.45 * seconds(t)) / 75), v.still ? 0.2 : Math.sin(v.time * 7) * 0.7);
      photo(v, 'kerze-aus', { x: cx - h * 0.3, y: ground - 4 - h, w: h * 0.6, h });
      if (!on) {
        g.strokeStyle = withAlpha(v.th.text, 0.35);
        g.lineWidth = 2.5;
        g.beginPath();
        for (let i = 0; i <= 20; i++) g.lineTo(cx + Math.sin(i * 0.5) * (1 + i * 0.35), ground - h - 4 - i * jh * 0.012);
        g.stroke();
      }
    } else if (probe === 'kiesel') pebbles(g, cx, ground - 4, jw * 0.62);
    else beans(g, cx, ground - 5, jw * 0.72, probe === 'keimend');
    path();
    g.strokeStyle = v.th.dark ? 'rgba(210,230,245,0.8)' : 'rgba(70,105,130,0.75)';
    g.lineWidth = 2.4;
    g.stroke();
    g.strokeStyle = 'rgba(255,255,255,0.75)';
    g.lineWidth = Math.max(3, jw * 0.02);
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(z.x + jw * 0.05, z.y + neck * 2.6);
    g.lineTo(z.x + jw * 0.05, ground - jh * 0.2);
    g.stroke();
    const lid = g.createLinearGradient(0, z.y - neck * 0.4, 0, z.y + neck * 0.6);
    lid.addColorStop(0, '#c9ced3');
    lid.addColorStop(0.5, '#8e979f');
    lid.addColorStop(1, '#656e76');
    roundRect(g, z.x + jw * 0.06, z.y - neck * 0.3, jw * 0.88, neck * 0.9, 5);
    g.fillStyle = lid;
    g.fill();
  });
  const ly = m.y + m.h + 18;
  const entries = (long: boolean) => [['o2', T(v, 'Sauerstoff', 'oxygen')], ['co2', long ? T(v, 'Kohlenstoffdioxid', 'carbon dioxide') : 'CO₂'], ['n2', T(v, 'Stickstoff', 'nitrogen')]] as const;
  const space = (list: ReturnType<typeof entries>): number => (m.w - 4 - list.reduce((a, [, s]) => a + measure(v, s, 13) + 30, 0)) / 2;
  // langer Name nur, wenn zwischen den Einträgen Platz bleibt
  const items = entries(space(entries(true)) >= 10);
  const free = space(items);
  let ix = m.x + 2;
  items.forEach(([k, s]) => {
    molecule(g, ix + 12, ly, 7, 0, k);
    label(v, s, ix + 27, ly, { size: 13 });
    ix += measure(v, s, 13) + 30 + Math.min(24, free);
  });

  const th = f.narrow ? 62 : 84;
  const c: Rect = { x: q.x, y: q.y, w: q.w, h: q.h - th - 8 };
  const n1 = (x: number): string => v.fmt.num(x, 1);
  const ax = chart(v, c, {
    title: v.hide ? T(v, 'Gase im Glas', 'Gases in the jar') : T(v, `Sauerstoff ${n1(o2)} %, CO₂ ${n1(co2)} %`, `Oxygen ${n1(o2)} %, CO₂ ${n1(co2)} %`),
    accent: acc,
    x1: 24,
    y1: 24,
    xTicks: [0, 6, 12, 18, 24],
    yTicks: [0, 6, 12, 18, 24],
    xText: (x) => (probe === 'kerze' ? `${seconds(x)}` : `${x}`),
    xLabel: probe === 'kerze' ? T(v, 'Sekunden', 'seconds') : T(v, 'Stunden', 'hours'),
    yLabel: T(v, 'Anteil in %', 'share in %'),
  });
  if (v.hide) {
    veil(v, { x: ax.left + 8, y: ax.top + 4, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Skizziere beide Linien', 'Sketch both lines'));
    handle(v, ax, t, null, acc);
  } else {
    const col = v.th.series[1]!;
    curve(v, ax, 24, (x) => oxygen(probe, x), col, { width: 3 });
    curve(v, ax, 24, (x) => carbon(probe, x), v.th.muted, { width: 3 });
    label(v, T(v, 'Sauerstoff', 'oxygen'), ax.right - 6, ax.Y(O2_AIR) - 2 + (probe === 'kerze' || probe === 'keimend' ? 0 : 18), { size: 13.5, weight: 650, color: col, align: 'right' });
    label(v, T(v, 'Kohlenstoffdioxid', 'carbon dioxide'), ax.right - 6, ax.Y(carbon(probe, 24)) - 16, { size: 13.5, weight: 650, color: v.th.muted, align: 'right' });
    handle(v, ax, t, o2, acc);
  }
  v.grab('t', { x: ax.left - 8, y: ax.top, w: ax.right - ax.left + 16, h: ax.bottom - ax.top + 8 }, (x) => set(Math.round(Math.max(0, Math.min(24, ax.invX(x))))));
  paragraph(v, v.hide ? T(v, 'Was ändert sich im geschlossenen Glas? Beweist das, dass etwas lebt?', 'What changes in the closed jar? Does that prove that something is alive?') : loc(v, PROBE_WHY[probe]), q.x + 8, q.y + q.h - th + 2, q.w - 16, { size: f.narrow ? 14 : 15, maxH: th });
}
