import { defineSimulation, formatNumber, seededRandom, Surface, TapTarget, type KeyTarget } from '../../../sim-core';
import { elementByZ, isotopesOf, type ChemTheme } from '../../../sim-core/chem';
import { buildButtonAt, drawBuildScene, type BuildHits } from './build';
import { drawIsotopeScene } from './isotopes';
import {
  atomInfo,
  binIndex,
  BINS,
  BUILD_MAX,
  commonNeutrons,
  foil,
  FOILS,
  ISO_ELEMENTS,
  isoElement,
  isoMix,
  mixMass,
  nuclideText,
  quizTask,
  sampleAlpha,
  sizeCase,
  sizeRatio,
  SIZE_CASES,
  type Level,
  type ScatterModel,
} from './model';
import { drawQuizScene, answerAt, type QuizHits } from './quiz';
import { drawScatterScene, type Flying, type Hit } from './scatter';
import { drawSizeScene } from './size';
import { L, type Lang } from './util';

/**
 * Atombau: Kern und Hülle (Chemie, Schwerpunkt Nr. 45).
 *
 * Streuversuch nach Rutherford und Thomson, Atom aus Protonen, Neutronen und
 * Elektronen, Isotope und mittlere Atommasse, Größenverhältnisse, Übung.
 * Isotopendaten und Teilchenmassen im Kern (`chem/data/isotopes.ts`,
 * `chem/constants.ts`); Steckbrief `docs/chemie/steckbriefe/atombau.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** α-Teilchen je Sekunde beim Abspielen. */
const SHOT_RATE = 14;
/** Höchstens so viele Treffer bleiben auf dem Schirm sichtbar. */
const MAX_HITS = 400;
/** Zoom je Sekunde beim Abspielen (Größen). */
const ZOOM_RATE = 0.08;

/** Bildunterschrift je Foto der Isotopen-Ansicht. */
const PHOTO_LABEL: Record<string, { de: string; en: string }> = {
  water: L('Schweres Wasser (D₂O)', 'Heavy water (D₂O)'),
  bone: L('Knochenfund: Alter mit ¹⁴C', 'Bone find: age with ¹⁴C'),
  salt: L('Kochsalz enthält Chlor', 'Table salt contains chlorine'),
  copper: L('Kupferdraht', 'Copper wire'),
  bromine: L('Brom in der Ampulle', 'Bromine in an ampoule'),
  ore: L('Uranerz (Pechblende)', 'Uranium ore (pitchblende)'),
  lithium: L('Lithium unter Paraffinöl', 'Lithium under paraffin oil'),
  borax: L('Borax (Natriumborat)', 'Borax (sodium borate)'),
  gas: L('Gasflasche (Druckgas)', 'Gas cylinder (compressed gas)'),
  neon: L('Neonröhre (leuchtet rot)', 'Neon tube (glows red)'),
  magnesium: L('Magnesiumband', 'Magnesium ribbon'),
  nail: L('Eisennagel', 'Iron nail'),
};

/** Freigestellte Fotos (mit Alpha-Kanal): ganz auf einer Kachel zeigen statt den Rahmen zu füllen. */
const CUTOUT_PHOTOS = new Set(['lithium', 'borax', 'gas', 'magnesium', 'nail']);

