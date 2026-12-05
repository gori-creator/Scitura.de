import { defineSimulation, drawArrowHead, drawCard, offscreenCanvas, prefersReducedMotion, roundRect, scaledSprite, softShadow, Surface, text, withAlpha, type Rect } from '../../../sim-core';
import {
  fadenRadius,
  HELMHOLTZ_K,
  screenSpot,
  specificCharge,
  checkTask,
  cyclotron,
  deflection,
  E,
  floatVoltage,
  hallVoltage,
  helix,
  makeTask,
  MP,
  SAMPLES,
  spectrometerRadius,
  speedAfter,
  type FieldTask,
  type SampleId,
} from './model';

const L = (de: string, en: string) => ({ de, en });
/** Plattenkondensator der Ablenkung: Länge 5 cm, Abstand 2 cm; Schirm 15 cm hinter dem Ende. */
const PL = 0.05;
const PD = 0.02;
const SCREEN = 0.15;
/** Millikan: Tröpfchenradius 1 µm, Öl 875 kg/m³, Plattenabstand 5 mm. */
const DROP_R = 0.8e-6;
const RHO = 875;
const MD = 0.005;

/**
 * Geladene Teilchen in elektrischen und magnetischen Feldern: Elektronenkanone,
 * Ablenkung im Querfeld, Millikan-Versuch, Zyklotron und Hall-Effekt.
 */
