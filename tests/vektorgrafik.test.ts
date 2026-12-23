/** Vektor- und Rastergrafik: Kurzform, Geometrie, SVG, Rasterisierung, Vergrößern, Speicher, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import {
  attrsOf,
  BACKGROUND,
  change,
  colorAt,
  COLORS,
  contains,
  fresh,
  HEIGHT,
  isCovered,
  KINDS,
  limits,
  MAX_SHAPES,
  rasterBytes,
  readDrawing,
  svgLine,
  svgText,
  TEMPLATES,
  toFront,
  topAt,
  WIDTH,
  writeDrawing,
  type Shape,
} from '../src/simulations/informatik/vektorgrafik/drawing';
import { bytes } from '../src/simulations/informatik/vektorgrafik/parts';
import { COVERED, PRESETS } from '../src/simulations/informatik/vektorgrafik/presets';
import { areaOf, centreIn, CORNERS, FIGURES, inside, RADIUS, rasterize, samples, share, SUB } from '../src/simulations/informatik/vektorgrafik/raster';
import { attrName, colorName, objectsMessage, shapeName } from '../src/simulations/informatik/vektorgrafik/scene-objects';
import { mix, rasterMessage } from '../src/simulations/informatik/vektorgrafik/scene-raster';
import { MOTIFS, printWidth, sizeMessage, sizeView, WIDTHS } from '../src/simulations/informatik/vektorgrafik/scene-size';
import { FACTORS, windowAt, zoomMessage, zoomView } from '../src/simulations/informatik/vektorgrafik/scene-zoom';
import { STRINGS } from '../src/simulations/informatik/vektorgrafik/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/vektorgrafik/tasks';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');
const circle: Shape = { kind: 'k', id: 1, a: 10, b: 10, c: 5, d: 0, color: 3 };
const rect: Shape = { kind: 'r', id: 1, a: 4, b: 6, c: 8, d: 4, color: 5 };
const tri: Shape = { kind: 'd', id: 1, a: 10, b: 2, c: 8, d: 6, color: 4 };
const line: Shape = { kind: 'l', id: 1, a: 2, b: 2, c: 10, d: 2, color: 8 };

describe('vektorgrafik: Kurzform', () => {
  it('schreibt und liest alle Vorlagen unverändert', () => {
    for (const code of [...Object.values(TEMPLATES), COVERED]) {
      const shapes = readDrawing(code);
      expect(writeDrawing(shapes)).toBe(code);
      expect(shapes).toHaveLength(code.length / 7);
      expect(shapes.length).toBeLessThanOrEqual(MAX_SHAPES);
    }
  });
  it('überspringt Unlesbares, doppelte Namen und zu viele Objekte', () => {
    expect(readDrawing('')).toEqual([]);
    expect(readDrawing('k1aa503' + 'x1aa503' + 'k1bb503' + 'k2a?503' + 'k3aa50z' + 'k4')).toEqual([{ ...circle, a: 10, b: 10 }]);
    expect(readDrawing(Array.from({ length: 14 }, (_, i) => `k${(i + 1).toString(36)}aa503`).join(''))).toHaveLength(MAX_SHAPES);
  });
  it('begrenzt Werte aus Links', () => {
    const [s] = readDrawing('kzzzzz1');
    expect([s!.a, s!.b, s!.c]).toEqual([WIDTH, HEIGHT, 12]);
    expect(readDrawing('r100001')[0]).toMatchObject({ c: 1, d: 1 });
  });
  it('lässt in den Vorlagen kein Objekt ganz verschwinden', () => {
    for (const code of Object.values(TEMPLATES)) {
      const shapes = readDrawing(code);
      shapes.forEach((_, i) => expect(isCovered(shapes, i), `${code} ${i}`).toBe(false));
    }
  });
});

describe('vektorgrafik: Objekte', () => {
  it('prüft Punkte genau', () => {
    expect([contains(circle, 13, 14), contains(circle, 15, 10), contains(circle, 14, 14)]).toEqual([true, true, false]);
    expect([contains(rect, 4, 6), contains(rect, 12, 10), contains(rect, 12.1, 8)]).toEqual([true, true, false]);
    // Spitze oben in der Mitte, auf halber Höhe halb so breit
    expect([contains(tri, 14, 2), contains(tri, 12, 5), contains(tri, 11.9, 5), contains(tri, 10, 8), contains(tri, 14, 8.1)]).toEqual([true, true, false, true, false]);
    expect([contains(line, 6, 2.5), contains(line, 6, 2.6), contains({ ...line, c: 2 }, 2, 2.4)]).toEqual([true, false, true]);
  });
  it('spätere Objekte liegen vorn', () => {
    const list = [{ ...circle, a: 8, b: 8 }, rect];
    expect(topAt(list, 8, 8)).toBe(1);
    expect(topAt(toFront(list, 0), 8, 8)).toBe(1);
    expect(toFront(list, 0).map((s) => s.kind)).toEqual(['r', 'k']);
    expect(colorAt(list, 8, 8)).toBe(COLORS[5][1]);
    expect(colorAt(toFront(list, 0), 8, 8)).toBe(COLORS[3][1]);
    expect(colorAt(list, 31, 23)).toBe(BACKGROUND);
    expect(topAt([], 1, 1)).toBe(-1);
  });
  it('erkennt ein verdecktes Objekt', () => {
    const list = readDrawing(COVERED);
    expect(list.map((_, i) => isCovered(list, i))).toEqual([true, false, false]);
    expect(isCovered(toFront(list, 0), 2)).toBe(false);
  });
  it('ändert nur einen Wert und bleibt im Bereich', () => {
    expect(change(circle, 'c', 1)).toEqual({ ...circle, c: 6 });
    for (const kind of KINDS)
      for (const attr of attrsOf(kind)) {
        const [lo, hi] = limits(kind, attr);
        expect(change({ ...fresh([], kind), [attr]: lo }, attr, -1)[attr]).toBe(lo);
        expect(change({ ...fresh([], kind), [attr]: hi }, attr, 1)[attr]).toBe(hi);
      }
  });
  it('vergibt die kleinste freie Nummer', () => {
    expect(fresh([], 'k').id).toBe(1);
    expect(fresh([circle, { ...circle, id: 3 }, rect], 'k').id).toBe(2);
    for (const kind of KINDS) expect(readDrawing(writeDrawing([fresh([], kind)]))).toEqual([fresh([], kind)]);
  });
  it('schreibt gültiges SVG', () => {
    expect(svgLine(circle)).toBe('<circle cx="10" cy="10" r="5" fill="red"/>');
    expect(svgLine(rect)).toBe('<rect x="4" y="6" width="8" height="4" fill="blue"/>');
    expect(svgLine(tri)).toBe('<polygon points="10,8 14,2 18,8" fill="green"/>');
    expect(svgLine(line)).toBe('<line x1="2" y1="2" x2="10" y2="2" stroke="black"/>');
    expect(svgText(readDrawing(TEMPLATES.haus))).toHaveLength(348);
    expect(svgText([]).split('\n')).toHaveLength(2);
  });
  it('meldet Auswahl, Änderung, Verdecktes und leeres Blatt', () => {
    const view = { shapes: readDrawing(TEMPLATES.haus), selected: -1, change: null, hidden: false };
    expect(objectsMessage(de, view).text).toBe('Die Zeichnung besteht aus 6 Objekten. Tippe eines an.');
    expect(objectsMessage(de, { ...view, shapes: [circle] }).text).toContain('aus 1 Objekt.');
    expect(objectsMessage(de, { ...view, selected: 1 }).text).toBe('kreis1 ist ein Objekt der Klasse KREIS. Es hat 4 Attribute mit eigenen Werten.');
    expect(objectsMessage(de, { ...view, selected: 1, change: { name: 'kreis1', attr: 'radius', from: '3', to: '4' } }).text).toContain('kreis1.radius = 4 (vorher 3)');
    expect(objectsMessage(de, { ...view, selected: 1, change: { name: 'kreis1', attr: '', from: '', to: '' } }).text).toContain('kreis1 liegt jetzt ganz vorn');
    expect(objectsMessage(de, { ...view, shapes: readDrawing(COVERED), selected: 0 }).tone).toBe('no');
    expect(objectsMessage(de, { ...view, shapes: [] }).text).toContain('leer');
    expect(objectsMessage(de, { ...view, hidden: true }).text).toContain('Karopapier');
    expect(objectsMessage(de, { ...view, notice: 'voll' })).toEqual({ text: 'voll', tone: 'no' });
  });
  it('hat Namen für alle Klassen, Farben und Attribute', () => {
    for (const lang of LANGS)
      for (const kind of KINDS) {
        const s = fresh([], kind);
        expect(shapeName(tv(lang), s)).toMatch(/^[a-z]+1$/);
        for (const attr of attrsOf(kind)) expect(attrName(tv(lang), s, attr)).toBeTruthy();
        COLORS.forEach((_, color) => expect(colorName(tv(lang), { ...s, color })).toBeTruthy());
      }
  });
});

describe('vektorgrafik: Vergrößern', () => {
  it('hält den Ausschnitt im Bild', () => {
    for (const f of FACTORS)
      for (const [x, y] of [
        [0, 0],
        [16, 12],
        [32, 24],
        [24, 7],
      ] as const) {
        const w = windowAt(x, y, f);
        expect(w.w * f).toBe(WIDTH);
        expect(w.h * f).toBe(HEIGHT);
        expect(w.x >= 0 && w.y >= 0 && w.x + w.w <= WIDTH && w.y + w.h <= HEIGHT).toBe(true);
      }
    expect(windowAt(16, 12, 2)).toEqual({ x: 8, y: 6, w: 16, h: 12 });
  });
  it('ändert beim Vergrößern keine Dateigröße', () => {
    const shapes = readDrawing(TEMPLATES.boot);
    const sizes = FACTORS.map((f) => zoomView(shapes, 32, f, 16, 12)).map((s) => [s.vector, s.raster]);
    expect(new Set(sizes.map(String)).size).toBe(1);
    expect(sizes[0]).toEqual([343, 2304]);
    expect(rasterBytes(64, 48)).toBe(4 * rasterBytes(32, 24));
    expect(zoomMessage(de, { ...zoomView(shapes, 32, 8, 16, 12), hidden: false }).text).toContain('8-fach');
    expect(zoomMessage(de, { ...zoomView(shapes, 32, 8, 16, 12), hidden: true }).text).toContain('verdeckt');
  });
});

describe('vektorgrafik: Rasterisierung', () => {
  it('zählt beim Kreis im 8 × 8-Raster 32 Pixel', () => {
    // Von Hand: je Viertel 3 + 3 + 2 Pixelmitten mit Abstand höchstens 3,36
    let n = 0;
    for (const x of [0.5, 1.5, 2.5, 3.5]) for (const y of [0.5, 1.5, 2.5, 3.5]) if (Math.hypot(x, y) <= RADIUS * 8) n++;
    expect(n).toBe(8);
    expect(rasterize('kreis', 8, false)).toMatchObject({ full: 32, mixed: 0 });
  });
  it('nähert sich mit feinerem Raster der Fläche', () => {
    for (const f of FIGURES) {
      const g = rasterize(f, 32, true);
      const sum = g.cells.reduce((a, b) => a + b, 0) / (32 * 32);
      expect(sum).toBeCloseTo(areaOf(f), 2);
    }
    expect(areaOf('dreieck')).toBeCloseTo((0.88 * 0.82) / 2, 10);
  });
  it('hat ohne Glättung nur ganz oder gar nicht, mit Glättung Sechzehntel', () => {
    for (const f of FIGURES) {
      expect(rasterize(f, 16, false).cells.every((c) => c === 0 || c === 1)).toBe(true);
      const g = rasterize(f, 16, true);
      expect(g.cells.every((c) => Number.isInteger(c * SUB * SUB))).toBe(true);
      expect(g.mixed).toBeGreaterThan(0);
    }
    expect(samples('kreis', 4, 1, 1).every(Boolean)).toBe(true);
    expect(share('kreis', 4, 0, 0, true)).toBeLessThan(1);
    expect(centreIn('kreis', 5, 2, 2)).toBe(true);
  });
  it('schließt Ecken ein und alles außerhalb aus', () => {
    for (const f of ['dreieck', 'balken'] as const) for (const [x, y] of CORNERS[f]) expect(inside(f, x, y)).toBe(true);
    for (const f of FIGURES) expect(inside(f, 0.01, 0.01)).toBe(false);
  });
  it('mischt Figur und Papier', () => {
    expect([mix(0), mix(1), mix(0.5)]).toEqual(['rgb(255, 255, 255)', 'rgb(47, 111, 208)', 'rgb(151, 183, 232)']);
  });
  it('meldet alle Fälle', () => {
    const say = (smooth: boolean, px: number, py: number, hidden = false) => rasterMessage(de, { grid: rasterize('kreis', 12, smooth), px, py, hidden }).text;
    expect(say(false, 5, 5)).toContain('Der ganze Pixel wird gefärbt');
    expect(say(false, 0, 0)).toContain('bleibt weiß');
    expect(say(true, 0, 0)).toContain('Kein Messpunkt');
    expect(say(true, 5, 5)).toContain('Alle 16');
    expect(say(true, 3, 1)).toBe('Spalte 4, Zeile 2: 6 von 16 Messpunkten liegen in der Figur, also 38 % Farbe.');
    expect(rasterMessage(de, { grid: rasterize('dreieck', 32, true), px: 8, py: 15, hidden: false }).text).toContain('1 von 16 Messpunkten liegt');
    expect(say(false, 5, 5, true)).toContain('decke auf');
  });
});

describe('vektorgrafik: Speicherbedarf', () => {
  it('rechnet Prüfwerte aus dem Steckbrief', () => {
    expect(rasterBytes(32, 24)).toBe(2304);
    expect(sizeView('schild', 1000)).toMatchObject({ height: 750, vector: 500, raster: 2_250_000 });
    expect(printWidth(300)).toBeCloseTo(2.54, 10);
  });
  it('zeigt, dass beide Grafikarten gewinnen können', () => {
    const smaller = (m: keyof typeof MOTIFS) => WIDTHS.map((w) => sizeView(m, w)).map((s) => s.vector < s.raster);
    expect(smaller('schild')).toEqual([true, true, true, true, true]);
    expect(smaller('plan')).toEqual([false, true, true, true, true]);
    expect(smaller('foto')).toEqual([false, false, false, false, false]);
  });
  it('meldet das Verhältnis', () => {
    const say = (m: keyof typeof MOTIFS, w: number, hidden = false) => sizeMessage(de, { ...sizeView(m, w), hidden });
    expect(say('schild', 1000).text).toBe('Die Rastergrafik braucht 4500-mal so viel Speicher wie die Vektorgrafik.');
    expect(say('foto', 1000).text).toBe('Hier braucht die Vektorgrafik 22-mal so viel Speicher wie die Rastergrafik.');
    expect(say('foto', 1000, true).text).toContain('verdeckt');
    expect(sizeMessage(de, { ...sizeView('plan', 200), vector: 90_000, hidden: false }).text).toContain('fast gleich');
  });
  it('schreibt Größen mit passender Einheit', () => {
    expect([0, 999, 1000, 9216, 36_864, 562_500, 2_250_000, 36_000_000].map((n) => bytes(de, n))).toEqual(['0 Byte', '999 Byte', '1 kB', '9,22 kB', '36,9 kB', '563 kB', '2,25 MB', '36 MB']);
    expect(bytes(tv('en'), 348)).toBe('348 bytes');
  });
});

describe('vektorgrafik: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
  const chosen = (t: (typeof tasks)[number]) => t.options![t.answer]!.de;
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (!t.options) continue;
      expect(t.options).toHaveLength(4);
      for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
    }
  });
  it('zählt Objekte und bestimmt vorn und hinten', () => {
    for (const t of of(1)) {
      const name = t.solution.de.match(/Klasse (\w+)/)![1]!.toLowerCase();
      const lines = t.figure!.map((f) => (typeof f === 'string' ? f : f.de));
      expect(lines).toHaveLength(6);
      expect(t.answer).toBe(lines.filter((f) => f.split(',')[0]!.toLowerCase() === name).length);
      expect(t.answer).toBeGreaterThan(0);
    }
    for (const t of of(3)) {
      const names = t.figure!.map((f) => (typeof f === 'string' ? f : f.de).slice(3));
      expect(chosen(t)).toBe(t.question.de.includes('ganz vorn') ? names.at(-1) : names[0]);
    }
  });
  it('rechnet alle Zahlenaufgaben nach', () => {
    for (const t of of(4)) expect(t.answer).toBe(nums(t.question.de).reduce((a, b) => a * b, 1));
    for (const t of of(5)) expect(t.answer).toBe(nums(t.question.de)[0]! ** 2);
    for (const t of of(7)) expect(t.answer).toBe(nums(t.question.de).reduce((a, b) => a * b, 1));
    for (const t of of(8)) {
      const [all, k] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe((100 * (t.question.de.includes('außerhalb') ? all - k : k)) / all);
    }
    for (const t of of(10)) {
      const [kb, f] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe(kb * f * f);
    }
  });
  it('hat bei Punkten im Kreis genau einen Treffer', () => {
    for (const t of of(9)) {
      const [mx, my, r] = nums(t.question.de) as [number, number, number];
      const hits = t.options!.map((o) => nums(o.de) as [number, number]).map(([x, y]) => (x - mx) ** 2 + (y - my) ** 2 < r * r);
      expect(hits.filter(Boolean)).toHaveLength(1);
      expect(hits[t.answer]).toBe(true);
    }
  });
  it('liest die SVG-Zeilen richtig', () => {
    for (const t of of(11)) {
      const q = nums(t.question.de);
      const values = nums(chosen(t).replace(/[xy][12]/g, ''));
      if (chosen(t).startsWith('<circle')) expect(values).toEqual([q[0], q[1], q[2]! / 2]);
      else expect(values).toEqual(q);
    }
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number | boolean>;
    expect(readDrawing(String(get('snow').ob))).toHaveLength(9);
    expect(readDrawing(String(get('empty').ob))).toHaveLength(0);
    const s = get('smooth');
    const k = share('balken', Number(s.rn), Number(s.rx) - 1, Number(s.ry) - 1, true);
    expect(k > 0 && k < 1).toBe(true);
    expect(sizeView('foto', Number(get('photo').gw)).vector).toBeGreaterThan(sizeView('foto', Number(get('photo').gw)).raster);
  });
});
