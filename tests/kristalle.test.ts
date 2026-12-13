import { describe, expect, it } from 'vitest';
import {
  amountOf,
  cellsAt,
  coolYield,
  COLD,
  crystalCount,
  crystalSizes,
  cubeMass,
  dissolvedMax,
  dissolveState,
  evapYield,
  FORM_ITEMS,
  FORM_SHAPE,
  FORM_START,
  formScore,
  formsText,
  freeAt,
  FREE_START,
  growAmount,
  growAt,
  HOT,
  isMethod,
  isSubstance,
  isTemp,
  LAYERS,
  latticeCells,
  layerAt,
  maxTemp,
  parseForms,
  RUN_T,
  SHAPES,
  solubility,
  SUBSTANCE,
  SUBSTANCES,
  TEMPS,
  WATER_END,
  waterAtStart,
  yieldShare,
} from '../src/simulations/chemie/kristalle/model';
import { checkTask, makeTask, MODEL_SALT_20, modelEvapStart, modelEvapYield, modelHeld, SALT_20, TASK_COUNT } from '../src/simulations/chemie/kristalle/tasks';

const close = (a: number, b: number, eps = 0.01) => expect(Math.abs(a - b), `${a} ≈ ${b}`).toBeLessThanOrEqual(eps);

describe('Prüfwerte (Steckbrief)', () => {
  it('1: Alaun abkühlen von 60 °C auf 20 °C gibt 18,9 g', () => {
    close(coolYield('alaun', 60, 20), 18.9);
  });

  it('2: Kochsalz abkühlen von 80 °C auf 20 °C gibt nur 2,1 g', () => {
    close(coolYield('salz', 80, 20), 2.1);
  });

  it('3: 30 g Kochsalz – Kristalle ab 83,6 g Wasser, also nach 16,4 g verdunstetem Wasser', () => {
    close(waterAtStart('salz', 30), 83.57, 0.01);
    close(100 - waterAtStart('salz', 30), 16.43, 0.01);
  });

  it('4: bei 50 g Wasser liegen 12,05 g Kochsalz als Kristalle vor', () => {
    close(evapYield('salz', 30, 50), 12.05);
  });

  it('5: Zucker abkühlen von 80 °C auf 20 °C gibt 158 g', () => {
    close(coolYield('zucker', 80, 20), 158);
  });

  it('6: Würfel mit doppelter Kante hat die 8-fache Masse (1 cm³ = 2,16 g)', () => {
    close(cubeMass(1), 2.16);
    close(cubeMass(2), 17.28);
    close(cubeMass(2) / cubeMass(1), 8, 1e-9);
  });
});

describe('Löslichkeit', () => {
  it('Tabellenwerte an den Stützstellen', () => {
    expect(solubility('salz', 20)).toBe(35.9);
    expect(solubility('alaun', 60)).toBe(24.8);
    expect(solubility('zucker', 0)).toBe(179);
    expect(solubility('alaun', 80)).toBe(71);
  });

  it('linear dazwischen und außerhalb festgehalten', () => {
    close(solubility('alaun', 30), (5.9 + 11.7) / 2);
    close(solubility('salz', 10), (35.7 + 35.9) / 2);
    expect(solubility('salz', -10)).toBe(35.7);
    expect(solubility('alaun', 95)).toBe(71);
    expect(maxTemp('alaun')).toBe(80);
    expect(maxTemp('zucker')).toBe(100);
  });

  it('steigt bei allen drei Stoffen mit der Temperatur', () => {
    for (const id of SUBSTANCES) {
      let prev = -1;
      for (let t = 0; t <= maxTemp(id); t += 5) {
        const s = solubility(id, t);
        expect(s, `${id} ${t}`).toBeGreaterThan(prev);
        prev = s;
      }
    }
  });

  it('Alaun hängt stark, Kochsalz kaum von der Temperatur ab', () => {
    const alaun = solubility('alaun', 60) / solubility('alaun', 20);
    const salz = solubility('salz', 60) / solubility('salz', 20);
    expect(alaun).toBeGreaterThan(4);
    expect(salz).toBeLessThan(1.05);
  });

  it('gelöste Menge ist proportional zur Wassermenge', () => {
    close(dissolvedMax('salz', 20, 50), 17.95);
    close(dissolvedMax('salz', 20, 200), 71.8);
  });

  it('Abkühlen ohne Temperatursenkung gibt nichts, Erwärmen auch nicht', () => {
    expect(coolYield('alaun', 40, 40)).toBe(0);
    expect(coolYield('alaun', 20, 60)).toBe(0);
  });

  it('Verdunsten: vor der Grenze keine Kristalle', () => {
    expect(evapYield('salz', 30, 90)).toBe(0);
    expect(evapYield('salz', 30, waterAtStart('salz', 30) + 0.1)).toBe(0);
    expect(evapYield('salz', 30, waterAtStart('salz', 30) - 1)).toBeGreaterThan(0);
    expect(evapYield('salz', 30, 0)).toBe(30);
  });
});

