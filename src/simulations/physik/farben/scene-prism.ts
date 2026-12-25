/** Ansicht „Prisma und Filter“: Farbfächer, Filter, zweites Prisma (Newtons Versuch), Diagramm, Tabelle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { drawFilterPane, drawPrismGlass, drawScreenBoard, drawSlitLamp, drawSlitLampPhoto } from './art';
import { chart } from './chart';
import { areas, banner, bannerHeight, chips, fx, lightCss, say, table, text, type Message, type View } from './common';
import { deviationDeg, filterPasses, filterRgb, refractiveIndex, SPECTRAL_ROWS, wavelengthToRgb, type FilterId } from './model';
import { photos } from './tiles';

const DEG = Math.PI / 180;

export type SecondPrism = 'off' | 'red' | 'green' | 'blue';
export const SECOND_NM: Record<Exclude<SecondPrism, 'off'>, number> = { red: 660, green: 530, blue: 460 };

export const colorWord = (v: View, id: string): string =>
  ({
    red: say(v, 'Rot', 'red'),
    orange: say(v, 'Orange', 'orange'),
    yellow: say(v, 'Gelb', 'yellow'),
    green: say(v, 'Grün', 'green'),
    blue: say(v, 'Blau', 'blue'),
    violet: say(v, 'Violett', 'violet'),
    cyan: 'Cyan',
    magenta: 'Magenta',
  })[id] ?? id;

/** Dunkler Raum: Lampe mit Spalt, Prisma, Farbfächer, Schirm; wahlweise Filter oder zweites Prisma. */
function scene(v: View, r: Rect, filter: FilterId, zp: SecondPrism): void {
  const g = v.g;
  const th = v.th;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.fillStyle = '#0b0f19';
  g.fill();
  g.clip();
  const narrow = r.w < 500;
  const size = Math.min(r.h * 0.56, r.w * 0.24);
  const pcx = r.x + r.w * (zp === 'off' ? 0.34 : 0.24);
  const pcy = r.y + r.h * 0.46;
  const baseY = pcy + size * 0.29;
  const apex: [number, number] = [pcx, baseY - size * (477 / 560)];
  const left: [number, number] = [pcx - size / 2, baseY];
  const right: [number, number] = [pcx + size / 2, baseY];
  const t = 0.45;
  const P: [number, number] = [apex[0] + (left[0] - apex[0]) * t, apex[1] + (left[1] - apex[1]) * t];
  const Q: [number, number] = [apex[0] + (right[0] - apex[0]) * t, apex[1] + (right[1] - apex[1]) * t];
  const sx = r.x + r.w - (narrow ? 26 : 52);
  const mean = deviationDeg(550);
  // Einfallsrichtung so wählen, dass der Fächer mitten im Schirm ankommt
  const slope = Math.atan((Q[1] - (r.y + r.h * 0.68)) / (sx - Q[0])) / DEG;
  const thIn = Math.max(8, Math.min(32, slope + mean)) * DEG;
  const lampS = Math.max(20, Math.min(40, r.h * 0.13));
  const slit = v.image('slitlamp');
  const x0 = r.x + 8 + lampS * (slit ? 2.3 : 1.3);
  const src: [number, number] = [x0, P[1] + Math.tan(thIn) * (P[0] - x0)];
  g.strokeStyle = '#ffffff';
  g.lineWidth = 4;
  g.beginPath();
  g.moveTo(src[0] + lampS * 0.3, src[1] - Math.tan(thIn) * lampS * 0.3);
  g.lineTo(P[0], P[1]);
  g.stroke();
  if (slit) drawSlitLampPhoto(g, slit, src[0] + lampS * 0.28, src[1] - Math.tan(thIn) * lampS * 0.28, lampS, thIn, v.dpr);
  else drawSlitLamp(g, src[0], src[1], lampS, thIn);
  text(v, say(v, 'weißes Licht', 'white light'), r.x + 10, r.y + r.h - 10, { size: 12, weight: 600, color: '#e5e7eb' });
  drawPrismGlass(g, v.image('prism'), left[0], right[0], baseY);
  g.strokeStyle = 'rgba(255,255,255,0.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(P[0], P[1]);
  g.lineTo(Q[0], Q[1]);
  g.stroke();
  // Aufweitung der Farbtrennung zur Verdeutlichung
  const spread = 5;
  const dirOf = (l: number) => thIn - (mean + (deviationDeg(l) - mean) * spread) * DEG;
  const hitY = (ang: number, x: number) => Q[1] - Math.tan(ang) * (x - Q[0]);
  const sy0 = r.y + 26;
  const sy1 = r.y + r.h - 12;
  const ray = (x1: number, y1: number, x2: number, y2: number, col: string, w = 2.6) => {
    g.strokeStyle = col;
    g.lineWidth = w;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y2);
    g.stroke();
  };
  const hits: [number, string][] = [];
  const colorOf = (l: number) => {
    const [a, b, c] = wavelengthToRgb(l);
    return `rgb(${a},${b},${c})`;
  };
  if (zp === 'off') {
    const filterX = sx - (narrow ? 42 : 90);
    for (let l = 400; l <= 700; l += 5) {
      const ang = dirOf(l);
      const pass = filterPasses(filter, l);
      const endX = filter === 'none' || pass ? sx : filterX;
      ray(Q[0], Q[1], endX, hitY(ang, endX), colorOf(l));
      if (endX === sx) hits.push([hitY(ang, sx), colorOf(l)]);
    }
    if (filter !== 'none') {
      drawFilterPane(g, filterX, sy0 + 4, sy1 - 4, filterRgb(filter));
      text(v, say(v, 'Filter', 'filter'), filterX, r.y + 18, { size: 12, weight: 600, color: '#e5e7eb', align: 'center' });
    }
    // Rot liegt oben, Violett unten
    const lx = (filter === 'none' ? sx : filterX) - 8;
    text(v, say(v, 'Rot', 'red'), lx, hitY(dirOf(700), lx) - 8, { size: 12, weight: 700, color: '#fca5a5', align: 'right' });
    text(v, say(v, 'Violett', 'violet'), lx, hitY(dirOf(400), lx) + 18, { size: 12, weight: 700, color: '#c4b5fd', align: 'right' });
  } else {
    const lam = SECOND_NM[zp];
    const wallX = r.x + r.w * 0.55;
    const gapY = hitY(dirOf(lam), wallX);
    for (let l = 400; l <= 700; l += 5) ray(Q[0], Q[1], wallX, hitY(dirOf(l), wallX), colorOf(l), 2.2);
    g.fillStyle = '#4b5563';
    g.fillRect(wallX - 3, sy0, 7, Math.max(0, gapY - 4 - sy0));
    g.fillRect(wallX - 3, gapY + 4, 7, Math.max(0, sy1 - gapY - 4));
    text(v, say(v, 'Spalt', 'slit'), wallX, r.y + 18, { size: 12, weight: 600, color: '#e5e7eb', align: 'center' });
    // zweites Prisma: lenkt noch einmal ab, erzeugt aber keine neuen Farben
    const s2 = size * 0.55;
    const x2 = r.x + r.w * 0.7;
    const y2 = hitY(dirOf(lam), x2);
    const base2 = y2 + s2 * 0.42;
    ray(wallX, gapY, x2, y2, colorOf(lam), 3.2);
    drawPrismGlass(g, v.image('prism'), x2 - s2 / 2, x2 + s2 / 2, base2);
    const out = dirOf(lam) - 12 * DEG;
    const xOut = x2 + s2 * 0.2;
    ray(x2 - s2 * 0.15, y2, xOut, y2 + 3, colorOf(lam), 3);
    const yEnd = y2 + 3 - Math.tan(out) * (sx - xOut);
    ray(xOut, y2 + 3, sx, yEnd, colorOf(lam), 3.4);
    hits.push([yEnd, colorOf(lam)]);
  }
  drawScreenBoard(g, sx, sy0, sy1, narrow ? 10 : 12);
  for (const [y, col] of hits) {
    g.fillStyle = col;
    g.fillRect(sx + 1, Math.max(sy0 + 2, Math.min(sy1 - 8, y - 3)), narrow ? 8 : 10, 6);
  }
  text(v, say(v, 'Schirm', 'screen'), r.x + r.w - 8, r.y + 18, { size: 12, weight: 600, color: '#e5e7eb', align: 'right' });
  g.restore();
  g.strokeStyle = withAlpha(th.text, 0.2);
  g.lineWidth = 1;
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.stroke();
}

