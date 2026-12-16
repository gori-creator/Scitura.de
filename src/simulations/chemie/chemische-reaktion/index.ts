import {
  defineSimulation,
  drawArrowHead,
  drawCard,
  measureSubText,
  prefersReducedMotion,
  roundRect,
  subText,
  Surface,
  TapTarget,
  withAlpha,
  type KeyTarget,
  type Rect,
} from '../../../sim-core';
import { atomColor, drawAtom, drawGasBurner, drawLabBench, drawTestTube, mixColor, readAtomColors, type AtomColors, type ChemTheme } from '../../../sim-core/chem';
import { drawGasWisps, drawMagnet, drawProcessIcon, drawTongsWithRibbon, drawTubeContents, drawTubeHolder, substanceColor } from './draw';
import {
  atomAt,
  bondAlpha,
  checkTask,
  countAtoms,
  energyStages,
  freshRun,
  glowStrength,
  isExothermic,
  magnetPull,
  makeTask,
  particleScene,
  PROCESSES,
  PROPERTY_KEYS,
  PROPERTY_NAMES,
  propertyText,
  pushSucceeds,
  REACTION_IDS,
  REACTIONS,
  reverseEa,
  stepRun,
  SUBSTANCES,
  T_ROOM,
  type Reaction,
  type ReactionId,
  type ReactionTask,
  type RunState,
  type SubstanceId,
} from './model';
import { profileEnergy } from '../../../sim-core/chem';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'versuch' | 'teilchen' | 'energie' | 'einordnen' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string };

/** Dauer der Umgruppierung im Teilchenbild (s) */
const PARTICLE_T = 6;
/** Dauer des Anstoß-Films (s) */
const PUSH_T = 3.2;
/** Zeitraffer, wenn nichts mehr reagiert (Abkühlen) */
const COOL_SPEED = 5;
/** Wie lange nach der Zündung der Brenner automatisch weggenommen wird (s) */
const REMOVE_DELAY = 0.8;

const reactionOptions = () => REACTION_IDS.map((id) => ({ value: id, label: REACTIONS[id].name }));

/** Fotos der festen Ausgangsstoffe (Stoff-ID → Bildschlüssel). */
const SUBSTANCE_PHOTOS: Record<string, string> = { fe: 'eisen', s: 'schwefel', cu: 'kupfer', mg: 'magnesium', ag2o: 'silberoxid', cuco3: 'kupfercarbonat' };

