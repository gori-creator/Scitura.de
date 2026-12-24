/** Standardmodell: Lehrbuchwerte unabhängig nachgerechnet, Erhaltungssätze, Aufgaben, Beispiele und Bilder. */
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { formatNumber, Formatter } from '../src/sim-core';
import {
  analyse,
  BARYONS,
  BETA_IDS,
  betaResult,
  charge3Text,
  combine,
  DET_IDS,
  DETECTOR,
  FORCE_IDS,
  flightDistance,
  gravityOverCoulomb,
  massText,
  MESONS,
  momentumMeV,
  PAIR_THRESHOLD,
  pairKinetic,
  PARTICLES,
  particle,
  PROBE_FORCES,
  PROBES,
  QUARK_IDS,
  quarkShare,
  radiusCm,
  REACTIONS,
  reaction,
  sagitta,
  trackRadius,
  yukawaRange,
  type QuarkId,
} from '../src/simulations/physik/standardmodell/model';
import { PRESETS } from '../src/simulations/physik/standardmodell/presets';
import sim from '../src/simulations/physik/standardmodell';
import { checkTask, makeTask, MAX_TASK, round2, TASK_COUNT } from '../src/simulations/physik/standardmodell/tasks';
import { IMAGES } from '../src/simulations/physik/standardmodell/tiles';

const num = (l: 'de' | 'en') => (x: number, d: number) => formatNumber(x, l, { decimals: d });

describe('Teilchentafel', () => {
  it('6 Quarks, 6 Leptonen, 4 Austauschteilchen (Gluon, Photon, W, Z) und das Higgs', () => {
    const by = (c: string) => PARTICLES.filter((p) => p.cls === c).length;
    expect([by('quark'), by('lepton'), by('boson'), by('higgs')]).toEqual([6, 6, 4, 1]);
    for (const gen of [1, 2, 3]) {
      expect(PARTICLES.filter((p) => p.gen === gen && p.cls === 'quark').map((p) => p.q3).sort()).toEqual([-1, 2].sort());
      expect(PARTICLES.filter((p) => p.gen === gen && p.cls === 'lepton').map((p) => p.q3).sort()).toEqual([-3, 0].sort());
    }
  });
  it('Ladungen als Bruch', () => {
    expect(charge3Text(particle('u').q3)).toBe('+2/3');
    expect(charge3Text(particle('d').q3)).toBe('−1/3');
    expect(charge3Text(particle('e').q3)).toBe('−1');
    expect(charge3Text(particle('W').q3)).toBe('+1');
    expect(charge3Text(0)).toBe('0');
  });
  it('Massen in passender Einheit und deutsch mit Komma', () => {
    expect(massText(particle('e').mass, num('de'))).toBe('0,511 MeV/c²');
    expect(massText(particle('t').mass, num('de'))).toBe('173 GeV/c²');
    expect(massText(particle('H').mass, num('en'))).toBe('125 GeV/c²');
    expect(massText(particle('ve').mass, num('de'))).toBe('< 0,45 eV/c²');
    expect(massText(0, num('de'))).toBe('0');
  });
  it('Schwerere Generationen sind schwerer', () => {
    for (const [a, b, c] of [['u', 'c', 't'], ['d', 's', 'b'], ['e', 'mu', 'tau']])
      expect(particle(a!).mass < particle(b!).mass && particle(b!).mass < particle(c!).mass).toBe(true);
  });
  it('unbekannte Kennung fällt auf das erste Teilchen zurück', () => {
    expect(particle('quatsch').id).toBe('u');
  });
});

