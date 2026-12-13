/**
 * Ansicht „Schalen“: Atom von Wasserstoff bis Calcium im Schalenmodell, daneben
 * die Energieleiter (Schalen als Energiestufen) mit Plätzen, Verteilung, Periode,
 * Hauptgruppe, Valenzelektronen und Lewis-Punkte. Im freien Modus setzt man die
 * Elektronen selbst; Hinweise bei überfüllten oder angeregten Verteilungen.
 */

import { subText, withAlpha } from '../../../sim-core';
import { configurationText, elementByZ } from '../../../sim-core/chem';
import { drawButton, drawLewis, drawShellAtom, drawShellRow, type ShellGeometry } from './atom';
import {
  checkShells,
  isNobleGasShell,
  nextShell,
  occupiedShells,
  outerElectrons,
  periodAndGroup,
  roman,
  SCHOOL_CAPACITY,
  SHELL_CAPACITY,
  SHELL_NAMES,
  shellText,
  signed,
  SUBSTANCE_COLORS,
  totalElectrons,
} from './model';
import { card, drawLines, fitBottom, fitFont, linesCard, pill, roleColors, type Box, type CardLine, type Lang, type Theme } from './util';

export interface ShellSceneOptions {
  box: Box;
  theme: Theme;
  lang: Lang;
  narrow: boolean;
  z: number;
  shells: readonly number[];
  /** Elektronen selbst setzen */
  free: boolean;
  time: number;
  hide: boolean;
  adv: boolean;
  /** Elektron, das gerade dazukommt (Abspielen) */
  arriving: { shell: number; f: number } | null;
  flame: CanvasImageSource | null;
}

export interface ShellHits {
  buttons: { id: string; label: string; box: Box }[];
  atom: { cx: number; cy: number; geo: ShellGeometry } | null;
}

/**
 * Höhe einer Stufe über dem Boden der Leiter (0 … 1). Schematisch: Der Abstand
 * der Stufen nimmt nach außen ab (wie −1/n²), ist aber gestreckt, damit man
 * die oberen Stufen noch unterscheiden kann.
 */
export function ladderLevel(i: number, narrow = false): number {
  return (narrow ? [0, 0.4, 0.71, 1] : [0, 0.5, 0.78, 1])[i] ?? 1;
}

export function drawShellScene(g: CanvasRenderingContext2D, o: ShellSceneOptions): ShellHits {
  const hits: ShellHits = { buttons: [], atom: null };
  const b = o.box;
  if (o.narrow) {
    const ah = b.h * 0.46;
    const atomBox: Box = { x: b.x, y: b.y, w: b.w, h: ah };
    const lh = b.h * 0.24;
    const ladder: Box = { x: b.x, y: atomBox.y + ah + 8, w: b.w, h: lh };
    const info: Box = { x: b.x, y: ladder.y + lh + 8, w: b.w, h: b.h - ah - lh - 16 };
    drawAtomPanel(g, atomBox, o, hits);
    drawLadder(g, ladder, o, hits);
    drawInfo(g, info, o);
  } else {
    const aw = b.w * 0.5;
    const atomBox: Box = { x: b.x, y: b.y, w: aw, h: b.h };
    const side: Box = { x: b.x + aw + 12, y: b.y, w: b.w - aw - 12, h: b.h };
    const lh = side.h * 0.46;
    drawAtomPanel(g, atomBox, o, hits);
    drawLadder(g, { x: side.x, y: side.y, w: side.w, h: lh }, o, hits);
    drawInfo(g, { x: side.x, y: side.y + lh + 10, w: side.w, h: side.h - lh - 10 }, o);
  }
  return hits;
}

