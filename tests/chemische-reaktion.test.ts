import { describe, expect, it } from 'vitest';
import { diagramActivationEnergy, reactionEnthalpy, validProfile } from '../src/sim-core/chem';
import {
  atomAt,
  bondAlpha,
  changedProperties,
  checkTask,
  countAtoms,
  ease,
  energyStages,
  equationAtoms,
  finalConversionWithoutBurner,
  freshRun,
  glowStrength,
  isExothermic,
  LOSS,
  magnetPull,
  makeTask,
  parseAnswer,
  particleScene,
  PROCESSES,
  PROPERTY_KEYS,
  propertyText,
  pushSucceeds,
  REACTION_IDS,
  REACTIONS,
  reactionRate,
  reverseEa,
  simulateRun,
  stepRun,
  SUBSTANCES,
  T_ROOM,
  TASK_KINDS,
  type Reaction,
  type SubstanceId,
} from '../src/simulations/chemie/chemische-reaktion/model';

const CHEMICAL = REACTION_IDS.filter((id) => REACTIONS[id].chemical);
const EXO = REACTION_IDS.filter((id) => REACTIONS[id].chemical && REACTIONS[id].dH < 0);
const ENDO = REACTION_IDS.filter((id) => REACTIONS[id].chemical && REACTIONS[id].dH > 0);

describe('Stoffe und Vorgänge (Daten)', () => {
  it('jeder Stoff hat Namen in beiden Sprachen und eine Formel', () => {
    for (const s of Object.values(SUBSTANCES)) {
      expect(s.name.de.length).toBeGreaterThan(1);
      expect(s.name.en.length).toBeGreaterThan(1);
      expect(s.formula).toMatch(/^[A-Z]/);
      expect(s.colorName.de.length).toBeGreaterThan(1);
    }
  });

  it('Gase haben keine Verformbarkeit, Metalle glänzen und sind verformbar', () => {
    for (const s of Object.values(SUBSTANCES)) {
      if (s.phase === 'g') expect(s.ductile).toBeNull();
      if (['fe', 'cu', 'mg', 'ag'].includes(s.id)) {
        expect(s.shiny).toBe(true);
        expect(s.ductile).toBe(true);
      }
    }
    // nur Eisen ist magnetisch
    expect(Object.values(SUBSTANCES).filter((s) => s.magnetic).map((s) => s.id)).toEqual(['fe']);
  });

  it('fünf Reaktionen und ein Vergleich ohne Reaktion; drei exotherm, zwei endotherm', () => {
    expect(REACTION_IDS).toHaveLength(6);
    expect(CHEMICAL).toHaveLength(5);
    expect(EXO.sort()).toEqual(['cus', 'fes', 'mgo']);
    expect(ENDO.sort()).toEqual(['ago', 'cuco']);
    expect(REACTIONS.smelt.chemical).toBe(false);
  });

  it('alle Edukte und Produkte existieren', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      for (const s of [...r.reactants, ...r.products]) expect(SUBSTANCES[s]).toBeDefined();
    }
  });

  it('Formelgleichungen sind ausgeglichen und passen zur Atombilanz', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const { left, right } = equationAtoms(r.formula);
      expect(left).toEqual(right);
      expect(left).toEqual(r.atoms);
    }
  });

  it('Wärmetönung im Modell hat dasselbe Vorzeichen wie Δ_rH (exotherm: Wärme frei)', () => {
    for (const id of CHEMICAL) {
      const r = REACTIONS[id];
      expect(Math.sign(r.heat)).toBe(-Math.sign(r.dH));
      expect(isExothermic(r)).toBe(r.dH < 0);
    }
  });

  it('Tabellenwerte: Δ_fH(MgO) = −601 kJ/mol, 2 Ag₂O → 4 Ag + O₂: +62 kJ', () => {
    expect(REACTIONS.mgo.dHmol).toBe(-601);
    expect(REACTIONS.mgo.dH).toBe(2 * -601);
    expect(REACTIONS.ago.dH).toBe(2 * REACTIONS.ago.dHmol);
    expect(REACTIONS.fes.dHmol).toBe(-100);
  });

  it('Zersetzungen geben ein Gas ab, Magnesium wird in der Zange verbrannt', () => {
    expect(REACTIONS.ago.gas).toBe('o2');
    expect(REACTIONS.cuco.gas).toBe('co2');
    expect(REACTIONS.mgo.holder).toBe('tongs');
    expect(REACTION_IDS.filter((id) => REACTIONS[id].holder === 'tube')).toHaveLength(5);
  });
});

