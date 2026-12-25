/** Ansicht „Kraftwerk“: Aufbau eines Druckwasserreaktors und Vergleich Uran und Kohle. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, chips, columns, dot, line, mainColor, note, okColor, paragraph, say, segment, table, text, title, warnColor, type View } from './common';
import { CO2_PER_KG_COAL, coalEquivalent, householdYears, plantPower, PWR, uraniumHeat, uraniumPerDay } from './model';
import { drawTile, photoGrid, type ImageKey } from './tiles';

export type PartId = 'kern' | 'stab' | 'primaer' | 'erzeuger' | 'sekundaer' | 'turbine' | 'kuehl' | 'huelle';
export const PARTS: readonly PartId[] = ['kern', 'stab', 'primaer', 'erzeuger', 'sekundaer', 'turbine', 'kuehl', 'huelle'];

export interface PlantState {
  kw: 'uran' | 'aufbau';
  /** Uran-235 in Gramm */
  g: number;
  running: boolean;
  part: PartId;
  /** Zeit für die fließenden Punkte (s). */
  t: number;
}

interface PartInfo {
  name: readonly [string, string];
  text: readonly [string, string];
  photo: ImageKey;
}

export const PART_INFO: Record<PartId, PartInfo> = {
  kern: {
    name: ['Reaktorkern', 'reactor core'],
    text: [
      'Hunderte Brennelemente mit Brennstäben aus Uranoxid-Tabletten. Hier läuft die Kettenreaktion und erwärmt das Wasser.',
      'Hundreds of fuel assemblies with rods of uranium oxide pellets. The chain reaction runs here and heats the water.',
    ],
    photo: 'brennelement',
  },
  stab: {
    name: ['Steuerstäbe', 'control rods'],
    text: [
      'Sie schlucken Neutronen. Weiter eingefahren sinkt k, herausgezogen steigt k. Beim Abschalten fallen alle Stäbe in den Kern.',
      'They absorb neutrons. Pushed in, k falls; pulled out, k rises. For shutdown all rods drop into the core.',
    ],
    photo: 'steuerstaebe',
  },
  primaer: {
    name: ['Primärkreis', 'primary circuit'],
    text: [
      `Wasser unter etwa ${PWR.primaryBar}\u00a0bar (kocht dabei nicht) fließt von rund ${PWR.inC}\u00a0°C auf ${PWR.outC}\u00a0°C durch den Kern. Es ist zugleich Kühlmittel und Moderator.`,
      `Water at about ${PWR.primaryBar}\u00a0bar (it does not boil) flows through the core from about ${PWR.inC}\u00a0°C to ${PWR.outC}\u00a0°C. It is coolant and moderator at once.`,
    ],
    photo: 'pumpe',
  },
  erzeuger: {
    name: ['Dampferzeuger', 'steam generator'],
    text: [
      'Die Wärme geht durch Rohrwände in den zweiten Kreis; das Wasser beider Kreise vermischt sich nicht.',
      'Heat passes through tube walls into the second circuit; the water of the two circuits does not mix.',
    ],
    photo: 'steamGen',
  },
  sekundaer: {
    name: ['Sekundärkreis', 'secondary circuit'],
    text: [
      `Hier siedet das Wasser bei etwa ${PWR.secondaryBar}\u00a0bar zu Dampf, der zur Turbine strömt und danach wieder kondensiert.`,
      `Here the water boils at about ${PWR.secondaryBar}\u00a0bar to steam, which flows to the turbine and then condenses again.`,
    ],
    photo: 'kondensator',
  },
  turbine: {
    name: ['Turbine und Generator', 'turbine and generator'],
    text: [
      'Der Dampf dreht die Turbine, der Generator erzeugt Strom wie im Kohlekraftwerk. Etwa ein Drittel der Wärme wird zu Strom.',
      'Steam spins the turbine, the generator makes electricity as in a coal plant. About one third of the heat becomes electricity.',
    ],
    photo: 'turbine',
  },
  kuehl: {
    name: ['Kühlkreis', 'cooling circuit'],
    text: [
      'Ein dritter Kreis nimmt die Restwärme auf und gibt sie an Fluss oder Kühlturm ab. Die Schwade ist Wasserdampf, der nichts aus dem Reaktor berührt hat.',
      'A third circuit takes up the remaining heat and gives it to a river or cooling tower. The plume is water vapour that has touched nothing from the reactor.',
    ],
    photo: 'kuehlturm',
  },
  huelle: {
    name: ['Sicherheitshülle', 'containment'],
    text: [
      'Stahl und dicker Beton um Reaktor und Primärkreis halten bei Störungen radioaktive Stoffe zurück.',
      'Steel and thick concrete around the reactor and primary circuit hold back radioactive substances in case of a fault.',
    ],
    photo: 'huelle',
  },
};

