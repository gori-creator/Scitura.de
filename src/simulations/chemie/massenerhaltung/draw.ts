/**
 * Zeichenhilfen „Gesetz von der Erhaltung der Masse“: Gefäße auf der Waage
 * (Schale mit Stahlwolle, Teelicht unter der Glocke, Flasche mit Luftballon,
 * Rundkolben mit Streichholzköpfen, Bechergläser zum Zusammengießen) und
 * Bläschen/Rauch. Materialfarben (Stahl, Kupfer, Wachs, Kupfersulfat) sind
 * feste Stofffarben mit Variante für das dunkle Farbschema.
 */
import { withAlpha } from '../../../sim-core';
import { drawBeaker, drawErlenmeyer, drawFlame, drawStopper, drawTestTube, drawVessel, mixColor, roundProfile, type ChemTheme, type ProfilePoint } from '../../../sim-core/chem';

/** Feste Stofffarben (hell / dunkel) */
export function materialColor(t: ChemTheme, kind: 'steel' | 'oxide' | 'wax' | 'porcelain' | 'copper' | 'cus' | 'sulfur' | 'cuso4' | 'cuoh2' | 'match' | 'balloon' | 'tablet'): string {
  const c: Record<typeof kind, [string, string]> = {
    steel: ['#9aa3ad', '#aab3bd'],
    oxide: ['#2f3540', '#3c4452'],
    wax: ['#f3ead2', '#d9cfb4'],
    porcelain: ['#f4f2ee', '#c9c6c0'],
    copper: ['#c4703a', '#d98a52'],
    cus: ['#2b2f3a', '#4f5566'],
    sulfur: ['#e8cf2c', '#d6bd22'],
    cuso4: ['#3d8fd6', '#5aa8ec'],
    cuoh2: ['#7fc4ea', '#93d2f2'],
    match: ['#c2382f', '#e0564a'],
    balloon: ['#d94a7a', '#ec6a95'],
    tablet: ['#f6f6f2', '#d8d8d2'],
  };
  return c[kind][t.dark ? 1 : 0];
}

