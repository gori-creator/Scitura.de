/**
 * Ansicht „Versuch Stärkeabbau“: Gemisch aus Stärke und Amylase im Wasserbad, alle
 * paar Sekunden oder Minuten ein Tropfen auf die Tüpfelplatte mit Iodlösung.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, clipTo, label, paragraph } from '../../../sim-core/bio';
import { drawTestTube, drawTubeRack, fitTubeRack, mixColor } from '../../../sim-core/chem';
import { fit, frame, type EnzView } from './common';
import { drawDropper, drawSpotPlate, drawWaterBath, iodineColor } from './lab';
import { firstClear, starchLeft, WELLS } from './model';
import { benchCard } from './scene-temp';

export interface TestRun {
  T: number;
  pH: number;
  /** gemessene Zeit in min, null = in der Messzeit nicht entfärbt */
  t: number | null;
  /** Dauer der Messung in min */
  max: number;
}

export interface TestState {
  T: number;
  pH: number;
  /** Abstand der Proben in Minuten */
  step: number;
  /** vergangene Zeit in Minuten */
  t: number;
  log: readonly TestRun[];
}

/** Ergebnis, soweit es bis zur Zeit t schon zu sehen ist */
export function seenClear(s: Pick<TestState, 'T' | 'pH' | 'step' | 't'>): number | null {
  const c = firstClear(s.T, s.pH, s.step);
  return c !== null && c <= s.t + 1e-9 ? c : null;
}

export const testDuration = (step: number): number => step * (WELLS - 1);

