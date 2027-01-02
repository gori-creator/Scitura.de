import { defineSimulation, prefersReducedMotion, Surface, TaskSheet, type Rect } from '../../../sim-core';
import type { PanelView } from '../../../sim-core/bio';
import { areaFactor, blindDistance, coneShare, correctionFor, D_MAX, D_MIN, focus, imagePlace, lightState, nearPoint, PART_IDS, pupilDiameter, residual, SIGHT_TYPES, type PartId, type SightType } from './model';
import { drawBau } from './scene-bau';
import { drawBrille, lensText } from './scene-brille';
import { drawFleck } from './scene-fleck';
import { distText, drawNah } from './scene-nah';
import { drawNetz } from './scene-netz';
import { drawPupilScene } from './scene-pupille';
import { drawTaskFigure } from './scene-quiz';
import { STRINGS } from './strings';
import { checkTask, makeTask, type EyeTask, type Level } from './tasks';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'bau' | 'nah' | 'pupille' | 'netz' | 'fleck' | 'brille' | 'ueben';

/**
 * Auge und Sehen: Aufbau, Nah- und Ferneinstellung, Pupille, Netzhaut, blinder
 * Fleck, Fehlsichtigkeit und Aufgaben.
 */
export default defineSimulation({
  id: 'auge',
  layout: { aspect: 1.55, aspectNarrow: 0.54 },
  images: { book: 'buch.webp', tree: 'baum.webp', land: 'landstrasse.webp', street: 'strasse-szene.webp', glassesMinus: 'brille-zerstreuung.webp', glassesPlus: 'brille-sammel.webp' },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben' && v.mode !== 'netz' && (v.mode !== 'bau' || !!v.licht),
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'bau', label: L('Aufbau des Auges', 'Structure of the eye') },
        { value: 'nah', label: L('Nah und fern', 'Near and far') },
        { value: 'pupille', label: L('Pupille', 'Pupil') },
        { value: 'netz', label: L('Netzhaut', 'Retina') },
        { value: 'fleck', label: L('Blinder Fleck', 'Blind spot') },
        { value: 'brille', label: L('Fehlsichtigkeit', 'Short and long sight') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'bau',
    },
    { key: 'teil', type: 'choice', label: L('Teil des Auges', 'Part of the eye'), options: PART_IDS.map((p) => ({ value: p, label: L(STRINGS.de[`p_${p}`], STRINGS.en[`p_${p}`]) })), default: 'hornhaut', display: 'menu', spoiler: true, visibleIf: (v) => v.mode === 'bau' },
    { key: 'licht', type: 'boolean', label: L('Weg des Lichts zeigen', 'Show the path of light'), default: false, visibleIf: (v) => v.mode === 'bau' },
    { key: 'd', type: 'number', label: L('Abstand des Gegenstands', 'Distance of the object'), min: D_MIN, max: D_MAX, step: 1, default: 25, unit: 'cm', visibleIf: (v) => v.mode === 'nah' },
    { key: 'alter', type: 'number', label: L('Alter', 'Age'), min: 10, max: 60, step: 1, default: 20, visibleIf: (v) => v.mode === 'nah' },
    { key: 'hell', type: 'number', label: L('Helligkeit', 'Brightness'), min: 0, max: 100, step: 1, default: 70, unit: '%', visibleIf: (v) => v.mode === 'pupille' || v.mode === 'netz' },
    { key: 'ort', type: 'number', label: L('Abstand von der Netzhautmitte', 'Distance from the retina centre'), min: 0, max: 60, step: 1, default: 0, unit: '°', visibleIf: (v) => v.mode === 'netz' },
    { key: 'dist', type: 'number', label: L('Abstand der Zeichen', 'Distance between the marks'), min: 5, max: 14, step: 0.5, default: 8, unit: 'cm', visibleIf: (v) => v.mode === 'fleck' },
    {
      key: 'typ',
      type: 'choice',
      label: L('Auge', 'Eye'),
      options: [
        { value: 'normal', label: L('normalsichtig', 'normal sight') },
        { value: 'kurz2', label: L('kurzsichtig (bis 50 cm scharf)', 'short-sighted (sharp up to 50 cm)') },
        { value: 'kurz4', label: L('kurzsichtig (bis 25 cm scharf)', 'short-sighted (sharp up to 25 cm)') },
        { value: 'weit2', label: L('weitsichtig, schwach', 'long-sighted, mild') },
        { value: 'weit4', label: L('weitsichtig, stärker', 'long-sighted, stronger') },
      ],
      default: 'kurz2',
      display: 'menu',
      spoiler: true,
      visibleIf: (v) => v.mode === 'brille',
    },
    { key: 'dpt', type: 'number', label: L('Brillenlinse', 'Spectacle lens'), min: -6, max: 6, step: 0.5, default: 0, unit: 'dpt', visibleIf: (v) => v.mode === 'brille' },
    {
      key: 'niv',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'grund', label: L('Grundniveau', 'Basic') },
        { value: 'erhoeht', label: L('erhöhtes Niveau', 'Advanced') },
      ],
      default: 'grund',
      visibleIf: (v) => v.mode === 'ueben',
    },
    { key: 'nr', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'antwort', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'part', label: L('Nächster Teil', 'Next part'), primary: true, visibleIf: (v) => v.mode === 'bau' },
    { id: 'far', label: L('In die Ferne schauen', 'Look far'), primary: true, visibleIf: (v) => v.mode === 'nah' },
    { id: 'near', label: L('Nah hinschauen', 'Look near'), visibleIf: (v) => v.mode === 'nah' },
    { id: 'glasses', label: L('Passende Brille aufsetzen', 'Put on the matching glasses'), primary: true, visibleIf: (v) => v.mode === 'brille' },
    { id: 'off', label: L('Brille abnehmen', 'Take off glasses'), visibleIf: (v) => v.mode === 'brille' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'bau'
      ? L('Tippe einen Teil des Auges an.', 'Tap a part of the eye.')
      : v.mode === 'nah'
        ? L('Ziehe den Gegenstand näher heran oder weiter weg.', 'Drag the object closer or further away.')
        : v.mode === 'pupille'
          ? L('Verändere die Helligkeit.', 'Change the brightness.')
          : v.mode === 'netz'
            ? L('Ziehe den Punkt im Diagramm und verändere die Helligkeit.', 'Drag the point in the chart and change the brightness.')
            : v.mode === 'fleck'
              ? L('Mach den Versuch mit dem rechten Auge.', 'Try it with your right eye.')
              : v.mode === 'brille'
                ? L('Wähle eine Linse, bis das Bild scharf ist.', 'Choose a lens until the image is sharp.')
                : L('Tippe eine Antwort an oder gib die Zahl ein, dann „Prüfen“.', 'Tap an answer or enter the number, then “Check”.'),
  readouts: [
    { key: 'teil', label: L('Teil', 'Part'), spoiler: true },
    { key: 'abstand', label: L('Abstand', 'Distance') },
    { key: 'noetig', label: L('nötige Brechkraft zusätzlich', 'additional power needed'), spoiler: true },
    { key: 'nahpunkt', label: L('Nahpunkt', 'Near point'), spoiler: true },
    { key: 'bild', label: L('Netzhautbild', 'Retinal image'), spoiler: true },
    { key: 'weite', label: L('Pupillendurchmesser', 'Pupil diameter'), spoiler: true },
    { key: 'flaeche', label: L('Fläche (zu 2 mm)', 'Area (vs. 2 mm)'), spoiler: true },
    { key: 'zellen', label: L('Aktive Sehzellen', 'Active light cells'), spoiler: true },
    { key: 'zapfen', label: L('Zapfen im Ausschnitt', 'Cones in the field'), spoiler: true },
    { key: 'auge', label: L('Abstand zum Auge', 'Distance to the eye'), spoiler: true },
    { key: 'linse', label: L('Brillenlinse', 'Spectacle lens') },
    { key: 'punkte', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'aufbau', label: L('Aufbau', 'Structure'), values: { mode: 'bau', teil: 'hornhaut' } },
    { id: 'lichtweg', label: L('Weg des Lichts', 'Path of light'), values: { mode: 'bau', teil: 'netzhaut', licht: true } },
    { id: 'fern', label: L('Blick in die Ferne', 'Looking far'), values: { mode: 'nah', d: 600, alter: 20 } },
    { id: 'buch', label: L('Lesen (25 cm)', 'Reading (25 cm)'), values: { mode: 'nah', d: 25, alter: 20 } },
    { id: 'zunah', label: L('Zu nah', 'Too close'), values: { mode: 'nah', d: 6, alter: 20 } },
    { id: 'alt', label: L('Lesen mit 60 Jahren', 'Reading at 60'), values: { mode: 'nah', d: 25, alter: 60 } },
    { id: 'hell', label: L('Helles Licht', 'Bright light'), values: { mode: 'pupille', hell: 100 } },
    { id: 'dunkel', label: L('Dunkelheit', 'Darkness'), values: { mode: 'pupille', hell: 0 } },
    { id: 'tag', label: L('Netzhaut am Tag', 'Retina by day'), values: { mode: 'netz', hell: 90, ort: 0 } },
    { id: 'nacht', label: L('Netzhaut in der Nacht', 'Retina by night'), values: { mode: 'netz', hell: 5, ort: 20 } },
    { id: 'fleck', label: L('Blinder Fleck', 'Blind spot'), values: { mode: 'fleck', dist: 8 } },
    { id: 'kurz', label: L('Kurzsichtig ohne Brille', 'Short-sighted without glasses'), values: { mode: 'brille', typ: 'kurz2', dpt: 0 } },
    { id: 'kurzbrille', label: L('Kurzsichtig mit Brille', 'Short-sighted with glasses'), values: { mode: 'brille', typ: 'kurz2', dpt: -2 } },
    { id: 'weit', label: L('Weitsichtig ohne Brille', 'Long-sighted without glasses'), values: { mode: 'brille', typ: 'weit2', dpt: 0 } },
    { id: 'weitbrille', label: L('Weitsichtig mit Brille', 'Long-sighted with glasses'), values: { mode: 'brille', typ: 'weit2', dpt: 2 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', niv: 'grund', nr: 1 } },
  ],
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(740, 475);
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ antwort: String(i + 1) }));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const mode = () => p.mode as Mode;
    const still = () => prefersReducedMotion();
    const tr = (key: string, vars: Record<string, string | number> = {}): string => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));

    /* ---------- Zeiger: Tippen und Ziehen ---------- */
    interface Hit {
      id: string;
      r: Rect;
      label?: string;
    }
    interface Grab {
      id: string;
      r: Rect;
      move: (x: number, y: number) => void;
    }
    let hits: Hit[] = [];
    let grabs: Grab[] = [];
    let active: string | null = null;
    const inside = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
    const hitAt = (x: number, y: number) => (ctx.locked ? undefined : hits.find((h) => inside(h.r, x, y)));
    const grabAt = (x: number, y: number) => (ctx.locked ? undefined : grabs.find((h) => inside(h.r, x, y)));
    surface.addTarget({
      contains: (x, y) => !!hitAt(x, y) || !!grabAt(x, y),
      pointerDown(e) {
        const h = hitAt(e.px, e.py);
        if (h) {
          tap(h.id);
          return true;
        }
        const g = grabAt(e.px, e.py);
        if (!g) return false;
        active = g.id;
        g.move(e.px, e.py);
        return true;
      },
      pointerMove(e) {
        if (active) grabs.find((g) => g.id === active)?.move(e.px, e.py);
      },
      pointerUp() {
        active = null;
      },
      hover(e) {
        surface.setCursor(e ? (hitAt(e.px, e.py) ? 'pointer' : grabAt(e.px, e.py) ? 'grab' : '') : '');
      },
      wheel: () => false,
    });

    /* ---------- Zustand, der nicht im Link steht ---------- */
    let time = 0;
    /** gezeichnete Werte, die weich nachgleiten */
    let acc = 0;
    let pupil = pupilDiameter(70);
    /** Helligkeit beim Abspielen (läuft langsam hin und her) */
    let bright = 70;
    let sync = 0;
    // Üben
    let task: EyeTask = makeTask(1, 'grund');
    let verdict: boolean | null = null;
    let badInput = false;
    let tries = 0;
    let score = { right: 0, all: 0 };
    let keySig = '';

    const targetAcc = () => focus(p.d, p.alter).applied;
    /** Augenabstand im Erklärbild: läuft, sonst genau im blinden Fleck */
    const eyeDist = () => blindDistance(p.dist) * (ctx.clock.playing && !still() ? Math.exp(0.5 * Math.sin((time * 2 * Math.PI) / 12)) : 1);

    function tap(id: string): void {
      const [what, a] = id.split('_') as [string, string];
      if (what === 'teil') {
        ctx.set({ teil: a as PartId });
        ctx.announce(ctx.hidden ? String(PART_IDS.indexOf(a as PartId) + 1) : tr(`p_${a}`));
      }
      updateReadouts();
      ctx.requestRender();
    }
    function setDistance(d: number): void {
      ctx.set({ d });
      updateReadouts();
      ctx.requestRender();
    }
    function setDeg(deg: number): void {
      ctx.set({ ort: deg });
      updateReadouts();
      ctx.requestRender();
    }

    const view = (g: CanvasRenderingContext2D): PanelView => ({
      g,
      th: ctx.theme,
      lang: ctx.lang,
      fmt,
      tr,
      hit: (id, r, label) => hits.push({ id, r, label }),
      grab: (id, r, move) => grabs.push({ id, r, move }),
      image: (key) => ctx.images.get(key) as (CanvasImageSource & { width: number; height: number }) | null,
      time,
      still: still() || !ctx.clock.playing,
      hide: ctx.hidden,
    });

    function updateReadouts(): void {
      const m = mode();
      const v = view(surface.g);
      ctx.readout('teil', m === 'bau' ? tr(`p_${p.teil}`) : null);
      ctx.readout('abstand', m === 'nah' ? distText(v, p.d) : null);
      const fx = focus(p.d, p.alter);
      ctx.readout('noetig', m === 'nah' ? `${fmt.num(fx.need, fx.need < 10 ? 2 : 1)} ${tr('dpt')}` : null);
      ctx.readout('nahpunkt', m === 'nah' ? distText(v, Math.round(nearPoint(p.alter) * 10) / 10) : null);
      ctx.readout('bild', m === 'nah' ? tr(fx.sharp ? 'sharp' : 'tooClose') : m === 'brille' ? tr(`place_${imagePlace(residual(p.typ as SightType, p.dpt))}`) : null);
      const mm = pupilDiameter(m === 'pupille' ? bright : p.hell);
      ctx.readout('weite', m === 'pupille' ? `${fmt.num(mm, 1)} mm` : null);
      ctx.readout('flaeche', m === 'pupille' ? `${fmt.num(areaFactor(mm), 1)} ×` : null);
      const state = lightState(p.hell);
      ctx.readout('zellen', m === 'netz' ? (state === 'tag' ? tr('cones') : state === 'nacht' ? tr('rods') : `${tr('cones')} + ${tr('rods')}`) : null);
      ctx.readout('zapfen', m === 'netz' ? `${fmt.num(coneShare(p.ort) * 100, 0)} %` : null);
      ctx.readout('auge', m === 'fleck' ? `${fmt.num(blindDistance(p.dist), 0)} cm` : null);
      ctx.readout('linse', m === 'brille' ? (p.dpt === 0 ? tr('lens_none') : lensText(v, p.dpt)) : null);
      ctx.readout('punkte', m === 'ueben' ? tr('qScore', { r: score.right, n: score.all }) : null);
    }

    function runCheck(): void {
      const res = checkTask(task, p.antwort);
      if (res === null) {
        badInput = true;
        ctx.announce(ctx.t('qBad'));
        return;
      }
      badInput = false;
      if (verdict === true) return;
      verdict = res;
      tries++;
      if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1 };
      ctx.announce(ctx.t(res ? 'qOk' : 'qNo'));
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        const m = mode();
        if (fresh || changed.has('hell')) bright = p.hell;
        if (fresh || changed.has('mode')) {
          // ein Link mit eigener Helligkeit oder eigener Stelle bleibt stehen
          const fixed = m === 'pupille' && fresh && p.hell !== 70;
          if (m !== 'ueben' && m !== 'netz' && (m !== 'bau' || p.licht) && !fixed && !still()) ctx.clock.play();
          else ctx.clock.pause();
          time = 0;
        } else if (source === 'input' && changed.has('hell')) ctx.clock.pause();
        else if (source === 'input' && changed.has('licht') && p.licht && !still()) ctx.clock.play();
        if (!ctx.clock.playing || fresh) {
          acc = targetAcc();
          pupil = pupilDiameter(p.hell);
        }
        if (fresh || changed.has('nr') || changed.has('niv')) {
          task = makeTask(p.nr, (p.niv === 'erhoeht' ? 'erhoeht' : 'grund') as Level);
          verdict = null;
          badInput = false;
          tries = 0;
          if (source === 'input' && p.antwort !== '') ctx.set({ antwort: '' });
        }
        if (changed.has('antwort')) {
          badInput = false;
          if (verdict === false) verdict = null;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(`canvas_${m}`));
        updateReadouts();
      },
      action(id) {
        if (id === 'part') tap(`teil_${PART_IDS[(PART_IDS.indexOf(p.teil as PartId) + 1) % PART_IDS.length]!}`);
        else if (id === 'far') setDistance(D_MAX);
        else if (id === 'near') setDistance(25);
        else if (id === 'glasses' && ctx.hidden) ctx.announce(ctx.t('brilleHint'));
        else if (id === 'glasses') ctx.set({ dpt: correctionFor(SIGHT_TYPES.includes(p.typ as SightType) ? (p.typ as SightType) : 'normal') });
        else if (id === 'off') ctx.set({ dpt: 0 });
        else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ nr: p.nr >= 999 ? 1 : p.nr + 1, antwort: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        const m = mode();
        time += h;
        const k = Math.min(1, h * 4);
        acc += (targetAcc() - acc) * k;
        if (m === 'pupille') {
          // Licht langsam heller und dunkler (ohne Flackern), Pupille folgt
          bright = Math.max(0, Math.min(100, 50 + 45 * Math.sin((time * 2 * Math.PI) / 16 + Math.asin(Math.max(-1, Math.min(1, (p.hell - 50) / 45))))));
          pupil += (pupilDiameter(bright) - pupil) * Math.min(1, h * 2.5);
        }
        sync += h;
        if (sync > 0.2) {
          sync = 0;
          if (m === 'pupille') updateReadouts();
        }
      },
      resetTime() {
        time = 0;
        acc = targetAcc();
        bright = p.hell;
        pupil = pupilDiameter(p.hell);
      },
      hiddenChange: () => updateReadouts(),
      render() {
        const g = surface.begin();
        const W = surface.width;
        const H = surface.height;
        hits = [];
        grabs = [];
        const v = view(g);
        const m = mode();
        if (m === 'ueben') {
          keySig = '';
          const lang = ctx.lang === 'en' ? 'en' : 'de';
          const f = task.figure;
          sheet.draw(W, H, {
            n: p.nr,
            advanced: task.level === 'erhoeht',
            question: task.question[lang],
            choices: task.choices?.map((c) => c[lang]) ?? null,
            unit: task.unit === 'dpt' ? tr('dpt') : task.unit,
            answer: p.antwort,
            badInput,
            verdict,
            tries,
            solution: task.solution[lang],
            score,
            figure: f ? (r) => drawTaskFigure({ ...v, hide: true }, r, f) : null,
          });
          return;
        }
        if (keySig === '') sheet.leave();
        const r: Rect = { x: 0, y: 0, w: W, h: H };
        const playing = ctx.clock.playing && !still();
        if (m === 'bau') drawBau(v, r, { part: p.teil as PartId, light: p.licht });
        else if (m === 'nah') drawNah(v, r, { d: p.d, age: p.alter, acc: playing ? acc : targetAcc() }, setDistance);
        else if (m === 'pupille') drawPupilScene(v, r, { bright: playing ? bright : p.hell, d: playing ? pupil : pupilDiameter(p.hell) });
        else if (m === 'netz') drawNetz(v, r, { bright: p.hell, deg: p.ort }, setDeg);
        else if (m === 'fleck') drawFleck(v, r, { marks: p.dist, eye: eyeDist() });
        else drawBrille(v, r, { typ: p.typ as SightType, lens: p.dpt });
        const seen = new Set<string>();
        const targets = ctx.locked ? [] : hits.filter((h) => h.label && !seen.has(h.id) && !!seen.add(h.id));
        const sig = `${m}|${targets.length}|${Math.round(W)}`;
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(targets.map((h) => ({ id: h.id, label: h.label!, rect: h.r, activate: () => tap(h.id) })));
        }
      },
      destroy() {
        surface.destroy();
      },
    };
  },
});
