import { describe, expect, it } from 'vitest';
import {
  AGG_PEAK,
  areaCompare,
  AREA_COMPARE,
  atomsPerEdge,
  AU_ATOM_NM,
  CARBON,
  CARBONS,
  cassie,
  contactAngle,
  CUBE_RIGHT,
  CUBE_STEPS,
  cubeArea,
  cubeCountExp,
  cubeEdge,
  cubeEdgeNm,
  cubeRatio,
  dropRight,
  dropShape,
  edgeText,
  fullereneBonds,
  fullereneHexagons,
  goldAbsorbance,
  goldAtoms,
  goldBands,
  goldColor,
  goldColorName,
  GOLD_MAX,
  GOLD_MIN,
  GOLD_RIGHT,
  GOLD_SIZES,
  isCarbon,
  isCubeStep,
  isNano,
  isProduct,
  isSurface,
  LAYER_NM,
  layersMillion,
  LIGHT_MICROSCOPE_M,
  plasmonPeak,
  PRODUCT,
  PRODUCTS,
  rgbHex,
  riskClass,
  riskRight,
  riskScore,
  rolls,
  SIZE_LADDER,
  sphereSurfaceFraction,
  structure,
  SURFACE,
  SURFACES,
  surfaceFraction,
  TILT_MAX,
  typicalDegree,
  WAX_ANGLE,
  wavelengthRGB,
  type CubeStep,
  type Structure,
} from '../src/simulations/chemie/nanomaterialien/model';
import { checkTask, makeTask, splitArea, TASK_COUNT } from '../src/simulations/chemie/nanomaterialien/tasks';

const steps = Array.from({ length: CUBE_STEPS + 1 }, (_, i) => i as CubeStep);
const dist = (s: Structure, i: number, j: number) => {
  const a = s.atoms[i]!;
  const b = s.atoms[j]!;
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
};
const degrees = (s: Structure) => {
  const deg = new Array<number>(s.atoms.length).fill(0);
  for (const [i, j] of s.bonds) {
    deg[i]!++;
    deg[j]!++;
  }
  return deg;
};

