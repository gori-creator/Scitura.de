/** Aufträge zum Programmieren: Startprogramm, Musterlösung, zwei Umgebungen und Prüfung je Zeitpunkt. */
import { txt, type Txt } from '../../../sim-core/info';
import { digit, HEART, lit, pictureName, TICKS, type Env, type Frame, type Run } from './board';

const NONE = Array.from({ length: TICKS }, () => false);
const at = (...ticks: number[]): boolean[] => NONE.map((_, t) => ticks.includes(t));
const DAY = [10, 8, 8, 9, 14, 40, 90, 130, 170, 200, 220, 235, 240, 235, 215, 190, 150, 105, 60, 30, 15, 12, 10, 10];
const CLOUDY = [12, 10, 9, 10, 12, 25, 60, 95, 120, 140, 95, 80, 110, 150, 130, 98, 85, 70, 40, 20, 12, 10, 10, 10];
const WARM = [19, 19, 18, 18, 19, 20, 21, 22, 24, 25, 26, 27, 28, 28, 27, 27, 26, 25, 24, 23, 22, 21, 20, 20];
const JITTER = [22, 23, 24, 25, 26, 25, 26, 25, 26, 27, 28, 27, 26, 25, 24, 25, 24, 23, 24, 25, 26, 25, 27, 26];
const COOL = [17, 18, 20, 22, 25, 26, 25, 26, 25, 24, 25, 26, 27, 25, 24, 23, 25, 27, 26, 24, 23, 22, 21, 20];
const env = (o: Partial<Env>): Env => ({ a: NONE, b: NONE, light: DAY, temp: WARM, ...o });

/** Erste Abweichung vom Ziel: Zeitpunkt, erwartet, gezeigt. */
export interface Miss {
  t: number;
  want: Txt;
  got: Txt;
}
export type Check = (run: Run, e: Env) => Miss | null;
const ON = txt('LEDs an', 'LEDs on');
const OFF = txt('LEDs aus', 'LEDs off');
const shown = (f: Frame): Txt => {
  const n = pictureName(f.leds);
  const names: Record<string, Txt> = { dark: OFF, heart: txt('Herz', 'heart'), sun: txt('Sonne', 'sun'), moon: txt('Mond', 'moon') };
  return n === null ? txt(`${lit(f.leds)} ${lit(f.leds) === 1 ? 'LED' : 'LEDs'} an`, `${lit(f.leds)} ${lit(f.leds) === 1 ? 'LED' : 'LEDs'} on`) : (names[n] ?? txt(`Ziffer ${n}`, `digit ${n}`));
};
const same = (a: readonly boolean[], b: readonly boolean[]) => a.every((x, i) => x === b[i]);
/** Prüft jeden Zeitpunkt; `bad` nennt die erwartete Anzeige oder `null`. */
const each =
  (bad: (f: Frame, e: Env, before: Frame | null) => Txt | null, got: (f: Frame) => Txt = shown): Check =>
  (run, e) => {
    for (const [i, f] of run.frames.entries()) {
      const want = bad(f, e, run.frames[i - 1] ?? null);
      if (want) return { t: f.t, want, got: got(f) };
    }
    return null;
  };
const lampWhen = (on: (e: Env, t: number) => boolean): Check => each((f, e) => (lit(f.leds) > 0 === on(e, f.t) ? null : on(e, f.t) ? ON : OFF));
const motorText = (n: number): Txt => txt(`Motor ${n} %`, `motor ${n}%`);
const motorIs = (want: (e: Env) => number[]): Check =>
  each(
    (f, e) => (f.motor === want(e)[f.t] ? null : motorText(want(e)[f.t]!)),
    (f) => motorText(f.motor),
  );
/** Zweipunktregler mit Abstand: an über `hi`, aus unter `lo`, dazwischen unverändert. */
export function hysteresis(values: readonly number[], lo: number, hi: number, start = false): boolean[] {
  let on = start;
  return values.map((x) => (on = x > hi ? true : x < lo ? false : on));
}
/** Schalter: A schaltet ein, B schaltet aus. */
export const latch = (e: Env): boolean[] => {
  let on = false;
  return e.a.map((a, t) => (on = e.b[t] ? false : a || on));
};
export const presses = (e: Env, t: number): number => e.a.slice(0, t + 1).filter(Boolean).length;