export default defineSimulation({
  id: 'chemische-reaktion',
  animated: true,
  animatedIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen' || v.mode === 'energie',
  layout: { aspect: 1.55, aspectNarrow: 0.56 },
  images: {
    bench: 'labortisch.webp',
    burner: 'brenner.webp',
    holder: 'reagenzglashalter.webp',
    tongs: 'tiegelzange.webp',
    candle: 'kerze.webp',
    ice: 'eiswuerfel.webp',
    sugar: 'teebecher.webp',
    rust: 'eisennagel.webp',
    toast: 'toaster.webp',
    steam: 'kochtopf.webp',
    egg: 'ei-gekocht.webp',
    fizz: 'brausetablette.webp',
    bulb: 'gluehlampe.webp',
    salt: 'kochsalz.webp',
    milk: 'milch.webp',
    butter: 'butter-pfanne.webp',
    eisen: 'probe-eisen.webp',
    schwefel: 'probe-schwefel.webp',
    kupfer: 'probe-kupfer.webp',
    magnesium: 'magnesium.webp',
    silberoxid: 'silberoxid.webp',
    kupfercarbonat: 'kupfercarbonat.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'versuch', label: L('Versuch', 'Experiment') },
        { value: 'teilchen', label: L('Teilchenmodell', 'Particle model') },
        { value: 'energie', label: L('Energie und Anstoß', 'Energy and push') },
        { value: 'einordnen', label: L('Reaktion oder nicht?', 'Reaction or not?') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'versuch',
    },
    {
      key: 'r',
      type: 'choice',
      label: L('Vorgang', 'Process'),
      options: reactionOptions(),
      default: 'fes',
      visibleIf: (v) => v.mode === 'versuch' || v.mode === 'teilchen' || v.mode === 'energie',
    },
    {
      key: 'vh',
      type: 'choice',
      label: L('Deine Vermutung: Brenner weg – und dann?', 'Your prediction: burner away – then what?'),
      options: [
        { value: 'offen', label: L('– noch keine –', '– none yet –') },
        { value: 'weiter', label: L('Es reagiert von selbst weiter.', 'It keeps reacting by itself.') },
        { value: 'stopp', label: L('Es hört auf.', 'It stops.') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'versuch' && v.weg === true,
    },
    {
      key: 'weg',
      type: 'boolean',
      label: L('Brenner wegnehmen, sobald es reagiert', 'Take the burner away once it reacts'),
      default: true,
      visibleIf: (v) => v.mode === 'versuch',
    },
    { key: 'mg', type: 'boolean', label: L('Magnet anlegen', 'Hold a magnet'), default: false, visibleIf: (v) => v.mode === 'versuch' && v.r !== 'mgo' },
    {
      key: 'air',
      type: 'number',
      label: L('Luftzufuhr am Brenner', 'Air supply of the burner'),
      min: 0,
      max: 100,
      step: 10,
      default: 100,
      unit: '%',
      help: L('Luftloch zu: leuchtende, kühlere Flamme. Luftloch offen: rauschende, heißere Flamme.', 'Air hole closed: luminous, cooler flame. Air hole open: roaring, hotter flame.'),
      visibleIf: (v) => v.mode === 'versuch',
    },
    {
      key: 'pg',
      type: 'number',
      label: L('Fortschritt', 'Progress'),
      min: 0,
      max: 1,
      step: 0.05,
      default: 0,
      visibleIf: (v) => v.mode === 'teilchen',
    },
    {
      key: 'e',
      type: 'number',
      label: L('Anstoß (zugeführte Energie)', 'Push (energy supplied)'),
      min: 0,
      max: 300,
      step: 10,
      default: 100,
      unit: 'kJ/mol',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'pr', type: 'number', label: L('Vorgang Nr.', 'Process no.'), min: 1, max: 12, step: 1, default: 1, visibleIf: (v) => v.mode === 'einordnen' },
    {
      key: 'ans',
      type: 'choice',
      label: L('Deine Einordnung', 'Your decision'),
      options: [
        { value: 'offen', label: L('– noch offen –', '– not yet –') },
        { value: 'chem', label: L('chemische Reaktion', 'chemical reaction') },
        { value: 'phys', label: L('keine Reaktion (kein neuer Stoff)', 'no reaction (no new substance)') },
      ],
      default: 'offen',
      visibleIf: (v) => v.mode === 'einordnen',
    },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 12, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'heat', label: L('Erhitzen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'versuch' },
    { id: 'burner', label: L('Brenner weg / zurück', 'Burner away / back'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'reset', label: L('Neue Probe', 'New sample'), visibleIf: (v) => v.mode === 'versuch' },
    { id: 'play', label: L('Reaktion abspielen', 'Play the reaction'), primary: true, visibleIf: (v) => v.mode === 'teilchen' },
    { id: 'push', label: L('Anstoßen', 'Push'), primary: true, visibleIf: (v) => v.mode === 'energie' },
    { id: 'nextpr', label: L('Nächster Vorgang', 'Next process'), visibleIf: (v) => v.mode === 'einordnen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'versuch'
      ? L('Vermute zuerst, dann tippe auf „Erhitzen“. Beobachte: Was entsteht? Was passiert, wenn der Brenner weg ist?', 'Predict first, then tap “Heat”. Watch: what forms? What happens once the burner is away?')
      : v.mode === 'teilchen'
        ? L('Dieselben Atome vorher und nachher – nur anders angeordnet. Zähle nach!', 'The same atoms before and after – only arranged differently. Count them!')
        : v.mode === 'energie'
          ? L('Stelle den Anstoß ein und tippe auf „Anstoßen“. Kommt die Kugel über den Berg?', 'Set the push and tap “Push”. Does the ball get over the hill?')
          : v.mode === 'einordnen'
            ? L('Wähle einen Vorgang und entscheide: Entsteht ein neuer Stoff?', 'Pick a process and decide: does a new substance form?')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'T', label: L('Temperatur im Stoff (Modell)', 'Temperature in the substance (model)') },
    { key: 'X', label: L('umgesetzt', 'converted') },
    { key: 'obs', label: L('Beobachtung', 'Observation') },
    { key: 'kind', label: L('Energieumsatz', 'Energy change'), spoiler: true },
    { key: 'atoms', label: L('Atome vorher = nachher', 'Atoms before = after') },
    { key: 'ea', label: L('Aktivierungsenergie E_A (Modell)', 'Activation energy E_A (model)') },
    { key: 'dh', label: L('Reaktionsenthalpie Δ_rH', 'Reaction enthalpy Δ_rH'), spoiler: true },
    { key: 'res', label: L('Ergebnis Anstoß', 'Result of the push') },
    { key: 'sorted', label: L('richtig eingeordnet', 'sorted correctly') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'fes', label: L('Eisen + Schwefel', 'Iron + sulfur'), values: { mode: 'versuch', r: 'fes', weg: true, mg: false, air: 100, vh: 'offen' } },
    { id: 'magnet', label: L('Magnettest: Gemisch oder neuer Stoff?', 'Magnet test: mixture or new substance?'), values: { mode: 'versuch', r: 'fes', weg: true, mg: true, air: 100, vh: 'offen' } },
    { id: 'ago', label: L('Silberoxid: endotherm', 'Silver oxide: endothermic'), values: { mode: 'versuch', r: 'ago', weg: true, mg: false, air: 100, vh: 'offen' } },
    { id: 'mgo', label: L('Magnesium verbrennt', 'Magnesium burns'), values: { mode: 'versuch', r: 'mgo', weg: true, mg: false, air: 100, vh: 'offen' } },
    { id: 'cuco', label: L('Kupfercarbonat zersetzen', 'Decomposing copper carbonate'), values: { mode: 'versuch', r: 'cuco', weg: false, mg: false, air: 100, vh: 'offen' } },
    { id: 'smelt', label: L('Schwefel schmelzen: keine Reaktion', 'Melting sulfur: no reaction'), values: { mode: 'versuch', r: 'smelt', weg: true, mg: false, air: 100, vh: 'offen' } },
    { id: 'luft', label: L('Leuchtende Flamme: dauert länger', 'Luminous flame: takes longer'), values: { mode: 'versuch', r: 'cus', weg: true, mg: false, air: 0, vh: 'offen' } },
    { id: 'tfes', label: L('Teilchen: Eisensulfid entsteht', 'Particles: iron sulfide forms'), values: { mode: 'teilchen', r: 'fes', pg: 1 } },
    { id: 'tsmelt', label: L('Teilchen: Schwefel schmilzt', 'Particles: sulfur melts'), values: { mode: 'teilchen', r: 'smelt', pg: 1 } },
    { id: 'tcuco', label: L('Teilchen: Gas entweicht', 'Particles: a gas escapes'), values: { mode: 'teilchen', r: 'cuco', pg: 1 } },
    { id: 'ewenig', label: L('Energie: Anstoß zu klein', 'Energy: push too small'), values: { mode: 'energie', r: 'fes', e: 90 } },
    { id: 'eendo', label: L('Energie: endotherme Zersetzung', 'Energy: endothermic decomposition'), values: { mode: 'energie', r: 'ago', e: 150 } },
    { id: 'einordnen', label: L('Glühlampe: Reaktion oder nicht?', 'Light bulb: reaction or not?'), values: { mode: 'einordnen', pr: 9, ans: 'offen' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Merkmale der chemischen Reaktion',
      canvasExp: 'Laborversuch: Stoffe im Reagenzglas über dem Gasbrenner, daneben Eigenschaften vorher und nachher',
      canvasParticles: 'Teilchenmodell: Atome ordnen sich bei der Reaktion neu an, ihre Zahl bleibt gleich',
      canvasEnergy: 'Energiediagramm mit Berg (Aktivierungsenergie) und einer Kugel, die angestoßen wird',
      canvasSort: 'Zwölf Alltagsvorgänge zum Einordnen: chemische Reaktion oder nicht',
      canvasQuiz: 'Übungsaufgabe zu Merkmalen chemischer Reaktionen',
    },
    en: {
      canvas: 'Characteristics of a chemical reaction',
      canvasExp: 'Lab experiment: substances in a test tube above a gas burner, with properties before and after',
      canvasParticles: 'Particle model: atoms are rearranged in the reaction, their number stays the same',
      canvasEnergy: 'Energy diagram with a hill (activation energy) and a ball that is given a push',
      canvasSort: 'Twelve everyday processes to sort: chemical reaction or not',
      canvasQuiz: 'Practice task on characteristics of chemical reactions',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(760, 490);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    let atomCols: AtomColors = readAtomColors();
    let colsDark = ctx.theme.dark;
    const colors = (): AtomColors => {
      if (colsDark !== ctx.theme.dark) {
        atomCols = readAtomColors();
        colsDark = ctx.theme.dark;
      }
      return atomCols;
    };
    const mode = () => p.mode as Mode;
    const rx = (): Reaction => REACTIONS[p.r as ReactionId];
    const num = (x: number, d: number) => ctx.fmt.fixed(x, d);
    const wideOf = (w: number, h: number) => w >= 600 && w / h >= 1.1;
    const sub = (id: SubstanceId) => SUBSTANCES[id];
    const names = (ids: SubstanceId[]) => ids.map((id) => sub(id).name[lang()]).join(' + ');
    let time = 0;

    /* -------------------------------------------------------------- */
    /* Zustand Versuch                                                 */
    /* -------------------------------------------------------------- */

    let run: RunState = freshRun();
    let started = false;
    let burnerOn = false;
    /** 0 = Brenner unter dem Glas, 1 = daneben */
    let burnerPos = 1;
    let autoRemoved = false;
    let removedAt: number | null = null;
    /** Ergebnis nach dem Wegnehmen: läuft weiter / hört auf */
    let outcome: 'weiter' | 'stopp' | null = null;
    let expRunning = false;

    const power = () => 0.55 + 0.45 * (p.air / 100);
    const stepExperiment = (dt: number) => {
      const r = rx();
      const scaled: Reaction = { ...r, power: r.power * power() };
      const under = burnerOn && burnerPos < 0.35;
      run = stepRun(scaled, run, under, dt);
      // automatisch wegnehmen, sobald es reagiert
      if (p.weg && burnerOn && !autoRemoved && run.ignitedAt !== null && run.t >= run.ignitedAt + REMOVE_DELAY) {
        burnerOn = false;
        autoRemoved = true;
        removedAt = run.t;
        ctx.announce(tx('Brenner weggenommen. Beobachte weiter!', 'Burner taken away. Keep watching!'));
      }
      // Ergebnis feststellen
      if (removedAt !== null && outcome === null && !burnerOn) {
        if (r.chemical && run.X >= 0.99) outcome = 'weiter';
        else if (r.chemical && run.rate < 0.004 && run.t > removedAt + 1) outcome = 'stopp';
        else if (!r.chemical && run.X <= 0.02 && run.t > removedAt + 1) outcome = 'stopp';
        if (outcome) ctx.announce(outcomeText(outcome));
      }
    };
    const outcomeText = (o: 'weiter' | 'stopp'): string => {
      const r = rx();
      if (o === 'weiter')
        return r.light === 'flash'
          ? tx('Ohne Brenner: Das Magnesium brennt hell weiter, bis alles umgesetzt ist.', 'Without burner: the magnesium keeps burning brightly until all has reacted.')
          : tx('Ohne Brenner: Die Glut wandert weiter durch das Gemisch, bis alles umgesetzt ist.', 'Without burner: the glow keeps moving through the mixture until all has reacted.');
      if (!r.chemical) return tx('Ohne Brenner: Der Schwefel kühlt ab und wird wieder fest und gelb.', 'Without burner: the sulfur cools and becomes solid and yellow again.');
      return tx('Ohne Brenner: Die Reaktion bleibt stehen. Ein Rest des Edukts bleibt übrig.', 'Without burner: the reaction stops. Some of the starting material is left.');
    };
    const resetExperiment = () => {
      run = freshRun();
      started = false;
      burnerOn = false;
      burnerPos = 1;
      autoRemoved = false;
      removedAt = null;
      outcome = null;
      expRunning = false;
    };
    const expActive = () => burnerOn || burnerPos > 0.001 && burnerPos < 0.999 || run.rate > 1e-4 || run.T > T_ROOM + 2;

    /* -------------------------------------------------------------- */
    /* Zustand Teilchen, Energie                                       */
    /* -------------------------------------------------------------- */

    let partRunning = false;
    /** Fortschritt während des Abspielens (fein; der Regler rastet im 0,05-Raster ein) */
    let partT = 0;
    const pgView = () => (partRunning ? partT : p.pg);
    let pushT = 1;
    let pushRunning = false;
    let pushDone = false;

    /* -------------------------------------------------------------- */
    /* Zustand Einordnen                                               */
    /* -------------------------------------------------------------- */

    const sorted = new Map<number, 'chem' | 'phys'>();
    let sortHits: { id: string; rect: Rect; label: string }[] = [];

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

    function label(t: string, x: number, y: number, o: { color?: string; size?: number; weight?: number; align?: CanvasTextAlign; base?: CanvasTextBaseline } = {}): void {
      const g = surface.g;
      g.save();
      g.font = `${o.weight ?? 600} ${o.size ?? 12}px ${th().font}`;
      g.fillStyle = o.color ?? th().muted;
      g.textAlign = o.align ?? 'left';
      g.textBaseline = o.base ?? 'alphabetic';
      g.fillText(t, x, y);
      g.restore();
    }

    /** Text ohne Indizes, auf höchstens `maxW` verkleinert */
    function fitLabel(t: string, x: number, y: number, maxW: number, o: { color?: string; size?: number; weight?: number; min?: number } = {}): void {
      const g = surface.g;
      let size = o.size ?? 12;
      g.save();
      g.font = `${o.weight ?? 600} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      if (w > maxW) size = Math.max(o.min ?? 8, Math.floor((size * maxW * 10) / w) / 10);
      g.restore();
      label(t, x, y, { ...o, size });
    }

    /** Stoffname für schmale Spalten: an Leerzeichen oder hinter bekannten Wortteilen trennen */
    function splitName(name: string, maxW: number): string[] {
      const g = surface.g;
      g.save();
      g.font = `700 11px ${th().font}`;
      const fits = (s: string) => g.measureText(s).width <= maxW;
      let out: string[] = [name];
      if (!fits(name)) {
        const sp = name.indexOf(' ');
        if (sp > 0) out = [name.slice(0, sp), name.slice(sp + 1)];
        else {
          const pre = ['Kohlenstoff', 'Magnesium', 'Schwefel', 'Kupfer', 'Silber', 'Eisen', 'Sauer'].find((w) => name.startsWith(w) && name.length > w.length);
          if (pre) out = [`${pre}-`, name.slice(pre.length)];
        }
      }
      g.restore();
      return out;
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const para of t.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next).width > maxW && line) {
            g.fillText(line, x, y);
            y += lh;
            line = word;
          } else line = next;
        }
        if (line) g.fillText(line, x, y);
        y += lh;
      }
      return y;
    }

    /** Zeilen umbrechen (für Karten): liefert die Teilzeilen */
    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      let line = '';
      // Zahl und Einheit („12,01 u“) sowie Verhältnisse („7 : 4“) nicht trennen
      const glued = text.replace(/(\d) (u|g|mL|L|mol|kJ|°C|%|pm|nm|cm|mm|s)(?=[\s,.;:)/]|$)/g, '$1\u00a0$2').replace(/(\d) : (\d)/g, '$1\u00a0:\u00a0$2');
      for (const word of glued.split(' ')) {
        const next = line ? `${line} ${word}` : word;
        if (g.measureText(next).width > maxW && line) {
          out.push(line.replace(/\u00a0/g, ' '));
          line = word;
        } else line = next;
      }
      if (line) out.push(line.replace(/\u00a0/g, ' '));
      g.restore();
      return out;
    }

    /** Karte mit Titel und Zeilen (lange Zeilen werden umbrochen); gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const font = `500 12px ${t.font}`;
      const groups: (Line & { indent: boolean })[][] = [];
      for (const ln of lines) {
        const maxW = r.w - 2 * pad - (ln.swatch ? 16 : 0);
        const parts = splitLines(ln.text, maxW, font);
        groups.push(parts.map((part, i) => ({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch })));
      }
      // Passt nicht alles, entfallen ganze Zeilen von hinten statt halber Sätze
      const fits = Math.floor((r.h - 36) / 17);
      while (groups.length > 1 && groups.reduce((n, gr) => n + gr.length, 0) > fits) groups.pop();
      const rows = groups.flat();
      const need = 40 + rows.length * 17;
      r = { ...r, h: Math.min(r.h, need) };
      drawCard(g, r, t, accent ?? t.series[4]);
      let y = r.y + pad + 12;
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 8;
      for (const ln of rows) {
        y += 17;
        if (y > r.y + r.h - 4) break;
        let x = r.x + pad;
        if (ln.swatch) {
          g.fillStyle = ln.swatch;
          g.strokeStyle = withAlpha(t.text, 0.4);
          g.lineWidth = 1;
          g.beginPath();
          g.arc(x + 5, y - 4, 5, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        if (ln.indent) x += 16;
        const maxW = r.x + r.w - pad - x;
        const style = { size: 12, family: t.font, color: ln.color ?? t.text, align: 'left' as const, weight: ln.bold ? 700 : 500 };
        const w = measureSubText(g, ln.text, style);
        if (w > maxW) style.size = Math.max(9.5, (12 * maxW) / w);
        subText(g, ln.text, x, y - 4, style);
      }
      return r.y + r.h;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Versuch                                                */
    /* -------------------------------------------------------------- */

    function drawExperimentView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = rx();
      const wide = wideOf(W, H);
      // rechte Spalte mindestens 320 px breit, damit die Eigenschaften-Tabelle lesbar bleibt
      const sceneW = Math.min(W * 0.54, W - 320);
      const scene: Rect = wide ? { x: 0, y: 0, w: sceneW, h: H } : { x: 0, y: 0, w: W, h: H * 0.4 };
      const floor = scene.y + scene.h - Math.max(24, scene.h * 0.09);
      drawLabBench(g, { ...scene, top: floor, theme: t, image: ctx.images.get('bench') });
      const S = Math.min(scene.h, scene.w * 1.25);
      const bh = S * 0.26;
      const cx = scene.x + scene.w * 0.48;
      // Brenner: unter dem Glas (pos 0) oder links daneben (pos 1)
      const bx = cx - burnerPos * scene.w * 0.3;
      const flameH = S * 0.24;
      const geo = drawGasBurner(g, { x: bx, y: floor, h: bh, theme: t, air: p.air / 100, flame: started || burnerOn || autoRemoved || burnerPos < 1 ? flameH : flameH, time, hose: -1, image: ctx.images.get('burner') });
      const hottestY = floor - bh - flameH * 0.42;
      const reacting = r.chemical && run.rate > 0.03;
      if (r.holder === 'tongs') {
        // Magnesiumband in der Tiegelzange
        const burning = run.X < 1 ? Math.min(1, run.rate / 0.2) : 0;
        drawTongsWithRibbon(g, { tipX: cx - S * 0.04, y: hottestY, len: Math.min(S * 0.5, scene.x + scene.w - cx - 4), theme: t, X: run.X, burning, time, photo: ctx.images.get('tongs') });
      } else {
        const tubeH = S * 0.44;
        const tubeW = Math.max(18, S * 0.1);
        const bottom = Math.min(hottestY, floor - bh - flameH * 0.3);
        const tg = drawTestTube(g, { x: cx, y: bottom, h: tubeH, w: tubeW, theme: t });
        const fillH = tubeH * 0.3;
        drawTubeContents(g, {
          x: cx,
          bottom: bottom - 1.6,
          hw: tg.halfWidth,
          fillH,
          theme: t,
          reaction: r,
          X: run.X,
          T: run.T,
          rate: run.rate,
          magnet: p.mg ? 1 : 0,
          time,
        });
        drawTubeHolder(g, cx, tg.top + tubeH * 0.12, tg.halfWidth, S * 0.22, t, ctx.images.get('holder'), scene.x + scene.w - 4);
        // Gas entweicht
        if (r.gas) drawGasWisps(g, cx, tg.top - 6, Math.min(1, run.rate / 0.06), time, t);
        if (r.gas && run.rate > 0.02) {
          label(sub(r.gas).formula.replace('_', ''), cx + tubeW * 0.9, tg.top - 18, { color: t.muted, size: 12 });
        }
        if (p.mg) {
          drawMagnet(g, cx + tg.halfWidth + 4, bottom - fillH * 0.55, Math.max(34, S * 0.13), t);
        }
      }
      // Kopf: Wortgleichung; halbtransparente Unterlage, damit Glas und Halter die Schrift nicht verdecken
      const sceneSub = r.holder === 'tongs' ? tx('Magnesiumband in der Tiegelzange', 'Magnesium ribbon in crucible tongs') : tx('Reagenzglas über dem Gasbrenner', 'Test tube above the gas burner');
      g.save();
      g.font = `700 ${wide ? 13.5 : 12.5}px ${t.font}`;
      const headW = Math.min(scene.w - 28, Math.max(g.measureText(r.word[lang()]).width, (g.font = `500 11.5px ${t.font}`, g.measureText(sceneSub).width)));
      g.fillStyle = withAlpha(t.bg, 0.72);
      roundRect(g, scene.x + 8, scene.y + 7, headW + 12, 40, 6);
      g.fill();
      g.restore();
      fitLabel(r.word[lang()], scene.x + 14, scene.y + 22, scene.w - 28, { color: t.text, weight: 700, size: wide ? 13.5 : 12.5 });
      label(sceneSub, scene.x + 14, scene.y + 40, { size: 11.5 });
      // Thermometer-Anzeige
      const tempTxt = `${num(run.T, 0)} °C`;
      const tbx = scene.x + scene.w - 92;
      const tby = floor - 52;
      g.save();
      g.fillStyle = withAlpha(t.bg, 0.85);
      g.strokeStyle = withAlpha(t.text, 0.3);
      roundRect(g, tbx, tby, 82, 40, 6);
      g.fill();
      g.stroke();
      g.restore();
      label(tx('Temperatur', 'Temperature'), tbx + 41, tby + 14, { align: 'center', size: 10 });
      label(tempTxt, tbx + 41, tby + 33, { align: 'center', size: 15, weight: 800, color: glowStrength(run.T) > 0.2 ? t.series[1] : t.text });
      // Brenner-Hinweis
      if (started && !burnerOn) label(tx('Brenner weg', 'burner away'), geo.mouth.x, floor + 16, { align: 'center', size: 11, color: t.series[1], weight: 700 });
      if (reacting && r.light !== 'none' && glowStrength(run.T) > 0.3) {
        label(r.light === 'flash' ? tx('grelles Licht!', 'dazzling light!') : tx('glüht auf!', 'glowing!'), cx + S * 0.12, hottestY - S * 0.2, { color: t.series[3], weight: 800, size: 13 });
      }

      // Karten
      const info: Rect = wide ? { x: sceneW + 8, y: 10, w: W - sceneW - 18, h: H - 20 } : { x: 10, y: H * 0.4 + 8, w: W - 20, h: H * 0.6 - 16 };
      let y = propertyTable({ ...info }, r);
      y = card({ x: info.x, y: y + 8, w: info.w, h: info.y + info.h - y - 8 }, tx('Beobachtung', 'Observation'), observationLines(r));
    }

    /** Eigenschaften vorher/nachher; Produktspalte erst nach der Reaktion. Gibt die Unterkante zurück. */
    function propertyTable(r0: Rect, r: Reaction): number {
      const g = surface.g;
      const t = th();
      const reac = r.reactants;
      const prods = r.products.filter((id) => sub(id).phase !== 'g' || r.products.length === 1);
      const shown = r.chemical ? run.X >= 0.95 : run.X >= 0.95;
      const cols = [...reac, ...prods];
      const keys = PROPERTY_KEYS.filter((k) => k !== 'phase' || cols.some((c) => sub(c).phase !== 's'));
      const rowH = 18;
      // Stoffproben (Feststoffe) als kleine Fotos über dem Namen; nur bei den Edukten mit Foto und genug Spaltenbreite
      const photoOf = (id: string) => (SUBSTANCE_PHOTOS[id] ? ctx.images.get(SUBSTANCE_PHOTOS[id]!) : null);
      const withPhotos = cols.some((id) => photoOf(id)) && (r0.w - 24) / (cols.length + 1) >= 56;
      const PH = 34;
      const headH = withPhotos ? 46 + PH + 4 : 46;
      const h = 30 + headH + keys.length * rowH + 10;
      const rect = { ...r0, h };
      drawCard(g, rect, t, t.series[0]);
      label(tx('Eigenschaften: vorher → nachher', 'Properties: before → after'), rect.x + 12, rect.y + 22, { color: t.text, weight: 700, size: 13 });
      // Namensspalte so breit wie das längste Merkmal, damit die Stoffspalten Platz haben
      g.save();
      g.font = `500 11.5px ${t.font}`;
      const longest = Math.max(...keys.map((k) => g.measureText(PROPERTY_NAMES[k][lang()]).width));
      g.restore();
      const nameW = Math.min(100, rect.w * 0.25, longest + 8);
      const colW = (rect.w - 24 - nameW) / cols.length;
      const x0 = rect.x + 12 + nameW;
      let y = rect.y + 30;
      // Kopf: „vorher“ über den Edukten, „nachher“ über den Produkten
      label(tx('vorher', 'before'), x0, y + 10, { size: 11, color: t.muted, weight: 500 });
      label(tx('nachher', 'after'), x0 + reac.length * colW, y + 10, { size: 11, color: t.series[2], weight: 600 });
      cols.forEach((id, i) => {
        const x = x0 + i * colW;
        const isProd = i >= reac.length;
        if (isProd && i === reac.length) {
          g.strokeStyle = withAlpha(t.muted, 0.5);
          g.beginPath();
          g.moveTo(x - 4, y);
          g.lineTo(x - 4, y + headH + keys.length * rowH);
          g.stroke();
        }
        const col = substanceColor(id, t);
        const photo = withPhotos && !isProd ? photoOf(id) : null;
        const py = photo ? PH + 4 : 0;
        if (photo) {
          const im = photo as unknown as { width: number; height: number };
          const sc = Math.min(PH / im.width, PH / im.height);
          const iw = im.width * sc;
          const ih = im.height * sc;
          g.drawImage(photo, x + 2 + (PH - iw) / 2, y + 16 + (PH - ih) / 2, iw, ih);
          if (t.dark) {
            g.fillStyle = withAlpha(t.bg, 0.3);
            g.fillRect(x + 2 + (PH - iw) / 2, y + 16 + (PH - ih) / 2, iw, ih);
          }
        }
        // Name, falls nötig auf zwei Zeilen getrennt; bei engen Spalten kleinerer Farbpunkt näher am Namen
        const parts = splitName(sub(id).name[lang()], colW - 16);
        g.save();
        g.font = `700 11px ${t.font}`;
        const tight = parts.some((part) => g.measureText(part).width > colW - 22);
        g.restore();
        const off = tight ? 10 : 15;
        if (sub(id).color !== 'none') {
          g.fillStyle = col;
          g.strokeStyle = withAlpha(t.text, 0.4);
          g.beginPath();
          g.arc(x + (tight ? 4 : 6), y + 23 + py, tight ? 4 : 5.5, 0, Math.PI * 2);
          g.fill();
          g.stroke();
        }
        parts.forEach((part, k) => label(part, x + off, y + 27 + py + k * 13, { size: 11, weight: 700, color: isProd ? t.series[2] : t.text }));
      });
      y += headH;
      for (const k of keys) {
        fitLabel(PROPERTY_NAMES[k][lang()], rect.x + 12, y + 13, nameW - 6, { size: 11.5, color: t.muted, weight: 500 });
        cols.forEach((id, i) => {
          const isProd = i >= reac.length;
          let txt = propertyText(id, k)[lang()];
          let color = t.text;
          let weight = 500;
          if (isProd && !shown) {
            txt = '?';
            color = t.muted;
          } else if (isProd && propertyText(reac[0]!, k).de !== propertyText(id, k).de) {
            // verglichen mit dem Hauptedukt (Metall bzw. zersetzter Stoff)
            color = t.series[2]!;
            weight = 700;
          }
          fitLabel(txt, x0 + i * colW, y + 13, colW - 6, { size: 11, color, weight, min: 7.5 });
        });
        y += rowH;
      }
      return rect.y + rect.h;
    }

    function observationLines(r: Reaction): Line[] {
      const t = th();
      const lines: Line[] = [];
      const pred = p.vh as 'offen' | 'weiter' | 'stopp';
      if (!started) {
        lines.push({ text: tx('Gemisch bei Raumtemperatur: Es passiert nichts.', 'Mixture at room temperature: nothing happens.'), color: t.muted });
        if (r.id === 'fes' || r.id === 'cus') lines.push({ text: tx('Die Stoffe liegen nur nebeneinander – ein Gemisch.', 'The substances are only next to each other – a mixture.'), color: t.muted });
        if (p.weg) {
          lines.push({
            text: pred === 'offen' ? tx('Wähle erst deine Vermutung, dann „Erhitzen“.', 'Choose your prediction first, then “Heat”.') : `${tx('Deine Vermutung', 'Your prediction')}: ${pred === 'weiter' ? tx('reagiert weiter', 'keeps reacting') : tx('hört auf', 'stops')}`,
            color: pred === 'offen' ? t.series[3] : t.text,
            bold: true,
          });
        }
      } else {
        lines.push({
          text: `${tx('Brenner', 'Burner')}: ${burnerOn ? tx('unter dem Glas', 'under the glass') : tx('weggenommen', 'taken away')} · ${num(run.T, 0)} °C · ${num(run.X * 100, 0)} % ${r.chemical ? tx('umgesetzt', 'converted') : tx('geschmolzen', 'melted')}`,
        });
        if (run.ignitedAt === null) lines.push({ text: tx('Wird erhitzt … noch keine Veränderung.', 'Heating … no change yet.'), color: t.muted });
        else if (r.chemical && run.rate > 0.03)
          lines.push({
            text:
              r.light === 'none'
                ? tx('Es reagiert: Die Farbe ändert sich, ein Gas entweicht.', 'It reacts: the colour changes, a gas escapes.')
                : r.light === 'flash'
                  ? tx('Es brennt mit grellem, weißem Licht.', 'It burns with a dazzling white light.')
                  : tx('Es reagiert und glüht.', 'It reacts and glows.'),
            color: t.series[3],
            bold: true,
          });
        if (outcome) {
          lines.push({ text: outcomeText(outcome), bold: true });
          if (p.weg && pred !== 'offen') {
            const ok = pred === outcome;
            lines.push({ text: ok ? tx('✓ Deine Vermutung stimmt.', '✓ Your prediction is right.') : tx('✗ Deine Vermutung stimmt nicht.', '✗ Your prediction is wrong.'), color: ok ? t.series[2] : t.series[1], bold: true });
          }
          lines.push({
            text: !r.chemical
              ? tx('Kein neuer Stoff: nur Schmelzen (umkehrbar).', 'No new substance: only melting (reversible).')
              : isExothermic(r)
                ? tx('→ exotherm: Die Reaktion gibt Wärme ab und stößt sich selbst weiter an.', '→ exothermic: the reaction gives off heat and keeps pushing itself on.')
                : tx('→ endotherm: Die Reaktion braucht dauernd Wärme von außen.', '→ endothermic: the reaction needs heat from outside all the time.'),
            color: t.series[0],
          });
        } else if (run.X >= 0.99 && r.chemical) {
          lines.push({ text: tx('Fertig: ein neuer Stoff mit neuen Eigenschaften.', 'Done: a new substance with new properties.'), color: t.series[2], bold: true });
        }
      }
      if (p.mg && r.holder === 'tube') {
        const pull = magnetPull(r, run.X);
        lines.push({
          text:
            pull > 0.5
              ? tx('Magnet: zieht die Eisenkörner an (Gemisch).', 'Magnet: attracts the iron grains (mixture).')
              : pull > 0.05
                ? tx('Magnet: zieht nur noch Reste von Eisen an.', 'Magnet: attracts only leftover iron.')
                : tx('Magnet: zieht nichts an.', 'Magnet: attracts nothing.'),
          color: t.series[4],
        });
      }
      if (!started) lines.push({ text: `⚠ ${r.safety[lang()]}`, color: t.muted });
      return lines;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Teilchen                                               */
    /* -------------------------------------------------------------- */

    function drawParticleView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = rx();
      const wide = wideOf(W, H);
      const scene = particleScene(r.id);
      const pg = pgView();
      const area: Rect = wide ? { x: 14, y: 14, w: W * 0.64 - 20, h: H - 28 } : { x: 10, y: 10, w: W - 20, h: H * 0.58 - 14 };
      // Kasten: gleicher Maßstab in x und y (Gitter bleiben quadratisch)
      const U = Math.min(area.w, (area.h - 64) / 0.9);
      const bw = U;
      const bh = U * 0.9;
      const bx = area.x + (area.w - bw) / 2;
      const by = area.y + 26;
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.05 : 0.03);
      g.strokeStyle = withAlpha(t.text, 0.25);
      roundRect(g, bx, by, bw, bh, 10);
      g.fill();
      g.stroke();
      g.restore();
      fitLabel(r.word[lang()], area.x + 4, area.y + 16, area.w - 8, { color: t.text, weight: 700, size: wide ? 13.5 : 12 });
      const rad = U * 0.034;
      const P = (x: number, y: number) => ({ x: bx + x * U, y: by + bh / 2 + (y - 0.5) * U });
      // Wackeln beim Erwärmen (bis 0,25) und in der Flüssigkeit
      const shake = (i: number) => {
        const amp = pg < 0.25 ? (pg / 0.25) * rad * 0.25 : r.chemical ? rad * 0.08 : rad * 0.2 * pg;
        return { dx: Math.sin(time * 9 + i * 1.7) * amp, dy: Math.cos(time * 8 + i * 2.3) * amp };
      };
      const pos = scene.atoms.map((a, i) => {
        const q = atomAt(a, pg);
        const s = shake(i);
        const pp = P(q.x, q.y);
        return { x: pp.x + s.dx, y: pp.y + s.dy };
      });
      const al = bondAlpha(pg);
      const bond = (pairs: [number, number][], alpha: number) => {
        if (alpha <= 0.02) return;
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.6 * alpha);
        g.lineWidth = Math.max(2, rad * 0.35);
        g.lineCap = 'round';
        for (const [a, b] of pairs) {
          g.beginPath();
          g.moveTo(pos[a]!.x, pos[a]!.y);
          g.lineTo(pos[b]!.x, pos[b]!.y);
          g.stroke();
        }
        g.restore();
      };
      bond(scene.bonds0, r.chemical ? al.before : 1);
      if (r.chemical) bond(scene.bonds1, al.after);
      const radOf = (el: string) => rad * (el === 'S' || el === 'Cu' || el === 'Ag' ? 1.05 : el === 'O' || el === 'C' ? 0.82 : 1);
      scene.atoms.forEach((a, i) => drawAtom(g, { symbol: a.el, x: pos[i]!.x, y: pos[i]!.y, scale: 1, radius: radOf(a.el), colors: colors(), theme: t, label: rad >= 8 }));
      // Beschriftungen
      const u = Math.max(0, Math.min(1, (pg - 0.25) / 0.6));
      const lab = (list: { x: number; y: number; text: { de: string; en: string } }[], alpha: number) => {
        if (alpha < 0.05) return;
        g.save();
        g.globalAlpha = alpha;
        for (const l of list) {
          const q = P(l.x, l.y);
          subText(g, l.text[lang()], q.x, q.y, { size: Math.max(10.5, Math.min(13, bw / 52)), family: t.font, color: t.text, align: 'center', weight: 600, halo: t.bg });
        }
        g.restore();
      };
      lab(scene.labels0, 1 - u);
      lab(scene.labels1, u);
      // Fortschrittsbalken
      const pbY = by + bh + 14;
      g.fillStyle = withAlpha(t.muted, 0.25);
      roundRect(g, bx, pbY, bw, 6, 3);
      g.fill();
      g.fillStyle = t.series[0]!;
      roundRect(g, bx, pbY, bw * pg, 6, 3);
      g.fill();
      label(pg < 0.25 ? tx('Erwärmen: Teilchen schwingen stärker', 'Heating: particles vibrate more') : pg < 0.85 ? (r.chemical ? tx('Bindungen lösen sich, Atome ordnen sich neu', 'Bonds break, atoms are rearranged') : tx('Ringe lösen sich aus der Ordnung', 'Rings leave their ordered places')) : tx('Produkte', 'Products'), bx, pbY + 22, { size: 11.5 });
      // Zähler
      const counts = countAtoms(scene);
      const info: Rect = wide ? { x: W * 0.64 + 6, y: 12, w: W * 0.36 - 18, h: H - 24 } : { x: 10, y: H * 0.58 + 6, w: W - 20, h: H * 0.42 - 14 };
      const lines: Line[] = Object.entries(counts).map(([el, n]) => ({ text: `${el}: ${n} ${tx('vorher', 'before')} → ${n} ${tx('nachher', 'after')}`, swatch: atomColor(colors(), el) }));
      lines.push({ text: '' });
      lines.push({ text: r.chemical ? tx('Neue Anordnung = neuer Stoff mit neuen Eigenschaften.', 'New arrangement = new substance with new properties.') : tx('Gleiche Teilchen (S₈-Ringe), nur ungeordnet: kein neuer Stoff.', 'Same particles (S₈ rings), only disordered: no new substance.'), bold: true });
      lines.push({ text: tx('Keine Atome verschwinden, keine kommen hinzu.', 'No atoms disappear, none are added.') });
      if (r.gas) lines.push({ text: tx(`Das Gas ${sub(r.gas).formula} entweicht – die Atome sind trotzdem noch da.`, `The gas ${sub(r.gas).formula} escapes – its atoms still exist.`), color: t.muted });
      if (r.chemical) lines.push({ text: `${tx('Formelgleichung', 'Equation')}: ${r.formula}`, color: t.muted });
      card(info, tx('Atome zählen', 'Counting atoms'), lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Energie                                                */
    /* -------------------------------------------------------------- */

    /** Kugel-Lage (Reaktionskoordinate s) beim Film-Fortschritt u */
    function ballS(u: number, r: Reaction, push: number): number {
      const st = energyStages(r);
      const ok = pushSucceeds(r, push);
      if (ok) return Math.max(0, Math.min(1, u * 1.05));
      // höchster erreichbarer Punkt auf der linken Flanke
      let lo = 0;
      let hi = 0.5;
      for (let i = 0; i < 30; i++) {
        const mid = (lo + hi) / 2;
        if (profileEnergy(st, mid) < push) lo = mid;
        else hi = mid;
      }
      return lo * Math.sin(Math.PI * Math.min(1, u));
    }

    function drawEnergyView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const r = rx();
      const wide = wideOf(W, H);
      const st = energyStages(r);
      const push = p.e;
      const area: Rect = wide ? { x: 10, y: 10, w: W * 0.62 - 14, h: H - 20 } : { x: 8, y: 8, w: W - 16, h: H * 0.6 - 10 };
      const left = area.x + 54;
      const right = area.x + area.w - 70;
      const top = area.y + 34;
      const bottom = area.y + area.h - 40;
      const eMax = Math.max(r.ea, push, 0, r.dHmol) + 30;
      const eMin = Math.min(0, r.dHmol) - 40;
      const X = (s: number) => left + s * (right - left);
      const Y = (e: number) => bottom - ((e - eMin) / (eMax - eMin)) * (bottom - top);
      label(r.word[lang()], area.x + 4, area.y + 16, { color: t.text, weight: 700, size: wide ? 13.5 : 12 });
      // Achsen
      g.save();
      g.strokeStyle = t.axis;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(left - 20, bottom + 10);
      g.lineTo(left - 20, top - 6);
      g.moveTo(left - 20, bottom + 10);
      g.lineTo(right + 40, bottom + 10);
      g.stroke();
      drawArrowHead(g, left - 20, top - 12, -Math.PI / 2, 9, t.axis);
      drawArrowHead(g, right + 46, bottom + 10, 0, 9, t.axis);
      g.restore();
      g.save();
      g.translate(left - 32, (top + bottom) / 2);
      g.rotate(-Math.PI / 2);
      label(tx('Energie', 'Energy'), 0, 0, { align: 'center', size: 11.5 });
      g.restore();
      label(tx('Reaktionsverlauf', 'Course of the reaction'), right + 40, bottom + 28, { align: 'right', size: 11.5 });
      // Kurve
      g.save();
      g.strokeStyle = t.series[0]!;
      g.lineWidth = 3;
      g.beginPath();
      for (let i = 0; i <= 160; i++) {
        const s = i / 160;
        const x = X(s);
        const y = Y(profileEnergy(st, s));
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.stroke();
      g.restore();
      // Niveaus beschriften
      label(names(r.reactants), X(0.02), Y(0) + 18, { size: 11.5, color: t.text });
      label(names(r.products.filter((id) => sub(id).phase !== 'g' || r.products.length === 1)), X(0.98), Y(r.dHmol) + (r.dHmol <= 0 ? 18 : -8), { size: 11.5, color: t.text, align: 'right' });
      // Anstoß-Linie
      g.save();
      g.setLineDash([6, 5]);
      g.strokeStyle = t.series[3]!;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(0), Y(push));
      g.lineTo(X(0.5), Y(push));
      g.stroke();
      g.restore();
      // Rand in Hintergrundfarbe: die Energiekurve kreuzt die Beschriftung bei schmaler Bühne
      subText(g, `${tx('Anstoß', 'push')} ${push} kJ/mol`, X(0.01), Y(push) - 6, { size: 11, family: t.font, color: t.series[3]!, weight: 700, align: 'left', halo: t.bg });
      // E_A-Pfeil
      if (r.chemical) {
        const ax = X(0.5) + 16;
        g.save();
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 1.6;
        g.beginPath();
        g.moveTo(ax, Y(0));
        g.lineTo(ax, Y(r.ea) + 4);
        g.stroke();
        drawArrowHead(g, ax, Y(r.ea), -Math.PI / 2, 8, t.series[1]);
        g.setLineDash([3, 4]);
        g.strokeStyle = withAlpha(t.muted, 0.7);
        g.beginPath();
        g.moveTo(X(0), Y(0));
        g.lineTo(ax + 6, Y(0));
        g.stroke();
        g.restore();
        subText(g, `E_A = ${r.ea} kJ/mol`, ax + 8, Y(r.ea) + 6, { size: 12, family: t.font, color: t.series[1]!, align: 'left', weight: 700, halo: t.bg });
      }
      // Δ_rH-Pfeil rechts
      {
        const hx = X(1) + 26;
        g.save();
        g.strokeStyle = t.series[2]!;
        g.lineWidth = 1.6;
        g.setLineDash([3, 4]);
        g.beginPath();
        g.moveTo(X(0.5), Y(0));
        g.lineTo(hx + 6, Y(0));
        g.stroke();
        g.setLineDash([]);
        g.beginPath();
        g.moveTo(hx, Y(0));
        g.lineTo(hx, Y(r.dHmol) + (r.dHmol < 0 ? -4 : 4));
        g.stroke();
        if (Math.abs(Y(r.dHmol) - Y(0)) > 6) drawArrowHead(g, hx, Y(r.dHmol), r.dHmol < 0 ? Math.PI / 2 : -Math.PI / 2, 8, t.series[2]);
        g.restore();
        const dh = `Δ_rH = ${r.dHmol > 0 ? '+' : '−'}${num(Math.abs(r.dHmol), Math.abs(r.dHmol) < 10 ? 1 : 0)}`;
        subText(g, dh, hx - 4, Math.abs(Y(r.dHmol) - Y(0)) < 34 ? Math.max(Y(0), Y(r.dHmol)) + 16 : (Y(0) + Y(r.dHmol)) / 2, { size: 11.5, family: t.font, color: t.series[2]!, align: 'right', weight: 700, halo: t.bg });
      }
      // Kugel
      const ok = pushSucceeds(r, push);
      const u = pushT;
      const s = pushDone || pushRunning ? ballS(u, r, push) : 0;
      const e = profileEnergy(st, s);
      const br = Math.max(8, Math.min(14, area.w / 50));
      const bxp = X(s);
      const byp = Y(e) - br - 1.5;
      g.save();
      const bg = g.createRadialGradient(bxp - br * 0.35, byp - br * 0.35, br * 0.1, bxp, byp, br);
      bg.addColorStop(0, mixColor(t.series[4]!, '#ffffff', 0.6));
      bg.addColorStop(1, t.series[4]!);
      g.fillStyle = bg;
      g.beginPath();
      g.arc(bxp, byp, br, 0, Math.PI * 2);
      g.fill();
      g.restore();
      // Energie wird frei (exotherm) nach dem Überqueren
      if (ok && r.chemical && isExothermic(r) && (pushDone || pushRunning) && s > 0.75) {
        const k = Math.min(1, (s - 0.75) / 0.25);
        g.save();
        g.strokeStyle = withAlpha(t.series[3]!, 0.8 * k);
        g.lineWidth = 2;
        for (let i = 0; i < 6; i++) {
          const a = -Math.PI / 2 + (i - 2.5) * 0.35;
          g.beginPath();
          g.moveTo(bxp + Math.cos(a) * br * 1.6, byp + Math.sin(a) * br * 1.6);
          g.lineTo(bxp + Math.cos(a) * br * (1.6 + 1.6 * k), byp + Math.sin(a) * br * (1.6 + 1.6 * k));
          g.stroke();
        }
        g.restore();
      }
      // Erklärung
      const info: Rect = wide ? { x: W * 0.62 + 6, y: 12, w: W * 0.38 - 18, h: H - 24 } : { x: 10, y: H * 0.6 + 4, w: W - 20, h: H * 0.4 - 12 };
      const lines: Line[] = [];
      if (!r.chemical) {
        lines.push({ text: tx('Schmelzen hat keinen Berg: Es werden keine Bindungen in den S₈-Ringen gelöst.', 'Melting has no hill: no bonds inside the S₈ rings are broken.') });
        lines.push({ text: tx('Es wird nur wenig Wärme aufgenommen (Schmelzwärme).', 'Only a little heat is taken in (heat of fusion).') });
      } else {
        lines.push({ text: `E_A = ${r.ea} kJ/mol (${tx('Modellwert', 'model value')})`, color: t.series[1] });
        lines.push({ text: `Δ_rH = ${r.dHmol > 0 ? '+' : '−'}${Math.abs(r.dHmol)} kJ/mol · ${isExothermic(r) ? tx('exotherm', 'exothermic') : tx('endotherm', 'endothermic')}`, color: t.series[2] });
        lines.push({ text: '' });
        if (pushDone || pushRunning) {
          lines.push({
            text: ok
              ? tx(`Anstoß ${push} ≥ E_A: Die Kugel kommt über den Berg – die Reaktion startet.`, `Push ${push} ≥ E_A: the ball gets over the hill – the reaction starts.`)
              : tx(`Anstoß ${push} < E_A: Die Kugel rollt zurück – keine Reaktion.`, `Push ${push} < E_A: the ball rolls back – no reaction.`),
            color: ok ? t.series[2] : t.series[1],
            bold: true,
          });
        } else lines.push({ text: tx('Tippe auf „Anstoßen“.', 'Tap “Push”.'), color: t.muted });
        lines.push({
          text: isExothermic(r)
            ? tx('Exotherm: Die Produkte liegen tiefer. Die frei werdende Energie stößt die nächsten Teilchen an – die Reaktion läuft von selbst weiter.', 'Exothermic: the products lie lower. The energy released pushes the next particles – the reaction keeps going by itself.')
            : tx('Endotherm: Die Produkte liegen höher. Die Energie muss dauernd zugeführt werden.', 'Endothermic: the products lie higher. Energy has to be supplied all the time.'),
        });
        lines.push({ text: `${tx('Rückreaktion', 'Reverse reaction')}: E_A = ${reverseEa(r.ea, r.dHmol)} kJ/mol`, color: t.muted });
      }
      card(info, tx('Energie und Anstoß', 'Energy and push'), lines);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Einordnen                                              */
    /* -------------------------------------------------------------- */

    function drawSortView(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const wide = wideOf(W, H);
      const cols = wide ? 4 : 3;
      const rows = Math.ceil(PROCESSES.length / cols);
      const grid: Rect = wide ? { x: 10, y: 10, w: W * 0.56 - 14, h: H - 20 } : { x: 8, y: 8, w: W - 16, h: H * 0.44 - 12 };
      const cw = grid.w / cols;
      const ch = grid.h / rows;
      sortHits = [];
      const sel = Math.max(1, Math.min(12, Math.round(p.pr))) - 1;
      PROCESSES.forEach((pr, i) => {
        const cx = grid.x + (i % cols) * cw;
        const cy = grid.y + Math.floor(i / cols) * ch;
        const rect: Rect = { x: cx + 3, y: cy + 3, w: cw - 6, h: ch - 6 };
        const done = sorted.get(i);
        const right = done ? (done === 'chem') === pr.chemical : null;
        g.save();
        g.fillStyle = i === sel ? withAlpha(t.series[0]!, 0.12) : withAlpha(t.text, t.dark ? 0.05 : 0.03);
        g.strokeStyle = i === sel ? t.series[0]! : right === true ? t.series[2]! : right === false ? t.series[1]! : withAlpha(t.text, 0.2);
        g.lineWidth = i === sel ? 2.5 : 1.5;
        roundRect(g, rect.x, rect.y, rect.w, rect.h, 8);
        g.fill();
        g.stroke();
        g.restore();
        // Name vollständig (bis drei Zeilen); das Symbol wird dafür kleiner
        const fs = Math.max(11, Math.min(12, rect.w / 12));
        g.save();
        g.font = `600 ${fs}px ${t.font}`;
        const ls = splitLines(pr.name[lang()], rect.w - 8, g.font).slice(0, 3);
        g.restore();
        const iconS = Math.max(14, Math.min(rect.h * 0.55, rect.w * 0.55, rect.h - 18 - (ls.length - 1) * (fs + 2)));
        drawProcessIcon(g, pr.id, rect.x + rect.w / 2, rect.y + 6 + iconS / 2, iconS, t, done !== undefined, ctx.images.get(pr.id));
        g.save();
        g.font = `600 ${fs}px ${t.font}`;
        g.fillStyle = t.text;
        g.textAlign = 'center';
        ls.forEach((l, k) => g.fillText(l, rect.x + rect.w / 2, rect.y + iconS + 14 + k * (fs + 2)));
        g.restore();
        if (right !== null) label(right ? '✓' : '✗', rect.x + rect.w - 8, rect.y + 16, { align: 'right', color: right ? t.series[2] : t.series[1], weight: 800, size: 14 });
        sortHits.push({ id: `pr:${i + 1}`, rect, label: pr.name[lang()] });
      });
      // Detail
      const pr = PROCESSES[sel]!;
      const det: Rect = wide ? { x: W * 0.56 + 6, y: 10, w: W * 0.44 - 16, h: H - 20 } : { x: 8, y: H * 0.44 + 4, w: W - 16, h: H * 0.56 - 12 };
      drawCard(g, det, t, t.series[0]);
      fitLabel(pr.name[lang()], det.x + 12, det.y + 22, det.w - 80, { color: t.text, weight: 700, size: 13.5 });
      const ans = p.ans as 'offen' | 'chem' | 'phys';
      const is = Math.min(det.w * 0.2, wide ? 64 : 46);
      drawProcessIcon(g, pr.id, det.x + 12 + is / 2, det.y + 34 + is / 2, is, t, false);
      label('→', det.x + 24 + is, det.y + 38 + is / 2, { size: 18, color: t.muted });
      drawProcessIcon(g, pr.id, det.x + 46 + is * 1.5, det.y + 34 + is / 2, is, t, true);
      let y = det.y + 46 + is;
      // Knöpfe
      const bw = (det.w - 36) / 2;
      const bhh = 34;
      const btn = (id: 'chem' | 'phys', x: number, text: string) => {
        const active = ans === id;
        g.save();
        g.fillStyle = active ? t.series[0]! : withAlpha(t.series[0]!, 0.1);
        g.strokeStyle = t.series[0]!;
        g.lineWidth = 1.5;
        roundRect(g, x, y, bw, bhh, 8);
        g.fill();
        g.stroke();
        g.restore();
        const style = { size: 12, family: t.font, color: active ? (t.dark ? t.bg : '#ffffff') : t.text, align: 'center' as const, weight: 700 };
        const mw = measureSubText(g, text, style);
        // zu breit: zweizeilig („chemische“ / „Reaktion“) statt zu kleiner Schrift
        if (mw > bw - 10 && text.includes(' ')) {
          const cut = text.indexOf(' ');
          style.size = 11;
          subText(g, text.slice(0, cut), x + bw / 2, y + bhh / 2 - 7, style);
          subText(g, text.slice(cut + 1), x + bw / 2, y + bhh / 2 + 7, style);
        } else subText(g, text, x + bw / 2, y + bhh / 2, style);
        sortHits.push({ id: `ans:${id}`, rect: { x, y, w: bw, h: bhh }, label: text });
      };
      btn('chem', det.x + 12, tx('chemische Reaktion', 'chemical reaction'));
      btn('phys', det.x + 24 + bw, tx('keine Reaktion', 'no reaction'));
      y += bhh + 10;
      g.save();
      g.font = `500 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textBaseline = 'top';
      const maxW = det.w - 24;
      if (ans === 'offen') {
        g.fillStyle = t.muted;
        y = wrapText(tx('Entscheide zuerst. Frag dich: Entsteht ein neuer Stoff mit neuen Eigenschaften?', 'Decide first. Ask yourself: does a new substance with new properties form?'), det.x + 12, y, maxW, 16);
      } else {
        const ok = (ans === 'chem') === pr.chemical;
        g.font = `800 14px ${t.font}`;
        g.fillStyle = ok ? t.series[2]! : t.series[1]!;
        y = wrapText(ok ? tx('Richtig!', 'Correct!') : tx('Nicht ganz.', 'Not quite.'), det.x + 12, y, maxW, 18) + 2;
        g.font = `500 12px ${t.font}`;
        g.fillStyle = t.text;
        y = wrapText(`${tx('Danach', 'Afterwards')}: ${pr.after[lang()]}`, det.x + 12, y, maxW, 16);
        y = wrapText(`${tx('Energie', 'Energy')}: ${pr.energy[lang()]}`, det.x + 12, y, maxW, 16);
        g.font = `700 12px ${t.font}`;
        y = wrapText(`${pr.chemical ? tx('Chemische Reaktion', 'Chemical reaction') : tx('Keine Reaktion', 'No reaction')}: `, det.x + 12, y + 2, maxW, 16);
        g.font = `500 12px ${t.font}`;
        y = wrapText(pr.why[lang()], det.x + 12, y, maxW, 16);
      }
      g.restore();
      const right = [...sorted.entries()].filter(([i, a]) => (a === 'chem') === PROCESSES[i]!.chemical).length;
      label(`✓ ${right} / ${PROCESSES.length}`, det.x + det.w - 12, det.y + 22, { size: 11.5, align: 'right', color: t.series[2] });
    }

    const pickSort = (id: string) => {
      const [kind, val] = id.split(':') as [string, string];
      if (kind === 'pr') ctx.set({ pr: Number(val), ans: sorted.get(Number(val) - 1) ?? 'offen' });
      else ctx.set({ ans: val as 'chem' | 'phys' });
    };
    new TapTarget(surface, {
      hit: (x, y) => {
        if (mode() !== 'einordnen') return null;
        for (const h of sortHits) if (x >= h.rect.x && x <= h.rect.x + h.rect.w && y >= h.rect.y && y <= h.rect.y + h.rect.h) return h.id;
        return null;
      },
      onTap: pickSort,
    });
    const keyTargets = () => {
      const list: KeyTarget[] = mode() === 'einordnen' ? sortHits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => pickSort(h.id) })) : [];
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: ReactionTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      const lvl = task.level === 1 ? tx('Grundniveau', 'Basic level') : tx('erhöhtes Niveau', 'Advanced level');
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${lvl}${task.predict ? tx(' · erst vermuten', ' · predict first') : ''}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 17;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()].replace(/_/g, ''), pad, y, maxW, fs * 1.35) + 4;
      if (task.choices) {
        g.font = `600 ${fs - 2}px ${t.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = t.series[4]!;
          y = wrapText(`(${i + 1})  ${c[lang()]}`, pad + 10, y, maxW - 10, (fs - 2) * 1.4);
        });
        y += 4;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.muted;
      const ans = p.qa.trim();
      y =
        wrapText(
          ans
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit ? ` ${task.unit}` : ''}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx('Gib deine Antwort unten ein und tippe auf „Prüfen“.', 'Enter your answer below and tap “Check”.'),
          pad,
          y,
          maxW,
          (narrow ? 13 : 15) * 1.35,
        ) + 6;
      if (badInput) {
        g.fillStyle = t.series[1]!;
        g.fillText(tx('Bitte eine Zahl eingeben.', 'Please enter a number.'), pad, y);
        y += 24;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 19 : 23}px ${t.font}`;
        g.fillStyle = verdict ? t.series[2]! : t.series[1]!;
        y = wrapText(verdict ? tx('Richtig!', 'Correct!') : tx('Noch nicht. Versuch es noch einmal.', 'Not yet. Try again.'), pad, y, maxW, narrow ? 24 : 30) + 4;
        if (verdict || tries >= 2) {
          g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
          g.fillStyle = t.text;
          g.fillText(`${tx('Lösung', 'Solution')}:`, pad, y);
          y += 20;
          g.font = `500 ${narrow ? 13 : 14}px ${t.font}`;
          wrapText(task.solution[lang()].replace(/_/g, ''), pad, y, maxW, (narrow ? 13 : 14) * 1.4);
        }
      }
      const n = Math.min(10, score.all);
      const sx = W / 2 - 90;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * 20, H - 20, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[1]!) : withAlpha(t.muted, 0.25);
        g.fill();
      }
    }

    function runCheck(): void {
      const r = checkTask(task, p.qa);
      if (r === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = r;
      tries += 1;
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1 };
      ctx.announce(r ? tx('Richtig!', 'Correct!') : tx('Noch nicht richtig.', 'Not right yet.'));
    }

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      const m = mode();
      const r = rx();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['T', 'X', 'obs', 'kind', 'atoms', 'ea', 'dh', 'res', 'sorted', 'score']) show(k, null);
      const kindText = !r.chemical ? tx('keine Reaktion (Schmelzen)', 'no reaction (melting)') : isExothermic(r) ? tx('exotherm', 'exothermic') : tx('endotherm', 'endothermic');
      if (m === 'versuch') {
        show('T', `${num(run.T, 0)} °C`);
        show('X', `${num(run.X * 100, 0)} %`);
        show(
          'obs',
          !started
            ? tx('noch nicht erhitzt', 'not heated yet')
            : outcome
              ? outcome === 'weiter'
                ? tx('reagiert ohne Brenner weiter', 'keeps reacting without burner')
                : tx('hört ohne Brenner auf', 'stops without burner')
              : run.ignitedAt === null
                ? tx('wird erhitzt', 'heating')
                : tx('reagiert', 'reacting'),
        );
        show('kind', kindText);
      } else if (m === 'teilchen') {
        const c = countAtoms(particleScene(r.id));
        show(
          'atoms',
          Object.entries(c)
            .map(([el, n]) => `${n} ${el}`)
            .join(', '),
        );
      } else if (m === 'energie') {
        if (r.chemical) show('ea', `${r.ea} kJ/mol`);
        show('dh', `${r.dHmol > 0 ? '+' : '−'}${num(Math.abs(r.dHmol), Math.abs(r.dHmol) < 10 ? 1 : 0)} kJ/mol (${kindText})`);
        if (pushDone || pushRunning) show('res', pushSucceeds(r, p.e) ? tx('über den Berg: Reaktion startet', 'over the hill: reaction starts') : tx('rollt zurück: keine Reaktion', 'rolls back: no reaction'));
      } else if (m === 'einordnen') {
        const right = [...sorted.entries()].filter(([i, a]) => (a === 'chem') === PROCESSES[i]!.chemical).length;
        show('sorted', `${right} / ${PROCESSES.length}`);
      } else if (m === 'ueben') show('score', `${score.right} / ${score.all}`);
    }

    function startHeating(): void {
      if (run.X >= 0.99 || outcome) resetExperiment();
      started = true;
      burnerOn = true;
      expRunning = true;
      if (prefersReducedMotion()) {
        // ohne Animation: gleich bis zum Ende rechnen
        burnerPos = 0;
        for (let i = 0; i < 1200 && (burnerOn || run.rate > 1e-4 || outcome === null); i++) {
          stepExperiment(0.05);
          if (!p.weg && run.X >= 0.99) break;
          if (run.t > 60) break;
        }
        expRunning = false;
      } else ctx.clock.play();
    }

    return {
      update(changed, source) {
        const fresh = source === 'init' || source === 'replace';
        if (fresh || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        if (fresh || changed.has('r') || changed.has('mode')) {
          resetExperiment();
          partRunning = false;
          pushRunning = false;
          pushDone = false;
          pushT = 1;
        }
        if (changed.has('pg') && source === 'input') partRunning = false;
        if (changed.has('e')) {
          pushRunning = false;
          pushDone = false;
        }
        if (changed.has('ans') && mode() === 'einordnen') {
          const i = Math.max(1, Math.min(12, Math.round(p.pr))) - 1;
          if (p.ans === 'chem' || p.ans === 'phys') {
            sorted.set(i, p.ans);
            const ok = (p.ans === 'chem') === PROCESSES[i]!.chemical;
            ctx.announce(ok ? tx('Richtig!', 'Correct!') : tx('Nicht ganz.', 'Not quite.'));
          }
        }
        if (changed.has('pr') && source === 'input' && !changed.has('ans')) {
          const i = Math.max(1, Math.min(12, Math.round(p.pr))) - 1;
          ctx.set({ ans: sorted.get(i) ?? 'offen' });
        }
        const m = mode();
        const key = { versuch: 'canvasExp', teilchen: 'canvasParticles', energie: 'canvasEnergy', einordnen: 'canvasSort', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'heat') startHeating();
        else if (id === 'burner') {
          if (!started) startHeating();
          else {
            burnerOn = !burnerOn;
            if (!burnerOn && removedAt === null) removedAt = run.t;
            if (burnerOn) outcome = null;
            autoRemoved = true;
            expRunning = true;
            ctx.clock.play();
          }
        } else if (id === 'reset') resetExperiment();
        else if (id === 'play') {
          if (prefersReducedMotion()) ctx.set({ pg: 1 });
          else {
            partRunning = true;
            partT = 0;
            ctx.set({ pg: 0 });
            ctx.clock.play();
          }
        } else if (id === 'push') {
          pushDone = true;
          if (prefersReducedMotion()) pushT = 1;
          else {
            pushT = 0;
            pushRunning = true;
            ctx.clock.play();
          }
        } else if (id === 'nextpr') {
          const n = p.pr >= 12 ? 1 : p.pr + 1;
          ctx.set({ pr: n, ans: sorted.get(n - 1) ?? 'offen' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        time += d;
        const m = mode();
        if (m === 'versuch') {
          // Brenner fährt hin bzw. weg
          const target = burnerOn ? 0 : 1;
          burnerPos += Math.sign(target - burnerPos) * Math.min(Math.abs(target - burnerPos), d * 2.2);
          if (expRunning) {
            const quiet = !burnerOn && run.rate < 1e-3 && (outcome !== null || removedAt === null);
            stepExperiment(quiet ? d * COOL_SPEED : d);
            if (!expActive()) expRunning = false;
          }
          updateReadouts();
          // Flamme flackert immer (Brenner brennt) – bei reduzierter Bewegung anhalten
          if (prefersReducedMotion() && !expRunning) ctx.clock.pause();
        } else if (m === 'teilchen') {
          if (partRunning) {
            partT = Math.min(1, partT + d / PARTICLE_T);
            // Regler nur auf dem Raster mitführen; am Ende genau 1
            const grid = Math.floor(partT * 20 + 1e-9) / 20;
            if (partT >= 1) {
              partRunning = false;
              ctx.set({ pg: 1 });
            } else if (grid !== p.pg) ctx.set({ pg: grid });
          } else if (prefersReducedMotion()) ctx.clock.pause();
        } else if (m === 'energie') {
          if (pushRunning) {
            pushT = Math.min(1, pushT + d / PUSH_T);
            if (pushT >= 1) {
              pushRunning = false;
              updateReadouts();
            }
          } else ctx.clock.pause();
        } else ctx.clock.pause();
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'versuch') drawExperimentView(W, H);
        else if (m === 'teilchen') drawParticleView(W, H);
        else if (m === 'energie') drawEnergyView(W, H);
        else if (m === 'einordnen') drawSortView(W, H);
        else drawQuiz(W, H);
        if (m !== 'einordnen') sortHits = [];
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
