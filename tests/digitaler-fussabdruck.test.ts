/** Tests zur Simulation „Energie und CO₂ digitaler Systeme“: Das Modell muss die Fallbeispiele der Quellen treffen. */
import { describe, expect, it } from 'vitest';
import { DEVICE_IDS, DEVICES, FIRST_YEAR, LAST_YEAR, MIX_NOW, MIX_STUDY, mixOf, NET_IDS, NETS, RATES, SERVICE_IDS, SERVICES } from '../src/simulations/informatik/digitaler-fussabdruck/data';
import {
  averageTotal,
  averageYear,
  boughtUntil,
  decodeYear,
  deviceView,
  encodeYear,
  hourOf,
  isDevice,
  ITEM_IDS,
  itemOf,
  kgOf,
  kwhPerYear,
  madePerHour,
  netGrams,
  PART_IDS,
  planOf,
  serviceKwh,
  SPAN,
  stairs,
  stepEntry,
  STUDY_TOTAL,
  sumYear,
  YEARS_MAX,
  YEARS_MIN,
} from '../src/simulations/informatik/digitaler-fussabdruck/model';
import { gText, kgText } from '../src/simulations/informatik/digitaler-fussabdruck/parts';
import { INTENSIVE, PRESETS, THRIFTY } from '../src/simulations/informatik/digitaler-fussabdruck/presets';
import { deviceMessage, niceStep } from '../src/simulations/informatik/digitaler-fussabdruck/scene-device';
import { hourMessage, partText } from '../src/simulations/informatik/digitaler-fussabdruck/scene-hour';
import { mixMessage, mixView, yearAt } from '../src/simulations/informatik/digitaler-fussabdruck/scene-mix';
import { yearMessage, yearView } from '../src/simulations/informatik/digitaler-fussabdruck/scene-year';
import { STRINGS } from '../src/simulations/informatik/digitaler-fussabdruck/strings';
import { BASIC, checkTask, makeTask, savings, TASK_COUNT } from '../src/simulations/informatik/digitaler-fussabdruck/tasks';
import { IMAGES } from '../src/simulations/informatik/digitaler-fussabdruck/tiles';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';

const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (k: string, vars: Record<string, string | number> = {}) => fill((STRINGS[lang] as Record<string, string>)[k]!, vars) });

describe('Fallbeispiele der Studie (Öko-Institut 2020)', () => {
  it('trifft die durchschnittliche Nutzung: 447 + 292 = 739 kg', () => {
    const s = sumYear(averageYear(), MIX_STUDY);
    expect(Math.round(s.made)).toBe(447);
    expect(Math.round(s.home)).toBe(246);
    expect(Math.round(s.net)).toBe(46);
    expect(Math.round(s.total)).toBe(739);
    expect(STUDY_TOTAL).toBe(739);
    // 526 kWh in der Wohnung und 98 kWh im Netz
    expect(s.kwh).toBeCloseTo(526 + 98, -0.5);
  });
  it('trifft die intensive Nutzung: 525 + 346 + 138 = 1009 kg', () => {
    const s = sumYear(decodeYear(INTENSIVE), MIX_STUDY);
    expect(Math.round(s.made)).toBe(525);
    expect(Math.round(s.home)).toBe(346);
    expect(Math.round(s.net)).toBe(138);
    expect(Math.abs(s.total - 1009)).toBeLessThan(1);
  });
  it('trifft einzelne Angaben', () => {
    const y = averageYear();
    // Kapitel 6.1: Fernseher 167 kg Herstellung und 76 kg Strom, PC 87 kg, Laptop 62 kg, Router 53 kg Strom
    expect(Math.round(itemOf('tv', y.tv, MIX_STUDY).made)).toBe(167);
    expect(Math.round(itemOf('tv', y.tv, MIX_STUDY).use)).toBe(76);
    expect(Math.round(itemOf('dt', y.dt, MIX_STUDY).made)).toBe(87);
    expect(Math.round(itemOf('lt', y.lt, MIX_STUDY).made)).toBe(62);
    expect(Math.round(itemOf('ro', y.ro, MIX_STUDY).use)).toBe(53);
    // Kapitel 6.2: 4 Stunden HD-Streaming am Tag 74 kg; Kapitel 6.4: 3,5 Stunden 65 kg
    expect(Math.round(kgOf(serviceKwh('st', 4), MIX_STUDY))).toBe(74);
    expect(Math.round(kgOf(serviceKwh('st', 3.5), MIX_STUDY))).toBe(65);
    // Kapitel 6.6: 15 GB mobil im Monat 21 kg; Kapitel 6.7: 250 GB in der Cloud 66 kWh und 31 kg
    expect(Math.round(kgOf(serviceKwh('mo', 15), MIX_STUDY))).toBe(21);
    expect(Math.round(serviceKwh('cl', 250))).toBe(66);
    expect(Math.round(kgOf(serviceKwh('cl', 250), MIX_STUDY))).toBe(31);
    // Kapitel 6.3: zehn smarte Lampen 20 kg Standby
    expect(Math.floor(kgOf(10 * kwhPerYear('la', 0), MIX_STUDY))).toBe(20);
  });
});

