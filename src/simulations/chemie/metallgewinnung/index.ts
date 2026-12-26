import { defineSimulation, drawCard, drawPhotoRow, drawPhotoTile, measureSubText, roundRect, subText, Surface, TaskSheet, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { drawIon, drawSphere, drawSphereShadow, type ChemTheme } from '../../../sim-core/chem';
import { AL_ION_R, arrow, atomPalette, drawAlCell, O_ION_R, drawBlastFurnace, drawConverter, drawKiln, glowColor } from './draw';
import {
  AGENT_IDS,
  AGENTS,
  AL2O3_MELT,
  AL_CHAIN,
  alCell,
  alSpecificIdeal,
  ANODE_REAL,
  BLOW_MAX,
  blowTimeFor,
  boudouardT,
  checkTask,
  CRYOLITE_BATH,
  energySaving,
  furnaceBalance,
  furnaceT,
  ironHydrogen,
  isSteel,
  ledHours,
  makeTask,
  meltAt,
  METAL_IDS,
  minTemperatureC,
  oxideG,
  OXIDE_IDS,
  OXIDES,
  oxygenNeeded,
  PIG_COMPOSITION,
  RECYCLE,
  recycleMix,
  reduction,
  STEEL_IDS,
  STEELS,
  timeline,
  toC,
  toK,
  yearText,
  agentG,
  ZONE_IDS,
  ZONES,
  type AgentId,
  type MetalId,
  type OxideId,
  type SteelId,
  type Task,
  type ZoneId,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'reduktion' | 'hochofen' | 'stahl' | 'aluminium' | 'recycling' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string; size?: number };
type Hit = { id: string; rect: Rect; label: string };

const ANIMATED: Mode[] = ['reduktion', 'hochofen', 'stahl', 'aluminium'];

/** Dauer der Reaktion im Tiegel (s) */
const REACT_TIME = 3.2;
/** Simulierte Blasminuten je Sekunde */
const BLOW_SPEED = 1.2;

/** Fotos im Recycling-Kreislauf je Metall: Erz, Metall, Produkt, Schrott (Kupfererz wird gezeichnet). */
const REC_PHOTOS: Record<MetalId, [string, string, string, string]> = {
  fe: ['erz', 'metall-fe', 'dose-fe', 'schrott-fe'],
  al: ['bauxit', 'aluminium', 'dose-al', 'schrott-al'],
  cu: ['erz-cu', 'metall-cu', 'kabel', 'schrott-cu'],
};

export default defineSimulation({
  id: 'metallgewinnung',
  images: {
    erz: 'eisenerz.webp',
    koks: 'koks.webp',
    kalkstein: 'kalkstein.webp',
    bauxit: 'bauxit.webp',
    tonerde: 'aluminiumoxid.webp',
    aluminium: 'probe-aluminium.webp',
    'dose-fe': 'konservendose.webp',
    'dose-al': 'getraenkedose.webp',
    kabel: 'kupferdraht.webp',
    'metall-fe': 'stahlblech.webp',
    'metall-cu': 'kupferblech.webp',
    'schrott-fe': 'schrottplatz.webp',
    'schrott-al': 'alu-schrott.webp',
    'schrott-cu': 'kupferspule.webp',
  },
  animated: true,
  animatedIf: (v) => ANIMATED.includes(v.mode as Mode),
  layout: { aspect: 1.55, aspectNarrow: 0.6 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'reduktion', label: L('Reduktionsmittel', 'Reducing agents') },
        { value: 'hochofen', label: L('Hochofen', 'Blast furnace') },
        { value: 'stahl', label: L('Stahl', 'Steel') },
        { value: 'aluminium', label: L('Aluminium', 'Aluminium') },
        { value: 'recycling', label: L('Recycling', 'Recycling') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'reduktion',
    },
    {
      key: 'ox',
      type: 'choice',
      label: L('Metalloxid', 'Metal oxide'),
      options: OXIDE_IDS.map((id) => ({ value: id, label: L(`${OXIDES[id].name.de} (${plain(OXIDES[id].formula)})`, `${OXIDES[id].name.en} (${plain(OXIDES[id].formula)})`) })),
      default: 'cuo',
      visibleIf: (v) => v.mode === 'reduktion',
    },
    {
      key: 'rm',
      type: 'choice',
      label: L('Reduktionsmittel', 'Reducing agent'),
      options: AGENT_IDS.map((id) => ({ value: id, label: AGENTS[id].name })),
      default: 'c',
      visibleIf: (v) => v.mode === 'reduktion',
    },
    { key: 'temp', type: 'number', label: L('Temperatur', 'Temperature'), unit: '°C', min: 200, max: 2400, step: 10, default: 600, visibleIf: (v) => v.mode === 'reduktion' },
    {
      key: 'zone',
      type: 'choice',
      label: L('Zone', 'Zone'),
      options: ZONE_IDS.map((id) => ({ value: id, label: ZONES[id].name })),
      default: 'reduktion',
      visibleIf: (v) => v.mode === 'hochofen',
    },
    { key: 'tag', type: 'number', label: L('Roheisen je Tag', 'Pig iron per day'), unit: 't', min: 1000, max: 12000, step: 500, default: 10000, visibleIf: (v) => v.mode === 'hochofen' },
    { key: 'bz', type: 'number', label: L('Blaszeit', 'Blowing time'), unit: 'min', min: 0, max: BLOW_MAX, step: 0.5, default: 0, visibleIf: (v) => v.mode === 'stahl' },
    {
      key: 'st',
      type: 'choice',
      label: L('Ziel-Stahlsorte', 'Target steel grade'),
      options: STEEL_IDS.map((id) => ({ value: id, label: STEELS[id].name })),
      default: 'bau',
      visibleIf: (v) => v.mode === 'stahl',
    },
    { key: 'ms', type: 'number', label: L('Masse der Schmelze', 'Mass of the melt'), unit: 't', min: 50, max: 400, step: 10, default: 300, visibleIf: (v) => v.mode === 'stahl' },
    { key: 'ia', type: 'number', label: L('Stromstärke', 'Current'), unit: 'kA', min: 50, max: 600, step: 10, default: 300, visibleIf: (v) => v.mode === 'aluminium' },
    { key: 'zt', type: 'number', label: L('Zeit', 'Time'), unit: 'h', min: 1, max: 72, step: 1, default: 24, visibleIf: (v) => v.mode === 'aluminium' },
    { key: 'eta', type: 'number', label: L('Stromausbeute', 'Current efficiency'), unit: '%', min: 80, max: 100, step: 1, default: 95, visibleIf: (v) => v.mode === 'aluminium' },
    { key: 'ion', type: 'boolean', label: L('Ionen zeigen', 'Show ions'), default: true, visibleIf: (v) => v.mode === 'aluminium' },
    {
      key: 'met',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: METAL_IDS.map((id) => ({ value: id, label: RECYCLE[id].name })),
      default: 'al',
      visibleIf: (v) => v.mode === 'recycling',
    },
    { key: 'quote', type: 'number', label: L('Anteil aus Schrott', 'Share from scrap'), unit: '%', min: 0, max: 100, step: 5, default: 0, visibleIf: (v) => v.mode === 'recycling' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'heat', label: L('Erhitzen', 'Heat'), primary: true, visibleIf: (v) => v.mode === 'reduktion' },
    { id: 'blow', label: L('Blasen starten / anhalten', 'Start / stop blowing'), primary: true, visibleIf: (v) => v.mode === 'stahl' },
    { id: 'blowreset', label: L('Neue Schmelze', 'New melt'), visibleIf: (v) => v.mode === 'stahl' },
    { id: 'znext', label: L('Nächste Zone', 'Next zone'), visibleIf: (v) => v.mode === 'hochofen' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'task', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'reduktion'
      ? L('Wähle Oxid, Reduktionsmittel und Temperatur, dann „Erhitzen“. Rechts: Wer bindet den Sauerstoff fester?', 'Choose oxide, reducing agent and temperature, then “Heat”. Right: who binds the oxygen more strongly?')
      : v.mode === 'hochofen'
        ? L('Tippe eine Zone im Ofen an: Temperatur und Reaktionen erscheinen rechts.', 'Tap a zone in the furnace: temperature and reactions appear on the right.')
        : v.mode === 'stahl'
          ? L('„Blasen starten“: Sauerstoff verbrennt Kohlenstoff und Begleitelemente. Halte beim Ziel an.', '“Start blowing”: oxygen burns carbon and the other elements. Stop at the target.')
          : v.mode === 'aluminium'
            ? L('Stromstärke und Zeit bestimmen, wie viel Aluminium entsteht (Faraday).', 'Current and time decide how much aluminium forms (Faraday).')
            : v.mode === 'recycling'
              ? L('Schiebe den Anteil aus Schrott hoch und vergleiche Energie und CO₂.', 'Raise the share from scrap and compare energy and CO₂.')
              : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'gleichung', label: L('Reaktion', 'Reaction') },
    { key: 'ergebnis', label: L('Ergebnis', 'Result') },
    { key: 'dh', label: L('Reaktionsenthalpie', 'Reaction enthalpy') },
    { key: 'ab', label: L('Reaktion ab', 'Reacts from') },
    { key: 'zoneT', label: L('Temperatur der Zone', 'Zone temperature') },
    { key: 'erz', label: L('Erz je Tag', 'Ore per day') },
    { key: 'co2', label: L('CO₂', 'CO₂') },
    { key: 'kohlenstoff', label: L('Kohlenstoff', 'Carbon') },
    { key: 'sauerstoff', label: L('Sauerstoff verbraucht', 'Oxygen used') },
    { key: 'alu', label: L('Aluminium', 'Aluminium') },
    { key: 'energie', label: L('Energie', 'Energy') },
    { key: 'spar', label: L('Ersparnis', 'Saving') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'kupfer', label: L('Kupferoxid mit Holzkohle', 'Copper oxide with charcoal'), values: { mode: 'reduktion', ox: 'cuo', rm: 'c', temp: 600 } },
    { id: 'silber', label: L('Silberoxid zerfällt beim Erhitzen', 'Silver oxide decomposes on heating'), values: { mode: 'reduktion', ox: 'ag2o', rm: 'heat', temp: 300 } },
    { id: 'zink', label: L('Zinkoxid und Kohle: auf die Temperatur kommt es an', 'Zinc oxide and carbon: temperature matters'), values: { mode: 'reduktion', ox: 'zno', rm: 'c', temp: 800 } },
    { id: 'alkohle', label: L('Aluminiumoxid mit Kohle: geht nicht', 'Aluminium oxide with carbon: does not work'), values: { mode: 'reduktion', ox: 'al2o3', rm: 'c', temp: 1500 } },
    { id: 'thermit', label: L('Thermit: Eisenoxid mit Aluminium', 'Thermite: iron oxide with aluminium'), values: { mode: 'reduktion', ox: 'fe2o3', rm: 'al', temp: 1200 } },
    { id: 'wasserstoff', label: L('Grüner Stahl: Eisenoxid mit Wasserstoff', 'Green steel: iron oxide with hydrogen'), values: { mode: 'reduktion', ox: 'fe2o3', rm: 'h2', temp: 800 } },
    { id: 'ofen', label: L('Hochofen: Reduktionszone', 'Blast furnace: reduction zone'), values: { mode: 'hochofen', zone: 'reduktion', tag: 10000 } },
    { id: 'boudouard', label: L('Hochofen: Koks wird zu CO', 'Blast furnace: coke turns into CO'), values: { mode: 'hochofen', zone: 'kohlung', tag: 10000 } },
    { id: 'abstich', label: L('Hochofen: Roheisen und Schlacke', 'Blast furnace: pig iron and slag'), values: { mode: 'hochofen', zone: 'gestell', tag: 6000 } },
    { id: 'frischen', label: L('Roheisen zu Stahl frischen', 'Refining pig iron to steel'), values: { mode: 'stahl', bz: 0, st: 'bau', ms: 300 } },
    { id: 'blech', label: L('Tiefziehblech: fast kein Kohlenstoff', 'Deep-drawing sheet: almost no carbon'), values: { mode: 'stahl', bz: 14, st: 'tief', ms: 300 } },
    { id: 'elektrolyse', label: L('Aluminium-Elektrolyse: ein Tag', 'Aluminium electrolysis: one day'), values: { mode: 'aluminium', ia: 300, zt: 24, eta: 95, ion: true } },
    { id: 'dose', label: L('Getränkedose recyceln', 'Recycling a drink can'), values: { mode: 'recycling', met: 'al', quote: 75 } },
    { id: 'schrott', label: L('Stahl aus Schrott', 'Steel from scrap'), values: { mode: 'recycling', met: 'fe', quote: 50 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Metalle gewinnen und recyceln',
      canvasRed: 'Laborofen mit Tiegel aus Metalloxid und Reduktionsmittel; daneben die Reihe der Sauerstoffaffinität',
      canvasFurnace: 'Hochofen im Schnitt mit Möller, Heißwind, Zonen, Roheisen und Schlacke; daneben Reaktionen und Massenbilanz',
      canvasSteel: 'Sauerstoffaufblaskonverter mit Lanze; daneben die Gehalte von Kohlenstoff, Silicium, Mangan und Phosphor über der Blaszeit',
      canvasAl: 'Elektrolysezelle für Aluminium mit Kohleanoden, Kryolith-Schmelze und flüssigem Aluminium; daneben Berechnung nach Faraday',
      canvasRec: 'Kreislauf vom Erz über das Produkt zum Schrott; Balken für Energie und CO₂ von Primär- und Recyclingmetall',
      canvasQuiz: 'Übungsaufgabe zur Metallgewinnung',
    },
    en: {
      canvas: 'Winning and recycling metals',
      canvasRed: 'Laboratory furnace with a crucible of metal oxide and reducing agent; next to it the oxygen affinity series',
      canvasFurnace: 'Blast furnace in section with burden, hot blast, zones, pig iron and slag; next to it reactions and mass balance',
      canvasSteel: 'Basic oxygen converter with lance; next to it the contents of carbon, silicon, manganese and phosphorus against blowing time',
      canvasAl: 'Electrolysis cell for aluminium with carbon anodes, cryolite melt and liquid aluminium; next to it the Faraday calculation',
      canvasRec: 'Cycle from ore via product to scrap; bars for energy and CO₂ of primary and recycled metal',
      canvasQuiz: 'Practice task on winning metals',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const sheet = new TaskSheet(ctx, surface, (i) => ctx.set({ qa: String(i + 1) }));
    surface.autoZoom(800, 520);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const fmt = (x: number, d = 1) => ctx.fmt.fixed(x, d);
    /** Zahl mit Tausenderpunkt bzw. -komma */
    const big = (x: number) => ctx.fmt.fixed(Math.round(x), 0);
    const signed = (x: number, d = 0) => (x < 0 ? `−${fmt(-x, d)}` : `+${fmt(x, d)}`);

    let hits: Hit[] = [];
    let time = 0;
    /** Fortschritt der Reaktion im Tiegel 0–1 (−1: noch nicht erhitzt) */
    let react = -1;
    /** Blasen im Konverter */
    let blowing = false;
    let blowLive = 0;
    /** Füllstand der Aluminiumschicht in der Animation */
    let alFill = 0;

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

    const textW = (t: string, size: number, weight = 600) => {
      const g = surface.g;
      g.save();
      g.font = `${weight} ${size}px ${th().font}`;
      const w = g.measureText(t).width;
      g.restore();
      return w;
    };

    const idx = (text: string) => text.replace(/_(\d+)/g, '_{$1}');

    /** Formel mit Tiefstellung zeichnen; gibt die Breite zurück */
    function formula(t: string, x: number, y: number, o: { size?: number; color?: string; weight?: number; align?: CanvasTextAlign; maxW?: number } = {}): number {
      const g = surface.g;
      const style = { size: o.size ?? 14, family: th().font, color: o.color ?? th().text, align: o.align ?? ('left' as CanvasTextAlign), weight: o.weight ?? 700 };
      if (o.maxW) {
        const w = measureSubText(g, idx(t), style);
        if (w > o.maxW) style.size = Math.max(8, (style.size * o.maxW) / w);
      }
      return subText(g, idx(t), x, y, style);
    }

    function splitLines(text: string, maxW: number, font: string): string[] {
      const g = surface.g;
      g.save();
      g.font = font;
      const out: string[] = [];
      for (const para of text.split('\n')) {
        let line = '';
        for (const word of para.split(' ')) {
          const next = line ? `${line} ${word}` : word;
          if (g.measureText(next.replace(/[_{}]/g, '')).width > maxW && line) {
            out.push(line);
            line = word;
          } else line = next;
        }
        if (line) out.push(line);
      }
      g.restore();
      return out;
    }

    function wrapText(t: string, x: number, y: number, maxW: number, lh: number): number {
      const g = surface.g;
      for (const ln of splitLines(t, maxW, g.font)) {
        g.fillText(ln, x, y);
        y += lh;
      }
      return y;
    }

    /** Karte mit Titel und Zeilen; gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      type Row = Line & { indent: boolean; lh: number; first: boolean; block: number };
      let rows: Row[] = [];
      const build = (gap: number, max: number): Row[] =>
        lines.flatMap((ln) => {
          const size = Math.min(max, ln.size ?? 12);
          const font = `${ln.bold ? 700 : 500} ${size}px ${t.font}`;
          const maxW = r.w - 2 * pad - (ln.swatch ? 18 : 0);
          const parts = splitLines(ln.text, maxW, font);
          return parts.map((part, i) => ({ ...ln, size, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch, lh: size + gap, first: i === 0, block: parts.length * (size + gap) }));
        });
      let need = 0;
      let best = -1;
      // Reicht der Platz nicht, engere Zeilen oder 11 px – aber nur, wenn dadurch wirklich mehr Absätze passen
      for (const [gap, max] of [[5, 99], [3, 99], [3, 11]] as const) {
        const tryRows = build(gap, max);
        let used = 18;
        let shown = 0;
        for (const row of tryRows) {
          if (row.first && used + row.block > r.h - 3 - pad) break;
          used += row.lh;
          shown++;
        }
        const blocks = tryRows.slice(0, shown).filter((x) => x.first).length;
        if (blocks <= best) continue;
        best = blocks;
        rows = tryRows;
        need = 38 + tryRows.reduce((s, x) => s + x.lh, 0);
      }
      r = { ...r, h: Math.min(r.h, need) };
      if (r.h < 40) return r.y;
      drawCard(g, r, t, accent ?? t.series[0]);
      let y = r.y + pad + 12;
      formula(title, r.x + pad, y, { size: 13, maxW: r.w - 2 * pad });
      y += 6;
      for (const ln of rows) {
        // Absätze nur ganz zeigen
        if (ln.first && y + ln.block > r.y + r.h - 3) break;
        y += ln.lh;
        let x = r.x + pad;
        if (ln.swatch) {
          drawSphere(g, x + 6, y - 4, 6, ln.swatch, { dark: t.dark });
        }
        if (ln.indent) x += 18;
        subText(g, idx(ln.text), x, y - 4, { size: ln.size ?? 12, family: t.font, color: ln.color ?? t.text, align: 'left', weight: ln.bold ? 700 : 500 });
      }
      return r.y + r.h;
    }

    /** Hintergrundfläche */
    function stage(r: Rect): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.fillStyle = withAlpha(t.text, t.dark ? 0.04 : 0.025);
      roundRect(g, r.x, r.y, r.w, r.h, 12);
      g.fill();
      g.restore();
    }

    /** Kleines Schild mit Text (für Beschriftungen in Zeichnungen) */
    function tag(text: string, x: number, y: number, o: { align?: 'left' | 'right' | 'center'; color?: string; size?: number } = {}): Rect {
      const g = surface.g;
      const t = th();
      const size = o.size ?? 11;
      const w = textW(text, size, 600) + 10;
      const h = size + 8;
      const x0 = o.align === 'right' ? x - w : o.align === 'center' ? x - w / 2 : x;
      g.save();
      g.fillStyle = withAlpha(t.bg, 0.88);
      g.strokeStyle = withAlpha(o.color ?? t.text, 0.35);
      roundRect(g, x0, y - h / 2, w, h, 5);
      g.fill();
      g.stroke();
      g.restore();
      label(text, x0 + 5, y + size * 0.36, { size, color: o.color ?? t.text });
      return { x: x0, y: y - h / 2, w, h };
    }

    const wideOf = (W: number, H: number) => W >= 600 && W / H >= 1.1;

    /* -------------------------------------------------------------- */
    /* Ansicht: Reduktionsmittel                                       */
    /* -------------------------------------------------------------- */

    const oxId = () => (OXIDE_IDS.includes(p.ox as OxideId) ? (p.ox as OxideId) : 'cuo');
    const agId = () => (AGENT_IDS.includes(p.rm as AgentId) ? (p.rm as AgentId) : 'c');
    const tempC = () => Math.min(2400, Math.max(200, Number(p.temp) || 600));

    /** Farbe des Reduktionsmittels im Tiegel */
    const agentColor = (a: AgentId): string | null => (a === 'c' ? '#1d1d1f' : a === 'al' ? '#c6cbd0' : null);

    /** Kurzname des Reduktionsmittels mit Produkt, z. B. „C → CO₂“ */
    function agentProduct(a: AgentId, T: number): string {
      if (a === 'heat') return tx('Zerfall (O₂ frei)', 'decomposition (O₂ released)');
      const r = reduction('cuo', a, T);
      return plain(`${AGENTS[a].formula} → ${r.product}`);
    }

    function drawReduction(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const id = oxId();
      const ag = agId();
      const T = toK(tempC());
      const ox = OXIDES[id];
      const red = reduction(id, ag, T);
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.48, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.42 };
      stage(area);
      // Titel
      const titleW = formula(`${ox.formula}${AGENTS[ag].formula ? ` + ${AGENTS[ag].formula}` : ''}`, area.x + 14, area.y + 26, { size: 18 });
      label(`${ox.name[lang()]}${ag === 'heat' ? '' : ` + ${AGENTS[ag].name[lang()]}`}`, area.x + 14, area.y + 44, { size: 11 });
      void titleW;
      // Ofen
      const kilnH = Math.min(area.h - (wide ? 235 : 110), area.w * 0.75);
      const kilnW = Math.min(area.w * 0.55, kilnH * 1.05);
      const kiln: Rect = { x: area.x + 14, y: area.y + 58, w: kilnW, h: Math.max(90, kilnH) };
      const progress = react < 0 ? 0 : Math.min(1, react);
      const shownT = react < 0 ? 25 : tempC();
      drawKiln(g, kiln, { tC: shownT, oxide: ox.color, metal: ox.metalColor, agent: agentColor(ag), progress, works: red.works, gas: true, time }, t);
      // Temperaturanzeige
      tag(`${big(shownT)} °C`, kiln.x + kiln.w / 2, kiln.y + kiln.h - 8, { align: 'center', size: 11, color: react < 0 ? t.muted : t.text });
      // Ergebnis rechts neben dem Ofen
      const rx = kiln.x + kiln.w + 12;
      const rw = area.x + area.w - rx - 10;
      let ry = kiln.y + 10;
      if (react < 0) {
        g.save();
        g.font = `600 12px ${t.font}`;
        g.fillStyle = t.muted;
        ry = wrapText(tx('Tippe auf „Erhitzen“.', 'Tap “Heat”.'), rx, ry + 10, rw, 16);
        g.restore();
      } else {
        const done = progress >= 1;
        const verdict = red.works ? (done ? tx('Metall entstanden!', 'Metal formed!') : tx('Reaktion läuft …', 'Reaction running …')) : done ? tx('Keine Reaktion.', 'No reaction.') : tx('wird erhitzt …', 'heating …');
        g.save();
        g.font = `800 ${wide ? 15 : 13}px ${t.font}`;
        g.fillStyle = red.works ? t.series[2]! : done ? t.series[1]! : t.muted;
        ry = wrapText(verdict, rx, ry + 12, rw, 18);
        g.restore();
        if (red.works && done) {
          g.save();
          g.fillStyle = ox.metalColor;
          g.strokeStyle = withAlpha(t.text, 0.4);
          roundRect(g, rx, ry + 2, 34, 16, 4);
          g.fill();
          g.stroke();
          g.restore();
          label(ox.metalName[lang()], rx + 40, ry + 14, { size: 12, color: t.text, weight: 700 });
          ry += 24;
        }
      }
      // Gleichung unter dem Ofen
      let y = kiln.y + kiln.h + 22;
      const eqW = area.w - 28;
      formula(red.equation, area.x + 14, y, { size: wide ? 15 : 13, maxW: eqW, color: red.works ? t.text : t.muted });
      y += 18;
      label(
        red.works
          ? tx(`ΔH = ${signed(red.dH)} kJ (${red.dH < 0 ? 'exotherm' : 'endotherm'})`, `ΔH = ${signed(red.dH)} kJ (${red.dH < 0 ? 'exothermic' : 'endothermic'})`)
          : tx('Die Reaktion läuft bei dieser Temperatur nicht ab.', 'The reaction does not take place at this temperature.'),
        area.x + 14,
        y,
        { size: 11.5, color: t.muted },
      );
      // Geschichte des Metalls
      if (wide) {
        g.save();
        g.font = `500 11px ${t.font}`;
        g.fillStyle = t.muted;
        y = wrapText(ox.history[lang()], area.x + 14, y + 18, eqW, 15);
        g.restore();
      }
      // Zeitleiste (nur wenn Platz)
      if (wide && area.y + area.h - y > 80) drawTimeline({ x: area.x + 14, y: area.y + area.h - 64, w: area.w - 28, h: 40 }, id);

      // rechts: Leiter der Sauerstoffaffinität
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      drawLadder(right, id, ag, T);
    }

    /** Reihe der Oxide nach Sauerstoffaffinität mit eingefügtem Reduktionsmittel */
    function drawLadder(r: Rect, id: OxideId, ag: AgentId, T: number): void {
      const t = th();
      const g = surface.g;
      const narrow = r.w < 380;
      label(tx(`Wer hält den Sauerstoff fester? (${big(toC(T))} °C)`, `Who holds the oxygen more strongly? (${big(toC(T))} °C)`), r.x + 4, r.y + 14, { size: 12.5, color: t.text, weight: 700 });
      const gAgent = agentG(ag, T);
      // Liste: Oxide nach ΔG absteigend (schwach gebunden oben)
      type Row = { kind: 'ox'; id: OxideId; g: number } | { kind: 'ag'; g: number };
      const rows: Row[] = OXIDE_IDS.map((o) => ({ kind: 'ox' as const, id: o, g: oxideG(o, T) }));
      rows.push({ kind: 'ag', g: gAgent });
      rows.sort((a, b) => b.g - a.g);
      const top = r.y + 26;
      const bottom = r.y + r.h - (narrow ? 34 : 40);
      const rowH = Math.min(30, (bottom - top) / rows.length);
      const gMin = Math.min(...rows.map((x) => x.g), -100);
      const nameX = r.x + (narrow ? 54 : 62);
      const nameW = Math.max(...OXIDE_IDS.map((o) => textW(OXIDES[o].metalName[lang()], narrow ? 10 : 11)));
      const barX = nameX + nameW + 8;
      const barW = r.w - (barX - r.x) - (narrow ? 50 : 70);
      rows.forEach((row, i) => {
        const y = top + i * rowH;
        const mid = y + rowH / 2;
        if (row.kind === 'ag') {
          g.save();
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2;
          g.setLineDash([6, 4]);
          g.beginPath();
          g.moveTo(r.x + 2, mid);
          g.lineTo(r.x + r.w - 2, mid);
          g.stroke();
          g.restore();
          tag(agentProduct(ag, T), r.x + 4, mid, { size: narrow ? 10 : 11, color: t.series[0] });
          return;
        }
        const o = OXIDES[row.id];
        const reducible = row.g > gAgent;
        const sel = row.id === id;
        if (sel) {
          g.save();
          g.fillStyle = withAlpha(t.series[0]!, 0.14);
          roundRect(g, r.x, y + 1, r.w, rowH - 2, 6);
          g.fill();
          g.restore();
        }
        formula(o.formula, r.x + 8, mid + 5, { size: narrow ? 12 : 13, color: sel ? t.text : withAlpha(t.text, 0.85) });
        label(o.metalName[lang()], nameX, mid + 4, { size: narrow ? 10 : 11, color: t.muted });
        // Balken: wie fest ist der Sauerstoff gebunden (−ΔG)
        const strength = Math.max(0, -row.g) / -gMin;
        g.save();
        g.fillStyle = reducible ? withAlpha(t.series[2]!, 0.75) : withAlpha(t.series[1]!, 0.55);
        roundRect(g, barX, mid - rowH * 0.25, Math.max(3, barW * strength), rowH * 0.5, 3);
        g.fill();
        g.restore();
        if (!narrow || rowH > 18) label(`${row.g < 0 ? '−' : '+'}${fmt(Math.abs(row.g), 0)}`, r.x + r.w - 6, mid + 4, { size: 10, align: 'right' });
        hits.push({ id: `ox:${row.id}`, rect: { x: r.x, y, w: r.w, h: rowH }, label: o.name[lang()] });
      });
      label(
        narrow
          ? tx('Grün: reduziert · Rot: nicht · ΔG in kJ/mol O₂', 'Green: reduced · red: not · ΔG in kJ/mol O₂')
          : tx('Grün: wird reduziert · Rot: hält den Sauerstoff · Zahl: ΔG in kJ je mol O₂', 'Green: reduced · red: keeps its oxygen · number: ΔG in kJ per mol O₂'),
        r.x + 4,
        r.y + r.h - (narrow ? 20 : 22),
        { size: narrow ? 9.5 : 10.5 },
      );
      label(
        narrow
          ? tx('Es reduziert alle Oxide darüber.', 'It reduces all oxides above it.')
          : tx('Ein Reduktionsmittel nimmt allen Oxiden darüber den Sauerstoff weg.', 'A reducing agent takes the oxygen from all oxides above it.'),
        r.x + 4,
        r.y + r.h - 6,
        { size: narrow ? 9.5 : 10.5, color: t.text },
      );
    }

    /** Zeitleiste der Metallgewinnung */
    function drawTimeline(r: Rect, id: OxideId): void {
      const t = th();
      const g = surface.g;
      const list = timeline();
      const x0 = r.x + 4;
      const x1 = r.x + r.w - 4;
      // nicht linear: Rangfolge, damit alle Platz haben
      const step = (x1 - x0) / (list.length - 1);
      const y = r.y + 16;
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
      g.restore();
      label(tx('Seit wann gewinnt man das Metall?', 'Since when has the metal been won?'), r.x, r.y - 8, { size: 10.5 });
      list.forEach((o, i) => {
        const x = x0 + i * step;
        const sel = o === id;
        if (sel) {
          g.save();
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2.5;
          g.beginPath();
          g.arc(x, y, 10.5, 0, Math.PI * 2);
          g.stroke();
          g.restore();
        }
        drawSphereShadow(g, x, y, sel ? 8 : 6, t.dark);
        drawSphere(g, x, y, sel ? 8 : 6, OXIDES[o].metalColor, { dark: t.dark });
        label(OXIDES[o].metal, x, y + 20, { size: 10.5, align: 'center', color: sel ? t.text : t.muted, weight: sel ? 800 : 600 });
        if (sel) label(yearText(OXIDES[o].since, lang()), x + (i === 0 ? -8 : i === list.length - 1 ? 8 : 0), y + 34, { size: 10.5, align: i === 0 ? 'left' : i === list.length - 1 ? 'right' : 'center', color: t.series[0], weight: 700 });
      });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Hochofen                                               */
    /* -------------------------------------------------------------- */

    const zoneId = () => (ZONE_IDS.includes(p.zone as ZoneId) ? (p.zone as ZoneId) : 'reduktion');

    function drawFurnace(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const z = zoneId();
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.46, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.54 };
      stage(area);
      const fr: Rect = { x: area.x + area.w * 0.22, y: area.y + 10, w: area.w * 0.56, h: area.h - 16 };
      const geo = drawBlastFurnace(
        g,
        fr,
        { time, tAt: furnaceT, zones: ZONE_IDS.map((id) => ({ id, from: ZONES[id].from, to: ZONES[id].to })), selected: z, running: true },
        t,
      );
      // Zonen antippbar
      for (const id of ZONE_IDS) {
        const y0 = geo.yOf(ZONES[id].from);
        const y1 = geo.yOf(ZONES[id].to);
        const hw = Math.max(geo.halfW(ZONES[id].from), geo.halfW(ZONES[id].to));
        hits.push({ id: `zone:${id}`, rect: { x: geo.cx - hw, y: y0, w: 2 * hw, h: y1 - y0 }, label: ZONES[id].name[lang()] });
      }
      // Temperaturen links
      const small = area.w < 360;
      for (const h of [0.07, 0.3, 0.57, 0.75, 0.86]) {
        const y = geo.yOf(h);
        const x = geo.cx - geo.halfW(h) - (h > 0.7 ? 42 : 14);
        label(`${big(furnaceT(h))} °C`, x, y + 4, { size: small ? 9.5 : 10.5, align: 'right', color: t.muted });
      }
      // Beschriftungen rechts
      const lx = geo.cx + geo.halfW(0.5) + 16;
      const lsize = small ? 9.5 : 10.5;
      label(tx('Möller', 'Burden'), geo.cx - geo.halfW(0) - 4, area.y + 14, { size: lsize, align: 'right', color: t.text });
      label(tx('Gichtgas', 'Top gas'), geo.cx + geo.halfW(0) + 32, area.y + 14, { size: lsize, color: t.text });
      label(tx('Heißwind', 'Hot blast'), geo.cx + geo.halfW(0.86) + 30, geo.yOf(0.86) - 30, { size: lsize, color: t.text });
      label(tx('Schlacke', 'Slag'), geo.cx - geo.halfW(1) - 24, geo.yOf(0.915) + 7, { size: lsize, align: 'right', color: t.text });
      label(tx('Roheisen', 'Pig iron'), geo.cx + geo.halfW(1) + 26, geo.yOf(0.96) + 14, { size: lsize, color: t.text });
      void lx;
      // Legende Möller
      if (!small) {
        const ly = area.y + area.h - 52;
        const items: [string, string][] = [
          ['#8a3324', tx('Erz', 'ore')],
          ['#26272a', tx('Koks', 'coke')],
          ['#e6e2d8', tx('Kalk', 'limestone')],
          ['#6f7378', tx('Eisen', 'iron')],
        ];
        items.forEach(([c, n], i) => {
          const yy = ly + i * 13;
          drawSphere(g, area.x + 14, yy, 4.4, c, { dark: t.dark });
          label(n, area.x + 22, yy + 4, { size: 10 });
        });
      }

      // rechts: Zone und Bilanz
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      const zone = ZONES[z];
      const zl: Line[] = [{ text: tx(`Temperatur: ${big(zone.tMin)} bis ${big(zone.tMax)} °C`, `Temperature: ${big(zone.tMin)} to ${big(zone.tMax)} °C`), swatch: glowColor(zone.tMax), bold: true }];
      for (const rx of zone.reactions) zl.push({ text: rx, bold: true, size: 12.5, color: t.series[0] });
      zl.push({ text: zone.text[lang()], color: t.muted, size: 11.5 });
      const half = wide ? right.h * 0.52 : right.h * 0.5;
      const y1 = card({ x: right.x, y: right.y, w: right.w, h: half }, zone.name[lang()], zl, t.series[0]);
      const b = furnaceBalance(Number(p.tag) || 10000);
      const h2 = ironHydrogen(b.pigIron * 0.945);
      const bl: Line[] = [
        { text: tx(`Hinein: ${big(b.ore)} t Erz, ${big(b.coke)} t Koks, ${big(b.pci)} t Einblaskohle, ${big(b.lime)} t Kalk, ${big(b.blast)} t Heißwind`, `In: ${big(b.ore)} t ore, ${big(b.coke)} t coke, ${big(b.pci)} t injected coal, ${big(b.lime)} t limestone, ${big(b.blast)} t hot blast`) },
        { text: tx(`Heraus: ${big(b.pigIron)} t Roheisen, ${big(b.slag)} t Schlacke, etwa ${big(b.co2)} t CO_2`, `Out: ${big(b.pigIron)} t pig iron, ${big(b.slag)} t slag, about ${big(b.co2)} t CO_2`), bold: true },
        { text: tx(`Mindestens nach Gleichung: ${big(b.minFe2O3)} t Fe_2O_3, ${big(b.minC)} t C, ${big(b.minCO2)} t CO_2`, `Minimum from the equation: ${big(b.minFe2O3)} t Fe_2O_3, ${big(b.minC)} t C, ${big(b.minCO2)} t CO_2`), color: t.muted },
        { text: tx(`Mit Wasserstoff statt CO: ${big(h2.h2)} t H_2, als Abgas Wasser statt CO_2.`, `With hydrogen instead of CO: ${big(h2.h2)} t H_2, with water instead of CO_2 as exhaust.`), color: t.muted },
      ];
      // Reihe „Hinein“: Eisenerz, Koks, Kalkstein unter der Bilanz (nur wenn Platz ist)
      let balH = right.y + right.h - y1 - 10;
      if (balH >= 230 && right.w >= 230) {
        const rh = Math.min(86, balH * 0.28);
        drawPhotoRow(
          g,
          [
            { img: ctx.images.get('erz'), caption: tx('Eisenerz', 'Iron ore') },
            { img: ctx.images.get('koks'), caption: tx('Koks', 'Coke') },
            { img: ctx.images.get('kalkstein'), caption: tx('Kalkstein', 'Limestone') },
          ],
          { x: right.x, y: right.y + right.h - rh, w: right.w, h: rh },
          { theme: t, maxTile: rh * 1.6 },
        );
        balH -= rh + 8;
      }
      card({ x: right.x, y: y1 + 10, w: right.w, h: balH }, tx(`Bilanz für ${big(b.pigIron)} t Roheisen am Tag`, `Balance for ${big(b.pigIron)} t of pig iron per day`), bl, t.series[3]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Stahl                                                  */
    /* -------------------------------------------------------------- */

    const steelId = () => (STEEL_IDS.includes(p.st as SteelId) ? (p.st as SteelId) : 'bau');
    const blowTime = () => (blowing ? blowLive : Math.min(BLOW_MAX, Math.max(0, Number(p.bz) || 0)));

    function drawSteel(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const tb = blowTime();
      const melt = meltAt(tb);
      const target = STEELS[steelId()];
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.36, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.36 };
      stage(area);
      const conv: Rect = wide ? { x: area.x + 10, y: area.y + 40, w: area.w - 20, h: area.h - 50 } : { x: area.x + area.w * 0.3, y: area.y + 8, w: area.w * 0.4, h: area.h - 14 };
      drawConverter(g, conv, { time, blowing, tC: melt.temp, c: melt.c }, t);
      const tx0 = wide ? area.x + 14 : area.x + 12;
      label(tx('Konverter', 'Converter'), tx0, area.y + 22, { size: 13, color: t.text, weight: 700 });
      label(`${fmt(tb, 1)} min · ${big(melt.temp)} °C`, tx0, area.y + 38, { size: 11.5, color: t.muted });
      if (!wide) {
        label(tx('O₂-Lanze', 'O₂ lance'), conv.x + conv.w / 2 + 10, area.y + 18, { size: 10 });
        label(isSteel(melt.c) ? tx('Stahl', 'steel') : tx('Roheisen', 'pig iron'), area.x + area.w - 12, area.y + 22, { size: 13, align: 'right', color: isSteel(melt.c) ? t.series[2] : t.series[1], weight: 800 });
      }

      // Diagramme
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 16 };
      const chartH = wide ? right.h * 0.56 : right.h * 0.52;
      const c1: Rect = { x: right.x + 44, y: right.y + 22, w: right.w - 56, h: chartH * 0.56 };
      const c2: Rect = { x: right.x + 44, y: c1.y + c1.h + 26, w: right.w - 56, h: chartH * 0.3 };
      const X = (m: number) => c1.x + (m / BLOW_MAX) * c1.w;
      const axis = (c: Rect, max: number, ticks: number[], unit: string) => {
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.35);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(c.x, c.y);
        g.lineTo(c.x, c.y + c.h);
        g.lineTo(c.x + c.w, c.y + c.h);
        g.stroke();
        g.restore();
        for (const v of ticks) {
          const y = c.y + c.h - (v / max) * c.h;
          label(`${fmt(v, v < 1 && v > 0 ? 1 : 0)}`, c.x - 5, y + 4, { size: 10, align: 'right' });
          g.save();
          g.strokeStyle = withAlpha(t.text, 0.08);
          g.beginPath();
          g.moveTo(c.x, y);
          g.lineTo(c.x + c.w, y);
          g.stroke();
          g.restore();
        }
        label(unit, c.x - 40, c.y - 6, { size: 10 });
      };
      label(tx('Kohlenstoff im Eisen', 'Carbon in the iron'), c1.x, right.y + 12, { size: 12, color: t.text, weight: 700 });
      axis(c1, 4.5, [0, 1, 2, 3, 4], '%');
      // 2-%-Grenze
      const y2 = c1.y + c1.h - (2 / 4.5) * c1.h;
      g.save();
      g.strokeStyle = withAlpha(t.series[1]!, 0.7);
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(c1.x, y2);
      g.lineTo(c1.x + c1.w, y2);
      g.stroke();
      // Ziel
      const yT = c1.y + c1.h - (target.c / 4.5) * c1.h;
      g.strokeStyle = withAlpha(t.series[2]!, 0.8);
      g.beginPath();
      g.moveTo(c1.x, yT);
      g.lineTo(c1.x + c1.w, yT);
      g.stroke();
      g.restore();
      label(tx('2 %: darunter Stahl', '2 %: below is steel'), c1.x + c1.w - 4, y2 - 4, { size: 10, align: 'right', color: t.series[1] });
      label(`${tx('Ziel', 'target')}: ${target.name[lang()]} (${fmt(target.c, 2)} %)`, c1.x + 6, yT - 4, { size: 10, color: t.series[2] });
      const curve = (c: Rect, max: number, f: (m: number) => number, color: string, upto: number) => {
        g.save();
        g.strokeStyle = color;
        g.lineWidth = 2.4;
        g.beginPath();
        for (let m = 0; m <= upto + 1e-9; m += 0.1) {
          const x = X(Math.min(m, upto));
          const y = c.y + c.h - (Math.min(max, f(Math.min(m, upto))) / max) * c.h;
          if (m === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.stroke();
        // Rest gestrichelt
        g.globalAlpha = 0.25;
        g.setLineDash([3, 4]);
        g.beginPath();
        for (let m = upto; m <= BLOW_MAX + 1e-9; m += 0.2) {
          const y = c.y + c.h - (Math.min(max, f(m)) / max) * c.h;
          if (m === upto) g.moveTo(X(m), y);
          else g.lineTo(X(m), y);
        }
        g.stroke();
        g.restore();
      };
      curve(c1, 4.5, (m) => meltAt(m).c, t.text, tb);
      // Begleitelemente
      label(wide ? tx('Silicium, Mangan, Phosphor', 'Silicon, manganese, phosphorus') : 'Si, Mn, P', c2.x, c2.y - 8, { size: 11, color: t.text, weight: 700 });
      axis(c2, 0.55, [0, 0.5], '%');
      curve(c2, 0.55, (m) => meltAt(m).si, t.series[0]!, tb);
      curve(c2, 0.55, (m) => meltAt(m).mn, t.series[4]!, tb);
      curve(c2, 0.55, (m) => meltAt(m).p * 2, t.series[3]!, tb);
      // Zeitmarke
      g.save();
      g.strokeStyle = withAlpha(t.series[0]!, 0.8);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(X(tb), c1.y);
      g.lineTo(X(tb), c1.y + c1.h);
      g.moveTo(X(tb), c2.y);
      g.lineTo(X(tb), c2.y + c2.h);
      g.stroke();
      g.restore();
      for (const m of [0, 6, 12, 18]) label(`${m}`, X(m), c2.y + c2.h + 13, { size: 10, align: 'center' });
      label('min', c2.x + c2.w, c2.y + c2.h + 26, { size: 10, align: 'right' });
      // Legende
      const lg: [string, string][] = [
        [t.series[0]!, 'Si'],
        [t.series[4]!, 'Mn'],
        [t.series[3]!, tx('P (×2)', 'P (×2)')],
      ];
      lg.forEach(([c, n], i) => {
        const x = c2.x + c2.w - 150 + i * 50;
        g.save();
        g.fillStyle = c;
        g.fillRect(x, c2.y - 14, 12, 3);
        g.restore();
        label(n, x + 15, c2.y - 9, { size: 10 });
      });
      // Karte
      const tReach = blowTimeFor(target.c);
      const o2 = oxygenNeeded(Number(p.ms) || 300, meltAt(0), melt);
      const lines: Line[] = [
        { text: `C ${fmt(melt.c, 2)} % · Si ${fmt(melt.si, 2)} % · Mn ${fmt(melt.mn, 2)} % · P ${fmt(melt.p, 3)} %`, bold: true },
        {
          text: isSteel(melt.c)
            ? tx('Unter 2 % Kohlenstoff: Stahl – zäh und schmiedbar.', 'Below 2 % carbon: steel – tough and forgeable.')
            : tx('Über 2 % Kohlenstoff: Roheisen – hart, aber spröde.', 'Above 2 % carbon: pig iron – hard but brittle.'),
          swatch: isSteel(melt.c) ? t.series[2] : t.series[1],
        },
        { text: tx(`Sauerstoff bisher: ${fmt(o2 / 1000, 1)} t für ${big(Number(p.ms) || 300)} t Schmelze`, `Oxygen so far: ${fmt(o2 / 1000, 1)} t for ${big(Number(p.ms) || 300)} t melt`) },
        {
          text:
            tReach === null
              ? tx('Ziel nicht erreichbar.', 'Target not reachable.')
              : melt.c <= target.c + 1e-9
                ? tx(`Ziel erreicht (nach ${fmt(tReach, 1)} min). ${target.use.de}.`, `Target reached (after ${fmt(tReach, 1)} min). ${target.use.en}.`)
                : tx(`Ziel bei etwa ${fmt(tReach, 1)} min.`, `Target at about ${fmt(tReach, 1)} min.`),
          color: melt.c <= target.c + 1e-9 ? t.series[2] : t.muted,
        },
        { text: tx('Zuerst verbrennt Silicium, dann vor allem Kohlenstoff zu CO. Kalk bindet SiO_2 und P_2O_5 in der Schlacke.', 'Silicon burns first, then mainly carbon to CO. Lime binds SiO_2 and P_2O_5 in the slag.'), color: t.muted },
      ];
      const cy = c2.y + c2.h + 34;
      card({ x: right.x, y: cy, w: right.w, h: right.y + right.h - cy }, tx('Schmelze', 'Melt'), lines, isSteel(melt.c) ? t.series[2] : t.series[1]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Aluminium                                              */
    /* -------------------------------------------------------------- */

    function drawAluminium(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const kA = Number(p.ia) || 300;
      const hours = Number(p.zt) || 24;
      const eta = (Number(p.eta) || 95) / 100;
      const cell = alCell(kA, hours, eta);
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.5, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.45 };
      stage(area);
      const cr: Rect = { x: area.x + 12, y: area.y + 34, w: area.w - 24, h: area.h - (wide ? 110 : 44) };
      const geo = drawAlCell(g, cr, { time, running: true, fill: alFill, particles: !!p.ion }, t);
      label(tx('Schmelzflusselektrolyse', 'Fused-salt electrolysis'), area.x + 14, area.y + 22, { size: 13, color: t.text, weight: 700 });
      const small = area.w < 420;
      const ls = small ? 9.5 : 10.5;
      // Beschriftungen
      const a0 = geo.anodes[0]!;
      tag(tx('Anode (Kohle) +', 'anode (carbon) +'), a0.x + a0.w / 2, a0.y + 12, { align: 'center', size: ls });
      tag(tx(`Schmelze: Kryolith + Al₂O₃, ${big(CRYOLITE_BATH)} °C`, `Melt: cryolite + Al₂O₃, ${big(CRYOLITE_BATH)} °C`), geo.bath.x + geo.bath.w / 2, geo.bath.y + geo.bath.h * 0.78, { align: 'center', size: ls });
      tag(tx('flüssiges Aluminium = Kathode −', 'liquid aluminium = cathode −'), geo.metal.x + geo.metal.w / 2, geo.metal.y + geo.metal.h / 2 + 1, { align: 'center', size: ls });
      if (p.ion) {
        const lx = area.x + area.w - 12;
        drawIon(g, { ion: 'Al', charge: 3, x: lx - 72, y: area.y + 18, radius: AL_ION_R, colors: atomPalette(t), theme: t, shadow: false });
        drawIon(g, { ion: 'O', charge: -2, x: lx - 31, y: area.y + 18, radius: O_ION_R, colors: atomPalette(t), theme: t, shadow: false });
        label('Al³⁺', lx - 62, area.y + 22, { size: 10 });
        label('O²⁻', lx - 22, area.y + 22, { size: 10 });
      }
      // Teilgleichungen unter der Zelle
      if (wide) {
        let y = cr.y + cr.h + 22;
        formula(tx('Minuspol: Al³⁺ + 3 e⁻ → Al', 'Cathode: Al³⁺ + 3 e⁻ → Al'), area.x + 14, y, { size: 12.5, color: t.series[0] });
        y += 18;
        formula(tx('Pluspol: 2 O²⁻ → O_2 + 4 e⁻;  C + O_2 → CO_2', 'Anode: 2 O²⁻ → O_2 + 4 e⁻;  C + O_2 → CO_2'), area.x + 14, y, { size: 12.5, color: t.series[3] });
        y += 18;
        formula('2 Al_2O_3 + 3 C → 4 Al + 3 CO_2', area.x + 14, y, { size: 13 });
      }

      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      const lines: Line[] = [
        { text: `m(Al) = M · I · t · η / (3 · F)`, color: t.muted },
        { text: tx(`= ${big(cell.mAl)} kg Aluminium`, `= ${big(cell.mAl)} kg aluminium`), bold: true, size: 14, swatch: '#c6cbd0' },
        { text: tx(`Ladung: ${fmt(cell.charge / 1e9, 2)} · 10⁹ C`, `Charge: ${fmt(cell.charge / 1e9, 2)} · 10⁹ C`) },
        { text: tx(`Anodenkohle: ${big(cell.mC)} kg (mindestens), CO_2: ${big(cell.mCO2)} kg`, `Anode carbon: ${big(cell.mC)} kg (at least), CO_2: ${big(cell.mCO2)} kg`) },
        { text: tx(`Strom: ${big(cell.energy)} kWh bei 4,2 V – ${fmt(cell.specific, 1)} kWh je kg`, `Electricity: ${big(cell.energy)} kWh at 4.2 V – ${fmt(cell.specific, 1)} kWh per kg`), bold: true },
        { text: tx(`Ein Haushalt braucht im Jahr etwa 3.000 kWh – so viel wie ${big(3000 / cell.specific)} kg Aluminium.`, `A household uses about 3,000 kWh a year – as much as ${big(3000 / cell.specific)} kg of aluminium.`), color: t.muted },
      ];
      const y1 = card({ x: right.x, y: right.y, w: right.w, h: right.h * (wide ? 0.6 : 0.62) }, tx(`${big(kA)} kA · ${big(hours)} h · ${big(eta * 100)} % Ausbeute`, `${big(kA)} kA · ${big(hours)} h · ${big(eta * 100)} % efficiency`), lines, t.series[0]);
      // Kette Bauxit → Tonerde → Aluminium
      const ky = y1 + 18;
      const kh = right.y + right.h - ky;
      if (kh > 60) {
        label(tx('Für 1 t Aluminium (Richtwerte)', 'For 1 t of aluminium (typical values)'), right.x + 4, ky, { size: 12, color: t.text, weight: 700 });
        const steps: [string, number, string][] = [
          [tx('Bauxit', 'bauxite'), AL_CHAIN.bauxite, '#b0573a'],
          [tx('Tonerde Al₂O₃', 'alumina Al₂O₃'), AL_CHAIN.alumina, '#ecebe6'],
          [tx('Aluminium', 'aluminium'), 1, '#c6cbd0'],
        ];
        const thumbs = ['bauxit', 'tonerde', 'aluminium'];
        const tile = Math.min(34, (kh - 34) / 3 - 4);
        const showThumbs = tile >= 26 && right.w >= 300;
        const bx = right.x + 4 + (showThumbs ? tile + 8 : 0);
        const bw = right.w - 8 - (showThumbs ? tile + 8 : 0);
        const bh = showThumbs ? Math.max(18, tile - 8) : Math.min(18, (kh - 34) / 3 - 6);
        steps.forEach(([n, m, c], i) => {
          const y = ky + 12 + i * (showThumbs ? tile + 6 : bh + 8) + (showThumbs ? (tile - bh) / 2 : 0);
          if (showThumbs) drawPhotoRow(g, [{ img: ctx.images.get(thumbs[i]!) }], { x: right.x + 4, y: y - (tile - bh) / 2, w: tile, h: tile }, { theme: t, maxTile: tile, radius: 6 });
          const w = (bw - 150) * (m / AL_CHAIN.bauxite);
          g.save();
          g.fillStyle = c;
          g.strokeStyle = withAlpha(t.text, 0.35);
          roundRect(g, bx, y, Math.max(6, w), bh, 4);
          g.fill();
          g.stroke();
          g.restore();
          label(`${fmt(m, m === 1 ? 0 : 1)} t ${n}`, bx + Math.max(6, w) + 8, y + bh * 0.72, { size: 11, color: t.text });
        });
        if (kh > 34 + 3 * (showThumbs ? tile + 6 : bh + 8) + 14) {
          g.save();
          g.font = `600 10.5px ${t.font}`;
          g.fillStyle = t.muted;
          wrapText(
            tx(`Kryolith senkt den Schmelzpunkt von ${big(AL2O3_MELT)} °C auf ${big(CRYOLITE_BATH)} °C. Rest: Rotschlamm (≈ ${fmt(AL_CHAIN.redMud, 1)} t).`, `Cryolite lowers the melting point from ${big(AL2O3_MELT)} °C to ${big(CRYOLITE_BATH)} °C. Waste: red mud (≈ ${fmt(AL_CHAIN.redMud, 1)} t).`),
            bx,
            ky + 12 + 3 * (showThumbs ? tile + 6 : bh + 8) + 10,
            bw,
            14,
          );
          g.restore();
        }
      }
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Recycling                                              */
    /* -------------------------------------------------------------- */

    const metalId = () => (METAL_IDS.includes(p.met as MetalId) ? (p.met as MetalId) : 'al');
    const share = () => Math.min(100, Math.max(0, Number(p.quote) || 0)) / 100;

    /** Ersatz ohne Foto (z. B. Kupfererz): ein Brocken mit Unterschrift */
    function drawNode(box: Rect, name: string, color: string): void {
      const g = surface.g;
      const t = th();
      g.save();
      g.strokeStyle = t.grid;
      g.lineWidth = 1;
      roundRect(g, box.x, box.y, box.w, box.h, 8);
      g.stroke();
      const cx = box.x + box.w / 2;
      const cy = box.y + (box.h - 19) / 2 + 2;
      const rad = (box.h - 26) / 2;
      const chunk = [
        [-1.2, 0.35],
        [-0.8, -0.55],
        [-0.1, -1],
        [0.75, -0.65],
        [1.2, 0.15],
        [0.7, 0.85],
        [-0.5, 0.9],
      ];
      g.beginPath();
      chunk.forEach(([x, y], k) => (k ? g.lineTo(cx + x! * rad, cy + y! * rad) : g.moveTo(cx + x! * rad, cy + y! * rad)));
      g.closePath();
      const grad = g.createLinearGradient(cx - rad, cy - rad, cx + rad, cy + rad);
      grad.addColorStop(0, color);
      grad.addColorStop(1, '#2f2a22');
      g.fillStyle = grad;
      g.fill();
      // Bruchflächen
      const facet = (a: number, b: number, color: string) => {
        g.beginPath();
        g.moveTo(cx - rad * 0.1, cy + rad * 0.05);
        g.lineTo(cx + chunk[a]![0]! * rad, cy + chunk[a]![1]! * rad);
        g.lineTo(cx + chunk[b]![0]! * rad, cy + chunk[b]![1]! * rad);
        g.closePath();
        g.fillStyle = color;
        g.fill();
      };
      facet(1, 2, withAlpha('#ffffff', 0.28));
      facet(2, 3, withAlpha('#ffffff', 0.14));
      facet(4, 5, withAlpha('#000000', 0.28));
      facet(5, 6, withAlpha('#000000', 0.18));
      for (let k = 0; k < 7; k++) drawSphere(g, cx + (k % 3 - 1) * rad * 0.5 + (k % 2) * 3, cy + ((k * 5) % 7 - 3) * rad * 0.17, 2.2, k % 3 ? '#3f8f6c' : '#c8a23c', { dark: t.dark });
      g.restore();
      label(name, cx, box.y + box.h - 7, { size: 11, align: 'center' });
    }

    function drawRecycling(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const id = metalId();
      const s = share();
      const rec = RECYCLE[id];
      const mix = recycleMix(id, s);
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.42, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.4 };
      stage(area);
      // Kreislauf: vier Foto-Kacheln auf einer Ellipse (Erz oben, Metall rechts, Produkt unten, Schrott links)
      const cx = area.x + area.w / 2;
      const loopTop = area.y + 28;
      const loopBot = area.y + area.h - 26;
      const cy = (loopTop + loopBot) / 2;
      const th2 = Math.min(wide ? 104 : 74, (loopBot - loopTop) * 0.32);
      const tw = Math.max(th2, Math.min(96, area.w * 0.25));
      const Rx = Math.min(area.w / 2 - tw / 2 - 10, wide ? 160 : 135);
      const Ry = Math.min((loopBot - loopTop - th2) / 2, Rx * 1.15);
      const names = [tx('Erz', 'ore'), rec.name[lang()], tx('Produkt', 'product'), tx('Schrott', 'scrap')];
      const pos = names.map((_, i) => ({ x: cx + Rx * Math.cos((i - 1) * (Math.PI / 2)), y: cy + Ry * Math.sin((i - 1) * (Math.PI / 2)) }));
      const inTile = (x: number, y: number) => pos.some((q) => Math.abs(x - q.x) < tw / 2 + 5 && Math.abs(y - q.y) < th2 / 2 + 5);
      // Pfeile: Erz → Metall (Primär), Metall → Produkt, Produkt → Schrott; nur zwischen den Kacheln
      const arc = (i: number, w: number, color: string) => {
        const pts: { x: number; y: number }[] = [];
        for (let k = 0; k <= 60; k++) {
          const a = (i - 1 + k / 60) * (Math.PI / 2);
          const q = { x: cx + Rx * Math.cos(a), y: cy + Ry * Math.sin(a) };
          if (!inTile(q.x, q.y)) pts.push(q);
        }
        if (pts.length < 3) return;
        const end = pts[pts.length - 1]!;
        const before = pts[pts.length - 3]!;
        g.save();
        g.strokeStyle = color;
        g.lineWidth = w;
        g.beginPath();
        pts.slice(0, -2).forEach((q, k) => (k ? g.lineTo(q.x, q.y) : g.moveTo(q.x, q.y)));
        g.stroke();
        g.restore();
        arrow(g, before.x, before.y, end.x, end.y, color, Math.min(w, 4), 8 + w);
      };
      arc(0, 2 + 10 * (1 - s), withAlpha(t.series[1]!, 0.8));
      arc(1, 6, withAlpha(t.text, 0.5));
      arc(2, 6, withAlpha(t.text, 0.5));
      // Recycling-Pfeil quer durch den Kreis: Schrott → Metall
      const from = { x: pos[3]!.x + tw / 2 + 2, y: pos[3]!.y };
      const to = { x: pos[1]!.x - tw / 2 - 2, y: pos[1]!.y };
      const ctrl = { x: cx, y: cy - Ry * 0.4 };
      g.save();
      g.strokeStyle = withAlpha(t.series[2]!, 0.85);
      g.lineWidth = 2 + 10 * s;
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.quadraticCurveTo(ctrl.x, ctrl.y, to.x - 8, to.y - (8 * (to.y - ctrl.y)) / (to.x - ctrl.x));
      g.stroke();
      g.restore();
      const dl = Math.hypot(to.x - ctrl.x, to.y - ctrl.y) || 1;
      arrow(g, to.x - (14 * (to.x - ctrl.x)) / dl, to.y - (14 * (to.y - ctrl.y)) / dl, to.x, to.y, withAlpha(t.series[2]!, 0.85), 2, 10 + 9 * s);
      pos.forEach((q, i) => {
        const box = { x: q.x - tw / 2, y: q.y - th2 / 2, w: tw, h: th2 };
        g.save();
        g.fillStyle = t.bg;
        roundRect(g, box.x, box.y, box.w, box.h, 8);
        g.fill();
        g.restore();
        const key = REC_PHOTOS[id][i]!;
        if (!drawPhotoTile(g, ctx.images.get(key), box, { theme: t, caption: names[i]! })) drawNode(box, names[i]!, i === 0 ? '#8a7a3a' : rec.color);
        // Schrottplatz ist ein Querformat: Haufen rechts groß ausschneiden statt als schmaler Streifen
        const yard = key === 'schrott-fe' ? ctx.images.get(key) : null;
        if (yard) {
          const inner = { x: box.x + 4, y: box.y + 4, w: box.w - 8, h: box.h - 23 };
          const sh = yard.naturalHeight * 0.72;
          const sw = Math.min(yard.naturalWidth, (sh * inner.w) / inner.h);
          g.save();
          roundRect(g, inner.x, inner.y, inner.w, inner.h, 4);
          g.clip();
          g.drawImage(yard, yard.naturalWidth - sw, 0, sw, sh, inner.x, inner.y, inner.w, inner.h);
          if (t.dark) {
            g.fillStyle = withAlpha(t.bg, 0.3);
            g.fillRect(inner.x, inner.y, inner.w, inner.h);
          }
          g.restore();
        }
        if (i === 1) {
          g.save();
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2.5;
          roundRect(g, box.x, box.y, box.w, box.h, 8);
          g.stroke();
          g.restore();
        }
      });
      label(tx(`primär: ${rec.route.primary.de}`, `primary: ${rec.route.primary.en}`), area.x + 12, area.y + 18, { size: 11, color: t.series[1] });
      label(tx(`recycelt: ${rec.route.recycled.de}`, `recycled: ${rec.route.recycled.en}`), area.x + 12, area.y + area.h - 10, { size: 11, color: t.series[2] });
      // Anteil zwischen Schrott und Metall; passt er nicht in die Lücke, zweizeilig
      const gap = 2 * Rx - tw - 8;
      const whole = `${big(s * 100)} % ${tx('aus Schrott', 'from scrap')}`;
      const rows = textW(whole, 13, 800) <= gap ? [whole] : [`${big(s * 100)} %`, tx('aus Schrott', 'from scrap')];
      rows.forEach((row, k) => label(row, cx, cy + Ry * 0.3 + k * 16, { size: 13, align: 'center', color: t.series[2], weight: 800 }));

      // Balken
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      const chartH = right.h * (wide ? 0.5 : 0.48);
      const groups = METAL_IDS;
      const gw = right.w / groups.length;
      const maxE = Math.max(...groups.map((m) => RECYCLE[m].ePrimary));
      const top = right.y + 30;
      const base = right.y + chartH;
      label(tx('Energie je kg (MJ)', 'Energy per kg (MJ)'), right.x + 4, right.y + 14, { size: 12, color: t.text, weight: 700 });
      groups.forEach((m, i) => {
        const d = RECYCLE[m];
        const x = right.x + i * gw + gw * 0.12;
        const bw = gw * 0.24;
        const sel = m === id;
        const hOf = (e: number) => Math.max(2, ((base - top - 16) * Math.sqrt(e)) / Math.sqrt(maxE));
        const bars: [number, string][] = [
          [d.ePrimary, withAlpha(t.series[1]!, sel ? 0.85 : 0.35)],
          [d.eRecycled, withAlpha(t.series[2]!, sel ? 0.85 : 0.35)],
        ];
        bars.forEach(([e, c], k) => {
          const h = hOf(e);
          g.save();
          g.fillStyle = c;
          roundRect(g, x + k * (bw + 4), base - h, bw, h, 3);
          g.fill();
          g.restore();
          label(big(e), x + k * (bw + 4) + bw / 2, base - h - 4, { size: 10, align: 'center', color: sel ? t.text : t.muted });
        });
        if (sel) {
          const h = hOf(mix.energy);
          g.save();
          g.strokeStyle = t.series[0]!;
          g.lineWidth = 2;
          g.setLineDash([4, 3]);
          g.strokeRect(x + 2 * (bw + 4), base - h, bw, h);
          g.restore();
          label(big(mix.energy), x + 2 * (bw + 4) + bw / 2, base - h - 4, { size: 10, align: 'center', color: t.series[0] });
        }
        label(d.name[lang()], x + bw * 1.5, base + 14, { size: 11, align: 'center', color: sel ? t.text : t.muted, weight: sel ? 800 : 600 });
        hits.push({ id: `met:${m}`, rect: { x: right.x + i * gw, y: top, w: gw, h: base - top + 18 }, label: d.name[lang()] });
      });
      // Legende
      const ly = base + 32;
      const leg: [string, string][] = [
        [t.series[1]!, tx('aus Erz', 'from ore')],
        [t.series[2]!, tx('aus Schrott', 'from scrap')],
        [t.series[0]!, tx('deine Mischung', 'your mix')],
      ];
      let lx = right.x + 4;
      for (const [c, n] of leg) {
        g.save();
        g.fillStyle = c;
        g.fillRect(lx, ly - 8, 10, 10);
        g.restore();
        label(n, lx + 14, ly + 1, { size: 10.5 });
        lx += textW(n, 10.5) + 30;
      }
      const ex = recycleMix(id, 0);
      const lines: Line[] = [
        { text: tx(`Energie: ${fmt(mix.energy, 1)} MJ/kg statt ${fmt(rec.ePrimary, 0)} MJ/kg`, `Energy: ${fmt(mix.energy, 1)} MJ/kg instead of ${fmt(rec.ePrimary, 0)} MJ/kg`), bold: true, swatch: t.series[0] },
        { text: tx(`CO_2: ${fmt(mix.co2, 1)} kg/kg statt ${fmt(rec.co2Primary, 1)} kg/kg`, `CO_2: ${fmt(mix.co2, 1)} kg/kg instead of ${fmt(rec.co2Primary, 1)} kg/kg`) },
        { text: tx(`Recycling spart bis zu ${big(energySaving(id) * 100)} % der Energie.`, `Recycling saves up to ${big(energySaving(id) * 100)} % of the energy.`), color: t.series[2] },
        {
          text: tx(
            `${rec.item.de}: neu ${fmt(ex.itemPrimaryKWh, 2)} kWh, recycelt ${fmt(ex.itemRecycledKWh, 3)} kWh – eine 10-W-LED leuchtet damit ${big(ledHours(ex.itemPrimaryKWh))} h bzw. ${big(ledHours(ex.itemRecycledKWh))} h.`,
            `${rec.item.en}: new ${ex.itemPrimaryKWh.toFixed(2)} kWh, recycled ${ex.itemRecycledKWh.toFixed(3)} kWh – a 10 W LED shines for ${big(ledHours(ex.itemPrimaryKWh))} h or ${big(ledHours(ex.itemRecycledKWh))} h.`,
          ),
          color: t.muted,
        },
        { text: tx('Richtwerte; sie hängen von Anlage und Strommix ab.', 'Typical values; they depend on plant and electricity mix.'), color: t.muted, size: 10.5 },
      ];
      card({ x: right.x, y: ly + 12, w: right.w, h: right.y + right.h - ly - 12 }, `${rec.name[lang()]}: ${big(s * 100)} % ${tx('aus Schrott', 'from scrap')}`, lines, t.series[2]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    let task: Task = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    function drawQuiz(W: number, H: number): void {
      hits = [];
      sheet.draw(W, H, {
        n: p.qn,
        advanced: task.level !== 1,
        note: task.predict ? tx('erst vermuten', 'predict first') : undefined,
        question: task.text[lang()],
        choices: task.choices?.map((c) => c[lang()]),
        unit: task.unit,
        answer: String(p.qa ?? ''),
        badInput,
        verdict,
        tries,
        solution: task.solution[lang()],
        score,
      });
    }

    function runCheck(): void {
      const r = checkTask(task, String(p.qa ?? ''));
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
    /* Tippen, Tastatur                                                */
    /* -------------------------------------------------------------- */

    const inRect = (r: Rect, x: number, y: number) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;

    const tap = (id: string) => {
      const [kind, val] = id.split(':');
      if (kind === 'ox') ctx.set({ ox: val as OxideId });
      else if (kind === 'zone') ctx.set({ zone: val as ZoneId });
      else if (kind === 'met') ctx.set({ met: val as MetalId });
    };

    new TapTarget(surface, {
      hit: (x, y) => {
        for (const h of hits) if (inRect(h.rect, x, y)) return h.id;
        return null;
      },
      onTap: tap,
    });

    const keyTargets = () => {
      const list: KeyTarget[] = hits.map((h) => ({ id: h.id, label: h.label, rect: h.rect, activate: () => tap(h.id) }));
      ctx.setKeyTargets(list);
    };

    /* -------------------------------------------------------------- */
    /* Ergebnisse                                                      */
    /* -------------------------------------------------------------- */

    const plainEq = (s: string) => plain(s);

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['gleichung', 'ergebnis', 'dh', 'ab', 'zoneT', 'erz', 'co2', 'kohlenstoff', 'sauerstoff', 'alu', 'energie', 'spar', 'score']) show(k, null);
      if (m === 'reduktion') {
        const r = reduction(oxId(), agId(), toK(tempC()));
        show('gleichung', plainEq(r.equation));
        show('ergebnis', r.works ? tx('reagiert', 'reacts') : tx('keine Reaktion', 'no reaction'));
        if (r.works) show('dh', `${signed(r.dH)} kJ`);
        const from = minTemperatureC(oxId(), agId(), 200, 2400);
        show('ab', from === null ? tx('nicht bis 2400 °C', 'not up to 2400 °C') : `${big(from)} °C`);
      } else if (m === 'hochofen') {
        const z = ZONES[zoneId()];
        show('zoneT', `${big(z.tMin)}–${big(z.tMax)} °C`);
        const b = furnaceBalance(Number(p.tag) || 10000);
        show('erz', `${big(b.ore)} t`);
        show('co2', `${big(b.co2)} t ${tx('je Tag', 'per day')}`);
      } else if (m === 'stahl') {
        const melt = meltAt(blowTime());
        show('kohlenstoff', `${fmt(melt.c, 2)} %`);
        show('sauerstoff', `${fmt(oxygenNeeded(Number(p.ms) || 300, meltAt(0), melt) / 1000, 1)} t`);
      } else if (m === 'aluminium') {
        const c = alCell(Number(p.ia) || 300, Number(p.zt) || 24, (Number(p.eta) || 95) / 100);
        show('alu', `${big(c.mAl)} kg`);
        show('energie', `${big(c.energy)} kWh (${fmt(c.specific, 1)} kWh/kg)`);
        show('co2', `${big(c.mCO2)} kg`);
      } else if (m === 'recycling') {
        const mx = recycleMix(metalId(), share());
        show('energie', `${fmt(mx.energy, 1)} MJ/kg`);
        show('co2', `${fmt(mx.co2, 1)} kg/kg`);
        show('spar', `${big((1 - mx.energy / RECYCLE[metalId()].ePrimary) * 100)} %`);
      } else show('score', `${score.right} / ${score.all}`);
    }

    void PIG_COMPOSITION;
    void alSpecificIdeal;
    void ANODE_REAL;
    void boudouardT;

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
        if (fresh) react = -1;
        else if ((changed.has('ox') || changed.has('rm') || changed.has('temp')) && react >= 0) {
          // schon erhitzt: Versuch mit den neuen Stoffen gleich wiederholen
          react = 0;
          ctx.clock.play();
        }
        if (fresh || changed.has('bz') || changed.has('mode')) {
          if (!blowing) blowLive = Math.min(BLOW_MAX, Math.max(0, Number(p.bz) || 0));
        }
        if (fresh || changed.has('ia') || changed.has('zt') || changed.has('eta')) alFill = 0;
        const m = mode();
        if (m !== 'stahl') blowing = false;
        const key = { reduktion: 'canvasRed', hochofen: 'canvasFurnace', stahl: 'canvasSteel', aluminium: 'canvasAl', recycling: 'canvasRec', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'task') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'heat') {
          react = 0;
          ctx.clock.play();
        } else if (id === 'blow') {
          if (blowing) {
            blowing = false;
            ctx.set({ bz: Math.round(blowLive * 2) / 2 });
            return;
          }
          blowLive = Number(p.bz) >= BLOW_MAX ? 0 : Math.min(BLOW_MAX, Math.max(0, Number(p.bz) || 0));
          blowing = true;
          ctx.clock.play();
        } else if (id === 'blowreset') {
          blowing = false;
          blowLive = 0;
          ctx.set({ bz: 0 });
          return;
        } else if (id === 'znext') {
          const i = ZONE_IDS.indexOf(zoneId());
          ctx.set({ zone: ZONE_IDS[(i + 1) % ZONE_IDS.length]! });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        const m = mode();
        if (!ANIMATED.includes(m)) {
          ctx.clock.pause();
          return;
        }
        time += d;
        if (m === 'reduktion' && react >= 0 && react < 1) react = Math.min(1, react + d / REACT_TIME);
        if (m === 'stahl' && blowing) {
          blowLive += d * BLOW_SPEED;
          const target = blowTimeFor(STEELS[steelId()].c);
          if (blowLive >= BLOW_MAX || (target !== null && blowLive >= target && Number(p.bz) < target)) {
            blowLive = Math.min(BLOW_MAX, target !== null && Number(p.bz) < target ? target : BLOW_MAX);
            blowing = false;
            ctx.set({ bz: Math.round(blowLive * 2) / 2 });
            ctx.announce(tx('Blasen angehalten.', 'Blowing stopped.'));
          }
          updateReadouts();
        }
        if (m === 'aluminium') alFill = Math.min(1, alFill + d / 12);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        if (mode() !== 'ueben') sheet.leave();
        const m = mode();
        if (m === 'reduktion') drawReduction(W, H);
        else if (m === 'hochofen') drawFurnace(W, H);
        else if (m === 'stahl') drawSteel(W, H);
        else if (m === 'aluminium') drawAluminium(W, H);
        else if (m === 'recycling') drawRecycling(W, H);
        else drawQuiz(W, H);
        if (m !== 'ueben') keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});

/** Formel ohne Unterstriche, mit Tiefzahlen */
function plain(s: string): string {
  const sub: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  return s.replace(/_\{?(\d+)\}?/g, (_, d: string) => [...d].map((c) => sub[c] ?? c).join(''));
}
