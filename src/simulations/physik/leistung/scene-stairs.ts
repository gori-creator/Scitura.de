/** Ansicht „Treppe“: Treppenhaus mit Person, Leistungsvergleich und dieselbe Treppe in anderer Zeit. */
import { drawPersonPhoto, roundRect, scaledSprite, subText, text as rawText, withAlpha, type Rect } from '../../../sim-core';
import { box, foot, footRect, joules, layout, nf, q, table, watts, type Params, type View } from './common';
import { paceRows, power, REFERENCES, RISE, stairFlights, stairPose, TREAD } from './physics';
import type { ImageKey } from './tiles';

/** Stufenhöhe einer Treppenstufe in m. */
const STEP_H = RISE;

/** Stand der Bewegung: Zeit seit dem Start und ob die Person oben ist. */
export interface Run {
  t: number;
  done: boolean;
}

/**
 * Schrittposen auf der Treppe in der Reihenfolge eines Schritts (Bildpixel: Scheitel, Ankerfuß).
 * Der Code verteilt jede Stufe gleichmäßig auf alle vorhandenen Posen.
 */
const STAIR_POSES: { key: ImageKey; foot: 'stand' | 'land'; top: number; sole: number; x: number }[] = [
  // beide Füße nebeneinander auf der Stufe (Runde 11)
  { key: 'climber3', foot: 'stand', top: 62, sole: 960, x: 266 },
  // Standbein auf der Stufe, das andere Bein hebt sich (Runde 11)
  { key: 'climber4', foot: 'stand', top: 63, sole: 960, x: 115 },
  // Standbein auf der Stufe, das andere Knie hoch
  { key: 'climber', foot: 'stand', top: 61, sole: 960, x: 125 },
  // abdrücken, der vordere Fuß setzt auf der übernächsten Stufe auf
  { key: 'climber2', foot: 'land', top: 65, sole: 721, x: 395 },
];

/** Ohne Foto der Person: ein Punkt zeigt, wie weit der Aufstieg ist. */
function marker(v: View, x: number, y: number): void {
  v.g.beginPath();
  v.g.arc(x, y - 9, 9, 0, Math.PI * 2);
  v.g.fillStyle = v.th.series[0]!;
  v.g.fill();
}

