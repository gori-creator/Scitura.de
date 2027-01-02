/** Rechenlogik „Blut und Blutgruppen“: Schichten, Ausstrich, Wundverschluss, Verträglichkeit. */
import { seededRandom } from '../../../sim-core';

/* ---------- Zentrifuge ---------- */
export const SPIN = 10;
/** Anteil der fertigen Trennung nach t Minuten (Modell), nach zehn Minuten vollständig */
export const settled = (t: number): number => Math.min(1, (1 - Math.exp(-Math.max(0, t) / 2.2)) / (1 - Math.exp(-SPIN / 2.2)));
/** Höhen im Röhrchen: klares Plasma oben, heller Saum, Rest; `hk` Zellanteil in Prozent */
export function layers(t: number, hk: number): { plasma: number; buffy: number; red: number } {
  const s = settled(t);
  const plasma = (1 - hk / 100) * s;
  const buffy = 0.012 * s;
  return { plasma, buffy, red: 1 - plasma - buffy };
}

/* ---------- Blutausstrich ---------- */
export type CellKind = 'rot' | 'weiss' | 'platte';
export interface BloodCell {
  kind: CellKind;
  x: number;
  y: number;
  /** Radius in Einheiten, in denen ein rotes Blutkörperchen etwa 1 misst */
  r: number;
  turn: number;
  /** Bauart der weißen Zelle 0–4 */
  type: number;
}
/** Größe des Ausstrichs in roten Radien */
export const SLIDE = { w: 84, h: 54 } as const;
export const WHITES = 5;
/** fester Ausstrich: zuerst die weißen Zellen, dann rote mit Abstand, dazwischen Plättchen */
export function slide(): BloodCell[] {
  const rnd = seededRandom(77);
  const out: BloodCell[] = [];
  const spots: readonly (readonly [number, number])[] = [
    [13, 42],
    [71, 9],
    [41, 27],
    [66, 45],
    [22, 8],
  ];
  const size = [1.65, 1.25, 1.95, 1.7, 1.6];
  spots.forEach(([x, y], type) => out.push({ kind: 'weiss', x, y, r: size[type]!, turn: 0.4 * type, type }));
  const grid = new Map<string, BloodCell[]>();
  const free = (x: number, y: number, r: number): boolean => {
    for (let i = -2; i <= 2; i++)
      for (let j = -2; j <= 2; j++)
        for (const c of grid.get(`${Math.floor(x / 2) + i},${Math.floor(y / 2) + j}`) ?? []) if (Math.hypot(c.x - x, c.y - y) < (c.r + r) * 0.98) return false;
    return true;
  };
  const put = (c: BloodCell) => {
    const k = `${Math.floor(c.x / 2)},${Math.floor(c.y / 2)}`;
    grid.set(k, [...(grid.get(k) ?? []), c]);
  };
  out.forEach(put);
  for (const [kind, n] of [
    ['rot', 9000],
    ['platte', 260],
  ] as const)
    for (let i = 0; i < n; i++) {
      const r = kind === 'rot' ? 0.92 + rnd() * 0.14 : 0.22 + rnd() * 0.12;
      const [x, y] = [r + rnd() * (SLIDE.w - 2 * r), r + rnd() * (SLIDE.h - 2 * r)];
      if (!free(x, y, r)) continue;
      const c: BloodCell = { kind, x, y, r, turn: rnd() * 6, type: 0 };
      out.push(c);
      put(c);
    }
  return out;
}

/* ---------- Wunde ---------- */
export const STEPS = 4;
/** letzter Schritt, der ohne Plättchen oder ohne Calcium noch gelingt */
export const reach = (platelets: boolean, calcium: boolean): number => (!platelets ? 1 : !calcium ? 2 : STEPS);
export const at = (step: number, platelets: boolean, calcium: boolean): number => Math.min(step, reach(platelets, calcium));
/** Blutaustritt nach Schritt 0–4 (Modellwerte) */
export const leak = (done: number): number => [1, 0.55, 0.15, 0.02, 0][done] ?? 0;

/* ---------- Blutgruppen ---------- */
export interface Group {
  a: boolean;
  b: boolean;
  d: boolean;
}
/** Reihenfolge: 0−, 0+, A−, A+, B−, B+, AB−, AB+ */
export const GROUPS: readonly Group[] = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => ({ a: i === 2 || i === 3 || i > 5, b: i > 3, d: i % 2 === 1 }));
export const abo = (g: Group): string => (g.a && g.b ? 'AB' : g.a ? 'A' : g.b ? 'B' : '0');
export const groupName = (g: Group): string => `${abo(g)}${g.d ? '+' : '−'}`;
/** Testflüssigkeit 0 Anti-A, 1 Anti-B, 2 Anti-D: verklumpt die Probe? */
export const clumps = (g: Group, i: number): boolean => [g.a, g.b, g.d][i] === true;
/** Proben in gemischter Reihenfolge */
export const SAMPLES: readonly number[] = [3, 4, 7, 1, 2, 5, 0, 6];

export type Kind = 'zellen' | 'plasma';
/** unpassende Merkmale: bei Zellen Merkmale der Konserve, bei Plasma Merkmale des Empfängers */
export function conflicts(to: Group, from: Group, kind: Kind): string[] {
  if (kind === 'zellen') return [from.a && !to.a ? 'A' : '', from.b && !to.b ? 'B' : '', from.d && !to.d ? 'D' : ''].filter(Boolean);
  return [to.a && !from.a ? 'A' : '', to.b && !from.b ? 'B' : ''].filter(Boolean);
}
export const fits = (to: Group, from: Group, kind: Kind): boolean => conflicts(to, from, kind).length === 0;
/** Häufigkeit in Mitteleuropa in Prozent */
export const SHARE = { '0': 41, A: 43, B: 11, AB: 5 } as const;
export const RH = 85;
export const share = (g: Group): number => (SHARE[abo(g) as keyof typeof SHARE] * (g.d ? RH : 100 - RH)) / 100;
export const donors = (to: Group, kind: Kind): number => GROUPS.filter((g) => fits(to, g, kind)).reduce((s, g) => s + share(g), 0);

/* ---------- Zahlen ---------- */
/** rote Blutkörperchen in Billionen: Liter mal Millionen je µl */
export const redCells = (litres: number, perMicro: number): number => litres * perMicro;
/** neue je Sekunde in Millionen bei `days` Tagen Lebensdauer */
export const renewal = (trillions: number, days: number): number => (trillions * 1e6) / (days * 86400);
