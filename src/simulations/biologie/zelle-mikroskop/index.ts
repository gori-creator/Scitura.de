import { defineSimulation, prefersReducedMotion, Surface, TapTarget, type Rect } from '../../../sim-core';
import type { BioView } from '../../../sim-core/bio';
import {
  CELL_NAMES,
  DETAILS,
  EYEPIECE,
  PARTS,
  SCALE_STEPS,
  SIZES,
  SPECIMENS,
  detail,
  fieldDiameterMm,
  nearestSize,
  part,
  sizeAt,
  specimen,
  stepOf,
  toObjective,
  totalMagnification,
  type SpecimenId,
} from './model';
import { drawDetail } from './scene-organellen';
import { drawSizes, sizeText, type ScaleGeom } from './scene-groessen';
import { drawMikro, fieldText, focusFrame, type Field } from './scene-mikro';
import { drawQuiz } from './scene-quiz';
import { drawCompare } from './scene-vergleich';
import { FieldRenderer } from './specimen';
import { STRINGS } from './strings';
import { checkTask, makeTask, type QuizTask } from './tasks';

const L = (de: string, en: string) => ({ de, en });

/** Verschieben des Präparats (µm) */
const PAN = 1500;

/**
 * Zellen unter dem Mikroskop: Lichtmikroskop mit vier Präparaten, Tier-,
 * Pflanzen- und Bakterienzelle im Vergleich, Organellen, Größenleiter und
 * Übungsaufgaben.
 */
