/** Ansicht „Der Versuch“: Apparatur nach Miller und Urey mit Proben und Gegenproben. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, card, cardTitle, chip, fit, frame, label, loc, paragraph, split, wrap, type PanelView } from '../../../sim-core/bio';
import { TAU, atom, ball, paper, rnd, tag } from './draw';
import { aminoYield, GASES, parseSamples, type Gas, type Sample } from './model';
import { AMINO, GAS, GAS_LIST } from './names';

export interface MillerState {
  gas: Gas;
  spark: boolean;
  heat: boolean;
  t: number;
  samples: string;
}

const W = 420;
const H = 392;

/** Gasmolekül als kleines Kugelmodell */
function molecule(v: PanelView, kind: 'CH4' | 'NH3' | 'H2' | 'H2O' | 'CO2' | 'N2' | 'O2', x: number, y: number, a: number): void {
  const u = (dx: number, dy: number): [number, number] => [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a)];
  const at = (e: 'C' | 'H' | 'O' | 'N', dx: number, dy: number, r: number) => ball(v, ...u(dx, dy), r, atom(v, e));
  if (kind === 'CH4') {
    for (const [dx, dy] of [[-7, -4], [7, -4], [-5, 6]] as const) at('H', dx, dy, 3.6);
    at('C', 0, 0, 5.6);
    at('H', 4, 5, 3.6);
  } else if (kind === 'NH3') {
    for (const [dx, dy] of [[-6, 4], [6, 4], [0, -7]] as const) at('H', dx, dy, 3.6);
    at('N', 0, 0, 5.4);
  } else if (kind === 'H2O') {
    at('H', -6, 4, 3.6);
    at('H', 6, 4, 3.6);
    at('O', 0, 0, 5.4);
  } else if (kind === 'CO2') {
    at('O', -8.5, 0, 4.8);
    at('O', 8.5, 0, 4.8);
    at('C', 0, 0, 5.2);
  } else {
    const e = kind === 'H2' ? 'H' : kind === 'N2' ? 'N' : 'O';
    const r = kind === 'H2' ? 3.8 : 5;
    at(e, -r * 0.75, 0, r);
    at(e, r * 0.75, 0, r);
  }
}
const MIX: Record<Gas, readonly ('CH4' | 'NH3' | 'H2' | 'H2O' | 'CO2' | 'N2' | 'O2')[]> = {
  ur: ['CH4', 'NH3', 'H2', 'H2O', 'CH4', 'H2', 'NH3', 'H2O'],
  neutral: ['CO2', 'N2', 'H2O', 'CO2', 'N2', 'H2O', 'CO2', 'N2'],
  luft: ['N2', 'O2', 'H2O', 'N2', 'N2', 'O2', 'N2', 'H2O'],
};

/** Farbe der Probe: klar, rosa, rotbraun (Miller beobachtete die Verfärbung) */
const brew = (v: PanelView, y: number): string => {
  const base = mixColor(v.th.series[0]!, paper(v), 0.72);
  return y < 0.35 ? mixColor(base, '#e59a8c', Math.min(1, y / 0.35)) : mixColor('#e59a8c', '#8a3a1e', Math.min(1, (y - 0.35) / 0.6));
};

