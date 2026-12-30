/** Vögel (gezeichneter Ersatz für die Fotos). */
import { ell, eye, fill, ground, lin, line, rad, rnd, type G } from './art-util';
import { oakLeaf } from './art-plants';

function twig(g: G, y: number): void {
  line(g, `M6 ${y + 4}Q40 ${y - 4} 94 ${y}`, '#6d5039', 4);
  line(g, `M70 ${y - 1}q8 -6 16 -7`, '#6d5039', 2);
}

export function drawBlueTit(g: G): void {
  twig(g, 82);
  oakLeaf(g, 82, 73, 14, -0.7);
  // Schwanz und Flügel
  fill(g, 'M66 58L94 74L90 80L62 68Z', lin(g, 66, 58, 92, 78, ['#4a8ccb', '#2c5c93']));
  fill(g, 'M30 40C50 28 72 46 70 64C66 78 48 82 38 74C28 66 24 52 30 40Z', rad(g, 46, 56, 30, ['#ffe26a', '#f2c52c', '#d9a414']));
  fill(g, 'M44 40C60 36 72 50 74 66C62 68 48 60 44 40Z', '#8a9c4a');
  fill(g, 'M48 50C62 50 72 60 82 72C68 74 52 66 48 50Z', lin(g, 48, 50, 80, 74, ['#5aa0d8', '#2d5f98']));
  line(g, 'M52 55C62 60 68 64 72 68', '#f4f6f8', 2.2);
  line(g, 'M44 70Q46 72 48 68', '#8a6a1c', 1);
  line(g, 'M46 62L45 76', '#33333a', 1.6);
  // Kopf: weiße Wangen, blaue Kappe, dunkler Augenstreif
  ell(g, 33, 36, 17, 16, '#fbfbf6');
  fill(g, 'M19 30C22 18 40 16 48 28C40 26 28 26 19 30Z', lin(g, 0, 18, 0, 30, ['#2f77c4', '#4e9ada']));
  fill(g, 'M16 37C24 31 40 32 50 38C42 40 28 39 16 39Z', '#1f3552');
  line(g, 'M16 40C20 50 30 54 40 50C46 46 49 42 50 38', '#1f3552', 2.6);
  fill(g, 'M19 41C21 45 24 49 28 50L26 44Z', '#1f2a3a');
  fill(g, 'M17 34L6 39L17 42Z', '#3d4048');
  eye(g, 25, 35.6, 2.7);
  line(g, 'M40 77L38 84M40 77L44 84M52 77L50 83M52 77L56 83', '#4c4f5a', 1.8);
}

export function drawSparrowhawk(g: G): void {
  twig(g, 84);
  // langer gebänderter Schwanz
  fill(g, 'M56 62L84 94L74 98L48 70Z', lin(g, 52, 64, 82, 96, ['#6b7d90', '#485869']));
  line(g, 'M60 74L68 71M66 82L74 79M72 90L80 87', '#2c3844', 2.6);
  // Körper
  fill(g, 'M34 30C54 26 68 46 66 66C64 76 50 80 42 72C32 62 28 46 34 30Z', lin(g, 30, 0, 68, 0, ['#f1e6d8', '#e7d3bb', '#8a98a8']));
  for (let i = 0; i < 8; i++) line(g, `M${34 + i * 0.6} ${40 + i * 4.4}q5 2.4 10 0q5 2.4 10 0`, 'rgba(170,96,52,0.85)', 1.2);
  // Flügel
  fill(g, 'M44 34C64 36 74 56 78 84C66 82 52 68 48 54Z', lin(g, 46, 36, 76, 82, ['#667a90', '#41536a']));
  line(g, 'M54 48C62 56 68 66 72 76M52 54C58 62 62 68 66 74', '#2f3f53', 1);
  // Kopf
  fill(g, 'M26 24C28 10 48 8 52 22C54 32 48 40 38 40C30 38 26 32 26 24Z', lin(g, 0, 10, 0, 40, ['#55697f', '#7b8c9e']));
  fill(g, 'M28 30C34 30 42 32 46 38C38 42 30 38 28 30Z', '#ecd9c2');
  line(g, 'M30 17Q38 13 46 18', '#e9eef2', 1.6);
  fill(g, 'M27 21C20 22 17 26 19 31C21 29 24 29 28 29Z', '#2f333b');
  fill(g, 'M27 21C24 22 24 25 25 27L29 27Z', '#e6b325');
  eye(g, 34, 22.5, 3.4, '#f0b519');
  // gelbe Beine
  line(g, 'M44 72L43 82M54 74L55 82', '#e6b325', 3);
  line(g, 'M43 82l-6 3M43 82l5 3M55 82l-5 3M55 82l6 3', '#e6b325', 1.6);
}

