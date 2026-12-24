/** Strömung: Rechenmodell gegen unabhängig berechnete Werte, Flügel, Aufgaben, Links und Zeichnen. */
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import * as m from '../src/simulations/physik/stroemung/model';
import * as w from '../src/simulations/physik/stroemung/wing';
import { checkTask, makeTask, show, TASK_COUNT } from '../src/simulations/physik/stroemung/tasks';
import { CONCEPTS_ADVANCED, CONCEPTS_BASIC } from '../src/simulations/physik/stroemung/concepts';
import { PRESETS } from '../src/simulations/physik/stroemung/presets';
import { STRINGS } from '../src/simulations/physik/stroemung/strings';
import { IMAGES } from '../src/simulations/physik/stroemung/tiles';
import { fixed, num, q, type View } from '../src/simulations/physik/stroemung/common';
import { positionAt, travelTable } from '../src/simulations/physik/stroemung/draw';
import { drawPipeScene, pipeMessage, pipeRows, pipeValues, type PipeState } from '../src/simulations/physik/stroemung/scene-pipe';
import { boilingSpeed, bernoulliMessage, bernoulliRows, drawBernoulli, heightsCm, type BernoulliState } from '../src/simulations/physik/stroemung/scene-bernoulli';
import { drawOutflow, outflowMessage, outflowRows, outflowValues, type OutflowState } from '../src/simulations/physik/stroemung/scene-outflow';
import { drawWing, transitOf, wingMessage, wingRows, wingValues, type WingState } from '../src/simulations/physik/stroemung/scene-wing';
import { dragMessage, dragRows, drawDrag, fallValues, rideValues, shapeForces, type DragState } from '../src/simulations/physik/stroemung/scene-drag';
import { drawReynolds, reynoldsMessage, reynoldsRows, reynoldsValues, type ReynoldsState } from '../src/simulations/physik/stroemung/scene-reynolds';
import { drawQuiz, showSolution } from '../src/simulations/physik/stroemung/scene-quiz';
import sim, { moves } from '../src/simulations/physik/stroemung';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';

const near = (a: number, b: number, rel = 1e-3) => expect(Math.abs(a - b)).toBeLessThanOrEqual(Math.abs(b) * rel + 1e-9);
const DEG = Math.PI / 180;

