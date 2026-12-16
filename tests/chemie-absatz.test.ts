import { describe, expect, it } from 'vitest';
import { paragraph as paragraphBoden, type View as ViewBoden } from '../src/simulations/chemie/boden/common';
import { paragraph as paragraphHalbleiter, type View as ViewHalbleiter } from '../src/simulations/chemie/halbleiter-solarzelle/common';
import { paragraph as paragraphLeuchtmittel, type View as ViewLeuchtmittel } from '../src/simulations/chemie/leuchtmittel/common';
import { paragraph as paragraphNachhaltigkeit, type View as ViewNachhaltigkeit } from '../src/simulations/chemie/nachhaltigkeit/common';

/**
 * `paragraph()` darf nie still Text weglassen oder mit „…“ abschneiden:
 * bei Platzmangel schrumpft die Schrift bis 11 px, danach wird der Absatz höher
 * als `maxH` (der Aufrufer muss Platz geben). Nur `optional: true` darf Sätze kürzen.
 */

interface Drawn {
  text: string;
  size: number;
}

/** Zeichenfläche ohne Browser: Breite = Zeichen · Schriftgröße · 0,5 */
function fakeView(): { v: never; drawn: Drawn[] } {
  const drawn: Drawn[] = [];
  const size = (font: string) => Number(/(\d+(?:\.\d+)?)px/.exec(font)?.[1] ?? 14);
  const g = {
    font: '14px sans-serif',
    textAlign: 'left',
    textBaseline: 'middle',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineJoin: 'round',
    save() {},
    restore() {},
    measureText(t: string) {
      return { width: t.length * size(this.font) * 0.5, actualBoundingBoxAscent: 8, actualBoundingBoxDescent: 2 };
    },
    fillText(t: string) {
      drawn.push({ text: t, size: size(this.font) });
    },
    strokeText() {},
  };
  const v = { g, th: { font: 'sans-serif', text: '#000', bg: '#fff', muted: '#666', dark: false, series: [] }, lang: 'de' };
  return { v: v as never, drawn };
}

const TEXT =
  'Der Strom ist am größten, die Spannung ist null. Ändere die Last und beobachte die Leistung. Am Punkt größter Leistung ist das Produkt aus Spannung und Strom maximal. Mehr Licht verschiebt die Kennlinie nach oben.';
const words = (s: string) => s.split(/\s+/).filter(Boolean);

const variants = [
  ['boden', paragraphBoden as (v: ViewBoden, ...a: never[]) => number],
  ['halbleiter-solarzelle', paragraphHalbleiter as (v: ViewHalbleiter, ...a: never[]) => number],
  ['leuchtmittel', paragraphLeuchtmittel as (v: ViewLeuchtmittel, ...a: never[]) => number],
  ['nachhaltigkeit', paragraphNachhaltigkeit as (v: ViewNachhaltigkeit, ...a: never[]) => number],
] as const;

describe.each(variants)('paragraph (%s)', (_name, paragraph) => {
  const call = (v: unknown, o: Record<string, unknown>) => (paragraph as unknown as (v: unknown, s: string, x: number, y: number, w: number, o: object) => number)(v, TEXT, 0, 0, 200, o);

  it('genug Platz: unveränderte Schrift, alle Wörter', () => {
    const { v, drawn } = fakeView();
    call(v, { size: 14, maxH: 1000 });
    expect(drawn.every((d) => d.size === 14)).toBe(true);
    expect(words(drawn.map((d) => d.text).join(' '))).toEqual(words(TEXT));
  });

  it('Platzmangel: Schrift schrumpft (nicht unter 11 px), kein Wort fällt weg, kein „…“', () => {
    const { v, drawn } = fakeView();
    call(v, { size: 14, maxH: 120 });
    const all = drawn.map((d) => d.text).join(' ');
    expect(all).not.toContain('…');
    expect(words(all)).toEqual(words(TEXT));
    const sizes = new Set(drawn.map((d) => d.size));
    expect(sizes.size).toBe(1);
    expect(Math.min(...sizes)).toBeGreaterThanOrEqual(11);
    expect(Math.max(...sizes)).toBeLessThan(14);
  });

  it('viel zu wenig Platz: Absatz wird höher als maxH, aber vollständig', () => {
    const { v, drawn } = fakeView();
    const h = call(v, { size: 14, maxH: 20 });
    const all = drawn.map((d) => d.text).join(' ');
    expect(all).not.toContain('…');
    expect(words(all)).toEqual(words(TEXT));
    expect(drawn.every((d) => d.size === 11)).toBe(true);
    expect(h).toBeGreaterThan(20);
  });

  it('Messlauf (draw: false) liefert dieselbe Höhe wie das Zeichnen', () => {
    const a = fakeView();
    const b = fakeView();
    expect(call(a.v, { size: 14, maxH: 90, draw: false })).toBe(call(b.v, { size: 14, maxH: 90 }));
    expect(a.drawn).toHaveLength(0);
  });

  it('nur optionale Absätze dürfen ganze Sätze weglassen, der erste Satz bleibt', () => {
    const { v, drawn } = fakeView();
    call(v, { size: 14, maxH: 20, optional: true });
    const all = drawn.map((d) => d.text).join(' ');
    expect(all).not.toContain('…');
    expect(all.startsWith('Der Strom ist am größten')).toBe(true);
    expect(words(all).length).toBeLessThan(words(TEXT).length);
    // Sätze werden ganz weggelassen, nie mitten im Satz abgeschnitten
    expect(TEXT.startsWith(all.replace(/\s+/g, ' ').trim())).toBe(true);
  });
});
