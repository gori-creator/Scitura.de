import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { PRESETS } from './presets';
import { crawlMessage, crawlView, drawCrawl } from './scene-crawl';
import { drawIndex, indexMessage, indexView } from './scene-index';
import { drawShares, MAX_ROUNDS, percent, shareMessage, shareView } from './scene-links';
import { drawQuiz } from './scene-quiz';
import { drawRank, rankMessage, rankView } from './scene-rank';
import { drawSearch, searchMessage, searchView } from './scene-search';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';
import { indexed, netId, NETS, PAGE_COUNT } from './web';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['crawler', 'index', 'suche', 'ranking', 'links', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const NET_OPTIONS = [
  { value: 'tiere', label: NETS.tiere.name },
  { value: 'rad', label: NETS.rad.name },
];
const net = <K extends string>(key: K, mode: Mode) => ({ key, type: 'choice' as const, label: L('Kleines Web', 'Small web'), options: NET_OPTIONS, default: 'tiere', visibleIf: is(mode) });
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, mode: Mode) => ({ key, type: 'number' as const, label, min, max, step: 1, default: def, visibleIf: is(mode) });
/** Höchstzahl der Wörter im Index (mit Füllwörtern). */
export const MAX_WORDS = 27;
/**
 * Suchmaschine: Crawler, Index, Suche, Rangfolge und das Gewicht der Links
 * an zwei erfundenen kleinen Webs mit je acht Seiten.
 */