describe('Rohr: Kontinuität und Bernoulli', () => {
  it('rechnet Fläche, Volumenstrom und Füllzeit (2 cm, 0,5 m/s)', () => {
    near(m.area(0.02), 3.14159e-4, 1e-4);
    near(m.continuity(0.5, 0.25), 2);
    near(m.volumeFlow(0.02, 0.5) * 1000, 0.15708, 1e-4);
    near(m.fillTime(10, m.volumeFlow(0.02, 0.5)), 63.66, 1e-3);
    near(m.narrowDiameter(0.02, 0.25), 0.01);
  });
  it('erhält den Volumenstrom in jedem Querschnitt', () => {
    for (const ratio of [0.1, 0.25, 0.6, 1]) {
      const d = 0.03;
      near(m.volumeFlow(m.narrowDiameter(d, ratio), m.continuity(0.7, ratio)), m.volumeFlow(d, 0.7), 1e-12);
    }
  });
  it('rechnet den Druckabfall (1 → 4 m/s: 7500 Pa)', () => {
    near(m.bernoulliDrop(1, 4), 7500, 1e-12);
    expect(m.bernoulliDrop(2, 2)).toBe(0);
  });
  it('hält die Gesamthöhe ohne Reibung gleich', () => {
    for (const ratio of [0.2, 0.3, 0.5, 1]) {
      const r = m.venturi({ d: 0.02, ratio, v1: 1.2, h1: 0.8, friction: false });
      near(r.total[1], r.total[0], 1e-12);
      near(r.total[2], r.total[0], 1e-12);
      near(r.h[2], r.h[0], 1e-12);
    }
  });
  it('rechnet die Steigrohre nach (0,5 m/s, 25 %, 80 cm)', () => {
    const r = m.venturi({ d: 0.02, ratio: 0.25, v1: 0.5, h1: 0.8, friction: false });
    near(r.v2, 2);
    near(r.h[1], 0.8 - (4 - 0.25) / (2 * 9.81), 1e-9);
    near(r.p[0], 1000 * 9.81 * 0.8);
  });
  it('misst mit dem Venturi-Rohr wieder die Geschwindigkeit', () => {
    for (const v1 of [0.3, 1, 2]) {
      const r = m.venturi({ d: 0.02, ratio: 0.3, v1, h1: 1.5, friction: false });
      near(m.venturiSpeed(r.h[0] - r.h[1], 0.3), v1, 1e-9);
    }
    expect(m.venturiSpeed(0.1, 1)).toBe(0);
    expect(m.venturiSpeed(-0.1, 0.5)).toBe(0);
  });
  it('verliert mit Reibung Höhe in Fließrichtung', () => {
    const r = m.venturi({ d: 0.02, ratio: 0.5, v1: 1.5, h1: 1.2, friction: true });
    expect(r.h[2]).toBeLessThan(r.h[0]);
    expect(r.total[1]).toBeLessThan(r.total[0]);
    expect(r.total[2]).toBeLessThan(r.total[1]);
  });
  it('erkennt Kavitation statt Zahlen unter dem Dampfdruck', () => {
    const r = m.venturi({ d: 0.02, ratio: 0.1, v1: 2.5, h1: 0.5, friction: false });
    expect(r.cavitation).toBe(true);
    expect(m.venturi({ d: 0.02, ratio: 0.5, v1: 0.5, h1: 0.8, friction: false }).cavitation).toBe(false);
  });
  it('rechnet Reibungszahlen nach Lehrbuch', () => {
    near(m.frictionFactor(1000), 0.064, 1e-12);
    near(m.frictionFactor(10000), 0.03164, 1e-4);
    expect(m.frictionFactor(0)).toBe(0);
    near(m.lossHead(1, 0.02, 0.5, 1e-6), 0.03164 * 50 * (0.25 / 19.62), 1e-3);
  });
  it('verteilt Teilchen so, dass sie in der Engstelle schneller sind', () => {
    const t = travelTable(0.25);
    for (let i = 1; i < t.length; i++) expect(t[i]!).toBeGreaterThan(t[i - 1]!);
    const total = t[t.length - 1]!;
    near(positionAt(t, total / 2), 0.5, 0.01);
    const du = (tau: number) => positionAt(t, tau + 0.001) - positionAt(t, tau);
    expect(du(total / 2)).toBeGreaterThan(du(0.01) * 3);
  });
});

describe('Ausfluss', () => {
  it('rechnet Torricelli und Wurfweite', () => {
    near(m.torricelli(0.8), 3.9618, 1e-4);
    near(m.range(1, 0.5), 1.0, 1e-9);
    near(m.range(1, 0.2), 2 * Math.sqrt(0.8 * 0.2), 1e-9);
    expect(m.torricelli(-1)).toBe(0);
  });
  it('fliegt aus halber Höhe am weitesten (kein Loch weiter)', () => {
    for (const top of [0.6, 1, 1.8]) {
      for (let y = 0.02; y < top; y += 0.02) expect(m.range(top, y)).toBeLessThanOrEqual(m.range(top, top / 2) + 1e-9);
      near(m.range(top, top / 2), top, 1e-9);
    }
  });
  it('leert den Behälter in der berechneten Zeit', () => {
    const t = m.emptyTime(0.8, 0.3, 0.01);
    expect(m.headAt(t, 0.8, 0.3, 0.01)).toBeLessThan(1e-6);
    expect(m.headAt(t / 2, 0.8, 0.3, 0.01)).toBeGreaterThan(0.19);
    // Schrittweise Integration A·dh/dt = −μ·a·√(2gh) kommt auf dasselbe
    let h = 0.8;
    const dt = 0.01;
    for (let s = 0; s < t / 2; s += dt) h -= (m.outflow(0.01, h) * dt) / m.area(0.3);
    near(h, m.headAt(t / 2, 0.8, 0.3, 0.01), 0.01);
  });
});

