/**
 * Ansicht „Alltag“: fünf Beispiele mit großer Szene, dazu jeweils was außen und
 * innen ist und wohin das Wasser netto geht.
 */
import { drawImageFit, mixColor, roundRect, seededRandom, softShadow, withAlpha, type Rect } from '../../../sim-core';
import { bioColors, card, cardTitle, label, paragraph, T, type BioView } from '../../../sim-core/bio';
import { arrow, liquid, tag } from './common';

export const DAILY_IDS = ['kirsche', 'salat', 'gurke', 'meer', 'infusion'] as const;
export type DailyId = (typeof DAILY_IDS)[number];

export type Flow = 'in' | 'out' | 'none';

interface Daily {
  tab: [string, string];
  title: [string, string];
  outside: [string, string];
  inside: [string, string];
  flow: Flow;
  text: [string, string];
}

export const DAILY: Record<DailyId, Daily> = {
  kirsche: {
    tab: ['Kirschen', 'Cherries'],
    title: ['Kirschen platzen im Regen', 'Cherries split in the rain'],
    outside: ['Regenwasser, fast ohne gelöste Stoffe', 'rainwater, almost no dissolved substances'],
    inside: ['Fruchtsaft mit viel Zucker', 'fruit juice with much sugar'],
    flow: 'in',
    text: ['Wasser dringt netto durch die Haut in die reife Kirsche. Sie schwillt, bis die Haut reißt. Auch Wetter und Sorte spielen mit.', 'Water moves through the skin into the ripe cherry on balance. It swells until the skin cracks. Weather and variety matter too.'],
  },
  salat: {
    tab: ['Salat', 'Salad'],
    title: ['Salat wird schlaff mit Dressing', 'Salad goes limp with dressing'],
    outside: ['Dressing mit Salz und Zucker', 'dressing with salt and sugar'],
    inside: ['Zellsaft, weniger konzentriert', 'cell sap, less concentrated'],
    flow: 'out',
    text: ['Wasser verlässt netto die Zellen. Der Turgor sinkt, die Blätter hängen. Deshalb kommt das Dressing erst kurz vor dem Essen dran.', 'Water leaves the cells on balance. Turgor drops and the leaves droop. So the dressing goes on just before eating.'],
  },
  gurke: {
    tab: ['Gurken', 'Cucumber'],
    title: ['Gurkenscheiben mit Salz', 'Cucumber slices with salt'],
    outside: ['Salz, sehr konzentrierte Lösung', 'salt, very concentrated solution'],
    inside: ['Zellsaft der Gurke', 'cell sap of the cucumber'],
    flow: 'out',
    text: ['Salz löst sich im Saft an der Oberfläche. Netto geht Wasser aus den Zellen, es bildet sich eine Pfütze. So zieht man Wasser vor dem Einlegen.', 'Salt dissolves in the juice on the surface. Water leaves the cells on balance and a puddle forms. This draws water out before pickling.'],
  },
  meer: {
    tab: ['Meerwasser', 'Sea water'],
    title: ['Meerwasser löscht den Durst nicht', 'Sea water does not quench thirst'],
    outside: ['Meerwasser, etwa 3,5 % Salz', 'sea water, about 3.5% salt'],
    inside: ['Blut und Zellen, etwa 0,9 %', 'blood and cells, about 0.9%'],
    flow: 'out',
    text: ['Im Darm ist die Lösung zuerst salziger als die Zellen: Netto geht Wasser aus den Zellen in den Darm. Um das Salz auszuscheiden, brauchen die Nieren mehr Wasser, als man getrunken hat.', 'In the gut the solution is at first saltier than the cells: on balance water leaves the cells into the gut. To get rid of the salt the kidneys need more water than was drunk.'],
  },
  infusion: {
    tab: ['Infusion', 'Infusion'],
    title: ['Infusion mit 0,9 % Kochsalz', 'Infusion with 0.9% salt'],
    outside: ['Infusionslösung 0,9 % NaCl', 'infusion solution 0.9% NaCl'],
    inside: ['Blutkörperchen, gleich konzentriert', 'red blood cells, same concentration'],
    flow: 'none',
    text: ['Die Lösung ist isotonisch: Wasser geht in beide Richtungen gleich oft, die Zellen behalten ihre Form. Reines Wasser in die Vene würde sie platzen lassen.', 'The solution is isotonic: water moves both ways equally often and the cells keep their shape. Pure water into a vein would make them burst.'],
  },
};

