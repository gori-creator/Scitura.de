/**
 * Ansicht „Streuversuch“: α-Quelle, Metallfolie und ringförmiger Leuchtschirm.
 * Jeder Treffer leuchtet am Schirm auf und wird im Zähler nach Winkelbereichen
 * gezählt. Die Lupe zeigt Bahnen nahe einem Kern (Rutherford) oder durch die
 * gleichmäßig geladene Kugel (Thomson).
 */

import { drawImageFit, formatNumber, roundRect, subText, withAlpha } from '../../../sim-core';
import { mixColor } from '../../../sim-core/chem';
import { BINS, expectedBins, REAL_BACK_GOLD, SUBSTANCE_COLORS, trajectory, type AlphaShot, type Foil, type ScatterModel } from './model';
import { card, drawLines, pill, roleColors, wrapLines, type Box, type CardLine, type Lang, type Theme } from './util';

export interface Flying {
  shot: AlphaShot;
  /** Fortschritt: 0 … 1 bis zur Folie, 1 … 2 bis zum Schirm */
  t: number;
  /** schon gezählt (bei „100 α-Teilchen“ sofort) */
  landed?: boolean;
}

export interface Hit {
  theta: number;
  side: 1 | -1;
  /** Alter in s (für das Aufleuchten) */
  age: number;
}

export interface ScatterSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  model: ScatterModel;
  foil: Foil;
  counts: readonly number[];
  flying: readonly Flying[];
  hits: readonly Hit[];
  time: number;
  hide: boolean;
  adv: boolean;
  playing: boolean;
  foilImg: HTMLImageElement | null;
}

/** Bahnen in der Lupe: Stoßparameter in Einheiten des kleinsten Abstands D. */
export const LENS_B = [0.06, 0.2, 0.45, 0.9, 1.8, 3.5] as const;

export function drawScatterScene(g: CanvasRenderingContext2D, o: ScatterSceneOptions): void {
  const lab: Box = o.narrow ? { x: o.box.x, y: o.box.y, w: o.box.w, h: o.box.h * 0.4 } : { x: o.box.x, y: o.box.y, w: o.box.w * 0.6, h: o.box.h };
  const rest: Box = o.narrow ? { x: o.box.x, y: lab.y + lab.h + 10, w: o.box.w, h: o.box.h - lab.h - 10 } : { x: lab.x + lab.w + 12, y: o.box.y, w: o.box.w - lab.w - 12, h: o.box.h };
  drawApparatus(g, lab, o);
  if (o.narrow) {
    const hh = rest.h * 0.5;
    drawCounter(g, { x: rest.x, y: rest.y, w: rest.w, h: hh }, o);
    drawLens(g, { x: rest.x, y: rest.y + hh + 10, w: rest.w, h: rest.h - hh - 10 }, o);
  } else {
    const hh = rest.h * 0.5;
    drawCounter(g, { x: rest.x, y: rest.y, w: rest.w, h: hh }, o);
    drawLens(g, { x: rest.x, y: rest.y + hh + 10, w: rest.w, h: rest.h - hh - 10 }, o);
  }
}

/** Mitte der Folie und Radius des Schirms in der Versuchsskizze. */
export function apparatusGeometry(b: Box): { cx: number; cy: number; R: number; srcX: number } {
  const R = Math.min(b.w * 0.36, (b.h - 104) / 2);
  const cx = b.x + b.w * 0.58;
  const cy = b.y + 46 + (b.h - 66) / 2;
  return { cx, cy, R, srcX: Math.max(b.x + 46, cx - R - 70) };
}

