/** Ansichten „Zyklus“ und „Vom Ei zur Einnistung“ mit dem gemeinsamen Schema der Gebärmutter. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chart, curve, frame, handle, label, legend, lineIcon, loc, paragraph, split, veil, zoomCircle, type PanelView } from '../../../sim-core/bio';
import { HORMONES, hormone, lining, ovulation, phase, stageAt, type Hormone, type Phase, type Stage } from './model';

export const H_NAMES: Record<Hormone, { de: string; en: string }> = { fsh: L('FSH', 'FSH'), lh: L('LH', 'LH'), oestrogen: L('Östrogen', 'Oestrogen'), progesteron: L('Progesteron', 'Progesterone') };
const P_NAMES: Record<Phase, { de: string; en: string }> = {
  blutung: L('Menstruation', 'Menstruation'),
  reifung: L('Eizelle reift', 'Egg cell matures'),
  eisprung: L('Eisprung', 'Ovulation'),
  gelbkoerper: L('Gelbkörperphase', 'Luteal phase'),
};
const P_TEXT: Record<Phase, { de: string; en: string }> = {
  blutung: L('Die Schleimhaut wird mit etwas Blut abgegeben. Im Eierstock beginnen schon neue Follikel zu reifen.', 'The lining is shed with some blood. New follicles already start to mature in the ovary.'),
  reifung: L('Der Follikel bildet Östrogen. Es lässt die Schleimhaut neu wachsen.', 'The follicle makes oestrogen. It makes the lining grow again.'),
  eisprung: L('Viel LH löst den Eisprung aus. Der Eileiter nimmt die Eizelle auf.', 'A lot of LH triggers ovulation. The Fallopian tube picks up the egg cell.'),
  gelbkoerper: L('Aus dem leeren Follikel wird der Gelbkörper. Sein Progesteron erhält die Schleimhaut.', 'The empty follicle becomes the corpus luteum. Its progesterone maintains the lining.'),
};
export const hColor = (v: PanelView, h: Hormone): string => v.th.series[{ fsh: 2, lh: 3, oestrogen: 0, progesteron: 1 }[h]]!;

const TISSUE = '#d98a86';
const LINING = '#c8434f';
const EGG = '#ffe2a6';
const LUTEUM = '#f0b93a';

/** Schema von vorn im Kasten 320 × 214 (Ränder bleiben frei); rechts im Bild liegt der aktive Eierstock */
interface Scheme {
  P: (x: number, y: number) => [number, number];
  k: number;
}
function scheme(r: Rect): Scheme {
  const k = Math.min(r.w / 272, r.h / 200);
  const ox = r.x + (r.w - 320 * k) / 2;
  const oy = r.y + (r.h - 214 * k) / 2;
  return { P: (x, y) => [ox + x * k, oy + y * k], k };
}

/** Weg der Eizelle: Eierstock, Trichter, Eileiter, Gebärmutter */
const PATH: readonly (readonly [number, number])[] = [
  [262, 98], [285, 70], [272, 44], [238, 34], [204, 44], [182, 58], [172, 74], [178, 96], [183, 98],
];
/** Ort auf dem Weg, `u` von 0 bis 1 */
export function onPath(u: number): [number, number] {
  const t = Math.max(0, Math.min(1, u)) * (PATH.length - 1);
  const i = Math.min(PATH.length - 2, Math.floor(t));
  const a = PATH[i]!;
  const b = PATH[i + 1]!;
  return [a[0] + (b[0] - a[0]) * (t - i), a[1] + (b[1] - a[1]) * (t - i)];
}

interface UterusState {
  /** Dicke der Schleimhaut 0 bis 1 */
  lining: number;
  bleed: boolean;
  /** Follikel: Reife 0 bis 1, null = geplatzt */
  follicle: number | null;
  /** Gelbkörper 0 bis 1 */
  luteum: number;
  names: boolean;
}

