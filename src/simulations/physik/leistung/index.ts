import { defineSimulation, drawCard, drawImageFit, drawPerson, drawPersonPhoto, offscreenCanvas, Plot, prefersReducedMotion, type Rect, roundRect, scaledSprite, softShadow, subText, Surface, text, withAlpha } from '../../../sim-core';
import {
  bikeForces,
  bikePower,
  bikeSpeedFor,
  EFFICIENCY,
  efficiencySplit,
  type EffId,
  checkTask,
  DEVICES,
  ETA_HYDRO,
  energyJ,
  floorsFor,
  FLOOR_H,
  HOUSEHOLD_W,
  hydroPower,
  liftSpeed,
  liftTime,
  makeTask,
  power,
  PRICE_KWH,
  PS,
  REFERENCES,
  RISE,
  stairFlights,
  stairPose,
  TREAD,
  toKWh,
  work,
  type DeviceId,
  type PowerTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });
/** Höhe einer Treppenstufe in m. */
const STEP_H = RISE;

/**
 * Schrittposen auf der Treppe in der Reihenfolge eines Schritts (Bildpixel: Scheitel, Ankerfuß).
 * Der Code verteilt jede Stufe gleichmäßig auf alle vorhandenen Posen (4, ohne die Bilder aus
 * Runde 11 nur die beiden letzten).
 */
const STAIR_POSES: { key: string; foot: 'stand' | 'land'; top: number; sole: number; x: number }[] = [
  // beide Füße nebeneinander auf der Stufe (Runde 11)
  { key: 'climber3', foot: 'stand', top: 62, sole: 960, x: 266 },
  // Standbein auf der Stufe, das andere Bein hebt sich (Runde 11)
  { key: 'climber4', foot: 'stand', top: 63, sole: 960, x: 115 },
  // Standbein auf der Stufe, das andere Knie hoch
  { key: 'climber', foot: 'stand', top: 61, sole: 960, x: 125 },
  // abdrücken, der vordere Fuß setzt auf der übernächsten Stufe auf
  { key: 'climber2', foot: 'land', top: 65, sole: 721, x: 395 },
];

/** Treppe links, Vergleichsbalken rechts; schmal: Treppe oben (mehr Höhe für die Treppe). */
function split(w: number, h: number): { scene: Rect; chart: Rect } {
  if (w >= 560) {
    const sw = Math.round(w * 0.58);
    return { scene: { x: 0, y: 0, w: sw, h }, chart: { x: sw, y: 0, w: w - sw, h } };
  }
  const sh = Math.round(h * 0.6);
  return { scene: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w, h: h - sh } };
}

/**
 * Arbeit und Leistung: Wer eine Treppe hinaufläuft, verrichtet Hubarbeit.
 * Die Leistung wird mit Geräten und Maschinen verglichen.
 */