describe('Eine Stunde Streaming', () => {
  it('gibt die Netzwerte des Umweltbundesamtes für HD wieder', () => {
    const want = { glas: 2, vdsl: 4, g5: 5, g4: 13, g3: 90 };
    for (const net of NET_IDS) {
      const h = hourOf('hy', net, 2, 'uba', false, MIX_NOW);
      expect(h.parts.centre! + h.parts.net!).toBeCloseTo(want[net], 9);
      expect(h.parts.centre).toBeCloseTo(1.45, 9);
    }
  });
  it('rechnet mit dem Öko-Institut nach Datenmenge und Strommix', () => {
    // 2 GB · 52 Wh + 4 Wh = 108 Wh
    expect(netGrams('vdsl', 2, 'oeko', 1000)).toBeCloseTo(108, 9);
    expect(netGrams('g4', 1, 'oeko', 1000)).toBeCloseTo(252, 9);
    expect(netGrams('g5', 1, 'oeko', 1000)).toBeNull();
    expect(netGrams('vdsl', 2, 'uba', 100)).toBe(netGrams('vdsl', 2, 'uba', 700));
  });
  it('zeigt den großen Unterschied der Quellen', () => {
    const q = netGrams('vdsl', 2, 'oeko', MIX_STUDY)! / netGrams('vdsl', 2, 'uba', MIX_STUDY)!;
    expect(q).toBeGreaterThan(15);
    expect(q).toBeLessThan(25);
  });
  it('zählt den Router nur im Festnetz und addiert alle Stationen', () => {
    for (const net of NET_IDS)
      for (const gb of RATES)
        for (const src of ['uba', 'oeko'] as const) {
          const h = hourOf('tv', net, gb, src, true, 400);
          expect(h.parts.router).toBeCloseTo(NETS[net].mobile ? 0 : 5.2, 9);
          expect(h.total).toBeCloseTo(
            PART_IDS.reduce((a, k) => a + (h.parts[k] ?? 0), 0),
            9,
          );
          for (const k of PART_IDS) expect(h.parts[h.biggest]!).toBeGreaterThanOrEqual(h.parts[k] ?? 0);
        }
  });
  it('verteilt die Herstellung auf die Betriebsstunden', () => {
    expect(madePerHour('lt')).toBeCloseTo(311000 / 3650, 6);
    expect(hourOf('lt', 'glas', 2, 'uba', true, MIX_NOW).biggest).toBe('made');
    expect(hourOf('tv', 'vdsl', 2, 'uba', false, MIX_NOW).biggest).toBe('device');
  });
  it('meldet fehlende Werte und verrät verdeckt nichts', () => {
    const v = tv('de');
    const st = (net: 'g5' | 'g3' | 'vdsl', hidden = false) => ({ ...hourOf('hy', net, 2, net === 'g5' ? 'oeko' : 'uba', false, MIX_NOW), withMade: false, mix: MIX_NOW, hidden });
    expect(hourMessage(v, st('g5')).text).toBe(STRINGS.de.hNoValue);
    expect(partText(v, st('g5'), 'net')).toBe(STRINGS.de.hNone);
    expect(partText(v, st('g5'), 'centre')).toBe(STRINGS.de.hMissing);
    expect(partText(v, st('g5'), 'router')).toBe(STRINGS.de.hNotUsed);
    expect(hourMessage(v, st('g3')).tone).toBe('no');
    for (const k of PART_IDS) expect(partText(v, st('vdsl', true), k)).toBe('?');
    expect(hourMessage(v, st('vdsl', true)).text).toBe(STRINGS.de.hAsk);
  });
});