function uterus(v: PanelView, s: Scheme, o: UterusState): void {
  const g = v.g;
  const { P, k } = s;
  const wall = mixColor(TISSUE, v.th.dark ? '#1a1014' : '#ffffff', v.th.dark ? 0.3 : 0.12);
  const edge = mixColor(TISSUE, '#5a1f24', 0.45);
  const M = (x: number, y: number) => g.moveTo(...P(x, y));
  const C = (a: number, b: number, c: number, d: number, e: number, f: number) => g.bezierCurveTo(...P(a, b), ...P(c, d), ...P(e, f));
  g.save();
  g.lineCap = 'round';
  g.lineJoin = 'round';
  // Eileiter mit Trichter, links gespiegelt
  for (const m of [1, -1]) {
    const X = (x: number) => 160 + m * (x - 160);
    const tube = () => {
      g.beginPath();
      M(X(186), 56);
      C(X(206), 40, X(232), 28, X(262), 38);
      C(X(282), 46, X(286), 60, X(280), 74);
    };
    tube();
    g.strokeStyle = edge;
    g.lineWidth = 15 * k;
    g.stroke();
    g.strokeStyle = wall;
    g.lineWidth = 12.5 * k;
    g.stroke();
    tube();
    g.strokeStyle = mixColor(wall, v.th.dark ? '#000000' : '#ffffff', 0.45);
    g.lineWidth = 4.5 * k;
    g.stroke();
    // Fransen des Trichters
    g.strokeStyle = edge;
    g.lineWidth = 3 * k;
    for (const [dx, dy] of [[-14, 14], [-7, 17], [1, 18], [9, 14]] as const) {
      g.beginPath();
      M(X(280 + dx * 0.4), 74);
      g.lineTo(...P(X(280 + dx), 74 + dy * 0.75));
      g.stroke();
    }
    // Eierstock mit kleinen Follikeln
    const [ox, oy] = P(X(250), 106);
    g.beginPath();
    g.ellipse(ox, oy, 27 * k, 17 * k, m * -0.25, 0, Math.PI * 2);
    g.fillStyle = mixColor('#e9c9b8', v.th.dark ? '#2a1c1c' : '#ffffff', v.th.dark ? 0.35 : 0.1);
    g.fill();
    g.strokeStyle = edge;
    g.lineWidth = 1.6 * k;
    g.stroke();
    for (const [a, b, q] of [[-14, 2, 2.6], [-6, 8, 2.2], [-4, -7, 2.4], [15, 6, 2]] as const) {
      g.beginPath();
      g.arc(ox + m * a * k, oy + b * k, q * k, 0, Math.PI * 2);
      g.fillStyle = '#fff3df';
      g.fill();
      g.lineWidth = 0.8 * k;
      g.stroke();
    }
    // Band zur Gebärmutter
    g.beginPath();
    M(X(224), 108);
    C(X(212), 108, X(200), 98, X(194), 92);
    g.strokeStyle = withAlpha(edge, 0.5);
    g.lineWidth = 3 * k;
    g.stroke();
  }
  // Muskelwand mit Gebärmutterhals
  g.beginPath();
  M(118, 52);
  C(140, 38, 180, 38, 202, 52);
  C(212, 74, 196, 108, 184, 134);
  C(178, 150, 180, 172, 180, 196);
  g.lineTo(...P(140, 196));
  C(140, 172, 142, 150, 136, 134);
  C(124, 108, 108, 74, 118, 52);
  g.closePath();
  g.fillStyle = wall;
  g.fill();
  g.strokeStyle = edge;
  g.lineWidth = 2 * k;
  g.stroke();
  // Höhle: Schleimhaut wächst von außen nach innen
  const cave = (d: number) => {
    g.beginPath();
    M(136 + d, 64 + d * 0.9);
    C(150, 70 + d * 0.9, 170, 70 + d * 0.9, 184 - d, 64 + d * 0.9);
    C(184 - d, 90, 172 - d * 0.55, 112, 164 - d * 0.16, 134);
    g.lineTo(...P(156 + d * 0.16, 134));
    C(148 + d * 0.55, 112, 136 + d, 90, 136 + d, 64 + d * 0.9);
    g.closePath();
  };
  cave(0);
  g.fillStyle = LINING;
  g.fill();
  cave(3 + o.lining * 13);
  g.fillStyle = v.th.dark ? '#3b1d22' : '#fbe9e6';
  g.fill();
  // Kanal
  g.beginPath();
  M(160, 134);
  g.lineTo(...P(160, 198));
  g.strokeStyle = o.bleed ? LINING : v.th.dark ? '#3b1d22' : '#fbe9e6';
  g.lineWidth = (o.bleed ? 6 : 4) * k;
  g.stroke();
  if (o.bleed) {
    g.fillStyle = LINING;
    for (const [x, y, q] of [[158, 92, 3], [163, 108, 2.6], [159, 122, 2.4]] as const) {
      g.beginPath();
      g.arc(...P(x, y), q * k, 0, Math.PI * 2);
      g.fill();
    }
  }
  // reifender Follikel, dann Gelbkörper
  const [fx, fy] = P(258, 101);
  if (o.follicle !== null) {
    const q = (3 + 9.5 * o.follicle) * k;
    g.beginPath();
    g.arc(fx, fy, q, 0, Math.PI * 2);
    g.fillStyle = '#cfe6f5';
    g.fill();
    g.strokeStyle = '#4c86ac';
    g.lineWidth = 1.6 * k;
    g.stroke();
    egg(v, fx + q * 0.3, fy - q * 0.25, Math.max(2, 3.6 * k * (0.5 + o.follicle / 2)));
  }
  if (o.luteum > 0) {
    g.beginPath();
    g.arc(fx, fy, (4 + 7 * o.luteum) * k, 0, Math.PI * 2);
    g.fillStyle = LUTEUM;
    g.fill();
    g.strokeStyle = '#a8761a';
    g.lineWidth = 1.5 * k;
    g.stroke();
  }
  g.restore();
  if (!o.names) return;
  const size = Math.max(11, Math.min(13, 13 * k));
  const n = (de: string, en: string, x: number, y: number) => {
    const [a, b] = P(x, y);
    label(v, T(v, de, en), a, b, { size, align: 'center', halo: true });
  };
  n('Eileiter', 'Fallopian tube', 62, 20);
  n('Eierstock', 'ovary', 62, 138);
  n('Gebärmutter', 'uterus', 160, 26);
}