describe('Luftwiderstand', () => {
  it('rechnet die Kraft (c_W 0,3, 2,2 m², 30 m/s)', () => {
    near(m.dragForce(0.3, 2.2, 30), 356.4, 1e-9);
    near(m.dragForce(0.3, 2.2, -30), -356.4, 1e-9);
  });
  it('wächst mit v² und die Leistung mit v³', () => {
    const a = m.ride('auto', 20, 0);
    const b = m.ride('auto', 40, 0);
    near(b.drag / a.drag, 4, 1e-12);
    near((b.drag * 40) / (a.drag * 20), 8, 1e-12);
    near(b.roll, a.roll, 1e-12);
    near(a.roll, 0.01 * 1500 * 9.81, 1e-12);
  });
  it('schiebt bei Rückenwind, der schneller ist', () => {
    expect(m.ride('auto', 2, -5).drag).toBeLessThan(0);
    expect(m.ride('auto', 0, 0).roll).toBe(0);
  });
  it('rechnet die Sinkgeschwindigkeit am Schirm (90 kg, 40 m²)', () => {
    near(m.terminalSpeed(90, 1.33, 40), 5.2595, 1e-3);
    const v = m.terminalSpeed(90, 1.33, 40);
    near(m.dragForce(1.33, 40, v), 90 * 9.81, 1e-9);
  });
  it('gibt der Platte mehr Widerstand als der Tropfenform', () => {
    const f = m.SHAPES.map((id) => m.dragForce(m.BODIES[id].cw, 0.5, 30));
    expect(f[0]).toBeGreaterThan(f[1]!);
    expect(f[1]).toBeGreaterThan(f[2]!);
  });
});

describe('Laminar und turbulent', () => {
  it('rechnet Re (Wasser, 0,8 m/s, 2 cm)', () => {
    near(m.reynolds(0.8, 0.02, m.FLUIDS.wasser.nu), 16000, 1e-9);
    near(m.criticalSpeed(0.02, 1e-6), 0.115, 1e-9);
  });
  it('teilt nach Bereichen ein', () => {
    expect(m.regime(2299)).toBe('laminar');
    expect(m.regime(3000)).toBe('transition');
    expect(m.regime(4001)).toBe('turbulent');
  });
  it('hat Profile mit richtigem Mittelwert über die Kreisfläche', () => {
    for (const kind of ['laminar', 'turbulent'] as const) {
      let sum = 0;
      const n = 20000;
      for (let i = 0; i < n; i++) {
        const r = (i + 0.5) / n;
        sum += m.profile(r, kind) * 2 * r * (1 / n);
      }
      near(sum, 1, 2e-3);
    }
    near(m.profile(0, 'laminar'), 2);
    expect(m.profile(1, 'turbulent')).toBe(0);
  });
  it('gibt für Honig bei 1 m/s laminare Strömung', () => {
    expect(m.regime(m.reynolds(1, 0.02, m.FLUIDS.honig.nu))).toBe('laminar');
  });
  it('hat bei laminarer Strömung den Druckverlust nach Hagen-Poiseuille', () => {
    const d = 0.01;
    const v = 0.1;
    const eta = m.FLUIDS.wasser.nu * m.FLUIDS.wasser.rho;
    near(m.pressureLossPerMetre(v, d, 'wasser'), (32 * eta * v) / (d * d), 1e-9);
  });
});