describe('Würfel teilen', () => {
  it('Prüfwert 1: 1 cm³ in immer kleinere Würfel', () => {
    expect(cubeArea(0) * 1e4).toBeCloseTo(6, 9); // 6 cm²
    expect(cubeArea(1) * 1e4).toBeCloseTo(60, 9); // 1 mm → 60 cm²
    expect(cubeArea(4)).toBeCloseTo(6, 9); // 1 µm → 6 m²
    expect(cubeArea(6)).toBeCloseTo(600, 6); // 10 nm → 600 m²
    expect(cubeArea(7)).toBeCloseTo(6000, 6); // 1 nm → 6000 m²
  });

  it('Kante, Anzahl und Verhältnis passen zusammen', () => {
    for (const s of steps) {
      expect(cubeEdgeNm(s)).toBeCloseTo(1e7 / 10 ** s, 3);
      expect(cubeCountExp(s)).toBe(3 * s);
      // Oberfläche = Anzahl · 6 · Kante²
      const area = 10 ** cubeCountExp(s) * 6 * cubeEdge(s) ** 2;
      expect(area / cubeArea(s)).toBeCloseTo(1, 9);
      // Volumen bleibt 1 cm³
      expect(10 ** cubeCountExp(s) * cubeEdge(s) ** 3 * 1e6).toBeCloseTo(1, 9);
      expect(cubeRatio(s) * 1e-6).toBeCloseTo(cubeArea(s), 9);
    }
  });

  it('jeder Schritt verzehnfacht die Oberfläche', () => {
    for (let s = 1; s <= CUBE_STEPS; s++) expect(cubeArea(s as CubeStep) / cubeArea((s - 1) as CubeStep)).toBeCloseTo(10, 9);
  });

  it('Kantentext mit passender Einheit', () => {
    expect(edgeText(0)).toEqual({ value: 1, unit: 'cm' });
    expect(edgeText(1)).toEqual({ value: 1, unit: 'mm' });
    expect(edgeText(2).unit).toBe('µm');
    expect(edgeText(2).value).toBeCloseTo(100, 9);
    expect(edgeText(4).unit).toBe('µm');
    expect(edgeText(5)).toEqual({ value: 100, unit: 'nm' });
    expect(edgeText(7).value).toBeCloseTo(1, 9);
  });

  it('Nanobereich 1 bis 100 nm', () => {
    expect(isNano(1)).toBe(true);
    expect(isNano(100)).toBe(true);
    expect(isNano(101)).toBe(false);
    expect(isNano(0.5)).toBe(false);
    expect(steps.filter((s) => isNano(cubeEdgeNm(s)))).toEqual([5, 6, 7]);
  });

  it('Flächenvergleich wächst mit der Oberfläche', () => {
    expect(AREA_COMPARE).toHaveLength(CUBE_STEPS + 1);
    for (const s of steps) {
      expect(AREA_COMPARE[s]!.m2).toBeCloseTo(cubeArea(s), 9);
      expect(areaCompare(s).de.length).toBeGreaterThan(3);
      expect(areaCompare(s).en.length).toBeGreaterThan(3);
    }
  });

  it('Prüfwert 2: Anteil der Oberflächenatome', () => {
    expect(surfaceFraction(7) * 100).toBeCloseTo(63.6, 1);
    expect(surfaceFraction(35) * 100).toBeCloseTo(16.2, 1);
    expect(surfaceFraction(347) * 100).toBeCloseTo(1.7, 1);
    expect(surfaceFraction(2)).toBe(1);
    expect(surfaceFraction(1)).toBe(1);
    // 2 nm, 10 nm, 100 nm Goldwürfel
    expect(atomsPerEdge(2)).toBe(7);
    expect(atomsPerEdge(10)).toBe(35);
    expect(atomsPerEdge(100)).toBe(347);
    expect(atomsPerEdge(0.1)).toBe(1);
  });

  it('Oberflächenanteil fällt mit der Größe', () => {
    let last = 2;
    for (const n of [3, 5, 10, 50, 100, 1000]) {
      const f = surfaceFraction(n);
      expect(f).toBeLessThan(last);
      last = f;
    }
    expect(sphereSurfaceFraction(0.5)).toBe(1);
    expect(sphereSurfaceFraction(20)).toBeGreaterThan(sphereSurfaceFraction(80));
    expect(sphereSurfaceFraction(80) * 100).toBeCloseTo(2.1, 1);
  });

  it('Größenleiter ist aufsteigend, Lichtmikroskop zwischen Virus und Bakterium', () => {
    for (let i = 1; i < SIZE_LADDER.length; i++) expect(SIZE_LADDER[i]!.m).toBeGreaterThan(SIZE_LADDER[i - 1]!.m);
    expect(SIZE_LADDER[0]!.m).toBeCloseTo(AU_ATOM_NM * 1e-9, 10);
    expect(LIGHT_MICROSCOPE_M).toBeGreaterThan(1e-7);
    expect(LIGHT_MICROSCOPE_M).toBeLessThan(2e-6);
  });

  it('Vermutung: die Oberfläche wird größer', () => {
    expect(CUBE_RIGHT).toBe('groesser');
    expect(isCubeStep(3)).toBe(true);
    expect(isCubeStep(8)).toBe(false);
    expect(isCubeStep(2.5)).toBe(false);
  });
});

