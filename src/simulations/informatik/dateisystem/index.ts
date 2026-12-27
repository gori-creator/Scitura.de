import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { absolutePath, addPart, depthOf, dropLast, folderOf, nodeOr, relativePath, treeOf, type FileType, type TreeId } from './fs';
import { PRESETS } from './presets';
import { drawMove, moveMessage, moveView } from './scene-move';
import { drawPath, pathMessage, pathView } from './scene-path';
import { drawQuiz } from './scene-quiz';
import { drawFolders, treeMessage, type TreeView } from './scene-tree';
import { drawTypes, FILES, nextOpen, setAnswer, typeMessage, typeView } from './scene-types';
import { drawWalk, QUESTS, walkMessage, walkView } from './scene-walk';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['baum', 'pfad', 'gehen', 'verschieben', 'typen', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/**
 * Ordner, Pfade und Bäume: Einträge finden, absolute und relative Pfade gehen,
 * verschieben und Verweise prüfen, Dateitypen an der Endung erkennen.
 */
export default defineSimulation({
  id: 'dateisystem',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'baum', label: L('Ordnerbaum', 'Folder tree') },
        { value: 'pfad', label: L('Pfade', 'Paths') },
        { value: 'gehen', label: L('Selbst gehen', 'Walk yourself') },
        { value: 'verschieben', label: L('Verschieben', 'Moving') },
        { value: 'typen', label: L('Dateitypen', 'File types') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'baum',
    },
    // Ordnerbaum und Pfade: Die Kürzel der Einträge stehen in `fs.ts`
    {
      key: 'bt',
      type: 'choice',
      label: L('Beispiel', 'Example'),
      options: [
        { value: 'schule', label: L('Schule', 'School') },
        { value: 'spiel', label: L('Spiel', 'Game') },
      ],
      default: 'schule',
      visibleIf: is('baum', 'pfad'),
    },
    {
      key: 'bg',
      type: 'choice',
      label: L('Darstellung', 'Display'),
      options: [
        { value: 'liste', label: L('Liste', 'List') },
        { value: 'baum', label: L('Baum', 'Tree') },
      ],
      default: 'liste',
      visibleIf: is('baum'),
    },
    { key: 'bs', type: 'text', label: L('Eintrag', 'Entry'), default: 'b', maxLength: 1, control: false },
    {
      key: 'pw',
      type: 'choice',
      label: L('Antippen setzt', 'Tapping sets'),
      options: [
        { value: 'start', label: L('den Startordner', 'the starting folder') },
        { value: 'ziel', label: L('das Ziel', 'the goal') },
      ],
      default: 'ziel',
      visibleIf: is('pfad'),
    },
    { key: 'ps', type: 'text', label: L('Startordner', 'Starting folder'), default: 'n', maxLength: 1, control: false },
    { key: 'pz', type: 'text', label: L('Ziel', 'Goal'), default: 'h', maxLength: 1, control: false },
    // Selbst gehen
    { key: 'gq', type: 'number', label: L('Auftrag', 'Mission'), min: 1, max: QUESTS.length, step: 1, default: 1, visibleIf: is('gehen') },
    { key: 'gt', type: 'text', label: L('Dein Pfad', 'Your path'), default: '', maxLength: 80, placeholder: L('ordner/datei', 'folder/file'), visibleIf: is('gehen') },
    // Verschieben: immer der Baum „Schule“
    {
      key: 'vm',
      type: 'choice',
      label: L('Was?', 'What?'),
      options: [
        { value: 'v', label: L('Datei vortrag.html', 'File talk.html') },
        { value: 'h', label: L('Datei hund.jpg', 'File dog.jpg') },
        { value: 'i', label: L('Ordner bilder', 'Folder pictures') },
        { value: 'b', label: L('Ordner bio', 'Folder biology') },
      ],
      default: 'b',
      visibleIf: is('verschieben'),
    },
    {
      key: 'vt',
      type: 'choice',
      label: L('Wohin?', 'Where to?'),
      options: [
        { value: 'l', label: L('musik', 'music') },
        { value: 'o', label: L('fotos', 'photos') },
        { value: 'm', label: L('mathe', 'maths') },
        { value: 'r', label: L('/ (Wurzel)', '/ (root)') },
      ],
      default: 'l',
      visibleIf: is('verschieben'),
    },
    {
      key: 'va',
      type: 'choice',
      label: L('Aktion', 'Action'),
      options: [
        { value: 'verschieben', label: L('verschieben', 'move') },
        { value: 'kopieren', label: L('kopieren', 'copy') },
      ],
      default: 'verschieben',
      visibleIf: is('verschieben'),
    },
    {
      key: 'vl',
      type: 'choice',
      label: L('Verweis im Dokument', 'Link in the document'),
      options: [
        { value: 'rel', label: L('relativ', 'relative') },
        { value: 'abs', label: L('absolut', 'absolute') },
      ],
      default: 'rel',
      visibleIf: is('verschieben'),
    },
    // Dateitypen
    { key: 'yi', type: 'number', label: L('Karte', 'Card'), min: 1, max: FILES.length, step: 1, default: 1, visibleIf: is('typen') },
    { key: 'ya', type: 'text', label: L('Antworten', 'Answers'), default: '', maxLength: FILES.length, control: false },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'quest', label: L('Nächster Auftrag', 'Next mission'), primary: true, visibleIf: is('gehen') },
    { id: 'reset', label: L('Pfad löschen', 'Clear path'), visibleIf: (v) => v.mode === 'gehen' && v.gt !== '' },
    { id: 'swap', label: L('Start in den Zielordner legen', 'Start in the goal folder'), visibleIf: is('pfad') },
    { id: 'card', label: L('Nächste Karte', 'Next card'), primary: true, visibleIf: is('typen') },
    { id: 'clear', label: L('Antworten löschen', 'Clear answers'), visibleIf: (v) => v.mode === 'typen' && v.ya !== '' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      baum: L('Tippe einen Ordner an, um ihn zu öffnen.', 'Tap a folder to open it.'),
      pfad: L('Tippe im Baum ein Ziel an. Mit „Antippen setzt“ wechselst du zum Startordner.', 'Tap a goal in the tree. Use “Tapping sets” to switch to the starting folder.'),
      gehen: L('Setze den Pfad mit den Knöpfen zusammen oder schreibe ihn selbst.', 'Build the path with the buttons or type it yourself.'),
      verschieben: L('Wähle, was wohin umzieht. Stimmt der Verweis danach noch?', 'Choose what moves where. Does the link still work afterwards?'),
      typen: L('Lies die Endung und tippe die passende Art an.', 'Read the ending and tap the matching kind.'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.baum;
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
    const tree = () => treeOf(String(p.bt));
    const shown = (): TreeView => ({ id: p.bt as TreeId, tree: tree(), node: nodeOr(tree(), String(p.bs)), shape: p.bg === 'baum' ? 'baum' : 'liste', hidden: veiled() });
    const routed = () => ({ ...pathView(tree(), String(p.ps), String(p.pz)), hidden: veiled() });
    const walked = () => ({ ...walkView(Number(p.gq), String(p.gt), lang), hidden: veiled() });
    const moved = () => ({ ...moveView(String(p.vm), String(p.vt), p.va === 'kopieren', p.vl !== 'abs', lang), hidden: veiled() });
    const typed = () => ({ ...typeView(String(p.ya), Number(p.yi)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'baum':
          return treeMessage(tv, shown()).text;
        case 'pfad':
          return pathMessage(tv, routed()).text;
        case 'gehen':
          return walkMessage(tv, walked()).text;
        case 'verschieben':
          return moveMessage(tv, moved()).text;
        case 'typen':
          return typeMessage(tv, typed()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      const m = mode();
      const key = id.slice(1);
      if (m === 'ueben') ctx.set({ qa: id.slice(3) });
      else if (m === 'baum') ctx.set({ bs: key });
      else if (m === 'pfad') ctx.set(p.pw === 'start' ? { ps: folderOf(tree(), key) } : { pz: key });
      else if (m === 'gehen') {
        const path = String(p.gt);
        ctx.set({ gt: id === 'back' ? dropLast(path) : id === 'root' ? '/' : addPart(path, id.slice(4)) });
      } else if (id.startsWith('t')) ctx.set({ ya: setAnswer(String(p.ya), typed().i, key as FileType) });
      else ctx.set({ yi: Number(key) });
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
        case 'baum': {
          const { node, tree: t } = shown();
          return tr('resBaum', { p: absolutePath(t, node.id, lang), d: depthOf(t, node.id) });
        }
        case 'pfad': {
          const { tree: t, from, to } = routed();
          return tr('resPfad', { a: absolutePath(t, to.id, lang), r: relativePath(t, from.id, to.id, lang) });
        }
        case 'gehen': {
          const { tree: t, quest, state } = walked();
          const best = quest.kind === 'abs' ? absolutePath(t, quest.to, lang) : relativePath(t, quest.from, quest.to, lang);
          if (state === 'ok') return tr('resOk', { p: best });
          if (state === 'kind') return tr('resKind', { k: quest.kind === 'abs' ? 1 : 0 });
          return tr(state === 'long' ? 'resLong' : 'resOpen', { n: best.split('/').filter(Boolean).length });
        }
        case 'verschieben': {
          const s = moved();
          return s.hit === null ? tr('resBroken', { p: s.repaired }) : tr('resWorks');
        }
        case 'typen': {
          const s = typed();
          return s.done ? tr('resTypen', { r: s.right, n: s.done }) : tr('resNone');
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
          // Der andere Baum hat andere Einträge
          if (changed.has('bt')) ctx.set({ bs: 's', ps: p.bt === 'spiel' ? 'k' : 'n', pz: 'h' });
          if (changed.has('gq') && !changed.has('gt')) ctx.set({ gt: '' });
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
        } else if (id === 'quest') ctx.set({ gq: Number(p.gq) >= QUESTS.length ? 1 : Number(p.gq) + 1, gt: '' });
        else if (id === 'reset') ctx.set({ gt: '' });
        else if (id === 'swap') ctx.set({ ps: folderOf(tree(), String(p.pz)) });
        else if (id === 'card') ctx.set({ yi: nextOpen(typed().answers, typed().i) });
        else if (id === 'clear') ctx.set({ ya: '', yi: 1 });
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
        if (m === 'baum') drawFolders(v, r, shown());
        else if (m === 'pfad') drawPath(v, r, routed());
        else if (m === 'gehen') drawWalk(v, r, walked());
        else if (m === 'verschieben') drawMove(v, r, moved());
        else if (m === 'typen') drawTypes(v, r, typed());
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