describe('Tragflügel', () => {
  it('bildet Punkte hin und zurück ab', () => {
    for (const p of [[3, 1], [-2.5, -0.7], [0.3, 1.2]] as w.C[]) {
      const back = w.joukowski(w.inverse(p, w.CAMBERED));
      near(back[0], p[0], 1e-9);
      near(back[1], p[1], 1e-9);
    }
  });
  it('strömt weit weg mit Anströmgeschwindigkeit', () => {
    const v = w.velocityAt(w.inverse([80, 30], w.CAMBERED), w.CAMBERED, 5 * DEG);
    near(Math.hypot(...v), 1, 0.05);
  });
  it('liefert aus der Druckverteilung denselben Auftrieb wie die Zirkulation', () => {
    for (const A of [w.CAMBERED, w.SYMMETRIC])
      for (const a of [-5, 0, 4, 10, 15]) {
        const p = w.pressure(A, a * DEG, 720);
        expect(Math.abs(p.cl - w.liftCoefficientIdeal(A, a * DEG))).toBeLessThan(0.01);
      }
  });
  it('hat beim symmetrischen Profil keinen Auftrieb bei 0°', () => {
    expect(Math.abs(w.liftCoefficient(w.SYMMETRIC, 0))).toBeLessThan(1e-12);
    expect(w.liftCoefficient(w.CAMBERED, 0)).toBeGreaterThan(0.3);
  });
  it('wächst nahe 2π je Bogenmaß und bricht über 15° ein', () => {
    const slope = (w.liftCoefficientIdeal(w.SYMMETRIC, 6 * DEG) - w.liftCoefficientIdeal(w.SYMMETRIC, 2 * DEG)) / (4 * DEG);
    expect(slope).toBeGreaterThan(5.5);
    expect(slope).toBeLessThan(8);
    expect(w.liftCoefficient(w.CAMBERED, 20)).toBeLessThan(w.liftCoefficient(w.CAMBERED, 15));
  });
  it('rechnet die Auftriebskraft (c_A 1, 40 m/s, 16 m²)', () => {
    near(w.liftForce(1, 40, 16), 15360, 1e-9);
    near(w.liftOffSpeed(1100, 16, 1), Math.sqrt((2 * 1100 * 9.81) / (1.2 * 16)), 1e-12);
    expect(w.liftOffSpeed(1100, 16, 0)).toBe(Infinity);
  });
  it('lässt Impuls und Druck zur selben Kraft kommen', () => {
    for (const aspect of [4, 8, 20]) {
      const d = w.downwash(0.9, 40, 16, aspect);
      near(d.force, w.liftForce(0.9, 40, 16), 1e-9);
      near(d.span, Math.sqrt(aspect * 16), 1e-12);
    }
    expect(w.downwash(1, 0, 16, 8).angle).toBe(0);
  });
  it('lässt das obere Teilchen früher ankommen (keine gleiche Laufzeit)', () => {
    for (const a of [0, 4, 8, 12]) {
      const t = w.transit(w.CAMBERED, a * DEG);
      expect(t.top).toBeLessThan(t.bottom);
    }
    const s = w.transit(w.SYMMETRIC, 0);
    near(s.top, s.bottom, 0.02);
  });
  it('strömt oben schneller als unten', () => {
    const top = w.velocityAt(w.inverse([0, 0.6], w.CAMBERED), w.CAMBERED, 5 * DEG);
    const bot = w.velocityAt(w.inverse([0, -0.4], w.CAMBERED), w.CAMBERED, 5 * DEG);
    expect(Math.hypot(...top)).toBeGreaterThan(Math.hypot(...bot));
  });
});

/* ---------------- Anzeige-Werte ---------------- */

