/**
 * Ansicht „Schaltung“: Zellen in Reihe und parallel. Jede Reihe (Strang)
 * schaltet `series` Zellen hintereinander, `parallel` Stränge liegen
 * nebeneinander zwischen zwei Sammelschienen. Rechts der Rechenweg:
 * Spannung addiert sich in Reihe, Kapazität parallel, Energie = U · Q.
 */
import { roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { flowDots } from './circuit';
import { battery, cellShape, pack, packCode, SHORT_NAME, SUBSTANCE_COLORS, type BatteryId } from './model';
import { card, linesCard, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

type Img = HTMLImageElement | null | undefined;

/** Farbe der Hülle je Zelltyp (zur Unterscheidung, aus dem Theme). */
function sleeveColor(t: Theme, id: BatteryId): string {
  switch (id) {
    case 'zinc-carbon':
      return mixColor(t.series[1]!, t.bg, 0.25);
    case 'alkaline':
      return mixColor(t.series[3]!, '#000000', 0.25);
    case 'nimh':
      return mixColor(t.series[2]!, t.bg, 0.2);
    case 'li-ion':
      return mixColor(t.series[0]!, t.bg, 0.15);
    case 'lfp':
      return mixColor(t.series[4]!, t.bg, 0.15);
    default:
      return SUBSTANCE_COLORS.plastic;
  }
}

/**
 * Eine Zelle liegend (Plus rechts). Foto, wenn vorhanden (gedreht), sonst
 * gezeichnet: Hülle in Typfarbe, Pluskappe, Spannungsaufdruck.
 */
export function drawLyingCell(g: CanvasRenderingContext2D, t: Theme, r: Box, id: BatteryId, img: Img, label: string): void {
  const plates = cellShape(id) === 'plates';
  if (img && !plates) {
    // Foto steht aufrecht (Plus oben): um −90° drehen, damit Plus rechts liegt
    g.save();
    g.translate(r.x + r.w / 2, r.y + r.h / 2);
    g.rotate(Math.PI / 2);
    const s = Math.min(r.h / img.width, r.w / img.height);
    g.drawImage(img, (-img.width * s) / 2, (-img.height * s) / 2, img.width * s, img.height * s);
    g.restore();
  } else if (plates) {
    // Bleizelle als Kasten mit zwei Polen
    g.save();
    g.fillStyle = SUBSTANCE_COLORS.plastic;
    roundRect(g, r.x, r.y + r.h * 0.12, r.w, r.h * 0.88, 5);
    g.fill();
    g.fillStyle = SUBSTANCE_COLORS.lead;
    g.fillRect(r.x + r.w * 0.12, r.y, r.w * 0.16, r.h * 0.14);
    g.fillRect(r.x + r.w * 0.72, r.y, r.w * 0.16, r.h * 0.14);
    g.restore();
    subText(g, '−', r.x + r.w * 0.2, r.y + r.h * 0.38, { size: r.h * 0.3, family: t.font, weight: 800, color: '#ffffff' });
    subText(g, '+', r.x + r.w * 0.8, r.y + r.h * 0.38, { size: r.h * 0.3, family: t.font, weight: 800, color: '#ffffff' });
  } else {
    g.save();
    const c = sleeveColor(t, id);
    const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, mixColor(c, '#ffffff', 0.25));
    grad.addColorStop(0.5, c);
    grad.addColorStop(1, mixColor(c, '#000000', 0.3));
    g.fillStyle = grad;
    roundRect(g, r.x, r.y, r.w * 0.94, r.h, r.h * 0.18);
    g.fill();
    g.fillStyle = SUBSTANCE_COLORS.steel;
    roundRect(g, r.x + r.w * 0.93, r.y + r.h * 0.3, r.w * 0.07, r.h * 0.4, 2);
    g.fill();
    g.restore();
    subText(g, '+', r.x + r.w * 0.84, r.y + r.h * 0.5, { size: r.h * 0.42, family: t.font, weight: 800, color: '#ffffff' });
  }
  subText(g, label, r.x + r.w * 0.45, r.y + r.h * 0.5 + (plates ? r.h * 0.12 : 0), {
    size: Math.max(9, Math.min(13, r.h * 0.34)),
    family: t.font,
    weight: 700,
    color: '#ffffff',
    halo: withAlpha('#000000', 0.35),
    haloWidth: 3,
  });
}

export interface PackViewOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  id: BatteryId;
  series: number;
  parallel: number;
  img: Img;
  /** Foto der passenden Anwendung (rechts unten, klein), optional. */
  appImg?: Img;
  appLabel?: string;
  phase: number;
  flowing: boolean;
  hide: boolean;
  fmt: (v: number, d: number) => string;
  narrow: boolean;
}

