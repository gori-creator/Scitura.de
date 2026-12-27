/** „Gerecht teilen“: m Pizzen an k Kinder; Schritt für Schritt schneiden und verteilen. */
import type { Rect } from '../../../sim-core';
import { plate, sliceAngle, wedge } from './food';
import { inset, tiles } from './layout';
import { mixed, reduce } from './model';
import { tag, type Block, type View } from './ui';

export interface ShareState {
  m: number;
  kids: number;
  /** 0: ganze Pizzen, 1: geschnitten, 2 … m+1: Pizza Nr. st−1 verteilt */
  st: number;
  /** Fortschritt der letzten Bewegung (0…1) */
  move: number;
}

export const shareSteps = (m: number): number => m + 1;
export const KIDS = 'ABCDEFGH';

export function drawShare(v: View, area: Rect, s: ShareState): void {
  const { m, kids: k } = s;
  const st = Math.min(s.st, shareSteps(m));
  const dealt = Math.max(0, st - 1);
  const a = inset(area, 10);
  const top: Rect = { x: a.x, y: a.y, w: a.w, h: a.h * 0.38 };
  const bottom: Rect = { x: a.x, y: a.y + a.h * 0.43, w: a.w, h: a.h * 0.57 };
  const pt = tiles(top, m, 1, 8).map((t) => ({ cx: t.x + t.w / 2, cy: t.y + t.h / 2, r: t.w / 2 }));
  const kt = tiles(bottom, k, 0.9, 8).map((t) => ({ cx: t.x + t.w / 2, cy: t.y + t.w / 2, r: t.w / 2, bottom: t.y + t.h }));
  const kidPizzas = Math.ceil(m / k);
  /** Platz für das Stück Nr. q auf dem Teller eines Kindes. */
  const spot = (kid: number, q: number) => {
    const t = kt[kid]!;
    const p = Math.floor(q / k);
    if (kidPizzas === 1) return { cx: t.cx, cy: t.cy, r: t.r * 0.82, j: q };
    const r = t.r * 0.45;
    const ang = -Math.PI / 2 + (p * Math.PI * 2) / kidPizzas;
    return { cx: t.cx + Math.cos(ang) * t.r * 0.46, cy: t.cy + Math.sin(ang) * t.r * 0.46, r, j: q % k };
  };
  kt.forEach((t, i) => plate(v, t.cx, t.cy, t.r));
  pt.forEach((p, i) => {
    plate(v, p.cx, p.cy, p.r);
    const gone = i < dealt - 1 || (i === dealt - 1 && s.move >= 1);
    if (i < dealt) return void gone;
    if (st === 0) wedge(v, p.cx, p.cy, p.r * 0.84, 0, 1);
    else
      for (let j = 0; j < k; j++) {
        const mid = (sliceAngle(j, k) + sliceAngle(j + 1, k)) / 2;
        const off = st === 1 ? s.move * p.r * 0.07 : p.r * 0.07;
        wedge(v, p.cx + Math.cos(mid) * off, p.cy + Math.sin(mid) * off, p.r * 0.84, j, k);
      }
  });
  for (let i = 0; i < dealt; i++)
    for (let kid = 0; kid < k; kid++) {
      const to = spot(kid, i);
      const f = i === dealt - 1 ? s.move : 1;
      const from = pt[i]!;
      const cx = from.cx + (to.cx - from.cx) * f;
      const cy = from.cy + (to.cy - from.cy) * f;
      const r = from.r * 0.84 + (to.r - from.r * 0.84) * f;
      // Das Stück dreht sich beim Fliegen nicht: Platz im Teller = Nummer im Kreis
      wedge(v, cx, cy, r, f < 0.5 ? kid : to.j % k, k, { up: f < 1 ? 0.6 : 0 });
    }
  kt.forEach((t, i) => tag(v, v.say(`Kind ${KIDS[i]}`, `Child ${KIDS[i]}`), t.cx, Math.min(t.bottom - 6, t.cy + t.r + 2), { size: 13, maxW: t.r * 2 + 6 }));
}

export function sharePanel(v: View, s: ShareState): Block[] {
  const { m, kids: k } = s;
  const st = Math.min(s.st, shareSteps(m));
  const say = v.say;
  const done = st === shareSteps(m);
  const shown = done && !v.veiled;
  const tokens: (string | { z: string; n: string; color?: string })[] = [`${m} ${v.say(':', '÷')} ${k}`, '=', shown ? { z: String(m), n: String(k), color: v.th.series[3] } : '?'];
  const red = reduce(m, k);
  const mx = mixed(m, k);
  if (shown && m > k) {
    tokens.push('=', String(mx.whole));
    if (mx.rest) tokens.push({ z: String(mx.rest), n: String(k) });
  } else if (shown && red.n !== k) tokens.push('=', { z: String(red.z), n: String(red.n) });
  const text =
    st === 0
      ? say(`${m} ${m === 1 ? 'Pizza' : 'Pizzen'} für ${k} Kinder. Alle sollen gleich viel bekommen.`, `${m} ${m === 1 ? 'pizza' : 'pizzas'} for ${k} children. Everyone gets the same.`)
      : st === 1
        ? say(`Schneide jede Pizza in ${k} gleich große Stücke.`, `Cut every pizza into ${k} equal slices.`)
        : !done
          ? say(`Pizza ${st - 1} ist verteilt: jedes Kind bekommt ein Stück.`, `Pizza ${st - 1} is shared out: each child gets one slice.`)
          : v.veiled
            ? say('Wie viel Pizza hat jedes Kind?', 'How much pizza does each child have?')
            : say(`Jedes Kind hat ${m} ${m === 1 ? 'Stück' : 'Stücke'}. Jedes Stück ist 1/${k} Pizza.`, `Each child has ${m} ${m === 1 ? 'slice' : 'slices'}. Each slice is 1/${k} pizza.`);
  return [
    { t: 'eq', tokens, size: 42 },
    { t: 'text', text, size: 16, weight: 700 },
    { t: 'text', text: say(`Schritt ${st + 1} von ${shareSteps(m) + 1}`, `Step ${st + 1} of ${shareSteps(m) + 1}`), size: 13, color: v.th.muted },
  ];
}
