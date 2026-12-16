/**
 * Ansicht „Versuch“: Halogenalkane in ethanolischer Silbernitrat-Lösung.
 * Die frei werdenden Halogenid-Ionen fallen als Silberhalogenid aus; die
 * Trübung wächst je nach Abgangsgruppe und Substrat verschieden schnell.
 * Stoppuhr, Wasserbad, Zoom auf die Teilchen und Tabelle der Zeiten.
 */
import { drawBathPhoto } from './bath-photo';
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawAtom, drawTestTube, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, loc, paragraph, pill, wrap, type View } from './common';
import { AG_CLASS, AG_HALIDE, AG_NAME, AG_SERIES, AG_SHORT, precipitationEquation, SILVER_HALIDE, SUBSTRATE_CLASS, VISIBLE, type AgSample, type AgSeries, type LeavingGroup } from './model';

export interface ExperimentState {
  series: AgSeries;
  warm: boolean;
  /** verstrichene Zeit im Versuch (s) */
  time: number;
  /** Anteil der möglichen Fällung je Glas (0…1) */
  extent: readonly number[];
  /** Zeitpunkt der ersten sichtbaren Trübung je Glas oder null */
  cloudAt: readonly (number | null)[];
  /** gewähltes Glas (Zoom) */
  selected: number;
  running: boolean;
  numbers: boolean;
}

/** Farbe des Niederschlags (Stofffarbe, nicht aus dem Theme ableitbar). */
export function precipitateColor(v: View, x: LeavingGroup): string {
  const base = x === 'Cl' ? '#f3f3ef' : x === 'Br' ? '#efe4b0' : '#e6cf3c';
  return v.th.dark ? mixColor(base, '#000000', 0.12) : base;
}

function drawBench(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const wall = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    wall.addColorStop(0, v.th.dark ? '#1b2330' : '#eef2f6');
    wall.addColorStop(1, v.th.dark ? '#141a24' : '#dfe5ec');
    g.fillStyle = wall;
    g.fillRect(r.x, r.y, r.w, r.h);
    g.fillStyle = v.th.dark ? '#2a313c' : '#c9cfd6';
    g.fillRect(r.x, r.y + r.h * 0.86, r.w, r.h * 0.14);
  }
  g.restore();
}

function drawRack(v: View, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const img = v.image('staender');
  if (img) {
    drawImageFit(g, img, { x, y: y - h * 0.2, w, h: h * 1.2 }, 'contain');
    return;
  }
  const wood = v.th.dark ? '#7a5a3a' : '#b98a5a';
  g.save();
  g.fillStyle = wood;
  roundRect(g, x, y, w, h * 0.16, 4);
  g.fill();
  roundRect(g, x, y + h * 0.82, w, h * 0.18, 4);
  g.fill();
  g.fillStyle = mixColor(wood, '#000000', 0.2);
  g.fillRect(x + 4, y + h * 0.16, 8, h * 0.66);
  g.fillRect(x + w - 12, y + h * 0.16, 8, h * 0.66);
  g.restore();
}