/* ---------------- Schema ---------------- */

/** Punkte, die entlang eines Rechtecks umlaufen (Strömung im Kreislauf). */
function loop(v: View, r: Rect, col: string, t: number, active: boolean, moving: boolean): void {
  const g = v.g;
  g.save();
  g.strokeStyle = col;
  g.lineWidth = active ? 6 : 3;
  g.strokeRect(r.x, r.y, r.w, r.h);
  g.restore();
  if (!moving) return;
  const per = 2 * (r.w + r.h);
  for (let i = 0; i < 6; i++) {
    let d = ((i / 6 + t * 0.12) % 1) * per;
    let x = r.x;
    let y = r.y;
    if (d < r.w) x += d;
    else if ((d -= r.w) < r.h) {
      x += r.w;
      y += d;
    } else if ((d -= r.h) < r.w) {
      x += r.w - d;
      y += r.h;
    } else y += r.h - (d - r.w);
    dot(v, x, y, 3.5, col);
  }
}

function scheme(v: View, r: Rect, s: PlantState): void {
  const th = v.th;
  const g = v.g;
  card(v, r);
  const X = (f: number) => r.x + f * r.w;
  const Y = (f: number) => r.y + f * r.h;
  const R = (x: number, y: number, w: number, h: number): Rect => ({ x: X(x), y: Y(y), w: w * r.w, h: h * r.h });
  const is = (p: PartId) => s.part === p;
  const lang = v.lang === 'de' ? 0 : 1;
  // Sicherheitshülle
  g.save();
  g.strokeStyle = is('huelle') ? warnColor(v) : th.muted;
  g.lineWidth = is('huelle') ? 7 : 4;
  roundRect(g, X(0.03), Y(0.1), r.w * 0.45, r.h * 0.78, 30);
  g.stroke();
  g.restore();
  loop(v, R(0.14, 0.42, 0.24, 0.32), badColor(v), s.t, is('primaer'), true);
  loop(v, R(0.42, 0.3, 0.3, 0.4), mainColor(v), s.t, is('sekundaer'), s.running);
  loop(v, R(0.78, 0.48, 0.17, 0.34), okColor(v), s.t, is('kuehl'), true);
  // Reaktordruckbehälter mit Kern und Stäben
  const rv = R(0.07, 0.34, 0.14, 0.48);
  box(v, rv, { fill: th.bg, stroke: th.text, width: 2 });
  const core = { x: rv.x + 4, y: rv.y + rv.h * 0.48, w: rv.w - 8, h: rv.h * 0.4 };
  g.fillStyle = withAlpha(warnColor(v), s.running ? (is('kern') ? 0.85 : 0.55) : 0.2);
  g.fillRect(core.x, core.y, core.w, core.h);
  const depth = s.running ? 0.25 : 1;
  const n = 4;
  for (let i = 0; i < n; i++) {
    const x = core.x + ((i + 0.5) * core.w) / n;
    const top = rv.y - rv.h * 0.14;
    const bottom = core.y + core.h * depth;
    g.fillStyle = is('stab') ? badColor(v) : th.muted;
    g.fillRect(x - 2, top, 4, bottom - top);
  }
  // Dampferzeuger
  const sg = R(0.33, 0.24, 0.12, 0.48);
  box(v, sg, { fill: th.bg, stroke: is('erzeuger') ? warnColor(v) : th.text, width: is('erzeuger') ? 4 : 2 });
  for (let i = 1; i < 4; i++) segment(v, sg.x + (i * sg.w) / 4, sg.y + sg.h * 0.35, sg.x + (i * sg.w) / 4, sg.y + sg.h - 6, badColor(v), 2);
  // Turbine und Generator
  const tb = R(0.57, 0.19, 0.12, 0.22);
  g.save();
  g.fillStyle = th.bg;
  g.strokeStyle = is('turbine') ? warnColor(v) : th.text;
  g.lineWidth = is('turbine') ? 4 : 2;
  g.beginPath();
  g.moveTo(tb.x, tb.y + tb.h * 0.3);
  g.lineTo(tb.x + tb.w, tb.y);
  g.lineTo(tb.x + tb.w, tb.y + tb.h);
  g.lineTo(tb.x, tb.y + tb.h * 0.7);
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
  const gen = R(0.73, 0.22, 0.1, 0.16);
  box(v, gen, { fill: th.bg, stroke: th.text, width: 2 });
  text(v, 'G', gen.x + gen.w / 2, gen.y + gen.h / 2, { size: 14, weight: 800, align: 'center', base: 'middle' });
  segment(v, tb.x + tb.w, tb.y + tb.h / 2, gen.x, gen.y + gen.h / 2, th.text, 3);
  segment(v, gen.x + gen.w, gen.y + gen.h / 2, X(0.93), gen.y + gen.h / 2, warnColor(v), 3, 9);
  // Kondensator und Kühlturm
  const cond = R(0.67, 0.56, 0.14, 0.18);
  box(v, cond, { fill: th.bg, stroke: th.text, width: 2 });
  for (let i = 1; i < 4; i++) segment(v, cond.x + 4, cond.y + (i * cond.h) / 4, cond.x + cond.w - 4, cond.y + (i * cond.h) / 4, okColor(v), 2);
  const tw = R(0.89, 0.55, 0.09, 0.36);
  g.save();
  g.beginPath();
  g.moveTo(tw.x, tw.y + tw.h);
  g.quadraticCurveTo(tw.x + tw.w * 0.3, tw.y + tw.h * 0.45, tw.x + tw.w * 0.18, tw.y);
  g.lineTo(tw.x + tw.w * 0.82, tw.y);
  g.quadraticCurveTo(tw.x + tw.w * 0.7, tw.y + tw.h * 0.45, tw.x + tw.w, tw.y + tw.h);
  g.closePath();
  g.fillStyle = th.bg;
  g.fill();
  g.strokeStyle = is('kuehl') ? warnColor(v) : th.text;
  g.lineWidth = is('kuehl') ? 4 : 2;
  g.stroke();
  g.restore();
  // Ziffern zum Antippen
  const spots: Record<PartId, [number, number]> = {
    kern: [0.11, 0.68],
    stab: [0.14, 0.24],
    primaer: [0.27, 0.74],
    erzeuger: [0.39, 0.31],
    sekundaer: [0.54, 0.7],
    turbine: [0.63, 0.3],
    kuehl: [0.86, 0.82],
    huelle: [0.25, 0.1],
  };
  PARTS.forEach((p, i) => {
    const [fx, fy] = spots[p];
    const x = X(fx);
    const y = Y(fy);
    const rad = Math.max(9, Math.min(13, r.w / 40));
    dot(v, x, y, rad, is(p) ? warnColor(v) : th.text);
    text(v, String(i + 1), x, y, { size: 12, weight: 800, color: th.bg, align: 'center', base: 'middle' });
    v.hit(`pt-${p}`, { x: x - 16, y: y - 16, w: 32, h: 32 }, `${i + 1}: ${PART_INFO[p].name[lang]}`);
  });
}

