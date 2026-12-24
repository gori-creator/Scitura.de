/** Ansicht „Schalten“: Schwelle und Hysterese am Dämmerungsschalter, Thermostat und Lüfter. */
import { roundRect, withAlpha, type Rect } from '../../../sim-core';
import { axes, chips, dot, formula, line, mainColor, okColor, polyline, say, table, text, title, warnColor, altColor, box, type Message, type View } from './common';
import { page, tail } from './layout';
import { APPS, quantityAt, runSwitch, SAMPLES, series, type App, type SwitchRun } from './model';
import { drawTile, type ImageKey } from './tiles';

export interface SwitchState {
  app: App;
  us: number;
  h: number;
  z: number;
  hidden: boolean;
}

export interface Run extends SwitchRun {
  u: number[];
}

export function simulate(s: SwitchState): Run {
  const u = series(s.app, s.z);
  return { u, ...runSwitch(u, s.us, s.h, APPS[s.app].onBelow) };
}

const DEVICE: Record<App, { photo: ImageKey; de: string; en: string }> = {
  licht: { photo: 'haengelampe', de: 'Lampe', en: 'lamp' },
  heizen: { photo: 'heizung', de: 'Heizung', en: 'heating' },
  luefter: { photo: 'motor', de: 'Lüftermotor', en: 'fan motor' },
};

const quantityText = (v: Pick<View, 'fmt'>, app: App, u: number): string => {
  const q = quantityAt(app, u);
  if (q === null) return '–';
  return app === 'licht' ? `${v.fmt.num(q, q < 10 ? 1 : 0)} lx` : `${v.fmt.fixed(q, 1)} °C`;
};

export function switchRows(v: Pick<View, 'lang' | 'fmt'>, s: SwitchState): string[][] {
  const r = simulate(s);
  const onBelow = APPS[s.app].onBelow;
  const f = (x: number) => `${v.fmt.fixed(x, 2)} V`;
  return [
    [say(v, onBelow ? 'an unter' : 'aus unter', onBelow ? 'on below' : 'off below'), f(r.low), s.hidden ? '?' : quantityText(v, s.app, r.low)],
    [say(v, onBelow ? 'aus über' : 'an über', onBelow ? 'off above' : 'on above'), f(r.high), s.hidden ? '?' : quantityText(v, s.app, r.high)],
    [say(v, 'Umschaltungen', 'switchings'), s.hidden ? '?' : v.fmt.num(r.count, 0), ''],
  ];
}

export function switchMessage(v: Pick<View, 'lang' | 'fmt'>, s: SwitchState): Message {
  const r = simulate(s);
  if (s.hidden) return { tone: 'info', text: say(v, 'Wie oft schaltet der Ausgang? Überlege, was die Störung an der Schwelle bewirkt.', 'How often does the output switch? Think about what the noise does at the threshold.') };
  const n = v.fmt.num(r.count, 0);
  if (r.count > 2)
    return {
      tone: 'no',
      text: say(v, `Der Ausgang flattert: ${n} Umschaltungen statt 2. Die Störung überschreitet die Schwelle immer wieder.`, `The output chatters: ${n} switchings instead of 2. The noise crosses the threshold again and again.`),
    };
  if (s.h === 0)
    return { tone: 'ok', text: say(v, `Hier genügt eine Schwelle noch: ${n} Umschaltungen, weil die Störung zu klein ist.`, `One threshold is still enough here: ${n} switchings, because the noise is too small.`) };
  return { tone: 'ok', text: say(v, `Mit Hysterese schaltet er sauber: ${n} Umschaltungen. Dazwischen bleibt der alte Zustand.`, `With hysteresis it switches cleanly: ${n} switchings. In between, the old state is kept.`) };
}

/** Kurve, Schwellen und Zustandsband bis zur Zeit `t`. */
function drawChart(v: View, r: Rect, s: SwitchState, run: Run, t: number): void {
  const lo = Math.min(...run.u, run.low) - 0.15;
  const hi = Math.max(...run.u, run.high) + 0.15;
  const min = Math.max(0, Math.floor(lo * 2) / 2);
  const max = Math.min(5, Math.ceil(hi * 2) / 2);
  const words: Record<App, [string, string, string][]> = {
    licht: [['Mittag', 'Mitternacht', 'Mittag'], ['noon', 'midnight', 'noon']],
    heizen: [['warm', 'kalt', 'warm'], ['warm', 'cold', 'warm']],
    luefter: [['kühl', 'heiß', 'kühl'], ['cool', 'hot', 'cool']],
  };
  const w = words[s.app][v.lang === 'de' ? 0 : 1]!;
  const chartH = r.h - 40;
  const a = axes(
    v,
    { x: r.x, y: r.y, w: r.w, h: chartH },
    { min: 0, max: 1, label: say(v, 'Zeit', 'time'), at: [0, 0.5, 1], format: (x) => (x === 0 ? '' : x === 1 ? '' : w[1]) },
    { min, max, label: say(v, 'Spannung U in V', 'voltage U in V') },
  );
  text(v, w[0], a.area.x, a.area.y + a.area.h + 16, { size: 12, color: v.th.muted });
  text(v, w[2], a.area.x + a.area.w, a.area.y + a.area.h + 16, { size: 12, color: v.th.muted, align: 'right' });
  polyline(v, [[a.x(0), a.y(run.high)], [a.x(1), a.y(run.high)]], altColor(v), 1.8, [7, 4]);
  if (s.h > 0) polyline(v, [[a.x(0), a.y(run.low)], [a.x(1), a.y(run.low)]], warnColor(v), 1.8, [7, 4]);
  const upto = Math.round(t * SAMPLES);
  const pts = run.u.slice(0, upto + 1).map((u, i) => [a.x(i / SAMPLES), a.y(Math.min(max, Math.max(min, u)))] as const);
  polyline(v, pts, mainColor(v), 1.6);
  if (pts.length) dot(v, pts.at(-1)![0], pts.at(-1)![1], 5, mainColor(v));
  // Zustandsband
  const by = r.y + chartH + 2;
  const g = v.g;
  g.save();
  g.fillStyle = withAlpha(v.th.text, 0.08);
  g.fillRect(a.area.x, by, a.area.w, 22);
  if (!s.hidden) {
    g.fillStyle = withAlpha(okColor(v), 0.75);
    let from = -1;
    for (let i = 0; i <= upto + 1; i++) {
      const on = i <= upto && run.states[i];
      if (on && from < 0) from = i;
      if (!on && from >= 0) {
        g.fillRect(a.x(from / SAMPLES), by, Math.max(1, a.x((i - 1) / SAMPLES) - a.x(from / SAMPLES)), 22);
        from = -1;
      }
    }
  }
  g.restore();
  text(v, say(v, 'an', 'on'), a.area.x - 6, by + 15, { size: 12, color: v.th.muted, align: 'right' });
}

