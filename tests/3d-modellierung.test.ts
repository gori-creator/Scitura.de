/** Tests zur Simulation „3D-Modellierung aus Grundkörpern“. */
import { describe, expect, it } from 'vitest';
import { camera, dragged, fitCamera, toScreen } from '../src/simulations/informatik/3d-modellierung/camera';
import { fileSize, MESH_KINDS, meshInfo, meshVolume, makeMesh, openEdges, PARTS, SIZE, triNormal, trueVolume, dot } from '../src/simulations/informatik/3d-modellierung/mesh';
import { FRESH, MODEL_IDS, MODELS, modelBodies, modelId, modelTitle } from '../src/simulations/informatik/3d-modellierung/models';
import { PRESETS } from '../src/simulations/informatik/3d-modellierung/presets';
import { FILLS, HEIGHTS, layerCount, layerZ, printJob, printMinutes, profile, profileSupports, sliceAt } from '../src/simulations/informatik/3d-modellierung/print';
import { renderModel, type Rgb } from '../src/simulations/informatik/3d-modellierung/render';
import { buildMessage, buildView, type BuildState } from '../src/simulations/informatik/3d-modellierung/scene-build';
import { meshMessage } from '../src/simulations/informatik/3d-modellierung/scene-mesh';
import { printMessage, printView } from '../src/simulations/informatik/3d-modellierung/scene-print';
import { bounds, castRay, changed, decodeBodies, encodeBodies, inModel, LIMITS, MAX_BODIES, measureModel, volumeOf, normalAt, type Body, type Vec } from '../src/simulations/informatik/3d-modellierung/solids';
import { STRINGS } from '../src/simulations/informatik/3d-modellierung/strings';
import { BASIC, checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/3d-modellierung/tasks';
import { IMAGES } from '../src/simulations/informatik/3d-modellierung/tiles';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';

const box = (over: Partial<Body> = {}): Body => ({ k: 'q', op: '+', x: 0, y: 0, z: 0, a: 40, b: 40, c: 40, ...over });
const cm3 = (list: readonly Body[]): number => measureModel(list).volume / 1000;
const tv = (lang: 'de' | 'en') => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = (STRINGS[lang] as Record<string, string>)[key];
    if (!s) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});

