/** Ansicht „Calvin-Zyklus“: Kreis mit C-Atomen als Kugeln, Zähler für CO₂, ATP und NADPH. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { chip, fit, fluidCard, frame, label, plate, split, T, type PanelView } from '../../../sim-core/bio';
import { arrow, ball, block, C, carbonChain, info } from './draw';
import { calvinBalance, CYCLE } from './model';

export interface CalvinScene {
  turns: number;
  /** 0 Überblick, 1 Fixierung, 2 Reduktion, 3 Rückbildung, 4 G3P verlässt den Zyklus */
  stage: number;
  light: boolean;
}

const STAGE = [
  { de: 'Überblick', en: 'Overview' },
  { de: 'Fixierung', en: 'Fixation' },
  { de: 'Reduktion', en: 'Reduction' },
  { de: 'Rückbildung', en: 'Regeneration' },
  { de: 'Zucker verlässt', en: 'Sugar leaves' },
] as const;

const TEXT = [
  { de: 'Drei Umdrehungen: 3 CO₂ werden gebunden, ein G3P mit 3 C-Atomen bleibt übrig. Die Zahlen an den Kugeln gelten für drei Umdrehungen.', en: 'Three turns: 3 CO₂ are fixed and one G3P with 3 C atoms is left over. The numbers at the balls count three turns.' },
  { de: 'Das Enzym Rubisco hängt CO₂ an RuBP (5\u00a0C). Das Produkt zerfällt sofort in zwei Moleküle mit je 3 C (PGA).', en: 'The enzyme Rubisco attaches CO₂ to RuBP (5\u00a0C). The product splits at once into two molecules with 3 C each (PGA).' },
  { de: 'PGA bekommt Energie von ATP und Elektronen von NADPH. So entsteht der Zucker G3P (3\u00a0C).', en: 'PGA gets energy from ATP and electrons from NADPH. This forms the sugar G3P (3\u00a0C).' },
  { de: 'Fünf G3P (15\u00a0C) werden mit ATP wieder zu drei RuBP (15\u00a0C). Der Kreis ist geschlossen.', en: 'Five G3P (15\u00a0C) are turned back into three RuBP (15\u00a0C) using ATP. The circle is closed.' },
  { de: 'Ein G3P verlässt den Zyklus. Aus zwei G3P kann die Zelle Glucose aufbauen. Direkt entsteht im Zyklus keine Glucose.', en: 'One G3P leaves the cycle. From two G3P the cell can build glucose. The cycle does not make glucose directly.' },
] as const;

/** Station des Kreises: Name, Zahl × C-Atome und Kugelketten */
function station(v: PanelView, x: number, y: number, name: string, count: number, c: number, ch: number, k: number, on: boolean, above: boolean): void {
  const cols = count > 3 ? 2 : 1;
  const rows = Math.ceil(count / cols);
  const r = (count > 3 ? 5 : 6.2) * k;
  const cw = (c - 1) * r * 1.7 + 2 * r;
  const h = rows * r * 2.15;
  const w = cols * cw + (cols - 1) * 7 * k + 16 * k;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.dark ? '#18222f' : '#ffffff', 0.93);
  g.strokeStyle = on ? v.th.series[3]! : withAlpha(v.th.text, 0.18);
  g.lineWidth = on ? 3 : 1;
  roundRect(g, x - w / 2, y - h / 2 - 4, w, h + 8, 10);
  g.fill();
  g.stroke();
  g.restore();
  // die ersten `ch` Ketten tragen das neu gebundene C-Atom
  for (let i = 0; i < count; i++) {
    const px = x - w / 2 + 8 * k + cw / 2 + (i % cols) * (cw + 7 * k);
    carbonChain(v, px, y - h / 2 + r * 1.08 + Math.floor(i / cols) * r * 2.15, c, r, i < ch ? 1 : 0);
  }
  const t = `${v.hide ? '?' : count} ${name} (${c} C)`;
  label(v, t, x, above ? y - h / 2 - 14 : y + h / 2 + 15, { size: 13, weight: 700, align: 'center', halo: true });
}

