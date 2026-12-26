/**
 * Ansicht „Zusammensetzung“: Luft als Kreis, Balken oder 100 Teilchen
 * (vertieft auch 2500 Teilchen mit dem einen Kohlenstoffdioxid). Rechts:
 * erst vermuten, dann die Anteile in einem Raum (Glas bis Klassenzimmer)
 * in Liter, vertieft auch die Masse der Luft.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawGasJar, drawSphere } from '../../../sim-core/chem';
import { bigButton, cap, card, cardTitle, clipTo, label, loc, measure, paragraph, pill, T, type View } from './common';
import { AIR, AIR_SIMPLE, airMass, hash, particleCounts, particlesPerCo2, PART_NAME, PART_SHORT, PARTS, partVolume, ROOM, ROOMS, type Part, type RoomId } from './model';
import { drawParticleGrid, gridSpot, partColor, partLegend, ringAround, shuffledKinds } from './particles';

export type AirView = 'kreis' | 'balken' | 'teilchen';

export interface AirState {
  view: AirView;
  room: RoomId;
  many: boolean;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
}

/** Ist die Darstellung schon aufgedeckt? */
export function airRevealed(s: Pick<AirState, 'ask' | 'guess'>): boolean {
  return !s.ask || s.guess !== 'offen';
}

const pct = (v: View, x: number, simple: boolean) => {
  if (x < 1) return `${v.fmt.num(x, 2)} %`;
  return `${v.fmt.num(x, simple ? 0 : 2)} %`;
};

export function drawAirView(v: View, r: Rect, s: AirState): void {
  const pad = 10;
  const narrow = r.w < 560;
  const left: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.round((r.h - 3 * pad) * 0.5) } : { x: pad, y: pad, w: Math.round((r.w - 3 * pad) * 0.58), h: r.h - 2 * pad };
  const right: Rect = narrow ? { x: pad, y: left.y + left.h + pad, w: r.w - 2 * pad, h: r.h - left.h - 3 * pad } : { x: left.x + left.w + pad, y: pad, w: r.w - left.w - 3 * pad, h: r.h - 2 * pad };
  clipTo(v, left, () => drawChart(v, left, s));
  clipTo(v, right, () => drawSideAir(v, right, s));
}

function drawChart(v: View, r: Rect, s: AirState): void {
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const title = s.view === 'kreis' ? T(v, 'Luft als Kreis', 'Air as a pie') : s.view === 'balken' ? T(v, 'Luft als Balken', 'Air as bars') : s.many && !s.simple ? T(v, '2500 Teilchen Luft', '2500 particles of air') : T(v, '100 Teilchen Luft', '100 particles of air');
  const y0 = cardTitle(v, r, title, accent);
  const area: Rect = { x: r.x + 16, y: y0 + 4, w: r.w - 32, h: r.y + r.h - y0 - 16 };
  if (!airRevealed(s)) {
    drawHidden(v, area);
    return;
  }
  const mix = s.simple ? AIR_SIMPLE : AIR;
  if (s.view === 'kreis') drawPie(v, area, mix, s.simple);
  else if (s.view === 'balken') drawBars(v, area, mix, s.simple);
  else drawParticles(v, area, s);
}