function drawAtomPanel(g: CanvasRenderingContext2D, b: Box, o: ShellSceneOptions, hits: ShellHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const el = elementByZ(o.z)!;
  card(g, t, b);
  subText(g, de ? `${el.name.de}: Kern und Schalen` : `${el.name.en}: nucleus and shells`, b.x + 14, b.y + 22, {
    size: o.narrow ? 12.5 : 14,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const check = checkShells(o.z, o.shells);
  const photoH = o.narrow ? 0 : Math.min(150, b.h * 0.26);
  const rowH = o.narrow ? 40 : 46;
  const area: Box = { x: b.x + 10, y: b.y + 34, w: b.w - 20, h: b.h - 44 - rowH - 8 - (photoH ? photoH + 8 : 0) };
  const R = Math.max(30, Math.min(area.w, area.h) / 2 - 8);
  const cx = area.x + area.w / 2;
  const cy = area.y + area.h / 2;
  const target = o.free ? nextShell(o.shells) : null;
  const geo = drawShellAtom(g, {
    cx,
    cy,
    R,
    theme: t,
    z: o.z,
    symbol: el.symbol,
    shells: o.shells,
    minShells: o.free ? Math.min(4, occupiedShells(o.shells) + 1) : 1,
    highlightOuter: true,
    target: o.free && totalElectrons(o.shells) < 24 ? target : null,
    bad: check.overfull,
    time: o.time,
    arriving: o.arriving,
    charge: check.charge,
  });
  hits.atom = { cx, cy, geo };
  if (o.free) subText(g, de ? 'Schale antippen: Elektron dorthin' : 'Tap a shell: electron goes there', cx, area.y + area.h + 2, { size: 11.5, family: t.font, weight: 600, color: t.muted });

  // Verteilung als Kästchenreihe
  drawShellRow(g, t, { x: b.x + 14, y: area.y + area.h + 10, w: b.w - 28, h: rowH }, o.shells, o.adv ? SHELL_CAPACITY : SCHOOL_CAPACITY);

  // Foto: Natriumflamme
  if (photoH) {
    const pb: Box = { x: b.x + 14, y: b.y + b.h - photoH - 10, w: b.w - 28, h: photoH };
    const iw = Math.min(pb.w * 0.42, photoH * (4 / 3));
    const ib: Box = { x: pb.x, y: pb.y, w: iw, h: photoH };
    if (o.flame) {
      const fb = fitBottom(o.flame as { width: number; height: number }, ib);
      g.drawImage(o.flame, fb.x, fb.y, fb.w, fb.h);
    } else drawFlameFallback(g, t, ib);
    drawLines(
      g,
      t,
      { x: pb.x + iw + 12, y: pb.y, w: pb.w - iw - 12, h: photoH },
      [
        // Festes Beispiel Natrium: bei anderen Elementen als Beispiel kennzeichnen
        { text: o.z === 11 ? (de ? 'Licht aus Energiestufen' : 'Light from energy levels') : de ? 'Beispiel Natrium: Licht aus Energiestufen' : 'Example sodium: light from energy levels', bold: true },
        {
          text: de
            ? 'In der Flamme wird das äußere Elektron von Natrium auf eine höhere Stufe gehoben. Fällt es zurück, gibt es die Energie als gelbes Licht ab.'
            : 'In the flame the outer electron of sodium is lifted to a higher level. When it falls back it gives off the energy as yellow light.',
        },
      ],
      12,
    );
    if (check.excited.length) pill(g, t, de ? 'angeregt' : 'excited', pb.x + iw / 2, pb.y + 14, rc.accent, 11);
  }
}

/** Gezeichneter Ersatz: Brenner mit gelber Flamme. */
function drawFlameFallback(g: CanvasRenderingContext2D, t: Theme, b: Box): void {
  g.save();
  g.fillStyle = withAlpha(t.text, t.dark ? 0.08 : 0.05);
  g.fillRect(b.x, b.y, b.w, b.h);
  const cx = b.x + b.w / 2;
  const base = b.y + b.h * 0.78;
  const h = b.h * 0.62;
  const grad = g.createLinearGradient(cx, base, cx, base - h);
  grad.addColorStop(0, withAlpha(SUBSTANCE_COLORS.sodium, 0.95));
  grad.addColorStop(1, withAlpha(SUBSTANCE_COLORS.sodium, 0.1));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(cx - b.w * 0.12, base);
  g.quadraticCurveTo(cx - b.w * 0.16, base - h * 0.5, cx, base - h);
  g.quadraticCurveTo(cx + b.w * 0.16, base - h * 0.5, cx + b.w * 0.12, base);
  g.closePath();
  g.fill();
  g.fillStyle = withAlpha(t.muted, 0.8);
  g.fillRect(cx - b.w * 0.07, base, b.w * 0.14, b.h * 0.2);
  g.restore();
}

function drawLadder(g: CanvasRenderingContext2D, b: Box, o: ShellSceneOptions, hits: ShellHits): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  card(g, t, b);
  // langer Titel nur, wenn er in die Karte passt
  const ladderTitle = de ? 'Energieleiter: Schalen sind Energiestufen' : 'Energy ladder: shells are energy levels';
  subText(g, fitFont(g, ladderTitle, b.w - 28, o.narrow ? 12 : 13.5, t.font) >= (o.narrow ? 12 : 13.5) ? ladderTitle : de ? 'Energieleiter' : 'Energy ladder', b.x + 14, b.y + 22, {
    size: o.narrow ? 12 : 13.5,
    family: t.font,
    weight: 700,
    color: t.text,
    align: 'left',
  });
  const inner: Box = { x: b.x + 40, y: b.y + 36, w: b.w - 52, h: b.h - 48 };
  // Energieachse
  g.save();
  g.strokeStyle = withAlpha(t.muted, 0.8);
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(b.x + 22, inner.y + inner.h);
  g.lineTo(b.x + 22, inner.y + 4);
  g.stroke();
  g.beginPath();
  g.moveTo(b.x + 22, inner.y);
  g.lineTo(b.x + 17, inner.y + 9);
  g.lineTo(b.x + 27, inner.y + 9);
  g.closePath();
  g.fillStyle = withAlpha(t.muted, 0.8);
  g.fill();
  g.restore();
  g.save();
  g.translate(b.x + 13, inner.y + inner.h / 2);
  g.rotate(-Math.PI / 2);
  subText(g, de ? 'Energie' : 'Energy', 0, 0, { size: 11, family: t.font, weight: 600, color: t.muted });
  g.restore();

  const shown = o.free ? 4 : Math.max(2, occupiedShells(o.shells));
  const top = ladderLevel(shown - 1, o.narrow);
  const gap = ((ladderLevel(shown - 1, o.narrow) - ladderLevel(shown - 2, o.narrow)) / Math.max(0.01, top)) * (inner.h - 24);
  const btn = Math.max(18, Math.min(28, gap - 6));
  const outer = occupiedShells(o.shells) - 1;
  for (let i = 0; i < shown; i++) {
    const y = inner.y + inner.h - 8 - (ladderLevel(i, o.narrow) / Math.max(0.01, top)) * (inner.h - 24);
    const v = o.shells[i] ?? 0;
    const cap = o.adv ? SHELL_CAPACITY[i]! : SCHOOL_CAPACITY[i]!;
    const slots = Math.max(v, Math.min(i === 0 ? 2 : 8, cap));
    const right = o.free ? inner.x + inner.w - 2 * btn - 12 : inner.x + inner.w;
    const lineW = right - inner.x - 4;
    const col = v > SHELL_CAPACITY[i]! ? rc.warn : i === outer ? rc.accent : t.text;
    g.save();
    g.strokeStyle = withAlpha(col, 0.85);
    g.lineWidth = 2;
    g.beginPath();
    g.moveTo(inner.x + 26, y);
    g.lineTo(inner.x + lineW, y);
    g.stroke();
    g.restore();
    subText(g, SHELL_NAMES[i]!, inner.x + 10, y + 4, { size: 12.5, family: t.font, weight: 800, color: col });
    // Plätze
    const dotGap = Math.min(16, (lineW - 40) / Math.max(1, slots));
    const dr = Math.max(3, Math.min(5.5, dotGap * 0.34));
    for (let k = 0; k < slots; k++) {
      const x = inner.x + 34 + k * dotGap + (k >= 2 ? 3 * Math.floor(k / 2) : 0);
      g.beginPath();
      g.arc(x, y - dr - 3, dr, 0, Math.PI * 2);
      if (k < v) {
        g.fillStyle = k >= SHELL_CAPACITY[i]! ? rc.warn : rc.electron;
        g.fill();
      } else {
        g.strokeStyle = withAlpha(t.muted, 0.6);
        g.lineWidth = 1;
        g.stroke();
      }
    }
    if (o.adv && i === 2 && !o.free)
      subText(g, de ? 'fasst 18, bis Ca nur 8' : 'holds 18, up to Ca only 8', inner.x + lineW, y + 13, { size: 10, family: t.font, weight: 600, color: t.muted, align: 'right' });
    if (o.free) {
      const minus: Box = { x: inner.x + inner.w - 2 * btn - 6, y: y - btn / 2 - 2, w: btn, h: btn };
      const plus: Box = { x: inner.x + inner.w - btn, y: minus.y, w: btn, h: btn };
      drawButton(g, t, minus, '−', rc.electron, v > 0);
      drawButton(g, t, plus, '+', rc.electron, v < SHELL_CAPACITY[i]! + 2);
      hits.buttons.push({ id: `rem:${i}`, label: de ? `Elektron von Schale ${SHELL_NAMES[i]} weg` : `Remove electron from shell ${SHELL_NAMES[i]}`, box: minus });
      hits.buttons.push({ id: `add:${i}`, label: de ? `Elektron auf Schale ${SHELL_NAMES[i]}` : `Electron onto shell ${SHELL_NAMES[i]}`, box: plus });
    }
  }
}

function drawInfo(g: CanvasRenderingContext2D, b: Box, o: ShellSceneOptions): void {
  const t = o.theme;
  const de = o.lang === 'de';
  const rc = roleColors(t);
  const el = elementByZ(o.z)!;
  const check = checkShells(o.z, o.shells);
  const total = totalElectrons(o.shells);
  const pgv = periodAndGroup(o.z);
  const lines: CardLine[] = [];
  lines.push({ text: `${de ? 'Verteilung' : 'Distribution'}: ${shellText(o.shells)}   (${total} ${de ? 'Elektronen' : 'electrons'}, ${o.z} ${de ? 'Protonen' : 'protons'})`, bold: true });
  if (check.ground && check.charge === 0) {
    const g2 = pgv.group;
    lines.push({
      text: o.hide
        ? de
          ? 'Periode, Hauptgruppe und Valenzelektronen: selbst ablesen.'
          : 'Period, main group and valence electrons: read them off yourself.'
        : de
          ? `${pgv.period} besetzte Schale${pgv.period === 1 ? '' : 'n'} → Periode ${pgv.period}; ${outerElectrons(o.shells)} Außenelektron${outerElectrons(o.shells) === 1 ? '' : 'en'} → Hauptgruppe ${g2 ? roman(g2) : '–'}.`
          : `${pgv.period} occupied shell${pgv.period === 1 ? '' : 's'} → period ${pgv.period}; ${outerElectrons(o.shells)} outer electron${outerElectrons(o.shells) === 1 ? '' : 's'} → main group ${g2 ? roman(g2) : '–'}.`,
    });
    if (!o.hide && pgv.valence !== null) lines.push({ text: de ? `Valenzelektronen: ${pgv.valence} (als Punkte rechts)` : `Valence electrons: ${pgv.valence} (as dots on the right)`, head: true });
    if (o.adv) lines.push({ text: `${de ? 'Konfiguration' : 'Configuration'}: ${configurationText(o.z)}`, head: true });
    if (el.category === 'noble-gas')
      lines.push({ text: de ? 'Edelgas: Die äußerste Schale ist voll (Edelgaskonfiguration).' : 'Noble gas: the outer shell is full (noble gas configuration).', color: rc.ok });
    else if (o.z === 19 || o.z === 20)
      lines.push({
        text: de ? 'Die N-Schale beginnt, obwohl M noch Platz hätte: Dort liegt sie energetisch tiefer.' : 'The N shell begins although M still has room: it lies lower in energy there.',
        color: rc.accent,
      });
  } else {
    if (check.overfull.length)
      lines.push({
        text: de
          ? `Schale ${check.overfull.map((i) => SHELL_NAMES[i]).join(', ')} ist überfüllt: höchstens ${check.overfull.map((i) => SHELL_CAPACITY[i]).join(', ')} Elektronen (2·n²).`
          : `Shell ${check.overfull.map((i) => SHELL_NAMES[i]).join(', ')} is overfull: at most ${check.overfull.map((i) => SHELL_CAPACITY[i]).join(', ')} electrons (2·n²).`,
        color: rc.warn,
      });
    if (check.mRule)
      lines.push({
        text: de ? 'Bis Calcium wird M nur mit 8 Elektronen besetzt; das nächste kommt auf N.' : 'Up to calcium M holds only 8 electrons; the next one goes onto N.',
        color: rc.warn,
      });
    if (check.excited.length && !check.overfull.length)
      lines.push({
        text: de
          ? `Schale ${check.excited.map((i) => SHELL_NAMES[i]).join(', ')} ist nicht voll, aber weiter außen sitzen Elektronen: angeregter Zustand (mehr Energie).`
          : `Shell ${check.excited.map((i) => SHELL_NAMES[i]).join(', ')} is not full, but there are electrons further out: excited state (more energy).`,
        color: rc.accent,
      });
    if (check.ground && check.charge !== 0)
      lines.push({
        text: de
          ? `Grundzustand, aber ${Math.abs(check.charge)} Elektron${Math.abs(check.charge) === 1 ? '' : 'en'} ${check.charge > 0 ? 'zu wenig' : 'zu viel'}: Ion mit Ladung ${signed(check.charge)}.`
          : `Ground state, but ${Math.abs(check.charge)} electron${Math.abs(check.charge) === 1 ? '' : 's'} ${check.charge > 0 ? 'too few' : 'too many'}: ion with charge ${signed(check.charge)}.`,
        color: rc.accent,
      });
    else if (check.charge !== 0) lines.push({ text: de ? `Ladung ${signed(check.charge)} (Protonen − Elektronen).` : `Charge ${signed(check.charge)} (protons − electrons).`, color: t.muted });
    if (!check.overfull.length && !check.excited.length && !check.mRule && !check.ground) lines.push({ text: de ? 'Nicht der Grundzustand.' : 'Not the ground state.', color: rc.accent });
    if (o.free) lines.push({ text: de ? '„Grundzustand“ setzt die richtige Verteilung.' : '“Ground state” sets the correct distribution.', head: true });
  }
  if (o.adv) {
    lines.push({ text: de ? 'Ausblick: Unterschalen' : 'Outlook: subshells', head: true });
    lines.push({
      text: de
        ? 'Jede Schale besteht aus Unterschalen (s, p, d). Bei Kalium liegt 4s tiefer als 3d – daher 2 · 8 · 8 · 1.'
        : 'Each shell consists of subshells (s, p, d). For potassium 4s lies below 3d – hence 2 · 8 · 8 · 1.',
    });
  }
  const lewisW = Math.min(140, b.w * 0.32);
  const bottom = linesCard(g, t, { x: b.x, y: b.y, w: b.w, h: b.h }, de ? `${el.name.de} (${el.symbol}), Z = ${o.z}` : `${el.name.en} (${el.symbol}), Z = ${o.z}`, [], rc.accent);
  void bottom;
  drawLines(g, t, { x: b.x + 18, y: b.y + 30, w: b.w - 36 - lewisW, h: b.h - 38 }, lines, o.narrow ? 12.5 : 13);
  // Lewis-Schreibweise rechts
  const lx = b.x + b.w - lewisW / 2 - 10;
  const ly = b.y + Math.min(b.h * 0.55, 90);
  subText(g, de ? 'Lewis-Punkte' : 'Lewis dots', lx, b.y + 20, { size: 11.5, family: t.font, weight: 700, color: t.muted });
  if (o.hide && check.ground && check.charge === 0) subText(g, '?', lx, ly + 8, { size: 28, family: t.font, weight: 700, color: t.muted });
  else
    drawLewis(g, t, lx, ly, el.symbol, check.charge > 0 && check.ground && isNobleGasShell(o.shells) ? 0 : outerElectrons(o.shells), {
      size: Math.min(34, lewisW * 0.3),
      helium: occupiedShells(o.shells) === 1,
      charge: check.charge,
      bracket: check.charge !== 0,
    });
}