function scene(v: PanelView, r: Rect, s: CalvinScene): void {
  const g = v.g;
  const c = C(v);
  const k = Math.min(1.2, r.w / 420, (r.h - 40) / 330);
  // Stufenwahl oben
  const names = STAGE.slice(1, 4);
  const cw = (r.w - 24 - 12) / 3;
  names.forEach((n, i) => {
    const q: Rect = { x: r.x + 12 + i * (cw + 6), y: r.y + 10, w: cw, h: 28 };
    chip(v, q, `${i + 1} ${n[v.lang]}`, s.stage === i + 1, v.th.series[3]!, 12.5);
    v.hit(`t-${i + 1}`, q, n[v.lang]);
  });
  const cx = r.x + r.w / 2;
  const cy = r.y + 44 + (r.h - 44) * 0.48;
  const R = Math.min(r.w * 0.34, (r.h - 44) * 0.33);
  const pos = (deg: number): [number, number] => [cx + Math.cos((deg * Math.PI) / 180) * R, cy + Math.sin((deg * Math.PI) / 180) * R];
  const on = s.light;
  const col = (st: number) => (!on ? withAlpha(v.th.muted, 0.4) : s.stage === st ? v.th.series[3]! : withAlpha(v.th.text, s.stage ? 0.28 : 0.55));
  // drei Bögen im Uhrzeigersinn: RuBP (oben) → PGA (rechts unten) → G3P (links unten) → RuBP
  ([
    [1, -55, 5],
    [2, 62, 115],
    [3, 185, 238],
  ] as const).forEach(([st, a0, a1]) => {
    g.save();
    g.strokeStyle = col(st);
    g.lineWidth = s.stage === st ? 6 : 4;
    g.beginPath();
    g.arc(cx, cy, R, (a0 * Math.PI) / 180, (a1 * Math.PI) / 180);
    g.stroke();
    g.restore();
    const [x, y] = pos(a1 + 4);
    const a = ((a1 + 94) * Math.PI) / 180;
    arrow(v, x - Math.cos(a) * 10, y - Math.sin(a) * 10, x, y, col(st), 4);
    // wandernde C-Kugel
    if (on && !v.still && (s.stage === 0 || s.stage === st)) {
      const [px, py] = pos(a0 + ((v.time * 0.25 + st / 3) % 1) * (a1 - a0));
      ball(v, px, py, 5.5 * k, c.carbon);
    }
  });
  const [ax, ay] = pos(-90);
  const [bx, by] = pos(35);
  const [dx, dy] = pos(145);
  station(v, ax, ay + 6 * k, 'RuBP', CYCLE.rubp.count, CYCLE.rubp.c, 0, k, s.stage === 3 || s.stage === 1, true);
  station(v, bx, by, 'PGA', CYCLE.pga.count, CYCLE.pga.c, CYCLE.co2.count, k, s.stage === 1 || s.stage === 2, false);
  station(v, dx, dy, 'G3P', CYCLE.g3p.count, CYCLE.g3p.c, 0, k, s.stage >= 2, false);

  const tag = (x: number, y: number, t: string, color: string, active: boolean) => {
    const w = Math.min(96 * Math.max(0.85, k), r.w * 0.28);
    const q: Rect = { x: Math.max(r.x + 4, Math.min(r.x + r.w - w - 4, x - w / 2)), y: y - 11, w, h: 22 };
    plate(v, q, v.hide ? t.replace(/^\d+/, '?') : t, color, 12.5, active);
  };
  // Eintritt von CO₂
  const [ix, iy] = pos(-38);
  const qx = Math.min(r.x + r.w - 34 * k, ix + 40 * k);
  const qy = iy - 30 * k;
  for (let i = 0; i < 3; i++) ball(v, qx - 12 * k + i * 12 * k, qy, 6 * k, c.green);
  label(v, v.hide ? '? CO₂' : '3 CO₂', qx, qy - 16, { size: 13, weight: 750, align: 'center', color: c.green, halo: true });
  arrow(v, qx - 10 * k, qy + 10 * k, ix + 2, iy + 2, on ? c.green : withAlpha(v.th.muted, 0.4), 2.5);
  // Verbrauch von ATP und NADPH: rechts bei der Reduktion, links bei der Rückbildung
  tag(cx, cy + R * 0.42, '6 ATP', c.atp, s.stage === 2);
  tag(cx, cy + R * 0.42 + 25, '6 NADPH', c.nadph, s.stage === 2);
  tag(cx - R * 0.42, cy - R * 0.12, '3 ATP', c.atp, s.stage === 3);
  // Austritt von G3P nach unten
  const ox = Math.max(r.x + 48 * k, dx - 22 * k);
  const oy = Math.min(r.y + r.h - 30, dy + 88 * k);
  arrow(v, ox, dy + 46 * k, ox, oy - 12 * k, on ? c.green : withAlpha(v.th.muted, 0.4), s.stage === 4 ? 5 : 2.5);
  if (s.stage === 4) block(v, ox - 24 * k, oy - 11 * k, 48 * k, 22 * k, v.th.series[3]!, 10, 0.5);
  carbonChain(v, ox, oy, 3, 6.2 * k, 0);
  label(v, v.hide ? T(v, '? G3P raus', '? G3P out') : T(v, '1 G3P raus', '1 G3P out'), ox, oy + 17, { size: 13, weight: 750, align: 'center', halo: true });
  if (!on) {
    const t = T(v, 'Licht aus: Der Zyklus steht', 'Light off: the cycle stops');
    plate(v, { x: cx - Math.min(r.w - 24, 230) / 2, y: cy - R * 0.5 - 14, w: Math.min(r.w - 24, 230), h: 28 }, t, v.th.series[1]!, fit(v, t, 13, 220), true);
  }
}

