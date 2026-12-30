/** Kleine Tiere und Fische (gezeichneter Ersatz für die Fotos), Blick nach links. */
import { ell, eye, fill, ground, lin, line, rad, rnd, type G } from './art-util';
import { oakLeaf } from './art-plants';

export function drawCaterpillar(g: G): void {
  oakLeaf(g, 6, 80, 88, -0.12);
  // grüne Raupe des Eichenwicklers mit dunklem Kopf
  const seg: readonly [number, number, number][] = [
    [82, 66, 6], [74, 62, 7.6], [65, 58, 8.6], [56, 57, 9.2], [47, 59, 9.4], [38, 60, 9.2], [29, 59, 8.6],
  ];
  for (const [x, y, r] of seg) {
    line(g, `M${x - 2} ${y + r - 2}l-2 5M${x + 3} ${y + r - 2}l1 5`, '#3f6a22', 2);
    ell(g, x, y, r * 0.92, r, rad(g, x, y, r, ['#c5e26a', '#7cae34', '#4d7c22']));
    ell(g, x - 1, y - r * 0.35, 1.3, 1.3, '#2e4a17');
    ell(g, x + 2.4, y + r * 0.1, 1, 1, '#2e4a17');
    line(g, `M${x} ${y - r}l${-1} -3.4`, '#57752c', 0.6);
  }
  ell(g, 20, 61, 8, 8.4, rad(g, 20, 61, 8.4, ['#7a6338', '#35291a', '#17110a']));
  eye(g, 16, 59, 1.7);
  line(g, 'M14 66l-3 4M19 68l-1 4M24 67l1 5', '#35291a', 1.8);
}

export function drawDaphnia(g: G): void {
  const body = 'M34 30C54 16 82 30 80 56C78 76 60 86 46 82C32 76 22 60 24 46C25 38 28 34 34 30Z';
  line(g, 'M74 74L92 90', '#7fa9b4', 2);
  fill(g, body, rad(g, 52, 52, 36, ['rgba(234,246,244,0.95)', 'rgba(172,214,216,0.88)', 'rgba(112,165,178,0.95)']));
  line(g, body, '#4f8492', 1.6);
  // Darm und Eier im Brutraum (durchscheinend)
  line(g, 'M36 34C52 36 66 48 64 62C62 72 52 74 46 70', '#7a9a32', 4.4);
  for (const [x, y] of [[67, 42], [71, 51], [62, 36]] as const) ell(g, x, y, 4.2, 4.2, rad(g, x, y, 4.2, ['#f4e7a2', '#c3a94a']));
  for (let i = 0; i < 5; i++) line(g, `M${34 + i * 4} ${58 + i * 3}q-6 4 -8 12`, '#4f8492', 1.2);
  // Kopf mit großem Auge
  fill(g, 'M34 30C22 30 14 40 14 52L24 48C26 40 29 34 34 30Z', 'rgba(172,214,216,0.9)');
  line(g, 'M34 30C22 30 14 40 14 52L24 48', '#4f8492', 1.4);
  ell(g, 25, 39, 4.6, 4.6, '#1d2b33');
  ell(g, 23.6, 37.6, 1.3, 1.3, '#ffffff');
  // verzweigte Antennen
  line(g, 'M34 40C40 30 38 20 30 10M34 34C44 24 56 16 66 8', '#4f8492', 2.6);
  line(g, 'M30 10l-10 -4M30 10l-2 -8M30 10l7 -6M34 18l-12 -2M66 8l12 -2M66 8l4 -7M66 8l10 5M55 16l3 -12', '#4f8492', 1);
}

