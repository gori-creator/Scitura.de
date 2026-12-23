import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { docView, MAX_ELEMENTS, PAGES } from './data';
import { depthOf } from './dom';
import { PRESETS } from './presets';
import { drawLinks, linkMessage, linkView, pathTo } from './scene-links';
import { drawQuiz } from './scene-quiz';
import { drawStruct, structMessage, tagText } from './scene-struct';
import { drawStyle, originText, ownValue, propId, styleMessage, styleView } from './scene-style';
import { drawTree, treeMessage } from './scene-tree';
import { drawWrite, GOALS, writeMessage, writeView } from './scene-write';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['struktur', 'baum', 'gestaltung', 'links', 'schreiben', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/** Eigene Regel mit einer bestimmten Eigenschaft. */
const own =
  (...props: string[]) =>
  (v: Values) =>
    v.mode === 'gestaltung' && v.gw !== 'aus' && props.includes(String(v.ge));
const DOC_OPTIONS = [
  { value: 'tier', label: L('Steckbrief', 'Profile') },
  { value: 'rezept', label: L('Rezept', 'Recipe') },
  { value: 'geruest', label: L('Grundgerüst', 'Skeleton') },
];
const FAULT_OPTIONS = [
  { value: 'ohne', label: L('keiner', 'none') },
  { value: 'titel', label: L('</h1> fehlt', '</h1> missing') },
  { value: 'fett', label: L('Ende der Hervorhebung fehlt', 'end of highlighting missing') },
  { value: 'erfunden', label: L('erfundenes Tag', 'made-up tag') },
];
/**
 * Webseiten: HTML-Struktur, Elementbaum, Gestaltung mit CSS, Links und Pfade,
 * eigener Quelltext. Gezeichnet wird alles auf der Zeichenfläche.
 */
export default defineSimulation({
  id: 'html-css',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'struktur', label: L('Struktur', 'Structure') },
        { value: 'baum', label: L('Elementbaum', 'Element tree') },
        { value: 'gestaltung', label: L('Gestaltung', 'Design') },
        { value: 'links', label: L('Links', 'Links') },
        { value: 'schreiben', label: L('Selbst schreiben', 'Write yourself') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'struktur',
    },
    { key: 'sd', type: 'choice', label: L('Seite', 'Page'), options: DOC_OPTIONS, default: 'tier', visibleIf: is('struktur') },
    { key: 'sf', type: 'choice', label: L('Fehler im Quelltext', 'Mistake in the source'), options: FAULT_OPTIONS, default: 'ohne', visibleIf: is('struktur') },
    { key: 'se', type: 'number', label: L('Element', 'Element'), min: 1, max: MAX_ELEMENTS, step: 1, default: 2, visibleIf: is('struktur') },
    // Elementbaum
    { key: 'bd', type: 'choice', label: L('Seite', 'Page'), options: DOC_OPTIONS, default: 'tier', visibleIf: is('baum') },
    { key: 'bf', type: 'choice', label: L('Fehler im Quelltext', 'Mistake in the source'), options: FAULT_OPTIONS, default: 'ohne', visibleIf: is('baum') },
    { key: 'be', type: 'number', label: L('Element', 'Element'), min: 1, max: MAX_ELEMENTS, step: 1, default: 7, visibleIf: is('baum') },
    // Gestaltung
    { key: 'gd', type: 'choice', label: L('Seite', 'Page'), options: DOC_OPTIONS, default: 'tier', visibleIf: is('gestaltung') },
    {
      key: 'gs',
      type: 'choice',
      label: L('CSS-Vorlage', 'CSS template'),
      options: [
        { value: 'ohne', label: L('keine', 'none') },
        { value: 'schlicht', label: L('schlicht', 'plain') },
        { value: 'bunt', label: L('bunt', 'colourful') },
        { value: 'plakat', label: L('Plakat', 'poster') },
      ],
      default: 'schlicht',
      visibleIf: is('gestaltung'),
    },
    {
      key: 'gw',
      type: 'choice',
      label: L('Eigene Regel für', 'Your own rule for'),
      options: [
        { value: 'aus', label: L('keine', 'none') },
        { value: 'body', label: L('body', 'body') },
        { value: 'h1', label: L('h1', 'h1') },
        { value: 'p', label: L('p', 'p') },
        { value: 'li', label: L('li', 'li') },
        { value: 'strong', label: L('strong', 'strong') },
        { value: 'klasse', label: L('.wichtig', '.key') },
      ],
      default: 'aus',
      visibleIf: is('gestaltung'),
    },
    {
      key: 'ge',
      type: 'choice',
      label: L('Eigenschaft', 'Property'),
      options: [
        { value: 'color', label: L('Schriftfarbe', 'font colour') },
        { value: 'background', label: L('Hintergrund', 'background') },
        { value: 'font-size', label: L('Schriftgröße', 'font size') },
        { value: 'text-align', label: L('Ausrichtung', 'alignment') },
      ],
      default: 'color',
      visibleIf: is('gestaltung'),
    },
    {
      key: 'gf',
      type: 'choice',
      label: L('Farbe', 'Colour'),
      options: [
        { value: 'green', label: L('grün', 'green') },
        { value: 'blue', label: L('blau', 'blue') },
        { value: 'crimson', label: L('rot', 'red') },
        { value: 'purple', label: L('lila', 'purple') },
        { value: 'gray', label: L('grau', 'grey') },
        { value: 'lightblue', label: L('hellblau', 'light blue') },
        { value: 'moccasin', label: L('hellorange', 'light orange') },
      ],
      default: 'green',
      visibleIf: own('color', 'background'),
    },
    { key: 'gz', type: 'number', label: L('Größe', 'Size'), min: 10, max: 40, step: 1, default: 20, unit: 'px', visibleIf: own('font-size') },
    {
      key: 'ga',
      type: 'choice',
      label: L('Ausrichtung', 'Alignment'),
      options: [
        { value: 'left', label: L('links', 'left') },
        { value: 'center', label: L('mittig', 'centred') },
        { value: 'right', label: L('rechts', 'right') },
      ],
      default: 'center',
      visibleIf: own('text-align'),
    },
    { key: 'gn', type: 'number', label: L('Element ansehen', 'Inspect element'), min: 1, max: MAX_ELEMENTS, step: 1, default: 2, visibleIf: is('gestaltung') },
    // Links
    {
      key: 'lv',
      type: 'choice',
      label: L('Der Link steht auf', 'The link is on'),
      options: PAGES.map((p) => ({ value: p, label: L(p, p) })),
      default: 'index.html',
      visibleIf: is('links'),
    },
    { key: 'lz', type: 'text', label: L('Pfad in href', 'Path in href'), default: 'tiere/luna.html', maxLength: 40, visibleIf: is('links') },
    // Selbst schreiben
    { key: 'wn', type: 'number', label: L('Auftrag', 'Job'), min: 1, max: GOALS.length, step: 1, default: 1, visibleIf: is('schreiben') },
    { key: 'wt', type: 'text', label: L('Dein HTML', 'Your HTML'), default: '', maxLength: 160, placeholder: L('<h1>…</h1>', '<h1>…</h1>'), visibleIf: is('schreiben') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'begin', label: L('Anfang einfügen', 'Insert a start'), primary: true, visibleIf: is('schreiben') },
    { id: 'wnext', label: L('Nächster Auftrag', 'Next job'), visibleIf: is('schreiben') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      struktur: L('Tippe eine Zeile im Quelltext oder etwas auf der Seite an.', 'Tap a line of the source or something on the page.'),
      baum: L('Tippe ein Element an: Wer umschließt es, was steckt darin?', 'Tap an element: what encloses it, what is inside?'),
      gestaltung: L('Wechsle die Vorlage oder baue eine eigene Regel.', 'Change the template or build your own rule.'),
      links: L('Schreibe einen Pfad oder tippe eine Datei an.', 'Write a path or tap a file.'),
      schreiben: L('Schreibe HTML in das Textfeld. Die Seite entsteht sofort.', 'Write HTML into the text field. The page appears at once.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.struktur;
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
    const struct = () => ({ ...docView(String(p.sd), String(p.sf), Number(p.se), lang), hidden: veiled() });
    const tree = () => ({ ...docView(String(p.bd), String(p.bf), Number(p.be), lang), hidden: veiled() });
    const style = () => ({
      ...styleView(String(p.gd), String(p.gs), String(p.gw), String(p.ge), ownValue(propId(String(p.ge)), String(p.gf), Number(p.gz), String(p.ga)), Number(p.gn), lang),
      hidden: veiled(),
    });
    const link = () => ({ ...linkView(String(p.lv), String(p.lz)), hidden: veiled() });
    const write = () => ({ ...writeView(Number(p.wn), String(p.wt), lang), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'struktur':
          return structMessage(tv, struct()).text;
        case 'baum':
          return treeMessage(tv, tree()).text;
        case 'gestaltung':
          return styleMessage(tv, style()).text;
        case 'links':
          return linkMessage(tv, link()).text;
        case 'schreiben':
          return writeMessage(tv, write()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    const PICK: Partial<Record<Mode, 'se' | 'be' | 'gn'>> = { struktur: 'se', baum: 'be', gestaltung: 'gn' };
    function tap(id: string): void {
      const m = mode();
      const key = PICK[m];
      if (m === 'ueben') ctx.set({ qa: id.slice(3) });
      else if (m === 'links') ctx.set({ lz: pathTo(String(p.lv), Number(id.slice(1))) });
      else if (key) ctx.set({ [key]: Number(id.slice(1)) });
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
        case 'struktur': {
          const s = struct();
          return s.dom.problems.length ? tr('resStrukturBad', { n: s.els.length, k: s.dom.problems.length }) : tr('resStruktur', { n: s.els.length, t: tagText(s.els[s.sel]!) });
        }
        case 'baum': {
          const s = tree();
          return tr('resBaum', { n: s.els.length, d: Math.max(...s.els.map(depthOf)) });
        }
        case 'gestaltung': {
          const s = style();
          return tr('resGestaltung', { t: tagText(s.els[s.sel]!), p: tr(`p_${s.prop}`), x: s.value.value === 'none' ? tr('gNoBack') : s.value.value, o: originText(tv, s) });
        }
        case 'links': {
          const s = link();
          return s.file ? tr('resLinks', { x: s.file.path }) : tr('resLinksNo');
        }
        case 'schreiben': {
          const s = write();
          return tr('resSchreiben', { k: s.source ? s.checks.filter((c) => c.ok).length : 0, n: s.checks.length });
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
          // Neue Seite: Es gibt vielleicht weniger Elemente
          for (const [doc, el] of [
            ['sd', 'se'],
            ['bd', 'be'],
            ['gd', 'gn'],
          ] as const)
            if (changed.has(doc)) ctx.set({ [el]: 2 });
          if (changed.has('wn')) ctx.set({ wt: '' });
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
        } else if (id === 'begin') ctx.set({ wt: write().goal.start[lang] });
        else if (id === 'wnext') ctx.set({ wn: (Number(p.wn) % GOALS.length) + 1, wt: '' });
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
        if (m === 'struktur') drawStruct(v, r, struct());
        else if (m === 'baum') drawTree(v, r, tree());
        else if (m === 'gestaltung') drawStyle(v, r, style());
        else if (m === 'links') drawLinks(v, r, link());
        else if (m === 'schreiben') drawWrite(v, r, write());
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
