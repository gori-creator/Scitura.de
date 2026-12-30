/** Pflanzen, Algen, Pilze und Bakterien (gezeichneter Ersatz für die Fotos). */
import { ell, fill, ground, lin, line, rad, rnd, type G, type Paint } from './art-util';

function leaf(g: G, x: number, y: number, len: number, angle: number, color: Paint, rib: string): void {
  g.save();
  g.translate(x, y);
  g.rotate(angle);
  g.scale(len / 20, len / 20);
  // Eichenblatt mit runden Lappen
  fill(g, 'M0 0C2 -2 3 -4 6 -3C6 -6 9 -7 11 -4C12 -7 16 -6 16 -3C19 -4 21 -1 20 0C21 1 19 4 16 3C16 6 12 7 11 4C9 7 6 6 6 3C3 4 2 2 0 0Z', color);
  line(g, 'M1 0H18M7 0L9 -3M7 0L9 3M12 0L14 -3M12 0L14 3', rib, 0.6);
  g.restore();
}

export function oakLeaf(g: G, x: number, y: number, len: number, angle: number): void {
  leaf(g, x, y, len, angle, lin(g, 0, -6, 0, 6, ['#77a83c', '#4d7f2a']), '#a9c96a');
}

export function drawOak(g: G): void {
  ground(g, 50, 92, 34);
  fill(g, 'M45 92C46 80 46 70 43 62L34 50L40 50L47 58L48 42L54 42L53 60L62 48L68 50L56 64C55 74 55 82 58 92C54 90 52 93 50 91C48 93 47 90 45 92Z', lin(g, 40, 0, 60, 0, ['#8a6342', '#5d3f29']));
  line(g, 'M49 88C50 78 49 70 50 62M53 84C52 76 53 72 53 68', '#4a321f', 0.8);
  const clumps: readonly [number, number, number][] = [
    [50, 22, 20], [30, 30, 17], [70, 29, 18], [19, 46, 14], [81, 45, 14], [38, 44, 17], [63, 45, 17], [50, 36, 19],
  ];
  for (const [x, y, r] of clumps) ell(g, x, y + 2, r, r * 0.84, '#3b6a27');
  for (const [x, y, r] of clumps) ell(g, x - 1.2, y - 1, r * 0.92, r * 0.76, rad(g, x, y, r, ['#8fbe4c', '#5c9234', '#41742a']));
  // Blattwerk
  for (let i = 0; i < 70; i++) {
    const [x, y, r] = clumps[i % clumps.length]!;
    const a = rnd(i, 1) * 6.283;
    const d = Math.sqrt(rnd(i, 2)) * r * 0.82;
    ell(g, x + Math.cos(a) * d, y + Math.sin(a) * d * 0.8, 3.2, 1.7, ['#9dcb58', '#6aa03a', '#39691f'][i % 3]!, rnd(i, 3) * 3.1);
  }
  // Eicheln
  for (const [x, y] of [[27, 49], [44, 54], [73, 50], [62, 33], [35, 24]] as const) {
    ell(g, x, y + 2, 1.7, 2.9, lin(g, x - 2, 0, x + 2, 0, ['#a98a4e', '#6f5528']));
    fill(g, `M${x - 2.1} ${y + 0.4}C${x - 1.6} ${y - 2.2} ${x + 1.6} ${y - 2.2} ${x + 2.1} ${y + 0.4}Z`, '#4f3719');
  }
}

function blade(g: G, x: number, tipX: number, tipY: number, width: number, color: string): void {
  const midX = x + (tipX - x) * 0.25;
  const midY = 90 - (90 - tipY) * 0.62;
  fill(g, `M${x - width / 2} 90Q${midX - width / 2} ${midY} ${tipX} ${tipY}Q${midX + width / 2} ${midY + 3} ${x + width / 2} 90Z`, color);
}

