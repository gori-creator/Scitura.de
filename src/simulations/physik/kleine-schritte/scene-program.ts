/**
 * Ansicht „Tabelle und Programm“: dieselbe Rechnung als Tabellenformeln und als
 * kurzes Python-Programm; die laufende Zeile ist hervorgehoben.
 */
import { withAlpha, type Rect } from '../../../sim-core';
import { drawChart } from './chart';
import { areas, footer, fitSize, legend, panel, text, titleRow, type Message, type View } from './common';
import { APPS, appExact, constants, formulas, program, round, trace, appTable, stepCount, type AppId, type Trace } from './model';
import { niceMax } from './scale';
import { drawTable, tableHeight } from './table';
import { drawTiles, type ImageKey } from './tiles';

export interface ProgramState {
  app: AppId;
  dt: number;
  step: number;
}

export const APP_NAMES: Record<AppId, [string, string]> = {
  fall: ['Fall mit Luftwiderstand', 'Fall with air drag'],
  kuehl: ['Abkühlen eines Tees', 'Cooling of tea'],
  kond: ['Kondensator entlädt sich', 'Capacitor discharging'],
};
const VAR: Record<AppId, { name: string; unit: string; time: string; rate: string }> = {
  fall: { name: 'v', unit: 'm/s', time: 't / s', rate: 'a' },
  kuehl: { name: 'T', unit: '°C', time: 't / min', rate: 'r' },
  kond: { name: 'U', unit: 'V', time: 't / s', rate: 'r' },
};
const TILES: Record<AppId, [ImageKey, ImageKey]> = {
  fall: ['laptop', 'fallschirmspringer'],
  kuehl: ['teebecher', 'thermoskanne'],
  kond: ['kondensator', 'widerstand'],
};

const cache = new Map<string, Trace[]>();
export function traceOf(app: AppId, dt: number): Trace[] {
  const key = `${app}/${dt}`;
  let t = cache.get(key);
  if (!t) cache.set(key, (t = trace(app, dt)));
  return t;
}
export const clampStep = (s: ProgramState): number => Math.max(0, Math.min(traceOf(s.app, s.dt).length - 1, Math.round(s.step)));

export function programMessage(v: Pick<View, 'fmt' | 'say' | 'veiled'>, s: ProgramState): Message {
  if (v.veiled) return { tone: 'info', text: v.say('Führe das Programm im Kopf aus: Welche Werte stehen in der Tabelle?', 'Run the program in your head: which values will be in the table?') };
  const tr = traceOf(s.app, s.dt);
  const i = clampStep(s);
  const rows = appTable(s.app, s.dt, stepCount(APPS[s.app].T, s.dt));
  const at = tr[i]!;
  if (i === tr.length - 1) {
    const last = rows[rows.length - 1]!;
    const exact = round(appExact(s.app, last.t), 2);
    const d = round(Math.abs(last.y - exact), 2);
    return { tone: 'ok', text: v.say(`Fertig. Gerechnet ${v.fmt.num(last.y, 2)} ${VAR[s.app].unit}, genau ${v.fmt.num(exact, 2)} ${VAR[s.app].unit}: Unterschied ${v.fmt.num(d, 2)} ${VAR[s.app].unit}. Der Computer rechnet nur näherungsweise.`, `Done. Computed ${v.fmt.num(last.y, 2)} ${VAR[s.app].unit}, exact ${v.fmt.num(exact, 2)} ${VAR[s.app].unit}: difference ${v.fmt.num(d, 2)} ${VAR[s.app].unit}. The computer only approximates.`) };
  }
  const line = program(s.app, s.dt)[at.line]!.trim();
  return { tone: 'info', text: v.say(`Ausgeführt: ${line}`, `Executed: ${line}`) };
}