export function drawSnail(g: G): void {
  ground(g, 52, 88, 38);
  // Fuß
  fill(g, 'M8 84C12 72 24 70 34 70C50 70 70 76 92 84C76 90 26 92 8 84Z', lin(g, 0, 70, 0, 90, ['#a79a70', '#746a48']));
  // spitzes Gehäuse der Schlammschnecke
  fill(g, 'M30 72C28 52 42 40 56 40C62 30 74 18 90 8C86 24 86 36 80 50C82 66 70 78 54 78C42 80 32 78 30 72Z', lin(g, 30, 30, 84, 72, ['#d8b77a', '#9a7640', '#5d431f']));
  line(g, 'M56 40C68 44 78 46 80 50M64 30C72 34 80 36 85 36M73 22C78 24 83 24 87 23M81 15l7 1', '#4c3618', 1.2);
  line(g, 'M40 72C36 58 46 48 58 46M52 74C48 62 56 52 66 50M64 72C62 64 68 56 74 54', 'rgba(70,48,20,0.45)', 1);
  line(g, 'M36 68C34 56 42 48 52 44', 'rgba(255,240,200,0.7)', 2.4);
  // Kopf mit dreieckigen Fühlern
  fill(g, 'M10 82C6 72 12 66 22 66C30 68 34 74 32 80Z', lin(g, 0, 66, 0, 82, ['#b2a67c', '#8a7f5a']));
  fill(g, 'M12 70L4 54L20 66Z', '#a2966c');
  fill(g, 'M24 67L26 50L32 70Z', '#8d8259');
  eye(g, 17, 71, 1.6);
  eye(g, 27, 71, 1.6);
}

export function drawRoach(g: G): void {
  const red = '#c8553a';
  fill(g, 'M74 50L96 30C92 44 92 58 96 72L74 56Z', lin(g, 74, 0, 96, 0, ['#8a6a5a', red]));
  fill(g, 'M40 32L58 16C58 24 62 30 66 36Z', '#8b7a66');
  fill(g, 'M54 68L58 84C62 78 66 72 68 66Z', red);
  fill(g, 'M36 68L38 82C44 78 46 72 46 70Z', red);
  const body = 'M6 50C18 32 40 26 58 34C68 40 74 46 80 50C74 56 66 66 52 70C34 76 14 64 6 50Z';
  fill(g, body, lin(g, 0, 28, 0, 74, ['#4f6a72', '#a9bcc2', '#eef3f3', '#d9e0dd']));
  for (let row = 0; row < 4; row++)
    for (let i = 0; i < 8; i++) {
      const x = 30 + i * 5.6 + (row % 2) * 2.8;
      const y = 40 + row * 6.4;
      line(g, `M${x} ${y}q3.2 3 0 6`, 'rgba(90,112,120,0.45)', 0.8);
    }
  line(g, 'M26 36C30 46 30 58 24 66', '#6f858c', 1.2);
  line(g, 'M27 52C46 56 62 54 76 50', 'rgba(70,90,96,0.6)', 0.8);
  fill(g, 'M32 56L42 66C36 67 32 62 30 58Z', 'rgba(200,85,58,0.85)');
  eye(g, 16, 46, 4.2, '#c23a22');
  line(g, 'M6 50l7 3', '#4f6a72', 1);
}

export function drawPike(g: G): void {
  fill(g, 'M80 48L98 32C95 44 95 56 98 68L80 56Z', lin(g, 80, 0, 98, 0, ['#5d7030', '#a78a3c']));
  fill(g, 'M62 42L76 28C80 34 80 40 80 46Z', '#8a7c32');
  fill(g, 'M64 60L76 72C80 66 80 60 80 56Z', '#9a7c32');
  fill(g, 'M44 62L46 74C52 70 54 66 54 62Z', '#a68a38');
  // langer Körper mit Entenschnabel-Maul
  const body = 'M2 54C10 48 18 45 28 42C46 36 64 38 82 48L84 56C68 66 46 68 28 63C18 61 8 58 2 54Z';
  fill(g, body, lin(g, 0, 38, 0, 66, ['#3d5320', '#6d8234', '#b9bd6a', '#eee8b8']));
  for (let i = 0; i < 30; i++) {
    const x = 30 + rnd(i, 41) * 50;
    const y = 43 + rnd(i, 42) * 14;
    ell(g, x, y, 2.4, 1.3, 'rgba(236,232,160,0.85)', 0.2);
  }
  line(g, 'M2 54C12 55 18 55 26 54', '#2f3f18', 1.2);
  line(g, 'M27 43C31 49 31 57 27 62', '#4b6228', 1.2);
  fill(g, 'M32 58L42 62C38 66 34 64 31 61Z', '#a68a38');
  eye(g, 20, 48.5, 2.8, '#e3bd2e');
}

