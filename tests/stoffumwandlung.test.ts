import { describe, expect, it } from 'vitest';
import {
  candleProducts,
  carbonFromSugar,
  CARD_COUNT,
  CARDS,
  CASE,
  CASES,
  co2Litres,
  CO2_PER_NATRON,
  EMPTY_SORT,
  gasFromTablet,
  isCase,
  isProc,
  massAt,
  massTrend,
  parseSort,
  particleFate,
  PROC,
  PROCS,
  progressAt,
  reactedAt,
  RUN_T,
  rustFromIron,
  SALT_WATER_G,
  SIGNS,
  signCount,
  sortScore,
  sortText,
  stageAt,
  sugarShade,
  TABLET_GAS_SHARE,
  TABLET_NATRON,
} from '../src/simulations/chemie/stoffumwandlung/model';
import { countVisible, particlesOf, speciesOf } from '../src/simulations/chemie/stoffumwandlung/particles';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/chemie/stoffumwandlung/tasks';

/** Prüfwerte aus docs/chemie/steckbriefe/stoffumwandlung.md (von Hand gerechnet) */
describe('Prüfwerte', () => {
  it('1: 10 g Eisen werden zu 14,3 g Rost', () => {
    expect(rustFromIron(10)).toBeCloseTo(14.3, 1);
  });

  it('2: Brausetablette mit 1,68 g Natron gibt 0,88 g und 0,48 L Gas', () => {
    expect(TABLET_NATRON * CO2_PER_NATRON).toBeCloseTo(0.88, 2);
    expect(gasFromTablet(4)).toBeCloseTo(0.88, 2);
    expect(co2Litres(0.88)).toBeCloseTo(0.48, 2);
    expect(TABLET_GAS_SHARE).toBeCloseTo(0.22, 2);
  });

  it('3: 10 g Salz in 100 g Wasser sind 110 g Salzwasser', () => {
    const m = massAt('salz', 10, 1, false);
    expect(m.shown).toBeCloseTo(110, 6);
    expect(m.diff).toBe(0);
    expect(SALT_WATER_G).toBe(100);
  });

  it('4: aus 10 g Zucker bleiben höchstens 4,2 g Kohle', () => {
    expect(carbonFromSugar(10)).toBeCloseTo(4.2, 1);
  });

  it('5: 1 g Wachs gibt 3,1 g Kohlenstoffdioxid und 1,3 g Wasser und braucht 3,4 g Sauerstoff', () => {
    const c = candleProducts(1);
    expect(c.co2).toBeCloseTo(3.1, 1);
    expect(c.water).toBeCloseTo(1.3, 1);
    expect(c.o2).toBeCloseTo(3.4, 1);
    // Massenerhaltung: Wachs + Sauerstoff = Kohlenstoffdioxid + Wasser
    expect(1 + c.o2).toBeCloseTo(c.co2 + c.water, 6);
  });

  it('6: 20 g Eis werden zu 20 g Wasser', () => {
    expect(massAt('eis', 20, 1, false).shown).toBe(20);
  });
});

