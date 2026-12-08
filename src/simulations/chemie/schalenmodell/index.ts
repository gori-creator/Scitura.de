import { defineSimulation, formatNumber, Surface, TapTarget, Tween, ease, type KeyTarget } from '../../../sim-core';
import { elementByZ, successiveIonization, type ChemTheme } from '../../../sim-core/chem';
import { shellAt } from './atom';
import { drawIonScene, type IonHits } from './ions';
import { drawIonizeScene } from './ionize';
import {
  addElectron,
  checkShells,
  groundShells,
  ION_CHARGE_MAX,
  ION_CHARGE_MIN,
  ionFormula,
  ionInfo,
  jumpIndex,
  nextShell,
  numText,
  occupiedShells,
  periodAndGroup,
  quizTask,
  removable,
  removeElectron,
  roman,
  SHELL_CAPACITY,
  SHELL_Z_MAX,
  shellText,
  TREND_Z_MAX,
  type Level,
} from './model';
import { answerAt, drawQuizScene, type QuizHits } from './quiz';
import { drawShellScene, type ShellHits } from './shells';
import { drawTrendScene, trendPointAt, type TrendHits } from './trend';
import { L, type Lang } from './util';

/**
 * Schalenmodell (Chemie, Schwerpunkt Nr. 46).
 *
 * Elektronen auf Schalen (H bis Ca), Energieleiter, Periode und Hauptgruppe,
 * Lewis-Punkte; aufeinanderfolgende Ionisierungsenergien mit Sprung; Trend der
 * ersten Ionisierungsenergie; Ionen mit Edelgaskonfiguration; Übung.
 * Aufeinanderfolgende Ionisierungsenergien im Kern (`chem/data/ionization.ts`);
 * Steckbrief `docs/chemie/steckbriefe/schalenmodell.md`.
 */

const inMode =
  (...modes: string[]) =>
  (v: { mode?: unknown }) =>
    modes.includes(String(v.mode));

/** Sekunden je Schritt beim Abspielen (Füllen, Ionisieren). */
const STEP_SECONDS = 1.3;
/** Dauer der Elektronen-Animation in ms. */
const MOVE_MS = 700;

const elementOptions = (max: number) =>
  Array.from({ length: max }, (_, i) => {
    const x = elementByZ(i + 1)!;
    return { value: String(i + 1), label: L(`${i + 1} ${x.name.de} (${x.symbol})`, `${i + 1} ${x.name.en} (${x.symbol})`) };
  });