/** verdeckte Darstellung vor der Vermutung */
function drawHidden(v: View, a: Rect): void {
  const g = v.g;
  const r: Rect = { x: a.x - 8, y: a.y, w: a.w + 16, h: a.h };
  const text = T(v, 'Erst vermuten: Welches Gas ist am meisten in der Luft? Dann wird aufgedeckt.', 'Predict first: which gas is there most of in air? Then it is revealed.');
  const textH = paragraph(v, text, 0, 0, r.w - 24, { size: 13.5, draw: false }) + 18;
  // Luft im Freien, eingefangen in einem Glas
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const sky = v.image('himmel');
  if (sky) drawImageFit(g, sky, r, 'cover');
  else {
    const air = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    air.addColorStop(0, '#5aa4e0');
    air.addColorStop(1, '#d6ecfb');
    g.fillStyle = air;
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  if (v.th.dark) {
    g.fillStyle = 'rgba(12,18,30,0.5)';
    g.fillRect(r.x, r.y, r.w, r.h);
  }
  g.fillStyle = withAlpha(v.th.dark ? '#0f1624' : '#ffffff', 0.92);
  g.fillRect(r.x, r.y + r.h - textH, r.w, textH);
  g.restore();
  const bottom = r.y + r.h - textH - 8;
  const h = bottom - r.y - 18;
  const w = Math.min(h * 0.86, r.w * 0.66);
  const jar = drawGasJar(g, { x: r.x + r.w / 2, y: bottom, h, w, theme: v.th, cover: true });
  // graue Teilchen: noch unbekannt, welche Gase es sind
  const n = 30;
  const iw = jar.inner.right - jar.inner.left;
  const ih = jar.inner.bottom - jar.top;
  const rad = Math.max(4, Math.min(iw, ih) * 0.028);
  const t = v.still ? 0 : v.time;
  for (let i = 0; i < n; i++) {
    const col = i % 5;
    const row = Math.floor(i / 5);
    const x = jar.inner.left + iw * ((col + 0.5) / 5 + (hash(i * 3.7) - 0.5) * 0.12) + Math.sin(t * 0.9 + i * 2.1) * rad * 0.9;
    const y = jar.top + ih * ((row + 0.6) / 6.2 + (hash(i * 5.1 + 2) - 0.5) * 0.08) + Math.cos(t * 0.8 + i * 1.7) * rad * 0.9;
    const q = hash(i * 7.3) * Math.PI + t * 0.4;
    for (const k of [-0.75, 0.75]) drawSphere(g, x + Math.cos(q) * rad * k, y + Math.sin(q) * rad * k, rad, v.th.dark ? '#8e99a8' : '#9aa5b3', { dark: v.th.dark });
  }
  pill(v, '?', r.x + r.w / 2, jar.top + ih * 0.5, { size: Math.min(54, h * 0.2), weight: 800, color: v.th.series[0] });
  paragraph(v, text, r.x + 12, r.y + r.h - textH + 9, r.w - 24, { size: 13.5, color: v.th.muted });
}

function drawPie(v: View, a: Rect, mix: Record<Part, number>, simple: boolean): void {
  const g = v.g;
  const legendH = 44;
  const rad = Math.max(30, Math.min(a.w * 0.3, (a.h - legendH) * 0.45));
  const cx = a.x + Math.min(a.w * 0.34, rad + 20);
  const cy = a.y + rad + 14;
  const total = PARTS.reduce((t, p) => t + mix[p], 0);
  let ang = -Math.PI / 2;
  for (const p of PARTS) {
    const da = (mix[p] / total) * Math.PI * 2;
    g.save();
    g.beginPath();
    g.moveTo(cx, cy);
    g.arc(cx, cy, rad, ang, ang + Math.max(da, p === 'co2' ? 0.004 : 0));
    g.closePath();
    g.fillStyle = partColor(v, p);
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 1.5;
    g.stroke();
    g.restore();
    ang += da;
  }
  // Beschriftungen rechts als Liste (Farbfeld, Name, Anteil)
  const lx = cx + rad + 26;
  const room = a.x + a.w - lx;
  const rowH = 40;
  const top = cy - (PARTS.length * rowH) / 2 + rowH / 2;
  PARTS.forEach((p, i) => {
    const ty = top + i * rowH;
    g.save();
    roundRect(g, lx, ty - 8, 16, 16, 4);
    g.fillStyle = partColor(v, p);
    g.fill();
    g.restore();
    const long = cap(loc(v, PART_NAME[p]));
    const name = measure(v, long, 12.5, 650) <= room - 24 ? long : cap(loc(v, PART_SHORT[p]));
    const val = pct(v, mix[p], simple);
    const nameSize = measure(v, name, 14, 650) <= room - 24 ? 14 : 12.5;
    label(v, name, lx + 24, ty - 7, { size: nameSize, weight: 650 });
    label(v, val, lx + 24, ty + 10, { size: 13.5, color: v.th.muted });
  });
  const fy = cy + rad + 22;
  if (fy < a.y + a.h - 10) {
    paragraph(
      v,
      simple
        ? T(v, 'Etwa vier Fünftel der Luft sind Stickstoff, nur ein Fünftel ist Sauerstoff.', 'About four fifths of air is nitrogen, only one fifth is oxygen.')
        : T(v, 'Trockene Luft, Volumenanteile. Dazu kommen 0 bis 4 % Wasserdampf.', 'Dry air, parts by volume. On top of that 0 to 4% water vapour.'),
      a.x,
      fy,
      a.w,
      { size: 13.5, color: v.th.muted, maxH: a.y + a.h - fy },
    );
  }
}

function drawBars(v: View, a: Rect, mix: Record<Part, number>, simple: boolean): void {
  const g = v.g;
  const rows = PARTS.length;
  const note = T(v, 'Der Balken für Kohlenstoffdioxid ist so dünn, dass man ihn kaum sieht: 0,04 % sind 4 von 10 000.', 'The bar for carbon dioxide is so thin you can hardly see it: 0.04% is 4 in 10,000.');
  const noteH = paragraph(v, note, 0, 0, a.w, { size: 13.5, draw: false });
  const rowH = Math.max(30, Math.min(64, (a.h - 20 - noteH) / rows));
  const nameW = Math.min(a.w * 0.38, Math.max(...PARTS.map((p) => measure(v, cap(loc(v, PART_NAME[p])), 13.5, 600))) + 10);
  const valW = 70;
  const bw = Math.max(40, a.w - nameW - valW - 8);
  PARTS.forEach((p, i) => {
    const y = a.y + 6 + i * rowH;
    const name = cap(loc(v, PART_NAME[p]));
    const tooLong = measure(v, name, 13.5, 600) > nameW - 6;
    label(v, tooLong ? cap(loc(v, { de: 'CO₂', en: 'CO₂' })) : name, a.x, y + rowH * 0.4, { size: 13.5, weight: 600 });
    const w = (mix[p] / 100) * bw;
    g.save();
    roundRect(g, a.x + nameW, y + rowH * 0.18, bw, rowH * 0.44, 4);
    g.fillStyle = withAlpha(v.th.text, 0.06);
    g.fill();
    roundRect(g, a.x + nameW, y + rowH * 0.18, Math.max(1.5, w), rowH * 0.44, 4);
    g.fillStyle = partColor(v, p);
    g.fill();
    g.restore();
    label(v, pct(v, mix[p], simple), a.x + nameW + bw + 8, y + rowH * 0.4, { size: 13.5, weight: 650 });
  });
  const fy = a.y + 10 + rows * rowH;
  if (fy < a.y + a.h - 10) {
    paragraph(
      v,
      note,
      a.x,
      fy,
      a.w,
      { size: 13.5, color: v.th.muted, maxH: a.y + a.h - fy },
    );
  }
}

function drawParticles(v: View, a: Rect, s: AirState): void {
  const many = s.many && !s.simple;
  const n = many ? 2500 : 100;
  const counts = many ? particleCounts(2500, AIR) : particleCounts(100, AIR);
  const note = many
    ? T(v, `Erst unter etwa ${v.fmt.num(particlesPerCo2(), 0)} Teilchen ist ein Kohlenstoffdioxid-Teilchen.`, `Only about one in ${v.fmt.num(particlesPerCo2(), 0)} particles is carbon dioxide.`)
    : T(v, `Unter 100 Teilchen ist kein Kohlenstoffdioxid: Es kommt erst auf etwa ${v.fmt.num(particlesPerCo2(), 0)} Teilchen einmal vor.`, `Among 100 particles there is no carbon dioxide: it only occurs about once in ${v.fmt.num(particlesPerCo2(), 0)} particles.`);
  // Platz für Legende und Hinweis vorab freihalten
  const noteH = paragraph(v, note, 0, 0, a.w - 12, { size: 13, draw: false });
  const legendH = 40 + noteH;
  const box: Rect = { x: a.x + 6, y: a.y + 8, w: a.w - 12, h: Math.max(40, a.h - legendH - 26) };
  // Kasten möglichst quadratisch
  const side = Math.min(box.w, box.h * (many ? 1.4 : 1.25));
  const bx: Rect = { x: box.x + (box.w - side) / 2, y: box.y, w: side, h: Math.min(box.h, side / (many ? 1.4 : 1.25)) };
  drawParticleGrid(v, bx, { counts, time: v.time, still: v.still || many, seed: many ? 11 : 7 });
  if (many) {
    const kinds = shuffledKinds(counts, 11);
    const idx = kinds.indexOf('co2');
    if (idx >= 0) {
      const sp = gridSpot(bx, n, idx);
      ringAround(v, sp.x, sp.y, Math.max(7, sp.cell * 1.1), T(v, '1 Kohlenstoffdioxid', '1 carbon dioxide'));
    }
  }
  const ly = bx.y + bx.h + 18;
  const text = (p: Part) => `${cap(loc(v, PART_NAME[p]))} ${v.fmt.num(counts[p], 0)}`;
  const lh = partLegend(v, a.x + 6, ly, a.w - 12, PARTS, text);
  const fy = ly + lh;
  if (fy < a.y + a.h - 8) {
    paragraph(
      v,
      note,
      a.x + 6,
      fy,
      a.w - 12,
      { size: 13, color: v.th.muted, maxH: a.y + a.h - fy },
    );
  }
}

function drawSideAir(v: View, r: Rect, s: AirState): void {
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const revealed = airRevealed(s);
  let y = cardTitle(v, r, revealed ? T(v, 'Wie viel ist das?', 'How much is that?') : T(v, 'Deine Vermutung', 'Your prediction'), accent);
  const x0 = r.x + 14;
  const w = r.w - 28;
  const bottom = r.y + r.h - 10;
  if (!revealed) {
    y += paragraph(v, T(v, 'Welches Gas ist am meisten in der Luft?', 'Which gas is there most of in air?'), x0, y, w, { size: 14, weight: 600, maxH: 44 }) + 8;
    const opts: [string, string, string][] = [
      ['o2', 'Sauerstoff', 'oxygen'],
      ['n2', 'Stickstoff', 'nitrogen'],
      ['co2', 'Kohlenstoffdioxid', 'carbon dioxide'],
    ];
    const bh = Math.max(34, Math.min(46, (bottom - y - 50) / 3 - 6));
    for (const [id, de, en] of opts) {
      if (y + bh > bottom) break;
      bigButton(v, { x: x0, y, w, h: bh }, T(v, de, en), `guess:${id}`, 0, accent, partColor(v, id as Part));
      y += bh + 6;
    }
    if (y < bottom - 16) paragraph(v, T(v, 'Tippe erst deine Vermutung an.', 'Tap your prediction first.'), x0, y + 4, w, { size: 13.5, color: s.warn ? v.th.series[1] : v.th.muted, weight: s.warn ? 700 : 400, maxH: bottom - y - 4 });
    return;
  }
  if (s.ask) {
    const ok = s.guess === 'n2';
    label(v, ok ? T(v, '✓ Richtig: Stickstoff.', '✓ Right: nitrogen.') : T(v, '✗ Es ist Stickstoff.', '✗ It is nitrogen.'), x0, y + 8, { size: 14, weight: 700, color: ok ? v.th.series[2] : v.th.series[1] });
    y += 26;
  }
  // Raum wählen
  const tilesH = r.w >= 300 ? 34 : 30;
  const per = r.w >= 380 ? 5 : 3;
  const gap = 5;
  const tw = (w - (per - 1) * gap) / per;
  ROOMS.forEach((id, i) => {
    const row = Math.floor(i / per);
    const col = i % per;
    const rr = { x: x0 + col * (tw + gap), y: y + row * (tilesH + gap), w: tw, h: tilesH };
    const sel = s.room === id;
    v.g.save();
    roundRect(v.g, rr.x, rr.y, rr.w, rr.h, 8);
    v.g.fillStyle = sel ? withAlpha(accent, v.th.dark ? 0.26 : 0.14) : withAlpha(v.th.text, 0.04);
    v.g.fill();
    v.g.strokeStyle = sel ? accent : withAlpha(v.th.text, 0.18);
    v.g.lineWidth = sel ? 2 : 1;
    v.g.stroke();
    v.g.restore();
    const name = loc(v, ROOM[id].name);
    let size = 12.5;
    while (size > 11 && measure(v, name, size, 600) > rr.w - 6) size -= 0.5;
    const shown = measure(v, name, size, 600) > rr.w - 4 ? name.split(' ')[0]! : name;
    label(v, shown, rr.x + rr.w / 2, rr.y + rr.h / 2, { size, align: 'center', weight: sel ? 700 : 500 });
    v.hit(`room:${id}`, rr, name);
  });
  y += Math.ceil(ROOMS.length / per) * (tilesH + gap) + 8;
  const room = ROOM[s.room];
  label(v, `${cap(loc(v, room.name))}: ${loc(v, room.note)}`, x0, y + 8, { size: 13.5, weight: 650 });
  y += 26;
  const lit = (x: number) => {
    if (x >= 1000) return `${v.fmt.num(Math.round(x), 0)} L`;
    if (x >= 10) return `${v.fmt.num(x, 1)} L`;
    if (x >= 0.1) return `${v.fmt.num(x, 2)} L`;
    return `${v.fmt.num(x * 1000, x * 1000 >= 10 ? 0 : 1)} mL`;
  };
  for (const p of PARTS) {
    if (y > bottom - 14) break;
    const vol = partVolume(p, room.litres, s.simple);
    v.g.save();
    v.g.fillStyle = partColor(v, p);
    v.g.beginPath();
    v.g.arc(x0 + 5, y + 8, 5, 0, Math.PI * 2);
    v.g.fill();
    v.g.restore();
    const name = cap(loc(v, PART_NAME[p]));
    const val = lit(vol);
    const vw = measure(v, val, 13.5, 650);
    label(v, measure(v, name, 13.5) > w - vw - 30 ? cap(loc(v, { de: 'CO₂', en: 'CO₂' })) : name, x0 + 16, y + 8, { size: 13.5 });
    label(v, val, x0 + w, y + 8, { size: 13.5, weight: 650, align: 'right' });
    y += 22;
  }
  y += 6;
  if (y < bottom - 16) {
    const mass = airMass(room.litres);
    const massText = mass >= 1000 ? `${v.fmt.num(mass / 1000, mass >= 10000 ? 0 : 1)} kg` : `${v.fmt.num(mass, mass < 10 ? 1 : 0)} g`;
    const txt = s.simple
      ? T(v, `Luft ist ein Stoff: Sie hat eine Masse. ${loc(v, room.full)} wiegt etwa ${massText}.`, `Air is a substance: it has a mass. ${loc(v, room.full)} weighs about ${massText}.`)
      : T(v, `Masse der Luft: ${v.fmt.num(room.litres, 0)} L · 1,2 g/L = ${massText}.`, `Mass of the air: ${v.fmt.num(room.litres, 0)} L · 1.2 g/L = ${massText}.`);
    const used = paragraph(v, txt, x0, y, w, { size: 13.5, color: v.th.muted, maxH: bottom - y });
    // Foto des gewählten Gefäßes in der freien Fläche darunter (nur wenn sie reicht)
    const photo = v.image(s.room);
    const free = bottom - (y + used) - 10;
    if (photo && photo.width > 0 && free >= 56) {
      const side = Math.min(free, 110, w);
      const box = { x: x0 + (w - side) / 2, y: y + used + 8 + (free - side) / 2, w: side, h: side };
      v.g.save();
      roundRect(v.g, box.x, box.y, box.w, box.h, 10);
      v.g.clip();
      drawImageFit(v.g, photo, box, 'cover');
      v.g.restore();
    }
  }
}