export function drawHerbs(g: G): void {
  ground(g, 50, 91, 36);
  const greens = ['#3f7a2e', '#5b9a38', '#76b045', '#4c8a32'];
  for (let i = 0; i < 26; i++) {
    const x = 30 + rnd(i, 4) * 40;
    blade(g, x, x + (rnd(i, 5) - 0.5) * 56, 90 - 30 - rnd(i, 6) * 42, 4.2, greens[i % 4]!);
  }
  // Blätter am Boden und zwei Kräuterblüten
  for (const [x, y, a] of [[34, 84, -2.6], [64, 85, -0.5], [48, 86, -1.7]] as const) {
    ell(g, x, y, 9, 4, '#4f8a35', a);
    line(g, `M${x - 7} ${y}L${x + 7} ${y}`, '#8fbc5a', 0.7);
  }
  for (const [x, y] of [[24, 46], [74, 54]] as const) {
    line(g, `M${x + 6} 90Q${x} 70 ${x} ${y}`, '#5b8a34', 1.8);
    for (let k = 0; k < 12; k++) ell(g, x + Math.cos((k * Math.PI) / 6) * 4.5, y + Math.sin((k * Math.PI) / 6) * 4.5, 4, 1.4, '#f2c62f', (k * Math.PI) / 6);
    ell(g, x, y, 2.6, 2.6, '#d98f16');
  }
}

export function drawMeadowGrass(g: G): void {
  ground(g, 50, 91, 36);
  const greens = ['#4a8234', '#68a03c', '#85b84c'];
  for (let i = 0; i < 20; i++) {
    const x = 34 + rnd(i, 7) * 32;
    blade(g, x, x + (rnd(i, 8) - 0.5) * 52, 90 - 24 - rnd(i, 9) * 30, 3.8, greens[i % 3]!);
  }
  // Halme mit Rispen
  for (const [x, tx, ty] of [[44, 28, 20], [50, 49, 10], [57, 72, 22], [47, 38, 34], [55, 63, 40]] as const) {
    line(g, `M${x} 90Q${(x + tx) / 2 + 1} ${(90 + ty) / 2 + 8} ${tx} ${ty + 10}`, '#8aa84a', 1.3);
    for (let k = 0; k < 9; k++) {
      const side = k % 2 ? 1 : -1;
      const y = ty + k * 2.2;
      ell(g, tx + side * (1 + k * 0.45), y, 1.3, 3.1, k % 3 ? '#cdb865' : '#b39c4b', side * 0.45);
    }
  }
}

function trefoil(g: G, x: number, y: number, r: number, turn: number): void {
  for (let k = 0; k < 3; k++) {
    g.save();
    g.translate(x, y);
    g.rotate(turn + (k * Math.PI * 2) / 3);
    g.scale(r / 12, r / 12);
    fill(g, 'M0 0C-6 -3 -9 -9 -6 -12C-4 -14 -1 -13 0 -11C1 -13 4 -14 6 -12C9 -9 6 -3 0 0Z', lin(g, 0, -13, 0, 0, ['#6fae45', '#3f7a2c']));
    line(g, 'M-4.5 -8Q0 -4.5 4.5 -8', '#cfe6ae', 1.2);
    line(g, 'M0 -1V-10', '#35682a', 0.6);
    g.restore();
  }
}

export function drawClover(g: G): void {
  ground(g, 50, 91, 32);
  for (const [x, y] of [[26, 62], [72, 60], [40, 74], [62, 76], [50, 48]] as const) line(g, `M50 91Q${(x + 50) / 2 - 3} ${(y + 91) / 2} ${x} ${y}`, '#5d8f3a', 1.8);
  trefoil(g, 26, 62, 15, -0.4);
  trefoil(g, 72, 60, 16, 0.5);
  trefoil(g, 40, 74, 13, 1.1);
  trefoil(g, 62, 76, 13, -0.9);
  trefoil(g, 50, 52, 14, 0.1);
  // Blütenkopf
  line(g, 'M52 90Q62 60 56 30', '#6b9a42', 2);
  for (let i = 0; i < 42; i++) {
    const a = -Math.PI * 1.15 + rnd(i, 11) * Math.PI * 1.3;
    const d = Math.sqrt(rnd(i, 12)) * 9;
    const x = 56 + Math.cos(a) * d;
    const y = 27 + Math.sin(a) * d;
    line(g, `M56 30L${x} ${y}`, i % 3 ? '#e9b6cf' : '#f8e3ee', 2.2);
  }
}