/** Wasserbad hinter den Gläsern: Foto oder gezeichnetes Becken mit Wasser und Dampf. */
function drawWaterBath(v: View, r: Rect, time: number): void {
  const g = v.g;
  const img = v.image('wasserbad');
  const waterCol = withAlpha('#7fb8e6', v.th.dark ? 0.4 : 0.45);
  // Foto: Schale füllt die Breite der Gläser, ihr Innenboden liegt auf der Standlinie der Gläser
  // (r.y + r.h − 8); zu schmal (sehr kleine Fläche) → gezeichnete Ersatzgrafik
  const photoH = ((r.h - 8) / 0.62) * 1.1;
  const photo = img ? drawBathPhoto(g, img, r.x, r.y + r.h - 8 - (356 / 704) * photoH, r.w, photoH, waterCol, 462) : null;
  if (!photo) {
    g.save();
    g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.22 : 0.16);
    roundRect(g, r.x, r.y + r.h * 0.35, r.w, r.h * 0.65, 8);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.35);
    g.lineWidth = 1.5;
    roundRect(g, r.x, r.y + r.h * 0.2, r.w, r.h * 0.8, 8);
    g.stroke();
    g.restore();
  }
  // Dampf
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.25);
  g.lineWidth = 2;
  for (let i = 0; i < 4; i++) {
    const x = r.x + r.w * (0.2 + i * 0.2);
    const ph = time * 1.3 + i;
    const steamY = photo ? photo.Y(110) : r.y + r.h * 0.2;
    g.beginPath();
    for (let k = 0; k <= 10; k++) {
      const yy = steamY - k * 4;
      const xx = x + Math.sin(ph + k * 0.6) * 4;
      if (k === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/** Stoppuhr (gezeichnet, sie zeigt eine Messgröße). */
function drawStopwatch(v: View, cx: number, cy: number, R: number, t: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = v.th.bg;
  g.strokeStyle = v.th.text;
  g.lineWidth = 2;
  g.beginPath();
  g.arc(cx, cy, R, 0, Math.PI * 2);
  g.fill();
  g.stroke();
  g.fillStyle = v.th.text;
  g.fillRect(cx - 4, cy - R - 7, 8, 6);
  for (let k = 0; k < 12; k++) {
    const a = (k / 12) * Math.PI * 2;
    g.beginPath();
    g.moveTo(cx + Math.sin(a) * R * 0.78, cy - Math.cos(a) * R * 0.78);
    g.lineTo(cx + Math.sin(a) * R * 0.92, cy - Math.cos(a) * R * 0.92);
    g.stroke();
  }
  const a = ((t % 60) / 60) * Math.PI * 2;
  g.strokeStyle = v.th.series[1]!;
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx, cy);
  g.lineTo(cx + Math.sin(a) * R * 0.8, cy - Math.cos(a) * R * 0.8);
  g.stroke();
  g.restore();
}

/** Zeitangabe: unter 1 min in s, sonst min und s. */
export function formatTime(v: Pick<View, 'fmt'>, t: number): string {
  if (t < 60) return `${v.fmt.num(t, t < 10 ? 1 : 0)} s`;
  const m = Math.floor(t / 60);
  const s = Math.floor(t - m * 60);
  return `${m} min ${s.toString().padStart(2, '0')} s`;
}

export function drawExperiment(v: View, r: Rect, s: ExperimentState): void {
  const g = v.g;
  // Schmal nach Seitenverhältnis: Bei 700 px Fenster ist die Fläche breit (≈ 610 × 370), gestapelt würde alles flachgedrückt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w : Math.max(280, r.w * 0.36);
  const mainR: Rect = narrow ? { x: r.x, y: r.y, w: r.w, h: r.h * 0.46 } : { x: r.x, y: r.y, w: r.w - sideW - 12, h: r.h };
  const sideR: Rect = narrow ? { x: r.x, y: r.y + mainR.h + 10, w: r.w, h: r.h - mainR.h - 10 } : { x: r.x + r.w - sideW, y: r.y, w: sideW, h: r.h };
  const samples = AG_SERIES[s.series];

  drawBench(v, mainR);
  label(v, v.tr(s.series === 'abgang' ? 'agSeriesLg' : 'agSeriesSub'), mainR.x + 14, mainR.y + 16, { size: 12.5, weight: 650, halo: true });
  const hintW = mainR.w - 150;
  const hintLines = wrap(v, v.tr('agHint'), hintW, 11).length;
  paragraph(v, v.tr('agHint'), mainR.x + 14, mainR.y + 30, hintW, { size: 11, lineHeight: 14, maxLines: hintLines });
  pill(v, 'warm', { x: mainR.x + mainR.w - 146, y: mainR.y + 8, w: 134, h: 26 }, s.warm ? v.tr('bathOff') : v.tr('bathOn'), { size: 11.5, active: s.warm, color: v.th.series[1] });

  // Stoppuhr
  const swR = Math.min(26, mainR.w * 0.05);
  drawStopwatch(v, mainR.x + mainR.w - 14 - swR, mainR.y + 52 + swR, swR, s.time);
  label(v, formatTime(v, s.time), mainR.x + mainR.w - 14 - swR, mainR.y + 64 + swR * 2, { size: 12.5, align: 'center', weight: 650, halo: true });

  // Gläser
  const n = samples.length;
  const slot = (mainR.w - 40) / Math.max(4, n);
  const x0 = mainR.x + 20 + (mainR.w - 40 - slot * n) / 2;
  const tubeH = Math.min(mainR.h * 0.5, slot * 2.6);
  const tubeW = Math.min(slot * 0.42, tubeH * 0.2);
  const bottomY = mainR.y + mainR.h * 0.84;
  if (s.warm) drawWaterBath(v, { x: mainR.x + 10, y: bottomY - tubeH * 0.62, w: mainR.w - 20, h: tubeH * 0.62 + 8 }, s.time);
  drawRack(v, mainR.x + 14, bottomY - tubeH * 0.42, mainR.w - 28, tubeH * 0.42 + 10);
  const liquid = v.th.dark ? '#33404f' : '#eef3f7';
  samples.forEach((sample, i) => {
    const x = x0 + slot * (i + 0.5);
    const f = s.extent[i] ?? 0;
    const pc = precipitateColor(v, AG_HALIDE[sample]);
    // trübe Lösung: Mischfarbe; der abgesetzte Niederschlag unten als Band
    const cloud = Math.min(1, f / 0.35);
    const geo = drawTestTube(g, { x, y: bottomY, h: tubeH, w: tubeW, theme: v.th, level: 0.42, liquid: mixColor(liquid, pc, cloud * 0.85) });
    if (f > VISIBLE) {
      g.save();
      g.fillStyle = withAlpha(pc, 0.95);
      const sh = Math.min(tubeH * 0.1, f * tubeH * 0.12);
      g.beginPath();
      g.ellipse(x, bottomY - sh / 2 - 2, Math.max(0, tubeW * 0.36), Math.max(0, sh / 2 + 1.5), 0, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // Pünktchen in der Lösung
      g.save();
      g.fillStyle = withAlpha(mixColor(pc, '#808080', 0.25), 0.8);
      const dots = Math.round(f * 26);
      for (let k = 0; k < dots; k++) {
        const fx = ((k * 0.618) % 1) - 0.5;
        const fy = (k * 0.371 + s.time * 0.02 * ((k % 3) + 1)) % 1;
        g.beginPath();
        g.arc(x + fx * tubeW * 0.6, geo.surface + 4 + fy * (bottomY - geo.surface - 10), 1.1, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
    }
    const nameY = bottomY + 14;
    label(v, loc(v, AG_SHORT[sample]), x, nameY, { size: narrow ? 10.5 : 12, align: 'center', weight: s.selected === i ? 700 : 500, halo: true });
    const c = s.cloudAt[i];
    label(v, c !== null && c !== undefined ? formatTime(v, c) : '–', x, nameY + 16, { size: 11, align: 'center', color: v.th.muted, halo: true });
    v.hit(`tube-${i}`, { x: x - slot / 2 + 2, y: geo.top - 8, w: slot - 4, h: bottomY - geo.top + 30 }, loc(v, AG_NAME[sample]));
    if (s.selected === i) {
      g.save();
      g.strokeStyle = v.th.series[0]!;
      g.lineWidth = 2;
      g.setLineDash([4, 4]);
      roundRect(g, x - slot / 2 + 4, geo.top - 8, slot - 8, bottomY - geo.top + 14, 8);
      g.stroke();
      g.restore();
    }
  });
  if (!s.running && s.time === 0) label(v, v.tr('agStart'), mainR.x + mainR.w / 2, narrow ? mainR.y + 30 + hintLines * 14 + 12 : mainR.y + mainR.h * 0.3, { size: 13, align: 'center', weight: 600, halo: true });

  // Seitenkarte: Teilchen und Tabelle
  card(v, sideR);
  const sel = samples[Math.min(s.selected, n - 1)]!;
  const x = AG_HALIDE[sel];
  let sy = cardTitle(v, sideR, v.tr('agZoom', { s: loc(v, AG_NAME[sel]) }), v.th.series[0]);
  const zoomH = Math.min(narrow ? 84 : 170, sideR.h * (narrow ? 0.26 : 0.36));
  drawZoom(v, { x: sideR.x + 12, y: sy, w: sideR.w - 24, h: zoomH }, sel, s.extent[Math.min(s.selected, n - 1)] ?? 0, s.time);
  sy += zoomH + 8;
  label(v, equationText(precipitationEquation(x)) + ' ↓', sideR.x + 14, sy + 8, { size: 13, weight: 600 });
  label(v, `${loc(v, SILVER_HALIDE[x].name)}: ${loc(v, SILVER_HALIDE[x].color)}`, sideR.x + sideR.w - 14, sy + 8, { size: 11.5, align: 'right', color: v.th.muted });
  sy += 26;
  // Tabelle
  const cols = [sideR.x + 14, sideR.x + sideR.w * 0.45, sideR.x + sideR.w * 0.72];
  label(v, v.tr('agColSample'), cols[0]!, sy + 6, { size: 11.5, weight: 650, color: v.th.muted });
  label(v, v.tr('agColClass'), cols[1]!, sy + 6, { size: 11.5, weight: 650, color: v.th.muted });
  label(v, v.tr('agColTime'), cols[2]!, sy + 6, { size: 11.5, weight: 650, color: v.th.muted });
  sy += 20;
  samples.forEach((sample, i) => {
    label(v, loc(v, AG_SHORT[sample]), cols[0]!, sy + 6, { size: 12, weight: i === s.selected ? 650 : 400 });
    label(v, `${loc(v, SUBSTRATE_CLASS[AG_CLASS[sample]])}, ${AG_HALIDE[sample]}`, cols[1]!, sy + 6, { size: 12 });
    const c = s.cloudAt[i];
    label(v, c !== null && c !== undefined ? formatTime(v, c) : s.running ? '…' : '–', cols[2]!, sy + 6, { size: 12, weight: 600 });
    sy += narrow ? 17 : 19;
  });
  sy += 4;
  const expl = v.tr(s.series === 'abgang' ? 'agExplainLg' : 'agExplainSub');
  paragraph(v, expl, sideR.x + 14, sy, sideR.w - 28, { size: 11.5, maxLines: Math.max(1, Math.floor((sideR.y + sideR.h - sy - 4) / 15)), lineHeight: 15 });
}

/**
 * Zoom auf die Teilchen: Halogenalkan-Moleküle (R–X) und Ag⁺/NO₃⁻. Mit dem
 * Umsatz werden R–X zu R–OC₂H₅ (Ethanol als Nucleophil), X⁻ und Ag⁺ lagern
 * sich zum Feststoff zusammen.
 */
function drawZoom(v: View, r: Rect, sample: AgSample, f: number, time: number): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.08 : 0.05);
  g.fill();
  g.clip();
  const x = AG_HALIDE[sample];
  const N = 8;
  const done = Math.round(f * N);
  const unit = Math.min(r.w / 16, r.h / 7);
  const jig = (k: number, a: number) => (v.still ? 0 : Math.sin(time * 1.7 + k * 2.1 + a) * unit * 0.12);
  // Halogenalkane bzw. Ether
  for (let k = 0; k < N; k++) {
    const px = r.x + r.w * (0.08 + ((k * 0.37) % 0.84));
    const py = r.y + r.h * (0.16 + ((k * 0.53) % 0.6));
    const reacted = k < done;
    drawAtom(g, { symbol: 'C', x: px + jig(k, 0), y: py + jig(k, 1), radius: unit * 0.55, scale: 1, colors: v.colors, theme: v.th, label: false, shadow: false });
    if (reacted) drawAtom(g, { symbol: 'O', x: px + unit * 0.7 + jig(k, 0), y: py + jig(k, 1), radius: unit * 0.35, scale: 1, colors: v.colors, theme: v.th, label: false, shadow: false });
    else drawAtom(g, { symbol: x, x: px + unit * 0.75 + jig(k, 0), y: py + jig(k, 1), radius: unit * (x === 'I' ? 0.5 : x === 'Br' ? 0.45 : 0.4), scale: 1, colors: v.colors, theme: v.th, label: unit > 14, shadow: false });
  }
  // freie Ag⁺ (abnehmend) und Feststoff unten
  const freeAg = N - done;
  for (let k = 0; k < freeAg; k++) {
    const px = r.x + r.w * (0.12 + ((k * 0.29 + 0.5) % 0.78));
    const py = r.y + r.h * (0.22 + ((k * 0.41 + 0.3) % 0.5));
    drawAtom(g, { symbol: 'Ag', x: px + jig(k, 3), y: py + jig(k, 4), radius: unit * 0.38, scale: 1, colors: v.colors, theme: v.th, charge: 1, label: false, shadow: false });
  }
  // Ionengitter des Niederschlags
  const pc = precipitateColor(v, x);
  for (let k = 0; k < done; k++) {
    const col = k % 4;
    const row = Math.floor(k / 4);
    const px = r.x + r.w * 0.5 + (col - 1.5) * unit * 0.9;
    const py = r.y + r.h - unit * (0.6 + row * 0.85);
    drawAtom(g, { symbol: (col + row) % 2 ? 'Ag' : x, x: px, y: py, radius: unit * 0.42, scale: 1, colors: v.colors, theme: v.th, label: false, shadow: false });
  }
  if (done > 0) {
    g.strokeStyle = withAlpha(pc, 0.9);
    g.lineWidth = 2;
    roundRect(g, r.x + r.w * 0.5 - unit * 2, r.y + r.h - unit * (0.15 + Math.ceil(done / 4) * 0.85) - unit * 0.1, unit * 4, unit * (Math.ceil(done / 4) * 0.85 + 0.1), 6);
    g.stroke();
  }
  g.restore();
  label(v, v.tr('agZoomLegend', { x }), r.x + 8, r.y + r.h - 9, { size: 10.5, color: v.th.muted, halo: true });
}