describe('Eigenschaften vorher und nachher', () => {
  it('Text für jede Eigenschaft und jeden Stoff in beiden Sprachen', () => {
    for (const id of Object.keys(SUBSTANCES) as SubstanceId[]) {
      for (const k of PROPERTY_KEYS) {
        const t = propertyText(id, k);
        expect(t.de.length).toBeGreaterThan(0);
        expect(t.en.length).toBeGreaterThan(0);
        expect(t.de).not.toContain('undefined');
      }
    }
  });

  it('negative Temperaturen mit echtem Minus', () => {
    expect(propertyText('o2', 'mp').de).toBe('−219 °C');
    expect(propertyText('fe', 'mp').de).toBe('1538 °C');
    expect(propertyText('ag2o', 'mp').de).toBe('zersetzt sich');
  });

  it('jede Reaktion ändert die Farbe; Eisensulfid unterscheidet sich vom Eisen in Glanz, Magnetismus, Verformbarkeit', () => {
    for (const id of CHEMICAL) expect(changedProperties(REACTIONS[id])).toContain('color');
    const fe = (k: (typeof PROPERTY_KEYS)[number]) => propertyText('fe', k).de !== propertyText('fes', k).de;
    expect(fe('shiny')).toBe(true);
    expect(fe('magnetic')).toBe(true);
    expect(fe('ductile')).toBe(true);
    expect(fe('mp')).toBe(true);
  });

  it('Schwefel schmelzen: Farbe und Zustand ändern sich, die Schmelztemperatur nicht (derselbe Stoff)', () => {
    const c = changedProperties(REACTIONS.smelt);
    expect(c).toContain('color');
    expect(c).toContain('phase');
    expect(c).not.toContain('mp');
    expect(SUBSTANCES.sl.mp).toBe(SUBSTANCES.s.mp);
  });

  it('Magnet: zieht aus dem Gemisch das Eisen, aus dem Produkt nichts', () => {
    expect(magnetPull(REACTIONS.fes, 0)).toBe(1);
    expect(magnetPull(REACTIONS.fes, 1)).toBe(0);
    expect(magnetPull(REACTIONS.fes, 0.25)).toBeCloseTo(0.75, 10);
    expect(magnetPull(REACTIONS.cus, 0)).toBe(0);
  });
});

