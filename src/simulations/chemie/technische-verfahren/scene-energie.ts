import { drawCard, roundRect, text, textCard, tx, withAlpha, type Row, type V } from './common';
import { COAL_HEATING_VALUE, type EnergyResult } from './model';

export interface EnergieState {
  res: EnergyResult;
  /** Wandverlust (Anteil) und Rückgewinnung (Anteil) laut Reglern */
  recovery: number;
}

function band(g: CanvasRenderingContext2D, color: string, w: number, pts: number[]): void {
  g.save();
  g.strokeStyle = color;
  g.lineWidth = Math.max(3, w);
  g.lineCap = 'butt';
  g.lineJoin = 'round';
  g.beginPath();
  g.moveTo(pts[0]!, pts[1]!);
  for (let i = 2; i + 5 < pts.length + 0; i += 6) g.bezierCurveTo(pts[i]!, pts[i + 1]!, pts[i + 2]!, pts[i + 3]!, pts[i + 4]!, pts[i + 5]!);
  g.stroke();
  g.restore();
}

function flame(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string): void {
  g.save();
  g.beginPath();
  g.moveTo(x, y - h);
  g.bezierCurveTo(x + w * 0.6, y - h * 0.45, x + w * 0.55, y, x, y);
  g.bezierCurveTo(x - w * 0.55, y, x - w * 0.6, y - h * 0.45, x, y - h);
  g.fillStyle = color;
  g.fill();
  g.restore();
}