function drawApparatus(g: CanvasRenderingContext2D, b: Box, o: ScatterSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  card(g, t, b);
  const title = o.narrow
    ? de
      ? 'Streuversuch'
      : 'Scattering experiment'
    : o.model === 'rutherford'
      ? de
        ? 'Streuversuch (Rutherford-Modell)'
        : 'Scattering experiment (Rutherford model)'
      : de
        ? 'Streuversuch (Thomson-Modell)'
        : 'Scattering experiment (Thomson model)';
  subText(g, title, b.x + 14, b.y + 22, { size: o.narrow ? 12.5 : 14, family: t.font, weight: 700, color: t.text, align: 'left' });
  const { cx, cy, R, srcX } = apparatusGeometry(b);

  // Leuchtschirm als Ring
  g.save();
  g.strokeStyle = withAlpha(SUBSTANCE_COLORS.screen, t.dark ? 0.35 : 0.5);
  g.lineWidth = 7;
  g.beginPath();
  // Lücke für den Strahl links
  g.arc(cx, cy, R, -Math.PI + 0.12, Math.PI - 0.12);
  g.stroke();
  g.restore();
  subText(g, de ? 'Leuchtschirm' : 'Fluorescent screen', cx + R * 0.72, cy - R * 0.72 - 12, { size: 11, family: t.font, weight: 600, color: t.muted });

  // Winkelmarken
  for (const deg of [30, 60, 90, 120, 150]) {
    for (const s of [1, -1]) {
      const a = (deg * Math.PI) / 180;
      const x1 = cx + Math.cos(a) * (R - 10);
      const y1 = cy - s * Math.sin(a) * (R - 10);
      const x2 = cx + Math.cos(a) * (R + 8);
      const y2 = cy - s * Math.sin(a) * (R + 8);
      g.save();
      g.strokeStyle = withAlpha(t.axis, 0.5);
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x2, y2);
      g.stroke();
      g.restore();
      if (s === 1 && R > 90) subText(g, `${deg}°`, cx + Math.cos(a) * (R + 20), cy - Math.sin(a) * (R + 20) + 4, { size: 10, family: t.font, weight: 600, color: t.muted });
    }
  }

  // Treffer auf dem Schirm
  for (const h of o.hits) {
    const a = h.theta;
    const x = cx + Math.cos(a) * R;
    const y = cy - h.side * Math.sin(a) * R;
    const glow = Math.max(0, 1 - h.age * 1.5);
    g.save();
    g.fillStyle = withAlpha(SUBSTANCE_COLORS.screen, 0.35 + 0.6 * glow);
    g.beginPath();
    g.arc(x, y, 2 + glow * 4, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Quelle: Bleiblock mit Öffnung
  const bw = 34;
  const bh = 44;
  g.save();
  g.fillStyle = mixColor(t.muted, t.text, 0.35);
  roundRect(g, srcX - bw / 2, cy - bh / 2, bw, bh, 5);
  g.fill();
  g.fillStyle = t.bg;
  g.fillRect(srcX + bw / 2 - 8, cy - 3, 9, 6);
  g.restore();
  subText(g, de ? 'α-Quelle' : 'α source', srcX, cy + bh / 2 + 15, { size: 11, family: t.font, weight: 600, color: t.muted });
  subText(g, de ? '(in Blei)' : '(in lead)', srcX, cy + bh / 2 + 28, { size: 10, family: t.font, weight: 500, color: t.muted });

  // Strahl
  g.save();
  g.strokeStyle = withAlpha(rc.alpha, 0.25);
  g.lineWidth = 6;
  g.beginPath();
  g.moveTo(srcX + bw / 2, cy);
  g.lineTo(cx, cy);
  g.stroke();
  g.restore();

  // Folie
  const fc = SUBSTANCE_COLORS[o.foil.color];
  g.save();
  g.fillStyle = fc;
  g.fillRect(cx - 2, cy - R * 0.3, 4, R * 0.6);
  g.restore();
  subText(g, de ? `${o.foil.name.de}folie` : `${o.foil.name.en} foil`, cx, cy + R * 0.3 + 15, { size: 11, family: t.font, weight: 700, color: t.text });

  // fliegende α-Teilchen
  for (const f of o.flying) {
    const yIn = cy + f.shot.y * 5;
    let x: number;
    let y: number;
    if (f.t < 1) {
      x = srcX + bw / 2 + (cx - srcX - bw / 2) * f.t;
      y = yIn;
    } else {
      const s = Math.min(1, f.t - 1);
      x = cx + Math.cos(f.shot.theta) * R * s;
      y = yIn - f.shot.side * Math.sin(f.shot.theta) * R * s;
    }
    g.save();
    g.fillStyle = rc.alpha;
    g.beginPath();
    g.arc(x, y, 3.2, 0, Math.PI * 2);
    g.fill();
    g.restore();
  }

  // Foto der Folie (nur Gold) unten links
  const ph: Box = { x: b.x + 12, y: b.y + b.h - 104, w: 120, h: 90 };
  // Foto nur, wenn es weder den Schirm (Kreis) noch die Beschriftung der Quelle verdeckt
  const nx = Math.max(ph.x, Math.min(cx, ph.x + ph.w));
  const ny = Math.max(ph.y, Math.min(cy, ph.y + ph.h));
  const photoFits = Math.hypot(nx - cx, ny - cy) > R + 6 && ph.y - 20 > cy + bh / 2 + 32;
  if (o.foilImg && o.foil.id === 'gold' && !o.narrow && b.h > 360 && photoFits) {
    g.save();
    roundRect(g, ph.x, ph.y, ph.w, ph.h, 8);
    g.clip();
    drawImageFit(g, o.foilImg, ph, 'cover');
    g.restore();
    subText(g, de ? 'Blattgold' : 'gold leaf', ph.x + ph.w / 2, ph.y - 6, { size: 10.5, family: t.font, weight: 600, color: t.muted });
  }

  // Hinweis unten
  const total = o.counts.reduce((a, c) => a + c, 0);
  if (total === 0) subText(g, de ? '▶ Abspielen oder „100 α-Teilchen“' : '▶ Play or “100 α particles”', b.x + b.w / 2, b.y + b.h - 12, { size: 12, family: t.font, weight: 600, color: t.muted });
}

function drawCounter(g: CanvasRenderingContext2D, b: Box, o: ScatterSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  const fmt = (x: number, d: number) => formatNumber(x, o.lang, { decimals: d });
  card(g, t, b);
  const total = o.counts.reduce((a, c) => a + c, 0);
  subText(g, de ? `Zähler: ${total} α-Teilchen` : `Counter: ${total} α particles`, b.x + 14, b.y + 22, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });

  const back = o.counts[BINS.length - 1]!;
  const lines: CardLine[] = [];
  if (total > 0) {
    lines.push({
      text:
        back > 0
          ? de
            ? `Über 90° zurück: ${back} von ${total} (1 : ${fmt(total / back, 0)})`
            : `Back over 90°: ${back} of ${total} (1 : ${fmt(total / back, 0)})`
          : de
            ? `Über 90° zurück: noch keins von ${total}`
            : `Back over 90°: none yet of ${total}`,
      bold: true,
      color: back > 0 ? rc.warn : undefined,
    });
  }
  if (!o.hide && !o.narrow)
    lines.push({
      text:
        o.model === 'rutherford'
          ? de
            ? `Gestrichelt: erwartet. Im echten Versuch etwa 1 : ${fmt(1 / REAL_BACK_GOLD, 0)} (Gold); hier häufiger.`
            : `Dashed: expected. In the real experiment about 1 : ${fmt(1 / REAL_BACK_GOLD, 0)} (gold); more often here.`
          : de
            ? 'Gestrichelt: erwartet. Thomson: keine großen Winkel.'
            : 'Dashed: expected. Thomson: no large angles.',
      head: true,
    });
  // Platz für den Text unten nach seinem Umbruch (12 px fett, Hinweis 11 px)
  const textH = Math.max(
    o.narrow ? 22 : 38,
    Math.ceil(lines.reduce((h, l) => h + wrapLines(g, l.text, b.w - 28, `${l.head ? 600 : 700} ${l.head ? 11 : 12}px ${t.font}`).length * (l.head ? 11 : 12) * 1.38, 0)) + 2,
  );
  const exp = expectedBins(o.model, o.foil);
  const n = BINS.length;
  const gap = 8;
  const plotW = b.w - 28;
  const bw = (plotW - gap * (n - 1)) / n;
  // Winkelbereiche versetzt in zwei Reihen, wenn sie nebeneinander nicht passen
  g.save();
  g.font = `600 11px ${t.font}`;
  const stagger = Math.max(...BINS.map(([a, c]) => g.measureText(`${a}–${c}°`).width)) > bw + gap - 4;
  g.restore();
  const plot: Box = { x: b.x + 14, y: b.y + 40, w: plotW, h: b.h - 40 - textH - 28 - (stagger ? 13 : 0) };
  const maxShare = Math.max(0.01, ...o.counts.map((c) => (total ? c / total : 0)), o.hide ? 0 : Math.max(...exp));
  // Wurzel-Skala, damit kleine Anteile sichtbar bleiben
  const hOf = (share: number) => (share <= 0 ? 0 : Math.max(2, Math.sqrt(share / maxShare) * (plot.h - 16)));
  BINS.forEach(([a, c], i) => {
    const x = plot.x + i * (bw + gap);
    const share = total ? o.counts[i]! / total : 0;
    const h = hOf(share);
    const back = a >= 90;
    g.save();
    g.fillStyle = withAlpha(back ? rc.warn : rc.alpha, 0.75);
    roundRect(g, x, plot.y + plot.h - h, bw, h, 3);
    g.fill();
    g.restore();
    if (!o.hide && exp[i]! > 0) {
      const he = hOf(exp[i]!);
      g.save();
      g.strokeStyle = t.text;
      g.setLineDash([4, 3]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x - 2, plot.y + plot.h - he);
      g.lineTo(x + bw + 2, plot.y + plot.h - he);
      g.stroke();
      g.restore();
    }
    // Anzahl über Balken und gestrichelter Erwartung, damit die Linie sie nicht schneidet
    const top = Math.max(h, !o.hide && exp[i]! > 0 ? hOf(exp[i]!) : 0);
    subText(g, String(o.counts[i]), x + bw / 2, plot.y + plot.h - top - 10, { size: 11, family: t.font, weight: 700, color: t.text });
    subText(g, `${a}–${c}°`, x + bw / 2, plot.y + plot.h + 14 + (stagger && i % 2 === 1 ? 13 : 0), { size: 11, family: t.font, weight: 600, color: t.muted });
  });
  g.save();
  g.strokeStyle = t.axis;
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(plot.x - 4, plot.y + plot.h);
  g.lineTo(plot.x + plot.w + 4, plot.y + plot.h);
  g.stroke();
  g.restore();

  drawLines(g, t, { x: b.x + 14, y: b.y + b.h - textH - 4, w: b.w - 28, h: textH }, lines, 12);
}

