/** Mikrocontroller: Board, Aufträge, Pulse, Wandler, Messreihen, Heizung, Internet der Dinge und Aufgaben. */
import { describe, expect, it } from 'vitest';
import { Formatter } from '../src/sim-core';
import { decodeSource, fill, parseProgram, printProgram } from '../src/sim-core/info';
import { DARK, digit, HEART, lit, MOON, pictureName, readProgram, runBoard, SUN, TICKS, type Env } from '../src/simulations/informatik/mikrocontroller/board';
import type { Lang } from '../src/simulations/informatik/mikrocontroller/common';
import { ceiling, CYCLE, HEAT, LOSS, LOSS_OPEN, MINUTES, simulate, WINDOW } from '../src/simulations/informatik/mikrocontroller/control';
import sim from '../src/simulations/informatik/mikrocontroller/index';
import { BYTES, CHANGES, motion, node, quiet, SENDS, SLOTS, slotTime } from '../src/simulations/informatik/mikrocontroller/iot';
import { hysteresis, latch, LEVELS, levelById, presses } from '../src/simulations/informatik/mikrocontroller/levels';
import { CATEGORIES, categoryOf, fieldOptions, PALETTE, paletteFor, variableNames } from '../src/simulations/informatik/mikrocontroller/palette';
import { PRESETS } from '../src/simulations/informatik/mikrocontroller/presets';
import { controlMessage } from '../src/simulations/informatik/mikrocontroller/scene-control';
import { iotMessage, iotView, lifetime } from '../src/simulations/informatik/mikrocontroller/scene-iot';
import { logMessage, logView } from '../src/simulations/informatik/mikrocontroller/scene-log';
import { activeLine, programMessage, programView } from '../src/simulations/informatik/mikrocontroller/scene-program';
import { pulseMessage, pulseView } from '../src/simulations/informatik/mikrocontroller/scene-pulse';
import { sensorMessage, sensorView } from '../src/simulations/informatik/mikrocontroller/scene-sensor';
import { clockTime, curve, CURVES, FREQS, INTERVALS, pulse, reading, SENSORS, series, SPAN } from '../src/simulations/informatik/mikrocontroller/signals';
import { STRINGS } from '../src/simulations/informatik/mikrocontroller/strings';
import { checkTask, makeTask, TASK_COUNT, type Task } from '../src/simulations/informatik/mikrocontroller/tasks';
import { IMAGES } from '../src/simulations/informatik/mikrocontroller/tiles';

const LANGS = ['de', 'en'] as const;
const tv = (lang: Lang) => ({
  lang,
  fmt: new Formatter(lang),
  tr: (key: string, vars: Record<string, string | number> = {}) => {
    const s = STRINGS[lang][key as keyof (typeof STRINGS)['de']];
    if (s === undefined) throw new Error(`Text fehlt: ${key}`);
    return fill(s, vars);
  },
});
const de = tv('de');
const clean = (s: string) => expect(s).not.toMatch(/undefined|NaN|null|[{}|]/);
const flat = (n: number) => Array.from({ length: TICKS }, () => n);
const presst = (...ts: number[]) => Array.from({ length: TICKS }, (_, t) => ts.includes(t));
const env = (o: Partial<Env> = {}): Env => ({ a: presst(), b: presst(), light: flat(100), temp: flat(20), ...o });
const run = (source: string, e: Env = env()) => runBoard(parseProgram(source), e);
const names = (source: string, e?: Env) => run(source, e).frames.map((f) => pictureName(f.leds));

