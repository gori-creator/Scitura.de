import { defineSimulation, drawCard, drawPhotoRow, measureSubText, prefersReducedMotion, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import { elementBySymbol, type ChemTheme } from '../../../sim-core/chem';
import { arcEnd, arcPoint, deviceGeom, drawAtomGrid, drawChain, drawDevice, drawSpectrum, label, type DeviceGeom, type Stick } from './draw';
import {
  atomCounts,
  averageMass,
  B_MAX,
  B_MIN,
  basePeak,
  checkTask,
  detectorSignal,
  fieldFor,
  hydrogenCount,
  ionAtDetector,
  ISO_ELEMENTS,
  isotopePattern,
  ISOTOPES,
  lossInfo,
  mainIsotope,
  makeTask,
  MOLECULE_IDS,
  MOLECULES,
  molecularPeak,
  mzAt,
  patternFormula,
  patternMass,
  patternName,
  patternValid,
  P13C,
  P37CL,
  P81BR,
  R0,
  radius,
  SAMPLE_IDS,
  sampleMaxMz,
  SAMPLES,
  speed,
  spectrum,
  U_MAX,
  U_MIN,
  Z_OF,
  type IsoElement,
  type MoleculeId,
  type Peak,
  type SampleId,
  type Task,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'geraet' | 'isotope' | 'muster' | 'spektrum' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string; size?: number };
type Hit = { id: string; rect: Rect; label: string };

/** Ion in der Animation */
interface Flyer {
  /** Index in der Ionenliste der Probe */
  i: number;
  /** zurückgelegter Weg in Pixeln */
  d: number;
}

/** Dauer eines Magnetfeld-Durchlaufs in s */
const SCAN_TIME = 8;

/** Foto des Elements als Stoff (Schlüssel in `images`); N, O und Ar bewusst ohne Foto. */
const ISO_PHOTOS: Partial<Record<string, string>> = { C: 'graphit', Ne: 'neon', Mg: 'magnesium', Si: 'silicium', S: 'schwefel', Cl: 'chlor', K: 'kalium', Cu: 'kupfer', Zn: 'zink', Br: 'brom', Ag: 'silber', Pb: 'blei' };

export default defineSimulation({
  id: 'massenspektrometrie',
  images: {
    graphit: 'probe-graphit.webp',
    neon: 'neonroehre.webp',
    magnesium: 'magnesium.webp',
    silicium: 'silicium.webp',
    schwefel: 'probe-schwefel.webp',
    chlor: 'ampulle-chlor.webp',
    kalium: 'kalium.webp',
    kupfer: 'probe-kupfer.webp',
    zink: 'blech-zink.webp',
    brom: 'ampulle-brom.webp',
    silber: 'blech-silber.webp',
    blei: 'blech-blei.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'geraet',
  layout: { aspect: 1.55, aspectNarrow: 0.5, aspectPhone: 0.5 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'geraet', label: L('Gerät', 'Instrument') },
        { value: 'isotope', label: L('Isotope', 'Isotopes') },
        { value: 'muster', label: L('Isotopenmuster', 'Isotope patterns') },
        { value: 'spektrum', label: L('Spektrum lesen', 'Reading spectra') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'geraet',
    },
    {
      key: 'pr',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: SAMPLE_IDS.map((id) => ({ value: id, label: SAMPLES[id].name })),
      default: 'ne',
      visibleIf: (v) => v.mode === 'geraet',
    },
    { key: 'u', type: 'number', label: L('Beschleunigungsspannung U', 'Accelerating voltage U'), unit: 'V', min: U_MIN, max: U_MAX, step: 100, default: 2000, visibleIf: (v) => v.mode === 'geraet' },
    { key: 'b', type: 'number', label: L('Magnetfeld B', 'Magnetic field B'), unit: 'T', min: B_MIN, max: B_MAX, step: 0.001, default: 0.192, visibleIf: (v) => v.mode === 'geraet' },
    { key: 'bahn', type: 'boolean', label: L('Bahnen aller Ionen zeigen', 'Show paths of all ions'), default: true, visibleIf: (v) => v.mode === 'geraet' },
    {
      key: 'el',
      type: 'choice',
      label: L('Element', 'Element'),
      options: ISO_ELEMENTS.map((s) => ({ value: s, label: elName(s) })),
      default: 'Cl',
      visibleIf: (v) => v.mode === 'isotope',
    },
    { key: 'nc', type: 'number', label: L('Kohlenstoffatome', 'Carbon atoms'), min: 0, max: 10, step: 1, default: 1, visibleIf: (v) => v.mode === 'muster' },
    { key: 'ncl', type: 'number', label: L('Chloratome', 'Chlorine atoms'), min: 0, max: 4, step: 1, default: 2, visibleIf: (v) => v.mode === 'muster' },
    { key: 'nbr', type: 'number', label: L('Bromatome', 'Bromine atoms'), min: 0, max: 3, step: 1, default: 0, visibleIf: (v) => v.mode === 'muster' },
    {
      key: 'mol',
      type: 'choice',
      label: L('Molekül', 'Molecule'),
      options: MOLECULE_IDS.map((id) => ({ value: id, label: MOLECULES[id].name })),
      default: 'propanon',
      visibleIf: (v) => v.mode === 'spektrum',
    },
    { key: 'vgl', type: 'boolean', label: L('Isomer zum Vergleich', 'Compare with isomer'), default: false, visibleIf: (v) => v.mode === 'spektrum' && !!MOLECULES[v.mol as MoleculeId]?.partner },
    { key: 'pk', type: 'number', label: L('Gewählter Peak (m/z)', 'Selected peak (m/z)'), min: 0, max: 200, step: 1, default: 0, visibleIf: (v) => v.mode === 'spektrum' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'scan', label: L('Magnetfeld durchfahren', 'Sweep the magnetic field'), primary: true, visibleIf: (v) => v.mode === 'geraet' },
    { id: 'next', label: L('Nächstes Ion zum Detektor', 'Next ion to the detector'), visibleIf: (v) => v.mode === 'geraet' },
    { id: 'clear', label: L('Spektrum löschen', 'Clear spectrum'), visibleIf: (v) => v.mode === 'geraet' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'task', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'geraet'
      ? L('Stelle B so ein, dass ein Ion durch den Spalt in den Detektor fliegt – oder fahre das Magnetfeld durch.', 'Set B so that an ion flies through the slit into the detector – or sweep the magnetic field.')
      : v.mode === 'isotope'
        ? L('Wähle ein Element. Tippe einen Peak an: Wie viele Neutronen hat dieses Isotop?', 'Choose an element. Tap a peak: how many neutrons does this isotope have?')
        : v.mode === 'muster'
          ? L('Ändere die Zahl der Chlor- und Bromatome und beobachte das Muster bei M, M+2, M+4 …', 'Change the number of chlorine and bromine atoms and watch the pattern at M, M+2, M+4 …')
          : v.mode === 'spektrum'
            ? L('Tippe einen Peak an: Welches Bruchstück ist es, was wurde abgespalten?', 'Tap a peak: which fragment is it, what was lost?')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'mzdet', label: L('m/z am Detektor', 'm/z at the detector') },
    { key: 'feld', label: L('Magnetfeld', 'Magnetic field') },
    { key: 'ion', label: L('Ion am Detektor', 'Ion at the detector') },
    { key: 'mittel', label: L('Mittlere Atommasse', 'Average atomic mass') },
    { key: 'haeufig', label: L('Häufigstes Isotop', 'Most common isotope') },
    { key: 'formel', label: L('Formel', 'Formula') },
    { key: 'masse', label: L('Molekül-Ion M', 'Molecular ion M') },
    { key: 'm2', label: L('M+2 : M', 'M+2 : M') },
    { key: 'basis', label: L('Basispeak', 'Base peak') },
    { key: 'peak', label: L('Gewählter Peak', 'Selected peak') },
    { key: 'verlust', label: L('Abgespalten', 'Lost') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'neon', label: L('Neon: drei Isotope', 'Neon: three isotopes'), values: { mode: 'geraet', pr: 'ne', u: 2000, b: 0.192, bahn: true } },
    { id: 'chlorgas', label: L('Chlorgas im Gerät', 'Chlorine gas in the instrument'), values: { mode: 'geraet', pr: 'cl2', u: 2000, b: 0.254, bahn: true } },
    { id: 'luft', label: L('Luft analysieren', 'Analysing air'), values: { mode: 'geraet', pr: 'luft', u: 2000, b: 0.227, bahn: true } },
    { id: 'chlor', label: L('Chlor: mittlere Atommasse', 'Chlorine: average atomic mass'), values: { mode: 'isotope', el: 'Cl' } },
    { id: 'zink', label: L('Zink: fünf Isotope', 'Zinc: five isotopes'), values: { mode: 'isotope', el: 'Zn' } },
    { id: 'brom', label: L('Brom: Muster 1 : 1', 'Bromine: pattern 1 : 1'), values: { mode: 'muster', nc: 1, ncl: 0, nbr: 1 } },
    { id: 'dcm', label: L('Dichlormethan: 9 : 6 : 1', 'Dichloromethane: 9 : 6 : 1'), values: { mode: 'muster', nc: 1, ncl: 2, nbr: 0 } },
    { id: 'propanon', label: L('Propanon: Basispeak 43', 'Propanone: base peak 43'), values: { mode: 'spektrum', mol: 'propanon', vgl: false, pk: 43 } },
    { id: 'aldehyd', label: L('Propanal oder Propanon?', 'Propanal or propanone?'), values: { mode: 'spektrum', mol: 'propanal', vgl: true, pk: 29 } },
    { id: 'butan', label: L('Butan oder 2-Methylpropan?', 'Butane or 2-methylpropane?'), values: { mode: 'spektrum', mol: 'butan', vgl: true, pk: 29 } },
    { id: 'toluol', label: L('Toluol: m/z = 91', 'Toluene: m/z = 91'), values: { mode: 'spektrum', mol: 'toluol', vgl: false, pk: 91 } },
    { id: 'bromethan', label: L('Bromethan: zwei Molekül-Ionen', 'Bromoethane: two molecular ions'), values: { mode: 'spektrum', mol: 'bromethan', vgl: false, pk: 110 } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Massenspektrometrie',
      canvasDev: 'Sektorfeld-Massenspektrometer im Schnitt: Ionenquelle, Beschleunigungsplatten, Magnetfeld mit Ionenbahnen, Spalt und Detektor; daneben das gemessene Spektrum',
      canvasIso: 'Massenspektrum eines Elements mit seinen Isotopen, Rechnung der mittleren Atommasse und Teilchenbild aus 100 Atomen',
      canvasPat: 'Isotopenmuster eines Moleküls mit Chlor- und Bromatomen als Balken bei M, M+1, M+2 und mehr; daneben die Wahrscheinlichkeiten',
      canvasSpec: 'Vereinfachtes Massenspektrum eines Moleküls mit Molekül-Ion und Bruchstücken; darunter die Struktur mit dem gewählten Bruchstück',
      canvasQuiz: 'Übungsaufgabe zur Massenspektrometrie',
    },
    en: {
      canvas: 'Mass spectrometry',
      canvasDev: 'Sector-field mass spectrometer in section: ion source, accelerating plates, magnetic field with ion paths, slit and detector; next to it the measured spectrum',
      canvasIso: 'Mass spectrum of an element with its isotopes, calculation of the average atomic mass and a particle picture of 100 atoms',
      canvasPat: 'Isotope pattern of a molecule with chlorine and bromine atoms as bars at M, M+1, M+2 and more; next to it the probabilities',
      canvasSpec: 'Simplified mass spectrum of a molecule with molecular ion and fragments; below it the structure with the selected fragment',
      canvasQuiz: 'Practice task on mass spectrometry',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(800, 520);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const fmt = (x: number, d = 1) => ctx.fmt.fixed(x, d);
    const num = (x: number) => ctx.fmt.fixed(Math.round(x), 0);

    let hits: Hit[] = [];
    let time = 0;
    /* Gerät */
    let flyers: Flyer[] = [];
    let spawnAcc = 0;
    let seed = 11;
    let scanning = false;
    let scanMz = 0;
    let trace: { mz: number; s: number }[] = [];
    /** am Detektor schon gemessene Ionen (m/z) */
    let found = new Set<number>();
    /** Auftreffpunkte (kurz aufleuchtend) */
    let flashes: { i: number; y: number; age: number }[] = [];
    /** gezählte Ionen am Detektor (für das Aufleuchten) */
    let detGlow = 0;
    /* Isotope */
    let isoSel: number | null = null;
    /* Üben */
    let task: Task = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0 };

    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return seed / 2147483647;
    };

    /* -------------------------------------------------------------- */
    /* Zeichenhilfen                                                   */
    /* -------------------------------------------------------------- */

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

    /** Karte mit Titel und Zeilen (Absätze nur ganz); gibt die Unterkante zurück */
    function card(r: Rect, title: string, lines: Line[], accent?: string): number {
      const g = surface.g;
      const t = th();
      const pad = 12;
      const rows: (Line & { indent: boolean; lh: number; first: boolean; block: number })[] = [];
      for (const ln of lines) {
        const size = ln.size ?? 12;
        const font = `${ln.bold ? 700 : 500} ${size}px ${t.font}`;
        const maxW = r.w - 2 * pad - (ln.swatch ? 18 : 0);
        const parts = splitLines(ln.text, maxW, font);
        parts.forEach((part, i) => rows.push({ ...ln, text: part, swatch: i === 0 ? ln.swatch : undefined, indent: !!ln.swatch, lh: size + 5, first: i === 0, block: parts.length * (size + 5) }));
      }
      const need = 38 + rows.reduce((s, x) => s + x.lh, 0);
      r = { ...r, h: Math.min(r.h, need) };
      if (r.h < 40) return r.y;
      drawCard(g, r, t, accent ?? t.series[0]);
      let y = r.y + pad + 12;
      formula(title, r.x + pad, y, { size: 13, maxW: r.w - 2 * pad });
      y += 6;
      for (const ln of rows) {
        if (ln.first && y + ln.block > r.y + r.h - 3) break;
        y += ln.lh;
        let x = r.x + pad;
        if (ln.swatch) {
          g.save();
          g.fillStyle = ln.swatch;
          g.strokeStyle = withAlpha(t.text, 0.35);
          g.beginPath();
          g.arc(x + 6, y - 4, 6, 0, Math.PI * 2);
          g.fill();
          g.stroke();
          g.restore();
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

    /** Auswahlknopf (Kachel) */
    function chip(r: Rect, text: string, on: boolean, id: string, hitLabel: string, color?: string): void {
      const g = surface.g;
      const t = th();
      const c = color ?? t.series[0]!;
      g.save();
      g.fillStyle = on ? withAlpha(c, t.dark ? 0.3 : 0.16) : withAlpha(t.text, 0.04);
      g.strokeStyle = on ? c : withAlpha(t.text, 0.2);
      g.lineWidth = on ? 2 : 1;
      roundRect(g, r.x, r.y, r.w, r.h, 7);
      g.fill();
      g.stroke();
      g.restore();
      formula(text, r.x + r.w / 2, r.y + r.h / 2, { size: Math.min(14, r.h * 0.45), align: 'center', color: on ? t.text : t.muted, maxW: r.w - 6 });
      hits.push({ id, rect: r, label: hitLabel });
    }

    const wideOf = (W: number, H: number) => W >= 600 && W / H >= 1.1;

    /* -------------------------------------------------------------- */
    /* Ansicht: Gerät                                                  */
    /* -------------------------------------------------------------- */

    const sampleId = () => (SAMPLE_IDS.includes(p.pr as SampleId) ? (p.pr as SampleId) : 'ne');
    const voltage = () => Math.min(U_MAX, Math.max(U_MIN, Number(p.u) || 2000));
    /** Magnetfeld: beim Durchfahren das laufende, sonst der Regler */
    const field = () => (scanning ? fieldFor(scanMz, voltage()) : Math.min(B_MAX, Math.max(B_MIN, Number(p.b) || 0.192)));
    const ionColor = (i: number) => th().series[i % th().series.length]!;

    /** Pfadlänge der geraden Strecke (Quelle → Feld) */
    const straight = (geo: DeviceGeom) => geo.ex - (geo.src.x + geo.src.w / 2);

    /** Neues Ion auswählen, gewichtet nach Häufigkeit (seltene etwas häufiger gezeigt) */
    function pickIon(): number {
      const ions = SAMPLES[sampleId()].ions;
      const w = ions.map((i) => Math.max(1.5, i.rel));
      let x = rand() * w.reduce((s, v) => s + v, 0);
      for (let i = 0; i < w.length; i++) {
        x -= w[i]!;
        if (x <= 0) return i;
      }
      return ions.length - 1;
    }

    /** Animationsgeschwindigkeit in px/s (schwere Ionen langsamer) */
    const flySpeed = (m: number) => 230 * Math.sqrt(20 / m) * Math.sqrt(voltage() / 2000);

    let lastGeo: DeviceGeom | null = null;

    function drawDeviceView(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const id = sampleId();
      const sample = SAMPLES[id];
      const U = voltage();
      const B = field();
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.57, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.56 };
      stage(area);
      const geo = deviceGeom({ x: area.x + 4, y: area.y + 40, w: area.w - 8, h: area.h - 44 }, R0);
      lastGeo = geo;
      // Titel
      const fw = formula(sample.formula, area.x + 14, area.y + 20, { size: 17 });
      label(g, t, sample.name[lang()], area.x + 22 + fw, area.y + 25, { size: 12 });
      const sig = detectorSignal(id, U, B);
      drawDevice(
        g,
        geo,
        {
          U,
          B,
          signal: sig,
          time,
          dark: t.dark,
          labels: {
            source: tx('1 Ionisieren', '1 Ionise'),
            accel: tx('2 Beschleunigen', '2 Accelerate'),
            field: tx('3 Ablenken', '3 Deflect'),
            detector: tx('4 Nachweisen', '4 Detect'),
            plate: '',
            sample: tx('Probe', 'Sample'),
          },
          bText: `B = ${fmt(B, 3)} T`,
          uText: `U = ${num(U)} V`,
        },
        t,
      );
      const ions = sample.ions;
      const mzDet = mzAt(B, U);
      // Legende der Ionen im freien Bereich links
      const legX = area.x + 14;
      const legW = geo.det.x - legX - 10;
      if (legW >= 96) {
        let ly = area.y + 62;
        label(g, t, tx('Ionen der Probe', 'Ions in the sample'), legX, ly, { size: 11, weight: 700, color: t.text });
        ly += 18;
        ions.forEach((ion, i) => {
          if (ly > geo.src.y - 28) return;
          g.save();
          g.fillStyle = ionColor(i);
          g.beginPath();
          g.arc(legX + 5, ly - 4, 4.5, 0, Math.PI * 2);
          g.fill();
          g.restore();
          label(g, t, `${uni(ion.ion)}  ${ion.mz}`, legX + 14, ly, { size: 12, color: Math.abs(ion.mz - mzDet) <= 0.3 ? t.text : t.muted, weight: Math.abs(ion.mz - mzDet) <= 0.3 ? 800 : 600 });
          ly += 17;
        });
      }
      // Bahnen aller Ionen (dünn)
      if (p.bahn) {
        const plateLabels: number[] = [];
        ions.forEach((ion, i) => {
          const rp = radius(ion.mz, U, B) * geo.k;
          const end = arcEnd(geo, rp);
          const hit = Math.abs(ion.mz - mzDet) <= 0.3;
          g.save();
          g.strokeStyle = withAlpha(ionColor(i), hit ? 0.9 : 0.45);
          g.lineWidth = hit ? 2 : 1.2;
          if (!hit) g.setLineDash([4, 4]);
          g.beginPath();
          g.moveTo(geo.src.x + geo.src.w / 2, geo.ey);
          g.lineTo(geo.ex, geo.ey);
          for (let k = 0; k <= 40; k++) {
            const q = arcPoint(geo, rp, (end.theta * k) / 40);
            g.lineTo(q.x, q.y);
          }
          if (hit && !end.wall) g.lineTo(geo.det.x + geo.det.w / 2, geo.slitY);
          g.stroke();
          g.restore();
          // Auftreffpunkt auf der Ebene (mit m/z)
          if (!end.wall && !hit) {
            const y = geo.ey - 2 * rp;
            if (y < geo.ey - 14) {
              g.save();
              g.fillStyle = ionColor(i);
              g.fillRect(geo.ex - 6, y - 1.5, 6, 3);
              g.restore();
              const free = Math.abs(y - geo.slitY) > 30 && (y < geo.det.y - 24 || y > geo.det.y + geo.det.h + 24) && plateLabels.every((q) => Math.abs(q - y) > 12);
              if (free) {
                plateLabels.push(y);
                label(g, t, String(ion.mz), geo.ex - 9, y + 4, { align: 'right', size: 10, color: ionColor(i) });
              }
            }
          }
        });
      }
      // Fliegende Ionen
      const L1 = straight(geo);
      for (const f of flyers) {
        const ion = ions[f.i];
        if (!ion) continue;
        const rp = radius(ion.mz, U, B) * geo.k;
        let x: number;
        let y: number;
        if (f.d < L1) {
          x = geo.src.x + geo.src.w / 2 + f.d;
          y = geo.ey;
        } else {
          const end = arcEnd(geo, rp);
          const th0 = (f.d - L1) / rp;
          if (th0 < end.theta) {
            const q = arcPoint(geo, rp, th0);
            x = q.x;
            y = q.y;
          } else {
            const rest = f.d - L1 - rp * end.theta;
            x = geo.ex - rest;
            y = geo.ey - 2 * rp;
          }
        }
        g.save();
        g.fillStyle = ionColor(f.i);
        g.beginPath();
        g.arc(x, y, 3.2, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      // Aufleuchten am Auftreffpunkt
      for (const fl of flashes) {
        g.save();
        g.fillStyle = withAlpha(ionColor(fl.i), Math.max(0, 0.8 - fl.age * 1.6));
        g.beginPath();
        g.arc(geo.ex - 2, fl.y, 5 + fl.age * 8, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      if (detGlow > 0) {
        g.save();
        g.strokeStyle = withAlpha(t.series[2]!, Math.min(1, detGlow));
        g.lineWidth = 3;
        roundRect(g, geo.det.x - 2, geo.det.y - 2, geo.det.w + 4, geo.det.h + 4, 8);
        g.stroke();
        g.restore();
      }
      // Ladung und Ion am Detektor
      const atDet = ionAtDetector(id, U, B);
      label(g, t, `m/z = ${fmt(mzDet, 1)}`, geo.det.x + geo.det.w / 2, geo.det.y + geo.det.h + 15, { align: 'center', size: 12, weight: 700, color: atDet ? t.series[2] : t.text });

      // Rechte Spalte: Spektrum und Erklärung
      const right: Rect = wide ? { x: area.x + area.w + 10, y: 8, w: W - area.w - 26, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 };
      const specH = wide ? Math.min(right.h * 0.48, 250) : Math.min(right.h * 0.52, 150);
      drawCard(g, { x: right.x, y: right.y, w: right.w, h: specH }, t, t.series[2]);
      label(g, t, tx('Gemessenes Spektrum', 'Measured spectrum'), right.x + 12, right.y + 20, { size: 13, weight: 700, color: t.text });
      const maxMz = sampleMaxMz(id);
      const xMax = Math.ceil((maxMz + 4) / 5) * 5;
      const sticks: Stick[] = ions
        .map((ion, i) => ({ ion, i }))
        .filter(({ ion }) => found.has(ion.mz))
        .map(({ ion, i }) => ({ mz: ion.mz, rel: ion.rel, color: ionColor(i), label: String(ion.mz), sel: !!atDet && atDet.mz === ion.mz }));
      drawSpectrum(
        g,
        { x: right.x + 4, y: right.y + 28, w: right.w - 8, h: specH - 32 },
        sticks,
        {
          xMin: 0,
          xMax,
          xLabel: 'm/z',
          yLabel: tx('rel. Intensität', 'rel. intensity'),
          labelMin: 0,
          trace,
          cursor: mzDet <= xMax ? mzDet : null,
        },
        t,
      );
      if (found.size === 0 && trace.length === 0) {
        g.save();
        g.font = `600 12px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.fillText(tx('Noch leer: Ionen in den Detektor lenken', 'Still empty: guide ions into the detector'), right.x + right.w / 2, right.y + specH / 2);
        g.restore();
      }
      // Erklärung
      const lines: Line[] = [];
      if (atDet) {
        const i = ions.indexOf(atDet);
        lines.push({ text: `${uni(atDet.ion)} – ${atDet.note[lang()]}`, bold: true, swatch: ionColor(i) });
        const v = speed(atDet.mz, U);
        lines.push({ text: tx(`v = ${fmt(v / 1000, 0)} km/s, r = ${fmt(radius(atDet.mz, U, B) * 100, 1)} cm`, `v = ${fmt(v / 1000, 0)} km/s, r = ${fmt(radius(atDet.mz, U, B) * 100, 1)} cm`), color: t.muted });
      } else {
        lines.push({ text: tx(`Kein Ion trifft den Spalt (m/z = ${fmt(mzDet, 1)}).`, `No ion hits the slit (m/z = ${fmt(mzDet, 1)}).`), bold: true });
        const lighter = ions.filter((i) => i.mz < mzDet).length;
        lines.push({
          text:
            lighter === ions.length
              ? tx('Alle Ionen fliegen eine zu enge Kurve: B verkleinern.', 'All ions fly too tight a curve: decrease B.')
              : lighter === 0
                ? tx('Alle Ionen fliegen eine zu weite Kurve: B vergrößern.', 'All ions fly too wide a curve: increase B.')
                : tx('Leichte Ionen landen unter dem Spalt, schwere treffen die Wand.', 'Light ions land below the slit, heavy ones hit the wall.'),
          color: t.muted,
        });
      }
      lines.push({ text: tx('Bahnradius: r = √(2 · m · U / e) / B', 'Path radius: r = √(2 · m · U / e) / B'), size: 12 });
      lines.push({ text: tx('Schwere Ionen fliegen weiter außen, ein stärkeres Magnetfeld zieht alle Bahnen enger.', 'Heavy ions fly further out; a stronger magnetic field pulls all paths tighter.'), color: t.muted, size: 11 });
      lines.push({ text: sample.info[lang()], size: 11 });
      if (scanning) lines.unshift({ text: tx(`Magnetfeld wird hochgefahren: B = ${fmt(B, 3)} T`, `Magnetic field ramping up: B = ${fmt(B, 3)} T`), color: t.series[2], bold: true });
      card({ x: right.x, y: right.y + specH + 8, w: right.w, h: right.h - specH - 8 }, tx('Was passiert am Detektor?', 'What happens at the detector?'), lines, t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Isotope                                                */
    /* -------------------------------------------------------------- */

    const elId = () => (ISO_ELEMENTS.includes(p.el as IsoElement) ? (p.el as IsoElement) : 'Cl');

    function drawIsotopes(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const el = elId();
      const isos = ISOTOPES[el];
      // Element-Kacheln
      const n = ISO_ELEMENTS.length;
      const perRow = wide ? n : 8;
      const rows = Math.ceil(n / perRow);
      const tileW = (W - 16 - (perRow - 1) * 5) / perRow;
      const tileH = wide ? 34 : 32;
      ISO_ELEMENTS.forEach((s, i) => {
        const r: Rect = { x: 8 + (i % perRow) * (tileW + 5), y: 8 + Math.floor(i / perRow) * (tileH + 5), w: tileW, h: tileH };
        chip(r, s, s === el, `el:${s}`, elName(s)[lang()]);
      });
      const top = 8 + rows * (tileH + 5) + 4;
      const colors = t.series;
      // Spektrum
      const specR: Rect = wide ? { x: 8, y: top, w: W * 0.55, h: (H - top - 8) * 0.62 } : { x: 8, y: top, w: W - 16, h: (H - top) * 0.32 };
      drawCard(g, specR, t, t.series[0]);
      // Stoffbild in der Kopfzeile (nur wenn Titel und Bild nebeneinander passen); N, O und Ar bleiben ohne Foto
      const headTitle = `${elName(el)[lang()]} (${el}): ${tx('Massenspektrum', 'mass spectrum')}`;
      const elPhoto = ISO_PHOTOS[el] ? ctx.images.get(ISO_PHOTOS[el]!) : null;
      const headTile = 40;
      const withTile = !!elPhoto && specR.w >= 300 && measureSubText(g, headTitle, { size: 13, family: t.font, weight: 700, color: t.text }) + headTile + 36 <= specR.w;
      const hdr = withTile ? headTile + 8 : 26;
      formula(headTitle, specR.x + 12, specR.y + 18, { size: 13, maxW: specR.w - 24 - (withTile ? headTile + 8 : 0) });
      if (withTile) drawPhotoRow(g, [{ img: elPhoto }], { x: specR.x + specR.w - headTile - 8, y: specR.y + 6, w: headTile, h: headTile }, { theme: t, maxTile: headTile, radius: 6 });
      const aMin = isos[0]!.a;
      const aMax = isos[isos.length - 1]!.a;
      const pad = Math.max(2, Math.ceil((aMax - aMin) * 0.4) + 1);
      const sticks: Stick[] = isos.map((iso, i) => ({
        mz: iso.a,
        rel: iso.abundance,
        color: colors[i % colors.length],
        label: `${fmt(iso.abundance, iso.abundance < 1 ? 2 : 1)} %`,
        sel: isoSel === i,
      }));
      const sp = drawSpectrum(
        g,
        { x: specR.x + 4, y: specR.y + hdr, w: specR.w - 8, h: specR.h - hdr - 4 },
        sticks,
        { xMin: aMin - pad, xMax: aMax + pad, xLabel: 'm/z', yLabel: tx('Häufigkeit in %', 'abundance in %'), labelMin: 0, tickStep: aMax - aMin + 2 * pad > 14 ? 2 : 1 },
        t,
      );
      sp.hits.forEach((h) => {
        const i = isos.findIndex((x) => x.a === h.mz);
        hits.push({ id: `iso:${i}`, rect: h.rect, label: `${h.mz}${el}` });
      });
      // Teilchenbild
      const gridR: Rect = wide ? { x: 8, y: specR.y + specR.h + 8, w: specR.w, h: H - specR.y - specR.h - 16 } : { x: 8, y: specR.y + specR.h + 8, w: W - 16, h: (H - top) * 0.24 };
      drawCard(g, gridR, t, t.series[5]);
      label(g, t, tx('100 Atome der Probe', '100 atoms of the sample'), gridR.x + 12, gridR.y + 18, { size: 12, weight: 700, color: t.text });
      const counts = atomCounts(el, 100);
      const legendW = wide ? Math.min(170, gridR.w * 0.32) : Math.min(150, gridR.w * 0.42);
      drawAtomGrid(g, { x: gridR.x + 10, y: gridR.y + 26, w: gridR.w - legendW - 24, h: gridR.h - 32 }, counts, colors, isoSel, t);
      let ly = gridR.y + 40;
      isos.forEach((iso, i) => {
        if (ly > gridR.y + gridR.h - 6) return;
        g.save();
        g.fillStyle = colors[i % colors.length]!;
        g.beginPath();
        g.arc(gridR.x + gridR.w - legendW + 6, ly - 4, 5, 0, Math.PI * 2);
        g.fill();
        g.restore();
        label(g, t, `${sup(String(iso.a))}${el}: ${counts[i]}`, gridR.x + gridR.w - legendW + 16, ly, { size: 12, color: isoSel === i ? t.text : t.muted, weight: isoSel === i ? 800 : 600 });
        hits.push({ id: `iso:${i}`, rect: { x: gridR.x + gridR.w - legendW, y: ly - 14, w: legendW - 6, h: 18 }, label: `${iso.a}${el}` });
        ly += 18;
      });
      // Rechnung
      const calcR: Rect = wide ? { x: specR.x + specR.w + 10, y: top, w: W - specR.w - 26, h: H - top - 8 } : { x: 8, y: gridR.y + gridR.h + 8, w: W - 16, h: H - gridR.y - gridR.h - 16 };
      const avg = averageMass(el);
      const lines: Line[] = [];
      const z = Z_OF[el];
      if (isoSel !== null && isos[isoSel]) {
        const iso = isos[isoSel]!;
        lines.push({ text: `${sup(String(iso.a))}${el}: ${z} ${tx('Protonen', 'protons')}, ${iso.a - z} ${tx('Neutronen', 'neutrons')}`, bold: true, swatch: colors[isoSel % colors.length] });
        lines.push({ text: tx(`Masse ${fmt(iso.mass, 3)} u, Anteil ${fmt(iso.abundance, 2)} %`, `mass ${fmt(iso.mass, 3)} u, share ${fmt(iso.abundance, 2)} %`), color: t.muted });
      } else {
        lines.push({ text: tx(`Alle Atome haben ${z} Protonen. Sie unterscheiden sich in der Zahl der Neutronen.`, `All atoms have ${z} protons. They differ in the number of neutrons.`), bold: true });
      }
      lines.push({ text: tx('Mittlere Atommasse = Summe aus Masse · Anteil:', 'Average atomic mass = sum of mass · share:'), size: 12 });
      const shown = wide ? isos : isos.slice(0, 3);
      const sumLines: Line[] = shown.map((iso, i) => ({ text: `${i === 0 ? '  ' : '+ '}${fmt(iso.mass, 3)} u · ${fmt(iso.abundance / 100, 4)}`, size: 12, color: colors[i % colors.length] }));
      if (shown.length < isos.length) sumLines.push({ text: '+ …', size: 12, color: t.muted });
      const resultLine: Line = { text: `= ${fmt(avg, 3)} u`, bold: true, size: 14 };
      // schmal: Ergebnis vor die Summanden, damit es bei knappem Platz nicht abgeschnitten wird
      if (wide) lines.push(...sumLines, resultLine);
      else lines.push(resultLine, ...sumLines);
      const pse = elementBySymbol(el)?.molarMass;
      if (pse) {
        const mass = pse > 100 ? fmt(pse, 1) : ctx.fmt.num(pse, 3);
        lines.push({ text: tx(`Periodensystem: ${mass} u`, `Periodic table: ${mass} u`), color: t.muted });
      }
      const main = mainIsotope(el);
      const mainName = `${sup(String(main.a))}${el}`;
      const share = fmt(main.abundance, 0);
      lines.push({
        text:
          main.abundance >= 90
            ? tx(`Fast alle Atome sind ${mainName}: Der Mittelwert liegt nahe bei ${main.a}.`, `Almost all atoms are ${mainName}: the average is close to ${main.a}.`)
            : main.abundance > 50
              ? tx(
                  `Überwiegend ${mainName} (etwa ${share} %). Der Mittelwert liegt zwischen den Isotopen: Kein einziges Atom hat die Masse ${fmt(avg, 2)} u.`,
                  `Mostly ${mainName} (about ${share} %). The average lies between the isotopes: not a single atom has the mass ${fmt(avg, 2)} u.`,
                )
              : tx(`Der Mittelwert liegt zwischen den Isotopen. Kein einziges Atom hat die Masse ${fmt(avg, 2)} u.`, `The average lies between the isotopes. Not a single atom has the mass ${fmt(avg, 2)} u.`),
        size: 11,
      });
      card(calcR, tx('Mittlere Atommasse', 'Average atomic mass'), lines, t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Isotopenmuster                                         */
    /* -------------------------------------------------------------- */

    const nC = () => Math.min(10, Math.max(0, Math.round(Number(p.nc) || 0)));
    const nCl = () => Math.min(4, Math.max(0, Math.round(Number(p.ncl) || 0)));
    const nBr = () => Math.min(3, Math.max(0, Math.round(Number(p.nbr) || 0)));

    function drawPattern(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const c = nC();
      const cl = nCl();
      const br = nBr();
      const valid = patternValid(c, cl, br);
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.58, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.5 };
      drawCard(g, area, t, t.series[0]);
      if (!valid) {
        g.save();
        g.font = `600 14px ${t.font}`;
        g.fillStyle = t.text;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(
          c === 0
            ? tx('Ohne Kohlenstoff: höchstens zwei Halogenatome (z. B. Cl₂, Br₂, BrCl).', 'Without carbon: at most two halogen atoms (e.g. Cl₂, Br₂, BrCl).')
            : tx(`Zu viele Halogenatome: An ${c} C-Atome passen höchstens ${2 * c + 2}.`, `Too many halogen atoms: ${c} C atoms carry at most ${2 * c + 2}.`),
          area.x + 16,
          area.y + 20,
          area.w - 32,
          20,
        );
        g.restore();
        card(
          wide ? { x: area.x + area.w + 10, y: 8, w: W - area.w - 26, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 },
          tx('Isotopenmuster', 'Isotope pattern'),
          [{ text: tx('Wähle weniger Chlor- oder Bromatome.', 'Choose fewer chlorine or bromine atoms.') }],
        );
        return;
      }
      const f = patternFormula(c, cl, br);
      const M = patternMass(c, cl, br);
      const name = patternName(c, cl, br);
      const fw = formula(f, area.x + 14, area.y + 20, { size: 17 });
      if (name) label(g, t, name[lang()], area.x + 24 + fw, area.y + 25, { size: 12 });
      const pat = isotopePattern(c, cl, br, 0.3);
      const maxShift = Math.max(...pat.map((x) => x.shift));
      const sticks: Stick[] = pat.map((x) => ({
        mz: M + x.shift,
        rel: x.rel,
        color: x.shift % 2 === 1 ? t.series[5] : t.series[x.shift === 0 ? 0 : 1],
        faint: x.shift % 2 === 1,
        label: x.shift === 0 ? 'M' : `M+${x.shift}`,
      }));
      drawSpectrum(
        g,
        { x: area.x + 4, y: area.y + 36, w: area.w - 8, h: area.h - 40 },
        sticks,
        { xMin: M - 2, xMax: M + Math.max(6, maxShift + 2), xLabel: 'm/z', yLabel: tx('rel. Intensität', 'rel. intensity'), labelMin: 0.3, tickStep: maxShift + 4 > 12 ? 2 : 1 },
        t,
      );
      // Erklärung
      const right: Rect = wide ? { x: area.x + area.w + 10, y: 8, w: W - area.w - 26, h: H - 16 } : { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 16 };
      const lines: Line[] = [];
      lines.push({ text: tx(`M = ${M} (nur ¹²C, ¹H, ³⁵Cl, ⁷⁹Br)`, `M = ${M} (only ¹²C, ¹H, ³⁵Cl, ⁷⁹Br)`), bold: true });
      const halo = cl + br;
      if (halo === 0) {
        lines.push({ text: tx('Kein Chlor oder Brom: Nur der kleine M+1-Peak durch ¹³C.', 'No chlorine or bromine: only the small M+1 peak from ¹³C.') });
      } else {
        for (const x of pat.filter((q) => q.shift % 2 === 0)) {
          lines.push({ text: `${x.shift === 0 ? 'M' : `M+${x.shift}`}: ${fmt(x.p * 100, 1)} % → ${fmt(x.rel, 0)}`, swatch: x.shift === 0 ? t.series[0] : t.series[1], size: 12 });
        }
      }
      if (c > 0) {
        const m1 = pat.find((x) => x.shift === 1);
        lines.push({ text: tx(`M+1 (${c} ${c === 1 ? 'C-Atom' : 'C-Atome'}, je 1,1 % ¹³C): ${fmt(m1 ? (m1.p / pat[0]!.p) * 100 : 0, 1)} % von M`, `M+1 (${c} ${c === 1 ? 'C atom' : 'C atoms'}, 1.1 % ¹³C each): ${fmt(m1 ? (m1.p / pat[0]!.p) * 100 : 0, 1)} % of M`), color: t.series[5], size: 12 });
      }
      if (halo > 0 && halo <= 2) {
        const atoms: string[] = [...Array(cl).fill('Cl'), ...Array(br).fill('Br')];
        lines.push({ text: tx('Alle Möglichkeiten:', 'All possibilities:'), bold: true, size: 12 });
        const pairs = atoms.length === 1 ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
        for (const pr of pairs) {
          let prob = 1;
          const parts = pr.map((heavy, k) => {
            const a = atoms[k]!;
            const pHeavy = a === 'Cl' ? P37CL : P81BR;
            prob *= heavy ? pHeavy : 1 - pHeavy;
            return `${sup(String(a === 'Cl' ? (heavy ? 37 : 35) : heavy ? 81 : 79))}${a}`;
          });
          const shift = pr.reduce((s, x) => s + 2 * x, 0);
          lines.push({ text: `${parts.join(' + ')}: ${fmt(prob * 100, 1)} % (${shift === 0 ? 'M' : `M+${shift}`})`, size: 11, color: t.muted });
        }
      } else if (halo > 2) {
        lines.push({ text: tx(`${halo} Halogenatome: Die Anteile folgen der Binomialverteilung (a + b)ⁿ.`, `${halo} halogen atoms: the shares follow the binomial distribution (a + b)ⁿ.`), size: 12, color: t.muted });
      }
      lines.push({ text: tx('Merkregeln für M : M+2 : M+4', 'Rules of thumb for M : M+2 : M+4'), bold: true, size: 12 });
      lines.push({ text: tx('1 Cl → 3 : 1    2 Cl → 9 : 6 : 1', '1 Cl → 3 : 1    2 Cl → 9 : 6 : 1'), size: 12 });
      lines.push({ text: tx('1 Br → 1 : 1    2 Br → 1 : 2 : 1', '1 Br → 1 : 1    2 Br → 1 : 2 : 1'), size: 12 });
      if (c > 0) lines.push({ text: tx(`Wasserstoff ergänzt (gesättigt): ${hydrogenCount(c, cl, br)} H`, `Hydrogen added (saturated): ${hydrogenCount(c, cl, br)} H`), size: 11, color: t.muted });
      card(right, tx('Woher kommt das Muster?', 'Where does the pattern come from?'), lines, t.series[1]);
      void P13C;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Spektrum lesen                                         */
    /* -------------------------------------------------------------- */

    const molId = () => (MOLECULE_IDS.includes(p.mol as MoleculeId) ? (p.mol as MoleculeId) : 'propanon');

    /** gewählter Peak (pk = 0 oder unbekannt: Basispeak) */
    function selectedPeak(id: MoleculeId): Peak & { c13?: boolean } {
      const all = spectrum(id);
      const pk = Math.round(Number(p.pk) || 0);
      return all.find((x) => x.mz === pk) ?? basePeak(id);
    }

    /** Ion als Text mit Isotopen und Ladung, z. B. [CH₃CO]⁺ oder CH₃³⁵Cl⁺• */
    function ionText(id: MoleculeId, pk: Peak & { c13?: boolean }): string {
      const mol = MOLECULES[id];
      let s = plain(pk.ion);
      const hasHal = /Cl|Br/.test(s);
      if (hasHal) {
        if (pk.iso === '37Cl') s = s.replace('Cl', '³⁷Cl');
        else if (pk.iso === '81Br') s = s.replace('Br', '⁸¹Br');
        else s = s.replace('Cl', '³⁵Cl').replace('Br', '⁷⁹Br');
      }
      if (pk.c13) s = `¹³C-${s}`;
      const isM = pk.mz === mol.m || pk.c13 || (pk.keep !== null && pk.keep[0] === 0 && pk.keep[1] === mol.groups.length - 1 && !pk.lost);
      return isM ? `${s}⁺•` : `${s}⁺`;
    }

    function drawSpectrumView(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const id = molId();
      const mol = MOLECULES[id];
      const partner = p.vgl && mol.partner ? mol.partner : null;
      const all = spectrum(id);
      const sel = selectedPeak(id);
      const base = basePeak(id);
      const molPk = molecularPeak(id);
      const maxMz = Math.max(mol.m, partner ? MOLECULES[partner].m : 0) + (/(Cl|Br)/.test(mol.formula) ? 4 : 3);
      const xMax = Math.ceil(maxMz / 10) * 10;
      const xMin = 10;
      const area: Rect = wide ? { x: 8, y: 8, w: W - 16, h: H * (partner ? 0.62 : 0.56) } : { x: 8, y: 8, w: W - 16, h: H * (partner ? 0.5 : 0.42) };
      drawCard(g, area, t, t.series[0]);
      const fw = formula(mol.formula, area.x + 14, area.y + 20, { size: 16 });
      label(g, t, `${mol.name[lang()]} · M = ${mol.m}`, area.x + 24 + fw, area.y + 25, { size: 12 });
      // Legende
      if (wide) {
        let lx = area.x + area.w - 14;
        const legend: [string, string][] = [
          [tx('Bruchstück', 'fragment'), t.series[0]!],
          [tx('Molekül-Ion', 'molecular ion'), t.series[1]!],
        ];
        if (partner) legend.unshift([`${tx('unten', 'below')}: ${MOLECULES[partner].name[lang()]}`, t.series[4]!]);
        g.save();
        g.font = `600 11px ${t.font}`;
        for (const [txt, col] of legend) {
          const w = g.measureText(txt).width;
          label(g, t, txt, lx, area.y + 24, { align: 'right', size: 11 });
          g.fillStyle = col;
          g.fillRect(lx - w - 14, area.y + 15, 8, 10);
          lx -= w + 26;
        }
        g.restore();
      }
      const isMol = (x: Peak & { c13?: boolean }) => x.mz === mol.m || !!x.c13 || (x.iso !== undefined && x.keep !== null && x.keep[0] === 0 && x.keep[1] === mol.groups.length - 1);
      const sticks: Stick[] = all.map((x) => ({
        mz: x.mz,
        rel: x.rel,
        color: isMol(x) ? t.series[1] : t.series[0],
        faint: !!x.c13,
        label: String(x.mz),
        sel: x.mz === sel.mz,
      }));
      if (partner && !wide) label(g, t, `${tx('unten', 'below')}: ${MOLECULES[partner].name[lang()]}`, area.x + 14, area.y + 42, { size: 11, color: t.series[4], weight: 700 });
      // schmal liegt die Beschriftung des Basispeaks sonst auf dem Titel
      const specTop = area.y + (partner && !wide ? 46 : wide ? 30 : 44);
      const specH = partner ? (area.y + area.h - specTop - 4) * 0.55 : area.y + area.h - specTop - 4;
      const sp = drawSpectrum(
        g,
        { x: area.x + 4, y: specTop, w: area.w - 8, h: specH },
        sticks,
        { xMin, xMax, xLabel: 'm/z', yLabel: tx('rel. Intensität', 'rel. intensity'), labelMin: 2, noXLabels: !!partner },
        t,
      );
      sp.hits.forEach((h) => hits.push({ id: `pk:${h.mz}`, rect: h.rect, label: `m/z ${h.mz}` }));
      if (partner) {
        const pm = MOLECULES[partner];
        const psticks: Stick[] = spectrum(partner).map((x) => ({ mz: x.mz, rel: x.rel, color: t.series[4], faint: !!x.c13, label: String(x.mz) }));
        drawSpectrum(
          g,
          { x: area.x + 4, y: specTop + specH, w: area.w - 8, h: area.y + area.h - specTop - 4 - specH },
          psticks,
          { xMin, xMax, xLabel: 'm/z', yLabel: '', labelMin: 2, mirror: true, grid: false },
          t,
        );
        void pm;
      }
      // Strukturzeile und Erklärung
      const below: Rect = { x: 8, y: area.y + area.h + 8, w: W - 16, h: H - area.h - 24 };
      const chainR: Rect = wide ? { x: below.x, y: below.y, w: below.w * 0.5, h: below.h } : { x: below.x, y: below.y, w: below.w, h: Math.min(96, below.h * 0.34) };
      drawCard(g, chainR, t, t.series[3]);
      label(g, t, tx('Im Ion bleibt:', 'Remains in the ion:'), chainR.x + 12, chainR.y + 20, { size: 12, weight: 700, color: t.text });
      g.save();
      const size = wide ? 16 : 13;
      const allIn = sel.keep !== null && sel.keep[0] === 0 && sel.keep[1] === mol.groups.length - 1;
      const cw = drawChainMeasure(mol.groups, size);
      const scale = Math.min(1, (chainR.w - 24) / cw);
      const cy = chainR.y + (wide ? chainR.h * 0.42 : 52);
      g.translate(chainR.x + 12 + (chainR.w - 24 - cw * scale) / 2, cy);
      g.scale(scale, scale);
      drawChain(g, 0, 0, mol.groups, sel.keep, t, { size, color: isMol(sel) ? t.series[1] : t.series[0], all: allIn });
      g.restore();
      if (sel.keep === null && wide) {
        g.save();
        g.font = `500 12px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'left';
        g.textBaseline = 'top';
        wrapText(tx('Kein einfacher Bindungsbruch: Das Ion entsteht über mehrere Schritte oder durch Umlagerung.', 'Not a simple bond cleavage: the ion forms in several steps or by rearrangement.'), chainR.x + 12, cy + 28, chainR.w - 24, 16);
        g.restore();
      }
      if (wide) {
        formula(`${uni(ionText(id, sel))}  m/z = ${sel.mz}`, chainR.x + chainR.w / 2, chainR.y + chainR.h - 22, { size: 16, align: 'center', color: isMol(sel) ? t.series[1] : t.series[0] });
      }
      const infoR: Rect = wide ? { x: chainR.x + chainR.w + 10, y: below.y, w: below.w - chainR.w - 10, h: below.h } : { x: below.x, y: chainR.y + chainR.h + 8, w: below.w, h: below.h - chainR.h - 8 };
      const lines: Line[] = [];
      lines.push({ text: `m/z = ${sel.mz}: ${ionText(id, sel)}`, bold: true, size: 13, color: isMol(sel) ? t.series[1] : t.series[0] });
      const tags: string[] = [];
      if (sel.mz === base.mz) tags.push(tx('Basispeak (höchster Peak)', 'base peak (highest peak)'));
      if (sel.mz === molPk.mz) tags.push(tx('Molekül-Ion', 'molecular ion'));
      if (tags.length) lines.push({ text: tags.join(' · '), size: 12, bold: true });
      lines.push({ text: sel.note[lang()], size: 12 });
      if (sel.lost) {
        const from = sel.from ?? mol.m + (sel.iso ? 2 : 0);
        const d = from - sel.mz;
        const info = lossInfo(d);
        lines.push({
          text: tx(`${from} − ${sel.mz} = ${d}: ${plain(sel.lost)} abgespalten${info ? ` (${info.text.de})` : ''}`, `${from} − ${sel.mz} = ${d}: ${plain(sel.lost)} lost${info ? ` (${info.text.en})` : ''}`),
          size: 12,
          color: t.muted,
        });
      }
      if (sel.mz !== base.mz) lines.push({ text: tx(`Basispeak: m/z = ${base.mz} (${uni(ionText(id, base))})`, `Base peak: m/z = ${base.mz} (${uni(ionText(id, base))})`), size: 11, color: t.muted });
      lines.push({ text: mol.info[lang()], size: 11 });
      if (partner) lines.push({ text: MOLECULES[partner].info[lang()], size: 11, color: t.series[4] });
      card(infoR, tx('Bruchstück', 'Fragment'), lines, t.series[1]);
    }

    function drawChainMeasure(groups: string[], size: number): number {
      const g = surface.g;
      g.save();
      g.font = `700 ${size}px ${th().font}`;
      const bond = size * 1.3;
      const w = groups.reduce((s, gr) => s + measureSubText(g, idx(gr), { size, family: th().font, weight: 700, color: th().text }) + 14, 0) + bond * (groups.length - 1);
      g.restore();
      return w;
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Üben                                                   */
    /* -------------------------------------------------------------- */

    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const t = th();
      const narrow = W < 600;
      const pad = narrow ? 18 : 32;
      const maxW = Math.min(W - 2 * pad, 760);
      let y = pad;
      hits = [];
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${t.font}`;
      g.fillStyle = t.series[0]!;
      g.fillText(`${tx('Aufgabe', 'Task')} ${p.qn} · ${task.level === 1 ? tx('Grundniveau', 'basic') : tx('Erhöhtes Niveau', 'advanced')}${task.predict ? tx(' · Vorhersage', ' · prediction') : ''}`, pad, y);
      y += narrow ? 24 : 30;
      const fs = narrow ? 15 : 18;
      g.font = `600 ${fs}px ${t.font}`;
      g.fillStyle = t.text;
      y = wrapText(task.text[lang()], pad, y, maxW, fs * 1.35) + 4;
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
      const ans = String(p.qa ?? '').trim();
      y =
        wrapText(
          ans
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}${task.unit && !task.choices ? ` ${task.unit}` : ''}`
            : task.choices
              ? tx('Gib die Nummer der richtigen Antwort ein und tippe auf „Prüfen“.', 'Enter the number of the right answer and tap “Check”.')
              : tx(`Gib deine Antwort${task.unit ? ` in ${task.unit}` : ''} unten ein und tippe auf „Prüfen“.`, `Enter your answer${task.unit ? ` in ${task.unit}` : ''} below and tap “Check”.`),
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
          y = wrapText(task.solution[lang()], pad, y, maxW, (narrow ? 13 : 14) * 1.4) + 8;
        }
      }
      const n = Math.min(10, score.all);
      const sx = W / 2 - 90;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * 20, H - 14, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? t.series[2]! : t.series[1]!) : withAlpha(t.muted, 0.25);
        g.fill();
      }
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
      if (kind === 'el') {
        isoSel = null;
        ctx.set({ el: val as IsoElement });
      } else if (kind === 'iso') {
        const i = Number(val);
        isoSel = isoSel === i ? null : i;
        updateReadouts();
        ctx.requestRender();
      } else if (kind === 'pk') ctx.set({ pk: Number(val) });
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

    function updateReadouts(): void {
      const m = mode();
      const show = (key: string, v: string | null) => ctx.readout(key, v);
      for (const k of ['mzdet', 'feld', 'ion', 'mittel', 'haeufig', 'formel', 'masse', 'm2', 'basis', 'peak', 'verlust', 'score']) show(k, null);
      if (m === 'geraet') {
        const B = field();
        show('mzdet', fmt(mzAt(B, voltage()), 1));
        show('feld', `${fmt(B, 3)} T`);
        const ion = ionAtDetector(sampleId(), voltage(), B);
        show('ion', ion ? uni(ion.ion) : tx('keines', 'none'));
      } else if (m === 'isotope') {
        show('mittel', `${fmt(averageMass(elId()), 3)} u`);
        const main = mainIsotope(elId());
        show('haeufig', `${sup(String(main.a))}${elId()} (${fmt(main.abundance, 1)} %)`);
      } else if (m === 'muster') {
        if (patternValid(nC(), nCl(), nBr())) {
          show('formel', plain(patternFormula(nC(), nCl(), nBr())));
          show('masse', String(patternMass(nC(), nCl(), nBr())));
          const pat = isotopePattern(nC(), nCl(), nBr(), 0);
          const m2 = pat.find((x) => x.shift === 2);
          show('m2', `${fmt(m2 ? (m2.p / pat[0]!.p) * 100 : 0, 0)} %`);
        }
      } else if (m === 'spektrum') {
        const id = molId();
        const mol = MOLECULES[id];
        show('formel', plain(mol.formula));
        show('masse', String(mol.m));
        show('basis', `m/z = ${basePeak(id).mz}`);
        const sel = selectedPeak(id);
        show('peak', `m/z = ${sel.mz}: ${ionText(id, sel)}`);
        if (sel.lost) show('verlust', `${plain(sel.lost)} (${(sel.from ?? mol.m + (sel.iso ? 2 : 0)) - sel.mz})`);
      } else show('score', `${score.right} / ${score.all}`);
    }

    function resetDevice(): void {
      flyers = [];
      flashes = [];
      trace = [];
      found = new Set();
      scanning = false;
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
        if (fresh || changed.has('pr') || changed.has('u')) resetDevice();
        if (changed.has('el')) isoSel = null;
        if (changed.has('mol') && source === 'input') ctx.set({ pk: 0 });
        const m = mode();
        if (m !== 'geraet') scanning = false;
        // manuell eingestelltes Ion ins Spektrum übernehmen
        if (m === 'geraet' && !scanning) {
          const ion = ionAtDetector(sampleId(), voltage(), field());
          if (ion) found.add(ion.mz);
        }
        const key = { geraet: 'canvasDev', isotope: 'canvasIso', muster: 'canvasPat', spektrum: 'canvasSpec', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
        if (m === 'geraet' && !prefersReducedMotion()) ctx.clock.play();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'task') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'scan') {
          if (scanning) {
            scanning = false;
          } else {
            trace = [];
            found = new Set();
            scanMz = 0.5;
            scanning = true;
            ctx.clock.play();
            ctx.announce(tx('Magnetfeld wird hochgefahren.', 'Magnetic field is ramped up.'));
          }
        } else if (id === 'next') {
          const ions = [...SAMPLES[sampleId()].ions].sort((a, b) => a.mz - b.mz);
          const now = mzAt(field(), voltage());
          const nxt = ions.find((i) => i.mz > now + 0.5) ?? ions[0]!;
          scanning = false;
          ctx.set({ b: Math.round(fieldFor(nxt.mz, voltage()) * 1000) / 1000 });
          return;
        } else if (id === 'clear') {
          trace = [];
          found = new Set();
          scanning = false;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const d = Math.min(dt, 0.05);
        if (mode() !== 'geraet') {
          ctx.clock.pause();
          return;
        }
        time += d;
        const id = sampleId();
        const ions = SAMPLES[id].ions;
        const U = voltage();
        if (scanning) {
          const top = sampleMaxMz(id) + 4;
          scanMz += (d * top) / SCAN_TIME;
          trace.push({ mz: scanMz, s: detectorSignal(id, U, fieldFor(scanMz, U)) });
          const ion = ionAtDetector(id, U, fieldFor(scanMz, U));
          if (ion) found.add(ion.mz);
          if (scanMz >= top) {
            scanning = false;
            ctx.announce(tx('Spektrum fertig.', 'Spectrum complete.'));
          }
          updateReadouts();
        }
        const B = field();
        const geo = lastGeo;
        // neue Ionen
        spawnAcc += d * 14;
        while (spawnAcc >= 1) {
          spawnAcc -= 1;
          if (flyers.length < 60) flyers.push({ i: pickIon(), d: rand() * 6 });
        }
        if (geo) {
          const L1 = straight(geo);
          const mzDet = mzAt(B, U);
          const keep: Flyer[] = [];
          for (const f of flyers) {
            const ion = ions[f.i];
            if (!ion) continue;
            f.d += d * flySpeed(ion.mz) * (f.d < geo.sx - geo.src.x - geo.src.w / 2 ? 0.35 : 1);
            const rp = radius(ion.mz, U, B) * geo.k;
            const end = arcEnd(geo, rp);
            const arcLen = rp * end.theta;
            if (f.d < L1 + arcLen) {
              keep.push(f);
              continue;
            }
            const toSlit = Math.abs(ion.mz - mzDet) <= 0.3 && !end.wall;
            if (toSlit) {
              const rest = f.d - L1 - arcLen;
              if (rest < geo.ex - (geo.det.x + geo.det.w / 2)) keep.push(f);
              else detGlow = 1;
            } else if (!end.wall) {
              flashes.push({ i: f.i, y: geo.ey - 2 * rp, age: 0 });
            }
          }
          flyers = keep;
        }
        flashes = flashes.filter((fl) => (fl.age += d) < 0.5);
        detGlow = Math.max(0, detGlow - d * 2.5);
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'geraet') drawDeviceView(W, H);
        else if (m === 'isotope') drawIsotopes(W, H);
        else if (m === 'muster') drawPattern(W, H);
        else if (m === 'spektrum') drawSpectrumView(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});

/** Elementname aus dem Kern */
function elName(s: string): { de: string; en: string } {
  return elementBySymbol(s)?.name ?? { de: s, en: s };
}

const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻' };

/** Formel ohne Unterstriche, mit Tiefzahlen */
function plain(s: string): string {
  return s.replace(/_\{?(\d+)\}?/g, (_, d: string) => [...d].map((c) => SUB[c] ?? c).join(''));
}

/** Hochzahlen als Unicode */
function sup(s: string): string {
  return [...s].map((c) => SUP[c] ?? c).join('');
}

/** Formel mit _ und ^{…} bzw. ^+ in Unicode umwandeln */
function uni(s: string): string {
  return plain(s).replace(/\^\{([^}]*)\}|\^([+-])/g, (_, a: string | undefined, b: string | undefined) => sup(a ?? b ?? ''));
}