const pipe: PipeState = { v1: 0.5, d: 0.02, ratio: 0.25, simple: false, time: 1, hidden: false };
const bern: BernoulliState = { v1: 0.5, ratio: 0.3, d: 0.02, h1: 80, friction: false, wrong: false, show: 'hoehen', time: 1, hidden: false };
const out: OutflowState = { top: 1, hole: 30, dl: 10, real: false, three: false, refill: true, time: 1, hidden: false };
const wing: WingState = { topic: 'stromlinien', v: 40, alpha: 6, s: 16, aspect: 8, symmetric: false, mass: 1100, time: 1, hidden: false };
const drag: DragState = { topic: 'fahrt', body: 'auto', kmh: 100, wind: 0, graph: 'kraft', double: false, mass: 90, chute: 40, face: 0.5, time: 1, hidden: false };
const rey: ReynoldsState = { fluid: 'wasser', v: 0.1, d: 10, time: 1, hidden: false };
const tv = { lang: 'de' as const, fmt: new Formatter('de'), tr: (k: string, v: Record<string, string | number> = {}) => fill(STRINGS.de[k as keyof typeof STRINGS.de] ?? `??${k}`, v) };

describe('Angezeigte Werte', () => {
  it('passen in der Bernoulli-Tabelle zusammen (Δh = h₁ − h₂)', () => {
    for (let v1 = 0.1; v1 <= 2.5; v1 += 0.15)
      for (const ratio of [0.1, 0.3, 0.55, 0.9, 1])
        for (const h1 of [10, 45, 80, 150])
          for (const friction of [false, true]) {
            const s = { ...bern, v1, ratio, h1, friction };
            const [a, b] = heightsCm(s);
            const rows = bernoulliRows(tv, s);
            const dh = rows.find((r) => r.label === tv.tr('rowDh'))!.value;
            expect(dh).toBe(b < 0 ? '–' : `${fixed(tv, Math.round((a - b) * 10) / 10, 1)}\u00A0cm`);
          }
  });
  it('nennt bei Unterdruck keine negative Säule', () => {
    const s = { ...bern, v1: 1.2, ratio: 0.2, h1: 40 };
    const rows = bernoulliRows(tv, s);
    expect(rows[1]!.value).toBe(tv.tr('noColumn'));
    expect(bernoulliMessage(tv, s).text).toBe(tv.tr('berSuction'));
    const c = { ...bern, v1: 2.5, ratio: 0.1 };
    expect(bernoulliRows(tv, c).some((r) => r.value === tv.tr('cavitation'))).toBe(true);
    expect(bernoulliRows(tv, c).some((r) => r.value.includes('kPa'))).toBe(false);
  });
  it('versteckt Ergebnisse im Aufgabenmodus', () => {
    const tables = [
      pipeRows(tv, { ...pipe, hidden: true }),
      bernoulliRows(tv, { ...bern, hidden: true }),
      outflowRows(tv, { ...out, hidden: true }),
      wingRows(tv, { ...wing, hidden: true }),
      dragRows(tv, { ...drag, hidden: true }),
      reynoldsRows(tv, { ...rey, hidden: true }),
    ];
    const strong = tables.flat().filter((r) => r.strong);
    for (const r of strong) expect(r.value, r.label).toContain('?');
    for (const msg of [pipeMessage(tv, { ...pipe, hidden: true }), outflowMessage(tv, { ...out, hidden: true }), wingMessage(tv, { ...wing, hidden: true }), reynoldsMessage(tv, { ...rey, hidden: true }), dragMessage(tv, { ...drag, hidden: true })]) expect(msg.text).toBe(tv.tr('hiddenHint'));
  });
  it('zeigt in der einfachen Ansicht keine Formelzeichen', () => {
    const rows = pipeRows(tv, { ...pipe, simple: true });
    expect(rows.map((r) => `${r.label} ${r.value}`).join(' ')).not.toMatch(/[A-Za-z]_|A₁|Q/);
    near(pipeValues(pipe).litres, 0.15708, 1e-3);
  });
  it('rechnet die Anzeigen nach', () => {
    near(outflowValues(out).w, m.range(1, 0.3), 1e-9);
    near(wingValues(wing).F, w.liftForce(w.liftCoefficient(w.CAMBERED, 6), 40, 16), 1e-9);
    near(fallValues({ ...drag, topic: 'fall' }).v, 5.2595, 1e-3);
    near(rideValues(drag).drag, 305.6, 1e-3);
    near(rideValues(drag).power, (305.6 + 147.15) * (100 / 3.6), 1e-3);
    expect(shapeForces(drag)).toHaveLength(3);
    near(reynoldsValues(rey).re, 1000, 1e-9);
    expect(transitOf(wing).top).toBeLessThan(transitOf(wing).bottom);
  });
  it('wählt die passende Meldung', () => {
    expect(wingMessage(tv, { ...wing, alpha: 20 }).text).toBe(tv.tr('wingStall'));
    expect(wingMessage(tv, { ...wing, symmetric: true, alpha: 0 }).text).toBe(tv.tr('wingZero'));
    expect(dragMessage(tv, { ...drag, double: true }).text).toBe(tv.tr('doubleMsg'));
    expect(outflowMessage(tv, { ...out, hole: 50 }).text).toBe(tv.tr('outMax'));
    expect(reynoldsMessage(tv, { ...rey, v: 1 }).text).toBe(tv.tr('re_turbulent'));
  });
});