describe('mikrocontroller: das Board', () => {
  it('zeigt Bilder und Ziffern, die man unterscheiden kann', () => {
    for (const p of [HEART, SUN, MOON, DARK]) expect(p).toHaveLength(25);
    const all = [HEART, SUN, MOON, DARK, ...Array.from({ length: 10 }, (_, n) => digit(n))].map((p) => p.map(Number).join(''));
    expect(new Set(all).size).toBe(14);
    expect(lit(HEART)).toBe(16);
    expect(pictureName(digit(7))).toBe('7');
    expect(pictureName(HEART.map((x, i) => (i === 12 ? !x : x)))).toBeNull();
  });
  it('lässt Zeit nur bei wait vergehen', () => {
    const r = run('show_heart()\nshow_sun()\nwait(2)\nclear()\nwait(1)');
    expect(r.frames).toHaveLength(TICKS);
    expect(r.frames.slice(0, 4).map((f) => pictureName(f.leds))).toEqual(['sun', 'sun', 'dark', 'dark']);
    expect(r.frames.map((f) => f.t)).toEqual(Array.from({ length: TICKS }, (_, i) => i));
    expect(r.ended).toBe(3);
    expect(r.frames[3]!.line).toBe(0);
    expect(r.frames[2]!.line).toBe(5);
  });
  it('behält LEDs und Motor, bis ein neuer Befehl kommt', () => {
    const r = run('led(0, 2)\nmotor(40)\nwait(3)\nled(4, 2)\nwait(20)');
    expect(r.frames[0]!.leds.flatMap((on, i) => (on ? [i] : []))).toEqual([10]);
    expect(r.frames[5]!.leds.flatMap((on, i) => (on ? [i] : []))).toEqual([10, 14]);
    expect(r.frames.every((f) => f.motor === 40)).toBe(true);
    // led(x, y): x nach rechts, y nach unten
    expect(run('led(3, 1)').frames[0]!.leds.indexOf(true)).toBe(8);
  });
  it('liest Sensoren und Taster zum richtigen Zeitpunkt', () => {
    const src = 'while True:\n    if button_a():\n        show_heart()\n    if button_b():\n        clear()\n    wait(1)';
    const r = names(src, env({ a: presst(3), b: presst(6) }));
    expect(r.map((n) => n === 'heart')).toEqual(Array.from({ length: TICKS }, (_, t) => t >= 3 && t < 6));
    // Wer lange wartet, verpasst den Tastendruck
    expect(names(src.replace('wait(1)', 'wait(2)'), env({ a: presst(3) }))).not.toContain('heart');
    const p = run('while True:\n    print(light() + temperature())\n    wait(5)', env({ light: flat(7) }));
    expect(p.printed).toEqual([0, 5, 10, 15, 20].map((t) => ({ t, text: '27' })));
    expect(p.frames[7]!.output).toEqual(['27', '27']);
  });
  it('bricht eine Schleife ohne wait mit einer Erklärung ab', () => {
    const r = run('while True:\n    show_heart()');
    expect(r.stuck).toBe(true);
    expect(r.frames).toHaveLength(TICKS);
    const s = programView('frei', 'while True:\n    show_heart()', 1, 0);
    for (const l of LANGS) expect(programMessage(tv(l), { ...s, hidden: false }).text).toBe(STRINGS[l].pStuck);
  });
  it('meldet falsche Werte und Schreibfehler', () => {
    for (const bad of ['led(5, 0)', 'led(0, -1)', 'motor(101)', 'motor(0.5)', 'wait(0)', 'wait(25)', 'show_number(10)', 'show_number("a")', 'fly()']) {
      const r = run(bad);
      expect(r.error, bad).not.toBeNull();
      expect(r.stuck).toBe(false);
      expect(r.frames).toHaveLength(TICKS);
      for (const l of LANGS) clean(programMessage(tv(l), { ...programView('frei', bad, 1, 0), hidden: false }).text);
    }
    expect(readProgram('while True\n    wait(1)').program).toBeNull();
    expect(programView('herz', 'while True\n    wait(1)', 1, 0).runs).toEqual([]);
    expect(run('').ended).toBe(0);
  });
  it('merkt sich Variablen, aber keine eigenen Befehle in der Anzeige', () => {
    const r = run('def blink():\n    show_heart()\n    wait(1)\nn = 2\nblink()\nn = n + 1\nblink()');
    expect(r.frames.slice(0, 2).map((f) => f.vars)).toEqual([[{ name: 'n', value: '2' }], [{ name: 'n', value: '3' }]]);
  });
});