export function drawTest(v: EnzView, r: Rect, s: TestState): void {
  const f = frame(r);
  const { pad, gap, inner } = f;
  const full = r.w - 2 * pad;
  const H = r.h - 2 * pad;
  const lab: Rect = f.narrow ? { x: pad, y: pad, w: full, h: Math.round((H - 2 * gap) * 0.35) } : { x: pad, y: pad, w: Math.round((full - gap) * 0.52), h: Math.round((H - gap) * 0.63) };
  const plate: Rect = f.narrow ? { x: pad, y: lab.y + lab.h + gap, w: full, h: Math.round((H - 2 * gap) * 0.41) } : { x: lab.x + lab.w + gap, y: pad, w: full - gap - lab.w, h: lab.h };
  const info: Rect = { x: pad, y: plate.y + plate.h + gap, w: full, h: r.h - pad - plate.y - plate.h - gap };
  const g = v.g;
  const dark = v.th.dark;

  // Labortisch
  const cap = f.narrow ? 24 : 42;
  const bench: Rect = { ...lab, h: lab.h - cap };
  benchCard(v, lab, (bench.h * 0.74) / lab.h, (edge) => {
    const floor = edge + (bench.y + bench.h - edge) * 0.55;
    const rackW = fitTubeRack(3, bench.w * 0.42, bench.h * 0.78);
    const starch = dark ? '#c9ccd2' : '#f3f1ea';
    const enzyme = mixColor(bioColors(v.th).protein, dark ? '#c9d6dc' : '#ffffff', 0.62);
    const buffer = mixColor(bioColors(v.th).water, dark ? '#c9d6e6' : '#ffffff', 0.72);
    drawTubeRack(g, {
      x: bench.x + bench.w * 0.02,
      bottom: floor,
      w: rackW,
      theme: v.th,
      image: v.image('rack'),
      tube: (i, p) => {
        drawTestTube(g, { x: p.x, y: p.bottom, h: p.h, w: p.w, theme: v.th, level: 0.52, liquid: [starch, enzyme, buffer][i]! });
      },
    });
    const bw = bench.w * 0.36;
    const bh = bench.h * 0.56;
    const bx = bench.x + bench.w * 0.47;
    const share = starchLeft(s.t, s.T, s.pH);
    drawWaterBath(v, bx, floor, bw, bh, s.T, (w) => {
      const th = Math.min((w.bottom - w.top) * 1.9, floor - bench.y - 14);
      drawTestTube(g, { x: bx + bw * 0.42, y: w.bottom - 4, h: th, w: Math.min(24, bw * 0.16), theme: v.th, level: 0.5, liquid: mixColor(starch, enzyme, v.hide ? 0.4 : 0.3 + 0.4 * (1 - share)) });
    });
    drawDropper(v, bench.x + bench.w * 0.915, floor, Math.min(bench.h * 0.42, bench.w * 0.24));
    // Beschriftung unter der Szene auf eigenem Grund
    g.fillStyle = dark ? '#141b26' : '#ffffff';
    g.fillRect(lab.x, lab.y + lab.h - cap, lab.w, cap);
  });
  paragraph(v, v.tr(f.narrow ? 'vSetupShort' : 'vSetup'), lab.x + inner, lab.y + lab.h - cap + 5, lab.w - 2 * inner, { size: 12.5, maxH: cap - 6, lineHeight: 16, color: v.th.muted });

  // Tüpfelplatte
  const accent = v.th.series[3]!;
  card(v, plate, accent);
  const py = cardTitle(v, plate, v.tr('vPlate'), accent, v.tr('vPlateShort'));
  const clock = v.tr('vClock', { t: v.fmt.fixed(s.t, 1) });
  label(v, clock, plate.x + inner, py + 7, { size: 14, weight: 680 });
  label(v, v.tr('vWells'), plate.x + plate.w - inner, py + 7, { size: 12, align: 'right', color: v.th.muted });
  const colors = Array.from({ length: WELLS }, (_, i) => (i * s.step <= s.t + 1e-9 ? iodineColor(v, starchLeft(i * s.step, s.T, s.pH)) : null));
  const box: Rect = { x: plate.x + inner, y: py + 20, w: plate.w - 2 * inner, h: plate.y + plate.h - py - 20 - 30 };
  const wells = drawSpotPlate(v, box, 4, colors);
  const seen = seenClear(s);
  wells.forEach((w, i) => {
    label(v, v.fmt.num(i * s.step, 1), w.x, w.y + w.r + 9, { size: 12, weight: 600, align: 'center', color: dark ? '#1b2330' : v.th.text });
    if (!v.hide && seen !== null && Math.abs(i * s.step - seen) < 1e-9) {
      g.save();
      g.strokeStyle = v.th.series[2]!;
      g.lineWidth = 3;
      g.beginPath();
      g.arc(w.x, w.y, w.r + 2, 0, Math.PI * 2);
      g.stroke();
      g.restore();
    }
  });
  // Farbskala der Iodprobe
  const sy = plate.y + plate.h - 17;
  const t1 = v.tr('vMuch');
  const t2 = v.tr('vNone');
  const l1 = label(v, t1, plate.x + inner, sy, { size: 12, color: v.th.muted });
  const l2 = label(v, t2, plate.x + plate.w - inner, sy, { size: 12, color: v.th.muted, align: 'right' });
  const gx = plate.x + inner + l1 + 8;
  const gw = plate.w - 2 * inner - l1 - l2 - 16;
  if (gw > 20) {
    const bar = g.createLinearGradient(gx, 0, gx + gw, 0);
    for (let i = 0; i <= 8; i++) bar.addColorStop(i / 8, iodineColor(v, Math.pow(1 - i / 8, 1.5)));
    g.fillStyle = bar;
    g.fillRect(gx, sy - 5, gw, 10);
  }

  // Ergebnis und eigene Messungen
  card(v, info, v.th.series[2]!);
  clipTo(v, info, () => {
    const picS = Math.min(info.h - 34, f.narrow ? 0 : 78);
    const listW = f.narrow ? 0 : 250;
    const w = info.w - 2 * inner - listW - (picS > 30 ? picS * 2 + 26 : 0);
    const ended = s.t >= testDuration(s.step) - 1e-9;
    const head = v.hide ? v.tr('vHeadHidden') : seen !== null ? v.tr('vHeadDone', { t: v.fmt.num(seen, 1) }) : ended ? v.tr('vHeadNever', { t: v.fmt.num(testDuration(s.step), 1) }) : v.tr(s.t > 0 ? 'vHeadRun' : 'vHeadStart');
    const y = cardTitle(v, { ...info, w: w + 2 * inner }, head, v.th.series[2]!);
    const text = v.hide ? v.tr('vHidden') : seen !== null ? v.tr('vDone') : ended ? v.tr(s.T > 55 ? 'vNeverHot' : s.T < 12 ? 'vNeverCold' : 'vNever') : v.tr('vHow');
    const last = f.narrow && s.log.length && !v.hide ? 20 : 0;
    paragraph(v, text, info.x + inner, y, w, { size: 13.5, maxH: info.y + info.h - y - 6 - last });
    if (last) label(v, `${v.tr('vLog')}: ${runText(v, s.log[s.log.length - 1]!)}`, info.x + inner, info.y + info.h - 14, { size: 12, color: v.th.muted });
    if (f.narrow) return;
    // Messwerte dieser Sitzung
    const lx = info.x + inner + w + 14;
    g.strokeStyle = withAlpha(v.th.text, 0.12);
    g.lineWidth = 1;
    g.beginPath();
    g.moveTo(lx - 8, info.y + 14);
    g.lineTo(lx - 8, info.y + info.h - 14);
    g.stroke();
    label(v, v.tr('vLog'), lx, info.y + 23, { size: 13.5, weight: 650 });
    const rows = v.hide ? [] : s.log.slice(-Math.max(1, Math.floor((info.h - 44) / 19)));
    if (!rows.length) paragraph(v, v.tr('vLogEmpty'), lx, info.y + 38, listW - 24, { size: 12.5, color: v.th.muted, maxH: info.h - 46 });
    rows.forEach((x, i) => {
      const q = runText(v, x);
      label(v, q, lx, info.y + 46 + i * 19, { size: fit(v, q, 13, listW - 22) });
    });
    if (picS > 30) {
      const px = info.x + info.w - inner - 2 * picS - 8;
      food(v, 'potato', px, info.y + (info.h - 18 - picS) / 2 + 2, picS);
      food(v, 'bread', px + picS + 8, info.y + (info.h - 18 - picS) / 2 + 2, picS);
      label(v, v.tr('vFood'), px + picS + 4, info.y + (info.h - 18 + picS) / 2 + 12, { size: 12, align: 'center', color: v.th.muted });
    }
  });
}

