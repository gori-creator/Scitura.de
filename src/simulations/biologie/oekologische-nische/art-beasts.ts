/** Zauneidechse (Feld 100 × 50) und Hausmaus (Feld 100 × 70) im Seitenbild, Kopf rechts. */
import { ell, eye, fill, line, lin, rad, rnd, type G } from './art-util';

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
