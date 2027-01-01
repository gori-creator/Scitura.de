/** Ansichten „Entwicklung vor der Geburt“ und „Plazenta“. */
import { mixColor, roundRect, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, chart, chip, curve, frame, handle, label, loc, measure, paragraph, photo, split, veil, type PanelView } from '../../../sim-core/bio';
import { lengthAt, massAt, PASSAGE, SUBSTANCES, type Substance } from './model';

const SKIN = '#dba58c';

const MILESTONES: readonly { from: number; text: { de: string; en: string } }[] = [
  { from: 4, text: L('Der Keim ist eingenistet. Die Plazenta beginnt zu wachsen.', 'The embryo has implanted. The placenta starts to grow.') },
  { from: 6, text: L('Ein einfacher Herzschlauch beginnt zu schlagen. Kopf und Rücken sind zu erkennen.', 'A simple heart tube starts to beat. Head and back can be made out.') },
  { from: 8, text: L('Arme und Beine wachsen. Alle großen Organe werden angelegt.', 'Arms and legs grow. All large organs begin to form.') },
  { from: 11, text: L('Alle Organe sind angelegt. Ab jetzt heißt der Embryo Fetus.', 'All organs are in place. From now on the embryo is called a fetus.') },
  { from: 16, text: L('Arme und Beine bewegen sich. Viele Schwangere spüren das erst in den nächsten Wochen.', 'Arms and legs move. Many pregnant people only feel this in the coming weeks.') },
  { from: 20, text: L('Halbzeit. Das Ungeborene schluckt Fruchtwasser und hört bald erste Geräusche.', 'Halfway. The unborn child swallows amniotic fluid and will soon hear first sounds.') },
  { from: 24, text: L('Die Lunge reift. Sehr früh geborene Kinder brauchen viel medizinische Hilfe.', 'The lungs mature. Children born very early need a lot of medical help.') },
  { from: 30, text: L('Das Ungeborene legt Fett an und nimmt schnell zu.', 'The unborn child stores fat and gains mass quickly.') },
  { from: 35, text: L('Die meisten Kinder liegen jetzt mit dem Kopf nach unten.', 'Most children now lie with their head down.') },
  { from: 39, text: L('Bereit für die Geburt. Die meisten Kinder kommen zwischen Woche 37 und 42 zur Welt.', 'Ready for birth. Most children are born between week 37 and 42.') },
];