/* ---------------- Aufgaben ---------------- */

describe('Aufgaben', () => {
  it('löst alle Nummern 1–999 und nimmt die Lösung an', () => {
    for (let n = 1; n <= 999; n++) {
      const t = makeTask(n);
      expect(t.kind).toBe((n - 1) % TASK_COUNT);
      expect(t.level).toBe(t.kind < 6 ? 'basic' : 'advanced');
      expect(t.question.de.length).toBeGreaterThan(20);
      expect(t.question.en.length).toBeGreaterThan(20);
      expect(IMAGES[t.photo], `${n}`).toBeTruthy();
      for (const e of t.extra) expect(IMAGES[e]).toBeTruthy();
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size, `${n}`).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1)), `${n}`).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1)), `${n}`).toBe('wrong');
      } else {
        expect(Number.isFinite(t.answer) && t.answer > 0, `${n}`).toBe(true);
        for (const l of ['de', 'en'] as const) {
          const shown = show(t.answer, l);
          expect(checkTask(t, l === 'de' ? shown.replace(/[.\s]/g, '') : shown.replace(/[,\s]/g, '')), `${n} ${shown}`).toBe('ok');
          expect(t.solution[l], `${n}`).toContain(show(t.answer, l));
        }
        expect(checkTask(t, String(t.answer * 1.5))).toBe('wrong');
      }
    }
  });
  it('erzeugt dieselbe Aufgabe bei derselben Nummer', () => {
    expect(makeTask(17)).toEqual(makeTask(17));
    expect(makeTask(-5).n).toBe(1);
    expect(makeTask(5000).n).toBe(999);
    expect(makeTask(Number.NaN).n).toBe(1);
  });
  it('lehnt unsinnige Eingaben ab', () => {
    const t = makeTask(1);
    for (const a of ['', 'abc', '1e9', '--2']) expect(checkTask(t, a)).toBe('invalid');
    const c = makeTask(3);
    for (const a of ['0', '4', 'x', '12']) expect(checkTask(c, a)).toBe('invalid');
  });
  it('zeigt die Lösung erst nach zwei Fehlversuchen und nie im Aufgabenmodus', () => {
    expect(showSolution({ verdict: 'wrong', tries: 1, veiled: false })).toBe(false);
    expect(showSolution({ verdict: 'wrong', tries: 2, veiled: false })).toBe(true);
    expect(showSolution({ verdict: 'ok', tries: 1, veiled: true })).toBe(false);
  });
  it('hat in den Begriffsaufgaben je drei verschiedene Antworten', () => {
    for (const c of [...CONCEPTS_BASIC, ...CONCEPTS_ADVANCED]) {
      expect(new Set([c.right, ...c.wrong].map((x) => x.de)).size).toBe(3);
      expect(new Set([c.right, ...c.wrong].map((x) => x.en)).size).toBe(3);
    }
  });
});