export interface DailyState {
  id: DailyId;
  /** 0 … 1: Ablauf von vorher zu nachher */
  progress: number;
  hide: boolean;
}

/* ------------------------------ Szenen ---------------------------------- */

type Photo = CanvasImageSource & { width: number; height: number };

const clamp01 = (x: number): number => Math.min(1, Math.max(0, x));

/**
 * Kirschfoto (512 × 512) so legen, dass die Mitte der Frucht auf (cx, cy) liegt und die
 * Frucht (etwa 267 Bildpunkte breit) 2,1 R misst. `mid` = Fruchtmitte im Foto.
 */
function cherryPhoto(g: CanvasRenderingContext2D, img: Photo, mid: number, cx: number, cy: number, R: number): void {
  const s = (2.1 * R) / 267;
  g.drawImage(img, cx - mid * s, cy - 376 * s, 512 * s, 512 * s);
}

function cherry(v: BioView, r: Rect, k: number): { x: number; y: number } {
  const g = v.g;
  const th = v.th;
  const red = mixColor(th.series[1]!, '#000000', 0.18);
  const whole = v.image('cherry');
  const split = v.image('cherrySplit');
  const photo = whole && split;
  // das Foto hat einen langen Stiel: etwas kleiner und tiefer
  const R = Math.min(r.w * 0.2, r.h * (photo ? 0.165 : 0.26)) * (1 + 0.14 * k);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * (photo ? 0.66 : 0.6);
  if (photo) {
    // kurzes Überblenden beim Aufreißen
    const open = clamp01((k - 0.5) / 0.15);
    g.save();
    if (open < 1) cherryPhoto(g, whole, 221, cx, cy, R);
    g.globalAlpha *= open;
    if (open > 0) cherryPhoto(g, split, 256, cx, cy, R);
    g.restore();
  } else drawnCherry(v, r, k, cx, cy, R, red);
  // Regentropfen
  rain(v, r, cx, cy, R);
  return { x: cx - R * 0.95, y: cy };
}

function drawnCherry(v: BioView, r: Rect, k: number, cx: number, cy: number, R: number, red: string): void {
  const g = v.g;
  const th = v.th;
  // Stiel und Blatt
  g.strokeStyle = mixColor(th.series[2]!, '#000000', 0.35);
  g.lineWidth = Math.max(4, R * 0.08);
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx, cy - R * 0.86);
  g.quadraticCurveTo(cx + R * 0.1, cy - R * 1.45, cx + R * 0.7, Math.max(r.y + 46, cy - R * 1.9));
  g.stroke();
  g.fillStyle = th.series[2]!;
  g.beginPath();
  g.ellipse(cx + R * 1.02, Math.max(r.y + 60, cy - R * 1.9 + 14), R * 0.46, R * 0.2, 0.35, 0, Math.PI * 2);
  g.fill();
  // Frucht
  g.save();
  softShadow(g, th.dark, 18, 8);
  const grad = g.createRadialGradient(cx - R * 0.4, cy - R * 0.45, R * 0.05, cx, cy, R * 1.15);
  grad.addColorStop(0, mixColor(red, '#ffffff', 0.5));
  grad.addColorStop(0.35, red);
  grad.addColorStop(1, mixColor(red, '#000000', 0.45));
  g.fillStyle = grad;
  g.beginPath();
  g.moveTo(cx, cy - R * 0.82);
  g.bezierCurveTo(cx + R * 0.75, cy - R * 1.2, cx + R * 1.28, cy - R * 0.2, cx + R * 0.85, cy + R * 0.55);
  g.bezierCurveTo(cx + R * 0.5, cy + R * 1.05, cx - R * 0.5, cy + R * 1.05, cx - R * 0.85, cy + R * 0.55);
  g.bezierCurveTo(cx - R * 1.28, cy - R * 0.2, cx - R * 0.75, cy - R * 1.2, cx, cy - R * 0.82);
  g.fill();
  g.restore();
  // Riss: schmal und gezackt, helles Fruchtfleisch
  if (k > 0.55) {
    const open = (k - 0.55) / 0.45;
    const line: [number, number][] = [[-0.1, -0.68], [0.02, -0.46], [-0.06, -0.24], [0.08, 0], [0, 0.22], [0.12, 0.46]];
    g.beginPath();
    line.forEach(([x, y], i) => {
      const w = Math.sin((Math.PI * i) / (line.length - 1)) * 0.085 * open + 0.006;
      if (i) g.lineTo(cx + (x + w) * R, cy + y * R);
      else g.moveTo(cx + x * R, cy + y * R);
    });
    for (let i = line.length - 2; i > 0; i--) {
      const [x, y] = line[i]!;
      g.lineTo(cx + (x - Math.sin((Math.PI * i) / (line.length - 1)) * 0.085 * open) * R, cy + y * R);
    }
    g.closePath();
    g.fillStyle = mixColor(th.series[1]!, '#ffd9c2', 0.55);
    g.strokeStyle = mixColor(red, '#000000', 0.55);
    g.lineWidth = 1.5;
    g.fill();
    g.stroke();
  }
}