function apparatus(v: PanelView, m: Rect, s: MillerState): void {
  const g = v.g;
  const k = Math.min(m.w / W, m.h / H);
  const ox = m.x + (m.w - W * k) / 2;
  const oy = m.y + (m.h - H * k) / 2;
  const y = aminoYield(s.gas, s.spark, s.heat, s.t);
  const time = v.still ? 0.4 : v.time;
  const glass = withAlpha(v.th.dark ? '#b9cbe0' : '#54687f', 0.85);
  // im Aufgabenmodus verrät auch die Farbe nichts
  const liquid = v.hide ? mixColor(v.th.muted, paper(v), 0.55) : brew(v, y);
  g.save();
  g.translate(ox, oy);
  g.scale(k, k);
  g.lineCap = 'round';
  g.lineJoin = 'round';

  // Rohre: Wandung und Innenraum
  const pipe = (path: () => void, width = 16, fill?: string): void => {
    path();
    g.strokeStyle = glass;
    g.lineWidth = width + 4;
    g.stroke();
    path();
    g.strokeStyle = fill ?? (v.th.dark ? '#16202d' : '#eef5fb');
    g.lineWidth = width;
    g.stroke();
  };
  // Dampfrohr vom Kolben zur Kammer
  pipe(() => {
    g.beginPath();
    g.moveTo(82, 250);
    g.lineTo(82, 78);
    g.quadraticCurveTo(82, 60, 100, 60);
    g.lineTo(218, 60);
  });
  // Ableitung: Kühler, Falle, Rücklauf
  pipe(() => {
    g.beginPath();
    g.moveTo(292, 164);
    g.lineTo(292, 318);
    g.quadraticCurveTo(292, 346, 262, 346);
    g.lineTo(190, 346);
    g.quadraticCurveTo(168, 346, 168, 320);
    g.lineTo(168, 296);
    g.lineTo(130, 296);
  });
  // Flüssigkeit in der Falle
  g.strokeStyle = liquid;
  g.lineWidth = 12;
  g.beginPath();
  g.moveTo(292, 300);
  g.lineTo(292, 318);
  g.quadraticCurveTo(292, 346, 262, 346);
  g.lineTo(190, 346);
  g.quadraticCurveTo(168, 346, 168, 320);
  g.lineTo(168, 306);
  g.stroke();
  // Probehahn
  pipe(
    () => {
      g.beginPath();
      g.moveTo(292, 340);
      g.quadraticCurveTo(320, 352, 352, 346);
      g.lineTo(356, 358);
    },
    9,
    liquid,
  );
  g.fillStyle = v.th.series[3]!;
  roundRect(g, 318, 336, 10, 24, 4);
  g.fill();
  roundRect(g, 310, 332, 26, 8, 4);
  g.fill();
  // Probengläschen
  roundRect(g, 340, 360, 34, 30, 7);
  g.fillStyle = v.th.dark ? '#16202d' : '#f4f9fd';
  g.fill();
  g.strokeStyle = glass;
  g.lineWidth = 2;
  g.stroke();
  roundRect(g, 343, 372, 28, 15, 5);
  g.fillStyle = liquid;
  g.fill();

  // Kühlermantel
  roundRect(g, 268, 186, 48, 96, 16);
  g.fillStyle = withAlpha(v.th.series[0]!, 0.28);
  g.fill();
  g.strokeStyle = glass;
  g.lineWidth = 2;
  g.stroke();
  for (const [x1, y1, x2] of [[316, 266, 340], [316, 202, 340]] as const) {
    g.strokeStyle = glass;
    g.lineWidth = 9;
    g.beginPath();
    g.moveTo(x1, y1);
    g.lineTo(x2, y1);
    g.stroke();
  }
  g.strokeStyle = withAlpha(v.th.series[0]!, 0.9);
  g.lineWidth = 2;
  g.beginPath();
  for (let yy = 190; yy <= 278; yy += 4) g.lineTo(292 + Math.sin(yy * 0.24) * 13, yy);
  g.stroke();

  // Funkenkammer
  const cx = 292;
  const cy = 92;
  const R = 76;
  const air = g.createRadialGradient(cx - 24, cy - 30, 6, cx, cy, R);
  air.addColorStop(0, v.th.dark ? '#26364b' : '#ffffff');
  air.addColorStop(1, v.th.dark ? '#121c2a' : '#dcebf8');
  g.fillStyle = air;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.fill();
  MIX[s.gas].forEach((mol, i) => {
    const a = (i / 8) * TAU + 0.4;
    const move = s.heat ? time * 0.25 : 0;
    const rr = R * (0.6 + 0.16 * rnd(i));
    molecule(v, mol, cx + Math.cos(a + move * 0.4) * rr, cy + Math.sin(a + move * 0.4) * rr * 0.92, i * 1.3 + move);
  });
  // Elektroden
  for (const side of [-1, 1]) {
    g.strokeStyle = v.th.dark ? '#c5ced9' : '#6a7482';
    g.lineWidth = 6;
    g.beginPath();
    g.moveTo(cx + side * 86, cy - 44);
    g.lineTo(cx + side * 24, cy);
    g.stroke();
    ball(v, cx + side * 22, cy + 1, 5.5, v.th.dark ? '#aab4c2' : '#7b8594');
  }
  if (s.spark) {
    const flick = v.still ? 1 : 0.65 + 0.35 * Math.abs(Math.sin(time * 9));
    const glow = g.createRadialGradient(cx, cy, 2, cx, cy, 40);
    glow.addColorStop(0, withAlpha('#7df3ff', 0.65 * flick));
    glow.addColorStop(1, withAlpha('#7df3ff', 0));
    g.fillStyle = glow;
    g.fillRect(cx - 40, cy - 40, 80, 80);
    // Funkenkern zwischen den Elektroden (auch Ersatz ohne Foto)
    const core = (color: string, width: number): void => {
      g.strokeStyle = color;
      g.lineWidth = width;
      g.beginPath();
      [[-18, 0], [-11, -6], [-4, 4], [3, -5], [10, 5], [18, 0]].forEach(([dx, dy], i) => (i ? g.lineTo(cx + dx!, cy + 1 + dy!) : g.moveTo(cx + dx!, cy + 1 + dy!)));
      g.stroke();
    };
    g.save();
    g.globalAlpha = flick;
    core('#1593c4', 4.5);
    core('#e9fdff', 1.8);
    const img = v.image('blitz');
    if (img) {
      g.translate(cx, cy + 1);
      g.rotate(-Math.PI / 2);
      g.drawImage(img, img.width * 0.27, img.height * 0.03, img.width * 0.46, img.height * 0.94, -22, -23, 44, 46);
    }
    g.restore();
  }
  g.strokeStyle = glass;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(cx, cy, R, 0, TAU);
  g.stroke();
  g.strokeStyle = withAlpha('#ffffff', v.th.dark ? 0.2 : 0.9);
  g.lineWidth = 5;
  g.beginPath();
  g.arc(cx, cy, R - 9, Math.PI * 1.1, Math.PI * 1.35);
  g.stroke();

  // Siedekolben
  const fx = 82;
  const fy = 296;
  g.save();
  g.beginPath();
  g.arc(fx, fy, 52, 0, TAU);
  g.fillStyle = v.th.dark ? '#16202d' : '#f4f9fd';
  g.fill();
  g.clip();
  g.fillStyle = mixColor(v.th.series[0]!, paper(v), 0.55);
  g.fillRect(fx - 55, fy - 4, 110, 60);
  if (y > 0 && !v.hide) {
    g.fillStyle = withAlpha(liquid, 0.4);
    g.fillRect(fx - 55, fy - 4, 110, 60);
  }
  if (s.heat)
    for (let i = 0; i < 9; i++) {
      const p = (rnd(i) + time * (0.35 + 0.3 * rnd(i + 5))) % 1;
      g.strokeStyle = withAlpha('#ffffff', 0.95);
      g.lineWidth = 1.6;
      g.beginPath();
      g.arc(fx - 36 + 72 * rnd(i + 11), fy + 46 - p * 48, 2 + 3 * rnd(i + 2), 0, TAU);
      g.stroke();
    }
  g.restore();
  g.strokeStyle = glass;
  g.lineWidth = 2.5;
  g.beginPath();
  g.arc(fx, fy, 52, 0, TAU);
  g.stroke();
  // Heizung
  roundRect(g, fx - 40, 366, 80, 18, 6);
  g.fillStyle = v.th.dark ? '#46505f' : '#8b95a3';
  g.fill();
  if (s.heat)
    for (let i = -2; i <= 2; i++) {
      const h = 16 + 5 * Math.sin(time * 8 + i * 2);
      const flame = g.createLinearGradient(0, 366, 0, 366 - h);
      flame.addColorStop(0, '#3b7dff');
      flame.addColorStop(1, '#ffb02e');
      g.fillStyle = flame;
      g.beginPath();
      g.moveTo(fx + i * 13 - 6, 366);
      g.quadraticCurveTo(fx + i * 13 - 5, 366 - h * 0.6, fx + i * 13, 366 - h);
      g.quadraticCurveTo(fx + i * 13 + 5, 366 - h * 0.6, fx + i * 13 + 6, 366);
      g.fill();
    }
  // Dampf und Tropfen
  if (s.heat) {
    for (let i = 0; i < 5; i++) {
      const p = (time * 0.18 + i / 5) % 1;
      const [px, py] = p < 0.55 ? [82, 240 - (p / 0.55) * 180] : [82 + ((p - 0.55) / 0.45) * 130, 60];
      ball(v, px, py, 3.2, mixColor(v.th.series[0]!, '#ffffff', 0.5));
    }
    for (let i = 0; i < 4; i++) {
      const p = (time * 0.4 + i / 4) % 1;
      ball(v, 292, 172 + p * 128, 3.4, liquid);
    }
  }
  g.restore();

  const P = (x: number, yy: number): [number, number] => [ox + x * k, oy + yy * k];
  const put = (de: string, en: string, x: number, yy: number) => tag(v, T(v, de, en), ...P(x, yy), m);
  put('Funkenkammer', 'spark chamber', 292, 178);
  put('Wasserdampf', 'water vapour', 150, 38);
  put('Kühler', 'condenser', 224, 232);
  put('Wasser', 'water', 82, 316);
  put(s.heat ? 'Heizung an' : 'Heizung aus', s.heat ? 'heating on' : 'heating off', 82, 389);
  put('Probe', 'sample', 240, 376);
}