describe('Körper und Verknüpfungen', () => {
  it('speichert Körper im Link und liest sie wieder', () => {
    for (const id of MODEL_IDS) {
      const list = modelBodies(id);
      expect(encodeBodies(list)).toBe(MODELS[id].code);
      expect(decodeBodies(encodeBodies(list))).toEqual(list);
      expect(list.length).toBeLessThanOrEqual(MAX_BODIES);
    }
    expect(modelId('gibt-es-nicht')).toBe('wuerfel');
  });
  it('nennt umgebaute Vorlagen eigenes Modell', () => {
    expect(modelTitle('tasse', modelBodies('tasse')).de).toBe('Tasse');
    expect(modelTitle('tasse', [box()]).de).toBe('eigenes Modell');
  });
  it('lässt Unlesbares aus und hält die Grenzen ein', () => {
    expect(decodeBodies('')).toEqual([]);
    expect(decodeBodies('quatsch;q+1,2,3')).toEqual([]);
    const wild = decodeBodies('q+999,0,-99,0,500,1;x+0,0,0,1,1,1');
    expect(wild).toHaveLength(1);
    expect(wild[0]).toMatchObject({ x: LIMITS.x[1], z: LIMITS.z[0], a: LIMITS.a[0], b: LIMITS.b[1] });
    expect(decodeBodies(Array(20).fill('q+0,0,0,10,10,10').join(';')).length).toBe(MAX_BODIES);
  });
  it('ändert genau ein Maß und bleibt in den Grenzen', () => {
    const list = [box(), box({ x: 10 })];
    expect(changed(list, 1, 'x', 5)[1]!.x).toBe(15);
    expect(changed(list, 1, 'x', 5)[0]).toEqual(list[0]);
    expect(changed(list, 0, 'a', -100)[0]!.a).toBe(LIMITS.a[0]);
    expect(changed(list, 0, 'z', 1000)[0]!.z).toBe(LIMITS.z[1]);
  });
  it('trifft die bekannten Rauminhalte auf 1 %', () => {
    const r = 20;
    expect(cm3([box()])).toBeCloseTo(64, 1);
    expect(cm3([box({ k: 'z' })]) / ((Math.PI * r * r * 40) / 1000)).toBeCloseTo(1, 1.9);
    expect(cm3([box({ k: 'k' })]) / (((4 / 3) * Math.PI * r ** 3) / 1000)).toBeCloseTo(1, 1.9);
  });
  it('rechnet Vereinigen, Abziehen und Schneiden richtig', () => {
    // Zwei Würfel, die sich zur Hälfte überdecken
    expect(cm3([box(), box({ x: 20 })])).toBeCloseTo(96, 0);
    expect(cm3([box(), box({ x: 20, op: '-' })])).toBeCloseTo(32, 0);
    expect(cm3([box(), box({ x: 20, op: '&' })])).toBeCloseTo(32, 0);
    expect(cm3(modelBodies('wuerfel'))).toBeCloseTo(48, 0);
    expect(cm3([box(), box({ op: '-' })])).toBeCloseTo(0, 3);
  });
  it('zählt den ersten Körper immer dazu', () => {
    expect(cm3([box({ op: '-' })])).toBeCloseTo(64, 1);
    expect(cm3([box({ op: '&' })])).toBeCloseTo(64, 1);
  });
  it('achtet auf die Reihenfolge der Schritte', () => {
    const hole = box({ op: '-', a: 20, b: 20, z: -2, c: 44 });
    const bar = box({ a: 60, b: 10, c: 10 });
    expect(cm3([box(), hole, bar])).toBeGreaterThan(cm3([box(), bar, hole]) + 1);
    const wrong = PRESETS.find((p) => p.id === 'reihenfolge')!.values as { bd: string };
    // Der Henkel ragt in die Tasse
    const inside: Vec = [10, 0, 12];
    expect(inModel(decodeBodies(wrong.bd), inside)).toBe(true);
    expect(inModel(modelBodies('tasse'), inside)).toBe(false);
  });
  it('macht die Tasse dicht: Wand ringsum in jeder Höhe', () => {
    const mug = modelBodies('tasse');
    for (let z = 5; z < 50; z += 2)
      for (let w = 0; w < 360; w += 5) {
        const [c, s] = [Math.cos((w * Math.PI) / 180), Math.sin((w * Math.PI) / 180)];
        expect(inModel(mug, [20 * c, 20 * s, z]), `${w}° in ${z} mm`).toBe(true);
      }
  });
  it('liefert Abschnitte, die zu den Punkten im Modell passen', () => {
    for (const id of MODEL_IDS) {
      const list = modelBodies(id);
      for (let z = 1.3; z < 50; z += 4.7)
        for (const y of [-7.3, 0.2, 5.1]) {
          const spans = castRay(list, [-100, y, z], [1, 0, 0]);
          for (let x = -45.45; x < 45; x += 3.1) expect(spans.some((s) => x + 100 > s.t0 && x + 100 < s.t1)).toBe(inModel(list, [x, y, z]));
        }
    }
  });
  it('kennt die Richtung der Flächen', () => {
    expect(normalAt(box(), [0, 0, 40]).n).toEqual([0, 0, 1]);
    expect(normalAt(box(), [20, 0, 20]).n).toEqual([1, 0, 0]);
    expect(normalAt(box({ k: 'z' }), [0, -20, 20]).n[1]).toBeCloseTo(-1);
    expect(normalAt(box({ k: 'k' }), [0, 0, 0]).n[2]).toBeCloseTo(-1);
  });
  it('nimmt für die Größe nur Körper, die Material bringen', () => {
    expect(bounds(modelBodies('wuerfel'))).toEqual({ lo: [-20, -20, 0], hi: [20, 20, 40] });
  });
});