/* ---------------- Links, Texte, Bilder ---------------- */

describe('Einstellungen, Texte, Bilder', () => {
  const keys = new Map(sim.params.map((x) => [x.key, x]));
  it('Beispiele setzen nur gültige Werte', () => {
    expect(PRESETS.length).toBeGreaterThanOrEqual(12);
    for (const pr of PRESETS)
      for (const [k, v] of Object.entries(pr.values)) {
        const d = keys.get(k as never)!;
        expect(d, `${pr.id}.${k}`).toBeDefined();
        if (d.type === 'number') {
          expect(Number(v)).toBeGreaterThanOrEqual(d.min);
          expect(Number(v)).toBeLessThanOrEqual(d.max);
          const steps = (Number(v) - d.min) / d.step!;
          expect(Math.abs(steps - Math.round(steps)), `${pr.id}.${k} = ${v}`).toBeLessThan(1e-6);
        }
        if (d.type === 'choice') expect(d.options.map((o) => o.value)).toContain(v);
      }
    expect(new Set(PRESETS.map((x) => x.id)).size).toBe(PRESETS.length);
  });
  it('bewegt nur dort, wo es etwas zu sehen gibt', () => {
    expect(moves({ mode: 'engstelle' })).toBe(true);
    expect(moves({ mode: 'ueben' })).toBe(false);
    expect(moves({ mode: 'fluegel', fs: 'druck' })).toBe(false);
    expect(moves({ mode: 'fluegel', fs: 'stromlinien' })).toBe(true);
  });
  it('hat in beiden Sprachen dieselben Schlüssel', () => {
    expect(Object.keys(STRINGS.en).sort()).toEqual(Object.keys(STRINGS.de).sort());
  });
  it('hat zu jedem Bild eine Unterschrift und eine Datei in BILDER.md', () => {
    const list = readFileSync('docs/BILDER.md', 'utf8');
    for (const [key, file] of Object.entries(IMAGES)) {
      expect(STRINGS.de[`ph_${key}` as keyof typeof STRINGS.de], key).toBeTruthy();
      expect(list).toContain(`src/assets/sims/stroemung/${file}`);
    }
  });
  it('übernommene Fotos liegen im Ordner', () => {
    const present = Object.values(IMAGES).filter((f) => existsSync(`src/assets/sims/stroemung/${f}`));
    expect(present.length).toBeGreaterThanOrEqual(10);
  });
  it('formatiert deutsch mit Komma und echtem Minus', () => {
    const t = { fmt: new Formatter('de') };
    expect(num(t, -0.5)).toBe('−0,500');
    expect(fixed(t, -2.5, 2)).toBe('−2,50');
    expect(q(t, 3, 'N', true)).toBe('?\u00A0N');
  });
});

/* ---------------- Zeichnen ohne Browser ---------------- */

/** Zeichenfläche, die nur misst, Texte sammelt und auf NaN prüft. */
function fakeView(width: number): { v: View; texts: string[] } {
  const texts: string[] = [];
  const g = new Proxy({} as Record<string, unknown>, {
    get: (o, k: string) => {
      if (k === 'measureText') return (s: string) => ({ width: s.length * 6.5 });
      if (k === 'fillText')
        return (s: string, x: number) => {
          expect(Number.isFinite(x), s).toBe(true);
          texts.push(s);
        };
      if (k in o) return o[k];
      return (...args: unknown[]) => {
        for (const a of args) if (typeof a === 'number') expect(Number.isNaN(a), `${k}`).toBe(false);
      };
    },
    set: (o, k: string, val) => {
      o[k] = val;
      return true;
    },
  }) as unknown as CanvasRenderingContext2D;
  const th = { dark: false, bg: '#ffffff', text: '#111111', muted: '#666666', font: 'sans-serif', mathFont: 'serif', series: ['#2255dd', '#dd3377', '#118855', '#cc8833', '#7755dd', '#dd5522'] } as unknown as View['th'];
  const v: View = { g, th, lang: 'de', fmt: new Formatter('de'), tr: tv.tr, hit: () => {}, compact: width < 560, image: () => null };
  return { v, texts };
}

