/** Ansicht „Vergleich“: Planeten (berechnet gegen gemessen) und das Gewächshaus. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { celsius, PLANET_DATA, planetDifference, planetEquilibrium, PLANETS, type Planet } from './model';
import { airColor, arrow, box, chips, deg, heatColor, kel, landColor, legend, line, myth, packets, paragraph, sunColor, table, text, title, type View } from './common';
import { drawTile, photos, picture, type ImageKey } from './tiles';

export type Topic = 'planeten' | 'haus';

export interface CompareState {
  topic: Topic;
  planet: Planet;
  open: boolean;
  hidden: boolean;
}

export const PLANET_PHOTO: Record<Planet, ImageKey> = { venus: 'venus', earth: 'erde', mars: 'mars', moon: 'mond' };

export function compareMessage(v: Pick<View, 'tr' | 'fmt'>, s: CompareState): string {
  if (s.topic === 'haus') return v.tr(s.open ? 'hMsgOpen' : 'hMsgClosed');
  if (s.hidden) return v.tr('pVeiled', { p: v.tr(`p_${s.planet}`) });
  return v.tr('pMsg', {
    p: v.tr(`p_${s.planet}`),
    a: kel(v, planetEquilibrium(s.planet), 0),
    b: kel(v, PLANET_DATA[s.planet].measuredK, 0),
    d: v.fmt.signed(planetDifference(s.planet), 0),
  });
}

function cards(v: View, x: number, y: number, w: number, h: number, s: CompareState): void {
  const cw = (w - 18) / 4;
  PLANETS.forEach((p, i) => {
    const r: Rect = { x: x + i * (cw + 6), y, w: cw, h };
    const active = s.planet === p;
    box(v, r, active ? { fill: withAlpha(airColor(v), v.th.dark ? 0.25 : 0.13), stroke: airColor(v), width: 2.2 } : {});
    picture(v, { x: r.x + 4, y: r.y + 4, w: r.w - 8, h: r.h - 26 }, PLANET_PHOTO[p]);
    line(v, v.tr(`p_${p}`), r.x + r.w / 2, r.y + r.h - 7, r.w - 6, { size: 13, weight: 700, align: 'center' });
    v.hit(`ort-${p}`, r, v.tr(`p_${p}`));
  });
}

/** Zwei Balken je Ort in Kelvin; die Zahlen stehen darüber. */
function bars(v: View, r: Rect, s: CompareState): void {
  const g = v.g;
  box(v, r);
  const top = r.y + 34;
  const bottom = r.y + r.h - 22;
  const max = 800;
  const cw = (r.w - 12) / 4;
  PLANETS.forEach((p, i) => {
    const mid = r.x + 6 + (i + 0.5) * cw;
    const bw = Math.min(30, cw * 0.32);
    const draw = (value: number, dx: number, color: string, dashed: boolean, hide: boolean) => {
      const h = hide ? 0 : ((bottom - top) * value) / max;
      g.save();
      if (h > 0) {
        g.fillStyle = withAlpha(color, dashed ? 0.35 : 0.85);
        g.fillRect(mid + dx - bw / 2, bottom - h, bw, h);
        if (dashed) {
          g.strokeStyle = color;
          g.lineWidth = 1.6;
          g.setLineDash([4, 3]);
          g.strokeRect(mid + dx - bw / 2, bottom - h, bw, h);
        }
      }
      g.restore();
      text(v, hide ? '?' : v.fmt.num(value, 0), mid + dx * 1.15, bottom - h - 5, { size: 12, weight: 700, align: 'center' });
    };
    draw(planetEquilibrium(p), -bw / 2 - 2, airColor(v), true, s.hidden);
    draw(PLANET_DATA[p].measuredK, bw / 2 + 2, heatColor(v), false, false);
    line(v, v.tr(`p_${p}`), mid, r.y + r.h - 6, cw - 4, { size: 12.5, weight: s.planet === p ? 800 : 500, align: 'center' });
  });
  line(v, v.tr('pUnit'), r.x + 8, r.y + 15, r.w - 16, { size: 12, color: v.th.muted });
}