export function drawPrism(v: View, r: Rect, s: { filter: FilterId; zp: SecondPrism }): void {
  const { filter, zp } = s;
  const head = 34;
  chips(
    v,
    r.x + 8,
    r.y + 4,
    r.w - 16,
    [
      { id: 'zp-off', label: say(v, 'ein Prisma', 'one prism'), active: zp === 'off' },
      { id: 'zp-red', label: say(v, '2. Prisma: Rot', '2nd prism: red'), active: zp === 'red' },
      { id: 'zp-green', label: say(v, '2. Prisma: Grün', '2nd prism: green'), active: zp === 'green' },
      { id: 'zp-blue', label: say(v, '2. Prisma: Blau', '2nd prism: blue'), active: zp === 'blue' },
    ],
    30,
  );
  const A = areas(v, r, head, 'stack', v.compact ? { a: 0.26, b: 0.22, t: 0.23 } : { a: 0.4, b: 0.29, aw: 0.55 });
  scene(v, A.a, filter, zp);
  const filtered = filter !== 'none' && zp === 'off';
  const active = zp === 'off' ? -1 : SPECTRAL_ROWS.findIndex((x) => x.id === zp);
  if (filtered) {
    const c = chart(v, A.b, {
      title: say(v, 'Durchlass des Filters (Modell)', 'Transmission of the filter (model)'),
      x: [400, 700],
      y: [0, 110],
      xTicks: [400, 500, 600, 700],
      yTicks: [0, 50, 100],
      yUnit: ' %',
      xLabel: say(v, 'Wellenlänge λ in nm', 'wavelength λ in nm'),
      xShort: ' nm',
      spectrum: true,
    });
    if (!v.hidden) c.curve((l) => (filterPasses(filter, l) ? 100 : 0), v.th.text, 2.8);
  } else {
    const c = chart(v, A.b, {
      title: say(v, 'Ablenkung δ durch das Prisma', 'Deflection δ by the prism'),
      x: [400, 700],
      y: [37, 41],
      xTicks: [400, 500, 600, 700],
      yTicks: [37, 38, 39, 40, 41],
      yUnit: '°',
      xLabel: say(v, 'Wellenlänge λ in nm', 'wavelength λ in nm'),
      xShort: ' nm',
      spectrum: true,
    });
    if (!v.hidden) {
      c.curve((l) => deviationDeg(l), v.th.text, 2.4);
      SPECTRAL_ROWS.forEach((row, i) => {
        v.g.beginPath();
        v.g.arc(c.px(row.nm), c.py(deviationDeg(row.nm)), i === active ? 6 : 4, 0, Math.PI * 2);
        v.g.fillStyle = lightCss(row.nm);
        v.g.fill();
        v.g.strokeStyle = v.th.text;
        v.g.lineWidth = i === active ? 2.2 : 1;
        v.g.stroke();
      });
    }
  }
  const hide = (x: string) => (v.hidden ? '?' : x);
  table(v, A.t, {
    head: filtered
      ? [say(v, 'Farbe', 'Colour'), 'λ in nm', say(v, 'kommt durch', 'gets through')]
      : [say(v, 'Farbe', 'Colour'), 'λ in nm', say(v, 'Brechzahl n', 'index n'), say(v, 'Ablenkung δ', 'deflection δ')],
    rows: SPECTRAL_ROWS.map((row) =>
      filtered
        ? [colorWord(v, row.id), String(row.nm), hide(filterPasses(filter, row.nm) ? say(v, 'ja', 'yes') : say(v, 'nein', 'no'))]
        : [colorWord(v, row.id), String(row.nm), hide(fx(v, refractiveIndex(row.nm), 3)), hide(`${fx(v, deviationDeg(row.nm), 1)}°`)],
    ),
    colors: SPECTRAL_ROWS.map((row) => lightCss(row.nm)),
    widths: filtered ? [1.4, 0.8, 1.2] : [1.35, 0.8, 1.05, 1.15],
    active,
  });
  let msg: Message;
  if (zp !== 'off')
    msg = {
      tone: 'ok',
      short: say(v, `${colorWord(v, zp)} bleibt ${colorWord(v, zp)}: Das Glas färbt nichts, es lenkt nur ab (Newton).`, `${colorWord(v, zp)} stays ${colorWord(v, zp)}: the glass dyes nothing, it only deflects (Newton).`),
      text: say(
        v,
        `Newtons Versuch: ${colorWord(v, zp)} bleibt hinter dem zweiten Prisma ${colorWord(v, zp)}. Das Glas färbt nichts, es lenkt die Farben nur verschieden stark ab.`,
        `Newton’s experiment: ${colorWord(v, zp)} stays ${colorWord(v, zp)} behind the second prism. The glass does not dye anything, it only deflects colours differently.`,
      ),
    };
  else if (filtered)
    msg = {
      tone: 'info',
      short: say(v, 'Ein Filter fügt nichts hinzu, er nimmt Licht weg (ideales Modell).', 'A filter adds nothing, it removes light (ideal model).'),
      text: say(v, 'Ein Filter gibt keine Farbe dazu, er nimmt Teile des weißen Lichts weg. Hier als idealer Filter gerechnet: ganz oder gar nicht.', 'A filter does not add colour, it takes parts of the white light away. Modelled as an ideal filter: all or nothing.'),
    };
  else
    msg = {
      tone: 'info',
      short: say(v, 'Das Prisma färbt nichts: Die Farben stecken schon im weißen Licht.', 'The prism dyes nothing: the colours are already in white light.'),
      text: say(v, '„Das Prisma färbt das Licht“? Nein: Alle Farben stecken im weißen Licht. Rot wird am wenigsten abgelenkt, Violett am stärksten. Fächer gezeichnet aufgeweitet.', '“The prism dyes the light”? No: all colours are in the white light. Red is deflected least, violet most. The fan is drawn widened.'),
    };
  if (v.hidden) msg = { tone: 'info', text: say(v, 'Überlege zuerst: Welche Farben stecken im Licht, und was macht das Glas mit ihnen?', 'Think first: which colours are in the light, and what does the glass do with them?') };
  const h = bannerHeight(v, msg, A.foot.w);
  banner(v, A.foot.x, A.foot.y, A.foot.w, msg);
  photos(v, { x: A.foot.x, y: A.foot.y + h + 6, w: A.foot.w, h: A.foot.h - h - 6 }, ['prism', 'crystal', 'cd'], 150);
}
