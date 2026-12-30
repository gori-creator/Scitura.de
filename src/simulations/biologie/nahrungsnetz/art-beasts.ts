/** Säugetiere (gezeichneter Ersatz für die Fotos), Blick nach links. */
import { ell, eye, fill, ground, lin, line, type G } from './art-util';

export function drawWoodMouse(g: G): void {
  ground(g, 50, 83, 30);
  line(g, 'M70 70C86 76 96 70 94 58C93 50 86 48 84 54', '#8a6a52', 2.6);
  ell(g, 64, 78, 9, 4, '#c79a82');
  fill(g, 'M25 62C30 44 48 38 62 44C76 50 80 66 72 76C62 84 40 82 30 76C24 72 22 68 25 62Z', lin(g, 0, 40, 0, 82, ['#7b5230', '#a8764a', '#ead9c0']));
  fill(g, 'M28 76C40 72 60 74 72 76C60 83 40 82 30 77Z', '#f2e8d8');
  ell(g, 62, 66, 13, 14, lin(g, 0, 52, 0, 80, ['#8a5d37', '#b48256']), 0.2);
  // Kopf mit spitzer Schnauze
  fill(g, 'M40 52C30 44 18 52 8 68C12 74 26 76 38 72C46 68 46 58 40 52Z', lin(g, 0, 46, 0, 76, ['#8c5f3a', '#b7875a']));
  fill(g, 'M10 69C18 68 28 68 36 72C26 76 14 74 10 69Z', '#f2e8d8');
  // große Ohren
  ell(g, 42, 45, 8.5, 11, '#6e4a2d', 0.35);
  ell(g, 42, 45.5, 5.5, 8, '#d7a08d', 0.35);
  ell(g, 33, 43, 7.5, 10.5, '#8c5f3a', -0.2);
  ell(g, 33, 43.5, 4.8, 7.6, '#e2ae9a', -0.2);
  eye(g, 25, 60, 3.6);
  ell(g, 8.5, 68.5, 2.2, 2, '#c4766e');
  line(g, 'M14 68L2 62M14 70L1 70M14 72L3 78', 'rgba(90,70,55,0.7)', 0.6);
  ell(g, 30, 80, 5, 2.6, '#d9ab95');
  ell(g, 56, 82, 8, 2.8, '#d9ab95');
}

export function drawVole(g: G): void {
  ground(g, 50, 84, 34);
  line(g, 'M80 72C86 74 90 72 92 68', '#8a7560', 3.2);
  ell(g, 34, 80, 6, 3, '#caa48c');
  ell(g, 66, 81, 9, 3.2, '#caa48c');
  // gedrungener Körper, stumpfe Schnauze
  fill(g, 'M14 68C10 56 20 46 32 46C40 38 62 38 74 46C86 54 88 70 78 76C64 84 34 82 22 78C16 76 15 72 14 68Z', lin(g, 0, 40, 0, 82, ['#6d5a46', '#97806a', '#cdbfae']));
  fill(g, 'M18 72C30 76 62 78 80 73C66 83 34 82 20 76Z', '#d9cec0');
  ell(g, 66, 63, 15, 14, 'rgba(70,55,40,0.22)');
  for (let i = 0; i < 26; i++) {
    const x = 30 + ((i * 37) % 48);
    const y = 46 + ((i * 23) % 22);
    line(g, `M${x} ${y}l4 1.6`, i % 2 ? 'rgba(60,45,32,0.45)' : 'rgba(215,200,180,0.5)', 0.8);
  }
  ell(g, 33, 48, 5.4, 5.6, '#6d5a46');
  ell(g, 33, 49, 3.2, 3.6, '#c99f8d');
  eye(g, 23, 59, 2.7);
  ell(g, 13.6, 67, 2.4, 2.4, '#b47a70');
  line(g, 'M19 67L6 63M19 69L7 71M20 71L11 77', 'rgba(80,65,52,0.7)', 0.6);
}

