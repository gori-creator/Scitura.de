import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { readInput, show, TABLES, tableId, toggleCol, PEOPLE } from './data';
import { PRESETS } from './presets';
import { cardMessage, cardView, drawCardView, termOf } from './scene-card';
import { changeSpot, doubleMessage, doubleView, drawDouble } from './scene-double';
import { ADD_MAX, colNames, drawKeys, keyMessage, keyView } from './scene-keys';
import { drawQuiz } from './scene-quiz';
import { condition, drawSearch, searchMessage, searchView } from './scene-search';
import { drawSort, sortMessage, sortView } from './scene-sort';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['karte', 'suche', 'sortieren', 'schluessel', 'redundanz', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Bedingungen, die zu jeder Tabelle etwas finden: Spalte, Vergleich, Wert, zweite Bedingung. */
const START = {
  buecher: { fa: 3, fo: 'gt', fw: L('2010', '2010'), fb: 5, fp: 'eq', fx: L('ja', 'yes') },
  tiere: { fa: 3, fo: 'eq', fw: L('Katze', 'cat'), fb: 4, fp: 'gt', fx: L('5', '5') },
  raeder: { fa: 5, fo: 'eq', fw: L('ja', 'yes'), fb: 2, fp: 'eq', fx: L('blau', 'blue') },
} as const;
/**
 * Tabellen, Datensätze und Schlüssel: Begriffe an Karteikarte und Tabelle,
 * Suchen und Filtern, Sortieren, Primärschlüssel, doppelte Daten.
 */
export default defineSimulation({
  id: 'datenbank-tabellen',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'karte', label: L('Karte und Tabelle', 'Card and table') },
        { value: 'suche', label: L('Suchen', 'Searching') },
        { value: 'sortieren', label: L('Sortieren', 'Sorting') },
        { value: 'schluessel', label: L('Schlüssel', 'Keys') },
        { value: 'redundanz', label: L('Doppelte Daten', 'Double data') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'karte',
    },
    {
      key: 'kt',
      type: 'choice',
      label: L('Tabelle', 'Table'),
      options: [
        { value: 'buecher', label: L('Bücher', 'Books') },
        { value: 'tiere', label: L('Tiere', 'Animals') },
        { value: 'raeder', label: L('Räder', 'Bikes') },
      ],
      default: 'buecher',
      visibleIf: is('karte'),
    },
    {
      key: 'kw',
      type: 'choice',
      label: L('Markieren', 'Highlight'),
      options: [
        { value: 'wert', label: L('Feld', 'field') },
        { value: 'datensatz', label: L('Zeile', 'row') },
        { value: 'attribut', label: L('Spalte', 'column') },
        { value: 'tabelle', label: L('alles', 'everything') },
      ],
      default: 'wert',
      visibleIf: is('karte'),
    },
    { key: 'kr', type: 'number', label: L('Zeile', 'Row'), min: 1, max: 8, step: 1, default: 1, visibleIf: is('karte') },
    { key: 'kc', type: 'number', label: L('Spalte', 'Column'), min: 1, max: 5, step: 1, default: 2, visibleIf: is('karte') },
    // Suchen
    {
      key: 'fd',
      type: 'choice',
      label: L('Tabelle', 'Table'),
      options: [
        { value: 'buecher', label: L('Bücher', 'Books') },
        { value: 'tiere', label: L('Tiere', 'Animals') },
        { value: 'raeder', label: L('Räder', 'Bikes') },
      ],
      default: 'buecher',
      visibleIf: is('suche'),
    },
    { key: 'fa', type: 'number', label: L('Spalte', 'Column'), min: 1, max: 5, step: 1, default: 3, visibleIf: is('suche') },
    {
      key: 'fo',
      type: 'choice',
      label: L('Vergleich', 'Comparison'),
      options: [
        { value: 'eq', label: L('=', '=') },
        { value: 'ne', label: L('≠', '≠') },
        { value: 'lt', label: L('<', '<') },
        { value: 'gt', label: L('>', '>') },
        { value: 'has', label: L('enthält', 'contains') },
      ],
      default: 'gt',
      visibleIf: is('suche'),
    },
    { key: 'fw', type: 'text', label: L('Suchwert', 'Search value'), default: '2010', maxLength: 16, visibleIf: is('suche') },
    {
      key: 'fv',
      type: 'choice',
      label: L('Zweite Bedingung', 'Second condition'),
      options: [
        { value: 'aus', label: L('keine', 'none') },
        { value: 'und', label: L('UND', 'AND') },
        { value: 'oder', label: L('ODER', 'OR') },
      ],
      default: 'aus',
      visibleIf: is('suche'),
    },
    { key: 'fb', type: 'number', label: L('2. Spalte', '2nd column'), min: 1, max: 5, step: 1, default: 5, visibleIf: (v) => v.mode === 'suche' && v.fv !== 'aus' },
    {
      key: 'fp',
      type: 'choice',
      label: L('2. Vergleich', '2nd comparison'),
      options: [
        { value: 'eq', label: L('=', '=') },
        { value: 'ne', label: L('≠', '≠') },
        { value: 'lt', label: L('<', '<') },
        { value: 'gt', label: L('>', '>') },
        { value: 'has', label: L('enthält', 'contains') },
      ],
      default: 'eq',
      visibleIf: (v) => v.mode === 'suche' && v.fv !== 'aus',
    },
    { key: 'fx', type: 'text', label: L('2. Suchwert', '2nd search value'), default: 'ja', maxLength: 16, visibleIf: (v) => v.mode === 'suche' && v.fv !== 'aus' },
    { key: 'fh', type: 'boolean', label: L('Nur Treffer zeigen (filtern)', 'Show matches only (filter)'), default: false, visibleIf: is('suche') },
    { key: 'fr', type: 'number', label: L('Datensatz prüfen: Zeile', 'Check record: row'), min: 1, max: 8, step: 1, default: 1, visibleIf: is('suche') },
    // Sortieren
    {
      key: 'sd',
      type: 'choice',
      label: L('Tabelle', 'Table'),
      options: [
        { value: 'buecher', label: L('Bücher', 'Books') },
        { value: 'tiere', label: L('Tiere', 'Animals') },
        { value: 'raeder', label: L('Räder', 'Bikes') },
      ],
      default: 'buecher',
      visibleIf: is('sortieren'),
    },
    { key: 'sa', type: 'number', label: L('Sortieren nach Spalte', 'Sort by column'), min: 1, max: 5, step: 1, default: 4, visibleIf: is('sortieren') },
    {
      key: 'sr',
      type: 'choice',
      label: L('Richtung', 'Direction'),
      options: [
        { value: 'auf', label: L('aufsteigend', 'ascending') },
        { value: 'ab', label: L('absteigend', 'descending') },
      ],
      default: 'auf',
      visibleIf: is('sortieren'),
    },
    { key: 'sb', type: 'number', label: L('Bei Gleichstand Spalte (0: keine)', 'For ties use column (0: none)'), min: 0, max: 5, step: 1, default: 0, visibleIf: is('sortieren') },
    { key: 'st', type: 'boolean', label: L('Zahlen als Text speichern', 'Store numbers as text'), default: false, visibleIf: is('sortieren') },
    { key: 'sz', type: 'number', label: L('Datensatz verfolgen: Zeile', 'Follow record: row'), min: 1, max: 8, step: 1, default: 1, visibleIf: is('sortieren') },
    // Schlüssel
    { key: 'yk', type: 'text', label: L('Gewählte Spalten', 'Chosen columns'), default: '23', maxLength: 5, placeholder: L('z. B. 23', 'e.g. 23'), visibleIf: is('schluessel') },
    { key: 'yn', type: 'number', label: L('Neue Personen', 'New people'), min: 0, max: ADD_MAX, step: 1, default: 0, visibleIf: is('schluessel') },
    // Doppelte Daten
    {
      key: 'rb',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'ausleihe', label: L('Umzug', 'Moving house') },
        { value: 'ag', label: L('Neuer Raum', 'New room') },
      ],
      default: 'ausleihe',
      visibleIf: is('redundanz'),
    },
    {
      key: 'rt',
      type: 'choice',
      label: L('Gespeichert in', 'Stored in'),
      options: [
        { value: 'eine', label: L('einer Tabelle', 'one table') },
        { value: 'zwei', label: L('zwei Tabellen', 'two tables') },
      ],
      default: 'eine',
      visibleIf: is('redundanz'),
    },
    { key: 'rr', type: 'number', label: L('Zeile', 'Row'), min: 1, max: 5, step: 1, default: 1, visibleIf: (v) => v.mode === 'redundanz' && v.rt === 'zwei' },
    { key: 'rc', type: 'text', label: L('Geänderte Stellen', 'Changed places'), default: '', maxLength: 5, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'add', label: L('Person aufnehmen', 'Add a person'), primary: true, visibleIf: is('schluessel') },
    { id: 'undo', label: L('Änderungen zurücknehmen', 'Undo changes'), visibleIf: (v) => v.mode === 'redundanz' && v.rc !== '' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      karte: L('Tippe ein Feld an und wähle, was markiert wird.', 'Tap a field and choose what is highlighted.'),
      suche: L('Tippe einen Spaltenkopf an und stelle die Bedingung ein.', 'Tap a column head and set the condition.'),
      sortieren: L('Tippe einen Spaltenkopf an. Zweimal antippen dreht die Richtung um.', 'Tap a column head. Tapping it twice reverses the direction.'),
      schluessel: L('Tippe Spaltenköpfe an: Welche Auswahl ist eindeutig?', 'Tap column heads: which selection is unique?'),
      redundanz: L('Tippe die Datensätze an, die geändert werden müssen.', 'Tap the records that have to be changed.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.karte;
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
    const card = () => ({ ...cardView(String(p.kt), Number(p.kr), Number(p.kc), String(p.kw)), hidden: veiled() });
    const search = () => ({
      ...searchView(String(p.fd), condition(Number(p.fa), String(p.fo), String(p.fw)), String(p.fv), condition(Number(p.fb), String(p.fp), String(p.fx)), Boolean(p.fh), Number(p.fr), lang, ctx.fmt),
      hidden: veiled(),
    });
    const sorted = () => ({ ...sortView(String(p.sd), Number(p.sa), String(p.sr), Number(p.sb), Boolean(p.st), Number(p.sz), lang), hidden: veiled() });
    const keys = () => ({ ...keyView(String(p.yk), Number(p.yn)), hidden: veiled() });
    const double = () => ({ ...doubleView(String(p.rb), String(p.rt), String(p.rc), Number(p.rr)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'karte':
          return cardMessage(tv, card()).text;
        case 'suche':
          return searchMessage(tv, search()).text;
        case 'sortieren':
          return sortMessage(tv, sorted()).text;
        case 'schluessel':
          return keyMessage(tv, keys()).text;
        case 'redundanz':
          return doubleMessage(tv, double()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    /** Neue Spalte: Der Suchwert kommt aus dem gewählten Datensatz, damit er zum Datentyp passt. */
    function fitValue(col: 'fa' | 'fb', value: 'fw' | 'fx', op: 'fo' | 'fp'): void {
      const s = search();
      const c = Number(p[col]) - 1;
      const patch: Record<string, string> = { [value]: show(s.table.rows[s.row]![c]!, lang, ctx.fmt) };
      if (s.table.cols[c]!.type === 'bool') patch[op] = 'eq';
      ctx.set(patch);
    }
    /** „ja“ und „yes“ gelten in beiden Sprachen; im Feld steht das Wort der eigenen Sprache. */
    function ownYes(value: 'fw' | 'fx'): void {
      const s = String(p[value]).trim();
      if (/^(ja|nein|yes|no)$/i.test(s)) ctx.set({ [value]: show(readInput(s, 'bool') === true, lang, ctx.fmt) });
    }
    function tap(id: string): void {
      const m = mode();
      const n = Number(id.slice(1));
      if (m === 'ueben') ctx.set({ qa: id.slice(3) });
      else if (m === 'karte') {
        const [r, c] = id.slice(1).split('_').map(Number);
        ctx.set({ kr: r!, kc: c! });
      } else if (m === 'suche' && id[0] === 'h') {
        ctx.set({ fa: n });
        fitValue('fa', 'fw', 'fo');
      } else if (m === 'suche') ctx.set({ fr: n });
      else if (m === 'sortieren' && id[0] === 'h') ctx.set(n === Number(p.sa) ? { sr: p.sr === 'ab' ? 'auf' : 'ab' } : { sa: n, sr: 'auf' });
      else if (m === 'sortieren') ctx.set({ sz: n });
      else if (m === 'schluessel') ctx.set({ yk: toggleCol(String(p.yk), n - 1, PEOPLE.cols.length) });
      else if (m === 'redundanz') change(n);
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Doppelte Daten: Zeilen 1–5 gehören zur ersten, 11–13 zur zweiten Tabelle. */
    function change(n: number): void {
      const s = double();
      if (s.two && n < 10) ctx.set({ rr: n });
      else if (s.two && n === 11) ctx.set({ rc: changeSpot(s, 0) ?? '' });
      else if (!s.two) {
        const next = changeSpot(s, n - 1);
        if (next !== null) ctx.set({ rc: next });
      }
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
        case 'karte': {
          const s = card();
          return tr('resKarte', { t: termOf(tv, s), a: s.table.cols[s.col]!.name[lang], x: show(s.table.rows[s.row]![s.col]!, lang, ctx.fmt) });
        }
        case 'suche': {
          const s = search();
          const names = s.table.rows.filter((_, i) => s.match[i]).map((r) => show(r[1]!, lang, ctx.fmt));
          return s.problem ? tr('resProblem') : tr('resSuche', { k: s.count, l: names.length ? `: ${names.join(', ')}` : '' });
        }
        case 'sortieren': {
          const s = sorted();
          const at = (i: number) => show(s.table.rows[s.order.at(i)!]![s.col]!, lang, ctx.fmt);
          return tr('resSortieren', { a: s.table.cols[s.col]!.name[lang], x: at(0), y: at(-1), l: s.order.map((i) => i + 1).join(', ') });
        }
        case 'schluessel': {
          const s = keys();
          return s.state === 'none' ? tr('resNone') : tr(s.state === 'double' ? 'resDouble' : 'resUnique', { a: colNames(tv, s.cols), n: s.groups.reduce((a, g) => a + g.length, 0) });
        }
        case 'redundanz':
          return tr('resRedundanz', { n: double().need });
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
          if (changed.has('fd')) {
            const s = START[tableId(String(p.fd))];
            ctx.set({ ...s, fw: s.fw[lang], fx: s.fx[lang], fr: 1 });
          } else {
            if (changed.has('fa')) fitValue('fa', 'fw', 'fo');
            if (changed.has('fb')) fitValue('fb', 'fx', 'fp');
          }
          if (changed.has('sd')) ctx.set({ sa: TABLES[tableId(String(p.sd))].cols.map((c) => c.type).lastIndexOf('number') + 1, sb: 0, sz: 1 });
          if (changed.has('rb') || changed.has('rt')) ctx.set({ rc: '' });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (mode() === 'suche' && (first || changed.has('mode') || changed.has('fv'))) {
          ownYes('fw');
          if (p.fv !== 'aus') ownYes('fx');
        }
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
        } else if (id === 'add') ctx.set({ yn: Number(p.yn) >= ADD_MAX ? 0 : Number(p.yn) + 1 });
        else if (id === 'undo') ctx.set({ rc: '' });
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
        if (m === 'karte') drawCardView(v, r, card());
        else if (m === 'suche') drawSearch(v, r, search());
        else if (m === 'sortieren') drawSort(v, r, sorted());
        else if (m === 'schluessel') drawKeys(v, r, keys());
        else if (m === 'redundanz') drawDouble(v, r, double());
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