/** Sankey-Bild des Ofens in der Fläche (x, y, w, h) */
function sankey(v: V, s: EnergieState, x: number, y: number, w: number, h: number): void {
  const g = v.g;
  const t = v.th;
  const res = s.res;
  const hid = v.hid;
  const cUse = t.series[2]!;
  const cWall = t.series[3]!;
  const cExh = t.series[1]!;
  const cFuel = t.series[4]!;
  const cRec = t.series[5]!;
  const narrow = v.W < 600;
  const total = res.input + res.recovered;
  const scale = hid ? 0 : Math.min(h * 0.5, 230) / 8.2;
  const hFuel = hid ? 22 : res.input * scale;
  const hRec = hid ? 0 : res.recovered * scale;
  const hUse = hid ? 22 : res.useful * scale;
  const hWall = hid ? 12 : res.wall * scale;
  const hExh = hid ? 22 : res.exhaust * scale;
  const hAll = hid ? 66 : total * scale;
  const boxL = x + w * 0.27;
  const boxR = boxL + w * 0.15;
  const xEnd = x + w * (narrow ? 0.56 : 0.62);
  const yc = y + h * (narrow ? 0.4 : 0.38);
  const yTop = yc - hAll / 2;

  // Bänder links
  const yFuel = yTop + hFuel / 2;
  band(g, withAlpha(cFuel, 0.6), hFuel, [x + 4, yFuel, x + 4, yFuel, boxL, yFuel, boxL, yFuel]);
  // rechts: Nutzen, Wand, Abgas, Rückgewinnung (von oben nach unten)
  const yUse = yTop + hUse / 2;
  const yWall = yTop + hUse + hWall / 2;
  const yExh = yTop + hUse + hWall + hExh / 2;
  const yRec = yTop + hUse + hWall + hExh + hRec / 2;
  const gap = narrow ? 40 : 46;
  const slot0 = Math.max(yUse, y + 22);
  const slot1 = Math.max(yWall, slot0 + gap);
  const slot2 = Math.max(yExh, slot1 + gap);
  const mid = (boxR + xEnd) / 2;
  const out: Array<[number, number, number, string]> = [
    [hUse, yUse, slot0, cUse],
    [hWall, yWall, slot1, cWall],
    [hExh, yExh, slot2, cExh],
  ];
  for (const [bh, y1, y2, col] of out) band(g, withAlpha(col, 0.6), bh, [boxR, y1, mid, y1, mid, y2, xEnd, y2]);

  // Rückgewinnung: Schleife unter dem Ofen zurück zum Eingang
  const yLoop = yTop + hAll + 22 + hRec / 2;
  if (hRec > 0.5) {
    const yIn = yTop + hFuel + hRec / 2;
    const rad = Math.min(hRec * 0.5 + 8, (yLoop - yRec) / 2, (yLoop - yIn) / 2);
    const xr = boxR + rad + 10;
    const xl = boxL - rad - 10;
    g.save();
    g.strokeStyle = withAlpha(cRec, 0.6);
    g.lineWidth = hRec;
    g.lineJoin = 'round';
    g.beginPath();
    g.moveTo(boxR, yRec);
    g.lineTo(xr - rad, yRec);
    g.arcTo(xr, yRec, xr, yRec + rad, rad);
    g.lineTo(xr, yLoop - rad);
    g.arcTo(xr, yLoop, xr - rad, yLoop, rad);
    g.lineTo(xl + rad, yLoop);
    g.arcTo(xl, yLoop, xl, yLoop - rad, rad);
    g.lineTo(xl, yIn + rad);
    g.arcTo(xl, yIn, xl + rad, yIn, rad);
    g.lineTo(boxL, yIn);
    g.stroke();
    g.restore();
  }
  // Ofen
  const bh = hAll + 20;
  const by = yTop - 10;
  g.save();
  const grad = g.createLinearGradient(boxL, by, boxL, by + bh);
  grad.addColorStop(0, withAlpha(cWall, t.dark ? 0.32 : 0.2));
  grad.addColorStop(1, withAlpha(cExh, t.dark ? 0.4 : 0.26));
  g.fillStyle = grad;
  g.strokeStyle = withAlpha(t.text, 0.55);
  g.lineWidth = 2.5;
  roundRect(g, boxL, by, boxR - boxL, bh, 10);
  g.fill();
  g.stroke();
  g.restore();
  flame(g, (boxL + boxR) / 2, by + bh - 8, 18, Math.min(40, bh * 0.4), withAlpha(cWall, 0.9));
  text(v, tx(v, 'Ofen', 'Kiln'), (boxL + boxR) / 2, by + 20, { size: 13, weight: 800, align: 'center' });

  // Beschriftungen
  const fx = x + 4;
  const lab = (name: string, value: string, lx: number, ly: number, col: string, align: CanvasTextAlign = 'left') => {
    text(v, name, lx, ly - 6, { size: 12, weight: 800, color: col, align });
    text(v, value, lx, ly + 9, { size: 12, weight: 500, align });
  };
  const share = (e: number) => `${v.fmt.num(e, 1)} MJ/kg · ${v.fmt.num((e / res.input) * 100, 0)} %`;
  const q = (s: string) => (hid ? '?' : s);
  const labX = xEnd + 10;
  lab(tx(v, 'Nutzenergie', 'Useful energy'), q(share(res.useful)), labX, slot0, cUse);
  lab(tx(v, 'Wandverlust', 'Wall loss'), q(share(res.wall)), labX, slot1, cWall);
  lab(tx(v, 'Abgas (verloren)', 'Exhaust (lost)'), q(share(res.exhaust)), labX, slot2, cExh);
  lab(tx(v, 'zugeführt (Brennstoff)', 'supplied (fuel)'), q(`${v.fmt.num(res.input, 1)} MJ/kg`), fx, Math.max(y + 22, yTop - 22), cFuel);
  if (hRec > 0.5) {
    text(v, `${tx(v, 'zurückgewonnen', 'recovered')} ${q(`${v.fmt.num(res.recovered, 1)} MJ/kg`)}`, boxL + (boxR - boxL) / 2 - 20, Math.min(y + h - 6, yLoop + hRec / 2 + 18), { size: 12, weight: 800, color: cRec, align: 'center' });
  } else {
    text(v, tx(v, 'Nichts wird zurückgewonnen.', 'Nothing is recovered.'), x + 8, Math.min(y + h - 8, yLoop + 12), { size: 12, weight: 600, color: t.muted });
  }
}