describe('Hadronen', () => {
  it('Proton und Neutron: Ladung, Baryonenzahl, Masse', () => {
    const p = combine(['u', 'u', 'd']);
    const n = combine(['u', 'd', 'd']);
    expect([p.kind, p.q3, p.b3, p.sym]).toEqual(['baryon', 3, 3, 'p']);
    expect([n.kind, n.q3, n.b3, n.sym]).toEqual(['baryon', 0, 3, 'n']);
    expect(p.mass).toBeCloseTo(938.27, 1);
    expect(n.mass).toBeCloseTo(939.57, 1);
  });
  it('Quarkmassen erklären nur rund 1 % der Protonmasse', () => {
    const p = combine(['u', 'u', 'd']);
    expect(p.quarkSum).toBeCloseTo(9.1, 6);
    expect(quarkShare(p)!).toBeCloseTo(9.1 / 938.272, 5);
    expect(quarkShare(combine(['c', 'cb']))!).toBeCloseTo(2540 / 3096.9, 3);
  });
  it('Reihenfolge der Plätze ist egal', () => {
    for (const perm of [['u', 'u', 'd'], ['u', 'd', 'u'], ['d', 'u', 'u']] as QuarkId[][]) expect(combine(perm).sym).toBe('p');
  });
  it('Mesonen und Antibaryonen', () => {
    expect(combine(['u', 'db']).sym).toBe('π⁺');
    expect(combine(['d', 'ub']).q3).toBe(-3);
    const anti = combine(['ub', 'ub', 'db']);
    expect([anti.kind, anti.q3, anti.b3, anti.sym]).toEqual(['antibaryon', -3, -3, 'p̄']);
  });
  it('Strangeness: s zählt −1', () => {
    expect(combine(['s', 's', 's']).s).toBe(-3);
    expect(combine(['u', 'sb']).s).toBe(1);
  });
  it('nicht farbneutrale und unmögliche Kombinationen', () => {
    expect(combine([]).kind).toBe('none');
    expect(combine(['u']).kind).toBe('single');
    expect(combine(['u', 'u']).kind).toBe('invalid');
    expect(combine(['u', 'u', 'db']).kind).toBe('invalid');
    expect(combine(['t', 'u', 'd']).kind).toBe('top');
  });
  it('jede farbneutrale Kombination hat ganzzahlige Ladung', () => {
    for (const a of QUARK_IDS)
      for (const b of QUARK_IDS)
        for (const c of QUARK_IDS) {
          for (const h of [combine([a, b]), combine([a, b, c])])
            if (h.kind === 'baryon' || h.kind === 'antibaryon' || h.kind === 'meson') expect(Math.abs(h.q3 % 3)).toBe(0);
        }
  });
  it('gelistete Hadronen sind nie leichter als nötig', () => {
    for (const h of [...Object.values(BARYONS), ...Object.values(MESONS)]) expect(h.mass).toBeGreaterThan(100);
  });
});

describe('Wechselwirkungen', () => {
  it('Reichweite ħc/(mc²): W ≈ 2,5·10⁻¹⁸ m, Pion ≈ 1,4 fm', () => {
    expect(yukawaRange(80369)).toBeCloseTo(197.3269804e-15 / 80369, 26);
    expect(yukawaRange(80369) / 1e-18).toBeCloseTo(2.455, 2);
    expect(yukawaRange(139.57) / 1e-15).toBeCloseTo(1.414, 3);
  });
  it('Schwerkraft gegen Coulomb bei zwei Protonen etwa 8·10⁻³⁷', () => {
    const hand = (6.6743e-11 * 1.67262192369e-27 ** 2) / (8.9875517923e9 * 1.602176634e-19 ** 2);
    expect(gravityOverCoulomb() / hand).toBeCloseTo(1, 6);
    expect(gravityOverCoulomb()).toBeGreaterThan(8e-37);
    expect(gravityOverCoulomb()).toBeLessThan(8.2e-37);
  });
  it('nur Quarks und Hadronen spüren die starke Kraft, Neutrinos weder stark noch elektromagnetisch', () => {
    expect(PROBE_FORCES.e.st).toBe(false);
    expect(PROBE_FORCES.u.st).toBe(true);
    expect([PROBE_FORCES.nu.st, PROBE_FORCES.nu.em, PROBE_FORCES.nu.sw]).toEqual([false, false, true]);
    for (const p of PROBES) expect(Object.keys(PROBE_FORCES[p]).sort()).toEqual([...FORCE_IDS].sort());
  });
});