export default defineSimulation({
  id: 'zelle-mikroskop',
  animated: true,
  animatedIf: (v) => (v.mode === 'mikro' && v.pr === 'wasserpest' && v.ob !== '4') || v.mode === 'vergleich',
  layout: { aspect: 1.55, aspectNarrow: 0.6, aspectPhone: 0.6 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'mikro', label: L('Mikroskop', 'Microscope') },
        { value: 'vergleich', label: L('Zellen vergleichen', 'Compare cells') },
        { value: 'organellen', label: L('Organellen', 'Organelles') },
        { value: 'groessen', label: L('Größen', 'Sizes') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'mikro',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'einfach', label: L('Grundansicht', 'basic') },
        { value: 'vertieft', label: L('vertieft', 'advanced') },
      ],
      default: 'einfach',
      visibleIf: (v) => v.mode === 'mikro' || v.mode === 'vergleich',
    },
    // Mikroskop
    { key: 'pr', type: 'choice', label: L('Präparat', 'Specimen'), options: SPECIMENS.map((s) => ({ value: s.id, label: s.name })), default: 'zwiebel', visibleIf: (v) => v.mode === 'mikro' },
    {
      key: 'ob',
      type: 'choice',
      label: L('Objektiv (Okular 10×)', 'Objective (eyepiece 10×)'),
      options: [
        { value: '4', label: L('4×', '4×') },
        { value: '10', label: L('10×', '10×') },
        { value: '40', label: L('40×', '40×') },
      ],
      default: '4',
      visibleIf: (v) => v.mode === 'mikro',
    },
    { key: 'fo', type: 'number', label: L('Feintrieb (Schärfe)', 'Fine focus'), min: -40, max: 40, step: 1, default: 4, visibleIf: (v) => v.mode === 'mikro' },
    { key: 'bl', type: 'number', label: L('Blende', 'Diaphragm'), min: 10, max: 100, step: 5, default: 50, unit: '%', visibleIf: (v) => v.mode === 'mikro' },
    { key: 'sx', type: 'number', label: L('Ausschnitt nach rechts', 'View to the right'), min: -PAN, max: PAN, step: 10, default: 0, unit: 'µm', visibleIf: (v) => v.mode === 'mikro' },
    { key: 'sy', type: 'number', label: L('Ausschnitt nach unten', 'View downwards'), min: -PAN, max: PAN, step: 10, default: 0, unit: 'µm', visibleIf: (v) => v.mode === 'mikro' },
    { key: 'ml', type: 'boolean', label: L('Messlinie im Sehfeld', 'Measuring line'), default: false, visibleIf: (v) => v.mode === 'mikro' },
    // Vergleich und Organellen
    { key: 'sel', type: 'choice', label: L('Bestandteil', 'Part'), display: 'menu', options: [{ value: 'none', label: L('Übersicht', 'overview') }, ...PARTS.map((p) => ({ value: p.id, label: p.name }))], default: 'none', visibleIf: (v) => v.mode === 'vergleich' },
    { key: 'og', type: 'choice', label: L('Organell', 'Organelle'), display: 'menu', options: DETAILS.map((d) => ({ value: d.id, label: part(d.id)!.name })), default: 'nucleus', visibleIf: (v) => v.mode === 'organellen' },
    // Größen
    {
      key: 'lg',
      type: 'number',
      label: L('Größe (Zeiger)', 'Size (pointer)'),
      min: 0,
      max: SCALE_STEPS,
      step: 1,
      default: 50,
      display: (v, lang) => {
        const m = sizeAt(v);
        const [value, unit] = m < 0.999e-6 ? [m * 1e9, 'nm'] : m < 0.999e-3 ? [m * 1e6, 'µm'] : [m * 1e3, 'mm'];
        const d = value >= 10 ? 0 : value >= 1 ? 1 : 2;
        const s = value.toFixed(d).replace(/\.0$/, '');
        return `${lang === 'de' ? s.replace('.', ',') : s} ${unit}`;
      },
      visibleIf: (v) => v.mode === 'groessen',
    },
    // Üben
    { key: 'qn', type: 'number', label: L('Aufgabe', 'Task'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Antwort', 'Answer'), default: '', visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'mikro'
      ? L('Beginne mit 4×, stelle am Feintrieb scharf und wechsle dann das Objektiv. Ziehen im Sehfeld verschiebt den Ausschnitt.', 'Start with 4×, focus with the fine focus, then change the objective. Drag in the field to move the view.')
      : v.mode === 'vergleich'
        ? L('Tippe einen Bestandteil an: Er leuchtet in allen Zellen, die ihn haben.', 'Tap a part: it lights up in all cells that have it.')
        : v.mode === 'organellen'
          ? L('Wähle einen Bestandteil und sieh ihn dir groß an.', 'Choose a part and look at it up close.')
          : v.mode === 'groessen'
            ? L('Ziehe den Zeiger: Jeder große Schritt bedeutet zehnmal so groß.', 'Drag the pointer: each big step means ten times larger.')
            : L('Antwort antippen oder eingeben, dann „Prüfen“.', 'Tap or type the answer, then “Check”.'),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Gerade', 'Now') },
    { key: 'key', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: [
    { id: 'start', label: L('Zwiebelhaut: Überblick mit 4×', 'Onion skin: overview with 4×'), values: { mode: 'mikro', pr: 'zwiebel', ob: '4' } },
    { id: 'zaehlen', label: L('Zwiebelzellen zählen (10×)', 'Count onion cells (10×)'), values: { mode: 'mikro', ob: '10', fo: 0, ml: true } },
    { id: 'unscharf', label: L('40× und unscharf: stell scharf', '40× out of focus: focus it'), values: { mode: 'mikro', ob: '40', fo: 14 } },
    { id: 'kern', label: L('Zellkern bei 40×', 'Nucleus at 40×'), values: { mode: 'mikro', ob: '40', fo: 0, sx: 130, sy: 30 } },
    { id: 'pest', label: L('Wasserpest: Chloroplasten strömen', 'Waterweed: streaming chloroplasts'), values: { mode: 'mikro', pr: 'wasserpest', ob: '40', fo: 0, sx: 300, sy: 0 } },
    { id: 'blatt', label: L('Das ganze Wasserpest-Blatt', 'The whole waterweed leaf'), values: { mode: 'mikro', pr: 'wasserpest', ob: '4', fo: 0 } },
    { id: 'mund', label: L('Mundschleimhaut bei 40×', 'Cheek cells at 40×'), values: { mode: 'mikro', pr: 'mund', ob: '40', fo: 0, sx: 60, sy: 40 } },
    { id: 'bakterien', label: L('Bakterien bei 40×', 'Bacteria at 40×'), values: { mode: 'mikro', pr: 'bakterien', ob: '40', fo: 0, lvl: 'vertieft' } },
    { id: 'blende', label: L('Blende ganz offen: flaues Bild', 'Diaphragm wide open: flat image'), values: { mode: 'mikro', ob: '10', fo: 0, bl: 100 } },
    { id: 'vergleich', label: L('Drei Zellen vergleichen', 'Compare three cells'), values: { mode: 'vergleich' } },
    { id: 'mito', label: L('Wer hat Mitochondrien?', 'Who has mitochondria?'), values: { mode: 'vergleich', sel: 'mitochondrion' } },
    { id: 'wand', label: L('Zellwand bei Pflanze und Bakterium', 'Cell wall in plant and bacterium'), values: { mode: 'vergleich', sel: 'wall' } },
    { id: 'chloro', label: L('Chloroplast aus der Nähe', 'Chloroplast up close'), values: { mode: 'organellen', og: 'chloroplast' } },
    { id: 'membran', label: L('Zellmembran: nur 7–8 nm dick', 'Cell membrane: only 7–8 nm thick'), values: { mode: 'organellen', og: 'membrane' } },
    { id: 'virus', label: L('Größen: Virus', 'Sizes: virus'), values: { mode: 'groessen', lg: 30 } },
    { id: 'auge', label: L('Größen: Grenze des Auges', 'Sizes: limit of the eye'), values: { mode: 'groessen', lg: 60 } },
    { id: 'quiz', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: STRINGS,
  images: {
    wasserpest: 'wasserpest.webp',
    onion: 'kuechenzwiebel.webp',
    dish: 'petrischale-kolonien.webp',
    swab: 'wattestaebchen.webp',
  },

  mount(ctx) {
    const surfaceEl = new Surface(ctx, ctx.t('canvasM'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (m: string, k: string) => (k in vars ? String(vars[k]) : m));
    const renderer = new FieldRenderer();

    let hits: { id: string; r: Rect; label?: string }[] = [];
    let scale = 1;
    let keySig = '';
    let time = 0;
    /** Abspielen erst beim Zeichnen starten: Beim Start hört der Knopf noch nicht auf die Uhr */
    let autoPlay = false;
    let field: Field | null = null;
    let axis: ScaleGeom | null = null;
    let task: QuizTask = makeTask(1);
    let verdict: 'ok' | 'wrong' | 'invalid' | null = null;
    let qTries = 0;
    const score = { right: 0, total: 0, streak: 0 };

    const still = () => prefersReducedMotion();
    const animatedNow = () => (p.mode === 'mikro' && p.pr === 'wasserpest' && p.ob !== '4') || p.mode === 'vergleich';

    const hitAt = (px: number, py: number): string | null => {
      for (let i = hits.length - 1; i >= 0; i--) {
        const h = hits[i]!;
        if (px >= h.r.x && px <= h.r.x + h.r.w && py >= h.r.y && py <= h.r.y + h.r.h) return h.id;
      }
      return null;
    };

    const activate = (id: string) => {
      const [kind, value = ''] = id.split(':');
      if (id.startsWith('opt')) ctx.set({ qa: id.slice(3) });
      else if (id === 'rev') ctx.set({ ob: p.ob === '4' ? '10' : p.ob === '10' ? '40' : '4' });
      else if (kind === 'ob') ctx.set({ ob: value as typeof p.ob });
      else if (kind === 'sel') {
        ctx.set({ sel: value as typeof p.sel });
        const sp = part(value);
        if (sp && !ctx.hidden) ctx.announce(`${sp.name[ctx.lang]}. ${sp.task[ctx.lang]}`);
      } else if (kind === 'og') {
        ctx.set({ og: value as typeof p.og });
        if (!ctx.hidden) ctx.announce(part(value)!.name[ctx.lang]);
      } else if (kind === 'sz') {
        const item = SIZES.find((s) => s.id === value)!;
        ctx.set({ lg: Math.round(stepOf(item.m)) });
        ctx.announce(`${item.name[ctx.lang]}, ${item.size[ctx.lang]}`);
      }
    };

    // Ziehen: Ausschnitt im Sehfeld bzw. Zeiger auf der Größenleiter
    let drag: { kind: 'field' | 'axis'; px: number; py: number; sx: number; sy: number } | null = null;
    const inField = (x: number, y: number) => p.mode === 'mikro' && !!field && Math.hypot(x - field.cx, y - field.cy) <= field.rad;
    const onAxis = (x: number, y: number) => p.mode === 'groessen' && !!axis && x >= axis.area.x && x <= axis.area.x + axis.area.w && y >= axis.area.y && y <= axis.area.y + axis.area.h;
    const moveAxis = (x: number, y: number) => {
      if (!axis) return;
      const t = ((axis.vertical ? y : x) - axis.from) / (axis.to - axis.from);
      ctx.set({ lg: Math.round(Math.max(0, Math.min(1, t)) * SCALE_STEPS) });
    };
    surfaceEl.addTarget({
      contains: (px, py) => !ctx.locked && (inField(px / scale, py / scale) || (onAxis(px / scale, py / scale) && hitAt(px / scale, py / scale) === null)),
      pointerDown(pt) {
        const x = pt.px / scale;
        const y = pt.py / scale;
        drag = { kind: inField(x, y) ? 'field' : 'axis', px: x, py: y, sx: p.sx, sy: p.sy };
        if (drag.kind === 'axis') moveAxis(x, y);
        return true;
      },
      pointerMove(pt) {
        if (!drag) return;
        const x = pt.px / scale;
        const y = pt.py / scale;
        if (drag.kind === 'axis') moveAxis(x, y);
        else if (field) {
          // Bild folgt dem Finger
          const umPerPx = (fieldDiameterMm(toObjective(p.ob)) * 1000) / (2 * field.rad);
          ctx.set({ sx: drag.sx - (x - drag.px) * umPerPx, sy: drag.sy - (y - drag.py) * umPerPx });
        }
      },
      pointerUp() {
        drag = null;
      },
      hover: () => surfaceEl.setCursor('grab'),
      wheel: () => false,
    });
    // Antippbares liegt über den Ziehflächen
    new TapTarget(surfaceEl, {
      hit: (px, py) => hitAt(px / scale, py / scale),
      onTap: activate,
    });

    const runCheck = () => {
      const res = checkTask(task, p.qa);
      verdict = res;
      if (res === 'invalid') {
        ctx.announce(ctx.t('qBad'));
        return;
      }
      qTries++;
      if (qTries === 1) score.total++;
      if (res === 'ok') {
        if (qTries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(ctx.t(res === 'ok' ? 'qOk' : 'qNo'));
    };

    const updateReadouts = () => {
      let info: string | null = null;
      let key: string | null = null;
      if (p.mode === 'mikro') {
        const o = toObjective(p.ob);
        info = tr('rdMikro', { p: specimen(p.pr).name[ctx.lang], o });
        key = tr('rdTotal', { e: EYEPIECE, o, t: totalMagnification(o), d: fieldText({ fmt } as BioView, o) });
      } else if (p.mode === 'vergleich') {
        const sp = part(p.sel);
        info = sp ? tr('rdCompare', { n: sp.name[ctx.lang] }) : ctx.t('rdCompareAll');
        key = sp ? tr('rdCells', { c: sp.cells.map((c) => CELL_NAMES[c][ctx.lang]).join(', ') }) : null;
      } else if (p.mode === 'organellen') {
        const d = detail(p.og);
        info = part(d.id)!.name[ctx.lang];
        key = d.size[ctx.lang];
      } else if (p.mode === 'groessen') {
        const m = sizeAt(p.lg);
        info = tr('rdSizePointer', { s: sizeText({ fmt } as BioView, m) });
        key = tr('rdSizeKey', { n: nearestSize(m).name[ctx.lang] });
      } else info = tr('qScore', { k: score.right, n: score.total, s: score.streak });
      // Im Aufgabenmodus verrät auch der Name nichts
      if (ctx.hidden && (p.mode === 'vergleich' || p.mode === 'organellen')) info = '?';
      ctx.readout('info', info);
      ctx.readout('key', key);
    };

    const canvasLabel = () => {
      const k = { mikro: 'canvasM', vergleich: 'canvasV', organellen: 'canvasO', groessen: 'canvasG', ueben: 'canvasQ' }[p.mode];
      surfaceEl.canvas.setAttribute('aria-label', ctx.t(k));
    };

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          qTries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        // Wer die Antwort eines Niveaus sieht, das die Auswahl nicht kennt, sieht die Übersicht
        if (source === 'input' && changed.has('lvl') && p.lvl !== 'vertieft' && part(p.sel)?.deep) ctx.set({ sel: 'none' });
        if (animatedNow() && !still() && (fresh || changed.has('mode') || changed.has('pr') || changed.has('ob'))) autoPlay = true;
        canvasLabel();
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        time += Math.min(dt, 0.05);
      },
      resetTime() {
        time = 0;
      },
      hiddenChange() {
        updateReadouts();
      },
      render() {
        if (autoPlay) {
          autoPlay = false;
          ctx.clock.play();
        }
        const g = surfaceEl.begin();
        const k = Math.max(1, Math.min(1.4, Math.min(surfaceEl.width / 900, surfaceEl.height / 580)));
        scale = k;
        g.save();
        g.scale(k, k);
        const r: Rect = { x: 0, y: 0, w: surfaceEl.width / k, h: surfaceEl.height / k };
        hits = [];
        field = null;
        axis = null;
        const v: BioView = {
          g,
          th: ctx.theme,
          lang: ctx.lang,
          fmt,
          tr,
          hit: (id, rect, label) => hits.push({ id, r: rect, label }),
          image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
          time,
          still: still(),
        };
        const deep = p.lvl === 'vertieft';
        if (r.w < 120 || r.h < 120) {
          // noch keine sinnvolle Größe (erstes Messen)
        } else if (p.mode === 'mikro') {
          field = drawMikro(v, r, renderer, {
            id: p.pr as SpecimenId,
            objective: toObjective(p.ob),
            focus: p.fo,
            aperture: p.bl,
            sx: p.sx,
            sy: p.sy,
            time,
            line: p.ml,
            deep,
            hidden: ctx.hidden,
            dpr: surfaceEl.dpr * surfaceEl.zoom * k,
          });
          if (ctx.keyFocus === 'field') focusFrame(v, field);
        } else if (p.mode === 'vergleich') drawCompare(v, r, { sel: deep || !part(p.sel)?.deep ? p.sel : 'none', deep, hidden: ctx.hidden, time });
        else if (p.mode === 'organellen') drawDetail(v, r, { id: p.og, hidden: ctx.hidden });
        else if (p.mode === 'groessen') axis = drawSizes(v, r, { step: p.lg, hidden: ctx.hidden });
        else drawQuiz(v, r, { task, answer: p.qa, verdict, tries: qTries, score });
        g.restore();

        // Tastatur: je Kennung ein Ziel
        const seen = new Set<string>();
        const targets = hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${scale}|${targets.map((h) => `${h.id}:${Math.round(h.r.x)},${Math.round(h.r.y)},${Math.round(h.r.w)}`).join('|')}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: { x: h.r.x * k, y: h.r.y * k, w: h.r.w * k, h: h.r.h * k }, activate: () => activate(h.id) })));
        }
      },
      destroy: () => surfaceEl.destroy(),
    };
  },
});