describe('Vorgänge', () => {
  it('hat acht Vorgänge, vier mit neuem Stoff und vier ohne', () => {
    expect(PROCS).toHaveLength(8);
    expect(PROCS.filter((id) => PROC[id].kind === 'neu')).toEqual(['kerze', 'rosten', 'brause', 'zucker']);
    expect(PROCS.filter((id) => PROC[id].kind === 'gleich')).toEqual(['eis', 'salz', 'mischen', 'wachs']);
  });

  it('zeigt bei jedem neuen Stoff geänderte Eigenschaften und kein leichter Rückweg', () => {
    for (const id of PROCS) {
      const pr = PROC[id];
      expect(pr.props.length, id).toBeGreaterThanOrEqual(3);
      if (pr.kind === 'neu') {
        expect(pr.props.some((q) => q.changed), id).toBe(true);
        expect(pr.backEasy, id).toBe(false);
        expect(signCount(pr.signs), id).toBeGreaterThan(0);
      } else {
        expect(pr.backEasy, id).toBe(true);
        expect(signCount(pr.signs), id).toBe(0);
      }
    }
  });

  it('hat Texte in beiden Sprachen', () => {
    for (const id of PROCS) {
      const pr = PROC[id];
      for (const s of [pr.name, pr.short, pr.from, pr.to, pr.back, pr.real, pr.explain, pr.massWhy]) {
        expect(s.de.length, id).toBeGreaterThan(1);
        expect(s.en.length, id).toBeGreaterThan(1);
      }
    }
  });

  it('erkennt gültige Kennungen', () => {
    expect(isProc('kerze')).toBe(true);
    expect(isProc('feuer')).toBe(false);
    expect(isProc(3)).toBe(false);
    expect(isCase('lampe')).toBe(true);
    expect(isCase('eis')).toBe(false);
  });

  it('Schmelzen braucht Wärme, ist aber keine Reaktion (Energie allein ist kein Beweis)', () => {
    expect(PROC.eis.energy).toBe('noetig');
    expect(PROC.wachs.energy).toBe('noetig');
    expect(PROC.eis.kind).toBe('gleich');
    expect(PROC.kerze.energy).toBe('frei');
  });
});

describe('Zeitraffer', () => {
  it('läuft von 0 bis 1 und steigt monoton', () => {
    for (const id of PROCS) {
      expect(progressAt(id, 0), id).toBe(0);
      expect(progressAt(id, RUN_T), id).toBeCloseTo(1, 9);
      expect(progressAt(id, RUN_T * 2), id).toBeCloseTo(1, 9);
      let last = -1;
      for (let t = 0; t <= RUN_T; t += 0.5) {
        const p = progressAt(id, t);
        expect(p, id).toBeGreaterThanOrEqual(last);
        last = p;
      }
    }
  });

  it('Zucker: erst schmelzen, dann Karamell, dann Kohle', () => {
    expect(stageAt('zucker', 0).de).toBe('weißer Zucker');
    expect(stageAt('zucker', 0.3).de).toContain('schmilzt');
    expect(stageAt('zucker', 0.5).de).toContain('Karamell');
    expect(stageAt('zucker', 1).de).toContain('Kohle');
    expect(sugarShade(0.1)).toBe(0);
    expect(sugarShade(0.4)).toBeCloseTo(1, 9);
    expect(sugarShade(1)).toBeCloseTo(3, 9);
    // beim reinen Schmelzen ist noch nichts umgesetzt
    expect(reactedAt('zucker', 0.35)).toBe(0);
    expect(reactedAt('zucker', 1)).toBe(1);
  });
});

describe('Waage', () => {
  it('geschlossen bleibt die Masse immer gleich', () => {
    for (const id of PROCS) {
      for (const p of [0, 0.3, 0.7, 1]) {
        const m = massAt(id, 10, p, true);
        expect(m.diff, `${id} ${p}`).toBe(0);
        expect(m.what).toBe('nichts');
      }
      expect(massTrend(id, true)).toBe('gleich');
    }
  });

  it('offen: Kerze, Brause und Zucker leichter, Eisenwolle schwerer, der Rest gleich', () => {
    const end = (id: (typeof PROCS)[number]) => massAt(id, 10, 1, false);
    expect(end('kerze').diff).toBeLessThan(0);
    expect(end('brause').diff).toBeCloseTo(-gasFromTablet(10), 9);
    expect(end('zucker').shown).toBeCloseTo(carbonFromSugar(10), 9);
    expect(end('rosten').shown).toBeCloseTo(rustFromIron(10), 9);
    expect(end('rosten').what).toBe('sauerstoff-dazu');
    expect(end('kerze').what).toBe('gas-weg');
    for (const id of ['eis', 'salz', 'mischen', 'wachs'] as const) expect(end(id).diff, id).toBe(0);
    for (const id of PROCS) {
      const d = end(id).diff;
      const trend = d > 0 ? 'mehr' : d < 0 ? 'weniger' : 'gleich';
      expect(massTrend(id, false), id).toBe(trend);
    }
  });

  it('am Anfang zeigt die Waage die Startmenge', () => {
    for (const id of PROCS) {
      const m = massAt(id, 8, 0, false);
      expect(m.diff, id).toBeCloseTo(0, 9);
      expect(m.shown, id).toBe(id === 'salz' ? 108 : 8);
    }
  });
});

