/** Ansichten „Kettenreaktion“ (mit Steuerstäben) und „Moderator“. */
import { withAlpha, type Rect } from '../../../sim-core';
import { badColor, box, card, columns, dot, line, mainColor, note, nucleus, okColor, say, segment, table, text, title, warnColor, type View } from './common';
import { chain, collisionsNeeded, E_FAST, E_THERMAL, MOD_A, multiplication, xi, type ModId } from './model';
import { photoGrid } from './tiles';

export const NU = 2.5;
export const COLS = 16;
export const ROWS = 9;
export const MAXGEN = 10;

export interface ChainState {
  /** Anteil der Neutronen, den die Steuerstäbe schlucken (%) */
  stab: number;
  /** Anteil, der entweicht (%) */
  leck: number;
  split: readonly boolean[];
  active: readonly number[];
  history: readonly number[];
  fissions: number;
}

export const probability = (s: Pick<ChainState, 'stab' | 'leck'>): number => (1 - s.stab / 100) * (1 - s.leck / 100);
export const factor = (s: Pick<ChainState, 'stab' | 'leck'>): number => multiplication(NU, probability(s));
export const chainState = (k: number): 'sub' | 'crit' | 'sup' => (Math.abs(k - 1) < 0.03 ? 'crit' : k < 1 ? 'sub' : 'sup');

export const STATE_TEXT = {
  sub: ['unterkritisch – die Reaktion erlischt', 'subcritical – the reaction dies out'],
  crit: ['kritisch – gleichbleibende Leistung', 'critical – constant power'],
  sup: ['überkritisch – die Reaktion wächst', 'supercritical – the reaction grows'],
} as const;

function grid(v: View, r: Rect, s: ChainState): void {
  const th = v.th;
  card(v, r);
  const cw = (r.w - 16) / COLS;
  const ch = (r.h - 16) / ROWS;
  const rad = Math.min(cw, ch) * 0.34;
  if (rad <= 0) return;
  const hotSet = new Set(s.active);
  for (let i = 0; i < COLS * ROWS; i++) {
    const x = r.x + 8 + ((i % COLS) + 0.5) * cw;
    const y = r.y + 8 + (Math.floor(i / COLS) + 0.5) * ch;
    if (!s.split[i]) nucleus(v, x, y, rad, okColor(v));
    else {
      const hot = hotSet.has(i);
      for (const d of [-1, 1]) nucleus(v, x + d * rad * 0.6, y + d * rad * 0.25, rad * 0.62, hot ? badColor(v) : th.muted);
    }
  }
}

function bars(v: View, r: Rect, s: ChainState): void {
  const th = v.th;
  card(v, r);
  const k = factor(s);
  const x0 = r.x + 36;
  const x1 = r.x + r.w - 10;
  const y0 = r.y + r.h - 34;
  const y1 = r.y + 30;
  const max = Math.min(80, Math.max(8, ...s.history, chain(1, k, MAXGEN)));
  const X = (g: number) => x0 + ((g + 0.5) / (MAXGEN + 1)) * (x1 - x0);
  const Y = (n: number) => y0 - (Math.min(max, n) / max) * (y0 - y1);
  for (let i = 0; i <= 4; i++) {
    const n = (max * i) / 4;
    segment(v, x0, Y(n), x1, Y(n), withAlpha(th.text, 0.1), 1);
    text(v, v.fmt.num(n, 0), x0 - 6, Y(n) + 4, { size: 12, color: th.muted, align: 'right' });
  }
  const bw = ((x1 - x0) / (MAXGEN + 1)) * 0.6;
  s.history.forEach((n, g) => {
    v.g.fillStyle = withAlpha(badColor(v), 0.75);
    v.g.fillRect(X(g) - bw / 2, Y(n), bw, y0 - Y(n));
  });
  const g2 = v.g;
  g2.save();
  g2.strokeStyle = mainColor(v);
  g2.lineWidth = 2;
  g2.setLineDash([6, 5]);
  g2.beginPath();
  for (let g = 0; g <= MAXGEN; g += 0.25) {
    const y = Y(chain(1, k, g));
    if (g === 0) g2.moveTo(X(g), y);
    else g2.lineTo(X(g), y);
  }
  g2.stroke();
  g2.restore();
  for (let g = 0; g <= MAXGEN; g += 2) text(v, String(g), X(g), y0 + 16, { size: 12, color: th.muted, align: 'center' });
  segment(v, x0, y0, x1, y0, th.muted, 1);
  line(v, say(v, 'Neutronen je Generation (gestrichelt: kⁿ)', 'neutrons per generation (dashed: kⁿ)'), r.x + 10, r.y + 18, r.w - 20, { size: 12, weight: 700 });
  text(v, say(v, 'Generation n', 'generation n'), x1, y0 + 30, { size: 12, color: th.muted, align: 'right' });
}

