/**
 * Die sechs Wirbeltiere des Baums und das Krokodil im Seitenbild, Blick nach rechts
 * (gezeichneter Ersatz für die Fotos). Forelle, Eidechse, Maus, Amsel und Frosch
 * stammen aus den Simulationen Ökologische Nische und Artbildung.
 */
import { ell, eye, fill, inside, line, lin, rad, rnd, type G } from './art-util';

/* ---------- Bachforelle ---------- */

/** Schwanzflosse mit Schlag: `beat` −1 … 1 knickt den Fächer leicht */
function tail(g: G, x: number, y: number, len: number, high: number, beat: number, fork: number, colors: readonly string[]): void {
  const dy = beat * 2.2;
  fill(
    g,
    `M${x} ${y - 3}C${x - len * 0.4} ${y - high * 0.45} ${x - len * 0.7} ${y - high + dy} ${x - len} ${y - high + dy}Q${x - len * (1 - fork)} ${y + dy * 0.6} ${x - len} ${y + high + dy}C${x - len * 0.7} ${y + high + dy} ${x - len * 0.4} ${y + high * 0.45} ${x} ${y + 3}Z`,
    lin(g, x, y, x - len, y, colors),
  );
  for (let i = -3; i <= 3; i++) line(g, `M${x - 1} ${y + i * 0.6}L${x - len * 0.85} ${y + (i / 3.4) * high + dy}`, 'rgba(60,40,20,0.22)', 0.35);
}

function clipBody(g: G, d: string, draw: () => void): void {
  g.save();
  g.clip(new Path2D(d));
  draw();
  g.restore();
}

export function drawTrout(g: G, beat = 0): void {
  const body = 'M97 25C92 17 78 12 58 13C42 14 28 19 18 22.5L17 27.5C28 32 42 38 58 38C78 38 92 33 97 27Z';
  tail(g, 19, 25, 17, 11, beat, 0.28, ['#9a7b3a', '#7a6632']);
  // Rücken- und Fettflosse
  fill(g, 'M46 15C49 7 56 5 62 6L58 14Z', '#8d7436');
  fill(g, 'M27 20C27 16 30 15 33 16L32 19.6Z', '#a8743a');
  for (const [x, y] of [[50, 11], [54, 9], [57, 12]] as const) ell(g, x, y, 0.8, 0.8, '#2b2110');
  fill(g, 'M60 37C58 43 53 45 49 45L52 37Z', '#c9a043');
  fill(g, 'M38 34C35 40 31 42 27 41L32 32Z', '#c9a043');
  fill(g, body, lin(g, 0, 12, 0, 39, ['#4a4a24', '#7d6b2d', '#c9a544', '#ead788', '#f7efcb']));
  clipBody(g, body, () => {
    for (let i = 0; i < 46; i++) {
      const x = 22 + rnd(i, 2) * 62;
      const y = 13.5 + rnd(i, 3) * 12;
      ell(g, x, y, 0.7 + rnd(i, 4) * 0.8, 0.65 + rnd(i, 4) * 0.7, '#231a0c');
    }
    // rote Punkte mit hellem Hof: Kennzeichen der Bachforelle
    for (const [x, y] of [[28, 26], [36, 24], [43, 28], [51, 25], [59, 29], [66, 26], [73, 29], [33, 29], [55, 21]] as const) {
      ell(g, x, y, 2, 1.9, 'rgba(255,246,215,0.85)');
      ell(g, x, y, 1.1, 1.05, '#c23a1e');
    }
    line(g, 'M20 25C40 25 60 23 76 22', 'rgba(70,50,15,0.35)', 0.5);
    line(g, 'M30 16C50 10 70 12 86 17', 'rgba(255,255,230,0.35)', 1.2);
  });
  line(g, 'M78 16C73 20 72 30 78 36', 'rgba(70,45,10,0.55)', 0.8);
  fill(g, 'M75 29C70 33 66 36 63 34C66 30 70 28 75 29Z', 'rgba(170,128,50,0.92)');
  line(g, 'M97 26.5C93 28.5 89 29 85 28.4', '#4a3414', 0.8);
  eye(g, 87.5, 21.5, 2.5, '#d8b23a');
}


/* ---------- Grasfrosch ---------- */

