/**
 * Ansicht „Kennzeichen“: Was beobachtet man? Sechs Fälle mit den Zeichen
 * Farbe, Gas, Wärme, Licht, Geruch und neuer Feststoff. Zwei Fälle zeigen
 * Zeichen ohne neuen Stoff (Wasser kocht, Glühlampe): Blasen, Wärme oder
 * Licht allein beweisen noch keine Reaktion. Entscheidend ist der neue Stoff.
 */
import { drawImageFit, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawBeaker, mixColor } from '../../../sim-core/chem';
import { card, cardTitle, label, loc, measure, T, type View } from './common';
import { drawProcScene, procIcon } from './devices';
import { CASE, CASES, isProc, SIGN_SHORT, SIGNS, signCount, type CaseId, type SignId } from './model';
import { drawSide, testLayout } from './scene-side';
import { kindOptions } from './scene-exp';

export interface SignState {
  id: CaseId;
  ask: boolean;
  guess: string;
  simple: boolean;
  warn: boolean;
  /** Ergebnis aufgedeckt (Vermutung abgegeben oder ohne Vermutung) */
  revealed: boolean;
}

export function signRevealed(s: { ask: boolean; guess: string }): boolean {
  return !s.ask || s.guess !== 'offen';
}

export function drawSignView(v: View, r: Rect, s: SignState): void {
  const lay = testLayout(r, 1, true);
  drawCaseTiles(v, lay.tiles, s.id, lay.narrow ? 2 : 1);
  drawCase(v, lay.exp, s);
  const c = CASE[s.id];
  drawSide(v, lay.side, {
    accent: v.th.series[3]!,
    question: T(v, `${loc(v, c.name)}: Entsteht ein neuer Stoff?`, `${loc(v, c.name)}: does a new substance form?`),
    options: kindOptions(v),
    guess: s.guess,
    ask: s.ask,
    done: s.revealed,
    started: false,
    hintIdle: T(v, 'Schau dir die Zeichen links an.', 'Look at the signs on the left.'),
    warn: s.warn,
    result: {
      head: c.kind === 'neu' ? T(v, 'Neuer Stoff: chemische Reaktion', 'New substance: chemical reaction') : T(v, 'Kein neuer Stoff', 'No new substance'),
      right: c.kind,
      text: signExplain(v, s.id, s.simple),
    },
  });
}

export function signExplain(v: View, id: CaseId, simple: boolean): string {
  const c = CASE[id];
  const parts = [loc(v, c.decide)];
  if (c.kind === 'gleich') parts.push(T(v, 'Zeichen wie Blasen, Wärme oder Licht gibt es auch ohne Reaktion. Prüfe immer: Ist ein neuer Stoff mit neuen Eigenschaften entstanden?', 'Signs like bubbles, heat or light also happen without a reaction. Always check: has a new substance with new properties formed?'));
  else if (signCount(c.signs) === 1) parts.push(T(v, 'Hier sieht man nur ein Zeichen – trotzdem ist es eine Reaktion.', 'Here you see only one sign – but it is still a reaction.'));
  if (!simple) parts.push(T(v, 'Kennzeichen einer chemischen Reaktion: neue Stoffe entstehen, und Energie wird abgegeben oder aufgenommen.', 'Characteristics of a chemical reaction: new substances form, and energy is given off or taken in.'));
  return parts.join(' ');
}