describe('Dreiecksnetz', () => {
  it('ist geschlossen und zeigt nach außen', () => {
    for (const kind of MESH_KINDS)
      for (const n of PARTS) {
        const m = makeMesh(kind, n);
        expect(openEdges(m)).toHaveLength(0);
        // Satz von Euler: Ecken − Kanten + Flächen = 2
        expect(m.points.length - (m.tris.length * 3) / 2 + m.tris.length).toBe(2);
        for (const t of m.tris) {
          const p = m.points[t[0]]!;
          expect(dot(triNormal(m, t), [p[0], p[1], p[2] - SIZE / 2])).toBeGreaterThan(0);
        }
      }
  });
  it('zählt Dreiecke wie im Lernmaterial', () => {
    expect(meshInfo('quader', 12, false)).toMatchObject({ triangles: 12, corners: 8, bytes: 684 });
    expect(meshInfo('zylinder', 12, false)).toMatchObject({ triangles: 44, corners: 24 });
    expect(meshInfo('kugel', 12, false)).toMatchObject({ triangles: 120, corners: 62, bytes: 6084 });
    for (const n of PARTS) expect(meshInfo('zylinder', n, false).triangles).toBe(4 * n - 4);
    expect(fileSize(0)).toBe(84);
  });
  it('wird mit mehr Teilen genauer, aber nie zu groß', () => {
    for (const kind of ['zylinder', 'kugel'] as const) {
      const missing = PARTS.map((n) => meshInfo(kind, n, false).missing);
      missing.forEach((x, i) => {
        expect(x).toBeGreaterThan(0);
        if (i) expect(x).toBeLessThan(missing[i - 1]!);
      });
      expect(missing[missing.length - 1]).toBeLessThan(1.1);
    }
    expect(meshInfo('quader', 4, false).missing).toBe(0);
    expect(meshVolume(makeMesh('quader', 4))).toBeCloseTo(trueVolume('quader'), 3);
  });
  it('findet das Loch, wenn ein Dreieck fehlt', () => {
    for (const kind of MESH_KINDS) {
      const s = meshInfo(kind, 12, true);
      expect(s.open).toHaveLength(3);
      expect(s.triangles).toBe(meshInfo(kind, 12, false).triangles - 1);
      expect(meshMessage(tv('de'), { ...s, hidden: false, turn: 0, tilt: 0 }).tone).toBe('no');
    }
  });
});

describe('Schichten', () => {
  it('zählt Schichten ohne Rundungsfehler', () => {
    expect(layerCount(40, 0.2)).toBe(200);
    expect(layerCount(40, 0.1)).toBe(400);
    expect(layerCount(4, 0.3)).toBe(14);
    expect(layerCount(0, 0.2)).toBe(0);
    expect(layerZ(1, 0.2)).toBeCloseTo(0.1);
  });
  it('rechnet Material und Zeit', () => {
    const job = printJob([box()], 0.2, 20);
    expect(job).toMatchObject({ layers: 200, height: 0.2, fill: 20 });
    expect(job.plastic).toBeCloseTo(12.8, 1);
    expect(job.support).toBe(0);
    // 12 800 mm³ : (0,4 · 0,2 · 50) = 3200 s
    expect(printMinutes(12800, 0.2)).toBeCloseTo(3200 / 60);
    expect(printJob([box()], 0.1, 20).minutes / job.minutes).toBeCloseTo(2);
    for (const f of FILLS) expect(printJob([box()], 0.2, f).plastic).toBeCloseTo(0.64 * f, 1);
    expect(printJob([box()], 7, 33)).toMatchObject({ height: 0.2, fill: 20 });
  });
  it('findet Stützen nur unter flachen Überhängen', () => {
    expect(printJob(modelBodies('wuerfel'), 0.2, 20).support).toBe(0);
    expect(printJob(modelBodies('anhaenger'), 0.2, 20).support).toBeCloseTo(0, 2);
    // Platte 40 × 40 in 20 mm Höhe auf einer Säule 20 × 20
    const table = [box({ a: 20, b: 20, c: 20 }), box({ z: 20, c: 5 })];
    expect(measureModel(table).support / 1000).toBeCloseTo(24, 0);
    expect(printJob(modelBodies('bruecke'), 0.2, 20).support).toBeGreaterThan(4);
  });
  it('schneidet waagerecht in der richtigen Höhe', () => {
    const list = modelBodies('wuerfel');
    const s = sliceAt(list, measureModel(list), 10);
    expect(s.area / 100).toBeCloseTo(12, 0);
    expect(s.supportArea).toBe(0);
    const b = modelBodies('bruecke');
    const under = sliceAt(b, measureModel(b), 10);
    expect(under.area / 100).toBeCloseTo(7.2, 0);
    expect(under.supportArea).toBeGreaterThan(900);
  });
  it('zeigt die Treppe im Schnitt von vorn', () => {
    const list = modelBodies('figur');
    const rows = profile(list, 4, 13);
    expect(rows).toHaveLength(13);
    const width = (i: number) => rows[i]!.spans.reduce((a, [p, q]) => a + q - p, 0);
    expect(width(0)).toBeCloseTo(34, 0);
    expect(width(3)).toBeCloseTo(16, 0);
    expect(profileSupports(modelBodies('wuerfel'), measureModel(modelBodies('wuerfel')))).toHaveLength(0);
    expect(profileSupports(modelBodies('bruecke'), measureModel(modelBodies('bruecke'))).length).toBeGreaterThan(10);
  });
  it('wählt aus Prozent immer eine Schicht, die es gibt', () => {
    for (const h of HEIGHTS)
      for (const share of [0, 1, 50, 100]) {
        const s = printView('anhaenger', modelBodies('anhaenger'), h, share, 20);
        expect(s.layer).toBeGreaterThanOrEqual(1);
        expect(s.layer).toBeLessThanOrEqual(s.layers);
      }
  });
});

