/** Lokale Elektronenbuchhaltung. Auch ein falsches Ziel bei korrekter
 * Gesamtbilanz fällt auf. Bei einer Teilbindung zählt der übertragene Anteil. */
import { move, span } from '../../motion';
import { elementBySymbol } from '../elements';
import type { Interval, ReactionSpec, Site } from './types';

export const siteKey = (s: Site) => JSON.stringify(typeof s === 'string' ? s : [...s].sort());
const near = (a: number, b: number) => Math.abs(a - b) < 1e-7;

export function validateReaction(spec: ReactionSpec): string[] {
  const { frames, atoms, arrows, steps, captions } = spec;
  const issues: string[] = [];
  const ids = Object.keys(atoms);
  const end = frames[frames.length - 1]?.at ?? 0;
  const known = (id: string) => Object.prototype.hasOwnProperty.call(atoms, id);
  const validSite = (s: Site) => (typeof s === 'string' ? known(s) : s[0] !== s[1] && s.every(known));
  const valid = ([a, b]: Interval) => 0 <= a && a < b && b <= end;
  const sorted = (ts: number[]) => ts[0] === 0 && ts.every((t, i) => t <= end && (!i || t > ts[i - 1]!));
  if (
    !ids.length ||
    frames.length < 2 ||
    !sorted(frames.map((f) => f.at)) ||
    !sorted(steps) ||
    steps.some((t) => !frames.some((f) => f.at === t))
  )
    issues.push('Schlüsselbilder oder Schrittmarken ungültig');
  if (!sorted(captions.map((c) => c.at)) || captions.some((c) => !c.text.de || !c.text.en || c.focus?.some((id) => !known(id))))
    issues.push('Untertitel oder Fokus ungültig');
  if (!Number.isFinite(frames[0]?.energy) || !Number.isFinite(frames[frames.length - 1]?.energy))
    issues.push('Energie an den Grenzen fehlt');
  for (const a of arrows) {
    if (
      !validSite(a.from) ||
      !validSite(a.to) ||
      siteKey(a.from) === siteKey(a.to) ||
      !valid(a.window) ||
      !valid(a.change) ||
      a.change[0] < a.window[0] ||
      a.change[1] > a.window[1] ||
      !Number.isFinite(a.bend)
    )
      issues.push('Ungültiger Elektronenpfeil');
  }
  let total = 0;
  const initial = new Map<string, number>();
  for (const [i, f] of frames.entries()) {
    const error = (msg: string) => issues.push('t = ' + f.at + ' s · ' + msg);
    if (Object.keys(f.atoms).some((id) => !known(id))) error('Unbekannte Atom-ID');
    if (f.energy !== undefined && !Number.isFinite(f.energy)) error('Energie ungültig');
    if (f.rearrange && !valid(f.rearrange)) error('Umbau außerhalb der Reaktion');
    const moved = new Set<string>();
    for (const flight of f.flights ?? []) {
      if (
        !flight.ids.length ||
        !valid(flight.window) ||
        flight.window[0] < (frames[i - 1]?.at ?? Infinity) ||
        flight.window[1] > f.at ||
        !Number.isFinite(flight.bend)
      )
        error('Flug außerhalb des Schritts');
      for (const id of flight.ids) {
        if (!known(id) || moved.has(id)) error('Ungültige Flug-ID ' + id);
        moved.add(id);
      }
    }
    const actual = new Map<string, number>();
    let charge = 0;
    for (const b of f.bonds) {
      const key = siteKey([b.a, b.b]);
      if (!validSite([b.a, b.b]) || actual.has(key) || !(b.order >= 0 && b.order <= 3)) error('Ungültige Bindung ' + key);
      actual.set(key, 2 * b.order);
    }
    for (const id of ids) {
      const p = f.atoms[id];
      if (!p) {
        error('Fehlendes Atom ' + id);
        continue;
      }
      const { pairs = 0, radical = 0, charge: q = 0 } = p;
      if (
        ![
          p.x,
          p.y,
          p.z ?? 0,
          pairs,
          q,
          p.skeletal?.x ?? 0,
          p.skeletal?.y ?? 0,
          p.diagram?.x ?? 0,
          p.diagram?.y ?? 0,
          p.diagram?.z ?? 0,
        ].every(Number.isFinite) ||
        pairs < 0 ||
        !Number.isInteger(radical) ||
        radical < 0
      )
        error('Ungültiger Zustand ' + id);
      charge += q;
      const free = 2 * pairs + radical;
      const el = elementBySymbol(atoms[id]!.el);
      if (!el) error('Unbekanntes Element ' + id);
      const group = el?.group;
      const valence = el?.z === 2 ? 2 : group && group >= 13 ? group - 10 : group;
      const order = f.bonds.reduce((n, b) => n + (b.a === id || b.b === id ? b.order : 0), 0);
      if (group && (group <= 2 || group >= 13) && !near(free + order + q, valence!)) error('Valenzelektronen ' + id);
      actual.set(siteKey(id), free);
    }
    if (!i) {
      total = charge;
      actual.forEach((v, k) => initial.set(k, v));
    }
    if (!near(charge, total)) error('Gesamtladung verändert');
    const expected = new Map(initial);
    for (const arrow of arrows) {
      const n = (arrow.kind === 'pair' ? 2 : 1) * move(span(f.at, ...arrow.change));
      for (const [s, d] of [
        [arrow.from, -n],
        [arrow.to, n],
      ] as const) {
        const k = siteKey(s);
        expected.set(k, (expected.get(k) ?? 0) + d);
      }
    }
    for (const k of new Set([...actual.keys(), ...expected.keys()]))
      if (!near(actual.get(k) ?? 0, expected.get(k) ?? 0)) error('Elektronenbilanz ' + k);
  }
  return issues;
}
