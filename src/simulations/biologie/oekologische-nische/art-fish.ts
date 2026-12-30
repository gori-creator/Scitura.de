/** Bachforelle und Karpfen im Seitenbild, Kopf rechts, Feld 100 × 50 (gezeichneter Ersatz für die Fotos). */
import { ell, eye, fill, line, lin, rnd, type G } from './art-util';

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

export function drawCarp(g: G, beat = 0): void {
  const body = 'M96 29C93 24 85 21 79 18C68 8 48 6 36 13C28 18 23 21 17 22L16 29C24 31 30 40 46 43C64 46 82 42 90 35C93 33 96 31.5 96 29Z';
  tail(g, 18, 25.5, 16, 14, beat, 0.45, ['#8a6b28', '#a1762c']);
  // lange Rückenflosse
  fill(g, 'M68 11C66 4 58 3 54 4C44 4 35 9 30 17L40 13Z', lin(g, 0, 3, 0, 16, ['#6a5524', '#8c6f2c']));
  for (let i = 0; i < 8; i++) line(g, `M${37 + i * 4} ${13.5 - i * 0.4}L${40 + i * 4.3} ${5.5 - (i > 5 ? -1 : 0)}`, 'rgba(50,35,10,0.4)', 0.4);
  fill(g, 'M50 42C48 48 43 49 39 48L43 41Z', '#c2852f');
  fill(g, 'M29 33C27 39 23 40 20 38L24 30Z', '#c2852f');
  fill(g, body, lin(g, 0, 8, 0, 45, ['#4f4a1e', '#8b7128', '#c9992f', '#e8c566', '#f3e2a8']));
  clipBody(g, body, () => {
    // große Schuppen
    g.strokeStyle = 'rgba(80,52,8,0.42)';
    g.lineWidth = 0.5;
    for (let row = 0; row < 9; row++)
      for (let k = 0; k < 13; k++) {
        const x = 24 + k * 4.6 + (row % 2) * 2.3;
        const y = 10 + row * 3.8;
        if (x > 74) continue;
        g.beginPath();
        g.arc(x, y, 2.6, Math.PI * 0.55, Math.PI * 1.45);
        g.stroke();
      }
    line(g, 'M36 15C50 8 66 10 77 19', 'rgba(255,240,190,0.35)', 1.4);
  });
  line(g, 'M77 17C71 23 70 34 77 40', 'rgba(70,45,5,0.55)', 0.9);
  fill(g, 'M73 32C69 39 63 42 59 39C63 34 68 31 73 32Z', 'rgba(192,132,45,0.95)');
  // Maul mit Barteln
  line(g, 'M96 30.5C93 32 91 32.5 89 32', '#5a3a0e', 0.9);
  line(g, 'M93 31.5Q95 35 93 38', '#7a5416', 0.8);
  line(g, 'M89 32.5Q89 37 85 39', '#7a5416', 0.8);
  eye(g, 86, 25, 2.3, '#d8a92e');
}