export function drawFrog(g: G): void {
  const pond = false as boolean;
  const skin = pond ? ['#8cbc36', '#5d8f22', '#3f6a18'] : ['#b98d55', '#94683a', '#6e4827'];
  const far = pond ? '#3f6a18' : '#5e3d20';
  const belly = pond ? '#e8eebf' : '#ecdcb4';
  // ferne Beine
  fill(g, 'M66 56C70 62 70 68 76 72L84 73L72 75L66 72C63 66 62 62 62 58Z', far);
  fill(g, 'M34 52C24 54 24 66 32 70L52 74L30 75C18 72 16 56 30 46Z', far);
  const body = 'M22 58C24 40 42 32 56 28C60 18 70 18 74 24C82 26 92 32 93 37C93 40 88 42 80 44C78 54 72 62 60 64C46 68 28 68 22 58Z';
  fill(g, body, lin(g, 40, 22, 54, 68, skin));
  inside(g, body, () => {
    fill(g, 'M94 40C80 44 72 50 62 56C48 64 30 66 22 60L22 72L96 72Z', belly);
    if (pond) {
      line(g, 'M70 25C56 32 40 40 26 52', '#d6e85a', 2.2);
      for (let i = 0; i < 16; i++) ell(g, 30 + rnd(i, 2) * 44, 32 + rnd(i, 3) * 22, 1.6 + rnd(i, 4) * 2.2, 1.3 + rnd(i, 5) * 1.5, 'rgba(25,45,10,0.8)', rnd(i) * 3);
    } else {
      // dunkler Schläfenfleck
      fill(g, 'M66 28C72 29 80 32 82 34C76 40 68 42 60 40C60 34 62 30 66 28Z', '#4a2a14');
      line(g, 'M58 29C46 34 36 40 26 52', 'rgba(70,40,15,0.6)', 1.4);
      for (let i = 0; i < 12; i++) ell(g, 30 + rnd(i, 6) * 34, 36 + rnd(i, 7) * 18, 1 + rnd(i, 8) * 1.6, 1, 'rgba(60,35,12,0.7)', rnd(i) * 3);
    }
  });
  // Hinterbein, angewinkelt
  const thigh = 'M24 55C28 44 46 42 54 52C60 60 50 66 40 66C34 66 34 68 42 70L62 71L66 74L52 74.5L30 74C20 72 20 62 24 55Z';
  fill(g, thigh, lin(g, 24, 46, 46, 74, [skin[0]!, skin[1]!, skin[2]!]));
  inside(g, thigh, () => {
    for (let i = 0; i < 4; i++) line(g, `M${30 + i * 7} ${45 + i * 1.5}q5 8 -1 18`, pond ? 'rgba(25,45,10,0.75)' : 'rgba(60,35,12,0.75)', 2.4);
  });
  line(g, 'M26 56C32 47 46 47 52 55', 'rgba(255,255,255,0.3)', 1);
  line(g, 'M62 71l8 3M60 72l6 4M56 73l2 3', skin[2]!, 1.8);
  // Vorderbein
  fill(g, 'M62 52C68 56 68 64 70 70L80 73L68 74.5L64 72C61 66 56 62 56 56Z', lin(g, 56, 52, 72, 74, [skin[1]!, skin[2]!]));
  line(g, 'M70 72l9 3M69 73l5 3.5', skin[2]!, 1.6);
  // Maul, Auge, Trommelfell
  line(g, 'M93 38C86 41 80 42 72 41', 'rgba(30,20,5,0.7)', 0.9);
  ell(g, 89, 33, 0.9, 0.7, '#20160a');
  ell(g, 68, 26, 7, 6.4, skin[1]!);
  ell(g, 69, 26, 5.2, 5, '#d8a32a');
  ell(g, 69.5, 26, 3.6, 2.8, '#14100a');
  ell(g, 68, 24.6, 1.1, 1.1, '#ffffff');
  ell(g, 64.5, 36, 3.6, 3.6, pond ? '#7d8f3a' : '#7a522c');
  ell(g, 64.5, 36, 2, 2, pond ? '#a4b85a' : '#9a7044');
}


/* ---------- Zauneidechse und Hausmaus ---------- */

