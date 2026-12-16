/**
 * Ansicht „Düngung und Nitrat“: Minimumtonne (Dauben für Stickstoff, Phosphor
 * und Kalium; die kürzeste Daube bestimmt den Wasserstand und damit den
 * Ertrag), Ertragskurve Weizen über der Stickstoffgabe, Werte Ertrag,
 * Aufnahme und Überschuss, Nitrat im Sickerwasser mit Grenzwert 50 mg/L.
 * Der Nitrat-Balken bleibt verdeckt, bis die Vermutung „Mehr Dünger = mehr
 * Ertrag?“ abgegeben ist.
 */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { card, cardTitle, clipTo, darkTone, label, lightTone, loc, measure, paragraph, T, tabBar, wrap, type View } from './common';
import { bar } from './devices';
import { harvest, MITSCHERLICH, nitrateMgL, nitrateSteps, NITRATE_LIMIT, Y_MAX, type Harvest, type MainNutrient, type ReserveId } from './model';
import { drawSide, type SideSpec } from './scene-side';

export interface DueViewState {
  fert: Record<MainNutrient, number>;
  reserve: ReserveId;
  /** Sickerwasser in mm im Jahr */
  seep: number;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
  /** Reiter auf schmaler Bühne: 0 Tonne und Ertrag, 1 Nitrat und Ergebnis */
  tab: number;
}

export const DUE_GUESS_NAME: Record<'immer' | 'flach', { de: string; en: string }> = {
  immer: { de: 'Ja, immer mehr Ertrag', en: 'Yes, always more yield' },
  flach: { de: 'Nein, der Ertrag flacht ab', en: 'No, the yield levels off' },
};

export const N_MAX = 300;

const NUT: readonly MainNutrient[] = ['N', 'P', 'K'];

interface Lay {
  barrel: Rect;
  yield: Rect;
  nitrate: Rect;
  side: Rect;
}

function layout(r: Rect): Lay {
  const pad = 10;
  if (r.w >= 560) {
    const lw = Math.round((r.w - 3 * pad) * 0.34);
    const rw = r.w - 3 * pad - lw;
    const yh = Math.round((r.h - 3 * pad) * 0.5);
    const bh = r.h - 3 * pad - yh;
    const nw = Math.round((rw - pad) * 0.5);
    return {
      barrel: { x: pad, y: pad, w: lw, h: r.h - 2 * pad },
      yield: { x: 2 * pad + lw, y: pad, w: rw, h: yh },
      nitrate: { x: 2 * pad + lw, y: 2 * pad + yh, w: nw, h: bh },
      side: { x: 3 * pad + lw + nw, y: 2 * pad + yh, w: rw - nw - pad, h: bh },
    };
  }
  // schmal: zwei Reiter mit je zwei Karten übereinander
  const w = r.w - 2 * pad;
  const y0 = 2 * pad + 34;
  const rest = r.h - y0 - 2 * pad;
  const h1 = Math.round(rest * 0.46);
  const h2 = rest - h1;
  return {
    barrel: { x: pad, y: y0, w, h: h1 },
    yield: { x: pad, y: y0 + h1 + pad, w, h: h2 },
    nitrate: { x: pad, y: y0, w, h: h1 },
    side: { x: pad, y: y0 + h1 + pad, w, h: h2 },
  };
}

export function drawDuengungView(v: View, r: Rect, s: DueViewState): void {
  const lay = layout(r);
  const h = harvest(s.fert, s.reserve);
  const done = s.ask ? s.guess !== 'offen' : true;
  if (r.w < 560) {
    tabBar(v, { x: 10, y: 10, w: r.w - 20, h: 34 }, [T(v, 'Tonne und Ertrag', 'Barrel and yield'), done ? T(v, 'Nitrat, Ergebnis', 'Nitrate, result') : T(v, '● Nitrat, Vermutung', '● Nitrate, prediction')], s.tab);
    if (s.tab === 1) {
      drawNitrate(v, lay.nitrate, s, h, done);
      drawSide(v, lay.side, sideSpec(v, s, h, done));
    } else {
      drawBarrel(v, lay.barrel, s, h);
      drawYield(v, lay.yield, s, h, done);
    }
    return;
  }
  drawBarrel(v, lay.barrel, s, h);
  drawYield(v, lay.yield, s, h, done);
  drawNitrate(v, lay.nitrate, s, h, done);
  drawSide(v, lay.side, sideSpec(v, s, h, done));
}

