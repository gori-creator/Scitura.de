import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import type { View } from './common';
import { localizeSql, type Lang } from './data';
import { ALGEBRA, algebraCase, cellCondition, cellsCode, clickRun, clickTable, databaseOf, joinData, parseCells, SAMPLES, sampleOf, toggleCell, toggleColumn, type AggId, type OpCode } from './model';
import { PRESETS } from './presets';
import { algebraMessage, chosenNode, drawAlgebra, type AlgebraState } from './scene-algebra';
import { clickMessage, drawClick, type ClickView } from './scene-click';
import { drawGroup, groupMessage, groupRows, type GroupState } from './scene-group';
import { drawJoin, joinMessage, joinSteps, type JoinState } from './scene-join';
import { drawQuiz } from './scene-quiz';
import { drawType, resultText, typeMessage, typeRun, typeSteps, type TypeState } from './scene-type';
import { STRINGS } from './strings';
import { checkTask, makeTask, type SqlTask, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'klick' | 'tippen' | 'verbund' | 'gruppe' | 'algebra' | 'ueben';

/** Sekunden je Schritt beim Abspielen. */
const STEP_TIME = 2.6;

type Values = Record<string, unknown>;
/** Ansichten mit Schritten (vor, zurück, abspielen). */
const hasSteps = (v: Values) => v.mode === 'tippen' || v.mode === 'verbund';
const cells = (v: Values) => Math.floor(String(v.bd).length / 2);

const OP_OPTIONS = [
  { value: 'e', label: L('=', '=') },
  { value: 'n', label: L('<>', '<>') },
  { value: 'k', label: L('<', '<') },
  { value: 'g', label: L('>', '>') },
] as const;

/**
 * Datenbanken abfragen mit SQL: per Klick filtern, SQL tippen und Schritt für
 * Schritt auswerten, Verbund, Gruppen, Relationenalgebra, Aufgaben.
 */
export default defineSimulation({
  id: 'sql-abfragen',
  animated: true,
  animatedIf: (v) => hasSteps(v),
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'klick', label: L('Filtern per Klick', 'Filter by tapping') },
        { value: 'tippen', label: L('SQL tippen', 'Type SQL') },
        { value: 'verbund', label: L('Verbund', 'Join') },
        { value: 'gruppe', label: L('Gruppieren', 'Group') },
        { value: 'algebra', label: L('Relationenalgebra', 'Relational algebra') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'klick',
    },
    {
      key: 'tb',
      type: 'choice',
      label: L('Tabelle', 'Table'),
      options: [
        { value: 'buch', label: L('Bücher', 'Books') },
        { value: 'leser', label: L('Leser', 'Readers') },
        { value: 'leihe', label: L('Ausleihen', 'Loans') },
        { value: 'tier', label: L('Zootiere', 'Zoo animals') },
        { value: 'gehege', label: L('Gehege', 'Enclosures') },
      ],
      default: 'buch',
      visibleIf: (v) => v.mode === 'klick',
    },
    { key: 'bd', type: 'text', label: L('Angetippte Zellen', 'Tapped cells'), default: '', maxLength: 4, control: false },
    { key: 'sp', type: 'text', label: L('Ausgeblendete Spalten', 'Hidden columns'), default: '', maxLength: 5, control: false },
    { key: 'v1', type: 'choice', label: L('Vergleich 1', 'Comparison 1'), options: OP_OPTIONS, default: 'e', visibleIf: (v) => v.mode === 'klick' && cells(v) >= 1 },
    {
      key: 'vk',
      type: 'choice',
      label: L('Verknüpfung', 'Connection'),
      options: [
        { value: 'und', label: L('AND (und)', 'AND') },
        { value: 'oder', label: L('OR (oder)', 'OR') },
      ],
      default: 'und',
      visibleIf: (v) => v.mode === 'klick' && cells(v) >= 2,
    },
    { key: 'v2', type: 'choice', label: L('Vergleich 2', 'Comparison 2'), options: OP_OPTIONS, default: 'e', visibleIf: (v) => v.mode === 'klick' && cells(v) >= 2 },
    { key: 'so', type: 'number', label: L('Sortieren nach Spalte (0 = nicht)', 'Sort by column (0 = no)'), min: 0, max: 5, step: 1, default: 0, visibleIf: (v) => v.mode === 'klick' },
    { key: 'ab', type: 'boolean', label: L('Absteigend (DESC)', 'Descending (DESC)'), default: false, visibleIf: (v) => v.mode === 'klick' && v.so !== 0 },
    {
      key: 'bs',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: SAMPLES.map((s) => ({ value: s.id, label: s.label })),
      default: 's1',
      visibleIf: (v) => v.mode === 'tippen',
    },
    {
      key: 'sq',
      type: 'text',
      label: L('Eigene Abfrage', 'Your own query'),
      default: '',
      maxLength: 200,
      placeholder: L('SELECT titel FROM buch', 'SELECT title FROM book'),
      help: L('Leer lassen für das Beispiel. Tabellen: buch, leser, leihe, tier, gehege.', 'Leave empty for the example. Tables: book, reader, loan, animal, enclosure.'),
      visibleIf: (v) => v.mode === 'tippen',
    },
    {
      key: 'vb',
      type: 'choice',
      label: L('Tabellen', 'Tables'),
      options: [
        { value: 'zoo', label: L('Tiere und Gehege', 'Animals and enclosures') },
        { value: 'leser', label: L('Ausleihen und Leser', 'Loans and readers') },
        { value: 'buch', label: L('Ausleihen und Bücher', 'Loans and books') },
      ],
      default: 'zoo',
      visibleIf: (v) => v.mode === 'verbund',
    },
    {
      key: 'kp',
      type: 'choice',
      label: L('Bedingung', 'Condition'),
      options: [
        { value: 'on', label: L('mit ON (Verbund)', 'with ON (join)') },
        { value: 'cross', label: L('ohne (Kreuzprodukt)', 'without (cross product)') },
      ],
      default: 'on',
      visibleIf: (v) => v.mode === 'verbund',
    },
    {
      key: 'gp',
      type: 'choice',
      label: L('Gruppieren nach', 'Group by'),
      options: [
        { value: 'art', label: L('Bücher: Art', 'Books: genre') },
        { value: 'jahr', label: L('Bücher: Jahr', 'Books: year') },
        { value: 'leser', label: L('Ausleihen: Leser', 'Loans: reader') },
        { value: 'tierart', label: L('Tiere: Art', 'Animals: species') },
        { value: 'gehege', label: L('Tiere: Gehege', 'Animals: enclosure') },
      ],
      default: 'art',
      visibleIf: (v) => v.mode === 'gruppe',
    },
    {
      key: 'fn',
      type: 'choice',
      label: L('Auswerten mit', 'Evaluate with'),
      options: [
        { value: 'count', label: L('COUNT (Anzahl)', 'COUNT (number)') },
        { value: 'sum', label: L('SUM (Summe)', 'SUM (total)') },
        { value: 'avg', label: L('AVG (Durchschnitt)', 'AVG (average)') },
        { value: 'min', label: L('MIN (kleinster Wert)', 'MIN (smallest value)') },
        { value: 'max', label: L('MAX (größter Wert)', 'MAX (largest value)') },
      ],
      default: 'count',
      visibleIf: (v) => v.mode === 'gruppe',
    },
    { key: 'hv', type: 'number', label: L('Mindestens so viele Zeilen je Gruppe (HAVING)', 'At least this many rows per group (HAVING)'), min: 0, max: 4, step: 1, default: 0, visibleIf: (v) => v.mode === 'gruppe' },
    { key: 'gw', type: 'text', label: L('Gewählte Gruppe', 'Selected group'), default: '1', maxLength: 1, control: false },
    {
      key: 'al',
      type: 'choice',
      label: L('Abfrage', 'Query'),
      options: ALGEBRA.map((a) => ({ value: a.id, label: a.label })),
      default: 'a1',
      visibleIf: (v) => v.mode === 'algebra',
    },
    {
      key: 'rf',
      type: 'choice',
      label: L('Reihenfolge', 'Order'),
      options: [
        { value: 'spaet', label: L('erst verbinden, dann filtern', 'join first, then filter') },
        { value: 'frueh', label: L('erst filtern, dann verbinden', 'filter first, then join') },
      ],
      default: 'spaet',
      visibleIf: (v) => v.mode === 'algebra' && v.al !== 'a1',
    },
    { key: 'kn', type: 'text', label: L('Gewählter Knoten', 'Selected node'), default: 'w', maxLength: 5, control: false },
    { key: 'st', type: 'text', label: L('Schritt', 'Step'), default: '1', maxLength: 2, control: false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 160, placeholder: L('Nummer, Zahl oder SQL', 'number or SQL'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'first', label: L('Anfang', 'Start'), visibleIf: hasSteps },
    { id: 'prev', label: L('Zurück', 'Back'), visibleIf: hasSteps },
    { id: 'next', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: hasSteps },
    { id: 'last', label: L('Ende', 'End'), visibleIf: hasSteps },
    { id: 'clear', label: L('Bedingungen löschen', 'Clear conditions'), visibleIf: (v) => v.mode === 'klick' && (v.bd !== '' || v.sp !== '') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'tippen'
      ? L('Beispiel wählen oder selbst tippen. „Nächster Schritt“ zeigt, was die Datenbank tut.', 'Choose an example or type your own. “Next step” shows what the database does.')
      : v.mode === 'verbund'
        ? L('„Nächster Schritt“ vergleicht die nächste Zeile. Probiere auch das Kreuzprodukt.', '“Next step” compares the next row. Also try the cross product.')
        : v.mode === 'gruppe'
          ? L('Gruppe antippen, um die Rechnung zu sehen. Dann eine andere Auswertung wählen.', 'Tap a group to see the calculation. Then choose another evaluation.')
          : v.mode === 'algebra'
            ? L('Kasten im Baum antippen: So sieht die Tabelle an dieser Stelle aus.', 'Tap a box in the tree: this is what the table looks like at that point.')
            : v.mode === 'ueben'
              ? L('Aufgabe lesen, Antwort antippen oder eingeben, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.')
              : L('Zelle antippen: Bedingung. Spaltenkopf antippen: Spalte weglassen. Der SQL-Text schreibt sich mit.', 'Tap a cell: condition. Tap a column header: leave the column out. The SQL text writes itself.'),
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'key', label: L('Angaben', 'Details') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    /** Unterstrich in Namen wie gehege_id ist hier kein Index, sondern ein echtes Zeichen. */
    const plain = <T extends string | null>(s: T) => (s === null ? s : s.replace(/_/g, '\\_'));
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const tv = { tr, lang, fmt: ctx.fmt };

    /* ---------------- Zustand ---------------- */
    let hits: { id: string; r: Rect; label?: string }[] = [];
    let keySig = '';
    /** Zeit im laufenden Schritt; `null`, solange nicht abgespielt wird. */
    let clockT: number | null = null;

    // Üben
    let task: SqlTask = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const clickState = (): ClickView => ({ table: p.tb, cells: String(p.bd), ops: [p.v1 as OpCode, p.v2 as OpCode], hidden: String(p.sp), link: p.vk as 'und' | 'oder', sort: Number(p.so), desc: Boolean(p.ab), veil: veiled() });
    /** Eigene Abfrage oder Beispiel; Namen in der anderen Sprache werden übersetzt. */
    const query = () => {
      const own = String(p.sq).trim();
      const s = sampleOf(p.bs);
      if (!own) return { sql: s.sql[lang], db: s.db };
      const db = databaseOf(own, s.db);
      return { sql: localizeSql(own, db, lang), db };
    };
    const length = (): number => (p.mode === 'tippen' ? typeSteps(query(), lang) : joinSteps(p.vb, lang));
    const step = (): number => Math.max(1, Math.min(length(), /^\d+$/.test(String(p.st)) ? Number(p.st) : 1));
    const typeState = (): TypeState => ({ ...query(), step: step(), hidden: veiled() });
    const joinState = (): JoinState => ({ id: p.vb, cross: p.kp === 'cross', step: step(), hidden: veiled() });
    const groupState = (): GroupState => ({ id: p.gp, fn: p.fn as AggId, having: Number(p.hv), pick: /^[1-9]$/.test(String(p.gw)) ? Number(p.gw) - 1 : 0, hidden: veiled() });
    const algebraState = (): AlgebraState => ({ id: p.al, early: p.rf === 'frueh', path: String(p.kn).slice(1), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'klick':
          return clickMessage(tv, clickState()).text;
        case 'tippen':
          return typeMessage(tv, typeState()).text;
        case 'verbund':
          return joinMessage(tv, joinState()).text;
        case 'gruppe':
          return groupMessage(tv, groupState()).text;
        case 'algebra':
          return algebraMessage(tv, algebraState()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }
    function goTo(k: number): void {
      const next = Math.max(1, Math.min(length(), k));
      if (String(p.st) !== String(next)) ctx.set({ st: String(next) });
      ctx.announce(veiled() ? message() : `${tr('stepOf', { i: next, n: length() })}: ${message()}`);
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const [kind, a, b] = id.split('-');
      if (kind === 'cell') {
        const t = clickTable(p.tb, lang);
        ctx.set({ bd: cellsCode(toggleCell(parseCells(String(p.bd), t), Number(a), Number(b), t)) });
      } else if (kind === 'head') ctx.set({ sp: toggleColumn(String(p.sp), Number(a), clickTable(p.tb, lang)) });
      else if (kind === 'group') ctx.set({ gw: String(Number(a) + 1) });
      else if (kind === 'node') ctx.set({ kn: `w${a}` });
      else if (id.startsWith('opt')) {
        ctx.set({ qa: id.slice(3) });
        refresh();
        return;
      }
      ctx.announce(message());
      refresh();
    }
    new TapTarget(surface, {
      hit: (px, py) => {
        for (let i = hits.length - 1; i >= 0; i--) {
          const { r } = hits[i]!;
          if (px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h) return hits[i]!.id;
        }
        return null;
      },
      onTap: tap,
    });

    /* ---------------- Üben ---------------- */
    function runCheck(): void {
      const res = checkTask(task, String(p.qa), lang);
      const solved = qVerdict === 'ok';
      qVerdict = res;
      if (res === 'invalid' || solved) return;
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
    /** Zusatzangaben und Ergebnis je Ansicht. */
    function details(): { key: string | null; res: string | null } {
      switch (mode()) {
        case 'klick': {
          const s = clickState();
          const t = clickTable(s.table, lang);
          const list = parseCells(s.cells, t).map((c, i) => cellCondition(c, s.ops[i]!, t));
          return { key: list.length ? list.join(s.link === 'und' ? ' AND ' : ' OR ') : tr('kNoCond'), res: resultText(tv, clickRun(s, lang)) };
        }
        case 'tippen': {
          const q = query();
          const run = typeRun(q, lang);
          return { key: q.sql, res: 'error' in run ? null : resultText(tv, run) };
        }
        case 'verbund': {
          const s = joinState();
          const d = joinData(s.id, s.cross, lang);
          return { key: d.sql.join(' '), res: tr('jResult', { n: d.matches.length }) };
        }
        case 'gruppe': {
          const n = groupRows(tv, groupState()).filter((g) => g.kept).length;
          return { key: null, res: tr(n === 1 ? 'gResOne' : 'gRes', { n }) };
        }
        case 'algebra': {
          const c = algebraCase(p.al);
          const run = typeRun({ sql: c.sql[lang], db: c.db }, lang);
          return { key: tr('aSql', { s: c.sql[lang] }), res: 'error' in run ? null : resultText(tv, run) };
        }
        default:
          return { key: null, res: null };
      }
    }
    function refresh(): void {
      const names: Record<Mode, string> = { klick: 'canvasClick', tippen: 'canvasType', verbund: 'canvasJoin', gruppe: 'canvasGroup', algebra: 'canvasAlgebra', ueben: 'canvasQuiz' };
      surface.canvas.setAttribute('aria-label', ctx.t(names[mode()]));
      const d = details();
      ctx.readout('info', plain(message()));
      ctx.readout('key', plain(d.key));
      ctx.readout('res', plain(d.res));
      ctx.requestRender();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const any = (...keys: string[]) => keys.some((k) => changed.has(k));
        const flow = ['mode', 'bs', 'sq', 'vb', 'kp'];
        // Andere Ansicht oder andere Abfrage: Der Ablauf beginnt von vorn
        if (source === 'input') {
          if (changed.has('bs') && p.sq !== '') ctx.set({ sq: '' });
          if (any(...flow)) ctx.set({ st: '1' });
          if (changed.has('tb')) ctx.set({ bd: '', sp: '', v1: 'e', v2: 'e', so: 0 });
          if (changed.has('gp')) ctx.set({ gw: '1' });
          if (changed.has('al')) ctx.set({ kn: 'w' });
          // Der Baum sieht nach dem Umstellen anders aus: gewählt bleibt nur, was es noch gibt
          if (changed.has('rf') && chosenNode(algebraState(), lang).path !== String(p.kn).slice(1)) ctx.set({ kn: 'w' });
        }
        if (fresh || any(...flow)) {
          ctx.clock.pause();
          clockT = null;
        }
        if (fresh || changed.has('qn')) {
          task = makeTask(Number(p.qn));
          qVerdict = null;
          qTries = 0;
        }
        if (source === 'input' && changed.has('qn') && !changed.has('qa') && p.qa !== '') ctx.set({ qa: '' });
        if (changed.has('qa') && qVerdict !== 'ok') qVerdict = null;
        refresh();
      },
      action(id) {
        if (id === 'first' || id === 'prev' || id === 'next' || id === 'last') {
          ctx.clock.pause();
          clockT = null;
          // Vom Ende aus beginnt „Nächster Schritt“ wieder vorn
          goTo(id === 'first' ? 1 : id === 'last' ? length() : id === 'prev' ? step() - 1 : step() >= length() ? 1 : step() + 1);
        } else if (id === 'clear') {
          ctx.set({ bd: '', sp: '', v1: 'e', v2: 'e' });
          ctx.announce(message());
        } else if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: Number(p.qn) >= 999 ? 1 : Number(p.qn) + 1, qa: '' });
          return;
        }
        refresh();
      },
      tick(dt) {
        // Verdeckte Aufgabe: Der Ablauf würde die Lösung zeigen
        if (!hasSteps(p) || veiled()) {
          ctx.clock.pause();
          return;
        }
        if (clockT === null) {
          clockT = 0;
          if (step() >= length()) goTo(1);
        }
        clockT += Math.min(dt, 0.2);
        if (clockT >= STEP_TIME) {
          if (step() >= length()) {
            clockT = null;
            ctx.clock.pause();
          } else {
            clockT = 0;
            goTo(step() + 1);
          }
          refresh();
        }
      },
      resetTime() {
        clockT = null;
        if (hasSteps(p)) goTo(1);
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
          compact: surface.width < 560,
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'klick') drawClick(v, r, clickState());
        else if (m === 'tippen') drawType(v, r, typeState());
        else if (m === 'verbund') drawJoin(v, r, joinState());
        else if (m === 'gruppe') drawGroup(v, r, groupState());
        else if (m === 'algebra') drawAlgebra(v, r, algebraState());
        else drawQuiz(v, r, { n: Number(p.qn), task, answer: String(p.qa), verdict: qVerdict, tries: qTries, score });
        const all: KeyTarget[] = hits.filter((h) => h.label).map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) }));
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