describe('Herstellung und Nutzung', () => {
  it('rechnet Strom mit Betrieb und Standby', () => {
    expect(kwhPerYear('tv', 3.5)).toBeCloseTo(((3.5 * 116 + 20.5 * 2) * 365) / 1000, 9);
    expect(kwhPerYear('hy', 1)).toBeCloseTo(11.388, 3);
    expect(kwhPerYear('io', 24)).toBe(0);
    expect(kwhPerYear('tv', 99)).toBe(kwhPerYear('tv', 24));
  });
  it('zählt die gekauften Geräte in zwölf Jahren', () => {
    const bought = (y: number) => planOf('hy', 24, y, MIX_NOW).bought;
    expect([1, 2, 2.5, 5, 6, 11.5, 12].map(bought)).toEqual([12, 6, 5, 3, 2, 2, 1]);
    expect(boughtUntil(0, 2)).toBe(1);
    expect(boughtUntil(2, 2)).toBe(2);
  });
  it('endet mit der Treppe bei der Summe', () => {
    for (const id of DEVICE_IDS)
      for (const y of [1, 2.5, 5, 7, 12]) {
        const p = planOf(id, DEVICES[id].hours, y, MIX_NOW);
        const pts = stairs(DEVICES[id].made, p);
        expect(pts.at(-1)![0]).toBe(SPAN);
        expect(pts.at(-1)![1]).toBeCloseTo(p.total, 6);
        pts.forEach(([x, s], i) => i && expect(x >= pts[i - 1]![0] && s >= pts[i - 1]![1] - 1e-9).toBe(true));
      }
  });
  it('zeigt beim Smartphone die Herstellung, beim Router den Strom vorn', () => {
    const hy = deviceView('hy', 24, 2.5, 5, MIX_NOW);
    expect(hy.share).toBeGreaterThan(90);
    expect(hy.even!).toBeGreaterThan(20);
    expect(deviceView('ro', 24, 7, 12, MIX_NOW).share).toBeLessThan(30);
    expect(deviceView('io', 0, 2, 4, MIX_NOW).even).toBeNull();
    expect(deviceView('io', 0, 2, 4, MIX_NOW).share).toBe(100);
  });
  it('nennt in der Meldung den sparsameren Plan', () => {
    const v = tv('de');
    const msg = (a: number, b: number) => deviceMessage(v, { ...deviceView('hy', 24, a, b, MIX_NOW), mix: MIX_NOW, hidden: false }).text;
    // 6 Geräte gegen 3: 300 kg
    expect(msg(2, 4)).toContain('300 kg');
    expect(msg(2, 4)).toBe(msg(4, 2));
    expect(msg(3, 3)).toContain('4 Geräte');
    expect(msg(6, 11)).toBe(fill(STRINGS.de.dEqual, { n: 2 }));
  });
  it('wählt runde Achsenschritte', () => {
    expect([4, 48, 300, 2100, 12000].map(niceStep)).toEqual([1, 10, 100, 500, 5000]);
    for (const m of [0.1, 7, 33, 999]) expect(m / niceStep(m)).toBeLessThanOrEqual(5 + 1e-6);
  });
});

describe('Strommix', () => {
  it('enthält die Werte des Umweltbundesamtes', () => {
    const want: Record<number, number> = { 1990: 765, 2000: 646, 2010: 559, 2018: 473, 2020: 365, 2021: 406, 2022: 433, 2023: 379, 2024: 353, 2025: 344 };
    for (const [y, g] of Object.entries(want)) expect(mixOf(Number(y))).toBe(g);
    expect(mixOf(1900)).toBe(765);
    expect(mixOf(2100)).toBe(MIX_NOW);
  });
  it('ändert nur den Strom, nicht die Herstellung', () => {
    const s = mixView(2025);
    expect(s.now.made).toBe(s.then.made);
    expect(s.now.kwh).toBe(s.then.kwh);
    expect(s.now.home / s.then.home).toBeCloseTo(344 / 765, 9);
    expect(mixMessage(tv('de'), { ...s, hidden: false }).text).toContain('55\u00a0%');
    expect(mixMessage(tv('de'), { ...s, hidden: true }).text).not.toContain('344');
    expect(mixMessage(tv('de'), { ...mixView(1990), hidden: false }).text).toBe(fill(STRINGS.de.mFirst, { g: 765 }));
  });
  it('findet das Jahr unter dem Finger', () => {
    const area = { x: 40, y: 0, w: 360, h: 100 };
    expect(yearAt(area, 40)).toBe(FIRST_YEAR);
    expect(yearAt(area, 55)).toBe(FIRST_YEAR + 1);
    expect(yearAt(area, 400)).toBe(LAST_YEAR);
    expect(yearAt(area, -5)).toBe(FIRST_YEAR);
  });
});