const dayText = (v: PanelView, t: number): string => T(v, `Tag ${v.fmt.num(t, 1)}`, `day ${v.fmt.num(t, 1)}`);
const sampleText = (v: PanelView, x: Sample): string => {
  const what = [loc(v, GAS[x.gas]), x.spark ? '' : T(v, 'ohne Funken', 'no spark'), x.heat ? '' : T(v, 'ohne Heizung', 'no heating')].filter(Boolean).join(', ');
  return `${dayText(v, x.t)}: ${what}`;
};
const percent = (v: PanelView, y: number): string => `${v.fmt.num(y * 100, 0)} %`;

export function drawMiller(v: PanelView, r: Rect, s: MillerState): void {
  const f = frame(r);
  const [p, q] = split(r, f, 0.55, 0.51);
  const g = v.g;
  card(v, p, v.th.series[0]);
  const y0 = cardTitle(v, p, T(v, 'Versuch nach Miller und Urey, 1953', 'The Miller–Urey experiment, 1953'), v.th.series[0], T(v, 'Miller-Urey-Versuch', 'Miller–Urey experiment'));
  const gases = loc(v, GAS_LIST[s.gas]);
  const gh = paragraph(v, `${T(v, 'Gase', 'Gases')}: ${gases}`, p.x + 14, y0 - 4, p.w - 28, { size: 12.5, color: v.th.muted, maxH: 34 });
  apparatus(v, { x: p.x + 8, y: y0 + gh - 2, w: p.w - 16, h: p.y + p.h - y0 - gh - 12 }, s);

  card(v, q);
  const y = aminoYield(s.gas, s.spark, s.heat, s.t);
  let top = q.y + 10;
  const x = q.x + 12;
  const w = q.w - 24;
  const bh = f.narrow ? 30 : 34;
  const gw = (w - 12) / 3;
  GASES.forEach((id, i) => {
    const z: Rect = { x: x + i * (gw + 6), y: top, w: gw, h: bh };
    const text = loc(v, GAS[id]);
    chip(v, z, text, s.gas === id, v.th.series[0]!, 13);
    v.hit(`gas-${id}`, z, text);
  });
  top += bh + 6;
  const hw = (w - 6) / 2;
  (
    [
      ['funke', s.spark, T(v, s.spark ? 'Funken an' : 'Funken aus', s.spark ? 'spark on' : 'spark off'), v.th.series[3]!],
      ['heiz', s.heat, T(v, s.heat ? 'Heizung an' : 'Heizung aus', s.heat ? 'heating on' : 'heating off'), v.th.series[1]!],
    ] as const
  ).forEach(([id, on, text, col], i) => {
    const z: Rect = { x: x + i * (hw + 6), y: top, w: hw, h: bh };
    chip(v, z, text, on, col, 13);
    v.hit(id, z, text);
  });
  top += bh + 10;

  const head = `${T(v, 'Aminosäuren', 'Amino acids')} (${dayText(v, s.t)}): ${v.hide ? '?' : percent(v, y)}`;
  label(v, head, x, top + 7, { size: fit(v, head, 15, w, 700), weight: 700 });
  top += 19;
  // Balken: Anteil am Endwert
  roundRect(g, x, top, w, 11, 5.5);
  g.fillStyle = withAlpha(v.th.text, 0.1);
  g.fill();
  if (!v.hide && y > 0) {
    roundRect(g, x, top, Math.max(6, w * y), 11, 5.5);
    g.fillStyle = brew(v, y);
    g.fill();
  }
  label(v, T(v, '100 % = Endwert mit Millers Gemisch (Modell)', '100 % = final value with Miller’s mixture (model)'), x, top + 21, { size: 11.5, color: v.th.muted });
  top += 32;
  const list = parseSamples(s.samples);
  const rows = Math.max(1, list.length);
  const protocolH = 20 + rows * 17;
  const noteH = q.y + q.h - 8 - protocolH - top;
  const names = AMINO.map((a) => loc(v, a)).join(', ');
  const note = v.hide
    ? T(v, 'Sage voraus, was die Probe enthält. Prüfe mit einer Gegenprobe.', 'Predict what the sample contains. Check with a control run.')
    : y <= 0
      ? s.gas === 'luft' && s.spark && s.heat
        ? T(v, 'Mit Sauerstoff entstehen keine Aminosäuren: Er reagiert mit den Stoffen. Eine Zelle sowieso nicht.', 'With oxygen no amino acids form: it reacts with the substances. And certainly no cell.')
        : T(v, 'Ohne Funken oder Heizung ist in der Probe nichts Neues: Gegenprobe.', 'Without spark or heating the sample holds nothing new: a control run.')
      : s.gas === 'neutral'
        ? T(v, 'Aus diesem Gemisch entsteht viel weniger. So ähnlich könnte die frühe Luft gewesen sein (umstritten). Keine Zelle!', 'This mixture yields much less. The early air may have been like this (disputed). No cell!')
        : T(v, `Miller nannte: ${names}. Neue Analysen seiner Proben fanden über 20. Eine Zelle entstand nicht.`, `Miller named: ${names}. New analyses of his samples found more than 20. No cell arose.`);
  if (noteH > 16) paragraph(v, note, x, top, w, { size: 13, maxH: noteH - 4 });
  const py = q.y + q.h - 8 - protocolH;
  g.strokeStyle = withAlpha(v.th.text, 0.14);
  g.lineWidth = 1;
  g.beginPath();
  g.moveTo(x, py);
  g.lineTo(x + w, py);
  g.stroke();
  label(v, T(v, 'Protokoll der Proben', 'Record of samples'), x, py + 12, { size: 12.5, weight: 700 });
  if (!list.length) label(v, T(v, 'Noch keine Probe gezogen.', 'No sample taken yet.'), x, py + 29, { size: 12.5, color: v.th.muted });
  list.forEach((e, i) => {
    const yy = py + 29 + i * 17;
    const val = aminoYield(e.gas, e.spark, e.heat, e.t);
    ball(v, x + 6, yy, 5.5, v.hide ? v.th.muted : brew(v, val));
    const text = wrap(v, sampleText(v, e), w - 62, 12)[0] ?? '';
    label(v, text === sampleText(v, e) ? text : `${text} …`, x + 16, yy + 0.5, { size: 12 });
    label(v, v.hide ? '?' : percent(v, val), x + w, yy + 0.5, { size: 12.5, weight: 700, align: 'right' });
  });
}
