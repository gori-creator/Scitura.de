import { defineSimulation, drawCard, drawPerson, drawPersonPhoto, ease, measureSubText, offscreenCanvas, Plot, prefersReducedMotion, roundRect, scaledSprite, softShadow, subText, Surface, textOn, Tween, withAlpha, type Rect } from '../../../sim-core';
import { drawCliff, drawForkOnBox, drawMonochord, drawPipe, drawSpeaker, drawSpeakerBox, drawStopwatch, drawValleyPhoto } from './art';
import {
  addLevels,
  audible,
  band,
  beatFreq,
  C_AIR,
  dbFromAmplitude,
  displacement,
  echoMinDistance,
  echoTime,
  harmonics,
  HEARING,
  hearingRisk,
  hearingThreshold,
  medium,
  MEDIA,
  noteOf,
  pipeFreq,
  stringFreq,
  stringSpeed,
  STRINGS,
  NOISES,
  period,
  pressureDev,
  soundSpeedAir,
  splAtDistance,
  twoTones,
  waveform,
  wavelength,
  type Timbre,
} from './model';

const L = (de: string, en: string) => ({ de, en });
const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
const TAU = 2 * Math.PI;

/**
 * Schall: Tongenerator mit Oszilloskop (Tonhöhe = Frequenz, Lautstärke =
 * Amplitude, Klangfarbe = Obertöne), Ausbreitung als Längswelle in
 * verschiedenen Stoffen, Pegel in dB und Abnahme mit der Entfernung,
 * Hörbereiche und Hörschwelle, Echo und Schwebung. Auf Wunsch ist der Ton
 * zu hören (Web Audio, erst nach Antippen).
 */
