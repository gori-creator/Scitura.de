import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type KeyTarget, type Rect } from '../../../sim-core';
import { fill } from '../../../sim-core/info';
import type { Lang, View } from './common';
import { change, COLORS, fresh, HEIGHT, MAX_SHAPES, readDrawing, TEMPLATES, toFront, topAt, WIDTH, writeDrawing, type Attr, type Kind, type Shape, type Template } from './drawing';
import { bytes } from './parts';
import { PRESETS } from './presets';
import { rasterize, type Figure } from './raster';
import { attrName, colorName, drawObjects, objectsMessage, pictureRect, shapeName, type Change } from './scene-objects';
import { drawQuiz } from './scene-quiz';
import { drawRaster, gridRect, rasterMessage } from './scene-raster';
import { drawSize, sizeMessage, sizeView, type Motif } from './scene-size';
import { drawZoom, FACTORS, nextCentre, zoomMessage, zoomRects, zoomView } from './scene-zoom';
import { STRINGS } from './strings';
import { checkTask, makeTask, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const L = (de: string, en: string) => ({ de, en });

const MODES = ['objekte', 'zoom', 'raster', 'groesse', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (...modes: Mode[]) =>
  (v: Values) =>
    modes.includes(v.mode as Mode);
/**
 * Vektor- und Rastergrafik: Zeichnung aus Objekten mit Attributen ändern,
 * beide Grafikarten vergrößern, Objekte in Pixel umrechnen, Speicher vergleichen.
 */
export default defineSimulation({
  id: 'vektorgrafik',
  layout: { aspect: 1.55, aspectNarrow: 0.62, aspectPhone: 0.56 },
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'objekte', label: L('Objekte und Attribute', 'Objects and attributes') },
        { value: 'zoom', label: L('Vergrößern', 'Magnify') },
        { value: 'raster', label: L('Rasterisierung', 'Rasterisation') },
        { value: 'groesse', label: L('Speicherbedarf', 'Storage size') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'objekte',
    },
    // Objekte und Vergrößern teilen sich die Zeichnung
    {
      key: 'ov',
      type: 'choice',
      label: L('Vorlage', 'Template'),
      options: [
        { value: 'haus', label: L('Haus', 'House') },
        { value: 'boot', label: L('Boot', 'Boat') },
        { value: 'mann', label: L('Schneemann', 'Snowman') },
        { value: 'ampel', label: L('Ampel', 'Traffic light') },
      ],
      default: 'haus',
      visibleIf: is('objekte', 'zoom'),
    },
    { key: 'ob', type: 'text', label: L('Zeichnung', 'Drawing'), default: TEMPLATES.haus, maxLength: MAX_SHAPES * 7, control: false },
    { key: 'os', type: 'number', label: L('Ausgewähltes Objekt (0: keines)', 'Selected object (0: none)'), min: 0, max: MAX_SHAPES, step: 1, default: 0, visibleIf: is('objekte') },
    {
      key: 'ok',
      type: 'choice',
      label: L('Klasse für ein neues Objekt', 'Class for a new object'),
      options: [
        { value: 'k', label: L('Kreis', 'Circle') },
        { value: 'r', label: L('Rechteck', 'Rectangle') },
        { value: 'd', label: L('Dreieck', 'Triangle') },
        { value: 'l', label: L('Linie', 'Line') },
      ],
      default: 'k',
      visibleIf: is('objekte'),
    },
    // Vergrößern
    {
      key: 'zf',
      type: 'choice',
      label: L('Vergrößerung', 'Magnification'),
      options: FACTORS.map((f) => ({ value: String(f), label: L(`${f}-fach`, `${f} times`) })),
      default: '1',
      visibleIf: is('zoom'),
    },
    {
      key: 'zr',
      type: 'choice',
      label: L('Pixel der Rastergrafik', 'Pixels of the raster graphic'),
      options: [16, 32, 64, 128].map((n) => ({ value: String(n), label: L(`${n} × ${(n * 3) / 4}`, `${n} × ${(n * 3) / 4}`) })),
      default: '32',
      visibleIf: is('zoom'),
    },
    { key: 'zc', type: 'text', label: L('Mitte des Ausschnitts', 'Centre of the section'), default: 'gc', maxLength: 2, control: false },
    // Rasterisierung
    {
      key: 'rf',
      type: 'choice',
      label: L('Figur', 'Figure'),
      options: [
        { value: 'kreis', label: L('Kreis', 'Circle') },
        { value: 'dreieck', label: L('Dreieck', 'Triangle') },
        { value: 'balken', label: L('schräger Balken', 'slanted bar') },
      ],
      default: 'kreis',
      visibleIf: is('raster'),
    },
    { key: 'ra', type: 'boolean', label: L('Kantenglättung', 'Anti-aliasing'), default: false, visibleIf: is('raster') },
    { key: 'rn', type: 'number', label: L('Pixel je Reihe', 'Pixels per row'), min: 4, max: 32, step: 1, default: 12, visibleIf: is('raster') },
    { key: 'rx', type: 'number', label: L('Spalte', 'Column'), min: 1, max: 32, step: 1, default: 3, visibleIf: is('raster') },
    { key: 'ry', type: 'number', label: L('Zeile', 'Row'), min: 1, max: 32, step: 1, default: 3, visibleIf: is('raster') },
    // Speicherbedarf
    {
      key: 'gm',
      type: 'choice',
      label: L('Motiv', 'Motif'),
      options: [
        { value: 'schild', label: L('Schild oder Logo', 'Sign or logo') },
        { value: 'plan', label: L('Stadtplan', 'Town map') },
        { value: 'foto', label: L('Foto', 'Photo') },
      ],
      default: 'schild',
      visibleIf: is('groesse'),
    },
    { key: 'gw', type: 'number', label: L('Bildbreite in Pixeln', 'Picture width in pixels'), min: 100, max: 4000, step: 100, default: 1000, visibleIf: is('groesse') },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: is('ueben') },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'pick', label: L('Nächstes Objekt', 'Next object'), primary: true, visibleIf: is('objekte') },
    { id: 'add', label: L('Objekt hinzufügen', 'Add object'), visibleIf: is('objekte') },
    { id: 'remove', label: L('Objekt löschen', 'Delete object'), visibleIf: (v) => v.mode === 'objekte' && v.os !== 0 },
    { id: 'reset', label: L('Vorlage zurückholen', 'Restore template'), visibleIf: (v) => v.mode === 'objekte' && v.ob !== TEMPLATES[v.ov as Template] },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      objekte: L('Tippe ein Objekt an und ändere seine Attributwerte.', 'Tap an object and change its attribute values.'),
      zoom: L('Vergrößere beide Bilder. Tippe eine Stelle an, um sie in die Mitte zu holen.', 'Magnify both pictures. Tap a place to bring it to the centre.'),
      raster: L('Tippe einen Pixel an. Schalte die Kantenglättung ein und vergleiche.', 'Tap a pixel. Switch on anti-aliasing and compare.'),
      groesse: L('Motiv und Bildbreite wechseln: Welche Datei ist kleiner?', 'Change motif and picture width: which file is smaller?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.objekte;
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
    /** Letzte Änderung eines Attributs (für die Meldung). */
    let last: Change | null = null;
    let notice: string | null = null;
    let task: Task = makeTask(1);
    let qVerdict: Verdict | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    /** Aufgabenlink (`_hide=1`): Ergebnisse erst nach „Aufdecken“ zeigen. */
    const veiled = () => ctx.isHidden('res');
    const stage = (): Rect => ({ x: 0, y: 0, w: surface.width, h: surface.height });
    const narrow = () => surface.width < 560;
    const shapes = () => readDrawing(String(p.ob));
    const objects = () => {
      const list = shapes();
      return { shapes: list, selected: Math.min(Number(p.os), list.length) - 1, change: last, hidden: veiled() };
    };
    /** Mitte des Ausschnitts aus zwei Ziffern zur Basis 36. */
    const centre = (): [number, number] => {
      const [x, y] = [...String(p.zc)].map((c) => parseInt(c, 36));
      return [Number.isFinite(x) ? x! : WIDTH / 2, Number.isFinite(y) ? y! : HEIGHT / 2];
    };
    const zoomed = () => ({ ...zoomView(shapes(), Number(p.zr), Number(p.zf), ...centre()), hidden: veiled() });
    const gridded = () => {
      const n = Number(p.rn);
      return { grid: rasterize(p.rf as Figure, n, Boolean(p.ra)), px: Math.min(n, Number(p.rx)) - 1, py: Math.min(n, Number(p.ry)) - 1, hidden: veiled() };
    };
    const sized = () => ({ ...sizeView(p.gm as Motif, Number(p.gw)), hidden: veiled() });

    /** Meldung der aktuellen Ansicht (auch für Bildschirmleser). */
    function message(): string {
      switch (mode()) {
        case 'objekte':
          return notice ?? objectsMessage(tv, objects()).text;
        case 'zoom':
          return zoomMessage(tv, zoomed()).text;
        case 'raster':
          return rasterMessage(tv, gridded()).text;
        case 'groesse':
          return sizeMessage(tv, sized()).text;
        default:
          return tr('qScore', { k: score.right, n: score.total, s: score.streak });
      }
    }

    /* ---------------- Antippen ---------------- */
    function tap(id: string): void {
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else {
        notice = null;
        if (id === 'pixel') {
          // Von der Tastatur: zum nächsten Pixel, am Ende der Zeile in die nächste
          const n = Number(p.rn);
          const { px, py } = gridded();
          ctx.set({ rx: ((px + 1) % n) + 1, ry: px + 1 < n ? py + 1 : ((py + 1) % n) + 1 });
        } else if (id === 'zoomA' || id === 'zoomB') ctx.set({ zc: nextCentre(zoomed().window) });
        else if (id.startsWith('p')) {
          const [x, y] = id.slice(1).split(',').map(Number);
          ctx.set({ rx: x!, ry: y! });
        } else if (id.startsWith('z')) ctx.set({ zc: id.slice(1) });
        else edit(id);
        ctx.announce(message());
      }
      refresh();
    }
    /** Objekt auswählen (o3), Attribut ändern (+a, -b), Farbe wechseln, nach vorn holen. */
    function edit(id: string): void {
      const { shapes: list, selected } = objects();
      const s = list[selected];
      if (id.startsWith('o')) {
        last = null;
        ctx.set({ os: Number(id.slice(1)) + 1 });
        return;
      }
      if (!s) return;
      if (id === 'front') {
        // Leeres Attribut: nur die Reihenfolge hat sich geändert
        const top = selected === list.length - 1;
        if (!top) last = { name: shapeName(tv, s), attr: '', from: '', to: '' };
        ctx.set({ ob: writeDrawing(toFront(list, selected)), os: list.length });
        return;
      }
      const attr = id[1] as Attr;
      const next: Shape = id === 'color' ? { ...s, color: (s.color + 1) % COLORS.length } : change(s, attr, id[0] === '+' ? 1 : -1);
      if (id === 'color') last = { name: shapeName(tv, s), attr: tr('at_color'), from: colorName(tv, s), to: colorName(tv, next) };
      else if (next[attr] !== s[attr]) last = { name: shapeName(tv, s), attr: attrName(tv, s, attr), from: String(s[attr]), to: String(next[attr]) };
      ctx.set({ ob: writeDrawing(list.map((x, i) => (i === selected ? next : x))) });
    }
    /** Tippfläche an dieser Stelle; im Bild zählt die genaue Form. */
    function hitAt(px: number, py: number): string | null {
      const m = mode();
      const at = (r: Rect) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h;
      if (!veiled()) {
        if (m === 'objekte') {
          const r = pictureRect(narrow(), stage());
          const i = at(r) ? topAt(shapes(), ((px - r.x) * WIDTH) / r.w, ((py - r.y) * HEIGHT) / r.h) : -1;
          if (i >= 0) return `o${i}`;
        } else if (m === 'zoom') {
          const r = zoomRects(narrow(), stage()).find(at);
          const { window: w } = zoomed();
          if (r) return `z${[w.x + ((px - r.x) * w.w) / r.w, w.y + ((py - r.y) * w.h) / r.h].map((c) => Math.round(c).toString(36)).join('')}`;
        } else if (m === 'raster') {
          const r = gridRect(narrow(), stage());
          const n = Number(p.rn);
          const cell = (d: number) => Math.min(n, Math.floor((d * n) / r.w) + 1);
          if (at(r)) return `p${cell(px - r.x)},${cell(py - r.y)}`;
        }
      }
      return hits.find((h) => at(h.r))?.id ?? null;
    }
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
        case 'objekte': {
          const list = shapes();
          return list.length ? tr('resObjekte', { n: list.length, l: list.map((s) => shapeName(tv, s)).join(', ') }) : tr('resNone');
        }
        case 'zoom': {
          const s = zoomed();
          return tr('resZoom', { v: bytes(tv, s.vector), r: bytes(tv, s.raster), f: s.factor });
        }
        case 'raster': {
          const { grid } = gridded();
          return tr(grid.smooth ? 'resRaster' : 'resRasterHard', { a: grid.full, b: grid.mixed });
        }
        case 'groesse': {
          const s = sized();
          return tr('resGroesse', { v: bytes(tv, s.vector), r: bytes(tv, s.raster) });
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
      ctx.readout('key', veiled() || m === 'ueben' ? null : tr(m === 'raster' && p.ra ? 'iGlatt' : `i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }
    /** Schaltflächen der Objektansicht. */
    function editList(id: string): void {
      const { shapes: list, selected } = objects();
      last = notice = null;
      if (id === 'pick') ctx.set({ os: list.length ? ((selected + 1) % list.length) + 1 : 0 });
      else if (id === 'remove') ctx.set({ ob: writeDrawing(list.filter((_, i) => i !== selected)), os: 0 });
      else if (id === 'reset') ctx.set({ ob: TEMPLATES[p.ov as Template], os: 0 });
      else if (list.length >= MAX_SHAPES) notice = tr('oFull', { n: MAX_SHAPES });
      else ctx.set({ ob: writeDrawing([...list, fresh(list, p.ok as Kind)]), os: list.length + 1 });
    }
    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input') {
          if (changed.has('ov')) ctx.set({ ob: TEMPLATES[p.ov as Template], os: 0 });
          if (changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        }
        if (first || changed.has('mode') || changed.has('ov') || (changed.has('os') && !changed.has('ob'))) last = notice = null;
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
          editList(id);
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
          compact: narrow(),
          image: (k) => ctx.images.get(k) ?? null,
        };
        const r = stage();
        const m = mode();
        if (m === 'objekte') drawObjects(v, r, { ...objects(), notice });
        else if (m === 'zoom') drawZoom(v, r, zoomed());
        else if (m === 'raster') drawRaster(v, r, gridded());
        else if (m === 'groesse') drawSize(v, r, sized());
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