describe('Versuchsmodell', () => {
  it('ohne Brenner passiert bei Raumtemperatur nichts', () => {
    for (const id of REACTION_IDS) {
      let s = freshRun();
      for (let i = 0; i < 200; i++) s = stepRun(REACTIONS[id], s, false, 0.1);
      expect(s.X).toBeLessThan(1e-3);
      expect(s.T).toBeCloseTo(T_ROOM, 3);
    }
  });

  it('mit Brenner startet jede Reaktion innerhalb von 15 s und läuft vollständig ab', () => {
    for (const id of CHEMICAL) {
      const run = simulateRun(REACTIONS[id], { removeAfterIgnition: false, duration: 40 });
      const ign = run.find((s) => s.ignitedAt !== null)!.ignitedAt!;
      expect(ign).toBeGreaterThan(1);
      expect(ign).toBeLessThan(15);
      expect(run[run.length - 1]!.X).toBeGreaterThan(0.999);
    }
  });

  it('Zündung erst in der Nähe der Zündtemperatur', () => {
    for (const id of CHEMICAL) {
      const r = REACTIONS[id];
      const run = simulateRun(r, { removeAfterIgnition: false, duration: 30 });
      const first = run.find((s) => s.ignitedAt !== null)!;
      expect(first.T).toBeGreaterThan(r.ignition - 30);
    }
  });

  it('Brenner weg nach der Zündung: exotherme Reaktionen laufen zu Ende', () => {
    for (const id of EXO) expect(finalConversionWithoutBurner(REACTIONS[id])).toBeGreaterThan(0.99);
  });

  it('Brenner weg nach der Zündung: endotherme Reaktionen bleiben stehen', () => {
    for (const id of ENDO) {
      const x = finalConversionWithoutBurner(REACTIONS[id]);
      expect(x).toBeGreaterThan(0.02);
      expect(x).toBeLessThan(0.5);
    }
  });

  it('Schwefel: schmilzt bei 119 °C und wird ohne Brenner wieder fest', () => {
    const r = REACTIONS.smelt;
    const on = simulateRun(r, { removeAfterIgnition: false, duration: 20 });
    expect(on[on.length - 1]!.X).toBe(1);
    // während des Schmelzens bleibt die Temperatur am Schmelzpunkt
    const melting = on.filter((s) => s.X > 0.1 && s.X < 0.9);
    expect(melting.length).toBeGreaterThan(5);
    for (const s of melting) expect(s.T).toBeCloseTo(119, 6);
    // nur schwach erhitzt
    expect(Math.max(...on.map((s) => s.T))).toBeLessThanOrEqual(150);
    expect(finalConversionWithoutBurner(r)).toBe(0);
  });

  it('exotherm wird heißer als der Brenner allein (Wärme aus der Reaktion)', () => {
    const burnerOnly = T_ROOM + REACTIONS.fes.power / LOSS;
    const run = simulateRun(REACTIONS.fes, { removeAfterIgnition: true, delay: 0.5, duration: 30 });
    expect(Math.max(...run.map((s) => s.T))).toBeGreaterThan(burnerOnly * 0.9);
    expect(run[run.length - 1]!.Tmax).toBeGreaterThan(REACTIONS.fes.ignition + 300);
  });

  it('Magnesium brennt am heißesten', () => {
    const tmax = (id: 'fes' | 'cus' | 'mgo') => simulateRun(REACTIONS[id], { removeAfterIgnition: true, duration: 30 }).at(-1)!.Tmax;
    expect(tmax('mgo')).toBeGreaterThan(tmax('fes'));
    expect(tmax('mgo')).toBeGreaterThan(2000);
  });

  it('weniger Heizleistung (leuchtende Flamme) → spätere Zündung', () => {
    const r = REACTIONS.cus;
    const weak: Reaction = { ...r, power: r.power * 0.55 };
    const ign = (x: Reaction) => simulateRun(x, { removeAfterIgnition: false, duration: 40 }).find((s) => s.ignitedAt !== null)!.ignitedAt!;
    expect(ign(weak)).toBeGreaterThan(ign(r) * 1.4);
  });

  it('Geschwindigkeit wächst mit T, ist begrenzt und am Ende null', () => {
    const r = REACTIONS.fes;
    expect(reactionRate(r, 300, 0)).toBeLessThan(reactionRate(r, 400, 0));
    expect(reactionRate(r, r.ignition, 0)).toBeCloseTo(0.02, 10);
    expect(reactionRate(r, 2000, 0)).toBe(r.rMax);
    expect(reactionRate(r, 2000, 1)).toBe(0);
  });

  it('Schrittweite ändert das Ergebnis kaum', () => {
    const a = simulateRun(REACTIONS.fes, { removeAfterIgnition: true, duration: 20, dt: 0.02 }).at(-1)!;
    const b = simulateRun(REACTIONS.fes, { removeAfterIgnition: true, duration: 20, dt: 0.1 }).at(-1)!;
    expect(a.X).toBeCloseTo(b.X, 2);
  });

  it('Glühen erst ab Rotglut (≈ 525 °C)', () => {
    expect(glowStrength(500)).toBe(0);
    expect(glowStrength(775)).toBeCloseTo(0.5, 10);
    expect(glowStrength(1500)).toBe(1);
  });
});