function drawCaseTiles(v: View, r: Rect, sel: CaseId, rows: number): void {
  const g = v.g;
  const perRow = Math.ceil(CASES.length / rows);
  const gap = 6;
  const tw = (r.w - (perRow - 1) * gap) / perRow;
  const th = (r.h - (rows - 1) * gap) / rows;
  CASES.forEach((id, i) => {
    const t: Rect = { x: r.x + (i % perRow) * (tw + gap), y: r.y + Math.floor(i / perRow) * (th + gap), w: tw, h: th };
    const on = id === sel;
    g.save();
    roundRect(g, t.x, t.y, t.w, t.h, 10);
    g.fillStyle = on ? withAlpha(v.th.series[3]!, v.th.dark ? 0.26 : 0.12) : v.th.dark ? '#141b26' : '#ffffff';
    g.fill();
    g.strokeStyle = on ? v.th.series[3]! : withAlpha(v.th.text, 0.16);
    g.lineWidth = on ? 2.4 : 1;
    g.stroke();
    g.restore();
    const name = loc(v, CASE[id].name);
    let size = 12.5;
    while (size > 10.5 && measure(v, name, size, 600) > t.w - 8) size -= 0.5;
    const oneLine = measure(v, name, size, 600) <= t.w - 4;
    // zweizeilige Beschriftung braucht mehr Platz unter dem Bild
    const icon = Math.min(t.w - 12, t.h - (oneLine ? 26 : 36));
    if (icon > 14) caseIcon(v, id, t.x + t.w / 2, t.y + 6 + icon / 2, icon);
    if (oneLine) label(v, name, t.x + t.w / 2, t.y + t.h - 10, { size, align: 'center', weight: on ? 700 : 500 });
    else {
      const words = name.split(' ');
      const half = Math.ceil(words.length / 2);
      label(v, words.slice(0, half).join(' '), t.x + t.w / 2, t.y + t.h - 21, { size: 11, align: 'center', weight: on ? 700 : 500 });
      label(v, words.slice(half).join(' '), t.x + t.w / 2, t.y + t.h - 9, { size: 11, align: 'center', weight: on ? 700 : 500 });
    }
    v.hit(`case:${id}`, t, name);
  });
}

/** kleines Bild eines Falls */
function caseIcon(v: View, id: CaseId, cx: number, cy: number, s: number): void {
  if (isProc(id)) {
    procIcon(v, id, cx, cy, s);
    return;
  }
  if (id === 'kochen') {
    // Kärtchen: Foto des Kochtopfs; die große Szene bleibt die gezeichnete, bewegte
    const pot = v.image('kochen');
    if (pot && pot.width > 0) {
      drawImageFit(v.g, pot, { x: cx - s / 2, y: cy - s / 2, w: s, h: s });
      return;
    }
    potScene(v, { x: cx - s / 2, y: cy - s / 2, w: s, h: s }, true);
    return;
  }
  bulbScene(v, { x: cx - s / 2, y: cy - s / 2, w: s, h: s });
}

/** Topf mit kochendem Wasser auf der Herdplatte */
function potScene(v: View, r: Rect, small = false): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h;
  const bh = Math.min(r.h * 0.75, r.w * 0.9);
  // Herdplatte
  g.save();
  roundRect(g, cx - bh * 0.55, base - 8, bh * 1.1, 8, 3);
  g.fillStyle = mixColor(v.th.series[1]!, v.th.text, 0.35);
  g.fill();
  g.restore();
  drawBeaker(g, { x: cx, y: base - 8, h: bh, theme: v.th, level: 0.75, liquid: withAlpha(v.th.series[0]!, v.th.dark ? 0.32 : 0.18), marks: false });
  const surface = base - 8 - bh * 0.8 * 0.75;
  const t = v.still ? 0.4 : v.time;
  const bw = bh * 0.78;
  g.save();
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.fillStyle = withAlpha('#ffffff', v.th.dark ? 0.2 : 0.6);
  const n = small ? 6 : 16;
  for (let i = 0; i < n; i++) {
    const f = (i * 0.37 + t * (0.6 + (i % 3) * 0.2)) % 1;
    const x = cx - bw / 2 + 8 + ((i * 0.618) % 1) * (bw - 16);
    const y = base - 14 - f * (base - 14 - surface);
    g.beginPath();
    g.arc(x, y, small ? 1.6 : 2 + f * 3, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  // Dampf
  g.strokeStyle = withAlpha(v.th.muted, 0.4);
  g.lineWidth = 1.6;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let i = 0; i <= 10; i++) {
      const yy = surface - 4 - i * (small ? 2 : 5);
      const xx = cx - bw * 0.2 + k * bw * 0.2 + Math.sin(i + t * 2 + k) * 3;
      if (i === 0) g.moveTo(xx, yy);
      else g.lineTo(xx, yy);
    }
    g.stroke();
  }
  g.restore();
}

