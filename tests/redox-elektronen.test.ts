import { describe, expect, it } from 'vitest';
import { checkBalance, parseEquation, particleRadius } from '../src/sim-core/chem';
import {
  buildScene,
  checkTask,
  DISSOLVED_SLOT,
  electronBalance,
  electronProgress,
  factors,
  FLIGHT,
  gcd,
  halfOx,
  halfRed,
  ION_SLOT,
  ionEq,
  ionFormula,
  latticeClearance,
  latticeGrid,
  latticeLayout,
  laneSetup,
  lcm,
  makeTask,
  oldOxidation,
  PAIR_IDS,
  PAIRS,
  parseAnswer,
  pretty,
  radiusOf,
  REACTION_IDS,
  REACTIONS,
  SALT_IDS,
  saltEquations,
  saltExtent,
  SALTS,
  sceneAt,
  sceneBounds,
  SHELL_GAP,
  slotPos,
  splitPush,
  stageName,
  SULFATE_SLOT,
  TASK_KINDS,
  totalEq,
  totalEqWith,
  ZOOM,
  ZOOM_EVENTS,
  ZOOM_MIN_PER_EVENT,
  zoomAt,
} from '../src/simulations/chemie/redox-elektronen/model';

const balanced = (eq: string): boolean => checkBalance(parseEquation(eq)).balanced;

/** kleinster Abstand zweier Teilchen, bezogen auf die Summe der Radien (mit Faktor für die Schalen) */
function minClearance(ps: { x: number; y: number; r: number }[], gap = 1): number {
  let best = Infinity;
  for (let i = 0; i < ps.length; i++)
    for (let j = i + 1; j < ps.length; j++) {
      const a = ps[i]!;
      const b = ps[j]!;
      best = Math.min(best, Math.hypot(a.x - b.x, a.y - b.y) / ((a.r + b.r) * gap));
    }
  return best;
}

describe('Redox: Hilfsfunktionen', () => {
  it('ggT und kgV', () => {
    expect(gcd(12, 8)).toBe(4);
    expect(gcd(3, 4)).toBe(1);
    expect(lcm(3, 4)).toBe(12);
    expect(lcm(2, 2)).toBe(2);
    expect(lcm(1, 2)).toBe(2);
  });

  it('Ionenformeln in ASCII', () => {
    expect(ionFormula('Na', 1)).toBe('Na+');
    expect(ionFormula('Mg', 2)).toBe('Mg^2+');
    expect(ionFormula('Cl', -1)).toBe('Cl-');
    expect(ionFormula('O', -2)).toBe('O^2-');
  });

  it('pretty wandelt ASCII in lesbare Formeln', () => {
    expect(pretty('Mg -> Mg^2+ + 2 e-')).toBe('Mg → Mg²⁺ + 2 e⁻');
    expect(pretty('Cl2 + 2 e- -> 2 Cl-')).toBe('Cl₂ + 2 e⁻ → 2 Cl⁻');
    expect(pretty('4 Al + 3 O2 -> 2 Al2O3')).toBe('4 Al + 3 O₂ → 2 Al₂O₃');
    expect(pretty('Na+')).toBe('Na⁺');
  });

  it('Antworten mit Komma, Leerzeichen und typografischem Minus', () => {
    expect(parseAnswer(' 3 ')).toBe(3);
    expect(parseAnswer('2,5')).toBe(2.5);
    expect(parseAnswer('−2')).toBe(-2);
    expect(parseAnswer('abc')).toBeNull();
    expect(parseAnswer('')).toBeNull();
  });
});