/** Ungeborenes von der Seite, schematisch; `s` ist die Länge Scheitel bis Steiß */
function child(v: PanelView, cx: number, cy: number, s: number, week: number): void {
  const g = v.g;
  const k = Math.max(0, Math.min(1, (week - 8) / 32));
  const skin = mixColor(SKIN, '#b85c54', 0.35 * (1 - k));
  const dark = mixColor(skin, '#5c2f26', 0.5);
  g.save();
  g.translate(cx, cy);
  g.rotate(Math.max(0, Math.min(1, (week - 30) / 5)) * Math.PI * 0.94);
  g.scale(s, s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  const hr = 0.27 - 0.07 * k;
  const hy = -0.5 + hr;
  const limb = (w: number, pts: readonly (readonly [number, number])[]) => {
    for (const [c, q] of [[dark, w + 0.022], [skin, w]] as const) {
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.strokeStyle = c;
      g.lineWidth = q;
      g.stroke();
    }
  };
  const grow = Math.max(0, Math.min(1, (week - 6) / 6));
  // Rumpf mit gebogenem Rücken
  g.beginPath();
  g.moveTo(0.02, hy + hr * 0.5);
  g.bezierCurveTo(0.34, hy + hr * 0.9, 0.34, 0.34, 0.1, 0.48);
  g.bezierCurveTo(-0.06, 0.54, -0.17, 0.42, -0.15, 0.24);
  g.bezierCurveTo(-0.19, 0.08, -0.12, hy + hr * 1.2, -0.06, hy + hr * 0.7);
  g.closePath();
  const gr = g.createLinearGradient(-0.2, 0, 0.3, 0);
  gr.addColorStop(0, mixColor(skin, '#ffffff', 0.22));
  gr.addColorStop(1, skin);
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = dark;
  g.lineWidth = 0.012;
  g.stroke();
  // Kopf mit Gesicht nach links
  g.beginPath();
  g.ellipse(-0.05, hy, hr * 1.04, hr, -0.25, 0, Math.PI * 2);
  const gh = g.createRadialGradient(-0.12, hy - hr * 0.4, hr * 0.1, -0.05, hy, hr * 1.1);
  gh.addColorStop(0, mixColor(skin, '#ffffff', 0.35));
  gh.addColorStop(1, skin);
  g.fillStyle = gh;
  g.fill();
  g.stroke();
  if (week >= 11) {
    g.beginPath();
    g.ellipse(-0.05 - hr * 1.02, hy + hr * 0.28, hr * 0.12, hr * 0.14, 0, 0, Math.PI * 2);
    g.fillStyle = skin;
    g.fill();
    // geschlossenes Auge, Mund und Ohr
    g.beginPath();
    g.arc(-0.05 - hr * 0.56, hy + hr * 0.1, hr * 0.15, 0.25, Math.PI - 0.25);
    g.moveTo(-0.05 - hr * 0.84, hy + hr * 0.58);
    g.lineTo(-0.05 - hr * 0.62, hy + hr * 0.6);
    g.stroke();
    g.beginPath();
    g.ellipse(-0.05 + hr * 0.3, hy + hr * 0.2, hr * 0.13, hr * 0.2, 0.2, 0, Math.PI * 2);
    g.stroke();
  } else {
    g.beginPath();
    g.arc(-0.05 - hr * 0.5, hy + hr * 0.1, hr * 0.11, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#2b2f3a', 0.8);
    g.fill();
  }
  if (grow > 0) {
    // angewinkeltes Bein, Arm vor der Brust
    limb(0.1, [[0.07, 0.38], [0.07 - 0.3 * grow, 0.24], [0.07 - 0.2 * grow, 0.24 + 0.22 * grow], [0.07 - 0.3 * grow, 0.25 + 0.24 * grow]]);
    limb(0.07, [[0.05, hy + hr * 1.5], [0.05 - 0.12 * grow, hy + hr * 1.5 + 0.2 * grow], [0.05 - 0.28 * grow, hy + hr * 1.5 + 0.04 * grow]]);
  }
  g.restore();
}

export function drawGrowth(v: PanelView, r: Rect, week: number, set: (w: number) => void): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.5, 0.56);
  const acc = v.th.series[1]!;
  card(v, a, acc);
  const len = lengthAt(week);
  const mass = massAt(week);
  const y0 = cardTitle(v, a, T(v, `Schwangerschaftswoche ${Math.round(week)}`, `Week ${Math.round(week)} of pregnancy`), acc);
  const rulerH = 88;
  const textH = f.narrow ? 44 : 58;
  const pic: Rect = { x: a.x + 10, y: y0, w: a.w - 20, h: a.y + a.h - y0 - rulerH - textH };
  // Gebärmutter im Schnitt mit Fruchtblase
  const cx = pic.x + pic.w / 2;
  const cy = pic.y + pic.h / 2;
  const ry = pic.h / 2 - 2;
  const rx = Math.min(pic.w / 2 - 10, ry * 1.25);
  const wall = mixColor('#d98a86', v.th.dark ? '#1a1014' : '#ffffff', v.th.dark ? 0.35 : 0.15);
  g.beginPath();
  g.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
  g.fillStyle = wall;
  g.fill();
  const wr = g.createRadialGradient(cx - rx * 0.2, cy - ry * 0.3, 4, cx, cy, rx);
  wr.addColorStop(0, v.th.dark ? '#35506b' : '#f3fafe');
  wr.addColorStop(1, v.th.dark ? '#1d3247' : '#c3e0f1');
  g.beginPath();
  g.ellipse(cx, cy, rx - 10, ry - 10, 0, 0, Math.PI * 2);
  g.fillStyle = wr;
  g.fill();
  // Plazenta rechts an der Wand
  g.save();
  g.beginPath();
  g.ellipse(cx, cy, rx - 4, ry - 4, 0, 0, Math.PI * 2);
  g.clip();
  const px = cx + rx * 0.86;
  g.beginPath();
  g.ellipse(px + rx * 0.06, cy - ry * 0.1, rx * 0.17, ry * 0.5, 0.08, 0, Math.PI * 2);
  g.fillStyle = '#a8323e';
  g.fill();
  g.restore();
  // gezeichnete Größe wächst weniger stark als in Wirklichkeit; den Maßstab zeigt das Lineal
  const room = Math.min(ry * 1.55, rx * 1.25);
  const size = room * (0.16 + 0.84 * Math.min(1, Math.sqrt(len / 51)));
  // Nabelschnur
  const ccx = cx - rx * 0.12;
  const flip = Math.max(0, Math.min(1, (week - 30) / 5)) * Math.PI * 0.94;
  const nx = ccx + (-0.15 * Math.cos(flip) - 0.12 * Math.sin(flip)) * size;
  const ny = cy + (-0.15 * Math.sin(flip) + 0.12 * Math.cos(flip)) * size;
  for (const [c, w] of [['#8a5a86', 7], ['#d9b3d4', 4.5]] as const) {
    g.beginPath();
    g.moveTo(px - rx * 0.1, cy - ry * 0.1);
    g.bezierCurveTo(cx + rx * 0.45, cy + ry * 0.95, ccx - size * 0.45, cy + ry * 0.9, nx, ny);
    g.strokeStyle = c;
    g.lineWidth = w * (0.4 + 0.6 * Math.min(1, week / 24));
    g.stroke();
  }
  if (week < 5.5) {
    g.beginPath();
    g.ellipse(ccx, cy, 7, 4.5, 0.3, 0, Math.PI * 2);
    g.fillStyle = SKIN;
    g.fill();
  } else child(v, ccx, cy, size, week);
  if (!f.narrow || a.w > 300) {
    label(v, T(v, 'Plazenta', 'placenta'), Math.min(cx + rx + 4, a.x + a.w - 12), pic.y + 12, { size: 12, align: 'right', halo: true });
    label(v, T(v, 'Fruchtwasser', 'amniotic fluid'), pic.x + 2, pic.y + 12, { size: 12, halo: true });
  }
  // Lineal in echten Zentimetern mit Kirsche und Apfel
  const ly = a.y + a.h - textH - 20;
  const lx = a.x + 18;
  const lw = a.w - 36;
  const X = (cm: number) => lx + (cm / 55) * lw;
  g.strokeStyle = v.th.axis;
  g.lineWidth = 1.5;
  g.beginPath();
  g.moveTo(X(0), ly);
  g.lineTo(X(55), ly);
  for (let c = 0; c <= 55; c += 5) {
    g.moveTo(X(c), ly);
    g.lineTo(X(c), ly + (c % 10 ? 4 : 7));
  }
  g.stroke();
  for (let c = 0; c <= 50; c += 10) label(v, c === 50 ? '50 cm' : String(c), X(c), ly + 15, { size: 11, align: 'center', color: v.th.muted });
  roundRect(g, X(0), ly - 13, Math.max(3, X(len) - X(0)), 9, 4);
  g.fillStyle = v.hide ? withAlpha(v.th.muted, 0.35) : acc;
  g.fill();
  const cm = (c: number) => (lw / 55) * c;
  const aw = cm(11.5);
  if (!photo(v, 'apfel', { x: X(54.5) - aw, y: ly - 16 - aw, w: aw, h: aw })) {
    g.beginPath();
    g.arc(X(50), ly - 16 - cm(4), cm(4), 0, Math.PI * 2);
    g.fillStyle = '#c8303a';
    g.fill();
  }
  const kw = cm(4.4);
  if (!photo(v, 'kirsche', { x: X(54.5) - aw - kw - 6, y: ly - 16 - kw, w: kw, h: kw })) {
    g.beginPath();
    g.arc(X(41), ly - 16 - cm(1.2), cm(1.2), 0, Math.PI * 2);
    g.fillStyle = '#8f1023';
    g.fill();
  }
  label(v, v.hide ? T(v, 'Länge: ?', 'Length: ?') : `${T(v, 'Länge etwa', 'Length about')} ${v.fmt.num(len, len < 10 ? 1 : 0)} cm`, X(0), ly - 25, { size: 13.5, weight: 700 });
  paragraph(v, v.hide ? T(v, 'Was kann sich in dieser Woche schon entwickelt haben? Begründe.', 'What may already have developed by this week? Give reasons.') : loc(v, [...MILESTONES].reverse().find((m) => Math.round(week) >= m.from)!.text), a.x + 14, a.y + a.h - textH + 6, a.w - 28, { size: 13, maxH: textH - 8 });

  const col = v.th.series[0]!;
  const ax = chart(v, b, {
    title: v.hide ? T(v, 'Masse: ?', 'Mass: ?') : mass < 1 ? T(v, 'Masse: unter 1 g', 'Mass: below 1 g') : T(v, `Masse etwa ${v.fmt.num(Math.round(mass), 0)} g`, `Mass about ${v.fmt.num(Math.round(mass), 0)} g`),
    accent: col,
    x0: 4,
    x1: 40,
    y1: 3500,
    xTicks: [4, 10, 20, 30, 40],
    yTicks: [0, 1000, 2000, 3000],
    xLabel: T(v, 'Woche seit der letzten Blutung', 'week since the last period'),
    yLabel: T(v, 'Masse in g', 'mass in g'),
  });
  if (v.hide) veil(v, { x: ax.left + 8, y: ax.top + 2, w: ax.right - ax.left - 16, h: ax.bottom - ax.top - 10 }, T(v, 'Wann nimmt es am schnellsten zu?', 'When does it gain mass fastest?'));
  else curve(v, ax, 40, massAt, col, { x0: 4, fill: true });
  handle(v, ax, week, v.hide ? null : mass, col);
  v.grab('woche', { x: ax.left - 10, y: ax.top - 8, w: ax.right - ax.left + 20, h: ax.bottom - ax.top + 26 }, (q) => set(Math.max(4, Math.min(40, Math.round(ax.invX(q))))));
}

