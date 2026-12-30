/**
 * Wasservögel im Seitenbild, Kopf rechts, Feld 100 × 100 (gezeichneter Ersatz für die
 * Fotos). Bei den Schwimmvögeln liegt die Wasserlinie bei y = 66; Füße darunter.
 */
import { ell, eye, fill, line, lin, rad, type G } from './art-util';

export const WATER_Y = 66;

/** Graureiher (Zeichnung aus „nahrungsnetz“), Füße bei y = 93; `strike` 0 … 1 senkt Kopf und Hals */
export function drawHeron(g: G, strike = 0): void {
  line(g, 'M54 66L57 80L53 93M62 64L68 78L66 93', '#b98b3c', 2.4);
  line(g, 'M53 93h-8M53 93l6 1M66 93h-8M66 93l6 1', '#b98b3c', 1.6);
  fill(g, 'M40 46C54 36 74 46 80 58L94 76C82 74 72 70 64 68C50 70 40 60 40 46Z', lin(g, 40, 40, 80, 72, ['#b9c4d0', '#8796a8', '#5d6b7e']));
  fill(g, 'M58 52C72 52 82 64 94 76C80 72 66 66 58 52Z', '#3d4654');
  line(g, 'M50 50C62 52 70 58 78 68', '#d9e0e8', 1.1);
  // Hals und Kopf drehen sich um den Halsansatz
  g.save();
  g.translate(45, 51);
  g.rotate(-strike * 1.7);
  g.translate(-45, -51);
  line(g, 'M46 52C34 46 34 36 42 30C50 24 46 14 36 14', '#cdd4dd', 8);
  line(g, 'M44 52C33 45 33 36 40 30C47 24 44 17 37 17', '#f6f6f2', 3.6);
  line(g, 'M41 33l1 3M38.6 37l1 3M39 42l2 3', '#2d333d', 1.3);
  ell(g, 34, 14.5, 7.4, 5.8, '#eef0f2');
  line(g, 'M30 11C37 9 44 11 54 8', '#232830', 2.2);
  fill(g, 'M28 12L4 21L28 19Z', lin(g, 4, 0, 28, 0, ['#d99a1e', '#f2c94a']));
  eye(g, 31, 14, 1.9, '#f0c319');
  g.restore();
  line(g, 'M40 56L44 66M45 60L47 68', '#e8ecf1', 1.6);
}

function feet(g: G, paddle: number, color: string): void {
  const a = paddle * 5;
  line(g, `M44 68L${42 + a} 80`, color, 2.2);
  fill(g, `M${42 + a} 79L${33 + a} 84L${44 + a} 85Z`, color);
}

export function drawMallard(g: G, paddle = 0): void {
  feet(g, paddle, '#e8862b');
  // Schwanz mit den gekringelten Federn
  fill(g, 'M20 54L4 46L16 62Z', '#f2f2ee');
  line(g, 'M16 50C10 44 14 38 19 42', '#1d1d22', 2.2);
  const body = 'M14 54C26 46 54 42 70 50C82 54 82 66 70 72C56 79 32 78 22 68C17 64 14 60 14 54Z';
  fill(g, body, lin(g, 0, 44, 0, 76, ['#b9bcc0', '#d7d8d8', '#a9abad']));
  fill(g, 'M64 48C80 50 86 62 76 70C70 74 62 72 60 66C58 58 60 52 64 48Z', rad(g, 70, 58, 16, ['#9a5132', '#73331f']));
  fill(g, 'M22 52C34 48 52 50 62 62C46 64 32 62 22 52Z', lin(g, 22, 50, 62, 64, ['#8e8a82', '#6f6a62']));
  fill(g, 'M34 58L52 60L48 63L34 61Z', '#3a54b4');
  line(g, 'M16 57C26 56 34 58 40 60', '#2a2a30', 2);
  // Hals, weißer Ring, grüner Kopf
  fill(g, 'M62 52C66 42 66 34 72 30L84 38C80 44 80 52 82 58C76 60 68 58 62 52Z', '#73331f');
  line(g, 'M67 43Q74 48 82 45', '#f8f8f4', 2.6);
  fill(g, 'M66 40C62 28 70 20 78 22C86 23 89 32 84 40C78 45 70 45 66 40Z', rad(g, 76, 31, 14, ['#3fae62', '#1f7a44', '#0e4a2a']));
  fill(g, 'M85 30C92 31 98 34 99 37C95 40 88 40 84 38Z', lin(g, 84, 30, 99, 40, ['#f6cf3c', '#d9a514']));
  eye(g, 79.5, 29.5, 2.1);
}

