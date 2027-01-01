/** Ansichten „Eingewanderte Arten“ und „Naturschutz planen“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { T, L, card, cardTitle, fit, frame, label, loc, paragraph, photo, split, type BiText, type PanelView } from '../../../sim-core/bio';
import { BUDGET, COST, cost, MEASURES, NEEDS, residents, TENS, type Measure } from './model';
import { creature, NAMES } from './species';

/* ---------- Eingeführte Arten ---------- */

export const CASES = ['kartoffel', 'sonnenblume', 'kamille', 'springkraut', 'waschbaer'] as const;
export type Case = (typeof CASES)[number];

interface Info {
  name: BiText;
  from: BiText;
  /** erreichte Stufe: 0 nur in Kultur, 1 verwildert gelegentlich, 2 eingebürgert, 3 invasiv */
  stage: 0 | 1 | 2 | 3;
  text: BiText;
}
export const INFO: Readonly<Record<Case, Info>> = {
  kartoffel: {
    name: L('Kartoffel', 'potato'),
    from: L('Südamerika, seit dem 16. Jahrhundert', 'South America, since the 16th century'),
    stage: 0,
    text: L('Sie wird angebaut, hält sich aber ohne Pflege nicht: Frost zerstört die Knollen.', 'It is grown as a crop but does not last without care: frost destroys the tubers.'),
  },
  sonnenblume: {
    name: L('Sonnenblume', 'sunflower'),
    from: L('Nordamerika, seit dem 16. Jahrhundert', 'North America, since the 16th century'),
    stage: 1,
    text: L('Aus Vogelfutter wächst sie manchmal am Wegrand. Dauerhafte wilde Bestände bildet sie hier kaum.', 'It sometimes grows from bird seed along paths. It rarely forms lasting wild populations here.'),
  },
  kamille: {
    name: L('Strahlenlose Kamille', 'pineappleweed'),
    from: L('Nordostasien und Nordamerika, seit dem 19. Jahrhundert', 'north-east Asia and North America, since the 19th century'),
    stage: 2,
    text: L('Sie wächst heute auf fast jedem Trampelpfad. Schäden für andere Arten sind nicht bekannt.', 'Today it grows on almost every trodden path. No harm to other species is known.'),
  },
  springkraut: {
    name: L('Drüsiges Springkraut', 'Himalayan balsam'),
    from: L('Himalaya, als Zierpflanze im 19. Jahrhundert', 'Himalayas, as an ornamental in the 19th century'),
    stage: 3,
    text: L('Es bildet an Bächen dichte Bestände und nimmt anderen Pflanzen das Licht. Es steht auf der EU-Liste invasiver Arten.', 'It forms dense stands along streams and takes the light from other plants. It is on the EU list of invasive species.'),
  },
  waschbaer: {
    name: L('Waschbär', 'raccoon'),
    from: L('Nordamerika, ausgesetzt und aus Pelzfarmen im 20. Jahrhundert', 'North America, released and escaped from fur farms in the 20th century'),
    stage: 3,
    text: L('Er frisst auch Eier, Jungvögel und Amphibien. Er steht auf der EU-Liste invasiver Arten; ein Tier allein kann nichts dafür.', 'It also eats eggs, young birds and amphibians. It is on the EU list of invasive species; a single animal is not to blame.'),
  },
};
const STAGES: readonly (readonly [BiText, BiText])[] = [
  [L('eingeführt', 'introduced'), L('Menschen bringen die Art mit', 'people bring the species along')],
  [L('wild gefunden', 'found in the wild'), L('einzelne Pflanzen oder Tiere leben frei', 'single plants or animals live in the wild')],
  [L('eingebürgert', 'established'), L('vermehrt sich dauerhaft ohne Hilfe', 'reproduces permanently without help')],
  [L('invasiv', 'invasive'), L('gefährdet andere Arten', 'threatens other species')],
];

