/** Die Uhr gibt ausschließlich Sekunden vor. Alle Bahnen, Elektronen und
 * Bindungen sind auch beim Rückwärtssuchen Funktionen desselben Zeitpunkts. */
import {
  createTrack,
  flightSegments,
  move,
  enter,
  span,
  curvePoint,
  SUBTITLE_SHIFT,
  type Segment,
  type Track,
  type P2,
} from '../../motion';
import { electronArrowPoint } from '../draw/mechanism';
import { clearArc, projectPose } from './layout';
import { validateReaction, siteKey } from './validate';
import type { ReactionSpec, ReactionBond, Pose, Site, Interval, ReactionView } from './types';

const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export function section(ts: number[], t: number) {
  // Auch auf Schul-iPads mit Safari 15 rückwärts suchen.
  for (let i = ts.length - 1; i > 0; i--) if (ts[i]! <= t) return i;
  return 0;
}
function portion(t: number, [a, b]: Interval, win: Interval) {
  const at = (s: number) => move(span(s, ...win));
  const start = at(a),
    end = at(b);
  return end > start ? (at(t) - start) / (end - start) : move(span(t, a, b));
}

export interface MovingAtom extends P2 {
  id: string;
  el: string;
  z: number;
  charge: number;
  pairs: number;
  radical: number;
  delta: number;
  before: Pose;
  after: Pose;
  change: number;
  highlight: number;
}
export interface PathState {
  from: P2;
  control: P2;
  to: P2;
  draw: number;
  alpha: number;
}
export interface BondState extends ReactionBond {
  before: number;
  after: number;
}
export interface SampleOptions {
  view?: ReactionView;
  rotation?: number;
  reduced?: boolean;
}

export class ReactionTimeline {
  readonly duration: number;
  readonly profile: { at: number; energy: number }[];
  private readonly track: Track;
  private readonly bonds: ReactionBond[];
  private readonly times: number[];
  private readonly profileTimes: number[];
  private readonly captions: number[];
  private readonly controls = new Map<string, P2>();
  constructor(readonly spec: ReactionSpec) {
    const issues = validateReaction(spec);
    if (issues.length) throw Error(issues.join('\n'));
    this.times = spec.frames.map((f) => f.at);
    this.captions = spec.captions.map((c) => c.at);
    this.duration = this.times[this.times.length - 1]!;
    this.profile = spec.frames.flatMap((f) => (f.energy === undefined ? [] : [{ at: f.at, energy: f.energy }]));
    this.profileTimes = this.profile.map((p) => p.at);
    this.bonds = [...new Map(spec.frames.flatMap((f) => f.bonds.map((b) => [siteKey([b.a, b.b]), b] as const))).values()];
    const segments: Segment[] = [];
    spec.frames.forEach((f, i) => f.flights?.forEach((a, j) => segments.push(...flightSegments('f' + i + '_' + j, a.window))));
    spec.arrows.forEach((a, i) => {
      segments.push(...flightSegments('e' + i, a.window), { key: 'change' + i, from: a.change[0], to: a.change[1], curve: 'move' });
    });
    this.track = createTrack(segments);
  }

  /** Energie und Profilzeichnung benutzen genau dieselbe Interpolation. */
  energy(t: number) {
    const i = section(this.profileTimes, t);
    const p = this.profile[i]!,
      q = this.profile[i + 1];
    return q ? mix(p.energy, q.energy, move(span(t, p.at, q.at))) : p.energy;
  }

  /** Untertitel wechseln auch zwischen den Standbildern des ruhigen Modus. */
  subtitleAt(t: number, reduced: boolean) {
    const i = section(this.captions, t);
    const caption = this.spec.captions[i]!,
      next = this.spec.captions[i + 1];
    const fadeIn = i ? enter(span(t, caption.at, caption.at + 0.6)) : 1;
    const fadeOut = next ? enter(span(t, next.at - 0.4, next.at)) : 0;
    return { text: caption.text, alpha: fadeIn * (1 - fadeOut), shift: reduced ? 0 : (1 - fadeIn - fadeOut) * SUBTITLE_SHIFT };
  }

