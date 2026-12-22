/**
 * Tests der Simulation „Pixel, Auflösung und Farben“: Bitbilder und ihre
 * Codierung, Graustufen, RGB und Hexcode, Farbtiefe und Speicherbedarf,
 * Rasterung, Muster, Aufgaben. Prüfwerte aus dem Steckbrief
 * (docs/informatik/steckbriefe/pixelgrafik.md).
 */
import { describe, expect, it } from 'vitest';
import {
  applyDepth,
  bestUnit,
  binaryUnit,
  bitsForColors,
  channelForms,
  clampSize,
  colorCount,
  countOnes,
  decodeGray,
  decodeGrid,
  DEPTHS,
  describeColor,
  digits,
  downsample,
  emptyGray,
  emptyGrid,
  encodeGray,
  encodeGrid,
  formatById,
  FORMATS,
  GRAY_DEPTHS,
  grayLevel,
  gridFromRows,
  heightFor,
  hexPerRow,
  invertGrid,
  isColorDepth,
  levelGray,
  levels,
  luminance,
  megapixels,
  NAMED_COLORS,
  nearestColor,
  parseBitRow,
  parseHex,
  pbmText,
  pgmText,
  pixelAt,
  quantizeGray,
  quantizeRGB,
  rasterData,
  rasterize,
  resizeGrid,
  rgb,
  rowBits,
  runLengths,
  sceneImage,
  setGray,
  setPixel,
  SOURCE_H,
  SOURCE_W,
  storage,
  superscript,
  toHex,
  usedLevels,
  WIDTHS,
  type Pixels,
} from '../src/simulations/informatik/pixelgrafik/model';
import { BIT_PATTERNS, GRAY_PATTERNS, grayPatternGrid, patternGrid } from '../src/simulations/informatik/pixelgrafik/patterns';
import { STRINGS } from '../src/simulations/informatik/pixelgrafik/strings';
import { checkTask, makeTask, parseAnswer, TASK_COUNT } from '../src/simulations/informatik/pixelgrafik/tasks';

/** Bild aus einer Farbfunktion (deckend). */
function pixels(w: number, h: number, f: (x: number, y: number) => [number, number, number]): Pixels {
  const data = new Uint8ClampedArray(w * h * 4);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const [r, g, b] = f(x, y);
      data.set([r, g, b, 255], (y * w + x) * 4);
    }
  return { w, h, data };
}