/** Glühlampe, die leuchtet */
function bulbScene(v: View, r: Rect): void {
  const g = v.g;
  const cx = r.x + r.w / 2;
  const s = Math.min(r.w, r.h);
  const cy = r.y + r.h * 0.42;
  const rad = s * 0.28;
  g.save();
  const photo = v.image('gluehlampe');
  if (photo) {
    // Foto der Glühlampe (Kolben im oberen Viertel); das Leuchten liegt als Schein darüber
    const ph = Math.min(r.h * 0.95, rad * 3.8);
    const pw = ph * (photo.width / photo.height);
    const py = r.y + (r.h - ph) / 2;
    const gy = py + ph * 0.24;
    const gl = g.createRadialGradient(cx, gy, 0, cx, gy, ph * 0.5);
    gl.addColorStop(0, withAlpha('#ffd75a', 0.6));
    gl.addColorStop(1, withAlpha('#ffd75a', 0));
    g.fillStyle = gl;
    g.beginPath();
    g.arc(cx, gy, ph * 0.5, 0, Math.PI * 2);
    g.fill();
    drawImageFit(g, photo, { x: cx - pw / 2, y: py, w: pw, h: ph });
    g.fillStyle = withAlpha('#ffe38a', 0.28);
    g.beginPath();
    g.ellipse(cx, gy, pw * 0.24, ph * 0.17, 0, 0, Math.PI * 2);
    g.fill();
    g.restore();
    return;
  }
  const glow = g.createRadialGradient(cx, cy, rad * 0.2, cx, cy, rad * 2);
  glow.addColorStop(0, withAlpha('#ffd75a', 0.55));
  glow.addColorStop(1, withAlpha('#ffd75a', 0));
  g.fillStyle = glow;
  g.beginPath();
  g.arc(cx, cy, rad * 2, 0, Math.PI * 2);
  g.fill();
  g.beginPath();
  g.arc(cx, cy, rad, Math.PI * 0.78, Math.PI * 2.22);
  g.lineTo(cx + rad * 0.45, cy + rad * 1.25);
  g.lineTo(cx - rad * 0.45, cy + rad * 1.25);
  g.closePath();
  g.fillStyle = withAlpha('#fff4c2', 0.9);
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.45);
  g.lineWidth = 1.4;
  g.stroke();
  // Glühdraht
  g.strokeStyle = '#ff9f1c';
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(cx - rad * 0.35, cy + rad * 0.2);
  for (let i = 0; i <= 6; i++) g.lineTo(cx - rad * 0.35 + i * rad * 0.117, cy - rad * 0.1 + (i % 2 ? -1 : 1) * rad * 0.12);
  g.stroke();
  // Sockel
  roundRect(g, cx - rad * 0.5, cy + rad * 1.25, rad, rad * 0.55, 3);
  g.fillStyle = mixColor(v.th.muted, v.th.bg, 0.3);
  g.fill();
  g.stroke();
  g.restore();
}

function drawCase(v: View, r: Rect, s: SignState): void {
  const accent = v.th.series[3]!;
  card(v, r, accent);
  const c = CASE[s.id];
  const y0 = cardTitle(v, r, T(v, `Beobachtung: ${loc(v, c.name)}`, `Observation: ${loc(v, c.name)}`), accent, loc(v, c.name));
  const chipRows = r.w >= 420 ? 2 : 3;
  const chipsH = chipRows * 34;
  const showTable = r.h >= 420 && r.w >= 360;
  const tableH = showTable ? 26 + CASES.length * 22 : 0;
  const bottom = r.y + r.h - 12 - chipsH - tableH;
  const scene: Rect = { x: r.x + 14, y: y0 + 4, w: r.w - 28, h: Math.max(50, bottom - y0 - 8) };
  if (isProc(s.id)) drawProcScene(v, s.id, scene, { p: 0.55, running: true });
  else if (s.id === 'kochen') potScene(v, scene);
  else bulbScene(v, scene);
  drawChips(v, { x: r.x + 14, y: bottom, w: r.w - 28, h: chipsH }, c.signs, chipRows);
  if (showTable) drawMatrix(v, { x: r.x + 14, y: bottom + chipsH + 6, w: r.w - 28, h: tableH - 6 }, s);
}