/* ------------------------------------------------------------------ */
/* Minimumtonne und Weizen                                             */
/* ------------------------------------------------------------------ */

function drawBarrel(v: View, r: Rect, _s: DueViewState, h: Harvest): void {
  const g = v.g;
  const accent = v.th.series[2]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Minimumtonne', 'Minimum barrel'), accent);
  clipTo(v, r, () => {
    const pad = 14;
    const wide = r.w >= 300 && r.h > 200;
    const noteText = T(v, `Die kürzeste Daube bestimmt den Wasserstand und den Ertrag: ${v.fmt.fixed(h.yield, 1)} t/ha. Begrenzt: ${loc(v, MITSCHERLICH[h.limiting].name)}.`, `The shortest stave sets the water level and the yield: ${v.fmt.fixed(h.yield, 1)} t/ha. Limiting: ${loc(v, MITSCHERLICH[h.limiting].name)}.`);
    const fullNote = wide || r.h > 250;
    const textH = fullNote ? Math.min(78, wrap(v, noteText, r.w - 2 * pad, 12.5).length * 15 + 4) : 32;
    const area: Rect = { x: r.x + pad, y: y0 + 22, w: r.w - 2 * pad, h: r.y + r.h - y0 - 22 - textH - 8 };
    const wheatW = Math.min(110, area.w * 0.3);
    const bw = Math.min(area.w - wheatW - 10, 190);
    const stave = bw / 3;
    const bx = area.x + Math.max(0, (area.w - wheatW - 10 - bw) / 2);
    const base = area.y + area.h - 18;
    const H = Math.max(40, area.h - 34);
    const wood = mixColor(v.th.series[3]!, darkTone(v), v.th.dark ? 0.3 : 0.2);
    const level = Math.min(h.factors.N, h.factors.P, h.factors.K);
    NUT.forEach((n, i) => {
      const f = h.factors[n];
      const sh = f * H;
      const x = bx + i * stave;
      g.save();
      roundRect(g, x + 1, base - sh, stave - 2, sh, 4);
      g.fillStyle = mixColor(wood, i % 2 ? darkTone(v) : lightTone(v), 0.08);
      g.fill();
      const lim = n === h.limiting;
      g.strokeStyle = lim ? v.th.series[1]! : withAlpha(v.th.text, 0.5);
      g.lineWidth = lim ? 3 : 1.2;
      g.stroke();
      g.restore();
      label(v, `${v.fmt.num(f * 100, 0)} %`, x + stave / 2, base - sh - 9, { size: 12, align: 'center', weight: lim ? 800 : 600, color: lim ? v.th.series[1] : v.th.text, halo: true });
      label(v, n, x + stave / 2, base + 10, { size: 13, align: 'center', weight: 700 });
    });
    // Wasserstand = kürzeste Daube
    g.save();
    g.beginPath();
    g.rect(bx, base - level * H, bw, level * H);
    g.fillStyle = withAlpha(mixColor(v.th.series[0]!, lightTone(v), v.th.dark ? 0.05 : 0.3), 0.9);
    g.fill();
    g.strokeStyle = v.th.series[0]!;
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(bx - 6, base - level * H);
    g.lineTo(bx + bw + 6, base - level * H);
    g.stroke();
    g.restore();
    // Reifen
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.5);
    g.lineWidth = 2.2;
    const hoopBase = Math.max(level, 0.18) * H;
    for (const f of [0.22, 0.62]) {
      g.beginPath();
      g.moveTo(bx - 3, base - f * hoopBase);
      g.lineTo(bx + bw + 3, base - f * hoopBase);
      g.stroke();
    }
    g.restore();
    // Weizen: Höhe wächst mit dem Ertrag
    drawWheat(v, { x: bx + bw + 10, y: area.y, w: wheatW, h: area.h }, Math.max(0.15, h.yield / Y_MAX));
    const note = noteText;
    if (fullNote) paragraph(v, note, r.x + pad, r.y + r.h - textH - 2, r.w - 2 * pad, { size: 12.5, maxH: textH + 6, color: v.th.muted });
    else paragraph(v, T(v, `Begrenzt: ${loc(v, MITSCHERLICH[h.limiting].name)}`, `Limiting: ${loc(v, MITSCHERLICH[h.limiting].name)}`), r.x + pad, r.y + r.h - textH - 2, r.w - 2 * pad, { size: 12.5, maxH: textH, color: v.th.muted });
  });
}

