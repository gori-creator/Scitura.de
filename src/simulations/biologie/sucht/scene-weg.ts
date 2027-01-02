/** Ansicht „Der Weg heraus“: zwei Pfade in einer Wiese und wo man Hilfe findet. */
import { mixColor, roundRect, seededRandom, withAlpha, type Rect } from '../../../sim-core';
import { L, T, card, cardTitle, fit, frame, label, loc, measure, meter, paragraph, split, veil, type BiText, type PanelView } from '../../../sim-core/bio';
import { newPath, oldPath, WEEKS } from './model';
import { bench, phone, photoAt, tree } from './draw';

export const HELP: readonly BiText[] = [
  L('allein', 'alone'),
  L('mit Freunden oder Familie', 'with friends or family'),
  L('mit Vertrauensperson', 'with a trusted adult'),
  L('mit Beratungsstelle', 'with a counselling centre'),
];

/** Angebote in Deutschland; vor jeder Veröffentlichung erneut prüfen */
export const LINES: readonly { name: BiText; number: string; note: BiText }[] = [
  { name: L('Nummer gegen Kummer', 'Nummer gegen Kummer (children, teens)'), number: '116 111', note: L('kostenlos · Mo–Sa 14–20 Uhr', 'free · Mon–Sat 2–8 pm') },
  { name: L('TelefonSeelsorge', 'TelefonSeelsorge'), number: '0800 111 0 111 · 0800 111 0 222', note: L('kostenlos', 'free') },
  { name: L('BIÖG-Infotelefon Suchtvorbeugung', 'BIÖG information line on prevention'), number: '0221 892031', note: L('normale Gesprächskosten', 'normal call charges') },
  { name: L('Bei akuter Gefahr', 'In immediate danger'), number: '112', note: L('Notruf', 'emergency call') },
];

type P = readonly [number, number];
const bez = (a: P, b: P, c: P, d: P, t: number): [number, number] => {
  const u = 1 - t;
  return [0, 1].map((i) => u * u * u * a[i]! + 3 * u * u * t * b[i]! + 3 * u * t * t * c[i]! + t * t * t * d[i]!) as [number, number];
};

function meadow(v: PanelView, r: Rect, old: number, neu: number): void {
  const g = v.g;
  const dark = v.th.dark;
  const grass = mixColor(v.th.series[2]!, dark ? '#16301a' : '#86b45a', 0.75);
  g.save();
  roundRect(g, r.x, r.y, r.w, r.h, 12);
  g.clip();
  const gr = g.createLinearGradient(0, r.y, 0, r.y + r.h);
  gr.addColorStop(0, mixColor(grass, dark ? '#000000' : '#ffffff', 0.28));
  gr.addColorStop(1, mixColor(grass, '#000000', dark ? 0.15 : 0.08));
  g.fillStyle = gr;
  g.fillRect(r.x, r.y, r.w, r.h);
  const start: P = [r.x + r.w * 0.5, r.y + r.h + 10];
  const fork: P = [r.x + r.w * 0.5, r.y + r.h * 0.7];
  const ends: P[] = [
    [r.x + r.w * 0.2, r.y + r.h * 0.3],
    [r.x + r.w * 0.78, r.y + r.h * 0.3],
  ];
  const curves: [P, P, P, P][] = ends.map((e) => [fork, [fork[0], r.y + r.h * 0.48], [e[0], r.y + r.h * 0.55], e]);
  const soil = dark ? '#8a6b49' : '#b89263';
  // Jeder Weg läuft ab dem Start in einem Zug; der stärkere liegt oben, so zweigt der schmale glatt ab
  const width = (s: number) => Math.min(r.w, r.h) * (0.025 + 0.1 * s);
  const paths = [
    { c: curves[0]!, s: old },
    { c: curves[1]!, s: neu },
  ].sort((a, b) => a.s - b.s);
  g.lineCap = 'round';
  g.lineJoin = 'round';
  for (const edge of [true, false])
    for (const { c, s } of paths) {
      g.strokeStyle = mixColor(soil, grass, edge ? 0.5 : 0.65 * (1 - s));
      g.lineWidth = width(s) * (edge ? 1.25 : 1);
      g.beginPath();
      g.moveTo(...start);
      g.lineTo(...fork);
      g.bezierCurveTo(...c[1], ...c[2], ...c[3]);
      g.stroke();
    }
  const stem = width(Math.max(old, neu));
  // Grasbüschel: auf wenig begangenen Wegen wachsen sie nach
  const rnd = seededRandom(17);
  const blade = (x: number, y: number, s: number) => {
    const tone = rnd();
    g.strokeStyle = mixColor(grass, tone > 0.5 ? '#ffffff' : '#000000', 0.15 + 0.15 * rnd());
    g.lineWidth = 1.6;
    for (const d of [-1, 0, 1]) {
      g.beginPath();
      g.moveTo(x + d * 2, y);
      g.quadraticCurveTo(x + d * 3, y - s * 0.7, x + d * 6, y - s * (d ? 0.8 : 1));
      g.stroke();
    }
  };
  const all = curves.map((c) => Array.from({ length: 30 }, (_, i) => bez(c[0], c[1], c[2], c[3], i / 29)));
  const count = Math.round((r.w * r.h) / 520);
  for (let i = 0; i < count; i++) {
    const x = r.x + rnd() * r.w;
    const y = r.y + rnd() * r.h;
    const size = 5 + rnd() * 6;
    let keep = true;
    all.forEach((pts, k) => {
      const s = k ? neu : old;
      const near = pts.some(([px, py]) => Math.hypot(px - x, py - y) < Math.min(r.w, r.h) * 0.065);
      if (near && rnd() < s) keep = false;
    });
    if (Math.abs(x - start[0]) < stem && y > fork[1] - 5) keep = false;
    if (keep) blade(x, y, size);
  }
  g.restore();
  const s = Math.max(16, Math.min(r.w * 0.22, r.h * 0.24));
  // Ziel links: alte Gewohnheit, Ziel rechts: Neues
  photoAt(v, 'phone', ends[0]![0], ends[0]![1] - s * 0.45, s, s, () => phone(v, ends[0]![0], ends[0]![1] - s * 0.45, s));
  tree(v, ends[1]![0] - s * 0.25, ends[1]![1] + 2, s * 1.1);
  bench(v, ends[1]![0] + s * 0.42, ends[1]![1], s * 0.62);
  // in einem niedrigen Feld stehen die Schilder klein am unteren Rand, damit die Wege frei bleiben
  const low = r.h < 220;
  const size = low ? 11.5 : 13;
  const sign = (x: number, y: number, text: string) => {
    const w = measure(v, text, size, 650) + (low ? 12 : 22);
    const h = low ? 18 : 24;
    roundRect(g, x - w / 2, y - h / 2, w, h, 7);
    g.fillStyle = withAlpha(dark ? '#10161f' : '#ffffff', 0.92);
    g.fill();
    label(v, text, x, y + 0.5, { size, weight: 650, align: 'center' });
  };
  const base = r.y + r.h - (low ? 12 : 18);
  sign(low ? r.x + r.w * 0.16 : ends[0]![0], low ? base : ends[0]![1] + 24, T(v, 'alter Weg', 'old path'));
  sign(low ? r.x + r.w * 0.84 : ends[1]![0], low ? base : ends[1]![1] + 24, T(v, 'neuer Weg', 'new path'));
  sign(start[0], base, T(v, 'Auslöser', 'cue'));
}