  sample(seconds: number, { view = 'ballstick', rotation = 20, reduced = false }: SampleOptions = {}) {
    const t = Math.max(0, Math.min(this.duration, seconds));
    const { spec, track } = this;
    const i = Math.min(this.times.length - 2, section(this.times, t));
    const a = spec.frames[i]!,
      b = spec.frames[i + 1]!;
    const interval: Interval = [a.at, b.at];
    const project = (p: Pose) => projectPose(p, view === 'skeletal', view === 'skeletal' ? 0 : rotation);
    const flight = (key: string) => ({
      draw: track.at(t, key + '.draw'),
      glide: track.at(t, key + '.glide'),
      alpha: 1 - enter(track.at(t, key + '.settle')),
    });
    const paths: PathState[] = [];
    const ci = section(this.captions, t);
    const caption = spec.captions[ci]!;
    const subtitle = this.subtitleAt(t, reduced);

    // Die Pfeile übertragen auch rechnerisch Elektronen. Eine Bindung teilt
    // sie zu gleichen Teilen, ein freies Paar gehört ganz seinem Atom.
    const delta = new Map<string, number>(),
      charges = new Map<string, number>();
    function add(site: Site, n: number) {
      const key = siteKey(site);
      delta.set(key, (delta.get(key) ?? 0) + n);
      for (const id of typeof site === 'string' ? [site] : site)
        charges.set(id, (charges.get(id) ?? 0) - n / (typeof site === 'string' ? 1 : 2));
    }
    spec.arrows.forEach((e, j) => {
      const n = t === a.at ? 0 : (track.at(t, 'change' + j) - move(span(a.at, ...e.change))) * (e.kind === 'pair' ? 2 : 1);
      add(e.from, -n);
      add(e.to, n);
    });
    const bonds: BondState[] = this.bonds.map((bond) => {
      const key = siteKey([bond.a, bond.b]);
      const find = (list: ReactionBond[]) => list.find((x) => siteKey([x.a, x.b]) === key)?.order ?? 0;
      const before = find(a.bonds),
        after = find(b.bonds);
      const order = Math.max(0, Math.min(3, before + (delta.get(key) ?? 0) / 2));
      return { ...bond, before, after, order };
    });
    const atoms: Record<string, MovingAtom> = {};
    for (const [id, atom] of Object.entries(spec.atoms)) {
      const before = a.atoms[id]!,
        after = b.atoms[id]!;
      const from = project(before),
        to = project(after);
      let k = portion(t, interval, b.rearrange ?? interval);
      const j = b.flights?.findIndex((f) => f.ids.includes(id)) ?? -1;
      let pos: P2;
      if (j >= 0) {
        const f = b.flights![j]!,
          key = 'f' + (i + 1) + '_' + j;
        const { draw, glide, alpha } = flight(key);
        k = glide;
        const cacheKey = [key, view, rotation].join('/');
        // Derselbe Versatz für alle Atome einer Gruppe.
        const root = f.ids[0]!,
          p = project(a.atoms[root]!),
          q = project(b.atoms[root]!);
        let c = this.controls.get(cacheKey);
        if (!c) {
          const obstacles = Object.keys(spec.atoms)
            .filter((other) => !f.ids.includes(other))
            .map((other) => project(a.atoms[other]!));
          c = clearArc(p, q, f.bend, obstacles);
          this.controls.set(cacheKey, c);
        }
        const control = { x: c.x + (from.x - p.x + to.x - q.x) / 2, y: c.y + (from.y - p.y + to.y - q.y) / 2 };
        if (id === root && draw > 0 && alpha > 0) paths.push({ from, control, to, draw, alpha });
        pos = curvePoint(from, control, to, k);
      } else {
        // Auch ohne eigenen Flug bekommen längere Wege einen Ausweichbogen.
        if (Math.hypot(to.x - from.x, to.y - from.y) > 0.45) {
          const key = [i, id, view, rotation].join('/');
          let c = this.controls.get(key);
          if (!c) {
            const fixed = Object.keys(spec.atoms).filter(
              (other) => other !== id && a.atoms[other]!.x === b.atoms[other]!.x && a.atoms[other]!.y === b.atoms[other]!.y,
            );
            c = clearArc(
              from,
              to,
              0.07,
              fixed.map((other) => project(a.atoms[other]!)),
            );
            this.controls.set(key, c);
          }
          pos = curvePoint(from, c, to, k);
        } else pos = { x: mix(from.x, to.x, k), y: mix(from.y, to.y, k) };
      }
      const charge = (before.charge ?? 0) + (charges.get(id) ?? 0);
      const diff = (after.charge ?? 0) - (before.charge ?? 0);
      const change = diff ? Math.max(0, Math.min(1, (charge - (before.charge ?? 0)) / diff)) : k;
      const radical = mix(before.radical ?? 0, after.radical ?? 0, change);
      const pairs = (before.pairs ?? 0) + ((delta.get(siteKey(id)) ?? 0) + (before.radical ?? 0) - radical) / 2;
      const focus = (n: number) => (spec.captions[n]?.focus?.includes(id) ? 1 : 0);
      const highlight = mix(ci ? focus(ci - 1) : focus(0), focus(ci), enter(span(t, caption.at, caption.at + 0.8)));
      atoms[id] = {
        id,
        el: atom.el,
        ...pos,
        z: mix(before.z ?? 0, after.z ?? 0, k),
        before,
        after,
        charge,
        change,
        radical,
        pairs,
        highlight,
        delta: mix(before.delta ?? 0, after.delta ?? 0, change),
      };
    }
    const arrows = spec.arrows.flatMap((e, j) => {
      if (t < e.window[0] || t >= e.window[1]) return [];
      const f = flight('e' + j);
      const point = (s: Site) => {
        if (typeof s === 'string') {
          const p = atoms[s]!;
          const dirs = (e.to === s ? p.after : p.before).directions ?? spec.atoms[s]!.directions;
          const angle = ((dirs?.[dirs.length - 1] ?? 0) * Math.PI) / 180;
          return { x: p.x + Math.cos(angle) * 0.39, y: p.y + Math.sin(angle) * 0.39 };
        }
        const p = atoms[s[0]]!,
          q = atoms[s[1]]!;
        return { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 };
      };
      const from = point(e.from),
        to = point(e.to);
      return [{ ...f, ...e, start: from, end: to, position: electronArrowPoint(from, to, f.glide, e.bend) }];
    });
    const transition = spec.frames.find((f) => f.transition !== undefined && Math.abs(f.at - t) < 1.5);
    return {
      t,
      step: section(spec.steps, t),
      atoms,
      bonds,
      paths,
      arrows,
      subtitle,
      energy: this.energy(t),
      transition: transition?.transition,
      bracketAlpha: transition ? move(1 - Math.abs(transition.at - t) / 1.5) : 0,
    };
  }
}
export type ReactionState = ReturnType<ReactionTimeline['sample']>;