/** `dip` 0 … 1 taucht Kopf und Hals unter die Wasserlinie */
export function drawSwan(g: G, dip = 0, paddle = 0): void {
  feet(g, paddle, '#3a3d42');
  const body = 'M8 56C16 40 40 34 58 44C70 50 76 56 72 66C62 80 30 80 18 70C12 66 8 62 8 56Z';
  fill(g, body, lin(g, 0, 38, 0, 78, ['#ffffff', '#f3f3ef', '#c8cbd0']));
  fill(g, 'M14 54C22 40 46 34 62 52C48 60 26 62 14 54Z', lin(g, 14, 40, 62, 60, ['#ffffff', '#dfe2e6']));
  line(g, 'M22 52C34 48 44 50 54 54M28 57C36 55 44 56 50 58', '#c2c7ce', 0.8);
  // Hals als S, beim Gründeln nach unten gebogen
  const hx = 80 + dip * 8;
  const hy = 20 + dip * 68;
  const c1x = 80 + dip * 8;
  const c1y = 56 - dip * 16;
  const c2x = 62 + dip * 30;
  const c2y = 30 + dip * 30;
  line(g, `M66 62C${c1x} ${c1y} ${c2x} ${c2y} ${hx - 3} ${hy}`, '#dfe2e6', 9.5);
  line(g, `M66 61C${c1x - 1} ${c1y - 1} ${c2x} ${c2y - 1} ${hx - 3} ${hy - 1}`, '#fdfdfb', 7.4);
  g.save();
  g.translate(hx, hy);
  g.rotate(dip * 1.25);
  ell(g, 0, 0, 7.4, 6, '#fdfdfb');
  fill(g, 'M4 -3C10 -2 17 2 18 6C14 8 8 6 4 3Z', lin(g, 4, 0, 18, 6, ['#f08a2a', '#d9661a']));
  fill(g, 'M1 -5C6 -6 9 -3 8 1L3 1Z', '#1c1c20');
  ell(g, 5.5, -4.6, 2.4, 2.2, '#1c1c20');
  eye(g, 1, -1, 1.5);
  g.restore();
}

export function drawTuftedDuck(g: G, paddle = 0): void {
  feet(g, paddle, '#5b646e');
  const body = 'M14 58C24 48 52 44 68 50C80 54 80 68 68 74C54 80 32 80 22 70C18 67 14 63 14 58Z';
  fill(g, body, rad(g, 46, 56, 40, ['#3b3b44', '#1d1d24', '#101015']));
  fill(g, 'M24 62C38 54 60 54 74 62C72 70 62 75 50 76C36 76 27 70 24 62Z', lin(g, 0, 56, 0, 76, ['#ffffff', '#e8e9ea', '#c6c9cc']));
  fill(g, 'M18 56L6 58L20 64Z', '#16161b');
  fill(g, 'M62 52C66 42 68 38 72 34L82 42C78 48 78 52 80 58C72 60 66 58 62 52Z', '#17171d');
  ell(g, 76, 34, 10.5, 10, rad(g, 76, 34, 11, ['#4a3b66', '#1d1a28', '#111116']));
  // Schopf
  line(g, 'M70 27C62 27 56 32 52 40', '#17171d', 2.4);
  line(g, 'M70 26C64 24 58 27 55 31', '#17171d', 1.4);
  fill(g, 'M84 32C91 32 97 36 97 40C93 42 87 41 83 39Z', '#a7bcd0');
  fill(g, 'M94 37L97 40L93 41Z', '#1c1c22');
  eye(g, 79, 32, 2.6, '#f4c31c');
}

export function drawGrebe(g: G, paddle = 0): void {
  feet(g, paddle, '#6b6a3a');
  const body = 'M10 62C22 52 46 50 62 54C72 56 76 66 66 72C52 78 30 78 20 72C14 70 10 66 10 62Z';
  fill(g, body, lin(g, 0, 50, 0, 76, ['#5c432e', '#8a6a4a', '#e8dfd2', '#f4efe6']));
  fill(g, 'M14 60C28 50 50 50 62 58C46 62 28 64 14 60Z', lin(g, 14, 52, 62, 62, ['#3d2c1f', '#6d5038']));
  // langer schlanker Hals: vorn weiß, hinten braun
  fill(g, 'M54 62C58 48 66 40 66 28L75 26C76 40 70 52 72 66C66 70 58 68 54 62Z', '#f6f3ec');
  line(g, 'M57 60C60 48 67 40 68 29', '#6d5038', 3);
  ell(g, 72, 26, 8.5, 7, '#f6f3ec');
  // Halskrause (kastanienbraun mit schwarzem Rand) und Schopf
  fill(g, 'M70 24C64 28 62 36 68 40C72 40 76 36 76 30Z', '#b4581f');
  line(g, 'M69 25C62 29 61 37 68 40.5', '#2c1a10', 1.8);
  fill(g, 'M65 22C68 17 76 17 81 23C76 22 70 23 65 26Z', '#171311');
  fill(g, 'M68 20L60 11L73 19ZM72 19L69 8L77 19Z', '#171311');
  fill(g, 'M79 24L98 30L79 30Z', lin(g, 79, 24, 98, 30, ['#e0938a', '#c96f68']));
  line(g, 'M79 27L97 30', '#8a4038', 0.6);
  eye(g, 76, 24.5, 1.9, '#d22b1f');
}