describe('Lotus-Effekt', () => {
  it('Prüfwert 3: Cassie-Baxter', () => {
    expect(cassie(WAX_ANGLE, 0.05)).toBeCloseTo(164.4, 1);
    expect(cassie(WAX_ANGLE, 0.15)).toBeCloseTo(152.7, 1);
    expect(cassie(WAX_ANGLE, 1)).toBeCloseTo(WAX_ANGLE, 9);
    expect(cassie(WAX_ANGLE, 0)).toBeCloseTo(180, 9);
  });

  it('kleinere Auflagefläche → größerer Winkel', () => {
    let last = 0;
    for (const f of [1, 0.5, 0.3, 0.15, 0.05, 0.01]) {
      const a = cassie(WAX_ANGLE, f);
      expect(a).toBeGreaterThan(last);
      last = a;
    }
  });

  it('Kontaktwinkel und Form je Fläche', () => {
    expect(contactAngle('glas')).toBe(25);
    expect(contactAngle('wachs')).toBe(105);
    expect(contactAngle('lotus')).toBeCloseTo(164.4, 1);
    expect(contactAngle('textil')).toBeCloseTo(152.7, 1);
    expect(dropRight('glas')).toBe('flach');
    expect(dropRight('wachs')).toBe('gewoelbt');
    expect(dropRight('lotus')).toBe('kugel');
    expect(dropRight('textil')).toBe('kugel');
    expect(dropShape(69.9)).toBe('flach');
    expect(dropShape(140)).toBe('gewoelbt');
    expect(dropShape(140.1)).toBe('kugel');
  });

  it('Abrollen ab dem Abrollwinkel, Glas haftet', () => {
    expect(rolls('glas', TILT_MAX)).toBe(false);
    expect(rolls('lotus', 3)).toBe(false);
    expect(rolls('lotus', 4)).toBe(true);
    expect(rolls('textil', 11)).toBe(false);
    expect(rolls('textil', 12)).toBe(true);
    expect(rolls('wachs', 30)).toBe(false);
    expect(rolls('wachs', 35)).toBe(true);
    for (const id of SURFACES) {
      const r = SURFACE[id].roll;
      if (r !== null) expect(r).toBeLessThanOrEqual(TILT_MAX);
    }
  });

  it('Selbstreinigung nur bei Noppen-Flächen stark', () => {
    expect(SURFACE.lotus.clean).toBeGreaterThan(0.9);
    expect(SURFACE.textil.clean).toBeGreaterThan(SURFACE.wachs.clean);
    expect(SURFACE.glas.clean).toBe(0);
    expect(isSurface('lotus')).toBe(true);
    expect(isSurface('teflon')).toBe(false);
  });
});