/** `wag` −1 … 1 biegt den Schwanz, `tongue` 0 … 1 streckt die Zunge */
export function drawLizard(g: G, wag = 0, tongue = 0): void {
  const w = wag * 3;
  const leg = (d: string): void => {
    line(g, d, '#5d6a2c', 3.4);
    line(g, d, '#86953c', 1.8);
  };
  const toes = (x: number, y: number): void => line(g, `M${x} ${y}l-3 2.4M${x} ${y}l0 3M${x} ${y}l3.5 2.4M${x} ${y}l5 0.6`, '#6d6a3a', 0.9);
  // hintere Beine auf der abgewandten Seite
  line(g, 'M50 30L44 35L42 41', '#59602c', 2.6);
  line(g, 'M72 28L76 34L80 40', '#59602c', 2.6);
  fill(g, `M48 22C36 22 24 ${26 + w} 14 ${32 + w}Q8 ${36 - w} 1 ${34 - w * 2}Q8 ${41 - w} 17 ${37 + w}C28 32 38 34 48 34Z`, lin(g, 0, 22, 0, 40, ['#6d5a36', '#9a8a52', '#d6cc8e']));
  const body = 'M44 23C54 17 68 18 76 20C82 17 90 17 95 21C99 23 100 25 97 27C93 30 86 31 80 30C70 36 54 37 44 34Z';
  fill(g, body, lin(g, 0, 18, 0, 36, ['#6b5530', '#7f9436', '#9cbb46', '#e4e29a']));
  g.save();
  g.clip(new Path2D(body));
  line(g, 'M40 22C56 18 68 20 80 20', '#5a4326', 4.5);
  line(g, 'M42 25C56 22 70 23 80 22', '#d9c890', 0.9);
  for (let i = 0; i < 60; i++) ell(g, 44 + rnd(i, 3) * 50, 18 + rnd(i, 4) * 18, 0.9, 0.8, i % 3 ? 'rgba(40,30,12,0.55)' : 'rgba(240,240,190,0.7)');
  g.restore();
  line(g, `M44 24C34 25 24 ${29 + w} 14 ${34 + w}`, 'rgba(60,42,20,0.75)', 2);
  for (let i = 0; i < 7; i++) ell(g, 42 - i * 4.4, 26 + i * 1.25 + (w * i) / 9, 1, 0.9, '#3d2c14');
  leg('M54 30L46 34L50 42');
  toes(50, 42);
  leg('M74 28L73 35L81 41');
  toes(81, 41);
  line(g, 'M80 27Q88 29 98 25.5', '#3d3a18', 0.6);
  eye(g, 89, 21.6, 2, '#c99a22');
  ell(g, 82, 25, 1.6, 2, 'rgba(70,60,20,0.6)');
  if (tongue > 0.05) line(g, `M98 26l${4 * tongue} ${tongue}l${2 * tongue} ${-1.5 * tongue}M${98 + 4 * tongue} ${26 + tongue}l${2 * tongue} ${tongue}`, '#8a3a4a', 0.7);
}

/** `breath` −1 … 1 hebt den Rücken, `wag` biegt den Schwanz */
export function drawMouse(g: G, breath = 0, wag = 0): void {
  const b = breath * 1.4;
  const w = wag * 4;
  line(g, `M20 56C6 58 2 50 8 ${46 + w}C12 ${42 + w} 6 ${38 + w} 2 ${40 + w}`, '#c9968a', 2.6);
  line(g, 'M36 62h-8M68 62l8 1', '#d9a89a', 2.6);
  const body = `M16 54C14 ${36 - b} 30 ${24 - b} 48 ${27 - b}C58 ${28 - b} 66 30 72 28C80 28 90 38 97 47C98 50 95 52 90 52C82 56 74 56 68 57C56 66 30 66 22 62C18 60 16 58 16 54Z`;
  fill(g, body, rad(g, 46, 42, 46, ['#b7a58e', '#93806a', '#6d5d4c']));
  g.save();
  g.clip(new Path2D(body));
  ell(g, 54, 66, 36, 10, 'rgba(235,225,208,0.85)');
  for (let i = 0; i < 90; i++) {
    const x = 18 + rnd(i, 9) * 74;
    const y = 27 + rnd(i, 10) * 34;
    line(g, `M${x} ${y}l-3 ${0.8 + rnd(i, 11)}`, i % 2 ? 'rgba(60,45,30,0.3)' : 'rgba(245,235,215,0.3)', 0.6);
  }
  g.restore();
  // Ohr
  ell(g, 69, 26, 9, 10, '#86735f', -0.25);
  ell(g, 70, 27, 6, 7, rad(g, 70, 27, 8, ['#e9b9ac', '#c48d80']), -0.25);
  // Hinterbein, Pfoten, Nase und Schnurrhaare
  line(g, 'M30 50Q42 46 46 58L38 63', 'rgba(60,45,30,0.45)', 1.2);
  line(g, 'M68 55l2 7h6', '#d9a89a', 2.4);
  ell(g, 96.5, 48.6, 2.3, 2.1, '#d18c86');
  line(g, 'M90 48L99 42M90 49L100 50M89 50L97 57', 'rgba(80,65,50,0.75)', 0.5);
  eye(g, 82, 39.5, 3);
}