export function drawCalvin(v: PanelView, r: Rect, s: CalvinScene): void {
  const f = frame(r);
  const [a, b] = split(r, f, 0.64, 0.62);
  fluidCard(v, a, () => scene(v, a, s));
  const bal = calvinBalance(s.turns, s.light);
  const n = (x: number) => v.fmt.num(x, 0);
  const title = STAGE[s.stage]![v.lang];
  const text = v.hide
    ? T(v, 'Wie viel ATP und NADPH braucht der Zyklus je CO₂? Rechne, dann decke auf.', 'How much ATP and NADPH does the cycle need per CO₂? Work it out, then reveal.')
    : !s.light
      ? T(v, 'Ohne Licht gehen ATP und NADPH bald aus. Dann bleibt auch der Zyklus stehen, obwohl er selbst kein Licht aufnimmt.', 'Without light ATP and NADPH soon run out. Then the cycle stops too, although it absorbs no light itself.')
      : TEXT[s.stage]![v.lang];
  const rounds = T(v, `Nach ${s.turns} ${s.turns === 1 ? 'Umdrehung' : 'Umdrehungen'}`, `After ${s.turns} ${s.turns === 1 ? 'turn' : 'turns'}`);
  info(v, b, title, v.th.series[3]!, text, [
    { name: rounds, value: '' },
    { name: T(v, 'CO₂ gebunden', 'CO₂ fixed'), value: n(bal.co2) },
    { name: T(v, 'ATP verbraucht', 'ATP used'), value: n(bal.atp) },
    { name: T(v, 'NADPH verbraucht', 'NADPH used'), value: n(bal.nadph) },
    { name: T(v, 'G3P abgegeben', 'G3P released'), value: n(bal.g3p) },
    { name: T(v, 'C-Atome Überschuss', 'spare C atoms'), value: n(bal.waiting) },
  ].map((z, i) => (i ? z : { name: z.name, value: '' })));
}