describe('Sortierkarten', () => {
  it('hat zwölf Karten, je sechs pro Korb', () => {
    expect(CARD_COUNT).toBe(12);
    expect(CARDS.filter((c) => c.kind === 'neu')).toHaveLength(6);
    expect(new Set(CARDS.map((c) => c.id)).size).toBe(12);
    expect(EMPTY_SORT).toBe('000000000000');
  });

  it('liest und schreibt den Sortierstand robust', () => {
    expect(parseSort(undefined)).toEqual(Array(12).fill('0'));
    expect(parseSort('nxg')).toEqual(['n', '0', 'g', ...Array(9).fill('0')]);
    const a = parseSort('ng');
    expect(sortText(a)).toBe('ng0000000000');
  });

  it('zählt richtig und falsch', () => {
    const right = CARDS.map((c) => (c.kind === 'neu' ? 'n' : 'g'));
    expect(sortScore(right)).toEqual({ placed: 12, right: 12, wrong: 0 });
    const wrong = CARDS.map((c) => (c.kind === 'neu' ? 'g' : 'n'));
    expect(sortScore(wrong)).toEqual({ placed: 12, right: 0, wrong: 12 });
    expect(sortScore(parseSort(EMPTY_SORT))).toEqual({ placed: 0, right: 0, wrong: 0 });
  });

  it('Wasser kocht und Fenster beschlägt sind kein neuer Stoff, Ei kochen schon', () => {
    const k = (id: string) => CARDS.find((c) => c.id === id)!.kind;
    expect(k('kochen')).toBe('gleich');
    expect(k('fenster')).toBe('gleich');
    expect(k('ei')).toBe('neu');
    expect(k('apfel')).toBe('neu');
  });
});

describe('Kennzeichen', () => {
  it('Gegenbeispiele zeigen Zeichen ohne neuen Stoff', () => {
    expect(CASES).toHaveLength(6);
    expect(CASE.kochen.kind).toBe('gleich');
    expect(CASE.kochen.signs.gas).toBe(true);
    expect(CASE.lampe.kind).toBe('gleich');
    expect(CASE.lampe.signs.licht).toBe(true);
    expect(signCount(CASE.kochen.signs)).toBeGreaterThan(0);
  });

  it('die Reaktionsfälle übernehmen die Zeichen der Vorgänge', () => {
    for (const id of ['kerze', 'brause', 'rosten', 'zucker'] as const) {
      expect(CASE[id].signs).toEqual(PROC[id].signs);
      expect(CASE[id].kind).toBe('neu');
    }
    expect(SIGNS).toHaveLength(6);
  });
});