export function drawChain(v: View, r: Rect, s: ChainState): void {
  title(v, say(v, 'Kettenreaktion: Wie groß ist k?', 'Chain reaction: how large is k?'), r.w);
  const { left, right, wide } = columns(v, r, 32, 0.55);
  const gh = wide ? Math.min(left.h * 0.6, (left.w * ROWS) / COLS + 16) : Math.min(left.h * 0.22, (left.w * ROWS) / COLS + 16);
  grid(v, { x: left.x, y: left.y, w: left.w, h: gh }, s);
  const bh = wide ? left.h - gh - 8 : Math.min(left.h * 0.25, 210);
  bars(v, { x: left.x, y: left.y + gh + 8, w: left.w, h: bh }, s);
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  let y = wide ? right.y : left.y + gh + bh + 16;
  const k = factor(s);
  const stateKey = chainState(k);
  const pct = (z: number) => `${v.fmt.num(z, 0)}\u00a0%`;
  const rows: string[][] = [
    [say(v, 'Neutronen je Spaltung ν', 'neutrons per fission ν'), v.fmt.fixed(NU, 1)],
    [say(v, 'entweichen', 'escape'), pct(s.leck)],
    [say(v, 'von Stäben geschluckt', 'taken by rods'), pct(s.stab)],
    [say(v, 'k = ν · Anteil übrig', 'k = ν · share left'), v.hidden ? '?' : v.fmt.fixed(k, 2)],
  ];
  y += table(v, x, y, w, [say(v, 'Größe', 'quantity'), say(v, 'Wert', 'value')], rows, { widths: [2, 1], mark: 3 }) + 8;
  if (!v.hidden) {
    y += note(v, x, y, w, STATE_TEXT[stateKey][v.lang === 'de' ? 0 : 1], stateKey === 'sup' ? badColor(v) : stateKey === 'crit' ? okColor(v) : warnColor(v)) + 8;
  }
  y += note(
    v,
    x,
    y,
    w,
    say(
      v,
      'Modell: Jedes übrige Neutron spaltet einen noch ganzen Kern. Im Reaktor bremst der Moderator die Neutronen; auch Uran-238 schluckt viele.',
      'Model: every remaining neutron splits an unsplit nucleus. In a reactor the moderator slows the neutrons; uranium-238 also absorbs many.',
    ),
  ) + 8;
  photoGrid(v, x, y, w, r.y + r.h - 8, ['pellets', 'steuerstaebe', 'brennelement', 'reactor'], 160);
}

/* ---------------- Moderator ---------------- */

export interface ModeratorState {
  mod: ModId;
  /** Zahl der bisherigen Stöße */
  n: number;
  /** Ort des Neutrons (0–1) */
  x: number;
  y: number;
}

export const energyOf = (mod: ModId, n: number): number => Math.max(E_THERMAL, E_FAST * Math.exp(-xi(MOD_A[mod]) * n));

export function evText(v: Pick<View, 'fmt'>, e: number): string {
  if (e >= 1e6) return `${v.fmt.num(e / 1e6, 2)}\u00a0MeV`;
  if (e >= 1e3) return `${v.fmt.num(e / 1e3, 1)}\u00a0keV`;
  return `${v.fmt.num(e, e >= 1 ? 1 : 3)}\u00a0eV`;
}

export const MOD_NAME: Record<ModId, readonly [string, string]> = {
  wasser: ['Wasser (Wasserstoff)', 'water (hydrogen)'],
  graphit: ['Graphit (Kohlenstoff)', 'graphite (carbon)'],
  blei: ['Blei', 'lead'],
};