/* ---------- Plazenta ---------- */

export const SUB_NAMES: Record<Substance, { de: string; en: string }> = {
  sauerstoff: L('Sauerstoff', 'Oxygen'),
  zucker: L('Traubenzucker', 'Glucose'),
  antikoerper: L('Antikörper', 'Antibodies'),
  kohlendioxid: L('Kohlenstoffdioxid', 'Carbon dioxide'),
  harnstoff: L('Harnstoff', 'Urea'),
  alkohol: L('Alkohol', 'Alcohol'),
  blutzellen: L('Rote Blutzellen', 'Red blood cells'),
};
const SUB_TEXT: Record<Substance, { de: string; en: string }> = {
  sauerstoff: L('Das Ungeborene atmet noch nicht mit der Lunge. Der Sauerstoff kommt aus dem Blut der Mutter.', 'The unborn child does not breathe with its lungs yet. The oxygen comes from the mother’s blood.'),
  zucker: L('Nährstoffe wie Traubenzucker liefern Energie und Baustoffe zum Wachsen.', 'Nutrients such as glucose supply energy and building material for growth.'),
  antikoerper: L('Antikörper der Mutter schützen das Kind noch einige Monate nach der Geburt vor Infektionen.', 'The mother’s antibodies protect the child from infections for some months after birth.'),
  kohlendioxid: L('Abfallstoffe gehen den umgekehrten Weg. Die Mutter atmet das Kohlenstoffdioxid aus.', 'Waste goes the other way. The mother breathes out the carbon dioxide.'),
  harnstoff: L('Harnstoff gelangt ins Blut der Mutter. Ihre Nieren scheiden ihn aus.', 'Urea passes into the mother’s blood. Her kidneys excrete it.'),
  alkohol: L('Die Plazenta hält Alkohol nicht auf. Er kann die Entwicklung von Gehirn und Organen dauerhaft schädigen. Eine sichere Menge ist nicht bekannt.', 'The placenta does not stop alcohol. It can permanently damage the development of brain and organs. No safe amount is known.'),
  blutzellen: L('Blutzellen sind zu groß. Das Blut von Mutter und Kind vermischt sich in der Regel nicht.', 'Blood cells are too large. The blood of mother and child does not normally mix.'),
};
const SUB_COLOR: Record<Substance, string> = { sauerstoff: '#2f7fe0', zucker: '#e08a1e', antikoerper: '#7a4fb5', kohlendioxid: '#5f6b7a', harnstoff: '#b39a1f', alkohol: '#c02f86', blutzellen: '#c8303a' };