/** Treppenhaus im Schrägbild: Läufe mit echten Stufen, nach höchstens 11 Stufen ein Wendepodest. */
function drawStairs(v: View, r: Rect, p: Params, run: Run): void {
  const g = v.g;
  const th = v.th;
  const { done, t } = run;
  const n = Math.max(1, Math.round(p.h / STEP_H));
  const flights = stairFlights(n);
  const twoWay = flights.length > 1;
  const D = 0.9; // Podesttiefe
  const WF = 1.1; // Laufbreite
  const GAP = 0.12; // Treppenauge
  const SL = 0.2; // Dicke von Podest und Laufplatte
  const CX = 0.36; // Schrägbild: Tiefe nach links oben
  const CZ = 0.22;
  const dBack = WF + GAP;
  const dMax = twoWay ? dBack + WF : WF;
  const xL = D;
  const xR = xL + (flights[0]! - 1) * TREAD;
  const padL = 10;
  const padR = 54;
  const padT = 30;
  const padB = 26;
  const worldW = xR + D + dMax * CX;
  const s = Math.max(20, Math.min((r.w - padL - padR) / worldW, (0.5 * (r.h - padT - padB)) / 1.75));
  const u = done ? 1 : Math.min(1, t / p.t);
  const pose = stairPose(flights, u);
  const top = n * RISE;
  // Kamera: Füße etwas unter der Mitte, unten Erdgeschoss, oben das letzte Podest
  const VH = (r.h - padT - padB) / s;
  const zb = Math.max(0, Math.min(pose.z + 1.0 - VH * 0.5, top + 2.1 + dMax * CZ - VH));
  // Treppenhaus mittig in die Bühne setzen
  const ox = Math.max(0, (r.w - padL - padR - worldW * s) / 2);
  const X = (x: number, d: number) => r.x + padL + ox + (x - d * CX + dMax * CX) * s;
  const Y = (z: number, d: number) => r.y + r.h - padB - (z - zb + d * CZ) * s;
  // Stein: Terrazzo-Foto als Muster (Trittfläche hell, Setzstufe und Seiten abgedunkelt);
  // ohne Foto flache Grautöne
  const stoneImg = v.image('stone');
  let stone: CanvasPattern | null = null;
  if (stoneImg) {
    const tile = Math.max(48, Math.round(0.8 * s));
    stone = g.createPattern(scaledSprite(stoneImg, tile, tile, v.dpr), 'repeat');
    stone?.setTransform(new DOMMatrix().scale(1 / v.dpr));
  }
  const darkVeil = th.dark ? withAlpha(th.bg, 0.5) : null;
  const layers = (flat: string, shade: number): (string | CanvasPattern)[] =>
    stone ? [stone, ...(shade ? [withAlpha(th.text, shade)] : []), ...(darkVeil ? [darkVeil] : [])] : [flat];
  const tread = layers(withAlpha(th.muted, 0.13), 0);
  const riser = layers(withAlpha(th.muted, 0.42), 0.26);
  const side = layers(withAlpha(th.muted, 0.27), 0.13);
  const edge = withAlpha(th.text, 0.5);
  const fillAll = (fills: (string | CanvasPattern)[]) => {
    for (const f of fills) {
      g.fillStyle = f;
      g.fill();
    }
  };
  const quad = (pts: [number, number, number][], fills: (string | CanvasPattern)[]) => {
    g.beginPath();
    pts.forEach(([x, z, d], i) => (i ? g.lineTo(X(x, d), Y(z, d)) : g.moveTo(X(x, d), Y(z, d))));
    g.closePath();
    fillAll(fills);
    g.stroke();
  };
  // Lauf k: Richtung, Startkante, Tiefe und Grundhöhe (in Stufen)
  const info = flights.map((f, k) => {
    const dir = k % 2 === 0 ? 1 : -1;
    const base = flights.slice(0, k).reduce((a, b) => a + b, 0);
    return { f, dir, xs: dir > 0 ? xL : xR, d0: dir > 0 ? 0 : dBack, base };
  });
  const riserX = (k: number, j: number) => info[k]!.xs + info[k]!.dir * (j - 1) * TREAD;
  const footX = (k: number, j: number) => info[k]!.xs + info[k]!.dir * (j - 0.5) * TREAD;
  /** Platte (Boden oder Podest): Oberseite hell, Vorderkante und linke Stirnseite dunkler. */
  const slab = (x0: number, x1: number, z: number, d0: number, d1: number) => {
    quad([[x0, z, d0], [x1, z, d0], [x1, z, d1], [x0, z, d1]], tread);
    quad([[x0, z - SL, d0], [x0, z - SL, d1], [x0, z, d1], [x0, z, d0]], riser);
    quad([[x0, z, d0], [x1, z, d0], [x1, z - SL, d0], [x0, z - SL, d0]], side);
  };
  const drawFlight = (k: number) => {
    const { f, dir, d0, base } = info[k]!;
    const d1 = d0 + WF;
    for (let j = 1; j <= f; j++) {
      const xa = riserX(k, j);
      const z0 = (base + j - 1) * RISE;
      // Setzstufe (nur die zur Kamera gewandte Seite ist sichtbar) und Trittfläche
      if (dir > 0) quad([[xa, z0, d0], [xa, z0 + RISE, d0], [xa, z0 + RISE, d1], [xa, z0, d1]], riser);
      if (j < f) quad([[xa, z0 + RISE, d0], [xa + dir * TREAD, z0 + RISE, d0], [xa + dir * TREAD, z0 + RISE, d1], [xa, z0 + RISE, d1]], tread);
    }
    // Seitenansicht des Laufs (Sägezahn oben, schräge Laufplatte unten)
    const xe = riserX(k, f);
    const pts: [number, number][] = [[info[k]!.xs - dir * TREAD, base * RISE - SL]];
    for (let j = 1; j <= f; j++) {
      const xa = riserX(k, j);
      pts.push([xa, (base + j - 1) * RISE], [xa, (base + j) * RISE]);
      if (j < f) pts.push([xa + dir * TREAD, (base + j) * RISE]);
    }
    pts.push([xe, (base + f) * RISE - SL]);
    g.beginPath();
    pts.forEach(([x, z], i) => (i ? g.lineTo(X(x, d0), Y(z, d0)) : g.moveTo(X(x, d0), Y(z, d0))));
    g.closePath();
    fillAll(side);
    g.stroke();
  };
  const drawRail = (k: number) => {
    const { f, base, d0 } = info[k]!;
    const d = d0 + 0.05;
    const nose = (j: number) => [riserX(k, j), (base + j) * RISE] as const;
    g.strokeStyle = withAlpha(th.text, 0.65);
    g.lineWidth = 1.2;
    for (let j = 1; j <= f; j += 3) {
      const [x, z] = nose(j);
      g.beginPath();
      g.moveTo(X(x, d), Y(z, d));
      g.lineTo(X(x, d), Y(z + 0.9, d));
      g.stroke();
    }
    const [xa, za] = nose(1);
    const [xb, zb2] = nose(f);
    g.lineWidth = 2.5;
    g.beginPath();
    g.moveTo(X(xa, d), Y(za + 0.9, d));
    g.lineTo(X(xb, d), Y(zb2 + 0.9, d));
    g.stroke();
    g.strokeStyle = edge;
    g.lineWidth = 1;
  };
  g.save();
  g.beginPath();
  g.rect(r.x, r.y, r.w - padR + 8, r.h);
  g.clip();
  // Hintergrund: Treppenhaus einer Schule (links verankert: Fenster und Wand), aufgehellt,
  // damit die gezeichnete Treppe davor klar bleibt
  const wall = v.image('stairwell');
  if (wall) {
    const bw = r.w - padR + 8;
    const k = Math.max(bw / wall.width, r.h / wall.height);
    g.drawImage(scaledSprite(wall, wall.width * k, wall.height * k, v.dpr), r.x, r.y + (r.h - wall.height * k) / 2, wall.width * k, wall.height * k);
    g.fillStyle = withAlpha(th.bg, th.dark ? 0.62 : 0.38);
    g.fillRect(r.x, r.y, bw, r.h);
  }
  g.strokeStyle = edge;
  g.lineWidth = 1;
  g.lineJoin = 'round';
  // Erdgeschoss, Wendepodeste, oberstes Geschoss
  slab(0, xR + D, 0, 0, dMax);
  info.forEach(({ f, dir, base }, k) => {
    const z = (base + f) * RISE;
    if (k < info.length - 1) {
      if (dir > 0) slab(xR, xR + D, z, 0, dMax);
      else slab(0, xL, z, 0, dMax);
    } else {
      const xe = riserX(k, f);
      if (dir > 0) slab(xe, xR + D, z, 0, dMax);
      else slab(0, xe, z, 0, dMax);
    }
  });
  // hintere Läufe, dann vordere (näher an der Kamera); Läufe, auf denen die Person gerade
  // nicht geht, blasser, damit das Treppenhaus ruhig bleibt
  const now = pose.kind === 'turn' && pose.turn >= 0.5 ? pose.flight + 1 : pose.flight;
  const faded = (k: number) => (g.globalAlpha = k === now ? 1 : 0.45);
  for (const k of info.keys()) if (info[k]!.dir < 0) {
    faded(k);
    drawFlight(k);
    drawRail(k);
  }
  for (const k of info.keys()) if (info[k]!.dir > 0) {
    faded(k);
    drawFlight(k);
  }
  g.globalAlpha = 1;
  // Person: zwei Haltungen je Stufe, auf dem Podest von vorn (dreht sich), oben von vorn
  const climber = v.image('climber');
  const front = v.image('front');
  const veil = th.dark ? withAlpha(th.bg, 0.3) : undefined;
  const ph = 1.75 * s;
  const scale = ph / (960 - 61);
  const fl = info[pose.flight]!;
  const mid = (k: number) => info[k]!.d0 + WF / 2;
  if (pose.kind === 'turn' || pose.kind === 'top') {
    const k = pose.flight;
    const dd = pose.kind === 'turn' ? mid(k) + (mid(k + 1) - mid(k)) * pose.turn : mid(k);
    const fx = X(footX(k, fl.f), dd);
    const fy = Y((fl.base + fl.f) * RISE, dd);
    if (front) drawPersonPhoto(g, front, { x: fx, footY: fy, h: ph, top: 25, bottom: 990, footX: 190, dpr: v.dpr, veil });
    else if (climber) {
      const dir = pose.kind === 'turn' && pose.turn >= 0.5 ? -fl.dir : fl.dir;
      drawPersonPhoto(g, climber, { x: fx, footY: fy, h: ph, top: 61, bottom: 960, footX: 125, flip: dir < 0, dpr: v.dpr, veil });
    } else marker(v, fx, fy);
  } else {
    // Schrittposen: die Stufe wird gleichmäßig auf die vorhandenen Fotos verteilt (2 oder 4).
    // Jede Pose hängt an einem Fuß: „stand“ = Standbein auf der aktuellen Stufe,
    // „land“ = der vordere Fuß setzt auf der übernächsten Stufe auf (oben höchstens das Podest).
    const d = mid(pose.flight);
    const flip = fl.dir < 0;
    const poses = STAIR_POSES.map((q) => ({ ...q, img: v.image(q.key) })).filter((q) => q.img);
    if (poses.length) {
      const q = poses[Math.min(poses.length - 1, Math.floor(pose.phase * poses.length))]!;
      const j = q.foot === 'land' ? Math.min(pose.stand + 2, fl.f) : pose.stand;
      drawPersonPhoto(g, q.img!, { x: X(footX(pose.flight, j), d), footY: Y((fl.base + j) * RISE, d), h: scale * (q.sole - q.top), top: q.top, bottom: q.sole, footX: q.x, flip, dpr: v.dpr, veil });
    } else {
      const fx = X(footX(pose.flight, pose.stand), d);
      const fy = Y((fl.base + pose.stand) * RISE, d);
      marker(v, fx, fy);
    }
  }
  // Geländer der vorderen Läufe liegt vor der Person
  for (const k of info.keys()) if (info[k]!.dir > 0) {
    faded(k);
    drawRail(k);
  }
  g.globalAlpha = 1;
  g.restore();
  // Höhenmesser rechts: ganze Höhe h, gefüllt bis zur Höhe der Person
  const gx = r.x + r.w - 22;
  const gy0 = r.y + r.h - padB;
  const gy1 = r.y + padT + 18;
  const gz = Math.min(1, pose.z / top);
  g.fillStyle = withAlpha(th.muted, 0.2);
  roundRect(g, gx - 5, gy1, 10, gy0 - gy1, 5);
  g.fill();
  g.fillStyle = th.series[0]!;
  roundRect(g, gx - 5, gy0 - (gy0 - gy1) * gz, 10, (gy0 - gy1) * gz, 5);
  g.fill();
  subText(g, `h = ${nf(v, p.h, 1)} m`, gx + 8, gy1 - 12, { size: 13, family: th.font, weight: 700, color: th.text, align: 'right', halo: th.bg });
  // aktuelle Höhe am Pegel (oben steht schon h)
  if (gz < 0.92) subText(g, `${nf(v, pose.z, 1)} m`, gx - 9, gy0 - (gy0 - gy1) * gz, { size: 11, family: th.font, weight: 700, color: th.series[0]!, align: 'right', halo: th.bg });
  subText(g, v.tr('steps', { n }), r.x + padL, r.y + r.h - 9, { size: 12, family: th.font, weight: 600, color: th.muted, align: 'left', halo: th.bg });
  const tt = done ? p.t : Math.min(t, p.t);
  subText(g, `t = ${nf(v, tt, 1)} s`, r.x + padL, r.y + 18, { size: 14, family: th.font, weight: 700, color: th.text, align: 'left', halo: th.bg });
}