describe('Erhaltungssätze', () => {
  const verdicts: Record<string, string> = {
    beta: 'allowed', noNu: 'forbidden', betaPlusFree: 'forbidden', pdecay: 'forbidden', mu: 'allowed', mugamma: 'forbidden', pion: 'allowed', pi0: 'allowed',
    pip: 'allowed', pp: 'allowed', ibd: 'allowed', ibdWrong: 'forbidden', capture: 'allowed', pair: 'partner', annih: 'allowed', gammaN: 'forbidden', tau: 'allowed', lambda: 'allowed', osc: 'osc',
  };
  it('Urteil jeder Umwandlung wie von Hand geprüft', () => {
    for (const r of REACTIONS) expect(analyse(r).verdict, r.id).toBe(verdicts[r.id]);
    expect(Object.keys(verdicts).sort()).toEqual(REACTIONS.map((r) => r.id).sort());
  });
  it('verletzte Größen', () => {
    expect(analyse(reaction('noNu')).broken).toEqual(['le']);
    expect(analyse(reaction('mugamma')).broken.sort()).toEqual(['le', 'lm']);
    expect(analyse(reaction('betaPlusFree')).broken).toEqual(['energy']);
    expect(analyse(reaction('pdecay')).broken.sort()).toEqual(['b', 'le']);
  });
  it('erlaubte Umwandlungen erhalten Q, B und die Familienzahlen', () => {
    for (const r of REACTIONS) if (analyse(r).verdict === 'allowed') for (const row of analyse(r).rows) expect(row.after, `${r.id} ${row.key}`).toBe(row.before);
  });
  it('Neutronzerfall: Q = 939,565 − 938,272 − 0,511 = 0,782 MeV', () => {
    const e = analyse(reaction('beta')).energy;
    expect(e.kind).toBe('decay');
    expect(e.q).toBeCloseTo(0.782, 3);
  });
  it('Antiproton-Schwelle p p → p p p p̄ ist 6 m_p c²', () => {
    const e = analyse(reaction('pp')).energy;
    expect(e.kind === 'collision' && e.threshold).toBeCloseTo(6 * 938.272, 3);
    expect(e.q).toBeCloseTo(-2 * 938.272, 3);
  });
});

describe('Beta-Zerfall', () => {
  it('Energien', () => {
    expect(betaResult('n').emax).toBeCloseTo(0.782, 3);
    expect(betaResult('h3').emax).toBeCloseTo(0.0186, 6);
    expect(betaResult('f18').emax).toBeCloseTo(1.656 - 1.022, 6);
    expect(betaResult('be7').emax).toBeCloseTo(0.862, 6);
  });
  it('freies Proton: β⁺ nicht möglich, es fehlen rund 1,8 MeV', () => {
    const r = betaResult('p');
    expect(r.possible).toBe(false);
    expect(r.emax).toBeCloseTo(-1.804, 3);
  });
  it('Quarkumwandlung und W-Vorzeichen', () => {
    expect([betaResult('n').quarkFrom, betaResult('n').quarkTo, betaResult('n').boson]).toEqual(['d', 'u', 'W⁻']);
    expect([betaResult('f18').quarkFrom, betaResult('f18').quarkTo, betaResult('f18').boson]).toEqual(['u', 'd', 'W⁺']);
    for (const id of BETA_IDS) expect(typeof betaResult(id).possible).toBe('boolean');
  });
});

