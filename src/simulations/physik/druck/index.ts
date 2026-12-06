import { defineSimulation, drawCard, drawImageFit, drawPerson, drawPersonPhoto, offscreenCanvas, Plot, prefersReducedMotion, type Rect, roundRect, scaledSprite, Surface, text, withAlpha } from '../../../sim-core';
import {
  airPressure,
  barometerHeight,
  bloodPressureAt,
  bottomPressure,
  breeze,
  checkTask,
  G,
  hemisphereForce,
  hydraulic,
  hydrostatic,
  makeTask,
  outflowSpeed,
  P0,
  pressure,
  pumpLift,
  strawHeight,
  tapPressure,
  type PressureTask,
} from './model';

const L = (de: string, en: string) => ({ de, en });

type Mode = 'auflage' | 'hydraulik' | 'wasser' | 'gefaesse' | 'luft' | 'messen' | 'wind' | 'halm' | 'blut' | 'ueben';

const LIQUID: Record<string, number> = { wasser: 1000, saft: 1050, quecksilber: 13546 };

/** Auflageflächen in cm² (beide Füße zusammen). */
const AREAS: Record<string, number> = { absatz: 4, schuh: 300, schneeschuh: 2000, ski: 3200 };
/** Hub des kleinen Kolbens (m). */
const STROKE = 0.1;
/** Dauer eines Pumphubs (s). */
const STROKE_T = 0.7;
/** Stockwerke am Wasserturm: Höhe der Hähne (m). */
const TAPS = [0, 8, 16, 24, 32];

function split(w: number, h: number): { scene: Rect; chart: Rect } {
  if (w >= 700) {
    const sw = Math.round(w * 0.55);
    return { scene: { x: 0, y: 0, w: sw, h }, chart: { x: sw, y: 0, w: w - sw, h } };
  }
  const sh = Math.round(h * 0.55);
  return { scene: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w, h: h - sh } };
}

/**
 * Druck in acht Ansichten: Auflagedruck im Schnee, hydraulische Presse mit
 * Pumphüben, Schweredruck beim Tauchen, verbundene Gefäße und Wasserturm,
 * Luftdruck in der Höhe, Druck messen (Barometer, Magdeburger Halbkugeln),
 * Land-See-Wind und eine Übung mit Rechenaufgaben.
 */
