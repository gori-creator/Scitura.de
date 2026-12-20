/**
 * Zeitleiste der Oxidationsanimation: macht aus den Zeitfenstern `OX_TIMELINE`
 * (model.ts) Teilvorgänge mit den festen Kurven des Bewegungssystems
 * (`sim-core/motion.ts`, Regeln in docs/BEWEGUNG.md). Die Zeiten selbst bleiben
 * unverändert in model.ts.
 *
 * Schlüssel: `in`, `out`, `pulse` (enter), `bond`, `wire`, `join`, `float` (move; dazu
 * `bond.lin` und `float.lin` linear), `ox` (linear), Flüge `fly1`, `fly2`, `hop1`, `hop2`
 * als `<Name>.draw` (Pfad zeichnet sich), `.glide` (Teilchen gleitet), `.settle`
 * (Ankunft, linear), bei „keine Reaktion“ `cross.a`, `cross.b`, `cross.pop`.
 */
import { motion } from '../../../sim-core';
import { OX_TIMELINE, type OxKind } from './model';

const FLIGHTS = new Set(['fly1', 'fly2', 'hop1', 'hop2']);
const tracks = new Map<OxKind, motion.Track>();

export function oxTrack(kind: OxKind): motion.Track {
  let tr = tracks.get(kind);
  if (tr) return tr;
  const seg: motion.Segment[] = [];
  for (const [key, win] of Object.entries(OX_TIMELINE[kind].win)) {
    const [a, b] = win as readonly [number, number];
    const len = b - a;
    if (FLIGHTS.has(key)) {
      seg.push(...motion.flightSegments(key, [a, b]));
    } else if (key === 'cross') {
      seg.push({ key: 'cross.a', from: a, to: a + 0.4 * len, curve: 'enter' });
      seg.push({ key: 'cross.b', from: a + 0.4 * len, to: a + 0.8 * len, curve: 'enter' });
      seg.push({ key: 'cross.pop', from: a + 0.55 * len, to: b, curve: 'linear' });
    } else {
      seg.push({ key, from: a, to: key === 'pulse' ? Math.min(b, a + 0.8) : b, curve: key === 'pulse' ? 'enter' : key === 'ox' ? 'linear' : 'move' });
      if (key === 'bond' || key === 'float') seg.push({ key: `${key}.lin`, from: a, to: b, curve: 'linear' });
    }
  }
  tr = motion.createTrack(seg);
  tracks.set(kind, tr);
  return tr;
}