function drawLens(g: CanvasRenderingContext2D, b: Box, o: ScatterSceneOptions): void {
  const t = o.theme;
  const rc = roleColors(t);
  const de = o.lang === 'de';
  card(g, t, b);
  subText(g, de ? 'Lupe: ein Atom der Folie' : 'Lens: one atom of the foil', b.x + 14, b.y + 22, { size: 13.5, family: t.font, weight: 700, color: t.text, align: 'left' });
  // Platz unten für den Merksatz (zwei Zeilen, wenn er umbricht)
  const sentence = o.model === 'rutherford' ? (de ? 'Nur sehr nahe am Kern wird ein α-Teilchen stark abgelenkt.' : 'Only very close to the nucleus is an α particle strongly deflected.') : de ? 'Die Ladung ist verteilt: überall nur schwache Kräfte.' : 'The charge is spread out: only weak forces everywhere.';
  const sentenceRows = wrapLines(g, sentence, b.w - 28, `600 11px ${t.font}`).length;
  const area: Box = { x: b.x + 12, y: b.y + 32, w: b.w - 24, h: b.h - 32 - (o.adv ? 32 : 0) - 14 - sentenceRows * 16 };
  const cx = area.x + area.w * 0.55;
  const cy = area.y + area.h / 2;
  const half = Math.min(area.w * 0.45, area.h * (o.narrow ? 0.75 : 0.5));
  g.save();
  g.beginPath();
  g.rect(area.x, area.y, area.w, area.h);
  g.clip();

  if (o.model === 'rutherford') {
    // Maßstab: Breite der Lupe ≈ 14 D
    const D = 1;
    const scale = half / (7 * D);
    const lead = o.time * 0.35;
    LENS_B.forEach((bb, i) => {
      for (const side of [1, -1]) {
        const pts = trajectory(bb, D, 7.5);
        g.save();
        g.strokeStyle = withAlpha(rc.alpha, 0.75);
        g.lineWidth = 1.5;
        g.beginPath();
        pts.forEach((p, k) => {
          const x = cx + p.x * scale;
          const y = cy - side * p.y * scale;
          if (k === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.stroke();
        // Teilchen, das die Bahn entlang läuft
        const k = Math.floor(((lead + i * 0.17 + (side < 0 ? 0.5 : 0)) % 1) * (pts.length - 1));
        const p = pts[k]!;
        g.fillStyle = rc.alpha;
        g.beginPath();
        g.arc(cx + p.x * scale, cy - side * p.y * scale, 3, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
    });
    // Kern
    g.save();
    g.fillStyle = rc.proton;
    g.beginPath();
    g.arc(cx, cy, Math.max(3, scale * 0.12), 0, Math.PI * 2);
    g.fill();
    g.restore();
    pill(g, t, de ? 'Kern (+)' : 'nucleus (+)', area.x + area.w - 40, area.y + area.h - 12, rc.proton, 11);
  } else {
    // Thomson: gleichmäßig positive Kugel mit Elektronen
    const r = half * 0.75;
    g.save();
    g.fillStyle = withAlpha(rc.proton, t.dark ? 0.2 : 0.13);
    g.strokeStyle = withAlpha(rc.proton, 0.5);
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
    for (let i = 0; i < 14; i++) {
      const a = i * 2.39996;
      const rr = r * Math.sqrt((i + 0.5) / 14) * 0.85;
      g.save();
      g.fillStyle = rc.electron;
      g.beginPath();
      g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    for (let i = 0; i < 5; i++) {
      const y0 = cy + (i - 2) * r * 0.4;
      const bend = (i - 2) * 0.6;
      g.save();
      g.strokeStyle = withAlpha(rc.alpha, 0.85);
      g.lineWidth = 1.8;
      g.beginPath();
      g.moveTo(area.x, y0);
      g.quadraticCurveTo(cx, y0, area.x + area.w, y0 + bend);
      g.stroke();
      const f = (o.time * 0.35 + i * 0.2) % 1;
      g.fillStyle = rc.alpha;
      g.beginPath();
      g.arc(area.x + area.w * f, y0 + bend * f * f, 3, 0, Math.PI * 2);
      g.fill();
      g.restore();
    }
    pill(g, t, de ? 'positive Masse, Elektronen darin' : 'positive mass with electrons in it', cx, area.y + 14, rc.proton, 10.5);
  }
  g.restore();

  const lines: CardLine[] = [];
  if (o.model === 'rutherford')
    lines.push({ text: de ? 'Nur sehr nahe am Kern wird ein α-Teilchen stark abgelenkt.' : 'Only very close to the nucleus is an α particle strongly deflected.', head: true });
  else lines.push({ text: de ? 'Die Ladung ist verteilt: überall nur schwache Kräfte.' : 'The charge is spread out: only weak forces everywhere.', head: true });
  if (o.adv && o.model === 'rutherford')
    lines.push({
      text: de ? `tan(θ/2) = D / (2b); D wächst mit der Kernladung (${o.foil.name.de}: Z = ${o.foil.z})` : `tan(θ/2) = D / (2b); D grows with the nuclear charge (${o.foil.name.en}: Z = ${o.foil.z})`,
      head: true,
    });
  drawLines(g, t, { x: b.x + 14, y: area.y + area.h + 4, w: b.w - 28, h: b.y + b.h - area.y - area.h - 8 }, lines, 11.5);
}