describe('Wachsen', () => {
  it('Anfang: noch keine Kristalle, Ende: Modellwerte', () => {
    for (const id of SUBSTANCES) {
      for (const m of ['verdunsten', 'abkuehlen'] as const) {
        const a = growAt(id, m, 0);
        expect(a.crystals, `${id} ${m}`).toBe(0);
        expect(a.f).toBe(0);
      }
    }
    const e = growAt('alaun', 'abkuehlen', RUN_T);
    expect(e.temp).toBe(COLD);
    close(e.crystals, 18.9);
    close(e.start, 24.8);
    const v = growAt('salz', 'verdunsten', RUN_T);
    expect(v.water).toBe(WATER_END);
    close(v.crystals, 30 - 0.359 * 20);
  });

  it('Masse bleibt erhalten: gelöst + Kristalle = anfangs gelöst', () => {
    for (const id of SUBSTANCES) {
      for (const m of ['verdunsten', 'abkuehlen'] as const) {
        for (let t = 0; t <= RUN_T; t += 0.5) {
          const s = growAt(id, m, t);
          close(s.dissolved + s.crystals, s.start, 1e-9);
        }
      }
    }
  });

  it('Kristalle wachsen nur, sie werden nie weniger', () => {
    for (const id of SUBSTANCES) {
      for (const m of ['verdunsten', 'abkuehlen'] as const) {
        let prev = -1;
        for (let t = 0; t <= RUN_T; t += 0.25) {
          const c = growAt(id, m, t).crystals;
          expect(c).toBeGreaterThanOrEqual(prev - 1e-12);
          prev = c;
        }
      }
    }
  });

  it('Temperatur sinkt beim Abkühlen von 60 auf 20 °C, Wasser beim Verdunsten von 100 auf 20 g', () => {
    expect(growAt('alaun', 'abkuehlen', 0).temp).toBe(HOT);
    expect(growAt('alaun', 'abkuehlen', RUN_T).temp).toBe(COLD);
    expect(growAt('salz', 'verdunsten', 0).water).toBe(100);
    expect(growAt('salz', 'verdunsten', RUN_T).water).toBe(WATER_END);
  });

  it('Einordnung der Menge: Kochsalz abkühlen fast nichts, Zucker ein Teil, sonst das meiste', () => {
    expect(growAmount('salz', 'abkuehlen')).toBe('kaum');
    expect(growAmount('zucker', 'abkuehlen')).toBe('teil');
    expect(growAmount('alaun', 'abkuehlen')).toBe('meist');
    for (const id of SUBSTANCES) expect(growAmount(id, 'verdunsten')).toBe('meist');
    close(yieldShare('salz', 'abkuehlen'), 1.2 / 37.1, 0.001);
  });

  it('Grenzen der Einordnung', () => {
    expect(amountOf(0.5)).toBe('meist');
    expect(amountOf(0.49)).toBe('teil');
    expect(amountOf(0.1)).toBe('teil');
    expect(amountOf(0.099)).toBe('kaum');
    expect(amountOf(0)).toBe('kaum');
  });

  it('langsam wenige große, schnell viele kleine Kristalle bei gleicher Masse', () => {
    expect(crystalCount('langsam')).toBeLessThan(crystalCount('schnell'));
    const slow = crystalSizes(20, crystalCount('langsam'), 20);
    const fast = crystalSizes(20, crystalCount('schnell'), 20);
    expect(Math.max(...slow)).toBeGreaterThan(Math.max(...fast));
    // Masse ~ Kante³: Summe der Kanten³ = Masse / Bezug
    close(
      slow.reduce((a, e) => a + e ** 3, 0),
      1,
      1e-9,
    );
    close(
      fast.reduce((a, e) => a + e ** 3, 0),
      1,
      1e-9,
    );
  });

  it('ohne Masse keine Kristalle', () => {
    expect(crystalSizes(0, 3, 10)).toEqual([0, 0, 0]);
    expect(crystalSizes(5, 0, 10)).toEqual([]);
  });

  it('Impfkristall am Faden ist beim langsamen Wachsen der größte', () => {
    const s = crystalSizes(10, 3, 10);
    expect(s[0]).toBe(Math.max(...s));
  });
});