function egg(v: PanelView, x: number, y: number, q: number): void {
  const g = v.g;
  g.beginPath();
  g.arc(x, y, q, 0, Math.PI * 2);
  g.fillStyle = EGG;
  g.fill();
  g.strokeStyle = '#a06b1d';
  g.lineWidth = Math.max(1, q * 0.18);
  g.stroke();
}

/* ---------- Zyklus ---------- */

export function drawCycle(v: PanelView, r: Rect, day: number, len: number, bf: boolean, set: (d: number) => void): void {
  const f = frame(r);
  const g = v.g;
  const ov = ovulation(len);
  const ph = phase(day, len);
  const t = day - ov;
  const [a, b] = split(r, f, 0.47, 0.44);
  const acc = v.th.series[3]!;
  card(v, a, acc);
  const preg = bf && t > 7;
  const title = preg ? T(v, 'schwanger', 'pregnant') : loc(v, P_NAMES[ph]);
  const y0 = cardTitle(v, a, v.hide ? T(v, `Tag ${Math.round(day)}`, `Day ${Math.round(day)}`) : T(v, `Tag ${Math.round(day)}: ${title}`, `Day ${Math.round(day)}: ${title}`), acc);
  const textH = f.narrow ? 54 : 104;
  const pic: Rect = { x: a.x + 8, y: y0, w: a.w - 16, h: a.y + a.h - y0 - textH };
  const s = scheme(pic);
  const bleed = ph === 'blutung';
  uterus(v, s, {
    lining: lining(day, len) / 12,
    bleed,
    follicle: t <= 0 && Math.round(day) < ov ? Math.max(0, (day - 1) / (ov - 1)) : null,
    luteum: t > 0 ? (preg ? 1 : Math.min(1, t / 3) * (t > 10 ? Math.max(0.25, 1 - (t - 10) / 5) : 1)) : 0,
    names: true,
  });
  if (Math.round(day) >= ov && t <= 4) {
    const [x, y] = s.P(...onPath(0.12 + Math.max(0, t) * 0.16));
    egg(v, x, y, 4.2 * s.k);
  }
  if (preg) {
    const [x, y] = s.P(176, 84);
    egg(v, x, y, 5 * s.k);
  }
  const text = v.hide
    ? T(v, 'Was geschieht heute im Eierstock und in der Gebärmutter? Beschreibe.', 'What happens in the ovary and the uterus today? Describe.')
    : preg
      ? T(v, 'Der Keim hat sich eingenistet. Sein Hormon HCG erhält den Gelbkörper, die nächste Blutung bleibt aus.', 'The embryo has implanted. Its hormone hCG maintains the corpus luteum, the next period does not come.')
      : loc(v, P_TEXT[ph]);
  paragraph(v, text, a.x + 14, a.y + a.h - textH + 4, a.w - 28, { size: f.narrow ? 13 : 14, maxH: textH - 8 });

  // Kurven
  const items = HORMONES.map((h) => ({ text: loc(v, H_NAMES[h]), icon: lineIcon(v, hColor(v, h)) }));
  const band = withAlpha(v.th.series[4]!, v.th.dark ? 0.3 : 0.18);
  items.push({
    text: T(v, 'fruchtbare Tage', 'fertile days'),
    icon: (x, y) => {
      g.fillStyle = band;
      g.fillRect(x - 8, y - 7, 16, 14);
    },
  });
  const lh = legend(v, items, b.x + 14, 0, b.w - 28, false);
  const strip = 46;
  const ticks = [1, 7, 14, 21, 28].filter((x) => x <= len);
  const ax = chart(v, b, {
    title: T(v, `Hormone im Zyklus (${len} Tage)`, `Hormones in the cycle (${len} days)`),
    short: T(v, `Hormone (${len} Tage)`, `Hormones (${len} days)`),
    accent: v.th.series[0]!,
    x0: 1,
    x1: len,
    y1: 110,
    xTicks: ticks,
    yTicks: [0, 50, 100],
    xLabel: T(v, 'Zyklustag', 'day of the cycle'),
    yLabel: T(v, 'Anteil am Höchstwert in %', '% of the highest value'),
    extraBottom: strip,
    extraTop: lh,
  });
  legend(v, items, b.x + 14, b.y + 38, b.w - 28);
  // Zeit, in der Spermien auf eine Eizelle treffen können
  if (!v.hide) {
    g.fillStyle = band;
    g.fillRect(ax.X(ov - 5), ax.top, ax.X(ov + 1) - ax.X(ov - 5), ax.bottom - ax.top);
    for (const h of HORMONES) curve(v, ax, len, (x) => hormone(h, x, len, bf), hColor(v, h), { x0: 1, width: 2.8 });
  } else veil(v, { x: ax.left + 6, y: ax.top + 2, w: ax.right - ax.left - 12, h: ax.bottom - ax.top - 8 }, T(v, 'Skizziere die Kurven im Heft', 'Sketch the curves in your notebook'));
  // Schleimhaut als Streifen über dieselben Tage
  const sy = ax.bottom + 24;
  const sh = 26;
  g.beginPath();
  g.moveTo(ax.left, sy + sh);
  for (let i = 0; i <= 80; i++) {
    const d = 1 + (i / 80) * (len - 1);
    g.lineTo(ax.X(d), sy + sh - (lining(d, len) / 12) * sh);
  }
  g.lineTo(ax.right, sy + sh);
  g.closePath();
  g.fillStyle = withAlpha(LINING, v.th.dark ? 0.6 : 0.45);
  if (!v.hide) g.fill();
  label(v, T(v, 'Schleimhaut', 'lining'), ax.left, sy + sh + 11, { size: 11.5, color: v.th.muted });
  handle(v, ax, day, null, v.th.series[4]!);
  v.grab('tag', { x: ax.left - 10, y: ax.top - 6, w: ax.right - ax.left + 20, h: sy + sh - ax.top + 8 }, (px) => set(Math.max(1, Math.min(len, Math.round(ax.invX(px))))));
}