function drawBuild(v: View, r: Rect, s: PlantState): void {
  const lang = v.lang === 'de' ? 0 : 1;
  const { left, right, wide } = columns(v, r, 74, 0.6);
  const sh = wide ? Math.min(left.h * 0.68, left.w * 0.72) : Math.min(left.w * 0.68, 260);
  scheme(v, { x: left.x, y: left.y, w: left.w, h: sh }, s);
  let y = left.y + sh + 8;
  y +=
    chips(
      v,
      left.x,
      y,
      left.w,
      [
        { id: 'st-betrieb', label: say(v, 'Betrieb', 'running'), active: s.running },
        { id: 'st-aus', label: say(v, 'Abgeschaltet', 'shut down'), active: !s.running },
      ],
      2,
      32,
    ) + 8;
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let ry = wide ? right.y : y;
  const idx = PARTS.indexOf(s.part) + 1;
  const info = PART_INFO[s.part];
  text(v, `${idx} · ${info.name[lang]}`, x, ry + 15, { size: 15, weight: 700 });
  ry += 22;
  ry += paragraph(v, info.text[lang], x, ry, w, { size: 13 }) + 8;
  const p = plantPower(s.running);
  if (!v.hidden) {
    const mw = (z: number) => `${v.fmt.num(z, 0)}\u00a0MW`;
    ry += table(
      v,
      x,
      ry,
      w,
      [say(v, 'Leistung', 'power'), say(v, 'Wert', 'value')],
      [
        [say(v, 'Wärme aus dem Kern', 'heat from the core'), mw(p.heat)],
        [say(v, 'Strom', 'electricity'), mw(p.electric)],
        [say(v, 'an die Kühlung', 'to cooling'), mw(p.waste)],
      ],
      { widths: [1.6, 1] },
    ) + 8;
    ry += note(
      v,
      x,
      ry,
      w,
      s.running
        ? say(v, `Richtwerte eines großen Blocks. Dafür wird am Tag nur etwa ${v.fmt.num(uraniumPerDay(p.heat), 1)}\u00a0kg Uran-235 gespalten.`, `Typical values of a large unit. Only about ${v.fmt.num(uraniumPerDay(p.heat), 1)}\u00a0kg of uranium-235 are split per day.`)
        : say(v, 'Die Kettenreaktion steht, aber die Zerfälle heizen weiter (kurz danach rund 6\u00a0%). Der Kern muss weiter gekühlt werden.', 'The chain reaction has stopped, but decays keep heating (about 6\u00a0% shortly after). The core still needs cooling.'),
      s.running ? mainColor(v) : badColor(v),
    ) + 8;
  }
  const bottom = r.y + r.h - 8;
  const list: ImageKey[] = [info.photo, ...(['reactor', 'leitwarte', 'mast', 'generator'] as ImageKey[]).filter((k) => k !== info.photo)];
  photoGrid(v, x, ry, w, bottom, list.slice(0, 4), 170);
  if (wide) photoGrid(v, left.x, y, left.w, bottom, (['reactor', 'steamGen', 'turbine', 'generator'] as ImageKey[]).filter((k) => k !== info.photo), 130);
}

