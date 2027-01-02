import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { contentText, EDITS_MAX, formatOf, TABLE_IDS, tableOf, valueText, writeEdit } from './data';
import { formulaText, isFormula } from './formula';
import { PRESETS } from './presets';
import { chartMessage, chartView, dataOf, drawChart, VALUE_MAX, writeValue } from './scene-chart';
import { copyMessage, copyView, drawCopy, SETUPS, type CopyId } from './scene-copy';
import { drawFlow, flowMessage, flowView } from './scene-flow';
import { CASES, drawIf, ifMessage, ifView, type CaseId } from './scene-if';
import { drawQuiz } from './scene-quiz';
import { drawSheet, FIRST_CELL, sheetMessage, sheetView } from './scene-sheet';
import { drawWrite, ORDERS, writeMessage, writeView } from './scene-write';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['tabelle', 'kopieren', 'schreiben', 'wenn', 'fluss', 'diagramm', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/**
 * Tabellenkalkulation: Formeln und Bezüge, Kopieren mit `$`, eigene Formeln,
 * WENN, Datenflussdiagramm und Diagrammarten.
 */
export default defineSimulation({
  id: 'tabellenkalkulation',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'tabelle', label: L('Tabelle', 'Table') },
        { value: 'kopieren', label: L('Kopieren', 'Copying') },
        { value: 'schreiben', label: L('Selbst schreiben', 'Write your own') },
        { value: 'wenn', label: L('WENN', 'IF') },
        { value: 'fluss', label: L('Datenfluss', 'Data flow') },
        { value: 'diagramm', label: L('Diagramm', 'Chart') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'tabelle',
    },
    // Tabelle: Änderungen stehen gesammelt in `ta`, siehe `data.ts`
    {
      key: 'ts',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'kiosk', label: L('Pausenkiosk', 'School kiosk') },
        { value: 'sport', label: L('Weitsprung', 'Long jump') },
        { value: 'wetter', label: L('Wetter', 'Weather') },
      ],
      default: 'kiosk',
      visibleIf: is('tabelle'),
    },
    { key: 'tz', type: 'text', label: L('Zelle', 'Cell'), default: 'D2', maxLength: 2, control: false },
    { key: 'ti', type: 'text', label: L('Inhalt der Zelle', 'Cell content'), default: '=B2*C2', maxLength: 48, placeholder: L('Zahl, Text oder =Formel', 'number, text or =formula'), visibleIf: is('tabelle') },
    { key: 'ta', type: 'text', label: L('Änderungen', 'Changes'), default: '', maxLength: EDITS_MAX, control: false },
    // Kopieren
    {
      key: 'kf',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'kiosk', label: L('Preis · Anzahl', 'Price · number') },
        { value: 'rabatt', label: L('Rabatt', 'Discount') },
        { value: 'reihe', label: L('Einmaleins', 'Times table') },
      ],
      default: 'kiosk',
      visibleIf: is('kopieren'),
    },
    {
      key: 'kd',
      type: 'choice',
      label: L('Fester Teil im zweiten Bezug', 'Fixed part of the second reference'),
      options: [
        { value: 'frei', label: L('nichts', 'nothing') },
        { value: 'spalte', label: L('Spalte: $ vorn', 'column: $ in front') },
        { value: 'zeile', label: L('Zeile: $ in der Mitte', 'row: $ in the middle') },
        { value: 'beide', label: L('beides: zweimal $', 'both: two $') },
      ],
      default: 'frei',
      visibleIf: is('kopieren'),
    },
    { key: 'kv', type: 'boolean', label: L('In alle Zellen kopieren', 'Copy to all cells'), default: false, visibleIf: is('kopieren') },
    { key: 'kz', type: 'text', label: L('Ziel', 'Target'), default: 'D4', maxLength: 2, control: false },
    // Selbst schreiben
    { key: 'wn', type: 'number', label: L('Auftrag', 'Task'), min: 1, max: ORDERS.length, step: 1, default: 1, visibleIf: is('schreiben') },
    { key: 'wt', type: 'text', label: L('Deine Formel', 'Your formula'), default: '', maxLength: 60, placeholder: L('=…', '=…'), visibleIf: is('schreiben') },
    // WENN
    {
      key: 'is',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'punkte', label: L('Test', 'Test') },
        { value: 'regen', label: L('Regen', 'Rain') },
        { value: 'versand', label: L('Versand', 'Postage') },
      ],
      default: 'punkte',
      visibleIf: is('wenn'),
    },
    {
      key: 'io',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: [
        { value: 'ge', label: L('≥', '≥') },
        { value: 'gt', label: L('>', '>') },
        { value: 'eq', label: L('=', '=') },
        { value: 'le', label: L('≤', '≤') },
        { value: 'lt', label: L('<', '<') },
      ],
      default: 'ge',
      visibleIf: is('wenn'),
    },
    { key: 'ig', type: 'number', label: L('Grenze', 'Limit'), min: 0, max: 100, step: 1, default: CASES.punkte.limit, visibleIf: is('wenn') },
    { key: 'iz', type: 'number', label: L('Zeile', 'Row'), min: 2, max: 6, step: 1, default: 3, visibleIf: is('wenn') },
    // Datenfluss
    {
      key: 'ff',
      type: 'choice',
      label: L('Formel', 'Formula'),
      options: [
        { value: 'rabatt', label: L('Rabatt', 'Discount') },
        { value: 'versand', label: L('Versand', 'Postage') },
        { value: 'mittel', label: L('Mittelwert', 'Mean') },
        { value: 'einkauf', label: L('Einkauf', 'Purchase') },
        { value: 'eigen', label: L('eigene', 'own') },
      ],
      default: 'rabatt',
      visibleIf: is('fluss'),
    },
    { key: 'fe', type: 'text', label: L('Eigene Formel', 'Own formula'), default: '=(B2+B3)*C4', maxLength: 48, visibleIf: (v) => v.mode === 'fluss' && v.ff === 'eigen' },
    { key: 'fs', type: 'number', label: L('Schritt', 'Step'), min: 0, max: 8, step: 1, default: 0, visibleIf: is('fluss') },
    // Diagramm
    {
      key: 'dd',
      type: 'choice',
      label: L('Daten', 'Data'),
      options: [
        { value: 'geld', label: L('Ausgaben', 'Spending') },
        { value: 'wetter', label: L('Wetter', 'Weather') },
        { value: 'buecher', label: L('Bücher', 'Books') },
      ],
      default: 'geld',
      visibleIf: is('diagramm'),
    },
    {
      key: 'da',
      type: 'choice',
      label: L('Diagrammart', 'Kind of chart'),
      options: [
        { value: 'saeulen', label: L('Säulen', 'Columns') },
        { value: 'linie', label: L('Linie', 'Line') },
        { value: 'kreis', label: L('Kreis', 'Pie') },
      ],
      default: 'saeulen',
      visibleIf: is('diagramm'),
    },
    { key: 'dn', type: 'boolean', label: L('Achse beginnt bei 0', 'Axis starts at 0'), default: true, visibleIf: (v) => v.mode === 'diagramm' && v.da !== 'kreis' },
    { key: 'di', type: 'number', label: L('Zeile', 'Row'), min: 1, max: 5, step: 1, default: 1, visibleIf: is('diagramm') },
    { key: 'dw', type: 'number', label: L('Wert', 'Value'), min: 0, max: VALUE_MAX, step: 1, default: 8, visibleIf: is('diagramm') },
    { key: 'dc', type: 'text', label: L('Werte', 'Values'), default: '', maxLength: 14, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('fluss') },
    { id: 'order', label: L('Nächster Auftrag', 'Next task'), primary: true, visibleIf: is('schreiben') },
    { id: 'solve', label: L('Lösung einsetzen', 'Fill in a solution'), visibleIf: (v) => v.mode === 'schreiben' && v.wt !== '' },
    { id: 'reset', label: L('Änderungen zurücknehmen', 'Undo changes'), visibleIf: (v) => (v.mode === 'tabelle' && v.ta !== '') || (v.mode === 'diagramm' && v.dc !== '') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      tabelle: L('Tippe eine Zelle an und ändere ihren Inhalt.', 'Tap a cell and change its content.'),
      kopieren: L('Tippe eine leere Zelle an und halte dann einen Teil des Bezugs fest.', 'Tap an empty cell, then fix a part of the reference.'),
      schreiben: L('Lies den Auftrag und tippe eine Formel ein.', 'Read the task and type a formula.'),
      wenn: L('Tippe eine Zeile an und ändere Vergleich und Grenze.', 'Tap a row and change the comparison and the limit.'),
      fluss: L('Schicke die Daten Schritt für Schritt durch die Funktionen.', 'Send the data through the functions step by step.'),
      diagramm: L('Wähle eine Diagrammart. Tippe einen Wert an, um ihn zu ändern.', 'Choose a kind of chart. Tap a value to change it.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.tabelle;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Idee', 'Idea') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => fill(ctx.t(key), vars);
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const stage = (): Rect => ({ x: 0, y: 0, w: surface.width, h: surface.height });
    const narrow = () => surface.width < 560;
    const sheet = () => ({ ...sheetView(String(p.ts), String(p.tz), String(p.ta), lang), hidden: veiled() });
    const copied = () => ({ ...copyView(String(p.kf), String(p.kd), String(p.kz), Boolean(p.kv), lang), hidden: veiled() });
    const written = () => ({ ...writeView(Number(p.wn), String(p.wt), lang), hidden: veiled() });
    const decided = () => ({ ...ifView(String(p.is), String(p.io), Number(p.ig), Number(p.iz), lang), hidden: veiled() });
    const flow = () => ({ ...flowView(String(p.ff), String(p.fe), Number(p.fs), lang), hidden: veiled() });
    const chart = () => ({ ...chartView(String(p.dd), String(p.da), String(p.dc), Number(p.di), Boolean(p.dn)), hidden: veiled() });
    /** Zelle auswählen: Das Eingabefeld zeigt ihren Inhalt. */
    const choose = (key: string) => {
      const s = sheetView(String(p.ts), key, String(p.ta), lang);
      ctx.set({ tz: s.key, ti: contentText(s.sheet.get(s.key), lang) });
    };

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'tabelle':
          return sheetMessage(tv, sheet()).text;
        case 'kopieren':
          return copyMessage(tv, copied()).text;
        case 'schreiben':
          return writeMessage(tv, written()).text;
        case 'wenn':
          return ifMessage(tv, decided()).text;
        case 'fluss':
          return flowMessage(tv, flow()).text;
        case 'diagramm':
          return chartMessage(tv, chart()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Zeile im Diagramm wählen: Der Regler zeigt ihren Wert. */
    function pickRow(row: number): void {
      const s = chartView(String(p.dd), String(p.da), String(p.dc), row, true);
      ctx.set({ di: s.row, dw: s.values[s.row - 1]! });
    }
    function tap(id: string): void {
      const m = mode();
      const key = id.slice(1);
      if (m === 'ueben') {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      } else if (m === 'tabelle') choose(key);
      else if (m === 'kopieren') ctx.set({ kz: key });
      else if (m === 'wenn') ctx.set({ iz: Number(key[1]) });
      else if (m === 'diagramm') pickRow(Number(key[1]) - 1);
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || done) return;
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(tr(res === 'ok' ? 'qOk' : 'qNo'));
    }

    /* ---------------- Anzeige ---------------- */
    /** Ergebnis je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      switch (mode()) {
        case 'tabelle': {
          const s = sheet();
          const c = s.sheet.get(s.key);
          const x = valueText(s.value(s.key), ctx.fmt, lang, formatOf(s.table, s.key)) || tr('tNothing');
          return isFormula(c) ? tr('resTabelle', { z: s.key, f: formulaText(c, lang), x }) : tr('resFixed', { z: s.key, x });
        }
        case 'kopieren': {
          const s = copied();
          return tr('resKopieren', { a: s.setup.from, f: formulaText(s.source, lang), z: s.to, g: formulaText(s.target, lang) });
        }
        case 'schreiben': {
          const s = written();
          // Ohne Aufgabenlink soll die Lösung nicht schon vor dem ersten Versuch dastehen
          return s.hidden || s.state === 'ok' ? tr('resSchreiben', { s: ORDERS[s.k]!.solution[lang] }) : tr('resWait');
        }
        case 'wenn': {
          const s = decided();
          return tr('resWenn', { k: s.count, n: s.c.values.length });
        }
        case 'fluss': {
          const s = flow();
          return s.root && s.parsed.ok ? tr('resFluss', { f: formulaText(s.parsed.expr, lang), x: valueText(s.root.value, ctx.fmt, lang) || '0' }) : tr('resFlussNone');
        }
        case 'diagramm': {
          const s = chart();
          return tr('resDiagramm', { a: Math.max(...s.values), b: Math.min(...s.values), s: s.values.reduce((x, y) => x + y, 0) });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      // Die Idee würde bei verdeckten Aufgaben oft schon die Antwort verraten
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('ts')) {
            ctx.set({ ta: '' });
            choose(FIRST_CELL[TABLE_IDS.find((t) => t === p.ts) ?? 'kiosk']);
          } else if (changed.has('ti')) ctx.set({ ta: writeEdit(String(p.ta), tableOf(String(p.ts)), sheet().key, String(p.ti), lang) });
          if (changed.has('kf')) ctx.set({ kz: SETUPS[copied().id satisfies CopyId].to, kd: 'frei', kv: false });
          if (changed.has('wn') && !changed.has('wt')) ctx.set({ wt: '' });
          if (changed.has('is')) ctx.set({ ig: CASES[decided().id satisfies CaseId].limit });
          if (changed.has('ff') || changed.has('fe')) ctx.set({ fs: 0 });
          if (changed.has('dd')) ctx.set({ dc: '' });
          if (changed.has('dw')) ctx.set({ dc: writeValue(String(p.dc), dataOf(String(p.dd)), chart().row - 1, Number(p.dw)) });
          else if (changed.has('dd') || changed.has('di')) pickRow(Number(p.di));
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        // Geteilte Links nennen nur Zelle und Änderungen, das Eingabefeld folgt daraus
        if (first && mode() === 'tabelle') choose(String(p.tz));
        // Ebenso zeigt der Regler im Diagramm den Wert der gewählten Zeile
        if (first && mode() === 'diagramm') pickRow(Number(p.di));
        if (first || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        } else if (id === 'step') ctx.set({ fs: flow().step >= flow().steps ? 0 : flow().step + 1 });
        else if (id === 'order') ctx.set({ wn: Number(p.wn) >= ORDERS.length ? 1 : Number(p.wn) + 1, wt: '' });
        else if (id === 'solve') ctx.set({ wt: ORDERS[written().k]!.solution[lang] });
        else if (id === 'reset' && mode() === 'tabelle') {
          ctx.set({ ta: '' });
          choose(String(p.tz));
        } else if (id === 'reset') {
          ctx.set({ dc: '' });
          pickRow(Number(p.di));
        }
        if (id !== 'check') ctx.announce(message());
        refresh();
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          tr,
          hit: (id, r, label) => hits.push({ id, r, label }),
          still: prefersReducedMotion(),
          compact: narrow(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r = stage();
        const m = mode();
        if (m === 'tabelle') drawSheet(v, r, sheet());
        else if (m === 'kopieren') drawCopy(v, r, copied());
        else if (m === 'schreiben') drawWrite(v, r, written());
        else if (m === 'wenn') drawIf(v, r, decided());
        else if (m === 'fluss') drawFlow(v, r, flow());
        else if (m === 'diagramm') drawChart(v, r, chart());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        // Eine Zeile besteht aus mehreren Feldern; für die Tastatur zählt sie nur einmal
        const all: KeyTarget[] = hits.filter((h, i) => h.label && hits.findIndex((o) => o.label === h.label) === i).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
        const sig = all.map((k) => `${k.id}:${k.label}:${k.rect ? `${Math.round(k.rect.x)},${Math.round(k.rect.y)}` : ''}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(all);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