/* ---------- Vom Ei zur Einnistung ---------- */

export const S_NAMES: Record<Stage, { de: string; en: string }> = {
  ei: L('Eizelle', 'egg cell'),
  zygote: L('befruchtete Eizelle', 'fertilised egg cell'),
  zwei: L('Zweizellstadium', 'two-cell stage'),
  vier: L('Vierzellstadium', 'four-cell stage'),
  acht: L('Achtzellstadium', 'eight-cell stage'),
  morula: L('Morula (Zellhaufen)', 'morula (ball of cells)'),
  blastozyste: L('Keimbläschen', 'blastocyst'),
  einnistung: L('Einnistung', 'implantation'),
};
const S_TEXT: Record<Stage, { de: string; en: string }> = {
  ei: L('Nach dem Eisprung ist die Eizelle höchstens etwa einen Tag lang befruchtbar. Spermien schwimmen ihr im Eileiter entgegen.', 'After ovulation the egg cell can be fertilised for about one day at most. Sperm cells swim towards it in the Fallopian tube.'),
  zygote: L('Ein Spermium ist eingedrungen. 23 Chromosomen der Eizelle und 23 des Spermiums ergeben zusammen 46.', 'One sperm cell has entered. 23 chromosomes of the egg cell and 23 of the sperm cell make 46.'),
  zwei: L('Die erste Zellteilung ist fertig. Beide Zellen haben dieselbe Erbinformation.', 'The first cell division is complete. Both cells have the same genetic information.'),
  vier: L('Die Zellen teilen sich, ohne dazwischen zu wachsen. Der Keim bleibt etwa 0,1 mm groß.', 'The cells divide without growing in between. The embryo stays about 0.1 mm in size.'),
  acht: L('Feine Härchen im Eileiter schieben den Keim weiter zur Gebärmutter.', 'Fine hairs in the Fallopian tube push the embryo on towards the uterus.'),
  morula: L('Der Zellhaufen erreicht die Gebärmutter.', 'The ball of cells reaches the uterus.'),
  blastozyste: L('Die inneren Zellen werden zum Embryo, die äußere Hülle hilft beim Aufbau der Plazenta.', 'The inner cells become the embryo, the outer layer helps to build the placenta.'),
  einnistung: L('Der Keim wächst in die Schleimhaut ein. Ab jetzt spricht man von einer Schwangerschaft.', 'The embryo grows into the lining. From now on this is called a pregnancy.'),
};