export function particle(v: PanelView, s: Substance, x: number, y: number, q: number): void {
  const g = v.g;
  const c = SUB_COLOR[s];
  g.save();
  g.translate(x, y);
  const ball = (dx: number, dy: number, rr: number, col: string) => {
    g.beginPath();
    g.arc(dx, dy, rr, 0, Math.PI * 2);
    g.fillStyle = col;
    g.fill();
    g.strokeStyle = withAlpha('#ffffff', 0.75);
    g.lineWidth = 1;
    g.stroke();
  };
  if (s === 'blutzellen') {
    g.beginPath();
    g.ellipse(0, 0, q * 1.5, q * 1.15, 0.3, 0, Math.PI * 2);
    g.fillStyle = c;
    g.fill();
    g.beginPath();
    g.ellipse(0, 0, q * 0.7, q * 0.5, 0.3, 0, Math.PI * 2);
    g.fillStyle = withAlpha('#7d1420', 0.5);
    g.fill();
  } else if (s === 'sauerstoff') {
    ball(-q * 0.4, 0, q * 0.55, c);
    ball(q * 0.4, 0, q * 0.55, c);
  } else if (s === 'kohlendioxid') {
    ball(-q * 0.75, 0, q * 0.45, '#2f7fe0');
    ball(q * 0.75, 0, q * 0.45, '#2f7fe0');
    ball(0, 0, q * 0.55, '#39424e');
  } else if (s === 'zucker' || s === 'harnstoff') {
    const n = s === 'zucker' ? 6 : 4;
    g.beginPath();
    for (let i = 0; i < n; i++) g.lineTo(Math.cos((i / n) * 6.2832) * q * 0.85, Math.sin((i / n) * 6.2832) * q * 0.85);
    g.closePath();
    g.fillStyle = c;
    g.fill();
    g.strokeStyle = withAlpha('#ffffff', 0.75);
    g.lineWidth = 1;
    g.stroke();
  } else if (s === 'antikoerper') {
    g.strokeStyle = c;
    g.lineWidth = q * 0.42;
    g.lineCap = 'round';
    g.beginPath();
    g.moveTo(0, q * 0.9);
    g.lineTo(0, 0);
    g.lineTo(-q * 0.7, -q * 0.8);
    g.moveTo(0, 0);
    g.lineTo(q * 0.7, -q * 0.8);
    g.stroke();
  } else {
    ball(-q * 0.55, q * 0.2, q * 0.45, '#39424e');
    ball(q * 0.1, -q * 0.15, q * 0.45, '#39424e');
    ball(q * 0.7, q * 0.2, q * 0.4, c);
  }
  g.restore();
}