describe('Kohlenstoff-Modifikationen', () => {
  it('Prüfwert 5: Graphitschichten', () => {
    expect(layersMillion(1)).toBeCloseTo(2.985, 3);
    expect(layersMillion(0.1)).toBeCloseTo(0.2985, 4);
    expect(LAYER_NM).toBe(0.335);
  });

  it('Prüfwert 6: Fullerene', () => {
    expect(fullereneBonds(60)).toBe(90);
    expect(fullereneHexagons(60)).toBe(20);
    expect(fullereneBonds(70)).toBe(105);
    expect(fullereneHexagons(70)).toBe(25);
    // Euler: Ecken − Kanten + Flächen = 2
    for (const n of [60, 70, 80, 84]) expect(n - fullereneBonds(n) + 12 + fullereneHexagons(n)).toBe(2);
  });

  it('Modelle: Zahl der Atome und Bindungen', () => {
    const want: Record<string, [number, number, number]> = {
      diamant: [35, 52, 4],
      graphit: [66, 81, 3],
      graphen: [61, 81, 3],
      roehre: [180, 250, 3],
      fulleren: [60, 90, 3],
    };
    for (const id of CARBONS) {
      const s = structure(id);
      const [a, b, d] = want[id]!;
      expect(s.atoms.length, id).toBe(a);
      expect(s.bonds.length, id).toBe(b);
      expect(typicalDegree(s), id).toBe(d);
      expect(typicalDegree(s), id).toBe(CARBON[id].bonds);
    }
    expect(structure('graphit').weak.length).toBe(14);
    expect(structure('graphen').weak.length).toBe(0);
  });

  it('C60: jedes Atom hat genau drei Nachbarn', () => {
    const s = structure('fulleren');
    expect(degrees(s).every((d) => d === 3)).toBe(true);
  });

  it('Nanoröhre: im Inneren drei Nachbarn', () => {
    const deg = degrees(structure('roehre'));
    expect(deg.filter((d) => d === 3).length).toBeGreaterThan(deg.length * 0.8);
    expect(Math.max(...deg)).toBe(3);
  });

  it('Bindungen im Modell sind gleich lang (kurz), schwache Bindungen länger', () => {
    for (const id of CARBONS) {
      const s = structure(id);
      const ls = s.bonds.map(([i, j]) => dist(s, i, j));
      const mean = ls.reduce((a, b) => a + b, 0) / ls.length;
      for (const l of ls) expect(Math.abs(l - mean) / mean, id).toBeLessThan(0.12);
      for (const [i, j] of s.weak) expect(dist(s, i, j), id).toBeGreaterThan(mean * 1.5);
    }
  });

  it('Modelle werden zwischengespeichert', () => {
    expect(structure('diamant')).toBe(structure('diamant'));
  });

  it('Prüfwert 7: Bindungslängen, Dichten, Leitfähigkeit', () => {
    expect(CARBON.diamant.bondPm).toBe(154);
    expect(CARBON.graphit.bondPm).toBe(142);
    expect(CARBON.diamant.density).toBeCloseTo(3.51, 2);
    expect(CARBON.graphit.density).toBeCloseTo(2.26, 2);
    expect(CARBON.diamant.density!).toBeGreaterThan(CARBON.graphit.density!);
    expect(CARBON.diamant.conducts).toBe('nein');
    expect(CARBON.graphit.conducts).toBe('ja');
    expect(CARBON.graphen.conducts).toBe('ja');
    expect(CARBON.roehre.conducts).toBe('ja');
    expect(CARBON.fulleren.conducts).toBe('nein');
    expect(CARBON.diamant.nano).toBe(false);
    expect(CARBON.graphit.nano).toBe(false);
    expect(CARBON.graphen.nano && CARBON.roehre.nano && CARBON.fulleren.nano).toBe(true);
    expect(isCarbon('graphen')).toBe(true);
    expect(isCarbon('kohle')).toBe(false);
  });

  it('Texte zweisprachig', () => {
    for (const id of CARBONS) {
      const d = CARBON[id];
      for (const t of [d.name, d.build, d.dim, d.conductText, d.hard, d.look, d.extra, d.use]) {
        expect(t.de.length, id).toBeGreaterThan(1);
        expect(t.en.length, id).toBeGreaterThan(1);
      }
    }
  });
});