describe('Detektor und Paarbildung', () => {
  it('Bahnradius r = p/(0,2998·B)', () => {
    expect(trackRadius(10, 3.8, -1)).toBeCloseTo(10 / (0.299792458 * 3.8), 9);
    expect(trackRadius(10, 3.8, -1)).toBeCloseTo(8.78, 2);
    expect(trackRadius(10, 0, 1)).toBe(Infinity);
    expect(trackRadius(10, 3, 0)).toBe(Infinity);
  });
  it('Versatz: r − √(r² − l²), 0 bei gerader Bahn, null wenn die Bahn umkehrt', () => {
    const r = trackRadius(10, 3.8, 1);
    expect(sagitta(r)!).toBeCloseTo(r - Math.sqrt(r * r - 1.21), 12);
    expect(sagitta(r)! * 100).toBeCloseTo(6.9, 1);
    expect(sagitta(Infinity)).toBe(0);
    expect(sagitta(0.4)).toBeNull();
  });
  it('Paarbildung: Schwelle 1,022 MeV', () => {
    expect(PAIR_THRESHOLD).toBeCloseTo(1.022, 6);
    expect(pairKinetic(4)).toBeCloseTo(1.489, 6);
    expect(pairKinetic(1.022)).toBeCloseTo(0, 9);
    expect(pairKinetic(0.8)).toBe(0);
  });
  it('relativistischer Impuls und Radius in der Blasenkammer', () => {
    const pc = momentumMeV(1.489);
    expect(pc).toBeCloseTo(Math.sqrt((1.489 + 0.511) ** 2 - 0.511 ** 2), 9);
    expect(radiusCm(pc, 0.2)).toBeCloseTo((pc / (299.792458 * 0.2)) * 100, 9);
  });
  it('Myonflugstrecke bei 5 GeV/c etwa 31 km, ohne Zeitdilatation nur 0,66 km', () => {
    expect(flightDistance(5000, 105.658, 2.197e-6) / 1000).toBeCloseTo(31.17, 1);
    expect((299792458 * 2.197e-6) / 1000).toBeCloseTo(0.6586, 3);
  });
  it('Signaturen: neutrale Teilchen ohne Spur, Neutrino ganz ohne', () => {
    for (const id of DET_IDS) {
      const d = DETECTOR[id];
      expect(d.hits.spur === 'none', id).toBe(d.q === 0);
    }
    expect(Object.values(DETECTOR.nu.hits).every((s) => s === 'none')).toBe(true);
    expect(DETECTOR.mu.hits.muon).toBe('track');
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: MAX_TASK }, (_, i) => makeTask(i + 1));
  it('12 Arten auf zwei Niveaus', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= 12; n++) expect(makeTask(n).level).toBe(n <= 6 ? 'basic' : 'advanced');
  });
  it('reproduzierbar, auch für unsinnige Nummern', () => {
    expect(makeTask(37)).toEqual(makeTask(37));
    for (const bad of [-5, 0, 1e9, NaN, 2.7]) {
      const t = makeTask(bad);
      expect(t.n).toBeGreaterThanOrEqual(1);
      expect(t.n).toBeLessThanOrEqual(MAX_TASK);
    }
  });
  it('die richtige Antwort wird angenommen, eine falsche abgelehnt', () => {
    for (const t of all) {
      if (t.options) {
        expect(t.options.length, `${t.n}`).toBe(4);
        expect(new Set(t.options.map((o) => o.de)).size, `${t.n} ${t.options.map((o) => o.de)}`).toBe(4);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
        expect(checkTask(t, '9')).toBe('invalid');
      } else {
        expect(Number.isFinite(t.answer), `${t.n}`).toBe(true);
        expect(checkTask(t, String(t.answer)), `${t.n}`).toBe('ok');
        expect(checkTask(t, `${formatNumber(t.answer, 'de', { decimals: 2 })} ${t.unit}`), `${t.n}`).toBe('ok');
        expect(checkTask(t, String(Math.abs(t.answer) * 2 + 1)), `${t.n}`).toBe('wrong');
        expect(checkTask(t, 'keine Ahnung')).toBe('invalid');
      }
      expect(t.question.de.length && t.question.en.length && t.solution.de.length && t.solution.en.length).toBeTruthy();
      expect(t.photos.length).toBeGreaterThanOrEqual(2);
      for (const ph of t.photos) expect(IMAGES[ph.key], `${t.n} ${ph.key}`).toBeDefined();
    }
  });
  it('englische Texte ohne deutsche Reste', () => {
    for (const t of all) for (const s of [t.question.en, t.solution.en, ...(t.options ?? []).map((o) => o.en)]) expect(s, `${t.n}`).not.toMatch(/freies|Teilchen|Ladung|[äöüß]/);
  });
  it('Erhaltungsfrage: genau eine angebotene Größe ist verletzt (unabhängig nachgezählt)', () => {
    // [Ladung, B, Lₑ, Lμ, Ruheenergie]
    const table: Record<string, number[]> = {
      n: [0, 1, 0, 0, 939.565], p: [1, 1, 0, 0, 938.272], 'e⁻': [-1, 0, 1, 0, 0.511], 'e⁺': [1, 0, -1, 0, 0.511], γ: [0, 0, 0, 0, 0],
      'π⁺': [1, 0, 0, 0, 139.57], 'ν_e': [0, 0, 1, 0, 0], 'ν_μ': [0, 0, 0, 1, 0], 'μ⁻': [-1, 0, 0, 1, 105.658], 'μ⁺': [1, 0, 0, -1, 105.658],
    };
    const names = ['electric charge', 'baryon number', 'electron lepton number', 'muon lepton number'];
    for (const t of all.filter((x) => x.kind === 4)) {
      const eq = /Why is (.*?) impossible/.exec(t.question.en)![1]!.replace(' (free proton)', '');
      const [a, b] = eq.split('→').map((side) => side.split(' + ').map((s) => table[s.trim()]!));
      const diff = [0, 1, 2, 3, 4].map((i) => b!.reduce((s, x) => s + x[i]!, 0) - a!.reduce((s, x) => s + x[i]!, 0));
      const broken = names.filter((_, i) => diff[i] !== 0);
      if (a!.length === 1 && diff[4]! > 0) broken.push('energy');
      const offered = t.options!.filter((o) => broken.includes(o.en));
      expect(offered.map((o) => o.en), `${t.n} ${eq}`).toEqual([t.options![t.answer]!.en]);
    }
  });
  it('Ladungsaufgaben: Summe der Quarkladungen', () => {
    const q: Record<string, number> = { u: 2, c: 2, d: -1, s: -1, b: -1, ū: -2, c̄: -2, d̄: 1, s̄: 1, b̄: 1 };
    for (const t of all.filter((x) => x.kind === 0)) {
      const list = /den Quarks (.*?) \(/.exec(t.question.de)![1]!.split(' ');
      expect(t.answer, `${t.n} ${list}`).toBeCloseTo(list.reduce((a, x) => a + q[x]!, 0) / 3, 9);
    }
  });
  it('Zahlenaufgaben aus den Angaben im Fragetext nachgerechnet', () => {
    const value = (s: string) => Number(s.replace(/\./g, '').replace(',', '.'));
    for (const t of all.filter((x) => x.kind === 5)) {
      const E = value(/Photon mit ([\d.,]+) MeV/.exec(t.question.de)![1]!);
      expect(t.answer).toBe(round2((E - 1.022) / 2));
    }
    for (const t of all.filter((x) => x.kind === 9)) {
      const p = Number(/Impuls (\d+) GeV/.exec(t.question.de)![1]);
      const B = value(/von ([\d,]+) T/.exec(t.question.de)![1]!);
      expect(t.answer).toBe(round2(p / (0.299792458 * B)));
    }
    for (const t of all.filter((x) => x.kind === 10)) {
      const p = Number(/Impuls (\d+) GeV/.exec(t.question.de)![1]);
      expect(t.answer).toBe(round2((((p * 1000) / 105.658) * 299792458 * 2.197e-6) / 1000));
    }
  });
});

