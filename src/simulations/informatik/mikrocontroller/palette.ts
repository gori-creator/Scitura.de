/** Blöcke der Palette, ihre Gruppen und die Vorschläge für Felder. */
import { txt, walkStmts, type FieldOption, type PaletteCategory, type PaletteItem, type SlotRole, type Stmt, type Txt } from '../../../sim-core/info';
import { OUTPUTS } from './board';

export const CATEGORIES: PaletteCategory[] = [
  { id: 'out', label: txt('Ausgabe', 'Output'), series: 0 },
  { id: 'control', label: txt('Steuerung', 'Control'), series: 3 },
  { id: 'data', label: txt('Variablen', 'Variables'), series: 2 },
  { id: 'func', label: txt('Eigene', 'Own'), series: 4 },
];
const item = (id: string, code: string, category: string, hint: Txt): PaletteItem => ({ id, code, category, hint });
export const PALETTE: Record<string, PaletteItem> = Object.fromEntries(
  [
    item('heart', 'show_heart()', 'out', txt('Herz zeigen', 'show a heart')),
    item('sun', 'show_sun()', 'out', txt('Sonne zeigen', 'show a sun')),
    item('moon', 'show_moon()', 'out', txt('Mond zeigen', 'show a moon')),
    item('number', 'show_number(0)', 'out', txt('Ziffer 0 bis 9', 'digit 0 to 9')),
    item('led', 'led(2, 2)', 'out', txt('eine LED an: x, y', 'one LED on: x, y')),
    item('clear', 'clear()', 'out', txt('alle LEDs aus', 'all LEDs off')),
    item('motor', 'motor(100)', 'out', txt('Leistung 0 bis 100', 'power 0 to 100')),
    item('wait', 'wait(1)', 'out', txt('Zeit vergeht', 'time passes')),
    item('forever', 'while True:\n    pass', 'control', txt('immer wieder', 'again and again')),
    item('if', 'if button_a():\n    pass', 'control', txt('einmal prüfen', 'check once')),
    item('ifelse', 'if light() < 100:\n    pass\nelse:\n    pass', 'control', txt('sonst der zweite Teil', 'otherwise the second part')),
    item('repeat', 'for x in range(5):\n    pass', 'control', txt('x zählt ab 0', 'x counts from 0')),
    item('var', 'count = 0', 'data', txt('Variable anlegen', 'create a variable')),
    item('inc', 'count = count + 1', 'data', txt('um 1 erhöhen', 'increase by 1')),
    item('print', 'print(temperature())', 'data', txt('Wert notieren', 'write down a value')),
    item('def', 'def alarm():\n    pass', 'func', txt('eigenen Befehl festlegen', 'define an own command')),
  ].map((p) => [p.id, p]),
);
/** Palette eines Auftrags und dazu Aufrufe eigener Befehle. */
export function paletteFor(ids: readonly string[], body: readonly Stmt[]): PaletteItem[] {
  const items = ids.map((id) => PALETTE[id]!);
  const seen = new Set<string>();
  for (const s of body)
    if (s.k === 'def' && !seen.has(s.name)) {
      seen.add(s.name);
      items.push(item(`call-${s.name}`, `${s.name}(${s.params.map(() => '1').join(', ')})`, 'func', txt('eigener Befehl', 'own command')));
    }
  return items;
}
/** Name des aufgerufenen Befehls, sonst `null`. */
const called = (s: Stmt): string | null => (s.k === 'expr' && s.e.k === 'call' && s.e.fn.k === 'name' ? s.e.fn.id : null);
export function categoryOf(s: Stmt): string {
  const name = called(s);
  if (name) return (OUTPUTS as readonly string[]).includes(name) ? 'out' : name === 'print' ? 'data' : 'func';
  if (['for', 'while', 'if', 'break', 'continue', 'pass'].includes(s.k)) return 'control';
  return s.k === 'def' || s.k === 'return' ? 'func' : 'data';
}
export function variableNames(body: readonly Stmt[]): string[] {
  const names = new Set<string>();
  for (const s of walkStmts(body)) {
    if (s.k === 'assign') for (const t of s.targets) if (t.k === 'name') names.add(t.id);
    if (s.k === 'for') names.add(s.var);
    if (s.k === 'def') for (const p of s.params) names.add(p);
  }
  return [...names];
}
export function fieldOptions(body: readonly Stmt[], role: SlotRole, stmt: Stmt): FieldOption[] {
  const vars = variableNames(body);
  const list = (...codes: (string | number)[]): FieldOption[] => [...new Set(codes.map(String))].map((code) => ({ code }));
  switch (role) {
    case 'count':
      return list(2, 3, 4, 5, 6, 10, ...vars);
    case 'cond':
      return list(
        'button_a()',
        'button_b()',
        'not button_a()',
        'light() < 100',
        'light() > 200',
        'light() < 50',
        'temperature() > 25',
        'temperature() > 26',
        'temperature() < 24',
        'True',
        ...vars.slice(0, 2).flatMap((n) => [`${n} == 0`, `${n} > 5`]),
      );
    case 'value':
      return list(0, 1, ...vars.flatMap((n) => [n, `${n} + 1`, `${n} - 1`]), 'light()', 'temperature()');
    case 'target':
      return list(...vars, 'count', 'n');
    case 'arg': {
      const name = called(stmt);
      if (name === 'motor') return list(0, 25, 50, 75, 100, ...vars);
      if (name === 'wait') return list(1, 2, 3, 4, 6, 12, ...vars);
      if (name === 'print') return list('temperature()', 'light()', ...vars);
      if (name === 'led') return list(0, 1, 2, 3, 4, ...vars);
      return list(...vars, 0, 1, 2, 3, 4, 5);
    }
    case 'iter':
      return list('range(5)', 'range(3)', 'range(1, 5)');
    default:
      return [];
  }
}
export function hintOf(s: Stmt): Txt | null {
  const name = called(s);
  if (name) return Object.values(PALETTE).find((p) => p.code.startsWith(`${name}(`))?.hint ?? null;
  if (s.k === 'while') return txt('prüft vor jedem Durchlauf', 'checks before every pass');
  if (s.k === 'if') return txt('prüft genau einmal', 'checks exactly once');
  if (s.k === 'def') return txt('legt fest, führt nicht aus', 'defines, does not run');
  return null;
}