describe('Redox: Gleichungen der Reaktionen', () => {
  it('alle Teilgleichungen und Gesamtgleichungen sind ausgeglichen (Atome und Ladung)', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const f = factors(r);
      expect(balanced(halfOx(r)), `${id} Oxidation`).toBe(true);
      expect(balanced(halfRed(r)), `${id} Reduktion`).toBe(true);
      expect(balanced(halfOx(r, f.fo)), `${id} Oxidation · ${f.fo}`).toBe(true);
      expect(balanced(halfRed(r, f.fr)), `${id} Reduktion · ${f.fr}`).toBe(true);
      expect(balanced(totalEq(r)), `${id} gesamt`).toBe(true);
      expect(balanced(ionEq(r)), `${id} Ionen`).toBe(true);
    }
  });

  it('Prüfwerte aus dem Steckbrief', () => {
    expect(totalEq(REACTIONS['na-cl'])).toBe('2 Na + Cl2 -> 2 NaCl');
    expect(totalEq(REACTIONS['na-o'])).toBe('4 Na + O2 -> 2 Na2O');
    expect(totalEq(REACTIONS['mg-o'])).toBe('2 Mg + O2 -> 2 MgO');
    expect(totalEq(REACTIONS['mg-cl'])).toBe('Mg + Cl2 -> MgCl2');
    expect(totalEq(REACTIONS['al-o'])).toBe('4 Al + 3 O2 -> 2 Al2O3');
    expect(totalEq(REACTIONS['fe-s'])).toBe('Fe + S -> FeS');
    expect(totalEq(REACTIONS['fe-cl'])).toBe('2 Fe + 3 Cl2 -> 2 FeCl3');
    expect(totalEq(REACTIONS['cu-o'])).toBe('2 Cu + O2 -> 2 CuO');
    expect(totalEq(REACTIONS['zn-s'])).toBe('Zn + S -> ZnS');
  });

  it('Faktoren: abgegebene = aufgenommene Elektronen = kgV', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const f = factors(r);
      expect(f.fo * r.a).toBe(f.n);
      expect(f.fr * r.k * r.b).toBe(f.n);
      expect(f.n).toBe(lcm(r.a, r.k * r.b));
      // Produkt ist elektrisch neutral
      expect(f.p * r.a).toBe(f.q * r.b);
      expect(Number.isInteger(f.units)).toBe(true);
    }
    expect(factors(REACTIONS['al-o'])).toMatchObject({ fo: 4, fr: 3, n: 12, p: 2, q: 3, units: 2 });
    expect(factors(REACTIONS['fe-cl'])).toMatchObject({ fo: 2, fr: 3, n: 6 });
  });

  it('Elektronenbilanz bei frei gewählten Faktoren', () => {
    const al = REACTIONS['al-o'];
    expect(electronBalance(al, 1, 1)).toMatchObject({ given: 3, taken: 4, diff: -1, balanced: false });
    expect(electronBalance(al, 4, 3)).toMatchObject({ given: 12, taken: 12, balanced: true, smallest: true });
    expect(electronBalance(al, 8, 6)).toMatchObject({ balanced: true, smallest: false, metalAtoms: 8, nonmetalAtoms: 12 });
    expect(electronBalance(REACTIONS['na-cl'], 3, 1).diff).toBe(1);
  });

  it('Gesamtgleichung nur bei ausgeglichener Bilanz', () => {
    const na = REACTIONS['na-cl'];
    expect(totalEqWith(na, 2, 1)).toBe('2 Na + Cl2 -> 2 NaCl');
    expect(totalEqWith(na, 4, 2)).toBe('4 Na + 2 Cl2 -> 4 NaCl');
    expect(totalEqWith(na, 3, 1)).toBeNull();
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      for (let fo = 1; fo <= 6; fo++)
        for (let fr = 1; fr <= 6; fr++) {
          const eq = totalEqWith(r, fo, fr);
          if (eq) expect(balanced(eq), `${id} ${fo}/${fr}`).toBe(true);
        }
    }
  });

  it('Vergleichspaare: gleiches Metall, ein Partner ohne Sauerstoff', () => {
    for (const id of PAIR_IDS) {
      const [a, b] = PAIRS[id].map((k) => REACTIONS[k]);
      expect(a!.metal).toBe(b!.metal);
      expect(oldOxidation(a!) && oldOxidation(b!)).toBe(false);
    }
    // Eisen bildet je nach Partner Fe²⁺ oder Fe³⁺
    expect(REACTIONS['fe-s'].a).toBe(2);
    expect(REACTIONS['fe-cl'].a).toBe(3);
  });
});

