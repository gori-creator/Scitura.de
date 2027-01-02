import { defineSimulation, prefersReducedMotion, Surface, TapTarget, View3D, type KeyTarget, type Rect } from '../../../sim-core';
import { UNITS, L, type Lang, type View } from './common';
import { PLATONIC_IDS, type PlatonicId } from './model';
import { plain } from '../../../sim-core/math-board';
import { NAMES } from './names';
import { catalog } from './nets';
import { PRESETS } from './presets';
import type { Projector, Stage3D } from './render';
import { bodyMessage, bodyName, bodyResult, drawBodies, markTotal, shownCount, type BodyState, type MarkId } from './scene-bodies';
import { drawDual, dualMessage, dualResult, type DualState } from './scene-dual';
import { drawEuler, eulerMessage, eulerName, eulerResult, EULER_IDS, type EulerId, type EulerState, type ShowId } from './scene-euler';
import { drawMeasure, measureMessage, measureResult, type MeasureState } from './scene-measure';
import { drawNature, natureMessage, NATURE, NATURE_IDS, type NatureId } from './scene-nature';
import { drawNets, netMessage, netNo, netResult, type NetState } from './scene-nets';
import { drawQuiz } from './scene-quiz';
import { canFold, drawVertex, vertexMessage, vertexResult, type VertexState } from './scene-vertex';
import { STRINGS } from './strings';
import { checkTask, makeTask, MAX_TASK, type Task, type Verdict } from './tasks';
import { IMAGES } from './tiles';

const MODES = ['koerper', 'fuenf', 'netz', 'euler', 'dual', 'masse', 'natur', 'ueben'] as const;
type Mode = (typeof MODES)[number];
type Values = Record<string, unknown>;

const is =
  (mode: Mode, extra: (v: Values) => boolean = () => true) =>
  (v: Values) =>
    v.mode === mode && extra(v);
const num = <K extends string>(key: K, label: { de: string; en: string }, min: number, max: number, step: number, def: number, visibleIf: (v: Values) => boolean, unit?: string) => ({ key, type: 'number' as const, label, min, max, step, default: def, unit, visibleIf });
const choice = <K extends string, V extends string>(key: K, label: { de: string; en: string }, options: readonly (readonly [V, string, string])[], def: V, visibleIf: (v: Values) => boolean) => ({
  key,
  type: 'choice' as const,
  label,
  options: options.map(([value, de, en]) => ({ value, label: L(de, en) })),
  default: def,
  visibleIf,
});

const platonicOptions = PLATONIC_IDS.map((id) => [id, NAMES[id].de, NAMES[id].en] as const);
const bodyOptions = [...platonicOptions, ['doppel', bodyName('de', 'doppel'), bodyName('en', 'doppel')], ['delle', bodyName('de', 'delle'), bodyName('en', 'delle')]] as const;
const eulerOptions = EULER_IDS.map((id) => [id, id === 'prisma' ? 'Prisma' : id === 'pyramide' ? 'Pyramide' : eulerName('de', id, 5), id === 'prisma' ? 'Prism' : id === 'pyramide' ? 'Pyramid' : eulerName('en', id, 5)] as const);
const MAX_NETS = 14;

/** Anfangsblick je Ansicht (Azimut, Höhe in Grad). */
const VIEWS: Record<Mode, [number, number]> = {
  koerper: [28, 20],
  fuenf: [-90, 52],
  netz: [-70, 46],
  euler: [28, 22],
  dual: [28, 20],
  masse: [28, 18],
  natur: [30, 22],
  ueben: [28, 20],
};

/**
 * Platonische Körper: die fünf Körper, Begründung über die Winkelsumme, Netze,
 * Eulerscher Polyedersatz, Dualität, Maße, Vorkommen und Übungen.
 */