export function planetRows(v: Pick<View, 'tr' | 'fmt'>, s: CompareState): string[][] {
  const d = PLANET_DATA[s.planet];
  const f = v.fmt;
  const q = s.hidden;
  const eq = planetEquilibrium(s.planet);
  return [
    [v.tr('pSun'), `${f.num(d.solar, 0)} W/m²`],
    [v.tr('pAlbedo'), f.num(d.albedo, 2)],
    [v.tr('pPressure'), `${f.num(d.pressure, d.pressure < 0.1 ? 3 : d.pressure < 10 ? 2 : 0)} bar`],
    [v.tr('pCo2'), d.pressure === 0 ? '–' : `${f.num(d.co2, d.co2 < 1 ? 3 : 1)} %`],
    [v.tr('pEq'), q ? '?' : `${kel(v, eq, 0)} = ${deg(v, eq, 0)}`],
    [v.tr(s.planet === 'moon' ? 'pMeasMoon' : 'pMeas'), `${kel(v, d.measuredK, 0)} = ${deg(v, d.measuredK, 0)}`],
    [v.tr('pDiff'), q ? '?' : `${f.signed(celsius(d.measuredK) - celsius(eq), 0)} K`],
  ];
}

const topicChips = (v: View, s: CompareState) => [
  { id: 'vt-planeten', label: v.tr('pTopic'), active: s.topic === 'planeten' },
  { id: 'vt-haus', label: v.tr('hTopic'), active: s.topic === 'haus' },
];

/** Glashaus mit geschlossenem oder offenem Dach; die warme Luft bleibt oder strömt weg. */
function house(v: View, r: Rect, open: boolean): void {
  const g = v.g;
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  g.fillStyle = withAlpha(airColor(v), 0.08);
  g.fillRect(r.x, r.y, r.w, r.h);
  const ground = r.y + r.h - 24;
  g.fillStyle = withAlpha(landColor(v), 0.4);
  g.fillRect(r.x, ground, r.w, 24);
  const left = r.x + r.w * 0.2;
  const right = r.x + r.w * 0.82;
  const eave = r.y + r.h * 0.42;
  const ridge = r.y + r.h * 0.2;
  const mid = (left + right) / 2;
  g.fillStyle = withAlpha(heatColor(v), open ? 0.06 : 0.17);
  g.beginPath();
  g.moveTo(left, ground);
  g.lineTo(left, eave);
  g.lineTo(mid, ridge);
  g.lineTo(right, eave);
  g.lineTo(right, ground);
  g.closePath();
  g.fill();
  g.strokeStyle = withAlpha(v.th.text, 0.75);
  g.lineWidth = 3;
  g.beginPath();
  g.moveTo(left, ground);
  g.lineTo(left, eave);
  if (open) {
    // Dachfenster hochgeklappt
    g.lineTo(left + (mid - left) * 0.6, eave - (eave - ridge) * 0.6);
    g.moveTo(mid, ridge);
  } else g.lineTo(mid, ridge);
  g.lineTo(right, eave);
  g.lineTo(right, ground);
  g.stroke();
  if (open) {
    g.beginPath();
    g.moveTo(left + (mid - left) * 0.6, eave - (eave - ridge) * 0.6);
    g.lineTo(left + (mid - left) * 0.6 - 14, ridge - 24);
    g.stroke();
  }
  g.restore();
  // Sonnenlicht durch das Glas
  const sx = r.x + r.w * 0.93;
  arrow(v, sx, r.y + 10, mid + (right - mid) * 0.35, ground - 4, { color: sunColor(v), width: 5 });
  packets(v, sx, r.y + 10, mid + (right - mid) * 0.35, ground - 12, 3, sunColor(v));
  const span = right - left;
  const top = eave + 14;
  if (open) {
    const gap = left + (mid - left) * 0.8;
    const out = eave - (eave - ridge) * 0.8;
    arrow(v, left + span * 0.34, ground - 14, gap, out + 14, { color: heatColor(v), width: 4, wavy: true });
    arrow(v, gap, out + 6, gap - 18, r.y + 8, { color: heatColor(v), width: 4, wavy: true });
    packets(v, left + span * 0.34, ground - 14, gap, out + 14, 3, heatColor(v));
    packets(v, gap, out + 6, gap - 18, r.y + 16, 2, heatColor(v), 0.4);
  } else {
    // Kreislauf der warmen Luft unter dem Dach
    const a = left + span * 0.2;
    const b = left + span * 0.62;
    arrow(v, a, ground - 14, a, top, { color: heatColor(v), width: 4 });
    arrow(v, a, top, b, top, { color: heatColor(v), width: 4 });
    arrow(v, b, top, b, ground - 14, { color: heatColor(v), width: 4 });
    arrow(v, b, ground - 14, a, ground - 14, { color: heatColor(v), width: 4 });
    packets(v, a, ground - 14, a, top, 2, heatColor(v));
    packets(v, a, top, b, top, 2, heatColor(v), 0.25);
    packets(v, b, top, b, ground - 14, 2, heatColor(v), 0.5);
    packets(v, b, ground - 14, a, ground - 14, 2, heatColor(v), 0.75);
  }
}