describe('Zeichnen', () => {
  const sizes = [
    { x: 0, y: 0, w: 760, h: 640 },
    { x: 0, y: 0, w: 300, h: 660 },
  ];
  type Draw = (v: View, r: (typeof sizes)[number]) => void;
  const draws: [string, Draw][] = [];
  for (const simple of [true, false]) draws.push([`Rohr ${simple}`, (v, r) => drawPipeScene(v, r, { ...pipe, simple })]);
  for (const s of [bern, { ...bern, show: 'energie' as const }, { ...bern, v1: 2.5, ratio: 0.1 }, { ...bern, wrong: true, friction: true }]) draws.push(['Bernoulli', (v, r) => drawBernoulli(v, r, s)]);
  for (const s of [out, { ...out, three: true }, { ...out, refill: false, time: 400 }, { ...out, real: true }]) draws.push(['Ausfluss', (v, r) => drawOutflow(v, r, s)]);
  for (const topic of ['stromlinien', 'druck', 'kraft'] as const)
    for (const alpha of [-5, 6, 21])
      for (const symmetric of [false, true]) draws.push([`Flügel ${topic} ${alpha} ${symmetric}`, (v, r) => drawWing(v, r, { ...wing, topic, alpha, symmetric })]);
  draws.push(['Flügel v=0', (v, r) => drawWing(v, r, { ...wing, topic: 'kraft', v: 0 })]);
  for (const topic of ['fahrt', 'fall', 'form'] as const)
    for (const extra of [{}, { wind: -30, kmh: 5 }, { double: true, graph: 'leistung' as const, kmh: 0 }]) draws.push([`Widerstand ${topic}`, (v, r) => drawDrag(v, r, { ...drag, topic, ...extra })]);
  for (const fluid of m.FLUID_IDS) for (const d of [1, 20, 100]) draws.push([`Re ${fluid} ${d}`, (v, r) => drawReynolds(v, r, { ...rey, fluid, d, v: 3 })]);
  for (let n = 1; n <= 24; n++) draws.push([`Üben ${n}`, (v, r) => drawQuiz(v, r, { n, task: makeTask(n), answer: '', verdict: null, tries: 0, score: { right: 0, total: 0, streak: 0 }, veiled: false })]);

  it('zeichnet jede Ansicht ohne NaN und mit allen Texten', () => {
    for (const [name, d] of draws)
      for (const r of sizes) {
        const { v, texts } = fakeView(r.w);
        d(v, r);
        expect(texts.length, name).toBeGreaterThan(3);
        expect(texts.filter((s) => s.includes('??') || s.includes('undefined') || s.includes('NaN') || s.includes('Infinity')), name).toEqual([]);
        const hidden = fakeView(r.w);
        d(hidden.v, r);
      }
  });
});

describe('Grenze zum Dampfdruck', () => {
  it('liegt dort, wo der absolute Druck in der Engstelle den Dampfdruck erreicht', () => {
    const s = { d: 0.02, ratio: 0.1, h1: 50, friction: false };
    const v = boilingSpeed(s);
    // ½ρ(v₂² − v₁²) = p₁ − p_D mit v₂ = 10·v₁
    expect(v).toBeCloseTo(Math.sqrt((2 * (101325 + 1000 * 9.81 * 0.5 - 2340)) / (1000 * 99)), 6);
    expect(boilingSpeed({ ...s, friction: true })).toBeLessThan(v);
  });
});