export default defineSimulation({
  id: 'druck',
  images: {
    heel: 'stoeckelschuh.webp',
    trainer: 'turnschuh.webp',
    aneroid: 'barometer.webp',
    hemispheres: 'halbkugeln.webp',
    underwater: 'unterwasser.webp',
    mountain: 'berg.webp',
    coast: 'kueste.webp',
    snow: 'schneefeld.webp',
    // Auto auf dem großen Kolben (aus „vergroessern“) und Blutdruckmessgerät an der Messstelle
    car: 'auto.webp',
    cuff: 'blutdruckmessgeraet.webp',
    // Körper mit Herz und Adern (Runde 10); ohne Bild die gezeichnete Figur
    body: 'koerper-kreislauf.webp',
    // derselbe Körper mit hochgestrecktem rechtem Arm (Messstelle über dem Herzen)
    bodyArm: 'koerper-kreislauf-arm.webp',
    // Runde 13: Tauchroboter statt gezeichnetem Taucher
    rov: 'tauchroboter.webp',
    tower: 'wasserturm.webp',
    // Runde 14: Glas mit Strohhalm (Halm oben und Flüssigkeit zeichnet die Simulation)
    glass: 'glas-strohhalm.webp',
    // Runde 15: Kopf im Profil, trinkt am Halm (gespiegelt: Gesicht nach rechts); ohne Foto die Fläche „Mund“
    head: 'kopf-trinkt.webp',
  },
  animated: true,
  animatedIf: (v) => v.mode === 'wasser' || v.mode === 'wind' || v.mode === 'halm' || v.mode === 'blut',
  layout: { aspect: 1.7, aspectNarrow: 0.85 },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Thema', 'Topic'),
      options: [
        { value: 'auflage', label: L('Druck = Kraft / Fläche', 'Pressure = force / area') },
        { value: 'hydraulik', label: L('Hydraulische Presse', 'Hydraulic press') },
        { value: 'wasser', label: L('Druck im Wasser: Tauchen', 'Pressure in water: diving') },
        { value: 'gefaesse', label: L('Verbundene Gefäße und Wasserturm', 'Connected vessels and water tower') },
        { value: 'luft', label: L('Luftdruck in der Höhe', 'Air pressure at altitude') },
        { value: 'messen', label: L('Druck messen: Barometer, Halbkugeln', 'Measuring pressure: barometer, hemispheres') },
        { value: 'wind', label: L('Wind durch Druckunterschiede', 'Wind from pressure differences') },
        { value: 'halm', label: L('Alltag: Trinken mit dem Strohhalm', 'Everyday: drinking through a straw') },
        { value: 'blut', label: L('Alltag: Blutdruck im Körper', 'Everyday: blood pressure in the body') },
        { value: 'ueben', label: L('Üben: Aufgaben zum Druck', 'Practice: pressure tasks') },
      ],
      default: 'auflage',
      display: 'menu',
    },
    { key: 'F', type: 'number', label: L('Gewichtskraft der Person', 'Weight of the person'), min: 200, max: 1000, step: 10, default: 700, unit: 'N', visibleIf: (v) => v.mode === 'auflage' },
    {
      key: 'flaeche',
      type: 'choice',
      label: L('Schuhwerk', 'Footwear'),
      options: [
        { value: 'absatz', label: L('Stöckelschuhe (nur Absätze)', 'high heels (heels only)') },
        { value: 'schuh', label: L('Turnschuhe', 'trainers') },
        { value: 'schneeschuh', label: L('Schneeschuhe', 'snowshoes') },
        { value: 'ski', label: L('Ski', 'skis') },
      ],
      default: 'schuh',
      visibleIf: (v) => v.mode === 'auflage',
    },
    { key: 'F1', type: 'number', label: L('Kraft am kleinen Kolben', 'Force on the small piston'), min: 10, max: 500, step: 10, default: 100, unit: 'N', visibleIf: (v) => v.mode === 'hydraulik' },
    { key: 'd1', type: 'number', label: L('Durchmesser kleiner Kolben', 'Diameter small piston'), min: 1, max: 10, step: 0.5, default: 2, unit: 'cm', visibleIf: (v) => v.mode === 'hydraulik' },
    { key: 'd2', type: 'number', label: L('Durchmesser großer Kolben', 'Diameter large piston'), min: 5, max: 40, step: 1, default: 20, unit: 'cm', visibleIf: (v) => v.mode === 'hydraulik' },
    { key: 'h', type: 'number', label: L('Tauchtiefe', 'Diving depth'), min: 0, max: 40, step: 0.5, default: 10, unit: 'm', visibleIf: (v) => v.mode === 'wasser' },
    { key: 'salz', type: 'boolean', label: L('Meerwasser (ρ = 1025 kg/m³)', 'Sea water (ρ = 1025 kg/m³)'), default: false, visibleIf: (v) => v.mode === 'wasser' },
    {
      key: 'gv',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'form', label: L('Gefäße verschiedener Form', 'Vessels of different shapes') },
        { value: 'turm', label: L('Wasserturm', 'Water tower') },
      ],
      default: 'form',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'gefaesse',
    },
    { key: 'fh', type: 'number', label: L('Füllhöhe', 'Filling height'), min: 5, max: 50, step: 1, default: 30, unit: 'cm', visibleIf: (v) => v.mode === 'gefaesse' && v.gv === 'form' },
    {
      key: 'th',
      type: 'number',
      label: L('Wasserspiegel im Turm', 'Water level in the tower'),
      min: 10,
      max: 60,
      step: 1,
      default: 40,
      unit: 'm',
      visibleIf: (v) => v.mode === 'gefaesse' && v.gv === 'turm',
    },
    { key: 'hoehe', type: 'number', label: L('Höhe über dem Meer', 'Height above sea level'), min: 0, max: 9000, step: 1, default: 2000, unit: 'm', visibleIf: (v) => v.mode === 'luft' },
    {
      key: 'mv',
      type: 'choice',
      label: L('Gerät', 'Device'),
      options: [
        { value: 'baro', label: L('Barometer', 'Barometer') },
        { value: 'magde', label: L('Magdeburger Halbkugeln', 'Magdeburg hemispheres') },
      ],
      default: 'baro',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'messen',
    },
    { key: 'pa', type: 'number', label: L('Luftdruck', 'Air pressure'), min: 900, max: 1060, step: 1, default: 1013, unit: 'hPa', visibleIf: (v) => v.mode === 'messen' && v.mv === 'baro' },
    {
      key: 'r',
      type: 'number',
      label: L('Radius der Halbkugeln', 'Radius of the hemispheres'),
      min: 5,
      max: 40,
      step: 1,
      default: 25,
      unit: 'cm',
      visibleIf: (v) => v.mode === 'messen' && v.mv === 'magde',
    },
    {
      key: 'pin',
      type: 'number',
      label: L('Druck innen (abgepumpt)', 'Pressure inside (pumped out)'),
      min: 0,
      max: 1013,
      step: 1,
      default: 50,
      unit: 'hPa',
      visibleIf: (v) => v.mode === 'messen' && v.mv === 'magde',
    },
    { key: 'tag', type: 'boolean', label: L('Tag (Sonne scheint)', 'Day (sun shining)'), default: true, visibleIf: (v) => v.mode === 'wind' },
    { key: 'hdp', type: 'number', label: L('Unterdruck im Mund', 'Underpressure in the mouth'), min: 0, max: 150, step: 5, default: 40, unit: 'hPa', visibleIf: (v) => v.mode === 'halm' },
    { key: 'hl', type: 'number', label: L('Länge des Strohhalms', 'Length of the straw'), min: 10, max: 200, step: 5, default: 25, unit: 'cm', visibleIf: (v) => v.mode === 'halm' },
    {
      key: 'hfl',
      type: 'choice',
      label: L('Flüssigkeit', 'Liquid'),
      options: [
        { value: 'wasser', label: L('Wasser', 'water') },
        { value: 'saft', label: L('Saft', 'juice') },
        { value: 'quecksilber', label: L('Quecksilber (nur gedacht!)', 'mercury (imagined only!)') },
      ],
      default: 'wasser',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'halm',
    },
    { key: 'bsys', type: 'number', label: L('Blutdruck am Herzen', 'Blood pressure at the heart'), min: 90, max: 180, step: 5, default: 120, unit: 'mmHg', visibleIf: (v) => v.mode === 'blut' },
    {
      key: 'bmh',
      type: 'number',
      label: L('Messstelle über dem Herzen', 'Measuring point above the heart'),
      min: -130,
      max: 60,
      step: 5,
      default: 0,
      unit: 'cm',
      visibleIf: (v) => v.mode === 'blut' && v.bliegt !== true,
    },
    { key: 'bliegt', type: 'boolean', label: L('liegen statt stehen', 'lying instead of standing'), default: false, visibleIf: (v) => v.mode === 'blut' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 16, placeholder: L('eine Zahl', 'a number'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  hint: (v) =>
    v.mode === 'auflage'
      ? L('Dieselbe Kraft, verschiedene Flächen: Wie tief sinkt man im Schnee ein?', 'Same force, different areas: how deep do you sink into the snow?')
      : v.mode === 'hydraulik'
        ? L(
            'Der Druck ist in der ganzen Flüssigkeit gleich – am großen Kolben wirkt eine viel größere Kraft. Pumpe und beobachte, wie weit sich die Kolben bewegen.',
            'Pressure is the same throughout the liquid – the large piston feels a much larger force. Pump and watch how far the pistons move.',
          )
        : v.mode === 'wasser'
          ? L('Alle 10 m Wassertiefe kommt etwa 1 bar dazu.', 'Every 10 m of water adds about 1 bar.')
          : v.mode === 'gefaesse'
            ? L(
                'Der Druck am Boden hängt nur von der Höhe des Wassers ab – nicht davon, wie viel Wasser im Gefäß ist.',
                'The pressure at the bottom depends only on the height of the water – not on how much water is in the vessel.',
              )
            : v.mode === 'luft'
              ? L('Je höher, desto weniger Luft liegt über uns.', 'The higher up, the less air lies above us.')
              : v.mode === 'messen'
                ? L(
                    'Der Luftdruck hält einer Flüssigkeitssäule das Gleichgewicht – und drückt luftleere Halbkugeln mit großer Kraft zusammen.',
                    'Air pressure balances a column of liquid – and presses evacuated hemispheres together with a large force.',
                  )
                : v.mode === 'halm'
                  ? L(
                      'Du saugst nicht das Getränk an – du senkst den Druck im Mund. Der äußere Luftdruck drückt die Flüssigkeit hoch. Wie lang darf der Halm sein?',
                      'You do not suck up the drink – you lower the pressure in your mouth. The outside air pressure pushes the liquid up. How long can the straw be?',
                    )
                  : v.mode === 'blut'
                    ? L(
                        'Das Blut in den Adern ist eine Flüssigkeitssäule: Unterhalb des Herzens ist der Druck größer, oberhalb kleiner. Darum misst man am Oberarm auf Herzhöhe.',
                        'The blood in the vessels is a column of liquid: below the heart the pressure is higher, above it lower. That is why it is measured at the upper arm at heart level.',
                      )
                    : v.mode === 'wind'
                      ? L(
                          'Wo die Luft warm wird, steigt sie auf; am Boden entsteht tiefer Druck, und Wind strömt nach.',
                          'Where air gets warm it rises; low pressure forms at the ground and wind flows in.',
                        )
                      : L('Rechne und gib die Zahl ein. Komma oder Punkt sind beide in Ordnung.', 'Work it out and enter the number. A comma or a point are both fine.'),
  actions: [
    { id: 'pump', label: L('Pumpen (ein Hub)', 'Pump (one stroke)'), primary: true, visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'pump10', label: L('10 Hübe', '10 strokes'), visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'down', label: L('Ablassen', 'Release'), visibleIf: (v) => v.mode === 'hydraulik' },
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  readouts: [
    { key: 'p', label: L('Druck', 'Pressure'), spoiler: true },
    { key: 'F2', label: L('Kraft', 'Force'), spoiler: true },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  presets: [
    { id: 'heel', label: L('Stöckelschuh', 'High heel'), values: { mode: 'auflage', flaeche: 'absatz' } },
    { id: 'snow', label: L('Schneeschuh', 'Snowshoe'), values: { mode: 'auflage', flaeche: 'schneeschuh' } },
    { id: 'car', label: L('Auto heben', 'Lift a car'), values: { mode: 'hydraulik', F1: 100, d1: 2, d2: 20 } },
    { id: 'same', label: L('Gleiche Kolben: keine Verstärkung', 'Equal pistons: no gain'), values: { mode: 'hydraulik', F1: 100, d1: 10, d2: 10 } },
    { id: 'dive', label: L('Tauchen 10 m', 'Diving 10 m'), values: { mode: 'wasser', h: 10 } },
    { id: 'dive30', label: L('Tauchen 30 m im Meer', 'Diving 30 m in the sea'), values: { mode: 'wasser', h: 30, salz: true } },
    { id: 'paradox', label: L('Hydrostatisches Paradoxon', 'Hydrostatic paradox'), values: { mode: 'gefaesse', gv: 'form', fh: 30 } },
    { id: 'tower', label: L('Wasserturm 40 m', 'Water tower 40 m'), values: { mode: 'gefaesse', gv: 'turm', th: 40 } },
    { id: 'towerlow', label: L('Turm zu niedrig: oben kein Wasser', 'Tower too low: no water at the top'), values: { mode: 'gefaesse', gv: 'turm', th: 20 } },
    { id: 'zug', label: L('Zugspitze', 'Zugspitze'), values: { mode: 'luft', hoehe: 2962 } },
    { id: 'everest', label: L('Mount Everest', 'Mount Everest'), values: { mode: 'luft', hoehe: 8849 } },
    { id: 'baro', label: L('Barometer: Quecksilber und Wasser', 'Barometer: mercury and water'), values: { mode: 'messen', mv: 'baro', pa: 1013 } },
    { id: 'storm', label: L('Sturmtief 960 hPa', 'Storm low 960 hPa'), values: { mode: 'messen', mv: 'baro', pa: 960 } },
    { id: 'magde', label: L('Magdeburger Halbkugeln (1656)', 'Magdeburg hemispheres (1656)'), values: { mode: 'messen', mv: 'magde', r: 25, pin: 50 } },
    { id: 'day', label: L('Seewind am Tag', 'Sea breeze by day'), values: { mode: 'wind', tag: true } },
    { id: 'night', label: L('Landwind in der Nacht', 'Land breeze at night'), values: { mode: 'wind', tag: false } },
    { id: 'halm', label: L('Strohhalm 25 cm', 'Straw 25 cm'), values: { mode: 'halm', hdp: 40, hl: 25, hfl: 'wasser' } },
    { id: 'halm2', label: L('Strohhalm 2 m – zu lang?', 'Straw 2 m – too long?'), values: { mode: 'halm', hdp: 100, hl: 200, hfl: 'wasser' } },
    { id: 'fuss', label: L('Blutdruck an den Füßen', 'Blood pressure at the feet'), values: { mode: 'blut', bsys: 120, bmh: -120, bliegt: false } },
    { id: 'arm', label: L('Arm hochgestreckt', 'Arm raised'), values: { mode: 'blut', bsys: 120, bmh: 50, bliegt: false } },
    { id: 'quiz', label: L('Üben: elf Aufgabenarten', 'Practice: eleven kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasH: 'Ein Glas mit Getränk und ein Strohhalm bis zum Mund; die Flüssigkeit steigt im Halm so hoch, wie der Luftdruck sie drücken kann',
      canvasB: 'Ein stehender Mensch mit Herz und Messstelle; daneben Balken für den Blutdruck an Kopf, Herz und Füßen',
      hRise: 'Der Luftdruck drückt die Flüssigkeit bis zu {h} cm hoch.',
      hDrink: 'Die Flüssigkeit erreicht den Mund – du trinkst.',
      hShort: 'Zu lang: Die Flüssigkeit bleibt nach {h} cm stehen.',
      hIn: 'außen {a} hPa, im Mund {i} hPa',
      hInfo: 'Mit dem Mund schafft man etwa 100 hPa Unterdruck – genug für rund einen Meter Wasser. Auch die beste Saugpumpe hebt Wasser höchstens etwa 10 m, weil der Luftdruck nicht mehr hergibt.',
      hAir: 'Luftdruck',
      hMouth: 'Mund',
      bHere: 'An der Messstelle: {p} mmHg',
      bInfo:
        'Unter dem Herzen kommt der Druck der Blutsäule hinzu, darüber fehlt er. Beim Liegen sind alle Stellen etwa auf Herzhöhe. Eine Giraffe braucht am Herzen etwa doppelt so viel Druck wie wir, damit das Blut den Kopf erreicht.',
      bLying: 'Im Liegen: überall etwa {p} mmHg',
      bHead: 'Kopf',
      bHeart: 'Herz',
      bFeet: 'Füße',
      bPoint: 'Messstelle',
      hgShort: 'mmHg',
      canvas: 'Druck: Person im Schnee, hydraulische Presse, Tauchroboter, Gefäße und Wasserturm, Berg, Barometer und Halbkugeln oder Küste mit Wind; daneben Diagramme',
      canvasQuiz: 'Übungsaufgabe zum Druck mit Rückmeldung',
      pAuflage: 'p = F / A = {F} N / {A} cm² ≈ {p}',
      pHyd: 'p = F₁ / A₁ ≈ {p} (überall in der Flüssigkeit gleich)',
      F2Val: 'F₂ = p · A₂ ≈ {F} N – {k}-mal so groß; dafür bewegt sich der große Kolben nur 1/{k} des Weges.',
      pumpInfo: '{n} Hübe à {s} cm: großer Kolben {h} cm gehoben. Arbeit: F₁ · s₁ = {W1} J = F₂ · s₂',
      pWater: 'p = p_Luft + ρ · g · h ≈ 1,013 bar + {w} bar = {p} bar',
      pVessel: 'p = ρ · g · h ≈ {p} Pa am Boden – in allen Gefäßen gleich',
      FVessel: 'Wassermengen {v1} l, {v2} l, {v3} l – trotzdem gleicher Druck',
      pTower: 'Hahn im Erdgeschoss: {p0} bar, im obersten Stock (32 m): {p4} bar',
      tTower: 'Wo der Hahn höher liegt als der Wasserspiegel im Turm, kommt kein Wasser.',
      pAir: 'p ≈ {p} hPa ({r} % des Drucks auf Meereshöhe)',
      pBaro: 'Quecksilbersäule {hg} mm, Wassersäule {hw} m',
      FMagde: 'F = (p_außen − p_innen) · π · r² ≈ {F} N – so viel wie die Gewichtskraft von {m} kg',
      iBaro: 'Der Luftdruck drückt auf die offene Schale und hält die Säule im Rohr. Über der Säule ist fast Vakuum.',
      iMagde: 'Innen fehlt die Luft, außen drückt sie mit voller Kraft. Otto von Guericke ließ 1656 Pferde daran ziehen.',
      windDay: 'Tagsüber wird das Land wärmer als das Meer. Über dem Land steigt warme Luft auf, am Boden entsteht ein Tief (T). Die Luft strömt vom Hoch (H) über dem Meer zum Land: Seewind.',
      windNight: 'Nachts kühlt das Land schneller ab als das Meer. Jetzt steigt die Luft über dem wärmeren Meer auf, und der Wind weht vom Land aufs Meer: Landwind.',
      kPa: 'p in kPa',
      bar: 'p in bar',
      hPa: 'p in hPa',
      hm: 'h in m',
      hcm: 'h in cm',
      Pa: 'p in Pa',
      zm: 'Höhe des Hahns in m',
      strokes: 'Hübe',
      hLift: 'Hubhöhe in cm',
      kN: 'F in kN',
      pinAx: 'p innen in hPa',
      hgAx: 'Säule in mm',
      land: 'Land',
      sea: 'Meer',
      car: 'Auto',
      floor: 'Stock',
      noWater: 'kein Wasser',
      mercury: 'Quecksilber',
      water: 'Wasser',
      vacuum: 'Vakuum',
      lowP: 'T',
      qTitle: 'Aufgabe {n}',
      qHow: 'Gib deine Antwort ein und drücke „Prüfen“.',
      qOk: 'Richtig!',
      qNo: 'Noch nicht – versuche es noch einmal.',
      qSol: 'Lösung',
      qScore: '{k} von {n} richtig · Serie {s}',
      qYour: 'Deine Antwort: {a}',
      qBad: 'Bitte eine Zahl eingeben.',
    },
    en: {
      canvasH: 'A glass with a drink and a straw up to the mouth; the liquid rises in the straw as high as the air pressure can push it',
      canvasB: 'A standing person with the heart and a measuring point; next to it bars for the blood pressure at head, heart and feet',
      hRise: 'The air pressure pushes the liquid up to {h} cm.',
      hDrink: 'The liquid reaches your mouth – you are drinking.',
      hShort: 'Too long: the liquid stops after {h} cm.',
      hIn: 'outside {a} hPa, in the mouth {i} hPa',
      hInfo:
        'With your mouth you can manage about 100 hPa of underpressure – enough for roughly one metre of water. Even the best suction pump lifts water by at most about 10 m because air pressure cannot give more.',
      hAir: 'air pressure',
      hMouth: 'mouth',
      bHere: 'At the measuring point: {p} mmHg',
      bInfo:
        'Below the heart the pressure of the blood column is added, above it it is missing. When lying down all points are roughly at heart level. A giraffe needs about twice our pressure at the heart so that the blood reaches its head.',
      bLying: 'Lying down: about {p} mmHg everywhere',
      bHead: 'head',
      bHeart: 'heart',
      bFeet: 'feet',
      bPoint: 'measuring point',
      hgShort: 'mmHg',
      canvas: 'Pressure: person in snow, hydraulic press, underwater robot, vessels and water tower, mountain, barometer and hemispheres or coast with wind; next to it graphs',
      canvasQuiz: 'Practice task on pressure with feedback',
      pAuflage: 'p = F / A = {F} N / {A} cm² ≈ {p}',
      pHyd: 'p = F₁ / A₁ ≈ {p} (the same everywhere in the liquid)',
      F2Val: 'F₂ = p · A₂ ≈ {F} N – {k} times as large; in return the large piston moves only 1/{k} of the distance.',
      pumpInfo: '{n} strokes of {s} cm: large piston raised {h} cm. Work: F₁ · s₁ = {W1} J = F₂ · s₂',
      pWater: 'p = p_air + ρ · g · h ≈ 1.013 bar + {w} bar = {p} bar',
      pVessel: 'p = ρ · g · h ≈ {p} Pa at the bottom – the same in every vessel',
      FVessel: 'amounts of water {v1} l, {v2} l, {v3} l – still the same pressure',
      pTower: 'tap on the ground floor: {p0} bar, on the top floor (32 m): {p4} bar',
      tTower: 'Where the tap is higher than the water level in the tower, no water comes out.',
      pAir: 'p ≈ {p} hPa ({r} % of the pressure at sea level)',
      pBaro: 'mercury column {hg} mm, water column {hw} m',
      FMagde: 'F = (p_out − p_in) · π · r² ≈ {F} N – as much as the weight of {m} kg',
      iBaro: 'Air pressure pushes on the open dish and holds up the column in the tube. Above the column there is almost a vacuum.',
      iMagde: 'Inside there is no air, outside the air pushes with full force. In 1656 Otto von Guericke had horses pull on them.',
      windDay: 'By day the land gets warmer than the sea. Warm air rises over the land, a low (L) forms at the ground. Air flows from the high (H) over the sea to the land: sea breeze.',
      windNight: 'At night the land cools faster than the sea. Now air rises over the warmer sea and the wind blows from land to sea: land breeze.',
      kPa: 'p in kPa',
      bar: 'p in bar',
      hPa: 'p in hPa',
      hm: 'h in m',
      hcm: 'h in cm',
      Pa: 'p in Pa',
      zm: 'height of the tap in m',
      strokes: 'strokes',
      hLift: 'lift in cm',
      kN: 'F in kN',
      pinAx: 'p inside in hPa',
      hgAx: 'column in mm',
      land: 'land',
      sea: 'sea',
      car: 'car',
      floor: 'floor',
      noWater: 'no water',
      mercury: 'mercury',
      water: 'water',
      vacuum: 'vacuum',
      lowP: 'L',
      qTitle: 'Task {n}',
      qHow: 'Enter your answer and press “Check”.',
      qOk: 'Correct!',
      qNo: 'Not yet – try again.',
      qSol: 'Solution',
      qScore: '{k} of {n} correct · streak {s}',
      qYour: 'Your answer: {a}',
      qBad: 'Please enter a number.',
    },
  },

  mount(ctx) {
    const surface = new Surface(ctx, ctx.t('canvas'));
    // Bei großer Fläche alles gleichmäßig größer zeichnen (Schrift, Linien)
    surface.autoZoom(700, 380);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const en = () => ctx.lang === 'en';
    const mode = () => p.mode as Mode;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const plot = new Plot(surface, {
      x: [0, 1],
      y: [0, 1],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => {
        const r = split(w, h).chart;
        return { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
      },
    });
    let anim = 0;

    /* Hydraulik: Hübe und laufender Hub */
    let strokes = 0;
    let queued = 0;
    let strokePhase = 0;

    /* Übung */
    let task: PressureTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };

    const rho = () => (p.salz ? 1025 : 1000);
    const pText = (pa: number) => (pa >= 1e5 ? `${fmt.num(pa / 1e5, 2)} bar` : pa >= 1000 ? `${fmt.num(pa / 1000, 1)} kPa` : `${fmt.num(pa, 0)} Pa`);
    const area = (d: number) => (Math.PI * (d / 100) ** 2) / 4;
    /** Hubhöhe des großen Kolbens in cm (inkl. laufendem Hub). */
    const liftCm = () => pumpLift(strokes + strokePhase, STROKE, area(p.d1), area(p.d2)) * 100;

    function setupPlot(): void {
      const m = mode();
      const pad = { left: 52, right: 14, top: 22, bottom: 24 };
      if (m === 'auflage') {
        plot.setRangePadded([0, 4.6], [0, 3000], pad);
        plot.setAxes({ x: { label: '' }, y: { label: ctx.t('kPa') } });
      } else if (m === 'hydraulik') {
        const k = area(p.d1) / area(p.d2);
        plot.setRangePadded([0, 30], [0, Math.max(1, 30 * STROKE * 100 * k * 1.1)], pad);
        plot.setAxes({ x: { label: ctx.t('strokes'), minStep: 1 }, y: { label: ctx.t('hLift') } });
      } else if (m === 'wasser') {
        plot.setRangePadded([0, 40], [0, 5.5], pad);
        plot.setAxes({ x: { label: ctx.t('hm') }, y: { label: ctx.t('bar') } });
      } else if (m === 'gefaesse') {
        if (p.gv === 'form') {
          plot.setRangePadded([0, 50], [0, 5200], pad);
          plot.setAxes({ x: { label: ctx.t('hcm') }, y: { label: ctx.t('Pa') } });
        } else {
          plot.setRangePadded([0, 40], [0, 6.2], pad);
          plot.setAxes({ x: { label: ctx.t('zm') }, y: { label: ctx.t('bar') } });
        }
      } else if (m === 'luft') {
        plot.setRangePadded([0, 9000], [0, 1100], pad);
        plot.setAxes({ x: { label: ctx.t('hm') }, y: { label: ctx.t('hPa') } });
      } else if (m === 'messen') {
        if (p.mv === 'baro') {
          plot.setRangePadded([0, 1060], [0, 820], pad);
          plot.setAxes({ x: { label: ctx.t('hPa') }, y: { label: ctx.t('hgAx') } });
        } else {
          const Fmax = hemisphereForce(p.r / 100, 0) / 1000;
          plot.setRangePadded([0, 1013], [0, Math.max(0.5, Fmax * 1.12)], pad);
          plot.setAxes({ x: { label: ctx.t('pinAx') }, y: { label: ctx.t('kN') } });
        }
      }
    }

    function updateReadouts(): void {
      for (const k of ['p', 'F2', 'info']) ctx.readout(k, null);
      if (mode() === 'halm') {
        const hmax = strawHeight(p.hdp, LIQUID[p.hfl as string]!) * 100;
        ctx.readout('p', tr('hIn', { a: fmt.num(P0, 0), i: fmt.num(P0 - p.hdp, 0) }));
        ctx.readout('F2', hmax >= p.hl ? ctx.t('hDrink') : tr('hShort', { h: fmt.num(hmax, hmax < 10 ? 1 : 0) }));
        ctx.readout('info', ctx.t('hInfo'));
        return;
      }
      if (mode() === 'blut') {
        ctx.readout('p', p.bliegt ? tr('bLying', { p: fmt.num(p.bsys, 0) }) : tr('bHere', { p: fmt.num(bloodPressureAt(p.bsys, -p.bmh / 100), 0) }));
        ctx.readout('info', ctx.t('bInfo'));
        return;
      }
      const m = mode();
      if (m === 'auflage') {
        const A = AREAS[p.flaeche]!;
        ctx.readout('p', tr('pAuflage', { F: fmt.num(p.F, 0), A: fmt.num(A, 0), p: pText(pressure(p.F, A / 1e4)) }));
      } else if (m === 'hydraulik') {
        const h = hydraulic(p.F1, area(p.d1), area(p.d2), 1);
        ctx.readout('p', tr('pHyd', { p: pText(h.p) }));
        ctx.readout('F2', tr('F2Val', { F: fmt.num(h.F2, 0), k: fmt.num(h.F2 / p.F1, 0) }));
        if (strokes > 0) ctx.readout('info', tr('pumpInfo', { n: strokes, s: fmt.num(STROKE * 100, 0), h: fmt.num(liftCm(), 2), W1: fmt.num(p.F1 * STROKE * strokes, 1) }));
      } else if (m === 'wasser') {
        const w = hydrostatic(rho(), p.h) / 1e5;
        ctx.readout('p', tr('pWater', { w: fmt.num(w, 2), p: fmt.num(1.013 + w, 2) }));
      } else if (m === 'gefaesse') {
        if (p.gv === 'form') {
          const b = bottomPressure(1000, p.fh / 100, 0.01);
          ctx.readout('p', tr('pVessel', { p: fmt.num(b.p, 0) }));
          const vols = vesselVolumes();
          ctx.readout('F2', tr('FVessel', { v1: fmt.num(vols[0]!, 1), v2: fmt.num(vols[1]!, 1), v3: fmt.num(vols[2]!, 1) }));
        } else {
          ctx.readout('p', tr('pTower', { p0: fmt.num(tapPressure(p.th, 0) / 1e5, 2), p4: fmt.num(tapPressure(p.th, 32) / 1e5, 2) }));
          ctx.readout('info', ctx.t('tTower'));
        }
      } else if (m === 'luft') {
        const pa = airPressure(p.hoehe);
        ctx.readout('p', tr('pAir', { p: fmt.num(pa, 0), r: fmt.num((100 * pa) / P0, 0) }));
      } else if (m === 'messen') {
        if (p.mv === 'baro') {
          ctx.readout('p', tr('pBaro', { hg: fmt.num(barometerHeight(p.pa, 13546) * 1000, 0), hw: fmt.num(barometerHeight(p.pa, 1000), 2) }));
          ctx.readout('info', ctx.t('iBaro'));
        } else {
          const F = hemisphereForce(p.r / 100, p.pin);
          ctx.readout('F2', tr('FMagde', { F: fmt.num(F, 0), m: fmt.num(F / G, 0) }));
          ctx.readout('info', ctx.t('iMagde'));
        }
      } else if (m === 'wind') {
        ctx.readout('info', ctx.t(p.tag ? 'windDay' : 'windNight'));
      } else {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.all, s: score.streak }));
      }
    }

    /** Wassermengen der drei Gefäße in Litern (Röhre, Eimer, Trichter-Schüssel). */
    function vesselVolumes(): number[] {
      const h = p.fh / 10; // dm
      const tube = Math.PI * 0.25 ** 2 * h;
      const bucket = Math.PI * 1 ** 2 * h;
      // Schüssel: unten Radius 1 dm, oben weiter (Kegelstumpf, Wand mit 45°)
      const r2 = 1 + h;
      const bowl = (Math.PI * h * (1 + r2 + r2 * r2)) / 3;
      return [tube, bucket, bowl];
    }

    /* ---------- Hilfen ---------- */
    function arrow(g: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number, color: string, w = 3): void {
      const a = Math.atan2(y1 - y0, x1 - x0);
      g.strokeStyle = color;
      g.fillStyle = color;
      g.lineWidth = w;
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1 - 8 * Math.cos(a), y1 - 8 * Math.sin(a));
      g.stroke();
      g.beginPath();
      g.moveTo(x1, y1);
      g.lineTo(x1 - 12 * Math.cos(a) + 6 * Math.sin(a), y1 - 12 * Math.sin(a) - 6 * Math.cos(a));
      g.lineTo(x1 - 12 * Math.cos(a) - 6 * Math.sin(a), y1 - 12 * Math.sin(a) + 6 * Math.cos(a));
      g.closePath();
      g.fill();
    }

    function wrap(g: CanvasRenderingContext2D, s: string, maxW: number): string[] {
      const lines: string[] = [];
      let cur = '';
      for (const w of s.split(' ')) {
        const next = cur ? `${cur} ${w}` : w;
        if (g.measureText(next).width > maxW && cur) {
          lines.push(cur);
          cur = w;
        } else cur = next;
      }
      if (cur) lines.push(cur);
      return lines;
    }

    /* ---------- Auflagedruck ---------- */
    function scenePhoto(key: string, r: Rect, dim = 0): boolean {
      const photo = ctx.images.get(key);
      if (!photo || r.w <= 0 || r.h <= 0) return false;
      const g = surface.g;
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 8);
      g.clip();
      drawImageFit(g, photo, r, 'cover');
      const shade = Math.max(dim, ctx.theme.dark ? 0.45 : 0);
      if (shade > 0) {
        g.fillStyle = withAlpha(ctx.theme.dark ? ctx.theme.bg : ctx.theme.text, shade);
        g.fillRect(r.x, r.y, r.w, r.h);
      }
      g.restore();
      return true;
    }

    function sceneLabel(value: string, x: number, y: number, minX: number, maxX: number, size = 12): void {
      const g = surface.g;
      const th = ctx.theme;
      const font = `700 ${size}px ${th.font}`;
      g.font = font;
      const w = Math.min(maxX - minX, g.measureText(value).width + 16);
      const left = Math.max(minX, Math.min(maxX - w, x - w / 2));
      drawCard(g, { x: left, y: y - 11, w, h: 22 }, th);
      text(g, value, left + w / 2, y, { font, color: th.text });
    }

    function drawAuflage(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const A = AREAS[p.flaeche]!;
      const pr = pressure(p.F, A / 1e4);
      const snowTop = r.y + r.h * 0.62;
      const photographedSnow = scenePhoto('snow', { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 });
      if (!photographedSnow) {
        // Schneedecke: weißer Verlauf mit Glitzer
        const snow = g.createLinearGradient(0, snowTop, 0, r.y + r.h);
        snow.addColorStop(0, th.dark ? '#e8eef6' : '#ffffff');
        snow.addColorStop(1, th.dark ? '#9fb0c6' : '#cfdcec');
        roundRect(g, r.x + 10, snowTop, r.w - 20, r.y + r.h - snowTop - 10, 8);
        g.fillStyle = snow;
        g.fill();
        g.strokeStyle = withAlpha('#7a93b5', 0.6);
        g.lineWidth = 1.5;
        g.stroke();
        g.fillStyle = withAlpha('#7a93b5', 0.35);
        for (let i = 0; i < 40; i++) {
          const sx = r.x + 16 + ((i * 97) % 1000) / 1000 * (r.w - 32);
          const sy = snowTop + 6 + ((i * 53) % 100) / 100 * (r.y + r.h - snowTop - 24);
          g.fillRect(sx, sy, 2, 2);
        }
      }
      // Einsinken: logarithmisch, damit alle Fälle ins Bild passen
      const sink = Math.min(r.h * 0.3, 6 * Math.log10(1 + pr / 200) * 6);
      const cx = r.x + r.w / 2;
      const footW = Math.min(r.w * 0.5, 30 + Math.sqrt(A) * 3.2);
      const foot = snowTop + sink;
      const bodyH = Math.min(r.h * 0.4, 130);
      const top = foot - bodyH - 12;
      const shoe = p.flaeche === 'absatz' ? ctx.images.get('heel') : p.flaeche === 'schuh' ? ctx.images.get('trainer') : null;
      if (shoe) {
        const w = Math.min(r.w * 0.49, r.h * 0.74);
        const h = w * shoe.height / shoe.width;
        // Der untere Bildrand liegt knapp unter der Sohle.
        drawImageFit(g, shoe, { x: cx - w / 2, y: foot - h * 0.97, w, h });
      } else {
        drawPerson(g, th, cx, foot - 4, bodyH + 12, { shirt: th.series[4]! });
        g.fillStyle = th.series[0]!;
        if (p.flaeche === 'absatz') {
          g.fillRect(cx - 18, foot - 8, 6, 8);
          g.fillRect(cx + 12, foot - 8, 6, 8);
        } else {
          roundRect(g, cx - footW / 2, foot - 8, footW, 8, 3);
          g.fill();
        }
      }
      g.strokeStyle = th.muted;
      g.lineWidth = 1.5;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(r.x + 10, snowTop);
      g.lineTo(r.x + r.w - 10, snowTop);
      g.stroke();
      g.setLineDash([]);
      const forceX = Math.min(r.x + r.w - 28, cx + Math.max(footW / 2, r.w * 0.24) + 22);
      const forceTop = Math.max(r.y + 42, shoe ? foot - bodyH : top + 30);
      arrow(g, forceX, forceTop, forceX, Math.min(r.y + r.h - 36, forceTop + 40 + p.F / 15), th.series[1]!);
      sceneLabel(`F = ${fmt.num(p.F, 0)} N`, forceX, forceTop - 15, r.x + 12, r.x + r.w - 12);
      sceneLabel(`A = ${fmt.num(A, 0)} cm²`, r.x + 65, r.y + 28, r.x + 12, r.x + r.w - 12);
    }

    function drawAuflageChart(): void {
      const th = ctx.theme;
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      const keys = ['absatz', 'schuh', 'schneeschuh', 'ski'];
      const names: Record<string, [string, string]> = { absatz: ['Absatz', 'heel'], schuh: ['Schuh', 'shoe'], schneeschuh: ['Schneeschuh', 'snowshoe'], ski: ['Ski', 'ski'] };
      keys.forEach((k, i) => {
        const v = pressure(p.F, AREAS[k]! / 1e4) / 1000;
        const shown = Math.min(v, 2900);
        const x = 0.6 + i * 1.1;
        plot.polygon(
          [
            [x - 0.35, 0],
            [x + 0.35, 0],
            [x + 0.35, shown],
            [x - 0.35, shown],
          ],
          { fill: k === p.flaeche ? th.series[1]! : withAlpha(th.muted, 0.4) },
        );
        plot.text(x, shown, fmt.num(v, v < 10 ? 1 : 0), { color: th.text, size: 12, weight: 'bold', align: 'center', offset: [0, -8] });
        plot.text(x, shown, names[k]![en() ? 1 : 0], { color: th.muted, size: 11, align: 'center', offset: [0, -24] });
      });
      plot.end();
    }

    const sprites = new Map<string, HTMLCanvasElement>();
    /** Freigestelltes Foto in w × h (optional Ausschnitt), im Dunkelmodus mit Schleier; null ohne Foto. */
    function sprite(key: string, w: number, h: number, crop?: Rect): HTMLCanvasElement | null {
      const img = ctx.images.get(key);
      if (!img || w < 4 || h < 4) return null;
      const base = scaledSprite(img, w, h, surface.dpr, { crop });
      const th = ctx.theme;
      if (!th.dark) return base;
      const id = `${key}|${Math.round(w * 2)}|${Math.round(h * 2)}|${surface.dpr}|${th.bg}`;
      let out = sprites.get(id);
      if (!out) {
        const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
        g.drawImage(base, 0, 0, w, h);
        g.globalCompositeOperation = 'source-atop';
        g.fillStyle = withAlpha(th.bg, 0.45);
        g.fillRect(0, 0, w, h);
        if (sprites.size > 16) sprites.clear();
        sprites.set(id, (out = canvas));
      }
      return out;
    }

    /* ---------- Hydraulische Presse ---------- */
    function drawHydraulik(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const h = hydraulic(p.F1, area(p.d1), area(p.d2), 1);
      const base = r.y + r.h - 30;
      const maxW = r.w * 0.42;
      const w2 = Math.max(40, (maxW * p.d2) / 40);
      const w1 = Math.max(10, (maxW * p.d1) / 40);
      const x1 = r.x + r.w * 0.22;
      const x2 = r.x + r.w * 0.66;
      const lvl0 = base - r.h * 0.3;
      // Bewegung: kleiner Kolben geht beim Hub nach unten (Darstellung bis 50 px), großer steigt
      const down = Math.sin(Math.PI * strokePhase) * Math.min(50, r.h * 0.16);
      const ppcm = Math.min(6, (r.h * 0.25) / Math.max(1, (30 * STROKE * 100 * area(p.d1)) / area(p.d2)));
      const up = Math.min(r.h * 0.3, liftCm() * ppcm);
      const l1 = lvl0 + down;
      const l2 = lvl0 - up;
      g.fillStyle = withAlpha(th.series[0]!, 0.35);
      g.fillRect(x1 - w1 / 2, l1, w1, base - l1);
      g.fillRect(x2 - w2 / 2, l2, w2, base - l2);
      g.fillRect(x1 + w1 / 2, base - 24, x2 - w2 / 2 - (x1 + w1 / 2), 24);
      g.strokeStyle = th.text;
      g.lineWidth = 3;
      const wallTop = lvl0 - r.h * 0.36;
      g.beginPath();
      g.moveTo(x1 - w1 / 2, wallTop);
      g.lineTo(x1 - w1 / 2, base);
      g.lineTo(x2 + w2 / 2, base);
      g.lineTo(x2 + w2 / 2, wallTop);
      g.moveTo(x1 + w1 / 2, wallTop);
      g.lineTo(x1 + w1 / 2, base - 24);
      g.lineTo(x2 - w2 / 2, base - 24);
      g.lineTo(x2 - w2 / 2, wallTop);
      g.stroke();
      g.fillStyle = th.muted;
      g.fillRect(x1 - w1 / 2, l1 - 8, w1, 8);
      g.fillRect(x2 - w2 / 2, l2 - 8, w2, 8);
      // Auto auf dem großen Kolben
      const cw = Math.min(w2 * 1.6, r.w * 0.3);
      const ch = cw * 0.32;
      const cy = l2 - 8 - ch;
      const carH = (cw * 686) / 1600;
      const car = sprite('car', cw, carH);
      if (car) g.drawImage(car, x2 - cw / 2, l2 - 8 - carH, cw, carH);
      else {
        roundRect(g, x2 - cw / 2, cy + ch * 0.3, cw, ch * 0.5, 6);
        g.fillStyle = th.series[2]!;
        g.fill();
        roundRect(g, x2 - cw * 0.28, cy, cw * 0.5, ch * 0.4, 6);
        g.fill();
        g.fillStyle = th.text;
        for (const wx of [x2 - cw * 0.3, x2 + cw * 0.3]) {
          g.beginPath();
          g.arc(wx, cy + ch * 0.82, ch * 0.18, 0, Math.PI * 2);
          g.fill();
        }
      }
      arrow(g, x1, l1 - 70, x1, l1 - 10, th.series[1]!);
      text(g, `F₁ = ${fmt.num(p.F1, 0)} N`, x1, l1 - 82, { font: `700 13px ${th.font}`, color: th.series[1]! });
      const lF = Math.min(r.h * 0.2, 20 + 8 * Math.log2(1 + h.F2 / p.F1) * 4);
      arrow(g, x2 + cw / 2 + 18, l2 - 8, x2 + cw / 2 + 18, l2 - 8 - lF, th.series[2]!, 4);
      // Beschriftung links bündig am Pfeil, damit sie nicht in das Auto ragt; am rechten Rand rechtsbündig
      const f2 = `F₂ = ${fmt.num(h.F2, 0)} N`;
      g.font = `700 13px ${th.font}`;
      const f2w = g.measureText(f2).width;
      const f2x = Math.min(x2 + cw / 2 + 10, r.x + r.w - 4 - f2w);
      // Passt sie nicht neben das Auto (schmale Bühne), steht sie über dem Autodach
      const beside = f2x >= x2 + cw / 2 - 4;
      const f2y = beside ? l2 - 20 - lF : Math.min(l2 - 20 - lF, l2 - 8 - (car ? carH : ch) - 12);
      text(g, f2, f2x, f2y, { font: `700 13px ${th.font}`, color: th.series[2]!, align: 'left' });
      text(g, `${ctx.t('strokes')}: ${strokes}`, x1, base + 16, { font: `600 12px ${th.font}`, color: th.muted });
    }

    function drawHydraulikChart(): void {
      const th = ctx.theme;
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      const k = (STROKE * 100 * area(p.d1)) / area(p.d2);
      plot.fn((n) => n * k, { color: withAlpha(th.muted, 0.6), width: 1.5, dash: [6, 5], from: 0, to: 30 });
      const pts: [number, number][] = [];
      for (let n = 0; n <= strokes; n++) pts.push([n, n * k]);
      if (strokePhase > 0) pts.push([strokes + strokePhase, (strokes + strokePhase) * k]);
      plot.polyline(pts, { color: th.series[2]!, width: 3 });
      plot.point(strokes + strokePhase, liftCm(), { color: th.series[2]!, radius: 5 });
      plot.end();
    }

    /* ---------- Tauchen ---------- */
    function drawWasser(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const top = r.y + 30;
      const bot = r.y + r.h - 16;
      const water = { x: r.x + 54, y: top, w: r.w - 64, h: bot - top };
      if (!scenePhoto('underwater', water)) {
        // Wasser wird mit der Tiefe dunkler, Lichtstrahlen von oben
        const sea = g.createLinearGradient(0, top, 0, bot);
        sea.addColorStop(0, th.dark ? '#1f6e9e' : '#6cc3ea');
        sea.addColorStop(1, th.dark ? '#082338' : '#0d4a78');
        g.fillStyle = sea;
        g.fillRect(water.x, water.y, water.w, water.h);
        g.fillStyle = 'rgba(255,255,255,0.07)';
        for (let i = 0; i < 4; i++) {
          const x0 = r.x + r.w * (0.15 + i * 0.22);
          g.beginPath();
          g.moveTo(x0, top);
          g.lineTo(x0 + 26, top);
          g.lineTo(x0 + 70, bot);
          g.lineTo(x0 + 20, bot);
          g.closePath();
          g.fill();
        }
      }
      for (let d = 0; d <= 40; d += 10) {
        const y = top + ((bot - top) * d) / 40;
        g.strokeStyle = withAlpha(th.muted, 0.5);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(r.x + 44, y);
        g.lineTo(water.x, y);
        g.stroke();
        text(g, `${d} m`, r.x + 41, y, { font: `600 12px ${th.font}`, color: th.text, align: 'right' });
      }
      const y = Math.max(top + 10, Math.min(bot - 10, top + ((bot - top) * p.h) / 40));
      const cx = water.x + water.w / 2;
      const rov = ctx.images.get('rov');
      // Foto 640×320, Roboter x 14–625, y 9–311 (Kuppel rechts)
      const rw = Math.min(150, water.w * 0.42);
      const rh = (rw * 302) / 611;
      if (rov) {
        g.drawImage(scaledSprite(rov, rw, rh, surface.dpr, { crop: { x: 14, y: 9, w: 611, h: 302 } }), cx - rw / 2, y - rh / 2, rw, rh);
      } else {
        g.save();
        g.translate(cx, y);
        g.scale(1.6, 1.6);
        g.translate(-cx, -y);
        // Taucher: Anzug, Flasche, Flossen, Maske
        const suit = th.dark ? '#2f3a4a' : '#1f2937';
        g.fillStyle = '#c9ccd2';
        roundRect(g, cx - 24, y - 15, 34, 9, 4);
        g.fill();
        g.fillStyle = suit;
        roundRect(g, cx - 30, y - 8, 60, 16, 8);
        g.fill();
        g.fillStyle = th.series[3]!;
        g.beginPath();
        g.moveTo(cx - 30, y - 4);
        g.lineTo(cx - 52, y - 12);
        g.lineTo(cx - 50, y + 4);
        g.closePath();
        g.fill();
        g.fillStyle = suit;
        g.beginPath();
        g.arc(cx + 36, y, 9, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = withAlpha('#8fd3ff', 0.9);
        roundRect(g, cx + 38, y - 6, 9, 7, 2);
        g.fill();
        g.restore();
      }
      // Luftblasen steigen auf (nur beim Taucher)
      g.strokeStyle = withAlpha(th.series[0]!, 0.8);
      g.lineWidth = 1.5;
      for (let k = 0; k < (rov ? 0 : 5); k++) {
        const ph = (anim * 0.5 + k / 5) % 1;
        const by = y - 10 - ph * (y - top);
        const rr = 2 + 3 * ph;
        g.beginPath();
        g.arc(cx + 40 + Math.sin(ph * 12 + k) * 5, by, rr, 0, Math.PI * 2);
        g.stroke();
      }
      const len = Math.min(26, 6 + 4 * (1 + hydrostatic(rho(), p.h) / 1e5));
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        const ex = cx + Math.cos(a) * (rov ? rw * 0.54 : 44);
        const ey = y + Math.sin(a) * (rov ? rh * 0.56 : 18);
        arrow(g, ex + Math.cos(a) * len, ey + Math.sin(a) * len, ex, ey, th.series[1]!, 2);
      }
    }

    /* ---------- Gefäße und Wasserturm ---------- */
    function drawGefaesse(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = surface.width < 700;
      const base = r.y + r.h - 50;
      const maxH = r.h * 0.6;
      const hpx = (maxH * p.fh) / 50;
      const level = base - hpx;
      const wall = base - maxH - 6;
      const slot = r.w / 3;
      const water = withAlpha(th.series[0]!, 0.4);
      // 1: schmale Röhre, 2: Eimer, 3: Schüssel (oben weiter)
      const shapes: ((x: number) => [number, number][])[] = [
        (x) => [
          [x - 8, wall],
          [x - 8, base],
          [x + 8, base],
          [x + 8, wall],
        ],
        (x) => [
          [x - slot * 0.22, wall],
          [x - slot * 0.22, base],
          [x + slot * 0.22, base],
          [x + slot * 0.22, wall],
        ],
        (x) => [
          [x - slot * 0.42, wall],
          [x - slot * 0.12, base],
          [x + slot * 0.12, base],
          [x + slot * 0.42, wall],
        ],
      ];
      const pBottom = bottomPressure(1000, p.fh / 100, 1).p;
      shapes.forEach((shape, i) => {
        const x = r.x + slot * (i + 0.5);
        const pts = shape(x);
        // Wasser: Polygon bis zur Füllhöhe (Wände linear interpolieren)
        const at = (a: [number, number], b: [number, number], y: number) => a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
        g.fillStyle = water;
        g.beginPath();
        g.moveTo(at(pts[0]!, pts[1]!, level), level);
        g.lineTo(pts[1]![0], pts[1]![1]);
        g.lineTo(pts[2]![0], pts[2]![1]);
        g.lineTo(at(pts[3]!, pts[2]!, level), level);
        g.closePath();
        g.fill();
        g.strokeStyle = th.text;
        g.lineWidth = 3;
        g.beginPath();
        pts.forEach(([px, py], k) => (k ? g.lineTo(px, py) : g.moveTo(px, py)));
        g.stroke();
        // Druckpfeil am Boden (gleich lang in allen Gefäßen)
        arrow(g, x, base + 28, x, base + 4, th.series[1]!, 3);
        text(g, `${fmt.num(pBottom, 0)} Pa`, x, base + 40, { font: `700 ${narrow ? 11 : 12}px ${th.font}`, color: th.series[1]! });
      });
      // gemeinsame Höhenlinie
      g.strokeStyle = withAlpha(th.series[0]!, 0.8);
      g.setLineDash([6, 5]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(r.x + 8, level);
      g.lineTo(r.x + r.w - 8, level);
      g.stroke();
      g.setLineDash([]);
      text(g, `h = ${fmt.num(p.fh, 0)} cm`, r.x + 10, level - 10, { font: `700 12px ${th.font}`, color: th.series[0]!, align: 'left' });
    }

    function drawTurm(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = surface.width < 700;
      const base = r.y + r.h - 18;
      const top = r.y + 16;
      const yOf = (m: number) => base - ((base - top) * m) / 62;
      // Turm links
      const tx = r.x + (narrow ? 18 : 30);
      const tw = narrow ? 34 : 46;
      const tower = ctx.images.get('tower');
      let labelY = yOf(p.th) - 32;
      if (tower) {
        // Foto 384×768: Behälter y 17–255 (Wasserspiegel bei y 80), Schaft x 162–221 bis y 725, Sockel bis 750
        const k = (tw * 1.5) / 300;
        const cx = tx + tw / 2;
        const Yp = (py: number) => yOf(p.th) - 14 + (py - 80) * k;
        const part = (sx: number, sy: number, sw: number, sh: number, dy: number, dh: number) =>
          g.drawImage(scaledSprite(tower, sw * k, dh, surface.dpr, { crop: { x: sx, y: sy, w: sw, h: sh } }), cx + (sx - 191.5) * k, dy, sw * k, dh);
        const footTop = base - 25 * k;
        if (footTop > Yp(255)) part(162, 255, 60, 470, Yp(255), footTop - Yp(255));
        part(140, 725, 104, 25, footTop, 25 * k);
        part(36, 12, 312, 243, Yp(12), 243 * k);
        labelY = Yp(17) - 10;
      } else {
        g.fillStyle = withAlpha(th.muted, 0.35);
        g.fillRect(tx + tw * 0.35, yOf(p.th), tw * 0.3, base - yOf(p.th));
        roundRect(g, tx, yOf(p.th) - 22, tw, 30, 6);
        g.fillStyle = withAlpha(th.series[0]!, 0.55);
        g.fill();
        g.strokeStyle = th.text;
        g.lineWidth = 2;
        g.stroke();
      }
      text(g, `${fmt.num(p.th, 0)} m`, tx + tw / 2, labelY, { font: `700 12px ${th.font}`, color: th.series[0]! });
      // Wasserspiegel als gestrichelte Linie
      g.strokeStyle = withAlpha(th.series[0]!, 0.7);
      g.setLineDash([6, 5]);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(tx, yOf(p.th) - 14);
      g.lineTo(r.x + r.w - 8, yOf(p.th) - 14);
      g.stroke();
      g.setLineDash([]);
      // Leitung zum Haus
      const hx = r.x + r.w * (narrow ? 0.42 : 0.4);
      const hw = Math.min(r.w * 0.3, 140);
      g.strokeStyle = th.series[0]!;
      g.lineWidth = 4;
      g.beginPath();
      g.moveTo(tx + tw / 2, base - 2);
      g.lineTo(hx + 6, base - 2);
      g.lineTo(hx + 6, yOf(TAPS[TAPS.length - 1]!) - 6);
      g.stroke();
      // Hochhaus mit Stockwerken
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.strokeRect(hx, yOf(TAPS[TAPS.length - 1]! + 7), hw, base - yOf(TAPS[TAPS.length - 1]! + 7));
      for (const z of TAPS) {
        const y = yOf(z + 1.2);
        const dp = tapPressure(p.th, z + 1.2);
        g.strokeStyle = withAlpha(th.muted, 0.5);
        g.lineWidth = 1;
        g.beginPath();
        g.moveTo(hx, yOf(z));
        g.lineTo(hx + hw, yOf(z));
        g.stroke();
        // Wasserstrahl: Länge nach Torricelli, Teilchen bewegen sich
        const v = outflowSpeed(p.th - z - 1.2);
        const len = Math.min(hw - 30, v * 3.2);
        if (len > 2) {
          g.strokeStyle = withAlpha(th.series[0]!, 0.75);
          g.lineWidth = 3;
          g.beginPath();
          g.moveTo(hx + 10, y);
          g.quadraticCurveTo(hx + 10 + len * 0.7, y - 2, hx + 10 + len, y + 10);
          g.stroke();
          g.fillStyle = th.series[0]!;
          for (let k = 0; k < 3; k++) {
            const f = (anim * 1.4 + k / 3) % 1;
            g.beginPath();
            g.arc(hx + 10 + len * f, y + 10 * f * f, 2.4, 0, Math.PI * 2);
            g.fill();
          }
        }
        const label = dp > 0 ? `${fmt.num(dp / 1e5, 2)} bar` : ctx.t('noWater');
        text(g, label, hx + hw + 6, y - 5, { font: `600 ${narrow ? 10 : 12}px ${th.font}`, color: dp > 0 ? th.text : th.series[3]!, align: 'left' });
      }
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(r.x + 8, base);
      g.lineTo(r.x + r.w - 8, base);
      g.stroke();
    }

    /* ---------- Luftdruck ---------- */
    function drawLuft(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const base = r.y + r.h - 20;
      const top = r.y + 20;
      const yOf = (hm: number) => base - ((base - top) * hm) / 9000;
      const photographedMountain = scenePhoto('mountain', { x: r.x + 10, y: r.y + 10, w: r.w - 20, h: r.h - 20 });
      if (!photographedMountain) {
        for (let i = 0; i < 30; i++) {
          const hm = (i / 30) * 9000;
          g.fillStyle = withAlpha(th.series[0]!, 0.35 * (airPressure(hm) / P0));
          g.fillRect(r.x + 10, yOf(hm + 300), r.w - 20, yOf(hm) - yOf(hm + 300) + 1);
        }
      }
      g.fillStyle = withAlpha(th.muted, photographedMountain ? 0.23 : th.dark ? 0.7 : 0.55);
      g.beginPath();
      g.moveTo(r.x + 20, base);
      g.lineTo(r.x + r.w * 0.45, yOf(8849));
      g.lineTo(r.x + r.w - 20, base);
      g.closePath();
      g.fill();
      const y = yOf(p.hoehe);
      const x = r.x + 20 + (r.w * 0.45 - 20) * Math.min(1, p.hoehe / 8849);
      g.fillStyle = th.series[1]!;
      g.beginPath();
      g.arc(x, y, 7, 0, Math.PI * 2);
      g.fill();
      sceneLabel(`${fmt.num(p.hoehe, 0)} m: ${fmt.num(airPressure(p.hoehe), 0)} hPa`, x + 64, Math.max(r.y + 26, y - 20), r.x + 12, r.x + r.w - 12);
    }

    /* ---------- Druck messen ---------- */
    function drawBaro(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const narrow = surface.width < 700;
      const base = r.y + r.h - 34;
      const top = r.y + 26;
      const hg = barometerHeight(p.pa, 13546);
      const hw = barometerHeight(p.pa, 1000);
      // Festes Zifferblatt als Anschauungsbild; die variablen Messwerte zeigen die Flüssigkeitssäulen.
      const aneroid = ctx.images.get('aneroid');
      if (aneroid) {
        const size = Math.min(r.w * 0.24, r.h * 0.34);
        drawImageFit(g, aneroid, { x: r.x + r.w * 0.49 - size / 2, y: top + 8, w: size, h: size });
      }
      // Beide Rohre im selben Maßstab (Wasser ≈ 10 m!): Rohr links Quecksilber (1 m lang), rechts Wasser (11 m)
      const scale = (base - top) / 11;
      const cols: [number, number, string, string][] = [
        [r.x + r.w * 0.28, hg, ctx.t('mercury'), th.muted],
        [r.x + r.w * 0.7, hw, ctx.t('water'), th.series[0]!],
      ];
      for (const [x, h, name, col] of cols) {
        const tubeLen = name === ctx.t('mercury') ? 1 : 11;
        // Schale
        g.fillStyle = withAlpha(col, 0.55);
        g.fillRect(x - 34, base - 8, 68, 12);
        g.strokeStyle = th.text;
        g.lineWidth = 2;
        g.strokeRect(x - 36, base - 12, 72, 16);
        // Rohr
        g.strokeRect(x - 7, base - tubeLen * scale - 4, 14, tubeLen * scale);
        g.fillStyle = withAlpha(col, 0.85);
        g.fillRect(x - 6, base - 4 - h * scale, 12, h * scale);
        if (tubeLen > 1) text(g, ctx.t('vacuum'), x + 12, base - 4 - h * scale - 10, { font: `500 10px ${th.font}`, color: th.muted, align: 'left' });
        const val = name === ctx.t('mercury') ? `${fmt.num(h * 1000, 0)} mm` : `${fmt.num(h, 2)} m`;
        text(g, `${name}: ${val}`, x, base + 18, { font: `700 ${narrow ? 11 : 12}px ${th.font}`, color: th.text });
        // Luftdruck-Pfeile auf die Schale
        for (const dx of [-24, 24]) arrow(g, x + dx, base - 40, x + dx, base - 14, th.series[1]!, 2);
      }
      text(g, `${fmt.num(p.pa, 0)} hPa`, r.x + r.w / 2, r.y + 14, { font: `700 13px ${th.font}`, color: th.series[1]! });
    }

    function drawMagde(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h * 0.5;
      const R = Math.min(r.w * 0.16, r.h * 0.3) * (0.5 + p.r / 80);
      const F = hemisphereForce(p.r / 100, p.pin);
      // Spalt öffnet sich, wenn kaum Kraft nötig ist (fast gleicher Druck)
      const gap = F < 50 ? 10 * Math.sin(anim * 2) ** 2 : 0;
      const photo = F >= 50 ? ctx.images.get('hemispheres') : null;
      if (photo) {
        const w = Math.min(R * 3.65, r.w - 42);
        const h = Math.min(R * 2.45, r.h - 52);
        drawImageFit(g, photo, { x: cx - w / 2, y: cy - h / 2, w, h });
      } else {
        const shade = withAlpha(th.series[3]!, 0.75);
        g.fillStyle = shade;
        g.beginPath();
        g.arc(cx - gap, cy, R, Math.PI / 2, (3 * Math.PI) / 2);
        g.closePath();
        g.fill();
        g.beginPath();
        g.arc(cx + gap, cy, R, -Math.PI / 2, Math.PI / 2);
        g.closePath();
        g.fill();
        // Innen: Dichte der Luft als Punkte
        const dots = Math.round(40 * (p.pin / P0));
        g.fillStyle = withAlpha(th.bg, 0.85);
        for (let k = 0; k < dots; k++) {
          const a = k * 2.39996;
          const rr = R * 0.8 * Math.sqrt((k + 0.5) / 40);
          g.beginPath();
          g.arc(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, 2.2, 0, Math.PI * 2);
          g.fill();
        }
      }
      // Außen: Luftdruck-Pfeile rundum
      for (let k = 0; k < 12; k++) {
        const a = (k / 12) * Math.PI * 2 + Math.PI / 12;
        const len = 26;
        arrow(g, cx + Math.cos(a) * (R + len + 8), cy + Math.sin(a) * (R + len + 8), cx + Math.cos(a) * (R + 6), cy + Math.sin(a) * (R + 6), th.series[1]!, 2);
      }
      // Zugkraft links und rechts
      const lf = Math.max(12, Math.min(r.w / 2 - R - 52, 10 + 8 * Math.log2(1 + F / 100)));
      arrow(g, cx - R - 40, cy, cx - R - 40 - lf, cy, th.series[2]!, 4);
      arrow(g, cx + R + 40, cy, cx + R + 40 + lf, cy, th.series[2]!, 4);
      text(g, `F ≈ ${fmt.num(F / 1000, 1)} kN`, cx, r.y + r.h - 10, { font: `700 14px ${th.font}`, color: th.series[2]! });
      sceneLabel(`${fmt.num(p.pin, 0)} hPa`, cx, r.y + 18, r.x + 12, r.x + r.w - 12);
    }

    function drawMessenChart(): void {
      const th = ctx.theme;
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      if (p.mv === 'baro') {
        plot.fn((pa) => barometerHeight(pa, 13546) * 1000, { color: th.muted, width: 3, from: 0, to: 1060 });
        plot.point(p.pa, barometerHeight(p.pa, 13546) * 1000, { color: th.series[1]!, radius: 6 });
        plot.vline(1013, { color: withAlpha(th.muted, 0.5), dash: [5, 4], width: 1 });
      } else {
        plot.fn((pin) => hemisphereForce(p.r / 100, pin) / 1000, { color: th.series[2]!, width: 3, from: 0, to: 1013 });
        plot.point(p.pin, hemisphereForce(p.r / 100, p.pin) / 1000, { color: th.series[2]!, radius: 6 });
      }
      plot.end();
    }

    /* ---------- Wind ---------- */
    function drawWind(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const ground = H * 0.72;
      const mid = W / 2;
      const day = p.tag;
      const photographedCoast = scenePhoto('coast', { x: 0, y: 0, w: W, h: H }, day ? 0 : 0.58);
      if (!photographedCoast) {
        g.fillStyle = day ? withAlpha(th.series[0]!, 0.08) : withAlpha(th.text, th.dark ? 0.05 : 0.18);
        g.fillRect(0, 0, W, ground);
        g.fillStyle = withAlpha(th.series[3]!, day ? 0.65 : 0.45);
        g.fillRect(0, ground, mid, H - ground);
        g.fillStyle = withAlpha(th.series[0]!, 0.6);
        g.fillRect(mid, ground, W - mid, H - ground);
      }
      sceneLabel(`${ctx.t('land')} ${day ? '28' : '12'} °C`, mid / 2, ground + (H - ground) / 2, 8, mid - 8);
      sceneLabel(`${ctx.t('sea')} ${day ? '20' : '18'} °C`, mid + mid / 2, ground + (H - ground) / 2, mid + 8, W - 8);
      g.fillStyle = day ? th.series[3]! : withAlpha(th.muted, 0.8);
      g.beginPath();
      g.arc(W * 0.12, H * 0.14, day ? 22 : 16, 0, Math.PI * 2);
      g.fill();
      const b = breeze(day ? 28 : 12, day ? 20 : 18);
      const low = b === 'land' ? mid / 2 : mid + mid / 2;
      const high = b === 'land' ? mid + mid / 2 : mid / 2;
      const yLow = ground - 26;
      const yHigh = H * 0.22;
      const path: [number, number][] = [
        [high, yLow],
        [low, yLow],
        [low, yHigh],
        [high, yHigh],
      ];
      sceneLabel(ctx.t('lowP'), low, ground - 50, 8, W - 8, 16);
      sceneLabel('H', high, ground - 50, 8, W - 8, 16);
      g.strokeStyle = withAlpha(th.text, 0.35);
      g.lineWidth = 2;
      g.setLineDash([6, 6]);
      g.beginPath();
      path.forEach(([x, y], i) => (i ? g.lineTo(x, y) : g.moveTo(x, y)));
      g.closePath();
      g.stroke();
      g.setLineDash([]);
      arrow(g, high + (low - high) * 0.15, yLow, high + (low - high) * 0.85, yLow, th.series[3]!, 5);
      const segs = path.map((pt, i) => [pt, path[(i + 1) % 4]!] as const);
      const lens = segs.map(([a, c]) => Math.hypot(c[0] - a[0], c[1] - a[1]));
      const total = lens.reduce((s, v) => s + v, 0);
      g.fillStyle = th.series[3]!;
      for (let k = 0; k < 16; k++) {
        let d = ((k / 16) * total + anim * 60) % total;
        let i = 0;
        while (d > lens[i]!) {
          d -= lens[i]!;
          i++;
        }
        const [a, c] = segs[i]!;
        const f = d / lens[i]!;
        g.beginPath();
        g.arc(a[0] + (c[0] - a[0]) * f, a[1] + (c[1] - a[1]) * f, 4, 0, Math.PI * 2);
        g.fill();
      }
    }

    /* ---------- Übung ---------- */
    function drawQuiz(W: number, H: number): void {
      const g = surface.g;
      const th = ctx.theme;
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
      const fs = narrow ? 16 : 21;
      g.font = `600 ${fs}px ${th.font}`;
      g.fillStyle = th.text;
      for (const line of wrap(g, task.text[ctx.lang], maxW)) {
        g.fillText(line, pad, y);
        y += fs * 1.35;
      }
      y += 12;
      g.font = `500 ${narrow ? 13 : 15}px ${th.font}`;
      g.fillStyle = th.muted;
      const ans = p.qa.trim();
      g.fillText(ans ? tr('qYour', { a: `${ans} ${task.unit}` }) : ctx.t('qHow'), pad, y);
      y += 30;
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
        y += 6;
        if (verdict || tries >= 2) {
          g.font = `700 ${narrow ? 13 : 15}px ${th.font}`;
          g.fillStyle = th.text;
          g.fillText(`${ctx.t('qSol')}:`, pad, y);
          y += 22;
          g.font = `500 ${narrow ? 13 : 15}px ${th.font}`;
          for (const line of wrap(g, task.solution[ctx.lang], maxW)) {
            g.fillText(line, pad, y);
            y += (narrow ? 13 : 15) * 1.4;
          }
        }
      }
      const n = Math.min(10, score.all);
      const gap = 20;
      const sx = W / 2 - (9 * gap) / 2;
      for (let i = 0; i < 10; i++) {
        g.beginPath();
        g.arc(sx + i * gap, H - 24, 6, 0, Math.PI * 2);
        g.fillStyle = i < n ? (i < score.right ? th.series[2]! : th.series[3]!) : withAlpha(th.muted, 0.25);
        g.fill();
      }
    }

    function drawChart(): void {
      const th = ctx.theme;
      const m = mode();
      if (m === 'auflage') return drawAuflageChart();
      if (m === 'hydraulik') return drawHydraulikChart();
      if (m === 'messen') return drawMessenChart();
      if (m === 'wind' || m === 'ueben' || m === 'halm' || m === 'blut') return;
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      if (m === 'wasser') {
        plot.fn((hh) => 1.013 + hydrostatic(rho(), hh) / 1e5, { color: th.series[0]!, width: 3, from: 0, to: 40 });
        plot.point(p.h, 1.013 + hydrostatic(rho(), p.h) / 1e5, { color: th.series[1]!, radius: 6 });
      } else if (m === 'gefaesse') {
        if (p.gv === 'form') {
          plot.fn((hc) => bottomPressure(1000, hc / 100, 1).p, { color: th.series[0]!, width: 3, from: 0, to: 50 });
          plot.point(p.fh, bottomPressure(1000, p.fh / 100, 1).p, { color: th.series[1]!, radius: 6 });
        } else {
          plot.fn((z) => tapPressure(p.th, z) / 1e5, { color: th.series[0]!, width: 3, from: 0, to: 40 });
          for (const z of TAPS) plot.point(z, tapPressure(p.th, z) / 1e5, { color: th.series[1]!, radius: 5 });
        }
      } else {
        plot.fn((hh) => airPressure(hh), { color: th.series[0]!, width: 3, from: 0, to: 9000 });
        plot.point(p.hoehe, airPressure(p.hoehe), { color: th.series[1]!, radius: 6 });
      }
      plot.end();
    }

    /* ---------- Strohhalm ---------- */
    let strawLevel = 0;
    const strawTarget = () => Math.min(p.hl, strawHeight(p.hdp, LIQUID[p.hfl as string]!) * 100);
    // Kopf-Foto mit unten weich ausgeblendetem Pullover (das Foto endet dort mit einer geraden Kante)
    let headSprite: { key: string; canvas: HTMLCanvasElement } | null = null;
    function fadedHead(img: HTMLImageElement, size: number): HTMLCanvasElement {
      const key = `${size.toFixed(1)}|${surface.dpr}`;
      if (headSprite?.key === key) return headSprite.canvas;
      const { canvas, g } = offscreenCanvas(size, size, surface.dpr);
      g.drawImage(scaledSprite(img, size, size, surface.dpr), 0, 0, size, size);
      g.globalCompositeOperation = 'destination-out';
      const fade = g.createLinearGradient(0, size * 0.76, 0, size * 0.98);
      fade.addColorStop(0, 'rgba(0,0,0,0)');
      fade.addColorStop(1, 'rgba(0,0,0,1)');
      g.fillStyle = fade;
      g.fillRect(0, size * 0.76, size, size * 0.24);
      headSprite = { key, canvas };
      return canvas;
    }

    function drawHalm(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const liq = p.hfl === 'quecksilber' ? th.muted : p.hfl === 'saft' ? th.series[3]! : th.series[0]!;
      // Maßstab: ganzer Halm passt in die Szene
      const glass = ctx.images.get('glass');
      const gh = Math.min(r.h * 0.32, 130);
      // Foto 384×640: Glas x 77–305, Rand y 170, Boden y 620 (schlankes Glas); Halm in der Mitte
      const gw = glass ? (gh * 228) / 450 : Math.min(r.w * 0.32, 130);
      const gx = r.x + r.w * 0.5 - gw / 2;
      const gy = r.y + r.h - 20 - gh;
      const surfaceY = gy + gh * 0.3;
      const ok = strawHeight(p.hdp, LIQUID[p.hfl as string]!) * 100 >= p.hl;
      const msg = ok ? ctx.t('hDrink') : tr('hShort', { h: fmt.num(strawTarget(), strawTarget() < 10 ? 1 : 0) });
      g.font = `800 14px ${th.font}`;
      const lines = wrap(g, msg, r.w - 28);
      // Kopf als Foto (512 × 512, gespiegelt): Lippen bei 371 | 293, Scheitel bei y 11. Der Halm beginnt
      // dann tiefer, damit der Kopf unter den Text passt.
      const head = ctx.images.get('head');
      const hk = head ? Math.min(0.32, (gh * 1.1) / 489) : 0;
      const textBottom = r.y + 16 + (lines.length - 1) * 17 + 10;
      const top = head ? Math.max(r.y + 54 + lines.length * 17, textBottom + 6 + 282 * hk) : r.y + 54 + lines.length * 17;
      const cmPx = (surfaceY - top) / Math.max(p.hl, 1);
      // Glas
      if (glass) {
        const k = gw / 228;
        g.drawImage(scaledSprite(glass, gw, gh + 2 * k, surface.dpr, { crop: { x: 77, y: 168, w: 228, h: 452 } }), gx, gy - 2 * k, gw, gh + 2 * k);
        // Flüssigkeit über dem Foto, sonst wirkt sie durch die Glasreflexe zu blass
        g.fillStyle = withAlpha(liq, 0.5);
        g.fillRect(gx + 6 * k, surfaceY, gw - 12 * k, gy + gh - 16 * k - surfaceY);
      } else {
        g.fillStyle = withAlpha(liq, 0.4);
        g.fillRect(gx, surfaceY, gw, gy + gh - surfaceY);
        g.strokeStyle = th.text;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(gx, gy);
        g.lineTo(gx + 6, gy + gh);
        g.lineTo(gx + gw - 6, gy + gh);
        g.lineTo(gx + gw, gy);
        g.stroke();
      }
      // Halm: unten im Glas, oben im Mund (beim Foto genau über dem Halm im Bild)
      const sx = glass ? gx + (gw * 114.5) / 228 : gx + gw * 0.6;
      const sw = 10;
      const bottom = gy + gh - 8;
      const level = surfaceY - strawLevel * cmPx;
      g.fillStyle = withAlpha(liq, 0.85);
      g.fillRect(sx - sw / 2 + 2, level, sw - 4, bottom - level);
      g.strokeStyle = th.muted;
      g.lineWidth = 1.5;
      g.strokeRect(sx - sw / 2, top, sw, bottom - top);
      // Mund (Gesicht im Profil): Foto mit den Lippen am oberen Ende des Halms, sonst eine Fläche
      if (head) {
        g.save();
        g.translate(sx, top);
        g.scale(-1, 1);
        g.drawImage(fadedHead(head, 512 * hk), -(512 - 371) * hk, -293 * hk, 512 * hk, 512 * hk);
        g.restore();
        text(g, `${ctx.t('hMouth')}: ${fmt.num(P0 - p.hdp, 0)} hPa`, sx + 16, top - 8, { font: `700 12px ${th.font}`, color: th.text, align: 'left' });
      } else {
        g.fillStyle = withAlpha(th.series[1]!, 0.35);
        g.beginPath();
        g.ellipse(sx + 30, top - 14, 34, 26, 0, 0, Math.PI * 2);
        g.fill();
        text(g, `${ctx.t('hMouth')}: ${fmt.num(P0 - p.hdp, 0)} hPa`, sx + 70, top - 14, { font: `700 12px ${th.font}`, color: th.text, align: 'left' });
      }
      // Luftdruck-Pfeile auf die Oberfläche
      for (const f of [0.15, 0.35, 0.85]) {
        arrow(g, gx + gw * f, surfaceY - 36, gx + gw * f, surfaceY - 4, th.series[2]!, 2);
      }
      // Beschriftung links neben dem Glas (über dem Glas läge sie auf dem Halm)
      text(g, ctx.t('hAir'), gx - 10, surfaceY - 30, { font: `700 12px ${th.font}`, color: th.series[2]!, align: 'right' });
      text(g, `${fmt.num(P0, 0)} hPa`, gx - 10, surfaceY - 15, { font: `700 12px ${th.font}`, color: th.series[2]!, align: 'right' });
      // Höhenangabe
      const hNow = strawLevel;
      g.strokeStyle = th.muted;
      g.lineWidth = 1;
      g.setLineDash([3, 3]);
      g.beginPath();
      g.moveTo(sx + 12, level);
      g.lineTo(sx + 50, level);
      g.stroke();
      g.setLineDash([]);
      text(g, `${fmt.num(hNow, hNow < 10 ? 1 : 0)} cm`, sx + 54, Math.max(level, top + 22), { font: `700 12px ${th.font}`, color: th.text, align: 'left' });
      lines.forEach((ln, i) => text(g, ln, r.x + 14, r.y + 16 + i * 17, { font: `800 14px ${th.font}`, color: ok ? th.series[2]! : th.series[1]!, align: 'left' }));
    }

    /* ---------- Blutdruck ---------- */
    function drawBlut(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      // Körper 1,75 m: Kopf 45 cm über, Füße 130 cm unter dem Herzen
      const cx = r.x + r.w * 0.4;
      const pxPerM = (r.h - 50) / 1.9;
      const heartY = r.y + 30 + 0.55 * pxPerM;
      const yAt = (dhM: number) => heartY - dhM * pxPerM;
      g.save();
      if (p.bliegt) {
        g.translate(cx, heartY);
        g.rotate(-Math.PI / 2);
        g.translate(-cx, -heartY);
      }
      // Person (1,75 m, Füße 1,28 m unter dem Herzen); Arm hochgestreckt, wenn die Messstelle über dem Herzen liegt.
      // Fotos mit Herz und Adern, das Herz im Bild genau auf der Höhe des Herzens:
      // Arme hängend (Scheitel 25, Sohle 998, Herz 268 | 275), rechter Arm hochgestreckt
      // (Scheitel 118, Sohle 997, Herz 266 | 345; die Hand liegt im Bild links, Armmitte bei x ≈ 155).
      const armUp = p.bmh > 20 && !p.bliegt;
      const body = ctx.images.get(armUp ? 'bodyArm' : 'body');
      const shot = armUp ? { top: 118, bottom: 997, hx: 266, hy: 345 } : { top: 25, bottom: 998, hx: 268, hy: 275 };
      let heart: [number, number] = [cx + 0.04 * pxPerM, heartY];
      // Messpunkt auf dem hochgestreckten Arm (nur mit Foto)
      let armAt: ((dhM: number) => [number, number]) | null = null;
      if (body) {
        const bh = 1.75 * pxPerM;
        const scale = bh / (shot.bottom - shot.top);
        const map = drawPersonPhoto(g, body, { x: cx, footY: heartY + (shot.bottom - shot.hy) * scale, h: bh, top: shot.top, bottom: shot.bottom, footX: 256, dpr: surface.dpr, veil: th.dark ? withAlpha(th.bg, 0.25) : undefined });
        heart = map(shot.hx, shot.hy);
        if (armUp) {
          armAt = (dhM) => {
            const iy = shot.hy - (dhM * pxPerM) / scale;
            return map(iy < 200 ? 155 : 155 + (iy - 200) * 0.2, iy);
          };
        }
      } else {
        drawPerson(g, th, cx, yAt(-1.28), 1.75 * pxPerM, {
          shirt: th.series[0]!,
          // liegend: gespiegelt, damit der hintere Arm nach unten hängt; der vordere liegt am Körper
          facing: p.bliegt ? -1 : 1,
          hand: p.bliegt ? [cx + 0.02 * pxPerM, yAt(-0.45)] : p.bmh > 20 ? [cx + 0.24 * pxPerM, yAt(0.75)] : null,
        });
      }
      // Herz (auf dem Foto als pulsierender Ring, damit das gezeichnete Herz sichtbar bleibt)
      const beat = 7 + Math.sin(anim * 7) * 1.5;
      g.beginPath();
      if (body) {
        g.strokeStyle = withAlpha(th.series[1]!, 0.8);
        g.lineWidth = 2;
        g.arc(heart[0], heart[1], beat + 6, 0, Math.PI * 2);
        g.stroke();
      } else {
        g.fillStyle = th.series[1]!;
        g.arc(heart[0], heart[1], beat, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();
      // Messstelle
      if (!p.bliegt) {
        const my = yAt(p.bmh / 100);
        g.strokeStyle = th.series[3]!;
        g.lineWidth = 2;
        g.setLineDash([4, 4]);
        g.beginPath();
        g.moveTo(cx - 0.35 * pxPerM, my);
        g.lineTo(cx + 0.45 * pxPerM, my);
        g.stroke();
        g.setLineDash([]);
        // Messpunkt: am Ende der Linie, mit Foto und hochgestrecktem Arm direkt auf dem Arm
        const dot = armAt ? armAt(p.bmh / 100) : [cx + 0.45 * pxPerM, my];
        g.fillStyle = th.series[3]!;
        g.beginPath();
        g.arc(dot[0]!, dot[1]!, 5, 0, Math.PI * 2);
        g.fill();
        // Messgerät rechts neben der Messstelle, der Wert daneben
        const mh = Math.min(52, r.h * 0.13);
        const mw = (mh * 406) / 353;
        const meter = sprite('cuff', mw, mh, { x: 53, y: 15, w: 406, h: 353 });
        let tx = cx + 0.45 * pxPerM + 10;
        if (meter && tx + mw + 80 < r.x + r.w) {
          g.drawImage(meter, tx, my - mh / 2, mw, mh);
          tx += mw + 6;
        }
        text(g, `${fmt.num(bloodPressureAt(p.bsys, -p.bmh / 100), 0)} mmHg`, tx, my, { font: `800 13px ${th.font}`, color: th.series[3]!, align: 'left' });
      }
      // liegend läge die Beschriftung auf dem Kopf: dann über dem Herzen
      if (p.bliegt) text(g, ctx.t('bHeart'), cx, heartY - 0.22 * pxPerM - 8, { font: `600 11px ${th.font}`, color: th.series[1]! });
      else text(g, ctx.t('bHeart'), cx - 0.3 * pxPerM, heartY, { font: `600 11px ${th.font}`, color: th.series[1]!, align: 'right' });
    }

    function drawBlutChart(c: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const rows: [string, number][] = p.bliegt
        ? [
            [ctx.t('bHead'), 0],
            [ctx.t('bHeart'), 0],
            [ctx.t('bFeet'), 0],
          ]
        : [
            [ctx.t('bHead'), 0.45],
            [ctx.t('bHeart'), 0],
            [ctx.t('bFeet'), -1.28],
            [ctx.t('bPoint'), p.bmh / 100],
          ];
      const max = 260;
      const x0 = c.x + 16;
      const w = c.w - 40;
      const rowH = Math.min(46, (c.h - 30) / rows.length);
      rows.forEach(([lab, dh], i) => {
        const v = bloodPressureAt(p.bsys, -dh);
        const y = c.y + 24 + i * rowH;
        text(g, `${lab}: ${fmt.num(v, 0)} ${ctx.t('hgShort')}`, x0, y, { font: `600 12px ${th.font}`, color: th.text, align: 'left' });
        g.fillStyle = withAlpha(i === 3 ? th.series[3]! : i === 1 ? th.series[1]! : th.series[0]!, 0.75);
        g.fillRect(x0, y + 10, (w * Math.max(0, v)) / max, Math.min(14, rowH - 26));
      });
    }

    /* ---------- Ablauf ---------- */
    function newTask(): void {
      task = makeTask(p.qn);
      verdict = null;
      tries = 0;
      badInput = false;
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
      if (tries === 1) score = { right: score.right + (r ? 1 : 0), all: score.all + 1, streak: r ? score.streak + 1 : 0 };
    }

    function queuePump(n: number): void {
      if (prefersReducedMotion()) {
        strokes = Math.min(30, strokes + n);
        strokePhase = 0;
      } else {
        queued += n;
        ctx.clock.play();
      }
      updateReadouts();
    }

    return {
      update(changed, source) {
        if (source === 'init' || source === 'replace' || ['F1', 'd1', 'd2', 'mode'].some((k) => changed.has(k))) {
          strokes = 0;
          queued = 0;
          strokePhase = 0;
        }
        if (source === 'init' || source === 'replace' || changed.has('qn')) newTask();
        if (changed.has('qa')) {
          if (verdict === false) verdict = null;
          badInput = false;
        }
        surface.canvas.setAttribute('aria-label', ctx.t(mode() === 'ueben' ? 'canvasQuiz' : mode() === 'halm' ? 'canvasH' : mode() === 'blut' ? 'canvasB' : 'canvas'));
        if (source === 'init' || source === 'replace' || changed.has('mode') || changed.has('hfl')) strawLevel = 0;
        if (mode() === 'halm' || mode() === 'blut') {
          if (prefersReducedMotion()) strawLevel = strawTarget();
          else ctx.clock.play();
        }
        setupPlot();
        updateReadouts();
      },
      action(id) {
        if (id === 'pump') queuePump(1);
        else if (id === 'pump10') queuePump(10);
        else if (id === 'down') {
          strokes = 0;
          queued = 0;
          strokePhase = 0;
        } else if (id === 'check') runCheck();
        else if (id === 'next') {
          ctx.set({ qn: p.qn >= 999 ? 1 : p.qn + 1, qa: '' });
          return;
        }
        updateReadouts();
        ctx.requestRender();
      },
      tick(dt) {
        anim += dt;
        if (mode() === 'halm') strawLevel += (strawTarget() - strawLevel) * Math.min(1, dt * 2.5);
        if (mode() === 'hydraulik' && (queued > 0 || strokePhase > 0)) {
          strokePhase += dt / STROKE_T;
          if (strokePhase >= 1) {
            strokePhase = 0;
            strokes = Math.min(30, strokes + 1);
            queued = strokes >= 30 ? 0 : Math.max(0, queued - 1);
          }
          updateReadouts();
        }
      },
      resetTime() {
        anim = 0;
      },
      render() {
        surface.begin();
        if (mode() === 'ueben') {
          drawQuiz(surface.width, surface.height);
          return;
        }
        const s = split(surface.width, surface.height);
        plot.resize();
        const m = mode();
        if (m === 'auflage') drawAuflage(s.scene);
        else if (m === 'hydraulik') drawHydraulik(s.scene);
        else if (m === 'wasser') drawWasser(s.scene);
        else if (m === 'gefaesse') (p.gv === 'turm' ? drawTurm : drawGefaesse)(s.scene);
        else if (m === 'luft') drawLuft(s.scene);
        else if (m === 'messen') (p.mv === 'magde' ? drawMagde : drawBaro)(s.scene);
        else if (m === 'halm') drawHalm({ x: 0, y: 0, w: surface.width, h: surface.height });
        else if (m === 'blut') {
          drawBlut(s.scene);
          drawBlutChart(s.chart);
        } else drawWind();
        drawChart();
      },
      destroy: () => surface.destroy(),
    };
  },
});
