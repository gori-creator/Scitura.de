import { defineSimulation, drawCard, drawImageFit, drawPersonPhoto, offscreenCanvas, prefersReducedMotion, roundRect, roundRectPath, scaledSprite, Surface, subText, text, withAlpha, type Rect } from '../../../sim-core';
import {
  BREAKER,
  bodyCurrent,
  holdForce,
  layerThickness,
  platedMass,
  type Metal,
  checkTask,
  contactVoltage,
  cost,
  current,
  danger,
  faultOutcome,
  fuseBlows,
  HOME_POWER,
  householdCurrent,
  makeTask,
  power,
  RCD_LIMIT,
  type Contact,
  type CurrentTask,
  type Danger,
  type Device,
  type HomeDevice,
} from './model';

const L = (de: string, en: string) => ({ de, en });

const SOURCES: Record<string, number> = { bat: 1.5, block: 9, auto: 12, trafo: 24, netz: 230, stark: 400 };

function hash(i: number): number {
  const v = Math.sin(i * 78.233 + 1.7) * 43758.5453;
  return v - Math.floor(v);
}

/**
 * Wirkungen des elektrischen Stroms: Licht, Wärme, Magnetismus und Chemie,
 * Schmelzsicherung und Kurzschluss, Gefahren für den Menschen und FI-Schalter,
 * Haushalt (Mehrfachsteckdose, 16-A-Sicherung, Kosten), Schutzleiter bei einem
 * defekten Gerät, Vogel auf der Leitung und eine Übung.
 */