describe('Bitbilder', () => {
  it('8 × 8 Pixel mit 1 Bit sind 64 Bit = 8 Byte', () => {
    expect(storage(8, 8, 1)).toEqual({ pixels: 64, bits: 64, bytes: 8 });
  });
  it('liest Zeilen als Bits (1 = gesetzt)', () => {
    const g = gridFromRows(['0110', '1001', '1111', '0000']);
    expect([g.w, g.h]).toEqual([4, 4]);
    expect(rowBits(g, 0)).toBe('0110');
    expect(countOnes(g)).toBe(8);
  });
  it('leeres Gitter enthält nur Nullen', () => {
    expect(countOnes(emptyGrid(7, 5))).toBe(0);
  });
  it('Bildgröße bleibt zwischen 4 und 16', () => {
    expect(clampSize(1)).toBe(4);
    expect(clampSize(99)).toBe(16);
    expect(clampSize(9)).toBe(9);
  });
  it('Pixel setzen ändert nur dieses Pixel und nicht das alte Gitter', () => {
    const a = emptyGrid(5, 5);
    const b = setPixel(a, 2, 3, 1);
    expect(countOnes(a)).toBe(0);
    expect(countOnes(b)).toBe(1);
    expect(b.bits[3]![2]).toBe(1);
  });
  it('Setzen außerhalb des Gitters ändert nichts', () => {
    expect(countOnes(setPixel(emptyGrid(4, 4), 9, 1, 1))).toBe(0);
    expect(countOnes(setPixel(emptyGrid(4, 4), -1, 1, 1))).toBe(0);
  });
  it('Umkehren tauscht 0 und 1; zweimal ergibt das alte Bild', () => {
    const g = patternGrid('herz');
    expect(countOnes(invertGrid(g))).toBe(g.w * g.h - countOnes(g));
    expect(invertGrid(invertGrid(g))).toEqual(g);
  });
  it('Vergrößern behält den Inhalt, Verkleinern schneidet ab', () => {
    const g = gridFromRows(['1111', '1111', '1111', '1111']);
    const big = resizeGrid(g, 6, 5);
    expect([big.w, big.h]).toEqual([6, 5]);
    expect(countOnes(big)).toBe(16);
    expect(resizeGrid(big, 4, 4)).toEqual(g);
  });
  it('Lauflängen einer Zeile summieren sich zur Breite', () => {
    for (const p of BIT_PATTERNS) {
      const g = patternGrid(p.id);
      for (const row of g.bits) expect(runLengths(row).reduce((a, b) => a + b, 0)).toBe(g.w);
    }
  });
  it('PBM-Text: Kennung P1, Größe, dann die Bits', () => {
    const t = pbmText(gridFromRows(['0110', '1001', '1001', '0110'])).split('\n');
    expect(t[0]).toBe('P1');
    expect(t[1]).toBe('4 4');
    expect(t[2]!.replace(/\s/g, '')).toBe('0110');
    expect(t.filter(Boolean)).toHaveLength(6);
  });
});

describe('Codierung in der Adresse', () => {
  it('eine Hexziffer je vier Pixel (aufgerundet)', () => {
    expect([4, 5, 8, 9, 16].map(hexPerRow)).toEqual([1, 2, 2, 3, 4]);
  });
  it('alle Muster überstehen Kodieren und Dekodieren', () => {
    for (const p of BIT_PATTERNS) {
      const g = patternGrid(p.id);
      expect(decodeGrid(encodeGrid(g), g.w, g.h), p.id).toEqual(g);
    }
  });
  it('alle Breiten von 4 bis 16 überstehen den Rundlauf', () => {
    for (let w = 4; w <= 16; w++) {
      let g = emptyGrid(w, 6);
      for (let y = 0; y < 6; y++) for (let x = 0; x < w; x++) g = setPixel(g, x, y, (x * 7 + y * 3) % 3 === 0 ? 1 : 0);
      expect(decodeGrid(encodeGrid(g), w, 6)).toEqual(g);
    }
  });
  it('unlesbare Texte ergeben ein Gitter der richtigen Größe', () => {
    for (const s of ['', 'zz', '%%%', 'f']) {
      const g = decodeGrid(s, 8, 8);
      expect(g.bits).toHaveLength(8);
      for (const row of g.bits) expect(row).toHaveLength(8);
    }
  });
  it('Graubilder überstehen den Rundlauf und passen in den Parameter', () => {
    for (const p of GRAY_PATTERNS) {
      const g = grayPatternGrid(p.id);
      const s = encodeGray(g);
      expect(s.length).toBeLessThanOrEqual(260);
      expect(decodeGray(s, g.w, g.h), p.id).toEqual(g);
    }
  });
  it('das größte Bitbild passt in den Parameter', () => {
    expect(encodeGrid(emptyGrid(16, 16)).length).toBeLessThanOrEqual(80);
  });
});

describe('Bitzeile eingeben', () => {
  it('nimmt Leerzeichen als Gliederung', () => {
    expect(parseBitRow('0011 1100', 8).bits).toEqual([0, 0, 1, 1, 1, 1, 0, 0]);
  });
  it('meldet das falsche Zeichen mit seiner Stelle', () => {
    const r = parseBitRow('0021', 4);
    expect(r.bits).toBeNull();
    expect(r.badPos).toBe(3);
    expect(r.badChar).toBe('2');
  });
  it('meldet eine falsche Länge', () => {
    const r = parseBitRow('0011', 8);
    expect(r.bits).toBeNull();
    expect(r.count).toBe(4);
    expect(parseBitRow('', 8).bits).toBeNull();
  });
});