function drawBars(v: View, r: Rect, p: Params): void {
  const g = v.g;
  const th = v.th;
  const P = power(p.m, p.h, p.t);
  const items = [...REFERENCES.map((q) => ({ name: v.lang === 'de' ? q.de : q.en, P: q.P, you: false })), ...(v.veiled ? [] : [{ name: v.tr('you'), P, you: true }])].sort((a, b) => a.P - b.P);
  const lMin = 0;
  const lMax = 7;
  const labW = Math.min(150, r.w * 0.38);
  const x0 = r.x + labW + 12;
  const x1 = r.x + r.w - 16;
  const top = r.y + 4;
  const bottom = r.y + r.h - 38;
  const step = (bottom - top) / items.length;
  const bh = Math.max(6, Math.min(22, step - 5));
  const X = (v: number) => x0 + ((Math.log10(Math.max(v, 1)) - lMin) / (lMax - lMin)) * (x1 - x0);
  // Gitterlinien je Zehnerpotenz
  g.strokeStyle = withAlpha(th.muted, 0.35);
  g.lineWidth = 1;
  for (let e = lMin; e <= lMax; e++) {
    g.beginPath();
    g.moveTo(X(10 ** e), top - 4);
    g.lineTo(X(10 ** e), bottom + 4);
    g.stroke();
    const lab = e === 0 ? '1' : e < 3 ? String(10 ** e) : e < 6 ? `${10 ** (e - 3)}k` : `${10 ** (e - 6)}M`;
    // schmal nur jede zweite Zehnerpotenz beschriften
    if ((x1 - x0) / (lMax - lMin) >= 30 || e % 2 === 1) rawText(g, lab, X(10 ** e), bottom + 16, { font: `500 12px ${th.font}`, color: th.muted });
  }
  g.font = `600 12px ${th.font}`;
  const ax = g.measureText(v.tr('axis')).width < r.w - 16 ? v.tr('axis') : v.tr('axisShort');
  rawText(g, ax, r.x + r.w / 2, bottom + 32, { font: `600 12px ${th.font}`, color: th.muted });
  items.forEach((it, i) => {
    const y = top + i * step;
    g.fillStyle = it.you ? th.series[0]! : withAlpha(th.series[1]!, 0.55);
    g.fillRect(x0, y, Math.max(2, X(it.P) - x0), bh);
    subText(g, it.name, x0 - 8, y + bh / 2, { size: 12, family: th.font, weight: it.you ? 700 : 500, color: it.you ? th.series[0]! : th.text, align: 'right', halo: th.bg });
  });
}


export function drawTreppe(v: View, r: Rect, p: Params, run: Run): void {
  const lay = layout(v, r, v.compact ? { a: 0.3, b: 0.27 } : { a: 0.45 });
  drawStairs(v, lay.a, p, run);
  box(v, lay.b);
  drawBars(v, lay.b, p);
  const rows = paceRows(p.m, p.h, p.t);
  const used = table(v, lay.t, {
    head: [v.tr('col_time'), v.tr('col_work'), v.tr('col_power')],
    rows: rows.map((row, i) => ({ cells: [`${nf(v, row.t, 1)}\u00a0s`, joules(v, row.W), watts(v, row.P)], active: i === 1 })),
  });
  foot(v, footRect(v, lay, used), v.tr('msg_stairs'), ['stopwatch', 'ergometer', 'horse']);
}