export default defineSimulation({
  id: 'teilchen-felder',
  animated: true,
  // Runde 12: Erde neben der Schraubenbahn (Kopie aus zehnerpotenzen, Seitenansicht, Norden oben)
  images: { earth: 'erde.webp', scope: 'oszilloskop.webp' },
  layout: { aspect: 1.7, aspectNarrow: 0.85 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'laengs', label: L('Beschleunigung im Längsfeld', 'Acceleration in a longitudinal field') },
        { value: 'quer', label: L('Ablenkung im Querfeld', 'Deflection in a transverse field') },
        { value: 'millikan', label: L('Millikan-Versuch', 'Millikan experiment') },
        { value: 'zyklotron', label: L('Zyklotron', 'Cyclotron') },
        { value: 'hall', label: L('Hall-Effekt', 'Hall effect') },
        { value: 'spektro', label: L('Massenspektrometer', 'Mass spectrometer') },
        { value: 'spirale', label: L('Schraubenbahn und Polarlicht', 'Helical path and aurora') },
        { value: 'faden', label: L('Fadenstrahlrohr: e/m bestimmen', 'Fine-beam tube: measuring e/m') },
        { value: 'oszi', label: L('Oszilloskop: Bilder aus Spannungen', 'Oscilloscope: pictures from voltages') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'quer',
    },
    {
      key: 'Ua',
      type: 'number',
      label: L('Beschleunigungsspannung U_B', 'Accelerating voltage U_B'),
      min: 100,
      max: 5000,
      step: 50,
      default: 1000,
      unit: 'V',
      visibleIf: (v) => v.mode === 'laengs' || v.mode === 'quer',
    },
    { key: 'Ud', type: 'number', label: L('Ablenkspannung U_y', 'Deflecting voltage U_y'), min: -300, max: 300, step: 10, default: 100, unit: 'V', visibleIf: (v) => v.mode === 'quer' },
    {
      key: 'n',
      type: 'number',
      label: L('Ladung des Tröpfchens (Vielfache von e)', 'Charge of the droplet (multiples of e)'),
      min: 1,
      max: 6,
      step: 1,
      default: 3,
      visibleIf: (v) => v.mode === 'millikan',
      spoiler: true,
    },
    { key: 'Um', type: 'number', label: L('Spannung am Kondensator', 'Voltage across the plates'), min: 0, max: 600, step: 1, default: 200, unit: 'V', visibleIf: (v) => v.mode === 'millikan' },
    {
      key: 'B',
      type: 'number',
      label: L('Magnetische Flussdichte B', 'Magnetic flux density B'),
      min: 0.1,
      max: 2,
      step: 0.1,
      default: 1,
      unit: 'T',
      visibleIf: (v) => v.mode === 'zyklotron' || v.mode === 'hall' || v.mode === 'spirale',
    },
    { key: 'Uz', type: 'number', label: L('Spannung zwischen den Duanten', 'Voltage between the dees'), min: 5, max: 50, step: 1, default: 20, unit: 'kV', visibleIf: (v) => v.mode === 'zyklotron' },
    { key: 'I', type: 'number', label: L('Stromstärke im Plättchen', 'Current in the plate'), min: 0.1, max: 5, step: 0.1, default: 1, unit: 'A', visibleIf: (v) => v.mode === 'hall' },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Plättchen aus', 'Plate made of'),
      options: [
        { value: 'cu', label: L('Kupfer', 'copper') },
        { value: 'hl', label: L('Halbleiter (dotiert)', 'semiconductor (doped)') },
      ],
      default: 'hl',
      visibleIf: (v) => v.mode === 'hall',
    },
    {
      key: 'probe',
      type: 'choice',
      label: L('Probe', 'Sample'),
      options: [
        { value: 'kohlenstoff', label: L('Kohlenstoff', 'carbon') },
        { value: 'chlor', label: L('Chlor', 'chlorine') },
        { value: 'neon', label: L('Neon', 'neon') },
        { value: 'uran', label: L('Uran', 'uranium') },
      ],
      default: 'chlor',
      display: 'menu',
      visibleIf: (v) => v.mode === 'spektro',
    },
    {
      key: 'B2',
      type: 'number',
      label: L('Magnetfeld im Ablenkraum B', 'Magnetic field in the deflection chamber B'),
      min: 0.2,
      max: 1.5,
      step: 0.05,
      default: 0.5,
      unit: 'T',
      visibleIf: (v) => v.mode === 'spektro',
    },
    {
      key: 'al',
      type: 'number',
      label: L('Winkel zwischen Flugrichtung und Feld', 'Angle between velocity and field'),
      min: 0,
      max: 90,
      step: 5,
      default: 60,
      unit: '°',
      visibleIf: (v) => v.mode === 'spirale',
    },
    { key: 'uf', type: 'number', label: L('Beschleunigungsspannung', 'Accelerating voltage'), min: 100, max: 300, step: 10, default: 200, unit: 'V', visibleIf: (v) => v.mode === 'faden' },
    { key: 'ih', type: 'number', label: L('Spulenstrom', 'Coil current'), min: 0.5, max: 3, step: 0.1, default: 1.5, unit: 'A', visibleIf: (v) => v.mode === 'faden' },
    { key: 'osaw', type: 'boolean', label: L('Zeitablenkung (Sägezahn) in x-Richtung', 'time base (sawtooth) in x direction'), default: true, visibleIf: (v) => v.mode === 'oszi' },
    { key: 'fr', type: 'number', label: L('Frequenzverhältnis y : x', 'Frequency ratio y : x'), min: 1, max: 4, step: 1, default: 2, visibleIf: (v) => v.mode === 'oszi' },
    { key: 'ph', type: 'number', label: L('Phasenverschiebung', 'Phase shift'), min: 0, max: 180, step: 15, default: 90, unit: '°', visibleIf: (v) => v.mode === 'oszi' && v.osaw === false },
    { key: 'ay', type: 'number', label: L('Amplitude in y', 'Amplitude in y'), min: 0.2, max: 1, step: 0.1, default: 0.8, visibleIf: (v) => v.mode === 'oszi' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'faden'
      ? L(
          'Das Magnetfeld der Spulen zwingt die Elektronen auf einen Kreis. Aus Spannung, Feld und Radius folgt e/m.',
          'The magnetic field of the coils forces the electrons onto a circle. Voltage, field and radius give e/m.',
        )
      : v.mode === 'oszi'
        ? L(
            'Zwei Spannungen lenken den Elektronenstrahl in x und y ab. Mit Zeitablenkung siehst du den Verlauf, mit zwei Sinusspannungen Lissajous-Figuren.',
            'Two voltages deflect the electron beam in x and y. With a time base you see the waveform, with two sine voltages Lissajous figures.',
          )
        : v.mode === 'spektro'
          ? L(
              'Schwere Isotope fliegen im Magnetfeld einen größeren Halbkreis – so trennt das Spektrometer Atome nach ihrer Masse.',
              'Heavier isotopes fly a larger semicircle in the magnetic field – that is how the spectrometer separates atoms by mass.',
            )
          : v.mode === 'spirale'
            ? L(
                'Fliegt ein Elektron schräg zum Magnetfeld, kreist es und läuft gleichzeitig weiter: eine Schraube. So gelangen Teilchen der Sonne zu den Polen.',
                'If an electron flies at an angle to the magnetic field, it circles and moves along at the same time: a helix. That is how particles from the Sun reach the poles.',
              )
            : v.mode === 'ueben'
              ? L('Gib die Zahl oder die Nummer der Antwort ein und drücke „Prüfen“.', 'Enter the number or the number of the answer and press “Check”.')
              : v.mode === 'millikan'
                ? L(
                    'Stell die Spannung so ein, dass das Tröpfchen schwebt. Dann ist die elektrische Kraft so groß wie die Gewichtskraft.',
                    'Set the voltage so that the droplet hovers. Then the electric force equals the weight.',
                  )
                : v.mode === 'zyklotron'
                  ? L(
                      'Bei jedem Spaltdurchgang wird das Proton schneller, die Bahn größer – die Umlaufzeit bleibt gleich.',
                      'At every gap crossing the proton gets faster and the orbit larger – the period stays the same.',
                    )
                  : v.mode === 'hall'
                    ? L(
                        'Das Magnetfeld drückt die Ladungsträger zur Seite. Dort sammeln sie sich und erzeugen die Hall-Spannung.',
                        'The magnetic field pushes the charge carriers sideways, where they pile up and create the Hall voltage.',
                      )
                    : L('Elektronen werden von der Glühkathode zur Anode beschleunigt.', 'Electrons are accelerated from the hot cathode to the anode.'),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'v', label: L('Geschwindigkeit', 'Velocity'), spoiler: true },
    { key: 'y', label: L('Ablenkung', 'Deflection'), spoiler: true },
    { key: 'mil', label: L('Tröpfchen', 'Droplet'), spoiler: true },
    { key: 'cyc', label: L('Zyklotron', 'Cyclotron'), spoiler: true },
    { key: 'hall', label: L('Hall-Spannung', 'Hall voltage'), spoiler: true },
    { key: 'ms', label: L('Auftreffpunkte', 'Impact points'), spoiler: true },
    { key: 'hx', label: L('Schraubenbahn', 'Helix'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'gun', label: L('Elektronenkanone', 'Electron gun'), values: { mode: 'laengs', Ua: 1000 } },
    { id: 'braun', label: L('Ablenkung', 'Deflection'), values: { mode: 'quer', Ua: 1000, Ud: 100 } },
    { id: 'mil', label: L('Millikan', 'Millikan'), values: { mode: 'millikan', n: 3 } },
    { id: 'cyc', label: L('Zyklotron', 'Cyclotron'), values: { mode: 'zyklotron', B: 1, Uz: 20 } },
    { id: 'hall', label: L('Hall-Sonde', 'Hall probe'), values: { mode: 'hall', stoff: 'hl', B: 0.5, I: 1 } },
    { id: 'hochspannung', label: L('Hohe Spannung: fast 10 % der Lichtgeschwindigkeit', 'High voltage: almost 10 % of the speed of light'), values: { mode: 'laengs', Ua: 5000 } },
    { id: 'negativ', label: L('Ablenkung nach unten', 'Deflection downwards'), values: { mode: 'quer', Ua: 2000, Ud: -200 } },
    { id: 'mil5', label: L('Millikan: fünf Elementarladungen', 'Millikan: five elementary charges'), values: { mode: 'millikan', n: 5 } },
    { id: 'kupfer', label: L('Hall-Effekt in Kupfer', 'Hall effect in copper'), values: { mode: 'hall', stoff: 'cu', B: 1, I: 5 } },
    { id: 'chlor', label: L('Chlor-Isotope 35 und 37', 'Chlorine isotopes 35 and 37'), values: { mode: 'spektro', probe: 'chlor', B2: 0.5 } },
    { id: 'c14', label: L('Kohlenstoff 12 und 13', 'Carbon 12 and 13'), values: { mode: 'spektro', probe: 'kohlenstoff', B2: 0.3 } },
    { id: 'uran', label: L('Uran anreichern: 235 und 238', 'Enriching uranium: 235 and 238'), values: { mode: 'spektro', probe: 'uran', B2: 1.5 } },
    { id: 'polar', label: L('Polarlicht: Schraubenbahn', 'Aurora: helical path'), values: { mode: 'spirale', al: 60, B: 1 } },
    { id: 'kreis', label: L('Senkrecht zum Feld: Kreis', 'Perpendicular to the field: circle'), values: { mode: 'spirale', al: 90, B: 1 } },
    { id: 'faden', label: L('Fadenstrahlrohr: 200 V, 1,5 A', 'Fine-beam tube: 200 V, 1.5 A'), values: { mode: 'faden', uf: 200, ih: 1.5 } },
    { id: 'fadenGross', label: L('Zu schwaches Feld: Strahl trifft das Glas', 'Field too weak: beam hits the glass'), values: { mode: 'faden', uf: 300, ih: 0.8 } },
    { id: 'saege', label: L('Oszilloskop: zwei Schwingungen sichtbar', 'Oscilloscope: two oscillations visible'), values: { mode: 'oszi', osaw: true, fr: 2, ay: 0.8 } },
    { id: 'kreis', label: L('Lissajous: Kreis (1 : 1, 90°)', 'Lissajous: circle (1 : 1, 90°)'), values: { mode: 'oszi', osaw: false, fr: 1, ph: 90, ay: 1 } },
    { id: 'acht', label: L('Lissajous: Acht (2 : 1)', 'Lissajous: figure of eight (2 : 1)'), values: { mode: 'oszi', osaw: false, fr: 2, ph: 0, ay: 1 } },
    { id: 'quiz', label: L('Üben: acht Aufgabenarten', 'Practice: eight kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasF: 'Fadenstrahlrohr: Elektronen fliegen im Feld zweier Spulen auf einem leuchtenden Kreis; daneben Spannung, Feld, Radius und e/m',
      canvasO: 'Schirm eines Oszilloskops mit dem Bild des Elektronenstrahls',
      fR: 'Bahnradius r ≈ {r} cm',
      fEm: 'e/m = 2U / (B²r²) ≈ {em} · 10¹¹ C/kg',
      fGlass: 'Der Kreis ist größer als der Glaskolben – Strahl trifft das Glas.',
      fInfo:
        'Die Lorentzkraft wirkt als Zentripetalkraft: e·v·B = m·v²/r. Mit e·U = ½·m·v² folgt e/m = 2U / (B² r²) ≈ 1,76 · 10¹¹ C/kg. Daraus und aus der Elementarladung erhält man die Masse des Elektrons.',
      oSaw: 'Zeitablenkung: x wächst gleichmäßig, dann springt der Strahl zurück',
      oSawInfo: 'So zeigt das Oszilloskop, wie sich die y-Spannung mit der Zeit ändert: Hier sind {n} Schwingungen zu sehen.',
      oLiss: 'Lissajous-Figur: x und y sind beide Sinusspannungen',
      oLissInfo: 'Bei einem Frequenzverhältnis von {n} : 1 hat die Figur oben {n} Bögen. So vergleicht man Frequenzen.',
      oInfo: 'In der Braun’schen Röhre lenken zwei Plattenpaare den Elektronenstrahl ab: das eine waagerecht, das andere senkrecht. Wo der Strahl auf den Schirm trifft, leuchtet er.',
      canvasS: 'Massenspektrometer: Ionen fliegen durch einen Geschwindigkeitsfilter und im Magnetfeld auf Halbkreisen zu einem Detektor; daneben die Häufigkeit der Isotope',
      canvasH: 'Ein Elektron fliegt schräg zu einem Magnetfeld und beschreibt eine Schraubenbahn; daneben die Erde mit Polarlicht',
      canvasQ: 'Übungsaufgabe zu geladenen Teilchen in Feldern mit Rückmeldung und Punktestand',
      sSource: 'Ionenquelle',
      sFilter: 'Geschwindigkeitsfilter',
      sDet: 'Detektor',
      sHit: '{A}: Abstand {d} cm, Anteil {p} %',
      sInfo: 'Nur Ionen mit v = E/B gelangen durch den Filter. Im Magnetfeld gilt r = m·v / (q·B): Die schwereren Isotope fliegen weiter.',
      hVal: 'Radius {r}, Ganghöhe {h}',
      hInfo:
        'Die Kraft wirkt nur auf den Anteil der Geschwindigkeit quer zum Feld. Längs zum Feld fliegt das Teilchen ungestört weiter – so führt das Erdmagnetfeld Teilchen zu den Polen, wo sie Polarlicht erzeugen.',
      hEarth: 'Polarlicht',
      qTitle: 'Aufgabe {n}',
      qYour: 'Deine Antwort: {a}',
      qHow: 'Gib die Nummer der richtigen Antwort ein.',
      qHowNum: 'Gib die Zahl ein (ohne Einheit).',
      qBad: 'Bitte eine Zahl eingeben.',
      qOk: 'Richtig!',
      qNo: 'Leider falsch. Versuch es noch einmal.',
      qSol: 'Lösung',
      qScore: '{k} von {n} richtig, {s} in Folge',
      canvas: 'Geladene Teilchen in Feldern: Elektronenkanone, Elektronenstrahl zwischen Ablenkplatten, Öltröpfchen im Kondensator, Spiralbahn im Zyklotron oder Hall-Plättchen im Magnetfeld',
      vVal: 'v = √(2 e U_B / m) ≈ {v} m/s ({c} % der Lichtgeschwindigkeit)',
      yVal: 'im Kondensator y = U_y · l² / (4 d U_B) ≈ {y} mm, auf dem Schirm ≈ {Y} mm',
      milFloat: 'Es schwebt: q · U / d = m · g. Daraus q = {q} · 10⁻¹⁹ C = {n} · e.',
      milUp: 'Es steigt (elektrische Kraft größer als die Gewichtskraft).',
      milDown: 'Es sinkt (Gewichtskraft größer als die elektrische Kraft).',
      cycVal: 'f = e B / (2π m) ≈ {f} MHz; pro Umlauf +{dE} keV; nach {n} Umläufen r ≈ {r} cm',
      hallVal: 'U_H = B · I / (n · e · d) ≈ {u} (d = {d} mm)',
      cathode: 'Kathode',
      anode: 'Anode',
      screen: 'Schirm',
      ray: 'Elektronenstrahl',
      dee: 'Duant',
      gap: 'Spalt',
      plate: 'Plättchen',
      Bin: 'B zeigt in die Bildebene hinein',
    },
    en: {
      canvasF: 'Fine-beam tube: electrons fly on a glowing circle in the field of two coils; next to it voltage, field, radius and e/m',
      canvasO: 'Screen of an oscilloscope showing the picture of the electron beam',
      fR: 'radius of the path r ≈ {r} cm',
      fEm: 'e/m = 2U / (B²r²) ≈ {em} · 10¹¹ C/kg',
      fGlass: 'The circle is larger than the glass bulb – the beam hits the glass.',
      fInfo:
        'The Lorentz force acts as the centripetal force: e·v·B = m·v²/r. With e·U = ½·m·v² this gives e/m = 2U / (B² r²) ≈ 1.76 · 10¹¹ C/kg. Together with the elementary charge this gives the mass of the electron.',
      oSaw: 'time base: x grows steadily, then the beam jumps back',
      oSawInfo: 'This is how the oscilloscope shows how the y voltage changes with time: here you see {n} oscillations.',
      oLiss: 'Lissajous figure: x and y are both sine voltages',
      oLissInfo: 'With a frequency ratio of {n} : 1 the figure has {n} arcs at the top. This is how frequencies are compared.',
      oInfo: 'In a cathode-ray tube two pairs of plates deflect the electron beam: one horizontally, the other vertically. Where the beam hits the screen, it glows.',
      canvasS: 'Mass spectrometer: ions pass a velocity filter and fly on semicircles in a magnetic field to a detector; next to it the abundance of the isotopes',
      canvasH: 'An electron flies at an angle to a magnetic field and follows a helical path; next to it the Earth with an aurora',
      canvasQ: 'Practice task on charged particles in fields with feedback and score',
      sSource: 'ion source',
      sFilter: 'velocity filter',
      sDet: 'detector',
      sHit: '{A}: distance {d} cm, share {p} %',
      sInfo: 'Only ions with v = E/B pass the filter. In the magnetic field r = m·v / (q·B): the heavier isotopes fly further.',
      hVal: 'radius {r}, pitch {h}',
      hInfo:
        'The force only acts on the part of the velocity across the field. Along the field the particle keeps moving undisturbed – this is how the Earth’s magnetic field guides particles to the poles, where they cause aurorae.',
      hEarth: 'aurora',
      qTitle: 'Task {n}',
      qYour: 'Your answer: {a}',
      qHow: 'Enter the number of the correct answer.',
      qHowNum: 'Enter the number (without unit).',
      qBad: 'Please enter a number.',
      qOk: 'Correct!',
      qNo: 'Not quite. Try again.',
      qSol: 'Solution',
      qScore: '{k} of {n} correct, {s} in a row',
      canvas: 'Charged particles in fields: electron gun, electron beam between deflecting plates, oil droplet in a capacitor, spiral path in a cyclotron or Hall plate in a magnetic field',
      vVal: 'v = √(2 e U_B / m) ≈ {v} m/s ({c} % of the speed of light)',
      yVal: 'inside the plates y = U_y · l² / (4 d U_B) ≈ {y} mm, on the screen ≈ {Y} mm',
      milFloat: 'It hovers: q · U / d = m · g, so q = {q} · 10⁻¹⁹ C = {n} · e.',
      milUp: 'It rises (electric force larger than the weight).',
      milDown: 'It sinks (weight larger than the electric force).',
      cycVal: 'f = e B / (2π m) ≈ {f} MHz; +{dE} keV per turn; after {n} turns r ≈ {r} cm',
      hallVal: 'U_H = B · I / (n · e · d) ≈ {u} (d = {d} mm)',
      cathode: 'cathode',
      anode: 'anode',
      screen: 'screen',
      ray: 'electron beam',
      dee: 'dee',
      gap: 'gap',
      plate: 'plate',
      Bin: 'B points into the page',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    let anim = 0;
    /** Logische Größe der Zeichenfläche (nach dem Hochskalieren). */
    let VW = 0;
    let VH = 0;
    let dropY = 0.5;

    const hallN = () => (p.stoff === 'cu' ? 8.5e28 : 1e22);
    const hallD = () => (p.stoff === 'cu' ? 1e-4 : 1e-3);
    const floatU = () => floatVoltage(DROP_R, RHO, p.n, MD);

    function volt(u: number): string {
      const a = Math.abs(u);
      if (a >= 1) return `${fmt.num(u, 2)} V`;
      if (a >= 1e-3) return `${fmt.num(u * 1e3, 2)} mV`;
      return `${fmt.num(u * 1e6, 2)} µV`;
    }

    /* Übung */
    let task: FieldTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };
    /** Spektrometer: Geschwindigkeit hinter dem Wien-Filter (m/s). */
    const V_ION = 1e5;
    /** Schraubenbahn: Geschwindigkeit des Elektrons (m/s). */
    const V_EL = 1e7;

    /** Länge mit passender Einheit. */
    function len(x: number): string {
      if (x >= 1e-2) return `${fmt.num(x * 100, 1)} cm`;
      if (x >= 1e-3) return `${fmt.num(x * 1000, 2)} mm`;
      return `${fmt.num(x * 1e6, 0)} µm`;
    }

    function updateReadouts(): void {
      for (const k of ['v', 'y', 'mil', 'cyc', 'hall', 'ms', 'hx', 'info']) ctx.readout(k, null);
      if (p.mode === 'spektro') {
        const smp = SAMPLES[p.probe as SampleId];
        ctx.readout('ms', smp.isotopes.map((iso) => `${iso.A}: ${fmt.num(2 * spectrometerRadius(iso.A, V_ION, p.B2) * 100, 1)} cm`).join(', '));
        ctx.readout('info', ctx.t('sInfo'));
        return;
      }
      if (p.mode === 'spirale') {
        const hx = helix(V_EL, p.al, p.B);
        ctx.readout('hx', tr('hVal', { r: len(hx.r), h: len(hx.pitch) }));
        ctx.readout('info', ctx.t('hInfo'));
        return;
      }
      if (p.mode === 'faden') {
        const B = HELMHOLTZ_K * p.ih;
        const rad = fadenRadius(p.uf, B);
        ctx.readout('cyc', tr('fR', { r: fmt.num(rad * 100, 1) }));
        ctx.readout('hx', tr('fEm', { em: fmt.num(specificCharge(p.uf, B, rad) / 1e11, 2) }));
        ctx.readout('info', ctx.t('fInfo'));
        return;
      }
      if (p.mode === 'oszi') {
        ctx.readout('info', ctx.t('oInfo'));
        return;
      }
      if (p.mode === 'ueben') {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.all, s: score.streak }));
        return;
      }
      if (p.mode === 'laengs' || p.mode === 'quer') {
        const v = speedAfter(p.Ua);
        ctx.readout('v', tr('vVal', { v: `${fmt.num(v / 1e7, 2)} · 10⁷`, c: fmt.num((100 * v) / 3e8, 1) }));
        if (p.mode === 'quer') {
          const d = deflection(p.Ud, PD, PL, v);
          const Y = d.yEnd + Math.tan(d.angle) * SCREEN;
          ctx.readout('y', tr('yVal', { y: fmt.num(d.yEnd * 1000, 2), Y: fmt.num(Y * 1000, 1) }));
        }
      } else if (p.mode === 'millikan') {
        const Uf = floatU();
        if (Math.abs(p.Um - Uf) < 2) ctx.readout('mil', tr('milFloat', { q: fmt.num((p.n * E) / 1e-19, 2), n: p.n }));
        else ctx.readout('mil', ctx.t(p.Um > Uf ? 'milUp' : 'milDown'));
      } else if (p.mode === 'zyklotron') {
        const turns = 10;
        const Ek = 2 * turns * p.Uz * 1e3 * E;
        const v = Math.sqrt((2 * Ek) / MP);
        const c = cyclotron(p.B, v);
        ctx.readout('cyc', tr('cycVal', { f: fmt.num(c.f / 1e6, 2), dE: fmt.num(2 * p.Uz, 0), n: turns, r: fmt.num(c.r * 100, 1) }));
      } else {
        ctx.readout('hall', tr('hallVal', { u: volt(hallVoltage(p.B, p.I, hallN(), hallD())), d: fmt.num(hallD() * 1000, 1) }));
      }
    }

    function dots(g: CanvasRenderingContext2D, pts: [number, number][], color: string, speed: number): void {
      // Punkte entlang eines Polygonzugs
      const lens = pts.slice(1).map((q, i) => Math.hypot(q[0] - pts[i]![0], q[1] - pts[i]![1]));
      const total = lens.reduce((s, v) => s + v, 0);
      g.fillStyle = color;
      const n = Math.max(6, Math.floor(total / 28));
      for (let k = 0; k < n; k++) {
        let d = ((k / n) * total + anim * speed) % total;
        let i = 0;
        while (i < lens.length - 1 && d > lens[i]!) {
          d -= lens[i]!;
          i++;
        }
        const f = d / (lens[i] || 1);
        const a = pts[i]!;
        const b = pts[i + 1]!;
        const px = a[0] + (b[0] - a[0]) * f;
        const py = a[1] + (b[1] - a[1]) * f;
        g.fillStyle = withAlpha(color, 0.25);
        g.beginPath();
        g.arc(px, py, 6, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = color;
        g.beginPath();
        g.arc(px, py, 3, 0, Math.PI * 2);
        g.fill();
      }
    }

    /* ---------- Gestaltung: Glas, Metall, Leuchten ---------- */

    /** Evakuierter Glaskolben als Hintergrund eines Versuchs. */
    function glassTube(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number): void {
      const th = ctx.theme;
      const grad = g.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, withAlpha(th.series[5]!, th.dark ? 0.14 : 0.08));
      grad.addColorStop(0.5, withAlpha(th.series[5]!, th.dark ? 0.05 : 0.02));
      grad.addColorStop(1, withAlpha(th.series[5]!, th.dark ? 0.14 : 0.09));
      roundRect(g, x, y, w, h, h / 2);
      g.fillStyle = grad;
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.28);
      g.lineWidth = 1.5;
      g.stroke();
      // Lichtreflex oben
      g.strokeStyle = withAlpha('#ffffff', th.dark ? 0.12 : 0.7);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + h * 0.5, y + h * 0.16);
      g.lineTo(x + w - h * 0.5, y + h * 0.16);
      g.stroke();
    }

    /** Metallplatte mit Verlauf (Farbe zeigt die Ladung). */
    function plate(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, col: string): void {
      const grad = g.createLinearGradient(0, y, 0, y + h);
      grad.addColorStop(0, withAlpha(col, 0.95));
      grad.addColorStop(0.5, withAlpha(col, 0.7));
      grad.addColorStop(1, withAlpha(col, 1));
      roundRect(g, x, y, w, h, Math.min(3, h / 2));
      g.fillStyle = grad;
      g.fill();
    }

    /** Leuchtender Strich (Elektronenstrahl, Leuchtspur). */
    function glow(g: CanvasRenderingContext2D, pts: [number, number][], col: string, width: number): void {
      g.save();
      g.lineCap = 'round';
      g.lineJoin = 'round';
      g.shadowColor = col;
      g.shadowBlur = width * 4;
      g.strokeStyle = withAlpha(col, 0.55);
      g.lineWidth = width;
      g.beginPath();
      pts.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.stroke();
      g.shadowBlur = 0;
      g.strokeStyle = withAlpha('#ffffff', 0.5);
      g.lineWidth = Math.max(1, width * 0.3);
      g.stroke();
      g.restore();
    }

    /** Kugel mit Lichtpunkt (Teilchen, Öltröpfchen). */
    function sphere(g: CanvasRenderingContext2D, x: number, y: number, rad: number, col: string): void {
      const grad = g.createRadialGradient(x - rad * 0.35, y - rad * 0.35, rad * 0.1, x, y, rad);
      grad.addColorStop(0, withAlpha('#ffffff', 0.9));
      grad.addColorStop(0.35, col);
      grad.addColorStop(1, withAlpha(col, 0.85));
      g.beginPath();
      g.arc(x, y, rad, 0, Math.PI * 2);
      g.fillStyle = grad;
      g.fill();
    }

    /** Wert in einer kleinen Marke (Spannungen, Felder). */
    function pill(g: CanvasRenderingContext2D, label: string, x: number, y: number, col: string, align: 'left' | 'center' | 'right' = 'center'): void {
      const th = ctx.theme;
      g.font = `700 12px ${th.font}`;
      const w = g.measureText(label).width + 16;
      const x0 = align === 'left' ? x : align === 'right' ? x - w : x - w / 2;
      roundRect(g, x0, y - 11, w, 22, 11);
      g.fillStyle = th.dark ? '#18202c' : '#ffffff';
      g.fill();
      g.strokeStyle = withAlpha(col, 0.6);
      g.lineWidth = 1.2;
      g.stroke();
      text(g, label, x0 + w / 2, y + 0.5, { font: `700 12px ${th.font}`, color: col });
    }

    function drawGun(r: Rect, withPlates: boolean): void {
      const g = surface.g;
      const th = ctx.theme;
      const cy = r.y + r.h * 0.5;
      const x0 = r.x + 34;
      const xa = r.x + r.w * (withPlates ? 0.2 : 0.4);
      const xEnd = r.x + r.w - 18;
      // Glaskolben (Braunsche Röhre bzw. Strahlrohr)
      const tubeH = withPlates ? r.h * 0.78 : r.h * 0.36;
      glassTube(g, r.x + 10, cy - tubeH / 2, r.w - 20, tubeH);
      // Glühkathode: Heizdraht glüht
      const hot = g.createRadialGradient(x0 + 4, cy, 2, x0 + 4, cy, 26);
      hot.addColorStop(0, withAlpha(th.series[3]!, 0.75));
      hot.addColorStop(1, withAlpha(th.series[3]!, 0));
      g.fillStyle = hot;
      g.beginPath();
      g.arc(x0 + 4, cy, 26, 0, Math.PI * 2);
      g.fill();
      plate(g, x0, cy - 20, 8, 40, th.series[3]!);
      // Anode mit Loch
      plate(g, xa, cy - 34, 7, 28, th.muted);
      plate(g, xa, cy + 6, 7, 28, th.muted);
      // Bei schmaler Bühne liegen Kathode und Anode dicht beieinander: Anode dann über der oberen Platte
      const tight = xa - x0 < 80;
      text(g, ctx.t('cathode'), x0 + 4, cy + 34, { font: `600 11px ${th.font}`, color: th.muted });
      text(g, ctx.t('anode'), xa + 3, tight ? cy - 44 : cy + 46, { font: `600 11px ${th.font}`, color: th.muted });
      pill(g, `U_B = ${fmt.num(p.Ua, 0)} V`, (x0 + xa) / 2, cy - (withPlates ? 54 : 40) - (tight ? 14 : 0), th.series[3]!);
      // Beschleunigungsfeld zwischen Kathode und Anode
      g.strokeStyle = withAlpha(th.series[3]!, 0.35);
      g.lineWidth = 1;
      g.setLineDash([4, 4]);
      for (const dy of [-12, 12]) {
        g.beginPath();
        g.moveTo(xa - 2, cy + dy);
        g.lineTo(x0 + 12, cy + dy);
        g.stroke();
      }
      g.setLineDash([]);
      drawArrowHead(g, x0 + 14, cy - 12, Math.PI, 6, withAlpha(th.series[3]!, 0.6));
      drawArrowHead(g, x0 + 14, cy + 12, Math.PI, 6, withAlpha(th.series[3]!, 0.6));
      const speed = 40 + speedAfter(p.Ua) / 2e5;
      if (!withPlates) {
        const beam: [number, number][] = [
          [x0 + 10, cy],
          [xEnd - 12, cy],
        ];
        glow(g, beam, th.series[0]!, 4);
        dots(g, beam, th.series[0]!, speed);
        text(g, ctx.t('ray'), (xa + xEnd) / 2, cy - 22, { font: `600 12px ${th.font}`, color: th.muted });
        return;
      }
      // Ablenkplatten und Schirm, Weltmaßstab
      const xp0 = xa + 34;
      const sc = (r.w - (xp0 - r.x) - 46) / (PL + SCREEN);
      const xp1 = xp0 + PL * sc;
      const xs = xp0 + (PL + SCREEN) * sc;
      const gap = Math.min(r.h * 0.3, PD * sc);
      const upper = p.Ud >= 0 ? th.series[1]! : th.series[0]!;
      const lower = p.Ud >= 0 ? th.series[0]! : th.series[1]!;
      // elektrisches Feld zwischen den Platten
      g.fillStyle = withAlpha(th.series[3]!, Math.min(0.12, Math.abs(p.Ud) / 3000));
      g.fillRect(xp0, cy - gap / 2, xp1 - xp0, gap);
      plate(g, xp0, cy - gap / 2 - 8, xp1 - xp0, 8, upper);
      plate(g, xp0, cy + gap / 2, xp1 - xp0, 8, lower);
      text(g, p.Ud >= 0 ? '+' : '−', xp0 - 12, cy - gap / 2 - 4, { font: `800 15px ${th.font}`, color: upper });
      text(g, p.Ud >= 0 ? '−' : '+', xp0 - 12, cy + gap / 2 + 4, { font: `800 15px ${th.font}`, color: lower });
      pill(g, `U_y = ${fmt.num(p.Ud, 0)} V`, (xp0 + xp1) / 2, cy + gap / 2 + 26, th.text);
      // Leuchtschirm
      const sTop = cy - tubeH / 2 + 14;
      const sBot = cy + tubeH / 2 - 14;
      plate(g, xs, sTop, 7, sBot - sTop, th.series[2]!);
      text(g, ctx.t('screen'), xs + 3, sTop - 10, { font: `600 11px ${th.font}`, color: th.muted });
      // Bahn: Parabel im Kondensator (nach oben zur Plus-Platte), danach Gerade; Maßstab quer überhöht
      const v = speedAfter(p.Ua);
      const d = deflection(p.Ud, PD, PL, v);
      const yScale = gap / PD;
      const pts: [number, number][] = [
        [x0 + 10, cy],
        [xp0, cy],
      ];
      let hit = false;
      for (let k = 1; k <= 30; k++) {
        const x = (PL * k) / 30;
        const y = d.k * x * x;
        if (Math.abs(y) > PD / 2) {
          hit = true;
          pts.push([xp0 + x * sc, cy - Math.sign(y) * (gap / 2)]);
          break;
        }
        pts.push([xp0 + x * sc, cy - y * yScale]);
      }
      glow(g, hit ? pts : pts, th.series[0]!, 3.5);
      if (!hit) {
        const Y = d.yEnd + Math.tan(d.angle) * SCREEN;
        const yPix = Math.max(sTop + 6, Math.min(sBot - 6, cy - Y * yScale));
        const tail: [number, number][] = [pts[pts.length - 1]!, [xs, yPix]];
        glow(g, tail, th.series[0]!, 3.5);
        pts.push([xs, yPix]);
        // Leuchtfleck auf dem Schirm
        const spot = g.createRadialGradient(xs + 3, yPix, 1, xs + 3, yPix, 18);
        spot.addColorStop(0, withAlpha('#ffffff', 0.95));
        spot.addColorStop(0.3, withAlpha(th.series[2]!, 0.9));
        spot.addColorStop(1, withAlpha(th.series[2]!, 0));
        g.fillStyle = spot;
        g.beginPath();
        g.arc(xs + 3, yPix, 18, 0, Math.PI * 2);
        g.fill();
      }
      dots(g, pts, th.series[0]!, speed);
    }

    function drawMillikan(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cx = r.x + r.w * 0.36;
      const top = r.y + 44;
      const bot = r.y + r.h - 50;
      const w = Math.min(r.w * 0.5, 380);
      // Kondensatorplatten mit Feld
      g.fillStyle = withAlpha(th.series[3]!, Math.min(0.1, p.Um / 6000));
      g.fillRect(cx - w / 2, top, w, bot - top);
      g.strokeStyle = withAlpha(th.series[3]!, 0.3);
      g.lineWidth = 1;
      g.setLineDash([5, 5]);
      for (let k = 1; k < 6; k++) {
        const x = cx - w / 2 + (k * w) / 6;
        g.beginPath();
        g.moveTo(x, top + 2);
        g.lineTo(x, bot - 2);
        g.stroke();
        drawArrowHead(g, x, bot - 4, Math.PI / 2, 6, withAlpha(th.series[3]!, 0.5));
      }
      g.setLineDash([]);
      plate(g, cx - w / 2, top - 10, w, 10, th.series[1]!);
      plate(g, cx - w / 2, bot, w, 10, th.series[0]!);
      text(g, '+', cx - w / 2 - 16, top - 5, { font: `800 18px ${th.font}`, color: th.series[1]! });
      text(g, '−', cx - w / 2 - 16, bot + 5, { font: `800 18px ${th.font}`, color: th.series[0]! });
      pill(g, `U = ${fmt.num(p.Um, 0)} V`, cx, bot + 30, th.text);
      // Beleuchtung und Mikroskop-Blick von rechts
      const y = top + 16 + dropY * (bot - top - 32);
      const lamp = g.createRadialGradient(cx, y, 4, cx, y, 70);
      lamp.addColorStop(0, withAlpha(th.series[3]!, 0.22));
      lamp.addColorStop(1, withAlpha(th.series[3]!, 0));
      g.fillStyle = lamp;
      g.beginPath();
      g.arc(cx, y, 70, 0, Math.PI * 2);
      g.fill();
      sphere(g, cx, y, 11, th.series[3]!);
      text(g, '−'.repeat(Math.min(3, p.n)), cx, y + 1, { font: `800 10px ${th.font}`, color: '#ffffff' });
      // Kräfte als Pfeile
      const Uf = floatU();
      const fg = 46;
      const fe = (p.Um / Uf) * fg;
      const arrow = (x: number, len0: number, color: string, label: string) => {
        const len = Math.sign(len0) * Math.min(Math.abs(len0), (bot - top) * 0.45);
        g.strokeStyle = color;
        g.lineWidth = 3.5;
        g.lineCap = 'round';
        g.beginPath();
        g.moveTo(x, y);
        g.lineTo(x, y + len - Math.sign(len) * 8);
        g.stroke();
        g.lineCap = 'butt';
        drawArrowHead(g, x, y + len, len > 0 ? Math.PI / 2 : -Math.PI / 2, 12, color);
        text(g, label, x + (len > 0 ? 10 : -10), y + len * 0.6, { font: `800 13px ${th.font}`, color, align: len > 0 ? 'left' : 'right' });
      };
      arrow(cx + 18, fg, th.series[1]!, 'F_G');
      if (fe > 1) arrow(cx - 18, -fe, th.series[2]!, 'F_el');
      // Zustand rechts
      const box = { x: cx + w / 2 + 24, y: top, w: r.x + r.w - (cx + w / 2 + 24) - 10, h: 110 };
      if (box.w > 120) {
        drawCard(g, box, th, th.series[3]);
        const fl = Math.abs(p.Um - Uf) < 2;
        const st = fl ? ctx.t('milFloat').split(':')[0]! : ctx.t(p.Um > Uf ? 'milUp' : 'milDown').split('(')[0]!.trim();
        const lines = [
          { t: st, c: fl ? th.series[2]! : th.text, w: 800 },
          { t: ctx.lang === 'de' ? `Ladung: ${p.n} · e` : `charge: ${p.n} · e`, c: th.muted, w: 600 },
          { t: `${ctx.lang === 'de' ? 'Schwebespannung' : 'hover voltage'} ≈ ${fmt.num(Uf, 0)} V`, c: th.muted, w: 600 },
        ];
        lines.forEach((l, k) => {
          g.font = `${l.w} 12px ${th.font}`;
          let t2 = l.t;
          while (g.measureText(t2).width > box.w - 24 && t2.length > 4) t2 = t2.slice(0, -2);
          text(g, t2 === l.t ? t2 : t2 + '…', box.x + 12, box.y + 24 + k * 28, { font: `${l.w} 12px ${th.font}`, color: l.c, align: 'left' });
        });
      }
    }

    function drawCyclotron(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const R = Math.min(r.w, r.h) * 0.42;
      const gapW = 14;
      // Duanten
      // Magnetpol als dunkler Schatten unter den Duanten
      g.fillStyle = withAlpha(th.text, th.dark ? 0.25 : 0.08);
      g.beginPath();
      g.arc(cx + 6, cy + 8, R * 1.08, 0, Math.PI * 2);
      g.fill();
      for (const side of [-1, 1]) {
        const gr = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R);
        gr.addColorStop(0, withAlpha(th.series[4]!, 0.32));
        gr.addColorStop(0.5, withAlpha(th.series[4]!, 0.12));
        gr.addColorStop(1, withAlpha(th.series[4]!, 0.3));
        g.beginPath();
        g.arc(cx + (side * gapW) / 2, cy, R, side < 0 ? Math.PI / 2 : -Math.PI / 2, side < 0 ? (3 * Math.PI) / 2 : Math.PI / 2);
        g.closePath();
        g.fillStyle = gr;
        g.fill();
        g.strokeStyle = withAlpha(th.series[4]!, 0.9);
        g.lineWidth = 2.5;
        g.stroke();
      }
      // Wechselfeld im Spalt
      g.fillStyle = withAlpha(th.series[3]!, 0.15 + 0.12 * Math.sin(anim * 6));
      g.fillRect(cx - gapW / 2, cy - R, gapW, 2 * R);
      // Magnetfeld in die Ebene: zarte Kreuze
      g.strokeStyle = withAlpha(th.text, 0.12);
      g.lineWidth = 1;
      for (let gx2 = -3; gx2 <= 3; gx2++)
        for (let gy2 = -3; gy2 <= 3; gy2++) {
          const x = cx + gx2 * R * 0.27;
          const y = cy + gy2 * R * 0.27;
          if (Math.hypot(x - cx, y - cy) > R * 0.92) continue;
          g.beginPath();
          g.moveTo(x - 3, y - 3);
          g.lineTo(x + 3, y + 3);
          g.moveTo(x + 3, y - 3);
          g.lineTo(x - 3, y + 3);
          g.stroke();
        }
      text(g, ctx.t('dee'), cx - R * 0.6, cy - R * 0.75, { font: `600 12px ${th.font}`, color: th.muted });
      text(g, ctx.t('dee'), cx + R * 0.6, cy - R * 0.75, { font: `600 12px ${th.font}`, color: th.muted });
      text(g, '⊗ B', cx + R * 0.7, cy + R * 0.8, { font: `700 13px ${th.font}`, color: th.text });
      // Spirale: Halbkreise mit wachsendem Radius (r ∝ √(Anzahl der Spaltdurchgänge)), abwechselnd rechts und links
      const turns = 10;
      const r1 = (0.75 * R) / Math.sqrt(2 * turns);
      g.strokeStyle = withAlpha(th.series[1]!, 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      const pts: [number, number][] = [];
      let ya = cy;
      for (let k = 0; k < 2 * turns; k++) {
        const rk = r1 * Math.sqrt(k + 1);
        const right = k % 2 === 0;
        const xs = cx + (right ? gapW / 2 : -gapW / 2);
        const yc = right ? ya - rk : ya + rk;
        for (let i = 0; i <= 24; i++) {
          const t = i / 24;
          const ang = right ? Math.PI / 2 - t * Math.PI : -Math.PI / 2 - t * Math.PI;
          pts.push([xs + Math.cos(ang) * rk, yc + Math.sin(ang) * rk]);
        }
        ya = right ? ya - 2 * rk : ya + 2 * rk;
      }
      pts.forEach(([px, py], i) => (i ? g.lineTo(px, py) : g.moveTo(px, py)));
      g.stroke();
      // Teilchen mit Leuchtspur
      const n = pts.length;
      const idx = Math.floor((anim * 60) % n);
      glow(g, pts.slice(Math.max(0, idx - 30), idx + 1), th.series[1]!, 3);
      sphere(g, pts[idx]![0], pts[idx]![1], 7, th.series[1]!);
      text(g, ctx.t('gap'), cx, cy + R + 14, { font: `600 11px ${th.font}`, color: th.muted });
    }

    function drawHall(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const w = Math.min(r.w * 0.6, 340);
      const h = Math.min(r.h * 0.45, 160);
      const hg = g.createLinearGradient(0, cy - h / 2, 0, cy + h / 2);
      hg.addColorStop(0, withAlpha(th.series[3]!, 0.22));
      hg.addColorStop(1, withAlpha(th.series[3]!, 0.1));
      roundRect(g, cx - w / 2, cy - h / 2, w, h, 6);
      g.fillStyle = hg;
      g.fill();
      g.strokeStyle = withAlpha(th.series[3]!, 0.9);
      g.lineWidth = 2;
      g.stroke();
      // Kontakte für Strom (links/rechts) und Hall-Spannung (oben/unten)
      for (const sx of [-1, 1]) plate(g, cx + (sx * w) / 2 - (sx > 0 ? 0 : 10), cy - h * 0.35, 10, h * 0.7, th.muted);
      plate(g, cx - 14, cy - h / 2 - 8, 28, 8, th.series[0]!);
      plate(g, cx - 14, cy + h / 2, 28, 8, th.series[1]!);
      // B-Feld in die Ebene
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 1.5;
      for (let i = 0; i < 6; i++)
        for (let j = 0; j < 3; j++) {
          const x = cx - w / 2 + ((i + 0.5) * w) / 6;
          const y = cy - h / 2 + ((j + 0.5) * h) / 3;
          g.beginPath();
          g.moveTo(x - 5, y - 5);
          g.lineTo(x + 5, y + 5);
          g.moveTo(x + 5, y - 5);
          g.lineTo(x - 5, y + 5);
          g.stroke();
        }
      text(g, ctx.t('Bin'), cx, cy + h / 2 + 50, { font: `600 11px ${th.font}`, color: th.muted });
      // Elektronen fließen von rechts nach links (Strom nach rechts), werden nach oben abgelenkt (Lorentzkraft)
      const shift = Math.min(1, (p.B * p.I) / 5);
      g.fillStyle = th.series[0]!;
      for (let k = 0; k < 14; k++) {
        const f = (k / 14 + anim * 0.15 * p.I) % 1;
        const x = cx + w / 2 - f * w;
        const y = cy + ((k % 3) - 1) * h * 0.2 - shift * h * 0.25 * Math.min(1, f * 3);
        sphere(g, x, y, 5, th.series[0]!);
      }
      // angesammelte Ladungen
      const nq = Math.round(shift * 8);
      for (let k = 0; k < nq; k++) {
        const x = cx - w / 2 + ((k + 0.5) * w) / 8;
        text(g, '−', x, cy - h / 2 + 10, { font: `800 14px ${th.font}`, color: th.series[0]! });
        text(g, '+', x, cy + h / 2 - 10, { font: `800 14px ${th.font}`, color: th.series[1]! });
      }
      // Stromrichtung und Hall-Spannung
      text(g, `I = ${fmt.num(p.I, 1)} A →`, cx, cy - h / 2 - 16, { font: `700 12px ${th.font}`, color: th.text });
      text(g, `U_H ≈ ${volt(hallVoltage(p.B, p.I, hallN(), hallD()))}`, cx + w / 2, cy + h / 2 + 18, { font: `700 13px ${th.font}`, color: th.series[2]!, align: 'right' });
      text(g, ctx.t('plate'), cx - w / 2, cy + h / 2 + 18, { font: `600 11px ${th.font}`, color: th.muted, align: 'left' });
    }

    /* ---------- Massenspektrometer ---------- */
    function drawSpectro(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = r.w < 540;
      const smp = SAMPLES[p.probe as SampleId];
      const radii = smp.isotopes.map((iso) => spectrometerRadius(iso.A, V_ION, p.B2));
      const maxR = Math.max(...radii);
      const chartW = narrow ? 0 : r.w * 0.33;
      const area: Rect = { x: r.x + 20, y: r.y + 30, w: r.w - chartW - 40, h: r.h - 60 };
      // Detektorlinie oben, Eintritt links
      const yDet = area.y + 40;
      const xIn = area.x + (narrow ? 60 : 120);
      const scale = Math.min((area.x + area.w - xIn - 10) / (2 * maxR * 1.05), (area.y + area.h - yDet - 10) / (maxR * 1.05));
      // Magnetfeldraum (nur so tief wie nötig)
      const yBot = Math.min(area.y + area.h, yDet + maxR * scale + 40);
      g.fillStyle = withAlpha(th.series[0]!, 0.08);
      g.fillRect(xIn, yDet, area.x + area.w - xIn, yBot - yDet);
      for (let x = xIn + 14; x < area.x + area.w; x += 28) {
        for (let y = yDet + 14; y < yBot; y += 28) {
          text(g, '×', x, y, { font: `500 12px ${th.font}`, color: withAlpha(th.muted, 0.6) });
        }
      }
      text(g, `B = ${fmt.num(p.B2, 2)} T`, area.x + area.w - 6, yBot - 10, { font: `700 12px ${th.font}`, color: th.series[0]!, align: 'right' });
      // Quelle und Filter
      roundRect(g, area.x, yDet - 14, 34, 28, 5);
      g.fillStyle = th.muted;
      g.fill();
      // Schmal: über der Quelle (dort steht dann kein „Geschwindigkeitsfilter“), sonst ragte der Text ins Feld
      text(g, ctx.t('sSource'), area.x, narrow ? yDet - 24 : yDet + 26, { font: `600 11px ${th.font}`, color: th.muted, align: 'left' });
      roundRect(g, area.x + 42, yDet - 10, xIn - area.x - 50, 20, 4);
      g.strokeStyle = th.series[3]!;
      g.lineWidth = 2;
      g.stroke();
      if (!narrow) text(g, ctx.t('sFilter'), area.x + 42, yDet - 22, { font: `600 11px ${th.font}`, color: th.series[3]!, align: 'left' });
      // Detektor
      g.strokeStyle = th.text;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(xIn, yDet - 2);
      g.lineTo(area.x + area.w, yDet - 2);
      g.stroke();
      // Beschriftung über der Mitte der kleinsten Bahn: rechts liegen die Auftreffpunkte, links der Filter
      text(g, ctx.t('sDet'), xIn + Math.min(...radii) * scale, yDet - 14, { font: `600 11px ${th.font}`, color: th.text });
      // Bahnen
      const cols = [th.series[0]!, th.series[1]!, th.series[2]!];
      smp.isotopes.forEach((iso, k) => {
        const rr = radii[k]! * scale;
        const cxp = xIn + rr;
        const col = cols[k % cols.length]!;
        g.strokeStyle = withAlpha(col, 0.35 + 0.65 * Math.min(1, iso.share * 3 + 0.2));
        g.lineWidth = 1 + 4 * Math.min(1, iso.share * 2);
        g.beginPath();
        g.arc(cxp, yDet, rr, Math.PI, 0, true);
        g.stroke();
        // Ionen auf der Bahn
        const nDots = 3;
        for (let j = 0; j < nDots; j++) {
          const u = (anim * 0.35 + j / nDots) % 1;
          const a = Math.PI - u * Math.PI;
          g.beginPath();
          g.arc(cxp + rr * Math.cos(a), yDet + rr * Math.sin(a), 3.5, 0, Math.PI * 2);
          g.fillStyle = col;
          g.fill();
        }
        // Auftreffpunkt
        g.beginPath();
        g.arc(xIn + 2 * rr, yDet - 2, 6, 0, Math.PI * 2);
        g.fillStyle = col;
        g.fill();
        text(g, `${iso.A}`, xIn + 2 * rr, yDet - 28 - (k % 2) * 14, { font: `800 13px ${th.font}`, color: col });
      });
      // Häufigkeiten als Balken: rechts daneben, bei schmaler Bühne unter dem Feld
      const chartTop = narrow ? yBot + 24 : r.y + 40;
      if (!narrow || chartTop + 30 + smp.isotopes.length * 46 <= r.y + r.h) {
        const cx0 = narrow ? r.x + 20 : r.x + r.w - chartW + 10;
        const cw = narrow ? r.w - 40 : chartW - 30;
        text(g, smp.name[ctx.lang], cx0, chartTop, { font: `800 15px ${th.font}`, color: th.text, align: 'left' });
        smp.isotopes.forEach((iso, k) => {
          const y = chartTop + 30 + k * 46;
          const col = cols[k % cols.length]!;
          roundRect(g, cx0, y, Math.max(4, cw * iso.share), 18, 4);
          g.fillStyle = col;
          g.fill();
          text(g, tr('sHit', { A: iso.A, d: fmt.num(2 * radii[k]! * 100, 1), p: fmt.num(iso.share * 100, 1) }), cx0, y + 32, { font: `500 11px ${th.font}`, color: th.muted, align: 'left' });
        });
      }
    }

    /* ---------- Schraubenbahn ---------- */
    function drawHelix(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = r.w < 540;
      const hx = helix(V_EL, p.al, p.B);
      const sceneW = narrow ? r.w : r.w * 0.68;
      const cy = r.y + r.h * (narrow ? 0.4 : 0.5);
      const x0 = r.x + 40;
      const x1 = r.x + sceneW - 30;
      // Feldlinien (B nach rechts)
      g.strokeStyle = withAlpha(th.series[0]!, 0.35);
      g.lineWidth = 1;
      for (let k = -2; k <= 2; k++) {
        const y = cy + k * 34;
        g.beginPath();
        g.moveTo(x0 - 20, y);
        g.lineTo(x1 + 10, y);
        g.stroke();
        text(g, '›', x1 + 14, y, { font: `700 16px ${th.font}`, color: withAlpha(th.series[0]!, 0.6) });
      }
      text(g, `B = ${fmt.num(p.B, 1)} T`, x1, cy - 2 * 34 - 16, { font: `700 12px ${th.font}`, color: th.series[0]!, align: 'right' });
      // Darstellung: Radius in Pixeln fest, Ganghöhe im echten Verhältnis zum Radius
      let Rpx = Math.min(60, r.h * 0.18) * (p.al === 0 ? 0 : Math.max(0.15, Math.sin((p.al * Math.PI) / 180)));
      const ratio = hx.r > 0 ? hx.pitch / hx.r : 0;
      const turnsShown = 4;
      const pitchPx = p.al === 0 ? (x1 - x0) / turnsShown : Math.min((x1 - x0) / turnsShown, ratio * (Rpx || 1));
      // Verhältnis Radius : Ganghöhe beibehalten, wenn die Ganghöhe begrenzt wird
      if (ratio > 0 && pitchPx < ratio * Rpx) Rpx = pitchPx / ratio;
      const total = p.al === 90 ? 2 * Math.PI : Math.min(turnsShown * 2 * Math.PI, ((x1 - x0) / Math.max(pitchPx, 1)) * 2 * Math.PI);
      const pos = (ph: number): [number, number, number] => {
        const x = x0 + (pitchPx * ph) / (2 * Math.PI);
        const y = -Rpx * Math.cos(ph);
        const z = Rpx * Math.sin(ph);
        return [x + 0.3 * z, cy + y, z];
      };
      // ganze Bahn blass, Teil bis jetzt kräftig
      const now = prefersReducedMotion() ? total : (anim * 2.5) % (total + 1.5);
      // Segmente: vorne (z > 0) kräftig, hinten blass; noch nicht durchlaufen ganz blass
      for (let ph = 0; ph < total; ph += 0.05) {
        const [xa, ya, za] = pos(ph);
        const [xb, yb] = pos(Math.min(total, ph + 0.05));
        const done = ph <= now;
        const front = za >= 0;
        g.strokeStyle = withAlpha(th.series[3]!, (done ? 1 : 0.25) * (front ? 1 : 0.45));
        g.lineWidth = front ? 2.8 : 1.6;
        g.beginPath();
        g.moveTo(xa, ya);
        g.lineTo(xb, yb);
        g.stroke();
      }
      const [ex, ey] = pos(Math.min(now, total));
      sphere(g, ex, ey, 8, th.series[3]!);
      text(g, '−', ex, ey, { font: `800 11px ${th.font}`, color: '#ffffff' });
      // Werte
      const fs = narrow ? 13 : 15;
      let y = narrow ? r.y + r.h * 0.7 : r.y + r.h - 70;
      drawCard(g, { x: r.x + 4, y: y - fs * 1.4, w: Math.min(sceneW - 8, fs * 30), h: fs * 4.4 }, th, th.series[3]);
      text(g, `α = ${fmt.num(p.al, 0)}°   ${tr('hVal', { r: len(hx.r), h: len(hx.pitch) })}`, r.x + 16, y, { font: `700 ${fs}px ${th.font}`, color: th.text, align: 'left' });
      y += fs * 1.7;
      text(g, `v = 10⁷ m/s`, r.x + 16, y, { font: `500 ${fs - 1}px ${th.font}`, color: th.muted, align: 'left' });
      // Erde mit Feld und Polarlicht
      if (!narrow) {
        const ecx = r.x + sceneW + (r.w - sceneW) / 2;
        const ecy = r.y + r.h * 0.42;
        const R = Math.min((r.w - sceneW) * 0.22, 60);
        g.strokeStyle = withAlpha(th.series[0]!, 0.4);
        g.lineWidth = 1;
        for (const k of [1.4, 1.8, 2.2]) {
          g.beginPath();
          g.ellipse(ecx - R * k * 0.5, ecy, R * k * 0.5, R * k * 0.6, 0, 0, Math.PI * 2);
          g.stroke();
          g.beginPath();
          g.ellipse(ecx + R * k * 0.5, ecy, R * k * 0.5, R * k * 0.6, 0, 0, Math.PI * 2);
          g.stroke();
        }
        const earthImg = ctx.images.get('earth');
        if (earthImg) g.drawImage(scaledSprite(earthImg, 2 * R, 2 * R, surface.dpr), ecx - R, ecy - R, 2 * R, 2 * R);
        else {
          const earth = g.createRadialGradient(ecx - R * 0.35, ecy - R * 0.35, R * 0.1, ecx, ecy, R);
          earth.addColorStop(0, '#8fc4ff');
          earth.addColorStop(0.6, '#2c6fd6');
          earth.addColorStop(1, '#173f86');
          g.beginPath();
          g.arc(ecx, ecy, R, 0, Math.PI * 2);
          g.fillStyle = earth;
          g.fill();
          // Kontinente angedeutet
          g.fillStyle = withAlpha('#3f9a5a', 0.75);
          g.beginPath();
          g.ellipse(ecx - R * 0.25, ecy - R * 0.1, R * 0.28, R * 0.38, 0.4, 0, Math.PI * 2);
          g.ellipse(ecx + R * 0.35, ecy + R * 0.25, R * 0.2, R * 0.26, -0.3, 0, Math.PI * 2);
          g.fill();
        }
        // Polarlicht an den Polen
        for (const s of [-1, 1]) {
          g.beginPath();
          g.ellipse(ecx, ecy + s * R * 0.92, R * 0.45, R * 0.12, 0, 0, Math.PI * 2);
          g.strokeStyle = withAlpha(th.series[2]!, 0.6 + 0.4 * Math.sin(anim * 3));
          g.lineWidth = 4;
          g.stroke();
        }
        text(g, ctx.t('hEarth'), ecx, ecy - R - 16, { font: `700 13px ${th.font}`, color: th.series[2]! });
      }
    }

    /* ---------- Übung ---------- */
    function wrap(g: CanvasRenderingContext2D, str: string, maxW: number): string[] {
      const lines: string[] = [];
      let cur = '';
      for (const w of str.split(' ')) {
        const next = cur ? `${cur} ${w}` : w;
        if (g.measureText(next).width > maxW && cur) {
          lines.push(cur);
          cur = w;
        } else cur = next;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    function drawQuiz(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = VW;
      const H = VH;
      const narrow = W < 600;
      const pad = narrow ? 18 : 36;
      const maxW = W - 2 * pad;
      let y = pad;
      g.textAlign = 'left';
      g.textBaseline = 'top';
      g.font = `700 ${narrow ? 13 : 15}px ${th.font}`;
      g.fillStyle = th.series[0]!;
      g.fillText(tr('qTitle', { n: p.qn }), pad, y);
      y += narrow ? 26 : 32;
      const fs = narrow ? 16 : 20;
      g.font = `600 ${fs}px ${th.font}`;
      g.fillStyle = th.text;
      for (const line of wrap(g, task.text[ctx.lang], maxW)) {
        g.fillText(line, pad, y);
        y += fs * 1.35;
      }
      y += 8;
      if (task.choices) {
        g.font = `600 ${narrow ? 14 : 16}px ${th.font}`;
        task.choices.forEach((c, i) => {
          g.fillStyle = p.qa.trim() === String(i + 1) ? th.series[0]! : th.text;
          g.fillText(`${i + 1}  ${c[ctx.lang]}`, pad + 12, y);
          y += narrow ? 22 : 26;
        });
        y += 6;
      }
      g.font = `500 ${narrow ? 13 : 15}px ${th.font}`;
      g.fillStyle = th.muted;
      const ans = p.qa.trim();
      g.fillText(ans ? tr('qYour', { a: ans }) : ctx.t(task.choices ? 'qHow' : 'qHowNum'), pad, y);
      y += 28;
      if (badInput) {
        g.fillStyle = th.series[3]!;
        g.fillText(ctx.t('qBad'), pad, y);
        y += 26;
      }
      if (verdict !== null) {
        g.font = `800 ${narrow ? 20 : 26}px ${th.font}`;
        g.fillStyle = verdict ? th.series[2]! : th.series[3]!;
        for (const line of wrap(g, ctx.t(verdict ? 'qOk' : 'qNo'), maxW)) {
          g.fillText(line, pad, y);
          y += narrow ? 26 : 34;
        }
        y += 4;
        if (verdict || tries >= 2) {
          g.font = `500 ${narrow ? 13 : 15}px ${th.font}`;
          g.fillStyle = th.text;
          for (const line of wrap(g, `${ctx.t('qSol')}: ${task.solution[ctx.lang]}`, maxW)) {
            g.fillText(line, pad, y);
            y += (narrow ? 13 : 15) * 1.4;
          }
        }
      }
      const cnt = Math.min(10, score.all);
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(W / 2 - 90 + i * 20, H - 22, 6, 0, Math.PI * 2);
        g.fillStyle = i < cnt ? (i < score.right ? th.series[2]! : th.series[3]!) : withAlpha(th.muted, 0.25);
        g.fill();
      }
    }

    function runCheck(): void {
      const res = checkTask(task, p.qa);
      if (res === null) {
        badInput = true;
        return;
      }
      badInput = false;
      verdict = res;
      tries += 1;
      if (tries === 1) score = { right: score.right + (res ? 1 : 0), all: score.all + 1, streak: res ? score.streak + 1 : 0 };
    }

    /* ---------- Fadenstrahlrohr ---------- */
    function drawFaden(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const wide = r.w >= 540;
      const scene: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.58, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.62 };
      const B = HELMHOLTZ_K * p.ih;
      const rad = fadenRadius(p.uf, B);
      const TUBE = 0.075;
      const cx = scene.x + scene.w / 2;
      const cy = scene.y + scene.h / 2;
      const R = Math.min(scene.w, scene.h) * 0.42;
      const pxPerM = R / TUBE;
      // Spulen
      // Fuß
      g.fillStyle = withAlpha(th.text, 0.18);
      roundRect(g, cx - R * 0.5, cy + R * 1.08, R, R * 0.12, 6);
      g.fill();
      g.fillRect(cx - R * 0.08, cy + R * 0.9, R * 0.16, R * 0.2);
      // hintere Hälfte der Helmholtz-Spulen (Kupfer)
      const copper = '#b8682a';
      const coil = (dx: number, front: boolean) => {
        g.strokeStyle = withAlpha(copper, front ? 0.95 : 0.45);
        g.lineWidth = R * 0.07;
        g.beginPath();
        g.ellipse(cx + dx * R, cy, R * 0.12, R * 1.08, 0, front ? -Math.PI / 2 : Math.PI / 2, front ? Math.PI / 2 : (3 * Math.PI) / 2);
        g.stroke();
      };
      coil(-0.18, false);
      coil(0.18, false);
      // Glaskolben mit Glanz, schwaches Gasleuchten
      const bulb = g.createRadialGradient(cx - R * 0.3, cy - R * 0.35, R * 0.1, cx, cy, R);
      bulb.addColorStop(0, withAlpha('#ffffff', th.dark ? 0.12 : 0.6));
      bulb.addColorStop(0.6, withAlpha(th.series[5]!, th.dark ? 0.08 : 0.05));
      bulb.addColorStop(1, withAlpha(th.series[5]!, th.dark ? 0.18 : 0.12));
      g.beginPath();
      g.arc(cx, cy, R, 0, Math.PI * 2);
      g.fillStyle = bulb;
      g.fill();
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 1.5;
      g.stroke();
      // Elektronenkanone unten, Strahl startet nach rechts, Kreis darüber
      const gx = cx;
      const gy = cy + R * 0.85;
      plate(g, gx - 24, gy - 5, 24, 10, th.muted);
      const rp = rad * pxPerM;
      const ccy = gy - rp;
      g.save();
      g.beginPath();
      g.arc(cx, cy, R - 2, 0, Math.PI * 2);
      g.clip();
      const ring: [number, number][] = [];
      for (let k = 0; k <= 80; k++) {
        const a0 = Math.PI / 2 - (k / 80) * 2 * Math.PI;
        ring.push([gx + rp * Math.cos(a0), ccy + rp * Math.sin(a0)]);
      }
      glow(g, ring, '#4fd1a0', 4);
      // Elektron, das umläuft
      const a = Math.PI / 2 - ((anim * 1.2) % 1) * 2 * Math.PI;
      g.beginPath();
      g.arc(gx + rp * Math.cos(a), ccy + rp * Math.sin(a), 4, 0, Math.PI * 2);
      g.fillStyle = th.series[2]!;
      g.fill();
      g.restore();
      // vordere Hälfte der Spulen über dem Kolben
      coil(-0.18, true);
      coil(0.18, true);
      // Maßstab: Durchmesser
      g.strokeStyle = th.text;
      g.lineWidth = 1;
      g.setLineDash([4, 3]);
      g.beginPath();
      g.moveTo(gx, gy);
      g.lineTo(gx, gy - 2 * rp);
      g.stroke();
      g.setLineDash([]);
      text(g, `2r = ${fmt.num(rad * 200, 1)} cm`, gx + 8, gy - rp, { font: `700 12px ${th.font}`, color: th.text, align: 'left' });
      const hitsGlass = 2 * rad > 2 * TUBE * 0.92;
      // Werte
      const panel: Rect = wide ? { x: scene.w + 32, y: 52, w: r.w - scene.w - 64, h: r.h - 80 } : { x: 28, y: scene.h + 26, w: r.w - 56, h: r.h - scene.h - 20 };
      drawCard(g, { x: panel.x - 14, y: panel.y - 22, w: panel.w + 28, h: Math.min(panel.h, 120) }, th, th.series[2]);
      let y = panel.y;
      const line = (str: string, col: string, weight = 600) => {
        g.font = `${weight} 13px ${th.font}`;
        for (const part of wrap(g, str, panel.w)) {
          text(g, part, panel.x, y, { font: `${weight} 13px ${th.font}`, color: col, align: 'left' });
          y += 18;
        }
        y += 2;
      };
      line(`U = ${fmt.num(p.uf, 0)} V, I = ${fmt.num(p.ih, 1)} A → B = ${fmt.num(B * 1000, 2)} mT`, th.text, 700);
      line(tr('fR', { r: fmt.num(rad * 100, 1) }), th.series[2]!, 700);
      if (hitsGlass) line(ctx.t('fGlass'), th.series[3]!, 700);
      else if (!ctx.hidden) line(tr('fEm', { em: fmt.num(specificCharge(p.uf, B, rad) / 1e11, 2) }), th.series[0]!, 700);
    }

    /* ---------- Oszilloskop ---------- */
    let tOsc = 0;
    /** Gehäuse ohne Bedienfeld, einmal in Originalpixeln zusammengesetzt (sonst bleibt zwischen den Teilen eine helle Fuge). */
    let scopeCache: { src: CanvasImageSource; canvas: HTMLCanvasElement } | null = null;
    function scopeBody(img: CanvasImageSource): HTMLCanvasElement {
      if (scopeCache?.src === img) return scopeCache.canvas;
      const { canvas, g } = offscreenCanvas(509, 382, 1);
      g.drawImage(img, 17, 50, 491, 382, 0, 0, 491, 382);
      g.drawImage(img, 732, 50, 18, 382, 491, 0, 18, 382);
      scopeCache = { src: img, canvas };
      return canvas;
    }
    function drawOszi(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const wide = r.w >= 540;
      const size = Math.min(wide ? r.w * 0.55 : r.w - 32, r.h - (wide ? 60 : 160));
      const sx = wide ? r.x + 30 : r.x + (r.w - size) / 2;
      const sy = r.y + 30;
      // Bildschirmfläche (gezeichnet) und rechter Rand des Geräts
      let S: Rect = { x: sx, y: sy, w: size, h: size };
      let right = sx + size + 14;
      let bottom = sy + size + 14;
      const scopeImg = ctx.images.get('scope');
      if (scopeImg) {
        // Foto 768×512 (wie in „Schall“): Gehäuse x 17–508 ohne Bedienfeld plus rechter Rand x 732–750,
        // y 50–432 ohne Füße; Bildschirm x 48–500, y 96–368. Der gezeichnete Schirm liegt genau im Schirmfeld.
        const ow = Math.min(wide ? r.w * 0.55 + 28 : r.w - 32, ((r.h - (wide ? 32 : 132)) * 509) / 382);
        const oh = (ow * 382) / 509;
        const O: Rect = { x: wide ? r.x + 16 : r.x + (r.w - ow) / 2, y: r.y + 16, w: ow, h: oh };
        const kx = O.w / 509;
        const ky = O.h / 382;
        g.save();
        softShadow(g, th.dark, 10, 3);
        g.drawImage(scaledSprite(scopeBody(scopeImg), O.w, O.h, surface.dpr), O.x, O.y, O.w, O.h);
        g.restore();
        S = { x: O.x + 31 * kx, y: O.y + 46 * ky, w: 452 * kx, h: 272 * ky };
        right = O.x + O.w;
        bottom = O.y + O.h;
      } else {
        roundRect(g, sx - 14, sy - 14, size + 28, size + 28, 16);
        g.fillStyle = th.dark ? '#2a3240' : '#3a4250';
        g.fill();
      }
      roundRect(g, S.x - 4, S.y - 4, S.w + 8, S.h + 8, 10);
      const scr = g.createRadialGradient(S.x + S.w / 2, S.y + S.h / 2, Math.min(S.w, S.h) * 0.1, S.x + S.w / 2, S.y + S.h / 2, Math.max(S.w, S.h) * 0.75);
      scr.addColorStop(0, '#0f2a22');
      scr.addColorStop(1, '#071510');
      g.fillStyle = scr;
      g.fill();
      // Raster mit quadratischen Kästchen (8 senkrecht), von der Mitte aus
      g.strokeStyle = 'rgba(93,255,176,0.18)';
      g.lineWidth = 1;
      const cell = S.h / 8;
      const nx = Math.floor(S.w / 2 / cell + 1e-6);
      g.beginPath();
      for (let k = -nx; k <= nx; k++) {
        const x = S.x + S.w / 2 + k * cell;
        if (x <= S.x + 1 || x >= S.x + S.w - 1) continue;
        g.moveTo(x, S.y);
        g.lineTo(x, S.y + S.h);
      }
      for (let k = 1; k < 8; k++) {
        g.moveTo(S.x, S.y + k * cell);
        g.lineTo(S.x + S.w, S.y + k * cell);
      }
      g.stroke();
      // Zeitablenkung über die ganze Breite; Lissajous-Figuren in einem Quadrat in der Mitte (gleiche Empfindlichkeit für x und y)
      const fw = p.osaw ? S.w : Math.min(S.w, S.h);
      const fx = S.x + (S.w - fw) / 2;
      const P = (t: number): [number, number] => {
        const [x, y] = screenSpot(t, p.osaw, p.fr, p.ph, p.ay);
        return [fx + ((x + 1) / 2) * fw * 0.94 + fw * 0.03, S.y + ((1 - y) / 2) * S.h * 0.94 + S.h * 0.03];
      };
      // Nachleuchten: die letzte Periode der x-Ablenkung
      const N = 240;
      for (let k = 0; k < N; k++) {
        const t0 = tOsc - (k / N) * (p.osaw ? 1 : Math.max(1, p.fr));
        const t1 = tOsc - ((k + 1) / N) * (p.osaw ? 1 : Math.max(1, p.fr));
        const [x0, y0] = P(t0);
        const [x1, y1] = P(t1);
        if (p.osaw && Math.abs(x1 - x0) > fw * 0.5) continue;
        g.strokeStyle = withAlpha('#5dffb0', 0.95 * (1 - k / N));
        g.shadowColor = '#5dffb0';
        g.shadowBlur = k < 20 ? 8 : 0;
        g.lineWidth = 2.4;
        g.beginPath();
        g.moveTo(x0, y0);
        g.lineTo(x1, y1);
        g.stroke();
      }
      g.shadowBlur = 0;
      const [cx, cy] = P(tOsc);
      const spot = g.createRadialGradient(cx, cy, 0, cx, cy, 10);
      spot.addColorStop(0, '#ffffff');
      spot.addColorStop(0.4, '#5dffb0');
      spot.addColorStop(1, 'rgba(93,255,176,0)');
      g.fillStyle = spot;
      g.beginPath();
      g.arc(cx, cy, 10, 0, Math.PI * 2);
      g.fill();
      const panel: Rect = wide ? { x: right + 38, y: 52, w: r.x + r.w - right - 66, h: r.h - 80 } : { x: 28, y: bottom + 22, w: r.w - 56, h: r.y + r.h - bottom - 46 };
      const head = ctx.t(p.osaw ? 'oSaw' : 'oLiss');
      const info = p.osaw ? tr('oSawInfo', { n: p.fr }) : tr('oLissInfo', { n: p.fr });
      // Kartenhöhe nach der Zahl der Zeilen (der Text darf nicht aus der Karte laufen)
      g.font = `700 13px ${th.font}`;
      const nHead = wrap(g, head, panel.w).length;
      g.font = `500 13px ${th.font}`;
      const nInfo = wrap(g, info, panel.w).length;
      const cardH = Math.max(Math.min(panel.h, 150), (nHead + nInfo) * 18 + 8 + 30);
      drawCard(g, { x: panel.x - 14, y: panel.y - 22, w: panel.w + 28, h: cardH }, th, th.series[2]);
      let y = panel.y;
      const line = (str: string, col: string, weight = 600) => {
        g.font = `${weight} 13px ${th.font}`;
        for (const part of wrap(g, str, panel.w)) {
          text(g, part, panel.x, y, { font: `${weight} 13px ${th.font}`, color: col, align: 'left' });
          y += 18;
        }
        y += 4;
      };
      line(head, th.text, 700);
      line(info, th.muted, 500);
    }

    const canvasKey = () => ({ faden: 'canvasF', oszi: 'canvasO', spektro: 'canvasS', spirale: 'canvasH', ueben: 'canvasQ' })[p.mode as string] ?? 'canvas';

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || changed.has('qn')) {
          task = makeTask(p.qn);
          verdict = null;
          tries = 0;
          badInput = false;
        }
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(canvasKey()));
        updateReadouts();
      },
      action(id) {
        if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        if (p.mode === 'oszi') tOsc += Math.min(dt, 0.05) * 0.5;
        anim += dt;
        if (p.mode === 'millikan') {
          const Uf = floatU();
          const vel = Math.max(-0.4, Math.min(0.4, ((Uf - p.Um) / Uf) * 0.4));
          dropY = Math.max(0, Math.min(1, dropY + vel * dt));
        }
        updateReadouts();
      },
      resetTime() {
        anim = 0;
        dropY = 0.5;
      },
      render() {
        const g0 = surface.begin();
        // Szene wächst mit der Zeichenfläche: Schrift, Linien und Geräte gleichmäßig größer
        const k = Math.max(1, Math.min(1.6, Math.min(surface.width / 640, surface.height / 380)));
        VW = surface.width / k;
        VH = surface.height / k;
        g0.save();
        g0.scale(k, k);
        const full: Rect = { x: 0, y: 0, w: VW, h: VH };
        if (p.mode === 'laengs') drawGun(full, false);
        else if (p.mode === 'quer') drawGun(full, true);
        else if (p.mode === 'millikan') drawMillikan(full);
        else if (p.mode === 'zyklotron') drawCyclotron(full);
        else if (p.mode === 'spektro') drawSpectro(full);
        else if (p.mode === 'spirale') drawHelix(full);
        else if (p.mode === 'ueben') drawQuiz();
        else if (p.mode === 'faden') drawFaden(full);
        else if (p.mode === 'oszi') drawOszi(full);
        else drawHall(full);
        g0.restore();
      },
      destroy: () => surface.destroy(),
    };
  },
});
