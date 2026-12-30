/**
 * Vögel in Seitenansicht (Blick nach rechts). Feld 100 × 100, Fußsohle bei y = 93.
 * Gezeichneter Ersatz für die Fotos.
 */
import { ell, eye, fill, inside, line, lin, rnd, type G } from './art-util';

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

export const drawThrush = (g: G): void =>
  bird(g, { back: ['#9a7648', '#77562f'], belly: ['#f6eedc', '#e6c58c'], wing: ['#8d6a3c', '#5d4222'], tail: '#6c4e2a', beak: '#7c6038', len: 12, depth: 6, legs: '#c99a7a', spots: '#3b2a16', ring: '#e8d5ae' });

export const drawCarrionCrow = (g: G): void =>
  bird(g, { back: ['#303847', '#0e1016'], belly: ['#0f1116', '#2a303c'], wing: ['#364054', '#0b0d13'], tail: '#0f1219', beak: '#22242b', len: 17, depth: 10, legs: '#1d1f24', tailLen: 1.05 });

export const drawHoodedCrow = (g: G): void =>
  bird(g, { back: ['#b4b6b8', '#8d9094'], belly: ['#a2a4a8', '#c4c6c8'], wing: ['#333a4b', '#0d0f16'], tail: '#10131b', head: '#14161d', bib: '#14161d', beak: '#22242b', len: 17, depth: 10, legs: '#1d1f24', tailLen: 1.05 });

/** Mischling der beiden Krähen: dunkelgrau, wo die Nebelkrähe hellgrau ist */
export const drawMixedCrow = (g: G): void =>
  bird(g, { back: ['#6b6f76', '#484c54'], belly: ['#55585f', '#777a80'], wing: ['#343b4b', '#0d0f16'], tail: '#10131a', head: '#15171e', bib: '#15171e', beak: '#22242b', len: 17, depth: 10, legs: '#1d1f24', tailLen: 1.05 });

export const drawChiffchaff = (g: G): void =>
  bird(g, { back: ['#7d7a4c', '#5f5a36'], belly: ['#e8dfc2', '#c9b98c'], wing: ['#6d683f', '#474225'], tail: '#585331', beak: '#4a3b26', len: 9, depth: 4, legs: '#33261b', brow: '#e2d8a8', tailLen: 0.95 });

export const drawWillowWarbler = (g: G): void =>
  bird(g, { back: ['#93964a', '#6f7434'], belly: ['#fbf6d2', '#ecdd82'], wing: ['#81833f', '#53552a'], tail: '#666a32', beak: '#6a5032', len: 9.5, depth: 4, legs: '#cf9d72', brow: '#fdf2a6' });

/** Bergpieper (Gebirge) */
export const drawWaterPipit = (g: G): void =>
  bird(g, { back: ['#8a7a68', '#66584a'], belly: ['#efe6da', '#e2cbb4'], wing: ['#75665a', '#41372e'], tail: '#4d4239', head: '#7d8288', beak: '#2f2822', len: 10, depth: 4.5, legs: '#3a2b22', brow: '#efe9df', streaks: 'rgba(90,70,52,0.6)', tailLen: 1.1 });

/** Wiesenpieper (Wiesen und Moore) */
export const drawMeadowPipit = (g: G): void =>
  bird(g, { back: ['#968449', '#6d5d30'], belly: ['#f3ead0', '#ded09a'], wing: ['#7d6c3c', '#48391b'], tail: '#584823', beak: '#6b5232', len: 9, depth: 4.5, legs: '#d09a76', brow: '#e9ddb4', streaks: '#4a3819', tailLen: 1.1 });