describe('Gold-Nanoteilchen', () => {
  it('Prüfwert 4: Maximum der Plasmonenbande', () => {
    expect(plasmonPeak(20)).toBeCloseTo(522, 0);
    expect(plasmonPeak(50)).toBeCloseTo(531, 0);
    expect(plasmonPeak(100)).toBeCloseTo(569, 0);
    expect(plasmonPeak(1)).toBe(plasmonPeak(GOLD_MIN));
    expect(plasmonPeak(500)).toBe(plasmonPeak(GOLD_MAX));
  });

  it('Maximum wandert mit der Größe ins Rote', () => {
    for (let i = 1; i < GOLD_SIZES.length; i++) expect(plasmonPeak(GOLD_SIZES[i]!)).toBeGreaterThan(plasmonPeak(GOLD_SIZES[i - 1]!));
  });

  it('Absorption: Maximum im Grünen, verklumpt im Orangeroten', () => {
    const argmax = (d: number, salt: boolean) => {
      let best = 0;
      let at = 0;
      for (let l = 450; l <= 750; l++) {
        const a = goldAbsorbance(d, salt, l);
        if (a > best) [best, at] = [a, l];
      }
      return at;
    };
    expect(Math.abs(argmax(20, false) - 522)).toBeLessThan(4);
    expect(Math.abs(argmax(20, true) - AGG_PEAK)).toBeLessThan(12);
    expect(goldBands(20, false)).toHaveLength(1);
    expect(goldBands(20, true)).toHaveLength(2);
  });

  it('Farben: rubinrot, violett, blau-violett', () => {
    expect(rgbHex(goldColor(20, false))).toBe('#b83f51');
    expect(rgbHex(goldColor(100, false))).toBe('#4c154f');
    expect(rgbHex(goldColor(20, true))).toBe('#1d2662');
    const [r, g, b] = goldColor(20, false);
    expect(r).toBeGreaterThan(g);
    expect(r).toBeGreaterThan(b);
    const [rs, , bs] = goldColor(20, true);
    expect(bs).toBeGreaterThan(rs);
  });

  it('Farbnamen', () => {
    expect(goldColorName(20, false).de).toBe('rubinrot');
    expect(goldColorName(80, false).de).toBe('rotviolett');
    expect(goldColorName(100, false).de).toBe('violett');
    expect(goldColorName(20, true).de).toBe('blau-violett');
    expect(GOLD_RIGHT).toBe('rot');
  });

  it('Spektralfarben', () => {
    expect(wavelengthRGB(300)).toEqual([0, 0, 0]);
    expect(wavelengthRGB(700)[0]).toBeGreaterThan(0.5);
    expect(wavelengthRGB(530)[1]).toBe(1);
    expect(wavelengthRGB(460)[2]).toBe(1);
    expect(rgbHex([300, -4, 15.4])).toBe('#ff000f');
  });

  it('Atome in einem Teilchen', () => {
    expect(goldAtoms(80) / 1e6).toBeCloseTo(15.8, 1);
    expect(goldAtoms(20) / goldAtoms(10)).toBeCloseTo(8, 9);
  });
});

describe('Chancen und Risiken', () => {
  it('Punkte und Ampel je Produkt', () => {
    const want: Record<string, [number, string]> = {
      sonnencreme: [2, 'gering'],
      spray: [9, 'pruefen'],
      socken: [8, 'pruefen'],
      schlaeger: [3, 'gering'],
      schnelltest: [1, 'gering'],
      pulver: [27, 'hoch'],
    };
    for (const id of PRODUCTS) {
      expect(riskScore(id), id).toBe(want[id]![0]);
      expect(riskRight(id), id).toBe(want[id]![1]);
    }
  });

  it('Grenzen der Ampel', () => {
    expect(riskClass(4)).toBe('gering');
    expect(riskClass(5)).toBe('pruefen');
    expect(riskClass(12)).toBe('pruefen');
    expect(riskClass(13)).toBe('hoch');
  });

  it('eingeatmete freie Teilchen sind am kritischsten', () => {
    expect(PRODUCT.spray.path).toBe(3);
    expect(PRODUCT.pulver.path).toBe(3);
    expect(riskScore('spray')).toBeGreaterThan(riskScore('sonnencreme'));
    expect(PRODUCT.schlaeger.release).toBe(1);
  });

  it('alle Stufen 1 bis 3, Texte zweisprachig', () => {
    for (const id of PRODUCTS) {
      const p = PRODUCT[id];
      for (const k of [p.hazard, p.release, p.path]) expect([1, 2, 3]).toContain(k);
      for (const t of [p.name, p.short, p.nano, p.benefit, p.where, p.route, p.why, p.care]) {
        expect(t.de.length, id).toBeGreaterThan(1);
        expect(t.en.length, id).toBeGreaterThan(1);
      }
    }
    expect(isProduct('spray')).toBe(true);
    expect(isProduct('handy')).toBe(false);
  });
});

