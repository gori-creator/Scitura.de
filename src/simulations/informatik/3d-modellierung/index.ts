import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import { dragged } from './camera';
import type { Lang, View } from './common';
import { meshInfo, MESH_KINDS, PARTS } from './mesh';
import { FRESH, MODEL_IDS, MODELS, modelBodies, modelId } from './models';
import { PRESETS } from './presets';
import { FILLS, HEIGHTS } from './print';
import { createLayer } from './render';
import { buildMessage, buildView, drawBuild, type BuildView } from './scene-build';
import { bytesText, drawMesh, meshMessage } from './scene-mesh';
import { drawPrint, printMessage, printView, timeText, type PrintView } from './scene-print';
import { drawQuiz } from './scene-quiz';
import { changed as moved, decodeBodies, encodeBodies, FIELDS, KINDS, MAX_BODIES, OPS, type Body } from './solids';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['bauen', 'netz', 'schichten', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, def: number, visibleIf: (v: Values) => boolean, more: { step?: number; unit?: string } = {}) => ({
  key,
  type: 'number' as const,
  label,
  min,
  max,
  step: 1,
  default: def,
  visibleIf,
  ...more,
});
const plain = (list: readonly (string | number)[]) => list.map((x) => ({ value: String(x), label: L(String(x).replace('.', ','), String(x)) }));

/**
 * 3D-Modellierung: Modelle aus Quader, Zylinder und Kugel zusammensetzen, als
 * Dreiecksnetz betrachten und in Schichten für den 3D-Druck zerlegen.
 */