/** sechs Zeichen; beobachtete sind farbig */
function drawChips(v: View, r: Rect, signs: Record<SignId, boolean>, rows: number): void {
  const g = v.g;
  const per = Math.ceil(SIGNS.length / rows);
  const gap = 6;
  const w = (r.w - (per - 1) * gap) / per;
  const h = 28;
  SIGNS.forEach((k, i) => {
    const x = r.x + (i % per) * (w + gap);
    const y = r.y + Math.floor(i / per) * (h + 6);
    const on = signs[k];
    g.save();
    roundRect(g, x, y, w, h, 14);
    g.fillStyle = on ? withAlpha(v.th.series[3]!, v.th.dark ? 0.3 : 0.16) : withAlpha(v.th.text, 0.03);
    g.fill();
    g.strokeStyle = on ? v.th.series[3]! : withAlpha(v.th.text, 0.15);
    g.lineWidth = on ? 1.8 : 1;
    g.stroke();
    g.restore();
    const text = `${on ? '✓' : '–'} ${loc(v, SIGN_SHORT[k])}`;
    label(v, text, x + w / 2, y + h / 2, { size: 12.5, align: 'center', weight: on ? 700 : 400, color: on ? v.th.text : v.th.muted });
  });
}

/** Übersicht aller Fälle: Zeichen und (aufgedeckt) neuer Stoff */
function drawMatrix(v: View, r: Rect, s: SignState): void {
  const g = v.g;
  const nameW = Math.min(150, r.w * 0.34);
  const resW = Math.min(70, r.w * 0.16);
  const colW = (r.w - nameW - resW) / SIGNS.length;
  label(v, T(v, 'Alle Fälle', 'All cases'), r.x, r.y + 8, { size: 11.5, weight: 700, color: v.th.muted });
  SIGNS.forEach((k, i) => {
    const t = loc(v, SIGN_SHORT[k]);
    if (measure(v, t, 10.5) <= colW + 2) label(v, t, r.x + nameW + (i + 0.5) * colW, r.y + 8, { size: 10.5, align: 'center', color: v.th.muted });
  });
  label(v, T(v, 'neu?', 'new?'), r.x + r.w - resW / 2, r.y + 8, { size: 10.5, align: 'center', color: v.th.muted, weight: 700 });
  CASES.forEach((id, row) => {
    const y = r.y + 20 + row * 22;
    const c = CASE[id];
    if (id === s.id) {
      g.save();
      roundRect(g, r.x - 4, y, r.w + 8, 20, 4);
      g.fillStyle = withAlpha(v.th.series[3]!, 0.1);
      g.fill();
      g.restore();
    }
    let name = loc(v, c.name);
    while (measure(v, name, 11.5) > nameW - 6 && name.length > 4) name = `${name.slice(0, -2)}…`;
    label(v, name, r.x, y + 10, { size: 11.5, weight: id === s.id ? 700 : 400 });
    SIGNS.forEach((k, i) => {
      if (!c.signs[k]) return;
      g.save();
      g.beginPath();
      g.arc(r.x + nameW + (i + 0.5) * colW, y + 10, 4.5, 0, Math.PI * 2);
      g.fillStyle = v.th.series[3]!;
      g.fill();
      g.restore();
    });
    const shown = !s.ask || (id === s.id && s.revealed);
    const res = shown ? (c.kind === 'neu' ? T(v, 'ja', 'yes') : T(v, 'nein', 'no')) : '?';
    label(v, res, r.x + r.w - resW / 2, y + 10, { size: 12, align: 'center', weight: 700, color: shown ? (c.kind === 'neu' ? v.th.series[4] : v.th.series[2]) : v.th.muted });
  });
}