export default defineSimulation({
  id: 'stromwirkungen',
  images: {
    bulb: 'gluehlampe.webp',
    strip: 'steckdosenleiste.webp',
    sparrow: 'spatz.webp',
    // Runde 15: Weißstorch (hängender Flügel berührt L2) und Drachen an der Leitung; ohne Fotos gezeichnet
    stork: 'storch.webp',
    kite: 'drachen.webp',
    lineSky: 'himmel-leitung.webp',
    scrapyard: 'schrottplatz.webp',
    utilityRoom: 'waschkueche.webp',
    // Geräte an der Mehrfachsteckdose (Haushalt); ohne Bilder bleiben die Kästchen
    kettle: 'wasserkocher.webp',
    dryer: 'foehn.webp',
    toaster: 'toaster.webp',
    heater: 'heizluefter.webp',
    charger: 'ladegeraet.webp',
    // LED-Lampe an der Mehrfachsteckdose (die Glühlampe bleibt bei den Wirkungen des Stroms)
    led: 'led-lampe.webp',
    // Personen (Runde 10): greift mit ausgestrecktem Arm bzw. steht; ohne Fotos die gezeichnete Figur
    grip: 'person-greift.webp',
    stand: 'person-steht.webp',
    // Runde 11: Fotos statt gezeichneter Gegenstände; ohne Bilder bleibt die Zeichnung
    crane: 'kran.webp',
    liftMagnet: 'lasthebemagnet.webp',
    washer: 'waschmaschine.webp',
    key: 'schluessel.webp',
    copper: 'kupferblech.webp',
    beaker: 'becherglas.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'wirkungen' || v.mode === 'gefahr' || v.mode === 'galvanik',
  layout: { aspect: 1.7, aspectNarrow: 1 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'wirkungen', label: L('Wirkungen des Stroms', 'Effects of current') },
        { value: 'gefahr', label: L('Gefahr für den Menschen', 'Danger to people') },
        { value: 'haushalt', label: L('Haushalt: Mehrfachsteckdose und Sicherung', 'Home: power strip and breaker') },
        { value: 'schutz', label: L('Schutzleiter und FI-Schalter', 'Protective earth and RCD') },
        { value: 'vogel', label: L('Warum dem Vogel auf der Leitung nichts passiert', 'Why the bird on the wire is safe') },
        { value: 'galvanik', label: L('Verkupfern: chemische Wirkung', 'Copper plating: chemical effect') },
        { value: 'kran', label: L('Schrottkran: Elektromagnet', 'Scrap crane: electromagnet') },
        { value: 'ueben', label: L('Üben: Aufgaben zum Strom', 'Practice: tasks on current') },
      ],
      default: 'wirkungen',
      display: 'menu',
    },
    {
      key: 'geraet',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'lampe', label: L('Glühlampe', 'light bulb') },
        { value: 'heiz', label: L('Heizdraht', 'heating wire') },
        { value: 'spule', label: L('Spule mit Eisenkern', 'coil with iron core') },
        { value: 'wasser', label: L('Salzwasser', 'salt water') },
      ],
      default: 'lampe',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'wirkungen',
    },
    { key: 'U', type: 'number', label: L('Spannung', 'Voltage'), min: 0, max: 12, step: 0.5, default: 6, unit: 'V', visibleIf: (v) => v.mode === 'wirkungen' },
    {
      key: 'sich',
      type: 'choice',
      label: L('Sicherung', 'Fuse'),
      options: [
        { value: '1', label: L('1 A', '1 A') },
        { value: '2', label: L('2 A', '2 A') },
        { value: '5', label: L('5 A', '5 A') },
      ],
      default: '2',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'wirkungen',
    },
    { key: 'kurz', type: 'boolean', label: L('Kurzschluss', 'Short circuit'), default: false, visibleIf: (v) => v.mode === 'wirkungen' },
    {
      key: 'quelle',
      type: 'choice',
      label: L('Spannungsquelle', 'Voltage source'),
      options: [
        { value: 'bat', label: L('Batterie 1,5 V', 'battery 1.5 V') },
        { value: 'block', label: L('9-V-Block', '9 V battery') },
        { value: 'auto', label: L('Autobatterie 12 V', 'car battery 12 V') },
        { value: 'trafo', label: L('Spielzeugtrafo 24 V', 'toy transformer 24 V') },
        { value: 'netz', label: L('Steckdose 230 V', 'mains socket 230 V') },
        { value: 'stark', label: L('Starkstrom 400 V', 'three-phase 400 V') },
      ],
      default: 'netz',
      display: 'menu',
      visibleIf: (v) => v.mode === 'gefahr',
    },
    { key: 'nass', type: 'boolean', label: L('nasse Haut', 'wet skin'), default: false, visibleIf: (v) => v.mode === 'gefahr' },
    { key: 'fi', type: 'boolean', label: L('FI-Schutzschalter', 'residual-current device (RCD)'), default: false, visibleIf: (v) => v.mode === 'gefahr' || v.mode === 'schutz' },
    { key: 'kocher', type: 'boolean', label: L('Wasserkocher 2000 W', 'Kettle 2000 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'foehn', type: 'boolean', label: L('Föhn 1800 W', 'Hair dryer 1800 W'), default: false, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'toaster', type: 'boolean', label: L('Toaster 900 W', 'Toaster 900 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'heizer', type: 'boolean', label: L('Heizlüfter 2000 W', 'Fan heater 2000 W'), default: false, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'lampe', type: 'boolean', label: L('LED-Lampe 10 W', 'LED lamp 10 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'laden', type: 'boolean', label: L('Ladegerät 20 W', 'Charger 20 W'), default: true, visibleIf: (v) => v.mode === 'haushalt' },
    { key: 'pe', type: 'boolean', label: L('Schutzleiter angeschlossen', 'Protective earth connected'), default: true, visibleIf: (v) => v.mode === 'schutz' },
    { key: 'fehl', type: 'boolean', label: L('Defekt: Draht berührt das Gehäuse', 'Fault: wire touches the casing'), default: true, visibleIf: (v) => v.mode === 'schutz' },
    {
      key: 'kon',
      type: 'choice',
      label: L('Berührung', 'Contact'),
      options: [
        { value: 'eins', label: L('Vogel auf einem Seil', 'bird on one wire') },
        { value: 'zwei', label: L('großer Vogel berührt zwei Seile', 'big bird touches two wires') },
        { value: 'boden', label: L('Drachenschnur: Seil und Erde', 'kite string: wire and earth') },
      ],
      default: 'eins',
      visibleIf: (v) => v.mode === 'vogel',
    },
    {
      key: 'gmet',
      type: 'choice',
      label: L('Metall', 'Metal'),
      options: [
        { value: 'cu', label: L('Kupfer', 'copper') },
        { value: 'ag', label: L('Silber', 'silver') },
        { value: 'ni', label: L('Nickel', 'nickel') },
      ],
      default: 'cu',
      visibleIf: (v) => v.mode === 'galvanik',
    },
    { key: 'gi', type: 'number', label: L('Stromstärke I', 'Current I'), unit: 'A', min: 0.1, max: 3, step: 0.1, default: 1, visibleIf: (v) => v.mode === 'galvanik' },
    { key: 'gt', type: 'number', label: L('Zeit t', 'Time t'), unit: 'min', min: 5, max: 180, step: 5, default: 30, visibleIf: (v) => v.mode === 'galvanik' },
    { key: 'kn', type: 'number', label: L('Windungen N', 'Turns N'), min: 100, max: 1000, step: 50, default: 500, visibleIf: (v) => v.mode === 'kran' },
    { key: 'ki', type: 'number', label: L('Stromstärke I', 'Current I'), unit: 'A', min: 0, max: 5, step: 0.1, default: 3, visibleIf: (v) => v.mode === 'kran' },
    { key: 'kl', type: 'number', label: L('Schrott', 'Scrap'), unit: 'kg', min: 100, max: 1200, step: 50, default: 600, visibleIf: (v) => v.mode === 'kran' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'haushalt'
      ? L(
          'Schalte Geräte ein. Ihre Ströme addieren sich – über 16 A schaltet die Sicherung den Stromkreis ab.',
          'Switch devices on. Their currents add up – above 16 A the breaker switches the circuit off.',
        )
      : v.mode === 'schutz'
        ? L(
            'Ein Draht berührt innen das Metallgehäuse. Was passiert mit und ohne Schutzleiter, mit und ohne FI-Schalter?',
            'A wire touches the metal casing inside. What happens with and without protective earth, with and without an RCD?',
          )
        : v.mode === 'vogel'
          ? L('Gefährlich ist nicht die hohe Spannung allein, sondern ein Spannungsunterschied am Körper.', 'What is dangerous is not the high voltage alone but a voltage difference across the body.')
          : v.mode === 'galvanik'
            ? L(
                'Strom zerlegt die Salzlösung: Am Minuspol scheidet sich Metall ab. Je mehr Strom und je länger, desto dicker die Schicht.',
                'Current splits the salt solution: metal is deposited at the negative pole. The more current and the longer, the thicker the layer.',
              )
            : v.mode === 'kran'
              ? L(
                  'Mehr Windungen und mehr Strom machen den Magneten stärker. Schaltest du den Strom ab, fällt der Schrott herunter.',
                  'More turns and more current make the magnet stronger. Switch the current off and the scrap drops.',
                )
              : v.mode === 'ueben'
                ? L('Gib die Nummer der richtigen Antwort oder die Zahl ein und drücke „Prüfen“.', 'Enter the number of the correct answer or the value and press “Check”.')
                : v.mode === 'gefahr'
                  ? L(
                      'Wie viel Strom durch den Körper fließt, hängt von der Spannung und von der Haut ab. Schon wenige Milliampere sind gefährlich.',
                      'How much current flows through the body depends on the voltage and on the skin. Just a few milliamperes are dangerous.',
                    )
                  : L(
                      'Drücke Start, wähle ein Gerät und erhöhe die Spannung. Was passiert bei einem Kurzschluss?',
                      'Press play, choose a device and raise the voltage. What happens in a short circuit?',
                    ),
  actions: [
    { id: 'touch', label: L('Gehäuse berühren', 'Touch the casing'), primary: true, visibleIf: (v) => v.mode === 'schutz' },
    { id: 'reset', label: L('Wieder einschalten', 'Switch back on'), visibleIf: (v) => v.mode === 'schutz' || v.mode === 'haushalt' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'info', label: L('Erklärung', 'Explanation') },
    { key: 'I', label: L('Stromstärke', 'Current') },
    { key: 'P', label: L('Leistung im Gerät', 'Power in the device') },
    { key: 'fuse', label: L('Sicherung', 'Fuse'), spoiler: true },
    { key: 'Ib', label: L('Strom durch den Körper', 'Current through the body') },
    { key: 'eff', label: L('Wirkung', 'Effect'), spoiler: true },
    { key: 'fiS', label: L('FI-Schalter', 'RCD') },
  ],
  presets: [
    { id: 'lampe', label: L('Glühlampe 6 V', 'Light bulb 6 V'), values: { mode: 'wirkungen', geraet: 'lampe', U: 6, sich: '2', kurz: false } },
    { id: 'heiz', label: L('Heizdraht 12 V', 'Heating wire 12 V'), values: { mode: 'wirkungen', geraet: 'heiz', U: 12, sich: '5', kurz: false } },
    { id: 'kurz', label: L('Kurzschluss', 'Short circuit'), values: { mode: 'wirkungen', geraet: 'lampe', U: 6, sich: '2', kurz: true } },
    { id: 'netz', label: L('Steckdose, nasse Hände', 'Socket, wet hands'), values: { mode: 'gefahr', quelle: 'netz', nass: true, fi: false } },
    { id: 'fi', label: L('Steckdose mit FI-Schalter', 'Socket with RCD'), values: { mode: 'gefahr', quelle: 'netz', nass: true, fi: true } },
    { id: 'spule', label: L('Elektromagnet hebt Klammern', 'Electromagnet lifts clips'), values: { mode: 'wirkungen', geraet: 'spule', U: 9, sich: '5', kurz: false } },
    { id: 'wasser', label: L('Strom durch Salzwasser', 'Current through salt water'), values: { mode: 'wirkungen', geraet: 'wasser', U: 12, sich: '2', kurz: false } },
    {
      id: 'kitchen',
      label: L('Frühstück: Kocher + Toaster', 'Breakfast: kettle + toaster'),
      values: { mode: 'haushalt', kocher: true, toaster: true, foehn: false, heizer: false, lampe: true, laden: true },
    },
    {
      id: 'over',
      label: L('Überlast: Kocher, Föhn, Heizlüfter', 'Overload: kettle, dryer, heater'),
      values: { mode: 'haushalt', kocher: true, foehn: true, heizer: true, toaster: false, lampe: true, laden: true },
    },
    { id: 'pe', label: L('Defekt mit Schutzleiter', 'Fault with protective earth'), values: { mode: 'schutz', pe: true, fi: false, fehl: true } },
    { id: 'nope', label: L('Defekt ohne Schutzleiter', 'Fault without protective earth'), values: { mode: 'schutz', pe: false, fi: false, fehl: true } },
    { id: 'rcd', label: L('Ohne Schutzleiter, aber mit FI', 'No earth, but with RCD'), values: { mode: 'schutz', pe: false, fi: true, fehl: true } },
    { id: 'bird', label: L('Vogel auf einem Seil', 'Bird on one wire'), values: { mode: 'vogel', kon: 'eins' } },
    { id: 'kite', label: L('Drachenschnur an der Leitung', 'Kite string on the line'), values: { mode: 'vogel', kon: 'boden' } },
    { id: 'plate', label: L('Schlüssel verkupfern', 'Copper-plate a key'), values: { mode: 'galvanik', gmet: 'cu', gi: 1, gt: 30 } },
    { id: 'silver', label: L('Löffel versilbern', 'Silver-plate a spoon'), values: { mode: 'galvanik', gmet: 'ag', gi: 0.5, gt: 60 } },
    { id: 'crane', label: L('Schrottkran hebt 600 kg', 'Scrap crane lifts 600 kg'), values: { mode: 'kran', kn: 500, ki: 3, kl: 600 } },
    { id: 'weak', label: L('Zu wenig Strom für 1000 kg', 'Too little current for 1000 kg'), values: { mode: 'kran', kn: 300, ki: 2, kl: 1000 } },
    { id: 'quiz', label: L('Üben: acht Aufgabenarten', 'Practice: eight task types'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasW: 'Stromkreis mit Quelle, Schmelzsicherung und einem Gerät; die Wirkung des Stroms ist am Gerät zu sehen',
      canvasG: 'Ein Mensch berührt einen spannungsführenden Draht und steht auf dem Boden; daneben eine Skala, wie gefährlich der Körperstrom ist',
      IVal: 'I ≈ {I} A',
      PVal: 'P ≈ {P} W',
      Pshort: '0 W – der Strom fließt am Gerät vorbei',
      fuseOk: 'hält ({r} A)',
      fuseBlown: 'durchgebrannt! (mehr als {r} A)',
      IbVal: 'I ≈ {I} mA (R ≈ {R} Ω)',
      none: 'nicht spürbar',
      tingle: 'Kribbeln, Schreck',
      cramp: 'Muskeln verkrampfen – Loslassen unmöglich',
      deadly: 'Herzkammerflimmern – Lebensgefahr',
      fiOff: 'nicht eingebaut',
      fiTrip: 'schaltet nach etwa 0,03 s ab – der Mensch überlebt meist',
      fiStay: 'löst erst ab 30 mA Fehlerstrom aus',
      source: 'Quelle',
      fuse: 'Sicherung',
      short: 'Kurzschluss',
      light: 'Licht und Wärme',
      heat: 'Wärme',
      magnet: 'magnetische Wirkung',
      chem: 'chemische Wirkung: Gasbläschen',
      clips: 'Büroklammern',
      ground: 'Erde',
      scale: 'Körperstrom in mA',
      off: 'abgeschaltet',
      canvasQ: 'Übungsaufgabe zum Strom mit Rückmeldung',
      canvasGal: 'Becherglas mit Salzlösung, links eine Metallplatte am Pluspol, rechts ein Schlüssel am Minuspol; Metall-Ionen wandern zum Schlüssel und bilden eine Schicht',
      canvasK: 'Kran mit einem Elektromagneten über einem Schrotthaufen; daneben Balken für Haltekraft und Gewicht',
      gMass: 'm ≈ {m} g {metal} (in {t} min)',
      gLayer: 'Schicht auf 50 cm²: etwa {d} µm',
      gInfo: 'Am Minuspol nehmen die Metall-Ionen Elektronen auf und werden zu Metall. Die Masse wächst mit Stromstärke mal Zeit.',
      gPerAh: 'pro Amperestunde {m} g',
      gAnode: 'Platte (+)',
      gKey: 'Schlüssel (−)',
      gAfter: 'nach {t} min: {m} g',
      cu: 'Kupfer',
      ag: 'Silber',
      ni: 'Nickel',
      kF: 'Haltekraft F ≈ {F} kN',
      kG: 'Gewicht des Schrotts ≈ {G} kN',
      kLift: 'Der Magnet hebt den Schrott.',
      kDrop: 'Zu schwach – der Schrott bleibt liegen.',
      kOff: 'Kein Strom – kein Magnet.',
      kInfo: 'Der Strom in der Spule macht den Eisenkern zum Magneten. Doppelt so viele Windungen wirken wie doppelt so viel Strom – bis das Eisen gesättigt ist.',
      kForce: 'Haltekraft',
      kWeight: 'Gewicht',
      hhI: 'I = P : U = {P} W : 230 V ≈ {I} A',
      hhOk: 'Sicherung hält (unter 16 A)',
      hhTrip: 'Sicherung löst aus – Stromkreis abgeschaltet (über 16 A)',
      hhCost: 'Eine Stunde kostet etwa {c} € (bei 0,35 € pro kWh).',
      hhInfo: 'Jedes Gerät zieht seinen eigenen Strom; in der Zuleitung addieren sich alle. Mehrfachsteckdosen hintereinander sind deshalb gefährlich.',
      pe: 'Schutzleiter',
      casing: 'Gehäuse',
      fault: 'Fehler',
      sPe: 'Der Fehlerstrom fließt über den Schutzleiter zur Erde – die Sicherung löst sofort aus. Das Gehäuse ist spannungsfrei.',
      sNoPe: 'Ohne Schutzleiter steht das Gehäuse unter 230 V. Wer es berührt, wird durchströmt: etwa {mA} mA – Lebensgefahr!',
      sRcd: 'Der FI-Schalter merkt den Fehlerstrom von {mA} mA und schaltet in etwa 0,03 s ab. Ein Schreck, aber meist keine Verletzung.',
      sOk: 'Kein Fehler: Das Gehäuse ist spannungsfrei.',
      sWait: 'Drücke „Gehäuse berühren“.',
      breaker: 'Sicherung',
      vEins: 'Zwischen den Füßen liegen nur {U} V – praktisch kein Strom.',
      vZwei: 'Zwischen zwei Seilen liegen 400 V – der Strom fließt durch den Körper. Lebensgefahr!',
      vBoden: 'Die Schnur verbindet die Leitung mit der Erde: 230 V und mehr am Körper. Niemals Drachen in der Nähe von Leitungen steigen lassen!',
      vInfo: 'Strom fließt nur, wenn zwischen zwei Stellen des Körpers eine Spannung liegt.',
      qTitle: 'Aufgabe {n}',
      qHow: 'Gib die Nummer der richtigen Antwort ein und drücke „Prüfen“.',
      qHowNum: 'Gib die Zahl ein und drücke „Prüfen“.',
      qOk: 'Richtig!',
      qNo: 'Noch nicht – versuche es noch einmal.',
      qSol: 'Lösung',
      qScore: '{k} von {n} richtig · Serie {s}',
      qYour: 'Deine Antwort: {a}',
      qBad: 'Bitte eine Zahl eingeben.',
    },
    en: {
      canvasW: 'Circuit with a source, a fuse and a device; the effect of the current can be seen at the device',
      canvasG: 'A person touches a live wire while standing on the ground; next to it a scale showing how dangerous the body current is',
      IVal: 'I ≈ {I} A',
      PVal: 'P ≈ {P} W',
      Pshort: '0 W – the current bypasses the device',
      fuseOk: 'holds ({r} A)',
      fuseBlown: 'blown! (more than {r} A)',
      IbVal: 'I ≈ {I} mA (R ≈ {R} Ω)',
      none: 'not noticeable',
      tingle: 'tingling, shock',
      cramp: 'muscles cramp – impossible to let go',
      deadly: 'ventricular fibrillation – danger to life',
      fiOff: 'not installed',
      fiTrip: 'switches off after about 0.03 s – the person usually survives',
      fiStay: 'only trips from 30 mA fault current',
      source: 'source',
      fuse: 'fuse',
      short: 'short circuit',
      light: 'light and heat',
      heat: 'heat',
      magnet: 'magnetic effect',
      chem: 'chemical effect: gas bubbles',
      clips: 'paper clips',
      ground: 'earth',
      scale: 'body current in mA',
      off: 'switched off',
      canvasQ: 'Practice task on current with feedback',
      canvasGal: 'Beaker with salt solution, on the left a metal plate at the positive pole, on the right a key at the negative pole; metal ions move to the key and form a layer',
      canvasK: 'Crane with an electromagnet above a pile of scrap; next to it bars for holding force and weight',
      gMass: 'm ≈ {m} g of {metal} (in {t} min)',
      gLayer: 'Layer on 50 cm²: about {d} µm',
      gInfo: 'At the negative pole the metal ions take up electrons and become metal. The mass grows with current times time.',
      gPerAh: '{m} g per ampere-hour',
      gAnode: 'plate (+)',
      gKey: 'key (−)',
      gAfter: 'after {t} min: {m} g',
      cu: 'copper',
      ag: 'silver',
      ni: 'nickel',
      kF: 'Holding force F ≈ {F} kN',
      kG: 'Weight of the scrap ≈ {G} kN',
      kLift: 'The magnet lifts the scrap.',
      kDrop: 'Too weak – the scrap stays on the ground.',
      kOff: 'No current – no magnet.',
      kInfo: 'The current in the coil turns the iron core into a magnet. Twice as many turns act like twice the current – until the iron is saturated.',
      kForce: 'holding force',
      kWeight: 'weight',
      hhI: 'I = P / U = {P} W / 230 V ≈ {I} A',
      hhOk: 'breaker holds (below 16 A)',
      hhTrip: 'breaker trips – circuit switched off (above 16 A)',
      hhCost: 'One hour costs about €{c} (at €0.35 per kWh).',
      hhInfo: 'Each device draws its own current; in the supply cable they all add up. Daisy-chained power strips are therefore dangerous.',
      pe: 'protective earth',
      casing: 'casing',
      fault: 'fault',
      sPe: 'The fault current flows through the protective earth – the breaker trips at once. The casing carries no voltage.',
      sNoPe: 'Without protective earth the casing is at 230 V. Anyone touching it gets a current of about {mA} mA – deadly!',
      sRcd: 'The RCD detects the fault current of {mA} mA and switches off in about 0.03 s. A shock, but usually no injury.',
      sOk: 'No fault: the casing carries no voltage.',
      sWait: 'Press “Touch the casing”.',
      breaker: 'breaker',
      vEins: 'Only {U} V between the feet – practically no current.',
      vZwei: '400 V between two wires – current flows through the body. Deadly!',
      vBoden: 'The string connects the line to earth: 230 V or more across the body. Never fly kites near power lines!',
      vInfo: 'Current only flows if there is a voltage between two points of the body.',
      qTitle: 'Task {n}',
      qHow: 'Enter the number of the correct answer and press “Check”.',
      qHowNum: 'Enter the number and press “Check”.',
      qOk: 'Correct!',
      qNo: 'Not yet – try again.',
      qSol: 'Solution',
      qScore: '{k} of {n} correct · streak {s}',
      qYour: 'Your answer: {a}',
      qBad: 'Please enter a number.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvasW'));
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    let t = 0;

    const dev = () => p.geraet as Device;
    const rating = () => Number(p.sich);
    const I = () => current(p.U, dev(), p.kurz);
    const blown = () => fuseBlows(I(), rating());
    const flowing = () => (blown() ? 0 : I());

    /* Haushalt und Schutz */
    let tripped = false;
    let touched = false;
    const HOME: HomeDevice[] = ['kocher', 'foehn', 'toaster', 'heizer', 'lampe', 'laden'];
    const onList = () => HOME.filter((d) => (p as unknown as Record<string, boolean>)[d]);
    /* Übung */
    let task: CurrentTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };

    function updateReadouts(): void {
      const show: Record<string, string | null> = {};
      if (p.mode === 'haushalt') {
        const P = onList().reduce((sum, d) => sum + HOME_POWER[d], 0);
        const Ih = householdCurrent(onList());
        show.I = tr('hhI', { P: fmt.num(P, 0), I: fmt.num(Ih, 1) });
        show.fuse = Ih > BREAKER ? ctx.t('hhTrip') : ctx.t('hhOk');
        show.P = tr('hhCost', { c: fmt.num(cost(P, 1), 2) });
        show.info = ctx.t('hhInfo');
      } else if (p.mode === 'schutz') {
        const o = faultOutcome(p.pe, p.fi, touched);
        show.info = !p.fehl ? ctx.t('sOk') : p.pe ? ctx.t('sPe') : !touched ? ctx.t('sWait') : o.rcd ? tr('sRcd', { mA: fmt.num(o.bodyMA, 0) }) : tr('sNoPe', { mA: fmt.num(o.bodyMA, 0) });
        if (p.fehl && touched && !p.pe) show.Ib = tr('IbVal', { I: fmt.num(o.bodyMA, 0), R: '2000' });
      } else if (p.mode === 'vogel') {
        const U = contactVoltage(p.kon as Contact);
        show.info = p.kon === 'eins' ? tr('vEins', { U: fmt.num(U, 3) }) : ctx.t(p.kon === 'zwei' ? 'vZwei' : 'vBoden');
        show.eff = ctx.t('vInfo');
      } else if (p.mode === 'galvanik') {
        const met = p.gmet as Metal;
        const m = platedMass(p.gi, p.gt, met);
        show.I = tr('gMass', { m: fmt.num(m, 2), metal: ctx.t(met), t: fmt.num(p.gt, 0) });
        show.P = tr('gLayer', { d: fmt.num(layerThickness(m, met, 50), 1) });
        show.eff = tr('gPerAh', { m: fmt.num(platedMass(1, 60, met), 2) });
        show.info = ctx.t('gInfo');
      } else if (p.mode === 'kran') {
        const F = holdForce(p.kn, p.ki);
        const G = p.kl * 9.81;
        show.I = tr('kF', { F: fmt.num(F / 1000, 1) });
        show.P = tr('kG', { G: fmt.num(G / 1000, 1) });
        show.fuse = p.ki <= 0 ? ctx.t('kOff') : F > G ? ctx.t('kLift') : ctx.t('kDrop');
        show.info = ctx.t('kInfo');
      } else if (p.mode === 'ueben') {
        show.info = tr('qScore', { k: score.right, n: score.all, s: score.streak });
      } else if (p.mode === 'wirkungen') {
        show.I = tr('IVal', { I: fmt.num(flowing(), 2) });
        show.P = p.kurz ? ctx.t('Pshort') : tr('PVal', { P: fmt.num(blown() ? 0 : power(p.U, dev(), false), 1) });
        show.fuse = blown() ? tr('fuseBlown', { r: p.sich }) : tr('fuseOk', { r: p.sich });
      } else {
        const U = SOURCES[p.quelle]!;
        const mA = bodyCurrent(U, p.nass);
        show.Ib = tr('IbVal', { I: fmt.num(mA, mA < 10 ? 1 : 0), R: p.nass ? '1000' : '3000' });
        show.eff = ctx.t(danger(mA));
        show.fiS = !p.fi ? ctx.t('fiOff') : mA >= RCD_LIMIT ? ctx.t('fiTrip') : ctx.t('fiStay');
      }
      for (const k of ['info', 'I', 'P', 'fuse', 'Ib', 'eff', 'fiS']) ctx.readout(k, show[k] ?? null);
    }

    /* ---------------- Wirkungen ---------------- */
    /* ---------- Gestaltung ---------- */

    /**
     * Person als Foto (Blick nach links). `grip`: Arm waagerecht nach links ausgestreckt, die Faust
     * liegt genau auf `handX`; sonst steht die Person bei `x`. Gibt Hand, Schulter, Hüfte und Fuß
     * zurück (für Stromwege) oder `null`, wenn das Foto (noch) fehlt.
     */
    function photoPerson(g: CanvasRenderingContext2D, pose: 'grip' | 'stand', x: number, footY: number, h: number): { hand: [number, number]; shoulder: [number, number]; hip: [number, number]; foot: [number, number] } | null {
      const img = ctx.images.get(pose);
      if (!img) return null;
      const th = ctx.theme;
      const veil = th.dark ? withAlpha(th.bg, 0.3) : undefined;
      // Bildpunkte: Scheitel 25, Sohle 995; greift: Faust 112 | 225, Schulter 455 | 228, Hüfte 450 | 500, Füße 430
      if (pose === 'grip') {
        const scale = h / 970;
        const map = drawPersonPhoto(g, img, { x: x + (430 - 112) * scale, footY, h, top: 25, bottom: 995, footX: 430, dpr: surface.dpr, veil });
        return { hand: map(112, 225), shoulder: map(455, 228), hip: map(450, 500), foot: map(430, 985) };
      }
      const map = drawPersonPhoto(g, img, { x, footY, h, top: 25, bottom: 995, footX: 215, dpr: surface.dpr, veil });
      return { hand: map(190, 590), shoulder: map(240, 230), hip: map(230, 510), foot: map(215, 985) };
    }

    /**
     * Person als einfache, flächige Figur (Kopf, Oberkörper, Beine, Arme).
     * `hand`: Zielpunkt der vorderen Hand (z. B. Draht oder Gehäuse).
     */
    function person(g: CanvasRenderingContext2D, x: number, footY: number, h: number, hand: [number, number] | null, shirt: string): { shoulder: [number, number]; hip: [number, number]; foot: [number, number] } {
      const th = ctx.theme;
      const skin = th.dark ? '#d9a77f' : '#e8b48c';
      const pants = th.dark ? '#5b6b85' : '#3d4b63';
      const headR = h * 0.075;
      const shY = footY - h * 0.8;
      const hipY = footY - h * 0.45;
      g.save();
      g.lineCap = 'round';
      // Beine
      g.strokeStyle = pants;
      g.lineWidth = h * 0.075;
      g.beginPath();
      g.moveTo(x - h * 0.03, hipY);
      g.lineTo(x - h * 0.08, footY - h * 0.02);
      g.moveTo(x + h * 0.03, hipY);
      g.lineTo(x + h * 0.08, footY - h * 0.02);
      g.stroke();
      // Schuhe
      g.fillStyle = th.dark ? '#2b313b' : '#2b313b';
      for (const sx of [-1, 1]) {
        roundRect(g, x + sx * h * 0.08 - h * 0.05, footY - h * 0.035, h * 0.1, h * 0.035, h * 0.015);
        g.fill();
      }
      // hinterer Arm
      g.strokeStyle = withAlpha(shirt, 0.75);
      g.lineWidth = h * 0.055;
      g.beginPath();
      g.moveTo(x + h * 0.04, shY + h * 0.04);
      g.lineTo(x + h * 0.12, shY + h * 0.2);
      g.lineTo(x + h * 0.1, shY + h * 0.33);
      g.stroke();
      // Oberkörper
      roundRect(g, x - h * 0.085, shY - h * 0.02, h * 0.17, hipY - shY + h * 0.05, h * 0.05);
      g.fillStyle = shirt;
      g.fill();
      // Kopf
      const hg = g.createRadialGradient(x - headR * 0.3, shY - headR * 1.6, headR * 0.2, x, shY - headR * 1.3, headR);
      hg.addColorStop(0, '#f6d2b6');
      hg.addColorStop(1, skin);
      g.fillStyle = hg;
      g.beginPath();
      g.arc(x, shY - headR * 1.3, headR, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = th.dark ? '#3a2a22' : '#4a3328';
      g.beginPath();
      g.arc(x, shY - headR * 1.45, headR, Math.PI * 1.05, Math.PI * 1.95);
      g.fill();
      // vorderer Arm
      g.strokeStyle = shirt;
      g.lineWidth = h * 0.06;
      const sh: [number, number] = [x - h * 0.04, shY + h * 0.04];
      const target = hand ?? [x - h * 0.1, shY + h * 0.33];
      const elbow: [number, number] = [(sh[0] + target[0]) / 2 - (hand ? 0 : h * 0.04), (sh[1] + target[1]) / 2 + h * 0.04];
      g.beginPath();
      g.moveTo(sh[0], sh[1]);
      g.lineTo(elbow[0], elbow[1]);
      g.lineTo(target[0], target[1]);
      g.stroke();
      g.fillStyle = skin;
      g.beginPath();
      g.arc(target[0], target[1], h * 0.032, 0, Math.PI * 2);
      g.fill();
      g.restore();
      return { shoulder: sh, hip: [x, hipY], foot: [x - h * 0.08, footY] };
    }

    /** Boden mit leichter Schraffur. */
    function floorLine(g: CanvasRenderingContext2D, x0: number, x1: number, y: number): void {
      const th = ctx.theme;
      g.fillStyle = withAlpha(th.text, th.dark ? 0.1 : 0.06);
      g.fillRect(x0, y, x1 - x0, 14);
      g.strokeStyle = withAlpha(th.text, 0.45);
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, y);
      g.lineTo(x1, y);
      g.stroke();
    }

    const cutouts = new Map<string, HTMLCanvasElement>();
    /**
     * Freigestelltes Foto (Ausschnitt crop) in genau w × h. Nur auf den Bildpunkten des Fotos:
     * optional eine Färbung (tint, Deckkraft tintAlpha), im Dunkelmodus ein Schleier in Hintergrundfarbe.
     * null ohne Foto.
     */
    function cutout(key: string, crop: Rect, w: number, h: number, tint?: string, tintAlpha = 0): HTMLCanvasElement | null {
      const img = ctx.images.get(key);
      if (!img || w < 1 || h < 1) return null;
      const base = scaledSprite(img, w, h, surface.dpr, { crop });
      const th = ctx.theme;
      const ta = Math.round(tintAlpha * 20) / 20;
      if (!th.dark && !(tint && ta > 0)) return base;
      const id = `${key}|${Math.round(w)}|${Math.round(h)}|${surface.dpr}|${th.bg}|${tint ?? ''}|${ta}`;
      let out = cutouts.get(id);
      if (!out) {
        const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
        g.drawImage(base, 0, 0, w, h);
        g.globalCompositeOperation = 'source-atop';
        if (tint && ta > 0) {
          g.fillStyle = withAlpha(tint, ta);
          g.fillRect(0, 0, w, h);
        }
        if (th.dark) {
          g.fillStyle = withAlpha(th.bg, 0.45);
          g.fillRect(0, 0, w, h);
        }
        if (cutouts.size > 40) cutouts.clear();
        cutouts.set(id, canvas);
        out = canvas;
      }
      return out;
    }
    // Umrisse der Runde-11-Fotos (Bildpunkte)
    const CRANE_CROP: Rect = { x: 38, y: 41, w: 947, h: 942 };
    const MAGNET_CROP: Rect = { x: 18, y: 15, w: 475, h: 353 };
    const WASHER_CROP: Rect = { x: 62, y: 30, w: 515, h: 707 };
    const KEY_CROP: Rect = { x: 11, y: 30, w: 233, h: 707 };
    const COPPER_CROP: Rect = { x: 32, y: 30, w: 128, h: 707 };
    const BEAKER_CROP: Rect = { x: 23, y: 64, w: 722, h: 639 };

    function scenePhoto(key: string, r: Rect): boolean {
      const photo = ctx.images.get(key);
      if (!photo) return false;
      const g = surface.g;
      const th = ctx.theme;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 8);
      g.clip();
      drawImageFit(g, photo, r, 'cover');
      if (th.dark) {
        g.fillStyle = withAlpha(th.bg, 0.45);
        g.fillRect(r.x, r.y, r.w, r.h);
      }
      g.restore();
      return true;
    }

    function sceneLabel(value: string, x: number, y: number, color: string, size = 12): void {
      const g = surface.g;
      const th = ctx.theme;
      const font = `700 ${size}px ${th.font}`;
      g.font = font;
      const w = g.measureText(value).width + 16;
      drawCard(g, { x: x - w / 2, y: y - 11, w, h: 22 }, th);
      text(g, value, x, y, { font, color });
    }

    function drawCircuit(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const x0 = r.x + r.w * 0.12;
      const x1 = r.x + r.w * 0.56;
      const y0 = r.y + r.h * 0.2;
      const y1 = r.y + r.h * 0.82;
      const wire = th.text;
      const Iflow = flowing();
      const k = Math.max(0.8, Math.min(1.7, Math.min(r.w, r.h) / 380));
      // Leitungen
      g.strokeStyle = wire;
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x0, (y0 + y1) / 2 - 22);
      g.lineTo(x0, y0);
      g.lineTo(x1, y0);
      g.lineTo(x1, (y0 + y1) / 2 - 40 * k);
      g.moveTo(x1, (y0 + y1) / 2 + 40 * k);
      g.lineTo(x1, y1);
      g.lineTo(x0, y1);
      g.lineTo(x0, (y0 + y1) / 2 + 22);
      g.stroke();
      // Quelle
      const cy = (y0 + y1) / 2;
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x0 - 18, cy - 8);
      g.lineTo(x0 + 18, cy - 8);
      g.stroke();
      g.lineWidth = 7;
      g.beginPath();
      g.moveTo(x0 - 9, cy + 8);
      g.lineTo(x0 + 9, cy + 8);
      g.stroke();
      g.lineWidth = 2.5;
      g.beginPath();
      g.moveTo(x0, cy - 8);
      g.lineTo(x0, cy - 22);
      g.moveTo(x0, cy + 8);
      g.lineTo(x0, cy + 22);
      g.stroke();
      subText(g, `${fmt.num(p.U, 1)} V`, x0 + 24, cy, { size: 13, family: th.font, weight: 700, color: th.text, align: 'left', halo: th.bg });
      // Sicherung (oben)
      const fx = (x0 + x1) / 2;
      g.fillStyle = th.bg;
      g.fillRect(fx - 26, y0 - 9, 52, 18);
      g.strokeStyle = wire;
      g.lineWidth = 1.5;
      g.strokeRect(fx - 26, y0 - 9, 52, 18);
      g.strokeStyle = blown() ? th.series[3]! : wire;
      g.lineWidth = 1.5;
      g.beginPath();
      if (blown()) {
        g.moveTo(fx - 26, y0);
        g.lineTo(fx - 6, y0);
        g.moveTo(fx + 6, y0 + 2);
        g.lineTo(fx + 26, y0);
      } else {
        g.moveTo(fx - 26, y0);
        g.lineTo(fx + 26, y0);
      }
      g.stroke();
      subText(g, `${ctx.t('fuse')} ${p.sich} A`, fx, y0 - 20, { size: 12, family: th.font, weight: 600, color: blown() ? th.series[3]! : th.muted, halo: th.bg });
      // Kurzschlussbrücke
      if (p.kurz) {
        const bx = x1 - 26 * k;
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(x1, cy - 52 * k);
        g.lineTo(bx, cy - 52 * k);
        g.lineTo(bx, cy + 52 * k);
        g.lineTo(x1, cy + 52 * k);
        g.stroke();
        subText(g, ctx.t('short'), bx - 6, cy, { size: 12, family: th.font, weight: 700, color: th.series[3]!, align: 'right', halo: th.bg });
      }
      // Ladungsträger als Punkte (Stromrichtung Plus → Minus)
      if (Iflow > 0) {
        const path: [number, number][] = [
          [x0, cy - 22],
          [x0, y0],
          [x1, y0],
          [x1, y1],
          [x0, y1],
          [x0, cy + 22],
        ];
        const segs = path.slice(1).map((q, i) => Math.hypot(q[0] - path[i]![0], q[1] - path[i]![1]));
        const total = segs.reduce((a, b) => a + b, 0);
        const n = 22;
        g.fillStyle = th.series[0]!;
        for (let k = 0; k < n; k++) {
          let d = ((k / n) * total + t * 40 * Math.min(Iflow, 6)) % total;
          let i = 0;
          while (d > segs[i]!) {
            d -= segs[i]!;
            i++;
          }
          const a = path[i]!;
          const b = path[i + 1]!;
          const u = d / segs[i]!;
          g.beginPath();
          g.arc(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, 3, 0, Math.PI * 2);
          g.fill();
        }
      }
      g.save();
      g.translate(x1, cy);
      g.scale(k, k);
      drawDevice(0, 0);
      g.restore();
      const labels: Record<Device, string> = { lampe: 'light', heiz: 'heat', spule: 'magnet', wasser: 'chem' };
      // Karte mit Wirkung und Messwerten
      const cw = Math.min(r.w * 0.26, 200);
      const box = { x: r.x + r.w - cw - 12, y: y0 - 10, w: cw, h: Math.min(150, y1 - y0 + 20) };
      const Ib = blown() || p.kurz ? 0 : I();
      const Pb = blown() || p.kurz ? 0 : power(p.U, dev(), false);
      drawCard(g, box, th, blown() ? th.series[3] : th.series[2]);
      const titleSize = cw < 120 ? 11 : 14;
      const titleFont = `800 ${titleSize}px ${th.font}`;
      g.font = titleFont;
      const title = wrap(g, ctx.t(labels[dev()]), cw - 16);
      title.forEach((line, i) => text(g, line, box.x + 8, box.y + 19 + i * 14, { font: titleFont, color: th.text, align: 'left' }));
      const valueY = box.y + 51 + (title.length - 1) * 12;
      const vals: [string, string][] = [
        ['U', `${fmt.num(p.U, 1)} V`],
        ['I', `${fmt.num(Ib, 2)} A`],
        ['P', `${fmt.num(Pb, 1)} W`],
      ];
      vals.forEach(([a, b], i) => {
        subText(g, a, box.x + 8, valueY + i * 24, { size: 13, family: th.font, weight: 700, color: th.muted, align: 'left' });
        subText(g, b, box.x + box.w - 8, valueY + i * 24, { size: 14, family: th.font, weight: 800, color: th.text, align: 'right' });
      });
      const bulb = dev() === 'lampe' && Pb > 0 ? ctx.images.get('bulb') : undefined;
      const bulbY = box.y + box.h + 12;
      const bulbH = Math.min(120, r.y + r.h - bulbY - 12);
      if (bulb && bulbH > 28) {
        drawImageFit(g, bulb, { x: box.x, y: bulbY, w: box.w, h: bulbH });
      }
    }

    function drawDevice(x: number, cy: number): void {
      const g = surface.g;
      const th = ctx.theme;
      const P = blown() || p.kurz ? 0 : power(p.U, dev(), false);
      const Id = blown() || p.kurz ? 0 : I();
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      if (dev() === 'lampe') {
        const a = Math.min(1, P / 12);
        if (a > 0.02) {
          const grd = g.createRadialGradient(x, cy, 4, x, cy, 70);
          grd.addColorStop(0, withAlpha(th.series[2]!, 0.8 * a));
          grd.addColorStop(1, withAlpha(th.series[2]!, 0));
          g.fillStyle = grd;
          g.beginPath();
          g.arc(x, cy, 70, 0, Math.PI * 2);
          g.fill();
        }
        g.fillStyle = withAlpha(th.series[2]!, 0.15 + 0.7 * a);
        g.beginPath();
        g.arc(x, cy, 24, 0, Math.PI * 2);
        g.fill();
        g.stroke();
        g.beginPath();
        g.moveTo(x - 17, cy - 17);
        g.lineTo(x + 17, cy + 17);
        g.moveTo(x + 17, cy - 17);
        g.lineTo(x - 17, cy + 17);
        g.stroke();
        g.beginPath();
        g.moveTo(x, cy - 40);
        g.lineTo(x, cy - 24);
        g.moveTo(x, cy + 24);
        g.lineTo(x, cy + 40);
        g.stroke();
      } else if (dev() === 'heiz') {
        const a = Math.min(1, P / 30);
        g.strokeStyle = a > 0.05 ? th.series[3]! : th.text;
        g.lineWidth = 2 + 3 * a;
        g.beginPath();
        for (let i = 0; i <= 16; i++) {
          const y = cy - 40 + (i / 16) * 80;
          const xx = x + (i % 2 ? 12 : -12) * (i === 0 || i === 16 ? 0 : 1);
          if (i) g.lineTo(xx, y);
          else g.moveTo(xx, y);
        }
        g.stroke();
        // Wärmewellen
        g.strokeStyle = withAlpha(th.series[3]!, 0.7 * a);
        g.lineWidth = 2;
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          for (let s = 0; s <= 40; s++) {
            const yy = cy - 46 - s * 1.2 - ((t * 30) % 12);
            const xx = x - 16 + k * 16 + 4 * Math.sin(s / 4 + t * 4);
            if (s) g.lineTo(xx, yy);
            else g.moveTo(xx, yy);
          }
          g.stroke();
        }
      } else if (dev() === 'spule') {
        // Eisenkern waagerecht nach rechts
        g.fillStyle = withAlpha(th.muted, 0.5);
        g.fillRect(x - 10, cy - 12, 80, 24);
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 2;
        for (let i = 0; i < 7; i++) {
          g.beginPath();
          g.ellipse(x + 4 + i * 8, cy, 4, 18, 0, 0, Math.PI * 2);
          g.stroke();
        }
        const n = Math.min(10, Math.floor(Id * 6));
        g.strokeStyle = th.text;
        g.lineWidth = 1.5;
        for (let k = 0; k < n; k++) {
          const cx = x + 74 + (k % 2) * 6;
          const yy = cy - 6 + k * 9;
          g.beginPath();
          roundRectPath(g, cx, yy, 16, 6, 3);
          g.stroke();
        }
        for (let k = n; k < 10; k++) {
          g.beginPath();
          roundRectPath(g, x + 60 + (k - n) * 12 + (k % 3) * 3, cy + 64, 16, 6, 3);
          g.stroke();
        }
      } else {
        // Becher mit Salzwasser und zwei Elektroden
        g.fillStyle = withAlpha(th.series[0]!, 0.12);
        g.fillRect(x - 40, cy - 10, 80, 60);
        g.strokeStyle = th.text;
        g.strokeRect(x - 40, cy - 30, 80, 80);
        g.fillStyle = th.text;
        g.fillRect(x - 22, cy - 40, 6, 80);
        g.fillRect(x + 16, cy - 40, 6, 80);
        const n = Math.round(Id * 20);
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 1.2;
        for (let k = 0; k < n; k++) {
          const side = k % 2 ? 1 : -1;
          const bx = x + side * 19 + (hash(k) - 0.5) * 10;
          const by = cy + 46 - ((t * 25 + hash(k + 9) * 60) % 56);
          g.beginPath();
          g.arc(bx, by, 2 + hash(k + 3) * 1.5, 0, Math.PI * 2);
          g.stroke();
        }
      }
    }

    /* ---------------- Gefahr ---------------- */
    function drawDanger(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const U = SOURCES[p.quelle]!;
      const mA = bodyCurrent(U, p.nass);
      const tripped = p.fi && mA >= RCD_LIMIT;
      const d: Danger = danger(mA);
      const colors: Record<Danger, string> = { none: th.series[2]!, tingle: th.series[1]!, cramp: th.series[3]!, deadly: th.series[3]! };
      const wide = r.w > 480;
      const fig: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.5, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.55 };
      const sc: Rect = wide ? { x: r.x + r.w * 0.52, y: r.y, w: r.w * 0.46, h: r.h } : { x: r.x, y: r.y + r.h * 0.55, w: r.w, h: r.h * 0.45 };
      // Boden
      const gy = fig.y + fig.h - 24;
      floorLine(g, fig.x + 10, fig.x + fig.w - 10, gy);
      text(g, ctx.t('ground'), fig.x + fig.w - 12, gy + 12, { font: `600 11px ${th.font}`, color: th.muted, align: 'right' });
      // Mensch (Strichfigur)
      const H = Math.min(fig.h * 0.72, 220);
      const mx = fig.x + fig.w * 0.55;
      const hipY = gy - H * 0.45;
      const shY = gy - H * 0.8;
      const headR = H * 0.08;
      void headR;
      let hand: [number, number] = [mx - H * 0.3, shY - H * 0.12];
      // Foto: Faust an derselben Stelle links vom Körper; Stromweg über Schulter und Hüfte zu den Füßen
      const shot = photoPerson(g, 'grip', mx - H * 0.3, gy, H * 0.97);
      if (shot) hand = shot.hand;
      else person(g, mx, gy, H, hand, th.series[0]!);
      // Draht unter Spannung
      g.strokeStyle = th.series[3]!;
      g.lineWidth = 5;
      g.lineCap = 'round';
      g.beginPath();
      g.moveTo(fig.x + 10, hand[1]);
      g.lineTo(hand[0] + 4, hand[1]);
      g.stroke();
      subText(g, `${fmt.num(U, U < 10 ? 1 : 0)} V`, fig.x + 14, hand[1] - 14, { size: 13, family: th.font, weight: 700, color: th.series[3]!, align: 'left', halo: th.bg });
      // Stromweg Hand → Füße
      if (!tripped && d !== 'none') {
        g.strokeStyle = withAlpha(colors[d], 0.8);
        g.lineWidth = 2;
        g.setLineDash([6, 5]);
        g.lineDashOffset = -t * 30;
        g.beginPath();
        g.moveTo(hand[0], hand[1]);
        if (shot) {
          g.lineTo(...shot.shoulder);
          g.lineTo(...shot.hip);
          g.lineTo(...shot.foot);
        } else {
          g.lineTo(mx - H * 0.04, shY + H * 0.04);
          g.lineTo(mx - H * 0.03, hipY);
          g.lineTo(mx - H * 0.08, gy);
        }
        g.stroke();
        g.setLineDash([]);
        g.lineDashOffset = 0;
      }
      if (tripped) subText(g, `FI: ${ctx.t('off')}`, fig.x + fig.w / 2, fig.y + 18, { size: 14, family: th.font, weight: 700, color: th.series[2]!, halo: th.bg });

      // Skala (logarithmisch 0,1 … 1000 mA)
      const sx0 = sc.x + 20;
      const sx1 = sc.x + sc.w - 20;
      const sy = sc.y + sc.h * 0.45;
      const X = (v: number) => sx0 + ((Math.log10(Math.max(v, 0.1)) + 1) / 4) * (sx1 - sx0);
      const zones: [number, number, Danger][] = [
        [0.1, 1, 'none'],
        [1, 10, 'tingle'],
        [10, 50, 'cramp'],
        [50, 1000, 'deadly'],
      ];
      for (const [a, b, z] of zones) {
        g.fillStyle = withAlpha(colors[z], z === 'deadly' ? 0.55 : 0.3);
        g.fillRect(X(a), sy - 14, X(b) - X(a), 28);
      }
      g.strokeStyle = th.text;
      g.lineWidth = 1;
      g.strokeRect(sx0, sy - 14, sx1 - sx0, 28);
      for (const v of [0.1, 1, 10, 100, 1000]) {
        g.beginPath();
        g.moveTo(X(v), sy + 14);
        g.lineTo(X(v), sy + 20);
        g.stroke();
        text(g, fmt.num(v, v < 1 ? 1 : 0), X(v), sy + 30, { font: `500 11px ${th.font}`, color: th.muted });
      }
      text(g, ctx.t('scale'), (sx0 + sx1) / 2, sy + 48, { font: `600 12px ${th.font}`, color: th.muted });
      // Markierung
      const mxp = X(Math.min(mA, 1000));
      g.fillStyle = th.text;
      g.beginPath();
      g.moveTo(mxp, sy - 16);
      g.lineTo(mxp - 7, sy - 28);
      g.lineTo(mxp + 7, sy - 28);
      g.closePath();
      g.fill();
      const label = `${fmt.num(mA, mA < 10 ? 1 : 0)} mA: ${ctx.t(d)}`;
      // Mittig über der Marke, aber ganz innerhalb der Fläche (lange Texte bei schmalen Bildschirmen)
      g.font = `700 12px ${th.font}`;
      const lw = g.measureText(label).width;
      const lo = sc.x + 4 + lw / 2;
      const hi = sc.x + sc.w - 4 - lw / 2;
      const align: CanvasTextAlign = 'center';
      subText(g, label, lo > hi ? sc.x + sc.w / 2 : Math.min(hi, Math.max(lo, mxp)), sy - 40, {
        size: 12,
        family: th.font,
        weight: 700,
        color: th.text,
        align,
        halo: th.bg,
      });
      // 30-mA-Linie des FI-Schalters
      if (p.fi) {
        g.strokeStyle = th.series[2]!;
        g.lineWidth = 2;
        g.setLineDash([4, 3]);
        g.beginPath();
        g.moveTo(X(30), sy - 20);
        g.lineTo(X(30), sy + 20);
        g.stroke();
        g.setLineDash([]);
        text(g, 'FI 30 mA', X(30), sy + 64, { font: `600 11px ${th.font}`, color: th.series[2]! });
      }
    }

    /* ---------- Haushalt ---------- */
    /** Foto und Ausschnitt je Gerät an der Mehrfachsteckdose. */
    const HOME_PHOTO: Record<HomeDevice, { key: string; crop: Rect }> = {
      kocher: { key: 'kettle', crop: { x: 73, y: 10, w: 363, h: 491 } },
      foehn: { key: 'dryer', crop: { x: 39, y: 15, w: 305, h: 353 } },
      toaster: { key: 'toaster', crop: { x: 15, y: 27, w: 353, h: 329 } },
      heizer: { key: 'heater', crop: { x: 47, y: 15, w: 289, h: 353 } },
      lampe: { key: 'led', crop: { x: 121, y: 64, w: 270, h: 512 } },
      laden: { key: 'charger', crop: { x: 15, y: 74, w: 353, h: 235 } },
    };
    /** Gerätefoto eingepasst in w × h, im Dunkelmodus mit Schleier; null ohne Foto. */
    function devicePhoto(d: HomeDevice, w: number, h: number): { canvas: HTMLCanvasElement; w: number; h: number } | null {
      const ph = HOME_PHOTO[d];
      const s = Math.min(w / ph.crop.w, h / ph.crop.h);
      const dw = ph.crop.w * s;
      const dh = ph.crop.h * s;
      const canvas = cutout(ph.key, ph.crop, dw, dh);
      return canvas ? { canvas, w: dw, h: dh } : null;
    }

    function drawHome(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = r.w < 480;
      const on = onList();
      const Ih = householdCurrent(on);
      const over = Ih > BREAKER;
      if (over) tripped = true;
      const live = !tripped;
      // Steckdosenleiste
      const sx = r.x + (narrow ? 8 : 20);
      const sy = r.y + r.h * 0.18;
      const sw = r.w - (narrow ? 16 : 40);
      const strip = ctx.images.get('strip');
      if (strip) {
        // Das Foto ist ein Gerätebeispiel. Die sechs modellierten Anschlüsse stehen darunter.
        const photoW = Math.min(300, sw * 0.96);
        drawImageFit(g, strip, { x: r.x + (r.w - photoW) / 2, y: r.y + 4, w: photoW, h: sy - r.y - 10 });
      }
      roundRect(g, sx, sy, sw, 40, 8);
      g.fillStyle = withAlpha(th.muted, 0.25);
      g.fill();
      g.strokeStyle = th.text;
      g.lineWidth = 1.5;
      g.stroke();
      const cols = HOME.length;
      const cw = sw / cols;
      // Mit Gerätefotos: kürzere Kabel und Strombalken weiter unten, damit Platz für die Fotos bleibt
      const withPhotos = !!ctx.images.get('kettle');
      const barY = withPhotos ? r.y + r.h - 80 : r.y + r.h * 0.62;
      const devY = sy + (withPhotos ? 52 : 70);
      HOME.forEach((d, i) => {
        const cx = sx + cw * (i + 0.5);
        const act = on.includes(d);
        g.beginPath();
        g.arc(cx, sy + 20, 12, 0, Math.PI * 2);
        g.fillStyle = act ? (live ? th.series[2]! : th.muted) : th.bg;
        g.fill();
        g.stroke();
        // Kabel und Gerät
        if (act) {
          g.strokeStyle = th.muted;
          g.beginPath();
          g.moveTo(cx, sy + 32);
          g.lineTo(cx, devY);
          g.stroke();
        }
        const dy = devY;
        // Mit Fotos: Gerät über Name und Leistung, ausgeschaltete Geräte blass
        const phH = Math.min(cw * 0.8, barY - 26 - dy - 44 - 6);
        const photo = phH >= 30 ? devicePhoto(d, cw * 0.72, phH) : null;
        if (photo) {
          g.save();
          g.globalAlpha = act ? (live ? 1 : 0.6) : 0.35;
          g.drawImage(photo.canvas, cx - photo.w / 2, dy + 2 + (phH - photo.h), photo.w, photo.h);
          g.restore();
        }
        const boxY = photo ? dy + phH + 6 : dy;
        // Schmal ist die Spalte nur gut 50 px breit: Kästchen fast so breit wie die Spalte
        const boxW = narrow ? cw - 4 : cw * 0.76;
        roundRect(g, cx - boxW / 2, boxY, boxW, 44, narrow ? 6 : 8);
        g.fillStyle = act ? withAlpha(live ? th.series[1]! : th.muted, live ? 0.25 : 0.15) : withAlpha(th.muted, 0.08);
        g.fill();
        g.strokeStyle = act ? th.text : withAlpha(th.muted, 0.5);
        g.stroke();
        const name =
          ctx.lang === 'de'
            ? { kocher: 'Kocher', foehn: 'Föhn', toaster: 'Toaster', heizer: 'Heizer', lampe: 'Lampe', laden: 'Laden' }[d]
            : { kocher: 'kettle', foehn: 'dryer', toaster: 'toaster', heizer: 'heater', lampe: 'lamp', laden: 'charger' }[d];
        text(g, name, cx, boxY + 15, { font: `700 ${narrow ? 9.5 : 12}px ${th.font}`, color: th.text });
        text(g, `${HOME_POWER[d]} W`, cx, boxY + 32, { font: `500 ${narrow ? 9 : 11}px ${th.font}`, color: th.muted });
      });
      // Stromanzeige als Balken bis 16 A
      const by = barY;
      const bw = r.w - 80;
      const bx = r.x + 40;
      g.fillStyle = withAlpha(th.muted, 0.15);
      g.fillRect(bx, by, bw, 22);
      const frac = Math.min(1.4, Ih / BREAKER) / 1.4;
      g.fillStyle = over ? th.series[1]! : th.series[2]!;
      g.fillRect(bx, by, bw * frac, 22);
      const lim = bx + bw / 1.4;
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(lim, by - 8);
      g.lineTo(lim, by + 30);
      g.stroke();
      text(g, '16 A', lim, by - 16, { font: `700 12px ${th.font}`, color: th.text });
      text(g, `${fmt.num(Ih, 1)} A`, bx + Math.max(30, bw * frac) - 4, by + 11, { font: `700 12px ${th.font}`, color: th.bg, align: 'right' });
      text(g, `${ctx.t('breaker')}: ${tripped ? ctx.t('off') : 'OK'}`, r.x + r.w / 2, r.y + r.h - 24, { font: `800 ${narrow ? 14 : 16}px ${th.font}`, color: tripped ? th.series[1]! : th.series[2]! });
    }

    /* ---------- Schutzleiter ---------- */
    function drawProtect(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = r.w < 480;
      const o = faultOutcome(p.pe, p.fi, touched && p.fehl);
      const off = p.fehl && (p.pe || o.rcd);
      scenePhoto('utilityRoom', r);
      // Gerät mit Metallgehäuse (Waschmaschine)
      const gx = r.x + r.w * 0.38;
      const floor = r.y + r.h - 30;
      let gw = Math.min(r.w * 0.28, 170);
      let gh = Math.min(r.h * 0.5, gw * 1.35, 185);
      // Foto: Seitenverhältnis des Bildes, gleiche Höhe wie die Zeichnung
      const washerOk = !!ctx.images.get('washer');
      if (washerOk) {
        gh = Math.min(r.h * 0.5, gw * (WASHER_CROP.h / WASHER_CROP.w), 190);
        gw = gh * (WASHER_CROP.w / WASHER_CROP.h);
      }
      const gy = floor - gh;
      // Ein unter Spannung stehendes Gehäuse wird orange getönt
      const hot = p.fehl && !p.pe && !off;
      const washer = washerOk ? cutout('washer', WASHER_CROP, gw, gh, th.series[3]!, hot ? 0.35 : 0) : null;
      if (washer) g.drawImage(washer, gx, gy, gw, gh);
      else {
        const body = g.createLinearGradient(gx, gy, gx + gw, gy);
        body.addColorStop(0, th.dark ? '#c9cfd8' : '#f4f6f9');
        body.addColorStop(1, th.dark ? '#9aa3b1' : '#d4d9e1');
        roundRect(g, gx, gy, gw, gh, 10);
        g.fillStyle = hot ? withAlpha(th.series[3]!, 0.35) : body;
        g.fill();
        g.strokeStyle = withAlpha(th.text, 0.6);
        g.lineWidth = 2.5;
        g.stroke();
        // Bedienfeld oben
        g.fillStyle = withAlpha(th.text, 0.12);
        g.fillRect(gx + 4, gy + 4, gw - 8, gh * 0.16);
        g.fillStyle = off ? th.muted : th.series[2]!;
        g.beginPath();
        g.arc(gx + gw - 16, gy + 4 + gh * 0.08, 4, 0, Math.PI * 2);
        g.fill();
        // Trommel mit Glas
        const dr = Math.min(gw, gh) * 0.28;
        g.beginPath();
        g.arc(gx + gw / 2, gy + gh * 0.58, dr + 6, 0, Math.PI * 2);
        g.fillStyle = withAlpha(th.text, 0.25);
        g.fill();
        const glass = g.createRadialGradient(gx + gw / 2 - dr * 0.3, gy + gh * 0.58 - dr * 0.3, dr * 0.1, gx + gw / 2, gy + gh * 0.58, dr);
        glass.addColorStop(0, '#dfeefa');
        glass.addColorStop(1, '#5d7fa6');
        g.beginPath();
        g.arc(gx + gw / 2, gy + gh * 0.58, dr, 0, Math.PI * 2);
        g.fillStyle = glass;
        g.fill();
      }
      sceneLabel(ctx.t('casing'), gx + gw / 2, gy - 12, th.text);
      // Zuleitung: L (braun), N (blau), PE (grün-gelb) als Theme-Farben
      const lx = r.x + 16;
      const lines: [string, number, string][] = [
        ['L', gy + 20, th.series[3]!],
        ['N', gy + 44, th.series[0]!],
        ['PE', gy + 68, th.series[2]!],
      ];
      for (const [nm, y, col] of lines) {
        if (nm === 'PE' && !p.pe) continue;
        g.strokeStyle = col;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(lx + 30, y);
        g.lineTo(gx, y);
        g.stroke();
        sceneLabel(nm, lx + 10, y, col);
      }
      // Sicherung / FI-Kästchen
      const fx = lx + 40;
      roundRect(g, fx, gy + 8, 46, 24, 4);
      g.fillStyle = th.bg;
      g.fill();
      g.fillStyle = off ? withAlpha(th.series[1]!, 0.25) : withAlpha(th.series[2]!, 0.2);
      g.fill();
      g.strokeStyle = th.text;
      g.lineWidth = 1.5;
      g.stroke();
      text(g, p.fi ? 'FI' : '16 A', fx + 23, gy + 20, { font: `700 11px ${th.font}`, color: th.text });
      if (p.pe) {
        // Schutzleiter zur Erde
        g.strokeStyle = th.series[2]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(lx + 30, gy + 68);
        g.lineTo(lx + 30, r.y + r.h - 30);
        g.stroke();
        for (let k = 0; k < 3; k++) {
          g.beginPath();
          g.moveTo(lx + 18 + k * 4, r.y + r.h - 30 + k * 5);
          g.lineTo(lx + 42 - k * 4, r.y + r.h - 30 + k * 5);
          g.stroke();
        }
      }
      // Fehlerstelle
      if (p.fehl) {
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(gx + 6, gy + 20);
        g.lineTo(gx + 26, gy + 36);
        g.stroke();
        text(g, '⚡', gx + 30, gy + 44, { font: `700 18px ${th.font}`, color: th.series[3]! });
      }
      // Person
      const px = gx + gw + Math.min(70, r.w * 0.12);
      floorLine(g, r.x + 10, r.x + r.w - 10, floor);
      const ph = Math.min(r.h * 0.72, 285);
      // Foto: berührt die Person das Gehäuse, steht sie direkt daneben, die herabhängende Hand
      // (Bild x = 172 … 210) liegt an seiner rechten Kante – auf dieser Höhe ist das Gehäuse
      const sh97 = ph * 0.97;
      const shot = photoPerson(g, 'stand', touched ? gx + gw + 1 + ((215 - 172) * sh97) / 970 : px, floor, sh97);
      if (!shot) person(g, px, floor, ph, touched ? [gx + gw + 2, gy + gh * 0.4] : null, th.series[4]!);
      // Strompfad durch den Körper
      if (touched && p.fehl && !p.pe) {
        const dang = o.rcd ? th.series[3]! : th.series[1]!;
        g.strokeStyle = dang;
        g.setLineDash([6, 4]);
        g.lineWidth = 3;
        g.beginPath();
        if (shot) {
          g.moveTo(...shot.hand);
          g.lineTo(...shot.shoulder);
          g.lineTo(...shot.hip);
          g.lineTo(...shot.foot);
        } else {
          g.moveTo(gx + gw, gy + gh * 0.4);
          g.lineTo(px, gy + 40);
          g.lineTo(px, floor - 50);
          g.lineTo(px, floor);
        }
        g.stroke();
        g.setLineDash([]);
        sceneLabel(`${fmt.num(o.bodyMA, 0)} mA`, Math.min(r.x + r.w - 48, (shot ? shot.hip[0] : px) + 58), floor - 70, dang, narrow ? 12 : 14);
      }
      const verdictTxt = !p.fehl ? 'OK' : p.pe ? ctx.t('off') : !touched ? '…' : o.rcd ? `FI: ${ctx.t('off')}` : ctx.t('deadly');
      sceneLabel(verdictTxt, r.x + r.w / 2, r.y + 18, !p.fehl || p.pe || o.rcd ? th.series[2]! : th.series[1]!, narrow ? 14 : 16);
    }

    /* ---------- Vogel ---------- */
    function drawBird(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const y1 = r.y + r.h * 0.32;
      // Abstand L1–L2 so, dass der Storch (Füße auf L1, Flügelspitze auf L2) über L1 ganz ins Bild passt
      const y2 = r.y + r.h * 0.425;
      const floor = r.y + r.h - 24;
      // Himmel und Masten mit Isolatoren
      const photographedSky = scenePhoto('lineSky', { ...r, h: floor - r.y });
      if (!photographedSky) {
        const sky = g.createLinearGradient(0, r.y, 0, floor);
        sky.addColorStop(0, withAlpha(th.series[5]!, th.dark ? 0.18 : 0.12));
        sky.addColorStop(1, withAlpha(th.series[5]!, 0));
        g.fillStyle = sky;
        g.fillRect(r.x, r.y, r.w, floor - r.y);
      }
      for (const mxp of [r.x + 20, r.x + r.w - 20]) {
        g.fillStyle = withAlpha(th.text, 0.55);
        g.fillRect(mxp - 5, y1 - 20, 10, floor - y1 + 20);
        g.fillRect(mxp - 26, y1 - 22, 52, 7);
        g.fillRect(mxp - 26, y2 - 22, 52, 7);
        for (const yy of [y1, y2]) {
          g.fillStyle = th.dark ? '#a8c6d8' : '#7aa3bb';
          for (let k2 = 0; k2 < 3; k2++) {
            g.beginPath();
            g.ellipse(mxp, yy - 16 + k2 * 5, 6, 2.5, 0, 0, Math.PI * 2);
            g.fill();
          }
        }
      }
      for (const [y, lab] of [
        [y1, 'L1'],
        [y2, 'L2'],
      ] as const) {
        g.strokeStyle = th.text;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(r.x + 20, y);
        g.quadraticCurveTo(r.x + r.w / 2, y + 12, r.x + r.w - 20, y);
        g.stroke();
        sceneLabel(lab, r.x + 56, y - 14, th.text, 11);
      }
      const bx = r.x + r.w * 0.45;
      const k = p.kon as Contact;
      const danger0 = k !== 'eins';
      const col = danger0 ? th.series[1]! : th.series[2]!;
      // Vogel (nicht beim Drachen)
      const lineT = (bx - r.x - 20) / (r.w - 40);
      const by = y1 + 24 * lineT * (1 - lineT);
      const sparrow = k === 'eins' ? ctx.images.get('sparrow') : undefined;
      const stork = k === 'zwei' ? ctx.images.get('stork') : undefined;
      if (stork) {
        // Foto 768 × 768, nach links gespiegelt (Kopf weg von der Spannungsanzeige oben in der Mitte):
        // Füße bei 365 | 558, Flügelspitze bei 470 | 745, Scheitel bei y 20
        const sk = (y2 - y1) / 185;
        // Kopf (Foto x 440–530) links neben der Spannungsanzeige oben in der Mitte (halbe Breite etwa 60 px)
        const sx = Math.min(r.x + r.w * 0.42, r.x + r.w / 2 - 70 + 75 * sk);
        const t2 = (sx - r.x - 20) / (r.w - 40);
        const feet = y1 + 24 * t2 * (1 - t2);
        g.save();
        g.translate(sx, feet);
        g.scale(-1, 1);
        g.drawImage(scaledSprite(stork, 768 * sk, 768 * sk, surface.dpr), -365 * sk, -558 * sk, 768 * sk, 768 * sk);
        g.restore();
      } else if (sparrow) {
        const subject = { x: 11, y: 113, w: 489, h: 284 };
        const w = Math.min(96, r.w * 0.24);
        const h = (w * subject.h) / subject.w;
        g.drawImage(sparrow, subject.x, subject.y, subject.w, subject.h, bx - w * 0.55, by - h, w, h);
      } else if (k !== 'boden') {
        const big = k === 'zwei' ? 1.8 : 1;
        // Körper, Flügel, Kopf, Schnabel, Auge
        g.fillStyle = col;
        g.beginPath();
        g.ellipse(bx, by - 14 * big, 15 * big, 10 * big, -0.15, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = withAlpha(th.text, 0.25);
        g.beginPath();
        g.ellipse(bx - 3 * big, by - 15 * big, 9 * big, 6 * big, -0.3, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = col;
        g.beginPath();
        g.arc(bx + 13 * big, by - 23 * big, 7 * big, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = th.series[3]!;
        g.beginPath();
        g.moveTo(bx + 19 * big, by - 25 * big);
        g.lineTo(bx + 27 * big, by - 22 * big);
        g.lineTo(bx + 19 * big, by - 20 * big);
        g.fill();
        g.fillStyle = '#ffffff';
        g.beginPath();
        g.arc(bx + 15 * big, by - 25 * big, 2.2 * big, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = '#111';
        g.beginPath();
        g.arc(bx + 15.6 * big, by - 25 * big, 1.1 * big, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = col;
        g.strokeStyle = col;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx - 4, by - 6);
        g.lineTo(bx - 4, by);
        g.moveTo(bx + 4, by - 6);
        g.lineTo(bx + 4, by);
        if (k === 'zwei') {
          g.moveTo(bx - 20, by - 8);
          g.lineTo(bx - 34, y2);
        }
        g.stroke();
      }
      if (k === 'boden') {
        // Drache mit Schnur zur Erde (Foto: die Schnur endet in der Faust)
        const kh = Math.min(110, (floor - y1) * 0.7);
        const flyer = photoPerson(g, 'grip', bx + 118, floor, kh * 0.97);
        g.strokeStyle = th.series[1]!;
        g.setLineDash([5, 4]);
        g.beginPath();
        // Schnur vom Kreuzungspunkt der Stäbe (Foto) bzw. von der Drachenmitte
        const kt0 = (bx + 60 - r.x - 20) / (r.w - 40);
        g.moveTo(bx + 60, ctx.images.get('kite') ? y1 + 24 * kt0 * (1 - kt0) : y1 + 4);
        g.lineTo(...(flyer ? flyer.hand : ([bx + 120, floor - 40] as [number, number])));
        g.stroke();
        g.setLineDash([]);
        // Drache: Foto (512 × 768, Kreuzung der Stäbe bei 247 | 186, Drachen ohne Schwanz y 20–500)
        // mit der Kreuzung im Seil L1; ohne Foto der gezeichnete Rhombus
        const kite = ctx.images.get('kite');
        if (kite) {
          const kk = 54 / 480;
          const kx = bx + 60;
          const kt = (kx - r.x - 20) / (r.w - 40);
          const ky = y1 + 24 * kt * (1 - kt);
          g.drawImage(scaledSprite(kite, 512 * kk, 768 * kk, surface.dpr), kx - 247 * kk, ky - 186 * kk, 512 * kk, 768 * kk);
        } else {
          g.fillStyle = th.series[1]!;
          g.beginPath();
          g.moveTo(bx + 60, y1 - 30);
          g.lineTo(bx + 76, y1 + 4);
          g.lineTo(bx + 60, y1 + 24);
          g.lineTo(bx + 44, y1 + 4);
          g.closePath();
          g.fill();
        }
        if (!flyer) person(g, bx + 124, floor, kh, [bx + 118, floor - kh * 0.75], th.series[0]!);
      }
      floorLine(g, r.x + 10, r.x + r.w - 10, floor);
      const U = contactVoltage(k);
      const lab2 = `U ≈ ${fmt.num(U, U < 1 ? 3 : 0)} V`;
      g.font = `800 16px ${th.font}`;
      const lw = g.measureText(lab2).width + 28;
      drawCard(g, { x: r.x + r.w / 2 - lw / 2, y: r.y + 6, w: lw, h: 32 }, th, col);
      text(g, lab2, r.x + r.w / 2, r.y + 22, { font: `800 16px ${th.font}`, color: col });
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

    function drawQuiz(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = r.w;
      const H = r.h;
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
      // Hinweis umbrechen (bei schmalen Bildschirmen sonst rechts abgeschnitten)
      const hint = wrap(g, ans ? tr('qYour', { a: ans }) : ctx.t(task.choices ? 'qHow' : 'qHowNum'), maxW);
      hint.forEach((line, i) => g.fillText(line, pad, y + i * (narrow ? 18 : 20)));
      y += 28 + (hint.length - 1) * (narrow ? 18 : 20);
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
      const n = Math.min(10, score.all);
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(W / 2 - 90 + i * 20, H - 22, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? th.series[2]! : th.series[3]!) : withAlpha(th.muted, 0.25);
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

    /* ---------- Verkupfern ---------- */
    let animT = 0;
    function drawPlating(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const met = p.gmet as Metal;
      const wide = r.w >= 520;
      const scene: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.62, h: r.h } : r;
      const prog = Math.min(1, animT / 6);
      const m = platedMass(p.gi, p.gt * prog, met);
      const metCol = met === 'cu' ? th.series[3]! : met === 'ag' ? th.muted : (th.series[4] ?? th.muted);
      // Becherglas: Foto (Seitenverhältnis des Bildes) mit gezeichneter Lösung darin, sonst Linien
      const beakerOk = !!ctx.images.get('beaker');
      let bw = Math.min(scene.w * 0.75, 380);
      let bh = Math.min(scene.h * 0.5, 220);
      if (beakerOk) {
        const ratio = BEAKER_CROP.w / BEAKER_CROP.h;
        bw = Math.min(scene.w * 0.75, 340);
        bh = bw / ratio;
        if (bh > scene.h * 0.56) {
          bh = scene.h * 0.56;
          bw = bh * ratio;
        }
      }
      const bx = scene.x + (scene.w - bw) / 2;
      const by = scene.y + scene.h - bh - 30;
      const beaker = beakerOk ? cutout('beaker', BEAKER_CROP, bw, bh) : null;
      if (beaker) {
        // Innenraum im Bild: x 7 … 95 %, Boden bei 91 %
        g.fillStyle = withAlpha(th.series[0]!, 0.2);
        g.fillRect(bx + bw * 0.07, by + bh * 0.25, bw * 0.88, bh * 0.66);
      } else {
        g.fillStyle = withAlpha(th.series[0]!, 0.15);
        g.fillRect(bx, by + bh * 0.15, bw, bh * 0.85);
        g.strokeStyle = th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(bx, by);
        g.lineTo(bx, by + bh);
        g.lineTo(bx + bw, by + bh);
        g.lineTo(bx + bw, by);
        g.stroke();
      }
      // Elektroden
      const ax = bx + bw * 0.18;
      const kx = bx + bw * 0.78;
      const top = by - 24;
      const bot = by + (beaker ? bh * 0.88 : bh - 20);
      // Platte: Kupferblech als Foto nur beim Kupfer (Silber und Nickel bleiben gezeichnet)
      const plateW = ((bot - top) * COPPER_CROP.w) / COPPER_CROP.h;
      const plate = met === 'cu' ? cutout('copper', COPPER_CROP, plateW, bot - top) : null;
      if (plate) g.drawImage(plate, ax - plateW / 2, top, plateW, bot - top);
      else {
        g.fillStyle = metCol;
        g.fillRect(ax - 8, top, 16, bot - top);
      }
      // Schlüssel mit wachsender Schicht
      const coat = Math.min(6, layerThickness(m, met, 50) / 4);
      const keyW = ((bot - top) * KEY_CROP.w) / KEY_CROP.h;
      const keyPhoto = cutout('key', KEY_CROP, keyW, bot - top);
      if (keyPhoto) {
        // Schicht: Umriss in Metallfarbe ringsum um coat verbreitert, darüber das Foto,
        // das mit wachsender Schicht immer stärker die Metallfarbe annimmt
        const kx0 = kx - keyW / 2;
        if (coat > 0.2) {
          const shell = cutout('key', KEY_CROP, keyW, bot - top, metCol, 1);
          if (shell) {
            for (let k = 0; k < 8; k++) {
              const a = (k / 8) * Math.PI * 2;
              g.drawImage(shell, kx0 + Math.cos(a) * coat, top + Math.sin(a) * coat, keyW, bot - top);
            }
          }
        }
        const coated = cutout('key', KEY_CROP, keyW, bot - top, metCol, Math.min(0.85, coat / 6));
        if (coated) g.drawImage(coated, kx0, top, keyW, bot - top);
      } else {
        const keyBody = (pad: number) => {
          g.beginPath();
          g.arc(kx, top + 22, 16 + pad, 0, Math.PI * 2);
          g.rect(kx - 5 - pad, top + 36, 10 + 2 * pad, bot - top - 40 + pad);
          g.rect(kx + 5, bot - 30 - pad, 12 + pad, 8 + 2 * pad);
          g.rect(kx + 5, bot - 14 - pad, 9 + pad, 7 + 2 * pad);
        };
        if (coat > 0.2) {
          keyBody(coat);
          g.fillStyle = metCol;
          g.fill();
        }
        keyBody(0);
        g.fillStyle = th.dark ? withAlpha(th.muted, 0.8) : withAlpha(th.text, 0.35);
        g.fill();
        g.beginPath();
        g.arc(kx, top + 22, 6, 0, Math.PI * 2);
        g.fillStyle = th.bg;
        g.fill();
      }
      if (beaker) g.drawImage(beaker, bx, by, bw, bh);
      // Quelle und Leitungen
      const sy = scene.y + (wide ? 34 : 62);
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ax, top);
      g.lineTo(ax, sy);
      g.lineTo(scene.x + scene.w / 2 - 14, sy);
      g.moveTo(scene.x + scene.w / 2 + 14, sy);
      g.lineTo(kx, sy);
      g.lineTo(kx, top);
      g.stroke();
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(scene.x + scene.w / 2 - 6, sy - 14);
      g.lineTo(scene.x + scene.w / 2 - 6, sy + 14);
      g.stroke();
      g.lineWidth = 6;
      g.beginPath();
      g.moveTo(scene.x + scene.w / 2 + 6, sy - 8);
      g.lineTo(scene.x + scene.w / 2 + 6, sy + 8);
      g.stroke();
      text(g, '+', scene.x + scene.w / 2 - 18, sy - 14, { font: `700 13px ${th.font}`, color: th.muted });
      text(g, '−', scene.x + scene.w / 2 + 18, sy - 14, { font: `700 13px ${th.font}`, color: th.muted });
      text(g, `${fmt.num(p.gi, 1)} A`, scene.x + scene.w / 2, sy + 28, { font: `700 12px ${th.font}`, color: th.muted });
      // Ionen wandern zum Minuspol
      const ion = met === 'cu' ? 'Cu²⁺' : met === 'ag' ? 'Ag⁺' : 'Ni²⁺';
      const n = 14;
      const speed = 0.08 + p.gi * 0.08;
      for (let i = 0; i < n; i++) {
        const f = (hash(i) + animT * speed) % 1;
        const x = ax + 14 + f * (kx - ax - 34);
        const y = by + bh * 0.25 + hash(i + 50) * (bh * 0.65);
        g.beginPath();
        g.arc(x, y, 4, 0, Math.PI * 2);
        g.fillStyle = metCol;
        g.fill();
      }
      text(g, ion, (ax + kx) / 2, by + bh * 0.2, { font: `700 12px ${th.font}`, color: th.text });
      text(g, ctx.t('gAnode'), ax, by + bh + 16, { font: `600 12px ${th.font}`, color: th.muted });
      text(g, ctx.t('gKey'), kx, by + bh + 16, { font: `600 12px ${th.font}`, color: th.muted });
      text(g, tr('gAfter', { t: fmt.num(p.gt * prog, 0), m: fmt.num(m, 2) }), r.x + 14, r.y + 18, { font: `800 15px ${th.font}`, color: th.series[2]!, align: 'left' });
      if (wide) {
        // Masse über der Zeit
        const cx0 = r.x + r.w * 0.66;
        const cw = r.w * 0.3;
        const cy0 = r.y + r.h * 0.25;
        const ch = r.h * 0.5;
        const mMax = platedMass(3, 180, met);
        // Vergleich: größter Strom gestrichelt
        g.strokeStyle = withAlpha(th.muted, 0.6);
        g.lineWidth = 1.5;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.moveTo(cx0, cy0 + ch);
        g.lineTo(cx0 + cw, cy0);
        g.stroke();
        g.setLineDash([]);
        text(g, '3 A', cx0 + cw - 14, cy0 - 10, { font: `500 11px ${th.font}`, color: th.muted });
        text(g, `${fmt.num(mMax, 1)} g`, cx0 - 26, cy0 + 14, { font: `500 11px ${th.font}`, color: th.muted });
        g.strokeStyle = th.muted;
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(cx0, cy0);
        g.lineTo(cx0, cy0 + ch);
        g.lineTo(cx0 + cw, cy0 + ch);
        g.stroke();
        g.strokeStyle = metCol;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(cx0, cy0 + ch);
        g.lineTo(cx0 + (cw * p.gt * prog) / 180, cy0 + ch - (ch * m) / mMax);
        g.stroke();
        const ex = cx0 + (cw * p.gt * prog) / 180;
        const ey = cy0 + ch - (ch * m) / mMax;
        g.beginPath();
        g.arc(ex, ey, 4, 0, Math.PI * 2);
        g.fillStyle = metCol;
        g.fill();
        text(g, `${fmt.num(p.gi, 1)} A`, ex + 8, ey - 10, { font: `700 11px ${th.font}`, color: th.text, align: 'left' });
        text(g, 'm', cx0 - 10, cy0, { font: `700 12px ${th.font}`, color: th.muted });
        text(g, 't', cx0 + cw, cy0 + ch + 14, { font: `700 12px ${th.font}`, color: th.muted });
        text(g, '180 min', cx0 + cw - 20, cy0 + ch + 30, { font: `500 11px ${th.font}`, color: th.muted });
      }
    }

    /* ---------- Schrottkran ---------- */
    let craneY = 0;
    function drawCrane(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const wide = r.w >= 520;
      const scene: Rect = wide ? { x: r.x, y: r.y, w: r.w * 0.6, h: r.h } : { x: r.x, y: r.y, w: r.w, h: r.h * 0.68 };
      const F = holdForce(p.kn, p.ki);
      const G = p.kl * 9.81;
      const lifts = p.ki > 0 && F > G;
      const ground = scene.y + scene.h - 16;
      scenePhoto('scrapyard', scene);
      const sc = Math.max(1, Math.min(1.8, scene.h / 320));
      // Kran: Foto (Seil am Ausleger senkrecht über dem Schrott) oder gezeichneter Gittermast
      let armY = scene.y + 44;
      const cx = scene.x + scene.w * 0.6;
      // Im Foto hängt das Seil bei x = 933 unter der Laufkatze (y = 338); Haken und Seil sind entfernt.
      const kS = Math.min((ground - scene.y - 40) / CRANE_CROP.h, (cx - scene.x - 4) / (933 - CRANE_CROP.x));
      const cranePhoto = cutout('crane', CRANE_CROP, CRANE_CROP.w * kS, CRANE_CROP.h * kS);
      if (cranePhoto) {
        const left = cx - (933 - CRANE_CROP.x) * kS;
        const ctop = ground - CRANE_CROP.h * kS;
        g.drawImage(cranePhoto, left, ctop, CRANE_CROP.w * kS, CRANE_CROP.h * kS);
        armY = ctop + (338 - CRANE_CROP.y) * kS - 6;
      } else {
        const mx0 = scene.x + 30;
        const mw0 = 18;
        const steel = th.series[3]!;
        g.strokeStyle = steel;
        g.lineWidth = 2;
        g.strokeRect(mx0, armY, mw0, ground - armY);
        g.beginPath();
        for (let y = armY; y < ground - 4; y += mw0) {
          g.moveTo(mx0, y);
          g.lineTo(mx0 + mw0, y + mw0);
          g.moveTo(mx0 + mw0, y);
          g.lineTo(mx0, y + mw0);
        }
        g.stroke();
        // Ausleger als Fachwerk
        const jx1 = cx + 30;
        g.strokeRect(mx0 - 20, armY - 12, jx1 - mx0 + 20, 12);
        g.beginPath();
        for (let x = mx0; x < jx1 - 6; x += 14) {
          g.moveTo(x, armY);
          g.lineTo(x + 7, armY - 12);
          g.lineTo(x + 14, armY);
        }
        g.stroke();
        g.fillStyle = withAlpha(th.text, 0.6);
        g.fillRect(mx0 - 26, armY - 8, 18, 22);
        // Führerhaus
        roundRect(g, mx0 + mw0, armY + 6, 26, 22, 4);
        g.fillStyle = steel;
        g.fill();
        g.fillStyle = withAlpha('#cfe6ff', 0.9);
        g.fillRect(mx0 + mw0 + 12, armY + 10, 10, 9);
        // Laufkatze
        g.fillStyle = withAlpha(th.text, 0.7);
        g.fillRect(cx - 10, armY - 2, 20, 8);
      }
      // Magnet: hängt tiefer, hebt bei genug Kraft
      const pileH = (18 + Math.min(40, p.kl / 30)) * sc;
      const low = ground - pileH - 22;
      const high = armY + 60;
      const magY = low - craneY * (low - high);
      const on = Math.min(1, (p.kn * p.ki) / 5000);
      const mw = 90 * sc;
      // Lasthebemagnet als Foto: Unterkante wie die gezeichnete Scheibe, Ring oben in der Mitte
      const magW = mw * 1.15;
      const magH = (magW * MAGNET_CROP.h) / MAGNET_CROP.w;
      const magPhoto = cutout('liftMagnet', MAGNET_CROP, magW, magH);
      const magTop = magY + 12 * sc - magH;
      g.strokeStyle = withAlpha(th.text, 0.7);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(cx - 3, armY + 6);
      g.lineTo(cx - 3, magPhoto ? magTop + 4 : magY - 18);
      g.moveTo(cx + 3, armY + 6);
      g.lineTo(cx + 3, magPhoto ? magTop + 4 : magY - 18);
      g.stroke();
      if (magPhoto) g.drawImage(magPhoto, cx - magW / 2, magTop, magW, magH);
      else {
        // Aufhängung und Magnetscheibe (Metall mit Glanz)
        g.beginPath();
        g.moveTo(cx, magY - 18);
        g.lineTo(cx - 30 * sc, magY - 10);
        g.moveTo(cx, magY - 18);
        g.lineTo(cx + 30 * sc, magY - 10);
        g.stroke();
        const mg = g.createLinearGradient(0, magY - 10, 0, magY + 12 * sc);
        mg.addColorStop(0, th.dark ? '#8892a2' : '#6b7483');
        mg.addColorStop(0.5, th.dark ? '#c4ccd8' : '#a9b2bf');
        mg.addColorStop(1, th.dark ? '#5d6675' : '#4a515c');
        g.fillStyle = mg;
        roundRect(g, cx - mw / 2, magY - 10, mw, 22 * sc, 6);
        g.fill();
      }
      if (p.ki > 0) {
        if (!magPhoto) {
          g.fillStyle = withAlpha(th.series[3]!, 0.25 + 0.6 * on);
          g.fillRect(cx - mw / 2 + 6, magY - 6, mw - 12, 6);
        }
        // Feldlinien
        g.strokeStyle = withAlpha(th.series[0]!, 0.25 + 0.5 * on);
        g.lineWidth = 1;
        for (let k = 1; k <= 3; k++) {
          g.beginPath();
          g.ellipse(cx, magY + 12 * sc, mw / 2 - 6, (6 + k * 6 * on) * sc, 0, 0, Math.PI);
          g.stroke();
        }
      }
      // Schrotthaufen
      const pileTop = lifts ? magY + 12 * sc : ground - pileH;
      for (let i = 0; i < 12; i++) {
        const w = (14 + hash(i) * 22) * sc;
        const h = (6 + hash(i + 9) * 8) * sc;
        const x = cx + (-46 + hash(i + 20) * 76) * sc;
        const y = pileTop + hash(i + 30) * (pileH - h);
        g.save();
        g.translate(x + w / 2, y + h / 2);
        g.rotate((hash(i + 40) - 0.5) * 0.8);
        const metal = ['#7c8592', '#8f6a4a', '#5f6a78', '#9a7b5a'][i % 4]!;
        g.fillStyle = metal;
        roundRect(g, -w / 2, -h / 2, w, h, 2);
        g.fill();
        g.strokeStyle = withAlpha('#000000', 0.25);
        g.lineWidth = 1;
        g.stroke();
        g.restore();
      }
      floorLine(g, scene.x + 8, scene.x + scene.w - 8, ground);
      sceneLabel(`${fmt.num(p.kl, 0)} kg`, Math.min(scene.x + scene.w - 44, cx + mw / 2 + 39), pileTop + pileH / 2, th.text);
      const msg = p.ki <= 0 ? ctx.t('kOff') : lifts ? ctx.t('kLift') : ctx.t('kDrop');
      sceneLabel(msg, scene.x + scene.w / 2, scene.y + 16, lifts ? th.series[2]! : th.text, 14);
      // Balken Kraft gegen Gewicht
      const bars: Rect = wide ? { x: r.x + r.w * 0.66, y: r.y + r.h * 0.3, w: r.w * 0.3, h: 120 } : { x: r.x + 24, y: r.y + r.h * 0.74, w: r.w - 48, h: r.h * 0.22 };
      const max = Math.max(F, G, 1) * 1.1;
      const rows: [string, number, string][] = [
        [ctx.t('kForce'), F, th.series[0]!],
        [ctx.t('kWeight'), G, th.series[1]!],
      ];
      drawCard(g, { x: bars.x - 12, y: bars.y - 14, w: bars.w + 24, h: bars.h + 10 }, th, lifts ? th.series[2] : th.series[1]);
      rows.forEach(([lab, v, col], i) => {
        const y = bars.y + i * (bars.h / 2);
        text(g, `${lab}: ${fmt.num(v / 1000, 1)} kN`, bars.x, y + 10, { font: `600 12px ${th.font}`, color: th.text, align: 'left' });
        g.fillStyle = withAlpha(col, 0.75);
        g.fillRect(bars.x, y + 20, (bars.w * v) / max, Math.min(18, bars.h / 2 - 28));
      });
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || ['mode', 'pe', 'fi', 'fehl'].some((k) => changed.has(k))) {
          touched = false;
          tripped = false;
        }
        if (HOME.some((d) => changed.has(d)) && householdCurrent(onList()) <= BREAKER && !tripped) tripped = false;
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
        surface.canvas.setAttribute(
          'aria-label',
          ctx.t(p.mode === 'ueben' ? 'canvasQ' : p.mode === 'gefahr' ? 'canvasG' : p.mode === 'galvanik' ? 'canvasGal' : p.mode === 'kran' ? 'canvasK' : 'canvasW'),
        );
        if (source === 'init' || source === 'replace' || ['mode', 'gmet', 'gi', 'gt'].some((k) => changed.has(k))) animT = 0;
        if (p.mode === 'galvanik' || p.mode === 'kran') {
          if (prefersReducedMotion()) {
            animT = 100;
            craneY = holdForce(p.kn, p.ki) > p.kl * 9.81 && p.ki > 0 ? 1 : 0;
          } else ctx.clock.play();
        }
        updateReadouts();
      },
      action(id) {
        if (id === 'touch') touched = true;
        else if (id === 'reset') {
          touched = false;
          tripped = householdCurrent(onList()) > BREAKER;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        const h = Math.min(dt, 0.05);
        t += h;
        animT += h;
        if (p.mode === 'kran') {
          const goal = p.ki > 0 && holdForce(p.kn, p.ki) > p.kl * 9.81 ? 1 : 0;
          craneY += Math.sign(goal - craneY) * Math.min(Math.abs(goal - craneY), h * (goal > craneY ? 0.5 : 2));
        }
      },
      resetTime() {
        t = 0;
      },
      render() {
        const g0 = surface.begin();
        // Szene wächst mit der Zeichenfläche (Schrift, Linien, Figuren)
        const k = Math.max(1, Math.min(1.6, Math.min(surface.width / 600, surface.height / 360)));
        g0.save();
        g0.scale(k, k);
        const r = { x: 0, y: 0, w: surface.width / k, h: surface.height / k };
        draw(r);
        g0.restore();
      },
      destroy: () => surface.destroy(),
    };

    function draw(r: Rect): void {
      {
        if (p.mode === 'haushalt') return drawHome(r);
        if (p.mode === 'schutz') return drawProtect(r);
        if (p.mode === 'vogel') return drawBird(r);
        if (p.mode === 'ueben') return drawQuiz(r);
        if (p.mode === 'galvanik') return drawPlating(r);
        if (p.mode === 'kran') return drawCrane(r);
        if (p.mode === 'gefahr') drawDanger(r);
        else drawCircuit(r);
      }
    }
  },
});
