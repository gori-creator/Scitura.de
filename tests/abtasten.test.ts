/** Analog und digital: Abtasten, Stufen, Rundungsfehler, falsche Töne, Dateigröße, Karten, Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { fill } from '../src/sim-core/info';
import { nearestSample, plotRect, xAt, yAt } from '../src/simulations/informatik/abtasten/chart';
import { PRESETS } from '../src/simulations/informatik/abtasten/presets';
import { aliasMessage, aliasView, wave } from '../src/simulations/informatik/abtasten/scene-alias';
import { quantMessage, quantView } from '../src/simulations/informatik/abtasten/scene-quant';
import { missesPeak, rateText, sampleMessage, sampleView, timeOf, withUnit } from '../src/simulations/informatik/abtasten/scene-sample';
import { duration, sizeMessage, sizeView } from '../src/simulations/informatik/abtasten/scene-size';
import { ITEMS, nextOpen, readAnswers, setAnswer, sortMessage, sortView } from '../src/simulations/informatik/abtasten/scene-sort';
import {
  bitRate,
  codeOf,
  curveAt,
  CURVES,
  fileBytes,
  filledAt,
  fitOf,
  foldedTone,
  heardTone,
  heldAt,
  joinedAt,
  levelOf,
  levels,
  levelValue,
  MAX_BITS,
  MAX_SAMPLES,
  peakOf,
  PROFILES,
  sampleCurve,
  SCALES,
  stepOf,
  toScale,
} from '../src/simulations/informatik/abtasten/signal';
import { STRINGS } from '../src/simulations/informatik/abtasten/strings';
import { checkTask, makeTask, TASK_COUNT } from '../src/simulations/informatik/abtasten/tasks';

const LANGS = ['de', 'en'] as const;
const tv = (lang: 'de' | 'en') => ({ lang, fmt: new Formatter(lang), tr: (key: string, vars: Record<string, string | number> = {}) => fill(STRINGS[lang][key as keyof (typeof STRINGS)['de']], vars) });
const de = tv('de');

describe('abtasten: Kurven', () => {
  it('bleiben immer innerhalb der Skala', () => {
    for (const c of CURVES)
      for (let i = 0; i <= 2000; i++) {
        const u = curveAt(c, i / 2000);
        expect(u >= 0 && u <= 1, `${c} ${i}`).toBe(true);
      }
  });
  it('haben die beschriebenen Eigenschaften', () => {
    // 200 Hz: zwei Schwingungen in 10 ms
    expect(curveAt('ton', 0.125)).toBeCloseTo(0.95, 10);
    expect(curveAt('ton', 0.1)).toBeCloseTo(curveAt('ton', 0.6), 10);
    const temps = Array.from({ length: 24 }, (_, h) => curveAt('temp', h / 24));
    expect(temps.indexOf(Math.min(...temps))).toBe(5);
    expect(temps.indexOf(Math.max(...temps))).toBe(16);
    // Zwei gleiche Herzschläge in 2 s
    expect(curveAt('herz', 0.19)).toBeCloseTo(curveAt('herz', 0.69), 10);
    expect(toScale('herz', peakOf('herz'))).toBeCloseTo(1.25, 2);
  });
  it('rechnet auf die Skala um', () => {
    expect([toScale('temp', 0), toScale('temp', 0.5), toScale('temp', 1)]).toEqual([0, 15, 30]);
    expect([toScale('ton', 0), toScale('ton', 1)]).toEqual([-100, 100]);
    for (const c of CURVES) expect(SCALES[c].span % SCALES[c].step).toBe(0);
  });
});

describe('abtasten: Messwerte', () => {
  it('liegen in gleichen Abständen, der erste am Anfang', () => {
    for (const n of [4, 7, 64]) {
      const s = sampleCurve('klang', n);
      expect(s).toHaveLength(n);
      s.forEach((u, i) => expect(u).toBe(curveAt('klang', i / n)));
    }
  });
  it('füllt Lücken als Treppe oder mit Strecken', () => {
    const s = [0, 1, 0.5, 0.5];
    expect([0, 0.24, 0.25, 0.49, 0.5, 1].map((t) => heldAt(s, t))).toEqual([0, 0, 1, 1, 0.5, 0.5]);
    expect([0, 0.125, 0.25, 0.375, 0.5, 1].map((t) => joinedAt(s, t))).toEqual([0, 0.5, 1, 0.75, 0.5, 0.5]);
    expect(filledAt('linie', s, 0.125)).toBe(0.5);
    expect(filledAt('treppe', s, 0.125)).toBe(0);
    expect([heldAt([], 0.5), joinedAt([], 0.5)]).toEqual([0, 0]);
    // An jedem Messpunkt stimmen beide genau
    for (const n of [4, 10, 48]) sampleCurve('temp', n).forEach((u, i, list) => expect([heldAt(list, i / n), joinedAt(list, i / n)].map((x) => x.toFixed(9))).toEqual([u, u].map((x) => x.toFixed(9))));
  });
  it('kommt mit mehr Messwerten näher an die Kurve', () => {
    for (const c of ['ton', 'klang', 'temp'] as const)
      for (const f of ['treppe', 'linie'] as const) {
        const gaps = [16, 32, 64].map((n) => sampleView(c, n, 1, f).gap);
        expect(gaps[0]! > gaps[1]! && gaps[1]! > gaps[2]!, `${c} ${f}`).toBe(true);
      }
  });
  it('verfehlt die Spitze des Herzschlags je nach Zeitpunkt', () => {
    const missed = [10, 16, 24, 32].map((n) => missesPeak(sampleView('herz', n, 1)));
    expect(missed).toEqual([true, false, true, false]);
    // Ab 58 Messwerten geht hier keine Spitze mehr verloren
    for (let n = 58; n <= MAX_SAMPLES; n++) expect(sampleView('herz', n, 1).seen).toBeGreaterThan(0.4);
  });
  it('meldet alle Fälle', () => {
    const say = (c: (typeof CURVES)[number], n: number, f: 'treppe' | 'linie' = 'treppe', hidden = false) => sampleMessage(de, { ...sampleView(c, n, 1, f), hidden });
    expect(say('herz', 10).text).toBe('Die Spitze fehlt: Die Kurve erreicht 1,25 mV, der höchste Messwert ist nur 0,25 mV.');
    expect(say('ton', 4).text).toBe('Alle Messwerte sind gleich (0 %): Von der Schwingung ist nichts gespeichert.');
    expect(say('ton', 16).text).toContain('grobe Treppe');
    expect(say('ton', 64).tone).toBe('ok');
    expect(say('ton', 10, 'linie').text).toContain('geraten');
    expect(say('ton', 64, 'linie').text).toContain('Strecken');
    expect(say('ton', 16, 'treppe', true).text).toContain('Skizziere');
  });
  it('schreibt Rate, Zeit und Werte mit Einheit', () => {
    expect(rateText(de, 'ton', 16)).toBe('1600 Messwerte je Sekunde');
    expect(rateText(de, 'herz', 10)).toBe('5 Messwerte je Sekunde');
    expect(rateText(de, 'temp', 24)).toBe('alle 60 Minuten ein Messwert');
    expect(timeOf(de, 'temp', 39, 64)).toBe('14:38');
    expect(timeOf(de, 'ton', 2, 16)).toBe('1,25 ms');
    expect(withUnit(de, 'temp', 0.5)).toBe('15 °C');
  });
  it('findet den angetippten Messpunkt', () => {
    for (const compact of [true, false]) {
      const p = plotRect(compact, { x: 0, y: 0, w: compact ? 344 : 760, h: compact ? 616 : 490 });
      for (const n of [4, 16, 64]) for (let i = 0; i < n; i++) expect(nearestSample(p, xAt(p, i / n), n)).toBe(i);
      expect(nearestSample(p, p.x - 50, 16)).toBe(0);
      expect(nearestSample(p, p.x + p.w + 50, 16)).toBe(15);
      expect(yAt(p, 0)).toBeGreaterThan(yAt(p, 1));
    }
    // Sehr kleine Bühne: keine negativen Maße
    expect(plotRect(true, { x: 0, y: 0, w: 10, h: 5 }).w).toBeGreaterThan(0);
  });
});

describe('abtasten: Quantisieren', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(levels(3)).toBe(8);
    expect(codeOf(levelOf(5.3 / 7, 3), 3)).toBe('101');
    expect(stepOf('temp', 4)).toBe(2);
    expect(codeOf(2, 8)).toBe('00000010');
  });
  it('rundet zur nächsten Stufe, genau in der Mitte nach oben', () => {
    expect([0, 0.49, 0.5, 1].map((u) => levelOf(u, 1))).toEqual([0, 0, 1, 1]);
    expect([-0.2, 1.3].map((u) => levelOf(u, 4))).toEqual([0, 15]);
    for (let b = 1; b <= MAX_BITS; b++) for (let k = 0; k < levels(b); k++) expect(levelOf(levelValue(k, b), b)).toBe(k);
  });
  it('macht nie mehr als eine halbe Stufe Fehler', () => {
    for (const c of CURVES)
      for (let b = 1; b <= MAX_BITS; b++) {
        const s = quantView(c, MAX_SAMPLES, 1, b);
        expect(s.worst).toBeLessThanOrEqual(stepOf(c, b) / 2 + 1e-9);
        s.samples.forEach((u, i) => {
          // Keine andere Stufe liegt näher
          const best = Math.min(...Array.from({ length: levels(b) }, (_, k) => Math.abs(u - levelValue(k, b))));
          expect(Math.abs(u - s.values[i]!)).toBeCloseTo(best, 9);
          expect(codeOf(s.ks[i]!, b)).toHaveLength(b);
          expect(parseInt(codeOf(s.ks[i]!, b), 2)).toBe(s.ks[i]);
        });
      }
  });
  it('meldet Messwert, Stufe und Bits', () => {
    const s = quantView('ton', 16, 3, 3);
    expect(quantMessage(de, { ...s, hidden: false }).text).toBe('90 % wird auf Stufe 7 gerundet und als 111 gespeichert. Zurückgerechnet ergibt das 100 %.');
    expect(quantMessage(de, { ...s, hidden: true }).text).not.toContain('111');
    expect(quantView('ton', 8, 40, 3).k).toBe(7);
  });
});

describe('abtasten: zu selten gemessen', () => {
  it('findet einen Ton, der durch alle Messpunkte geht', () => {
    for (let f = 100; f <= 2000; f += 100)
      for (let rate = 500; rate <= 5000; rate += 100) {
        const g = foldedTone(f, rate);
        expect(Math.abs(g)).toBeLessThanOrEqual(rate / 2);
        for (let i = 0; i < 12; i++) expect(wave(g, i / rate)).toBeCloseTo(wave(f, i / rate), 8);
        if (fitOf(f, rate) === 'ok') expect(heardTone(f, rate)).toBe(f);
        else expect(heardTone(f, rate)).toBeLessThan(f);
        // Still ist es genau dann, wenn alle Messwerte null sind
        const silent = Array.from({ length: 12 }, (_, i) => Math.abs(wave(f, i / rate) - 0.5)).every((x) => x < 1e-9);
        expect(heardTone(f, rate) === 0).toBe(silent);
      }
  });
  it('meldet richtig, falsch, genau doppelt und still', () => {
    const say = (f: number, r: number, hidden = false) => aliasMessage(de, { ...aliasView(f, r), hidden });
    expect(say(700, 1000).text).toBe('1000 ist weniger als 2 · 700. Aus 700 Hz wird ein falscher Ton mit 300 Hz.');
    expect(say(400, 1000)).toEqual({ text: '1000 ist mehr als 2 · 400. Der Ton mit 400 Hz bleibt erhalten.', tone: 'ok' });
    expect(say(500, 1000).text).toContain('Genau doppelt reicht nicht');
    expect(say(1000, 1000).text).toContain('Nulldurchgang');
    expect(say(1500, 1000).text).toContain('Nulldurchgang');
    expect(say(700, 1000, true).text).not.toContain('300');
  });
});

describe('abtasten: Dateigröße', () => {
  it('rechnet die Prüfwerte aus dem Steckbrief', () => {
    expect(bitRate({ ...PROFILES.cd, seconds: 1 })).toBe(1_411_200);
    expect(fileBytes({ ...PROFILES.cd, seconds: 60 })).toBe(10_584_000);
    expect(fileBytes({ ...PROFILES.telefon, seconds: 60 })).toBe(480_000);
  });
  it('verdoppelt sich mit jedem Faktor', () => {
    const r = { rate: 8000, bits: 8, channels: 1, seconds: 30 };
    for (const key of ['rate', 'bits', 'channels', 'seconds'] as const) expect(fileBytes({ ...r, [key]: r[key] * 2 })).toBe(2 * fileBytes(r));
  });
  it('vergleicht mit der CD', () => {
    const say = (rate: number, bits: number, channels: number) => sizeMessage(de, { ...sizeView({ rate, bits, channels, seconds: 60 }), hidden: false }).text;
    expect(say(44_100, 16, 2)).toBe('10,6 MB: so groß wie auf einer CD.');
    expect(say(8000, 8, 1)).toBe('480 kB: Auf einer CD wäre die Aufnahme 22,1-mal so groß.');
    expect(say(96_000, 24, 2)).toBe('34,6 MB: Das ist 3,3-mal so viel wie auf einer CD.');
    expect([10, 60, 90, 600].map(duration)).toEqual(['10 s', '1 min', '1 min 30 s', '10 min']);
  });
});

describe('abtasten: Karten', () => {
  it('liest und setzt Antworten', () => {
    expect(readAnswers('ax-d')).toEqual(['a', '-', '-', 'd', '-', '-', '-', '-', '-', '-']);
    expect(setAnswer('', 2, 'd')).toBe('--d');
    expect(setAnswer('--d', 0, 'a')).toBe('a-d');
    expect(setAnswer('ad', 99, 'a')).toBe('ad');
    const all = ITEMS.map((i) => i.kind).join('');
    expect(sortView(all, 1)).toMatchObject({ done: 10, right: 10 });
    expect(sortView('', 99).i).toBe(9);
  });
  it('springt zur nächsten offenen Karte', () => {
    expect(nextOpen(readAnswers('aa-a'), 0)).toBe(3);
    expect(nextOpen(readAnswers('-aaaaaaaaa'), 4)).toBe(1);
    expect(nextOpen(readAnswers('aaaaaaaaaa'), 9)).toBe(1);
  });
  it('erklärt jede Karte in beiden Sprachen und verrät verdeckt nichts', () => {
    for (const lang of LANGS)
      ITEMS.forEach((item, i) => {
        const wrong = setAnswer('', i, item.kind === 'a' ? 'd' : 'a');
        const open = { ...sortView('', i + 1), hidden: false };
        expect(sortMessage(tv(lang), open).tone).toBe('info');
        expect(sortMessage(tv(lang), { ...sortView(setAnswer('', i, item.kind), i + 1), hidden: false }).tone).toBe('ok');
        expect(sortMessage(tv(lang), { ...sortView(wrong, i + 1), hidden: false }).tone).toBe('no');
        expect(sortMessage(tv(lang), { ...sortView(wrong, i + 1), hidden: true }).tone).toBe('info');
      });
    expect(ITEMS.filter((i) => i.kind === 'a')).toHaveLength(5);
  });
});

describe('abtasten: Üben', () => {
  const tasks = Array.from({ length: 144 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const nums = (s: string) => (s.replace(/(\d)\u202f(?=\d{3})/g, '$1').match(/\d+(,\d+)?/g) ?? []).map((x) => Number(x.replace(',', '.')));
  const chosen = (t: (typeof tasks)[number]) => t.options![t.answer]!.de;
  it('hat 12 Arten auf zwei Niveaus mit genau einer richtigen Antwort', () => {
    expect(new Set(tasks.map((t) => t.kind)).size).toBe(TASK_COUNT);
    for (const t of tasks) {
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(checkTask(t, t.options ? String(t.answer + 1) : String(t.answer))).toBe('ok');
      expect(checkTask(t, '')).toBe('invalid');
      if (!t.options) expect(Number.isInteger(t.answer) && t.answer > 0).toBe(true);
      else for (const l of LANGS) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
    }
  });
  it('rechnet die Zahlenaufgaben nach', () => {
    for (const t of of(1)) expect(t.answer).toBe(nums(t.question.de).reduce((a, b) => a * b, 1));
    for (const t of of(2)) expect(t.answer).toBe(2 ** nums(t.question.de)[0]!);
    for (const t of of(5)) {
      const [m, h] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe((60 * h) / m);
    }
    for (const t of of(7)) {
      const [rate, bits, s] = nums(t.question.de) as [number, number, number];
      expect(t.answer).toBe((rate * bits * s) / 8);
    }
    for (const t of of(9)) {
      const [f, rate] = nums(t.question.de) as [number, number];
      expect(t.answer).toBe(rate - f);
      expect(2 * f).toBeGreaterThan(rate);
    }
    for (const t of of(10)) {
      const n = nums(t.question.de)[0]!;
      expect(2 ** t.answer >= n && 2 ** (t.answer - 1) < n).toBe(true);
    }
    for (const t of of(11)) {
      const [, top, bits] = nums(t.question.de) as [number, number, number];
      expect(t.answer).toBe(top / (2 ** bits - 1) / 2);
    }
  });
  it('hat bei den Auswahlaufgaben wirklich die richtige Antwort', () => {
    for (const t of of(4)) {
      const x = nums(t.question.de).at(-1)!;
      const [k, code] = chosen(t).split(', also ');
      expect(Math.round(x)).toBe(Number(k));
      expect(parseInt(code!, 2)).toBe(Number(k));
    }
    for (const t of of(8)) {
      const f = nums(t.question.de)[0]!;
      const enough = t.options!.map((o) => nums(o.de)[0]! > 2 * f);
      expect(enough.filter(Boolean)).toHaveLength(1);
      expect(enough[t.answer]).toBe(true);
    }
  });
  it('füllt alle Platzhalter in beiden Sprachen', () => {
    for (const t of tasks) for (const l of LANGS) for (const s of [t.question[l], t.solution[l]]) expect(s).not.toMatch(/undefined|NaN|\{|\}/);
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
  });
  it('zeigt in den Beispielen, was der Name verspricht', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number>;
    expect(missesPeak(sampleView('herz', Number(get('heart').sn), 1))).toBe(true);
    expect(fitOf(Number(get('wrong').af), Number(get('wrong').ar))).toBe('wrong');
    expect(heardTone(Number(get('silent').af), Number(get('silent').ar))).toBe(0);
    expect(fitOf(Number(get('enough').af), Number(get('enough').ar))).toBe('ok');
  });
});