export function drawPlacenta(v: PanelView, r: Rect, sub: Substance): void {
  const g = v.g;
  const f = frame(r);
  const [a, b] = split(r, f, 0.6, 0.5);
  const acc = v.th.series[1]!;
  card(v, a, acc);
  const y0 = cardTitle(v, a, T(v, 'In der Plazenta: zwei getrennte Kreisläufe', 'In the placenta: two separate circulations'), acc, T(v, 'In der Plazenta', 'In the placenta'));
  const m: Rect = { x: a.x + 10, y: y0 + 2, w: a.w - 20, h: a.y + a.h - y0 - 12 };
  g.save();
  roundRect(g, m.x, m.y, m.w, m.h, 10);
  g.clip();
  // Blut der Mutter umspült die Zotte
  const bg = g.createLinearGradient(0, m.y, 0, m.y + m.h);
  bg.addColorStop(0, v.th.dark ? '#5b2029' : '#f6c9c6');
  bg.addColorStop(1, v.th.dark ? '#45171f' : '#eeaaa8');
  g.fillStyle = bg;
  g.fillRect(m.x, m.y, m.w, m.h);
  const my = m.y + m.h * 0.5;
  // Zotte mit dünner Wand
  const top = (x: number) => my + Math.sin(((x - m.x) / m.w) * 9) * 5;
  const wallH = 12;
  g.beginPath();
  g.moveTo(m.x, m.y + m.h);
  for (let i = 0; i <= 50; i++) g.lineTo(m.x + (i / 50) * m.w, top(m.x + (i / 50) * m.w));
  g.lineTo(m.x + m.w, m.y + m.h);
  g.closePath();
  g.fillStyle = v.th.dark ? '#3a2a3f' : '#f5e4ef';
  g.fill();
  g.beginPath();
  for (let i = 0; i <= 50; i++) g.lineTo(m.x + (i / 50) * m.w, top(m.x + (i / 50) * m.w) + wallH / 2);
  g.strokeStyle = v.th.dark ? '#b27aa6' : '#c98bbd';
  g.lineWidth = wallH;
  g.stroke();
  // Gefäß des Kindes
  const vy = m.y + m.h * 0.79;
  const vh = m.h * 0.2;
  g.beginPath();
  g.moveTo(m.x, vy);
  g.lineTo(m.x + m.w, vy);
  g.strokeStyle = '#a8434c';
  g.lineWidth = vh + 6;
  g.stroke();
  g.strokeStyle = v.th.dark ? '#6b2b34' : '#f2b6b4';
  g.lineWidth = vh;
  g.stroke();
  // Blutzellen treiben in beiden Kreisläufen
  const t = v.still ? 0 : v.time;
  const q = Math.max(7, Math.min(11, m.h * 0.045));
  const flow = (i: number, n: number, sp: number) => m.x + ((((i / n) * (m.w + 40) + t * sp) % (m.w + 40)) + m.w + 40) % (m.w + 40) - 20;
  g.globalAlpha = sub === 'blutzellen' ? 1 : 0.5;
  for (let i = 0; i < 9; i++) particle(v, 'blutzellen', flow(i, 9, 22), m.y + m.h * (0.17 + 0.2 * ((i * 0.37) % 1)), q);
  for (let i = 0; i < 6; i++) particle(v, 'blutzellen', flow(i, 6, -22), vy + vh * 0.28 * Math.sin(i * 2.3), q * 0.9);
  g.globalAlpha = 1;
  // gewählter Stoff
  const way = PASSAGE[sub];
  if (!v.hide && sub !== 'blutzellen') {
    const n = 8;
    for (let i = 0; i < n; i++) {
      const u = (i / n + t * 0.11) % 1;
      const down = way === 'kind';
      const e = u * u * (3 - 2 * u);
      const ya = m.y + m.h * 0.24;
      const y = down ? ya + (vy - ya) * e : vy + (ya - vy) * e;
      g.globalAlpha = Math.min(1, Math.min(u, 1 - u) * 9);
      particle(v, sub, m.x + m.w * (0.08 + 0.84 * ((i * 0.618) % 1)) + Math.sin(t + i) * 5, y, q);
    }
    g.globalAlpha = 1;
  }
  g.restore();
  const tag = (s: string, y: number) => {
    const w = Math.min(m.w - 16, 14 + measure(v, s, 12.5, 650));
    roundRect(g, m.x + 8, y, w, 21, 7);
    g.fillStyle = withAlpha(v.th.dark ? '#10161f' : '#ffffff', 0.86);
    g.fill();
    label(v, s, m.x + 14, y + 11, { size: 12.5, weight: 650 });
  };
  tag(T(v, 'Blut der Mutter', 'mother’s blood'), m.y + 7);
  tag(T(v, 'dünne Trennwand', 'thin barrier'), my + wallH + 4);
  tag(T(v, 'Blut des Kindes', 'child’s blood'), m.y + m.h - 26);

  const c = SUB_COLOR[sub];
  card(v, b, c);
  const y1 = cardTitle(v, b, T(v, 'Was kommt hindurch?', 'What gets through?'), c);
  const ch = f.narrow ? 30 : 32;
  const cw = (b.w - 28 - 8) / 2;
  SUBSTANCES.forEach((s, i) => {
    const q2: Rect = { x: b.x + 14 + (i % 2) * (cw + 8), y: y1 + 2 + Math.floor(i / 2) * (ch + 7), w: i === SUBSTANCES.length - 1 ? 2 * cw + 8 : cw, h: ch };
    chip(v, q2, loc(v, SUB_NAMES[s]), s === sub, SUB_COLOR[s], 13);
    v.hit(`stoff-${s}`, q2, loc(v, SUB_NAMES[s]));
  });
  let y = y1 + 4 * (ch + 7) + 8;
  const verdict = v.hide ? '?' : way === 'kind' ? T(v, 'Mutter → Kind', 'mother → child') : way === 'mutter' ? T(v, 'Kind → Mutter', 'child → mother') : T(v, 'kommt nicht hindurch', 'does not get through');
  particle(v, sub, b.x + 28, y + 12, 9);
  label(v, verdict, b.x + 50, y + 12, { size: 16, weight: 700 });
  y += 32;
  paragraph(v, v.hide ? T(v, 'Gelangt dieser Stoff durch die Trennwand? In welche Richtung? Begründe.', 'Does this substance pass the barrier? In which direction? Give reasons.') : loc(v, SUB_TEXT[sub]), b.x + 14, y, b.w - 28, { size: 14, maxH: b.y + b.h - y - 8 });
}