export function drawExit(v: PanelView, r: Rect, week: number, help: number, relapse: boolean): void {
  const f = frame(r);
  const [left, right] = split(r, f, 0.56, 0.47);
  const old = oldPath(week, relapse);
  const neu = newPath(week, help);
  const col = v.th.series[2]!;

  card(v, left, col);
  const top = cardTitle(v, left, T(v, `Woche ${week} von ${WEEKS}: zwei Wege`, `Week ${week} of ${WEEKS}: two paths`), col);
  const w = left.w - 2 * f.inner;
  const bottomH = f.narrow ? 108 : 118;
  const field: Rect = { x: left.x + f.inner, y: top, w, h: left.y + left.h - top - bottomH };
  if (v.hide) veil(v, field, T(v, 'Erst überlegen: Welcher Weg wird breiter?', 'Think first: which path gets wider?'));
  else meadow(v, field, old, neu);
  let y = field.y + field.h + 8;
  meter(v, field.x, y, w, T(v, 'alter Weg (Modell)', 'old path (model)'), `${v.fmt.num(old * 100, 0)} %`, v.hide ? null : old, v.th.series[1]!);
  meter(v, field.x, y + 32, w, T(v, 'neuer Weg (Modell)', 'new path (model)'), `${v.fmt.num(neu * 100, 0)} %`, v.hide ? null : neu, col);
  y += 66;
  paragraph(
    v,
    relapse
      ? T(v, 'Rückfall: Der alte Weg ist wieder deutlicher. Der neue bleibt erhalten. Es war nicht umsonst.', 'Relapse: the old path shows more clearly again. The new one remains. It was not for nothing.')
      : T(v, `Unterstützung: ${HELP[help]!.de}. Wenig Begangenes wächst zu, verschwindet aber nicht ganz.`, `Support: ${HELP[help]!.en}. What is rarely used grows over, but does not vanish completely.`),
    field.x,
    y,
    w,
    { size: 13, maxH: left.y + left.h - y - 4 },
  );

  card(v, right, v.th.series[0]);
  y = cardTitle(v, right, T(v, 'Hier gibt es Hilfe (in Deutschland)', 'Help is available (in Germany)'), v.th.series[0], T(v, 'Hilfe in Deutschland', 'Help in Germany'));
  const x = right.x + f.inner;
  const rw = right.w - 2 * f.inner;
  const foot = f.narrow ? 68 : 82;
  const block = Math.min(80, (right.y + right.h - y - foot) / LINES.length);
  LINES.forEach((ln, i) => {
    const yy = y + i * block;
    const q: Rect = { x, y: yy + 1, w: rw, h: block - 5 };
    roundRect(v.g, q.x, q.y, q.w, q.h, 9);
    v.g.fillStyle = withAlpha(i === LINES.length - 1 ? v.th.series[1]! : v.th.series[0]!, v.th.dark ? 0.16 : 0.08);
    v.g.fill();
    const name = loc(v, ln.name);
    const note = loc(v, ln.note);
    label(v, name, x + 9, q.y + q.h * 0.18, { size: fit(v, name, 12.5, rw - 16), color: v.th.muted });
    label(v, ln.number, x + 9, q.y + q.h * 0.5, { size: fit(v, ln.number, 16, rw - 16, 750), weight: 750 });
    label(v, note, x + 9, q.y + q.h * 0.82, { size: fit(v, note, 11.5, rw - 16), color: v.th.muted });
  });
  paragraph(
    v,
    T(v, 'Wer in der Familie eine Sucht erlebt, ist nicht schuld und darf sich Hilfe holen. Körperlicher Entzug kann gefährlich sein und gehört in ärztliche Hände.', 'If someone in your family is addicted, it is not your fault and you may ask for help. Physical withdrawal can be dangerous and belongs in medical hands.'),
    x,
    right.y + right.h - foot + 4,
    rw,
    { size: 12.5, maxH: foot - 8 },
  );
}