describe('Graustufen', () => {
  it('n Bit ergeben 2ⁿ Stufen', () => {
    expect(GRAY_DEPTHS.map(levels)).toEqual([2, 4, 16, 256]);
  });
  it('2 Bit: Grauwerte 0, 85, 170, 255', () => {
    expect([0, 1, 2, 3].map((k) => levelGray(k, 2))).toEqual([0, 85, 170, 255]);
  });
  it('Grauwert 200 liegt bei 2 Bit in Stufe 3, 100 wird zu 85', () => {
    expect(grayLevel(200, 2)).toBe(3);
    expect(quantizeGray(100, 2)).toBe(85);
  });
  it('1 Bit: unter 128 schwarz, ab 128 weiß', () => {
    expect(quantizeGray(127, 1)).toBe(0);
    expect(quantizeGray(128, 1)).toBe(255);
  });
  it('8 Bit verändert nichts; jede Rundung bleibt bei Wiederholung gleich', () => {
    for (let v = 0; v <= 255; v++) {
      expect(quantizeGray(v, 8)).toBe(v);
      for (const b of GRAY_DEPTHS) expect(quantizeGray(quantizeGray(v, b), b)).toBe(quantizeGray(v, b));
    }
  });
  it('die Stufen wachsen mit dem Grauwert und bleiben im Bereich', () => {
    for (const b of GRAY_DEPTHS)
      for (let v = 1; v <= 255; v++) {
        expect(grayLevel(v, b)).toBeGreaterThanOrEqual(grayLevel(v - 1, b));
        expect(grayLevel(v, b)).toBeLessThan(levels(b));
      }
  });
  it('zählt benutzte Stufen', () => {
    expect(usedLevels(emptyGray(5, 5), 4)).toBe(1);
    expect(usedLevels(setGray(emptyGray(5, 5), 0, 0, 0), 4)).toBe(2);
    for (const p of GRAY_PATTERNS) for (const b of GRAY_DEPTHS) expect(usedLevels(grayPatternGrid(p.id), b)).toBeLessThanOrEqual(levels(b));
  });
  it('PGM-Text: Kennung P2, Größe, größter Wert', () => {
    const t = pgmText(emptyGray(3, 2), 4).split('\n');
    expect(t.slice(0, 3)).toEqual(['P2', '3 2', '15']);
  });
});

