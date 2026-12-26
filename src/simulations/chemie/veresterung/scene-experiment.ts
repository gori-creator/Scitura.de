/**
 * Ansicht „Versuch“: drei Reagenzgläser im Wasserbad (ohne Katalysator, mit
 * Schwefelsäure, mit Schwefelsäure und doppelter Alkoholmenge), Ausgießen in
 * Natriumcarbonat-Lösung (Esterphase, Gasbläschen, Geruch),
 * Beobachtungstabelle, Gleichungen mit Bilanz, Teilchen-Zoom und
 * (vertieft) Titration einer Probe mit Natronlauge.
 */
import { drawBathPhoto } from './bath-photo';
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { atomColorsFor, drawSphere, drawSpecies } from '../../../sim-core/chem';
import { card, cardTitle, equationText, label, measure, paragraph, type View } from './common';
import { speciesColor } from './scene-equilibrium';
import { CARBONATE_EQUATION, C_NAOH, equationBalanced, esterVolume, observation, overallEquation, SCALE, smellLevel, titrate, tubeEster, type Bench, type Tube } from './model';

export interface ExpView {
  bench: Bench;
  selected: number;
  numbers: boolean;
  simple: boolean;
  titration: boolean;
  /** Sekunden seit dem Ausgießen je Glas (für Bläschen) */
  pouredAt: number[];
  time: number;
}

function drawBackground(v: View, r: Rect): void {
  const g = v.g;
  const img = v.image('abzug');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  if (img) {
    const k = Math.max(r.w / img.width, r.h / img.height);
    g.drawImage(img, r.x + (r.w - img.width * k) / 2, r.y + (r.h - img.height * k) / 2, img.width * k, img.height * k);
    g.fillStyle = withAlpha(v.th.bg, v.th.dark ? 0.35 : 0.15);
    g.fillRect(r.x, r.y, r.w, r.h);
  } else {
    const grad = g.createLinearGradient(0, r.y, 0, r.y + r.h);
    grad.addColorStop(0, v.th.dark ? '#1d2633' : '#e8edf2');
    grad.addColorStop(0.72, v.th.dark ? '#18202b' : '#dfe5ea');
    grad.addColorStop(0.72, v.th.dark ? '#2a2f37' : '#c9ced4');
    grad.addColorStop(1, v.th.dark ? '#22262c' : '#b9bfc6');
    g.fillStyle = grad;
    g.fillRect(r.x, r.y, r.w, r.h);
    // Rahmen des Abzugs
    g.strokeStyle = withAlpha(v.th.text, 0.18);
    g.lineWidth = 6;
    g.strokeRect(r.x + 3, r.y + 3, r.w - 6, r.h * 0.72 - 3);
  }
  g.restore();
}

/** Deckende Plakette hinter Text, der auf dem Foto liegt. */
function plate(v: View, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.bg, 0.94);
  roundRect(g, x, y, w, h, 7);
  g.fill();
  g.restore();
}

/** Beschriftung (mittig oder linksbündig) auf einer Plakette. */
function tag(v: View, text: string, x: number, y: number, o: { size: number; weight?: number; align?: 'left' | 'center'; color?: string }): void {
  const w = measure(v, text, o.size, o.weight ?? 400) + 12;
  plate(v, o.align === 'center' ? x - w / 2 : x - 6, y - o.size / 2 - 4, w, o.size + 8);
  label(v, text, x, y, o);
}

/** Reagenzglas mit Füllung. */
function drawTube(v: View, x: number, top: number, w: number, h: number, level: number, liquid: string, selected: boolean): void {
  const g = v.g;
  g.save();
  const r = w / 2;
  const path = () => {
    g.beginPath();
    g.moveTo(x - r, top);
    g.lineTo(x - r, top + h - r);
    g.arc(x, top + h - r, r, Math.PI, 0, true);
    g.lineTo(x + r, top);
  };
  if (level > 0) {
    g.save();
    path();
    g.closePath();
    g.clip();
    g.fillStyle = liquid;
    g.fillRect(x - r, top + h * (1 - level), w, h * level + 2);
    g.restore();
  }
  path();
  g.strokeStyle = selected ? v.th.series[0]! : withAlpha(v.th.text, 0.7);
  g.lineWidth = selected ? 2.6 : 1.8;
  g.stroke();
  // Rand
  g.beginPath();
  g.ellipse(x, top, Math.max(0, r + 2), 3, 0, 0, Math.PI * 2);
  g.stroke();
  g.restore();
}