export default defineSimulation({
  id: '3d-modellierung',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.46 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bauen', label: L('Bauen', 'Building') },
        { value: 'netz', label: L('Dreiecksnetz', 'Triangle mesh') },
        { value: 'schichten', label: L('Schichten', 'Layers') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bauen',
    },
    // Bauen und Schichten: dasselbe Modell
    { key: 'bm', type: 'choice', label: L('Vorlage', 'Template'), options: MODEL_IDS.map((id) => ({ value: id, label: MODELS[id].name })), default: 'wuerfel', display: 'menu', visibleIf: is('bauen', 'schichten') },
    { key: 'bd', type: 'text', label: L('Körper', 'Solids'), default: '', maxLength: 400, control: false },
    num('bs', L('Schritt', 'Step'), 1, MAX_BODIES, 1, is('bauen')),
    { key: 'bt', type: 'choice', label: L('− und + ändern um … mm', '− and + change by … mm'), options: plain([1, 5, 10]), default: '5', visibleIf: is('bauen') },
    { key: 'bh', type: 'boolean', label: L('Nur bis zu diesem Schritt bauen', 'Build only up to this step'), default: false, visibleIf: is('bauen') },
    // Dreiecksnetz
    { key: 'nk', type: 'choice', label: L('Körper', 'Solid'), options: MESH_KINDS.map((k) => ({ value: k, label: L(STRINGS.de[`mesh_${k}`], STRINGS.en[`mesh_${k}`]) })), default: 'kugel', visibleIf: is('netz') },
    { key: 'nn', type: 'choice', label: L('Teile rundherum', 'Parts around'), options: plain(PARTS), default: '12', visibleIf: (v) => v.mode === 'netz' && v.nk !== 'quader' },
    { key: 'nl', type: 'boolean', label: L('Ein Dreieck weglassen', 'Leave out one triangle'), default: false, visibleIf: is('netz') },
    // Schichten
    {
      key: 'sh',
      type: 'choice',
      label: L('Schichthöhe in mm', 'Layer height in mm'),
      options: plain(HEIGHTS),
      default: '0.2',
      help: L('Üblich sind 0,1 bis 0,3 mm. Dicke Schichten ab 1 mm zeigen nur, wie Stufen entstehen.', 'Usual are 0.1 to 0.3 mm. Thick layers from 1 mm only show how steps arise.'),
      visibleIf: is('schichten'),
    },
    num('sn', L('Gedruckt', 'Printed'), 0, 100, 60, is('schichten'), { unit: '%' }),
    { key: 'sf', type: 'choice', label: L('Füllung in %', 'Infill in %'), options: plain(FILLS), default: '20', visibleIf: is('schichten') },
    // Blick
    num('va', L('Drehen', 'Turn'), 0, 359, 32, is('bauen', 'netz', 'schichten'), { unit: '°' }),
    num('vh', L('Blick von oben', 'View from above'), 5, 90, 28, is('bauen', 'netz', 'schichten'), { unit: '°' }),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, 999, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'add', label: L('Körper hinzufügen', 'Add a solid'), primary: true, visibleIf: is('bauen') },
    { id: 'remove', label: L('Körper entfernen', 'Remove the solid'), visibleIf: is('bauen') },
    { id: 'swap', label: L('Mit nächstem Schritt tauschen', 'Swap with the next step'), visibleIf: is('bauen') },
    { id: 'restore', label: L('Vorlage neu laden', 'Reload the template'), visibleIf: is('bauen') },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      bauen: L('Ziehe am Modell zum Drehen. Wähle einen Schritt und ändere Form, Lage und Maße.', 'Drag the model to turn it. Choose a step and change shape, position and sizes.'),
      netz: L('Wähle mehr oder weniger Teile und achte auf Ecken und Dateigröße.', 'Choose more or fewer parts and watch the corners and the file size.'),
      schichten: L('Schiebe „Gedruckt“ von 0 bis 100 %. Was liegt in der Luft?', 'Move “Printed” from 0 to 100%. What hangs in the air?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.bauen;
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
    let stage: Rect | null = null;
    let keySig = '';
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    const layer = createLayer();

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    function bodies(): Body[] {
      const own = decodeBodies(String(p.bd));
      return own.length ? own : modelBodies(modelId(String(p.bm)));
    }
    /** Rechnet nur neu, wenn sich die Angaben ändern (nicht beim Drehen). */
    function memo<T>(make: () => T): (key: string) => T {
      let last: { key: string; value: T } | null = null;
      return (key) => (last?.key === key ? last : (last = { key, value: make() })).value;
    }
    const build = memo<BuildView>(() => buildView(modelId(String(p.bm)), bodies(), Number(p.bs), Boolean(p.bh)));
    const net = memo(() => meshInfo(String(p.nk), Number(p.nn), Boolean(p.nl)));
    const job = memo<PrintView>(() => printView(modelId(String(p.bm)), bodies(), Number(p.sh), Number(p.sn), Number(p.sf)));
    const look = () => ({ hidden: veiled(), turn: Number(p.va), tilt: Number(p.vh) });
    const building = () => ({ ...build([p.bm, p.bd, p.bs, p.bh].join('|')), ...look(), step: Number(p.bt) });
    const meshing = () => ({ ...net([p.nk, p.nn, p.nl].join('|')), ...look() });
    const printing = () => ({ ...job([p.bm, p.bd, p.sh, p.sn, p.sf].join('|')), ...look() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'bauen':
          return buildMessage(tv, building()).text;
        case 'netz':
          return meshMessage(tv, meshing()).text;
        case 'schichten':
          return printMessage(tv, printing()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen und Drehen ---------------- */
    const store = (list: Body[], sel = Number(p.bs)) => ctx.set({ bd: encodeBodies(list), bs: Math.max(1, Math.min(list.length, sel)) });
    function tap(id: string): void {
      const n = Number(id.replace(/^\D+/, ''));
      if (mode() === 'ueben') {
        // Nach der richtigen Antwort bleibt die Auswahl stehen
        if (qVerdict !== 'ok') ctx.set({ qa: String(n) });
      } else {
        const { bodies: list, sel } = building();
        const edit = (patch: Partial<Body>) => store(list.map((q, i) => (i === sel ? { ...q, ...patch } : q)));
        const q = list[sel]!;
        if (id === 'kind') edit({ k: KINDS[(KINDS.indexOf(q.k) + 1) % KINDS.length]! });
        else if (id === 'op') edit({ op: OPS[(OPS.indexOf(q.op) + 1) % OPS.length]! });
        else if (id[0] === 'b') ctx.set({ bs: n });
        else store(moved(list, sel, FIELDS[n]!, id[0] === 'm' ? -Number(p.bt) : Number(p.bt)));
        ctx.announce(message());
      }
      refresh();
    }
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => inside(r, px, py))?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });
    let from: { x: number; y: number; turn: number; tilt: number } | null = null;
    surface.addTarget({
      contains: (x, y) => mode() !== 'ueben' && !!stage && inside(stage, x, y) && !hitAt(x, y),
      pointerDown: (e) => {
        from = { x: e.px, y: e.py, turn: Number(p.va), tilt: Number(p.vh) };
        return true;
      },
      pointerMove: (e) => {
        if (!from) return;
        const to = dragged(from.turn, from.tilt, e.px - from.x, e.py - from.y);
        ctx.set({ va: to.turn, vh: to.tilt });
      },
      hover: () => undefined,
      wheel: () => false,
      pointerUp: () => {
        from = null;
      },
    });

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
        case 'bauen': {
          const s = building();
          return tr(s.shown.length === 1 ? 'resBauen1' : 'resBauen', { v: ctx.fmt.num(s.volume, 1), n: s.shown.length });
        }
        case 'netz': {
          const s = meshing();
          return tr('resNetz', { n: s.triangles, b: bytesText(tv, s.bytes) });
        }
        case 'schichten': {
          const s = printing();
          return tr('resSchichten', { n: s.layers, p: ctx.fmt.num(s.plastic + s.support, 1), t: timeText(tv, s.minutes) });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : m === 'bauen' ? MODELS[modelId(String(p.bm))].idea[lang] : tr(`k${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    return {
      update(changed, src) {
        const first = src === 'init' || src === 'replace';
        if (src === 'input') {
          // Neue Vorlage: eigene Änderungen verwerfen
          if (changed.has('bm')) ctx.set({ bd: '', bs: 1 });
          if (changed.has('bs') && Number(p.bs) > bodies().length) ctx.set({ bs: bodies().length });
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
        } else {
          const { bodies: list, sel } = building();
          if (id === 'restore') ctx.set({ bd: '', bs: 1 });
          else if (id === 'add') {
            if (list.length >= MAX_BODIES) return ctx.announce(tr('bFull', { n: MAX_BODIES }));
            store([...list, FRESH], list.length + 1);
          } else if (id === 'remove') {
            if (list.length > 1) store(list.filter((_, i) => i !== sel));
          } else if (id === 'swap' && sel + 1 < list.length) {
            const next = [...list];
            [next[sel], next[sel + 1]] = [next[sel + 1]!, next[sel]!];
            store(next, sel + 2);
          }
          ctx.announce(message());
        }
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
        stage = null;
        if (m === 'bauen') stage = drawBuild(v, r, building(), layer);
        else if (m === 'netz') stage = drawMesh(v, r, meshing());
        else if (m === 'schichten') stage = drawPrint(v, r, printing(), layer);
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