describe('RGB und Hexcode', () => {
  it('#FF8000 = 255, 128, 0', () => {
    expect(parseHex('#FF8000')).toEqual({ r: 255, g: 128, b: 0 });
    expect(toHex(rgb(255, 128, 0))).toBe('#FF8000');
  });
  it('Kanalwert 58 ist hexadezimal 3A und binär 00111010', () => {
    const f = channelForms(58);
    expect(f.dec).toBe(58);
    expect(f.hex).toBe('3A');
    expect(f.bin.replace(/\s/g, '')).toBe('00111010');
  });
  it('alle Kanalwerte überstehen den Rundlauf', () => {
    for (let v = 0; v < 256; v++) expect(parseHex(toHex(rgb(v, 255 - v, (v * 7) % 256)))).toEqual({ r: v, g: 255 - v, b: (v * 7) % 256 });
  });
  it('nimmt Kurzform, Kleinschreibung und fehlendes #', () => {
    expect(parseHex('#f80')).toEqual({ r: 255, g: 136, b: 0 });
    expect(parseHex('ff8000')).toEqual({ r: 255, g: 128, b: 0 });
  });
  it('lehnt ungültige Codes ab', () => {
    for (const s of ['', '#', '#12', '#GG0000', '#FF80000', 'rot']) expect(parseHex(s), s).toBeNull();
  });
  it('additive Mischung der Grundfarben', () => {
    expect(nearestColor(rgb(255, 255, 0)).de).toBe('Gelb');
    expect(nearestColor(rgb(0, 255, 255)).de).toContain('Cyan');
    expect(nearestColor(rgb(255, 0, 255)).de).toBe('Magenta');
    expect(nearestColor(rgb(255, 255, 255)).de).toBe('Weiß');
    expect(nearestColor(rgb(0, 0, 0)).de).toBe('Schwarz');
    // Gedeckte Farben heißen nach ihrem Farbton, nicht „Grau“
    expect(nearestColor(rgb(51, 102, 153)).de).toBe('Dunkelblau');
    expect(nearestColor(rgb(120, 130, 125)).de).toBe('Grau');
  });
  it('jede benannte Farbe findet sich selbst', () => {
    for (const c of NAMED_COLORS) expect(nearestColor(c.c)).toBe(c);
    expect(describeColor(rgb(255, 0, 0), 'de')).toContain('Rot');
    expect(describeColor(rgb(255, 0, 0), 'en').toLowerCase()).toContain('red');
  });
  it('Helligkeit: Rot 76, Weiß 255, Grün heller als Blau', () => {
    expect(Math.round(luminance(rgb(255, 0, 0)))).toBe(76);
    expect(Math.round(luminance(rgb(255, 255, 255)))).toBe(255);
    expect(luminance(rgb(0, 255, 0))).toBeGreaterThan(luminance(rgb(0, 0, 255)));
  });
  it('1 Bit je Kanal lässt nur 0 und 255 zu', () => {
    expect(quantizeRGB(rgb(200, 100, 130), 1)).toEqual({ r: 255, g: 0, b: 255 });
  });
});

describe('Farbtiefe und Speicher', () => {
  it('Farbanzahl ist 2 hoch Farbtiefe', () => {
    expect(DEPTHS.map(colorCount)).toEqual([2, 4, 16, 256, 8, 64, 4096, 16777216]);
  });
  it('Farbtiefen für Farbe sind durch 3 teilbar', () => {
    expect(DEPTHS.filter(isColorDepth)).toEqual([3, 6, 12, 24]);
  });
  it('5 Farben brauchen 3 Bit, 4 Farben 2 Bit, 256 Farben 8 Bit', () => {
    expect([2, 4, 5, 8, 9, 256, 257].map(bitsForColors)).toEqual([1, 2, 3, 3, 4, 8, 9]);
  });
  it('640 × 480 mit 24 Bit: 921 600 Byte', () => {
    expect(storage(640, 480, 24).bytes).toBe(921600);
  });
  it('Full HD mit 24 Bit: 6 220 800 Byte, etwa 6,22 MB', () => {
    const f = formatById('fhd')!;
    expect(storage(f.w, f.h, 24).bytes).toBe(6220800);
    const u = bestUnit(6220800);
    expect(u.unit).toBe('MB');
    expect(u.value).toBeCloseTo(6.2208, 6);
  });
  it('12 Megapixel mit 24 Bit: 36 MB', () => {
    const f = formatById('mp12')!;
    expect(megapixels(f.w, f.h)).toBeCloseTo(12, 1);
    expect(bestUnit(storage(f.w, f.h, 24).bytes).value).toBeCloseTo(36, 0);
  });
  it('doppelte Breite und Höhe: vierfacher Speicher', () => {
    for (const d of DEPTHS) expect(storage(200, 100, d).bytes * 4).toBe(storage(400, 200, d).bytes);
  });
  it('Einheiten: dezimal mit 1000, binär mit 1024', () => {
    expect(bestUnit(999)).toEqual({ value: 999, unit: 'Byte' });
    expect(bestUnit(1000)).toEqual({ value: 1, unit: 'kB' });
    expect(binaryUnit(1024)).toEqual({ value: 1, unit: 'KiB' });
    expect(binaryUnit(1024 * 1024)).toEqual({ value: 1, unit: 'MiB' });
  });
  it('unbekanntes Format ergibt null', () => {
    expect(formatById('bild')).toBeNull();
    expect(new Set(FORMATS.map((f) => f.id)).size).toBe(FORMATS.length);
  });
});

