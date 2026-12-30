/** Heimchen und Feuerwanze von oben, Kopf rechts, Feld 100 × 60. */
import { ell, fill, line, lin, rad, type G } from './art-util';

/** `step` −1 … 1 bewegt die Beine gegenläufig */
export function drawCricket(g: G, step = 0): void {
  const a = step * 3;
  const leg = '#8a6434';
  for (const s of [-1, 1] as const) {
    const y = (v: number): number => 30 + s * v;
    const p = a * s;
    // lange Sprungbeine mit dickem Schenkel
    line(g, `M46 ${y(5)}L${30 + p} ${y(21)}L${12 + p} ${y(17)}`, leg, 1.8);
    fill(g, `M50 ${y(4)}C${44 + p * 0.5} ${y(8)} ${34 + p} ${y(17)} ${30 + p} ${y(21)}C${36 + p} ${y(20)} ${48 + p * 0.5} ${y(12)} 54 ${y(6)}Z`, lin(g, 30, 30, 50, y(18), ['#a77b3e', '#d2ab6a']));
    line(g, `M58 ${y(5)}L${55 - p} ${y(14)}L${47 - p} ${y(19)}`, leg, 1.5);
    line(g, `M64 ${y(5)}L${70 + p} ${y(13)}L${79 + p} ${y(17)}`, leg, 1.5);
    // Schwanzanhänge (Cerci) und lange Fühler
    line(g, `M24 ${y(3)}Q14 ${y(5)} 4 ${y(9)}`, '#9b7440', 1.1);
    line(g, `M76 ${y(3)}C88 ${y(9)} 98 ${y(22 + p * 0.4)} 74 ${y(27)}C60 ${y(29)} 44 ${y(28)} 30 ${y(27)}`, 'rgba(120,88,45,0.9)', 0.7);
  }
  fill(g, 'M22 30C24 23 40 21 58 23L58 37C40 39 24 37 22 30Z', lin(g, 0, 21, 0, 39, ['#caa263', '#e4c891', '#a57a40']));
  // Flügel übereinander
  fill(g, 'M32 30C38 23 50 22 62 24L62 36C50 38 38 37 32 30Z', 'rgba(140,103,55,0.8)');
  line(g, 'M34 30L60 27M34 30L60 33M40 30L56 24.5', 'rgba(80,55,25,0.55)', 0.5);
  fill(g, 'M58 22.5C66 21 70 24 70 30C70 36 66 39 58 37.5Z', lin(g, 0, 21, 0, 39, ['#b08446', '#dcbd83', '#8c6532']));
  ell(g, 73, 30, 6.5, 7, rad(g, 73, 30, 7, ['#dcbb80', '#a87c40']));
  line(g, 'M71 24.5Q73 30 71 35.5M75.5 25Q78 30 75.5 35', '#5d4320', 1.2);
  ell(g, 74.5, 24.3, 1.9, 1.5, '#1d130a');
  ell(g, 74.5, 35.7, 1.9, 1.5, '#1d130a');
}

export function drawFirebug(g: G, step = 0): void {
  const a = step * 3;
  for (const s of [-1, 1] as const) {
    const y = (v: number): number => 30 + s * v;
    const p = a * s;
    line(g, `M42 ${y(10)}L${34 + p} ${y(20)}L${20 + p} ${y(23)}`, '#16120f', 2);
    line(g, `M54 ${y(11)}L${54 - p} ${y(22)}L${47 - p} ${y(27)}`, '#16120f', 2);
    line(g, `M64 ${y(9)}L${72 + p} ${y(18)}L${82 + p} ${y(21)}`, '#16120f', 2);
    line(g, `M79 ${y(3)}L88 ${y(12)}L98 ${y(14 + p * 0.3)}`, '#16120f', 1.5);
  }
  const body = 'M14 30C16 17 32 14 48 15C60 16 68 19 72 22L72 38C68 41 60 44 48 45C32 46 16 43 14 30Z';
  fill(g, body, rad(g, 42, 30, 34, ['#f0502e', '#d4321c', '#96180e']));
  // schwarze Flügelspitze hinten
  fill(g, 'M14 30C15 22 20 18 28 18C24 24 24 36 28 42C20 42 15 38 14 30Z', '#17120f');
  // zwei runde Flecken und das Schildchen
  ell(g, 38, 21.5, 4.6, 4.2, '#17120f');
  ell(g, 38, 38.5, 4.6, 4.2, '#17120f');
  fill(g, 'M61 22L45 30L61 38Z', '#17120f');
  line(g, 'M45 30L22 30', 'rgba(20,10,5,0.75)', 0.9);
  // Halsschild: rot mit schwarzem Fleck
  fill(g, 'M60 20C68 18 76 22 76 30C76 38 68 42 60 40Z', '#d4321c');
  fill(g, 'M64 23.5C69 23 72 25 72 30C72 35 69 37 64 36.5Z', '#17120f');
  ell(g, 79, 30, 5.5, 5.8, '#17120f');
  ell(g, 80, 25, 1.7, 1.5, '#3b2a22');
  ell(g, 80, 35, 1.7, 1.5, '#3b2a22');
  line(g, 'M24 20Q40 15 58 19', 'rgba(255,200,170,0.45)', 1.4);
}