describe('Redox: Teilchengrößen', () => {
  it('Kationen sind kleiner als ihre Atome, Anionen größer', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      expect(radiusOf(r.metal, r.a), `${r.metal}`).toBeLessThan(radiusOf(r.metal));
      expect(radiusOf(r.nonmetal, -r.b), `${r.nonmetal}`).toBeGreaterThan(radiusOf(r.nonmetal));
    }
  });

  it('Radien stammen aus dem Kern (pm → 100 pm)', () => {
    expect(radiusOf('Na')).toBeCloseTo((particleRadius('Na') ?? 0) / 100, 6);
    expect(radiusOf('Cl', -1)).toBeCloseTo((particleRadius('Cl', -1) ?? 0) / 100, 6);
  });
});

describe('Redox: Teilchenszene', () => {
  it('Gitterraster hat genug Plätze', () => {
    for (let n = 1; n <= 12; n++) {
      const g = latticeGrid(n);
      expect(g.rows * g.cols).toBeGreaterThanOrEqual(n);
    }
  });

  it('Gitter: richtige Zahl Kationen und Anionen, keine Überlappung (mit Schalen)', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const f = factors(r);
      const lat = latticeLayout(f.fo, f.fr * r.k, radiusOf(r.metal, r.a), radiusOf(r.nonmetal, -r.b), { x: 0, y: 0 });
      expect(lat.cations.length).toBe(f.fo);
      expect(lat.anions.length).toBe(f.fr * r.k);
      expect(latticeClearance(buildScene(r)), id).toBeGreaterThanOrEqual(SHELL_GAP - 1e-9);
    }
  });

  it('Ausgangslage: Metall links, Nichtmetall rechts, so viele Teilchen wie in der Gleichung', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const f = factors(r);
      const sc = buildScene(r);
      expect(sc.metals.length).toBe(f.fo);
      expect(sc.nonmetals.length).toBe(f.fr * r.k);
      expect(sc.electrons.length).toBe(f.n);
      const maxMetal = Math.max(...sc.metals.map((p) => p.x));
      const minNon = Math.min(...sc.nonmetals.map((p) => p.x));
      expect(maxMetal).toBeLessThan(minNon);
    }
  });

  it('jedes Metallatom gibt a, jedes Nichtmetallatom nimmt b Elektronen', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const sc = buildScene(r);
      const from = sc.metals.map((_, m) => sc.electrons.filter((e) => e.from === m).length);
      const to = sc.nonmetals.map((_, k) => sc.electrons.filter((e) => e.to === k).length);
      expect(
        from.every((n) => n === r.a),
        id,
      ).toBe(true);
      expect(
        to.every((n) => n === r.b),
        id,
      ).toBe(true);
    }
  });

  it('Elektronen: alle erst bei s = 0 am Metall, bei s = 1 angekommen', () => {
    for (const id of REACTION_IDS) {
      const sc = buildScene(REACTIONS[id]);
      for (const e of sc.electrons) {
        expect(electronProgress(e, 0)).toBe(0);
        expect(electronProgress(e, 1)).toBeCloseTo(1, 9);
        expect(e.delay + FLIGHT).toBeLessThanOrEqual(1 + 1e-9);
      }
      expect(sceneAt(sc, 0).transferred).toBe(0);
      expect(sceneAt(sc, 1).transferred).toBe(sc.electrons.length);
      expect(sceneAt(sc, 2).transferred).toBe(sc.electrons.length);
    }
  });

  it('Ladungen am Ende: Metall +a, Nichtmetall −b; Summe null', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const st = sceneAt(buildScene(r), 2);
      let sum = 0;
      for (const q of st.particles) {
        expect(q.charge).toBe(q.kind === 'metal' ? r.a : -r.b);
        sum += q.charge;
      }
      expect(sum).toBe(0);
    }
  });

  it('übertragene Elektronen wachsen monoton', () => {
    for (const id of REACTION_IDS) {
      const sc = buildScene(REACTIONS[id]);
      let last = 0;
      for (let s = 0; s <= 2.0001; s += 0.05) {
        const n = sceneAt(sc, s).transferred;
        expect(n).toBeGreaterThanOrEqual(last);
        last = n;
      }
    }
  });

  it('beim Ordnen zum Gitter (s ≥ 1) überlappen sich die Ionen nicht', () => {
    for (const id of REACTION_IDS) {
      const sc = buildScene(REACTIONS[id]);
      let worst = Infinity;
      for (let s = 1; s <= 2.0001; s += 0.02) worst = Math.min(worst, minClearance(sceneAt(sc, s).particles));
      expect(worst, id).toBeGreaterThanOrEqual(1);
    }
  });

  it('ganze Animation: Schalen berühren sich höchstens leicht (außer im noch gebundenen Molekül)', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const sc = buildScene(r);
      const nM = sc.metals.length;
      let worst = Infinity;
      for (let s = 0; s <= 2.0001; s += 0.02) {
        const ps = sceneAt(sc, s).particles;
        for (let i = 0; i < ps.length; i++)
          for (let j = i + 1; j < ps.length; j++) {
            const a = ps[i]!;
            const b = ps[j]!;
            const sameMolecule = r.k === 2 && i >= nM && j >= nM && Math.floor((i - nM) / 2) === Math.floor((j - nM) / 2);
            if (sameMolecule && Math.max(a.conv, b.conv) < 0.34) continue;
            worst = Math.min(worst, Math.hypot(a.x - b.x, a.y - b.y) / ((a.r + b.r) * SHELL_GAP));
          }
      }
      expect(worst, id).toBeGreaterThanOrEqual(0.9);
    }
  });

  it('Molekül trennt sich so weit, dass die beiden Anionen samt Schale Platz haben', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      if (r.k !== 2) continue;
      const rx = radiusOf(r.nonmetal);
      const ra = radiusOf(r.nonmetal, -r.b);
      expect(2 * rx + 2 * splitPush(ra, ra, rx)).toBeGreaterThanOrEqual(2 * ra * SHELL_GAP);
      expect(2 * rx + 2 * splitPush(ra, rx, rx)).toBeGreaterThanOrEqual((ra + rx) * SHELL_GAP);
      expect(splitPush(rx, rx, rx)).toBeGreaterThan(0);
    }
  });

  it('Bahnen: Abstand der Kationen- und Anionenbahn reicht für zwei Ionen mit Schale', () => {
    for (const id of REACTION_IDS) {
      const r = REACTIONS[id];
      const rc = radiusOf(r.metal, r.a);
      const ra = radiusOf(r.nonmetal, -r.b);
      const d = (rc + ra) * SHELL_GAP;
      const lanes = laneSetup(rc, ra, d);
      expect(2 * lanes.delta).toBeGreaterThanOrEqual((rc + ra) * SHELL_GAP);
      expect(lanes.k * d - 2 * lanes.delta).toBeGreaterThanOrEqual((rc + ra) * SHELL_GAP - 1e-9);
    }
  });

  it('Umriss enthält alle Lagen der Animation', () => {
    for (const id of REACTION_IDS) {
      const sc = buildScene(REACTIONS[id]);
      const bb = sceneBounds(sc);
      for (let s = 0; s <= 2.0001; s += 0.1)
        for (const q of sceneAt(sc, s).particles) {
          expect(q.x - q.r).toBeGreaterThanOrEqual(bb.x0 - 1.5);
          expect(q.x + q.r).toBeLessThanOrEqual(bb.x1 + 1.5);
          expect(q.y - q.r).toBeGreaterThanOrEqual(bb.y0 - 1.5);
          expect(q.y + q.r).toBeLessThanOrEqual(bb.y1 + 1.5);
        }
    }
  });

  it('Abschnittsnamen zweisprachig', () => {
    for (const s of [0, 0.5, 1.5, 2]) {
      const n = stageName(s);
      expect(n.de.length).toBeGreaterThan(5);
      expect(n.en.length).toBeGreaterThan(5);
    }
    expect(stageName(0).de).not.toBe(stageName(2).de);
  });
});