export function drawSwitch(v: View, r: Rect, s: SwitchState, t: number): void {
  title(v, say(v, 'Schalten: Schwelle und Hysterese', 'Switching: threshold and hysteresis'), r.w);
  let y = r.y + 30;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'app-licht', label: say(v, 'Dämmerung', 'dusk switch'), active: s.app === 'licht' },
      { id: 'app-heizen', label: say(v, 'Thermostat', 'thermostat'), active: s.app === 'heizen' },
      { id: 'app-luefter', label: say(v, 'Lüfter', 'fan'), active: s.app === 'luefter' },
    ],
    3,
    30,
  ) + 8;
  y += chips(
    v,
    r.x + 8,
    y,
    r.w - 16,
    [
      { id: 'h-0', label: say(v, 'eine Schwelle', 'one threshold'), active: s.h === 0 },
      { id: 'h-1', label: say(v, 'zwei Schwellen (Hysterese)', 'two thresholds (hysteresis)'), active: s.h > 0 },
    ],
    2,
    30,
  ) + 8;
  const run = simulate(s);
  const p = page(v, r, y);
  const chartH = p.wide ? p.limit - y - 4 : 220;
  drawChart(v, { x: p.left.x, y, w: p.left.w, h: chartH }, s, run, t);
  const rect = p.wide ? p.right : p.left;
  let ty = p.wide ? y : y + chartH + 8;
  // Zustand des Geräts
  const d = DEVICE[s.app];
  const on = run.states[Math.round(t * SAMPLES)] ?? false;
  const stateH = v.compact ? 62 : 82;
  drawTile(v, { x: rect.x, y: ty, w: 92, h: stateH }, d.photo);
  const state: Rect = { x: rect.x + 100, y: ty, w: rect.w - 100, h: stateH };
  const col = on ? okColor(v) : v.th.muted;
  box(v, state, on ? { fill: withAlpha(col, v.th.dark ? 0.22 : 0.12), stroke: col, width: 2 } : {});
  const name = say(v, d.de, d.en);
  line(v, s.hidden ? `${name}: ?` : `${name}: ${on ? say(v, 'AN', 'ON') : say(v, 'aus', 'off')}`, state.x + state.w / 2, ty + stateH / 2 + 6, state.w - 12, { size: 18, weight: 700, align: 'center', color: on && !s.hidden ? col : v.th.text });
  ty += stateH + 8;
  ty += table(v, rect.x, ty, rect.w, [say(v, 'Schwelle', 'threshold'), 'U', say(v, 'entspricht', 'equals')], switchRows(v, s), { widths: [1.3, 0.8, 1], rowH: v.compact ? 19 : 22 }) + 8;
  if (p.wide && p.limit - ty > 170) {
    const g = v.g;
    g.save();
    roundRect(g, rect.x, ty, rect.w, 46, 8);
    g.fillStyle = withAlpha(v.th.text, 0.04);
    g.fill();
    g.restore();
    formula(v, rect.x + 8, ty + 2, [say(v, 'Hysterese = obere − untere Schwelle', 'hysteresis = upper − lower threshold')], { size: 13 });
    ty += 54;
  }
  tail(v, p, ty, switchMessage(v, s), [
    { key: s.app === 'licht' ? 'laterne' : s.app === 'heizen' ? 'thermostat' : 'motor', caption: say(v, s.app === 'licht' ? 'Straßenlaterne' : s.app === 'heizen' ? 'Thermostat' : 'Lüftermotor', s.app === 'licht' ? 'street lamp' : s.app === 'heizen' ? 'thermostat' : 'fan motor') },
    { key: s.app === 'licht' ? 'ldr' : 'ntc', caption: say(v, s.app === 'licht' ? 'Fotowiderstand' : 'Heißleiter', s.app === 'licht' ? 'photoresistor' : 'thermistor') },
    { key: s.app === 'licht' ? 'gartenleuchte' : s.app === 'heizen' ? 'heizung' : 'heizluefter', caption: say(v, s.app === 'licht' ? 'Gartenleuchte' : s.app === 'heizen' ? 'Heizung' : 'Gerät mit Lüfter', s.app === 'licht' ? 'garden light' : s.app === 'heizen' ? 'heating' : 'appliance with fan') },
    { key: 'klingel', caption: say(v, 'auch Melder schalten', 'alarms switch too') },
  ]);
}
