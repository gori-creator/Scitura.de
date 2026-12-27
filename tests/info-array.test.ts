import { describe, expect, it } from 'vitest';
import {
  ROLES,
  ROLE_STYLE,
  arrayLayout,
  counterItems,
  drawArray,
  drawBitLamps,
  drawCodePanel,
  drawCounters,
  drawRoleLegend,
  fitCodeSize,
  hitArray,
  monoFont,
  roleColor,
  roleLabel,
  tokenizeLine,
} from '../src/sim-core/info';
import type { Theme } from '../src/sim-core/theme';

const theme: Theme = {
  dark: false,
  bg: '#ffffff',
  grid: '#d9dee7',
  gridMinor: '#eef1f5',
  axis: '#3b4554',
  text: '#1b2330',
  muted: '#5a6577',
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
  font: 'system-ui, sans-serif',
  mathFont: 'serif',
};

function mockCanvas() {
  const texts: string[] = [];
  const fonts: string[] = [];
  let depth = 0;
  const fn = () => {};
  const target: Record<string, unknown> = {
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    save: () => depth++,
    restore: () => depth--,
    fillText: (t: string) => {
      texts.push(t);
      fonts.push(target.font as string);
    },
    measureText: (t: string) => ({ width: t.length * 8 }),
    createRadialGradient: () => ({ addColorStop: fn }),
    createLinearGradient: () => ({ addColorStop: fn }),
  };
  let font = '10px sans-serif';
  Object.defineProperty(target, 'font', {
    get: () => font,
    set: (v: string) => (font = v),
    enumerable: true,
  });
  const g = new Proxy(target, {
    get: (o, k: string) => (k in o ? o[k] : fn),
    set: (o, k: string, v) => {
      o[k] = v;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  return { g, texts, fonts, depth: () => depth };
}

function minFont(fonts: string[]): number {
  return Math.min(...fonts.map((f) => Number(/(\d+(?:\.\d+)?)px/.exec(f)?.[1] ?? 99)));
}

describe('arrayLayout', () => {
  const values = [5, 3, 8, 1, 9];

  it('liefert ein Rechteck je Wert, mittig und ohne Überlappung', () => {
    for (const style of ['bars', 'cards', 'cells'] as const) {
      const cells = arrayLayout({ x: 0, y: 0, w: 1000, h: 300, values, style });
      expect(cells).toHaveLength(5);
      for (let i = 1; i < 5; i++) expect(cells[i]!.x).toBeGreaterThan(cells[i - 1]!.x + cells[i - 1]!.w);
      const left = cells[0]!.x;
      const right = 1000 - (cells[4]!.x + cells[4]!.w);
      expect(left).toBeCloseTo(right, 6);
    }
  });

  it('Balkenhöhe proportional zum Wert, Boden gemeinsam, 0 bleibt sichtbar', () => {
    const cells = arrayLayout({ x: 0, y: 0, w: 500, h: 200, values: [0, 5, 10], style: 'bars', max: 10 });
    expect(cells[2]!.barH).toBeCloseTo(200);
    expect(cells[1]!.barH).toBeCloseTo(100);
    expect(cells[0]!.barH).toBe(4);
    for (const c of cells) expect(c.barY + c.barH).toBeCloseTo(200);
  });

  it('leeres Feld und Höchstbreite', () => {
    expect(arrayLayout({ x: 0, y: 0, w: 500, h: 200, values: [], style: 'cards' })).toEqual([]);
    const one = arrayLayout({ x: 0, y: 0, w: 1000, h: 200, values: [4], style: 'cards' });
    expect(one[0]!.w).toBe(72);
    expect(one[0]!.x).toBeCloseTo(500 - 36);
  });

  it('passt auch bei 32 Werten in 360 px', () => {
    const v = Array.from({ length: 32 }, (_, i) => i + 1);
    const cells = arrayLayout({ x: 10, y: 0, w: 360, h: 200, values: v, style: 'bars' });
    expect(cells[0]!.x).toBeGreaterThanOrEqual(10);
    expect(cells[31]!.x + cells[31]!.w).toBeLessThanOrEqual(370.001);
  });

  it('Treffer', () => {
    const cells = arrayLayout({ x: 0, y: 0, w: 500, h: 200, values, style: 'cards' });
    const c = cells[2]!;
    expect(hitArray(cells, c.x + c.w / 2, c.y + c.h / 2)).toBe(2);
    expect(hitArray(cells, -50, 10)).toBe(-1);
  });
});

describe('Rollen', () => {
  it('jede Rolle hat Farbe, Zeichen und Wort; Zeichen sind verschieden', () => {
    const marks = new Set(ROLES.map((r) => ROLE_STYLE[r].mark));
    expect(marks.size).toBe(ROLES.length);
    const colors = new Set(ROLES.map((r) => roleColor(theme, r)));
    expect(colors.size).toBe(ROLES.length);
    expect(roleLabel('compare', 'de')).toBe('verglichen');
    expect(roleLabel('swap', 'en')).toBe('swapped');
    expect(roleColor(theme, 'done')).toBe(theme.series[2]);
    expect(roleColor(theme, 'error')).toBe(theme.series[1]);
  });

  it('Monospace-Schrift nie unter 11 px', () => {
    expect(monoFont(8)).toMatch(/^400 11px /);
    expect(monoFont(16, 700)).toMatch(/^700 16px ui-monospace/);
  });
});

describe('Zeichnen', () => {
  it('drawArray schreibt Werte, Indizes, Rollenzeichen und Zeiger', () => {
    const m = mockCanvas();
    drawArray(m.g, theme, {
      x: 0,
      y: 40,
      w: 600,
      h: 200,
      values: [4, 2, 7],
      style: 'cards',
      roles: ['compare', 'compare', 'done'],
      pointers: [{ index: 0, label: 'j' }, { index: 1, label: 'j+1' }],
    });
    expect(m.texts).toEqual(expect.arrayContaining(['4', '2', '7', '0', '1', '2', '?', '✓', 'j', 'j+1']));
    expect(m.texts.filter((t) => t === '?')).toHaveLength(2);
    expect(m.depth()).toBe(0);
    expect(minFont(m.fonts)).toBeGreaterThanOrEqual(11);
  });

  it('drawArray ohne Index und Wert', () => {
    const m = mockCanvas();
    drawArray(m.g, theme, { x: 0, y: 0, w: 300, h: 100, values: [1, 2], style: 'bars', showIndex: false, showValue: false });
    expect(m.texts).toEqual([]);
  });

  it('drawBitLamps zeigt 0/1 und Stellenwerte', () => {
    const m = mockCanvas();
    const rects = drawBitLamps(m.g, theme, {
      x: 0,
      y: 0,
      w: 640,
      h: 120,
      bits: [1, 0, 1, 1],
      labels: ['8', '4', '2', '1'],
      errors: [1],
    });
    expect(rects).toHaveLength(4);
    expect(m.texts).toEqual(expect.arrayContaining(['1', '0', '8', '4', '2', '✗']));
    expect(m.depth()).toBe(0);
    expect(minFont(m.fonts)).toBeGreaterThanOrEqual(11);
  });

  it('drawCodePanel markiert die aktive Zeile mit ▶', () => {
    const m = mockCanvas();
    drawCodePanel(m.g, theme, { x: 0, y: 0, w: 400, h: 300, lines: ['for i in range(n):', '    swap(a, i)'], active: 2, title: 'Test' });
    expect(m.texts).toContain('▶');
    expect(m.texts).toContain('Test');
    expect(m.texts).toContain('swap');
    expect(m.depth()).toBe(0);
  });

  it('drawCounters und Legende', () => {
    const m = mockCanvas();
    drawCounters(m.g, theme, { x: 0, y: 0, w: 300, items: counterItems({ comparisons: 10, swaps: 4 }, ['comparisons', 'swaps'], 'de') });
    expect(m.texts).toEqual(['Vergleiche', '10', 'Vertauschungen', '4']);
    const m2 = mockCanvas();
    const w = drawRoleLegend(m2.g, theme, ['compare', 'swap'], 0, 0, 'de');
    expect(w).toBeGreaterThan(0);
    expect(m2.texts).toEqual(['?', 'verglichen', '⇄', 'getauscht']);
  });
});

describe('Code-Zeilen', () => {
  it('zerlegt Schlüsselwörter, Zahlen und Kommentare', () => {
    const t = tokenizeLine('for i in range(10):  # außen');
    expect(t.filter((x) => x.kind === 'keyword').map((x) => x.text)).toEqual(['for', 'in', 'range']);
    expect(t.find((x) => x.kind === 'number')!.text).toBe('10');
    expect(t[t.length - 1]).toEqual({ text: '# außen', kind: 'comment' });
    expect(t.map((x) => x.text).join('')).toBe('for i in range(10):  # außen');
  });

  it('Schriftgröße passt sich an, nie unter 11 px', () => {
    expect(fitCodeSize(5, 400, 15, false)).toBe(15);
    expect(fitCodeSize(40, 200, 15, true)).toBe(11);
  });
});