describe('Teilchenbild', () => {
  it('beim Schmelzen, Lösen und Mischen bleiben alle Teilchen erhalten', () => {
    for (const id of ['eis', 'salz', 'mischen', 'wachs'] as const) {
      expect(particleFate(id)).toBe('gleich');
      const before = countVisible(id, 0);
      const after = countVisible(id, 1);
      expect(after, id).toEqual(before);
      for (const q of particlesOf(id)) expect(q.before, id).toBe(q.after);
    }
  });

  it('bei einer Reaktion entstehen neue Sorten', () => {
    for (const id of ['kerze', 'rosten', 'brause', 'zucker'] as const) {
      expect(particleFate(id)).toBe('neu');
      const before = new Set(speciesOf(id, 'vorher'));
      const after = speciesOf(id, 'nachher');
      expect(after.some((s) => !before.has(s)), id).toBe(true);
    }
  });

  it('Rost entsteht aus Eisen, das Eisen ist am Ende weg', () => {
    const end = countVisible('rosten', 1);
    expect(end.eisen ?? 0).toBe(0);
    expect(end.rost).toBe(countVisible('rosten', 0).eisen);
  });

  it('Kerze: Wachs verschwindet, die Gase verlassen den Kasten', () => {
    const start = countVisible('kerze', 0);
    const end = countVisible('kerze', 1);
    expect(start.wachs).toBeGreaterThan(0);
    expect(end.wachs ?? 0).toBe(0);
    expect(end.co2 ?? 0).toBe(0);
    expect(end.sauerstoff).toBeGreaterThan(0); // übriger Sauerstoff
  });

  it('Zucker: am Ende bleibt Kohle', () => {
    const end = countVisible('zucker', 1);
    expect(end.zucker ?? 0).toBe(0);
    expect(end.kohle).toBeGreaterThan(0);
    // nur geschmolzen: noch alles Zucker
    expect(countVisible('zucker', 0.3).zucker).toBe(countVisible('zucker', 0).zucker);
  });

  it('liefert reproduzierbare Teilchen im Einheitsquadrat', () => {
    for (const id of PROCS) {
      const a = particlesOf(id);
      expect(a.length, id).toBeGreaterThan(10);
      for (const q of a) {
        expect(q.x0).toBeGreaterThanOrEqual(0);
        expect(q.x0).toBeLessThanOrEqual(1);
        expect(q.y0).toBeGreaterThanOrEqual(0);
        expect(q.y0).toBeLessThanOrEqual(1);
      }
    }
  });
});

describe('Aufgaben', () => {
  it('hat 12 Arten, 6 grundlegend und 6 erhöht', () => {
    expect(TASK_COUNT).toBe(12);
    const levels = Array.from({ length: 12 }, (_, i) => makeTask(i + 1).level);
    expect(levels.filter((l) => l === 'basic')).toHaveLength(6);
    expect(levels.filter((l) => l === 'advanced')).toHaveLength(6);
  });

  it('jede Auswahlaufgabe hat genau eine richtige Antwort, die die Prüfung erkennt', () => {
    for (let n = 1; n <= 60; n++) {
      const t = makeTask(n);
      if (!t.options) continue;
      expect(t.options.length).toBe(4);
      expect(checkTask(t, String(t.answer + 1))).toBe('ok');
      expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
      expect(checkTask(t, '9')).toBe('invalid');
    }
  });

  it('Rechenaufgaben stimmen mit dem Modell überein', () => {
    for (let n = 7; n <= 120; n += 12) {
      expect(checkTask(makeTask(n), String(makeTask(n).answer))).toBe('ok');
    }
    const t7 = makeTask(7);
    expect(t7.answer).toBeCloseTo(rustFromIron(Number(t7.question.de.match(/mit (\d+) g/)![1])), 9);
    const t9 = makeTask(9);
    const nums = t9.question.de.match(/(\d+) g Salz werden in (\d+) g/)!;
    expect(t9.answer).toBe(Number(nums[1]) + Number(nums[2]));
  });

  it('nimmt Komma, Einheit und Leerzeichen an', () => {
    const t = makeTask(12);
    expect(checkTask(t, `${t.answer} g`)).toBe('ok');
    const t10 = makeTask(10);
    expect(checkTask(t10, `${t10.answer.toFixed(1).replace('.', ',')}g`)).toBe('ok');
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
  });

  it('Lösungen nennen deutsche Zahlen mit Komma', () => {
    for (let n = 7; n <= 12; n++) {
      const t = makeTask(n);
      expect(t.solution.de).not.toMatch(/\d\.\d/);
      expect(t.solution.en).not.toMatch(/\d,\d/);
    }
  });
});