describe('Teilchenbilder', () => {
  it('Atomverhältnis entspricht der Formelgleichung', () => {
    for (const id of REACTION_IDS) {
      const c = countAtoms(particleScene(id));
      const eq = REACTIONS[id].atoms;
      const els = Object.keys(eq);
      expect(Object.keys(c).sort()).toEqual(els.sort());
      const k = c[els[0]!]! / eq[els[0]!]!;
      for (const el of els) expect(c[el]! / eq[el]!).toBeCloseTo(k, 10);
    }
  });

  it('Bindungen verweisen auf vorhandene Atome; S₈-Ringe aus acht Bindungen', () => {
    for (const id of REACTION_IDS) {
      const sc = particleScene(id);
      for (const [a, b] of [...sc.bonds0, ...sc.bonds1]) {
        expect(sc.atoms[a]).toBeDefined();
        expect(sc.atoms[b]).toBeDefined();
        expect(a).not.toBe(b);
      }
    }
    expect(particleScene('fes').bonds0).toHaveLength(8);
    expect(particleScene('smelt').bonds0).toHaveLength(16);
    expect(particleScene('smelt').bonds1).toEqual(particleScene('smelt').bonds0);
  });

  it('Gase: O₂ und CO₂ nachher als Moleküle gebunden', () => {
    const ago = particleScene('ago');
    expect(ago.bonds1).toHaveLength(2);
    for (const [a, b] of ago.bonds1) expect([ago.atoms[a]!.el, ago.atoms[b]!.el]).toEqual(['O', 'O']);
    const cuco = particleScene('cuco');
    expect(cuco.bonds1).toHaveLength(8);
    for (const [a, b] of cuco.bonds1) expect([cuco.atoms[a]!.el, cuco.atoms[b]!.el].sort()).toEqual(['C', 'O']);
  });

  it('Atome überlappen weder vorher noch nachher und liegen im Bild', () => {
    for (const id of REACTION_IDS) {
      const sc = particleScene(id);
      for (const end of [0, 1] as const) {
        const pts = sc.atoms.map((a) => (end === 0 ? { x: a.x0, y: a.y0 } : { x: a.x1, y: a.y1 }));
        for (const q of pts) {
          expect(q.x).toBeGreaterThan(0.03);
          expect(q.x).toBeLessThan(0.97);
          expect(q.y).toBeGreaterThan(0.05);
          expect(q.y).toBeLessThan(0.95);
        }
        for (let i = 0; i < pts.length; i++)
          for (let j = i + 1; j < pts.length; j++) {
            const d = Math.hypot(pts[i]!.x - pts[j]!.x, pts[i]!.y - pts[j]!.y);
            expect(d, `${id} ${end} ${i}/${j}`).toBeGreaterThan(0.05);
          }
      }
    }
  });

  it('Umgruppierung: Start bei 0, Ende ab 0,85; Bindungen wechseln', () => {
    const a = particleScene('fes').atoms[0]!;
    expect(atomAt(a, 0)).toEqual({ x: a.x0, y: a.y0 });
    expect(atomAt(a, 0.2)).toEqual({ x: a.x0, y: a.y0 });
    const e = atomAt(a, 0.9);
    expect(e.x).toBeCloseTo(a.x1, 10);
    expect(e.y).toBeCloseTo(a.y1, 10);
    expect(bondAlpha(0)).toEqual({ before: 1, after: 0 });
    expect(bondAlpha(1)).toEqual({ before: 0, after: 1 });
    expect(ease(0.5)).toBeCloseTo(0.5, 10);
  });
});

describe('Energiediagramm und Anstoß', () => {
  it('gültiges Profil, E_A und Δ_rH aus den Daten', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const st = energyStages(r);
      expect(validProfile(st)).toBe(true);
      expect(reactionEnthalpy(st)).toBeCloseTo(r.dHmol, 10);
      if (r.chemical) expect(diagramActivationEnergy(st)).toBe(r.ea);
    }
  });

  it('E_A liegt über den Produkten (auch bei endothermen Reaktionen)', () => {
    for (const id of CHEMICAL) expect(REACTIONS[id].ea).toBeGreaterThan(Math.max(0, REACTIONS[id].dHmol));
  });

  it('Rückreaktion: E_A − Δ_rH (Prüfwert 120 und −100 → 220)', () => {
    expect(reverseEa(120, -100)).toBe(220);
    expect(reverseEa(120, 31)).toBe(89);
  });

  it('Anstoß reicht genau ab E_A; Schmelzen braucht keinen Berg', () => {
    const r = REACTIONS.fes;
    expect(pushSucceeds(r, r.ea - 10)).toBe(false);
    expect(pushSucceeds(r, r.ea)).toBe(true);
    expect(pushSucceeds(REACTIONS.smelt, 0)).toBe(true);
  });
});