describe('Redox: Metall in Salzlösung', () => {
  it('Gleichungen ausgeglichen; Cu in ZnSO₄ reagiert nicht', () => {
    for (const id of SALT_IDS) {
      const eqs = saltEquations(SALTS[id]);
      if (!SALTS[id].reacts) {
        expect(eqs).toBeNull();
        continue;
      }
      expect(eqs).not.toBeNull();
      for (const e of Object.values(eqs!)) expect(balanced(e), `${id}: ${e}`).toBe(true);
    }
    expect(saltEquations(SALTS['zn-cu'])!.ionic).toBe('Zn + Cu^2+ -> Zn^2+ + Cu');
    expect(saltEquations(SALTS['fe-cu'])!.total).toBe('Fe + CuSO4 -> FeSO4 + Cu');
  });

  it('Umsatz wächst monoton von 0 bis unter 1; ohne Reaktion bleibt er 0', () => {
    for (const id of SALT_IDS) {
      const x = SALTS[id];
      expect(saltExtent(x, 0)).toBe(0);
      let last = 0;
      for (let m = 0; m <= 30; m++) {
        const e = saltExtent(x, m);
        expect(e).toBeGreaterThanOrEqual(last);
        expect(e).toBeLessThan(1);
        last = e;
      }
      if (!x.reacts) expect(saltExtent(x, 30)).toBe(0);
    }
    // Zink reagiert schneller als Eisen (anschaulich)
    expect(saltExtent(SALTS['zn-cu'], 10)).toBeGreaterThan(saltExtent(SALTS['fe-cu'], 10));
  });

  it('Plätze in der Lösung: je Sorte eigene, alle verschieden, im Ausschnitt', () => {
    const all = [...ION_SLOT, ...SULFATE_SLOT, ...DISSOLVED_SLOT];
    expect(new Set(all).size).toBe(all.length);
    for (const k of all) {
      const p = slotPos(k);
      expect(p.x).toBeGreaterThan(0.8);
      expect(p.x).toBeLessThan(ZOOM.w - 1);
      expect(p.y).toBeGreaterThan(0.8);
      expect(p.y).toBeLessThan(7);
    }
  });

  it('Ausschnitt: Teilchenzahlen bleiben erhalten, Ladung neutral', () => {
    for (const id of SALT_IDS) {
      const x = SALTS[id];
      const n0 = zoomAt(x, 0).particles.length;
      for (let m = 0; m <= 30; m += 0.5) {
        const z = zoomAt(x, m);
        expect(z.particles.length).toBe(n0);
        const charge = z.particles.reduce((s, q) => s + (q.role === 'leaving' ? 0 : q.charge), 0);
        // nur während ein Atom gerade die Oberfläche verlässt, kann die Bilanz kurz offen sein
        if (!z.particles.some((q) => q.role === 'leaving' || q.role === 'arriving')) expect(charge, `${id} ${m}`).toBe(0);
      }
    }
  });

  it('Ausschnitt: nach jedem Ereignis ein Ion abgeschieden und ein Metall-Ion gelöst', () => {
    const x = SALTS['zn-cu'];
    for (let j = 0; j <= ZOOM_EVENTS; j++) {
      const z = zoomAt(x, j * ZOOM_MIN_PER_EVENT);
      expect(z.done).toBe(j);
      expect(z.particles.filter((q) => q.role === 'deposit').length).toBe(j);
      expect(z.particles.filter((q) => q.role === 'dissolved').length).toBe(j);
      expect(z.particles.filter((q) => q.role === 'spectator').length).toBe(ZOOM_EVENTS);
    }
  });

  it('ohne Reaktion: keine Elektronen, keine Abscheidung', () => {
    for (let m = 0; m <= 30; m += 1) {
      const z = zoomAt(SALTS['cu-zn'], m);
      expect(z.done).toBe(0);
      expect(z.electrons.length).toBe(0);
      expect(z.particles.some((q) => q.role === 'deposit' || q.role === 'dissolved')).toBe(false);
    }
  });

  it('Ausschnitt: ruhende Teilchen überlappen sich nicht, bewegte streifen höchstens', () => {
    const R = (q: { role: string; sym: string; charge: number }) => (q.role === 'spectator' ? 0.95 : q.charge ? radiusOf(q.sym, q.charge) * 1.15 : 1.15);
    for (const id of SALT_IDS) {
      for (let m = 0; m <= 30.001; m += 0.25) {
        const z = zoomAt(SALTS[id], m);
        const ps = z.particles.map((q) => ({ x: q.x, y: q.y, r: R(q), moving: q.role === 'leaving' || q.role === 'arriving', role: q.role }));
        for (let i = 0; i < ps.length; i++)
          for (let j = i + 1; j < ps.length; j++) {
            const a = ps[i]!;
            const b = ps[j]!;
            if (a.role === 'lattice' && b.role === 'lattice') continue;
            const c = Math.hypot(a.x - b.x, a.y - b.y) / (a.r + b.r);
            // Oberfläche (Gitter, Belag) wird nie durchdrungen; in der Lösung ziehen Teilchen räumlich aneinander vorbei
            const surface = a.role === 'lattice' || b.role === 'lattice' || a.role === 'deposit' || b.role === 'deposit';
            const limit = a.moving || b.moving ? (surface ? 0.85 : 0.7) : 0.95;
            expect(c, `${id} ${m} ${a.role}/${b.role}`).toBeGreaterThanOrEqual(limit);
          }
      }
    }
  });
});