function rain(v: BioView, r: Rect, cx: number, cy: number, R: number): void {
  const g = v.g;
  const th = v.th;
  const rand = seededRandom(5);
  const water = bioColors(th).water;
  for (let i = 0; i < 26; i++) {
    const x = r.x + 18 + rand() * (r.w - 36);
    const phase = rand();
    const y = r.y + 16 + (((v.still ? phase : phase + v.time * 0.5) % 1) * (r.h - 40));
    const inFruit = Math.hypot(x - cx, y - cy) < R * 1.15;
    if (inFruit) continue;
    g.fillStyle = withAlpha(water, 0.75);
    g.beginPath();
    g.moveTo(x, y - 11);
    g.quadraticCurveTo(x + 5, y - 1, x, y + 3);
    g.quadraticCurveTo(x - 5, y - 1, x, y - 11);
    g.fill();
  }
}

function leaf(v: BioView, x: number, y: number, len: number, angle: number, droop: number, color: string): void {
  const g = v.g;
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  const sag = droop * len * 0.42 * (Math.cos(angle) >= 0 ? 1 : -1);
  const tx = len * (1 - droop * 0.18);
  const w = len * 0.34 * (1 - droop * 0.35);
  const grad = g.createLinearGradient(0, -w, 0, w);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.34));
  grad.addColorStop(1, mixColor(color, '#000000', 0.18));
  g.fillStyle = grad;
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = 1.4;
  g.beginPath();
  g.moveTo(0, 0);
  const ruffle = 1 + droop * 0.6;
  g.bezierCurveTo(tx * 0.2, -w * 1.25, tx * 0.55, -w * ruffle + sag * 0.3, tx * 0.78, -w * 0.7 + sag * 0.6);
  g.quadraticCurveTo(tx * 1.02, -w * 0.45 + sag, tx, sag);
  g.quadraticCurveTo(tx * 0.96, w * 0.55 + sag, tx * 0.72, w * 0.72 + sag * 0.6);
  g.bezierCurveTo(tx * 0.5, w * ruffle + sag * 0.3, tx * 0.2, w * 1.1, 0, 0);
  g.fill();
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', 0.55);
  g.lineWidth = 2;
  g.beginPath();
  g.moveTo(3, 0);
  g.quadraticCurveTo(tx * 0.55, 0, tx * 0.9, sag * 0.85);
  g.stroke();
  g.restore();
}

/** Tropfen Dressing, zufällig in der Breite w und der Höhe h über (cx, y) */
function dressing(v: BioView, cx: number, y: number, w: number, h: number, alpha: number): void {
  const g = v.g;
  const rand = seededRandom(9);
  const oil = mixColor(v.th.series[3]!, '#ffffff', 0.2);
  for (let i = 0; i < 20; i++) {
    const x = cx + (rand() - 0.5) * w;
    const py = y - rand() * h;
    g.fillStyle = withAlpha(oil, alpha);
    g.beginPath();
    g.ellipse(x, py, 4.5, 3.2, rand() * 3, 0, Math.PI * 2);
    g.fill();
  }
}

