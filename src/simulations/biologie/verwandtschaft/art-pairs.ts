/**
 * Ersatzgrafiken für die analogen Paare: Delfin, Hai, Schmetterling, Fledermaus,
 * Maulwurf und Maulwurfsgrille. Seitenansicht nach rechts, Flieger von oben.
 */
import { ell, eye, fill, inside, line, lin, rad, rnd, type G } from './art-util';

/* ---------- Delfin und Hai (Feld 120 × 56) ---------- */

export function drawDolphin(g: G): void {
  const top = '#4d5a6b';
  // Schwanzfluke waagerecht (schräg gesehen)
  fill(g, 'M16 28C10 24 4 18 1 17C4 24 5 27 8 29C5 31 3 34 2 40C7 37 12 34 18 31Z', top);
  fill(g, 'M52 17C54 9 58 4 66 2C63 8 66 13 72 16Z', top);
  const body = 'M12 29C24 24 40 14 62 14C80 14 90 19 96 24C100 26 110 28 118 30C118 33 110 34 100 34C92 41 76 44 60 43C42 42 26 33 14 31Z';
  fill(g, body, lin(g, 0, 14, 0, 44, ['#4a5768', '#6d7a8c', '#c6ced8', '#eef1f4']));
  inside(g, body, () => line(g, 'M30 22C50 14 78 14 94 24', 'rgba(255,255,255,0.3)', 1.6));
  fill(g, 'M70 37C68 44 63 51 56 53C60 46 60 41 61 36Z', '#566375');
  line(g, 'M118 31.5C112 33 104 33 100 31.5', 'rgba(20,28,40,0.6)', 0.8);
  eye(g, 95, 29, 1.5);
}

export function drawShark(g: G): void {
  const top = '#55646a';
  // Schwanzflosse senkrecht: oberer Lappen länger
  fill(g, 'M18 27C12 22 8 12 1 5C10 9 17 17 24 24L22 33C17 35 12 40 8 45C9 38 11 33 11 29Z', top);
  fill(g, 'M50 17C55 10 58 3 62 1C62 8 66 13 74 16Z', top);
  fill(g, 'M29 22L34 17L37 21Z', top);
  const body = 'M14 27C28 23 42 15 62 14C86 13 104 20 119 29C112 34 104 37 94 38C80 44 62 44 48 40C34 37 24 33 14 31Z';
  fill(g, body, lin(g, 0, 13, 0, 43, ['#4c5b61', '#70828a', '#c9d1d3', '#f0f3f3']));
  inside(g, body, () => line(g, 'M28 23C50 14 82 13 104 24', 'rgba(255,255,255,0.26)', 1.5));
  for (let i = 0; i < 5; i++) line(g, `M${78 - i * 3.4} 22C${76 - i * 3.4} 27 ${76 - i * 3.4} 30 ${78 - i * 3.4} 34`, 'rgba(25,35,40,0.6)', 0.8);
  fill(g, 'M72 37C68 45 60 52 52 54C58 46 60 41 62 36Z', '#5a6a70');
  fill(g, 'M38 37C36 41 33 43 30 43L32 35Z', '#5a6a70');
  line(g, 'M110 34C106 35.5 101 35.5 97 34', 'rgba(20,25,30,0.75)', 0.9);
  eye(g, 106, 27.5, 1.6);
}

/* ---------- Tagpfauenauge von oben (Feld 100 × 76) ---------- */

export function drawButterfly(g: G, flap = 0): void {
  const k = 1 - 0.18 * Math.max(0, flap);
  for (const side of [-1, 1]) {
    g.save();
    g.translate(50, 0);
    g.scale(side * k, 1);
    const fore = 'M2 30C10 12 28 3 46 5C50 8 46 16 44 21C45 27 40 33 36 34C24 38 10 38 2 36Z';
    const hind = 'M2 36C12 38 30 40 36 48C40 56 36 68 28 72C20 75 12 68 8 60C4 52 2 45 2 40Z';
    fill(g, hind, rad(g, 18, 52, 30, ['#c9481f', '#a4321a', '#4c2a18']));
    fill(g, fore, rad(g, 22, 24, 34, ['#e05a20', '#b8321a', '#53301b']));
    inside(g, fore, () => {
      fill(g, 'M24 9L32 5L34 13L26 16Z', '#1d1412');
      fill(g, 'M12 18L20 15L21 22L14 23Z', '#1d1412');
    });
    ell(g, 39, 13, 6.4, 6, '#f1d25a');
    ell(g, 39.5, 13, 4.6, 4.4, '#2b1c4a');
    ell(g, 39, 13, 2.4, 2.3, '#5f7fe0');
    ell(g, 24, 56, 7.4, 7, '#e8dcc0');
    ell(g, 24, 56, 5.6, 5.4, '#171226');
    ell(g, 24, 55, 2.8, 2.6, '#4f6fd8');
    for (const d of ['M3 33L40 8', 'M3 34L43 22', 'M3 35L34 34', 'M3 38L33 52', 'M3 40L24 68']) line(g, d, 'rgba(40,18,8,0.45)', 0.55);
    g.restore();
  }
  ell(g, 50, 40, 2.6, 15, '#2c2018');
  ell(g, 50, 23, 3.2, 3.4, '#241a14');
  line(g, 'M48.6 20C45 12 42 8 39 5M51.4 20C55 12 58 8 61 5', '#241a14', 0.8);
  ell(g, 39, 5, 1.3, 1.3, '#241a14');
  ell(g, 61, 5, 1.3, 1.3, '#241a14');
}