/** Ersatzbild, bis Fotos da sind */
function newcomer(v: PanelView, c: Case, r: Rect): void {
  if (photo(v, c, r)) return;
  const g = v.g;
  const s = Math.min(r.w, r.h);
  const x = r.x + r.w / 2;
  const y = r.y + r.h / 2;
  const oval = (cx: number, cy: number, a: number, b: number, rot: number, col: string) => {
    g.beginPath();
    g.ellipse(x + cx * s, y + cy * s, a * s, b * s, rot, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
  };
  const stem = (pts: readonly number[], w = 0.03, col = '#5a9a48') => {
    g.beginPath();
    g.moveTo(x + pts[0]! * s, y + pts[1]! * s);
    g.quadraticCurveTo(x + pts[2]! * s, y + pts[3]! * s, x + pts[4]! * s, y + pts[5]! * s);
    g.strokeStyle = col;
    g.lineWidth = w * s;
    g.lineCap = 'round';
    g.stroke();
    g.lineCap = 'butt';
  };
  if (c === 'waschbaer') {
    oval(-0.27, -0.27, 0.11, 0.13, -0.5, '#6f6a66');
    oval(0.27, -0.27, 0.11, 0.13, 0.5, '#6f6a66');
    oval(-0.27, -0.26, 0.06, 0.08, -0.5, '#d9d2c8');
    oval(0.27, -0.26, 0.06, 0.08, 0.5, '#d9d2c8');
    oval(0, 0, 0.39, 0.34, 0, '#8d8782');
    oval(0, -0.1, 0.33, 0.12, 0, '#e9e4dc');
    oval(-0.19, 0.01, 0.17, 0.095, 0.35, '#2b2826');
    oval(0.19, 0.01, 0.17, 0.095, -0.35, '#2b2826');
    oval(0, 0.16, 0.17, 0.15, 0, '#efeae2');
    oval(0, -0.13, 0.045, 0.17, 0, '#5b5652');
    for (const d of [-1, 1]) {
      oval(d * 0.16, 0, 0.042, 0.045, 0, '#0c0b0a');
      oval(d * 0.16 + 0.014, -0.016, 0.014, 0.014, 0, '#ffffff');
    }
    oval(0, 0.12, 0.06, 0.042, 0, '#171514');
    stem([0, 0.16, 0, 0.2, -0.06, 0.235], 0.014, '#4a4440');
    stem([0, 0.16, 0, 0.2, 0.06, 0.235], 0.014, '#4a4440');
  } else if (c === 'springkraut') {
    stem([0, 0.48, 0.02, 0.1, 0, -0.3], 0.045, '#8d5a62');
    for (const [dy, d] of [[0.3, 1], [0.24, -1], [0.1, 1], [0.04, -1]] as const) oval(d * 0.19, dy, 0.19, 0.055, d * -0.45, '#4f9048');
    for (const [fx, fy, k] of [[-0.2, -0.22, 1], [0.2, -0.16, 1], [0, -0.35, 1.05]] as const) {
      oval(fx, fy + 0.05, 0.1 * k, 0.085 * k, 0, '#c56aa8');
      oval(fx - 0.055, fy + 0.11, 0.075 * k, 0.06 * k, 0.5, '#e79ccb');
      oval(fx + 0.055, fy + 0.11, 0.075 * k, 0.06 * k, -0.5, '#e79ccb');
      oval(fx, fy - 0.035, 0.085 * k, 0.05 * k, 0, '#eeb3d8');
      oval(fx, fy + 0.055, 0.035 * k, 0.035 * k, 0, '#7c2d63');
    }
  } else if (c === 'kamille') {
    for (const [hx, hy] of [[-0.2, -0.14], [0.02, -0.3], [0.22, -0.1]] as const) {
      stem([0, 0.46, hx * 0.3, 0.1, hx, hy + 0.08]);
      for (let i = 0; i < 5; i++) {
        const t = 0.25 + i * 0.13;
        const px = hx * t * 1.1;
        const py = 0.46 - t * (0.4 - hy);
        for (const d of [-1, 1]) stem([px, py, px + d * 0.05, py - 0.02, px + d * 0.11, py - 0.07], 0.014, '#6aa957');
      }
      oval(hx, hy + 0.06, 0.1, 0.04, 0, '#7fae5b');
      oval(hx, hy, 0.085, 0.095, 0, '#c9cf4b');
      for (let i = 0; i < 9; i++) oval(hx + Math.sin(i * 2.4) * 0.055, hy + Math.cos(i * 2.4) * 0.06, 0.013, 0.013, 0, '#9fa62e');
    }
  } else if (c === 'kartoffel') oval(0, 0.05, 0.38, 0.27, -0.2, '#c69a5b');
  else {
    stem([0, 0.48, 0.02, 0.2, 0, -0.1]);
    for (let i = 0; i < 14; i++) oval(Math.cos((i * Math.PI) / 7) * 0.2, -0.16 + Math.sin((i * Math.PI) / 7) * 0.2, 0.1, 0.045, (i * Math.PI) / 7, '#f2b92d');
    oval(0, -0.16, 0.13, 0.13, 0, '#6b4524');
  }
}

export function drawNew(v: PanelView, r: Rect, c: Case): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.5);
  const acc = v.th.series[1]!;
  const info = INFO[c];
  // Auswahl
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'Von Menschen mitgebracht', 'Brought along by people'), acc);
  const tw = (a.w - 20) / CASES.length;
  const th = Math.min(tw, a.h * 0.3);
  CASES.forEach((k, i) => {
    const q: Rect = { x: a.x + 10 + i * tw + 3, y: y0 + 2, w: tw - 6, h: th };
    const on = k === c;
    roundRect(g, q.x, q.y, q.w, q.h, 10);
    g.fillStyle = on ? withAlpha(acc, v.th.dark ? 0.3 : 0.14) : withAlpha(v.th.text, 0.05);
    g.fill();
    g.strokeStyle = on ? acc : withAlpha(v.th.text, 0.14);
    g.lineWidth = on ? 2.5 : 1;
    g.stroke();
    newcomer(v, k, { x: q.x + 5, y: q.y + 5, w: q.w - 10, h: q.h - 10 });
    v.hit(`neu-${k}`, q, loc(v, INFO[k].name));
  });
  const by = y0 + th + 14;
  const big = f.narrow ? Math.min(104, a.y + a.h - by - 10) : Math.min(a.w * 0.36, a.y + a.h - by - 14);
  newcomer(v, c, { x: a.x + 12, y: by + 4, w: big, h: big });
  const tx = a.x + big + 24;
  const wT = a.x + a.w - tx - 12;
  const name = loc(v, info.name);
  label(v, name, tx, by + 10, { size: fit(v, name, 16, wT, 700), weight: 700 });
  const h1 = paragraph(v, loc(v, info.from), tx, by + 22, wT, { size: 12.5, color: v.th.muted });
  paragraph(v, v.hide ? T(v, 'Bis zu welcher Stufe hat es diese Art geschafft? Begründe.', 'Which stage has this species reached? Give reasons.') : loc(v, info.text), tx, by + 30 + h1, wT, { size: 14, maxH: a.y + a.h - by - h1 - 38 });

  // Trichter: aus vielen werden wenige
  card(v, b, v.th.series[4]!);
  const y1 = cardTitle(v, b, T(v, 'Die meisten schaffen es nicht', 'Most of them do not make it'), v.th.series[4]!);
  const noteH = f.narrow ? 54 : 62;
  const step = (b.y + b.h - y1 - noteH) / 4;
  STAGES.forEach(([nm, ex], i) => {
    const on = !v.hide && i <= info.stage;
    const here = !v.hide && i === info.stage;
    const q: Rect = { x: b.x + 12, y: y1 + i * step + 1, w: b.w - 24, h: step - 7 };
    const col = i === 3 ? acc : v.th.series[4]!;
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = withAlpha(col, here ? (v.th.dark ? 0.36 : 0.2) : on ? (v.th.dark ? 0.18 : 0.09) : 0.03);
    g.fill();
    g.strokeStyle = here ? col : withAlpha(v.th.text, 0.13);
    g.lineWidth = here ? 2.5 : 1;
    g.stroke();
    const share = TENS[i]!;
    label(v, v.hide && i > 0 ? '?' : v.fmt.num(share, 0), q.x + 50, q.y + q.h / 2, { size: 18, weight: 750, align: 'right', color: on ? undefined : v.th.muted });
    label(v, loc(v, nm), q.x + 58, q.y + q.h / 2 - 9, { size: 14, weight: 700 });
    const e = loc(v, ex);
    const room = q.w - 66 - (here ? q.h - 2 : 0);
    label(v, e, q.x + 58, q.y + q.h / 2 + 9, { size: fit(v, e, 12, room), color: v.th.muted });
    if (here) newcomer(v, c, { x: q.x + q.w - q.h + 2, y: q.y + 4, w: q.h - 8, h: q.h - 8 });
  });
  paragraph(v, T(v, 'Grobe Faustregel: Etwa jede zehnte Art erreicht die nächste Stufe. Bei Wirbeltieren sind es mehr. Eingeführt heißt nicht automatisch schädlich.', 'Rough rule of thumb: about one species in ten reaches the next stage. For vertebrates it is more. Introduced does not automatically mean harmful.'), b.x + 14, b.y + b.h - noteH + 2, b.w - 28, { size: 13, maxH: noteH - 8 });
}