export function drawEnergie(v: V, s: EnergieState): void {
  const t = v.th;
  const res = s.res;
  const narrow = v.W < 600;
  const M = 12;
  const q = (x: string) => (v.hid ? '?' : x);
  const rows: Row[] = [
    { t: `${tx(v, 'Wirkungsgrad', 'Efficiency')}: ${q(`${v.fmt.num(res.efficiency * 100, 0)} %`)}`, size: 15, weight: 800, color: t.series[2] },
    { t: tx(v, 'Wirkungsgrad = Nutzenergie ÷ zugeführte Energie.', 'Efficiency = useful energy ÷ energy supplied.'), size: 11, color: t.muted },
    { t: `${tx(v, 'Energie bleibt erhalten', 'Energy is conserved')}: ${q(`${v.fmt.num(res.input, 1)} = ${v.fmt.num(res.useful, 1)} + ${v.fmt.num(res.wall, 1)} + ${v.fmt.num(res.exhaust, 1)} MJ/kg`)}`, weight: 600, gap: 6 },
    { t: tx(v, 'zugeführt = Nutzenergie + Wandverlust + verlorene Abgaswärme', 'supplied = useful energy + wall loss + lost exhaust heat'), size: 11, color: t.muted },
    { t: `${tx(v, 'Brennstoff', 'Fuel')}: ${q(`${v.fmt.num(res.coalPerTon, 0)} kg ${tx(v, 'Steinkohle je Tonne Branntkalk', 'hard coal per tonne of quicklime')}`)}`, weight: 600, gap: 6 },
    { t: tx(v, `Heizwert Steinkohle etwa ${COAL_HEATING_VALUE} MJ/kg (Richtwert).`, `Heating value of hard coal about ${COAL_HEATING_VALUE} MJ/kg (typical value).`), size: 11, color: t.muted },
  ];
  if (s.recovery > 0) rows.push({ t: `${tx(v, 'Ersparnis durch Rückgewinnung', 'Saving from recovery')}: ${q(`${v.fmt.num(res.saving * 100, 0)} %`)}`, weight: 700, color: t.series[5], gap: 6 });
  rows.push({ t: narrow ? tx(v, 'Modell mit Richtwerten, keine Messwerte.', 'Model with typical values, not measurements.') : tx(v, 'Modell: Die Werte sind Richtwerte in der Größenordnung moderner Kalköfen, keine Messwerte. Die Reaktionswärme (3,2 MJ je kg) folgt aus den Bildungsenthalpien.', 'Model: the values are typical magnitudes of modern lime kilns, not measurements. The reaction heat (3.2 MJ per kg) follows from the enthalpies of formation.'), size: 11, color: t.muted, gap: 6 });
  const title = tx(v, 'Bilanz je kg Branntkalk', 'Balance per kg of quicklime');
  const photo = { key: 'kalkofen', h: narrow ? 84 : 110, caption: tx(v, 'Kalkschachtofen (Beispiel)', 'Lime shaft kiln (example)') };
  if (narrow) {
    const sh = Math.min(v.H * 0.54, 370);
    drawCard(v.g, { x: M, y: M, w: v.W - 2 * M, h: sh }, t, t.series[3]);
    sankey(v, s, M + 4, M + 6, v.W - 2 * M - 8, sh - 12);
    // Foto nur, wenn die Karte damit noch in die Zeichenfläche passt
    const ok = M + sh + 10 + textCard(v, M, M + sh + 10, v.W - 2 * M, title, rows, t.series[2], false, photo) <= v.H;
    textCard(v, M, M + sh + 10, v.W - 2 * M, title, rows, t.series[2], true, ok ? photo : undefined);
  } else {
    const sw = Math.floor((v.W - 3 * M) * 0.64);
    drawCard(v.g, { x: M, y: M, w: sw, h: v.H - 2 * M }, t, t.series[3]);
    sankey(v, s, M + 6, M + 10, sw - 12, v.H - 2 * M - 20);
    const ok = M + textCard(v, 2 * M + sw, M, v.W - 3 * M - sw, title, rows, t.series[2], false, photo) <= v.H;
    textCard(v, 2 * M + sw, M, v.W - 3 * M - sw, title, rows, t.series[2], true, ok ? photo : undefined);
  }
}