/* ---------- Fledermaus im Flug, von vorn (Feld 120 × 70) ---------- */

export function drawBat(g: G, flap = 0): void {
  for (const side of [-1, 1]) {
    g.save();
    g.translate(60, 30);
    g.scale(side, 1);
    g.rotate(-0.12 * flap);
    const wing = 'M5 -2C14 -10 20 -14 28 -20C36 -18 48 -18 58 -12C50 -8 50 -2 52 6C44 4 40 8 40 17C34 12 28 14 26 22C21 16 14 17 6 16Z';
    fill(g, wing, lin(g, 0, -20, 40, 22, ['#6e5a4e', '#4c3d35']));
    for (const d of ['M6 0C14 -8 20 -12 28 -19', 'M28 -19L57 -12', 'M28 -19L51 5', 'M28 -19L40 16', 'M28 -19L26 21']) line(g, d, '#2f241e', 0.9);
    line(g, 'M28 -19l2 -4', '#2f241e', 1.4);
    g.restore();
  }
  ell(g, 60, 37, 7.5, 13, rad(g, 60, 37, 14, ['#9a7a62', '#5e4738']));
  ell(g, 60, 24, 6.5, 6, rad(g, 60, 24, 8, ['#a3836a', '#66503f']));
  fill(g, 'M54 22L51 11L58 18Z', '#5e4738');
  fill(g, 'M66 22L69 11L62 18Z', '#5e4738');
  eye(g, 57.5, 23.5, 1.1);
  eye(g, 62.5, 23.5, 1.1);
  line(g, 'M57 49l-2 7M63 49l2 7', '#4a372a', 1.4);
}

/* ---------- Maulwurf (Feld 100 × 52, Boden bei 48) ---------- */

export function drawMole(g: G): void {
  const body = 'M8 34C8 18 24 10 46 11C62 12 70 17 78 22C86 25 93 29 97 33C92 36 86 37 80 38C72 45 58 47 40 46C20 46 8 44 8 34Z';
  line(g, 'M10 34C5 33 3 30 2 26', '#8a6a68', 3);
  line(g, 'M28 44l-3 5h8', '#d59c92', 2.6);
  fill(g, body, rad(g, 44, 26, 48, ['#62646d', '#3a3b43', '#232329']));
  inside(g, body, () => {
    for (let i = 0; i < 120; i++) line(g, `M${10 + rnd(i, 2) * 80} ${12 + rnd(i, 3) * 34}l-3 1`, i % 2 ? 'rgba(160,165,180,0.3)' : 'rgba(0,0,0,0.25)', 0.6);
  });
  ell(g, 96, 33, 2.6, 2.2, '#e0a59a');
  eye(g, 79, 27, 0.9);
  // breite Grabhand: Handfläche nach außen, fünf Krallen
  fill(g, 'M62 36C68 33 78 36 80 42C79 47 72 49 66 47C61 45 59 39 62 36Z', '#e2aa9c');
  for (let i = 0; i < 5; i++) {
    const a = -0.35 + i * 0.34;
    const x = 70 + Math.cos(a) * 9;
    const y = 42 + Math.sin(a) * 6.5;
    fill(g, `M${x - 1} ${y - 1.6}L${x + Math.cos(a) * 7} ${y + Math.sin(a) * 6}L${x - 1} ${y + 1.6}Z`, '#f0e2cf');
  }
  line(g, 'M87 36L99 39M87 34L99 31', 'rgba(60,60,70,0.6)', 0.4);
}

/* ---------- Maulwurfsgrille (Feld 100 × 52, Boden bei 48) ---------- */

export function drawCricket(g: G): void {
  const dark = '#5c3a1c';
  const leg = (d: string, w: number): void => {
    line(g, d, dark, w);
    line(g, d, '#96683a', w * 0.5);
  };
  leg('M30 34L22 27L28 46L20 48', 2.8);
  leg('M52 36L48 42L42 47', 2.2);
  // Hinterleib und Flügel
  ell(g, 33, 33, 22, 10, rad(g, 33, 30, 24, ['#c8975a', '#8c5d30', '#5c3a1c']), -0.05);
  for (let i = 0; i < 6; i++) line(g, `M${18 + i * 6} 40q-2 -6 1 -11`, 'rgba(60,35,12,0.45)', 0.8);
  fill(g, 'M58 26C46 22 30 24 14 33C28 31 44 32 58 33Z', 'rgba(176,126,66,0.92)');
  line(g, 'M56 27L20 32M54 30L30 31', 'rgba(60,35,12,0.5)', 0.6);
  line(g, 'M13 33L3 30M13 36L4 40', dark, 1);
  // Halsschild und Kopf
  ell(g, 64, 29, 13, 10, rad(g, 62, 25, 15, ['#b07a42', '#77491f', '#4e2f14']), 0.1);
  ell(g, 79, 31, 7, 6.6, rad(g, 77, 28, 9, ['#a8743c', '#5c3a1c']));
  eye(g, 80, 28, 1.6);
  line(g, 'M83 27C90 18 96 18 99 22M82 26C86 14 92 10 97 10', dark, 0.8);
  line(g, 'M85 34l4 3M83 36l2 4', dark, 1.1);
  // Grabbein: breite Schaufel mit Zähnen
  leg('M62 36L70 40', 4.5);
  fill(g, 'M68 37C74 34 82 37 86 41L90 47L85 45L84 49L80 45L77 49L75 44L70 46C67 43 66 40 68 37Z', dark);
  line(g, 'M70 39C75 37 80 39 84 42', 'rgba(255,220,170,0.45)', 1);
}