export function drawProgram(v: View, r: Rect, s: ProgramState): void {
  titleRow(v, v.say(...APP_NAMES[s.app]), r.w, `Δt = ${v.fmt.num(s.dt, 2)} ${s.app === 'kuehl' ? 'min' : 's'}`);
  const bottom = footer(v, r, programMessage(v, s));
  const { main, tiles } = areas(v, r, bottom);
  drawTiles(v, tiles, TILES[s.app]);
  const th = v.th;
  const code = program(s.app, s.dt);
  const tr = traceOf(s.app, s.dt);
  const at = tr[clampStep(s)]!;
  const rows = appTable(s.app, s.dt, stepCount(APPS[s.app].T, s.dt));
  const unit = VAR[s.app];

  // Programm
  const lineH = v.compact ? 14.5 : 17;
  const codeW = v.compact ? main.w : Math.round(main.w * 0.46);
  const codeH = code.length * lineH + 26;
  panel(v, { x: main.x, y: main.y, w: codeW, h: codeH }, 0.04);
  text(v, 'Python', main.x + 8, main.y + 14, { size: 12, weight: 700, color: th.muted });
  code.forEach((ln, i) => {
    const y = main.y + 20 + i * lineH;
    if (i === at.line) {
      v.g.save();
      v.g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.35 : 0.18);
      v.g.fillRect(main.x + 3, y, codeW - 6, lineH);
      v.g.restore();
    }
    const indent = ln.length - ln.trimStart().length;
    text(v, `${i + 1}`, main.x + 20, y + lineH / 2, { size: 11, color: th.muted, align: 'right', base: 'middle', mono: true });
    const x = main.x + 28 + indent * 6;
    text(v, ln.trimStart(), x, y + lineH / 2, { size: fitSize(v, ln.trimStart(), main.x + codeW - x - 6, 12, 400, true), base: 'middle', mono: true });
  });

  // Variablen
  const vars = [
    ['t', at.t === null ? '—' : String(at.t)],
    [unit.name, at.y === null ? '—' : String(at.y)],
    [unit.rate, at.r === null ? '—' : String(at.r)],
  ];
  const varLine = vars.map(([a, b]) => `${a} = ${v.veiled && b !== '—' ? '?' : b}`).join('   ');
  const vx = v.compact ? main.x : main.x + codeW + 10;
  const vw = v.compact ? main.w : main.w - codeW - 10;
  let y = v.compact ? main.y + codeH + 4 : main.y;
  text(v, v.say('Variablen: ', 'Variables: ') + varLine, vx + 2, y + 13, { size: fitSize(v, v.say('Variablen: ', 'Variables: ') + varLine, vw - 4, 12.5, 700, true), weight: 700, mono: true });
  y += 22;

  // Tabelle mit Formeln
  const row = Math.max(2, at.rows + 2);
  const f = formulas(s.app, row);
  const consts = constants(s.app, s.dt)
    .map(([n, val], i) => `F${i + 1} = ${v.fmt.num(val, 2)} (${n})`)
    .join(', ');
  text(v, consts, vx + 2, y + 11, { size: fitSize(v, consts, vw - 4, 12), color: th.muted });
  y += 18;
  for (const line of [`B${row}: ${f[1]}`, `C${row}: ${f[2]}`]) {
    text(v, line, vx + 2, y + 11, { size: fitSize(v, line, vw - 4, 12, 400, true), mono: true });
    y += 16;
  }
  y += 2;
  const body = rows.slice(0, at.rows + 1).map((w, i) => [`${i + 2}`, v.fmt.num(w.t, 2), v.veiled && i ? '?' : v.fmt.num(w.y, 2), v.veiled ? '?' : v.fmt.num(w.r, 2)]);
  const room = v.compact ? Math.min(main.y + main.h - y, tableHeight(4)) : main.h * 0.55;
  const h = drawTable(v, { x: vx, y, w: vw, h: Math.min(room, tableHeight(body.length)) }, { head: ['', `A: ${unit.time}`, `B: ${unit.name}`, `C: ${unit.rate}`], rows: body, active: body.length - 1, widths: [0.4, 1, 1, 1] });
  y += h + 4;

  // Diagramm
  const cy = v.compact ? y : Math.max(y, main.y + codeH + 6);
  const cx = main.x;
  const cw = main.w;
  const ch = main.y + main.h - cy;
  if (ch < 80) return;
  const T = APPS[s.app].T;
  const exact: [number, number][] = Array.from({ length: 101 }, (_, i) => [(T * i) / 100, appExact(s.app, (T * i) / 100)]);
  const pts = rows.slice(0, at.rows + 1).map((w) => [w.t, w.y] as const);
  const lh = legend(v, cx, cy, cw, [
    { label: v.say('genau', 'exact'), color: th.muted, dash: true },
    { label: v.say('Programm', 'program'), color: th.series[0]!, dot: true },
  ]);
  const hi = niceMax(Math.max(...exact.map((p) => p[1]), ...pts.map((p) => p[1])) * 1.05);
  drawChart(v, { x: cx, y: cy + lh, w: cw, h: ch - lh }, {
    x: [0, T],
    y: [0, hi],
    xLabel: unit.time,
    yLabel: `${unit.name} / ${unit.unit}`,
    series: v.veiled
      ? []
      : [
          { pts: exact, color: th.muted, dash: [7, 5] },
          { pts, color: th.series[0]!, width: 2.2, dots: 3.5 },
        ],
  });
}