export function drawModerator(v: View, r: Rect, s: ModeratorState): void {
  const th = v.th;
  const lang = v.lang === 'de' ? 0 : 1;
  title(v, `${say(v, 'Moderator', 'Moderator')}: ${MOD_NAME[s.mod][lang]}`, r.w);
  const { left, right, wide } = columns(v, r, 32, 0.55);
  const bh = wide ? left.h * 0.56 : Math.min(left.h * 0.26, 210);
  const bx: Rect = { x: left.x, y: left.y, w: left.w, h: bh };
  card(v, bx, mainColor(v));
  const A = MOD_A[s.mod];
  const rN = A === 1 ? 4 : A === 12 ? 8 : 12;
  for (let i = 0; i < 9; i++)
    for (let j = 0; j < 5; j++) nucleus(v, bx.x + ((i + 0.5) * bx.w) / 9 + (j % 2 ? 4 : -4), bx.y + ((j + 0.5) * bx.h) / 5, rN, badColor(v));
  const e = energyOf(s.mod, s.n);
  const done = e <= E_THERMAL * 1.0001;
  const nx = bx.x + s.x * bx.w;
  const ny = bx.y + s.y * bx.h;
  dot(v, nx, ny, 9, done ? okColor(v) : warnColor(v));
  text(v, 'n', nx, ny, { size: 12, weight: 700, color: th.bg, align: 'center', base: 'middle' });
  // Energiebalken, logarithmisch
  let y = bx.y + bx.h + 8;
  const frac = Math.log(e / E_THERMAL) / Math.log(E_FAST / E_THERMAL);
  text(v, evText(v, E_THERMAL), left.x, y + 12, { size: 12, color: th.muted });
  text(v, `2\u00a0MeV`, left.x + left.w, y + 12, { size: 12, color: th.muted, align: 'right' });
  text(v, say(v, 'Energie (logarithmisch)', 'energy (logarithmic)'), left.x + left.w / 2, y + 12, { size: 12, color: th.muted, align: 'center' });
  y += 18;
  box(v, { x: left.x, y, w: left.w, h: 16 });
  v.g.fillStyle = done ? okColor(v) : warnColor(v);
  v.g.fillRect(left.x + 2, y + 2, Math.max(8, (left.w - 4) * frac), 12);
  y += 24;
  y += note(
    v,
    left.x,
    y,
    left.w,
    done
      ? say(v, `Nach etwa ${v.fmt.num(collisionsNeeded(A), 0)}\u00a0Stößen: ${evText(v, e)}. Langsam genug, um U-235 gut zu spalten.`, `After about ${v.fmt.num(collisionsNeeded(A), 0)}\u00a0collisions: ${evText(v, e)}. Slow enough to split U-235 well.`)
      : say(v, `Stoß ${s.n}: ${evText(v, e)}`, `Collision ${s.n}: ${evText(v, e)}`),
    done ? okColor(v) : warnColor(v),
  ) + 8;
  const x = wide ? right.x : left.x;
  const w = wide ? right.w : left.w;
  if (wide) photoGrid(v, left.x, y, left.w, r.y + r.h - 8, ['brennelement', 'kuehlturm', 'turbine'], 160);
  let ry = wide ? right.y : y;
  const ids: ModId[] = ['wasser', 'graphit', 'blei'];
  const rows = ids.map((id) => [
    ({ wasser: say(v, 'Wasserstoff', 'hydrogen'), graphit: say(v, 'Kohlenstoff', 'carbon'), blei: say(v, 'Blei', 'lead') })[id],
    String(MOD_A[id]),
    `${v.fmt.fixed(Math.exp(-xi(MOD_A[id])) * 100, 0)}\u00a0%`,
    v.hidden ? '?' : v.fmt.num(collisionsNeeded(MOD_A[id]), 0),
  ]);
  ry += table(v, x, ry, w, [say(v, 'Stoßpartner', 'partner'), 'A', say(v, 'Rest je Stoß', 'left per hit'), say(v, 'Stöße', 'hits')], rows, {
    widths: [1.5, 0.6, 1.2, 0.8],
    mark: ids.indexOf(s.mod),
  }) + 8;
  ry += note(
    v,
    x,
    ry,
    w,
    say(
      v,
      'Wie beim Billard: Ein gleich schwerer Partner übernimmt viel Energie, an schweren Kernen prallt das Neutron fast ohne Verlust ab. Mittelwerte; Wasser schluckt auch einige Neutronen.',
      'As in billiards: a partner of equal mass takes over much energy, while the neutron bounces off heavy nuclei almost without loss. Mean values; water also absorbs some neutrons.',
    ),
  ) + 8;
  photoGrid(v, x, ry, w, r.y + r.h - 8, [s.mod === 'wasser' ? 'wasser' : s.mod === 'graphit' ? 'graphit' : 'blei', 'stosskugel', 'reactor', 'steuerstaebe'], 160);
}