export function drawAlgae(g: G): void {
  // Fadenalge
  for (let i = 0; i < 9; i++) {
    const x = 12 + i * 9.2;
    const y = 74 + Math.sin(i * 0.75) * 9;
    const a = Math.atan2(Math.cos(i * 0.75) * 6.7, 9.2);
    ell(g, x, y, 5.6, 4, lin(g, 0, y - 4, 0, y + 4, ['#a7d45a', '#4f8f2c']), a);
    ell(g, x, y, 2.6, 1.3, '#2f6b22', a + 0.5);
  }
  // Kieselalge mit Streifen
  g.save();
  g.translate(33, 34);
  g.rotate(-0.55);
  fill(g, 'M-24 0C-14 -10 14 -10 24 0C14 10 -14 10 -24 0Z', lin(g, 0, -9, 0, 9, ['#e2c466', '#a9842c']));
  line(g, 'M-24 0C-14 -10 14 -10 24 0C14 10 -14 10 -24 0Z', '#76591a', 1);
  for (let k = -3; k <= 3; k++) line(g, `M${k * 5.4} ${-7 + Math.abs(k)}V${-2}M${k * 5.4} 2V${7 - Math.abs(k)}`, '#76591a', 0.8);
  line(g, 'M-20 0H20', '#f4e3a8', 0.8);
  g.restore();
  // Kugelkolonie
  ell(g, 70, 30, 19, 19, rad(g, 70, 30, 19, ['rgba(196,232,150,0.75)', 'rgba(110,170,70,0.7)']));
  line(g, 'M70 11a19 19 0 1 0 0.1 0', '#4f8f2c', 1);
  for (let i = 0; i < 20; i++) {
    const a = i * 2.4;
    const d = Math.sqrt((i + 0.5) / 20) * 15.5;
    ell(g, 70 + Math.cos(a) * d, 30 + Math.sin(a) * d, 2.1, 2.1, '#3d7a27');
  }
  // Viererkolonie mit Fortsätzen
  for (let i = 0; i < 4; i++) ell(g, 62 + i * 7, 58, 3.6, 8.5, lin(g, 58 + i * 7, 0, 66 + i * 7, 0, ['#b4dd68', '#4d8c2e']));
  line(g, 'M61 51Q56 46 55 41M83 51Q88 47 90 42M61 65Q56 70 55 74M83 65Q88 69 90 74', '#4d8c2e', 1);
}

export function drawReed(g: G): void {
  ell(g, 50, 89, 40, 6, 'rgba(70,140,190,0.35)');
  line(g, 'M16 89H40M58 93H84M30 93H44', 'rgba(70,140,190,0.6)', 1);
  const stem = (x: number, top: number, bend: number) => line(g, `M${x} 90Q${x + bend * 0.2} 55 ${x + bend} ${top}`, lin(g, 0, top, 0, 90, ['#b9a95e', '#6e8a36']), 2.4);
  const leaf2 = (x: number, y: number, tx: number, ty: number) => fill(g, `M${x} ${y}Q${(x + tx) / 2} ${ty - 6} ${tx} ${ty}Q${(x + tx) / 2 + 2} ${ty} ${x + 2} ${y + 5}Z`, lin(g, x, y, tx, ty, ['#5d8a34', '#92ac4c']));
  leaf2(34, 70, 12, 50);
  leaf2(44, 56, 68, 34);
  leaf2(56, 68, 86, 56);
  leaf2(60, 50, 40, 26);
  stem(34, 24, -6);
  stem(48, 14, 4);
  stem(62, 22, 10);
  for (const [x, y] of [[28, 24], [52, 14], [72, 22]] as const) {
    for (let k = 0; k < 16; k++) {
      const dy = k * 1.3;
      line(g, `M${x} ${y + dy - 6}q${3 + rnd(k, x) * 5} ${1 + rnd(k, y) * 2} ${5 + rnd(k, x + 1) * 7} ${7 + rnd(k, 3) * 4}`, k % 2 ? '#8b6a55' : '#a5826a', 1.2);
    }
    line(g, `M${x} ${y - 8}V${y + 14}`, '#7d5f48', 1.3);
  }
}