describe('Ansicht', () => {
  it('blickt bei 0° von vorn und bei 90° von oben', () => {
    const r = { x: 0, y: 0, w: 200, h: 100 };
    const front = camera(0, 0, [0, 0, 0], 1);
    expect(toScreen(front, r, [10, 0, 0])).toEqual([110, 50]);
    expect(toScreen(front, r, [0, 0, 10])[1]).toBeCloseTo(40);
    const top = camera(0, 90, [0, 0, 0], 1);
    expect(toScreen(top, r, [0, 10, 0])[1]).toBeCloseTo(40);
    expect(toScreen(top, r, [0, 0, 10])[1]).toBeCloseTo(50);
  });
  it('hält Winkel beim Ziehen im erlaubten Bereich', () => {
    expect(dragged(0, 30, 10, 0).turn).toBe(354);
    expect(dragged(355, 30, -20, 0).turn).toBe(7);
    expect(dragged(0, 30, 0, 1000).tilt).toBe(90);
    expect(dragged(0, 30, 0, -1000).tilt).toBe(5);
  });
  it('zeichnet das Modell in der Mitte und lässt den Rand durchsichtig', () => {
    const list = [box()];
    const cam = fitCamera(30, 30, bounds(list), { x: 0, y: 0, w: 80, h: 60 });
    const colors: Rgb[] = [[40, 90, 220]];
    const px = renderModel(list, cam, 80, 60, cam.scale, colors, [0, 0, 0]);
    const alpha = (x: number, y: number) => px.data[(y * 80 + x) * 4 + 3];
    expect(alpha(40, 30)).toBe(255);
    expect(alpha(0, 0)).toBe(0);
    expect(alpha(79, 59)).toBe(0);
    expect(renderModel([], cam, 8, 8, 1, colors, [0, 0, 0]).data.every((x) => x === 0)).toBe(true);
  });
});

describe('Meldungen', () => {
  const state = (over: Partial<BuildState> = {}, list = modelBodies('wuerfel'), sel = 2): BuildState => ({ ...buildView('wuerfel', list, sel, false), hidden: false, turn: 0, tilt: 0, step: 5, ...over });
  it('verrät verdeckt keine Zahlen', () => {
    for (const lang of ['de', 'en'] as const) {
      expect(buildMessage(tv(lang), state({ hidden: true })).text).not.toMatch(/\d/);
      const m = meshMessage(tv(lang), { ...meshInfo('kugel', 12, false), hidden: true, turn: 0, tilt: 0 });
      expect(m.text).not.toContain('120');
      const p = printMessage(tv(lang), { ...printView('wuerfel', modelBodies('wuerfel'), 0.2, 50, 20), hidden: true, turn: 0, tilt: 0 });
      expect(p.text).not.toContain('200');
    }
  });
  it('meldet leere, wirkungslose und zu tiefe Körper', () => {
    const v = tv('de');
    expect(buildMessage(v, state({}, [box(), box({ op: '-' })])).text).toBe(STRINGS.de.bEmpty);
    expect(buildMessage(v, state({}, [box(), box({ op: '-', x: 40, a: 2, z: 50, c: 4 })])).tone).toBe('no');
    expect(buildMessage(v, state({}, [box({ z: -5 }), box({ x: 30 })])).text).toBe(STRINGS.de.bBelow);
    expect(buildMessage(v, state()).text).toContain('48');
  });
  it('baut auf Wunsch nur bis zum gewählten Schritt', () => {
    const s = buildView('tasse', modelBodies('tasse'), 1, true);
    expect(s.shown).toHaveLength(1);
    expect(s.volume).toBeCloseTo((Math.PI * 22 * 22 * 50) / 1000, 0);
    expect(buildView('tasse', modelBodies('tasse'), 99, false).sel).toBe(3);
  });
  it('setzt den neuen Körper so, dass er sichtbar ist', () => {
    for (const id of MODEL_IDS) expect(cm3([...modelBodies(id), FRESH])).toBeGreaterThanOrEqual(cm3(modelBodies(id)));
  });
});