/* ---------- Naturschutz planen ---------- */

export const M_NAMES: Readonly<Record<Measure, BiText>> = {
  blueh: L('Blühstreifen', 'flower strip'),
  hecke: L('Hecke', 'hedge'),
  teich: L('Tümpel', 'pond'),
  baum: L('alte Bäume', 'old trees'),
  steine: L('Steinhaufen', 'stone pile'),
  mahd: L('später mähen', 'mow later'),
};

/** Landschaft: Himmel, Hügel, Acker und die gewählten Maßnahmen */
function land(v: PanelView, r: Rect, m: ReadonlySet<Measure>): void {
  const g = v.g;
  const dk = (c: string) => mixColor(c, '#101820', v.th.dark ? 0.42 : 0);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 10);
  g.clip();
  const hz = r.y + r.h * 0.3;
  const sky = g.createLinearGradient(0, r.y, 0, hz);
  sky.addColorStop(0, dk('#9fd0f0'));
  sky.addColorStop(1, dk('#e4f3fb'));
  g.fillStyle = sky;
  g.fillRect(r.x, r.y, r.w, r.h);
  g.fillStyle = dk('#8fb98a');
  g.beginPath();
  g.moveTo(r.x, hz);
  g.bezierCurveTo(r.x + r.w * 0.2, hz - r.h * 0.12, r.x + r.w * 0.35, hz - r.h * 0.02, r.x + r.w * 0.55, hz - r.h * 0.07);
  g.bezierCurveTo(r.x + r.w * 0.75, hz - r.h * 0.13, r.x + r.w * 0.9, hz - r.h * 0.03, r.x + r.w, hz - r.h * 0.05);
  g.lineTo(r.x + r.w, r.y + r.h);
  g.lineTo(r.x, r.y + r.h);
  g.fill();
  // Acker mit Furchen zum Horizont
  const X = (t: number) => r.x + t * r.w;
  const Y = (t: number) => hz + t * (r.y + r.h - hz);
  g.fillStyle = dk('#d6bd76');
  g.fillRect(r.x, hz, r.w, r.h);
  g.strokeStyle = withAlpha('#8a6c2c', 0.35);
  g.lineWidth = 1.5;
  for (let i = -14; i <= 14; i++) {
    g.beginPath();
    g.moveTo(X(0.5 + i * 0.035), hz);
    g.lineTo(X(0.5 + i * 0.16), r.y + r.h);
    g.stroke();
  }
  // Wiese rechts
  g.beginPath();
  g.moveTo(X(0.62), hz);
  g.lineTo(X(1), hz);
  g.lineTo(X(1), r.y + r.h);
  g.lineTo(X(0.7), r.y + r.h);
  g.closePath();
  g.fillStyle = dk(m.has('mahd') ? '#8dbb55' : '#a9cf7c');
  g.fill();
  if (m.has('mahd')) {
    g.save();
    g.clip();
    for (let i = 0; i < 120; i++) {
      const x = X(0.64 + ((i * 0.6180339) % 1) * 0.36);
      const t = (i * 0.7548777) % 1;
      const y = Y(0.06 + t * 0.94);
      const h = 5 + t * 15;
      g.strokeStyle = dk(i % 3 ? '#5f9438' : '#7aa83e');
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + 1, y - h * 0.6, x + Math.sin(i + (v.still ? 0 : v.time * 1.5)) * 3, y - h);
      g.stroke();
      if (i % 4 === 0) {
        g.fillStyle = dk(['#c8467d', '#f1d04b', '#ffffff'][(i / 4) % 3]!);
        g.beginPath();
        g.arc(x + Math.sin(i + (v.still ? 0 : v.time * 1.5)) * 3, y - h, 1.5 + t * 1.5, 0, Math.PI * 2);
        g.fill();
      }
    }
    g.restore();
  }
  if (m.has('hecke')) {
    for (let i = 0; i < 26; i++) {
      const t = i / 25;
      const x = X(0.02 + t * 0.58);
      const y = Y(0.06 + 0.02 * Math.sin(i));
      const q = r.h * (0.05 + 0.014 * Math.sin(i * 2.1));
      g.fillStyle = dk(i % 2 ? '#3f7a3c' : '#4f8d45');
      g.beginPath();
      g.arc(x, y - q * 0.5, q, 0, Math.PI * 2);
      g.fill();
      if (i % 3 === 0) {
        g.fillStyle = dk('#d2433c');
        g.beginPath();
        g.arc(x + q * 0.3, y - q * 0.6, 2, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  if (m.has('blueh')) {
    g.beginPath();
    g.moveTo(X(0.545), hz + 1);
    g.lineTo(X(0.62), hz + 1);
    g.lineTo(X(0.7), r.y + r.h);
    g.lineTo(X(0.5), r.y + r.h);
    g.closePath();
    g.fillStyle = dk('#7fae52');
    g.fill();
    for (let i = 0; i < 90; i++) {
      const t = (i * 0.7548777) % 1;
      const u = (i * 0.6180339) % 1;
      const l = 0.545 - t * 0.045;
      const w = 0.075 + t * 0.125;
      g.fillStyle = dk(['#e5484d', '#3f6fd1', '#f5c33b', '#ffffff', '#b455b8'][i % 5]!);
      g.beginPath();
      g.arc(X(l + u * w), Y(0.03 + t * 0.95), 1.6 + t * 2.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  if (m.has('teich')) {
    g.fillStyle = dk('#6f9d4b');
    g.beginPath();
    g.ellipse(X(0.24), Y(0.74), r.w * 0.19, r.h * 0.11, 0, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = dk('#5fb0d8');
    g.beginPath();
    g.ellipse(X(0.24), Y(0.74), r.w * 0.165, r.h * 0.085, 0, 0, Math.PI * 2);
    g.fill();
    photo(v, 'schilf', { x: X(0.03), y: Y(0.42), w: r.w * 0.11, h: r.h * 0.28 });
  }
  if (m.has('steine')) {
    const cols = ['#9a948c', '#b3ada4', '#857f78', '#c2bcb2'];
    [[0, 0, 11], [17, 2, 12], [33, 1, 10], [8, -12, 10], [25, -12, 11], [16, -23, 9]].forEach(([dx, dy, q], i) => {
      const k = r.w / 380;
      g.beginPath();
      g.ellipse(X(0.86) + dx! * k - 16 * k, Y(0.93) + dy! * k, q! * k * 1.15, q! * k * 0.85, i, 0, Math.PI * 2);
      g.fillStyle = dk(cols[i % 4]!);
      g.fill();
      g.strokeStyle = withAlpha('#3a352f', 0.35);
      g.lineWidth = 1;
      g.stroke();
    });
  }
  if (m.has('baum')) {
    const h = r.h * 0.56;
    if (!photo(v, 'eiche', { x: X(0.72), y: Y(0.3) - h, w: h, h })) {
      g.fillStyle = dk('#6d4c2c');
      g.fillRect(X(0.8), Y(0.3) - h * 0.4, 8, h * 0.4);
      g.fillStyle = dk('#3f7a3c');
      g.beginPath();
      g.arc(X(0.8) + 4, Y(0.3) - h * 0.6, h * 0.34, 0, Math.PI * 2);
      g.fill();
    }
  }
  g.restore();
}

/** Orte der Tiere im Bild: x, y (Anteil), Größe (Anteil der Höhe) */
const SPOT: Readonly<Record<string, readonly [number, number, number]>> = {
  reh: [0.4, 0.42, 0.24],
  feldmaus: [0.43, 0.94, 0.1],
  honigbiene: [0.58, 0.6, 0.11],
  feldhase: [0.48, 0.72, 0.2],
  schmetterling: [0.64, 0.45, 0.13],
  amsel: [0.1, 0.24, 0.12],
  spinne: [0.25, 0.25, 0.11],
  grasfrosch: [0.33, 0.83, 0.13],
  storch: [0.17, 0.62, 0.29],
  blaumeise: [0.95, 0.13, 0.12],
  waldkauz: [0.81, 0.17, 0.16],
  fledermaus: [0.6, 0.1, 0.15],
  zauneidechse: [0.87, 0.81, 0.15],
  heuschrecke: [0.76, 0.69, 0.12],
  klee: [0.94, 0.6, 0.15],
};

export function drawPlan(v: PanelView, r: Rect, m: ReadonlySet<Measure>): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.58, 0.45);
  const acc = v.th.series[2]!;
  const spent = cost(m);
  const here = residents(m);
  card(v, a, acc);
  const total = Object.keys(NEEDS).length;
  const y0 = cardTitle(v, a, v.hide ? T(v, 'Deine Landschaft', 'Your landscape') : T(v, `${here.length} von ${total} Arten finden, was sie brauchen`, `${here.length} of ${total} species find what they need`), acc, T(v, `${here.length} von ${total} Arten da`, `${here.length} of ${total} species here`));
  const s: Rect = { x: a.x + 8, y: y0 + 2, w: a.w - 16, h: a.y + a.h - y0 - 10 };
  land(v, s, m);
  for (const sp of Object.keys(SPOT)) {
    // verdeckt: nur die Tiere, die auch ohne Maßnahmen da sind
    if (!here.includes(sp) || (v.hide && NEEDS[sp]!.length)) continue;
    const [x, y, k] = SPOT[sp]!;
    const size = Math.min(s.h, s.w * 0.72) * k * 1.25;
    const fly = (sp === 'honigbiene' || sp === 'schmetterling' || sp === 'fledermaus') && !v.still;
    creature(v, sp, s.x + x * s.w + (fly ? Math.sin(v.time * 1.3 + y * 9) * 7 : 0), s.y + y * s.h + (fly ? Math.cos(v.time * 1.9 + x * 9) * 5 : 0), size);
  }

  card(v, b, v.th.series[3]!);
  const ty = cardTitle(v, b, T(v, `Maßnahmen: ${spent} von ${BUDGET} Punkten`, `Measures: ${spent} of ${BUDGET} points`), v.th.series[3]!, T(v, `${spent} von ${BUDGET} Punkten`, `${spent} of ${BUDGET} points`));
  const cols = f.narrow ? 2 : 1;
  const rows = MEASURES.length / cols;
  const noteH = f.narrow ? 78 : 96;
  const rh = (b.y + b.h - ty - noteH) / rows;
  const cw = (b.w - 20) / cols;
  MEASURES.forEach((k, i) => {
    const q: Rect = { x: b.x + 10 + (i % cols) * cw + 3, y: ty + Math.floor(i / cols) * rh + 2, w: cw - 6, h: rh - 6 };
    const on = m.has(k);
    const can = on || spent + COST[k] <= BUDGET;
    roundRect(g, q.x, q.y, q.w, q.h, 9);
    g.fillStyle = on ? withAlpha(acc, v.th.dark ? 0.32 : 0.16) : withAlpha(v.th.text, 0.04);
    g.fill();
    g.strokeStyle = on ? acc : withAlpha(v.th.text, 0.16);
    g.lineWidth = on ? 2 : 1;
    g.stroke();
    g.save();
    g.globalAlpha *= can ? 1 : 0.45;
    const name = loc(v, M_NAMES[k]);
    const two = q.h > 46;
    label(v, name, q.x + 12, q.y + (two ? q.h * 0.34 : q.h / 2), { size: fit(v, name, 14, q.w - 62, 650), weight: 650 });
    for (let c = 0; c < COST[k]; c++) {
      g.beginPath();
      g.arc(q.x + q.w - 14 - c * 14, q.y + (two ? q.h * 0.34 : q.h / 2), 5, 0, Math.PI * 2);
      g.fillStyle = v.th.series[3]!;
      g.fill();
    }
    // wer davon etwas hat
    const who = Object.keys(NEEDS).filter((sp) => NEEDS[sp]!.includes(k));
    const im = Math.min(q.h * (two ? 0.42 : 0.7), 30);
    // einzeilig: zwischen Name und Punkten, bei vielen Arten enger
    g.font = `650 14px ${v.th.font}`;
    const last = q.w - 20 - COST[k] * 14 - im / 2;
    const step = Math.min(im + 5, (last - 18 - g.measureText(name).width - im / 2) / Math.max(1, who.length - 1));
    if (!v.hide) who.forEach((sp, j) => creature(v, sp, two ? q.x + 24 + j * (im + 6) : q.x + last - j * step, two ? q.y + q.h * 0.72 : q.y + q.h / 2, im, here.includes(sp) ? 1 : 0.5));
    g.restore();
    if (can) v.hit(`m-${k}`, q, `${name}, ${T(v, `${COST[k]} Punkte`, `${COST[k]} points`)}`);
  });
  const text = v.hide
    ? T(v, 'Welche Auswahl hilft den meisten Arten? Notiere deinen Plan mit Begründung, dann prüfe.', 'Which selection helps most species? Write down your plan with reasons, then check.')
    : spent === 0
      ? T(v, 'Im großen Acker finden nur wenige Arten Nahrung und Verstecke. Tippe Maßnahmen an.', 'In the large field only a few species find food and shelter. Tap measures.')
      : spent === BUDGET
        ? here.length === 10
          ? T(v, 'Mehr Arten sind mit 6 Punkten nicht möglich. Aber: Wer fehlt noch? Zahl ist nicht alles, auch seltene Arten zählen.', 'With 6 points more species are not possible. But who is still missing? Numbers are not everything, rare species count too.')
          : T(v, 'Alle Punkte sind vergeben. Findest du eine Auswahl, die noch mehr Arten hilft?', 'All points are spent. Can you find a selection that helps even more species?')
        : T(v, 'Manche Arten brauchen zwei Dinge zugleich, zum Beispiel Nahrung und ein Versteck.', 'Some species need two things at once, for example food and shelter.');
  paragraph(v, `${text} ${T(v, 'Vereinfachtes Modell.', 'Simplified model.')}`, b.x + 14, b.y + b.h - noteH + 4, b.w - 28, { size: 13.5, maxH: noteH - 10 });
}