describe('Aufgaben', () => {
  it('zwölf Arten auf zwei Stufen', () => {
    expect(TASK_COUNT).toBe(12);
    for (let n = 1; n <= TASK_COUNT; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe(n);
      expect(t.level).toBe(n <= 6 ? 'basic' : 'advanced');
    }
  });

  it('Musterlösung wird als richtig erkannt', () => {
    for (let n = 1; n <= 48; n++) {
      const t = makeTask(n);
      const ans = t.options ? String(t.answer + 1) : String(t.answer).replace('.', ',');
      expect(checkTask(t, ans), `Aufgabe ${n}`).toBe('ok');
      expect(t.question.de.length).toBeGreaterThan(10);
      expect(t.question.en.length).toBeGreaterThan(10);
      for (const s of [t.solution.de, t.solution.en, t.question.de, t.question.en]) expect(s).not.toMatch(/NaN|undefined|Infinity/);
      if (t.options) {
        expect(t.options.length).toBe(4);
        expect(new Set(t.options.map((o) => o.de)).size).toBe(4);
      }
    }
  });

  it('Aufgaben sind wiederholbar', () => {
    expect(makeTask(19)).toEqual(makeTask(19));
    expect(makeTask(0).n).toBe(1);
  });

  it('falsche und ungültige Eingaben', () => {
    const t = makeTask(1);
    const wrong = ((t.answer + 1) % t.options!.length) + 1;
    expect(checkTask(t, String(wrong))).toBe('wrong');
    expect(checkTask(t, '9')).toBe('invalid');
    expect(checkTask(t, 'abc')).toBe('invalid');
    expect(checkTask(t, '')).toBe('invalid');
    expect(checkTask(t, '1,5')).toBe('invalid');
  });

  it('Aufgabe 7: Oberfläche in m², mit Einheit', () => {
    for (let n = 7; n <= 7 + 12 * 5; n += 12) {
      const t = makeTask(n);
      expect(t.unit).toBe('m²');
      expect([10, 100, 1000, 1e4, 1e5, 1e6].some((d) => Math.abs(splitArea(d) - t.answer) < 1e-12)).toBe(true);
      expect(checkTask(t, `${String(t.answer).replace('.', ',')} m²`)).toBe('ok');
      expect(checkTask(t, String(t.answer * 10))).toBe('wrong');
    }
    expect(splitArea(1e6)).toBeCloseTo(600, 9);
  });

  it('Aufgabe 8: Hochzahl ist ein Vielfaches von 3', () => {
    for (let n = 8; n <= 8 + 12 * 5; n += 12) {
      const t = makeTask(n);
      expect(t.answer % 3).toBe(0);
      expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    }
  });

  it('Aufgabe 9 und 10: Prozent und Grad', () => {
    const t9 = makeTask(9);
    expect(checkTask(t9, `${t9.answer.toFixed(1).replace('.', ',')} %`)).toBe('ok');
    expect(checkTask(t9, String(t9.answer + 3))).toBe('wrong');
    const t10 = makeTask(10);
    expect(t10.answer).toBeGreaterThan(WAX_ANGLE);
    expect(checkTask(t10, `${Math.round(t10.answer)}°`)).toBe('ok');
    expect(checkTask(t10, String(WAX_ANGLE))).toBe('wrong');
  });

  it('Aufgabe 11: Millionen Schichten', () => {
    const t = makeTask(11);
    expect(checkTask(t, `${t.answer.toFixed(2).replace('.', ',')} Millionen`)).toBe('ok');
    expect(checkTask(t, String(t.answer * 1e6))).toBe('wrong');
  });

  it('Aufgabe 12: Fullerene ganzzahlig, ohne Toleranz', () => {
    for (let n = 12; n <= 12 + 12 * 6; n += 12) {
      const t = makeTask(n);
      expect(Number.isInteger(t.answer)).toBe(true);
      expect(t.tolerance).toBe(0);
      expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
    }
  });
});