function drawWaterBath(v: View, x: number, y: number, w: number, h: number, heat: boolean, minutes: number): void {
  const g = v.g;
  const img = v.image('wasserbad');
  const waterTop = y + h * 0.3;
  const photo = img ? drawBathPhoto(g, img, x, y, w, h, withAlpha('#7fb8e6', v.th.dark ? 0.4 : 0.45)) : null;
  if (!photo) {
    // Heizplatte
    g.save();
    g.fillStyle = v.th.dark ? '#3a3f47' : '#e9ecef';
    roundRect(g, x + w * 0.05, y + h * 0.82, w * 0.9, h * 0.18, 8);
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.3);
    g.stroke();
    g.fillStyle = heat ? '#e0583a' : withAlpha(v.th.text, 0.3);
    g.beginPath();
    g.arc(x + w * 0.85, y + h * 0.91, h * 0.04, 0, Math.PI * 2);
    g.fill();
    // Becherglas mit Wasser
    g.fillStyle = withAlpha('#7fb8e6', v.th.dark ? 0.35 : 0.4);
    g.fillRect(x + w * 0.1, waterTop, w * 0.8, y + h * 0.8 - waterTop);
    g.strokeStyle = withAlpha(v.th.text, 0.55);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(x + w * 0.1, y + h * 0.12);
    g.lineTo(x + w * 0.1, y + h * 0.8);
    g.lineTo(x + w * 0.9, y + h * 0.8);
    g.lineTo(x + w * 0.9, y + h * 0.12);
    g.stroke();
    g.restore();
  }
  // Temperaturanzeige (gezeichnet, da veränderlich)
  const temp = heat ? Math.min(70, 20 + minutes * 10) : 20;
  // Mit Foto links neben dem Drehknopf der Heizplatte
  const tx = photo ? photo.X(210) : x + w * 0.5;
  const ty = photo ? photo.Y(570) : y + h * 0.91;
  g.save();
  g.fillStyle = v.th.dark ? '#0b1018' : '#1d2430';
  roundRect(g, tx - 30, ty - 10, 60, 20, 4);
  g.fill();
  g.restore();
  label(v, `${v.fmt.num(temp, 0)} °C`, tx, ty + 0.5, { size: 12, weight: 700, align: 'center', color: heat ? '#ffb35c' : '#9fd2ff' });
}