describe('Mein digitales Jahr', () => {
  it('speichert und liest alle Einträge', () => {
    for (const s of [INTENSIVE, THRIFTY, encodeYear(averageYear())]) expect(encodeYear(decodeYear(s))).toBe(s);
    expect(decodeYear('')).toEqual(averageYear());
    expect(sumYear(decodeYear('io0'), MIX_NOW).total).toBe(0);
  });
  it('lässt Unlesbares aus und begrenzt Werte', () => {
    const y = decodeYear('tv1,99,99;xx3;lt999,2,0;??;mo1e9;cl99999;hy1,3,2');
    expect(y.tv).toEqual({ n: 1, hours: 24, years: YEARS_MAX });
    expect(y.lt).toEqual({ n: 30, hours: 2, years: YEARS_MIN });
    expect(y.cl.n).toBe(SERVICES.cl.max);
    expect(y.mo.n).toBe(0);
    // Das Smartphone ist immer an
    expect(y.hy.hours).toBe(24);
    expect(Number.isFinite(sumYear(y, MIX_NOW).total)).toBe(true);
  });
  it('ändert Felder in Stufen und bleibt in den Grenzen', () => {
    const y = averageYear();
    expect(stepEntry('fn', y.fn, 'n', 1).n).toBe(130);
    expect(stepEntry('fn', y.fn, 'n', -1).n).toBe(120);
    expect(stepEntry('st', { ...y.st, n: 0 }, 'n', -1).n).toBe(0);
    expect(stepEntry('tv', { ...y.tv, years: 0.5 }, 'years', -1).years).toBe(0.5);
    expect(stepEntry('tv', { ...y.tv, hours: 24 }, 'hours', 1).hours).toBe(24);
    for (const id of ITEM_IDS) {
      let e = y[id];
      for (let i = 0; i < 400; i++) e = stepEntry(id, e, 'n', 1);
      expect(e.n).toBeLessThanOrEqual(isDevice(id) ? 30 : SERVICES[id].max);
      for (let i = 0; i < 900; i++) e = stepEntry(id, e, 'n', -1);
      expect(e.n).toBe(0);
    }
  });
  it('vergleicht mit dem Durchschnitt beim selben Strommix', () => {
    const v = tv('de');
    const msg = (s: string, hidden = false) => yearMessage(v, { ...yearView(decodeYear(s), 'tv', 468), hidden }).text;
    expect(msg('')).toContain('etwa der Durchschnitt');
    expect(msg(INTENSIVE)).toContain('mehr als der Durchschnitt (739 kg)');
    expect(msg(THRIFTY)).toContain('weniger');
    expect(msg('io0')).toBe(STRINGS.de.yEmpty);
    expect(msg('', true)).toBe(STRINGS.de.yAsk);
    expect(averageTotal(0)).toBeCloseTo(sumYear(averageYear(), 0).made, 9);
  });
});

describe('Texte, Beispiele und Bilder', () => {
  it('hat alle Texte in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.en)).toEqual(Object.keys(STRINGS.de));
    for (const id of DEVICE_IDS) expect(IMAGES).toHaveProperty(DEVICES[id].image);
    for (const id of SERVICE_IDS) expect(IMAGES).toHaveProperty(SERVICES[id].image);
    for (const id of NET_IDS) expect(IMAGES).toHaveProperty(NETS[id].image);
  });
  it('schreibt kleine Mengen in Gramm', () => {
    expect(kgText(tv('de'), 0.35)).toBe('350 g');
    expect(kgText(tv('de'), 1.25)).toBe('1,3 kg');
    expect(kgText(tv('en'), 739.2)).toBe('739 kg');
    expect(gText(tv('de'), 2.55)).toBe('2,55 g');
  });
  it('benutzt in Beispielen nur gültige Werte', () => {
    for (const p of PRESETS) {
      const v = p.values as Record<string, string | number>;
      if (v.jd) expect(encodeYear(decodeYear(String(v.jd)))).toBe(v.jd);
      if (v.hq) expect(RATES as readonly number[]).toContain(Number(v.hq));
      if (v.gd) expect(DEVICE_IDS as readonly string[]).toContain(v.gd);
      if (v.hn) expect(NET_IDS as readonly string[]).toContain(v.hn);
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
        expect(s.de + s.en).not.toMatch(/undefined|NaN|\d\.\d{4}/);
      }
      if (t.options) {
        expect(new Set(t.options.map((o) => o.de)).size).toBe(t.options.length);
        expect(checkTask(t, String(t.answer + 1))).toBe('ok');
        expect(checkTask(t, String(((t.answer + 1) % t.options.length) + 1))).toBe('wrong');
      } else {
        expect(Number.isInteger(t.answer) && t.answer > 0, `Aufgabe ${n}: ${t.answer}`).toBe(true);
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      expect(checkTask(t, 'x')).toBe('invalid');
      expect(makeTask(n)).toEqual(t);
    }
  });
  it('fragen nur nach Maßnahmen mit klarem Abstand', () => {
    for (let k = 0; k < 6; k++) {
      const t = makeTask(k * TASK_COUNT + 12);
      const kg = t.options!.map((o) => savings().find((s) => s.name.de === o.de)!.kg);
      const rest = kg.filter((_, i) => i !== t.answer);
      expect(kg[t.answer]!).toBeGreaterThan(1.3 * Math.max(...rest));
    }
    for (const s of savings()) expect(s.kg).toBeGreaterThan(0);
  });
});