/** „30 °C, pH 6,8: 4 min“ */
function runText(v: EnzView, x: TestRun): string {
  return v.tr(x.t === null ? 'vRunNever' : 'vRun', { T: v.fmt.num(x.T, 0), p: v.fmt.num(x.pH, 1), t: v.fmt.num(x.t ?? x.max, 1) });
}

/** Lebensmittel mit Stärke: Foto oder Zeichnung */
function food(v: EnzView, key: 'potato' | 'bread', x: number, y: number, s: number): void {
  const g = v.g;
  const img = v.image(key);
  if (img && img.width > 0) {
    const k = Math.min(s / img.width, s / img.height);
    g.drawImage(img, x + (s - img.width * k) / 2, y + (s - img.height * k) / 2, img.width * k, img.height * k);
    return;
  }
  const cx = x + s / 2;
  const cy = y + s * 0.55;
  const base = key === 'potato' ? '#c99a5b' : '#b8763a';
  g.save();
  const gr = g.createRadialGradient(cx - s * 0.15, cy - s * 0.15, 0, cx, cy, s * 0.5);
  gr.addColorStop(0, mixColor(base, '#ffffff', 0.4));
  gr.addColorStop(0.7, base);
  gr.addColorStop(1, mixColor(base, '#000000', 0.3));
  g.fillStyle = gr;
  g.beginPath();
  if (key === 'potato') g.ellipse(cx, cy, s * 0.45, s * 0.32, -0.25, 0, Math.PI * 2);
  else {
    g.moveTo(cx - s * 0.34, cy + s * 0.36);
    g.lineTo(cx - s * 0.34, cy - s * 0.05);
    g.bezierCurveTo(cx - s * 0.55, cy - s * 0.38, cx + s * 0.55, cy - s * 0.38, cx + s * 0.34, cy - s * 0.05);
    g.lineTo(cx + s * 0.34, cy + s * 0.36);
    g.closePath();
  }
  g.fill();
  if (key === 'bread') {
    g.fillStyle = mixColor(base, '#fff1d8', 0.75);
    g.beginPath();
    g.moveTo(cx - s * 0.28, cy + s * 0.3);
    g.lineTo(cx - s * 0.28, cy - s * 0.04);
    g.bezierCurveTo(cx - s * 0.44, cy - s * 0.3, cx + s * 0.44, cy - s * 0.3, cx + s * 0.28, cy - s * 0.04);
    g.lineTo(cx + s * 0.28, cy + s * 0.3);
    g.closePath();
    g.fill();
  } else {
    g.fillStyle = mixColor(base, '#3a2200', 0.45);
    for (const [a, b] of [[-0.2, -0.08], [0.12, 0.06], [0.24, -0.12]] as const) {
      g.beginPath();
      g.ellipse(cx + a * s, cy + b * s, s * 0.022, s * 0.014, 0, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}