describe('Alltagsvorgänge', () => {
  it('zwölf Vorgänge, beide Gruppen vertreten, eindeutige Bilder', () => {
    expect(PROCESSES).toHaveLength(12);
    expect(PROCESSES.filter((p) => p.chemical).length).toBeGreaterThanOrEqual(5);
    expect(PROCESSES.filter((p) => !p.chemical).length).toBeGreaterThanOrEqual(5);
    expect(new Set(PROCESSES.map((p) => p.id)).size).toBe(12);
  });

  it('Glühlampe gibt Licht und Wärme ab, ist aber keine Reaktion', () => {
    const bulb = PROCESSES.find((p) => p.id === 'bulb')!;
    expect(bulb.chemical).toBe(false);
    expect(bulb.energy.de).toContain('Licht');
  });

  it('alle Texte in beiden Sprachen', () => {
    for (const p of PROCESSES) for (const t of [p.name, p.after, p.energy, p.why]) expect(t.de.length * t.en.length).toBeGreaterThan(0);
  });
});

describe('Aufgaben', () => {
  it('12 Arten, je 6 auf zwei Niveaus, mindestens zwei Vorhersage-Aufgaben', () => {
    expect(TASK_KINDS).toHaveLength(12);
    const tasks = TASK_KINDS.map((_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 1)).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 2)).toHaveLength(6);
    expect(tasks.filter((t) => t.predict).length).toBeGreaterThanOrEqual(2);
    expect(tasks.map((t) => t.kind)).toEqual([...TASK_KINDS]);
  });

  it('jede Aufgabe ist lösbar: die eigene Antwort wird als richtig erkannt', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      expect(Number.isFinite(t.answer)).toBe(true);
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(checkTask(t, String(t.answer))).toBe(true);
        expect(checkTask(t, String((t.answer % t.choices.length) + 1))).toBe(false);
      } else {
        expect(checkTask(t, String(t.answer).replace('.', ','))).toBe(true);
        expect(checkTask(t, String(t.answer + 5))).toBe(false);
      }
      for (const s of [t.text.de, t.text.en, t.solution.de, t.solution.en]) {
        expect(s).not.toMatch(/undefined|NaN/);
      }
    }
  });

  it('gleiche Nummer → gleiche Aufgabe', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
  });

  it('Vorhersage „Brenner weg“ passt zum Modell', () => {
    for (let n = 6; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('predict');
      const id = (Object.keys(REACTIONS) as (keyof typeof REACTIONS)[]).find((k) => t.text.de.includes(REACTIONS[k].name.de))!;
      const goesOn = finalConversionWithoutBurner(REACTIONS[id]) > 0.99;
      expect(t.answer).toBe(goesOn ? 1 : 2);
    }
  });

  it('Massenaufgabe: 7 g Fe + 4 g S im Verhältnis (Prüfwert 11 g)', () => {
    for (let n = 10; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('mass');
      expect(((t.answer / 11) * 2) % 1).toBeCloseTo(0, 6);
    }
    // 7,0 g / 55,8 g/mol ≈ 4,0 g / 32,1 g/mol ≈ 0,125 mol
    expect(7 / 55.85).toBeCloseTo(4 / 32.06, 2);
  });

  it('Rückreaktions-Aufgabe rechnet E_A − Δ_rH', () => {
    const t = makeTask(8);
    expect(t.kind).toBe('reverse');
    const m = /E_A = (\d+) kJ\/mol und Δ_rH = (−?\d+)/.exec(t.text.de)!;
    expect(t.answer).toBe(Number(m[1]) - Number(m[2]!.replace('−', '-')));
  });

  it('Antworten mit Komma und echtem Minus werden gelesen', () => {
    expect(parseAnswer('1,5')).toBe(1.5);
    expect(parseAnswer('−40')).toBe(-40);
    expect(parseAnswer('')).toBeNull();
    expect(parseAnswer('abc')).toBeNull();
  });
});

describe('Aufgabentexte: Minuszeichen', () => {
  it('negative Zahlen stehen mit echtem Minus statt Bindestrich', () => {
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      for (const s of [t.text, t.solution]) for (const l of [s.de, s.en]) expect(l, `${n}`).not.toMatch(/(^|[\s(=])-\d/);
    }
  });
});