describe('Texte, Beispiele und Bilder', () => {
  it('hat alle Texte in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const id of MODEL_IDS) expect(IMAGES).toHaveProperty(MODELS[id].image);
  });
  it('benutzt in Beispielen nur gültige Werte', () => {
    for (const p of PRESETS) {
      const v = p.values as Record<string, string | number>;
      if (v.bd) expect(encodeBodies(decodeBodies(String(v.bd)))).toBe(v.bd);
      if (v.nn) expect(PARTS as readonly number[]).toContain(Number(v.nn));
      if (v.sh) expect(HEIGHTS as readonly number[]).toContain(Number(v.sh));
    }
  });
});

describe('Aufgaben', () => {
  it('sind lösbar, eindeutig und in beiden Sprachen vorhanden', () => {
    for (let n = 1; n <= 600; n++) {
      const t = makeTask(n);
      expect(t.level).toBe(t.kind <= BASIC ? 'basic' : 'advanced');
      for (const s of [t.question, t.solution]) {
        expect(s.de.length).toBeGreaterThan(5);
        expect(s.en.length).toBeGreaterThan(5);
        expect(s.de + s.en).not.toMatch(/undefined|NaN/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer >= 0, `Aufgabe ${n}: ${t.answer}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('rechnen dasselbe wie das Modell', () => {
    // Loch im Quader (Art 2, erste Fassung) in Zentimetern nachgebaut
    for (let k = 0; k < 8; k += 2) {
      const t = makeTask(k * TASK_COUNT + 2);
      const [a, b, c, p, q] = t.question.de.match(/\d+/g)!.map(Number) as [number, number, number, number, number];
      expect(cm3([box({ a: a * 10, b: b * 10, c: c * 10 }), box({ op: '-', a: p * 10, b: q * 10, c: c * 10 })])).toBeCloseTo(t.answer, -0.5);
    }
    // Dreiecke am Prisma (Art 7)
    for (let k = 0; k < 8; k += 2) {
      const t = makeTask(k * TASK_COUNT + 7);
      const n = Number(/\d+/.exec(t.question.de)![0]);
      expect(makeMesh('zylinder', n).tris).toHaveLength(t.answer);
    }
  });
});

describe('Rauminhalt für die Anzeige', () => {
  const steps = (id: 'wuerfel' | 'tasse' | 'bruecke') => modelBodies(id).map((_, i, all) => volumeOf(all.slice(0, i + 1)) / 1000);

  it('rechnet Quader genau', () => {
    expect(steps('wuerfel')[0]).toBeCloseTo(64, 9);
    expect(steps('wuerfel')[1]).toBeCloseTo(48, 9);
    expect(steps('bruecke')[1]).toBeCloseTo(50.4 - 17.28, 6);
  });

  it('rechnet die Tasse auf eine Nachkommastelle genau wie im Lernmaterial', () => {
    expect(Math.abs(steps('tasse')[0]! - (Math.PI * 22 ** 2 * 50) / 1000)).toBeLessThan(0.01);
    expect(steps('tasse').map((v) => v.toFixed(1))).toEqual(['76.0', '79.9', '78.6', '31.8']);
  });
});
