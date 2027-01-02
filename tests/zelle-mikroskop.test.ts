import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import {
  BAR_UM,
  DETAILS,
  PARTS,
  SIZES,
  SPECIMENS,
  blurRadius,
  cellSizeFromField,
  cellsAcross,
  defocus,
  fieldDiameterMm,
  illumination,
  imageScale,
  instrumentFor,
  nearestSize,
  occurs,
  part,
  resolutionUm,
  sizeAt,
  stepOf,
  totalMagnification,
  twoDigits,
} from '../src/simulations/biologie/zelle-mikroskop/model';
import { leafCells, leafHalf } from '../src/simulations/biologie/zelle-mikroskop/specimen';
import { TASK_COUNT, checkTask, makeTask } from '../src/simulations/biologie/zelle-mikroskop/tasks';

describe('Mikroskop: Prüfwerte aus dem Steckbrief', () => {
  it('Gesamtvergrößerung', () => {
    expect([4, 10, 40].map((o) => totalMagnification(o))).toEqual([40, 100, 400]);
  });
  it('Sehfelddurchmesser bei Sehfeldzahl 18 mm', () => {
    expect([4, 10, 40].map((o) => fieldDiameterMm(o))).toEqual([4.5, 1.8, 0.45]);
  });
  it('Zellgröße aus dem Sehfeld und Abbildungsmaßstab', () => {
    expect(cellSizeFromField(1.8, 6)).toBeCloseTo(0.3, 10);
    expect(imageScale(60, 30)).toBe(2000);
  });
  it('Größen im Sehfeld passen zum Steckbrief', () => {
    expect(cellsAcross('zwiebel', 40)).toBeCloseTo(1.5);
    expect(cellsAcross('zwiebel', 10)).toBeCloseTo(6);
    expect(cellsAcross('mund', 40)).toBeGreaterThan(7.5);
    expect(cellsAcross('mund', 40)).toBeLessThan(9);
    // Maßstrich passt immer ins Sehfeld
    for (const o of [4, 10, 40] as const) expect(BAR_UM[o]).toBeLessThan(fieldDiameterMm(o) * 500);
    expect(SPECIMENS).toHaveLength(4);
  });
  it('Unschärfe wächst mit Abstand zur Schärfeebene und Vergrößerung', () => {
    expect(defocus(0, 0, 40)).toBe(0);
    expect(blurRadius(4, 0, 4, 250)).toBe(0);
    expect(blurRadius(8, 0, 40, 250)).toBeGreaterThan(blurRadius(8, 0, 10, 250));
    expect(blurRadius(40, 0, 40, 250)).toBeLessThanOrEqual(250 / 14);
  });
  it('Blende: enger ist dunkler, weit offen flau; 40× ist dunkler als 4×', () => {
    expect(illumination(10, 4).bright).toBeLessThan(illumination(50, 4).bright);
    expect(illumination(50, 40).bright).toBeLessThan(illumination(50, 4).bright);
    expect(illumination(50, 4).veil).toBe(0);
    expect(illumination(100, 4).veil).toBeGreaterThan(0.4);
  });
  it('Auflösungsgrenze: beste Objektive etwa 0,2 µm', () => {
    expect(resolutionUm(1.4)).toBeCloseTo(0.2, 1);
    expect(resolutionUm(0.1)).toBeCloseTo(2.75);
  });
  it('Wasserpest-Blatt: Zellen liegen innerhalb des Blattes', () => {
    const cells = leafCells({ x0: -2000, y0: -500, x1: 2000, y1: 500 }, 0);
    expect(cells.length).toBeGreaterThan(100);
    for (const c of cells) expect(Math.abs(c.x + c.w / 2)).toBeLessThan(leafHalf(c.y + c.h / 2));
    expect(leafHalf(-3000)).toBe(0);
  });
});