describe('Lösen', () => {
  it('Kochsalz bei 20 °C: 7 Löffel lösen sich, ab dem 8. bleibt etwas liegen', () => {
    expect(dissolveState('salz', 20, 7).saturated).toBe(false);
    const s = dissolveState('salz', 20, 8);
    expect(s.saturated).toBe(true);
    close(s.rest, 40 - 35.9);
    expect(s.fullSpoons).toBe(7);
  });

  it('Alaun: bei 20 °C nur 1 Löffel, bei 60 °C 4 Löffel', () => {
    expect(dissolveState('alaun', 20, 0).fullSpoons).toBe(1);
    expect(dissolveState('alaun', 60, 0).fullSpoons).toBe(4);
    expect(dissolveState('alaun', 60, 5).saturated).toBe(true);
    close(dissolveState('alaun', 60, 5).rest, 0.2);
  });

  it('Zucker: Esslöffel mit 25 g, bei 20 °C 8 Löffel', () => {
    expect(SUBSTANCE.zucker.spoon).toBe(25);
    expect(dissolveState('zucker', 20, 0).fullSpoons).toBe(8);
    close(dissolveState('zucker', 20, 9).rest, 21);
  });

  it('gelöst + Bodensatz = zugegeben', () => {
    for (const id of SUBSTANCES) {
      for (const t of TEMPS) {
        for (let n = 0; n <= 20; n++) {
          const s = dissolveState(id, t, n);
          close(s.dissolved + s.rest, s.added, 1e-9);
          expect(s.dissolved).toBeLessThanOrEqual(dissolvedMax(id, t) + 1e-9);
        }
      }
    }
  });

  it('wärmeres Wasser: Bodensatz löst sich (wenigstens teilweise)', () => {
    expect(dissolveState('alaun', 20, 4).rest).toBeGreaterThan(dissolveState('alaun', 60, 4).rest);
    expect(dissolveState('alaun', 60, 4).saturated).toBe(false);
  });

  it('Temperaturen und Schutz der Eingaben', () => {
    expect(TEMPS).toEqual([20, 40, 60, 80]);
    expect(isTemp('40')).toBe(true);
    expect(isTemp('45')).toBe(false);
    expect(isSubstance('alaun')).toBe(true);
    expect(isSubstance('gold')).toBe(false);
    expect(isMethod('abkuehlen')).toBe(true);
    expect(isMethod('kochen')).toBe(false);
  });
});

describe('Teilchenbild', () => {
  it('Kern: Kochsalz 2 × 2, Alaun 1 Teilchen, Zucker 2 × 2', () => {
    for (const id of SUBSTANCES) {
      const core = latticeCells(id).filter((c) => c.layer === 0).length;
      expect(core, id).toBe(id === 'alaun' ? 1 : 4);
    }
  });

  it('Endgröße: Quadrat 10 × 10, Raute 41, Rechteck 10 × 18', () => {
    expect(latticeCells('salz')).toHaveLength((2 * LAYERS + 2) ** 2);
    expect(latticeCells('alaun')).toHaveLength(2 * LAYERS * LAYERS + 2 * LAYERS + 1);
    expect(latticeCells('zucker')).toHaveLength((2 * LAYERS + 2) * (4 * LAYERS + 2));
  });

  it('jeder Platz kommt genau einmal vor, Schichten von innen nach außen', () => {
    for (const id of SUBSTANCES) {
      const cells = latticeCells(id);
      const keys = new Set(cells.map((c) => `${c.i},${c.j}`));
      expect(keys.size).toBe(cells.length);
      for (let k = 1; k < cells.length; k++) expect(cells[k]!.layer).toBeGreaterThanOrEqual(cells[k - 1]!.layer);
    }
  });

  it('Form bleibt gleich: jede Schicht ist wieder ein Quadrat bzw. eine Raute', () => {
    const cells = latticeCells('salz');
    for (let L = 0; L <= LAYERS; L++) {
      const upTo = cells.filter((c) => c.layer <= L);
      const is = upTo.map((c) => c.i);
      const js = upTo.map((c) => c.j);
      const w = Math.max(...is) - Math.min(...is) + 1;
      const h = Math.max(...js) - Math.min(...js) + 1;
      expect(w).toBe(h);
      expect(upTo.length).toBe(w * h);
    }
    const al = latticeCells('alaun');
    for (const c of al) expect(Math.abs(c.i) + Math.abs(c.j)).toBe(c.layer);
  });

  it('Wachsen: mehr Teilchen im Kristall, weniger frei in der Lösung', () => {
    expect(cellsAt('salz', 0)).toBe(4);
    expect(cellsAt('salz', 1)).toBe(100);
    expect(cellsAt('salz', 0.5)).toBeGreaterThan(cellsAt('salz', 0.2));
    expect(layerAt('salz', 0)).toBe(0);
    expect(layerAt('salz', 1)).toBe(LAYERS);
    expect(freeAt(0)).toBe(FREE_START);
    expect(freeAt(1)).toBeLessThan(FREE_START);
  });
});