describe('Rasterung', () => {
  it('Blockmittel: halb schwarz, halb weiß ergibt Grau', () => {
    const p = pixels(8, 8, (x) => (x % 2 ? [255, 255, 255] : [0, 0, 0]));
    for (const row of downsample(p, 2, 2)) for (const c of row) expect(Math.abs(c.r - 127.5)).toBeLessThanOrEqual(1);
  });
  it('einfarbige Bilder bleiben einfarbig', () => {
    const p = pixels(16, 12, () => [10, 200, 90]);
    const r = rasterize(p, 4, 24);
    expect([r.w, r.h, r.used]).toEqual([4, 3, 1]);
    expect(r.pixels[0]![0]).toEqual({ r: 10, g: 200, b: 90 });
  });
  it('volle Auflösung und 24 Bit geben das Bild unverändert zurück', () => {
    const p = sceneImage();
    const r = rasterize(p, SOURCE_W, 24);
    expect(r.h).toBe(SOURCE_H);
    for (const [x, y] of [
      [0, 0],
      [100, 80],
      [255, 191],
    ] as const)
      expect(r.pixels[y]![x]).toEqual(pixelAt(p, x, y));
  });
  it('Seitenverhältnis 4 : 3 bei jeder Auflösung', () => {
    for (const w of WIDTHS) expect(heightFor(w)).toBe((w * 3) / 4);
  });
  it('nie mehr Farben als die Farbtiefe erlaubt', () => {
    const p = sceneImage();
    for (const d of DEPTHS) {
      const r = rasterize(p, 64, d);
      expect(r.used, `${d} Bit`).toBeLessThanOrEqual(Math.min(colorCount(d), 64 * 48));
      expect(r.used).toBeGreaterThan(1);
    }
  });
  it('bis 8 Bit Graustufen: alle Kanäle gleich', () => {
    for (const d of [1, 2, 4, 8]) {
      const c = applyDepth(rgb(200, 40, 90), d);
      expect(c.r).toBe(c.g);
      expect(c.g).toBe(c.b);
    }
  });
  it('1 Bit: Rot wird schwarz, Gelb weiß', () => {
    expect(applyDepth(rgb(255, 0, 0), 1)).toEqual({ r: 0, g: 0, b: 0 });
    expect(applyDepth(rgb(255, 255, 0), 1)).toEqual({ r: 255, g: 255, b: 255 });
  });
  it('Bilddaten: 4 Werte je Pixel, deckend', () => {
    const r = rasterize(sceneImage(), 8, 3);
    const d = rasterData(r);
    expect(d).toHaveLength(8 * 6 * 4);
    for (let i = 3; i < d.length; i += 4) expect(d[i]).toBe(255);
    expect([d[0], d[1], d[2]]).toEqual([r.pixels[0]![0]!.r, r.pixels[0]![0]!.g, r.pixels[0]![0]!.b]);
  });
  it('Ziffern mit führenden Nullen', () => {
    expect(digits(5, 2, 8)).toBe('00000101');
    expect(digits(10, 16, 2).toUpperCase()).toBe('0A');
    expect(superscript(24)).toBe('²⁴');
  });
});