export default defineSimulation({
  id: 'atombau',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    stadium: 'stadion.webp',
    pin: 'stecknadel.webp',
    foil: 'goldfolie.webp',
    water: 'schweres-wasser.webp',
    bone: 'knochenfund.webp',
    salt: 'kochsalz-haufen.webp',
    copper: 'kupferdraht.webp',
    ore: 'uranerz.webp',
    bromine: 'brom-ampulle.webp',
    lithium: 'lithium.webp',
    borax: 'borax.webp',
    gas: 'gasflasche-klein.webp',
    neon: 'neonroehre.webp',
    magnesium: 'magnesium.webp',
    nail: 'eisennagel.webp',
  },
  groups: [
    { id: 'what', label: L('Auswahl', 'Selection') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'streuung', label: L('Streuversuch', 'Scattering') },
        { value: 'bauen', label: L('Atom bauen', 'Build an atom') },
        { value: 'isotope', label: L('Isotope', 'Isotopes') },
        { value: 'groesse', label: L('Größen', 'Sizes') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'streuung',
    },
    {
      key: 'lvl',
      type: 'choice',
      label: L('Niveau', 'Level'),
      options: [
        { value: 'basic', label: L('Einstieg', 'Basic') },
        { value: 'adv', label: L('Vertieft', 'Advanced') },
      ],
      default: 'basic',
      help: (v) =>
        v.lvl === 'adv'
          ? L(
              'Rutherford-Formel in der Lupe, Teilchenmassen genau, eigene Isotopenmischung, Dichte des Kerns und schwierigere Übungsaufgaben.',
              'Rutherford formula in the lens, exact particle masses, your own isotope mixture, density of the nucleus and harder practice tasks.',
            )
          : null,
    },
    {
      key: 'mdl',
      type: 'choice',
      label: L('Atommodell', 'Atomic model'),
      options: [
        { value: 'rutherford', label: L('Rutherford: kleiner Kern', 'Rutherford: small nucleus') },
        { value: 'thomson', label: L('Thomson: Ladung verteilt', 'Thomson: charge spread out') },
      ],
      default: 'rutherford',
      group: 'what',
      visibleIf: inMode('streuung'),
    },
    {
      key: 'fol',
      type: 'choice',
      label: L('Folie', 'Foil'),
      options: FOILS.map((f) => ({ value: f.id, label: f.name })),
      default: 'gold',
      group: 'what',
      visibleIf: inMode('streuung'),
    },
    { key: 'p', type: 'number', label: L('Protonen', 'Protons'), min: 0, max: BUILD_MAX.p, step: 1, default: 6, group: 'what', visibleIf: inMode('bauen') },
    { key: 'n', type: 'number', label: L('Neutronen', 'Neutrons'), min: 0, max: BUILD_MAX.n, step: 1, default: 6, group: 'what', visibleIf: inMode('bauen') },
    { key: 'e', type: 'number', label: L('Elektronen', 'Electrons'), min: 0, max: BUILD_MAX.e, step: 1, default: 6, group: 'what', visibleIf: inMode('bauen') },
    {
      key: 'el',
      type: 'choice',
      label: L('Element', 'Element'),
      options: ISO_ELEMENTS.map((e) => {
        const x = elementByZ(e.z)!;
        return { value: String(e.z), label: L(`${x.name.de} (${x.symbol})`, `${x.name.en} (${x.symbol})`) };
      }),
      default: '17',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('isotope'),
    },
    {
      key: 'own',
      type: 'boolean',
      label: L('Mischung verstellen', 'Change the mixture'),
      default: false,
      group: 'what',
      visibleIf: (v) => inMode('isotope')(v) && v.lvl === 'adv',
    },
    {
      key: 'sh',
      type: 'number',
      label: L('Anteil des leichtesten Isotops', 'Share of the lightest isotope'),
      min: 0,
      max: 100,
      step: 0.1,
      default: 75.8,
      unit: '%',
      group: 'what',
      visibleIf: (v) => inMode('isotope')(v) && v.lvl === 'adv' && v.own === true,
    },
    {
      key: 'sz',
      type: 'choice',
      label: L('Atom', 'Atom'),
      options: SIZE_CASES.map((c) => {
        const x = elementByZ(c.z)!;
        return { value: c.id, label: x.name };
      }),
      default: 'au',
      group: 'what',
      visibleIf: inMode('groesse'),
    },
    { key: 'zm', type: 'number', label: L('Zoom', 'Zoom'), min: 0, max: 1, step: 0.01, default: 0, group: 'what', visibleIf: inMode('groesse') },
    {
      key: 'q',
      type: 'number',
      label: L('Aufgabe Nr.', 'Task no.'),
      min: 1,
      max: 999,
      step: 1,
      default: 1,
      group: 'what',
      visibleIf: inMode('uebung'),
      help: () => L('Gleiche Nummer, gleiche Aufgabe – auch im geteilten Link.', 'Same number, same task – also in a shared link.'),
    },
    { key: 'num', type: 'boolean', label: L('Lösungen zeigen', 'Show solutions'), default: true, group: 'show', visibleIf: (v) => !inMode('uebung')(v) },
  ],
  resultsParam: 'num',
  readouts: [
    { key: 'not', label: L('Schreibweise', 'Notation') },
    { key: 'count', label: L('α-Teilchen', 'α particles') },
    { key: 'back', label: L('Zurückgestreut', 'Scattered back') },
    { key: 'mass', label: L('Masse', 'Mass'), spoiler: true },
    { key: 'ratio', label: L('Atom : Kern', 'Atom : nucleus'), spoiler: true },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'rutherford', label: L('Streuversuch nach Rutherford', 'Scattering experiment after Rutherford'), values: { mode: 'streuung', mdl: 'rutherford', fol: 'gold' } },
    { id: 'thomson', label: L('Vorhersage von Thomson: keine starke Ablenkung', 'Thomson’s prediction: no strong deflection'), values: { mode: 'streuung', mdl: 'thomson', fol: 'gold' } },
    { id: 'aluminium', label: L('Aluminiumfolie: kleinere Kernladung', 'Aluminium foil: smaller nuclear charge'), values: { mode: 'streuung', lvl: 'adv', mdl: 'rutherford', fol: 'al' } },
    { id: 'carbon', label: L('Kohlenstoffatom bauen', 'Building a carbon atom'), values: { mode: 'bauen', p: 6, n: 6, e: 6 } },
    { id: 'sodium-ion', label: L('Natrium-Ion Na⁺', 'Sodium ion Na⁺'), values: { mode: 'bauen', p: 11, n: 12, e: 10 } },
    { id: 'chloride', label: L('Chlorid-Ion Cl⁻', 'Chloride ion Cl⁻'), values: { mode: 'bauen', p: 17, n: 18, e: 18 } },
    { id: 'hydrogen', label: L('Wasserstoff, Deuterium, Tritium', 'Hydrogen, deuterium, tritium'), values: { mode: 'isotope', el: '1' } },
    { id: 'chlorine', label: L('Chlor: 35 und 37 ergeben 35,45', 'Chlorine: 35 and 37 give 35.45'), values: { mode: 'isotope', el: '17' } },
    { id: 'uranium', label: L('Uran: 235 und 238', 'Uranium: 235 and 238'), values: { mode: 'isotope', el: '92' } },
    { id: 'boron', label: L('Bor: Mischung selbst einstellen', 'Boron: set the mixture yourself'), values: { mode: 'isotope', lvl: 'adv', el: '5', own: true, sh: 50 } },
    { id: 'sizes', label: L('Größen: Kern und Atom im Vergleich', 'Sizes: nucleus and atom compared'), values: { mode: 'groesse', sz: 'au', zm: 0 } },
    { id: 'practice', label: L('Übung: Atombau', 'Practice: atomic structure'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'shoot', label: L('100 α-Teilchen', '100 α particles'), primary: true, visibleIf: inMode('streuung') },
    { id: 'clear', label: L('Schirm leeren', 'Clear screen'), visibleIf: inMode('streuung') },
    { id: 'fill', label: L('Neutronen wie in der Natur', 'Neutrons as in nature'), visibleIf: inMode('bauen') },
    { id: 'neutral', label: L('Neutral machen', 'Make neutral'), visibleIf: inMode('bauen') },
    { id: 'natural', label: L('Natürliche Mischung', 'Natural mixture'), visibleIf: (v) => inMode('isotope')(v) && v.lvl === 'adv' && v.own === true },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'streuung'
      ? L('Abspielen schießt α-Teilchen auf die Folie. Wie viele kommen zurück?', 'Play fires α particles at the foil. How many come back?')
      : v.mode === 'bauen'
        ? L('Mit + und − Protonen, Neutronen und Elektronen zugeben oder wegnehmen.', 'Use + and − to add or remove protons, neutrons and electrons.')
        : v.mode === 'isotope'
          ? L('Element wählen: Welche Isotope gibt es und wie häufig sind sie?', 'Choose an element: which isotopes exist and how common are they?')
          : v.mode === 'groesse'
            ? L('Zoom aufziehen oder Abspielen: vom Atom bis zum Kern.', 'Drag the zoom or press play: from the atom down to the nucleus.')
            : L('Tippe die richtige Antwort an. Die falschen Antworten enthalten typische Fehler.', 'Tap the correct answer. The wrong answers contain typical mistakes.'),
  strings: {
    de: { canvas: 'Atombau: Streuversuch mit Folie und Leuchtschirm, Atom aus Protonen, Neutronen und Elektronen, Isotope mit Massenspektrum, Größenvergleich von Kern und Atom oder Übung.' },
    en: {
      canvas:
        'Atomic structure: scattering experiment with foil and screen, atom made of protons, neutrons and electrons, isotopes with mass spectrum, size comparison of nucleus and atom, or practice.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(960, 600);
    const p = ctx.params;
    const lang = ctx.lang as Lang;
    const de = lang === 'de';
    const th = () => ctx.theme as unknown as ChemTheme;
    const level = (): Level => (p.lvl === 'adv' ? 'adv' : 'basic');
    const img = (k: string | undefined) => (k ? ctx.images.get(k) : null);
    const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });

    let time = 0;
    // Streuversuch
    const rnd = seededRandom(1909);
    let counts = BINS.map(() => 0);
    let flying: Flying[] = [];
    let hits: Hit[] = [];
    let shotAcc = 0;
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let buildHits: BuildHits = { buttons: [] };
    let quizHits: QuizHits = { buttons: [] };

    const scatterModel = (): ScatterModel => (p.mdl === 'thomson' ? 'thomson' : 'rutherford');
    const z = () => isoElement(Number(p.el)).z;
    const mix = () => isoMix(z(), level() === 'adv' && p.own ? p.sh : null);
    const clampInt = (x: number, max: number) => Math.max(0, Math.min(max, Math.round(x)));
    const info = () => atomInfo(clampInt(p.p, BUILD_MAX.p), clampInt(p.n, BUILD_MAX.n), clampInt(p.e, BUILD_MAX.e));

    const clearScreen = () => {
      counts = BINS.map(() => 0);
      flying = [];
      hits = [];
    };
    const land = (f: Flying['shot']) => {
      counts[binIndex(f.theta)]! += 1;
      hits.push({ theta: f.theta, side: f.side, age: 0 });
      if (hits.length > MAX_HITS) hits = hits.slice(hits.length - MAX_HITS);
    };
    const shootBurst = (n: number) => {
      const fo = foil(p.fol);
      for (let i = 0; i < n; i++) {
        const s = sampleAlpha(scatterModel(), fo, rnd);
        land(s);
        if (i < 12) flying.push({ shot: s, t: 1 + i * 0.06, landed: true });
      }
      flying = flying.filter((f) => f.t < 2);
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['not', 'count', 'back', 'mass', 'ratio', 'score']) ctx.readout(k, null);
      if (p.mode === 'streuung') {
        const n = counts.reduce((a, c) => a + c, 0);
        const back = counts[counts.length - 1]!;
        ctx.readout('count', String(n));
        ctx.readout('back', back > 0 ? `${back} (1 : ${fmt(n / back, 0)})` : '0');
      } else if (p.mode === 'bauen') {
        const i = info();
        if (i.element) ctx.readout('not', nuclideText(i.a, i.p, i.element.symbol, i.charge));
        ctx.readout('mass', `${fmt(i.mass, level() === 'adv' ? 3 : 1)} u`);
      } else if (p.mode === 'isotope') {
        const x = elementByZ(z())!;
        ctx.readout(
          'not',
          isotopesOf(z())
            .map((i) => nuclideText(i.a, z(), x.symbol, 0, false))
            .join(', '),
        );
        ctx.readout('mass', `m̄ = ${fmt(mixMass(z(), mix()), 3)} u`);
      } else if (p.mode === 'groesse') {
        const c = sizeCase(p.sz);
        ctx.readout('ratio', `1 : ${fmt(Math.round(sizeRatio(c) / 100) * 100, 0)}`);
      } else {
        ctx.readout('score', de ? `${right} von ${total} richtig` : `${right} of ${total} correct`);
      }
    };

    /* -------------------------------------------------------------- */
    /* Antippen und Tastatur                                           */
    /* -------------------------------------------------------------- */

    new TapTarget(surface, {
      hit: (x, y) => {
        if (ctx.locked) return null;
        if (p.mode === 'bauen') return buildButtonAt(buildHits, x, y);
        if (p.mode === 'uebung') {
          const b = answerAt(quizHits, x, y);
          if (b !== null) return `answer:${b}`;
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, a, b] = id.split(':') as [string, string | undefined, string | undefined];
      if (kind === 'inc' && (a === 'p' || a === 'n' || a === 'e')) {
        const cur = clampInt(p[a], BUILD_MAX[a]);
        ctx.set({ [a]: clampInt(cur + Number(b), BUILD_MAX[a]) });
      }
      if (kind === 'answer' && given === null) {
        given = Number(a);
        answeredAt = time;
        total += 1;
        const task = quizTask(p.q, level());
        if (task.options[given]!.kind === 'right') {
          right += 1;
          streak += 1;
        } else streak = 0;
      }
      updateReadouts();
      ctx.requestRender();
    }

    const keyTargets = () => {
      const list: KeyTarget[] = [];
      if (p.mode === 'bauen') for (const b of buildHits.buttons) list.push({ id: b.id, label: b.label, rect: b.box, activate: () => activate(b.id) });
      if (p.mode === 'uebung') {
        const task = quizTask(p.q, level());
        for (const b of quizHits.buttons) list.push({ id: `answer:${b.index}`, label: task.options[b.index]!.label[lang], rect: b.box, activate: () => activate(`answer:${b.index}`) });
      }
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Zeichnen                                                        */
    /* -------------------------------------------------------------- */

    function render() {
      const g = surface.begin();
      const W = surface.width;
      const H = surface.height;
      const narrow = W / H < 1.2;
      const box = { x: 10, y: 10, w: W - 20, h: H - 20 };
      const t = th();
      const hide = ctx.isHidden('res');
      const adv = level() === 'adv';
      buildHits = { buttons: [] };
      quizHits = { buttons: [] };
      switch (p.mode) {
        case 'bauen':
          buildHits = drawBuildScene(g, { box, theme: t, lang, narrow, info: info(), time, hide, adv });
          break;
        case 'isotope': {
          const e = isoElement(z());
          drawIsotopeScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            z: z(),
            mix: mix(),
            custom: adv && p.own,
            hide,
            adv,
            time,
            photo: img(e.image),
            photoCutout: e.image ? CUTOUT_PHOTOS.has(e.image) : false,
            photoLabel: e.image ? (PHOTO_LABEL[e.image]?.[lang] ?? '') : '',
          });
          break;
        }
        case 'groesse':
          drawSizeScene(g, { box, theme: t, lang, narrow, sc: sizeCase(p.sz), zoom: Math.max(0, Math.min(1, p.zm)), time, hide, adv, stadium: img('stadium'), pin: img('pin') });
          break;
        case 'uebung':
          quizHits = drawQuizScene(g, { box, theme: t, lang, narrow, task: quizTask(p.q, level()), given, right, total, streak, since: time - answeredAt });
          break;
        default:
          drawScatterScene(g, {
            box,
            theme: t,
            lang,
            narrow,
            model: scatterModel(),
            foil: foil(p.fol),
            counts,
            flying,
            hits,
            time,
            hide,
            adv,
            playing: ctx.clock.playing,
            foilImg: img('foil'),
          });
      }
      keyTargets();
    }

    return {
      update(changed, source) {
        if (changed.has('mdl') || changed.has('fol')) clearScreen();
        if (changed.has('q')) given = null;
        // eigene Mischung beginnt bei der natürlichen
        if (source === 'input' && (changed.has('el') || (changed.has('own') && p.own))) ctx.set({ sh: Math.round((isotopesOf(z())[0]?.abundance ?? 50) * 10) / 10 });
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        for (const h of hits) h.age += dt;
        if (p.mode === 'streuung') {
          for (const f of flying) {
            const before = f.t;
            f.t += dt * 1.6;
            if (before < 2 && f.t >= 2 && !f.landed) {
              f.landed = true;
              land(f.shot);
            }
          }
          flying = flying.filter((f) => f.t < 2.05);
          if (ctx.clock.playing) {
            shotAcc += dt * SHOT_RATE;
            while (shotAcc >= 1) {
              shotAcc -= 1;
              flying.push({ shot: sampleAlpha(scatterModel(), foil(p.fol), rnd), t: 0 });
            }
          }
          updateReadouts();
        } else if (p.mode === 'groesse' && ctx.clock.playing) {
          if (p.zm >= 1) ctx.clock.pause();
          else ctx.set({ zm: Math.min(1, Math.round((p.zm + dt * ZOOM_RATE) * 1000) / 1000) });
        }
      },
      resetTime() {
        time = 0;
        shotAcc = 0;
      },
      render,
      action(id) {
        if (ctx.locked) return;
        if (id === 'shoot') shootBurst(100);
        if (id === 'clear') clearScreen();
        if (id === 'fill') {
          const pp = clampInt(p.p, BUILD_MAX.p);
          if (pp > 0) ctx.set({ n: clampInt(commonNeutrons(pp), BUILD_MAX.n) });
        }
        if (id === 'neutral') ctx.set({ e: clampInt(p.p, BUILD_MAX.e) });
        if (id === 'natural') ctx.set({ sh: Math.round((isotopesOf(z())[0]?.abundance ?? 50) * 10) / 10 });
        if (id === 'new' && p.mode === 'uebung') {
          given = null;
          ctx.set({ q: (p.q % 999) + 1 });
        }
        updateReadouts();
        ctx.requestRender();
      },
      hiddenChange() {
        updateReadouts();
      },
      destroy: () => surface.destroy(),
    };
  },
});