/** Schüssel als Foto: frisch, dann mit Dressing schlaff und glänzend */
function saladPhoto(v: BioView, r: Rect, k: number, fresh: Photo, limp: Photo): { x: number; y: number } {
  const g = v.g;
  const W = Math.min(r.w * 0.78, r.h * 0.86);
  const cx = r.x + r.w / 2;
  // Schüsselboden liegt im Foto bei 450 von 512
  const top = r.y + r.h * 0.93 - (450 / 512) * W;
  const a = clamp01((k - 0.35) / 0.3);
  g.save();
  softShadow(g, v.th.dark, 14, 6);
  if (a < 1) g.drawImage(fresh, cx - W / 2, top, W, W);
  g.globalAlpha *= a;
  if (a > 0) g.drawImage(limp, cx - W / 2, top, W, W);
  g.restore();
  // fallende Tropfen, solange das Dressing dazukommt
  if (k > 0.05 && a < 1) dressing(v, cx, top + W * 0.4, W * 0.6, W * 0.22, 0.85 * (1 - a));
  return { x: cx - W * 0.36, y: top + W * 0.4 };
}

function salad(v: BioView, r: Rect, k: number): { x: number; y: number } {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const base = r.y + r.h * 0.72;
  const size = Math.min(r.w * 0.42, r.h * 0.5);
  const fresh = v.image('saladFresh');
  const limp = v.image('saladLimp');
  if (fresh && limp) return saladPhoto(v, r, k, fresh, limp);
  const tone = mixColor(th.series[2]!, '#b4e35a', 0.55 - 0.3 * k);
  // flacher Teller: frische Blätter stehen, schlaffe liegen
  g.save();
  softShadow(g, th.dark, 14, 6);
  const plate = mixColor(th.series[0]!, th.dark ? '#10161f' : '#ffffff', 0.72);
  g.fillStyle = plate;
  g.beginPath();
  g.ellipse(cx, base + 6, size * 1.2, size * 0.34, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  g.strokeStyle = mixColor(plate, '#000000', 0.2);
  g.lineWidth = 2;
  g.beginPath();
  g.ellipse(cx, base + 4, size * 0.9, size * 0.23, 0, 0, Math.PI * 2);
  g.stroke();
  g.save();
  g.translate(cx, base);
  g.scale(1, 1 - 0.62 * k);
  const leaves: [number, number][] = [[-2.85, 0.92], [-0.3, 0.92], [-2.45, 1.05], [-0.7, 1.05], [-2.0, 1.12], [-1.15, 1.12], [-1.57, 1.0]];
  leaves.forEach(([a, l], i) => leaf(v, Math.cos(a) * 12, 0, size * l, a, k, i % 2 ? tone : mixColor(tone, '#000000', 0.1)));
  g.restore();
  // Dressing: Tropfen über den Blättern
  if (k > 0.05) dressing(v, cx, base - 4, size * 1.6, size * 0.55 * (1 - 0.62 * k), 0.85);
  return { x: cx - size * 0.85, y: base - size * 0.45 * (1 - 0.5 * k) };
}

function cucumber(v: BioView, r: Rect, k: number): { x: number; y: number } {
  const g = v.g;
  const th = v.th;
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h * 0.6;
  const size = Math.min(r.w * 0.36, r.h * 0.42);
  // Teller
  g.save();
  softShadow(g, th.dark, 14, 6);
  g.fillStyle = mixColor(th.dark ? '#10161f' : '#ffffff', th.text, th.dark ? 0.12 : 0.05);
  g.beginPath();
  g.ellipse(cx, cy + size * 0.12, size * 1.35, size * 0.8, 0, 0, Math.PI * 2);
  g.fill();
  g.restore();
  // ausgetretene Flüssigkeit
  if (k > 0.05) {
    g.fillStyle = withAlpha(bioColors(th).water, 0.32);
    g.strokeStyle = withAlpha(bioColors(th).water, 0.8);
    g.lineWidth = 1.5;
    g.beginPath();
    g.ellipse(cx + size * 0.1, cy + size * 0.28, size * (0.45 + 0.7 * k), size * (0.2 + 0.32 * k), -0.08, 0, Math.PI * 2);
    g.fill();
    g.stroke();
  }
  const img = v.image('cucumber');
  if (img) {
    const w = size * 2.1 * (1 - 0.07 * k);
    drawImageFit(g, img, { x: cx - w / 2, y: cy - w / 2 - size * 0.08, w, h: w });
  } else {
    for (const [dx, dy] of [[-0.55, -0.05], [0.5, -0.18], [0.02, 0.24]] as const) {
      const x = cx + dx * size;
      const y = cy + dy * size;
      const R = size * 0.46 * (1 - 0.08 * k);
      g.fillStyle = mixColor(th.series[2]!, '#000000', 0.35);
      g.beginPath();
      g.ellipse(x, y + 5, R, R * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = mixColor(th.series[2]!, '#ffffff', 0.72);
      g.beginPath();
      g.ellipse(x, y, R, R * 0.62, 0, 0, Math.PI * 2);
      g.fill();
      g.strokeStyle = mixColor(th.series[2]!, '#000000', 0.2);
      g.lineWidth = 3;
      g.stroke();
      g.fillStyle = mixColor(th.series[3]!, '#ffffff', 0.65);
      for (let i = 0; i < 9; i++) {
        g.beginPath();
        g.ellipse(x + Math.cos(i * 0.7) * R * 0.4, y + Math.sin(i * 0.7) * R * 0.24, 4, 2.4, i, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  // Salzkristalle
  const rand = seededRandom(31);
  for (let i = 0; i < 46; i++) {
    const x = cx + (rand() - 0.5) * size * 1.6;
    const y = cy + (rand() - 0.6) * size * 0.8;
    const s = (3 + rand() * 3.5) * (1 - 0.6 * k);
    g.save();
    g.translate(x, y);
    g.rotate(rand() * 1.5);
    g.fillStyle = '#ffffff';
    g.strokeStyle = withAlpha('#4a5568', 0.6);
    g.lineWidth = 0.8;
    g.fillRect(-s / 2, -s / 2, s, s);
    g.strokeRect(-s / 2, -s / 2, s, s);
    g.restore();
  }
  return { x: cx - size * 0.8, y: cy };
}

/** eine Zelle als Scheibe im Blut oder Darm: `vol` < 1 geschrumpft */
function bloodCell(v: BioView, x: number, y: number, R: number, vol: number): void {
  const g = v.g;
  const color = mixColor(v.th.series[1]!, '#000000', 0.06);
  const spikes = Math.max(0, 1 - vol) * 0.6;
  g.beginPath();
  for (let i = 0; i <= 72; i++) {
    const a = (i / 72) * Math.PI * 2;
    const k = 1 + spikes * (Math.abs(Math.cos(a * 5)) ** 6 - 0.3);
    const q = { x: x + Math.cos(a) * R * k * Math.sqrt(vol), y: y + Math.sin(a) * R * k * Math.sqrt(vol) };
    if (i) g.lineTo(q.x, q.y);
    else g.moveTo(q.x, q.y);
  }
  const grad = g.createRadialGradient(x, y, R * 0.1, x, y, R);
  grad.addColorStop(0, mixColor(color, '#ffffff', 0.35));
  grad.addColorStop(1, color);
  g.fillStyle = grad;
  g.fill();
  g.strokeStyle = mixColor(color, '#000000', 0.35);
  g.lineWidth = 1.5;
  g.stroke();
}

function sea(v: BioView, r: Rect, k: number): { x: number; y: number } {
  const g = v.g;
  const th = v.th;
  const img = v.image('sea');
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 18);
  g.clip();
  if (img) {
    drawImageFit(g, img, r, 'cover');
    if (th.dark) {
      g.fillStyle = 'rgba(5,10,20,0.45)';
      g.fillRect(r.x, r.y, r.w, r.h);
    }
  }
  g.restore();
  const R = Math.min(r.w * 0.17, r.h * 0.2);
  const cx = r.x + r.w * 0.68;
  const cy = r.y + r.h * 0.6;
  // Glas Meerwasser
  const gx = r.x + r.w * 0.24;
  const gw = R * 1.5;
  const gh = R * 2.4;
  g.save();
  softShadow(g, th.dark, 14, 6);
  roundRect(g, gx - gw / 2, cy - gh / 2, gw, gh, 10);
  g.fillStyle = withAlpha('#ffffff', 0.55);
  g.fill();
  g.restore();
  g.fillStyle = withAlpha(bioColors(th).water, 0.55);
  g.fillRect(gx - gw / 2 + 5, cy - gh / 2 + gh * (0.18 + 0.25 * k), gw - 10, gh * (0.78 - 0.25 * k));
  g.strokeStyle = withAlpha('#1c2833', 0.65);
  g.lineWidth = 2;
  roundRect(g, gx - gw / 2, cy - gh / 2, gw, gh, 10);
  g.stroke();
  // Zelle im Darm: schrumpft
  g.save();
  g.beginPath();
  g.arc(cx, cy, R * 1.6, 0, Math.PI * 2);
  g.fillStyle = withAlpha(th.dark ? '#10161f' : '#ffffff', 0.85);
  g.fill();
  g.strokeStyle = withAlpha(th.text, 0.45);
  g.lineWidth = 2;
  g.stroke();
  g.clip();
  const rand = seededRandom(13);
  g.fillStyle = bioColors(th).solute;
  for (let i = 0; i < 60; i++) {
    const x = cx + (rand() - 0.5) * R * 3.2;
    const y = cy + (rand() - 0.5) * R * 3.2;
    if (Math.hypot(x - cx, y - cy) < R * 1.05) continue;
    g.beginPath();
    g.arc(x, y, 3, 0, Math.PI * 2);
    g.fill();
  }
  bloodCell(v, cx, cy, R, 1 - 0.35 * k);
  g.restore();
  tag(v, T(v, 'Zelle der Darmwand', 'cell of the gut wall'), cx, cy + R * 1.6 + 14);
  tag(v, T(v, 'Meerwasser', 'sea water'), gx, cy + gh / 2 + 16);
  return { x: cx - R * 0.6, y: cy };
}

function infusion(v: BioView, r: Rect, k: number): { x: number; y: number } {
  const g = v.g;
  const th = v.th;
  const img = v.image('bag');
  const h = r.h * 0.78;
  const bagX = r.x + r.w * 0.24;
  const top = r.y + 36;
  if (img) drawImageFit(g, img, { x: bagX - h * 0.3, y: top, w: h * 0.6, h });
  else {
    g.fillStyle = liquid(v, 1.2);
    roundRect(g, bagX - h * 0.2, top, h * 0.4, h * 0.6, 18);
    g.fill();
    g.strokeStyle = withAlpha(th.text, 0.5);
    g.lineWidth = 2;
    g.stroke();
    g.beginPath();
    g.moveTo(bagX, top + h * 0.6);
    g.lineTo(bagX, top + h);
    g.stroke();
  }
  label(v, '0,9 % NaCl'.replace(',', v.lang === 'de' ? ',' : '.'), bagX, top + h * 0.34, { size: 13, weight: 700, align: 'center', halo: true });
  // Gefäß mit Blutkörperchen
  const R = Math.min(r.w * 0.08, r.h * 0.085);
  const vessel: Rect = { x: r.x + r.w * 0.45, y: r.y + r.h * 0.34, w: r.w * 0.51, h: r.h * 0.44 };
  g.save();
  roundRect(g, vessel.x, vessel.y, vessel.w, vessel.h, vessel.h / 2.4);
  g.fillStyle = withAlpha(th.series[3]!, th.dark ? 0.18 : 0.22);
  g.fill();
  g.strokeStyle = mixColor(th.series[1]!, th.dark ? '#10161f' : '#ffffff', 0.35);
  g.lineWidth = 8;
  g.stroke();
  g.clip();
  for (let i = 0; i < 7; i++) {
    const t = (i / 7 + (v.still ? 0 : v.time * 0.04) + k * 0.1) % 1;
    const x = vessel.x - R + t * (vessel.w + 2 * R);
    bloodCell(v, x, vessel.y + vessel.h * (0.3 + 0.4 * (i % 2)), R, 1);
  }
  g.restore();
  tag(v, T(v, 'Blutgefäß', 'blood vessel'), vessel.x + vessel.w / 2, vessel.y + vessel.h + 18);
  return { x: vessel.x + vessel.w * 0.22, y: vessel.y };
}

const SCENES: Record<DailyId, (v: BioView, r: Rect, k: number) => { x: number; y: number }> = { kirsche: cherry, salat: salad, gurke: cucumber, meer: sea, infusion };

/* ------------------------------ Ansicht --------------------------------- */

function chips(v: BioView, r: Rect, current: DailyId): number {
  const g = v.g;
  const th = v.th;
  const gap = 8;
  const size = r.w < 500 ? 13 : 14;
  g.font = `600 ${size}px ${th.font}`;
  let x = r.x;
  let y = r.y;
  for (const id of DAILY_IDS) {
    const name = T(v, ...DAILY[id].tab);
    g.font = `600 ${size}px ${th.font}`;
    const w = g.measureText(name).width + 28;
    if (x + w > r.x + r.w && x > r.x) {
      x = r.x;
      y += 38;
    }
    const on = id === current;
    roundRect(g, x, y, w, 32, 16);
    g.fillStyle = on ? withAlpha(th.series[0]!, th.dark ? 0.32 : 0.16) : withAlpha(th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? th.series[0]! : withAlpha(th.text, 0.2);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    label(v, name, x + w / 2, y + 16, { size, weight: 600, align: 'center' });
    v.hit(`al_${id}`, { x, y, w, h: 32 }, name);
    x += w + gap;
  }
  return y + 32;
}

export function drawDailyView(v: BioView, r: Rect, s: DailyState): void {
  const g = v.g;
  const th = v.th;
  const d = DAILY[s.id];
  const narrow = r.w < 620;
  const top = chips(v, { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: 32 }, s.id) + 10;
  const bottom = r.y + r.h - 10;
  const sideW = narrow ? r.w - 20 : Math.min(320, r.w * 0.36);
  const scene: Rect = narrow ? { x: r.x + 10, y: top, w: r.w - 20, h: Math.min((bottom - top) * 0.46, r.w * 1.05) } : { x: r.x + 10, y: top, w: r.w - sideW - 30, h: bottom - top };
  g.save();
  softShadow(g, th.dark, 12, 3);
  roundRect(g, scene.x, scene.y, scene.w, scene.h, 18);
  g.fillStyle = mixColor(th.dark ? '#10161f' : '#ffffff', th.series[0]!, 0.05);
  g.fill();
  g.restore();
  const anchor = SCENES[s.id](v, scene, s.progress);
  tag(v, T(v, ...d.title), scene.x + scene.w / 2, scene.y + 18, { size: narrow ? 13 : 14.5 });
  // Pfeil für die Netto-Richtung des Wassers (Anker: linker Rand des Gegenstands)
  if (!s.hide) {
    const water = bioColors(th).water;
    const { x, y } = anchor;
    if (d.flow === 'in') arrow(v, x - 56, y, x + 6, y, water, 7);
    else if (d.flow === 'out') arrow(v, x + 14, y, x - 50, y, water, 7);
    else {
      arrow(v, x - 12, y - 46, x - 12, y + 6, water, 5);
      arrow(v, x + 14, y + 6, x + 14, y - 46, water, 5);
    }
  }
  const info: Rect = narrow ? { x: r.x + 10, y: scene.y + scene.h + 10, w: sideW, h: bottom - scene.y - scene.h - 10 } : { x: scene.x + scene.w + 10, y: top, w: sideW, h: bottom - top };
  if (info.h < 40) return;
  card(v, info, th.series[0]);
  let y = cardTitle(v, info, T(v, 'Außen und innen', 'Outside and inside'), th.series[0]);
  const flowText = d.flow === 'in' ? T(v, 'netto hinein', 'in, on balance') : d.flow === 'out' ? T(v, 'netto heraus', 'out, on balance') : T(v, 'gleich viel in beide Richtungen', 'equally in both directions');
  const rows: [string, string][] = [
    [T(v, 'außen', 'outside'), T(v, ...d.outside)],
    [T(v, 'innen', 'inside'), T(v, ...d.inside)],
    [T(v, 'Wasser', 'water'), s.hide ? '?' : flowText],
  ];
  for (const [name, value] of rows) {
    label(v, name, info.x + 14, y + 6, { size: 12, color: th.muted });
    y += 15;
    y += paragraph(v, value, info.x + 14, y, info.w - 28, { size: 14, weight: 650 }) + 8;
  }
  const rest = info.y + info.h - 10 - y;
  if (rest > 30) paragraph(v, s.hide ? T(v, 'Wohin geht das Wasser netto? Begründe.', 'Which way does water move on balance? Give reasons.') : T(v, ...d.text), info.x + 14, y + 4, info.w - 28, { size: 13.5, maxH: rest - 4 });
}