export interface Level {
  id: string;
  no: number;
  title: Txt;
  task: Txt;
  idea: Txt;
  starter: string;
  solution: string;
  palette: readonly string[];
  envs: readonly Env[];
  check: Check | null;
  /** Bildschlüssel. */
  image: string;
  /** Diese Kurve steht unter dem Board. */
  watch: 'none' | 'a' | 'ab' | 'light' | 'temp';
}
const OUT = ['heart', 'sun', 'moon', 'clear', 'wait'];
const CTRL = ['forever', 'if', 'ifelse'];
export const LEVELS: readonly Level[] = [
  {
    id: 'herz',
    no: 1,
    title: txt('Herzschlag', 'Heartbeat'),
    task: txt('Das Herz soll blinken: einen Zeitpunkt an, einen aus, immer weiter.', 'The heart should blink: one moment on, one off, on and on.'),
    idea: txt('Ein Controller läuft in einer Endlosschleife: while True.', 'A controller runs in an endless loop: while True.'),
    starter: 'show_heart()\nwait(1)\nclear()\nwait(1)',
    solution: 'while True:\n    show_heart()\n    wait(1)\n    clear()\n    wait(1)',
    palette: [...OUT, 'forever'],
    envs: [env({})],
    check: each((f) => (f.t % 2 === 0 ? (same(f.leds, HEART) ? null : txt('Herz', 'heart')) : lit(f.leds) === 0 ? null : OFF)),
    image: 'herz',
    watch: 'none',
  },
  {
    id: 'lauflicht',
    no: 2,
    title: txt('Lauflicht', 'Running light'),
    task: txt('In der mittleren Reihe (y = 2) wandert ein Licht von links nach rechts und beginnt wieder links.', 'In the middle row (y = 2) one light moves from left to right and starts again on the left.'),
    idea: txt('Zähle x von 0 bis 4. Lösche vorher das alte Licht.', 'Count x from 0 to 4. Clear the old light first.'),
    starter: 'while True:\n    for x in range(5):\n        led(x, 2)\n        wait(1)',
    solution: 'while True:\n    for x in range(5):\n        clear()\n        led(x, 2)\n        wait(1)',
    palette: ['led', 'clear', 'wait', 'forever', 'repeat'],
    envs: [env({})],
    check: each((f) => (f.leds.every((on, i) => on === (i === 10 + (f.t % 5))) ? null : txt(`nur LED x = ${f.t % 5}`, `only LED x = ${f.t % 5}`))),
    image: 'lichterkette',
    watch: 'none',
  },
  {
    id: 'zaehler',
    no: 3,
    title: txt('Klickzähler', 'Click counter'),
    task: txt('Zeige immer, wie oft Taster A bisher gedrückt wurde. Am Anfang steht 0.', 'Always show how often button A has been pressed so far. It starts with 0.'),
    idea: txt('Eine Variable merkt sich die Zahl. Frage den Taster in jedem Durchlauf ab.', 'A variable remembers the number. Ask the button in every pass.'),
    starter: 'count = 0\nshow_number(count)\nwhile True:\n    if button_a():\n        count = count + 1\n    wait(1)',
    solution: 'count = 0\nwhile True:\n    if button_a():\n        count = count + 1\n    show_number(count)\n    wait(1)',
    palette: ['number', 'wait', 'forever', 'if', 'var', 'inc'],
    envs: [env({ a: at(3, 7, 8, 14, 20) }), env({ a: at(0, 5, 9, 11, 12, 18, 22) })],
    check: each((f, e) => (same(f.leds, digit(presses(e, f.t))) ? null : txt(`Ziffer ${presses(e, f.t)}`, `digit ${presses(e, f.t)}`))),
    image: 'taster',
    watch: 'a',
  },
  {
    id: 'schalter',
    no: 4,
    title: txt('Ein- und Ausschalter', 'On and off switch'),
    task: txt('A schaltet die LEDs ein, B schaltet sie aus. Dazwischen bleibt alles, wie es ist.', 'A switches the LEDs on, B switches them off. In between everything stays as it is.'),
    idea: txt('LEDs behalten ihren Zustand, bis ein neuer Befehl kommt.', 'LEDs keep their state until a new command comes.'),
    starter: 'while True:\n    if button_a():\n        show_sun()\n    else:\n        clear()\n    wait(1)',
    solution: 'while True:\n    if button_a():\n        show_sun()\n    if button_b():\n        clear()\n    wait(1)',
    palette: [...OUT, ...CTRL],
    envs: [env({ a: at(2, 12), b: at(8, 17) }), env({ a: at(4, 5, 15), b: at(1, 9, 21) })],
    check: lampWhen((e, t) => latch(e)[t]!),
    image: 'schalter',
    watch: 'ab',
  },
  {
    id: 'nachtlicht',
    no: 5,
    title: txt('Nachtlicht', 'Night light'),
    task: txt('Unter der Helligkeit 100 sollen LEDs leuchten, sonst sind alle aus. Ein Zeitpunkt ist hier eine Stunde.', 'Below the brightness 100 LEDs should shine, otherwise all are off. One moment is one hour here.'),
    idea: txt('Der Vergleich mit einer festen Zahl heißt Schwellwert.', 'Comparing with a fixed number is called a threshold.'),
    starter: 'if light() < 100:\n    show_moon()\nelse:\n    clear()',
    solution: 'while True:\n    if light() < 100:\n        show_moon()\n    else:\n        clear()\n    wait(1)',
    palette: [...OUT, ...CTRL],
    envs: [env({}), env({ light: CLOUDY })],
    check: lampWhen((e, t) => e.light[t]! < 100),
    image: 'nachtlicht',
    watch: 'light',
  },
  {
    id: 'luefter',
    no: 6,
    title: txt('Lüfter nach Temperatur', 'Fan by temperature'),
    task: txt('Über 25 °C läuft der Motor mit 100 %, sonst steht er.', 'Above 25 °C the motor runs at 100%, otherwise it stands still.'),
    idea: txt('Eingabe, Verarbeitung, Ausgabe: messen, vergleichen, schalten.', 'Input, processing, output: measure, compare, switch.'),
    starter: 'while True:\n    if temperature() > 25:\n        motor(100)\n    wait(1)',
    solution: 'while True:\n    if temperature() > 25:\n        motor(100)\n    else:\n        motor(0)\n    wait(1)',
    palette: ['motor', 'wait', ...CTRL],
    envs: [env({}), env({ temp: JITTER })],
    check: motorIs((e) => e.temp.map((x) => (x > 25 ? 100 : 0))),
    image: 'ventilator',
    watch: 'temp',
  },
  {
    id: 'regler',
    no: 7,
    title: txt('Lüfter ohne Flattern', 'Fan without fluttering'),
    task: txt('Über 26 °C geht der Motor an (100 %), unter 24 °C aus. Dazwischen bleibt er, wie er ist.', 'Above 26 °C the motor goes on (100%), below 24 °C off. In between it stays as it is.'),
    idea: txt('Zwei Schwellen mit Abstand: So schaltet der Motor seltener.', 'Two thresholds with a gap: that way the motor switches less often.'),
    starter: 'while True:\n    if temperature() > 25:\n        motor(100)\n    else:\n        motor(0)\n    wait(1)',
    solution: 'while True:\n    if temperature() > 26:\n        motor(100)\n    if temperature() < 24:\n        motor(0)\n    wait(1)',
    palette: ['motor', 'wait', ...CTRL],
    envs: [env({ temp: JITTER }), env({ temp: COOL })],
    check: motorIs((e) => hysteresis(e.temp, 24, 26).map((on) => (on ? 100 : 0))),
    image: 'heizluefter',
    watch: 'temp',
  },
  {
    id: 'logger',
    no: 8,
    title: txt('Messreihe', 'Series of readings'),
    task: txt('Gib alle 4 Stunden die Temperatur mit print aus, beginnend sofort.', 'Output the temperature with print every 4 hours, starting at once.'),
    idea: txt('Der Controller misst nur, wenn das Programm es sagt.', 'The controller only measures when the program says so.'),
    starter: 'while True:\n    wait(4)\n    print(temperature())',
    solution: 'while True:\n    print(temperature())\n    wait(4)',
    palette: ['print', 'wait', 'forever', 'repeat', 'var'],
    envs: [env({}), env({ temp: COOL })],
    check: (run, e) => {
      const want = Array.from({ length: TICKS / 4 }, (_, i) => ({ t: 4 * i, text: String(e.temp[4 * i]) }));
      for (let i = 0; i < Math.max(want.length, run.printed.length); i++) {
        const w = want[i];
        const p = run.printed[i];
        if (w && p && w.t === p.t && w.text === p.text) continue;
        const say = (x?: { text: string }) => (x ? txt(`Ausgabe ${x.text}`, `output ${x.text}`) : txt('keine Ausgabe', 'no output'));
        const t = Math.min(w?.t ?? TICKS, p?.t ?? TICKS);
        return { t, want: say(w && w.t === t ? w : undefined), got: say(p && p.t === t ? p : undefined) };
      }
      return null;
    },
    image: 'thermometer',
    watch: 'temp',
  },
  {
    id: 'frei',
    no: 9,
    title: txt('Eigenes Projekt', 'Your own project'),
    task: txt('Baue, was du willst. Taster, Licht und Temperatur sind angeschlossen.', 'Build what you like. Buttons, light and temperature are connected.'),
    idea: txt('Plane zuerst: Welche Eingabe soll welche Ausgabe auslösen?', 'Plan first: which input should cause which output?'),
    starter: 'while True:\n    if button_a():\n        show_heart()\n    if light() < 50:\n        show_moon()\n    wait(1)',
    solution: 'while True:\n    if button_a():\n        show_heart()\n    if light() < 50:\n        show_moon()\n    wait(1)',
    palette: ['heart', 'sun', 'moon', 'number', 'led', 'clear', 'motor', 'wait', 'forever', 'if', 'ifelse', 'repeat', 'var', 'inc', 'print', 'def'],
    envs: [env({ a: at(6, 13), b: at(10) })],
    check: null,
    image: 'platine',
    watch: 'light',
  },
];
export const levelById = (id: string): Level => LEVELS.find((l) => l.id === id) ?? LEVELS[0]!;