describe('Redox: Übungsaufgaben', () => {
  it('12 Aufgabenarten auf zwei Niveaus, mit Vorhersage', () => {
    expect(TASK_KINDS.length).toBe(12);
    const levels = new Set<number>();
    let predict = 0;
    for (let n = 1; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(TASK_KINDS[n - 1]);
      levels.add(t.level);
      if (t.predict) predict++;
    }
    expect([...levels].sort()).toEqual([1, 2]);
    expect(predict).toBeGreaterThanOrEqual(1);
  });

  it('jede Aufgabe ist lösbar und zweisprachig; falsche Antworten werden erkannt', () => {
    for (let n = 1; n <= 96; n++) {
      const t = makeTask(n);
      expect(t.text.de.length, `${n}`).toBeGreaterThan(10);
      expect(t.text.en.length, `${n}`).toBeGreaterThan(10);
      expect(t.solution.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(10);
      expect(checkTask(t, String(t.answer)), `${n} ${t.kind}`).toBe(true);
      expect(checkTask(t, String(t.answer + 1))).toBe(false);
      expect(checkTask(t, 'x')).toBeNull();
      if (t.choices) {
        expect(t.answer).toBeGreaterThanOrEqual(1);
        expect(t.answer).toBeLessThanOrEqual(t.choices.length);
        expect(new Set(t.choices.map((c) => c.de)).size).toBe(t.choices.length);
      }
    }
  });

  it('alle Gleichungen in Aufgaben sind ausgeglichen', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      for (const e of t.equations) expect(balanced(e), `${n} ${t.kind}: ${e}`).toBe(true);
    }
  });

  it('Aufgaben sind reproduzierbar (gleiche Nummer, gleiche Aufgabe)', () => {
    for (let n = 1; n <= 24; n++) expect(makeTask(n)).toEqual(makeTask(n));
  });

  it('Elektronenzahl-Aufgaben passen zur Reaktion', () => {
    for (let n = 2; n <= 120; n += 12) {
      const t = makeTask(n);
      expect(t.kind).toBe('ecount');
      const id = t.show?.type === 'scene' ? t.show.id : null;
      expect(id).not.toBeNull();
      expect(t.answer).toBe(REACTIONS[id!].a);
    }
  });

  it('Bilder nach dem Lösen verweisen auf vorhandene Szenen', () => {
    for (let n = 1; n <= 48; n++) {
      const s = makeTask(n).show;
      if (!s) continue;
      if (s.type === 'scene') expect(REACTION_IDS).toContain(s.id);
      else expect(SALT_IDS).toContain(s.id);
    }
  });
});