describe('Muster', () => {
  it('Bitmuster: gleich lange Zeilen aus 0 und 1, Größe erlaubt', () => {
    for (const p of BIT_PATTERNS) {
      expect(clampSize(p.rows.length)).toBe(p.rows.length);
      for (const row of p.rows) {
        expect(row).toMatch(/^[01]+$/);
        expect(row).toHaveLength(p.rows[0]!.length);
      }
      expect(clampSize(p.rows[0]!.length)).toBe(p.rows[0]!.length);
    }
  });
  it('Graubilder: Werte von 0 bis 255', () => {
    for (const p of GRAY_PATTERNS) for (const row of grayPatternGrid(p.id).values) for (const v of row) expect(v >= 0 && v <= 255 && Number.isInteger(v)).toBe(true);
  });
  it('Titel und Erklärung in beiden Sprachen', () => {
    for (const p of [...BIT_PATTERNS, ...GRAY_PATTERNS]) for (const t of [p.title.de, p.title.en, p.idea.de, p.idea.en]) expect(t.length).toBeGreaterThan(2);
  });
});

describe('Aufgaben', () => {
  const all = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  it('12 Arten im Wechsel auf zwei Niveaus', () => {
    expect(new Set(all.map((t) => t.kind)).size).toBe(TASK_COUNT);
    expect(new Set(all.map((t) => t.level))).toEqual(new Set(['basic', 'advanced']));
  });
  it('gleiche Nummer ergibt dieselbe Aufgabe', () => {
    for (const n of [1, 7, 12, 100, 999]) expect(makeTask(n)).toEqual(makeTask(n));
  });
  it('jede Aufgabe ist mit ihrer Antwort lösbar, eine andere ist falsch', () => {
    for (const t of all) {
      const good = t.options ? String(t.answer + 1) : String(t.answer);
      expect(checkTask(t, good), `Aufgabe ${t.n}`).toBe('ok');
      const bad = t.options ? String(((t.answer + 1) % t.options.length) + 1) : String(t.answer + 1);
      expect(checkTask(t, bad), `Aufgabe ${t.n}`).toBe('wrong');
    }
  });
  it('Antworten zum Antippen sind verschieden (auch als Bild)', () => {
    for (const t of all) {
      if (t.gridOptions) {
        expect(t.gridOptions).toHaveLength(t.options!.length);
        expect(new Set(t.gridOptions.map((g) => g.join('/'))).size, `Aufgabe ${t.n}`).toBe(t.gridOptions.length);
      } else if (t.options) expect(new Set(t.options.map((o) => o.de)).size, `Aufgabe ${t.n}`).toBe(t.options.length);
    }
  });
  it('Bitbild-Aufgabe: das richtige Bild hat genau die gezeigten Zeilen', () => {
    for (const t of all) if (t.gridOptions && t.material.type === 'rows') expect(t.gridOptions[t.answer]).toEqual(t.material.rows);
  });
  it('Einsen zählen stimmt mit den Zeilen überein', () => {
    for (const t of all.filter((x) => x.kind === makeTask(1).kind)) if (t.material.type === 'rows') expect(t.answer).toBe(countOnes(gridFromRows(t.material.rows)));
  });
  it('Texte vollständig, ohne offene Platzhalter', () => {
    for (const t of all)
      for (const s of [t.question.de, t.question.en, t.solution.de, t.solution.en]) {
        expect(s.length).toBeGreaterThan(8);
        expect(s).not.toMatch(/undefined|NaN|\{\w+\}/);
      }
  });
  it('Eingabe: Komma, Punkt und Leerzeichen', () => {
    expect(parseAnswer('1,5')).toBe(1.5);
    expect(parseAnswer('921 600')).toBe(921600);
    expect(parseAnswer('abc')).toBeNull();
    expect(checkTask(all[0]!, '')).toBe('invalid');
  });
});

describe('Texte', () => {
  it('Englisch hat dieselben Schlüssel und Platzhalter', () => {
    const de = STRINGS.de as Record<string, string>;
    const en = STRINGS.en as Record<string, string>;
    expect(Object.keys(en).sort()).toEqual(Object.keys(de).sort());
    const ph = (s: string) => [...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();
    for (const k of Object.keys(de)) expect(ph(en[k]!), k).toEqual(ph(de[k]!));
  });
});