/** Keim im Kreis: Eizelle mit Spermien, teilende Zellen, Keimbläschen */
export function germ(v: PanelView, cx: number, cy: number, R: number, stage: Stage, time: number): void {
  const g = v.g;
  const cell = (x: number, y: number, q: number, c = EGG) => {
    const gr = g.createRadialGradient(x - q * 0.3, y - q * 0.35, q * 0.1, x, y, q);
    gr.addColorStop(0, mixColor(c, '#ffffff', 0.55));
    gr.addColorStop(1, c);
    g.beginPath();
    g.arc(x, y, q, 0, Math.PI * 2);
    g.fillStyle = gr;
    g.fill();
    g.strokeStyle = mixColor(c, '#6b3f10', 0.5);
    g.lineWidth = Math.max(1, R * 0.018);
    g.stroke();
    g.beginPath();
    g.arc(x, y, q * 0.3, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#7a4fb5', 0.65);
    g.fill();
  };
  g.save();
  // Eihülle
  const shell = () => {
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#9cc9e8', v.th.dark ? 0.2 : 0.28);
    g.fill();
    g.strokeStyle = withAlpha('#5d93b8', 0.9);
    g.lineWidth = Math.max(1.5, R * 0.05);
    g.stroke();
  };
  if (stage === 'ei') {
    shell();
    cell(cx, cy, R * 0.84);
    for (let i = 0; i < 7; i++) {
      const w = (i / 7) * Math.PI * 2 + 0.3;
      const d = R * (1.24 + 0.14 * Math.sin(i * 2.1) + 0.05 * Math.sin(time * 1.6 + i));
      const hx = cx + Math.cos(w) * d;
      const hy = cy + Math.sin(w) * d;
      g.strokeStyle = v.th.dark ? '#c9d6e6' : '#4b6280';
      g.lineWidth = Math.max(1, R * 0.022);
      g.beginPath();
      for (let j = 0; j <= 10; j++) {
        const e = d + R * 0.05 + (j / 10) * R * 0.34;
        const n = Math.sin(j * 0.9 - time * 9 + i) * R * 0.03;
        g.lineTo(cx + Math.cos(w) * e - Math.sin(w) * n, cy + Math.sin(w) * e + Math.cos(w) * n);
      }
      g.stroke();
      g.beginPath();
      g.ellipse(hx, hy, R * 0.065, R * 0.042, w, 0, Math.PI * 2);
      g.fillStyle = v.th.dark ? '#c9d6e6' : '#4b6280';
      g.fill();
    }
  } else if (stage === 'zygote') {
    shell();
    cell(cx, cy, R * 0.84);
    // zwei Vorkerne
    g.beginPath();
    g.arc(cx, cy, R * 0.3, 0, Math.PI * 2);
    g.fillStyle = EGG;
    g.fill();
    for (const [dx, c] of [[-0.2, '#c8434f'], [0.2, '#3d78c2']] as const) {
      g.beginPath();
      g.arc(cx + dx * R, cy, R * 0.17, 0, Math.PI * 2);
      g.fillStyle = withAlpha(c, 0.75);
      g.fill();
    }
  } else if (stage === 'zwei') {
    shell();
    cell(cx - R * 0.42, cy, R * 0.46);
    cell(cx + R * 0.42, cy, R * 0.46);
  } else if (stage === 'vier' || stage === 'acht') {
    shell();
    const n = stage === 'vier' ? 4 : 7;
    if (stage === 'acht') cell(cx, cy, R * 0.33);
    for (let i = 0; i < n; i++) {
      const w = (i / n) * Math.PI * 2 + 0.6;
      cell(cx + Math.cos(w) * R * (n === 4 ? 0.48 : 0.58), cy + Math.sin(w) * R * (n === 4 ? 0.48 : 0.58), R * (n === 4 ? 0.37 : 0.27));
    }
  } else if (stage === 'morula') {
    shell();
    // 16 Zellen: fünf innen, elf außen
    for (let i = 0; i < 16; i++) {
      const inner = i < 5;
      const w = ((inner ? i / 5 : (i - 5) / 11) * Math.PI * 2) + (inner ? 0.3 : 0);
      const d = R * (inner ? 0.3 : 0.7);
      cell(cx + Math.cos(w) * d, cy + Math.sin(w) * d, R * 0.215);
    }
  } else {
    const n = 22;
    g.beginPath();
    g.arc(cx, cy, R, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#9cc9e8', 0.25);
    g.fill();
    for (let i = 0; i < n; i++) cell(cx + Math.cos((i / n) * 6.2832) * R * 0.92, cy + Math.sin((i / n) * 6.2832) * R * 0.92, R * 0.135, '#9fd0a8');
    for (const [dx, dy] of [[-0.3, -0.62], [0, -0.68], [0.3, -0.6], [-0.15, -0.44], [0.15, -0.42], [-0.45, -0.46], [0.45, -0.42]] as const) cell(cx + dx * R, cy + dy * R, R * 0.155);
  }
  g.restore();
}

export function drawJourney(v: PanelView, r: Rect, d: number, set: (d: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.54, 0.47);
  const st = stageAt(d);
  const acc = v.th.series[1]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, d < 0.05 ? T(v, 'Tag des Eisprungs', 'Day of ovulation') : T(v, `${v.fmt.num(d, 1)} Tage nach dem Eisprung`, `${v.fmt.num(d, 1)} days after ovulation`), acc);
  const s = scheme({ x: a.x + 8, y: y0 + 4, w: a.w - 16, h: a.y + a.h - y0 - 58 });
  uterus(v, s, { lining: 0.9, bleed: false, follicle: null, luteum: Math.min(1, 0.4 + d / 5), names: true });
  // Weg gestrichelt
  g.save();
  g.setLineDash([3, 5]);
  g.strokeStyle = withAlpha(v.th.text, 0.5);
  g.lineWidth = 1.4;
  g.beginPath();
  for (let i = 0; i <= 60; i++) g.lineTo(...s.P(...onPath(0.1 + (i / 60) * 0.9)));
  g.stroke();
  g.restore();
  // bis Tag 0,5 im Trichter, um Tag 4 in der Gebärmutter, ab Tag 6,5 in der Schleimhaut
  const u = d < 0.5 ? 0.1 + d * 0.3 : d < 4 ? 0.25 + ((d - 0.5) / 3.5) * 0.5 : d < 6.5 ? 0.75 + ((d - 4) / 2.5) * 0.18 : 0.93 + Math.min(1, (d - 6.5) / 3) * 0.07;
  const [px, py] = s.P(...onPath(u));
  g.beginPath();
  g.arc(px, py, 10 * s.k + 3, 0, Math.PI * 2);
  g.strokeStyle = withAlpha(v.th.series[4]!, 0.9);
  g.lineWidth = 2;
  g.stroke();
  egg(v, px, py, Math.max(3, 4 * s.k));
  // Zeitleiste
  const x0 = a.x + 20;
  const x1 = a.x + a.w - 20;
  const yy = a.y + a.h - 32;
  const X = (q: number) => x0 + (q / 10) * (x1 - x0);
  roundRect(g, x0, yy - 3, x1 - x0, 6, 3);
  g.fillStyle = withAlpha(v.th.text, 0.13);
  g.fill();
  roundRect(g, x0, yy - 3, Math.max(6, X(d) - x0), 6, 3);
  g.fillStyle = acc;
  g.fill();
  for (let i = 0; i <= 10; i += 2) label(v, T(v, `Tag ${i}`, `day ${i}`), X(i), yy + 18, { size: 11.5, align: i === 0 ? 'left' : i === 10 ? 'right' : 'center', color: v.th.muted });
  g.beginPath();
  g.arc(X(d), yy, 9, 0, Math.PI * 2);
  g.fillStyle = acc;
  g.fill();
  g.strokeStyle = v.th.dark ? '#0f1620' : '#ffffff';
  g.lineWidth = 2.5;
  g.stroke();
  v.grab('zeit', { x: x0 - 12, y: yy - 18, w: x1 - x0 + 24, h: 46 }, (q) => set(Math.max(0, Math.min(10, Math.round(((q - x0) / (x1 - x0)) * 20) / 2))));

  card(v, b, v.th.series[4]);
  const name = loc(v, S_NAMES[st.id]);
  const y1 = cardTitle(v, b, v.hide ? T(v, 'Wie heißt dieses Stadium?', 'What is this stage called?') : name.charAt(0).toUpperCase() + name.slice(1), v.th.series[4]!);
  const th = f.narrow ? 96 : 132;
  const R = Math.min(b.w / 2 - 16, (b.y + b.h - y1 - th) / 2);
  const cx = b.x + b.w / 2;
  const cy = y1 + R + 2;
  zoomCircle(v, cx, cy, R, (q) => {
    if (st.id === 'einnistung') {
      g.fillStyle = withAlpha(LINING, v.th.dark ? 0.55 : 0.4);
      g.beginPath();
      g.moveTo(q.x, q.y + q.h * 0.02);
      for (let i = 0; i <= 20; i++) g.lineTo(q.x + (i / 20) * q.w, q.y + q.h * (0.46 + 0.02 * Math.sin(i * 1.4)));
      g.lineTo(q.x + q.w, q.y);
      g.lineTo(q.x, q.y);
      g.fill();
      g.strokeStyle = withAlpha('#8d1f2b', 0.7);
      g.lineWidth = 3;
      for (const t of [0.16, 0.5, 0.84]) {
        g.beginPath();
        g.moveTo(q.x + q.w * t, q.y);
        g.bezierCurveTo(q.x + q.w * (t + 0.08), q.y + q.h * 0.14, q.x + q.w * (t - 0.08), q.y + q.h * 0.2, q.x + q.w * t, q.y + q.h * 0.34);
        g.stroke();
      }
    }
    germ(v, cx, cy + (st.id === 'einnistung' ? R * 0.04 : 0), R * (st.id === 'ei' ? 0.58 : 0.7), st.id, v.still ? 0 : v.time);
  });
  const ty = cy + R + 14;
  label(v, v.hide ? T(v, 'Zellen: ?', 'Cells: ?') : T(v, `Zellen: ${st.cells >= 100 ? 'etwa ' : ''}${st.cells}`, `Cells: ${st.cells >= 100 ? 'about ' : ''}${st.cells}`), cx, ty, { size: 14, weight: 700, align: 'center' });
  paragraph(v, v.hide ? T(v, 'Zähle die Zellen und beschreibe, was als Nächstes geschieht.', 'Count the cells and describe what happens next.') : loc(v, S_TEXT[st.id]), b.x + 14, ty + 14, b.w - 28, { size: f.narrow ? 13 : 14, maxH: b.y + b.h - ty - 22 });
}