/** Becherglas mit Natriumcarbonat-Lösung; nach dem Ausgießen Esterphase und Bläschen. */
function drawBeaker(v: View, x: number, y: number, w: number, h: number, t: Tube, since: number): void {
  const g = v.g;
  const solTop = y + h * 0.45;
  g.save();
  g.fillStyle = withAlpha('#9fd0f0', v.th.dark ? 0.3 : 0.35);
  g.fillRect(x, solTop, w, y + h - solTop);
  if (t.poured) {
    const vol = esterVolume(t);
    const layer = Math.min(h * 0.22, (vol / 5) * h * 0.22);
    if (layer > 0.5) {
      g.fillStyle = v.th.dark ? 'rgba(244,226,160,0.55)' : 'rgba(240,214,120,0.55)';
      g.fillRect(x, solTop - layer, w, layer);
      g.strokeStyle = withAlpha('#b8902a', 0.8);
      g.lineWidth = 1.2;
      g.beginPath();
      g.moveTo(x, solTop);
      g.lineTo(x + w, solTop);
      g.stroke();
    }
    // Gasbläschen (CO₂ aus der Restsäure) für einige Sekunden
    if (since < 6) {
      g.fillStyle = withAlpha('#ffffff', 0.8);
      g.strokeStyle = withAlpha('#5a8fb8', 0.6);
      g.lineWidth = 1;
      for (let k = 0; k < 9; k++) {
        const ph = (since * 0.9 + k * 0.37) % 1;
        const bx = x + w * (0.15 + ((k * 0.29) % 0.7));
        const by = y + h - 4 - ph * (h * 0.5);
        g.beginPath();
        g.arc(bx, by, 1.6 + (k % 3) * 0.6, 0, Math.PI * 2);
        g.fill();
        g.stroke();
      }
    }
    // Geruch: Wellenlinien
    const lvl = smellLevel(t);
    g.strokeStyle = withAlpha(v.th.series[3]!, 0.75);
    g.lineWidth = 1.6;
    for (let k = 0; k < lvl; k++) {
      const sx = x + w * (0.25 + k * 0.25);
      g.beginPath();
      for (let s = 0; s <= 10; s++) {
        const yy = y - 4 - s * 2.4;
        const xx = sx + Math.sin(s * 0.9 + since * 2) * 3;
        if (s === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
  }
  g.strokeStyle = withAlpha(v.th.text, 0.65);
  g.lineWidth = 1.8;
  g.beginPath();
  g.moveTo(x - 2, y);
  g.lineTo(x, y + h);
  g.lineTo(x + w, y + h);
  g.lineTo(x + w + 2, y);
  g.stroke();
  g.restore();
}

/** Teilchen-Zoom: Moleküle im Glas (24 Teilchen nach dem Mengenverhältnis). */
/** Teilchen im Kern-Stil: Kugeln, Ester als Doppelkugel, Wasser als gewinkeltes Molekül. */
function drawParticle(v: View, k: 'acid' | 'alc' | 'ester' | 'water', x: number, y: number, r: number, col: string): void {
  const g = v.g;
  const o = { dark: v.th.dark };
  if (k === 'water') {
    if (!drawSpecies(g, { label: 'H₂O', x, y, radius: r * 0.85, colors: atomColorsFor(v.th), theme: v.th, showLabel: false })) drawSphere(g, x, y, r * 0.8, col, o);
  } else if (k === 'ester') {
    drawSphere(g, x - r * 0.9, y, r, col, o);
    drawSphere(g, x + r * 0.9, y, r, col, o);
  } else drawSphere(g, x, y, k === 'acid' ? r * 1.05 : r, col, o);
}

function drawZoom(v: View, cx: number, cy: number, rad: number, t: Tube): void {
  const g = v.g;
  const n = t.sample.n;
  const total = n.acid + n.alc + n.ester + n.water;
  const N = 24;
  const counts = (['acid', 'alc', 'ester', 'water'] as const).map((k) => ({ k, c: total > 0 ? (n[k] / total) * N : 0 }));
  // Rundung mit größtem Rest
  const base = counts.map((x) => Math.floor(x.c));
  let rest = N - base.reduce((a, b) => a + b, 0);
  counts
    .map((x, i) => ({ i, f: x.c - Math.floor(x.c) }))
    .sort((p, q) => q.f - p.f)
    .forEach(({ i }) => {
      if (rest > 0) {
        base[i]!++;
        rest--;
      }
    });
  g.save();
  g.beginPath();
  g.arc(cx, cy, rad, 0, Math.PI * 2);
  g.fillStyle = v.th.dark ? '#121823' : '#ffffff';
  g.fill();
  g.strokeStyle = v.th.series[0]!;
  g.lineWidth = 2;
  g.stroke();
  g.clip();
  let idx = 0;
  const kinds: ('acid' | 'alc' | 'ester' | 'water')[] = [];
  counts.forEach((x, i) => {
    for (let q = 0; q < base[i]!; q++) kinds.push(x.k);
  });
  for (const k of kinds) {
    const ang = idx * 2.399963;
    const rr = rad * 0.82 * Math.sqrt((idx + 0.5) / N);
    const wob = v.still ? 0 : Math.sin(v.time * 1.3 + idx) * 1.5;
    const px = cx + Math.cos(ang) * rr + wob;
    const py = cy + Math.sin(ang) * rr;
    const col = speciesColor(v, k);
    const s = Math.max(2, rad * 0.085);
    drawParticle(v, k, px, py, s, col);
    idx++;
  }
  g.restore();
}

export function drawExperiment(v: View, r: Rect, e: ExpView): void {
  const g = v.g;
  const pad = 12;
  // Nebeneinander nur bei breiter Fläche (Seitenverhältnis), sonst gestapelt
  const narrow = r.w < 520 || r.w / r.h < 1.1;
  const sideW = narrow ? r.w - 2 * pad : Math.min(370, r.w * 0.38);
  const lab: Rect = narrow ? { x: pad, y: pad, w: r.w - 2 * pad, h: Math.max(330, r.h * 0.4) } : { x: pad, y: pad, w: r.w - sideW - 3 * pad, h: r.h - 2 * pad };
  const side: Rect = narrow ? { x: pad, y: lab.y + lab.h + pad, w: sideW, h: r.h - lab.h - 3 * pad } : { x: lab.x + lab.w + pad, y: pad, w: sideW, h: r.h - 2 * pad };
  drawBackground(v, lab);
  tag(v, v.tr('benchTime', { t: v.fmt.num(e.bench.minutes, 0) }), lab.x + 14, lab.y + 18, { size: 13, weight: 650 });

  // Wasserbad mit drei Gläsern
  const bathW = Math.min(lab.w * 0.62, 420);
  const bathH = Math.min(lab.h * 0.46, 250);
  const bx = lab.x + 18;
  const by = lab.y + lab.h * 0.2;
  drawWaterBath(v, bx, by, bathW, bathH, e.bench.heat, e.bench.minutes);
  if (e.bench.heat && !v.still) {
    g.save();
    g.strokeStyle = withAlpha(v.th.text, 0.22);
    g.lineWidth = 2;
    for (let k = 0; k < 4; k++) {
      const sx = bx + bathW * (0.2 + k * 0.2);
      g.beginPath();
      for (let s = 0; s <= 8; s++) {
        const yy = by + bathH * 0.12 - s * 4;
        const xx = sx + Math.sin(s * 0.8 + v.time * 1.5 + k) * 3;
        if (s === 0) g.moveTo(xx, yy);
        else g.lineTo(xx, yy);
      }
      g.stroke();
    }
    g.restore();
  }
  const tubeW = Math.min(30, bathW * 0.08);
  const tubeH = bathH * 0.82;
  const tubeTop = by - bathH * 0.12;
  e.bench.tubes.forEach((t, i) => {
    const x = bx + bathW * (0.3 + i * 0.2);
    const level = t.poured ? 0 : t.kind === 'ueber' ? 0.62 : 0.48;
    const liquid = withAlpha(t.kind === 'ohne' ? '#e8f0f6' : '#f3ecd0', 0.75);
    drawTube(v, x, tubeTop, tubeW, tubeH, level, liquid, i === e.selected);
    label(v, String(i + 1), x, tubeTop - 12, { size: 13, weight: 700, align: 'center', halo: true, color: i === e.selected ? v.th.series[0] : v.th.text });
    v.hit(`tube-${i}`, { x: x - tubeW, y: tubeTop - 24, w: tubeW * 2, h: tubeH + 28 }, `${v.tr('tubeN', { n: i + 1 })}: ${v.tr(`tube_${t.kind}`)}`);
  });
  // Bechergläser mit Natriumcarbonat-Lösung
  const bkY = by + bathH + 34;
  const bkH = Math.min(80, lab.y + lab.h - bkY - 40);
  const bkW = Math.min(58, bathW * 0.15);
  if (bkH > 34) {
    e.bench.tubes.forEach((t, i) => {
      const x = bx + bathW * (0.3 + i * 0.2) - bkW / 2;
      drawBeaker(v, x, bkY, bkW, bkH, t, e.pouredAt[i] ?? 99);
    });
    tag(v, v.tr('beakerLabel'), bx + bathW * 0.5, bkY + bkH + 14, { size: 11.5, align: 'center' });
  }

  // Tropfflasche (konz. Schwefelsäure)
  const dropImg = v.image('tropfflasche');
  const dh = Math.min(90, lab.h * 0.2);
  const dx = Math.max(bx + bathW * 0.86, lab.x + lab.w - dh * 0.45 - 22);
  const dBase = Math.min(lab.y + lab.h - 24, bkY + Math.max(40, bkH));
  if (dropImg) {
    const k = dh / dropImg.height;
    g.drawImage(dropImg, dx, dBase - dh, dropImg.width * k, dh);
  } else {
    g.save();
    g.fillStyle = '#8a5a2b';
    roundRect(g, dx, dBase - dh * 0.7, dh * 0.4, dh * 0.7, 6);
    g.fill();
    g.fillStyle = '#222';
    roundRect(g, dx + dh * 0.13, dBase - dh, dh * 0.14, dh * 0.32, 3);
    g.fill();
    g.restore();
  }
  tag(v, 'H₂SO₄', dx + dh * 0.2, dBase + 12, { size: 11.5, weight: 650, align: 'center' });

  // Teilchen-Zoom
  const zr = Math.min(70, (lab.x + lab.w - (bx + bathW) - 28) / 2, lab.h * 0.17);
  const zx = lab.x + lab.w - zr - 14;
  const zy = lab.y + zr + 34;
  const sel = e.bench.tubes[e.selected]!;
  if (zr >= 30) {
    drawZoom(v, zx, zy, zr, sel);
    const items: ['acid' | 'alc' | 'ester' | 'water', string][] = [
      ['acid', v.tr('spAcid')],
      ['alc', v.tr('spAlc')],
      ['ester', v.tr('spEster')],
      ['water', v.tr('spWater')],
    ];
    const title = v.tr('zoomTitle', { n: e.selected + 1 });
    // Legende so weit nach links, dass der längste Name in die Fläche passt; die Plakette umfasst Titel und Legende
    const itemW = 17 + Math.max(...items.map(([, txt]) => measure(v, txt, 11)));
    const itemX = Math.min(zx - zr, lab.x + lab.w - 12 - itemW);
    const titleW = measure(v, title, 11.5, 650);
    const titleX = Math.min(zx, lab.x + lab.w - 12 - titleW / 2);
    const left = Math.min(itemX - 2, titleX - titleW / 2) - 6;
    plate(v, left, zy + zr + 5, Math.max(itemX + itemW, titleX + titleW / 2) + 6 - left, 80);
    label(v, title, titleX, zy + zr + 14, { size: 11.5, weight: 650, align: 'center' });
    items.forEach(([k, txt], j) => {
      const ly = zy + zr + 30 + j * 15;
      drawParticle(v, k, itemX + 5, ly, 3.6, speciesColor(v, k));
      label(v, txt, itemX + 17, ly, { size: 11 });
    });
  }

  // ---------------- Seitenkarte ----------------
  card(v, side, v.th.series[2]);
  let y = cardTitle(v, side, v.tr('obsTitle'), v.th.series[2]);
  const x0 = side.x + 14;
  const w = side.w - 28;
  const cols = [0, w * 0.08, w * 0.44, w * 0.76];
  label(v, '#', x0 + cols[0]!, y + 6, { size: 11.5, weight: 650, color: v.th.muted });
  label(v, v.tr('colMix'), x0 + cols[1]!, y + 6, { size: 11.5, weight: 650, color: v.th.muted });
  label(v, v.tr('colSmell'), x0 + cols[2]!, y + 6, { size: 11.5, weight: 650, color: v.th.muted });
  // letzte Spalte rechtsbündig, damit „Esterphase“ nicht aus der Karte ragt
  label(v, v.tr('colLayer'), x0 + w, y + 6, { size: 11.5, weight: 650, color: v.th.muted, align: 'right' });
  y += 16;
  // Niedrige Karte (Handy) mit eingeschalteter Titration: nur das gewählte Glas und keine Gleichungen,
  // sonst fehlte die Titration ganz (die anderen Gläser lassen sich im Bild antippen)
  const onlyTitration = e.titration && !e.simple && side.h < 340;
  e.bench.tubes.forEach((t, i) => {
    if (onlyTitration && i !== e.selected) return;
    const rh = 34;
    const rr = { x: x0 - 6, y, w: w + 12, h: rh - 2 };
    if (i === e.selected) {
      g.save();
      roundRect(g, rr.x, rr.y, rr.w, rr.h, 6);
      g.fillStyle = withAlpha(v.th.series[0]!, v.th.dark ? 0.22 : 0.1);
      g.fill();
      g.restore();
    }
    label(v, String(i + 1), x0 + cols[0]!, y + rh / 2, { size: 12.5, weight: 700 });
    paragraph(v, v.tr(`tube_${t.kind}`), x0 + cols[1]!, y + 2, cols[2]! - cols[1]! - 6, { size: 11.5, maxLines: 2, lineHeight: 14 });
    paragraph(v, v.tr(`obs_${observation(t)}`), x0 + cols[2]!, y + 2, cols[3]! - cols[2]! - 6, { size: 11.5, maxLines: 2, lineHeight: 14 });
    const layer = t.poured ? (e.numbers && !e.simple ? `${v.fmt.num(esterVolume(t), 1)} mL` : v.tr(esterVolume(t) > 0.3 ? 'yes' : 'no')) : '–';
    label(v, layer, x0 + w, y + rh / 2, { size: 12, align: 'right' });
    v.hit(`row-${i}`, rr, `${v.tr('tubeN', { n: i + 1 })}`);
    y += rh;
  });
  y += 6;
  // Gleichungen: passen sie nicht (mind. 11 px) in eine Zeile, brechen sie am Pfeil um
  const eqRow = (text: string, ok: boolean, weight: number, big: number) => {
    const avail = w - 16;
    const size = measure(v, text, big, weight) <= avail ? big : 11;
    const m = / (⇌|→) /.exec(text);
    const lines = measure(v, text, size, weight) <= avail || !m ? [text] : [text.slice(0, m.index), `${m[1]} ${text.slice(m.index + m[0].length)}`];
    lines.forEach((ln, k) => label(v, ln, x0 + (k ? 10 : 0), y + 6 + k * 15, { size, weight }));
    label(v, ok ? '✓' : '✗', x0 + w, y + 6 + (lines.length - 1) * 15, { size: 12, weight: 700, align: 'right', color: v.th.series[2] });
    y += 18 + (lines.length - 1) * 15;
  };
  if (!onlyTitration) {
    const eq1 = overallEquation('ver');
    eqRow(equationText(eq1), equationBalanced(eq1), 600, 12.5);
    eqRow(equationText(CARBONATE_EQUATION), equationBalanced(CARBONATE_EQUATION), 500, 12);
    y += 2;
  }
  if (e.numbers && !e.simple && !onlyTitration) {
    y += paragraph(v, v.tr('esterAmount', { n: e.selected + 1, x: v.fmt.num(tubeEster(sel) * 1000, 1), y: v.fmt.num(sel.sample.n.ester * 100, 0) }), x0, y, w, { size: 12, lineHeight: 15 }) + 4;
  }
  const bottom = side.y + side.h - 10;
  if (e.titration && !e.simple) {
    drawTitration(v, { x: x0 - 4, y: y + 2, w: w + 8, h: bottom - y - 2 }, sel, e.selected, onlyTitration);
  } else if (y < bottom - 30) {
    paragraph(v, v.tr(e.simple ? 'expNoteSimple' : 'expNote'), x0, y + 2, w, { size: 12, color: v.th.muted, maxLines: Math.floor((bottom - y) / 16.5), whole: true });
  }
}

function drawTitration(v: View, r: Rect, t: Tube, i: number, compact: boolean): void {
  const g = v.g;
  if (r.h < 80) return;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 8);
  g.fillStyle = withAlpha(v.th.series[4]!, v.th.dark ? 0.12 : 0.06);
  g.fill();
  g.restore();
  const tt = titrate(t);
  label(v, v.tr('titTitle', { n: i + 1 }), r.x + 10, r.y + 14, { size: 12.5, weight: 650 });
  // Niedrige Karte (Handy): ohne Bürettenbild, damit die ganze Rechnung Platz hat
  if (!compact) drawBurette(v, r, tt.volume);
  // Rechnung
  const tx = compact ? r.x + 10 : r.x + 82;
  const tw = r.x + r.w - tx - 8;
  let y = r.y + 30;
  const line = (s: string, bold = false) => {
    if (y > r.y + r.h - 8) return;
    y += paragraph(v, s, tx, y, tw, { size: 11.5, weight: bold ? 650 : 400, maxLines: 2, lineHeight: 14.5 });
  };
  const f = (x: number, d = 2) => v.fmt.num(x, d);
  line(v.tr('titRead', { v: f(tt.volume), c: f(C_NAOH, 1) }), true);
  if (tt.blank > 0) line(v.tr('titBlank', { b: f(tt.blank) }));
  line(v.tr('titAcid', { n: f(tt.nAcid, 4), s: f(SCALE, 1) }));
  line(v.tr('titEster', { e: f(tt.nEster, 4), a: f(tt.nAlc, 4) }));
  const q = Number.isFinite(tt.q) ? f(tt.q, 2) : '–';
  line(v.tr('titQ', { q }), true);
}

/** Bürette am Stativ (Stativ als Foto oder gezeichnet) mit Erlenmeyerkolben. */
function drawBurette(v: View, r: Rect, vol: number): void {
  const g = v.g;
  const sx = r.x + 14;
  const sh = Math.min(r.h - 30, 150);
  const sy = r.y + 24;
  const stand = v.image('stativ');
  if (stand) {
    const k = sh / stand.height;
    g.drawImage(stand, sx, sy, stand.width * k, sh);
  } else {
    g.save();
    g.fillStyle = withAlpha(v.th.text, 0.45);
    g.fillRect(sx + 4, sy, 4, sh);
    g.fillRect(sx - 4, sy + sh - 6, 34, 6);
    g.restore();
  }
  const bx = sx + 26;
  const bTop = sy + 6;
  const bH = sh * 0.6;
  const cap = 25;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.7);
  g.lineWidth = 1.4;
  g.strokeRect(bx - 4, bTop, 8, bH);
  g.fillStyle = withAlpha('#9fd0f0', 0.6);
  const fillTop = bTop + (Math.min(cap, vol) / cap) * bH;
  g.fillRect(bx - 3, fillTop, 6, bTop + bH - fillTop);
  // Skalenstriche (ohne Ziffern im Bild; Ablesung als Text)
  g.strokeStyle = withAlpha(v.th.text, 0.4);
  for (let k = 0; k <= 5; k++) {
    g.beginPath();
    g.moveTo(bx + 4, bTop + (k / 5) * bH);
    g.lineTo(bx + 7, bTop + (k / 5) * bH);
    g.stroke();
  }
  // Erlenmeyerkolben, rosa (Phenolphthalein am Umschlagpunkt)
  const fx = bx;
  const fy = bTop + bH + 14;
  const fh = Math.min(36, sy + sh - fy - 4);
  if (fh > 12) {
    g.beginPath();
    g.moveTo(fx - 4, fy);
    g.lineTo(fx - fh * 0.7, fy + fh);
    g.lineTo(fx + fh * 0.7, fy + fh);
    g.lineTo(fx + 4, fy);
    g.closePath();
    g.fillStyle = 'rgba(232,110,170,0.55)';
    g.fill();
    g.strokeStyle = withAlpha(v.th.text, 0.6);
    g.stroke();
  }
  g.restore();
}