/* ---------------- Uran oder Kohle ---------------- */

export function energyText(v: Pick<View, 'fmt'>, J: number): string {
  const kWh = J / 3.6e6;
  if (kWh >= 1e6) return `${v.fmt.num(kWh / 1e6, 2)}\u00a0GWh`;
  if (kWh >= 1e3) return `${v.fmt.num(kWh / 1e3, 1)}\u00a0MWh`;
  return `${v.fmt.num(kWh, 0)}\u00a0kWh`;
}

export function massText(v: Pick<View, 'fmt'>, kg: number): string {
  return kg >= 1000 ? `${v.fmt.num(kg / 1000, kg >= 1e5 ? 0 : 1)}\u00a0t` : `${v.fmt.num(kg, kg < 10 ? 1 : 0)}\u00a0kg`;
}

/** Güterwagen mit 60 t; gibt an, wie viele Wagen ein gezeichnetes Symbol darstellt. */
export function wagons(kg: number, capacity: number): { per: number; count: number; total: number } {
  const total = kg / 60000;
  const per = Math.max(1, Math.ceil(total / Math.max(1, capacity)));
  return { total, per, count: Math.min(capacity, Math.ceil(total / per)) };
}

function drawCompare(v: View, r: Rect, s: PlantState): void {
  const th = v.th;
  const J = uraniumHeat(s.g);
  const coal = coalEquivalent(J);
  const { left, right, wide } = columns(v, r, 74, 0.55);
  const th1 = wide ? left.h * 0.55 : 270;
  const rc: Rect = { x: left.x, y: left.y, w: left.w, h: th1 };
  card(v, rc, warnColor(v));
  const pad = 12;
  const half = (rc.w - 3 * pad) / 2;
  line(v, `Uran: ${v.fmt.num(s.g, 0)}\u00a0g U-235`.replace('Uran', say(v, 'Uran', 'Uranium')), rc.x + pad, rc.y + 24, half, { size: 14, weight: 800, color: warnColor(v) });
  drawTile(v, { x: rc.x + pad, y: rc.y + 34, w: half, h: Math.min(120, rc.h * 0.42) }, 'pellets');
  const cx = rc.x + 2 * pad + half;
  line(v, `${say(v, 'Kohle', 'Coal')}: ${v.hidden ? '?' : massText(v, coal)}`, cx, rc.y + 24, half, { size: 14, weight: 800 });
  const wy = rc.y + 36;
  const ww = Math.max(30, Math.min(52, half / 4 - 4));
  const wh = ww * 0.5;
  const cols = Math.max(1, Math.floor((half + 4) / (ww + 4)));
  const rows = Math.max(1, Math.floor((rc.h - 92) / (wh + 8)));
  const w = wagons(coal, cols * rows);
  const img = v.image('wagon');
  for (let i = 0; i < (v.hidden ? 0 : w.count); i++) {
    const x = cx + (i % cols) * (ww + 4);
    const y = wy + Math.floor(i / cols) * (wh + 8);
    const frac = Math.min(1, Math.max(0.04, (w.total - i * w.per) / w.per));
    const paint = () => {
      if (img && img.naturalWidth > 0) v.g.drawImage(img, x, y, ww, (ww * img.naturalHeight) / img.naturalWidth);
      else {
        v.g.fillStyle = th.muted;
        v.g.fillRect(x + 2, y + wh * 0.3, ww - 4, wh * 0.45);
        for (const f of [0.25, 0.75]) dot(v, x + ww * f, y + wh * 0.85, 3, th.muted);
      }
    };
    v.g.save();
    v.g.globalAlpha = 0.25;
    paint();
    v.g.restore();
    v.g.save();
    v.g.beginPath();
    v.g.rect(x, y - 2, ww * frac, wh + 6);
    v.g.clip();
    paint();
    v.g.restore();
  }
  if (!v.hidden) {
    line(v, say(v, `1 Bild = ${w.per > 1 ? `${v.fmt.num(w.per, 0)} × ` : ''}60\u00a0t`, `1 picture = ${w.per > 1 ? `${v.fmt.num(w.per, 0)} × ` : ''}60\u00a0t`), cx, rc.y + rc.h - 30, half, { size: 12, color: th.muted });
    line(
      v,
      say(v, `Strom für etwa ${v.fmt.num(householdYears(J), householdYears(J) < 10 ? 1 : 0)}\u00a0Haushaltsjahre`, `electricity for about ${v.fmt.num(householdYears(J), householdYears(J) < 10 ? 1 : 0)}\u00a0household-years`),
      rc.x + pad,
      rc.y + rc.h - 10,
      rc.w - 2 * pad,
      { size: 13, weight: 700, color: okColor(v) },
    );
  }
  let y = rc.y + rc.h + 8;
  y +=
    chips(
      v,
      left.x,
      y,
      left.w,
      [1, 100, 1000, 4100].map((g) => ({ id: `g-${g}`, label: `${v.fmt.num(g, 0)}\u00a0g`, active: s.g === g })),
      4,
      32,
    ) + 8;
  const x = wide ? right.x : left.x;
  const rw = wide ? right.w : left.w;
  let ry = wide ? right.y : y;
  if (!v.hidden) {
    ry += table(
      v,
      x,
      ry,
      rw,
      [say(v, 'bei gleicher Wärme', 'for the same heat'), say(v, 'Uran', 'uranium'), say(v, 'Kohle', 'coal')],
      [
        [say(v, 'Masse', 'mass'), (s.g < 1000 ? `${v.fmt.num(s.g, 0)}\u00a0g` : massText(v, s.g / 1000)), massText(v, coal)],
        [say(v, 'Wärme', 'heat'), energyText(v, J), energyText(v, J)],
        [say(v, 'CO₂ beim Verbrennen', 'CO₂ on burning'), say(v, 'keines', 'none'), `≈ ${massText(v, coal * CO2_PER_KG_COAL)}`],
      ],
      { widths: [1.4, 1, 1] },
    ) + 8;
  }
  ry += note(
    v,
    x,
    ry,
    rw,
    say(
      v,
      'Uran liefert kein CO₂ beim Spalten, hinterlässt aber radioaktiven Abfall. Bergbau, Bau und Entsorgung verursachen bei beiden weitere Emissionen. Richtwerte: 29\u00a0MJ/kg Heizwert, 2,7\u00a0kg CO₂ je kg Kohle, 200\u00a0MeV je Spaltung.',
      'Uranium releases no CO₂ when split but leaves radioactive waste. Mining, construction and disposal cause further emissions for both. Typical values: heating value 29\u00a0MJ/kg, 2.7\u00a0kg CO₂ per kg of coal, 200\u00a0MeV per fission.',
    ),
  ) + 8;
  const bottom = r.y + r.h - 8;
  photoGrid(v, x, ry, rw, bottom, ['kohlekraftwerk', 'kuehlturm', 'haus', 'mast'], 170);
  if (wide) photoGrid(v, left.x, y, left.w, bottom, ['reactor', 'turbine', 'generator', 'uranerz'], 140);
}

export function drawPlant(v: View, r: Rect, s: PlantState): void {
  title(v, s.kw === 'aufbau' ? say(v, 'Aufbau eines Druckwasserreaktors', 'Layout of a pressurised water reactor') : say(v, 'Uran oder Kohle?', 'Uranium or coal?'), r.w);
  chips(
    v,
    r.x + 8,
    32,
    r.w - 16,
    [
      { id: 'kw-aufbau', label: say(v, 'Aufbau des Kraftwerks', 'plant layout'), active: s.kw === 'aufbau' },
      { id: 'kw-uran', label: say(v, 'Uran oder Kohle', 'uranium or coal'), active: s.kw === 'uran' },
    ],
    2,
    32,
  );
  if (s.kw === 'aufbau') drawBuild(v, r, s);
  else drawCompare(v, r, s);
}