describe('Formen', () => {
  it('jeder Kristall hat seine Form, jede Form kommt einmal vor', () => {
    expect(FORM_SHAPE.salz).toBe('wuerfel');
    expect(FORM_SHAPE.alaun).toBe('oktaeder');
    expect(FORM_SHAPE.zucker).toBe('saeule');
    expect(FORM_SHAPE.schnee).toBe('sechseck');
    expect(new Set(FORM_ITEMS.map((i) => FORM_SHAPE[i])).size).toBe(SHAPES.length);
    for (const id of SUBSTANCES) expect(SUBSTANCE[id].shape).toBe(FORM_SHAPE[id]);
  });

  it('Zuordnung als Text hin und zurück', () => {
    expect(parseForms(FORM_START)).toEqual([null, null, null, null]);
    const right = FORM_ITEMS.map((i) => FORM_SHAPE[i]);
    const txt = formsText(right);
    expect(parseForms(txt)).toEqual(right);
    expect(formScore(right)).toEqual({ right: 4, given: 4 });
    expect(parseForms('9x')).toEqual([null, null, null, null]);
    expect(parseForms(undefined)).toEqual([null, null, null, null]);
  });

  it('Bewertung zählt richtige und gegebene', () => {
    const a = parseForms('2134');
    expect(a[0]).toBe('wuerfel');
    expect(formScore(a).given).toBe(4);
    expect(formScore(a).right).toBe(1);
    expect(formScore(parseForms('2000'))).toEqual({ right: 1, given: 1 });
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten, sechs grundlegend, sechs erhöht', () => {
    const tasks = Array.from({ length: TASK_COUNT }, (_, i) => makeTask(i + 1));
    expect(tasks.filter((t) => t.level === 'basic')).toHaveLength(6);
    expect(tasks.filter((t) => t.level === 'advanced')).toHaveLength(6);
  });

  it('jede Aufgabe ist mit ihrer Lösung lösbar', () => {
    for (let n = 1; n <= 120; n++) {
      const t = makeTask(n);
      const ans = t.options ? String(t.answer + 1) : String(Math.round(t.answer * 100) / 100).replace('.', ',');
      expect(checkTask(t, ans), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.solution.en.length).toBeGreaterThan(5);
    }
  });

  it('falsche und ungültige Antworten', () => {
    const t = makeTask(1);
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '9')).toBe('invalid');
    expect(checkTask(t, String(((t.answer + 1) % 4) + 1))).toBe('wrong');
  });

  it('Zahlaufgaben mit Einheit g und Komma', () => {
    const t = makeTask(8);
    expect(t.unit).toBe('g');
    expect(checkTask(t, `${t.answer.toFixed(1).replace('.', ',')} g`)).toBe('ok');
    expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
  });

  it('Würfelaufgabe: 8 oder 27', () => {
    for (let n = 12; n <= 120; n += 12) {
      const t = makeTask(n);
      expect([8, 27]).toContain(t.answer);
      expect(checkTask(t, `${t.answer}`)).toBe('ok');
      expect(checkTask(t, `${t.answer}mal`)).toBe('ok');
    }
  });

  it('gerundete Aufgabenzahl 36 g liegt nah am Modell (35,9 g)', () => {
    expect(SALT_20).toBe(36);
    close(MODEL_SALT_20, 35.9);
    // Abweichung durch Rundung höchstens 0,1 g bzw. 0,1 g Wasser
    for (const m of [18, 27, 30]) close(modelEvapStart(m), 100 - (m / SALT_20) * 100, 0.25);
    for (const w of [25, 50]) close(modelHeld(w), (SALT_20 * w) / 100, 0.06);
    close(modelEvapYield(30, 50), 30 - 18, 0.06);
  });
});