export function drawOwl(g: G): void {
  twig(g, 86);
  fill(g, 'M26 42C22 14 78 14 74 42C80 62 72 82 58 85C54 90 46 90 42 85C28 82 20 62 26 42Z', lin(g, 24, 0, 76, 0, ['#8a6444', '#a67f58', '#6d4c33']));
  // Federzeichnung
  for (let i = 0; i < 46; i++) {
    const x = 32 + rnd(i, 21) * 36;
    const y = 54 + rnd(i, 22) * 28;
    line(g, `M${x} ${y}l0 4M${x - 1.8} ${y + 2}l3.6 0`, i % 3 ? '#4e3320' : '#e5cfa9', 1.1);
  }
  fill(g, 'M26 44C18 58 24 76 38 82C34 70 32 56 34 48Z', '#6e4b30');
  fill(g, 'M74 44C82 58 76 76 62 82C66 70 68 56 66 48Z', '#5c3e28');
  line(g, 'M28 58l6 4M28 66l7 4M72 58l-6 4M72 66l-7 4', '#d9c29a', 1.4);
  // Gesichtsschleier
  ell(g, 38.5, 37, 13.5, 15.5, rad(g, 38.5, 37, 15, ['#efe0c4', '#d1b089', '#a98359']));
  ell(g, 61.5, 37, 13.5, 15.5, rad(g, 61.5, 37, 15, ['#efe0c4', '#d1b089', '#a98359']));
  line(g, 'M50 24C36 18 24 28 26 44C28 52 38 56 50 52C62 56 72 52 74 44C76 28 64 18 50 24Z', '#5a3c26', 1.6);
  line(g, 'M50 22V38M42 24L47 34M58 24L53 34', '#6e4b30', 2);
  eye(g, 40, 37, 4.6);
  eye(g, 60, 37, 4.6);
  fill(g, 'M47 42C49 40 51 40 53 42L50 52Z', lin(g, 0, 40, 0, 52, ['#e2c46a', '#a8862f']));
  line(g, 'M42 87l-2 4M45 87l0 5M55 87l0 5M58 87l2 4', '#7b6a52', 2.2);
}

export function drawBuzzard(g: G): void {
  // Segelflug von unten: breite Flügel mit gefingerten Spitzen, gefächerter Schwanz
  fill(g, 'M50 56L34 82C42 90 58 90 66 82Z', lin(g, 0, 56, 0, 90, ['#8d6a4a', '#b9966f']));
  line(g, 'M42 78q8 4 16 0M39 83q11 5 22 0', '#5a3d27', 1.3);
  const wing = () => {
    fill(g, 'M48 40C38 30 24 30 14 26L2 20L11 30L0 30L11 38L1 41L14 46L6 52L19 53C28 58 40 58 50 58Z', lin(g, 0, 22, 0, 60, ['#54371f', '#7e5a3a', '#b08d66']));
    fill(g, 'M46 44C36 38 26 38 18 36C22 44 32 50 46 52Z', '#d9c3a0');
    line(g, 'M16 32l12 8M14 40l14 6M18 48l12 4M32 42l4 12M40 44l2 12', 'rgba(60,38,20,0.7)', 1);
  };
  wing();
  g.save();
  g.translate(100, 0);
  g.scale(-1, 1);
  wing();
  g.restore();
  fill(g, 'M50 30C60 34 60 62 50 68C40 62 40 34 50 30Z', lin(g, 0, 30, 0, 68, ['#6b4a2e', '#c4a57c', '#8d6a4a']));
  for (let i = 0; i < 10; i++) line(g, `M${44 + rnd(i, 31) * 12} ${44 + rnd(i, 32) * 18}v3`, '#54371f', 1.2);
  ell(g, 50, 29, 7.4, 8, '#6b4a2e');
  fill(g, 'M47 24C47 19 53 19 53 24L50 29Z', '#2f333b');
  fill(g, 'M47.6 24.6h4.8l-1 -2h-2.8Z', '#e6b325');
  eye(g, 46, 29, 1.6, '#7a4b12');
  eye(g, 54, 29, 1.6, '#7a4b12');
}