export function drawMushrooms(g: G): void {
  ground(g, 50, 90, 38);
  fill(g, 'M10 82C24 76 76 76 90 82L88 90C70 94 30 94 12 90Z', lin(g, 0, 76, 0, 94, ['#8a6a48', '#5a4129']));
  const shroom = (x: number, y: number, s: number) => {
    fill(g, `M${x - 5 * s} 82C${x - 3 * s} ${y + 16 * s} ${x - 4 * s} ${y + 8 * s} ${x - 3 * s} ${y}H${x + 4 * s}C${x + 3 * s} ${y + 10 * s} ${x + 6 * s} ${y + 18 * s} ${x + 6 * s} 82Z`, lin(g, x - 5 * s, 0, x + 6 * s, 0, ['#f4ead6', '#c9b592']));
    fill(g, `M${x - 19 * s} ${y + 1}C${x - 18 * s} ${y - 24 * s} ${x + 19 * s} ${y - 24 * s} ${x + 20 * s} ${y + 1}C${x + 8 * s} ${y + 6 * s} ${x - 8 * s} ${y + 6 * s} ${x - 19 * s} ${y + 1}Z`, rad(g, x, y - 8 * s, 22 * s, ['#c98a4e', '#935526', '#6e3c18']));
    line(g, `M${x - 17 * s} ${y + 2}C${x - 7 * s} ${y + 6 * s} ${x + 8 * s} ${y + 6 * s} ${x + 18 * s} ${y + 2}`, '#e7d6b4', 2 * s);
  };
  shroom(38, 46, 1.15);
  shroom(67, 62, 0.8);
  shroom(20, 70, 0.5);
}

export function drawBacteria(g: G): void {
  const rod = (x: number, y: number, a: number, c: string, d: string) => {
    g.save();
    g.translate(x, y);
    g.rotate(a);
    line(g, 'M14 0q7 -7 12 0t12 0', d, 1.2);
    fill(g, 'M-10 -7H8C18 -7 18 7 8 7H-10C-20 7 -20 -7 -10 -7Z', lin(g, 0, -7, 0, 7, [c, d]));
    for (let k = 0; k < 4; k++) ell(g, -8 + k * 5, -1 + (k % 2) * 3, 1.4, 1.4, 'rgba(255,255,255,0.55)');
    g.restore();
  };
  rod(32, 30, 0.35, '#9ad3c4', '#3f8a7b');
  rod(46, 62, -0.5, '#b9c9ee', '#5a6fae');
  rod(68, 44, 1.2, '#d8c2e8', '#8565a8');
  for (let i = 0; i < 5; i++) ell(g, 16 + i * 6.6, 76 + Math.sin(i * 1.4) * 5, 4.4, 4.4, rad(g, 16 + i * 6.6, 76 + Math.sin(i * 1.4) * 5, 4.4, ['#f2c9a0', '#b97a45']));
  line(g, 'M70 74c4 -7 8 7 12 0s6 -4 8 0', '#3f8a7b', 3.2);
}

export function drawWorm(g: G): void {
  ground(g, 52, 82, 38);
  fill(g, 'M4 82C20 74 80 74 96 82C80 90 20 90 4 82Z', lin(g, 0, 76, 0, 88, ['#7a5a3c', '#4c3524']));
  const d = 'M13 72C20 54 34 52 45 64S66 82 74 66S82 44 90 46';
  line(g, d, '#9c5a55', 12);
  line(g, d, '#d18b82', 9.6);
  line(g, 'M15 68C22 55 33 53 43 63S66 78 73 63S81 46 88 46', 'rgba(255,230,222,0.75)', 2.4);
  // Ringe
  g.save();
  g.setLineDash([0.9, 3.4]);
  g.lineCap = 'butt';
  g.strokeStyle = 'rgba(120,60,56,0.65)';
  g.lineWidth = 11;
  g.stroke(new Path2D(d));
  g.restore();
  line(g, 'M71 71C73 68 75 64 77 59', '#e3ab8e', 12);
}