export default defineSimulation({
  id: 'platonische-koerper',
  layout: { aspect: 1.42, aspectNarrow: 0.56, aspectPhone: 0.56 },
  animated: true,
  animatedIf: (v) => v.mode !== 'ueben',
  images: { ...IMAGES },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'koerper', label: L('Die fünf Körper', 'The five solids') },
        { value: 'fuenf', label: L('Warum nur fünf?', 'Why only five?') },
        { value: 'netz', label: L('Netze', 'Nets') },
        { value: 'euler', label: L('Eulerscher Polyedersatz', 'Euler’s polyhedron formula') },
        { value: 'dual', label: L('Duale Körper', 'Dual solids') },
        { value: 'masse', label: L('Maße', 'Measures') },
        { value: 'natur', label: L('Natur und Technik', 'Nature and technology') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'koerper',
    },
    // Die fünf Körper
    choice('so', L('Körper', 'Solid'), bodyOptions, 'dodeka', is('koerper')),
    choice('mk', L('Zählen', 'Count'), [['keine', 'nichts', 'nothing'], ['f', 'Flächen', 'faces'], ['e', 'Ecken', 'vertices'], ['k', 'Kanten', 'edges']] as const, 'keine', is('koerper', (v) => v.so !== 'doppel' && v.so !== 'delle')),
    num('zn', L('Gezählt bis', 'Counted up to'), 0, 30, 1, 30, is('koerper', (v) => v.mk !== 'keine' && v.so !== 'doppel' && v.so !== 'delle')),
    { key: 'hk', type: 'boolean', label: L('Verdeckte Kanten gestrichelt', 'Hidden edges dashed'), default: true, visibleIf: is('koerper') },
    // Warum nur fünf
    choice('vp', L('Vieleck', 'Polygon'), [['3', 'Dreieck', 'triangle'], ['4', 'Quadrat', 'square'], ['5', 'Fünfeck', 'pentagon'], ['6', 'Sechseck', 'hexagon']] as const, '3', is('fuenf')),
    num('vq', L('Anzahl an der Ecke', 'Number at the vertex'), 2, 7, 1, 4, is('fuenf')),
    num('fu', L('Hochklappen', 'Folding up'), 0, 100, 1, 0, is('fuenf'), '%'),
    // Netze
    choice('nt', L('Körper', 'Solid'), platonicOptions, 'hexa', is('netz')),
    num('nr', L('Figur Nr.', 'Figure no.'), 1, MAX_NETS, 1, 1, is('netz')),
    num('fa', L('Falten', 'Fold'), 0, 100, 1, 0, is('netz'), '%'),
    // Eulerscher Polyedersatz
    choice('ek', L('Körper', 'Solid'), eulerOptions, 'ikosa', is('euler')),
    num('en', L('Ecken der Grundfläche', 'Vertices of the base'), 3, 8, 1, 5, is('euler', (v) => v.ek === 'prisma' || v.ek === 'pyramide')),
    choice('zw', L('Hervorheben', 'Highlight'), [['alle', 'nichts', 'nothing'], ['e', 'Ecken', 'vertices'], ['k', 'Kanten', 'edges'], ['f', 'Flächen', 'faces']] as const, 'alle', is('euler')),
    // Duale Körper
    choice('dk', L('Körper außen', 'Outer solid'), platonicOptions, 'hexa', is('dual')),
    num('dt', L('Inneren Körper vergrößern', 'Enlarge the inner solid'), 0, 100, 1, 0, is('dual'), '%'),
    // Maße
    choice('mm', L('Körper', 'Solid'), platonicOptions, 'ikosa', is('masse')),
    num('a', L('Kante a', 'Edge a'), 1, 10, 0.5, 4, is('masse'), 'cm'),
    choice('gl', L('Vergleich', 'Compare'), [['kante', 'gleiche Kante', 'same edge'], ['volumen', 'gleiches Volumen wie Würfel mit a', 'same volume as cube with a']] as const, 'kante', is('masse')),
    { key: 'ku', type: 'boolean', label: L('In- und Umkugel', 'Insphere and circumsphere'), default: true, visibleIf: is('masse') },
    // Natur und Technik
    choice('nx', L('Beispiel', 'Example'), NATURE_IDS.map((id) => [id, NATURE[id].name.de, NATURE[id].name.en] as const), 'kochsalz', is('natur')),
    // Üben
    num('qn', L('Aufgabe Nr.', 'Task no.'), 1, MAX_TASK, 1, 1, is('ueben')),
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: is('ueben') },
  ],
  actions: [
    { id: 'more', label: L('Nächster Schritt', 'Next step'), primary: true, visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'masse' && v.mode !== 'natur' },
    { id: 'restart', label: L('Von vorn', 'Start over'), visibleIf: (v) => v.mode !== 'ueben' && v.mode !== 'masse' && v.mode !== 'natur' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: is('ueben') },
    { id: 'qnext', label: L('Nächste Aufgabe', 'Next task'), visibleIf: is('ueben') },
  ],
  hint: (v) => {
    const hints: Record<Mode, { de: string; en: string }> = {
      koerper: L('Ziehe am Körper, um ihn zu drehen. Zähle Flächen, Ecken und Kanten – und prüfe die beiden Gegenbeispiele.', 'Drag the solid to turn it. Count faces, vertices and edges – and check the two counterexamples.'),
      fuenf: L('Probiere alle Vielecke: Wann bleibt eine Lücke, die sich beim Hochklappen schließt?', 'Try all polygons: when is there a gap that closes when folding up?'),
      netz: L('Erst schätzen, dann falten: Schiebe den Regler oder drücke Abspielen.', 'Guess first, then fold: move the slider or press play.'),
      euler: L('Rechne e − k + f an jedem Körper. Wo kommt nicht 2 heraus?', 'Work out v − e + f for every solid. Where is it not 2?'),
      dual: L('Jede Flächenmitte wird eine Ecke. Vergrößere den inneren Körper, bis sich die Kanten kreuzen.', 'Every face centre becomes a vertex. Enlarge the inner solid until the edges cross.'),
      masse: L('Vergleiche bei gleicher Kante und bei gleichem Volumen.', 'Compare at the same edge and at the same volume.'),
      natur: L('Was ist hier wirklich ein platonischer Körper und was nur ähnlich?', 'What is really a platonic solid here and what is only similar?'),
      ueben: L('Aufgabe lesen, Antwort antippen oder eintragen, dann „Prüfen“.', 'Read the task, tap or enter an answer, then “Check”.'),
    };
    return hints[v.mode as Mode] ?? hints.koerper;
  },
  readouts: [
    { key: 'info', label: L('Stand', 'Status') },
    { key: 'idea', label: L('Modell und Grenzen', 'Model and limits') },
    { key: 'res', label: L('Ergebnis', 'Result'), spoiler: true },
  ],
  presets: PRESETS,
  strings: STRINGS,

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasKoerper'));
    surface.autoZoom(780, 550);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const mode = () => p.mode as Mode;
    const say = (de: string, en: string) => (lang === 'en' ? en : de);
    const veiled = () => ctx.isHidden('res');

    const NONE: Rect = { x: -100, y: -100, w: 0, h: 0 };
    let rect3: Rect = NONE;
    const view = new View3D(surface, {
      region: () => rect3,
      projection: 'orthographic',
      zoom: false,
      controls: false,
      hint: false,
      background: false,
      elevationLimits: [-80, 88],
      azimuth: VIEWS.koerper[0],
      elevation: VIEWS.koerper[1],
    });
    const projector: Projector = {
      scale: 1,
      px: (q) => {
        const r = view.project([q[0], q[1], q[2]]);
        return [r.x, r.y, r.depth];
      },
      facing: (n, q) => view.camera.facing([n[0], n[1], n[2]], [q[0], q[1], q[2]]),
    };
    const three: Stage3D = (r, radius, draw, target) => {
      rect3 = r;
      view.resize();
      view.setScene({ radius, target: target ? [target[0], target[1], target[2]] : [0, 0, 0] });
      const g = view.begin();
      projector.scale = view.pixelsPerUnit();
      draw(projector, g);
      view.end();
    };

    let hits: { id: string; r: Rect; label: string }[] = [];
    let keySig = '';
    let task: Task = makeTask(1);
    let verdict: Verdict | null = null;
    let tries = 0;
    const score = { right: 0, total: 0, streak: 0 };
    let clockSteps = 0;
    let lastMode = '';

    const base = () => ({ fmt: ctx.fmt, say, veiled: veiled(), lang });
    const bodyS = (): BodyState => ({ id: p.so as BodyState['id'], mark: p.so === 'doppel' || p.so === 'delle' ? 'keine' : (p.mk as MarkId), n: p.zn, hidden: p.hk });
    const vertexS = (): VertexState => ({ p: Number(p.vp), q: p.vq, t: p.fu / 100 });
    const netS = (): NetState => ({ id: p.nt as PlatonicId, nr: p.nr, t: p.fa / 100 });
    const eulerS = (): EulerState => ({ id: p.ek as EulerId, n: p.en, show: p.zw as ShowId });
    const dualS = (): DualState => ({ id: p.dk as PlatonicId, t: p.dt / 100 });
    const measureS = (): MeasureState => ({ id: p.mm as PlatonicId, a: p.a, same: p.gl as MeasureState['same'], spheres: p.ku });

    function rawMessage(): string {
      const b = base();
      switch (mode()) {
        case 'koerper':
          return bodyMessage(b, bodyS()).text;
        case 'fuenf':
          return vertexMessage(b, vertexS()).text;
        case 'netz':
          return netMessage(b, netS()).text;
        case 'euler':
          return eulerMessage(b, eulerS()).text;
        case 'dual':
          return dualMessage(b, dualS()).text;
        case 'masse':
          return measureMessage(b, measureS()).text;
        case 'natur':
          return natureMessage(b, p.nx as NatureId).text;
        default:
          return say(`Punkte: ${score.right} von ${score.total}, Serie ${score.streak}.`, `Score: ${score.right} of ${score.total}, streak ${score.streak}.`);
      }
    }
    const message = (): string => plain(rawMessage(), lang);

    /** Ergebniszeile je Ansicht (durch Aufgabenlinks verdeckbar). */
    function result(): string | null {
      const b = base();
      switch (mode()) {
        case 'koerper':
          return bodyResult(b, bodyS());
        case 'fuenf':
          return vertexResult(b, vertexS());
        case 'netz':
          return netResult(b, netS());
        case 'euler':
          return eulerResult(b, eulerS());
        case 'dual':
          return dualResult(b, dualS());
        case 'masse':
          return measureResult(b, measureS());
        default:
          return null;
      }
    }

    const cap = (m: string) => m[0]!.toUpperCase() + m.slice(1);
    function refresh(): void {
      const m = mode();
      surface.canvas.setAttribute('aria-label', ctx.t(`canvas${cap(m)}`));
      ctx.readout('info', message());
      ctx.readout('idea', m === 'ueben' ? null : ctx.t(`i${cap(m)}`));
      ctx.readout('res', result());
      ctx.requestRender();
    }

    function setView(): void {
      const [azimuth, base] = VIEWS[mode()];
      // Die Delle sieht man nur von weiter oben
      const elevation = mode() === 'koerper' && p.so === 'delle' ? 58 : base;
      view.setInitialView({ azimuth, elevation });
      view.setCamera({ azimuth, elevation });
    }

    /** Der Schritt-Regler der Ansicht: Schlüssel, Höchstwert, Schrittweite. */
    function moving(): { key: 'zn' | 'fu' | 'fa' | 'dt'; max: number; step: number } | null {
      switch (mode()) {
        case 'koerper': {
          const total = markTotal(bodyS());
          return total ? { key: 'zn', max: total, step: 1 } : null;
        }
        case 'fuenf':
          return canFold(vertexS()) ? { key: 'fu', max: 100, step: 25 } : null;
        case 'netz':
          return { key: 'fa', max: 100, step: 25 };
        case 'dual':
          return { key: 'dt', max: 100, step: 25 };
        default:
          return null;
      }
    }
    const SHOWS: ShowId[] = ['e', 'k', 'f', 'alle'];
    function advance(step?: number): void {
      if (mode() === 'euler') {
        ctx.set({ zw: SHOWS[(SHOWS.indexOf(p.zw as ShowId) + 1) % SHOWS.length]! });
        return;
      }
      const m = moving();
      if (!m) return;
      const at = m.key === 'zn' ? shownCount(bodyS()) : p[m.key];
      ctx.set({ [m.key]: at >= m.max ? m.max : Math.min(m.max, at + (step ?? m.step)) });
    }
    function rewind(): void {
      if (mode() === 'euler') ctx.set({ zw: 'alle' });
      const m = moving();
      if (m) ctx.set({ [m.key]: 0 });
    }

    function tap(id: string): void {
      ctx.set({ qa: id.slice(3) });
      verdict = null;
      refresh();
    }
    const hitAt = (px: number, py: number): string | null => hits.find(({ r }) => px >= r.x && px <= r.x + r.w && py >= r.y && py <= r.y + r.h)?.id ?? null;
    new TapTarget(surface, { hit: hitAt, onTap: tap });
    function runCheck(): void {
      const res = checkTask(task, String(p.qa));
      const done = verdict === 'ok';
      verdict = res;
      if (res === 'invalid' || done) return;
      tries++;
      if (tries === 1) score.total++;
      if (res === 'ok') {
        if (tries === 1) {
          score.right++;
          score.streak++;
        }
      } else score.streak = 0;
      ctx.announce(res === 'ok' ? say('Richtig!', 'Correct!') : say('Noch nicht richtig.', 'Not yet right.'));
    }

    ctx.clock.onChange((playing) => {
      if (!playing) return;
      clockSteps = 0;
      const m = moving();
      if (m && (m.key === 'zn' ? shownCount(bodyS()) : p[m.key]) >= m.max) rewind();
      refresh();
    });

    return {
      update(changed, source) {
        const first = source === 'init' || source === 'replace';
        if (source === 'input' && changed.has('qn') && !changed.has('qa')) ctx.set({ qa: '' });
        if (source === 'input' && changed.has('nt') && !changed.has('nr')) ctx.set({ nr: 1, fa: 0 });
        if (source === 'input' && changed.has('nr')) ctx.set({ nr: Math.min(p.nr, catalog(p.nt as PlatonicId).nets.length), fa: 0 });
        if (first || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
        }
        if (changed.has('qa') && verdict !== 'ok') verdict = null;
        const viewKey = `${p.mode}:${p.so === 'delle'}`;
        if (viewKey !== lastMode || (first && lastMode)) {
          lastMode = viewKey;
          setView();
        }
        refresh();
      },
      tick(dt) {
        const m = mode();
        if (m === 'ueben') return;
        if (prefersReducedMotion()) {
          const s = moving();
          if (s) ctx.set({ [s.key]: s.max });
          ctx.clock.pause();
          refresh();
          return;
        }
        clockSteps += dt;
        const s = moving();
        if (s && s.key !== 'zn') {
          // Falten und Vergrößern laufen gleichmäßig
          const at = p[s.key];
          if (at < s.max) {
            if (clockSteps < 0.05) return;
            ctx.set({ [s.key]: Math.min(s.max, at + Math.max(1, Math.round(clockSteps * 35))) });
            clockSteps = 0;
            refresh();
            return;
          }
          if (m === 'netz') return ctx.clock.pause();
        }
        // Ansichten ohne Ziel drehen sich; Zählen und Hervorheben schalten dabei weiter
        view.setCamera({ azimuth: view.azimuth + dt * 24 });
        if (s?.key === 'zn' && clockSteps >= 0.45) {
          clockSteps = 0;
          advance();
          refresh();
        } else if (m === 'euler' && clockSteps >= 1.6) {
          clockSteps = 0;
          advance();
          refresh();
        } else ctx.requestRender();
      },
      resetTime() {
        rewind();
        setView();
        refresh();
      },
      resetView: () => view.resetView(false),
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'qnext') {
          ctx.set({ qn: p.qn >= MAX_TASK ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'more') advance();
        else if (id === 'restart') rewind();
        refresh();
        if (id !== 'check') ctx.announce(message());
      },
      hiddenChange: refresh,
      render() {
        surface.begin();
        hits = [];
        rect3 = NONE;
        view.resize();
        const v: View = {
          g: surface.g,
          th: ctx.theme,
          lang,
          fmt: ctx.fmt,
          say,
          hit: (id, r, label) => hits.push({ id, r, label }),
          compact: surface.width < 560,
          units: UNITS,
          veiled: veiled(),
          image: (k) => ctx.images.get(k) ?? null,
          three,
          turn: () => view.azimuth,
        };
        const r: Rect = { x: 0, y: 0, w: surface.width, h: surface.height };
        const m = mode();
        if (m === 'koerper') drawBodies(v, r, bodyS());
        else if (m === 'fuenf') drawVertex(v, r, vertexS());
        else if (m === 'netz') drawNets(v, r, { ...netS(), nr: netNo(netS()) });
        else if (m === 'euler') drawEuler(v, r, eulerS());
        else if (m === 'dual') drawDual(v, r, dualS());
        else if (m === 'masse') drawMeasure(v, r, measureS());
        else if (m === 'natur') drawNature(v, r, p.nx as NatureId);
        else drawQuiz(v, r, { n: p.qn, task, answer: p.qa, verdict, tries, score });
        const keys: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.r, activate: () => tap(h.id) }));
        const sig = keys.map((k) => `${k.id}:${k.label}:${Math.round(k.rect!.x)},${Math.round(k.rect!.y)}`).join('|');
        if (sig !== keySig) {
          keySig = sig;
          ctx.setKeyTargets(keys);
        }
      },
      destroy: () => surface.destroy(),
    };
  },
});