const houseRows = (v: View, open: boolean): string[][] => [
  [v.tr('hLight'), v.tr('hThrough'), v.tr('hThrough')],
  [v.tr('hHeld'), v.tr(open ? 'hNothing' : 'hGlass'), v.tr('hGas')],
  [v.tr('hUp'), v.tr(open ? 'hEscapes' : 'hBlocked'), v.tr('hFree')],
];

export function drawCompare(v: View, r: Rect, s: CompareState): void {
  const x = 10;
  const w = r.w - 20;
  const bottom = r.h - 6;
  title(v, v.tr(s.topic === 'haus' ? 'hTitle' : 'pTitle'), r.w);
  let y = 30;
  y += chips(v, x, y, w, topicChips(v, s), 2, 32) + 8;
  const barKey = [
    { label: v.tr('pEqShort'), color: airColor(v), dashed: true },
    { label: v.tr('pMeasShort'), color: heatColor(v) },
  ];
  if (s.topic === 'planeten') {
    if (!v.compact) {
      cards(v, x, y, w, 100, s);
      y += 108;
      const lw = Math.round(w * 0.55);
      const rx = x + lw + 12;
      const rw = w - lw - 12;
      bars(v, { x, y, w: lw, h: 180 }, s);
      table(v, rx, y, rw, [], planetRows(v, s), { widths: [1, 1], rowH: 24 });
      y += 186;
      legend(v, x, y, lw, barKey);
      y += 24;
      y += paragraph(v, v.tr(s.hidden ? 'pnOpen' : `pn_${s.planet}`), x, y, w, { size: 13.5 }) + 6;
      y += myth(v, x, y, w, v.tr('mPlanet')) + 8;
      photos(v, x, y, w, bottom, [{ key: 'satellit', caption: 'cSatellite' }, { key: 'sonne', caption: 'cSun' }, { key: 'thermometer', caption: 'cThermo' }], 110);
    } else {
      cards(v, x, y, w, 76, s);
      y += 82;
      bars(v, { x, y, w, h: 150 }, s);
      y += 154;
      y += legend(v, x, y, w, barKey) + 4;
      y += table(v, x, y, w, [], planetRows(v, s), { widths: [1, 1.1], rowH: 19 }) + 6;
      y += paragraph(v, v.tr(s.hidden ? 'pnOpen' : `pn_${s.planet}`), x, y, w, { size: 12 }) + 4;
      if (bottom - y >= 60) myth(v, x, y, w, v.tr('mPlanetShort'));
    }
    return;
  }
  const roofChips = [
    { id: 'dach-0', label: v.tr('hClosed'), active: !s.open },
    { id: 'dach-1', label: v.tr('hOpen'), active: s.open },
  ];
  const head = ['', v.tr('hHouse'), v.tr('hAir')];
  if (!v.compact) {
    const lw = Math.round(w * 0.6);
    const rx = x + lw + 12;
    const rw = w - lw - 12;
    house(v, { x, y, w: lw, h: 230 }, s.open);
    drawTile(v, { x: rx, y, w: rw, h: 150 }, 'gewaechshaus', v.tr('cHouse'));
    chips(v, rx, y + 158, rw, roofChips, 1, 32);
    y += 238;
    y += legend(v, x, y, w, [{ label: v.tr('lSun'), color: sunColor(v) }, { label: v.tr('hWarmAir'), color: heatColor(v) }]) + 6;
    y += table(v, x, y, w, head, houseRows(v, s.open), { widths: [1, 1.4, 1.4], rowH: 24 }) + 8;
    y += myth(v, x, y, w, v.tr('mHaus')) + 8;
    photos(v, x, y, w, bottom, [{ key: 'auto', caption: 'cCar' }, { key: 'topf', caption: 'cPot' }, { key: 'thermoskanne', caption: 'cFlask' }, { key: 'fenster', caption: 'cWindow' }], 110);
  } else {
    house(v, { x, y, w, h: 180 }, s.open);
    y += 186;
    y += chips(v, x, y, w, roofChips, 2, 32) + 6;
    y += table(v, x, y, w, head, houseRows(v, s.open), { widths: [1, 1.2, 1.2], rowH: 21 }) + 6;
    y += myth(v, x, y, w, v.tr('mHaus')) + 6;
    if (bottom - y > 60) {
      drawTile(v, { x, y, w: w / 2 - 4, h: bottom - y }, 'gewaechshaus');
      drawTile(v, { x: x + w / 2 + 4, y, w: w / 2 - 4, h: bottom - y }, 'auto');
    }
  }
}