export function drawStork(g: G): void {
  ground(g, 52, 94, 24);
  line(g, 'M52 60L57 76L52 93M62 58L70 74L66 93', '#d5472a', 2.6);
  line(g, 'M52 93h-7M52 93l5 1.6M66 93h-7M66 93l5 1.6', '#d5472a', 1.8);
  // schwarze Schwungfedern
  fill(g, 'M58 36C74 36 88 50 94 66C82 66 66 62 56 52Z', lin(g, 60, 38, 92, 66, ['#35363c', '#121316']));
  // Körper und Hals weiß
  fill(g, 'M40 38C52 30 70 34 78 46C82 54 72 62 60 62C48 62 38 54 40 38Z', lin(g, 0, 32, 0, 62, ['#ffffff', '#f1f0ea', '#cfcec6']));
  fill(g, 'M42 48C32 40 30 28 26 18C30 12 36 12 38 18C40 28 46 34 54 38Z', lin(g, 28, 0, 52, 0, ['#ffffff', '#e3e2da']));
  ell(g, 31, 16, 7, 6.4, '#fdfdfa');
  line(g, 'M50 44C62 40 72 46 78 56', '#b9b8b0', 1.2);
  fill(g, 'M26 14L3 34L5 36L29 21Z', lin(g, 4, 0, 28, 0, ['#c93a20', '#ea6a30']));
  line(g, 'M25 17L5 35', '#8e2414', 0.6);
  line(g, 'M27 15L33 14', '#1c1c20', 2.2);
  eye(g, 32, 14.6, 1.8);
}

export function drawHeron(g: G): void {
  ell(g, 52, 93, 34, 4, 'rgba(70,140,190,0.4)');
  line(g, 'M28 93h20M60 95h20', 'rgba(70,140,190,0.7)', 0.9);
  line(g, 'M54 66L57 80L53 93M62 64L68 78L66 93', '#b98b3c', 2.4);
  // Körper
  fill(g, 'M40 46C54 36 74 46 80 58L94 76C82 74 72 70 64 68C50 70 40 60 40 46Z', lin(g, 40, 40, 80, 72, ['#b9c4d0', '#8796a8', '#5d6b7e']));
  fill(g, 'M58 52C72 52 82 64 94 76C80 72 66 66 58 52Z', '#3d4654');
  line(g, 'M50 50C62 52 70 58 78 68', '#d9e0e8', 1.1);
  // S-förmiger Hals
  line(g, 'M46 52C34 46 34 36 42 30C50 24 46 14 36 14', '#cdd4dd', 8);
  line(g, 'M44 52C33 45 33 36 40 30C47 24 44 17 37 17', '#f6f6f2', 3.6);
  line(g, 'M41 33l1 3M38.6 37l1 3M39 42l2 3', '#2d333d', 1.3);
  ell(g, 34, 14.5, 7.4, 5.8, '#eef0f2');
  line(g, 'M30 11C37 9 44 11 54 8', '#232830', 2.2);
  fill(g, 'M28 12L4 21L28 19Z', lin(g, 4, 0, 28, 0, ['#d99a1e', '#f2c94a']));
  eye(g, 31, 14, 1.9, '#f0c319');
  line(g, 'M40 56L44 66M45 60L47 68', '#e8ecf1', 1.6);
}