export default defineSimulation({
  id: 'suchmaschine',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'crawler', label: L('Crawler', 'Crawler') },
        { value: 'index', label: L('Index', 'Index') },
        { value: 'suche', label: L('Suche', 'Search') },
        { value: 'ranking', label: L('Rangfolge', 'Ranking') },
        { value: 'links', label: L('Links zählen', 'Counting links') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'crawler',
    },
    // Crawler
    net('cn', 'crawler'),
    num('cs', L('Start bei Seite', 'Start at page'), 1, PAGE_COUNT, 1, 'crawler'),
    num('ck', L('Schritte', 'Steps'), 0, PAGE_COUNT, 0, 'crawler'),
    num('cb', L('Gesperrte Seite (0 = keine)', 'Blocked page (0 = none)'), 0, PAGE_COUNT, 0, 'crawler'),
    {
      key: 'cw',
      type: 'choice',
      label: L('Als Nächstes', 'Next up'),
      options: [
        { value: 'schlange', label: L('älteste Links zuerst', 'oldest links first') },
        { value: 'stapel', label: L('neueste Links zuerst', 'newest links first') },
      ],
      default: 'schlange',
      visibleIf: is('crawler'),
    },
    // Index
    net('in', 'index'),
    num('ik', L('Eingelesene Seiten', 'Pages read in'), 0, 7, 1, 'index'),
    num('iw', L('Wort', 'Word'), 1, MAX_WORDS, 1, 'index'),
    { key: 'is', type: 'boolean', label: L('Füllwörter behalten', 'Keep filler words'), default: false, visibleIf: is('index') },
    // Suche
    net('sn', 'suche'),
    { key: 'sq', type: 'text', label: L('Suchwörter', 'Search words'), default: '', maxLength: 40, placeholder: L('Hund Katze', 'dog cat'), visibleIf: is('suche') },
    {
      key: 'sv',
      type: 'choice',
      label: L('Verknüpfung', 'Combine with'),
      options: [
        { value: 'und', label: L('UND', 'AND') },
        { value: 'oder', label: L('ODER', 'OR') },
      ],
      default: 'und',
      visibleIf: is('suche'),
    },
    num('sp', L('Seite lesen', 'Read page'), 1, PAGE_COUNT, 3, 'suche'),
    // Rangfolge
    net('rn', 'ranking'),
    { key: 'rq', type: 'text', label: L('Suchwörter', 'Search words'), default: '', maxLength: 40, placeholder: L('leer: Hund oder Rad', 'empty: dog or bike'), visibleIf: is('ranking') },
    num('rw', L('Gewicht: Wörter im Text', 'Weight: words in text'), 0, 3, 1, 'ranking'),
    num('rt', L('Gewicht: Wort im Titel', 'Weight: word in title'), 0, 3, 0, 'ranking'),
    num('rl', L('Gewicht: Links zur Seite', 'Weight: links to the page'), 0, 3, 0, 'ranking'),
    num('ra', L('Gewicht: Aktualität', 'Weight: freshness'), 0, 3, 0, 'ranking'),
    { key: 'rs', type: 'boolean', label: L('Trickseite (Seite 8) im Index', 'Trick page (page 8) in the index'), default: false, visibleIf: is('ranking') },
    { key: 'rd', type: 'boolean', label: L('Anzeige oben', 'Ad on top'), default: false, visibleIf: is('ranking') },
    // Links zählen
    net('pn', 'links'),
    num('pk', L('Runden', 'Rounds'), 0, MAX_ROUNDS, 0, 'links'),
    num('pw', L('Seite untersuchen', 'Inspect page'), 1, PAGE_COUNT, 1, 'links'),
    { key: 'pz', type: 'boolean', label: L('Zufallssprünge (15 %)', 'Random jumps (15%)'), default: true, visibleIf: is('links') },
    num('pa', L('Zusätzlicher Link von (0 = keiner)', 'Extra link from (0 = none)'), 0, PAGE_COUNT, 0, 'links'),
    num('pb', L('Zusätzlicher Link nach', 'Extra link to'), 1, PAGE_COUNT, 8, 'links'),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, 'ueben'),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'step', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: is('crawler') },
    { id: 'read', label: L('Nächste Seite einlesen', 'Read in next page'), primary: true, visibleIf: is('index') },
    { id: 'round', label: L('Nächste Runde', 'Next round'), primary: true, visibleIf: is('links') },
    { id: 'restart', label: L('Von vorn', 'Start again'), visibleIf: is('crawler', 'index', 'links') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      crawler: L('Tippe „Nächster Schritt“ oder eine Seite, um dort zu starten.', 'Tap “Next step” or a page to start there.'),
      index: L('Lies Seiten ein und tippe ein Wort an.', 'Read in pages and tap a word.'),
      suche: L('Schreibe Suchwörter und tippe einen Treffer an.', 'Write search words and tap a hit.'),
      ranking: L('Verändere die Gewichte: Wer steht oben?', 'Change the weights: who is on top?'),
      links: L('Spiele Runden durch und tippe eine Seite an.', 'Play rounds and tap a page.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.crawler;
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
    /** Verdeckt getippt: Die Meldung sagt, warum es nicht weitergeht. */
    let locked = false;
    /** Gewähltes Wort im Index; sein Platz ändert sich, wenn Seiten dazukommen. */
    let word = '';
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const stage = (): Rect => ({ x: 0, y: 0, w: surface.width, h: surface.height });
    const narrow = () => surface.width < 560;
    const crawler = () => ({ ...crawlView(String(p.cn), Number(p.cs), Number(p.ck), Number(p.cb), String(p.cw)), hidden: veiled(), locked });
    const index = () => ({ ...indexView(String(p.in), Number(p.ik), Number(p.iw), Boolean(p.is), lang), hidden: veiled() });
    /** Ohne Eingabe steht ein Beispiel im Suchfeld. */
    const query = () => String(p.sq).trim() || ctx.t(`example_${netId(String(p.sn))}`);
    const search = () => ({ ...searchView(String(p.sn), query(), String(p.sv), Number(p.sp), lang), hidden: veiled() });
    const ranking = () => ({
      ...rankView(String(p.rn), String(p.rq), { words: Number(p.rw), title: Number(p.rt), links: Number(p.rl), fresh: Number(p.ra) }, Boolean(p.rs), Boolean(p.rd), lang),
      hidden: veiled(),
    });
    const shares = () => ({ ...shareView(String(p.pn), Number(p.pk), Boolean(p.pz), Number(p.pa), Number(p.pb), Number(p.pw)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'crawler':
          return crawlMessage(tv, crawler()).text;
        case 'index':
          return indexMessage(tv, index()).text;
        case 'suche':
          return searchMessage(tv, search()).text;
        case 'ranking':
          return rankMessage(tv, ranking()).text;
        case 'links':
          return shareMessage(tv, shares()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    const PICK: Partial<Record<Mode, string>> = { index: 'iw', suche: 'sp', links: 'pw' };
    function tap(id: string): void {
      const m = mode();
      const key = PICK[m];
      if (m === 'ueben') {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: id.slice(3) });
      } else if (m === 'crawler') ctx.set({ cs: Number(id.slice(1)), ck: 0 });
      else if (key) ctx.set({ [key]: Number(id.slice(1)) });
      if (m !== 'ueben') ctx.announce(message());
      refresh();
    }
    /** Nach neuen Seiten bleibt dasselbe Wort gewählt. */
    function keepWord(): void {
      const at = index().entries.findIndex((e) => e.word === word);
      if (at >= 0) ctx.set({ iw: at + 1 });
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
        case 'crawler': {
          const s = crawler();
          return tr(s.done ? 'resCrawler' : 'resCrawling', { k: s.read.length, m: s.done ? s.lost.length : s.waiting.length });
        }
        case 'index': {
          const s = index();
          const e = s.entries[s.sel];
          return e ? tr('resIndex', { n: s.entries.length, w: e.word, x: e.pages.join(', ') }) : tr('resIndexNo');
        }
        case 'suche': {
          const s = search();
          return tr('resSuche', { k: s.hits.length, n: s.total });
        }
        case 'ranking': {
          const s = ranking();
          return tr('resRanking', { x: s.list.map((e) => e.page).join(', ') || tr('none') });
        }
        case 'links': {
          const s = shares();
          return tr('resLinks', { n: s.sel, p: percent(tv, s.shares[s.sel - 1]!), k: s.order.indexOf(s.sel) + 1 });
        }
        default:
          return null;
      }
    }
    const cap = (m: Mode) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      const s = index();
      word = s.entries[s.sel]?.word ?? word;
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
        locked = false;
        if (source === 'input') {
          // Anderes Web oder anderer Start: von vorn beginnen
          if ((changed.has('cn') || changed.has('cs') || changed.has('cb') || changed.has('cw')) && !changed.has('ck')) ctx.set({ ck: 0 });
          if (changed.has('in')) ctx.set({ ik: 1, iw: 1 });
          else if ((changed.has('ik') || changed.has('is')) && !changed.has('iw')) keepWord();
          if (changed.has('sn')) ctx.set({ sq: '' });
          if (changed.has('rn')) ctx.set({ rq: '' });
          if (changed.has('pn')) ctx.set({ pk: 0 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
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
        } else if (id === 'step') {
          // Verdeckte Aufgabe: Schon die Zahl der Schritte würde etwas verraten
          if (veiled()) locked = true;
          else ctx.set({ ck: Math.min(crawler().total, Number(p.ck) + 1) });
        } else if (id === 'read') {
          ctx.set({ ik: Math.min(indexed(netId(String(p.in))).length, Number(p.ik) + 1) });
          keepWord();
        }
        else if (id === 'round') ctx.set({ pk: Math.min(MAX_ROUNDS, Number(p.pk) + 1) });
        else if (id === 'restart') ctx.set(mode() === 'crawler' ? { ck: 0 } : mode() === 'index' ? { ik: 0 } : { pk: 0 });
        if (id !== 'check') ctx.announce(message());
        refresh();
      },
      hiddenChange() {
        locked = false;
        refresh();
      },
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
        if (m === 'crawler') drawCrawl(v, r, crawler());
        else if (m === 'index') drawIndex(v, r, index());
        else if (m === 'suche') drawSearch(v, r, search());
        else if (m === 'ranking') drawRank(v, r, ranking());
        else if (m === 'links') drawShares(v, r, shares());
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