/** Zellenfeld und Rechenweg. */
export function drawPackView(g: CanvasRenderingContext2D, o: PackViewOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const b = battery(o.id);
  const p = pack(o.id, o.series, o.parallel);
  const ns = Math.max(1, Math.round(o.series));
  const np = Math.max(1, Math.round(o.parallel));
  const split = o.narrow ? 0.5 : 0.58;
  const area: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * split } : { x: o.box.x, y: o.box.y, w: o.box.w * split, h: o.box.h };
  const side: Box = o.narrow
    ? { x: o.box.x, y: o.box.y + o.box.h * split + 8, w: o.box.w, h: o.box.h * (1 - split) - 8 }
    : { x: o.box.x + o.box.w * split + 10, y: o.box.y, w: o.box.w * (1 - split) - 10, h: o.box.h };
  card(g, t, area);
  // Zellenfeld
  const padX = 50;
  const usableW = area.w - 2 * padX;
  const cellW = Math.min(110, usableW / ns - 10);
  const cellH = Math.min(cellW * 0.4, (area.h - 110) / np - 14);
  const rowGap = Math.max(10, Math.min(30, (area.h - 110 - np * cellH) / Math.max(1, np)));
  const stringW = ns * cellW + (ns - 1) * 10;
  const x0 = area.x + (area.w - stringW) / 2;
  const top = area.y + 50 + (area.h - 110 - (np * cellH + (np - 1) * rowGap)) / 2;
  const busL = x0 - 22;
  const busR = x0 + stringW + 22;
  const rc = roleColors(t);
  const wireC = withAlpha(t.text, 0.65);
  g.save();
  g.lineWidth = 3;
  g.lineCap = 'round';
  for (let j = 0; j < np; j++) {
    const y = top + j * (cellH + rowGap);
    for (let i = 0; i < ns; i++) {
      const x = x0 + i * (cellW + 10);
      drawLyingCell(g, t, { x, y, w: cellW, h: cellH }, o.id, o.img, `${o.fmt(b.nominal, 1)} V`);
      if (i < ns - 1) {
        g.strokeStyle = wireC;
        g.beginPath();
        g.moveTo(x + cellW, y + cellH / 2);
        g.lineTo(x + cellW + 10, y + cellH / 2);
        g.stroke();
      }
    }
    // Strang an die Sammelschienen
    g.strokeStyle = wireC;
    g.beginPath();
    g.moveTo(busL, y + cellH / 2);
    g.lineTo(x0, y + cellH / 2);
    g.moveTo(x0 + stringW, y + cellH / 2);
    g.lineTo(busR, y + cellH / 2);
    g.stroke();
  }
  const yTop = top + cellH / 2;
  const yBot = top + (np - 1) * (cellH + rowGap) + cellH / 2;
  g.strokeStyle = wireC;
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(busL, yTop - 2);
  g.lineTo(busL, yBot + 2);
  g.moveTo(busR, yTop - 2);
  g.lineTo(busR, yBot + 2);
  g.stroke();
  g.restore();
  // Anschlüsse
  const outY = area.y + area.h - 32;
  const leftPath = [
    { x: busL, y: yBot },
    { x: busL, y: outY },
    { x: area.x + area.w / 2 - 78, y: outY },
  ];
  const rightPath = [
    { x: busR, y: yBot },
    { x: busR, y: outY },
    { x: area.x + area.w / 2 + 78, y: outY },
  ];
  g.save();
  g.strokeStyle = wireC;
  g.lineWidth = 3;
  for (const path of [leftPath, rightPath]) {
    g.beginPath();
    path.forEach((pt, i) => (i ? g.lineTo(pt.x, pt.y) : g.moveTo(pt.x, pt.y)));
    g.stroke();
  }
  g.restore();
  flowDots(g, t, leftPath, o.phase, false, o.flowing);
  flowDots(g, t, rightPath, o.phase, true, o.flowing);
  subText(g, '−', area.x + area.w / 2 - 68, outY, { size: 18, family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 4 });
  subText(g, '+', area.x + area.w / 2 + 68, outY, { size: 18, family: t.font, weight: 800, color: rc.ox, halo: t.bg, haloWidth: 4 });
  const uTxt = o.hide ? 'U = ?' : `U = ${o.fmt(p.voltage, 1)} V`;
  subText(g, uTxt, area.x + area.w / 2, outY, { size: 14, family: t.font, weight: 800, color: t.text, halo: t.bg, haloWidth: 4 });
  // Kopfzeile
  const title = `${SHORT_NAME[o.id][o.lang]} · ${packCode(ns, np)} · ${p.cells} ${de ? (p.cells === 1 ? 'Zelle' : 'Zellen') : p.cells === 1 ? 'cell' : 'cells'}`;
  subText(g, title, area.x + 16, area.y + 20, { size: 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  if (ns > 1)
    subText(g, de ? `${ns} in Reihe → Spannung ×${ns}` : `${ns} in series → voltage ×${ns}`, area.x + 16, area.y + 38, { size: 11.5, family: t.font, weight: 600, color: rc.ox, align: 'left' });
  if (np > 1)
    subText(g, de ? `${np} parallel → Kapazität ×${np}` : `${np} in parallel → capacity ×${np}`, area.x + area.w - 16, area.y + 38, {
      size: 11.5,
      family: t.font,
      weight: 600,
      color: rc.red,
      align: 'right',
    });
  // Rechenweg
  const f = o.fmt;
  const lines: CardLine[] = [
    { label: de ? 'Eine Zelle' : 'One cell', text: `${f(b.nominal, 2)} V · ${f(b.capacity, b.capacity < 10 ? 1 : 0)} Ah${o.hide ? '' : ` · ${f(b.nominal * b.capacity, 2)} Wh`}` },
    { label: de ? 'Spannung (Reihe)' : 'Voltage (series)', text: `U = ${ns} · ${f(b.nominal, 2)} V = ${f(p.voltage, 2)} V`, hidden: o.hide, color: rc.ox, bold: true },
    { label: de ? 'Kapazität (parallel)' : 'Capacity (parallel)', text: `Q = ${np} · ${f(b.capacity, 1)} Ah = ${f(p.capacity, 1)} Ah`, hidden: o.hide, color: rc.red, bold: true },
    { label: de ? 'Energie' : 'Energy', text: `W = U · Q = ${f(p.voltage, 2)} V · ${f(p.capacity, 1)} Ah = ${f(p.energy, p.energy < 100 ? 1 : 0)} Wh`, hidden: o.hide, bold: true },
    { label: de ? 'Masse und Innenwiderstand' : 'Mass and internal resistance', text: `m ≈ ${f(p.mass, p.mass < 1 ? 3 : 1)} kg · Rᵢ = ${f(p.resistance * 1000, 0)} mΩ`, hidden: o.hide },
    {
      text: de
        ? 'In Reihe fließt durch jede Zelle derselbe Strom; parallel teilen sich die Stränge den Strom. Die Energie wächst in beiden Fällen mit der Zahl der Zellen.'
        : 'In series the same current flows through every cell; in parallel the strings share the current. Either way the energy grows with the number of cells.',
      color: t.muted,
    },
  ];
  if (o.appImg !== undefined && o.appLabel) lines.push({ label: de ? 'Beispiel' : 'Example', text: o.appLabel });
  linesCard(g, t, side, de ? 'Rechnung' : 'Calculation', lines, rc.electron);
}