describe('Beispiele und Parameter', () => {
  const params = sim.params as unknown as { key: string; type: string; min?: number; max?: number; options?: { value: string }[] }[];
  it('mindestens 12 Beispiele mit eindeutigen Kennungen', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
  it('jeder Wert passt zu seinem Regler', () => {
    for (const preset of PRESETS)
      for (const [key, v] of Object.entries(preset.values)) {
        const d = params.find((p) => p.key === key);
        expect(d, `${preset.id} ${key}`).toBeDefined();
        if (d!.type === 'choice') expect(d!.options!.map((o) => o.value), `${preset.id} ${key}`).toContain(v);
        if (d!.type === 'number') {
          expect(v as number).toBeGreaterThanOrEqual(d!.min!);
          expect(v as number).toBeLessThanOrEqual(d!.max!);
        }
      }
  });
  it('alle Ansichten kommen in den Beispielen vor', () => {
    expect(new Set(PRESETS.map((p) => p.values.mode))).toEqual(new Set(params[0]!.options!.map((o) => o.value)));
  });
  it('Zahlenformat der Ausgaben ist sprachabhängig', () => {
    expect(new Formatter('de').num(8.78, 2)).toBe('8,78');
    expect(new Formatter('en').num(8.78, 2)).toBe('8.78');
  });
});

describe('Bilder', () => {
  it('jedes deklarierte Bild liegt vor oder steht zur Lieferung an und ist dokumentiert', async () => {
    const { readFileSync } = await import('node:fs');
    const doc = readFileSync('docs/BILDER.md', 'utf8');
    const wish = readFileSync('docs/BILDER-WUNSCHLISTE.md', 'utf8');
    let present = 0;
    for (const file of Object.values(IMAGES)) {
      const name = String(file);
      expect(doc, name).toContain(`src/assets/sims/standardmodell/${name}`);
      if (existsSync(`src/assets/sims/standardmodell/${name}`)) present++;
      else expect(wish, name).toContain(name);
    }
    expect(present).toBeGreaterThanOrEqual(10);
  });
});