/* ---------- Amsel ---------- */

interface Bird {
  back: readonly [string, string];
  belly: readonly [string, string];
  wing: readonly [string, string];
  tail: string;
  head?: string;
  /** schwarzer Latz (Krähen) */
  bib?: string;
  beak: string;
  /** Länge und Höhe des Schnabels */
  len: number;
  depth: number;
  legs: string;
  ring?: string;
  /** Flecken auf der Brust */
  spots?: string;
  /** Längsstriche auf Brust und Flanke */
  streaks?: string;
  /** Überaugenstreif */
  brow?: string;
  /** Schwanzlänge (1 = normal) */
  tailLen?: number;
}

const BODY = 'M67 23C77 23 84 30 83.5 38C84 46 80 52 76 59C70 72 57 78 45 76C37 74.5 32 70 27 68L24 58C33 49 43 40 52 34C55 28 60 23 67 23Z';
const WING = 'M59 43C70 48 65 61 50 65C38 69 25 70 13 74C22 63 38 45 59 43Z';

function bird(g: G, b: Bird): void {
  const t = b.tailLen ?? 1;
  const tx = 30 - 25 * t;
  // Beine
  line(g, 'M55 72L53 82L56 92', b.legs, 2.4);
  line(g, 'M56 92l8 1.5M56 92l5 -2M56 92l-5 1.5', b.legs, 1.5);
  // Schwanz
  fill(g, `M32 58L${tx} ${74 + 6 * t}L${tx + 4} ${80 + 6 * t}L38 70Z`, b.tail);
  line(g, `M32 66L${tx + 5} ${77 + 6 * t}`, 'rgba(255,255,255,0.14)', 0.8);
  // Körper
  fill(g, BODY, lin(g, 40, 25, 62, 75, b.back));
  inside(g, BODY, () => {
    fill(g, 'M84 36C78 46 62 44 56 54C50 62 40 66 26 68L30 90L95 90L95 36Z', lin(g, 40, 80, 80, 40, b.belly));
    if (b.spots)
      for (let i = 0; i < 46; i++) {
        const x = 50 + rnd(i, 4) * 31;
        const y = 45 + rnd(i, 9) * 30;
        fill(g, `M${x} ${y - 2.1}L${x + 1.3} ${y + 1.2}Q${x} ${y + 2.2} ${x - 1.3} ${y + 1.2}Z`, b.spots);
      }
    if (b.streaks) for (let i = 0; i < 30; i++) line(g, `M${48 + rnd(i, 5) * 32} ${47 + rnd(i, 6) * 27}l-2.2 3`, b.streaks, 1.2);
    if (b.head) ell(g, 70, 33, 17, 15, b.head);
    if (b.bib) fill(g, 'M84 36C80 48 79 58 68 66C62 58 62 46 58 38L66 30Z', b.bib);
  });
  // Flügel
  fill(g, WING, lin(g, 60, 42, 30, 76, b.wing));
  line(g, 'M55 52C45 59 31 66 19 71M59 55C51 61 40 65 30 67M50 47C43 52 36 58 28 64', 'rgba(0,0,0,0.28)', 0.9);
  line(g, 'M58 44C68 49 65 58 56 62', 'rgba(255,255,255,0.16)', 0.9);
  // vorderes Bein
  line(g, 'M46 75L44 84L46 92', b.legs, 2.6);
  line(g, 'M46 92l9 1.5M46 92l6 -2M46 92l-6 1.5', b.legs, 1.6);
  // Schnabel
  const d = b.depth;
  fill(g, `M81 ${36 - d * 0.55}Q${82 + b.len * 0.65} ${36 - d * 0.45} ${82 + b.len} ${37.5 + d * 0.12}Q${82 + b.len * 0.5} ${37.5 + d * 0.5} 81 ${37 + d * 0.5}Z`, b.beak);
  line(g, `M82 37.5L${81 + b.len} ${37.8 + d * 0.1}`, 'rgba(0,0,0,0.4)', 0.7);
  if (b.brow) line(g, 'M67 29Q75 26.5 83 32', b.brow, 2.2);
  if (b.brow) line(g, 'M66 34Q73 32.5 83 36', 'rgba(40,32,16,0.55)', 1.4);
  eye(g, 74, 33, 2.7, b.ring);
}