export function drawGrasshopper(g: G): void {
  ground(g, 50, 84, 38);
  line(g, 'M58 60L68 40L84 80L92 82', '#4f7a26', 2.2);
  // Körper
  fill(g, 'M20 56C28 46 50 48 70 54C82 58 90 64 94 70C78 70 52 70 36 70C26 68 20 64 20 56Z', lin(g, 0, 48, 0, 70, ['#a9cf55', '#74a634', '#c9d67a']));
  for (let i = 0; i < 6; i++) line(g, `M${48 + i * 7} ${65 + i * 0.8}q2 -4 1 -8`, 'rgba(62,95,30,0.55)', 0.9);
  // Flügel
  fill(g, 'M36 52C54 48 80 56 96 66C74 66 52 62 36 52Z', 'rgba(140,150,70,0.9)');
  line(g, 'M42 54C58 56 76 60 90 65', '#5f7030', 0.8);
  // Kopf und Halsschild
  fill(g, 'M10 58C8 46 18 40 26 44C30 50 30 62 24 68C16 70 12 66 10 58Z', lin(g, 0, 42, 0, 70, ['#9ac34a', '#6f9c30']));
  fill(g, 'M24 45C32 42 40 48 40 56C36 62 30 62 26 60Z', '#86b23c');
  line(g, 'M28 47L36 58', '#4f7a26', 1);
  eye(g, 18, 51, 3.8, '#6e5a1c');
  line(g, 'M16 44C20 24 40 12 66 12M20 43C26 30 44 22 62 26', '#5d7d2c', 1.1);
  line(g, 'M13 66l-3 4M26 68l-4 10l-5 4M38 70l-2 10l-5 3', '#5a8a2a', 2);
  // kräftiges Sprungbein
  fill(g, 'M50 66C54 54 66 36 72 34C76 36 74 46 68 56C64 64 58 70 50 66Z', lin(g, 50, 66, 74, 36, ['#9ac34a', '#5f8c2a']));
  for (let i = 0; i < 4; i++) line(g, `M${56 + i * 4} ${60 - i * 6}l4 2`, '#3f661d', 1);
  line(g, 'M72 35L66 62L74 82L84 83', '#5f8c2a', 2.6);
}

export function drawSpider(g: G): void {
  // Netz
  for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4 + 0.2;
    line(g, `M50 52L${50 + Math.cos(a) * 49} ${52 + Math.sin(a) * 49}`, 'rgba(140,150,165,0.65)', 0.6);
  }
  for (const r of [20, 32, 44]) {
    let d = '';
    for (let i = 0; i <= 8; i++) {
      const a = (i * Math.PI) / 4 + 0.2;
      const x = 50 + Math.cos(a) * r;
      const y = 52 + Math.sin(a) * r;
      const m = (i - 0.5) * (Math.PI / 4) + 0.2;
      d += i ? `Q${50 + Math.cos(m) * r * 0.82} ${52 + Math.sin(m) * r * 0.82} ${x} ${y}` : `M${x} ${y}`;
    }
    line(g, d, 'rgba(140,150,165,0.55)', 0.5);
  }
  // acht Beine mit Gelenken
  const legs = ['M42 40L30 28L24 12', 'M40 43L22 40L9 30', 'M40 47L22 56L12 70', 'M43 49L32 68L30 86'];
  for (const d of legs) {
    for (const mirror of [false, true]) {
      g.save();
      if (mirror) {
        g.translate(100, 0);
        g.scale(-1, 1);
      }
      line(g, d, '#4a2f1a', 3.4);
      g.setLineDash([3, 4]);
      line(g, d, '#c08a4c', 1.8);
      g.restore();
    }
  }
  // Vorderleib und großer Hinterleib mit weißem Kreuz
  ell(g, 50, 40, 9, 9, rad(g, 50, 40, 9, ['#c08a4c', '#6a4222']));
  ell(g, 46.5, 33, 1.5, 1.5, '#140d08');
  ell(g, 53.5, 33, 1.5, 1.5, '#140d08');
  line(g, 'M46 31q-2 -4 1 -6M54 31q2 -4 -1 -6', '#5a3a1e', 2.4);
  ell(g, 50, 62, 17, 19, rad(g, 50, 62, 19, ['#c58c4e', '#8a5528', '#4c2c14']));
  line(g, 'M38 54q-2 10 5 20M62 54q2 10 -5 20', 'rgba(240,220,180,0.55)', 2);
  for (const [x, y, r] of [[50, 50, 2.4], [50, 55.5, 2.8], [50, 61.5, 2.2], [50, 67, 2.6], [44, 58, 2.4], [56, 58, 2.4], [50, 73, 1.6]] as const) ell(g, x, y, r, r * 1.15, '#fbf4e4');
}