export default defineSimulation({
  id: 'schalenmodell',
  animated: true,
  layout: { aspect: 16 / 10, aspectNarrow: 0.5 },
  images: {
    flame: 'flamme-natrium.webp',
    neon: 'neonroehre.webp',
    lamp: 'natriumdampflampe.webp',
  },
  groups: [
    { id: 'what', label: L('Auswahl', 'Selection') },
    { id: 'own', label: L('Elektronen selbst setzen', 'Place electrons yourself') },
    { id: 'show', label: L('Anzeige', 'Display') },
  ],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'schalen', label: L('Schalen', 'Shells') },
        { value: 'ionisierung', label: L('Ionisierung', 'Ionisation') },
        { value: 'trend', label: L('Trend', 'Trend') },
        { value: 'ionen', label: L('Ionen', 'Ions') },
        { value: 'uebung', label: L('Übung', 'Practice') },
      ],
      default: 'schalen',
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
              'Unterschalen als Ausblick, Höchstzahl 2·n², Energie in eV, Verhältnisse der Ionisierungsenergien, Trend bis Krypton mit Atomradius, Energie der Ionenbildung und schwierigere Übungsaufgaben.',
              'Subshells as an outlook, maximum 2·n², energy in eV, ratios of ionisation energies, trend up to krypton with atomic radius, energy of ion formation and harder practice tasks.',
            )
          : null,
    },
    {
      key: 'z',
      type: 'choice',
      label: L('Element', 'Element'),
      options: elementOptions(SHELL_Z_MAX),
      default: '11',
      group: 'what',
      display: 'menu',
      visibleIf: inMode('schalen', 'ionisierung', 'ionen'),
    },
    {
      key: 'fr',
      type: 'boolean',
      label: L('Elektronen selbst setzen', 'Place electrons yourself'),
      default: false,
      group: 'what',
      visibleIf: inMode('schalen'),
    },
    { key: 'k', type: 'number', label: L('Schale K', 'Shell K'), min: 0, max: SHELL_CAPACITY[0] + 2, step: 1, default: 2, group: 'own', visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { key: 'l', type: 'number', label: L('Schale L', 'Shell L'), min: 0, max: SHELL_CAPACITY[1] + 2, step: 1, default: 8, group: 'own', visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { key: 'm', type: 'number', label: L('Schale M', 'Shell M'), min: 0, max: SHELL_CAPACITY[2] + 2, step: 1, default: 1, group: 'own', visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { key: 'n', type: 'number', label: L('Schale N', 'Shell N'), min: 0, max: 10, step: 1, default: 0, group: 'own', visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    {
      key: 'r',
      type: 'number',
      label: L('Entfernte Elektronen', 'Electrons removed'),
      min: 0,
      max: 13,
      step: 1,
      default: 0,
      group: 'what',
      visibleIf: inMode('ionisierung'),
    },
    {
      key: 'tz',
      type: 'number',
      label: L('Element im Trend (Z)', 'Element in the trend (Z)'),
      min: 1,
      max: TREND_Z_MAX,
      step: 1,
      default: 11,
      group: 'what',
      visibleIf: inMode('trend'),
    },
    {
      key: 'ext',
      type: 'boolean',
      label: L('Bis Krypton (Z = 36)', 'Up to krypton (Z = 36)'),
      default: false,
      group: 'what',
      visibleIf: (v) => inMode('trend')(v) && v.lvl === 'adv',
    },
    {
      key: 'rad',
      type: 'boolean',
      label: L('Atomradius zeigen', 'Show atomic radius'),
      default: false,
      group: 'what',
      visibleIf: (v) => inMode('trend')(v) && v.lvl === 'adv',
    },
    {
      key: 'c',
      type: 'number',
      label: L('Ladung', 'Charge'),
      min: ION_CHARGE_MIN,
      max: ION_CHARGE_MAX,
      step: 1,
      default: 0,
      group: 'what',
      visibleIf: inMode('ionen'),
    },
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
    { key: 'dist', label: L('Verteilung', 'Distribution') },
    { key: 'pg', label: L('Periode, Hauptgruppe', 'Period, main group'), spoiler: true },
    { key: 'ie', label: L('Ionisierungsenergie', 'Ionisation energy'), spoiler: true },
    { key: 'jump', label: L('Sprung nach', 'Jump after'), spoiler: true },
    { key: 'ion', label: L('Teilchen', 'Particle') },
    { key: 'score', label: L('Übung', 'Practice') },
  ],
  presets: [
    { id: 'sodium', label: L('Natrium: 2 · 8 · 1', 'Sodium: 2 · 8 · 1'), values: { mode: 'schalen', z: '11', fr: false } },
    { id: 'fill', label: L('Von Wasserstoff bis Calcium füllen (Abspielen)', 'Filling from hydrogen to calcium (play)'), values: { mode: 'schalen', z: '1', fr: false } },
    { id: 'carbon', label: L('Kohlenstoff mit Lewis-Punkten', 'Carbon with Lewis dots'), values: { mode: 'schalen', z: '6', fr: false } },
    { id: 'excited', label: L('Angeregtes Natrium: Elektron eine Stufe höher', 'Excited sodium: electron one level up'), values: { mode: 'schalen', z: '11', fr: true, k: 2, l: 8, m: 0, n: 1 } },
    { id: 'magnesium', label: L('Magnesium: Sprung nach dem 2. Elektron', 'Magnesium: jump after the 2nd electron'), values: { mode: 'ionisierung', z: '12', r: 0 } },
    { id: 'sodium-ie', label: L('Natrium: Sprung nach dem 1. Elektron', 'Sodium: jump after the 1st electron'), values: { mode: 'ionisierung', z: '11', r: 0 } },
    { id: 'trend', label: L('Erste Ionisierungsenergie in Periode 2 und 3', 'First ionisation energy in periods 2 and 3'), values: { mode: 'trend', tz: 10 } },
    { id: 'krypton', label: L('Trend bis Krypton mit Atomradius', 'Trend up to krypton with atomic radius'), values: { mode: 'trend', lvl: 'adv', tz: 19, ext: true, rad: true } },
    { id: 'na-ion', label: L('Natrium wird zum Natrium-Ion', 'Sodium becomes a sodium ion'), values: { mode: 'ionen', z: '11', c: 0 } },
    { id: 'cl-ion', label: L('Chlor wird zum Chlorid-Ion', 'Chlorine becomes a chloride ion'), values: { mode: 'ionen', z: '17', c: 0 } },
    { id: 'oxide', label: L('Sauerstoff und das Edelgas Neon', 'Oxygen and the noble gas neon'), values: { mode: 'ionen', z: '8', c: -2 } },
    { id: 'practice', label: L('Übung: Schalenmodell', 'Practice: shell model'), values: { mode: 'uebung', q: 1 } },
  ],
  actions: [
    { id: 'addE', label: L('Elektron dazu', 'Add electron'), primary: true, visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { id: 'remE', label: L('Elektron weg', 'Remove electron'), visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { id: 'ground', label: L('Grundzustand', 'Ground state'), visibleIf: (v) => inMode('schalen')(v) && v.fr === true },
    { id: 'next', label: L('Nächstes Elektron entfernen', 'Remove next electron'), primary: true, visibleIf: inMode('ionisierung') },
    { id: 'reset', label: L('Neu', 'Start again'), visibleIf: inMode('ionisierung') },
    { id: 'give', label: L('Elektron abgeben', 'Give off an electron'), visibleIf: inMode('ionen') },
    { id: 'take', label: L('Elektron aufnehmen', 'Take up an electron'), visibleIf: inMode('ionen') },
    { id: 'noble', label: L('Bis zur vollen Schale', 'Up to a full shell'), primary: true, visibleIf: inMode('ionen') },
    { id: 'new', label: L('Neue Aufgabe', 'New task'), primary: true, visibleIf: inMode('uebung') },
  ],
  hint: (v) =>
    v.mode === 'schalen'
      ? v.fr
        ? L('Schale antippen oder + und − an der Energieleiter: Elektronen selbst verteilen.', 'Tap a shell or use + and − on the energy ladder: distribute the electrons yourself.')
        : L('Element wählen – oder Abspielen füllt die Schalen von Wasserstoff bis Calcium.', 'Choose an element – or press play to fill the shells from hydrogen to calcium.')
      : v.mode === 'ionisierung'
        ? L('Elektronen nacheinander entfernen: Wo wird es plötzlich viel teurer?', 'Remove electrons one by one: where does it suddenly get much more expensive?')
        : v.mode === 'trend'
          ? L('Punkt antippen: Warum ist der Wert hier groß oder klein?', 'Tap a point: why is the value large or small here?')
          : v.mode === 'ionen'
            ? L('Elektronen abgeben oder aufnehmen, bis die äußerste Schale voll ist.', 'Give off or take up electrons until the outer shell is full.')
            : L('Tippe die richtige Antwort an. Die falschen Antworten enthalten typische Fehler.', 'Tap the correct answer. The wrong answers contain typical mistakes.'),
  strings: {
    de: {
      canvas:
        'Schalenmodell: Atom mit Kern und Schalen K bis N, Energieleiter und Lewis-Punkte, Balkendiagramm der Ionisierungsenergien mit Sprung, Verlauf der ersten Ionisierungsenergie, Atom und Ion im Vergleich mit dem Edelgas oder Übung.',
    },
    en: {
      canvas:
        'Shell model: atom with nucleus and shells K to N, energy ladder and Lewis dots, bar chart of ionisation energies with jump, trend of the first ionisation energy, atom and ion compared with the noble gas, or practice.',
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
    const img = (k: string) => ctx.images.get(k);
    const fmt = (x: number, d: number) => formatNumber(x, lang, { decimals: d });

    let time = 0;
    let stepAcc = 0;
    // Animationen nach einem Ereignis
    const move = new Tween(MOVE_MS, ease.outCubic);
    let moveKind: 'arrive' | 'leave' | 'give' | 'take' | null = null;
    let moveShell = 0;
    // Übung
    let given: number | null = null;
    let answeredAt = 0;
    let right = 0;
    let total = 0;
    let streak = 0;
    // Treffer
    let shellHits: ShellHits = { buttons: [], atom: null };
    let trendHits: TrendHits = { points: [], plot: null };
    let ionHits: IonHits = { buttons: [] };
    let quizHits: QuizHits = { buttons: [] };

    const clampInt = (x: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, Math.round(x)));
    const z = () => clampInt(Number(p.z) || 11, 1, SHELL_Z_MAX);
    const own = () => [clampInt(p.k, 0, SHELL_CAPACITY[0] + 2), clampInt(p.l, 0, SHELL_CAPACITY[1] + 2), clampInt(p.m, 0, SHELL_CAPACITY[2] + 2), clampInt(p.n, 0, 10)];
    const shells = () => (p.fr ? own() : groundShells(z()));
    const removed = () => clampInt(p.r, 0, removable(z()));
    const zMax = () => (level() === 'adv' && p.ext ? TREND_Z_MAX : SHELL_Z_MAX);
    const tz = () => clampInt(p.tz, 1, zMax());
    const charge = () => clampInt(p.c, ION_CHARGE_MIN, Math.min(ION_CHARGE_MAX, z()));
    const setShells = (s: readonly number[]) => ctx.set({ k: s[0]!, l: s[1]!, m: s[2]!, n: s[3]! });
    const startMove = (kind: NonNullable<typeof moveKind>, shell = 0) => {
      moveKind = kind;
      moveShell = shell;
      move.play();
      ctx.requestRender();
    };

    /* -------------------------------------------------------------- */
    /* Messwerte                                                       */
    /* -------------------------------------------------------------- */

    const updateReadouts = () => {
      for (const k of ['dist', 'pg', 'ie', 'jump', 'ion', 'score']) ctx.readout(k, null);
      if (p.mode === 'schalen') {
        const s = shells();
        ctx.readout('dist', shellText(s));
        const c = checkShells(z(), s);
        if (c.ground && c.charge === 0) {
          const pg = periodAndGroup(z());
          ctx.readout('pg', de ? `Periode ${pg.period}, ${pg.group ? `Gruppe ${roman(pg.group)}` : '–'}` : `period ${pg.period}, ${pg.group ? `group ${roman(pg.group)}` : '–'}`);
        }
        if (c.charge !== 0) ctx.readout('ion', ionFormula(z(), c.charge));
      } else if (p.mode === 'ionisierung') {
        const ie = successiveIonization(z());
        const r = removed();
        ctx.readout('dist', shellText(groundShells(z() - r)));
        ctx.readout('ion', ionFormula(z(), r));
        if (r < ie.length) ctx.readout('ie', `${de ? 'nächste' : 'next'}: ${numText(ie[r]!, lang)} kJ/mol`);
        const j = jumpIndex(z());
        if (j !== null) ctx.readout('jump', de ? `${j}. Elektron` : `electron ${j}`);
      } else if (p.mode === 'trend') {
        const el = elementByZ(tz())!;
        ctx.readout('dist', `${el.symbol}: ${shellText(groundShells(tz()))}`);
        const pg = periodAndGroup(tz());
        if (pg.group) ctx.readout('pg', de ? `Periode ${pg.period}, Gruppe ${roman(pg.group)}` : `period ${pg.period}, group ${roman(pg.group)}`);
      } else if (p.mode === 'ionen') {
        const i = ionInfo(z(), charge());
        ctx.readout('dist', shellText(i.shells));
        ctx.readout('ion', ionFormula(z(), i.charge));
        if (i.cost !== null && level() === 'adv') ctx.readout('ie', `${fmt(i.cost, 0)} kJ/mol`);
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
        if (p.mode === 'schalen' && p.fr) {
          for (const b of shellHits.buttons) if (x >= b.box.x && x <= b.box.x + b.box.w && y >= b.box.y && y <= b.box.y + b.box.h) return b.id;
          const a = shellHits.atom;
          if (a) {
            const s = shellAt(a.geo, a.cx, a.cy, x, y);
            if (s !== null) return `add:${s}`;
          }
        }
        if (p.mode === 'trend') {
          const t = trendPointAt(trendHits, x, y);
          if (t !== null) return `pick:${t}`;
        }
        if (p.mode === 'ionen') for (const b of ionHits.buttons) if (x >= b.box.x && x <= b.box.x + b.box.w && y >= b.box.y && y <= b.box.y + b.box.h) return b.id;
        if (p.mode === 'uebung') {
          const b = answerAt(quizHits, x, y);
          if (b !== null) return `answer:${b}`;
        }
        return null;
      },
      onTap: (id) => activate(id),
    });

    function activate(id: string) {
      const [kind, a] = id.split(':') as [string, string | undefined];
      if (kind === 'add' || kind === 'rem') {
        const i = Number(a);
        const before = own();
        const next = kind === 'add' ? addElectron(before, i) : removeElectron(before, i);
        if (next[i] !== before[i]) {
          setShells(next);
          if (kind === 'add') startMove('arrive', i);
        }
      }
      if (kind === 'pick') ctx.set({ tz: Number(a) });
      if (kind === 'give' || kind === 'take') doAction(kind);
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
      if (p.mode === 'schalen' && p.fr) for (const b of shellHits.buttons) list.push({ id: b.id, label: b.label, rect: b.box, activate: () => activate(b.id) });
      if (p.mode === 'ionen') for (const b of ionHits.buttons) list.push({ id: b.id, label: b.label, rect: b.box, activate: () => activate(b.id) });
      if (p.mode === 'trend')
        for (const pt of trendHits.points) {
          const el = elementByZ(pt.z)!;
          list.push({ id: `pick:${pt.z}`, label: `${el.name[lang]} (${el.symbol})`, rect: { x: pt.x - 9, y: pt.y - 9, w: 18, h: 18 }, activate: () => activate(`pick:${pt.z}`) });
        }
      if (p.mode === 'uebung') {
        const task = quizTask(p.q, level());
        for (const b of quizHits.buttons) list.push({ id: `answer:${b.index}`, label: task.options[b.index]!.label[lang], rect: b.box, activate: () => activate(`answer:${b.index}`) });
      }
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Aktionen                                                        */
    /* -------------------------------------------------------------- */

    function doAction(id: string) {
      if (id === 'addE') {
        const s = own();
        const i = nextShell(s);
        const next = addElectron(s, i);
        if (next[i] !== s[i]) {
          setShells(next);
          startMove('arrive', i);
        }
      }
      if (id === 'remE') {
        const s = own();
        const i = occupiedShells(s) - 1;
        if (i >= 0) setShells(removeElectron(s, i));
      }
      if (id === 'ground') setShells(groundShells(z()));
      if (id === 'next') {
        const r = removed();
        if (r < removable(z())) {
          ctx.set({ r: r + 1 });
          startMove('leave');
        }
      }
      if (id === 'reset') {
        ctx.set({ r: 0 });
        moveKind = null;
      }
      if (id === 'give' && charge() < Math.min(ION_CHARGE_MAX, z())) {
        ctx.set({ c: charge() + 1 });
        startMove('give');
      }
      if (id === 'take' && charge() > ION_CHARGE_MIN) {
        ctx.set({ c: charge() - 1 });
        startMove('take');
      }
      if (id === 'noble') {
        const target = ionInfo(z(), 0).target;
        if (target !== null && target !== charge()) {
          const step = target > charge() ? 1 : -1;
          ctx.set({ c: charge() + step });
          startMove(step > 0 ? 'give' : 'take');
        }
      }
      if (id === 'new' && p.mode === 'uebung') {
        given = null;
        ctx.set({ q: (p.q % 999) + 1 });
      }
    }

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
      const running = moveKind !== null && move.running;
      const f = running ? move.value : 1;
      shellHits = { buttons: [], atom: null };
      trendHits = { points: [], plot: null };
      ionHits = { buttons: [] };
      quizHits = { buttons: [] };
      switch (p.mode) {
        case 'ionisierung': {
          const leaving = running && moveKind === 'leave';
          drawIonizeScene(g, { box, theme: t, lang, narrow, z: z(), removed: leaving ? Math.max(0, removed() - 1) : removed(), leaving: leaving ? f : null, time, hide, adv, lamp: img('lamp') });
          break;
        }
        case 'trend':
          trendHits = drawTrendScene(g, { box, theme: t, lang, narrow, zMax: zMax(), selected: tz(), radius: adv && p.rad === true, time, hide, adv, neon: img('neon') });
          break;
        case 'ionen': {
          const moving = running && (moveKind === 'give' || moveKind === 'take') ? { dir: (moveKind === 'give' ? 1 : -1) as 1 | -1, f } : null;
          ionHits = drawIonScene(g, { box, theme: t, lang, narrow, info: ionInfo(z(), charge()), moving, time, hide, adv });
          break;
        }
        case 'uebung':
          quizHits = drawQuizScene(g, { box, theme: t, lang, narrow, task: quizTask(p.q, level()), given, right, total, streak, since: time - answeredAt });
          break;
        default: {
          let s = shells();
          let arriving: { shell: number; f: number } | null = null;
          if (running && moveKind === 'arrive' && (s[moveShell] ?? 0) > 0) {
            s = s.map((v, i) => (i === moveShell ? v - 1 : v));
            arriving = { shell: moveShell, f };
          }
          shellHits = drawShellScene(g, { box, theme: t, lang, narrow, z: z(), shells: s, free: p.fr === true, time, hide, adv, arriving, flame: img('flame') });
        }
      }
      keyTargets();
      if (running) ctx.requestRender();
      else moveKind = null;
    }

    return {
      update(changed, source) {
        if (changed.has('q')) given = null;
        if (source === 'input') {
          // eigene Verteilung beginnt beim Grundzustand des gewählten Elements
          if ((changed.has('z') || (changed.has('fr') && p.fr)) && p.fr) setShells(groundShells(z()));
          if (changed.has('z')) ctx.set({ r: 0, c: 0 });
          if (changed.has('ext') && !p.ext && p.tz > SHELL_Z_MAX) ctx.set({ tz: SHELL_Z_MAX });
        }
        updateReadouts();
        keyTargets();
      },
      tick(dt) {
        time += dt;
        if (p.mode === 'schalen' && !p.fr) {
          stepAcc += dt;
          if (stepAcc >= STEP_SECONDS) {
            stepAcc = 0;
            if (z() >= SHELL_Z_MAX) ctx.clock.pause();
            else {
              const nz = z() + 1;
              ctx.set({ z: String(nz) });
              const s = groundShells(nz);
              startMove('arrive', occupiedShells(s) - 1);
            }
          }
        } else if (p.mode === 'ionisierung') {
          stepAcc += dt;
          if (stepAcc >= STEP_SECONDS) {
            stepAcc = 0;
            if (removed() >= removable(z())) ctx.clock.pause();
            else doAction('next');
          }
        }
        updateReadouts();
      },
      resetTime() {
        time = 0;
        stepAcc = 0;
      },
      render,
      action(id) {
        if (ctx.locked) return;
        doAction(id);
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