/** Weizenähren: Foto, sonst gezeichnet; `grow` 0…1 skaliert die Höhe */
function drawWheat(v: View, b: Rect, grow: number): void {
  const g = v.g;
  const img = v.image('weizen');
  const hh = b.h * (0.45 + 0.55 * grow);
  const base = b.y + b.h - 18;
  if (img && img.width > 0) {
    const sc = Math.min(b.w / img.width, hh / img.height);
    g.drawImage(img, b.x + (b.w - img.width * sc) / 2, base - img.height * sc, img.width * sc, img.height * sc);
    return;
  }
  const gold = mixColor(v.th.series[3]!, lightTone(v), 0.25);
  const stem = mixColor(v.th.series[2]!, v.th.series[3]!, 0.4);
  g.save();
  for (let i = 0; i < 3; i++) {
    const x = b.x + b.w * (0.2 + i * 0.3);
    const top = base - hh * (0.85 + (i === 1 ? 0.15 : 0) - i * 0.02);
    g.strokeStyle = stem;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(x, base);
    g.quadraticCurveTo(x + (i - 1) * 4, (base + top) / 2, x + (i - 1) * 3, top + 8);
    g.stroke();
    // Ähre: Körner paarweise
    for (let k = 0; k < 6; k++) {
      const yy = top + k * 7;
      for (const sd of [-1, 1]) {
        g.fillStyle = gold;
        g.strokeStyle = withAlpha(mixColor(gold, darkTone(v), 0.5), 0.8);
        g.lineWidth = 0.9;
        g.beginPath();
        g.ellipse(x + (i - 1) * 3 + sd * 4, yy, 2.6, 5.2, sd * 0.4, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
  }
  g.restore();
  label(v, T(v, 'Weizen', 'wheat'), b.x + b.w / 2, base + 10, { size: 12, align: 'center', color: v.th.muted });
}

/* ------------------------------------------------------------------ */
/* Ertragskurve                                                        */
/* ------------------------------------------------------------------ */

/** `done`: erst nach der Vermutung zeigt die Karte Ertragskurve und N-Überschuss (sonst wäre die Antwort verraten) */
function drawYield(v: View, r: Rect, s: DueViewState, h: Harvest, done: boolean): void {
  const g = v.g;
  const accent = v.th.series[0]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Ertrag, Aufnahme und Überschuss', 'Yield, uptake and surplus'), accent, T(v, 'Ertrag', 'Yield'));
  clipTo(v, r, () => {
    const pad = 14;
    // Werte
    const items: [string, string, string?][] = [
      [T(v, 'Ertrag', 'Yield'), `${v.fmt.fixed(h.yield, 1)} t/ha`],
      [T(v, 'N-Aufnahme', 'N uptake'), `${v.fmt.num(h.uptake, 0)} kg/ha`],
      [T(v, 'N-Überschuss', 'N surplus'), done ? `${v.fmt.fixed(h.surplus, 1)} kg/ha` : '?', done && h.surplus > 40 ? v.th.series[1] : undefined],
    ];
    const cw = (r.w - 2 * pad) / 3;
    items.forEach(([name, val, col], i) => {
      label(v, name, r.x + pad + i * cw, y0 + 6, { size: 12, color: v.th.muted });
      label(v, val, r.x + pad + i * cw, y0 + 24, { size: 16, weight: 700, color: col });
    });
    const top = y0 + 38;
    const c: Rect = { x: r.x + pad + 30, y: top + 4, w: r.w - 2 * pad - 38, h: r.y + r.h - top - 36 };
    if (c.h < 30) return;
    const X = (n: number) => c.x + (n / N_MAX) * c.w;
    const Y = (t: number) => c.y + c.h - (t / Y_MAX) * c.h;
    g.save();
    roundRect(g, c.x, c.y, c.w, c.h, 4);
    g.fillStyle = withAlpha(v.th.text, v.th.dark ? 0.05 : 0.03);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    for (const t of [5, 10]) {
      g.beginPath();
      g.moveTo(c.x, Y(t));
      g.lineTo(c.x + c.w, Y(t));
      g.stroke();
    }
    // Ertragskurve über N bei den eingestellten P- und K-Gaben
    const curve = (fn: (n: number) => number, ymax: number) => {
      g.beginPath();
      for (let n = 0; n <= N_MAX; n += 5) {
        const x = X(n);
        const y = c.y + c.h - (fn(n) / ymax) * c.h;
        if (n === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
    };
    if (done && !s.simple) {
      // Überschuss (rechte Achse 0 … 250 kg N/ha)
      curve((n) => harvest({ ...s.fert, N: n }, s.reserve).surplus, 250);
      g.strokeStyle = v.th.series[1]!;
      g.lineWidth = 2;
      g.setLineDash([6, 4]);
      g.stroke();
      g.setLineDash([]);
    }
    if (done) {
      curve((n) => harvest({ ...s.fert, N: n }, s.reserve).yield, Y_MAX);
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2.8;
      g.stroke();
    }
    g.restore();
    // aktueller Punkt
    const px = X(s.fert.N);
    const py = Y(h.yield);
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.45);
    g.lineWidth = 1;
    g.setLineDash([4, 4]);
    g.beginPath();
    g.moveTo(px, c.y + c.h);
    g.lineTo(px, py);
    g.lineTo(c.x, py);
    g.stroke();
    g.setLineDash([]);
    g.beginPath();
    g.arc(px, py, 6, 0, Math.PI * 2);
    g.fillStyle = v.th.series[0]!;
    g.fill();
    g.strokeStyle = v.th.bg;
    g.lineWidth = 2;
    g.stroke();
    if (done && !s.simple) {
      const sy = c.y + c.h - (h.surplus / 250) * c.h;
      g.beginPath();
      g.arc(px, sy, 5, 0, Math.PI * 2);
      g.fillStyle = v.th.series[1]!;
      g.fill();
      g.stroke();
    }
    g.restore();
    // Achsen
    for (const t of [0, 5, 10]) label(v, String(t), c.x - 6, Y(t), { size: 12, align: 'right', color: v.th.muted });
    for (const n of [0, 100, 200, 300]) label(v, String(n), X(n), c.y + c.h + 10, { size: 12, align: 'center', color: v.th.muted });
    label(v, T(v, 'Stickstoffdünger in kg/ha', 'nitrogen fertiliser in kg/ha'), c.x + c.w / 2, c.y + c.h + 25, { size: 12, align: 'center', color: v.th.muted });
    label(v, 't/ha', c.x - 6, c.y + c.h / 2 - 22, { size: 12, align: 'right', color: v.th.series[0], weight: 650 });
    if (!done) label(v, T(v, 'Kurve nach deiner Vermutung', 'curve after your prediction'), c.x + c.w / 2, c.y + c.h / 2, { size: 13, align: 'center', color: v.th.muted, weight: 650, halo: true });
    if (done && !s.simple) label(v, T(v, 'gestrichelt: N-Überschuss (0 bis 250 kg/ha)', 'dashed: N surplus (0 to 250 kg/ha)'), c.x + c.w - 4, c.y + c.h - 30, { size: 12, align: 'right', color: v.th.series[1], weight: 650, halo: true });
  });
}

/* ------------------------------------------------------------------ */
/* Nitrat im Sickerwasser                                              */
/* ------------------------------------------------------------------ */

function drawNitrate(v: View, r: Rect, s: DueViewState, h: Harvest, done: boolean): void {
  const g = v.g;
  const accent = v.th.series[1]!;
  card(v, r, accent);
  const y0 = cardTitle(v, r, T(v, 'Nitrat im Sickerwasser', 'Nitrate in seepage water'), accent, T(v, 'Nitrat', 'Nitrate'));
  clipTo(v, r, () => {
    const pad = 14;
    const w = r.w - 2 * pad;
    const nitrate = nitrateMgL(h.surplus, s.seep);
    const grains = v.image('duenger');
    if (grains && grains.width > 0) g.drawImage(grains, r.x + r.w - 40, r.y + 8, 30, 30);
    const scaleMax = Math.max(200, Math.ceil((nitrate * 1.1) / 50) * 50);
    const by = y0 + 44;
    const bh = 24;
    wrap(v, done ? T(v, `Sickerwasser ${v.fmt.num(s.seep, 0)} mm im Jahr, Überschuss ${v.fmt.fixed(h.surplus, 1)} kg N/ha`, `seepage ${v.fmt.num(s.seep, 0)} mm a year, surplus ${v.fmt.fixed(h.surplus, 1)} kg N/ha`) : T(v, `Sickerwasser ${v.fmt.num(s.seep, 0)} mm im Jahr`, `seepage ${v.fmt.num(s.seep, 0)} mm a year`), w, 12.5)
      .slice(0, 2)
      .forEach((ln, i) => label(v, ln, r.x + pad, y0 + 6 + i * 15, { size: 12.5, color: v.th.muted }));
    const limX = r.x + pad + (NITRATE_LIMIT / scaleMax) * w;
    if (done) {
      bar(v, { x: r.x + pad, y: by, w, h: bh }, nitrate / scaleMax, nitrate > NITRATE_LIMIT ? v.th.series[1]! : v.th.series[2]!, `${v.fmt.num(nitrate, 0)} mg/L`, NITRATE_LIMIT / scaleMax, true);
    } else {
      g.save();
      roundRect(g, r.x + pad, by, w, bh, 4);
      g.fillStyle = withAlpha(v.th.text, 0.07);
      g.fill();
      g.setLineDash([5, 4]);
      g.strokeStyle = withAlpha(v.th.text, 0.4);
      g.stroke();
      g.restore();
      label(v, T(v, '? erst vermuten', '? predict first'), r.x + pad + 8, by + bh / 2, { size: 12.5, weight: 700, color: v.th.muted });
    }
    // Grenzlinie 50 mg/L
    g.save();
    g.strokeStyle = v.th.text;
    g.lineWidth = 2.4;
    g.beginPath();
    g.moveTo(limX, by - 6);
    g.lineTo(limX, by + bh + 6);
    g.stroke();
    g.restore();
    const lim = T(v, `Grenzwert ${NITRATE_LIMIT} mg/L`, `limit ${NITRATE_LIMIT} mg/L`);
    const lw = measure(v, lim, 12.5, 700);
    label(v, lim, Math.min(Math.max(limX, r.x + pad + lw / 2), r.x + r.w - pad - lw / 2), by + bh + 16, { size: 12.5, align: 'center', weight: 700 });
    if (done) {
      const over = nitrate > NITRATE_LIMIT;
      const msg = over ? T(v, `${v.fmt.fixed(nitrate / NITRATE_LIMIT, 1)}-facher Grenzwert: als Trinkwasser nicht zulässig`, `${v.fmt.fixed(nitrate / NITRATE_LIMIT, 1)} times the limit: not allowed as drinking water`) : T(v, 'unter dem Grenzwert', 'below the limit');
      const msgLines = wrap(v, msg, w, 13).slice(0, 2);
      msgLines.forEach((ln, i) => label(v, ln, r.x + pad, by + bh + 36 + i * 16, { size: 13, weight: 700, color: over ? v.th.series[1] : v.th.series[2] }));
      const eqY = by + bh + 36 + msgLines.length * 16 + 2;
      if (!s.simple && r.h > 150) {
        // Die Rechnung nutzt genau die gezeigten (gerundeten) Zahlen, damit sie nachrechenbar stimmt.
        const { surplus, factor, result: shown } = nitrateSteps(h.surplus, s.seep);
        const f = v.fmt;
        const eq = [
          T(v, `c ≈ Überschuss · ${f.num(factor, 1)} : Sickerwasser`, `c ≈ surplus × ${f.num(factor, 1)} ÷ seepage`),
          T(v, `= ${f.num(surplus, 1)} · ${f.num(factor, 1)} : ${f.num(s.seep, 0)} ≈ ${f.num(shown, 0)} mg/L`, `= ${f.num(surplus, 1)} × ${f.num(factor, 1)} ÷ ${f.num(s.seep, 0)} ≈ ${f.num(shown, 0)} mg/L`),
        ];
        // nur so viele Zeilen, wie in die Karte passen (am Handy sonst über der nächsten Karte)
        const room = Math.max(0, Math.floor((r.y + r.h - 8 - eqY) / 15));
        eq.slice(0, Math.min(2, room)).forEach((ln, i) => label(v, ln, r.x + pad, eqY + i * 15, { size: 12.5, color: v.th.muted }));
      }
    }
  });
}

/* ------------------------------------------------------------------ */
/* Vermutung und Ergebnis                                              */
/* ------------------------------------------------------------------ */

function sideSpec(v: View, s: DueViewState, h: Harvest, done: boolean): SideSpec {
  const nitrate = nitrateMgL(h.surplus, s.seep);
  const over = nitrate > NITRATE_LIMIT;
  const pct = (h.yield / Y_MAX) * 100;
  return {
    accent: v.th.series[2]!,
    question: T(v, 'Mehr Dünger gibt mehr Ertrag. Stimmt das immer?', 'More fertiliser gives more yield. Is that always true?'),
    options: (['immer', 'flach'] as const).map((id) => ({ id, text: loc(v, DUE_GUESS_NAME[id]) })),
    guess: s.guess,
    ask: s.ask,
    done,
    started: false,
    hintIdle: T(v, 'Verstelle die Regler für Stickstoff, Phosphor und Kalium.', 'Move the sliders for nitrogen, phosphorus and potassium.'),
    warn: s.warn,
    result: {
      head: over ? T(v, `Nitrat ${v.fmt.num(nitrate, 0)} mg/L: über dem Grenzwert`, `Nitrate ${v.fmt.num(nitrate, 0)} mg/L: above the limit`) : T(v, `Ertrag ${v.fmt.fixed(h.yield, 1)} t/ha, Nitrat ${v.fmt.num(nitrate, 0)} mg/L`, `Yield ${v.fmt.fixed(h.yield, 1)} t/ha, nitrate ${v.fmt.num(nitrate, 0)} mg/L`),
      right: 'flach',
      text: T(
        v,
        `${h.limiting === 'N' ? 'Die Ertragskurve flacht ab: Zusätzlicher Stickstoff bringt immer weniger Korn.' : `Die Ertragskurve bleibt flach: Mehr Stickstoff hilft nicht, denn ${loc(v, MITSCHERLICH[h.limiting].name)} liegt im Minimum.`} Was die Pflanze nicht aufnimmt, ist Überschuss (${v.fmt.fixed(h.surplus, 1)} kg N/ha) und wird als Nitrat ausgewaschen.`,
        `${h.limiting === 'N' ? 'The yield curve levels off: extra nitrogen gives less and less grain.' : `The yield curve stays flat: more nitrogen does not help, because ${loc(v, MITSCHERLICH[h.limiting].name)} is in the minimum.`} What the plant does not take up is surplus (${v.fmt.fixed(h.surplus, 1)} kg N/ha) and is washed out as nitrate.`,
      ),
    },
    table: {
      head: ['', T(v, 'Wert', 'value'), T(v, 'bedeutet', 'means')],
      rows: [
        [T(v, 'Ertrag', 'Yield'), `${v.fmt.fixed(h.yield, 1)} t/ha`, T(v, `${v.fmt.num(pct, 0)} % vom Höchstertrag`, `${v.fmt.num(pct, 0)} % of the maximum`), false],
        [T(v, 'Überschuss', 'Surplus'), `${v.fmt.fixed(h.surplus, 1)} kg N/ha`, T(v, 'wird ausgewaschen', 'is washed out'), h.surplus > 40],
        [T(v, 'Nitrat', 'Nitrate'), `${v.fmt.num(nitrate, 0)} mg/L`, over ? T(v, 'über dem Grenzwert', 'above the limit') : T(v, 'unter dem Grenzwert', 'below the limit'), over],
      ],
    },
  };
}