describe('Zellbestandteile', () => {
  it('Vorkommen laut Steckbrief', () => {
    expect(part('nucleus')!.cells).toEqual(['tier', 'pflanze']);
    expect(part('ribosome')!.cells).toEqual(['tier', 'pflanze', 'bakterium']);
    expect(part('wall')!.cells).toEqual(['pflanze', 'bakterium']);
    expect(part('chloroplast')!.cells).toEqual(['pflanze']);
    expect(part('mitochondrion')!.cells).toEqual(['tier', 'pflanze']);
    expect(occurs('nucleus', 'bakterium')).toBe(false);
  });
  it('ER, Golgi und Ribosomen nur vertieft; jedes Detail hat einen Bestandteil', () => {
    expect(PARTS.filter((p) => p.deep).map((p) => p.id)).toEqual(['ribosome', 'er', 'golgi']);
    for (const d of DETAILS) expect(part(d.id), d.id).toBeDefined();
  });
});

describe('Größenleiter', () => {
  it('reicht von 0,1 nm bis 1 mm, aufsteigend sortiert', () => {
    expect(sizeAt(0)).toBeCloseTo(1e-10, 20);
    expect(sizeAt(70)).toBeCloseTo(1e-3, 10);
    expect(stepOf(1e-6)).toBeCloseTo(40);
    const m = SIZES.map((s) => s.m);
    expect([...m].sort((a, b) => a - b)).toEqual(m);
  });
  it('Bereiche von Auge, Licht- und Elektronenmikroskop', () => {
    expect(instrumentFor(sizeAt(60))).toBe('auge');
    expect(instrumentFor(sizeAt(40))).toBe('lm');
    expect(instrumentFor(3e-7)).toBe('lm');
    expect(instrumentFor(1e-7)).toBe('em');
    expect(instrumentFor(1e-11)).toBeNull();
  });
  it('nächstes Beispiel und Rundung', () => {
    expect(nearestSize(1e-7).id).toBe('virus');
    expect(twoDigits(123).value).toBe(120);
    expect(twoDigits(7.9).decimals).toBe(1);
  });
});

describe('Aufgaben', () => {
  const tasks = Array.from({ length: 80 }, (_, i) => makeTask(i + 1));
  it('10 Arten auf zwei Niveaus, reproduzierbar', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(new Set(tasks.map((t) => t.level)).size).toBe(2);
    expect(makeTask(7)).toEqual(makeTask(7));
  });
  it('jede Aufgabe ist lösbar und prüft Falsches ab', () => {
    for (const t of tasks) {
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, String(t.n)).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(checkTask(t, String(t.answer)), String(t.n)).toBe('ok');
        expect(checkTask(t, String(t.answer * 3))).toBe('wrong');
      }
      expect(checkTask(t, '')).toBe('invalid');
      for (const lang of ['de', 'en'] as const) expect(t.question[lang].length).toBeGreaterThan(10);
    }
  });
  it('nimmt Tausenderpunkt, Komma und Einheit an', () => {
    const t = makeTask(9);
    expect(checkTask(t, `${t.answer} : 1`)).toBe('ok');
    const big = tasks.find((x) => !x.options && x.answer >= 1000)!;
    const s = String(big.answer);
    expect(checkTask(big, `${s.slice(0, -3)}.${s.slice(-3)}`)).toBe('ok');
  });
});

describe('Lernmaterial', () => {
  it('nennt die Prüfwerte', () => {
    for (const lang of ['de', 'en']) {
      const text = readFileSync(`src/content/simulations/${lang}/zelle-mikroskop.md`, 'utf8');
      for (const w of lang === 'de' ? ['4,5 mm', '1,8 mm', '0,45 mm', '2000 : 1'] : ['4.5 mm', '1.8 mm', '0.45 mm', '2000 : 1']) expect(text).toContain(w);
    }
  });
});

describe('Zelle: Aufgabe Reihenfolge nach Größe', () => {
  it('nennt keine Mitochondrien, ihre Größe überlappt mit den Nachbarn', () => {
    let seen = 0;
    for (let n = 1; n <= 300; n++) {
      const t = makeTask(n);
      if (!t.question.de.startsWith('Welche Reihenfolge stimmt')) continue;
      seen++;
      expect(t.solution.de).not.toContain('Mitochondri');
    }
    expect(seen).toBeGreaterThan(5);
  });
});