export default defineSimulation({
  id: 'schall',
  animated: true,
  images: {
    fork: 'stimmgabel.webp',
    valley: 'felswand.webp',
    box: 'lautsprecher.webp',
    // Hörbereich: Tiere vor den Balken (der Mensch wird mit drawPerson gezeichnet); ohne Bilder nur die Namen
    dog: 'hund.webp',
    cat: 'katze.webp',
    bat: 'fledermaus.webp',
    dolphin: 'delfin.webp',
    elephant: 'elefant.webp',
    // Personen (Runde 10): Echo (ruft) und Lautstärke (hört zu); ohne Fotos die gezeichnete Figur
    caller: 'person-ruft.webp',
    listener: 'person-steht.webp',
    // Runde 14: Gehäuse des Oszilloskops als Rahmen um den Bildschirm (ohne Bedienfeld)
    scope: 'oszilloskop.webp',
    // Runde 15: Resonanzkasten des Monochords (ohne Saite und Stege); ohne Foto das gezeichnete Brett
    monochord: 'monochord.webp',
    // Runde 14: Orgelpfeifen (liegend in Teilen gezeichnet, Luftteilchen davor)
    pipeOpen: 'orgelpfeife-offen.webp',
    pipeClosed: 'orgelpfeife-gedackt.webp',
  },
  animatedIf: (v) => v.mode === 'osc' || v.mode === 'wave' || v.mode === 'level' || v.mode === 'beat' || v.mode === 'source',
  layout: { aspect: 1.55, aspectNarrow: 0.5 },
  hint: L('Tipp: „Ton anhören“ antippen – Lautsprecher oder Kopfhörer leise stellen.', 'Tip: tap “Play the sound” – turn your speakers or headphones down.'),
  groups: [{ id: 'view', label: L('Anzeige', 'Display') }],
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'osc', label: L('Tonhöhe und Lautstärke (Oszilloskop)', 'Pitch and loudness (oscilloscope)') },
        { value: 'wave', label: L('Schallausbreitung', 'How sound travels') },
        { value: 'level', label: L('Lautstärke in Dezibel', 'Loudness in decibels') },
        { value: 'range', label: L('Hörbereich', 'Range of hearing') },
        { value: 'echo', label: L('Echo', 'Echo') },
        { value: 'beat', label: L('Schwebung', 'Beats') },
        { value: 'source', label: L('Schallquellen: Saite und Pfeife', 'Sound sources: string and pipe') },
      ],
      default: 'osc',
    },
    { key: 'f', type: 'number', label: L('Frequenz f', 'Frequency f'), min: 20, max: 2000, step: 1, default: 440, unit: 'Hz', visibleIf: (v) => v.mode === 'osc' || v.mode === 'wave' || v.mode === 'beat' },
    { key: 'amp', type: 'number', label: L('Amplitude', 'Amplitude'), help: L('Bestimmt die Lautstärke.', 'Determines the loudness.'), min: 0, max: 100, step: 1, default: 60, unit: '%', visibleIf: (v) => v.mode === 'osc' || v.mode === 'wave' },
    {
      key: 'tim',
      type: 'choice',
      label: L('Klangfarbe', 'Timbre'),
      options: [
        { value: 'sine', label: L('reiner Ton (Sinus)', 'pure tone (sine)') },
        { value: 'flute', label: L('Flöte', 'flute') },
        { value: 'clarinet', label: L('Klarinette', 'clarinet') },
        { value: 'violin', label: L('Geige', 'violin') },
        { value: 'square', label: L('Rechteck', 'square') },
        { value: 'saw', label: L('Sägezahn', 'sawtooth') },
      ],
      default: 'sine',
      visibleIf: (v) => v.mode === 'osc',
    },
    { key: 'cur', type: 'boolean', group: 'view', label: L('Messmarken (Δt ablesen)', 'Cursors (read off Δt)'), default: false, visibleIf: (v) => v.mode === 'osc' },
    { key: 'ref', type: 'boolean', group: 'view', label: L('Vergleichston 440 Hz zeigen', 'Show reference tone 440 Hz'), default: false, visibleIf: (v) => v.mode === 'osc' },
    {
      key: 'med',
      type: 'choice',
      label: L('Stoff', 'Medium'),
      options: MEDIA.map((m) => ({ value: m.id, label: L(m.de, m.en) })),
      default: 'air',
      visibleIf: (v) => v.mode === 'wave' || v.mode === 'echo',
    },
    { key: 'temp', type: 'number', label: L('Lufttemperatur ϑ', 'Air temperature ϑ'), min: -20, max: 40, step: 1, default: 20, unit: '°C', visibleIf: (v) => (v.mode === 'wave' || v.mode === 'echo') && v.med === 'air' },
    { key: 'L1', type: 'number', label: L('Pegel der Quelle in 1 m', 'Level of the source at 1 m'), min: 30, max: 130, step: 1, default: 90, unit: 'dB', visibleIf: (v) => v.mode === 'level' || v.mode === 'range' },
    { key: 'r', type: 'number', label: L('Entfernung r', 'Distance r'), help: L('Oder das Ohr im Bild ziehen.', 'Or drag the ear in the picture.'), min: 1, max: 200, step: 0.5, default: 4, unit: 'm', visibleIf: (v) => v.mode === 'level' },
    { key: 'n', type: 'number', label: L('Anzahl gleicher Quellen', 'Number of identical sources'), min: 1, max: 10, step: 1, default: 1, visibleIf: (v) => v.mode === 'level' },
    { key: 'fr', type: 'number', label: L('Frequenz (logarithmisch)', 'Frequency (logarithmic)'), help: (v) => L(`f = ${Math.round(Math.pow(10, Number(v.fr))).toLocaleString('de-DE')} Hz`, `f = ${Math.round(Math.pow(10, Number(v.fr))).toLocaleString('en-GB')} Hz`), min: 0.5, max: 5.2, step: 0.01, default: 3, visibleIf: (v) => v.mode === 'range' },
    { key: 'd', type: 'number', label: L('Abstand zur Felswand d', 'Distance to the cliff d'), help: L('Oder die Wand im Bild ziehen.', 'Or drag the wall in the picture.'), min: 5, max: 600, step: 1, default: 170, unit: 'm', visibleIf: (v) => v.mode === 'echo' },
    { key: 'df', type: 'number', label: L('Zweiter Ton: Unterschied Δf', 'Second tone: difference Δf'), min: 0, max: 20, step: 0.5, default: 4, unit: 'Hz', visibleIf: (v) => v.mode === 'beat' },
    {
      key: 'src',
      type: 'choice',
      label: L('Schallquelle', 'Sound source'),
      options: [
        { value: 'string', label: L('Saite', 'string') },
        { value: 'open', label: L('offene Pfeife', 'open pipe') },
        { value: 'closed', label: L('gedackte Pfeife (ein Ende zu)', 'stopped pipe (one end closed)') },
      ],
      default: 'string',
      visibleIf: (v) => v.mode === 'source',
    },
    { key: 'sl', type: 'number', label: L('Länge L', 'Length L'), min: 10, max: 100, step: 1, default: 65, unit: 'cm', visibleIf: (v) => v.mode === 'source' },
    { key: 'ten', type: 'number', label: L('Spannkraft F', 'Tension F'), min: 10, max: 300, step: 1, default: 70, unit: 'N', visibleIf: (v) => v.mode === 'source' && v.src === 'string' },
    {
      key: 'sty',
      type: 'choice',
      label: L('Saite', 'String'),
      options: STRINGS.map((q) => ({ value: q.id, label: L(q.de, q.en) })),
      default: 'e1',
      visibleIf: (v) => v.mode === 'source' && v.src === 'string',
    },
    { key: 'hn', type: 'number', label: L('Schwingungsform (Teilton) n', 'Mode (partial) n'), min: 1, max: 4, step: 1, default: 1, visibleIf: (v) => v.mode === 'source' },
    { key: 'val', type: 'boolean', group: 'view', label: L('Werte zeigen', 'Show values'), default: true },
  ],
  resultsParam: 'val',
  actions: [
    { id: 'sound', label: L('Ton anhören', 'Play the sound'), primary: true, visibleIf: (v) => v.mode === 'osc' || v.mode === 'wave' || v.mode === 'beat' || v.mode === 'range' || v.mode === 'source' },
    { id: 'shout', label: L('Rufen', 'Shout'), primary: true, visibleIf: (v) => v.mode === 'echo' },
  ],
  readouts: [
    { key: 'main', label: L('Kennwerte', 'Key values'), spoiler: true },
    { key: 'formula', label: L('Formel', 'Formula') },
    { key: 'extra', label: L('Außerdem', 'Also'), spoiler: true },
  ],
  presets: [
    { id: 'a', label: L('Kammerton a′: 440 Hz', 'Concert pitch A: 440 Hz'), values: { mode: 'osc', f: 440, amp: 60, tim: 'sine' } },
    { id: 'oct', label: L('Eine Oktave höher: 880 Hz', 'One octave higher: 880 Hz'), values: { mode: 'osc', f: 880, amp: 60, tim: 'sine', ref: true } },
    { id: 'loud', label: L('Doppelte Amplitude: +6 dB', 'Double amplitude: +6 dB'), values: { mode: 'osc', f: 440, amp: 100, tim: 'sine', ref: true } },
    { id: 'measure', label: L('Selbst messen: Δt mit den Messmarken', 'Measure yourself: Δt with the cursors'), values: { mode: 'osc', f: 262, amp: 70, tim: 'sine', cur: true, val: false } },
    { id: 'violin', label: L('Klangfarbe: Geige', 'Timbre: violin'), values: { mode: 'osc', f: 330, amp: 70, tim: 'violin' } },
    { id: 'air', label: L('Längswelle in Luft', 'Longitudinal wave in air'), values: { mode: 'wave', f: 440, med: 'air', temp: 20 } },
    { id: 'water', label: L('Schall in Wasser', 'Sound in water'), values: { mode: 'wave', f: 440, med: 'water' } },
    { id: 'vac', label: L('Im Vakuum: kein Schall', 'In a vacuum: no sound'), values: { mode: 'wave', f: 440, med: 'vacuum' } },
    { id: 'dist', label: L('Doppelte Entfernung: −6 dB', 'Double distance: −6 dB'), values: { mode: 'level', L1: 90, r: 2, n: 1 } },
    { id: 'concert', label: L('Rockkonzert vor der Box', 'Rock concert in front of the speaker'), values: { mode: 'level', L1: 125, r: 2, n: 2 } },
    { id: 'bat', label: L('Ultraschall: nur die Fledermaus hört ihn', 'Ultrasound: only the bat hears it'), values: { mode: 'range', fr: 4.6, L1: 80 } },
    { id: 'echo', label: L('Echo an der Felswand', 'Echo at the cliff'), values: { mode: 'echo', d: 170, med: 'air', temp: 20 } },
    { id: 'beat', label: L('Schwebung: 440 Hz und 444 Hz', 'Beats: 440 Hz and 444 Hz'), values: { mode: 'beat', f: 440, df: 4 } },
    { id: 'guitar', label: L('Gitarrensaite: halbe Länge, Oktave höher', 'Guitar string: half the length, an octave higher'), values: { mode: 'source', src: 'string', sl: 65, ten: 70, sty: 'e1', hn: 1 } },
    { id: 'pipe', label: L('Offene und gedackte Pfeife', 'Open and stopped pipe'), values: { mode: 'source', src: 'closed', sl: 50, hn: 1 } },
  ],
  strings: {
    de: {
      canvas: 'Schall: Lautsprecher, Oszilloskop, Teilchen einer Längswelle, Pegel in Dezibel, Hörbereiche, Echo und Schwebung.',
      scope: 'Oszilloskop',
      div: 'pro Kästchen',
      higher: 'Höhere Frequenz: höherer Ton, die Schwingungen liegen dichter.',
      louder: 'Größere Amplitude: lauterer Ton, die Kurve ist höher.',
      timbre: 'Klangfarbe: Zum Grundton kommen Obertöne mit 2f, 3f, … Die Form der Kurve ändert sich, die Tonhöhe bleibt.',
      spectrum: 'Teiltöne (Spektrum)',
      oscT: 'Tonhöhe und Lautstärke',
      note: 'Ton',
      refTone: 'Vergleich 440 Hz',
      waveT: 'Schall ist eine Längswelle',
      waveG: 'Die Teilchen schwingen hin und her, in Ausbreitungsrichtung. Es entstehen Verdichtungen (hoher Druck) und Verdünnungen (niedriger Druck), die weiterwandern.',
      vacuum: 'Ohne Teilchen kein Schall: Im Vakuum schwingt die Membran, aber nichts trägt die Schwingung weiter.',
      pressure: 'Druck',
      xAx: 'x in m',
      levelT: 'Lautstärke in Dezibel',
      levelG: 'Doppelte Entfernung: −6 dB. Doppelt so viele gleiche Quellen: +3 dB. +10 dB empfindet man etwa als doppelt so laut.',
      safe: 'ungefährlich',
      long: 'auf Dauer schädlich (ab 85 dB)',
      danger: 'sofort gefährlich (ab 120 dB)',
      source: 'Quelle',
      ear: 'Ohr',
      rAx: 'r in m (logarithmisch)',
      lAx: 'L in dB',
      rangeT: 'Wer hört was?',
      infra: 'Infraschall',
      ultra: 'Ultraschall',
      audibleTxt: 'Für Menschen hörbar',
      notAudible: 'Für Menschen nicht hörbar',
      threshold: 'Hörschwelle',
      fAx: 'f in Hz',
      echoT: 'Echo: Schall wird zurückgeworfen',
      echoG: 'Aus der Laufzeit t folgt die Entfernung: d = c · t / 2. Unter etwa 17 m (Laufzeit unter 0,1 s) verschmilzt das Echo mit dem Ruf (Nachhall).',
      shout: 'Hallo!',
      wall: 'Felswand',
      beatT: 'Schwebung',
      beatG: 'Zwei fast gleich hohe Töne überlagern sich. Die Lautstärke schwillt im Takt der Differenzfrequenz an und ab. So stimmt man Instrumente.',
      tAx: 't in ms',
      soundOn: 'Ton aus',
      soundOff: 'Ton anhören',
      srcT: 'Schallquellen: Was bestimmt die Tonhöhe?',
      srcString: 'Saite: kürzer, straffer gespannt oder dünner → höherer Ton. Halbe Länge ergibt die Oktave.',
      srcOpen: 'Offene Pfeife: An beiden Enden schwingt die Luft am stärksten. Grundton f = c / (2L).',
      srcClosed: 'Gedackte Pfeife: Am geschlossenen Ende ruht die Luft. Grundton f = c / (4L), eine Oktave tiefer als offen. Es gibt nur ungerade Obertöne.',
      node: 'Knoten',
      antinode: 'Bauch',
      lenAx: 'L in cm',
    },
    en: {
      canvas: 'Sound: loudspeaker, oscilloscope, particles of a longitudinal wave, levels in decibels, ranges of hearing, echo and beats.',
      scope: 'oscilloscope',
      div: 'per division',
      higher: 'Higher frequency: higher pitch, the oscillations are closer together.',
      louder: 'Larger amplitude: louder sound, the curve is taller.',
      timbre: 'Timbre: overtones with 2f, 3f, … are added to the fundamental. The shape of the curve changes, the pitch stays the same.',
      spectrum: 'partials (spectrum)',
      oscT: 'Pitch and loudness',
      note: 'note',
      refTone: 'reference 440 Hz',
      waveT: 'Sound is a longitudinal wave',
      waveG: 'The particles move back and forth along the direction of travel. Compressions (high pressure) and rarefactions (low pressure) form and travel on.',
      vacuum: 'No particles, no sound: in a vacuum the membrane vibrates, but nothing carries the vibration on.',
      pressure: 'pressure',
      xAx: 'x in m',
      levelT: 'Loudness in decibels',
      levelG: 'Double the distance: −6 dB. Twice as many identical sources: +3 dB. +10 dB sounds about twice as loud.',
      safe: 'harmless',
      long: 'harmful in the long run (from 85 dB)',
      danger: 'dangerous at once (from 120 dB)',
      source: 'source',
      ear: 'ear',
      rAx: 'r in m (logarithmic)',
      lAx: 'L in dB',
      rangeT: 'Who hears what?',
      infra: 'infrasound',
      ultra: 'ultrasound',
      audibleTxt: 'Audible for humans',
      notAudible: 'Not audible for humans',
      threshold: 'threshold of hearing',
      fAx: 'f in Hz',
      echoT: 'Echo: sound is reflected',
      echoG: 'The distance follows from the travel time t: d = c · t / 2. Below about 17 m (travel time under 0.1 s) the echo merges with the shout (reverberation).',
      shout: 'Hello!',
      wall: 'cliff',
      beatT: 'Beats',
      beatG: 'Two tones of almost the same pitch overlap. The loudness swells and fades at the difference frequency. This is how instruments are tuned.',
      tAx: 't in ms',
      soundOn: 'Stop the sound',
      soundOff: 'Play the sound',
      srcT: 'Sound sources: what sets the pitch?',
      srcString: 'String: shorter, tighter or thinner → higher pitch. Half the length gives the octave.',
      srcOpen: 'Open pipe: the air vibrates most strongly at both ends. Fundamental f = c / (2L).',
      srcClosed: 'Stopped pipe: the air is at rest at the closed end. Fundamental f = c / (4L), an octave lower than open. There are only odd overtones.',
      node: 'node',
      antinode: 'antinode',
      lenAx: 'L in cm',
    },
  },
  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    // Bei großer Fläche alles gleichmäßig größer zeichnen (Schrift, Linien)
    surface.autoZoom(700, 380);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const th = () => ctx.theme;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const N = (v: number, d = 2) => (Number.isFinite(v) ? fmt.num(Math.abs(v) < 1e-12 ? 0 : v, d) : '–');
    const narrow = () => !wide();
    const wide = () => surface.width >= 560 && surface.width >= surface.height * 1.15;
    const COL = {
      blue: () => th().series[0]!,
      red: () => th().series[1]!,
      green: () => th().series[2]!,
      orange: () => th().series[3]!,
      purple: () => th().series[4]!,
      teal: () => th().series[5]!,
    };
    void tr;

    /* -------------------------------------------------------------- */
    /* Aufteilung                                                      */
    /* -------------------------------------------------------------- */

    interface Lay {
      scene: Rect;
      chart: Rect;
      card: Rect;
    }
    function layout(): Lay {
      const W = surface.width;
      const H = surface.height;
      const pad = 10;
      if (wide()) {
        const sw = Math.round(W * 0.58);
        const ch = Math.round((H - 3 * pad) * 0.47);
        return { scene: { x: pad, y: pad, w: sw - pad, h: H - 2 * pad }, chart: { x: sw + pad, y: pad, w: W - sw - 2 * pad, h: ch }, card: { x: sw + pad, y: 2 * pad + ch, w: W - sw - 2 * pad, h: H - ch - 3 * pad } };
      }
      // schmal: Platz für die Erklärung darunter lassen
      const sh = Math.round(H * 0.39);
      const ch = Math.round(H * 0.22);
      return { scene: { x: pad, y: pad, w: W - 2 * pad, h: sh }, chart: { x: pad, y: sh + 2 * pad, w: W - 2 * pad, h: ch }, card: { x: pad, y: sh + ch + 3 * pad, w: W - 2 * pad, h: H - sh - ch - 4 * pad } };
    }
    let lay: Lay = layout();
    const inner = (r: Rect, m = 6): Rect => ({ x: r.x + m, y: r.y + m, w: r.w - 2 * m, h: r.h - 2 * m });

    let titleExtra = 0;
    const plotC = new Plot(surface, {
      x: [0, 1],
      y: [-1, 1],
      equalAspect: false,
      zoom: false,
      pan: false,
      controls: false,
      region: () => {
        const r = inner(lay.chart, 8);
        return { x: r.x, y: r.y + 20 + titleExtra, w: r.w, h: r.h - 20 - titleExtra };
      },
    });
    /** Zeilen des Diagrammtitels (höchstens zwei) für die Kartenbreite; merkt sich den zusätzlichen Platz. */
    function titleLines(g2: CanvasRenderingContext2D, R: Rect, s: string): string[] {
      g2.save();
      g2.font = `700 11.5px ${th().font}`;
      const room = R.w - 28;
      const lines: string[] = [];
      let cur = '';
      for (const word of s.split(' ')) {
        const next = cur ? `${cur} ${word}` : word;
        if (cur && g2.measureText(next).width > room) {
          lines.push(cur);
          cur = word;
        } else cur = next;
      }
      lines.push(cur);
      g2.restore();
      titleExtra = (lines.length - 1) * 14;
      return lines;
    }
    function chartTitle(g: CanvasRenderingContext2D, R: Rect, lines: string[]): void {
      g.save();
      g.font = `700 11.5px ${th().font}`;
      g.fillStyle = th().muted;
      g.textAlign = 'left';
      g.textBaseline = 'alphabetic';
      lines.forEach((l, i) => g.fillText(l, R.x + 14, R.y + 19 + i * 14));
      g.restore();
    }
    /** Untere Grenze der y-Achse, damit die Zahlen unter der x-Achse Platz haben. */
    const yLow = (yMax: number, px = 22) => {
      const h = Math.max(60, lay.chart.h - 36 - titleExtra);
      return (-yMax * px) / (h - px);
    };

    /** Schallgeschwindigkeit im gewählten Stoff (Luft temperaturabhängig). */
    const cNow = () => (p.med === 'air' ? soundSpeedAir(p.temp) : medium(p.med).c);
    /** Frequenz der Ansicht „Hörbereich“. */
    const fRange = () => Math.pow(10, p.fr);
    /** Frequenz der Schallquelle (Saite oder Pfeife, Teilton n). */
    const muNow = () => (STRINGS.find((q) => q.id === p.sty) ?? STRINGS[0]!).mu;
    function srcFreq(Lcm = p.sl, n = p.hn): number {
      if (p.src === 'string') return stringFreq(Lcm / 100, p.ten, muNow(), n);
      return pipeFreq(Lcm / 100, C_AIR, p.src === 'open', n);
    }
    /** Pegelunterschied zur Amplitude 60 %. */
    const relDb = () => (p.amp > 0 ? dbFromAmplitude(p.amp / 60) : -Infinity);

    /* -------------------------------------------------------------- */
    /* Ton (Web Audio, nur nach Antippen)                              */
    /* -------------------------------------------------------------- */

    interface Rig {
      ac: AudioContext;
      master: GainNode;
      osc: OscillatorNode[];
      gain: GainNode[];
    }
    let rig: Rig | null = null;
    function startAudio(): void {
      const w = window as unknown as { AudioContext?: typeof AudioContext; webkitAudioContext?: typeof AudioContext };
      const AC = w.AudioContext ?? w.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      const master = ac.createGain();
      master.gain.value = 0;
      master.connect(ac.destination);
      const osc: OscillatorNode[] = [];
      const gain: GainNode[] = [];
      for (let i = 0; i < 2; i++) {
        const o = ac.createOscillator();
        const gg = ac.createGain();
        gg.gain.value = 0;
        o.connect(gg);
        gg.connect(master);
        o.start();
        osc.push(o);
        gain.push(gg);
      }
      rig = { ac, master, osc, gain };
      void ac.resume();
      master.gain.setTargetAtTime(0.12, ac.currentTime, 0.05);
      updateAudio();
      ctx.setAction('sound', { label: ctx.t('soundOn') });
    }
    function stopAudio(): void {
      if (!rig) return;
      const r = rig;
      rig = null;
      r.master.gain.setTargetAtTime(0, r.ac.currentTime, 0.03);
      window.setTimeout(() => void r.ac.close(), 250);
      ctx.setAction('sound', { label: ctx.t('soundOff') });
    }
    let lastTimbre = '';
    function updateAudio(): void {
      if (!rig) return;
      const now = rig.ac.currentTime;
      const [o0, o1] = rig.osc as [OscillatorNode, OscillatorNode];
      const [g0, g1] = rig.gain as [GainNode, GainNode];
      if (p.mode === 'osc' || p.mode === 'wave') {
        const tim: Timbre = p.mode === 'osc' ? (p.tim as Timbre) : 'sine';
        if (tim !== lastTimbre) {
          const h = harmonics(tim, 16);
          const real = new Float32Array(h.length + 1);
          const imag = new Float32Array(h.length + 1);
          h.forEach((a, k) => (imag[k + 1] = a));
          o0.setPeriodicWave(rig.ac.createPeriodicWave(real, imag));
          lastTimbre = tim;
        }
        o0.frequency.setTargetAtTime(p.f, now, 0.02);
        const silent = p.mode === 'wave' && medium(p.med).c === 0;
        g0.gain.setTargetAtTime(silent ? 0 : Math.pow(p.amp / 100, 2) * 0.9, now, 0.03);
        g1.gain.setTargetAtTime(p.mode === 'osc' && p.ref ? 0.25 : 0, now, 0.03);
        o1.type = 'sine';
        o1.frequency.setTargetAtTime(440, now, 0.02);
      } else if (p.mode === 'beat') {
        if (lastTimbre !== 'beat') {
          o0.type = 'sine';
          lastTimbre = 'beat';
        }
        o1.type = 'sine';
        o0.frequency.setTargetAtTime(p.f, now, 0.02);
        o1.frequency.setTargetAtTime(p.f + p.df, now, 0.02);
        g0.gain.setTargetAtTime(0.45, now, 0.03);
        g1.gain.setTargetAtTime(0.45, now, 0.03);
      } else if (p.mode === 'source') {
        if (lastTimbre !== 'source') {
          const h = p.src === 'closed' ? harmonics('clarinet', 12) : harmonics(p.src === 'string' ? 'violin' : 'flute', 12);
          const real = new Float32Array(h.length + 1);
          const imag = new Float32Array(h.length + 1);
          h.forEach((a, k) => (imag[k + 1] = a));
          o0.setPeriodicWave(rig.ac.createPeriodicWave(real, imag));
          lastTimbre = 'source';
        }
        o0.frequency.setTargetAtTime(clamp(srcFreq(), 20, 18_000), now, 0.02);
        g0.gain.setTargetAtTime(0.45, now, 0.03);
        g1.gain.setTargetAtTime(0, now, 0.03);
      } else if (p.mode === 'range') {
        if (lastTimbre !== 'range') {
          o0.type = 'sine';
          lastTimbre = 'range';
        }
        const f = fRange();
        const ok = f >= 20 && f <= 18_000;
        o0.frequency.setTargetAtTime(clamp(f, 20, 18_000), now, 0.02);
        g0.gain.setTargetAtTime(ok ? 0.5 : 0, now, 0.03);
        g1.gain.setTargetAtTime(0, now, 0.03);
      } else {
        g0.gain.setTargetAtTime(0, now, 0.03);
        g1.gain.setTargetAtTime(0, now, 0.03);
      }
    }

    /* -------------------------------------------------------------- */
    /* Lautsprecher                                                    */
    /* -------------------------------------------------------------- */

    let simT = 0;
    /** Lautsprecher (Seitenansicht) mit schwingender Membran; shift in px. Gibt die Vorderkante zurück. */
    function speaker(g: CanvasRenderingContext2D, x: number, y: number, h: number, shift: number, facingRight = true): number {
      return drawSpeaker(g, th(), x, y, h, shift, facingRight);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 1: Oszilloskop                                          */
    /* -------------------------------------------------------------- */

    /** Zeitbasis (s pro Kästchen) so, dass etwa 2 bis 4 Perioden zu sehen sind. */
    function timebase(f: number, divs: number): number {
      const want = (3 / f) / divs;
      const steps = [1e-4, 2e-4, 5e-4, 1e-3, 2e-3, 5e-3, 1e-2, 2e-2, 5e-2];
      return steps.find((s) => s >= want) ?? 5e-2;
    }
    let tbFrom = 0;
    let tbTo = timebase(440, 10);
    const tbTw = new Tween(500, ease.inOutCubic);
    const tbNow = () => (tbTw.running ? tbFrom + (tbTo - tbFrom) * tbTw.value : tbTo);

    function scopeScreen(g: CanvasRenderingContext2D, r: Rect, divX: number, divY: number): void {
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.fillStyle = '#07130c';
      g.fill();
      g.strokeStyle = 'rgba(120,255,170,0.14)';
      g.lineWidth = 1;
      for (let i = 1; i < divX; i++) {
        const x = r.x + (r.w * i) / divX;
        g.beginPath();
        g.moveTo(x, r.y);
        g.lineTo(x, r.y + r.h);
        g.stroke();
      }
      for (let j = 1; j < divY; j++) {
        const y = r.y + (r.h * j) / divY;
        g.beginPath();
        g.moveTo(r.x, y);
        g.lineTo(r.x + r.w, y);
        g.stroke();
      }
      g.strokeStyle = 'rgba(120,255,170,0.32)';
      g.beginPath();
      g.moveTo(r.x, r.y + r.h / 2);
      g.lineTo(r.x + r.w, r.y + r.h / 2);
      g.stroke();
      g.restore();
    }
    function trace(g: CanvasRenderingContext2D, r: Rect, fn: (t: number) => number, span: number, col: string, width = 2.4, dash?: number[]): void {
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 10);
      g.clip();
      g.strokeStyle = col;
      g.lineWidth = width;
      g.shadowColor = col;
      g.shadowBlur = 8;
      if (dash) g.setLineDash(dash);
      g.beginPath();
      const n = Math.max(200, Math.round(r.w * 1.5));
      for (let i = 0; i <= n; i++) {
        const t = (span * i) / n;
        const x = r.x + (r.w * i) / n;
        const y = r.y + r.h / 2 - fn(t) * (r.h * 0.42);
        if (i) g.lineTo(x, y);
        else g.moveTo(x, y);
      }
      g.stroke();
      g.restore();
    }

    /** Messmarken als Anteil der Bildschirmbreite (0 … 1). */
    const cursors: [number, number] = [0.2, 0.55];
    let scopeRect: Rect = { x: 0, y: 0, w: 1, h: 1 };
    let dragCur = -1;
    const curX = (i: number) => scopeRect.x + cursors[i]! * scopeRect.w;
    const deltaT = () => Math.abs(cursors[1] - cursors[0]) * tbNow() * 10;
    function nearCursor(px: number, py: number): number {
      if (p.mode !== 'osc' || !p.cur || py < scopeRect.y - 6 || py > scopeRect.y + scopeRect.h + 6) return -1;
      const d0 = Math.abs(px - curX(0));
      const d1 = Math.abs(px - curX(1));
      const best = d0 <= d1 ? 0 : 1;
      return Math.min(d0, d1) < (narrow() ? 20 : 12) ? best : -1;
    }
    surface.addTarget({
      contains: (px: number, py: number) => !ctx.locked && nearCursor(px, py) >= 0,
      pointerDown: (q: { px: number; py: number }) => {
        const i = ctx.locked ? -1 : nearCursor(q.px, q.py);
        if (i < 0) return false;
        dragCur = i;
        surface.setCursor('ew-resize');
        return true;
      },
      pointerMove: (q: { px: number; py: number }) => {
        if (dragCur < 0) return;
        cursors[dragCur] = clamp((q.px - scopeRect.x) / scopeRect.w, 0, 1);
        updateReadouts();
        ctx.requestRender();
      },
      pointerUp: () => {
        dragCur = -1;
        surface.setCursor('');
      },
      hover: (q: { px: number; py: number } | null) => surface.setCursor(q && nearCursor(q.px, q.py) >= 0 ? 'ew-resize' : ''),
      wheel: () => false,
    });
    function drawCursors(g: CanvasRenderingContext2D, sr: Rect): void {
      const t = th();
      g.save();
      for (const i of [0, 1]) {
        const x = curX(i);
        g.strokeStyle = i ? '#ff9ad5' : '#ffd27a';
        g.lineWidth = dragCur === i ? 2.6 : 1.8;
        g.setLineDash([6, 4]);
        g.beginPath();
        g.moveTo(x, sr.y);
        g.lineTo(x, sr.y + sr.h);
        g.stroke();
        g.setLineDash([]);
        g.fillStyle = g.strokeStyle;
        g.beginPath();
        g.moveTo(x, sr.y + sr.h);
        g.lineTo(x - 7, sr.y + sr.h + 9);
        g.lineTo(x + 7, sr.y + sr.h + 9);
        g.closePath();
        g.fill();
      }
      const dt = deltaT();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = '#ffffff';
      g.textAlign = 'center';
      const mid = (curX(0) + curX(1)) / 2;
      const txt = `Δt = ${dt >= 1e-3 ? `${N(dt * 1000, 2)} ms` : `${N(dt * 1e6, 0)} µs`}${dt > 0 ? `  →  1/Δt = ${N(1 / dt, 0)} Hz` : ''}`;
      const w = g.measureText(txt).width + 12;
      g.fillStyle = 'rgba(0,0,0,0.6)';
      roundRect(g, clamp(mid - w / 2, sr.x + 2, sr.x + sr.w - w - 2), sr.y + sr.h - 26, w, 20, 5);
      g.fill();
      g.fillStyle = '#ffffff';
      g.fillText(txt, clamp(mid, sr.x + w / 2 + 2, sr.x + sr.w - w / 2 - 2), sr.y + sr.h - 12);
      g.restore();
    }

    function drawOsc(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const spW = narrow() ? 70 : 110;
      const amp = p.amp / 100;
      const h0 = harmonics(p.tim as Timbre);
      // Schallquelle links: reiner Ton → Stimmgabel auf dem Resonanzkasten, sonst Lautsprecher
      let mouth: [number, number];
      if (p.tim === 'sine') {
        const fh = Math.min(spW * 1.5, R.h * 0.62);
        const wob = Math.sin(simT * TAU * 6) * amp * 1.6;
        mouth = drawForkOnBox(g, th(), ctx.images.get('fork'), R.x + spW * 0.5, R.y + R.h / 2 + fh * 0.5, fh, wob);
        mouth = [mouth[0] + fh * 0.12, mouth[1]];
      } else {
        const shift = Math.sin(simT * TAU * 2.2) * amp * (narrow() ? 4 : 6);
        const front = speaker(g, R.x + spW * 0.45, R.y + R.h / 2, Math.min(spW * 1.1, R.h * 0.4), shift);
        mouth = [front, R.y + R.h / 2];
      }
      // Schallwellen als Bögen vor der Quelle
      g.save();
      for (let k = 0; k < 4; k++) {
        const ph = (simT * 0.9 + k / 4) % 1;
        g.strokeStyle = withAlpha(COL.orange(), (1 - ph) * 0.5 * amp + 0.05);
        g.lineWidth = 2;
        g.beginPath();
        g.arc(mouth[0] - 6, mouth[1], 8 + ph * (R.x + spW + 4 - mouth[0]), -0.6, 0.6);
        g.stroke();
      }
      g.restore();
      // Bildschirm, mit Foto im Gehäuse (Foto 768×512: Gehäuse x 17–750, y 50–432 ohne Füße,
      // Bildschirm x 48–500, y 96–368; das Bedienfeld rechts entfällt, der rechte Rand x 732–750 bleibt)
      let sr: Rect = { x: R.x + spW + 6, y: R.y + 34, w: R.w - spW - 20, h: R.h - 64 };
      const scopeImg = ctx.images.get('scope');
      if (scopeImg) {
        const O: Rect = { x: sr.x, y: R.y + 30, w: sr.w, h: R.h - 58 };
        const kx = O.w / 509;
        const ky = O.h / 382;
        g.save();
        softShadow(g, t.dark, 10, 3);
        g.drawImage(scaledSprite(scopeImg, 491 * kx, O.h, surface.dpr, { crop: { x: 17, y: 50, w: 491, h: 382 } }), O.x, O.y, 491 * kx, O.h);
        g.drawImage(scaledSprite(scopeImg, 18 * kx, O.h, surface.dpr, { crop: { x: 732, y: 50, w: 18, h: 382 } }), O.x + 491 * kx, O.y, 18 * kx, O.h);
        g.restore();
        sr = { x: O.x + 31 * kx, y: O.y + 46 * ky, w: 452 * kx, h: 272 * ky };
      }
      scopeRect = sr;
      const divX = 10;
      const divY = 8;
      scopeScreen(g, sr, divX, divY);
      const tb = tbNow();
      const span = tb * divX;
      if (p.ref) trace(g, sr, (tt) => 0.6 * Math.sin(TAU * 440 * tt), span, 'rgba(150,200,255,0.75)', 1.6, [5, 4]);
      trace(g, sr, (tt) => amp * waveform(p.tim as Timbre, p.f, tt, h0), span, '#7dffa0', 2.6);
      if (p.cur) drawCursors(g, sr);
      // Periodendauer markieren
      if (p.val && p.amp > 0) {
        const T = period(p.f);
        const x0 = sr.x + sr.w * (T * 0.25 / span);
        const x1 = sr.x + sr.w * (T * 1.25 / span);
        if (x1 < sr.x + sr.w - 4) {
          const y = sr.y + 14;
          g.save();
          g.strokeStyle = '#ffd27a';
          g.fillStyle = '#ffd27a';
          g.lineWidth = 1.6;
          g.beginPath();
          g.moveTo(x0, y);
          g.lineTo(x1, y);
          g.moveTo(x0, y - 5);
          g.lineTo(x0, y + 5);
          g.moveTo(x1, y - 5);
          g.lineTo(x1, y + 5);
          g.stroke();
          g.font = `700 12px ${t.font}`;
          // Neben die Marke, wenn rechts Platz ist: darunter läge die Schrift am Handy auf der Kurve
          const lab = `T = ${N(T * 1000, 2)} ms`;
          const beside = x1 + 10 + g.measureText(lab).width < sr.x + sr.w - 6;
          g.textAlign = beside ? 'left' : 'center';
          g.fillText(lab, beside ? x1 + 10 : (x0 + x1) / 2, beside ? y + 4 : y + 16);
          g.restore();
        }
      }
      g.save();
      g.font = `700 ${narrow() ? 12 : 13}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.fillText(ctx.t('scope'), scopeImg ? R.x + spW + 6 : sr.x, R.y + 22);
      g.font = `600 12px ${t.font}`;
      g.fillStyle = t.muted;
      g.textAlign = 'right';
      g.fillText(`${tb >= 1e-3 ? `${N(tb * 1000, 0)} ms` : `${N(tb * 1e6, 0)} µs`} ${ctx.t('div')}`, sr.x + sr.w, R.y + R.h - 12);
      g.restore();
    }

    function drawSpectrum(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.t('spectrum'));
      const h = harmonics(p.tim as Timbre, 10);
      const fMax = p.f * 10.8;
      plotC.setRange([-fMax * 0.08, fMax], [Math.min(-0.12, yLow(1.15)), 1.15]);
      plotC.setAxes({ x: { label: ctx.t('fAx') }, y: { label: '', numbers: false } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.axes();
      const amp = p.amp / 100;
      h.forEach((a, k) => {
        if (a <= 0.001) return;
        const f = p.f * (k + 1);
        const [x0, y0] = plotC.toPx(f, a * amp);
        const [, yb] = plotC.toPx(f, 0);
        g.save();
        g.fillStyle = k === 0 ? COL.green() : withAlpha(COL.blue(), 0.8);
        g.fillRect(x0 - 5, y0, 10, yb - y0);
        g.restore();
        if (k < 4 && p.val) plotC.text(f, a * amp, k === 0 ? 'f' : `${k + 1}f`, { color: th().muted, size: 11, weight: 'bold', offset: [0, -10], halo: true });
      });
      plotC.end();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 2: Schallausbreitung (Teilchenmodell)                   */
    /* -------------------------------------------------------------- */

    /** Anzeige stark verlangsamt: eine Schwingung in etwa 1,4 s. */
    const F_VIS = 0.7;
    let waveStart = 0;
    const lamAir = () => C_AIR / p.f;
    const lamMed = () => cNow() / p.f;
    const viewLen = () => 3.2 * lamAir();
    function waveGeo(R: Rect) {
      const spW = narrow() ? 60 : 96;
      const x0 = R.x + spW + 14;
      const x1 = R.x + R.w - 14;
      return { spW, x0, x1, top: R.y + 46, bottom: R.y + R.h - 28 };
    }
    function drawWave(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const G = waveGeo(R);
      const med = medium(p.med);
      const amp = p.amp / 100;
      const phase = F_VIS * simT;
      const shift = Math.sin(phase * TAU) * amp * (narrow() ? 4 : 6);
      drawSpeakerBox(g, t, R.x + 8 + G.spW / 2, (G.top + G.bottom) / 2, G.spW, Math.min(G.spW * 1.45, G.bottom - G.top), shift / 6, ctx.images.get('box'));
      const Lv = viewLen();
      const toX = (m: number) => G.x0 + (m / Lv) * (G.x1 - G.x0);
      const lam = lamMed();
      const front = med.c > 0 ? lam * F_VIS * (simT - waveStart) : 0;
      if (med.c === 0) {
        g.save();
        g.font = `700 ${narrow() ? 13 : 15}px ${t.font}`;
        g.fillStyle = COL.red();
        g.textAlign = 'center';
        g.fillText(ctx.lang === 'de' ? 'Vakuum: keine Teilchen' : 'vacuum: no particles', (G.x0 + G.x1) / 2, (G.top + G.bottom) / 2);
        g.restore();
      } else {
        const gap = med.phase === 'solid' ? 9 : med.phase === 'liquid' ? 11 : 14;
        const rows = Math.max(4, Math.floor((G.bottom - G.top) / gap));
        const cols = Math.floor((G.x1 - G.x0) / gap);
        const sPx = (narrow() ? 5 : 7) * amp;
        let seed = 7;
        const jitter = () => {
          seed = (seed * 16807) % 2147483647;
          return seed / 2147483647 - 0.5;
        };
        for (let j = 0; j < rows; j++) {
          for (let i = 0; i <= cols; i++) {
            const xr = G.x0 + i * gap + (med.phase === 'gas' ? jitter() * gap * 0.5 : 0);
            const yr = G.top + (j + 0.5) * ((G.bottom - G.top) / rows) + (med.phase === 'gas' ? jitter() * gap * 0.4 : 0);
            const m = ((xr - G.x0) / (G.x1 - G.x0)) * Lv;
            const on = m <= front;
            const s = on ? displacement(m, phase / p.f, p.f, lam, 1) * sPx : 0;
            const pr = on ? pressureDev(m, phase / p.f, p.f, lam) * amp : 0;
            g.fillStyle = pr > 0 ? withAlpha(COL.red(), 0.45 + 0.5 * pr) : withAlpha(COL.blue(), 0.45 - 0.4 * pr);
            g.beginPath();
            const rad = med.phase === 'solid' ? 3.1 : med.phase === 'liquid' ? (narrow() ? 3.2 : 3.6) : narrow() ? 3.2 : 4;
            g.arc(xr + s, yr, rad, 0, TAU);
            g.fill();
            // Glanzpunkt
            g.fillStyle = 'rgba(255,255,255,0.55)';
            g.beginPath();
            g.arc(xr + s - rad * 0.3, yr - rad * 0.3, rad * 0.32, 0, TAU);
            g.fill();
            if (i === Math.round(cols * 0.35) && j === Math.floor(rows / 2)) {
              g.strokeStyle = COL.orange();
              g.lineWidth = 2;
              g.beginPath();
              g.arc(xr + s, yr, 7, 0, TAU);
              g.stroke();
            }
          }
        }
        // Wellenlänge zwischen zwei Verdichtungen
        if (p.val && front > lam * 1.3 && lam < Lv * 0.95) {
          const m0 = (((phase % 1) + 1) % 1) * lam;
          const xa = toX(m0);
          const xb = toX(m0 + lam);
          if (xb < G.x1) {
            const y = G.top - 16;
            g.save();
            g.strokeStyle = COL.purple();
            g.fillStyle = COL.purple();
            g.lineWidth = 1.8;
            g.beginPath();
            g.moveTo(xa, y);
            g.lineTo(xb, y);
            g.moveTo(xa, y - 6);
            g.lineTo(xa, y + 6);
            g.moveTo(xb, y - 6);
            g.lineTo(xb, y + 6);
            g.stroke();
            g.font = `700 12px ${t.font}`;
            g.textAlign = 'center';
            g.fillText(`λ = ${lam >= 1 ? `${N(lam, 2)} m` : `${N(lam * 100, 1)} cm`}`, (xa + xb) / 2, y - 8);
            g.restore();
          }
        }
      }
      g.save();
      g.font = `700 ${narrow() ? 12 : 13}px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.fillText(`${ctx.lang === 'de' ? med.de : med.en}: c = ${N(cNow(), 0)} m/s`, G.x0, R.y + R.h - 8);
      g.restore();
    }
    function drawWaveChart(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.lang === 'de' ? 'Druck entlang der Welle (rot = Verdichtung)' : 'pressure along the wave (red = compression)');
      const Lv = viewLen();
      plotC.setRange([-Lv * 0.09, Lv], [-1.3, 1.3]);
      plotC.setAxes({ x: { label: ctx.t('xAx') }, y: { label: ctx.t('pressure'), numbers: false } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.axes();
      const lam = lamMed();
      const phase = F_VIS * simT;
      const front = medium(p.med).c > 0 ? lam * F_VIS * (simT - waveStart) : 0;
      const amp = p.amp / 100;
      plotC.fn((x) => (x <= front ? amp * pressureDev(x, phase / p.f, p.f, lam) : 0), { color: COL.red(), width: 2.4 });
      plotC.end();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 3: Pegel und Entfernung                                 */
    /* -------------------------------------------------------------- */

    const levelAt = (r: number) => splAtDistance(addLevels(Array.from({ length: p.n }, () => p.L1)), 1, r);
    const R_MIN = 1;
    const R_MAX = 200;
    function levelGeo(R: Rect) {
      const barW = narrow() ? Math.min(142, R.w * 0.41) : Math.min(195, R.w * 0.4);
      const x0 = R.x + (narrow() ? 74 : 100);
      const x1 = R.x + R.w - barW - 40;
      const ground = R.y + R.h - 44;
      const personH = clamp(R.h * 0.42, 70, 150);
      const headY = ground - personH * 0.8975;
      return { x0, x1, ground, personH, y: headY, barX: R.x + R.w - barW - 12, barW, rx: (r: number) => x0 + (Math.log10(r / R_MIN) / Math.log10(R_MAX / R_MIN)) * (x1 - x0) };
    }
    let earPos: [number, number] = [0, 0];
    let levelGround = 0;
    let dragEar = false;
    /** Ganze Person greifbar (Kopf bis Füße), nicht nur das kleine Ohr. */
    const hitPerson = (px: number, py: number) => Math.abs(px - earPos[0]) < 28 && py > earPos[1] - 30 && py < levelGround + 4;
    function drawLevel(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const G = levelGeo(R);
      const Lr = levelAt(p.r);
      // Boden
      g.save();
      const floor = g.createLinearGradient(0, G.ground, 0, G.ground + 12);
      floor.addColorStop(0, withAlpha(t.text, t.dark ? 0.22 : 0.14));
      floor.addColorStop(1, withAlpha(t.text, 0));
      g.fillStyle = floor;
      g.fillRect(R.x + 8, G.ground, G.barX - R.x - 24, 12);
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(R.x + 8, G.ground);
      g.lineTo(G.barX - 16, G.ground);
      g.stroke();
      g.restore();
      // Quellen: Lautsprecherboxen auf einem Stativ, bei mehreren übereinander
      const bw = narrow() ? 30 : 40;
      const bh = Math.min(bw * 1.45, (G.ground - R.y - 20) / p.n - 3);
      const total = p.n * bh + (p.n - 1) * 3;
      const cy = clamp(G.y, R.y + 12 + total / 2, G.ground - total / 2);
      const sx = R.x + (narrow() ? 30 : 42);
      const stackBottom = cy + total / 2;
      if (G.ground - stackBottom > 6) {
        g.save();
        g.strokeStyle = t.dark ? '#8e96a3' : '#59616d';
        g.lineWidth = 3;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(sx, stackBottom);
        g.lineTo(sx, G.ground - 14);
        g.moveTo(sx, G.ground - 14);
        g.lineTo(sx - 14, G.ground);
        g.moveTo(sx, G.ground - 14);
        g.lineTo(sx + 14, G.ground);
        g.stroke();
        g.restore();
      }
      for (let i = 0; i < p.n; i++) {
        const by = cy - total / 2 + i * (bh + 3) + bh / 2;
        drawSpeakerBox(g, t, sx, by, bw, bh, Math.sin(simT * 14 + i), ctx.images.get('box'));
      }
      // Wellenfronten, werden mit der Entfernung schwächer
      g.save();
      for (let k = 0; k < 7; k++) {
        const ph = (simT * 0.5 + k / 7) % 1;
        const rr = R_MIN * Math.pow(R_MAX / R_MIN, ph);
        const x = G.rx(rr);
        g.strokeStyle = withAlpha(COL.orange(), clamp((levelAt(rr) - 20) / 120, 0.05, 0.75) * (1 - ph * 0.6));
        g.lineWidth = 2;
        g.beginPath();
        g.arc(sx, cy, Math.max(4, x - sx), -0.55, 0.55);
        g.stroke();
      }
      g.restore();
      // Maßstab unter dem Boden
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.35);
      g.fillStyle = t.muted;
      g.font = `500 11px ${t.font}`;
      g.textAlign = 'center';
      const ry = G.ground + 16;
      g.beginPath();
      g.moveTo(G.x0, ry);
      g.lineTo(G.x1, ry);
      g.stroke();
      let lastX = -1e9;
      for (const r of [1, 2, 4, 8, 16, 32, 64, 128]) {
        const x = G.rx(r);
        g.beginPath();
        g.moveTo(x, ry - 4);
        g.lineTo(x, ry + 4);
        g.stroke();
        if (x - lastX > 34) {
          g.fillText(`${r} m`, x, ry + 17);
          lastX = x;
        }
      }
      g.restore();
      // Zuhörerin: Ohr am Kopf lässt sich ziehen
      const ex = G.rx(p.r);
      const listener = ctx.images.get('listener');
      let hx: number;
      let hy: number;
      // Foto (Blick nach links, Ohr bei 225 | 110 im Bild) oder gezeichnete Figur mit Ohr
      if (listener) {
        const map = drawPersonPhoto(g, listener, { x: ex, footY: G.ground, h: G.personH * 0.97, top: 25, bottom: 995, footX: 215, dpr: surface.dpr, veil: t.dark ? withAlpha(t.bg, 0.3) : undefined });
        [hx, hy] = map(225, 110);
      } else [hx, hy] = drawPerson(g, t, ex, G.ground, G.personH, { shirt: COL.teal(), facing: -1 }).head;
      earPos = [hx, hy];
      levelGround = G.ground;
      const er = G.personH * 0.03;
      g.save();
      if (!listener) {
        g.fillStyle = '#e2a988';
        g.strokeStyle = '#a0705a';
        g.lineWidth = 1.4;
        g.beginPath();
        g.ellipse(hx + er * 0.6, hy + er * 0.3, er, er * 1.5, 0, 0, TAU);
        g.fill();
        g.stroke();
      }
      if (dragEar) {
        g.strokeStyle = COL.purple();
        g.lineWidth = 2;
        g.beginPath();
        g.arc(hx, hy, G.personH * 0.13, 0, TAU);
        g.stroke();
      }
      g.restore();
      if (p.val) {
        const risk = hearingRisk(Lr);
        const col = risk === 'danger' ? COL.red() : risk === 'long' ? COL.orange() : COL.green();
        const txt = `${N(Lr, 1)} dB`;
        g.save();
        g.font = `800 ${narrow() ? 13 : 15}px ${t.font}`;
        const w = g.measureText(txt).width + 16;
        const bx = clamp(hx - w / 2, R.x + 8, G.barX - w - 20);
        const by = hy - G.personH * 0.1 - 30;
        softShadow(g, t.dark, 8, 2);
        g.fillStyle = col;
        roundRect(g, bx, by, w, 24, 12);
        g.fill();
        g.restore();
        g.save();
        g.font = `800 ${narrow() ? 13 : 15}px ${t.font}`;
        g.fillStyle = textOn(col, t);
        g.textAlign = 'center';
        g.textBaseline = 'middle';
        g.fillText(txt, bx + w / 2, by + 12.5);
        g.restore();
      }
      // Pegelskala
      const top = R.y + 20;
      const bot = R.y + R.h - 20;
      const Y = (Ld: number) => bot - (clamp(Ld, 0, 140) / 140) * (bot - top);
      g.save();
      const grad = g.createLinearGradient(0, bot, 0, top);
      grad.addColorStop(0, withAlpha(COL.green(), 0.5));
      grad.addColorStop(85 / 140, withAlpha(COL.orange(), 0.55));
      grad.addColorStop(1, withAlpha(COL.red(), 0.7));
      g.fillStyle = grad;
      roundRect(g, G.barX, top, 12, bot - top, 6);
      g.fill();
      g.font = `500 11px ${t.font}`;
      g.textAlign = 'left';
      g.textBaseline = 'middle';
      let lastY = 1e9;
      for (const nz of NOISES) {
        const y = Y(nz.L);
        if (Math.abs(lastY - y) < 13) continue;
        lastY = y;
        g.fillStyle = t.muted;
        g.fillRect(G.barX + 13, y, 5, 1);
        // Zahl und Einheit nicht trennen
        const label = `${nz.L} ${ctx.lang === 'de' ? nz.de : nz.en}`.replace(/ (\d+) m$/, ' $1\u00a0m');
        const room = R.x + R.w - (G.barX + 20) - 6;
        if (g.measureText(label).width <= room) g.fillText(label, G.barX + 20, y);
        else {
          // zu lang: in zwei Zeilen
          let cut = label.lastIndexOf(' ');
          while (cut > 0 && g.measureText(label.slice(0, cut)).width > room) cut = label.lastIndexOf(' ', cut - 1);
          if (cut > 0) {
            g.fillText(label.slice(0, cut), G.barX + 20, y - 7);
            g.fillText(label.slice(cut + 1), G.barX + 20, y + 4);
            lastY = y + 2;
          } else g.fillText(label, G.barX + 20, y, room);
        }
      }
      const my = Y(Lr);
      g.fillStyle = t.text;
      g.beginPath();
      g.moveTo(G.barX - 2, my);
      g.lineTo(G.barX - 12, my - 6);
      g.lineTo(G.barX - 12, my + 6);
      g.closePath();
      g.fill();
      g.restore();
    }
    surface.addTarget({
      contains: (px: number, py: number) => p.mode === 'level' && !ctx.locked && hitPerson(px, py),
      pointerDown: (q: { px: number; py: number }) => {
        if (p.mode !== 'level' || ctx.locked || !hitPerson(q.px, q.py)) return false;
        dragEar = true;
        surface.setCursor('grabbing');
        return true;
      },
      pointerMove: (q: { px: number; py: number }) => {
        if (!dragEar) return;
        const G = levelGeo(lay.scene);
        const u = clamp((q.px - G.x0) / (G.x1 - G.x0), 0, 1);
        const r = R_MIN * Math.pow(R_MAX / R_MIN, u);
        ctx.set({ r: r < 10 ? Math.round(r * 2) / 2 : Math.round(r) });
      },
      pointerUp: () => {
        dragEar = false;
        surface.setCursor('');
        ctx.requestRender();
      },
      hover: (q: { px: number; py: number } | null) => {
        const h = !!q && p.mode === 'level' && hitPerson(q.px, q.py);
        surface.setCursor(h ? 'grab' : '');
      },
      wheel: () => false,
    });
    function drawLevelChart(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.lang === 'de' ? 'Pegel über der Entfernung: −6 dB je Verdopplung' : 'Level against distance: −6 dB per doubling');
      const lr = Math.log10(R_MAX);
      plotC.setRange([-lr * 0.22, lr], [Math.min(-14, yLow(140)), 140]);
      plotC.setAxes({ x: { label: ctx.t('rAx'), format: (v) => fmt.num(Math.pow(10, v), v < 1 ? 1 : 0) }, y: { label: ctx.t('lAx') } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      const [x0, y85] = plotC.toPx(0, 85);
      const [x1, y120] = plotC.toPx(lr, 120);
      const [, y140] = plotC.toPx(0, 140);
      g.fillStyle = withAlpha(COL.orange(), 0.1);
      g.fillRect(x0, y120, x1 - x0, y85 - y120);
      g.fillStyle = withAlpha(COL.red(), 0.12);
      g.fillRect(x0, y140, x1 - x0, y120 - y140);
      plotC.axes();
      plotC.fn((u) => levelAt(Math.pow(10, u)), { color: COL.blue(), width: 2.4, from: 0 });
      plotC.point(Math.log10(p.r), levelAt(p.r), { color: COL.purple(), radius: 6 });
      plotC.end();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 4: Hörbereich                                           */
    /* -------------------------------------------------------------- */

    const F_LO = 1;
    const F_HI = 200_000;
    /** Ausschnitt der Tierfotos (384 × 384, Tier mittig auf transparentem Grund). */
    const ANIMAL_CROP = { x: 17, y: 48, w: 350, h: 288 } as const;
    const animalCache = new Map<string, { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement }>();
    /** Tierfoto in w × h, im Dunkelmodus mit Schleier nur auf den Bildpunkten. */
    function animalSprite(key: string, img: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
      const base = scaledSprite(img, w, h, surface.dpr, { crop: ANIMAL_CROP });
      const t = th();
      if (!t.dark) return base;
      const shade = withAlpha(t.bg, 0.45);
      const hit = animalCache.get(key);
      if (hit && hit.base === base && hit.shade === shade) return hit.canvas;
      const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
      g.drawImage(base, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
      animalCache.set(key, { base, shade, canvas });
      return canvas;
    }
    function drawRange(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const top0 = R.y + 36;
      const bot0 = R.y + R.h - 42;
      // Bilder der Lebewesen links vor den Namen (nur wenn alle Tierfotos da sind)
      const photos = HEARING.map((hh) => hh.id === 'human' || ctx.images.get(hh.id)).every(Boolean);
      const iconH = photos ? Math.min(((bot0 - top0) / HEARING.length) * 0.9, narrow() ? 30 : 46) : 0;
      const iconW = iconH * (ANIMAL_CROP.w / ANIMAL_CROP.h);
      const x0 = R.x + (narrow() ? 80 : 110) + (photos ? iconW + 6 : 0);
      const x1 = R.x + R.w - 18;
      const X = (f: number) => x0 + (Math.log10(f / F_LO) / Math.log10(F_HI / F_LO)) * (x1 - x0);
      const top = top0;
      const bot = bot0;
      // Infra- und Ultraschall
      g.save();
      g.fillStyle = withAlpha(COL.purple(), 0.08);
      g.fillRect(x0, top - 10, X(20) - x0, bot - top + 14);
      g.fillStyle = withAlpha(COL.teal(), 0.08);
      g.fillRect(X(20_000), top - 10, x1 - X(20_000), bot - top + 14);
      g.font = `700 11px ${t.font}`;
      g.fillStyle = COL.purple();
      g.textAlign = 'center';
      g.fillText(ctx.t('infra'), (x0 + X(20)) / 2, top - 16);
      g.fillStyle = COL.teal();
      g.fillText(ctx.t('ultra'), (X(20_000) + x1) / 2, top - 16);
      g.restore();
      // Balken je Lebewesen
      const rowH = (bot - top) / HEARING.length;
      const f = fRange();
      HEARING.forEach((hh, i) => {
        const y = top + i * rowH + rowH * 0.2;
        const hears = f >= hh.min && f <= hh.max;
        g.save();
        const base = i === 0 ? COL.green() : COL.blue();
        const bar = g.createLinearGradient(0, y, 0, y + rowH * 0.6);
        bar.addColorStop(0, withAlpha(base, hears ? 0.72 : 0.28));
        bar.addColorStop(1, withAlpha(base, hears ? 0.95 : 0.42));
        if (hears) softShadow(g, t.dark, 8, 2);
        g.fillStyle = bar;
        roundRect(g, X(hh.min), y, X(hh.max) - X(hh.min), rowH * 0.6, Math.min(10, rowH * 0.3));
        g.fill();
        g.shadowColor = 'transparent';
        g.fillStyle = 'rgba(255,255,255,0.22)';
        roundRect(g, X(hh.min) + 4, y + 3, Math.max(0, X(hh.max) - X(hh.min) - 8), Math.max(2, rowH * 0.12), 3);
        g.fill();
        g.font = `${i === 0 ? 800 : 600} ${narrow() ? 11 : 12}px ${t.font}`;
        g.fillStyle = hears ? t.text : t.muted;
        g.textAlign = 'right';
        g.textBaseline = 'middle';
        g.fillText(ctx.lang === 'de' ? hh.de : hh.en, x0 - 8 - (photos ? iconW + 6 : 0), y + rowH * 0.3);
        g.restore();
        if (photos) {
          const ix = x0 - 8 - iconW;
          const iy = y + rowH * 0.3 - iconH / 2;
          const img = ctx.images.get(hh.id);
          g.save();
          g.globalAlpha = hears ? 1 : 0.55;
          const human = img ? null : ctx.images.get('listener');
          if (img) g.drawImage(animalSprite(hh.id, img, iconW, iconH), ix, iy, iconW, iconH);
          else if (human) drawPersonPhoto(g, human, { x: ix + iconW / 2, footY: iy + iconH, h: iconH * 0.97, top: 25, bottom: 995, footX: 215, dpr: surface.dpr });
          else drawPerson(g, t, ix + iconW / 2, iy + iconH, iconH, { shirt: COL.green() });
          g.restore();
        }
      });
      // Achse
      g.save();
      g.strokeStyle = withAlpha(t.text, 0.4);
      g.fillStyle = t.muted;
      g.font = `500 11px ${t.font}`;
      g.textAlign = 'center';
      g.beginPath();
      g.moveTo(x0, bot + 6);
      g.lineTo(x1, bot + 6);
      g.stroke();
      for (const v of [1, 10, 100, 1000, 10_000, 100_000]) {
        const x = X(v);
        g.beginPath();
        g.moveTo(x, bot + 2);
        g.lineTo(x, bot + 10);
        g.stroke();
        // Schmal: nur jede zweite Zehnerpotenz beschriften, sonst laufen die Zahlen ineinander
        if (!narrow() || v === 1 || v === 100 || v === 10_000) g.fillText(v >= 1000 ? `${N(v / 1000, 0)} kHz` : `${v} Hz`, x, bot + 22);
      }
      // Marke
      const xf = X(f);
      g.strokeStyle = COL.orange();
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(xf, top - 6);
      g.lineTo(xf, bot + 6);
      g.stroke();
      g.fillStyle = COL.orange();
      g.font = `800 12px ${t.font}`;
      g.fillText(`${f >= 1000 ? `${N(f / 1000, 1)} kHz` : `${N(f, 0)} Hz`}`, clamp(xf, x0 + 30, x1 - 30), bot + 36);
      g.restore();
    }
    function drawThreshold(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, `${ctx.t('threshold')} (${ctx.lang === 'de' ? 'grün: hörbar' : 'green: audible'})`);
      // rechts Platz, damit „f in Hz“ nicht auf der Kurve liegt
      plotC.setRange([Math.log10(16), Math.log10(110_000)], [Math.min(-15, yLow(130)), 130]);
      plotC.setAxes({ x: { label: ctx.t('fAx'), format: (v) => (Math.pow(10, v) >= 1000 ? `${fmt.num(Math.pow(10, v) / 1000, 0)}k` : fmt.num(Math.pow(10, v), 0)), minStep: 1 }, y: { label: ctx.t('lAx') } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.fillBetween((u) => Math.min(130, hearingThreshold(Math.pow(10, u))), () => 130, Math.log10(20), Math.log10(20_000), { fill: withAlpha(COL.green(), 0.12) });
      plotC.axes();
      plotC.fn((u) => hearingThreshold(Math.pow(10, u)), { color: COL.green(), width: 2.4, from: Math.log10(16), to: Math.log10(22_000) });
      const f = fRange();
      if (f >= 16 && f <= 22_000) plotC.point(Math.log10(f), p.L1, { color: audible(f, p.L1) ? COL.green() : COL.red(), radius: 6 });
      plotC.end();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 5: Echo                                                 */
    /* -------------------------------------------------------------- */

    /** Start des Rufs (Anzeigezeit) oder null. */
    let shoutAt: number | null = null;
    /** Die Animation dauert etwa 2,5 s, die Uhr zeigt echte Sekunden. */
    const echoScale = () => echoTime(p.d, Math.max(cNow(), 1)) / 2.5;
    const echoElapsed = () => (shoutAt === null ? 0 : (simT - shoutAt) * echoScale());
    let wallPos: [number, number] = [0, 0];
    let dragWall = false;
    function echoGeo(R: Rect) {
      const x0 = R.x + (narrow() ? 46 : 70);
      const x1 = R.x + R.w - (narrow() ? 40 : 60);
      const ground = R.y + R.h * 0.72;
      const Lv = Math.max(60, p.d * 1.12);
      return { x0, x1, ground, Lv, X: (m: number) => x0 + (m / Lv) * (x1 - x0) };
    }
    function drawEcho(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const G = echoGeo(R);
      const c = cNow();
      const personH = clamp(R.h * 0.3, 54, 104);
      const cliffH = clamp((G.ground - R.y) * 0.72, 60, 230);
      // Himmel, ferne Hügel und Wiese
      g.save();
      roundRect(g, R.x + 3, R.y + 3, R.w - 6, R.h - 6, 10);
      g.clip();
      const valley = ctx.images.get('valley');
      if (valley) drawValleyPhoto(g, t, valley, R.x + 3, R.y + 3, R.w - 6, R.h - 6, G.ground);
      else {
      const sky = g.createLinearGradient(0, R.y, 0, G.ground);
      sky.addColorStop(0, t.dark ? '#1c2a44' : '#cfe3f7');
      sky.addColorStop(1, t.dark ? '#2b3a52' : '#eef5fb');
      g.fillStyle = sky;
      g.fillRect(R.x, R.y, R.w, G.ground - R.y);
      g.fillStyle = t.dark ? 'rgba(120,150,190,0.18)' : 'rgba(120,150,180,0.2)';
      g.beginPath();
      g.moveTo(R.x, G.ground);
      for (let i = 0; i <= 24; i++) {
        const u = i / 24;
        g.lineTo(R.x + u * R.w, G.ground - cliffH * (0.22 + 0.14 * Math.sin(u * 7.1 + 1) + 0.08 * Math.sin(u * 17)));
      }
      g.lineTo(R.x + R.w, G.ground);
      g.closePath();
      g.fill();
      const grass = g.createLinearGradient(0, G.ground, 0, R.y + R.h);
      grass.addColorStop(0, t.dark ? '#365a3a' : '#9fcf8c');
      grass.addColorStop(1, t.dark ? '#22382a' : '#6fae62');
      g.fillStyle = grass;
      g.fillRect(R.x, G.ground, R.w, R.y + R.h - G.ground);
      }
      g.restore();
      // Felswand
      const wx = G.X(p.d);
      wallPos = [wx, G.ground - Math.min(60, cliffH / 2)];
      drawCliff(g, t, wx, G.ground, R.x + R.w - 3, cliffH, ctx.images.get('valley'));
      if (dragWall) {
        g.save();
        g.strokeStyle = COL.purple();
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(wx, G.ground);
        g.lineTo(wx, G.ground - cliffH);
        g.stroke();
        g.restore();
      }
      // Person ruft, Hand am Mund
      const px = G.X(0);
      let headY = G.ground - personH * 0.8975;
      let mouthX = px + personH * 0.1;
      const caller = ctx.images.get('caller');
      // Foto: Hände am Mund (Mund bei 355 | 150 im Bild); die Schallfronten starten dort
      if (caller) [mouthX, headY] = drawPersonPhoto(g, caller, { x: px, footY: G.ground, h: personH * 0.97, top: 25, bottom: 995, footX: 250, dpr: surface.dpr, veil: t.dark ? withAlpha(t.bg, 0.3) : undefined })(355, 150);
      else drawPerson(g, t, px, G.ground, personH, { shirt: COL.blue(), facing: 1, hand: [px + personH * 0.1, headY + personH * 0.04] });
      // Schallfronten
      const te = echoElapsed();
      const tEcho = echoTime(p.d, Math.max(c, 1));
      if (shoutAt !== null && c > 0) {
        const s = c * te; // zurückgelegter Weg in m
        g.save();
        g.lineWidth = 3;
        for (let k = 0; k < 3; k++) {
          const sk = s - k * p.d * 0.06;
          if (sk <= 0) continue;
          const alpha = 0.85 - k * 0.25;
          if (sk <= p.d) {
            const rr = Math.max(2, G.X(sk) - mouthX);
            g.strokeStyle = withAlpha(COL.orange(), alpha);
            g.beginPath();
            g.arc(mouthX, headY, rr, -0.5, 0.5);
            g.stroke();
          } else if (sk <= 2 * p.d) {
            const back = sk - p.d;
            const rr = (back / G.Lv) * (G.x1 - G.x0);
            g.strokeStyle = withAlpha(COL.blue(), alpha);
            g.beginPath();
            g.arc(wx, headY, rr, Math.PI - 0.5, Math.PI + 0.5);
            g.stroke();
          }
        }
        g.restore();
        // Sprechblasen
        g.save();
        g.font = `800 ${narrow() ? 13 : 15}px ${t.font}`;
        g.textAlign = 'left';
        if (te < tEcho * 0.4) {
          g.fillStyle = COL.orange();
          g.fillText(ctx.t('shout'), px + 10, headY - personH * 0.16);
        }
        if (te >= tEcho) {
          g.fillStyle = withAlpha(COL.blue(), 0.85);
          g.fillText(`… ${ctx.t('shout').toLowerCase()}`, px + 10, headY - personH * 0.16);
        }
        g.restore();
      }
      // Entfernungspfeil
      g.save();
      g.strokeStyle = t.muted;
      g.fillStyle = t.muted;
      g.lineWidth = 1.4;
      const ay = G.ground + 22;
      g.beginPath();
      g.moveTo(px, ay);
      g.lineTo(wx, ay);
      g.stroke();
      g.font = `700 12px ${t.font}`;
      g.textAlign = 'center';
      g.fillStyle = t.text;
      g.fillText(`d = ${N(p.d, 0)} m`, (px + wx) / 2, ay + 16);
      g.restore();
      // Stoppuhr (eine Umdrehung = 1 s)
      const shown = shoutAt === null ? 0 : Math.min(te, tEcho);
      const swr = narrow() ? 20 : 28;
      drawStopwatch(g, t, R.x + 18 + swr, R.y + 16 + swr * 1.3, swr, shown, 1, `${N(shown, 2)} s`, te >= tEcho && shoutAt !== null, COL.purple());
      if (c === 0) {
        g.save();
        g.font = `700 14px ${t.font}`;
        g.fillStyle = COL.red();
        g.textAlign = 'center';
        g.fillText(ctx.t('vacuum'), R.x + R.w / 2, R.y + 80);
        g.restore();
      }
      if (shoutAt !== null && te < tEcho * 1.05) animating = true;
    }
    surface.addTarget({
      contains: (px: number, py: number) => p.mode === 'echo' && !ctx.locked && Math.abs(px - wallPos[0]) < 26 && Math.abs(py - wallPos[1]) < 70,
      pointerDown: (q: { px: number; py: number }) => {
        if (p.mode !== 'echo' || ctx.locked || Math.abs(q.px - wallPos[0]) > 26 || Math.abs(q.py - wallPos[1]) > 70) return false;
        dragWall = true;
        surface.setCursor('grabbing');
        return true;
      },
      pointerMove: (q: { px: number; py: number }) => {
        if (!dragWall) return;
        const G = echoGeo(lay.scene);
        const m = ((q.px - G.x0) / (G.x1 - G.x0)) * G.Lv;
        ctx.set({ d: clamp(Math.round(m), 5, 600) });
      },
      pointerUp: () => {
        dragWall = false;
        surface.setCursor('');
        ctx.requestRender();
      },
      hover: (q: { px: number; py: number } | null) => {
        const h = !!q && p.mode === 'echo' && Math.abs(q.px - wallPos[0]) < 26 && Math.abs(q.py - wallPos[1]) < 70;
        surface.setCursor(h ? 'grab' : '');
      },
      wheel: () => false,
    });
    function drawEchoChart(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.lang === 'de' ? 'd = c · t / 2 (orange: Nachhall, kein getrenntes Echo)' : 'd = c · t / 2 (orange: reverberation, no separate echo)');
      const c = Math.max(cNow(), 1);
      const tMax = Math.max(1, echoTime(600, c)) * 1.05;
      plotC.setRange([-tMax * 0.2, tMax], [Math.min(-60, yLow(640)), 640]);
      plotC.setAxes({ x: { label: 't in s' }, y: { label: 'd in m' } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      const [xa, ya] = plotC.toPx(0, echoMinDistance(c));
      const [xb, yb] = plotC.toPx(0.1, 0);
      g.fillStyle = withAlpha(COL.orange(), 0.15);
      g.fillRect(xa, ya, xb - xa, yb - ya);
      plotC.axes();
      plotC.fn((tt) => (c * tt) / 2, { color: COL.blue(), width: 2.4, from: 0 });
      plotC.point(echoTime(p.d, c), p.d, { color: COL.purple(), radius: 6 });
      plotC.end();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 6: Schwebung                                            */
    /* -------------------------------------------------------------- */

    /** Sehr dichte Schwingung: je halbe Pixelspalte vom kleinsten bis zum größten Wert. */
    function traceBand(g: CanvasRenderingContext2D, r: Rect, fn: (t: number) => number, span: number, color: string): void {
      const step = 0.5;
      const sub = 16;
      g.save();
      g.fillStyle = color;
      g.globalAlpha = 0.85;
      for (let x = 0; x < r.w; x += step) {
        let lo = Infinity;
        let hi = -Infinity;
        // Fenster von 2,5 px: Bei sehr dichten Tönen enthält jede Spalte eine ganze Schwingung
        for (let k = 0; k <= sub; k++) {
          const v = fn(((x + (k / sub - 0.5) * 2.5) / r.w) * span);
          lo = Math.min(lo, v);
          hi = Math.max(hi, v);
        }
        const mid = r.y + r.h / 2;
        g.fillRect(r.x + x, mid - hi * r.h * 0.42, step, Math.max(1.2, (hi - lo) * r.h * 0.42));
      }
      g.restore();
    }

    function drawBeat(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const f1 = p.f;
      const f2 = p.f + p.df;
      const top: Rect = { x: R.x + 14, y: R.y + 34, w: R.w - 28, h: (R.h - 78) * 0.38 };
      const bot: Rect = { x: R.x + 14, y: top.y + top.h + 30, w: R.w - 28, h: (R.h - 78) * 0.62 };
      scopeScreen(g, top, 10, 4);
      scopeScreen(g, bot, 10, 6);
      const spanTop = 4 / f1;
      trace(g, top, (tt) => 0.8 * Math.sin(TAU * f1 * tt), spanTop, '#7dffa0', 2);
      trace(g, top, (tt) => 0.8 * Math.sin(TAU * f2 * tt), spanTop, 'rgba(150,200,255,0.9)', 2, [5, 3]);
      const span = p.df > 0 ? clamp(2.5 / p.df, 0.05, 1.5) : 0.25;
      // verschoben, damit die Kurve wandert
      const off = (simT * 0.25) % (p.df > 0 ? 1 / p.df : 1);
      const both = (tt: number) => 0.95 * twoTones(f1, f2, tt + off);
      // Weniger als 8 px je Schwingung: Eine Linie würde durch das Abtasten falsche Muster zeigen,
      // deshalb je Spalte die ganze Spanne füllen (wie auf einem echten Oszilloskop)
      if (bot.w / (span * f2) < 8) traceBand(g, bot, both, span, '#7dffa0');
      else trace(g, bot, both, span, '#7dffa0', 1.2);
      if (p.df > 0) {
        trace(g, bot, (tt) => 0.95 * Math.abs(Math.cos(Math.PI * p.df * (tt + off))), span, 'rgba(255,210,122,0.9)', 2, [6, 4]);
        trace(g, bot, (tt) => -0.95 * Math.abs(Math.cos(Math.PI * p.df * (tt + off))), span, 'rgba(255,210,122,0.9)', 2, [6, 4]);
      }
      g.save();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'left';
      g.fillText(`${N(f1, 0)} Hz  ·  ${N(f2, 1)} Hz`, top.x, R.y + 22);
      g.fillText(ctx.lang === 'de' ? `Überlagerung (${N(span * 1000, 0)} ms)` : `superposition (${N(span * 1000, 0)} ms)`, bot.x, bot.y - 8);
      g.restore();
    }
    function drawBeatChart(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.lang === 'de' ? 'Lautstärke (an- und abschwellend)' : 'loudness (swelling and fading)');
      const span = 2;
      plotC.setRange([-0.1, span], [Math.min(-0.15, yLow(1.38)), 1.38]);
      plotC.setAxes({ x: { label: 't in s' }, y: { label: '', numbers: false } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.axes();
      let tsLabel: { x: number; y: number; s: string } | null = null;
      plotC.fn((tt) => Math.pow(Math.cos(Math.PI * p.df * tt), 2), { color: COL.orange(), width: 2.4, from: 0 });
      if (p.df > 0 && 1 / p.df < span) {
        const Ts = 1 / p.df;
        plotC.segment([0, 1.08], [Ts, 1.08], { color: COL.purple(), width: 2 });
        // links beginnend, damit die Achse nicht durch die Schrift läuft
        const [tx, ty] = plotC.toPx(0, 1.08);
        tsLabel = { x: tx + 6, y: ty - 10, s: `T_{S} = ${N(Ts, 2)} s` };
      }
      plotC.end();
      if (tsLabel) {
        const l = tsLabel as { x: number; y: number; s: string };
        g.save();
        subText(g, l.s, l.x, l.y, { size: 11, family: th().font, weight: 700, color: COL.purple(), align: 'left', halo: th().bg });
        g.restore();
      }
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Ansicht 7: Schallquellen (Saite und Pfeife)                     */
    /* -------------------------------------------------------------- */

    function drawSource(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const t = th();
      const n = p.hn;
      const f = srcFreq();
      // Platz: links Fuß der Pfeife bzw. Brettanfang, rechts Stimmwirbel
      const x0 = R.x + (p.src === 'string' ? 42 : 62);
      const fullW = R.w - (p.src === 'string' ? 102 : 86);
      const len = fullW * (p.sl / 100);
      const x1 = x0 + len;
      const string = p.src === 'string';
      // Saite: Kasten füllt die Karte (Seitenwand darunter)
      const depth = string ? clamp(R.h * 0.07, 18, 34) : 0;
      const cy = R.y + 36 + (R.h - 70 - depth) / 2;
      const amp = string ? clamp((R.h - 150 - depth) / 2, 22, 110) : clamp((R.h - 150) / 2, 22, 70);
      const ph = Math.cos(simT * TAU * 1.1);
      let rulerY: number;
      if (p.src === 'string') {
        // Monochord von oben: Saite schwingt zwischen den Stegen
        const bh = 2 * amp + 40;
        drawMonochord(g, t, x0, x1, x0 + fullW, cy, bh, depth, ctx.images.get('monochord'));
        rulerY = cy + bh / 2 + depth + 20;
        g.save();
        g.strokeStyle = withAlpha(t.dark ? '#ffffff' : '#1b2330', 0.35);
        g.setLineDash([4, 4]);
        g.lineWidth = 1.2;
        for (const sgn of [1, -1]) {
          g.beginPath();
          for (let i = 0; i <= 120; i++) {
            const u = i / 120;
            const x = x0 + u * len;
            const y = cy - sgn * amp * Math.sin(n * Math.PI * u);
            if (i) g.lineTo(x, y);
            else g.moveTo(x, y);
          }
          g.stroke();
        }
        g.setLineDash([]);
        g.strokeStyle = t.dark ? '#f1f3f6' : '#3d4654';
        g.shadowColor = 'rgba(0,0,0,0.35)';
        g.shadowBlur = 3;
        g.shadowOffsetY = 1;
        g.lineWidth = 2.4;
        g.beginPath();
        for (let i = 0; i <= 160; i++) {
          const u = i / 160;
          const x = x0 + u * len;
          const y = cy - amp * Math.sin(n * Math.PI * u) * ph;
          if (i) g.lineTo(x, y);
          else g.moveTo(x, y);
        }
        g.stroke();
        g.shadowColor = 'transparent';
        // Knoten
        for (let k = 0; k <= n; k++) {
          const x = x0 + (k / n) * len;
          g.fillStyle = COL.red();
          g.strokeStyle = '#ffffff';
          g.lineWidth = 1.5;
          g.beginPath();
          g.arc(x, cy, 4.5, 0, TAU);
          g.fill();
          g.stroke();
        }
        g.restore();
      } else {
        // Orgelpfeife mit Luftsäule
        const open = p.src === 'open';
        const ph2 = Math.sin(simT * TAU * 1.1);
        const tubeH = Math.min(110, R.h * 0.34);
        const pipeImg = ctx.images.get(open ? 'pipeOpen' : 'pipeClosed');
        drawPipe(g, t, x0, x1, cy, tubeH, open, pipeImg ? { img: pipeImg, dpr: surface.dpr } : undefined);
        rulerY = cy + tubeH / 2 + 40;
        g.save();
        // Auslenkung: offen cos(nπx/L), gedackt cos((2n−1)πx/(2L)) mit Knoten am geschlossenen Ende
        const kx = open ? n * Math.PI : ((2 * n - 1) * Math.PI) / 2;
        const env = (u: number) => Math.cos(kx * u);
        g.strokeStyle = withAlpha(COL.blue(), 0.6);
        g.lineWidth = 1.6;
        g.setLineDash([5, 4]);
        for (const sgn of [1, -1]) {
          g.beginPath();
          for (let i = 0; i <= 120; i++) {
            const u = i / 120;
            const y = cy - sgn * (tubeH * 0.42) * Math.abs(env(u));
            if (i) g.lineTo(x0 + u * len, y);
            else g.moveTo(x0 + u * len, y);
          }
          g.stroke();
        }
        g.setLineDash([]);
        // Luftteilchen schwingen längs
        const cols = Math.max(8, Math.floor(len / 11));
        for (let j = 0; j < 5; j++) {
          for (let i = 0; i <= cols; i++) {
            const u = i / cols;
            const x = x0 + u * len + env(u) * ph2 * 6;
            const y = cy - tubeH * 0.35 + (j * tubeH * 0.7) / 4;
            g.fillStyle = withAlpha(COL.blue(), 0.75);
            g.beginPath();
            g.arc(x, y, 2.3, 0, TAU);
            g.fill();
          }
        }
        g.restore();
        g.save();
        g.font = `600 11px ${t.font}`;
        g.fillStyle = t.muted;
        g.textAlign = 'center';
        g.fillText(ctx.t('antinode'), x0, cy + tubeH / 2 + 18);
        g.fillText(open ? ctx.t('antinode') : ctx.t('node'), x1, cy + tubeH / 2 + 18);
        g.restore();
      }
      // Längenangabe und Frequenz
      g.save();
      g.strokeStyle = t.muted;
      g.lineWidth = 1.2;
      const ly = Math.min(rulerY, R.y + R.h - 22);
      g.beginPath();
      g.moveTo(x0, ly);
      g.lineTo(x1, ly);
      g.moveTo(x0, ly - 5);
      g.lineTo(x0, ly + 5);
      g.moveTo(x1, ly - 5);
      g.lineTo(x1, ly + 5);
      g.stroke();
      g.font = `700 12px ${t.font}`;
      g.fillStyle = t.text;
      g.textAlign = 'center';
      g.fillText(`L = ${N(p.sl, 0)} cm`, (x0 + x1) / 2, ly + 16);
      g.font = `800 ${narrow() ? 15 : 18}px ${t.font}`;
      g.fillStyle = COL.purple();
      g.textAlign = 'left';
      const nt = noteOf(f);
      g.fillText(`f = ${N(f, 1)} Hz  (${ctx.lang === 'de' ? nt.de : nt.en})`, R.x + 16, R.y + 26);
      g.restore();
    }
    function drawSourceChart(g: CanvasRenderingContext2D, R: Rect): void {
      drawCard(g, R, th());
      const title = titleLines(g, R, ctx.lang === 'de' ? 'Frequenz über der Länge: f ∼ 1/L' : 'frequency against length: f ∝ 1/L');
      const fMax = Math.max(srcFreq(10, 1), srcFreq()) * 1.1;
      const yMax = Math.min(fMax, srcFreq(20, p.hn) * 1.1);
      // rechts Platz für die Achsenbeschriftung, oben für „f in Hz“ links der Achse
      plotC.setRange([-30, 130], [Math.min(-yMax * 0.1, yLow(yMax * 1.15)), yMax * 1.15]);
      plotC.setAxes({ x: { label: ctx.t('lenAx') }, y: { label: '' } });
      plotC.resize();
      plotC.begin();
      plotC.grid();
      plotC.axes();
      for (let k = 1; k <= 4; k++) plotC.fn((Lc) => srcFreq(Lc, k), { color: k === p.hn ? COL.purple() : withAlpha(th().muted, 0.35), width: k === p.hn ? 2.4 : 1.2, from: 10, to: 100 });
      plotC.point(p.sl, srcFreq(), { color: COL.orange(), radius: 6 });
      plotC.end();
      g.save();
      g.font = `600 11px ${th().font}`;
      g.fillStyle = th().muted;
      g.textAlign = 'right';
      g.textBaseline = 'middle';
      g.fillText('f in Hz', plotC.toPx(0, 0)[0] - 6, plotC.rect.y + 7);
      g.restore();
      chartTitle(g, R, title);
    }

    /* -------------------------------------------------------------- */
    /* Karte                                                           */
    /* -------------------------------------------------------------- */

    interface Seg {
      s: string;
      c?: string;
      w?: number;
    }
    function segLine(g: CanvasRenderingContext2D, segs: Seg[], x: number, y: number, maxW: number, size: number): number {
      g.save();
      g.textBaseline = 'middle';
      g.textAlign = 'left';
      let cx = x;
      let cy = y;
      for (const sg of segs) {
        g.font = `${sg.w ?? 500} ${size}px ${th().font}`;
        for (const wd of sg.s.match(/[^ ]+ *| +/g) ?? []) {
          const sub = wd.includes('_{');
          const st = { size, family: th().font, weight: sg.w ?? 500, color: sg.c ?? th().text, align: 'left' as const, subShift: 0.3 };
          const ww = sub ? measureSubText(g, wd, st) : g.measureText(wd).width;
          if (cx + ww > x + maxW && cx > x + 4) {
            cx = x;
            cy += size * 1.35;
          }
          g.fillStyle = sg.c ?? th().text;
          if (sub) {
            subText(g, wd, cx, cy, st);
            g.textBaseline = 'middle';
            g.textAlign = 'left';
            g.font = `${sg.w ?? 500} ${size}px ${th().font}`;
          } else g.fillText(wd, cx, cy);
          cx += ww;
        }
      }
      g.restore();
      return cy - y + size * 1.45;
    }
    function drawInfo(g: CanvasRenderingContext2D, R: Rect): void {
      const t = th();
      drawCard(g, R, t, COL.blue());
      const x = R.x + 16;
      const maxW = R.w - 32;
      const size = R.w < 400 ? 12.5 : 14;
      let y = R.y + 22;
      const bottom = R.y + R.h - 6;
      const line = (segs: Seg[], d = 0) => {
        if (y > bottom) return;
        y += segLine(g, segs, x, y, maxW, size + d);
      };
      const muted = (s: string) => line([{ s, c: t.muted }], -1.5);
      switch (p.mode) {
        case 'osc': {
          const nt = noteOf(p.f);
          line([{ s: ctx.t('oscT'), c: COL.blue(), w: 800 }]);
          if (p.val) {
            line([{ s: `f = ${N(p.f, 0)} Hz  →  T = 1/f = ${N(period(p.f) * 1000, 3)} ms`, w: 700 }], -0.5);
            line([{ s: `λ = c/f = 343 m/s : ${N(p.f, 0)} Hz = ${N(wavelength(C_AIR, p.f), 3)} m`, w: 600 }], -1);
            line([{ s: `${ctx.t('note')}: ${ctx.lang === 'de' ? nt.de : nt.en}${nt.cents ? ` (${nt.cents > 0 ? '+' : '−'}${Math.abs(nt.cents)} Cent)` : ''}`, c: COL.purple(), w: 700 }], -1);
            line([{ s: `${ctx.lang === 'de' ? 'Pegel gegenüber 60 %' : 'level compared with 60 %'}: ${p.amp > 0 ? `${relDb() >= 0 ? '+' : '−'}${N(Math.abs(relDb()), 1)} dB` : '−∞ dB'}`, c: COL.orange(), w: 700 }], -1);
          }
          y += 4;
          if (p.cur) muted(ctx.lang === 'de' ? 'Messmarken auf zwei gleiche Stellen benachbarter Schwingungen ziehen: Δt = T, also f = 1/Δt. Genauer wird es über mehrere Perioden.' : 'Drag the cursors to two matching points of neighbouring oscillations: Δt = T, so f = 1/Δt. It gets more precise over several periods.');
          muted(ctx.t('higher'));
          muted(ctx.t('louder'));
          if (p.tim !== 'sine') muted(ctx.t('timbre'));
          return;
        }
        case 'wave': {
          const c = cNow();
          line([{ s: ctx.t('waveT'), c: COL.blue(), w: 800 }]);
          if (c > 0 && p.val) {
            line([{ s: `c = ${N(c, 0)} m/s,  f = ${N(p.f, 0)} Hz`, w: 700 }], -0.5);
            line([{ s: `λ = c / f = ${N(lamMed(), 3)} m`, c: COL.purple(), w: 800 }], 0);
            if (p.med !== 'air') line([{ s: `${ctx.lang === 'de' ? 'in Luft' : 'in air'}: λ = ${N(lamAir(), 3)} m`, c: t.muted }], -1.5);
          }
          y += 4;
          if (c === 0) line([{ s: ctx.t('vacuum'), c: COL.red(), w: 600 }], -1.5);
          muted(ctx.t('waveG'));
          return;
        }
        case 'level': {
          const Lr = levelAt(p.r);
          const risk = hearingRisk(Lr);
          line([{ s: ctx.t('levelT'), c: COL.blue(), w: 800 }]);
          if (p.val) {
            line([{ s: `L = ${N(p.L1, 0)} dB${p.n > 1 ? ` + 10 · lg ${p.n}` : ''} − 20 · lg(${N(p.r, 1)} m / 1 m) = `, c: t.text }, { s: `${N(Lr, 1)} dB`, c: COL.purple(), w: 800 }], -1);
            line([{ s: ctx.t(risk), c: risk === 'danger' ? COL.red() : risk === 'long' ? COL.orange() : COL.green(), w: 700 }], -1);
          }
          y += 4;
          muted(ctx.t('levelG'));
          return;
        }
        case 'range': {
          const f = fRange();
          const b = band(f);
          line([{ s: ctx.t('rangeT'), c: COL.blue(), w: 800 }]);
          line([{ s: `f = ${f >= 1000 ? `${N(f / 1000, 2)} kHz` : `${N(f, 1)} Hz`}: ${b === 'infra' ? ctx.t('infra') : b === 'ultra' ? ctx.t('ultra') : ctx.lang === 'de' ? 'Hörschall' : 'audible sound'}`, w: 700 }], -0.5);
          const who = HEARING.filter((hh) => f >= hh.min && f <= hh.max).map((hh) => (ctx.lang === 'de' ? hh.de : hh.en));
          line([{ s: who.length ? who.join(', ') : '–', c: COL.green(), w: 700 }], -1);
          if (p.val && f >= 16 && f <= 22_000) line([{ s: `${ctx.t('threshold')}: ${N(hearingThreshold(f), 1)} dB → ${ctx.t(audible(f, p.L1) ? 'audibleTxt' : 'notAudible')} (${N(p.L1, 0)} dB)`, c: t.muted, w: 600 }], -1.5);
          y += 4;
          muted(ctx.lang === 'de' ? 'Ultraschall nutzen Fledermäuse und Delfine zur Orientierung (Echoortung), Ärztinnen und Ärzte für Ultraschallbilder. Elefanten verständigen sich mit Infraschall über Kilometer.' : 'Bats and dolphins use ultrasound to find their way (echolocation), doctors use it for ultrasound images. Elephants communicate over kilometres with infrasound.');
          return;
        }
        case 'echo': {
          const c = cNow();
          line([{ s: ctx.t('echoT'), c: COL.blue(), w: 800 }]);
          if (p.val && c > 0) {
            line([{ s: `c = ${N(c, 1)} m/s,  d = ${N(p.d, 0)} m`, w: 700 }], -0.5);
            line([{ s: `t = 2d / c = ${N(echoTime(p.d, c), 3)} s`, c: COL.purple(), w: 800 }], 0);
          }
          if (p.d < echoMinDistance(Math.max(c, 1))) line([{ s: ctx.lang === 'de' ? 'Zu nah: Echo und Ruf verschmelzen.' : 'Too close: echo and shout merge.', c: COL.orange(), w: 700 }], -1);
          y += 4;
          muted(ctx.t('echoG'));
          return;
        }
        case 'source': {
          const f = srcFreq();
          line([{ s: ctx.t('srcT'), c: COL.blue(), w: 800 }]);
          if (p.src === 'string') {
            line([{ s: `f = n / (2L) · √(F / μ)`, w: 700 }], 0);
            if (p.val) line([{ s: `= ${p.hn} / (2 · ${N(p.sl / 100, 2)} m) · √(${N(p.ten, 0)} N / ${N(muNow() * 1000, 1)} g/m) = `, c: t.text }, { s: `${N(f, 1)} Hz`, c: COL.purple(), w: 800 }], -1.5);
            if (p.val) line([{ s: `c_{${ctx.lang === 'de' ? 'Saite' : 'string'}} = √(F/μ) = ${N(stringSpeed(p.ten, muNow()), 0)} m/s`, c: t.muted }], -1.5);
          } else {
            line([{ s: p.src === 'open' ? 'f = n · c / (2L)' : 'f = (2n − 1) · c / (4L)', w: 700 }], 0);
            if (p.val) line([{ s: `= ${N(f, 1)} Hz  (c = 343 m/s)`, c: COL.purple(), w: 800 }], -1);
          }
          y += 4;
          muted(ctx.t(p.src === 'string' ? 'srcString' : p.src === 'open' ? 'srcOpen' : 'srcClosed'));
          return;
        }
        case 'beat':
          line([{ s: ctx.t('beatT'), c: COL.blue(), w: 800 }]);
          if (p.val) {
            line([{ s: `f_{S} = |f₂ − f₁| = ${N(beatFreq(p.f, p.f + p.df), 1)} Hz`, c: COL.purple(), w: 800 }], 0);
            if (p.df > 0) line([{ s: `T_{S} = 1 / f_{S} = ${N(1 / p.df, 3)} s`, w: 600 }], -1);
          }
          y += 4;
          muted(ctx.t('beatG'));
          return;
      }
    }

    /* -------------------------------------------------------------- */
    /* Ergebnisse und Ablauf                                           */
    /* -------------------------------------------------------------- */

    function updateReadouts(): void {
      switch (p.mode) {
        case 'osc':
          ctx.readout('main', p.cur ? `Δt = ${N(deltaT() * 1000, 3)} ms, 1/Δt = ${N(1 / Math.max(deltaT(), 1e-9), 0)} Hz` : `f = ${N(p.f, 0)} Hz, T = ${N(period(p.f) * 1000, 3)} ms`);
          ctx.readout('formula', 'T = 1 / f,  λ = c / f');
          ctx.readout('extra', `λ = ${N(wavelength(C_AIR, p.f), 3)} m, ${ctx.lang === 'de' ? noteOf(p.f).de : noteOf(p.f).en}`);
          break;
        case 'wave':
          ctx.readout('main', cNow() > 0 ? `λ = ${N(lamMed(), 3)} m` : '–');
          ctx.readout('formula', 'λ = c / f');
          ctx.readout('extra', `c = ${N(cNow(), 0)} m/s`);
          break;
        case 'level':
          ctx.readout('main', `L = ${N(levelAt(p.r), 1)} dB`);
          ctx.readout('formula', 'L₂ = L₁ − 20 dB · lg(r₂ / r₁)');
          ctx.readout('extra', ctx.t(hearingRisk(levelAt(p.r))));
          break;
        case 'range':
          ctx.readout('main', `f = ${N(fRange(), 0)} Hz`);
          ctx.readout('formula', ctx.lang === 'de' ? 'Mensch: 20 Hz bis 20 kHz' : 'human: 20 Hz to 20 kHz');
          ctx.readout('extra', HEARING.filter((hh) => fRange() >= hh.min && fRange() <= hh.max).map((hh) => (ctx.lang === 'de' ? hh.de : hh.en)).join(', ') || '–');
          break;
        case 'echo':
          ctx.readout('main', cNow() > 0 ? `t = ${N(echoTime(p.d, cNow()), 3)} s` : '–');
          ctx.readout('formula', 'd = c · t / 2');
          ctx.readout('extra', `c = ${N(cNow(), 1)} m/s`);
          break;
        case 'source':
          ctx.readout('main', `f = ${N(srcFreq(), 1)} Hz`);
          ctx.readout('formula', p.src === 'string' ? 'f = n / (2L) · √(F / μ)' : p.src === 'open' ? 'f = n · c / (2L)' : 'f = (2n − 1) · c / (4L)');
          ctx.readout('extra', ctx.lang === 'de' ? noteOf(srcFreq()).de : noteOf(srcFreq()).en);
          break;
        case 'beat':
          ctx.readout('main', { html: `<var>f</var><sub>S</sub> = ${N(p.df, 1)} Hz` });
          ctx.readout('formula', { html: '<var>f</var><sub>S</sub> = |<var>f</var><sub>2</sub> − <var>f</var><sub>1</sub>|' });
          ctx.readout('extra', p.df > 0 ? { html: `<var>T</var><sub>S</sub> = ${N(1 / p.df, 3)} s` } : '–');
          break;
      }
    }

    let animating = false;
    const intro = new Tween(700, ease.outCubic);
    intro.play();
    function keys(): void {
      const de = ctx.lang === 'de';
      if (p.mode === 'osc' && p.cur) {
        const mv = (i: number, d: number) => () => {
          cursors[i] = clamp(cursors[i]! + d, 0, 1);
          updateReadouts();
          ctx.requestRender();
        };
        ctx.setKeyTargets([
          { id: 'c1l', label: de ? 'Gelbe Marke nach links' : 'Yellow cursor left', activate: mv(0, -0.01) },
          { id: 'c1r', label: de ? 'Gelbe Marke nach rechts' : 'Yellow cursor right', activate: mv(0, 0.01) },
          { id: 'c2l', label: de ? 'Rosa Marke nach links' : 'Pink cursor left', activate: mv(1, -0.01) },
          { id: 'c2r', label: de ? 'Rosa Marke nach rechts' : 'Pink cursor right', activate: mv(1, 0.01) },
        ]);
      } else if (p.mode === 'level') {
        ctx.setKeyTargets([
          { id: 'near', label: de ? 'Ohr näher (Entfernung halbieren)' : 'Ear closer (halve the distance)', activate: () => ctx.set({ r: Math.max(1, p.r / 2) }) },
          { id: 'far', label: de ? 'Ohr weiter weg (Entfernung verdoppeln)' : 'Ear farther (double the distance)', activate: () => ctx.set({ r: Math.min(200, p.r * 2) }) },
        ]);
      } else if (p.mode === 'echo') {
        ctx.setKeyTargets([
          { id: 'wn', label: de ? 'Felswand 10 m näher' : 'Cliff 10 m closer', activate: () => ctx.set({ d: Math.max(5, p.d - 10) }) },
          { id: 'wf', label: de ? 'Felswand 10 m weiter weg' : 'Cliff 10 m farther', activate: () => ctx.set({ d: Math.min(600, p.d + 10) }) },
        ]);
      } else if (p.mode === 'source') {
        ctx.setKeyTargets([
          { id: 'half', label: de ? 'Länge halbieren' : 'Halve the length', activate: () => ctx.set({ sl: Math.max(10, Math.round(p.sl / 2)) }) },
          { id: 'dbl', label: de ? 'Länge verdoppeln' : 'Double the length', activate: () => ctx.set({ sl: Math.min(100, p.sl * 2) }) },
        ]);
      } else ctx.setKeyTargets([]);
    }

    return {
      update(changed, source) {
        if (changed.has('mode') || source === 'init' || source === 'replace') {
          intro.play();
          // Bei „reduzierter Bewegung“ läuft nichts von selbst: fester Zeitpunkt, Welle schon ausgebreitet.
          if (prefersReducedMotion()) simT = 3.37;
          else ctx.clock.play();
          if (p.mode === 'echo' || p.mode === 'level') stopAudio();
          shoutAt = null;
        }
        if (changed.has('f') || changed.has('mode') || changed.has('med') || source === 'init') {
          waveStart = prefersReducedMotion() ? simT - 20 : simT;
          tbFrom = tbNow();
          tbTo = timebase(p.f, 10);
          if (tbFrom !== tbTo) tbTw.play();
        }
        if (changed.has('d') || changed.has('temp') || changed.has('med')) shoutAt = null;
        if (changed.has('src') || changed.has('mode') || changed.has('tim')) lastTimbre = '';
        keys();
        updateAudio();
        updateReadouts();
        ctx.requestRender();
      },
      action(id) {
        if (id === 'sound') {
          if (rig) stopAudio();
          else startAudio();
          return;
        }
        if (ctx.locked) return;
        if (id === 'shout') {
          shoutAt = simT;
          ctx.clock.play();
          ctx.requestRender();
        }
      },
      tick(dt) {
        simT += dt;
      },
      resetTime() {
        simT = 0;
        waveStart = 0;
        shoutAt = null;
      },
      render() {
        lay = layout();
        animating = false;
        const g = surface.begin();
        switch (p.mode) {
          case 'osc':
            drawOsc(g, lay.scene);
            drawSpectrum(g, lay.chart);
            break;
          case 'wave':
            drawWave(g, lay.scene);
            drawWaveChart(g, lay.chart);
            break;
          case 'level':
            drawLevel(g, lay.scene);
            drawLevelChart(g, lay.chart);
            break;
          case 'range':
            drawRange(g, lay.scene);
            drawThreshold(g, lay.chart);
            break;
          case 'echo':
            drawEcho(g, lay.scene);
            drawEchoChart(g, lay.chart);
            break;
          case 'beat':
            drawBeat(g, lay.scene);
            drawBeatChart(g, lay.chart);
            break;
          case 'source':
            drawSource(g, lay.scene);
            drawSourceChart(g, lay.chart);
            break;
        }
        drawInfo(g, lay.card);
        if (intro.running || tbTw.running || animating) ctx.requestRender();
      },
      destroy: () => {
        stopAudio();
        surface.destroy();
      },
    };
  },
});