export function drawDeer(g: G): void {
  ground(g, 54, 93, 32);
  const leg = (d: string, c: string) => line(g, d, c, 3.6);
  const hoof = (x: number) => fill(g, `M${x - 2.6} 93L${x - 1.6} 88H${x + 1.6}L${x + 2} 93Z`, '#2d221b');
  // abgewandte Beine
  leg('M44 62L47 76L45 90', '#8a5a34');
  leg('M72 60L82 72L78 90', '#8a5a34');
  hoof(45);
  hoof(78);
  // Rumpf
  fill(g, 'M33 49C40 45 56 47 68 44C78 42 86 48 85 56C84 64 76 67 68 66C58 68 46 69 38 65C31 62 29 54 33 49Z', lin(g, 0, 43, 0, 68, ['#9c5b2c', '#bd7a40', '#d9a96f']));
  // heller Spiegel am Hinterteil
  fill(g, 'M80 45C87 47 88 55 84 62C79 60 78 50 80 45Z', '#f4ead8');
  // vordere Beine, schlank mit Gelenk
  leg('M38 60L36 75L37 91', '#b0713c');
  leg('M66 60L71 75L66 91', '#b0713c');
  hoof(37);
  hoof(66);
  fill(g, 'M64 46C78 45 80 58 74 66C66 67 62 56 64 46Z', 'rgba(150,85,40,0.35)');
  // Hals und Kopf
  fill(g, 'M34 62C28 52 28 40 24 30L33 24C36 34 40 44 48 48C46 55 42 60 34 62Z', lin(g, 24, 0, 46, 0, ['#c28a52', '#a7652f']));
  fill(g, 'M31 22C24 20 18 26 11 33C9 36 11 39 15 39C21 39 28 37 33 33C37 29 37 23 31 22Z', lin(g, 0, 20, 0, 40, ['#a46534', '#c79261']));
  fill(g, 'M11 33C14 31 18 32 19 35C18 38 14 40 11.5 38Z', '#efe3cc');
  ell(g, 11.2, 33.6, 2.4, 2.2, '#231a14');
  eye(g, 25, 28, 2);
  // Ohren
  fill(g, 'M33 24C36 14 44 10 48 11C47 18 42 25 36 27Z', '#8f572b');
  fill(g, 'M36 23C38 17 42 14 45 13.5C44 18 41 22 37 24Z', '#dcb89a');
  // kurzes Gehörn mit drei Enden
  line(g, 'M27 22C25 16 25 10 27 4M26 14L21 10M26.3 9L31 6', '#6e5138', 2);
  line(g, 'M32 22C33 16 35 11 39 7M33.6 15L30 12', '#8a6a4c', 1.8);
}

export function drawFox(g: G): void {
  ground(g, 52, 90, 36);
  const leg = (d: string, c: string, x: number) => {
    line(g, d, c, 5.6);
    line(g, `M${x} 78L${x - 1} 87`, '#2b1e18', 4.6);
    ell(g, x - 2.6, 88, 4, 2.2, '#2b1e18');
  };
  leg('M36 62L40 70L40 78', '#99411a', 40);
  leg('M66 60L75 70L72 78', '#99411a', 72);
  // buschiger Schwanz
  fill(g, 'M70 52C80 46 94 50 97 62C99 74 92 80 86 76C80 70 78 64 68 62Z', lin(g, 70, 48, 92, 78, ['#d7702c', '#b4541f']));
  fill(g, 'M95 58C99 66 98 76 92 78C88 77 86 76 86 76C92 72 93 66 92 60Z', '#f7efe2');
  // Rumpf
  fill(g, 'M28 48C40 44 58 50 70 49C78 49 80 60 74 66C66 70 56 64 46 67C36 70 26 64 24 56Z', lin(g, 0, 46, 0, 68, ['#c45a1f', '#e07a33', '#f0c9a0']));
  leg('M30 60L27 70L28 78', '#cf6526', 28);
  leg('M62 62L67 71L63 78', '#cf6526', 63);
  fill(g, 'M22 50C28 54 34 62 36 67C30 68 23 62 21 56Z', '#f7efe2');
  // Kopf mit spitzer Schnauze und großen Ohren
  fill(g, 'M20 22L27 36L14 38Z', '#b4541f');
  fill(g, 'M36 20L37 40L24 34Z', '#d7702c');
  fill(g, 'M34 25L34.6 36L28 33Z', '#3a241a');
  fill(g, 'M20 34C30 30 40 38 38 48C36 54 28 56 20 54L4 52C2 50 3 48 6 47C11 44 13 37 20 34Z', lin(g, 0, 32, 0, 56, ['#c8601f', '#e27c34']));
  fill(g, 'M5 51C12 49 20 49 28 47C28 53 24 56 18 55L6 53Z', '#f7efe2');
  ell(g, 4.6, 49.4, 2.8, 2.4, '#1d1410');
  eye(g, 19.5, 42, 2.4, '#c78a14');
}