describe('mikrocontroller: Aufträge', () => {
  it('sind lösbar, und kein Startprogramm löst sie schon', () => {
    for (const l of LEVELS) {
      expect(levelById(l.id)).toBe(l);
      expect(Object.keys(IMAGES)).toContain(l.image);
      for (const src of [l.starter, l.solution]) expect(printProgram(parseProgram(src).body).trim(), l.id).toBe(src);
      if (!l.check) continue;
      expect(programView(l.id, l.solution, 1, 0).solved, l.id).toBe(l.envs.length);
      expect(programView(l.id, l.starter, 1, 0).solved, l.id).toBe(0);
    }
    expect(LEVELS.map((l) => l.no)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9]);
    expect(levelById('gibt-es-nicht').id).toBe('herz');
  });
  it('haben zwei wirklich verschiedene Tage', () => {
    for (const l of LEVELS) {
      for (const e of l.envs) for (const row of [e.a, e.b, e.light, e.temp]) expect(row).toHaveLength(TICKS);
      if (l.envs.length > 1) expect(l.envs[0]).not.toEqual(l.envs[1]);
    }
    // Wer nur Tag 1 auswendig nachbaut, scheitert an Tag 2
    const cheat = 'show_number(0)\nwait(3)\nshow_number(1)\nwait(4)\nshow_number(2)\nwait(1)\nshow_number(3)\nwait(6)\nshow_number(4)\nwait(6)\nshow_number(5)';
    const s = programView('zaehler', cheat, 1, 0);
    expect(s.solved).toBe(1);
    expect(programMessage(de, { ...s, hidden: false }).text).toBe(de.tr('pOther', { n: 2 }));
  });
  it('enthalten alle Blöcke, die die Lösung braucht', () => {
    for (const l of LEVELS) {
      const cats = new Set(paletteFor(l.palette, parseProgram(l.starter).body).map((i) => i.category));
      for (const c of cats) expect(CATEGORIES.map((x) => x.id)).toContain(c);
      for (const id of l.palette) expect(Object.keys(PALETTE)).toContain(id);
      for (const st of parseProgram(l.solution).body) clean(categoryOf(st));
    }
    expect(variableNames(parseProgram(levelById('zaehler').solution).body)).toContain('count');
  });
  it('bieten im Blockfeld nur gültige Einträge an', () => {
    const body = parseProgram('while True:\n    if light() < 100:\n        wait(1)').body;
    const loop = body[0] as { body: typeof body };
    const cond = fieldOptions(body, 'cond' as Parameters<typeof fieldOptions>[1], loop.body[0]!);
    expect(cond.length).toBeGreaterThan(3);
  });
  it('nennen die erste Abweichung mit Zeitpunkt', () => {
    const miss = (id: string, day = 0) => programView(id, levelById(id).starter, 1, 0).misses[day]!;
    expect(miss('herz')).toMatchObject({ t: 2, want: { de: 'Herz' }, got: { de: 'LEDs aus' } });
    expect(miss('lauflicht')).toMatchObject({ t: 1, got: { de: '2 LEDs an' } });
    expect(miss('zaehler').t).toBe(3);
    expect(miss('luefter').want.de).toBe('Motor 0 %');
    expect(miss('logger')).toMatchObject({ t: 0, got: { de: 'keine Ausgabe' } });
    // Nachtlicht ohne Schleife: um 0 Uhr richtig, danach nie wieder geprüft
    const night = programView('nachtlicht', levelById('nachtlicht').starter, 1, 12);
    expect(night.runs[0]!.frames.map((f) => lit(f.leds) > 0)).toEqual(flat(1).map(Boolean));
    expect(night.misses[0]!.t).toBe(7);
    expect(programMessage(de, { ...night, hidden: false }).text).toContain(STRINGS.de.pEnded);
  });
  it('rechnen Schalter, Zähler und zwei Schwellen richtig', () => {
    const e = env({ a: presst(1, 2, 9), b: presst(5) });
    expect(latch(e).flatMap((on, t) => (on ? [t] : []))).toEqual([1, 2, 3, 4, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
    expect([0, 1, 2, 8, 23].map((t) => presses(e, t))).toEqual([0, 1, 2, 2, 3]);
    expect(hysteresis([25, 26, 27, 25, 24, 23, 25], 24, 26)).toEqual([false, false, true, true, true, false, false]);
    expect(hysteresis([25], 24, 26, true)).toEqual([true]);
    // Zwei Schwellen schalten auf dem unruhigen Tag seltener als eine
    const temps = levelById('regler').envs[0]!.temp;
    const changes = (x: boolean[]) => x.filter((on, i) => i > 0 && on !== x[i - 1]).length;
    expect(changes(hysteresis(temps, 24, 26))).toBeLessThan(changes(temps.map((x) => x > 25)));
  });
  it('verraten im Aufgabenlink nichts', () => {
    const s = { ...programView('zaehler', levelById('zaehler').solution, 1, 8), hidden: true };
    expect(activeLine(s)).toBe(0);
    expect(programMessage(de, s)).toEqual({ text: de.tr('pAsk', { t: 8 }), tone: 'info' });
  });
});

describe('mikrocontroller: Pulse und Messwerte', () => {
  it('Pulse: Zeiten, Mittelwert und Zahl passen zusammen', () => {
    expect(pulse(30, 100)).toMatchObject({ period: 10, on: 3, off: 7, value: 77, flicker: false });
    expect(pulse(30, 100).mean).toBeCloseTo(0.99, 9);
    for (const f of FREQS)
      for (let d = 0; d <= 100; d += 5) {
        const q = pulse(d, f);
        expect(q.on + q.off).toBeCloseTo(1000 / f, 9);
        expect(q.flicker).toBe(f < 50 && d > 0 && d < 100);
      }
    expect([pulse(100, 2).value, pulse(0, 2).value, pulse(-5, 3).duty, pulse(400, 3).freq]).toEqual([255, 0, 0, 100]);
  });
  it('Wandler: gleiche Stufen, kleinste und größte Zahl', () => {
    expect(reading('dreh', 50, 3)).toMatchObject({ number: 4, levels: 8, real: 135, step: 33.75 });
    expect(reading('licht', 40, 3)).toMatchObject({ number: 3, back: 43.75 });
    expect(reading('temperatur', 55, 10)).toMatchObject({ number: 563, real: 23 });
    for (const s of SENSORS)
      for (let b = 1; b <= 10; b++) {
        expect([reading(s, 0, b).number, reading(s, 100, b).number]).toEqual([0, 2 ** b - 1]);
        for (let x = 0; x <= 100; x++) {
          const r = reading(s, x, b);
          expect(Math.abs(r.error)).toBeLessThanOrEqual(r.step / 2 + 1e-6);
          if (x > 0) expect(r.number).toBeGreaterThanOrEqual(reading(s, x - 1, b).number);
        }
      }
    // Prozentwerte genau auf einer Stufengrenze rutschen nicht nach unten
    expect([25, 50, 75].map((x) => reading('licht', x, 2).number)).toEqual([1, 2, 3]);
  });
  it('Messreihe: Zahl der Werte, Mittelwert und Schwelle', () => {
    for (const id of CURVES)
      for (const e of INTERVALS) {
        const s = series(id, e, 20);
        expect(s.points).toHaveLength(SPAN / e + 1);
        expect(s.min).toBeGreaterThanOrEqual(s.realMin);
        expect(s.max).toBeLessThanOrEqual(s.realMax);
        expect(s.mean).toBeCloseTo(s.points.reduce((a, p) => a + p.value, 0) / s.points.length, 9);
        expect(s.above).toBe(s.points.filter((p) => p.value > 20).length);
      }
    expect(series('zimmer', 30, 22)).toMatchObject({ min: 18, max: 23, above: 5 });
  });
  it('Messreihe: Zu seltenes Messen übersieht Lüften und Kompressor', () => {
    const fridge = series('kuehlschrank', 60, 7);
    expect(new Set(fridge.points.map((p) => p.value))).toEqual(new Set([5.8]));
    expect([fridge.realMin, fridge.realMax]).toEqual([4, 8]);
    expect(series('kuehlschrank', 5, 7)).toMatchObject({ min: 4, max: 8 });
    expect(series('fenster', 60, 20).min).toBeGreaterThan(series('fenster', 10, 20).min + 2);
    // Vor dem Lüften sind beide Zimmerkurven gleich
    for (let m = 0; m <= 140; m += 20) expect(curve('fenster', m)).toBe(curve('zimmer', m));
    expect([0, 90, 360].map(clockTime)).toEqual(['8:00', '9:30', '14:00']);
  });
});

describe('mikrocontroller: Steuern und Regeln', () => {
  const heat = (o: Partial<Parameters<typeof simulate>[0]> = {}) => simulate({ mode: 'regeln', target: 20, gap: 1, outside: 5, window: false, share: 6, ...o });
  it('folgt Minute für Minute dem Zimmermodell', () => {
    for (const mode of ['regeln', 'steuern'])
      for (const window of [false, true]) {
        const r = heat({ mode, window });
        expect(r.temp).toHaveLength(MINUTES + 1);
        r.on.forEach((on, m) => {
          const loss = window && m >= WINDOW[0] && m < WINDOW[1] ? LOSS_OPEN : LOSS;
          expect(r.temp[m + 1]).toBeCloseTo(r.temp[m]! + (on ? HEAT : 0) - loss * (r.temp[m]! - 5), 9);
          if (mode === 'steuern') expect(on).toBe(m % CYCLE < 6);
          else if (r.temp[m]! < 19.5) expect(on).toBe(true);
          else if (r.temp[m]! > 20.5) expect(on).toBe(false);
        });
        expect(r.heating).toBe(r.on.filter(Boolean).length);
      }
  });
  it('Regeln hält den Bereich, auch nach dem Lüften; Steuern nicht', () => {
    const r = heat();
    expect([r.min, r.max].map((x) => Math.round(x * 10) / 10)).toEqual([19.4, 20.6]);
    expect(r.switches).toBe(32);
    const [open, clock] = [heat({ window: true }), heat({ mode: 'steuern', window: true })];
    expect(open.temp[140]).toBeGreaterThan(19);
    expect(clock.temp[140]).toBeLessThan(18);
    expect(Math.round(clock.min * 10) / 10).toBe(13.4);
  });
  it('schaltet ohne Abstand ständig, mit großem Abstand selten', () => {
    const n = [0, 1, 2, 4].map((gap) => heat({ gap }).switches);
    expect(n[0]).toBe(131);
    expect([...n].sort((a, b) => b - a)).toEqual(n);
  });
  it('kennt die Grenze der Heizung', () => {
    expect(ceiling(-10)).toBeCloseTo(15, 9);
    const cold = heat({ outside: -10, target: 22 });
    expect(cold.on.every(Boolean)).toBe(true);
    expect(cold.max).toBeLessThan(16);
    expect(controlMessage(de, { ...cold, hidden: false }).tone).toBe('no');
    expect(heat({ mode: 'steuern', share: 0 }).switches).toBe(0);
    expect(heat({ target: Number.NaN, gap: 99 })).toMatchObject({ target: 20, gap: 4 });
  });
});

describe('mikrocontroller: Internet der Dinge', () => {
  it('zählt Nachrichten, Bytes und Batterietage', () => {
    expect(SENDS.map((e) => node(e, 'server', 'ok').messages)).toEqual([1440, 288, 96, 24]);
    const n = node(15, 'server', 'ok');
    expect(n.bytes).toBe(96 * BYTES);
    expect(n.use).toBeCloseTo(3.12, 9);
    expect(Math.round(n.days)).toBe(641);
    expect(node(15, 'lokal', 'ok').messages).toBe(CHANGES);
    expect(CHANGES).toBe(8);
    expect(lifetime(de, n.days)).toContain('641');
    expect(lifetime(de, node(15, 'lokal', 'ok').days)).toBe(STRINGS.de.yearsMax);
  });
  it('die Lampe reagiert nur mit Server oder eigener Entscheidung', () => {
    expect(['server', 'lokal'].flatMap((w) => ['ok', 'aus'].map((l) => node(15, w, l).lamp))).toEqual([true, false, true, true]);
    expect(node(15, 'server', 'aus').known.every((x) => x === null)).toBe(true);
    expect(quiet(node(15, 'server', 'aus').known)).toBeNull();
  });
  it('die Meldungen verraten die leere Wohnung', () => {
    const e = iotView(15, 'server', 'ok').empty!;
    expect([slotTime(e.from), slotTime(e.to)]).toEqual(['8:00', '16:30']);
    for (let i = e.from; i < e.to; i++) expect(motion(i)).toBe(false);
    expect(iotView(15, 'lokal', 'ok').empty).toEqual(e);
    // Seltener senden: ungenauer, aber der Vormittag bleibt erkennbar
    const rough = iotView(60, 'server', 'ok');
    expect(rough.known.filter((x) => x !== null)).toHaveLength(SLOTS / 4);
    expect(rough.empty!.to - rough.empty!.from).toBeGreaterThan(20);
  });
});

describe('mikrocontroller: Aufgaben', () => {
  const tasks = Array.from({ length: 240 }, (_, i) => makeTask(i + 1));
  const of = (kind: number) => tasks.filter((t) => t.kind === kind);
  const lines = (t: Task) => t.figure!.map((s) => (typeof s === 'string' ? s : s.de));
  const nums = (s: string) => (s.match(/\d+/g) ?? []).map(Number);
  it('haben genau eine richtige Antwort und vollständige Texte', () => {
    for (const t of tasks) {
      expect(t.kind).toBe(((t.n - 1) % TASK_COUNT) + 1);
      expect(t.level).toBe(t.kind <= 6 ? 'basic' : 'advanced');
      expect(Number.isInteger(t.answer), `${t.n}`).toBe(true);
      if (t.options) {
        const right = t.options.map((_, i) => checkTask(t, String(i + 1))).filter((x) => x === 'ok');
        expect(right).toHaveLength(1);
      } else {
        expect(checkTask(t, String(t.answer))).toBe('ok');
        expect(checkTask(t, String(t.answer + 1))).toBe('wrong');
      }
      for (const bad of ['', 'x', '-1', '1,5']) expect(checkTask(t, bad)).toBe('invalid');
      for (const l of LANGS) {
        for (const s of [t.question[l], t.solution[l]]) clean(s);
        if (t.options) expect(new Set(t.options.map((o) => o[l])).size, `${t.n}`).toBe(4);
      }
    }
  });
  it('Programme: Das Board kommt auf dieselben Werte', () => {
    for (const t of of(2)) {
      const f = lines(t);
      const pressed = f[6]!.split(' ').flatMap((x, i) => (x === 'ja' ? [i] : []));
      const r = run(f.slice(0, 5).join('\n'), env({ a: presst(...pressed) }));
      expect(r.frames[5]!.vars).toEqual([{ name: 'count', value: String(t.answer) }]);
    }
    for (const t of of(3)) expect(run(lines(t).join('\n'), env({ temp: flat(nums(t.question.de)[0]!) })).frames[0]!.motor).toBe(t.answer);
    for (const t of of(6)) {
      const at = run(t.options![t.answer]!.de).frames[0]!.leds.indexOf(true);
      expect(lines(t).join(' ').split(' ').indexOf('#')).toBe(at);
    }
    for (const t of of(10)) expect(run(lines(t).join('\n')).frames[0]!.vars.find((v) => v.name === 'n')!.value).toBe(String(t.answer));
  });
  it('Rechnungen stimmen unabhängig nachgerechnet', () => {
    for (const t of of(4)) {
      const [a, b] = nums(t.question.de);
      // Messen wirklich abzählen
      let n = 1;
      if (t.question.de.startsWith('Ein Controller')) {
        for (let m = b!; m <= a! * 60; m += b!) n++;
        expect(t.answer).toBe(n);
      } else expect(t.answer / b! + 1).toBe(a);
    }
    for (const t of of(7)) {
      const q = nums(t.question.de);
      if (q.length === 1) expect(t.answer).toBe(2 ** q[0]! - 1);
      else {
        const [, , levels, bits, , volt] = q;
        expect(levels).toBe(2 ** bits!);
        // Die Stufe enthält den Wert
        expect((t.answer * 8) / levels!).toBeLessThanOrEqual(volt!);
        expect(((t.answer + 1) * 8) / levels!).toBeGreaterThan(volt!);
      }
    }
    for (const t of of(8)) {
      const [a, b] = nums(t.question.de);
      expect(t.question.de.startsWith('Ein Puls') ? (t.answer * a!) / 100 : (a! * b!) / 100).toBe(t.question.de.startsWith('Ein Puls') ? b : t.answer);
    }
    for (const t of of(9)) {
      const temp = nums(lines(t)[0]!);
      const src = levelById('regler').solution;
      const r = run(src, env({ temp: [...temp, ...flat(20)].slice(0, TICKS) }));
      expect(r.frames.slice(0, 7).filter((f) => f.motor > 0)).toHaveLength(t.answer);
    }
    for (const t of of(11)) {
      const [a, b] = nums(t.question.de);
      expect(t.answer).toBe(t.question.de.startsWith('Die Batterie') ? a! / b! : (1440 / a!) * b!);
    }
  });
  it('zeigen Auswahlaufgaben mit wechselnder Stelle der richtigen Antwort', () => {
    for (const k of [1, 5, 6, 12]) expect(new Set(of(k).map((t) => t.answer)).size).toBeGreaterThan(2);
  });
});

describe('mikrocontroller: Texte und Beispiele', () => {
  it('haben gleiche Schlüssel in beiden Sprachen', () => {
    expect(Object.keys(STRINGS.de)).toEqual(Object.keys(STRINGS.en));
    expect(sim.id).toBe('mikrocontroller');
  });
  it('bilden in jeder Lage eine vollständige Meldung', () => {
    for (const l of LANGS) {
      const v = tv(l);
      for (const hidden of [false, true]) {
        for (const a of [0, 30, 100]) for (const f of FREQS) clean(pulseMessage(v, { ...pulseView(a, f), hidden }).text);
        for (const s of SENSORS) for (const b of [1, 3, 10]) clean(sensorMessage(v, { ...sensorView(s, 37, b), hidden }).text);
        for (const c of CURVES) for (const e of INTERVALS) clean(logMessage(v, { ...logView(c, e, 20, 99, true), hidden }).text);
        for (const mode of ['steuern', 'regeln'])
          for (const window of [false, true]) for (const gap of [0, 1]) for (const outside of [-10, 5, 15]) clean(controlMessage(v, { ...simulate({ mode, target: 20, gap, outside, window, share: 6 }), hidden }).text);
        for (const e of SENDS) for (const w of ['server', 'lokal']) for (const k of ['ok', 'aus']) clean(iotMessage(v, { ...iotView(e, w, k), hidden }).text);
        for (const x of LEVELS) for (const src of [x.starter, x.solution]) clean(programMessage(v, { ...programView(x.id, src, 2, 23), hidden }).text);
      }
    }
  });
  it('zeigen in den Voreinstellungen, was sie versprechen', () => {
    const get = (id: string) => PRESETS.find((p) => p.id === id)!.values as Record<string, string | number | boolean>;
    const view = (id: string) => {
      const p = get(id);
      return programView(String(p.lv), p.prg ? decodeSource(String(p.prg)) : levelById(String(p.lv)).starter, Number(p.pd), Number(p.pt));
    };
    expect([view('lauflicht').solved, view('regler').solved, view('herz').solved, view('nachtlicht').solved]).toEqual([1, 2, 0, 0]);
    expect(view('haengt').runs[0]!.stuck).toBe(true);
    expect(pulse(Number(get('flackern').ad), Number(get('flackern').af)).flicker).toBe(true);
    expect(pulse(Number(get('dimmen').ad), Number(get('dimmen').af)).flicker).toBe(false);
    const f = get('verpasst');
    const s = series('kuehlschrank', Number(f.me), Number(f.ml));
    expect([s.above, s.max < s.realMax]).toEqual([0, true]);
    expect(PRESETS.length).toBeGreaterThanOrEqual(8);
    expect(new Set(PRESETS.map((p) => p.id)).size).toBe(PRESETS.length);
  });
});