/** Pseudozufall ohne Zustand (für feste Muster wie Stahlwolle) */
export function hash(i: number): number {
  const s = Math.sin(i * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}

/* ------------------------------------------------------------------ */
/* Stahlwolle in der Schale                                            */
/* ------------------------------------------------------------------ */

/**
 * Porzellanschale (Mitte unten bei x, y) mit Stahlwolle. `X` = Umsatz
 * (grau → blauschwarz), `glow` 0 … 1 = Glut, die von links nach rechts wandert.
 * Gibt die Oberkante der Schale zurück.
 */
export function drawSteelWoolDish(g: CanvasRenderingContext2D, o: { x: number; y: number; w: number; theme: ChemTheme; X: number; glow: number; front?: number; time: number }): number {
  const t = o.theme;
  const hw = o.w / 2;
  const dh = o.w * 0.22;
  g.save();
  // Schale
  const pc = materialColor(t, 'porcelain');
  g.fillStyle = mixColor(pc, '#000000', 0.12);
  g.beginPath();
  g.ellipse(o.x, o.y - dh, hw, dh * 0.32, 0, 0, Math.PI * 2);
  g.fill();
  // Stahlwolle (vor dem vorderen Rand gezeichnet, ragt über die Schale)
  const steel = materialColor(t, 'steel');
  const oxide = materialColor(t, 'oxide');
  const front = o.front ?? o.X;
  const n = 110;
  g.lineWidth = Math.max(0.7, o.w / 200);
  for (let i = 0; i < n; i++) {
    const u = hash(i);
    const v = hash(i + 100);
    const x0 = o.x - hw * 0.8 + u * hw * 1.6;
    const y0 = o.y - dh - dh * 0.25 - v * dh * 1.4;
    const ang = hash(i + 200) * Math.PI * 2;
    const len = o.w * (0.08 + hash(i + 300) * 0.12);
    const pos = (x0 - (o.x - hw)) / (2 * hw);
    // umgesetzt, wenn die Glutfront schon vorbei ist
    const done = pos < front ? 1 : 0;
    const col = mixColor(steel, oxide, done * 0.9);
    const near = Math.max(0, 1 - Math.abs(pos - front) * 7) * o.glow;
    g.strokeStyle = near > 0.05 ? mixColor(col, '#ff8a1c', Math.min(1, near * (0.7 + 0.3 * Math.sin(o.time * 13 + i)))) : col;
    g.beginPath();
    g.moveTo(x0, y0);
    g.bezierCurveTo(x0 + Math.cos(ang) * len, y0 + Math.sin(ang) * len * 0.6, x0 + Math.cos(ang + 2) * len, y0 + Math.sin(ang + 2) * len * 0.6, x0 + Math.cos(ang + 1) * len * 0.8, y0 + Math.sin(ang + 1) * len * 0.5);
    g.stroke();
  }
  // Glutschein
  if (o.glow > 0.02 && front < 1) {
    const gx = o.x - hw + front * 2 * hw;
    const gy = o.y - dh * 1.8;
    const grad = g.createRadialGradient(gx, gy, 0, gx, gy, o.w * 0.22);
    grad.addColorStop(0, withAlpha('#ffb347', 0.55 * o.glow));
    grad.addColorStop(1, withAlpha('#ff7a00', 0));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(gx, gy, o.w * 0.22, 0, Math.PI * 2);
    g.fill();
  }
  // Schalenkörper
  const grad = g.createLinearGradient(o.x - hw, 0, o.x + hw, 0);
  grad.addColorStop(0, mixColor(pc, '#000000', 0.18));
  grad.addColorStop(0.4, pc);
  grad.addColorStop(1, mixColor(pc, '#000000', 0.25));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(o.x - hw, o.y - dh);
  g.bezierCurveTo(o.x - hw * 0.95, o.y - dh * 0.1, o.x - hw * 0.5, o.y, o.x - hw * 0.3, o.y);
  g.lineTo(o.x + hw * 0.3, o.y);
  g.bezierCurveTo(o.x + hw * 0.5, o.y, o.x + hw * 0.95, o.y - dh * 0.1, o.x + hw, o.y - dh);
  g.ellipse(o.x, o.y - dh, hw, dh * 0.32, 0, 0, Math.PI);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha(t.text, 0.35);
  g.lineWidth = 1;
  g.stroke();
  g.restore();
  return o.y - dh;
}

/* ------------------------------------------------------------------ */
/* Teelicht und Glasglocke                                             */
/* ------------------------------------------------------------------ */

/** Teelicht (Mitte unten), `wax` 0 … 1 Restwachs, `flame` 0 … 1 Flammengröße */
export function drawTeaLight(g: CanvasRenderingContext2D, o: { x: number; y: number; w: number; theme: ChemTheme; wax: number; flame: number; time: number }): { wickTop: number } {
  const t = o.theme;
  const hw = o.w / 2;
  const h = o.w * 0.38;
  g.save();
  // Aluschale
  const al = mixColor(t.muted, t.bg, 0.45);
  const grad = g.createLinearGradient(o.x - hw, 0, o.x + hw, 0);
  grad.addColorStop(0, mixColor(al, '#000000', 0.2));
  grad.addColorStop(0.45, mixColor(al, '#ffffff', 0.3));
  grad.addColorStop(1, mixColor(al, '#000000', 0.25));
  g.fillStyle = grad;
  g.fillRect(o.x - hw, o.y - h, o.w, h);
  for (let i = 1; i < 10; i++) {
    g.strokeStyle = withAlpha(t.text, 0.12);
    g.beginPath();
    g.moveTo(o.x - hw + (i * o.w) / 10, o.y - h);
    g.lineTo(o.x - hw + (i * o.w) / 10, o.y);
    g.stroke();
  }
  // Wachs
  const wax = materialColor(t, 'wax');
  const top = o.y - h * (0.2 + 0.75 * Math.max(0, Math.min(1, o.wax)));
  g.fillStyle = wax;
  g.beginPath();
  g.ellipse(o.x, top, hw * 0.94, h * 0.18, 0, 0, Math.PI * 2);
  g.fill();
  // flüssiger See um den Docht
  if (o.flame > 0.1) {
    g.fillStyle = withAlpha(mixColor(wax, '#ffffff', 0.4), 0.7);
    g.beginPath();
    g.ellipse(o.x, top, hw * 0.5, h * 0.09, 0, 0, Math.PI * 2);
    g.fill();
  }
  // Docht
  const wickTop = top - h * 0.45;
  g.strokeStyle = mixColor(t.text, '#000000', 0.2);
  g.lineWidth = Math.max(1.2, o.w / 50);
  g.beginPath();
  g.moveTo(o.x, top);
  g.lineTo(o.x + 1, wickTop);
  g.stroke();
  g.restore();
  if (o.flame > 0.02) drawFlame(g, { x: o.x + 1, y: wickTop + 2, h: o.w * 0.75 * o.flame, theme: t, time: o.time, sooty: 0.5 });
  return { wickTop };
}

/** Glasglocke (Mitte unten auf einer Glasplatte); `fog` 0 … 1 beschlagene Innenseite */
export function drawBellJar(g: CanvasRenderingContext2D, o: { x: number; y: number; w: number; h: number; theme: ChemTheme; fog: number; smoke?: number }): void {
  const t = o.theme;
  const hw = o.w / 2;
  g.save();
  // Platte
  g.fillStyle = withAlpha(mixColor(t.muted, t.bg, 0.4), 0.7);
  g.fillRect(o.x - hw - 8, o.y - 5, o.w + 16, 5);
  // Glocke
  const path = new Path2D();
  path.moveTo(o.x - hw, o.y - 5);
  path.lineTo(o.x - hw, o.y - o.h * 0.55);
  path.bezierCurveTo(o.x - hw, o.y - o.h * 0.95, o.x - hw * 0.4, o.y - o.h, o.x, o.y - o.h);
  path.bezierCurveTo(o.x + hw * 0.4, o.y - o.h, o.x + hw, o.y - o.h * 0.95, o.x + hw, o.y - o.h * 0.55);
  path.lineTo(o.x + hw, o.y - 5);
  g.fillStyle = withAlpha(t.dark ? '#9fc6e8' : '#cfe6f7', 0.16 + 0.18 * o.fog);
  g.fill(path);
  if ((o.smoke ?? 0) > 0.01) {
    g.fillStyle = withAlpha(t.muted, 0.18 * (o.smoke ?? 0));
    g.fill(path);
  }
  // Tröpfchen (Wasser kondensiert)
  if (o.fog > 0.05) {
    g.fillStyle = withAlpha(t.dark ? '#cfe6ff' : '#8fb6d8', 0.5 * o.fog);
    for (let i = 0; i < 26; i++) {
      const a = hash(i + 50);
      const b = hash(i + 80);
      const px = o.x - hw * 0.92 + a * hw * 1.84;
      const py = o.y - o.h * (0.25 + b * 0.6);
      g.beginPath();
      g.arc(px, py, 1.4 + hash(i) * 1.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.strokeStyle = withAlpha(t.text, 0.45);
  g.lineWidth = 1.6;
  g.stroke(path);
  // Knauf
  g.fillStyle = withAlpha(t.text, 0.3);
  g.beginPath();
  g.ellipse(o.x, o.y - o.h - 4, hw * 0.12, 5, 0, 0, Math.PI * 2);
  g.fill();
  // Glanz
  g.strokeStyle = withAlpha('#ffffff', t.dark ? 0.25 : 0.6);
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(o.x - hw * 0.72, o.y - o.h * 0.3);
  g.lineTo(o.x - hw * 0.72, o.y - o.h * 0.62);
  g.stroke();
  g.restore();
}

/* ------------------------------------------------------------------ */
/* Luftballon, Flasche, Kolben                                         */
/* ------------------------------------------------------------------ */

/**
 * Luftballon über einer Öffnung (x, y = Öffnung, nach oben). `fill` 0 … 1:
 * schlaff (hängt seitlich) bis prall.
 */
export function drawBalloon(g: CanvasRenderingContext2D, o: { x: number; y: number; neck: number; size: number; fill: number; theme: ChemTheme }): void {
  const t = o.theme;
  const col = materialColor(t, 'balloon');
  const f = Math.max(0, Math.min(1, o.fill));
  g.save();
  // Wulst am Hals
  g.fillStyle = mixColor(col, '#000000', 0.2);
  g.fillRect(o.x - o.neck * 0.7, o.y - 4, o.neck * 1.4, 6);
  if (f < 0.15) {
    // schlaff: hängt zur Seite
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(o.x - o.neck * 0.5, o.y - 3);
    g.quadraticCurveTo(o.x - o.neck * 0.2, o.y - o.size * 0.4, o.x + o.size * 0.35, o.y - o.size * 0.35);
    g.quadraticCurveTo(o.x + o.size * 0.55, o.y - o.size * 0.2, o.x + o.size * 0.42, o.y - o.size * 0.08);
    g.quadraticCurveTo(o.x + o.size * 0.1, o.y - o.size * 0.12, o.x + o.neck * 0.5, o.y - 3);
    g.closePath();
    g.fill();
  } else {
    const r = o.size * (0.22 + 0.33 * f);
    const cy = o.y - 6 - r * 1.05;
    g.fillStyle = col;
    g.beginPath();
    g.moveTo(o.x - o.neck * 0.45, o.y - 3);
    g.quadraticCurveTo(o.x - r * 0.4, cy + r * 0.9, o.x - r, cy);
    g.bezierCurveTo(o.x - r, cy - r * 1.35, o.x + r, cy - r * 1.35, o.x + r, cy);
    g.quadraticCurveTo(o.x + r * 0.4, cy + r * 0.9, o.x + o.neck * 0.45, o.y - 3);
    g.closePath();
    g.fill();
    // Glanz
    g.fillStyle = withAlpha('#ffffff', 0.35);
    g.beginPath();
    g.ellipse(o.x - r * 0.4, cy - r * 0.45, r * 0.16, r * 0.28, -0.5, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Profil einer Flasche mit engem Hals (Mitte unten). */
export function bottleProfile(h: number, w: number): ProfilePoint[] {
  const hw = w / 2;
  const neck = Math.max(5, w * 0.17);
  return roundProfile(
    [
      [0, 0],
      [hw, 0],
      [hw, h * 0.6],
      [neck, h * 0.82],
      [neck, h],
    ],
    Math.min(8, h * 0.06),
  );
}

/**
 * Flasche mit Wasser, Tablette und Bläschen. `X` = Umsatz (Tablette löst sich
 * auf), `fizz` 0 … 1 = Stärke des Sprudelns. Gibt die Öffnung zurück.
 */
export function drawFizzBottle(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; w: number; theme: ChemTheme; X: number; fizz: number; time: number }): { mouthY: number; neck: number } {
  const t = o.theme;
  const prof = bottleProfile(o.h, o.w);
  const level = o.h * 0.42;
  drawVessel(g, prof, { x: o.x, y: o.y, theme: t, fillHeight: level, liquid: withAlpha(t.dark ? '#7fb2e0' : '#9cc8ec', 0.55) });
  // Tablette am Boden (wird kleiner)
  const tab = (1 - Math.max(0, Math.min(1, o.X))) * o.w * 0.34;
  if (tab > 0.5) {
    g.save();
    g.fillStyle = materialColor(t, 'tablet');
    g.strokeStyle = withAlpha(t.text, 0.35);
    g.beginPath();
    g.ellipse(o.x, o.y - 5, tab / 2, Math.max(1.5, tab * 0.12), 0, 0, Math.PI * 2);
    g.fill();
    g.stroke();
    g.restore();
  }
  drawBubbles(g, { x: o.x, bottom: o.y - 6, top: o.y - level, hw: o.w * 0.38, strength: o.fizz, time: o.time, theme: t });
  return { mouthY: o.y - o.h, neck: Math.max(5, o.w * 0.17) };
}

/** Aufsteigende Bläschen in einer Flüssigkeit */
export function drawBubbles(g: CanvasRenderingContext2D, o: { x: number; bottom: number; top: number; hw: number; strength: number; time: number; theme: ChemTheme }): void {
  if (o.strength <= 0.01) return;
  const t = o.theme;
  const n = Math.round(4 + 30 * o.strength);
  const span = o.bottom - o.top;
  g.save();
  g.strokeStyle = withAlpha(t.dark ? '#e6f2ff' : '#ffffff', 0.85);
  g.fillStyle = withAlpha(t.dark ? '#e6f2ff' : '#ffffff', 0.25);
  g.lineWidth = 1;
  for (let i = 0; i < n; i++) {
    const speed = 0.5 + hash(i) * 0.6;
    const ph = (o.time * speed + hash(i + 9)) % 1;
    const x = o.x + (hash(i + 3) * 2 - 1) * o.hw + Math.sin(o.time * 5 + i) * 2;
    const y = o.bottom - ph * span;
    const r = 1.2 + hash(i + 7) * 2.2;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  g.restore();
}

/** Rauch- bzw. Gasfahnen über einer Öffnung */
export function drawSmoke(g: CanvasRenderingContext2D, o: { x: number; y: number; strength: number; time: number; theme: ChemTheme; tint?: string; height?: number }): void {
  if (o.strength <= 0.01) return;
  const t = o.theme;
  const col = o.tint ?? t.muted;
  const H = o.height ?? 70;
  g.save();
  for (let i = 0; i < 9; i++) {
    const ph = (o.time * 0.45 + i / 9) % 1;
    const x = o.x + Math.sin(o.time * 1.7 + i * 1.9) * (6 + ph * 14);
    const y = o.y - ph * H;
    const r = 4 + ph * 12;
    g.fillStyle = withAlpha(col, 0.32 * o.strength * (1 - ph));
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
  g.restore();
}

/** Profil eines Rundkolbens mit Standfläche (Mitte unten). */
export function roundFlaskProfile(h: number): ProfilePoint[] {
  const R = h * 0.33;
  const neck = Math.max(5, h * 0.09);
  const pts: ProfilePoint[] = [[0, 0]];
  const cy = R;
  for (let i = 0; i <= 12; i++) {
    const a = -Math.PI / 2 + (i / 12) * Math.PI * 0.86;
    const hw = Math.cos(a) * R;
    const y = cy + Math.sin(a) * R;
    if (i === 0) pts.push([R * 0.42, 0]);
    else pts.push([Math.max(neck, hw), y]);
  }
  pts.push([neck, h * 0.78]);
  pts.push([neck, h]);
  return pts;
}

/**
 * Rundkolben mit Streichholzköpfen; `burnt` 0 … 1 (rot → schwarz),
 * `smoke` 0 … 1 weißer Rauch im Kolben. Gibt die Öffnung zurück.
 */
export function drawMatchFlask(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; theme: ChemTheme; burnt: number; smoke: number; time: number }): { mouthY: number; neck: number; R: number } {
  const t = o.theme;
  const prof = roundFlaskProfile(o.h);
  const R = o.h * 0.33;
  drawVessel(g, prof, { x: o.x, y: o.y, theme: t });
  g.save();
  // Streichholzköpfe am Boden
  const col = mixColor(materialColor(t, 'match'), t.dark ? '#3a3a3a' : '#222222', Math.max(0, Math.min(1, o.burnt)));
  for (let i = 0; i < 7; i++) {
    const px = o.x - R * 0.35 + (i % 4) * R * 0.22 + (i > 3 ? R * 0.1 : 0);
    const py = o.y - 5 - (i > 3 ? 4 : 0);
    g.fillStyle = col;
    g.beginPath();
    g.ellipse(px, py, 4, 3, 0.3 * i, 0, Math.PI * 2);
    g.fill();
  }
  // Rauch im Kolben
  if (o.smoke > 0.01) {
    const grad = g.createRadialGradient(o.x, o.y - R, 0, o.x, o.y - R, R);
    grad.addColorStop(0, withAlpha(t.dark ? '#e8e8e8' : '#ffffff', 0.75 * o.smoke));
    grad.addColorStop(1, withAlpha(t.dark ? '#cfcfcf' : '#e8e8e8', 0.35 * o.smoke));
    g.fillStyle = grad;
    g.beginPath();
    g.arc(o.x, o.y - R, R * 0.92, 0, Math.PI * 2);
    g.fill();
    g.strokeStyle = withAlpha(t.muted, 0.35 * o.smoke);
    g.stroke();
  }
  g.restore();
  return { mouthY: o.y - o.h, neck: Math.max(5, o.h * 0.09), R };
}

/** Erlenmeyerkolben mit Stopfen und Stahlwolle (geschlossener Versuch) */
export function drawClosedSteelFlask(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; theme: ChemTheme; X: number; glow: number; time: number }): void {
  const t = o.theme;
  drawErlenmeyer(g, { x: o.x, y: o.y, h: o.h, theme: t, marks: false });
  // Stahlwolle als Knäuel im Kolben
  const steel = materialColor(t, 'steel');
  const oxide = materialColor(t, 'oxide');
  g.save();
  g.lineWidth = 1;
  for (let i = 0; i < 40; i++) {
    const px = o.x - o.h * 0.22 + hash(i + 4) * o.h * 0.44;
    const py = o.y - 5 - hash(i + 40) * o.h * 0.2;
    const len = o.h * 0.06;
    const a = hash(i + 70) * 6.3;
    const done = hash(i + 33) < o.X / 0.09 ? 0.6 : 0;
    g.strokeStyle = o.glow > 0.05 && hash(i + 5) < o.glow ? mixColor(steel, '#ff8a1c', 0.8) : mixColor(steel, oxide, done);
    g.beginPath();
    g.moveTo(px, py);
    g.quadraticCurveTo(px + Math.cos(a) * len, py + Math.sin(a) * len * 0.5, px + Math.cos(a + 1.5) * len, py + Math.sin(a + 1.5) * len * 0.4);
    g.stroke();
  }
  g.restore();
  // Zünddrähte
  g.save();
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 1.2;
  g.beginPath();
  g.moveTo(o.x - 3, o.y - o.h + 4);
  g.lineTo(o.x - 6, o.y - o.h * 0.15);
  g.moveTo(o.x + 3, o.y - o.h + 4);
  g.lineTo(o.x + 6, o.y - o.h * 0.15);
  g.stroke();
  g.restore();
  drawStopper(g, o.x, o.y - o.h, Math.max(10, o.h * 0.16), t);
}

/**
 * Zwei Bechergläser auf der Waage: Kupfersulfat-Lösung (blau) und Natronlauge
 * (farblos). `pour` 0 … 1 = gegossen, `X` = Niederschlag. Bei pour = 1 steht
 * das leere Glas daneben.
 */
export function drawPrecipitation(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; theme: ChemTheme; pour: number; X: number; time: number }): void {
  const t = o.theme;
  const blue = withAlpha(materialColor(t, 'cuso4'), 0.65);
  const clear = withAlpha(t.dark ? '#a9c4dc' : '#d6e8f5', 0.5);
  const gap = o.h * 0.9;
  const lx = o.x - gap / 2;
  const rx = o.x + gap / 2;
  const p = Math.max(0, Math.min(1, o.pour));
  // linkes Glas: Kupfersulfat, nimmt die Natronlauge auf
  const mix = mixColor(materialColor(t, 'cuso4'), materialColor(t, 'cuoh2'), Math.min(1, o.X));
  drawBeaker(g, { x: lx, y: o.y, h: o.h, theme: t, level: 0.3 + 0.3 * p, liquid: p > 0 ? withAlpha(mix, 0.6) : blue, marks: false });
  // Flocken
  if (o.X > 0.02) {
    g.save();
    g.fillStyle = withAlpha(materialColor(t, 'cuoh2'), 0.9);
    const n = Math.round(40 * o.X);
    for (let i = 0; i < n; i++) {
      const px = lx - o.h * 0.3 + hash(i + 11) * o.h * 0.6;
      const fall = Math.min(1, o.X * 1.3);
      const py = o.y - 4 - (1 - fall) * hash(i + 17) * o.h * 0.4 - hash(i + 3) * 6;
      g.beginPath();
      g.ellipse(px, py, 2.6, 1.6, hash(i) * 3, 0, Math.PI * 2);
      g.fill();
    }
    g.restore();
  }
  // rechtes Glas: Natronlauge (kippt beim Gießen)
  g.save();
  const tilt = p > 0 && p < 1 ? Math.sin(p * Math.PI) * 1.1 : 0;
  const hx = p > 0 && p < 1 ? rx - Math.sin(p * Math.PI) * gap * 0.32 : rx;
  const hy = p > 0 && p < 1 ? o.y - Math.sin(p * Math.PI) * o.h * 0.75 : o.y;
  g.translate(hx, hy);
  g.rotate(-tilt);
  drawBeaker(g, { x: 0, y: 0, h: o.h * 0.85, theme: t, level: 0.4 * (1 - p), liquid: clear, marks: false });
  g.restore();
  // Strahl
  if (p > 0.15 && p < 0.85) {
    g.save();
    g.strokeStyle = clear;
    g.lineWidth = 3;
    g.beginPath();
    g.moveTo(hx - o.h * 0.38, hy - o.h * 0.6);
    g.quadraticCurveTo(lx + o.h * 0.15, hy - o.h * 0.5, lx + o.h * 0.05, o.y - o.h * 0.5);
    g.stroke();
    g.restore();
  }
}

/**
 * Reagenzglas mit Kupferblech und Schwefel (Mitte unten), optional mit
 * Luftballon. `X` = Umsatz (Kupfer → schwarzes Kupfersulfid).
 */
export function drawCopperSulfurTube(g: CanvasRenderingContext2D, o: { x: number; y: number; h: number; theme: ChemTheme; X: number; glow: number; balloon: boolean; time: number }): { top: number } {
  const t = o.theme;
  const w = Math.max(16, o.h * 0.2);
  const geo = drawTestTube(g, { x: o.x, y: o.y, h: o.h, w, theme: t });
  g.save();
  // Schwefel am Boden
  const sLeft = Math.max(0, 1 - o.X);
  g.fillStyle = materialColor(t, 'sulfur');
  g.beginPath();
  g.ellipse(o.x, o.y - 5, geo.halfWidth * 0.85, 4 + 5 * sLeft, 0, Math.PI, 0);
  g.fill();
  // Kupferblech-Streifen
  const cu = mixColor(materialColor(t, 'copper'), materialColor(t, 'cus'), Math.min(1, o.X));
  g.fillStyle = o.glow > 0.05 ? mixColor(cu, '#ff8a1c', 0.6 * o.glow) : cu;
  g.fillRect(o.x - geo.halfWidth * 0.35, o.y - o.h * 0.55, geo.halfWidth * 0.7, o.h * 0.42);
  // Schwefeldampf
  if (o.glow > 0.05) {
    g.fillStyle = withAlpha('#ffb347', 0.25 * o.glow);
    g.fillRect(o.x - geo.halfWidth, o.y - o.h * 0.6, geo.halfWidth * 2, o.h * 0.55);
  }
  g.restore();
  if (o.balloon) drawBalloon(g, { x: o.x, y: geo.top, neck: w * 0.5, size: o.h * 0.42, fill: 0.08 + 0.3 * o.glow, theme: t });
  return { top: geo.top };
}

/** Kleines Stativ mit Klemme (hält ein Glas über dem Brenner) */
export function drawClampStand(g: CanvasRenderingContext2D, o: { x: number; floor: number; clampY: number; reach: number; theme: ChemTheme; image?: (CanvasImageSource & { width: number; height: number }) | null }): void {
  const t = o.theme;
  g.save();
  const metal = mixColor(t.muted, t.bg, 0.25);
  g.fillStyle = metal;
  if (o.image && o.image.width > 0) {
    // Foto: Stange mit Muffe; die Muffe (11 % unter der Oberkante) sitzt auf Höhe des Arms, der Arm bleibt gezeichnet
    const H = (o.floor - o.clampY) / 0.89;
    const W = (H * o.image.width) / o.image.height;
    g.drawImage(o.image, o.x - W * 0.49, o.clampY - H * 0.11, W, H);
    g.fillRect(o.x + 4, o.clampY - 2, Math.max(0, o.reach - 4), 4);
  } else {
    g.fillRect(o.x - 24, o.floor - 5, 48, 5);
    g.fillRect(o.x - 2, o.clampY - 20, 4, o.floor - o.clampY + 15);
    g.fillRect(o.x, o.clampY - 2, o.reach, 4);
  }
  g.restore();
}

/** Gefülltes Dreieck als Zeiger in Diagrammen */
export function drawMarker(g: CanvasRenderingContext2D, x: number, y: number, size: number, color: string): void {
  g.save();
  g.fillStyle = color;
  g.beginPath();
  g.arc(x, y, size, 0, Math.PI * 2);
  g.fill();
  g.restore();
}