export default defineSimulation({
  id: 'leistung',
  images: {
    construction: 'baustelle.webp',
    reservoir: 'stausee.webp',
    countryside: 'landstrasse.webp',
    bicycle: 'fahrrad.webp',
    kettle: 'wasserkocher.webp',
    // Geräte (Energie im Haushalt) und Glühlampe (Wirkungsgrad); ohne Bilder bleibt die Ansicht wie gezeichnet
    tv: 'fernseher.webp',
    laptop: 'laptop.webp',
    vacuum: 'staubsauger.webp',
    bulb: 'gluehlampe.webp',
    // Person auf der Treppe (Runde 10); ohne Foto die gezeichnete Figur
    climber: 'person-treppe.webp',
    // zweiter Schritt: abdrücken, der vordere Fuß setzt auf der nächsten Stufe auf
    climber2: 'person-treppe-2.webp',
    // von vorn (aus „newtonsche-gesetze“): dreht sich auf dem Podest, steht oben
    front: 'person-vorne.webp',
    // Runde 11: zwei weitere Schrittposen, Terrazzo für Stufen und Podeste, Treppenhaus als Hintergrund
    climber3: 'person-treppe-3.webp',
    climber4: 'person-treppe-4.webp',
    stone: 'stufe-stein.webp',
    // Runde 14: Pelton-Rad von vorn (dreht sich wie die gezeichnete Turbine)
    turbine: 'turbinenrad.webp',
    stairwell: 'treppenhaus.webp',
    crane: 'baukran.webp',
    pallet: 'ziegelpalette.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'treppe' || v.mode === 'heben' || v.mode === 'diagramm' || v.mode === 'wasser' || v.mode === 'fahrrad' || v.mode === 'wirkung',
  layout: { aspect: 1.7, aspectNarrow: 0.8 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Ansicht', 'View'),
      options: [
        { value: 'treppe', label: L('Treppe: deine Leistung', 'Stairs: your power') },
        { value: 'heben', label: L('Heben: Kran und Aufzug', 'Lifting: crane and lift') },
        { value: 'diagramm', label: L('Arbeit-Zeit-Diagramm: zwei Läufer', 'Work–time graph: two runners') },
        { value: 'energie', label: L('Energie im Haushalt', 'Energy at home') },
        { value: 'wasser', label: L('Wasserkraftwerk', 'Hydroelectric plant') },
        { value: 'fahrrad', label: L('Fahrrad: P = F · v', 'Bicycle: P = F · v') },
        { value: 'wirkung', label: L('Wirkungsgrad: Nutzen und Verlust', 'Efficiency: useful and wasted') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'treppe',
      display: 'menu',
    },
    { key: 'm', type: 'number', label: L('Masse', 'Mass'), min: 20, max: 120, step: 1, default: 55, unit: 'kg', visibleIf: (v) => v.mode === 'treppe' || v.mode === 'energie' },
    {
      key: 'h',
      type: 'number',
      label: L('Höhe der Treppe', 'Height of the stairs'),
      min: 1,
      max: 20,
      step: 0.5,
      default: 6,
      unit: 'm',
      visibleIf: (v) => v.mode === 'treppe' || v.mode === 'diagramm',
    },
    { key: 't', type: 'number', label: L('Zeit', 'Time'), min: 2, max: 60, step: 0.5, default: 8, unit: 's', visibleIf: (v) => v.mode === 'treppe' },
    /* Heben */
    { key: 'lm', type: 'number', label: L('Last', 'Load'), min: 50, max: 2000, step: 50, default: 500, unit: 'kg', visibleIf: (v) => v.mode === 'heben' },
    { key: 'lh', type: 'number', label: L('Hubhöhe', 'Lifting height'), min: 2, max: 40, step: 1, default: 12, unit: 'm', visibleIf: (v) => v.mode === 'heben' },
    { key: 'lp', type: 'number', label: L('Motorleistung', 'Motor power'), min: 500, max: 20000, step: 500, default: 5000, unit: 'W', visibleIf: (v) => v.mode === 'heben' },
    /* Diagramm */
    { key: 'ma', type: 'number', label: L('Anna: Masse', 'Anna: mass'), min: 20, max: 120, step: 1, default: 50, unit: 'kg', visibleIf: (v) => v.mode === 'diagramm' },
    { key: 'ta', type: 'number', label: L('Anna: Zeit', 'Anna: time'), min: 2, max: 30, step: 0.5, default: 6, unit: 's', visibleIf: (v) => v.mode === 'diagramm' },
    { key: 'mb', type: 'number', label: L('Ben: Masse', 'Ben: mass'), min: 20, max: 120, step: 1, default: 80, unit: 'kg', visibleIf: (v) => v.mode === 'diagramm' },
    { key: 'tb', type: 'number', label: L('Ben: Zeit', 'Ben: time'), min: 2, max: 30, step: 0.5, default: 10, unit: 's', visibleIf: (v) => v.mode === 'diagramm' },
    /* Energie */
    {
      key: 'dv',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'handy', label: L('Handy laden (15 W)', 'Charging a phone (15 W)') },
        { value: 'laptop', label: L('Laptop (50 W)', 'Laptop (50 W)') },
        { value: 'tv', label: L('Fernseher (100 W)', 'TV (100 W)') },
        { value: 'staub', label: L('Staubsauger (700 W)', 'Vacuum cleaner (700 W)') },
        { value: 'kocher', label: L('Wasserkocher (2000 W)', 'Kettle (2000 W)') },
        { value: 'wasch', label: L('Waschmaschine (2200 W)', 'Washing machine (2200 W)') },
      ],
      default: 'tv',
      display: 'menu',
      visibleIf: (v) => v.mode === 'energie',
    },
    { key: 'dur', type: 'number', label: L('Laufzeit', 'Running time'), min: 1, max: 240, step: 1, default: 60, unit: 'min', visibleIf: (v) => v.mode === 'energie' },
    /* Wasser */
    { key: 'q', type: 'number', label: L('Wassermenge pro Sekunde', 'Water flow per second'), min: 0.5, max: 100, step: 0.5, default: 10, unit: 'm³/s', visibleIf: (v) => v.mode === 'wasser' },
    { key: 'wh', type: 'number', label: L('Fallhöhe', 'Head (drop height)'), min: 2, max: 300, step: 1, default: 20, unit: 'm', visibleIf: (v) => v.mode === 'wasser' },
    /* Übung */
    { key: 'bm', type: 'number', label: L('Masse Fahrer + Rad', 'Mass rider + bike'), min: 50, max: 120, step: 1, default: 85, unit: 'kg', visibleIf: (v) => v.mode === 'fahrrad' },
    { key: 'bs', type: 'number', label: L('Steigung', 'Gradient'), min: 0, max: 15, step: 0.5, default: 5, unit: '%', visibleIf: (v) => v.mode === 'fahrrad' },
    { key: 'bv', type: 'number', label: L('Tempo', 'Speed'), min: 5, max: 40, step: 1, default: 15, unit: 'km/h', visibleIf: (v) => v.mode === 'fahrrad' },
    {
      key: 'eff',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'gluehlampe', label: L('Glühlampe', 'incandescent bulb') },
        { value: 'led', label: L('LED-Lampe', 'LED lamp') },
        { value: 'motor', label: L('Elektromotor', 'electric motor') },
        { value: 'auto', label: L('Benzinmotor', 'petrol engine') },
        { value: 'kohle', label: L('Kohlekraftwerk', 'coal power plant') },
        { value: 'solar', label: L('Solarzelle', 'solar cell') },
        { value: 'mensch', label: L('Mensch (Muskeln)', 'human (muscles)') },
      ],
      default: 'gluehlampe',
      display: 'menu',
      visibleIf: (v) => v.mode === 'wirkung',
    },
    { key: 'pin', type: 'number', label: L('Aufgenommene Leistung', 'Power taken in'), min: 10, max: 2000, step: 10, default: 60, unit: 'W', visibleIf: (v) => v.mode === 'wirkung' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'heben'
      ? L(
          'Die Arbeit hängt nur von Last und Höhe ab. Die Motorleistung bestimmt, wie schnell es geht. Drücke Start.',
          'The work depends only on load and height. The motor power decides how fast it goes. Press play.',
        )
      : v.mode === 'diagramm'
        ? L('Je steiler die Gerade im Arbeit-Zeit-Diagramm, desto größer die Leistung. Drücke Start.', 'The steeper the line in the work–time graph, the greater the power. Press play.')
        : v.mode === 'energie'
          ? L(
              'Energie = Leistung · Zeit. Wie oft müsstest du ein Stockwerk hochsteigen, um diese Energie selbst aufzubringen?',
              'Energy = power · time. How many floors would you have to climb to supply this energy yourself?',
            )
          : v.mode === 'wasser'
            ? L(
                'Jede Sekunde fällt Wasser die Fallhöhe hinunter. Mehr Wasser oder mehr Höhe bedeutet mehr Leistung.',
                'Every second water falls down the head. More water or more height means more power.',
              )
            : v.mode === 'ueben'
              ? L('Gib die Zahl oder die Nummer der Antwort ein und drücke „Prüfen“.', 'Enter the number or the number of the answer and press “Check”.')
              : L(
                  'Miss an einer Treppe: Höhe (Stufen zählen, je etwa 17 cm), Zeit und deine Masse. Drücke Start und vergleiche deine Leistung mit Geräten.',
                  'Measure on real stairs: height (count the steps, about 17 cm each), time and your mass. Press play and compare your power with devices.',
                ),
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'W', label: L('Hubarbeit', 'Work done lifting'), spoiler: true },
    { key: 'P', label: L('Leistung', 'Power'), spoiler: true },
    { key: 'cmp', label: L('Vergleich', 'Comparison') },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'gehen', label: L('Gemütlich gehen', 'Walking calmly'), values: { mode: 'treppe', m: 55, h: 6, t: 15 } },
    { id: 'rennen', label: L('Hochrennen', 'Running up'), values: { mode: 'treppe', m: 55, h: 6, t: 5 } },
    { id: 'turm', label: L('Kirchturm (20 m)', 'Church tower (20 m)'), values: { mode: 'treppe', m: 70, h: 20, t: 60 } },
    { id: 'kran', label: L('Baukran: 1 t auf 20 m', 'Tower crane: 1 t up 20 m'), values: { mode: 'heben', lm: 1000, lh: 20, lp: 10000 } },
    { id: 'aufzug', label: L('Aufzug mit 8 Personen', 'Lift with 8 people'), values: { mode: 'heben', lm: 600, lh: 15, lp: 6000 } },
    { id: 'schwach', label: L('Schwacher Motor: gleiche Arbeit, mehr Zeit', 'Weak motor: same work, more time'), values: { mode: 'heben', lm: 600, lh: 15, lp: 1000 } },
    { id: 'zwei', label: L('Anna gegen Ben', 'Anna versus Ben'), values: { mode: 'diagramm', h: 6, ma: 50, ta: 6, mb: 80, tb: 10 } },
    { id: 'gleich', label: L('Gleiche Leistung, andere Zeit', 'Same power, different time'), values: { mode: 'diagramm', h: 6, ma: 40, ta: 5, mb: 80, tb: 10 } },
    { id: 'handy', label: L('Handy laden: 2 Stunden', 'Charging a phone: 2 hours'), values: { mode: 'energie', dv: 'handy', dur: 120, m: 55 } },
    { id: 'tv', label: L('Fernsehabend', 'An evening of TV'), values: { mode: 'energie', dv: 'tv', dur: 180, m: 55 } },
    { id: 'tee', label: L('Wasserkocher: 3 Minuten', 'Kettle: 3 minutes'), values: { mode: 'energie', dv: 'kocher', dur: 3, m: 55 } },
    { id: 'bach', label: L('Kleines Wasserrad am Bach', 'Small water wheel on a stream'), values: { mode: 'wasser', q: 0.5, wh: 3 } },
    { id: 'fluss', label: L('Flusskraftwerk', 'River power plant'), values: { mode: 'wasser', q: 100, wh: 10 } },
    { id: 'stausee', label: L('Stausee in den Alpen', 'Alpine reservoir'), values: { mode: 'wasser', q: 20, wh: 300 } },
    { id: 'flach', label: L('Fahrrad in der Ebene, 20 km/h', 'Bicycle on the flat, 20 km/h'), values: { mode: 'fahrrad', bm: 85, bs: 0, bv: 20 } },
    { id: 'berg', label: L('Fahrrad bergauf, 8 %', 'Bicycle uphill, 8 %'), values: { mode: 'fahrrad', bm: 85, bs: 8, bv: 12 } },
    { id: 'schnell', label: L('Schnell in der Ebene: Luftwiderstand', 'Fast on the flat: air resistance'), values: { mode: 'fahrrad', bm: 85, bs: 0, bv: 35 } },
    { id: 'gluehlampe', label: L('Glühlampe: 95 % Wärme', 'Incandescent bulb: 95 % heat'), values: { mode: 'wirkung', eff: 'gluehlampe', pin: 60 } },
    { id: 'led', label: L('LED-Lampe', 'LED lamp'), values: { mode: 'wirkung', eff: 'led', pin: 10 } },
    { id: 'emotor', label: L('Elektromotor gegen Benzinmotor', 'Electric motor versus petrol engine'), values: { mode: 'wirkung', eff: 'motor', pin: 1000 } },
    { id: 'quiz', label: L('Üben: sechs Aufgabenarten', 'Practice: six kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasF: 'Ein Fahrrad fährt einen Hang hinauf; Pfeile zeigen Hangabtrieb, Rollreibung und Luftwiderstand, dazu die nötige Leistung und ein Diagramm über dem Tempo',
      canvasW: 'Energieflussdiagramm: Die aufgenommene Leistung teilt sich in Nutzen und Wärmeverlust',
      fForce: 'Kraft gegen die Fahrt: {F} N (Hang {h} N, Rollen {r} N, Luft {a} N)',
      fPower: 'Leistung P = F · v ≈ {P} W',
      fCompare: 'Mit 150 W Dauerleistung schaffst du hier etwa {v} km/h',
      fInfo: 'Bergauf kostet vor allem der Hangabtrieb, in der Ebene bei hohem Tempo der Luftwiderstand (wächst mit v²). Ein E-Bike hilft mit bis zu 250 W.',
      fHang: 'Hang',
      fRoll: 'Rollen',
      fAir: 'Luft',
      fAxisV: 'v in km/h',
      fAxisP: 'P in W',
      wUse: 'Nutzen ({kind}): {u} W',
      wLoss: 'Verlust (Wärme): {l} W',
      wEta: 'Wirkungsgrad η = {e} %',
      effInfo: 'Der Wirkungsgrad ist der Anteil der aufgenommenen Energie, der genutzt wird: η = P_nutz : P_auf. Der Rest wird zu Wärme – Energie geht nie verloren, sie wird nur entwertet.',
      wIn: 'aufgenommen',
      canvas: 'Eine Person läuft eine Treppe hinauf, Höhe und Zeit sind angegeben; daneben ein Balkendiagramm, das die Leistung mit Geräten und Maschinen vergleicht',
      WVal: 'W = m·g·h ≈ {W} J',
      PVal: 'P = W/t ≈ {P} W ({ps} PS)',
      cmpVal: 'so viel wie {n} LED-Lampen',
      you: 'du',
      steps: '{n} Stufen',
      axis: 'Leistung in W (jeder Strich: zehnmal so viel)',
      axisShort: 'Leistung in W (Zehnerschritte)',
      canvasH: 'Ein Kran hebt eine Last; daneben Arbeit, Leistung, Zeit und Hubgeschwindigkeit',
      canvasD: 'Arbeit-Zeit-Diagramm für zwei Personen, die eine Treppe hinauflaufen; die Steigung der Geraden ist die Leistung',
      canvasE: 'Energie eines Haushaltsgeräts, umgerechnet in Kosten und in Stockwerke, die man dafür hochsteigen müsste',
      canvasWa: 'Wasserkraftwerk: Wasser fällt aus einem Stausee auf eine Turbine; daneben Leistung und versorgte Haushalte',
      canvasQ: 'Übungsaufgabe zu Arbeit und Leistung mit Rückmeldung und Punktestand',
      hW: 'Arbeit W = m·g·h ≈ {W}',
      hT: 'Zeit t = W : P ≈ {t} s',
      hV: 'Hubgeschwindigkeit v = P : (m·g) ≈ {v} m/s',
      hInfo: 'Doppelte Leistung heißt: gleiche Arbeit in der halben Zeit.',
      dA: 'Anna',
      dB: 'Ben',
      dAxisT: 't in s',
      dAxisW: 'W in kJ',
      dStronger: '{who} hat die größere Leistung.',
      dSame: 'Beide haben (fast) die gleiche Leistung.',
      dInfo: 'Die Steigung der Geraden ist Arbeit pro Zeit, also die Leistung.',
      eE: 'E = P·t = {kWh} kWh = {kJ} kJ',
      eCost: 'Kosten bei 0,35 € pro kWh: {c} €',
      eFloors: 'So oft müsstest du ein Stockwerk ({fh} m) hochsteigen: {n}',
      eFloorsShort: 'Stockwerke hochsteigen',
      eInfo: 'Ein Mensch leistet auf Dauer etwa 100 W – Strom aus der Steckdose ist sehr billige Arbeit.',
      wP: 'Leistung ≈ {P}',
      wHH: 'reicht für etwa {n} Haushalte',
      wInfo: 'P = η·ρ·Q·g·h mit Wirkungsgrad η ≈ 85 %. Ein Haushalt braucht im Mittel etwa 400 W.',
      wLake: 'Stausee',
      wTurb: 'Turbine',
      qTitle: 'Aufgabe {n}',
      qYour: 'Deine Antwort: {a}',
      qHow: 'Gib die Nummer der richtigen Antwort ein.',
      qHowNum: 'Gib die Zahl ein (ohne Einheit).',
      qBad: 'Bitte eine Zahl eingeben.',
      qOk: 'Richtig!',
      qNo: 'Leider falsch. Versuch es noch einmal.',
      qSol: 'Lösung',
      qScore: '{k} von {n} richtig, {s} in Folge',
    },
    en: {
      canvasF: 'A bicycle rides up a slope; arrows show the downhill force, rolling resistance and air resistance, with the power needed and a graph against speed',
      canvasW: 'Energy flow diagram: the power taken in splits into useful output and heat loss',
      fForce: 'force against the ride: {F} N (slope {h} N, rolling {r} N, air {a} N)',
      fPower: 'power P = F · v ≈ {P} W',
      fCompare: 'with 150 W of sustained power you manage about {v} km/h here',
      fInfo: 'Uphill most of the effort goes into the downhill force, on the flat at high speed into air resistance (grows with v²). An e-bike helps with up to 250 W.',
      fHang: 'slope',
      fRoll: 'rolling',
      fAir: 'air',
      fAxisV: 'v in km/h',
      fAxisP: 'P in W',
      wUse: 'useful ({kind}): {u} W',
      wLoss: 'loss (heat): {l} W',
      wEta: 'efficiency η = {e} %',
      effInfo: 'Efficiency is the share of the energy taken in that is put to use: η = P_useful / P_in. The rest becomes heat – energy is never lost, it just becomes less useful.',
      wIn: 'taken in',
      canvas: 'A person runs up a staircase, height and time are given; next to it a bar chart comparing the power with devices and machines',
      WVal: 'W = m·g·h ≈ {W} J',
      PVal: 'P = W/t ≈ {P} W ({ps} hp)',
      cmpVal: 'as much as {n} LED lamps',
      you: 'you',
      steps: '{n} steps',
      axis: 'power in W (each mark: ten times as much)',
      axisShort: 'power in W (steps of ten)',
      canvasH: 'A crane lifts a load; next to it work, power, time and lifting speed',
      canvasD: 'Work–time graph for two people running up the stairs; the slope of each line is the power',
      canvasE: 'Energy of a household device, converted into cost and into floors you would have to climb for it',
      canvasWa: 'Hydroelectric plant: water falls from a reservoir onto a turbine; next to it the power and the number of households supplied',
      canvasQ: 'Practice task on work and power with feedback and score',
      hW: 'Work W = m·g·h ≈ {W}',
      hT: 'Time t = W / P ≈ {t} s',
      hV: 'Lifting speed v = P / (m·g) ≈ {v} m/s',
      hInfo: 'Twice the power means: the same work in half the time.',
      dA: 'Anna',
      dB: 'Ben',
      dAxisT: 't in s',
      dAxisW: 'W in kJ',
      dStronger: '{who} has the greater power.',
      dSame: 'Both have (almost) the same power.',
      dInfo: 'The slope of the line is work per time, i.e. the power.',
      eE: 'E = P·t = {kWh} kWh = {kJ} kJ',
      eCost: 'Cost at €0.35 per kWh: €{c}',
      eFloors: 'Floors ({fh} m) you would have to climb: {n}',
      eFloorsShort: 'floors to climb',
      eInfo: 'A person can deliver about 100 W for a long time – electricity from the socket is very cheap work.',
      wP: 'Power ≈ {P}',
      wHH: 'enough for about {n} households',
      wInfo: 'P = η·ρ·Q·g·h with efficiency η ≈ 85 %. A household needs about 400 W on average.',
      wLake: 'reservoir',
      wTurb: 'turbine',
      qTitle: 'Task {n}',
      qYour: 'Your answer: {a}',
      qHow: 'Enter the number of the correct answer.',
      qHowNum: 'Enter the number (without unit).',
      qBad: 'Please enter a number.',
      qOk: 'Correct!',
      qNo: 'Not quite. Try again.',
      qSol: 'Solution',
      qScore: '{k} of {n} correct, {s} in a row',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    // Bei großer Fläche alles gleichmäßig größer zeichnen (Schrift, Linien)
    surface.autoZoom(700, 380);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number> = {}) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    let t = 0;
    let done = true;

    /* Übung */
    let task: PowerTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };
    /* Turbine und Wasser */
    let phase = 0;

    /** Leistung mit passender Einheit (W, kW, MW). */
    const watts = (P: number) => (P >= 1e6 ? `${fmt.num(P / 1e6, 1)} MW` : P >= 1e4 ? `${fmt.num(P / 1e3, 0)} kW` : P >= 1e3 ? `${fmt.num(P / 1e3, 1)} kW` : `${fmt.num(P, 0)} W`);
    const joules = (W: number) => (W >= 1e6 ? `${fmt.num(W / 1e6, 2)} MJ` : W >= 1e4 ? `${fmt.num(W / 1e3, 0)} kJ` : `${fmt.num(W, 0)} J`);
    const hidden = () => ctx.hidden;

    function updateReadouts(): void {
      for (const k of ['W', 'P', 'cmp', 'info']) ctx.readout(k, null);
      if (p.mode === 'heben') {
        ctx.readout('W', tr('hW', { W: joules(work(p.lm, p.lh)) }));
        ctx.readout('P', tr('hT', { t: fmt.num(liftTime(p.lm, p.lh, p.lp), 1) }));
        ctx.readout('cmp', tr('hV', { v: fmt.num(liftSpeed(p.lm, p.lp), 2) }));
        ctx.readout('info', ctx.t('hInfo'));
        return;
      }
      if (p.mode === 'diagramm') {
        const PA = power(p.ma, p.h, p.ta);
        const PB = power(p.mb, p.h, p.tb);
        ctx.readout('W', `${ctx.t('dA')}: ${joules(work(p.ma, p.h))}, ${ctx.t('dB')}: ${joules(work(p.mb, p.h))}`);
        ctx.readout('P', `${ctx.t('dA')}: ${fmt.num(PA, 0)} W, ${ctx.t('dB')}: ${fmt.num(PB, 0)} W`);
        ctx.readout('cmp', Math.abs(PA - PB) < 0.02 * Math.max(PA, PB) ? ctx.t('dSame') : tr('dStronger', { who: ctx.t(PA > PB ? 'dA' : 'dB') }));
        ctx.readout('info', ctx.t('dInfo'));
        return;
      }
      if (p.mode === 'energie') {
        const E = energyJ(DEVICES[p.dv as DeviceId].P, p.dur);
        ctx.readout('W', tr('eE', { kWh: fmt.num(toKWh(E), 3), kJ: fmt.num(E / 1000, 0) }));
        ctx.readout('P', tr('eCost', { c: fmt.fixed(toKWh(E) * PRICE_KWH, 2) }));
        ctx.readout('cmp', tr('eFloors', { fh: FLOOR_H, n: fmt.num(floorsFor(E, p.m), 0) }));
        ctx.readout('info', ctx.t('eInfo'));
        return;
      }
      if (p.mode === 'wasser') {
        const P = hydroPower(p.q, p.wh);
        ctx.readout('P', tr('wP', { P: watts(P) }));
        ctx.readout('cmp', tr('wHH', { n: fmt.num(P / HOUSEHOLD_W, 0) }));
        ctx.readout('info', ctx.t('wInfo'));
        return;
      }
      if (p.mode === 'fahrrad') {
        const v = p.bv / 3.6;
        const f = bikeForces(p.bm, p.bs, v);
        ctx.readout('W', tr('fForce', { F: fmt.num(f.total, 0), h: fmt.num(f.hang, 0), r: fmt.num(f.roll, 0), a: fmt.num(f.air, 0) }));
        ctx.readout('P', tr('fPower', { P: fmt.num(bikePower(p.bm, p.bs, v), 0) }));
        ctx.readout('cmp', tr('fCompare', { v: fmt.num(bikeSpeedFor(150, p.bm, p.bs) * 3.6, 0) }));
        ctx.readout('info', ctx.t('fInfo'));
        return;
      }
      if (p.mode === 'wirkung') {
        const e = EFFICIENCY[p.eff as EffId];
        const sp = efficiencySplit(p.eff as EffId, p.pin);
        ctx.readout('W', tr('wEta', { e: fmt.num(e.eta * 100, 0) }));
        ctx.readout('P', tr('wUse', { kind: ctx.lang === 'de' ? e.useDe : e.useEn, u: fmt.num(sp.use, 0) }));
        ctx.readout('cmp', tr('wLoss', { l: fmt.num(sp.loss, 0) }));
        ctx.readout('info', ctx.t('effInfo'));
        return;
      }
      if (p.mode === 'ueben') {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.all, s: score.streak }));
        return;
      }
      const P = power(p.m, p.h, p.t);
      ctx.readout('W', tr('WVal', { W: fmt.num(work(p.m, p.h), 0) }));
      ctx.readout('P', tr('PVal', { P: fmt.num(P, 0), ps: fmt.num(P / PS, 2) }));
      ctx.readout('cmp', tr('cmpVal', { n: fmt.num(P / 10, 0) }));
    }

    /**
     * Treppenhaus im Schrägbild: Läufe mit echten Stufen (17 cm hoch, 28 cm tief), nach
     * höchstens 11 Stufen ein Wendepodest. Vordere Läufe steigen nach rechts, die hinteren
     * (um die Laufbreite nach hinten versetzt) nach links. Die Kamera folgt der Person.
     */
    function drawStairs(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const n = Math.max(1, Math.round(p.h / STEP_H));
      const flights = stairFlights(n);
      const twoWay = flights.length > 1;
      const D = 0.9; // Podesttiefe
      const WF = 1.1; // Laufbreite
      const GAP = 0.12; // Treppenauge
      const SL = 0.2; // Dicke von Podest und Laufplatte
      const CX = 0.36; // Schrägbild: Tiefe nach links oben
      const CZ = 0.22;
      const dBack = WF + GAP;
      const dMax = twoWay ? dBack + WF : WF;
      const xL = D;
      const xR = xL + (flights[0]! - 1) * TREAD;
      const padL = 10;
      const padR = 54;
      const padT = 30;
      const padB = 26;
      const worldW = xR + D + dMax * CX;
      const s = Math.max(20, Math.min((r.w - padL - padR) / worldW, (0.5 * (r.h - padT - padB)) / 1.75));
      const u = done ? 1 : Math.min(1, t / p.t);
      const pose = stairPose(flights, u);
      const top = n * RISE;
      // Kamera: Füße etwas unter der Mitte, unten Erdgeschoss, oben das letzte Podest
      const VH = (r.h - padT - padB) / s;
      const zb = Math.max(0, Math.min(pose.z + 1.0 - VH * 0.5, top + 2.1 + dMax * CZ - VH));
      const X = (x: number, d: number) => r.x + padL + (x - d * CX + dMax * CX) * s;
      const Y = (z: number, d: number) => r.y + r.h - padB - (z - zb + d * CZ) * s;
      // Stein: Terrazzo-Foto als Muster (Trittfläche hell, Setzstufe und Seiten abgedunkelt);
      // ohne Foto flache Grautöne
      const stoneImg = ctx.images.get('stone');
      let stone: CanvasPattern | null = null;
      if (stoneImg) {
        const tile = Math.max(48, Math.round(0.8 * s));
        stone = g.createPattern(scaledSprite(stoneImg, tile, tile, surface.dpr), 'repeat');
        stone?.setTransform(new DOMMatrix().scale(1 / surface.dpr));
      }
      const darkVeil = th.dark ? withAlpha(th.bg, 0.5) : null;
      const layers = (flat: string, shade: number): (string | CanvasPattern)[] =>
        stone ? [stone, ...(shade ? [withAlpha(th.text, shade)] : []), ...(darkVeil ? [darkVeil] : [])] : [flat];
      const tread = layers(withAlpha(th.muted, 0.13), 0);
      const riser = layers(withAlpha(th.muted, 0.42), 0.26);
      const side = layers(withAlpha(th.muted, 0.27), 0.13);
      const edge = withAlpha(th.text, 0.5);
      const fillAll = (fills: (string | CanvasPattern)[]) => {
        for (const f of fills) {
          g.fillStyle = f;
          g.fill();
        }
      };
      const quad = (pts: [number, number, number][], fills: (string | CanvasPattern)[]) => {
        g.beginPath();
        pts.forEach(([x, z, d], i) => (i ? g.lineTo(X(x, d), Y(z, d)) : g.moveTo(X(x, d), Y(z, d))));
        g.closePath();
        fillAll(fills);
        g.stroke();
      };
      // Lauf k: Richtung, Startkante, Tiefe und Grundhöhe (in Stufen)
      const info = flights.map((f, k) => {
        const dir = k % 2 === 0 ? 1 : -1;
        const base = flights.slice(0, k).reduce((a, b) => a + b, 0);
        return { f, dir, xs: dir > 0 ? xL : xR, d0: dir > 0 ? 0 : dBack, base };
      });
      const riserX = (k: number, j: number) => info[k]!.xs + info[k]!.dir * (j - 1) * TREAD;
      const footX = (k: number, j: number) => info[k]!.xs + info[k]!.dir * (j - 0.5) * TREAD;
      /** Platte (Boden oder Podest): Oberseite hell, Vorderkante und linke Stirnseite dunkler. */
      const slab = (x0: number, x1: number, z: number, d0: number, d1: number) => {
        quad([[x0, z, d0], [x1, z, d0], [x1, z, d1], [x0, z, d1]], tread);
        quad([[x0, z - SL, d0], [x0, z - SL, d1], [x0, z, d1], [x0, z, d0]], riser);
        quad([[x0, z, d0], [x1, z, d0], [x1, z - SL, d0], [x0, z - SL, d0]], side);
      };
      const drawFlight = (k: number) => {
        const { f, dir, d0, base } = info[k]!;
        const d1 = d0 + WF;
        for (let j = 1; j <= f; j++) {
          const xa = riserX(k, j);
          const z0 = (base + j - 1) * RISE;
          // Setzstufe (nur die zur Kamera gewandte Seite ist sichtbar) und Trittfläche
          if (dir > 0) quad([[xa, z0, d0], [xa, z0 + RISE, d0], [xa, z0 + RISE, d1], [xa, z0, d1]], riser);
          if (j < f) quad([[xa, z0 + RISE, d0], [xa + dir * TREAD, z0 + RISE, d0], [xa + dir * TREAD, z0 + RISE, d1], [xa, z0 + RISE, d1]], tread);
        }
        // Seitenansicht des Laufs (Sägezahn oben, schräge Laufplatte unten)
        const xe = riserX(k, f);
        const pts: [number, number][] = [[info[k]!.xs - dir * TREAD, base * RISE - SL]];
        for (let j = 1; j <= f; j++) {
          const xa = riserX(k, j);
          pts.push([xa, (base + j - 1) * RISE], [xa, (base + j) * RISE]);
          if (j < f) pts.push([xa + dir * TREAD, (base + j) * RISE]);
        }
        pts.push([xe, (base + f) * RISE - SL]);
        g.beginPath();
        pts.forEach(([x, z], i) => (i ? g.lineTo(X(x, d0), Y(z, d0)) : g.moveTo(X(x, d0), Y(z, d0))));
        g.closePath();
        fillAll(side);
        g.stroke();
      };
      const drawRail = (k: number) => {
        const { f, base, d0 } = info[k]!;
        const d = d0 + 0.05;
        const nose = (j: number) => [riserX(k, j), (base + j) * RISE] as const;
        g.strokeStyle = withAlpha(th.text, 0.65);
        g.lineWidth = 1.2;
        for (let j = 1; j <= f; j += 3) {
          const [x, z] = nose(j);
          g.beginPath();
          g.moveTo(X(x, d), Y(z, d));
          g.lineTo(X(x, d), Y(z + 0.9, d));
          g.stroke();
        }
        const [xa, za] = nose(1);
        const [xb, zb2] = nose(f);
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(X(xa, d), Y(za + 0.9, d));
        g.lineTo(X(xb, d), Y(zb2 + 0.9, d));
        g.stroke();
        g.strokeStyle = edge;
        g.lineWidth = 1;
      };
      g.save();
      g.beginPath();
      g.rect(r.x, r.y, r.w - padR + 8, r.h);
      g.clip();
      // Hintergrund: Treppenhaus einer Schule (links verankert: Fenster und Wand), aufgehellt,
      // damit die gezeichnete Treppe davor klar bleibt
      const wall = ctx.images.get('stairwell');
      if (wall) {
        const bw = r.w - padR + 8;
        const k = Math.max(bw / wall.width, r.h / wall.height);
        g.drawImage(scaledSprite(wall, wall.width * k, wall.height * k, surface.dpr), r.x, r.y + (r.h - wall.height * k) / 2, wall.width * k, wall.height * k);
        g.fillStyle = withAlpha(th.bg, th.dark ? 0.62 : 0.38);
        g.fillRect(r.x, r.y, bw, r.h);
      }
      g.strokeStyle = edge;
      g.lineWidth = 1;
      g.lineJoin = 'round';
      // Erdgeschoss, Wendepodeste, oberstes Geschoss
      slab(0, xR + D, 0, 0, dMax);
      info.forEach(({ f, dir, base }, k) => {
        const z = (base + f) * RISE;
        if (k < info.length - 1) {
          if (dir > 0) slab(xR, xR + D, z, 0, dMax);
          else slab(0, xL, z, 0, dMax);
        } else {
          const xe = riserX(k, f);
          if (dir > 0) slab(xe, xR + D, z, 0, dMax);
          else slab(0, xe, z, 0, dMax);
        }
      });
      // hintere Läufe, dann vordere (näher an der Kamera); Läufe, auf denen die Person gerade
      // nicht geht, blasser, damit das Treppenhaus ruhig bleibt
      const now = pose.kind === 'turn' && pose.turn >= 0.5 ? pose.flight + 1 : pose.flight;
      const faded = (k: number) => (g.globalAlpha = k === now ? 1 : 0.45);
      for (const k of info.keys()) if (info[k]!.dir < 0) {
        faded(k);
        drawFlight(k);
        drawRail(k);
      }
      for (const k of info.keys()) if (info[k]!.dir > 0) {
        faded(k);
        drawFlight(k);
      }
      g.globalAlpha = 1;
      // Person: zwei Haltungen je Stufe, auf dem Podest von vorn (dreht sich), oben von vorn
      const climber = ctx.images.get('climber');
      const front = ctx.images.get('front');
      const veil = th.dark ? withAlpha(th.bg, 0.3) : undefined;
      const ph = 1.75 * s;
      const scale = ph / (960 - 61);
      const fl = info[pose.flight]!;
      const mid = (k: number) => info[k]!.d0 + WF / 2;
      if (pose.kind === 'turn' || pose.kind === 'top') {
        const k = pose.flight;
        const dd = pose.kind === 'turn' ? mid(k) + (mid(k + 1) - mid(k)) * pose.turn : mid(k);
        const fx = X(footX(k, fl.f), dd);
        const fy = Y((fl.base + fl.f) * RISE, dd);
        if (front) drawPersonPhoto(g, front, { x: fx, footY: fy, h: ph, top: 25, bottom: 990, footX: 190, dpr: surface.dpr, veil });
        else if (climber) {
          const dir = pose.kind === 'turn' && pose.turn >= 0.5 ? -fl.dir : fl.dir;
          drawPersonPhoto(g, climber, { x: fx, footY: fy, h: ph, top: 61, bottom: 960, footX: 125, flip: dir < 0, dpr: surface.dpr, veil });
        } else drawPerson(g, th, fx, fy, ph, { shirt: th.series[0]!, facing: fl.dir > 0 ? 1 : -1 });
      } else {
        // Schrittposen: die Stufe wird gleichmäßig auf die vorhandenen Fotos verteilt (2 oder 4).
        // Jede Pose hängt an einem Fuß: „stand“ = Standbein auf der aktuellen Stufe,
        // „land“ = der vordere Fuß setzt auf der übernächsten Stufe auf (oben höchstens das Podest).
        const d = mid(pose.flight);
        const flip = fl.dir < 0;
        const poses = STAIR_POSES.map((q) => ({ ...q, img: ctx.images.get(q.key) })).filter((q) => q.img);
        if (poses.length) {
          const q = poses[Math.min(poses.length - 1, Math.floor(pose.phase * poses.length))]!;
          const j = q.foot === 'land' ? Math.min(pose.stand + 2, fl.f) : pose.stand;
          drawPersonPhoto(g, q.img!, { x: X(footX(pose.flight, j), d), footY: Y((fl.base + j) * RISE, d), h: scale * (q.sole - q.top), top: q.top, bottom: q.sole, footX: q.x, flip, dpr: surface.dpr, veil });
        } else {
          const fx = X(footX(pose.flight, pose.stand), d);
          const fy = Y((fl.base + pose.stand) * RISE, d);
          drawPerson(g, th, fx, fy, ph, { shirt: th.series[0]!, facing: fl.dir > 0 ? 1 : -1, walk: done ? undefined : (pose.z / RISE) * Math.PI });
        }
      }
      // Geländer der vorderen Läufe liegt vor der Person
      for (const k of info.keys()) if (info[k]!.dir > 0) {
        faded(k);
        drawRail(k);
      }
      g.globalAlpha = 1;
      g.restore();
      // Höhenmesser rechts: ganze Höhe h, gefüllt bis zur Höhe der Person
      const gx = r.x + r.w - 22;
      const gy0 = r.y + r.h - padB;
      const gy1 = r.y + padT + 18;
      const gz = Math.min(1, pose.z / top);
      g.fillStyle = withAlpha(th.muted, 0.2);
      roundRect(g, gx - 5, gy1, 10, gy0 - gy1, 5);
      g.fill();
      g.fillStyle = th.series[0]!;
      roundRect(g, gx - 5, gy0 - (gy0 - gy1) * gz, 10, (gy0 - gy1) * gz, 5);
      g.fill();
      subText(g, `h = ${fmt.num(p.h, 1)} m`, gx + 8, gy1 - 12, { size: 13, family: th.mathFont, weight: 700, color: th.text, align: 'right', halo: th.bg });
      // aktuelle Höhe am Pegel (oben steht schon h)
      if (gz < 0.92) subText(g, `${fmt.num(pose.z, 1)} m`, gx - 9, gy0 - (gy0 - gy1) * gz, { size: 11, family: th.font, weight: 700, color: th.series[0]!, align: 'right', halo: th.bg });
      subText(g, tr('steps', { n }), r.x + padL, r.y + r.h - 9, { size: 12, family: th.font, weight: 600, color: th.muted, align: 'left', halo: th.bg });
      const tt = done ? p.t : Math.min(t, p.t);
      subText(g, `t = ${fmt.num(tt, 1)} s`, r.x + padL, r.y + 18, { size: 14, family: th.mathFont, weight: 700, color: th.text, align: 'left', halo: th.bg });
    }

    function drawBars(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const P = power(p.m, p.h, p.t);
      const items = [...REFERENCES.map((q) => ({ name: ctx.lang === 'de' ? q.de : q.en, P: q.P, you: false })), { name: ctx.t('you'), P, you: true }].sort((a, b) => a.P - b.P);
      const lMin = 0;
      const lMax = 7;
      const labW = Math.min(150, r.w * 0.38);
      const x0 = r.x + labW + 12;
      const x1 = r.x + r.w - 16;
      const top = r.y + 20;
      const bottom = r.y + r.h - 40;
      const bh = Math.min(26, (bottom - top) / items.length - 6);
      const X = (v: number) => x0 + ((Math.log10(Math.max(v, 1)) - lMin) / (lMax - lMin)) * (x1 - x0);
      // Gitterlinien je Zehnerpotenz
      g.strokeStyle = withAlpha(th.muted, 0.35);
      g.lineWidth = 1;
      for (let e = lMin; e <= lMax; e++) {
        g.beginPath();
        g.moveTo(X(10 ** e), top - 4);
        g.lineTo(X(10 ** e), bottom + 4);
        g.stroke();
        const lab = e === 0 ? '1' : e < 3 ? String(10 ** e) : e < 6 ? `${10 ** (e - 3)}k` : `${10 ** (e - 6)}M`;
        text(g, lab, X(10 ** e), bottom + 16, { font: `500 11px ${th.font}`, color: th.muted });
      }
      g.font = `600 11px ${th.font}`;
      const ax = g.measureText(ctx.t('axis')).width < r.w - 16 ? ctx.t('axis') : ctx.t('axisShort');
      text(g, ax, r.x + r.w / 2, bottom + 32, { font: `600 11px ${th.font}`, color: th.muted });
      items.forEach((it, i) => {
        const y = top + i * ((bottom - top) / items.length);
        g.fillStyle = it.you ? th.series[0]! : withAlpha(th.series[1]!, 0.55);
        g.fillRect(x0, y, Math.max(2, X(it.P) - x0), bh);
        subText(g, it.name, x0 - 8, y + bh / 2, { size: 12, family: th.font, weight: it.you ? 700 : 500, color: it.you ? th.series[0]! : th.text, align: 'right', halo: th.bg });
      });
    }

    function scenePhoto(key: string, r: Rect): boolean {
      const photo = ctx.images.get(key);
      if (!photo) return false;
      const g = surface.g;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 8);
      g.clip();
      drawImageFit(g, photo, r, 'cover');
      if (ctx.theme.dark) {
        g.fillStyle = withAlpha(ctx.theme.bg, 0.45);
        g.fillRect(r.x, r.y, r.w, r.h);
      }
      g.restore();
      return true;
    }

    function sceneLabel(value: string, cx: number, cy: number, r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const font = `700 12px ${th.font}`;
      g.font = font;
      const w = Math.min(r.w - 8, g.measureText(value).width + 16);
      const x = Math.max(r.x + 4, Math.min(r.x + r.w - w - 4, cx - w / 2));
      const y = Math.max(r.y + 2, Math.min(r.y + r.h - 23, cy - 11));
      drawCard(g, { x, y, w, h: 22 }, th);
      text(g, value, x + w / 2, y + 11, { font, color: th.text });
    }

    /* ---------- Heben ---------- */
    function drawLift(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const scene: Rect = narrow ? { x: 0, y: 0, w: W, h: H * 0.62 } : { x: 0, y: 0, w: W * 0.55, h: H };
      const T = liftTime(p.lm, p.lh, p.lp);
      const u = done ? 1 : Math.min(1, t / T);
      const ground = scene.y + scene.h - 24;
      let topY = scene.y + 40;
      let hookX = scene.x + scene.w * 0.62;
      scenePhoto('construction', scene);
      // Boden
      g.fillStyle = withAlpha(th.muted, 0.25);
      g.fillRect(scene.x, ground, scene.w, 24);
      // Baukran als Foto: Fuß auf dem Boden, so groß wie Breite und Höhe zulassen; das Seil
      // hängt an der Laufkatze. Ohne Foto der gezeichnete Gitterkran.
      const kScale = Math.min((ground - scene.y - 52) / (983 - 262), (scene.w - 10) / 946);
      const crane = devicePhoto('kran', 946 * kScale, 943 * kScale);
      if (crane) {
        const left = scene.x + 5;
        const top = ground - 943 * kScale;
        g.drawImage(crane.canvas, left, top, crane.w, crane.h);
        hookX = left + (600 - 40) * kScale;
        topY = top + (262 - 41) * kScale - 12;
      } else {
        const mastX = scene.x + scene.w * 0.3;
        const jibEnd = scene.x + scene.w * 0.82;
        // Mast als Gitter
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 2;
        g.strokeRect(mastX - 10, topY, 20, ground - topY);
        for (let y = topY; y < ground - 16; y += 20) {
          g.beginPath();
          g.moveTo(mastX - 10, y);
          g.lineTo(mastX + 10, y + 20);
          g.stroke();
        }
        // Ausleger
        g.beginPath();
        g.moveTo(scene.x + scene.w * 0.12, topY);
        g.lineTo(jibEnd, topY);
        g.moveTo(scene.x + scene.w * 0.12, topY + 12);
        g.lineTo(jibEnd, topY + 12);
        g.stroke();
        // Gegengewicht
        g.fillStyle = th.muted;
        g.fillRect(scene.x + scene.w * 0.12, topY + 12, 26, 22);
      }
      // Last: Höhe in Pixeln
      const span = ground - topY - 80;
      const scale = span / 40;
      const yBase = ground;
      const yNow = yBase - u * p.lh * scale;
      const lab = p.lm >= 1000 ? `${fmt.num(p.lm / 1000, 2)} t` : `${p.lm} kg`;
      g.font = `700 11px ${th.font}`;
      const box = Math.max(24, Math.min(54, 16 + Math.sqrt(p.lm) * 0.9));
      const boxW = Math.max(box, g.measureText(lab).width + 10);
      // Zielhöhe
      const yTarget = yBase - p.lh * scale;
      g.setLineDash([5, 4]);
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(hookX - box, yTarget);
      g.lineTo(scene.x + scene.w - 8, yTarget);
      g.stroke();
      g.setLineDash([]);
      sceneLabel(`h = ${fmt.num(p.lh, 0)} m`, scene.x + scene.w - 39, yTarget - 13, scene);
      // Seil und Last (mit Foto endet das Seil am Ring über der Palette)
      const pal = devicePhoto('palette', box * 1.9 * (406 / 354), box * 1.9);
      g.strokeStyle = th.text;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(hookX, topY + 12);
      g.lineTo(hookX, pal ? yNow - pal.h + 2 : yNow - box);
      g.stroke();
      // Last: Ziegelpalette an Hebebändern (Ring am Seil), Masse daneben; ohne Foto der Kasten
      if (pal) {
        g.drawImage(pal.canvas, hookX - pal.w / 2, yNow - pal.h, pal.w, pal.h);
        sceneLabel(lab, Math.min(hookX + pal.w / 2 + 34, scene.x + scene.w - 36), yNow - pal.h * 0.45, scene);
      } else {
        roundRect(g, hookX - boxW / 2, yNow - box, boxW, box, 4);
        g.fillStyle = withAlpha(th.series[0]!, 0.85);
        g.fill();
        text(g, lab, hookX, yNow - box / 2, { font: `700 11px ${th.font}`, color: th.bg });
      }
      sceneLabel(`t = ${fmt.num(done ? T : Math.min(t, T), 1)} s`, scene.x + 52, scene.y + 18, scene);

      // Werte daneben
      const panel: Rect = narrow ? { x: 14, y: scene.h + 8, w: W - 28, h: H - scene.h - 8 } : { x: scene.w + 12, y: 30, w: W - scene.w - 24, h: H - 30 };
      let y = panel.y + 14;
      const fs = narrow ? 13 : 15;
      const line = (str: string, col: string, weight = 600) => {
        text(g, str, panel.x, y, { font: `${weight} ${fs}px ${th.font}`, color: col, align: 'left' });
        y += fs * 1.8;
      };
      line(tr('hW', { W: joules(work(p.lm, p.lh)) }), th.text, 700);
      line(`P = ${watts(p.lp)} (${fmt.num(p.lp / PS, 1)} ${ctx.lang === 'de' ? 'PS' : 'hp'})`, th.series[0]!, 700);
      if (!hidden()) {
        line(tr('hT', { t: fmt.num(T, 1) }), th.series[2]!, 700);
        line(tr('hV', { v: fmt.num(liftSpeed(p.lm, p.lp), 2) }), th.muted, 500);
      }
      // Fortschrittsbalken: Arbeit bisher
      const bw = Math.min(panel.w - 80, 300);
      roundRect(g, panel.x, y, bw, 14, 7);
      g.fillStyle = withAlpha(th.muted, 0.2);
      g.fill();
      roundRect(g, panel.x, y, Math.max(14, bw * u), 14, 7);
      g.fillStyle = th.series[2]!;
      g.fill();
      text(g, `${joules(work(p.lm, p.lh) * u)}`, panel.x + bw + 8, y + 7, { font: `600 12px ${th.font}`, color: th.muted, align: 'left' });
    }

    /* ---------- Arbeit-Zeit-Diagramm ---------- */
    const plotRegion = (w: number, h: number): Rect => (w < 700 ? { x: 0, y: 0, w, h: Math.round(h * 0.72) } : { x: 0, y: 0, w: Math.round(w * 0.66), h });
    const plot = new Plot(surface, { x: [0, 30], y: [0, 10], equalAspect: false, pan: false, zoom: false, controls: false, region: plotRegion });

    function drawGraph(): void {
      const th = ctx.theme;
      const WA = work(p.ma, p.h) / 1000;
      const WB = work(p.mb, p.h) / 1000;
      const tMax = Math.max(p.ta, p.tb) * 1.15;
      const wMax = Math.max(WA, WB) * 1.2;
      plot.setRangePadded([0, tMax], [0, wMax], { left: 48, right: 18, top: 16, bottom: 26 });
      plot.setAxes({ x: { label: ctx.t('dAxisT'), minStep: 1 }, y: { label: ctx.t('dAxisW') } });
      const tt = done ? tMax : Math.min(t, tMax);
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      const run = (T: number, Wk: number, col: string) => {
        plot.segment([0, 0], [T, Wk], { color: withAlpha(col, 0.35), width: 2, dash: [5, 4] });
        plot.segment([T, Wk], [tMax, Wk], { color: withAlpha(col, 0.35), width: 2, dash: [5, 4] });
        const now = Math.min(tt, T);
        plot.segment([0, 0], [now, (Wk * now) / T], { color: col, width: 3 });
        plot.point(now, (Wk * now) / T, { color: col, radius: 5 });
        // Steigungsdreieck
        const t1 = T * 0.35;
        const t2 = T * 0.7;
        plot.polygon(
          [
            [t1, (Wk * t1) / T],
            [t2, (Wk * t1) / T],
            [t2, (Wk * t2) / T],
          ],
          { fill: withAlpha(col, 0.12), stroke: withAlpha(col, 0.6), width: 1 },
        );
      };
      run(p.ta, WA, th.series[0]!);
      run(p.tb, WB, th.series[1]!);
      plot.end();

      const g = surface.g;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const reg = plotRegion(W, H);
      const x = narrow ? 14 : reg.w + 16;
      let y = narrow ? reg.h + 18 : 40;
      const fs = narrow ? 13 : 15;
      const line = (str: string, col: string, weight = 600) => {
        text(g, str, x, y, { font: `${weight} ${fs}px ${th.font}`, color: col, align: 'left' });
        y += fs * 1.7;
      };
      const PA = power(p.ma, p.h, p.ta);
      const PB = power(p.mb, p.h, p.tb);
      line(`${ctx.t('dA')}: ${p.ma} kg, ${fmt.num(p.ta, 1)} s → ${fmt.num(PA, 0)} W`, th.series[0]!, 700);
      line(`${ctx.t('dB')}: ${p.mb} kg, ${fmt.num(p.tb, 1)} s → ${fmt.num(PB, 0)} W`, th.series[1]!, 700);
      line(Math.abs(PA - PB) < 0.02 * Math.max(PA, PB) ? ctx.t('dSame') : tr('dStronger', { who: ctx.t(PA > PB ? 'dA' : 'dB') }), th.text, 600);
      if (!narrow) line(`t = ${fmt.num(tt, 1)} s`, th.muted, 500);
    }

    /* ---------- Energie im Haushalt ---------- */
    /** Gerätefotos mit Ausschnitt (Energie im Haushalt, Wirkungsgrad). */
    const DEVICE_PHOTO: Record<string, { key: string; crop: Rect }> = {
      kocher: { key: 'kettle', crop: { x: 73, y: 10, w: 363, h: 491 } },
      tv: { key: 'tv', crop: { x: 20, y: 36, w: 471, h: 312 } },
      laptop: { key: 'laptop', crop: { x: 20, y: 26, w: 471, h: 331 } },
      staub: { key: 'vacuum', crop: { x: 15, y: 101, w: 353, h: 310 } },
      gluehlampe: { key: 'bulb', crop: { x: 81, y: 13, w: 349, h: 612 } },
      // „Kran hebt Last“ (Runde 11): Baukran ohne Haken (Laufkatze bei 600 | 262), Ziegelpalette (Ring oben bei 256 | 20)
      kran: { key: 'crane', crop: { x: 40, y: 41, w: 946, h: 943 } },
      palette: { key: 'pallet', crop: { x: 53, y: 15, w: 406, h: 354 } },
    };
    const deviceSprites = new Map<string, HTMLCanvasElement>();
    /**
     * Gerätefoto eingepasst in w × h, im Dunkelmodus mit Schleier auf den
     * Bildpunkten; null, wenn es für das Gerät kein Foto gibt.
     */
    function devicePhoto(id: string, w: number, h: number): { canvas: HTMLCanvasElement; w: number; h: number } | null {
      const ph = DEVICE_PHOTO[id];
      const img = ph && ctx.images.get(ph.key);
      if (!ph || !img || w < 8 || h < 8) return null;
      const s = Math.min(w / ph.crop.w, h / ph.crop.h);
      const dw = ph.crop.w * s;
      const dh = ph.crop.h * s;
      const base = scaledSprite(img, dw, dh, surface.dpr, { crop: ph.crop });
      const th = ctx.theme;
      if (!th.dark) return { canvas: base, w: dw, h: dh };
      const key = `${id}|${Math.round(dw)}|${Math.round(dh)}|${surface.dpr}|${th.bg}`;
      let out = deviceSprites.get(key);
      if (!out) {
        const { canvas, g } = offscreenCanvas(dw, dh, surface.dpr);
        g.drawImage(base, 0, 0, dw, dh);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = withAlpha(th.bg, 0.45);
        g.fillRect(0, 0, dw, dh);
        if (deviceSprites.size > 16) deviceSprites.clear();
        deviceSprites.set(key, canvas);
        out = canvas;
      }
      return { canvas: out, w: dw, h: dh };
    }

    function drawEnergy(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const d = DEVICES[p.dv as DeviceId];
      const E = energyJ(d.P, p.dur);
      const floors = floorsFor(E, p.m);
      const pad = narrow ? 16 : 32;
      const fs = narrow ? 14 : 17;
      let y = pad + 6;
      text(g, `${ctx.lang === 'de' ? d.de : d.en}: ${d.P} W · ${p.dur} min`, pad, y, { font: `800 ${fs + 2}px ${th.font}`, color: th.series[0]!, align: 'left' });
      y += fs * 2;
      text(g, tr('eE', { kWh: fmt.num(toKWh(E), 3), kJ: fmt.num(E / 1000, 0) }), pad, y, { font: `600 ${fs}px ${th.font}`, color: th.text, align: 'left' });
      y += fs * 1.7;
      text(g, tr('eCost', { c: fmt.fixed(toKWh(E) * PRICE_KWH, 2) }), pad, y, { font: `600 ${fs}px ${th.font}`, color: th.text, align: 'left' });
      y += fs * 2.2;
      // Stockwerke als Treppen-Symbole
      g.font = `800 ${fs + 2}px ${th.font}`;
      for (const part of wrap(g, `${fmt.num(floors, 0)} × ${ctx.t('eFloorsShort')} (${p.m} kg, ${FLOOR_H} m)`, W - 2 * pad)) {
        text(g, part, pad, y, { font: `800 ${fs + 2}px ${th.font}`, color: th.series[2]!, align: 'left' });
        y += (fs + 2) * 1.3;
      }
      y += 4;
      const n = Math.round(floors);
      const per = n > 400 ? Math.ceil(n / 400) : 1;
      const icons = Math.ceil(n / per);
      const size = narrow ? 14 : 18;
      const note = per > 1 ? (ctx.lang === 'de' ? `ein Symbol = ${per} Stockwerke` : `one symbol = ${per} floors`) : '';
      const bottomNote = [note, ctx.t('eInfo')].filter(Boolean).join(' · ');
      const noteFont = `500 ${narrow ? 11 : 13}px ${th.font}`;
      g.font = noteFont;
      const lines = wrap(g, bottomNote, W - 2 * pad);
      const noteY = H - pad / 2 - (lines.length - 1) * 16;
      // Foto des gewählten Geräts rechts neben den Stockwerk-Symbolen
      const boxSize = Math.max(0, Math.min(W * 0.22, narrow ? 72 : 130, noteY - y - 16));
      const photo = boxSize > 0 ? devicePhoto(p.dv as string, boxSize, boxSize) : null;
      if (photo) g.drawImage(photo.canvas, W - pad - boxSize + (boxSize - photo.w) / 2, y + (boxSize - photo.h) / 2, photo.w, photo.h);
      const gridW = W - 2 * pad - (photo ? boxSize + 12 : 0);
      const cols = Math.max(1, Math.floor(gridW / (size + 4)));
      const rowsMax = Math.max(0, Math.floor((noteY - y - 12) / (size + 4)));
      const showN = Math.min(icons, cols * rowsMax);
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 1.6;
      for (let i = 0; i < showN; i++) {
        const cx = pad + (i % cols) * (size + 4);
        const cy = y + Math.floor(i / cols) * (size + 4);
        g.beginPath();
        g.moveTo(cx, cy + size);
        g.lineTo(cx + size / 3, cy + size);
        g.lineTo(cx + size / 3, cy + (size * 2) / 3);
        g.lineTo(cx + (size * 2) / 3, cy + (size * 2) / 3);
        g.lineTo(cx + (size * 2) / 3, cy + size / 3);
        g.lineTo(cx + size, cy + size / 3);
        g.lineTo(cx + size, cy);
        g.stroke();
      }
      lines.forEach((l, i) => text(g, l, pad, noteY + i * 16, { font: noteFont, color: th.muted, align: 'left' }));
    }

    /* ---------- Wasserkraftwerk ---------- */
    function drawHydro(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const scene: Rect = narrow ? { x: 0, y: 0, w: W, h: H * 0.62 } : { x: 0, y: 0, w: W * 0.6, h: H };
      const P = hydroPower(p.q, p.wh);
      const ground = scene.y + scene.h - 20;
      const top = scene.y + 30;
      // Fallhöhe auf der Zeichnung: logarithmisch, damit 2 m und 300 m beide passen
      const frac = 0.15 + 0.85 * (Math.log10(p.wh) / Math.log10(300));
      const lakeY = ground - frac * (ground - top - 20);
      const damX = scene.x + scene.w * 0.38;
      const water = th.series[0]!;
      // Mit Foto zeigt das Bild See, Abfluss und Boden; gezeichnet werden nur Mauer, Rohr, Turbine und Fallhöhe
      const photo = scenePhoto('reservoir', scene);
      // See
      if (!photo) {
        g.fillStyle = withAlpha(water, 0.3);
        g.fillRect(scene.x, lakeY, damX - scene.x, ground - lakeY);
      }
      // Staumauer
      g.fillStyle = withAlpha(th.muted, 0.6);
      g.beginPath();
      g.moveTo(damX, lakeY - 10);
      g.lineTo(damX + 18, lakeY - 10);
      g.lineTo(damX + 36, ground);
      g.lineTo(damX, ground);
      g.closePath();
      g.fill();
      // Druckrohr
      const pipeW = Math.max(4, Math.min(16, 3 + Math.sqrt(p.q) * 1.3));
      const turbX = scene.x + scene.w * 0.72;
      const turbY = ground - 26;
      g.strokeStyle = withAlpha(th.text, 0.5);
      g.lineWidth = pipeW + 4;
      g.beginPath();
      g.moveTo(damX + 6, lakeY + 8);
      g.lineTo(turbX - 24, turbY);
      g.stroke();
      g.strokeStyle = withAlpha(water, 0.8);
      g.lineWidth = pipeW;
      g.stroke();
      // Wassertropfen im Rohr
      const n = 8;
      for (let i = 0; i < n; i++) {
        const u = (((phase * 0.5 + i / n) % 1) + 1) % 1;
        const x = damX + 6 + (turbX - 24 - damX - 6) * u;
        const y = lakeY + 8 + (turbY - lakeY - 8) * u;
        g.beginPath();
        g.arc(x, y, Math.max(1.5, pipeW / 4), 0, Math.PI * 2);
        g.fillStyle = th.bg;
        g.fill();
      }
      // Turbine
      const R = 22;
      const wheel = ctx.images.get('turbine');
      if (wheel) {
        // Foto 512×512, Rad Mitte (255,5 | 255,5), Radius 245
        const d = (2 * R * 1.25 * 512) / 490;
        g.save();
        g.translate(turbX, turbY);
        g.rotate(phase * 2);
        softShadow(g, th.dark, 6, 2);
        g.drawImage(scaledSprite(wheel, d, d, surface.dpr), -d / 2, -d / 2, d, d);
        g.restore();
      } else {
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 3;
        g.beginPath();
        g.arc(turbX, turbY, R, 0, Math.PI * 2);
        g.stroke();
        for (let k = 0; k < 6; k++) {
          const a = phase * 2 + (k * Math.PI) / 3;
          g.beginPath();
          g.moveTo(turbX, turbY);
          g.lineTo(turbX + R * Math.cos(a), turbY + R * Math.sin(a));
          g.stroke();
        }
      }
      // Abfluss
      if (!photo) {
        g.fillStyle = withAlpha(water, 0.3);
        g.fillRect(turbX + R, ground - 8, scene.x + scene.w - turbX - R, 8);
      }
      // Fallhöhe
      const hx = scene.x + scene.w - 14;
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 1.5;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(scene.x, lakeY);
      g.lineTo(hx, lakeY);
      g.stroke();
      g.setLineDash([]);
      g.beginPath();
      g.moveTo(hx, lakeY);
      g.lineTo(hx, turbY);
      g.stroke();
      const lowHead = turbY - lakeY < 40;
      // Boden
      if (!photo) {
        g.fillStyle = withAlpha(th.muted, 0.25);
        g.fillRect(scene.x, ground, scene.w, scene.y + scene.h - ground);
      }
      sceneLabel(ctx.t('wLake'), scene.x + (damX - scene.x) * 0.45, Math.min(lakeY + 16, ground - 12), scene);
      sceneLabel(ctx.t('wTurb'), turbX, turbY + R * (wheel ? 1.25 : 1) + 12, scene);
      sceneLabel(`h = ${fmt.num(p.wh, 0)} m`, hx - 31, lowHead ? lakeY - 12 : (lakeY + turbY) / 2, scene);

      // Werte
      const panel: Rect = narrow ? { x: 14, y: scene.h + 10, w: W - 28, h: H - scene.h - 10 } : { x: scene.w + 14, y: 34, w: W - scene.w - 28, h: H - 34 };
      let y = panel.y + 10;
      const fs = narrow ? 13 : 15;
      const line = (str: string, col: string, weight = 600, size = fs) => {
        text(g, str, panel.x, y, { font: `${weight} ${size}px ${th.font}`, color: col, align: 'left' });
        y += size * 1.7;
      };
      line(`Q = ${fmt.num(p.q, 1)} m³/s  (${fmt.num(p.q * 1000, 0)} kg/s)`, th.text, 600);
      line(`η = ${fmt.num(ETA_HYDRO * 100, 0)} %`, th.muted, 500);
      line(tr('wP', { P: watts(P) }), th.series[0]!, 800, fs + 3);
      line(tr('wHH', { n: fmt.num(P / HOUSEHOLD_W, 0) }), th.series[2]!, 700);
      // Häuser als kleine Symbole (höchstens 60, sonst Maßstab)
      const hh = P / HOUSEHOLD_W;
      const per = hh > 60 ? 10 ** Math.ceil(Math.log10(hh / 60)) : 1;
      const icons = Math.min(60, Math.round(hh / per));
      const sz = 12;
      const cols = Math.max(1, Math.floor(panel.w / (sz + 5)));
      for (let i = 0; i < icons; i++) {
        const cx = panel.x + (i % cols) * (sz + 5);
        const cy = y + Math.floor(i / cols) * (sz + 6);
        if (cy + sz > H - 22) break;
        g.fillStyle = withAlpha(th.series[2]!, 0.8);
        g.beginPath();
        g.moveTo(cx, cy + sz * 0.45);
        g.lineTo(cx + sz / 2, cy);
        g.lineTo(cx + sz, cy + sz * 0.45);
        g.lineTo(cx + sz, cy + sz);
        g.lineTo(cx, cy + sz);
        g.closePath();
        g.fill();
      }
      if (per > 1)
        text(g, ctx.lang === 'de' ? `ein Haus = ${fmt.num(per, 0)} Haushalte` : `one house = ${fmt.num(per, 0)} households`, panel.x, H - 12, {
          font: `500 12px ${th.font}`,
          color: th.muted,
          align: 'left',
        });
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
      const W = surface.width;
      const H = surface.height;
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

    /** Dauer der Animation je Ansicht in s. */
    const duration = () => (p.mode === 'heben' ? liftTime(p.lm, p.lh, p.lp) : p.mode === 'diagramm' ? Math.max(p.ta, p.tb) * 1.15 : p.t);
    /* ---------- Fahrrad ---------- */
    let ride = 0;
    function drawBike(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const scene: Rect = narrow ? { x: 0, y: 0, w: W, h: H * 0.55 } : { x: 0, y: 0, w: W * 0.58, h: H };
      const v = p.bv / 3.6;
      const f = bikeForces(p.bm, p.bs, v);
      scenePhoto('countryside', scene);
      // Steigung überhöhen, soweit es die freie Höhe unter der Wertekarte zulässt.
      const x0 = scene.x + 20;
      const y0 = scene.y + scene.h - 40;
      const len = scene.w - 40;
      const ang = Math.min(Math.atan((3 * p.bs) / 100), Math.atan2(Math.max(14, scene.h - 178), len));
      const x1 = x0 + len * Math.cos(ang);
      const y1 = y0 - len * Math.sin(ang);
      g.fillStyle = withAlpha(th.series[2]!, 0.2);
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.lineTo(x1, y0);
      g.closePath();
      g.fill();
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
      // Rad fährt (Wiederholung entlang des Hangs)
      const u = (ride * 0.08) % 1;
      const bx = x0 + 40 + (len - 120) * u * Math.cos(ang);
      const by = y0 - (40 + (len - 120) * u) * Math.sin(ang);
      const wr = 16;
      g.save();
      g.translate(bx, by);
      g.rotate(-ang);
      const bicycle = ctx.images.get('bicycle');
      if (bicycle) {
        const w = Math.min(98, scene.w * 0.27, scene.h * 0.41);
        const h = w * bicycle.height / bicycle.width;
        // Reifenunterkante des Fotos auf die Hanglinie setzen.
        drawImageFit(g, bicycle, { x: -w / 2, y: -h * 0.956, w, h });
      } else {
        g.strokeStyle = th.series[0]!;
        g.lineWidth = 2.5;
        for (const wx of [-24, 24]) {
          g.beginPath();
          g.arc(wx, -wr, wr, 0, Math.PI * 2);
          g.stroke();
          const sp = ride * v * 2;
          g.beginPath();
          g.moveTo(wx + Math.cos(sp) * wr, -wr + Math.sin(sp) * wr);
          g.lineTo(wx - Math.cos(sp) * wr, -wr - Math.sin(sp) * wr);
          g.stroke();
        }
        g.beginPath();
        g.moveTo(-24, -wr);
        g.lineTo(-4, -wr - 18);
        g.lineTo(24, -wr);
        g.moveTo(-4, -wr - 18);
        g.lineTo(16, -wr - 22);
        g.stroke();
        // Fahrer
        g.beginPath();
        g.arc(4, -wr - 52, 7, 0, Math.PI * 2);
        g.moveTo(2, -wr - 45);
        g.lineTo(-4, -wr - 20);
        g.moveTo(1, -wr - 38);
        g.lineTo(16, -wr - 24);
        g.stroke();
      }
      g.restore();
      sceneLabel(`${fmt.num(p.bs, 1)} %`, x1 - 10, y0 + 20, scene);
      const P = bikePower(p.bm, p.bs, v);
      const infoWidth = Math.min(scene.w - 16, 320);
      drawCard(g, { x: scene.x + 8, y: scene.y + 6, w: infoWidth, h: 93 }, th);
      text(g, tr('fPower', { P: fmt.num(P, 0) }), scene.x + 16, scene.y + 22, { font: `800 ${narrow ? 15 : 18}px ${th.font}`, color: th.series[0]!, align: 'left' });
      // Kräfte gegen die Fahrt als Balken
      const bars: [number, string, string][] = [
        [f.hang, th.series[3]!, ctx.t('fHang')],
        [f.roll, th.muted, ctx.t('fRoll')],
        [f.air, th.series[1]!, ctx.t('fAir')],
      ];
      const maxF = Math.max(60, f.total);
      const bw = Math.min(infoWidth - 116, 200);
      bars.forEach(([F, col, lab], k) => {
        const yy = scene.y + 46 + k * 20;
        text(g, lab, scene.x + 16, yy, { font: `600 11px ${th.font}`, color: col, align: 'left' });
        g.fillStyle = col;
        g.fillRect(scene.x + 70, yy - 5, Math.max(2, (bw * F) / maxF), 10);
        text(g, `${fmt.num(F, 0)} N`, scene.x + 76 + (bw * F) / maxF, yy, { font: `600 11px ${th.font}`, color: col, align: 'left' });
      });
      // Diagramm P über v
      const chartTop = scene.h + 17;
      const ch: Rect = narrow ? { x: 50, y: chartTop, w: W - 70, h: H * 0.92 - chartTop } : { x: scene.w + 50, y: 40, w: W - scene.w - 70, h: H - 90 };
      const vmax = 40;
      const pmax = Math.max(300, bikePower(p.bm, p.bs, vmax / 3.6) * 1.05);
      const X = (vk: number) => ch.x + (vk / vmax) * ch.w;
      const Y = (pp: number) => ch.y + ch.h - (Math.min(pp, pmax) / pmax) * ch.h;
      g.strokeStyle = th.axis;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(ch.x, ch.y);
      g.lineTo(ch.x, ch.y + ch.h);
      g.lineTo(ch.x + ch.w, ch.y + ch.h);
      g.stroke();
      text(g, ctx.t('fAxisP'), ch.x, ch.y - 10, { font: `600 11px ${th.font}`, color: th.muted, align: 'left' });
      text(g, ctx.t('fAxisV'), ch.x + ch.w, ch.y + ch.h + 28, { font: `600 11px ${th.font}`, color: th.muted, align: 'right' });
      for (const lv of [100, 250]) {
        if (lv > pmax) continue;
        g.setLineDash([4, 4]);
        g.strokeStyle = withAlpha(th.muted, 0.6);
        g.beginPath();
        g.moveTo(ch.x, Y(lv));
        g.lineTo(ch.x + ch.w, Y(lv));
        g.stroke();
        g.setLineDash([]);
        text(g, `${lv} W`, ch.x - 6, Y(lv), { font: `500 10px ${th.font}`, color: th.muted, align: 'right' });
      }
      for (let vk = 0; vk <= vmax; vk += 10) text(g, String(vk), X(vk), ch.y + ch.h + 12, { font: `500 10px ${th.font}`, color: th.muted });
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 2.5;
      g.beginPath();
      for (let vk = 0; vk <= vmax; vk += 0.5) {
        const pp = bikePower(p.bm, p.bs, vk / 3.6);
        if (vk === 0) g.moveTo(X(vk), Y(pp));
        else g.lineTo(X(vk), Y(pp));
      }
      g.stroke();
      g.beginPath();
      g.arc(X(p.bv), Y(P), 5, 0, Math.PI * 2);
      g.fillStyle = th.series[0]!;
      g.fill();
    }

    /* ---------- Wirkungsgrad ---------- */
    function drawEff(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const e = EFFICIENCY[p.eff as EffId];
      const sp = efficiencySplit(p.eff as EffId, p.pin);
      const xm = W * (narrow ? 0.4 : 0.38);
      const x1 = W - 30;
      const cy = H * 0.42;
      const full = Math.min(H * 0.42, 180);
      // Glühlampe als Foto links am Eingangsband
      const bulb = devicePhoto(p.eff as string, Math.min((xm - 30) * 0.45, full * 0.6), full);
      if (bulb) g.drawImage(bulb.canvas, 20, cy - bulb.h / 2, bulb.w, bulb.h);
      const x0 = bulb ? 20 + bulb.w + 8 : 30;
      const wu = full * e.eta;
      const wl = full - wu;
      const flow = (ph: number) => withAlpha(th.series[0]!, 0.45 + 0.15 * Math.sin(ph));
      // Eingang
      g.fillStyle = flow(ride * 2);
      g.fillRect(x0, cy - full / 2, xm - x0, full);
      text(g, `${ctx.t('wIn')}: ${fmt.num(p.pin, 0)} W`, (bulb ? 20 : x0) + 6, cy - full / 2 - 12, { font: `700 13px ${th.font}`, color: th.text, align: 'left' });
      // Nutzen geradeaus
      g.fillStyle = withAlpha(th.series[2]!, 0.75);
      g.beginPath();
      g.moveTo(xm, cy - full / 2);
      g.lineTo(x1 - 20, cy - full / 2);
      g.lineTo(x1, cy - full / 2 + wu / 2);
      g.lineTo(x1 - 20, cy - full / 2 + wu);
      g.lineTo(xm, cy - full / 2 + wu);
      g.closePath();
      g.fill();
      text(g, tr('wUse', { kind: ctx.lang === 'de' ? e.useDe : e.useEn, u: fmt.num(sp.use, 0) }), x1, cy - full / 2 - 12, { font: `700 13px ${th.font}`, color: th.series[2]!, align: 'right' });
      // Verlust nach unten gebogen
      const lx0 = xm;
      const ly0 = cy - full / 2 + wu;
      g.fillStyle = withAlpha(th.series[3]!, 0.7);
      g.beginPath();
      g.moveTo(lx0, ly0);
      const xd = lx0 + (x1 - xm) * 0.45;
      g.quadraticCurveTo(xd + wl, ly0, xd + wl, H - 70);
      g.lineTo(xd, H - 70);
      g.quadraticCurveTo(xd, ly0 + wl, lx0, ly0 + wl);
      g.closePath();
      g.fill();
      text(g, tr('wLoss', { l: fmt.num(sp.loss, 0) }), Math.min(W - 10, xd + wl / 2 + 60), H - 52, { font: `700 13px ${th.font}`, color: th.series[3]!, align: 'right' });
      // Wärmewellen
      for (let k = 0; k < 3; k++) {
        const xx = xd + wl * (0.2 + 0.3 * k);
        g.strokeStyle = withAlpha(th.series[3]!, 0.6);
        g.lineWidth = 2;
        g.beginPath();
        for (let yy = 0; yy < 24; yy += 2) g.lineTo(xx + Math.sin(yy * 0.5 + ride * 4) * 3, H - 74 - yy - ((ride * 20) % 10));
        g.stroke();
      }
      text(g, `${ctx.lang === 'de' ? e.de : e.en[0]!.toUpperCase() + e.en.slice(1)}: ${tr('wEta', { e: fmt.num(e.eta * 100, 0) })}`, W / 2, 22, {
        font: `800 ${narrow ? 14 : 17}px ${th.font}`,
        color: th.text,
      });
    }

    const canvasKey = () => ({ fahrrad: 'canvasF', wirkung: 'canvasW', heben: 'canvasH', diagramm: 'canvasD', energie: 'canvasE', wasser: 'canvasWa', ueben: 'canvasQ' })[p.mode as string] ?? 'canvas';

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
        if (changed.has('mode')) done = true;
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
        const h = Math.min(dt, 0.05);
        if (p.mode === 'fahrrad' || p.mode === 'wirkung') {
          ride += h * (p.mode === 'fahrrad' ? Math.max(0.3, p.bv / 15) : 1);
          return;
        }
        if (p.mode === 'wasser') {
          phase += h * (0.4 + Math.log10(1 + hydroPower(p.q, p.wh) / 1000) * 0.5);
          return;
        }
        if (p.mode === 'energie' || p.mode === 'ueben') return;
        if (done) {
          done = false;
          t = 0;
        }
        // lange Vorgänge (Kran mit schwachem Motor) zeitgerafft auf höchstens 12 s
        const T = duration();
        t += p.mode === 'heben' ? h * Math.max(1, T / 12) : h;
        if (prefersReducedMotion()) t = T;
        if (t >= T) {
          done = true;
          ctx.clock.pause();
        }
      },
      resetTime() {
        t = 0;
        done = false;
        phase = 0;
      },
      render() {
        surface.begin();
        if (p.mode === 'heben') return drawLift();
        if (p.mode === 'diagramm') return drawGraph();
        if (p.mode === 'energie') return drawEnergy();
        if (p.mode === 'wasser') return drawHydro();
        if (p.mode === 'fahrrad') return drawBike();
        if (p.mode === 'wirkung') return drawEff();
        if (p.mode === 'ueben') return drawQuiz();
        const sp = split(surface.width, surface.height);
        drawStairs(sp.scene);
        drawBars(sp.chart);
      },
      destroy: () => surface.destroy(),
    };
  },
});
