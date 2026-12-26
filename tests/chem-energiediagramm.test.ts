/** Energiediagramm (src/sim-core/chem/draw/energy.ts): Beschriftungen der Pfeile liegen nicht auf den Kurven. */
import { describe, expect, it } from 'vitest';
import { drawEnergyDiagram, type ChemTheme } from '../src/sim-core/chem';

const theme: ChemTheme = {
  dark: false,
  bg: '#ffffff',
  text: '#1b2330',
  muted: '#5a6577',
  axis: '#3b4554',
  grid: '#d9dee7',
  font: 'sans-serif',
  series: ['#2c5fd6', '#cc3f76', '#0f6544', '#b8600c', '#7052dc', '#0a7d96'],
};

/** Merkt lange Linienzüge (Kurven) und Texte; ein Zeichen ist 5,5 px breit (wie Inter bei 11 px). */
function recorder() {
  const curves: { x: number; y: number }[][] = [];
  const texts: { text: string; x: number; y: number }[] = [];
  let path: { x: number; y: number }[] = [];
  const known: Record<string, unknown> = {
    beginPath: () => (path = []),
    moveTo: (x: number, y: number) => path.push({ x, y }),
    lineTo: (x: number, y: number) => path.push({ x, y }),
    stroke: () => path.length > 50 && curves.push(path),
    fillText: (text: string, x: number, y: number) => texts.push({ text, x, y }),
    measureText: (s: string) => ({ width: s.length * 5.5 }),
  };
  const g = new Proxy(known, { get: (o, k: string) => (k in o ? o[k] : () => undefined), set: () => true }) as unknown as CanvasRenderingContext2D;
  return { g, curves, texts };
}

describe('Energiediagramm mit Katalysator', () => {
  it('die Werte von E_A und E_A,kat werden von keiner Kurve gekreuzt', () => {
    const { g, curves, texts } = recorder();
    drawEnergyDiagram(g, { x: 0, y: 0, w: 390, h: 370 }, {
      theme,
      lang: 'de',
      unit: 'kJ/mol',
      stages: [
        { kind: 'state', energy: 0 },
        { kind: 'ts', energy: 75 },
        { kind: 'state', energy: -196 },
      ],
      catalyzed: [
        { kind: 'state', energy: 0 },
        { kind: 'ts', energy: 56 },
        { kind: 'state', energy: -60 },
        { kind: 'ts', energy: -10 },
        { kind: 'state', energy: -196 },
      ],
    });
    expect(curves.length).toBe(2);
    const values = texts.filter((t) => /= (75|56)/.test(t.text));
    expect(values.length).toBe(2);
    for (const t of values) {
      const w = t.text.length * 5.5;
      for (const c of curves) for (const p of c) expect(p.x > t.x + 2 && p.x < t.x + w - 2 && Math.abs(p.y - t.y) < 4, `${t.text} bei ${p.x}`).toBe(false);
    }
  });
});
