/** Reaktionsdaten der Substitution. Die x-Achse ist die Angriffsachse.
 * u = −⅓ und +⅓ ergeben Tetraeder, u = 0 den ebenen Schirm.
 * Auch die beiden Wassermoleküle der SN1 haben durchgehend feste IDs. */
import {
  zigzagAtoms,
  type ReactionSpec,
  type ReactionAtom,
  type Pose,
  type Keyframe,
  type ReactionBond,
  type Transfer,
  type Interval,
} from '../../../sim-core/chem';
import { mechanismProfile, umbrella, type Reaction } from './model';

const L = (de: string, en: string) => ({ de, en });
const attack = ['O', 'C'] as const;
const leaving = ['C', 'Br'] as const;
const depart = (t: number): Transfer => ({
  from: leaving,
  to: 'Br',
  kind: 'pair',
  bend: 1.04,
  window: [t - 3.1, t + 3],
  change: [t - 1.6, t + 1.6],
});
const arrive = (t: number): Transfer => ({
  from: 'O',
  to: attack,
  kind: 'pair',
  bend: 1.08,
  window: [t - 3.1, t + 3],
  change: [t - 1.6, t + 1.6],
});

export function substitution(r: Reaction): ReactionSpec {
  const sn1 = r === 'sn1';
  const atoms: Record<string, ReactionAtom> = {
    C: { el: 'C', badgeAngle: 225 },
    Br: { el: 'Br', directions: [-90, 0, 90, 180], badgeAngle: -44 },
    O: { el: 'O', directions: sn1 ? [174, 0] : [85, 155, 0], badgeAngle: -65 },
    H: { el: 'H' },
  };
  if (sn1)
    Object.assign(atoms, {
      P: { el: 'H' },
      W: { el: 'O', directions: [52, -18], badgeAngle: -80 },
      A: { el: 'H' },
      B: { el: 'H' },
    });
  const groups = [180, 60, -60].map((phi, i) => {
    const id = 'R' + i,
      methyl = sn1 || (r === 'sn2b' && !i);
    atoms[id] = { el: methyl ? 'C' : 'H' };
    if (methyl) for (let k = 0; k < 3; k++) atoms[id + k] = { el: 'H' };
    return { id, methyl, phi };
  });
  const zig = zigzagAtoms({
    atoms: [
      ['C', 0, 0],
      ['C', 1, 0],
      ['C', 2, 0],
      ['C', 1, 1],
      ['O', 1, -1],
    ],
    bonds: [
      [0, 1],
      [1, 2],
      [1, 3],
      [1, 4],
    ],
    fc: 1,
  });
  const energies = mechanismProfile(r);
  const frames: Keyframe[] = [];
  const frame = (at: number, u: number, br: number, ox: number, lost: number, gained: number, energy?: number, proton = 0, px?: number) => {
    const bonds: ReactionBond[] = [];
    function bond(a: string, b: string, order = 1) {
      if (order > 0) bonds.push({ a, b, order });
    }
    const polar = lost === 0;
    const state: Record<string, Pose> = {
      C: { x: 0, y: 0, charge: lost - gained, delta: polar || (sn1 && lost === 0.5) ? 1 : undefined },
      Br: { x: br, y: 0, pairs: 3 + lost, charge: -lost, delta: polar || lost === 0.5 ? -1 : undefined },
      O: {
        x: ox,
        y: 0,
        pairs: (sn1 ? 2 : 3) - gained + proton,
        charge: (sn1 ? 0 : -1) + gained - proton,
        delta: !sn1 && gained === 0.5 ? -1 : undefined,
      },
      H: { x: ox - 0.42, y: -0.8 },
    };
    bond('O', 'H');
    bond('C', 'Br', 1 - lost);
    bond('O', 'C', gained);
    if (sn1) {
      if (proton > 0) state.O!.directions = [174, 55];
      state.P = { x: px ?? ox - 0.42, y: 0.8 };
      state.W = { x: -3.75, y: 1.92, charge: proton, pairs: 2 - proton };
      state.A = { x: -4.54, y: 1.55 };
      state.B = { x: -3.96, y: 2.77 };
      bond('W', 'A');
      bond('W', 'B');
      bond('W', 'P', proton);
      bond('O', 'P', 1 - proton);
    } else if (r === 'sn2') {
      // In der Strichformel darf die Spitze zwischen zwei Teilbindungen nicht verschwinden.
      state.Br!.skeletal = { x: br, y: 0.32 * br };
      state.O!.skeletal = { x: ox, y: -0.32 * ox };
      state.H!.skeletal = { x: ox - 0.68, y: -0.32 * ox - 0.6 };
    }
    for (const [i, { id, methyl, phi }] of groups.entries()) {
      const d = umbrella(u, phi),
        len = methyl ? 1.55 : 1.22;
      const p: Pose = { x: len * d.x, y: len * d.y, z: len * d.z };
      // Das Schrägbild fächert die vorderen und hinteren Gruppen auf.
      const side = i === 1 ? 1 : i === 2 ? -1 : 0;
      // Bei H bleibt die Auffächerung kleiner als der Schirmversatz: So stehen im Tetraeder
      // alle drei Gruppen auf einer Seite, und das Umklappen ist als solches zu sehen.
      const dx = u * (methyl ? 1.32 : 1.15) + side * (methyl ? 1.02 : 0.36);
      const dy = i === 0 ? (methyl ? -1.35 : -1.18) : methyl ? 1.16 : 0.95 + side * 0.28;
      const depth = side * (methyl ? 0.24 : 0.05);
      p.diagram = { x: dx, y: dy, z: depth };
      if (methyl) {
        const [, x, y] = zig[[4, 2, 0][i]!]!;
        p.skeletal = { x: (x + u * 0.68) * 1.48, y: y * 1.48 };
        // Lokales Dreibein um die C–C-Achse, C–H-Bindungen tetraedrisch.
        const a = (phi * Math.PI) / 180;
        for (let k = 0; k < 3; k++) {
          const h = umbrella(1 / 3, k * 120 + 30);
          state[id + k] = {
            x: p.x + 0.84 * (h.x * d.x + h.y * Math.sqrt(1 - u * u)),
            y: p.y + 0.84 * (h.x * d.y - h.y * u * Math.cos(a) - h.z * Math.sin(a)),
            z: p.z! + 0.84 * (h.x * d.z - h.y * u * Math.sin(a) + h.z * Math.cos(a)),
          };
          const angle = (i === 0 ? -90 : i === 1 ? 48 : 132) + (k - 1) * (i === 0 ? 94 : 68);
          const rad = (angle * Math.PI) / 180;
          state[id + k]!.diagram = { x: dx + 0.74 * Math.cos(rad), y: dy + 0.74 * Math.sin(rad), z: depth };
          bond(id, id + k);
        }
      }
      state[id] = p;
      bond('C', id);
    }
    const f: Keyframe = { at, atoms: state, bonds, energy: energy === undefined ? undefined : energies[energy]!.energy };
    if (energy !== undefined && energies[energy]!.kind === 'ts') {
      // In die Klammer gehört nur, was am Übergangszustand beteiligt ist.
      const outside = new Set([...(sn1 && lost === 1 ? ['Br'] : []), ...(sn1 && gained === 0 ? ['O', 'H', 'P'] : []), ...(sn1 && proton === 0 ? ['W', 'A', 'B'] : [])]);
      f.transition = { charge: !sn1 ? '−' : lost === 1 ? '+' : '', ids: Object.keys(state).filter((id) => !outside.has(id)) };
    }
    frames.push(f);
    return f;
  };
  function flight(f: Keyframe, ids: string[], window: Interval, bend: number) {
    f.flights = [{ ids, window, bend }];
  }
  const back = -1 / 3,
    front = 1 / 3;
  if (!sn1) {
    frame(0, back, 1.56, -3.65, 0, 0, 0);
    flight(frame(7, back, 1.56, -2, 0, 0), ['O', 'H'], [1, 7], 0.18);
    frame(10, 0, 1.85, -1.85, 0.5, 0.5, 1).rearrange = [7, 13];
    frame(13, front, 2, -1.36, 1, 1).rearrange = [7, 13];
    flight(frame(20, front, 3.55, -1.36, 1, 1), ['Br'], [13, 19.5], -0.2);
    frame(22, front, 3.55, -1.36, 1, 1, 2);
    return {
      atoms,
      frames,
      arrows: [arrive(10), depart(10)],
      steps: [0, 10, 13, 22],
      captions: [
        { at: 0, text: L('Die C–Br-Bindung ist polar.', 'The C–Br bond is polar.'), focus: ['C', 'Br'] },
        { at: 2.5, text: L('OH⁻ greift das C-Atom von hinten an.', 'OH⁻ attacks carbon from the back.'), focus: ['C'] },
        { at: 7, text: L('Ein freies Paar bildet die C–O-Bindung.', 'A lone pair forms the C–O bond.'), focus: ['O', 'C'] },
        {
          at: 9.1,
          text: L('Im Übergangszustand sind beide Bindungen teilweise ausgebildet.', 'Both bonds are partial in the transition state.'),
          focus: ['C'],
        },
        { at: 11.2, text: L('Die drei Gruppen klappen um (Walden-Umkehr).', 'The three groups invert (Walden inversion).'), focus: ['C'] },
        { at: 14.5, text: L('Br⁻ nimmt das Bindungspaar mit.', 'Br⁻ takes the bonding pair with it.') },
        { at: 19.2, text: L('Der Alkohol ist entstanden.', 'The alcohol has formed.') },
      ],
    };
  }
  const far = -3.12,
    near = -1.75;
  frame(0, back, 1.7, far, 0, 0, 0);
  frame(6, -1 / 6, 1.96, far, 0.5, 0, 1).rearrange = [3, 9];
  frame(9, 0, 2.2, far, 1, 0).rearrange = [3, 9];
  flight(frame(15, 0, 3.55, far, 1, 0, 2), ['Br'], [9, 15], -0.22);
  flight(frame(21, 0, 3.55, -2.05, 1, 0), ['O', 'H', 'P'], [15, 21], -0.22);
  frame(24, 1 / 6, 3.55, -1.9, 1, 0.5, 3).rearrange = [21, 27];
  frame(27, front, 3.55, near, 1, 1).rearrange = [21, 27];
  frame(30, front, 3.55, near, 1, 1, 4);
  frame(36, front, 3.55, near, 1, 1, 5, 0.5, -2.36).atoms.P!.y = 1.2;
  frame(42, front, 3.55, near, 1, 1, undefined, 1, -2.9).atoms.P!.y = 1.65;
  frame(45, front, 3.55, near, 1, 1, 6, 1, -2.9).atoms.P!.y = 1.65;
  frames[8]!.rearrange = frames[9]!.rearrange = [33, 39];
  const transfer: Interval = [34.4, 37.6];
  return {
    atoms,
    frames,
    steps: [0, 15, 30, 45],
    arrows: [
      depart(6),
      arrive(24),
      { from: 'W', to: ['W', 'P'], kind: 'pair', bend: -0.9, window: [32.9, 39], change: transfer },
      { from: ['O', 'P'], to: 'O', kind: 'pair', bend: -0.8, window: [32.9, 39], change: transfer },
    ],
    captions: [
      { at: 0, text: L('Die polare C–Br-Bindung spaltet sich langsam.', 'The polar C–Br bond splits slowly.'), focus: ['C', 'Br'] },
      { at: 3, text: L('Beide Bindungselektronen gehen zum Brom.', 'Both bonding electrons move to bromine.'), focus: ['Br'] },
      { at: 9, text: L('Br⁻ löst sich vom Carbokation.', 'Br⁻ separates from the carbocation.') },
      { at: 13, text: L('Das Carbokation ist eben (sp²).', 'The carbocation is planar (sp²).'), focus: ['C'] },
      { at: 17, text: L('Wasser kann von beiden Seiten angreifen.', 'Water can attack from either side.'), focus: ['C'] },
      { at: 21, text: L('Ein freies Paar des Wassers bindet an C⁺.', 'A lone pair on water bonds to C⁺.'), focus: ['O', 'C'] },
      { at: 26, text: L('Ein Alkyloxonium-Ion entsteht.', 'An alkyloxonium ion forms.'), focus: ['O'] },
      { at: 31, text: L('Ein zweites Wassermolekül nimmt H⁺ auf.', 'Another water molecule accepts H⁺.'), focus: ['P', 'W'] },
      { at: 35, text: L('Das Bindungspaar bleibt am Sauerstoff.', 'The bonding pair stays on oxygen.'), focus: ['O'] },
      { at: 40, text: L('Es entstehen Alkohol und H₃O⁺.', 'Alcohol and H₃O⁺ form.') },
    ],
  };
}