export const drawBlackbird = (g: G): void =>
  bird(g, { back: ['#2b2b31', '#121216'], belly: ['#17171b', '#2a2a30'], wing: ['#2e2e35', '#101013'], tail: '#141418', beak: '#f2a11c', len: 12, depth: 7, legs: '#54392a', ring: '#f2a11c', tailLen: 1.15 });

/* ---------- Mensch: neutrale Kopfsilhouette im Profil ---------- */

export function drawHuman(g: G): void {
  const head = 'M37 4C54 3 66 13 67 28C67 32 68 34 70 37L75 46C75.5 48 73 49 69 49C69 52 70 53 69 55C68 56 67 56 67 57C68 58 68.5 60 66 61C66 63 67 66 65 69C62 73 55 72 50 71C49 76 50 80 53 83C62 85 70 87 76 92L2 92C8 86 16 83 24 81C27 76 27 69 24 64C15 56 10 45 11 33C12 17 23 5 37 4Z';
  fill(g, head, lin(g, 10, 4, 70, 90, ['#8d9db6', '#5f6f8a', '#46546c']));
  inside(g, head, () => {
    ell(g, 26, 18, 24, 18, 'rgba(255,255,255,0.14)', -0.5);
    line(g, 'M2 92C14 80 30 82 40 92', 'rgba(20,28,44,0.25)', 1.4);
  });
  // Ohr
  line(g, 'M36 36C42 34 46 39 44 45C43 49 40 50 39 53C38 55 35 55 34 53', 'rgba(255,255,255,0.45)', 1.6);
}

/* ---------- Krokodil ---------- */

export function drawCroc(g: G): void {
  const body = 'M1 27C14 26 24 20 38 16C52 11 68 13 78 18C84 17 87 14 91 15C93 16 94 18 96 19L117 22C120 23 120 26 117 27L94 29C86 31 80 33 72 33C58 36 42 36 32 32C22 31 12 31 1 27Z';
  const legs = (color: string, dx: number): void => {
    line(g, `M${40 + dx} 29L${37 + dx} 36L${43 + dx} 37.5`, color, 4);
    line(g, `M${72 + dx} 28L${74 + dx} 36L${80 + dx} 37.5`, color, 4);
  };
  legs('#3e4a2c', 6);
  fill(g, body, lin(g, 0, 12, 0, 36, ['#4a5a30', '#6b7c42', '#c9c88c']));
  inside(g, body, () => {
    for (let i = 0; i < 70; i++) ell(g, 6 + rnd(i, 3) * 84, 14 + rnd(i, 4) * 14, 1.6, 1.1, 'rgba(30,38,16,0.45)');
    for (let i = 0; i < 14; i++) line(g, `M${10 + i * 6} 37l4 -9`, 'rgba(90,100,50,0.35)', 0.7);
  });
  for (let i = 0; i < 12; i++) fill(g, `M${20 + i * 4.8} ${22 - Math.min(9, i * 1.2)}l2.4 -3.4l2.4 2.8Z`, '#43522a');
  legs('#5d6c38', 0);
  line(g, 'M95 25.5L116 25', '#2a2410', 0.8);
  for (let i = 0; i < 7; i++) fill(g, `M${97 + i * 2.8} 25.3l0.9 2.2l0.9 -2.2Z`, '#f2efdc');
  eye(g, 88, 18, 1.7, '#c99a22');
  ell(g, 116, 22.6, 1.2, 0.9, '#2a2410');
}
