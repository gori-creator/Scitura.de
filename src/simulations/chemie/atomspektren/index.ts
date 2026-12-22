import { defineSimulation, drawCard, measureSubText, roundRect, subText, Surface, TapTarget, withAlpha, type KeyTarget, type Rect } from '../../../sim-core';
import type { ChemTheme } from '../../../sim-core/chem';
import { arrow, drawBurner, drawCobaltGlass, drawFlame, drawPhoton, drawRainbow, drawRod, drawSpectroscope, drawSpectrum, lightColor, rgb, spectrumX } from './draw';
import {
  ALKALI_IDS,
  ALKALIS,
  checkAnalysis,
  checkTask,
  colorName,
  doubletSplitting,
  ELEMENT_IDS,
  hEnergy,
  hLineName,
  hSeriesLimit,
  hWavelength,
  H_LEVEL_MAX,
  isVisible,
  kjPerMolFromEV,
  makeTask,
  parseSelection,
  perceivedColor,
  PROBE_IDS,
  PROBES,
  probeLines,
  regionOf,
  SALT_IDS,
  SALTS,
  saltLines,
  seriesLines,
  seriesOf,
  SPECTRA,
  strongestLine,
  termById,
  toggleSelection,
  matchScore,
  unexplainedLines,
  elementsForLine,
  transitionData,
  visibleIntensity,
  hue as hueOf,
  type Alkali,
  type AlkaliId,
  type AnalysisResult,
  type ElementId,
  type ProbeId,
  type SaltId,
  type SpecLine,
  type Task,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'flamme' | 'wasserstoff' | 'stufen' | 'analyse' | 'ueben';
type Line = { text: string; color?: string; bold?: boolean; swatch?: string; size?: number };
type Hit = { id: string; rect: Rect; label: string };

const ANIMATED: Mode[] = ['flamme', 'wasserstoff', 'stufen'];

/** Sekunden je Rückfall im Wasserstoff-Bild */
const DROP_PERIOD = 2.6;

export default defineSimulation({
  id: 'atomspektren',
  images: { burner: 'brenner.webp' },
  animated: true,
  animatedIf: (v) => ANIMATED.includes(v.mode as Mode),
  layout: { aspect: 1.55, aspectNarrow: 0.62 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'flamme', label: L('Flammenfärbung', 'Flame test') },
        { value: 'wasserstoff', label: L('Wasserstoff', 'Hydrogen') },
        { value: 'stufen', label: L('Energiestufen', 'Energy levels') },
        { value: 'analyse', label: L('Spektralanalyse', 'Spectral analysis') },
        { value: 'ueben', label: L('Üben', 'Practice') },
      ],
      default: 'flamme',
    },
    {
      key: 'salz',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: SALT_IDS.map((id) => ({ value: id, label: L(`${SALTS[id].name.de}`, `${SALTS[id].name.en}`) })),
      default: 'nacl',
      visibleIf: (v) => v.mode === 'flamme',
    },
    { key: 'co', type: 'boolean', label: L('Durch Cobaltglas sehen', 'Look through cobalt glass'), default: false, visibleIf: (v) => v.mode === 'flamme' },
    {
      key: 'n1',
      type: 'choice',
      label: L('Untere Stufe (Serie)', 'Lower level (series)'),
      options: [
        { value: '1', label: L('n = 1 (Lyman)', 'n = 1 (Lyman)') },
        { value: '2', label: L('n = 2 (Balmer)', 'n = 2 (Balmer)') },
        { value: '3', label: L('n = 3 (Paschen)', 'n = 3 (Paschen)') },
      ],
      default: '2',
      visibleIf: (v) => v.mode === 'wasserstoff',
    },
    {
      key: 'n2',
      type: 'number',
      label: L('Obere Stufe n', 'Upper level n'),
      min: 2,
      max: H_LEVEL_MAX,
      step: 1,
      default: 3,
      visibleIf: (v) => v.mode === 'wasserstoff',
    },
    {
      key: 'el',
      type: 'choice',
      label: L('Element', 'Element'),
      options: ALKALI_IDS.map((id) => ({ value: id, label: ALKALIS[id].name })),
      default: 'na',
      visibleIf: (v) => v.mode === 'stufen',
    },
    { key: 'tr', type: 'number', label: L('Übergang Nr.', 'Transition no.'), min: 1, max: 9, step: 1, default: 1, visibleIf: (v) => v.mode === 'stufen' },
    { key: 'lu', type: 'boolean', label: L('Lupe: Doppellinie', 'Magnifier: doublet'), default: false, visibleIf: (v) => v.mode === 'stufen' },
    {
      key: 'pr',
      type: 'choice',
      label: L('Unbekannte Probe', 'Unknown sample'),
      options: PROBE_IDS.map((id) => ({ value: id, label: PROBES[id].name })),
      default: 'gemisch1',
      visibleIf: (v) => v.mode === 'analyse',
    },
    { key: 'sel', type: 'text', label: L('Gewählte Elemente', 'Chosen elements'), default: '', maxLength: 40, visibleIf: () => false },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 14, placeholder: L('Zahl oder Nummer', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  actions: [
    { id: 'drop', label: L('Elektron fällt zurück', 'Electron drops back'), primary: true, visibleIf: (v) => v.mode === 'wasserstoff' },
    { id: 'trnext', label: L('Nächster Übergang', 'Next transition'), primary: true, visibleIf: (v) => v.mode === 'stufen' },
    { id: 'acheck', label: L('Auswahl prüfen', 'Check selection'), primary: true, visibleIf: (v) => v.mode === 'analyse' },
    { id: 'ahint', label: L('Tipp: unerklärte Linie', 'Hint: unexplained line'), visibleIf: (v) => v.mode === 'analyse' },
    { id: 'aclear', label: L('Auswahl leeren', 'Clear selection'), visibleIf: (v) => v.mode === 'analyse' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'task', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v: { readonly mode?: unknown }) =>
    v.mode === 'flamme'
      ? L('Wähle ein Salz: Die Flamme färbt sich, das Spektroskop zerlegt das Licht in Linien.', 'Choose a salt: the flame changes colour, the spectroscope splits the light into lines.')
      : v.mode === 'wasserstoff'
        ? L('Tippe eine Stufe an: Das Elektron fällt auf die untere Stufe und sendet ein Photon aus.', 'Tap a level: the electron drops to the lower level and emits a photon.')
        : v.mode === 'stufen'
          ? L('Tippe einen Übergang an. Die Lupe zeigt die Aufspaltung der p-Stufe.', 'Tap a transition. The magnifier shows the splitting of the p level.')
          : v.mode === 'analyse'
            ? L('Tippe Vergleichsspektren an, bis alle Linien der Probe erklärt sind. Dann „Auswahl prüfen“.', 'Tap reference spectra until every line of the sample is explained. Then “Check selection”.')
            : L('Gib die Zahl bzw. die Nummer der richtigen Antwort ein.', 'Enter the number or the number of the right answer.'),
  readouts: [
    { key: 'flamme', label: L('Flammenfarbe', 'Flame colour') },
    { key: 'linie', label: L('Stärkste sichtbare Linie', 'Strongest visible line') },
    { key: 'uebergang', label: L('Übergang', 'Transition') },
    { key: 'lambda', label: L('Wellenlänge', 'Wavelength') },
    { key: 'energie', label: L('Photonenenergie', 'Photon energy') },
    { key: 'farbe', label: L('Bereich / Farbe', 'Region / colour') },
    { key: 'aufsp', label: L('Aufspaltung', 'Splitting') },
    { key: 'treffer', label: L('Erkannt', 'Identified') },
    { key: 'score', label: L('Punkte', 'Score') },
  ],
  presets: [
    { id: 'natrium', label: L('Natrium: gelbe Flamme', 'Sodium: yellow flame'), values: { mode: 'flamme', salz: 'nacl', co: false } },
    { id: 'lithium', label: L('Lithium: rote Flamme', 'Lithium: red flame'), values: { mode: 'flamme', salz: 'licl', co: false } },
    { id: 'strontium', label: L('Strontium: auch rot – andere Linien', 'Strontium: also red – other lines'), values: { mode: 'flamme', salz: 'srcl2', co: false } },
    { id: 'kalium', label: L('Kalium im Gemisch: Cobaltglas', 'Potassium in a mixture: cobalt glass'), values: { mode: 'flamme', salz: 'na-k', co: true } },
    { id: 'kupfer', label: L('Kupfer: grüne Flamme', 'Copper: green flame'), values: { mode: 'flamme', salz: 'cucl2', co: false } },
    { id: 'halpha', label: L('Wasserstoff: rote Linie Hα', 'Hydrogen: red line Hα'), values: { mode: 'wasserstoff', n1: '2', n2: 3 } },
    { id: 'grenze', label: L('Balmer-Linien drängen sich zusammen', 'Balmer lines crowd together'), values: { mode: 'wasserstoff', n1: '2', n2: 7 } },
    { id: 'lyman', label: L('Lyman-Serie im UV', 'Lyman series in the UV'), values: { mode: 'wasserstoff', n1: '1', n2: 2 } },
    { id: 'doppel', label: L('Natrium-Doppellinie mit Lupe', 'Sodium doublet with magnifier'), values: { mode: 'stufen', el: 'na', tr: 1, lu: true } },
    { id: 'kstufen', label: L('Kalium: Termschema', 'Potassium: term diagram'), values: { mode: 'stufen', el: 'k', tr: 3, lu: false } },
    { id: 'gemisch', label: L('Salzgemisch analysieren', 'Analyse a salt mixture'), values: { mode: 'analyse', pr: 'gemisch1', sel: '' } },
    { id: 'bunsen', label: L('Wie Bunsen und Kirchhoff: neue Elemente', 'Like Bunsen and Kirchhoff: new elements'), values: { mode: 'analyse', pr: 'quelle', sel: '' } },
    { id: 'sonne', label: L('Fraunhofer-Linien im Sonnenlicht', 'Fraunhofer lines in sunlight'), values: { mode: 'analyse', pr: 'sonne', sel: '' } },
    { id: 'ueben', label: L('Üben', 'Practice'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvas: 'Atomspektren',
      canvasFlame: 'Brenner mit gefärbter Flamme und Magnesiastäbchen; darunter das Linienspektrum im Spektroskop und ein Energieschema der stärksten Linie',
      canvasH: 'Energiestufen des Wasserstoffatoms mit Übergängen und Photon; daneben das Linienspektrum der Serie',
      canvasLevels: 'Termschema eines Alkalimetalls mit s-, p- und d-Stufen und den Übergängen; daneben das Spektrum',
      canvasAnalysis: 'Unbekanntes Spektrum und Vergleichsspektren der Elemente zum Antippen',
      canvasQuiz: 'Übungsaufgabe zu Atomspektren',
    },
    en: {
      canvas: 'Atomic spectra',
      canvasFlame: 'Burner with coloured flame and magnesia rod; below it the line spectrum in the spectroscope and an energy diagram of the strongest line',
      canvasH: 'Energy levels of the hydrogen atom with transitions and photon; next to it the line spectrum of the series',
      canvasLevels: 'Term diagram of an alkali metal with s, p and d levels and the transitions; next to it the spectrum',
      canvasAnalysis: 'Unknown spectrum and reference spectra of the elements to tap',
      canvasQuiz: 'Practice task on atomic spectra',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    surface.autoZoom(780, 500);
    const p = ctx.params;
    const lang = () => ctx.lang;
    const tx = (de: string, en: string) => (ctx.lang === 'de' ? de : en);
    const th = (): ChemTheme => ctx.theme;
    const mode = () => p.mode as Mode;
    const fmt = (x: number, d = 1) => ctx.fmt.fixed(x, d);
    const nmText = (nm: number, d = 1) => `${fmt(nm, d)} nm`;

    let hits: Hit[] = [];
    /** Zeit für Flackern und Animationen */
    let time = 0;
    /** Rückfall im Wasserstoffbild: Phase 0–1 */
    let drop = 0;
    let analysis: AnalysisResult | null = null;
    /** Tipp in der Spektralanalyse: markierte Wellenlänge (oder null) */
    let hint: number | null = null;
    /** Tipp: alle Linien erklärt */
    let hintDone = false;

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
        if (w > o.maxW) style.size = Math.max(9, (style.size * o.maxW) / w);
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
      label(title, r.x + pad, y, { color: t.text, weight: 700, size: 13 });
      y += 6;
      for (const ln of rows) {
        // Absätze nur ganz zeigen: passt der Rest nicht mehr, hier aufhören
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

    const wideOf = (W: number, H: number) => W >= 600 && W / H >= 1.1;
    const regionText = (nm: number): string => {
      const r = regionOf(nm);
      if (nm >= 380 && nm < 400) return tx('violett, kaum sichtbar (Grenze zum UV)', 'violet, barely visible (edge of UV)');
      return r === 'uv' ? tx('UV', 'UV') : r === 'ir' ? tx('IR', 'IR') : colorName(nm)[lang()];
    };
    const regionLabels = () => ({ uv: tx('UV', 'UV'), ir: tx('IR', 'IR') });
    const elName = (id: ElementId) => SPECTRA[id].name[lang()];

    /** Linienliste als Text, z. B. „589,0 nm (Na)“ */
    const lineList = (lines: { nm: number; el?: string }[], max = 4) =>
      lines
        .slice(0, max)
        .map((l) => `${nmText(l.nm)}${l.el ? ` (${l.el})` : ''}`)
        .join(' · ');

    /* -------------------------------------------------------------- */
    /* Ansicht: Flammenfärbung                                         */
    /* -------------------------------------------------------------- */

    const saltId = () => (SALT_IDS.includes(p.salz as SaltId) ? (p.salz as SaltId) : 'nacl');

    /** Teilchen in der Flamme: steigen auf, einige leuchten kurz */
    const flameParticles = Array.from({ length: 26 }, (_, i) => ({ x: ((i * 37) % 23) / 23 - 0.5, phase: (i * 0.61803) % 1, glow: (i * 0.377) % 1 }));

    function drawFlameMode(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const id = saltId();
      const salt = SALTS[id];
      const cobalt = !!p.co;
      const lines = saltLines(id, cobalt);
      const raw = saltLines(id, false);
      const color = perceivedColor(lines);
      const strength = Math.min(1, 0.35 + visibleIntensity(lines) * 0.45);

      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.46, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.4 };
      stage(area);
      const s = Math.max(0.55, Math.min(1.25, Math.min(area.w / 330, area.h / 360)));
      const cx = area.x + area.w * 0.42;
      const base = area.y + area.h - 16;
      const top = drawBurner(g, cx, base, s, t, ctx.images.get('burner'));
      const flame = drawFlame(g, top, s, color, strength, time, t);
      // Teilchen: Metallatome steigen in der Flamme auf, angeregte leuchten
      const strongest = lines.filter((l) => isVisible(l.nm)).sort((a, b) => b.i - a.i)[0];
      for (const q of flameParticles) {
        const ph = (q.phase + time * 0.45) % 1;
        const px = flame.x + q.x * 22 * s * (1 - ph * 0.6);
        const py = flame.y - 8 * s - ph * flame.h * 0.85;
        const lit = Math.abs(((q.glow + time * 0.9) % 1) - 0.5) < 0.09;
        g.save();
        g.fillStyle = lit && strongest ? lightColor(strongest.nm, t, 0.95) : withAlpha(t.bg, 0.55);
        g.beginPath();
        g.arc(px, py, lit ? 3.2 * s : 1.6 * s, 0, Math.PI * 2);
        g.fill();
        g.restore();
      }
      drawRod(g, { x: flame.x + 6 * s, y: flame.y - flame.h * 0.32 }, s, true, t);
      if (cobalt) drawCobaltGlass(g, { x: flame.x - 54 * s, y: flame.y - flame.h * 1.02, w: 70 * s, h: flame.h * 0.95 }, t);
      // Titel
      formula(salt.formula, area.x + 14, area.y + 28, { size: 20 });
      label(salt.name[lang()], area.x + 14, area.y + 48, { size: 11.5 });
      label(`${tx('Flamme', 'Flame')}: ${salt.flame[lang()]}`, area.x + 14, area.y + 66, { size: 12, color: t.text, weight: 700 });
      if (cobalt) label(`${tx('durch Cobaltglas', 'through cobalt glass')}: ${cobaltView(id)[lang()]}`, area.x + 14, area.y + 84, { size: 12, color: t.series[0], weight: 700 });
      // Farbfleck
      g.save();
      g.fillStyle = rgb(color);
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.beginPath();
      g.arc(area.x + area.w - 30, area.y + 30, 14, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      label(tx('gesehen', 'seen'), area.x + area.w - 30, area.y + 58, { size: 10, align: 'center' });

      // rechts bzw. unten: Spektroskop und Energieschema
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      let y = right.y + 4;
      drawSpectroscope(g, right.x, y + 10, 0.55, t);
      label(tx('Im Spektroskop', 'In the spectroscope'), right.x + 44, y + 14, { size: 12, color: t.text, weight: 700 });
      y += 28;
      const strip: Rect = { x: right.x + 4, y, w: right.w - 8, h: wide ? 46 : 34 };
      y = drawSpectrum(g, strip, lines, { from: 380, to: 800, kind: 'emission', axis: true, tick: 50, regionLabels: regionLabels() }, t) + 4;
      // Linien benennen
      const named = raw
        .filter((l) => isVisible(l.nm) && !l.band)
        .sort((a, b) => b.i - a.i)
        .slice(0, 4)
        .map((l) => ({ nm: l.nm, el: elementOfLine(id, l) }));
      const bands = raw.filter((l) => l.band);
      const info: Line[] = [];
      if (named.length) info.push({ text: `${tx('Linien', 'Lines')}: ${lineList(named)}`, bold: true });
      for (const part of salt.parts) {
        const note = SPECTRA[part.el].bandNote;
        if (note && bands.length) info.push({ text: `${tx('Breite Streifen', 'Broad stripes')}: ${note[lang()]}`, color: t.muted });
      }
      if (cobalt)
        info.push({
          text: tx('Cobaltglas verschluckt Gelb und Grün (500–650 nm). Violett und tiefes Rot kommen durch.', 'Cobalt glass absorbs yellow and green (500–650 nm). Violet and deep red pass through.'),
          swatch: t.series[0],
        });
      else if (id === 'na-k')
        info.push({ text: tx('Das helle Gelb des Natriums überdeckt das schwache Violett des Kaliums.', 'The bright yellow of sodium masks the faint violet of potassium.'), swatch: t.series[3] });
      else if (id === 'licl' || id === 'srcl2')
        info.push({ text: tx('Lithium und Strontium färben beide rot. Erst das Spektrum unterscheidet sie.', 'Lithium and strontium both colour the flame red. Only the spectrum tells them apart.'), swatch: t.series[1] });
      // Die Beobachtungen bleiben vollständig, das Schema nutzt den zusätzlichen Platz.
      y = card({ x: right.x, y: y + 2, w: right.w, h: Math.max(60, right.y + right.h - y - 2) * (wide ? 0.5 : 1) }, tx('Was man sieht', 'What you see'), info, t.series[3]) + 10;
      // Energieschema der stärksten Linie
      const rest = right.y + right.h - y;
      if (rest > 90) drawMiniScheme({ x: right.x, y, w: right.w, h: rest }, id, cobalt);
    }

    /** Element, zu dem eine Linie einer Probe gehört */
    function elementOfLine(id: SaltId, l: SpecLine): string {
      for (const part of SALTS[id].parts) if (SPECTRA[part.el].lines.some((x) => x.nm === l.nm)) return part.el;
      return '';
    }

    /** Was man durch das Cobaltglas sieht */
    function cobaltView(id: SaltId): { de: string; en: string } {
      const lines = saltLines(id, true);
      if (visibleIntensity(lines) < 0.08) return L('kaum etwas', 'hardly anything');
      const c = perceivedColor(lines);
      const h = hueOf(c);
      if (h >= 250 && h < 320) return L('violett', 'violet');
      if (h >= 320 || h < 15) return L('rotviolett', 'red-violet');
      if (h < 45) return L('rot', 'red');
      if (h >= 180 && h < 250) return L('blau', 'blue');
      return L('grünlich', 'greenish');
    }

    /** Kleines Energieschema: Anregung durch Wärme, Rückfall mit Photon */
    function drawMiniScheme(r: Rect, id: SaltId, cobalt: boolean): void {
      const g = surface.g;
      const t = th();
      // stärkste Linie, die man (durch das Glas) sieht
      const seen = saltLines(id, cobalt)
        .filter((l) => isVisible(l.nm) && !l.band)
        .sort((a, b) => b.i - a.i)[0];
      const main = seen ?? strongestLine(SALTS[id].parts[0]!.el);
      const eV = 1239.842 / main.nm;
      label(tx('So entsteht die Linie', 'How the line forms'), r.x + 4, r.y + 14, { size: 12, color: t.text, weight: 700 });
      const y0 = r.y + r.h - 16;
      const y1 = r.y + 34;
      const x0 = r.x + 40;
      const x1 = Math.min(r.x + r.w - 20, x0 + 200);
      g.save();
      g.strokeStyle = t.text;
      g.lineWidth = 2.5;
      for (const yy of [y0, y1]) {
        g.beginPath();
        g.moveTo(x0, yy);
        g.lineTo(x1, yy);
        g.stroke();
      }
      g.restore();
      label(tx('Grundzustand', 'ground state'), x1 + 4 > r.x + r.w - 60 ? x0 : x1 + 6, y0 + (x1 + 4 > r.x + r.w - 60 ? 14 : 4), { size: 10.5 });
      label(tx('angeregt', 'excited'), x1 + 4 > r.x + r.w - 60 ? x0 : x1 + 6, y1 + (x1 + 4 > r.x + r.w - 60 ? -6 : 4), { size: 10.5 });
      label('E', r.x + 2, y1 + 4, { size: 12, color: t.text, weight: 700 });
      arrow(g, r.x + 16, y0, r.x + 16, y1 - 8, withAlpha(t.text, 0.6), 1.5, 7);
      // Phasen: 0–0,45 Anregung, 0,45–0,55 oben, 0,55–1 Rückfall mit Photon
      const ph = (time / 2.2) % 1;
      const ax = x0 + (x1 - x0) * 0.3;
      const bx = x0 + (x1 - x0) * 0.62;
      arrow(g, ax, y0 - 4, ax, y1 + 6, withAlpha(t.series[3]!, 0.85), 2, 8, [4, 3]);
      label(tx('Wärme', 'heat'), ax - 6, (y0 + y1) / 2, { size: 10.5, align: 'right', color: t.series[3] });
      arrow(g, bx, y1 + 4, bx, y0 - 6, lightColor(main.nm, t), 2.5, 9);
      const ey = ph < 0.45 ? y0 - (ph / 0.45) * (y0 - y1) : ph < 0.55 ? y1 : y1 + ((ph - 0.55) / 0.45) * (y0 - y1);
      const ex = ph < 0.5 ? ax : bx;
      g.save();
      g.fillStyle = t.series[0]!;
      g.beginPath();
      g.arc(ex, ey, 5, 0, Math.PI * 2);
      g.fill();
      g.restore();
      if (ph > 0.55) drawPhoton(g, bx + 10, (y0 + y1) / 2, Math.min(90, (ph - 0.55) * 260), 0, 9, lightColor(main.nm, t), 1);
      label(`${nmText(main.nm)} · ${fmt(eV, 2)} eV`, bx + 12, (y0 + y1) / 2 + 22, { size: 11, color: t.text });
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Wasserstoff                                            */
    /* -------------------------------------------------------------- */

    const n1Val = () => Math.max(1, Math.min(3, Number(p.n1) || 2));
    const n2Val = () => Math.max(n1Val() + 1, Math.min(H_LEVEL_MAX, Math.round(p.n2)));

    /**
     * y-Lage einer Energie im Stufenbild: Der Bereich −13,6 … −3,4 eV ist
     * gestaucht (mit Bruchzeichen), darüber linear – sonst lägen die oberen
     * Stufen aufeinander.
     */
    function hY(e: number, r: Rect): number {
      const e2 = hEnergy(2);
      const bottom = r.y + r.h;
      const lowPart = r.h * 0.22;
      if (e <= e2) return bottom - ((e - hEnergy(1)) / (e2 - hEnergy(1))) * lowPart;
      return bottom - lowPart - ((e - e2) / (0 - e2)) * (r.h - lowPart);
    }

    function drawHydrogen(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const n1 = n1Val();
      const n2 = n2Val();
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.5, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.56 };
      stage(area);
      const plot: Rect = { x: area.x + 74, y: area.y + 40, w: area.w - 120, h: area.h - 64 };
      label(tx('Energie E (eV)', 'Energy E (eV)'), area.x + 12, area.y + 22, { size: 12, color: t.text, weight: 700 });
      // Achse
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.beginPath();
      g.moveTo(plot.x - 30, plot.y + plot.h + 4);
      g.lineTo(plot.x - 30, plot.y - 10);
      g.stroke();
      // Bruchzeichen zwischen n = 1 und n = 2
      const by = (hY(hEnergy(1), plot) + hY(hEnergy(2), plot)) / 2;
      g.fillStyle = th().bg;
      g.fillRect(plot.x - 36, by - 5, 12, 10);
      g.beginPath();
      g.moveTo(plot.x - 36, by - 1);
      g.lineTo(plot.x - 24, by - 7);
      g.moveTo(plot.x - 36, by + 6);
      g.lineTo(plot.x - 24, by);
      g.stroke();
      g.restore();
      // Ionisierungsgrenze (E = 0)
      const y0 = hY(0, plot);
      g.save();
      g.fillStyle = withAlpha(t.series[4]!, 0.08);
      g.fillRect(plot.x, plot.y - 10, plot.w, y0 - plot.y + 10);
      g.strokeStyle = withAlpha(t.series[4]!, 0.8);
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(plot.x, y0);
      g.lineTo(plot.x + plot.w, y0);
      g.stroke();
      g.restore();
      label(tx('0 · Elektron frei', '0 · electron free'), plot.x + plot.w, y0 - 4, { size: 10.5, align: 'right', color: t.series[4] });
      // Stufen
      for (let n = 1; n <= H_LEVEL_MAX; n++) {
        const y = hY(hEnergy(n), plot);
        const active = n === n1 || n === n2;
        g.save();
        g.strokeStyle = active ? t.text : withAlpha(t.text, 0.55);
        g.lineWidth = active ? 3 : 1.8;
        g.beginPath();
        g.moveTo(plot.x, y);
        g.lineTo(plot.x + plot.w, y);
        g.stroke();
        g.restore();
        const crowded = n >= 6;
        if (!crowded || n === H_LEVEL_MAX) label(`n = ${n}`, plot.x + plot.w + 6, y + 4, { size: 11, color: active ? t.text : t.muted, weight: active ? 700 : 500 });
        if (n <= 4) label(fmt(hEnergy(n), 2), plot.x - 36, y + 4, { size: 10.5, align: 'right' });
        // antippen
        const hh = n >= 5 ? 6 : 14;
        hits.push({ id: `lvl:${n}`, rect: { x: plot.x, y: y - hh / 2, w: plot.w + 40, h: hh }, label: `n = ${n}` });
      }
      // alle Linien der Serie als dünne Pfeile, die gewählte kräftig
      const lines = seriesLines(n1);
      const xs = (k: number) => plot.x + 30 + (k / Math.max(1, lines.length)) * (plot.w - 50);
      lines.forEach((ln, k) => {
        const yTop = hY(hEnergy(ln.n2), plot);
        const yBot = hY(hEnergy(n1), plot);
        const sel = ln.n2 === n2;
        const col = lightColor(ln.nm, t, sel ? 1 : 0.55);
        arrow(g, xs(k), yTop + 2, xs(k), yBot - 2, col, sel ? 3.2 : 1.6, sel ? 10 : 7);
        if (sel || lines.length <= 4) label(hLineName(n1, ln.n2), xs(k) + 5, (yTop + yBot) / 2 + (k % 2) * 12, { size: 10.5, color: sel ? t.text : t.muted, weight: sel ? 700 : 500 });
        hits.push({ id: `lvl:${ln.n2}`, rect: { x: xs(k) - 8, y: yTop, w: 16, h: Math.max(10, yBot - yTop) }, label: hLineName(n1, ln.n2) });
      });
      // Elektron und Photon (animiert)
      const k = lines.findIndex((l) => l.n2 === n2);
      const x = xs(Math.max(0, k));
      const yTop = hY(hEnergy(n2), plot);
      const yBot = hY(hEnergy(n1), plot);
      const ph = Math.min(1, drop);
      const ey = ph < 0.35 ? yTop : ph < 0.65 ? yTop + ((ph - 0.35) / 0.3) * (yBot - yTop) : yBot;
      g.save();
      g.fillStyle = t.series[0]!;
      g.strokeStyle = t.bg;
      g.lineWidth = 2;
      g.beginPath();
      g.arc(x, ey, 6.5, 0, Math.PI * 2);
      g.fill();
      g.stroke();
      g.restore();
      const nm = hWavelength(n1, n2);
      if (ph > 0.6 && ph < 1) {
        const len = Math.min(plot.w * 0.6, (ph - 0.6) * 520);
        drawPhoton(g, x + 10, (yTop + yBot) / 2, len, -0.15, isVisible(nm) ? 12 : nm < 400 ? 6 : 20, lightColor(nm, t), 1 - Math.max(0, ph - 0.9) * 10);
      }

      // rechts: Spektrum und Rechnung
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      const ser = seriesOf(n1);
      let y = right.y + 14;
      label(`${ser.name[lang()]} (${ser.region[lang()]})`, right.x + 4, y, { size: 12.5, color: t.text, weight: 700 });
      y += 24;
      const range = n1 === 1 ? { from: 85, to: 130, tick: 10 } : n1 === 2 ? { from: 350, to: 700, tick: 50 } : { from: 800, to: 1950, tick: 200 };
      const specLines: SpecLine[] = seriesLines(n1, 30).map((l) => ({ nm: l.nm, i: l.n2 <= H_LEVEL_MAX ? 1 : 0.35 }));
      const strip: Rect = { x: right.x + 4, y, w: right.w - 8, h: wide ? 46 : 34 };
      y = drawSpectrum(g, strip, specLines, { ...range, kind: 'emission', axis: true, highlight: nm, regionLabels: n1 === 2 ? regionLabels() : undefined, fmt: (v) => fmt(v, 0) }, t);
      // Seriengrenze markieren
      const lim = hSeriesLimit(n1);
      const lx = spectrumX(strip, range, lim);
      g.save();
      g.strokeStyle = t.series[4]!;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(lx, strip.y - 6);
      g.lineTo(lx, strip.y + strip.h + 2);
      g.stroke();
      g.restore();
      label(tx('Grenze', 'limit'), lx + 3, strip.y - 4, { size: 10, color: t.series[4] });
      if (n1 !== 2) {
        label(tx('unsichtbar – im Bild grau dargestellt', 'invisible – shown in grey'), right.x + 4, y + 14, { size: 10.5 });
        y += 18;
      }
      const dE = hEnergy(n2) - hEnergy(n1);
      const lines2: Line[] = [
        { text: `E_${n2} − E_${n1} = ${fmt(hEnergy(n2), 2)} eV − (${fmt(hEnergy(n1), 2)} eV) = ${fmt(dE, 2)} eV`, bold: true },
        { text: `1/λ = R_H · (1/${n1}² − 1/${n2}²) → λ = ${nmText(nm)}`, swatch: lightColor(nm, t) },
        { text: `${tx('Bereich', 'Region')}: ${regionText(nm)}${isVisible(nm) || nm >= 380 ? '' : tx(' (unsichtbar)', ' (invisible)')}` },
        { text: `${tx('Je Mol Photonen', 'Per mole of photons')}: ${fmt(kjPerMolFromEV(dE), 0)} kJ/mol`, color: t.muted },
      ];
      if (n1 === 2 && n2 >= 6)
        lines2.push({ text: tx(`Die Linien rücken zur Grenze bei ${nmText(lim)} zusammen, weil die Stufen oben immer dichter liegen.`, `The lines crowd towards the limit at ${nmText(lim)} because the levels get closer towards the top.`), color: t.series[4] });
      card({ x: right.x, y: y + 12, w: right.w, h: right.y + right.h - y - 12 }, `${tx('Übergang', 'Transition')} n = ${n2} → n = ${n1} (${hLineName(n1, n2)})`, lines2, isVisible(nm) ? t.series[0] : t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Energiestufen der Alkalimetalle                        */
    /* -------------------------------------------------------------- */

    const alkali = (): Alkali => ALKALIS[(ALKALI_IDS.includes(p.el as AlkaliId) ? p.el : 'na') as AlkaliId];
    const trIndex = () => {
      const a = alkali();
      return Math.max(0, Math.min(a.transitions.length - 1, Math.round(p.tr) - 1));
    };

    function drawLevels(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      const wide = wideOf(W, H);
      hits = [];
      const a = alkali();
      const sel = trIndex();
      const area: Rect = wide ? { x: 8, y: 8, w: W * 0.56, h: H - 16 } : { x: 8, y: 8, w: W - 16, h: H * 0.58 };
      stage(area);
      const plot: Rect = { x: area.x + 56, y: area.y + 46, w: area.w - 76, h: area.h - 70 };
      const Y = (e: number) => plot.y + plot.h - (e / a.ionisation) * plot.h;
      formula(a.symbol, area.x + area.w - 14, area.y + 30, { size: 22, align: 'right' });
      // Name links neben dem Symbol, damit die Ionisierungslinie ihn nicht kreuzt
      label(`${a.name[lang()]} · Z = ${a.z}`, area.x + area.w - 50, area.y + 27, { size: 11.5, align: 'right' });
      label(tx('E (eV)', 'E (eV)'), area.x + 12, area.y + 22, { size: 12, color: t.text, weight: 700 });
      // Achse mit Teilung
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.5);
      g.beginPath();
      g.moveTo(plot.x - 22, plot.y + plot.h + 2);
      g.lineTo(plot.x - 22, plot.y - 12);
      g.stroke();
      g.restore();
      for (let e = 0; e <= a.ionisation; e += 1) {
        label(fmt(e, 0), plot.x - 28, Y(e) + 4, { size: 10.5, align: 'right' });
        g.save();
        g.strokeStyle = withAlpha(t.text, 0.5);
        g.beginPath();
        g.moveTo(plot.x - 26, Y(e));
        g.lineTo(plot.x - 22, Y(e));
        g.stroke();
        g.restore();
      }
      // Ionisierungsgrenze
      g.save();
      g.strokeStyle = withAlpha(t.series[4]!, 0.8);
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(plot.x, Y(a.ionisation));
      g.lineTo(plot.x + plot.w, Y(a.ionisation));
      g.stroke();
      g.restore();
      label(`${tx('Ionisierung', 'ionisation')} ${fmt(a.ionisation, 2)} eV`, plot.x, Y(a.ionisation) - 5, { size: 10.5, color: t.series[4] });
      // Spalten s, p, d
      const colW = plot.w / 3;
      const colX = (l: number) => plot.x + colW * l + colW * 0.18;
      const barW = colW * 0.64;
      ['s', 'p', 'd'].forEach((s, l) => label(s, colX(l) + barW / 2, plot.y + plot.h + 18, { size: 13, align: 'center', color: t.text, weight: 700 }));
      const lupe = !!p.lu;
      const dbl = doubletSplitting(a);
      // Bei aufgespaltenen p-Stufen die beiden Striche leicht auseinanderziehen (sonst deckungsgleich)
      const termY = (id: string) => {
        const term = termById(a, id);
        let y = Y(term.e);
        if (term.j) y += term.j === '1/2' ? 3 : -3;
        return y;
      };
      const tr = a.transitions[sel]!;
      for (const term of a.terms) {
        const y = termY(term.id);
        const active = term.id === tr.upper || term.id === tr.lower;
        g.save();
        g.strokeStyle = active ? t.text : withAlpha(t.text, 0.6);
        g.lineWidth = active ? 3 : 2;
        g.beginPath();
        g.moveTo(colX(term.l), y);
        g.lineTo(colX(term.l) + barW, y);
        g.stroke();
        g.restore();
        if (!term.j || term.j === '3/2') {
          const right = term.l === 2;
          label(term.label, colX(term.l) + (right ? barW + 4 : -4), y + 4, { size: 11, align: right ? 'left' : 'right', color: active ? t.text : t.muted, weight: active ? 700 : 500 });
        }
      }
      // Übergänge
      a.transitions.forEach((trn, i) => {
        const up = termById(a, trn.upper);
        const lo = termById(a, trn.lower);
        const d = transitionData(a, trn);
        const isSel = i === sel;
        const fx = colX(up.l) + barW * (up.l > lo.l ? 0.2 : 0.75) + (up.j === '1/2' ? -6 : 0);
        const tx2 = colX(lo.l) + barW * (up.l > lo.l ? 0.8 : 0.25) + (up.j === '1/2' ? -6 : 0);
        const y1 = termY(up.id);
        const y2 = termY(lo.id);
        const col = d.region === 'vis' ? lightColor(d.nm, t, isSel ? 1 : 0.6) : withAlpha(t.muted, isSel ? 0.95 : 0.45);
        arrow(g, fx, y1 + 2, tx2, y2 - 2, col, isSel ? 3.4 : 1.6, isSel ? 10 : 7, d.region === 'vis' ? [] : [5, 4]);
        const mx = (fx + tx2) / 2;
        const my = (y1 + y2) / 2;
        if (isSel) {
          const txt = `${nmText(d.nm)}`;
          const w = textW(txt, 11.5, 700) + 10;
          g.save();
          g.fillStyle = withAlpha(t.bg, 0.9);
          roundRect(g, mx + 6, my - 10, w, 18, 5);
          g.fill();
          g.restore();
          label(txt, mx + 11, my + 3, { size: 11.5, color: t.text, weight: 700 });
        }
        hits.push({ id: `tr:${i + 1}`, rect: { x: mx - 14, y: my - 14, w: 28, h: 28 }, label: `${up.label} → ${lo.label} (${nmText(d.nm)})` });
      });
      // Lupe auf die Doppellinie
      if (lupe && dbl) {
        const p1 = a.terms.find((x) => x.l === 1 && x.j === '1/2')!;
        const p3 = a.terms.find((x) => x.l === 1 && x.j === '3/2')!;
        // Platz: d-Spalte unterhalb der tiefsten d-Stufe (dort liegen keine Stufen und Übergänge)
        const lowestD = Math.min(...a.terms.filter((x) => x.l === 2).map((x) => x.e));
        const lw = Math.min(160, colW * 1.1);
        const lh = Math.min(96, Y(0) - Y(lowestD) - 24);
        const lens: Rect = { x: plot.x + plot.w - lw, y: Y(0) - lh - 10, w: lw, h: lh };
        g.save();
        g.fillStyle = withAlpha(th().bg, 0.95);
        g.strokeStyle = t.series[4]!;
        g.lineWidth = 2;
        roundRect(g, lens.x, lens.y, lens.w, lens.h, 10);
        g.fill();
        g.stroke();
        // Verbindung zur p-Stufe
        g.setLineDash([3, 3]);
        g.beginPath();
        g.moveTo(colX(1) + barW, Y(p3.e));
        g.lineTo(lens.x, lens.y + lens.h / 2);
        g.stroke();
        g.restore();
        const ya = lens.y + 34;
        const yb = lens.y + 62;
        for (const [yy, term] of [
          [ya, p3],
          [yb, p1],
        ] as const) {
          g.save();
          g.strokeStyle = t.text;
          g.lineWidth = 2.5;
          g.beginPath();
          g.moveTo(lens.x + 12, yy);
          g.lineTo(lens.x + lens.w * 0.55, yy);
          g.stroke();
          g.restore();
          label(`${term.label} j = ${term.j}`, lens.x + lens.w * 0.58, yy + 4, { size: 10.5, color: t.text });
        }
        label(`Δ = ${fmt(dbl.meV, 1)} meV`, lens.x + 12, lens.y + 18, { size: 11, color: t.series[4], weight: 700 });
        label(tx('stark vergrößert', 'greatly enlarged'), lens.x + 12, lens.y + lens.h - 10, { size: 9.5 });
      }

      // rechts: Daten des Übergangs und Spektrum
      const right: Rect = wide ? { x: area.x + area.w + 14, y: 8, w: W - area.w - 30, h: H - 16 } : { x: 8, y: area.y + area.h + 10, w: W - 16, h: H - area.h - 18 };
      const d = transitionData(a, tr);
      const up = termById(a, tr.upper);
      const lo = termById(a, tr.lower);
      const specLines: SpecLine[] = a.transitions.map((x) => ({ nm: transitionData(a, x).nm, i: x.strength }));
      let y = right.y + 14;
      label(tx('Linien im Spektroskop', 'Lines in the spectroscope'), right.x + 4, y, { size: 12.5, color: t.text, weight: 700 });
      y += 10;
      const strip: Rect = { x: right.x + 4, y, w: right.w - 8, h: wide ? 40 : 30 };
      y = drawSpectrum(g, strip, specLines.map((l) => ({ ...l, i: Math.max(0.25, Math.sqrt(l.i)) })), { from: 380, to: 800, kind: 'emission', axis: true, highlight: d.region === 'vis' ? d.nm : undefined, regionLabels: regionLabels() }, t);
      if (lupe && dbl) {
        const center = (transitionData(a, a.transitions[0]!).nm + transitionData(a, a.transitions[1]!).nm) / 2;
        const half = Math.max(1.5, dbl.nm * 1.4);
        y += 8;
        label(`${tx('Lupe', 'Magnifier')}: ${fmt(center - half, 1)} … ${fmt(center + half, 1)} nm`, right.x + 4, y + 8, { size: 11, color: t.series[4], weight: 700 });
        y += 14;
        const zoom: Rect = { x: right.x + 4, y, w: right.w - 8, h: wide ? 34 : 26 };
        y = drawSpectrum(g, zoom, specLines.slice(0, 2).map((l) => ({ ...l, i: 1 })), { from: center - half, to: center + half, kind: 'emission', axis: true, tick: half > 2 ? 1 : 0.5, lineW: 3, fmt: (v) => fmt(v, 1) }, t);
      }
      const lines: Line[] = [
        { text: `ΔE = ${fmt(up.e, 4)} eV − ${fmt(lo.e, 4)} eV = ${fmt(d.eV, 4)} eV`, bold: true },
        { text: `λ = h · c / ΔE = ${nmText(d.nm)} (${regionText(d.nm)})`, swatch: d.region === 'vis' ? lightColor(d.nm, t) : t.muted },
      ];
      if (up.j || lo.j) lines.push({ text: tx(`Obere Stufe: ${up.label} mit j = ${up.j ?? '–'}`, `Upper level: ${up.label} with j = ${up.j ?? '–'}`), color: t.muted });
      if (dbl && (sel <= 1 || lupe))
        lines.push({ text: tx(`Doppellinie: ${fmt(dbl.nm, 1)} nm Abstand, Stufen ${fmt(dbl.meV, 1)} meV auseinander.`, `Doublet: ${fmt(dbl.nm, 1)} nm apart, levels ${fmt(dbl.meV, 1)} meV apart.`), swatch: t.series[4] });
      lines.push({ text: a.note[lang()], color: t.muted });
      card({ x: right.x, y: y + 12, w: right.w, h: right.y + right.h - y - 12 }, `${tx('Übergang', 'Transition')} ${sel + 1}: ${up.label}${up.j ? ` (${up.j})` : ''} → ${lo.label}`, lines, d.region === 'vis' ? t.series[3] : t.series[4]);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht: Spektralanalyse                                        */
    /* -------------------------------------------------------------- */

    const probeId = () => (PROBE_IDS.includes(p.pr as ProbeId) ? (p.pr as ProbeId) : 'gemisch1');
    const selection = () => parseSelection(String(p.sel ?? ''));
    const REF_COLORS = (t: ChemTheme) => [t.series[0]!, t.series[3]!, t.series[4]!, t.series[2]!, t.series[5]!, t.series[1]!];

    function drawAnalysis(W: number, H: number): void {
      const t = th();
      const g = surface.g;
      hits = [];
      const id = probeId();
      const pr = PROBES[id];
      const sel = selection();
      const narrow = W < 600;
      const pad = 10;
      const left = pad;
      const fullW = W - 2 * pad;
      const range = pr.kind === 'absorption' ? { from: 385, to: 700 } : { from: 400, to: 790 };
      const labelW = narrow ? 78 : 112;
      const stripX = left + labelW;
      const stripW = fullW - labelW - 4;
      let y = pad + 16;
      label(pr.name[lang()], left + 2, y, { size: 14, color: t.text, weight: 700 });
      y += 6;
      const intro = splitLines(pr.text[lang()], fullW - 4, `500 ${narrow ? 11 : 12}px ${t.font}`);
      const introShown = intro.slice(0, narrow ? 3 : 2);
      for (const ln of introShown) {
        y += narrow ? 14 : 15;
        label(ln, left + 2, y, { size: narrow ? 11 : 12, color: t.muted, weight: 500 });
      }
      y += 12;
      // unbekanntes Spektrum, mit Markierungen der gewählten Elemente
      const cols = REF_COLORS(t);
      const marks: { nm: number; color: string }[] = [];
      sel.forEach((el) => {
        const c = cols[ELEMENT_IDS.indexOf(el) % cols.length]!;
        for (const l of SPECTRA[el].lines) if (l.i >= 0.2) marks.push({ nm: l.nm, color: c });
      });
      label(tx('Probe', 'Sample'), left + 2, y + 24, { size: 12.5, color: t.text, weight: 700 });
      const unk: Rect = { x: stripX, y, w: stripW, h: narrow ? 40 : 52 };
      y = drawSpectrum(g, unk, probeLines(id), { ...range, kind: pr.kind, axis: true, marks, regionLabels: regionLabels(), lineW: pr.kind === 'absorption' ? 1.6 : 2.2 }, t) + 6;
      if (hint !== null) {
        // Tipp: Ring um die unerklärte Linie und ihre Wellenlänge
        const hx = spectrumX(unk, range, hint);
        g.save();
        g.strokeStyle = t.series[1]!;
        g.lineWidth = 2.5;
        roundRect(g, hx - 7, unk.y - 4, 14, unk.h + 8, 6);
        g.stroke();
        g.restore();
        const txt = `${tx('Tipp', 'Hint')}: ${nmText(hint)}`;
        const tw = textW(txt, 11.5, 700);
        label(txt, Math.min(unk.x + unk.w - tw, Math.max(unk.x, hx - tw / 2)), unk.y - 7, { size: 11.5, color: t.series[1], weight: 700 });
      } else if (hintDone) {
        label(tx('Tipp: Alle kräftigen Linien sind erklärt.', 'Hint: all strong lines are explained.'), unk.x, unk.y - 7, { size: 11.5, color: t.series[2], weight: 700 });
      }
      // Vergleichsspektren
      label(tx('Vergleich: antippen zum Auswählen', 'Reference: tap to select'), left + 2, y + 10, { size: 11, color: t.muted });
      y += 18;
      const rows = pr.candidates;
      const bottomSpace = analysis ? (narrow ? 70 : 56) : 24;
      const rowH = Math.max(18, Math.min(34, (H - y - bottomSpace) / rows.length - 6));
      rows.forEach((el) => {
        const isSel = sel.includes(el);
        const c = cols[ELEMENT_IDS.indexOf(el) % cols.length]!;
        const r: Rect = { x: stripX, y, w: stripW, h: rowH };
        g.save();
        if (isSel) {
          g.fillStyle = withAlpha(c, t.dark ? 0.28 : 0.14);
          roundRect(g, left, y - 3, fullW, rowH + 6, 7);
          g.fill();
          g.strokeStyle = c;
          g.lineWidth = 2;
          roundRect(g, left, y - 3, fullW, rowH + 6, 7);
          g.stroke();
        }
        g.restore();
        // Kästchen
        g.save();
        g.strokeStyle = isSel ? c : withAlpha(t.text, 0.5);
        g.lineWidth = 2;
        roundRect(g, left + 6, y + rowH / 2 - 7, 14, 14, 3);
        g.stroke();
        if (isSel) {
          g.strokeStyle = c;
          g.beginPath();
          g.moveTo(left + 9, y + rowH / 2);
          g.lineTo(left + 12.5, y + rowH / 2 + 4);
          g.lineTo(left + 18, y + rowH / 2 - 4);
          g.stroke();
        }
        g.restore();
        label(narrow ? el : `${el} · ${elName(el)}`, left + 26, y + rowH / 2 + 4, { size: narrow ? 12 : 11.5, color: isSel ? t.text : t.muted, weight: isSel ? 700 : 600 });
        drawSpectrum(g, r, SPECTRA[el].lines, { ...range, kind: 'emission', lineW: 2 }, t);
        // Nach dem Prüfen: Wie viele kräftige Linien des Elements kommen in der Probe vor?
        if (analysis) {
          const strong = SPECTRA[el].lines.filter((l) => isVisible(l.nm) && l.i >= 0.3).length;
          const found = Math.round(matchScore(id, el) * strong);
          const txt = tx(`${found} von ${strong} Linien`, `${found} of ${strong} lines`);
          const tw = textW(txt, 10.5, 700) + 10;
          g.save();
          g.fillStyle = withAlpha(t.bg, 0.85);
          roundRect(g, r.x + r.w - tw - 4, r.y + 3, tw, Math.min(18, r.h - 6), 5);
          g.fill();
          g.restore();
          label(txt, r.x + r.w - 9, r.y + Math.min(18, r.h - 6) / 2 + 7, {
            size: 10.5,
            align: 'right',
            weight: 700,
            color: found === strong && strong > 0 ? t.series[2] : found > 0 ? t.series[3] : t.muted,
          });
        }
        hits.push({ id: `el:${el}`, rect: { x: left, y: y - 3, w: fullW, h: rowH + 6 }, label: elName(el) });
        y += rowH + 6;
      });
      // Ergebnis
      if (analysis) {
        const ok = analysis.correct;
        const parts: string[] = [];
        if (analysis.missing.length) parts.push(tx(`Es fehlen noch ${analysis.missing.length} Element(e).`, `${analysis.missing.length} element(s) still missing.`));
        if (analysis.wrong.length) parts.push(tx(`Nicht enthalten: ${analysis.wrong.join(', ')}.`, `Not contained: ${analysis.wrong.join(', ')}.`));
        const msg = ok ? tx(`Richtig! Enthalten: ${PROBES[id].elements.map(elName).join(', ')}.`, `Correct! Contained: ${PROBES[id].elements.map(elName).join(', ')}.`) : parts.join(' ');
        g.save();
        g.font = `700 ${narrow ? 12 : 13}px ${t.font}`;
        g.fillStyle = ok ? t.series[2]! : t.series[1]!;
        wrapText(msg, left + 4, H - (narrow ? 50 : 34), fullW - 8, 16);
        g.restore();
        if (ok && id === 'quelle')
          label(tx('Die blauen Linien gaben Caesium (lat. caesius = himmelblau), die roten Rubidium (rubidus = dunkelrot) den Namen.', 'The blue lines gave caesium (Latin caesius = sky blue) its name, the red ones rubidium (rubidus = dark red).'), left + 4, H - 12, { size: narrow ? 9.5 : 11, color: t.muted });
        if (ok && id === 'sonne')
          label(tx('Helium wurde 1868 zuerst im Licht der Sonne entdeckt (helios = Sonne).', 'Helium was first discovered in sunlight in 1868 (helios = sun).'), left + 4, H - 12, { size: narrow ? 9.5 : 11, color: t.muted });
      }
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
            ? `${tx('Deine Antwort', 'Your answer')}: ${ans}`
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
          y = wrapText(task.solution[lang()].replace(/_\{([^}]*)\}/g, '$1'), pad, y, maxW, (narrow ? 13 : 14) * 1.4) + 8;
        }
      }
      // kleiner Regenbogen als Orientierung
      if (y < H - 70) {
        const rb: Rect = { x: pad, y: H - 58, w: Math.min(maxW, 360), h: 12 };
        drawRainbow(g, rb, t);
        g.font = `500 10px ${t.font}`;
        g.fillStyle = t.muted;
        g.textBaseline = 'top';
        g.textAlign = 'left';
        g.fillText('400 nm', rb.x, rb.y + 15);
        g.textAlign = 'right';
        g.fillText('780 nm', rb.x + rb.w, rb.y + 15);
        g.textAlign = 'left';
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
      if (kind === 'lvl') {
        const n = Number(val);
        if (n > n1Val()) {
          drop = 0;
          ctx.set({ n2: n });
        } else if (n <= 3) {
          drop = 0;
          ctx.set({ n1: String(n) as '1' | '2' | '3', n2: Math.max(n + 1, n2Val()) });
        }
      } else if (kind === 'tr') {
        ctx.set({ tr: Number(val) });
      } else if (kind === 'el') {
        analysis = null;
        ctx.set({ sel: toggleSelection(String(p.sel ?? ''), val as ElementId) });
      }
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
      for (const k of ['flamme', 'linie', 'uebergang', 'lambda', 'energie', 'farbe', 'aufsp', 'treffer', 'score']) show(k, null);
      if (m === 'flamme') {
        const id = saltId();
        show('flamme', SALTS[id].flame[lang()]);
        const ln = saltLines(id, !!p.co)
          .filter((l) => isVisible(l.nm))
          .sort((a, b) => b.i - a.i)[0];
        if (ln) show('linie', `${nmText(ln.nm)} (${elementOfLine(id, ln) || '—'})`);
      } else if (m === 'wasserstoff') {
        const n1 = n1Val();
        const n2 = n2Val();
        const nm = hWavelength(n1, n2);
        show('uebergang', `n = ${n2} → n = ${n1} (${hLineName(n1, n2)})`);
        show('lambda', nmText(nm));
        show('energie', `${fmt(hEnergy(n2) - hEnergy(n1), 2)} eV`);
        show('farbe', regionText(nm));
      } else if (m === 'stufen') {
        const a = alkali();
        const trn = a.transitions[trIndex()]!;
        const d = transitionData(a, trn);
        show('uebergang', `${termById(a, trn.upper).label} → ${termById(a, trn.lower).label}`);
        show('lambda', nmText(d.nm));
        show('energie', `${fmt(d.eV, 3)} eV`);
        show('farbe', regionText(d.nm));
        const dbl = doubletSplitting(a);
        if (dbl) show('aufsp', `${fmt(dbl.meV, 1)} meV · ${fmt(dbl.nm, 1)} nm`);
      } else if (m === 'analyse') {
        const id = probeId();
        const sel = selection();
        const good = sel.filter((e) => PROBES[id].elements.includes(e)).length;
        show('treffer', analysis ? `${good} / ${PROBES[id].elements.length}` : `${sel.length} ${tx('gewählt', 'chosen')}`);
      } else show('score', `${score.right} / ${score.all}`);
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
        if (fresh || changed.has('pr') || changed.has('sel')) {
          analysis = null;
          hint = null;
          hintDone = false;
        }
        if (changed.has('n1') || changed.has('n2')) drop = 0;
        // Die obere Stufe muss über der unteren liegen
        if (source === 'input' && changed.has('n1') && Math.round(p.n2) <= n1Val()) ctx.set({ n2: n1Val() + 1 });
        if (source === 'input' && changed.has('el') && Math.round(p.tr) > alkali().transitions.length) ctx.set({ tr: 1 });
        const m = mode();
        const key = { flamme: 'canvasFlame', wasserstoff: 'canvasH', stufen: 'canvasLevels', analyse: 'canvasAnalysis', ueben: 'canvasQuiz' }[m];
        surface.canvas.setAttribute('aria-label', ctx.t(key));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'task') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        } else if (id === 'drop') {
          drop = 0;
          ctx.clock.play();
        } else if (id === 'trnext') {
          const n = alkali().transitions.length;
          ctx.set({ tr: (trIndex() + 1) % n + 1 });
          return;
        } else if (id === 'acheck') {
          analysis = checkAnalysis(probeId(), String(p.sel ?? ''));
          ctx.announce(analysis.correct ? tx('Richtig!', 'Correct!') : tx('Noch nicht vollständig.', 'Not complete yet.'));
        } else if (id === 'ahint') {
          const rest = unexplainedLines(probeId(), String(p.sel ?? ''));
          hint = rest.length ? rest[0]!.nm : null;
          hintDone = rest.length === 0;
          if (hint !== null) {
            const who = elementsForLine(probeId(), hint).length;
            ctx.announce(
              tx(
                `Die Linie bei ${nmText(hint)} ist noch nicht erklärt. ${who === 1 ? 'Ein Vergleichsspektrum passt dazu.' : `${who} Vergleichsspektren haben dort eine Linie.`}`,
                `The line at ${nmText(hint)} is not explained yet. ${who === 1 ? 'One reference spectrum matches it.' : `${who} reference spectra have a line there.`}`,
              ),
            );
          } else ctx.announce(tx('Alle kräftigen Linien sind erklärt.', 'All strong lines are explained.'));
        } else if (id === 'aclear') {
          analysis = null;
          ctx.set({ sel: '' });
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
        if (m === 'wasserstoff') {
          drop += d / DROP_PERIOD;
          if (drop > 1.25) drop = 0;
        }
      },
      render() {
        const W = surface.width;
        const H = surface.height;
        surface.begin();
        const m = mode();
        if (m === 'flamme') drawFlameMode(W, H);
        else if (m === 'wasserstoff') drawHydrogen(W, H);
        else if (m === 'stufen') drawLevels(W, H);
        else if (m === 'analyse') drawAnalysis(W, H);
        else drawQuiz(W, H);
        keyTargets();
      },
      destroy: () => surface.destroy(),
    };
  },
});
