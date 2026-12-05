import { defineSimulation, drawCard, offscreenCanvas, Plot, roundRect, scaledSprite, softShadow, Surface, subText, text, withAlpha, type Rect } from '../../../sim-core';
import {
  brewster,
  chain,
  checkTask,
  cinemaEye,
  SKY_PMAX,
  skyPolarization,
  skyThroughFilter,
  criticalAngle,
  fresnel,
  glareThroughSunglasses,
  lcdBrightness,
  makeTask,
  malus,
  refractionAngle,
  SEGMENTS,
  wavelengthRatio,
  type PolTask,
} from './model';
import { drawCinemaGlasses, drawCover, drawFilterDisk, drawFilterPlate, drawLakeFallback, drawLamp, drawLampPhoto, drawLcdPanel, drawLcdPanelPhoto, lampPhotoFoot, lampPhotoReach, drawScreen, drawSunglasses, lcdInk } from './art';

const L = (de: string, en: string) => ({ de, en });
const DEG = Math.PI / 180;
/** Halbe Breite und halbe Höhe des Huygens-Ausschnitts in Wellenlängen λ₁. */
const HX = 5;
const HY = 3.2;
/** Ab dieser Breite stehen Szene und Diagramm bei „Reflexion“ nebeneinander. */
const MIRROR_WIDE = 560;

function split(w: number, h: number): { scene: Rect; chart: Rect } {
  if (w >= 700) {
    const sw = Math.round(w * 0.64);
    return { scene: { x: 0, y: 0, w: sw, h }, chart: { x: sw, y: 0, w: w - sw, h } };
  }
  const sh = Math.round(h * 0.6);
  return { scene: { x: 0, y: 0, w, h: sh }, chart: { x: 0, y: sh, w, h: h - sh } };
}

/** Pseudozufälliger Winkel für unpolarisiertes Licht (fest je Stelle und Zeitschritt). */
function hashAngle(i: number, j: number): number {
  const v = Math.sin(i * 127.1 + j * 311.7) * 43758.5453;
  return (v - Math.floor(v)) * Math.PI;
}

/**
 * Polarisation (Filterkette, Gesetz von Malus) und Brechung im Wellenmodell
 * (Wellenfronten, Elementarwellen nach Huygens, Totalreflexion).
 */
export default defineSimulation({
  id: 'polarisation',
  animated: true,
  animatedIf: (v) => v.mode === 'pol' || v.mode === 'huygens' || v.mode === 'welle' || v.mode === 'lcd',
  layout: { aspect: 1.7, aspectNarrow: 0.95 },
  images: {
    // Runde 14: Experimentierleuchte und Flüssigkristall-Anzeige (Feld leer, Ziffern gezeichnet)
    lamp: 'experimentierleuchte.webp',
    lcd: 'lcd-anzeige.webp',
    glasses: 'sonnenbrille.webp',
    lake: 'see.webp',
    skyNo: 'landschaft-ohne-filter.webp',
    skyPol: 'landschaft-mit-filter.webp',
    // 3D-Kino: Polarisationsbrille; ohne Bild bleibt die gezeichnete Brille
    cinema: '3d-brille.webp',
  },
  params: [
    {
      key: 'mode',
      type: 'choice',
      label: L('Versuch', 'Experiment'),
      options: [
        { value: 'pol', label: L('Polarisationsfilter', 'Polarising filters') },
        { value: 'huygens', label: L('Brechung im Wellenmodell', 'Refraction in the wave model') },
        { value: 'welle', label: L('Querwelle oder Längswelle?', 'Transverse or longitudinal wave?') },
        { value: 'spiegel', label: L('Reflexion und Sonnenbrille', 'Reflection and sunglasses') },
        { value: 'lcd', label: L('LCD-Anzeige', 'LCD display') },
        { value: 'himmel', label: L('Blauer Himmel und Polfilter', 'Blue sky and polarising filter') },
        { value: 'kino', label: L('3D-Kino', '3D cinema') },
        { value: 'ueben', label: L('Üben: Aufgaben', 'Practice: tasks') },
      ],
      default: 'pol',
      display: 'menu',
    },
    {
      key: 'wt',
      type: 'choice',
      label: L('Welle', 'Wave'),
      options: [
        { value: 'quer', label: L('Querwelle (Licht, Seil)', 'transverse (light, rope)') },
        { value: 'laengs', label: L('Längswelle (Schall)', 'longitudinal (sound)') },
      ],
      default: 'quer',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'welle',
    },
    {
      key: 'wpol',
      type: 'boolean',
      label: L('Quelle schwingt in allen Richtungen (unpolarisiert)', 'source oscillates in all directions (unpolarised)'),
      default: true,
      visibleIf: (v) => v.mode === 'welle' && v.wt === 'quer',
    },
    { key: 'wf', type: 'number', label: L('Spalt/Filter drehen', 'Turn slit/filter'), min: 0, max: 180, step: 5, default: 90, unit: '°', visibleIf: (v) => v.mode === 'welle' },
    { key: 'ra', type: 'number', label: L('Einfallswinkel', 'Angle of incidence'), min: 0, max: 89, step: 1, default: 53, unit: '°', visibleIf: (v) => v.mode === 'spiegel' },
    {
      key: 'stoff',
      type: 'choice',
      label: L('Oberfläche', 'Surface'),
      options: [
        { value: 'wasser', label: L('Wasser (n = 1,33)', 'water (n = 1.33)') },
        { value: 'glas', label: L('Glas (n = 1,5)', 'glass (n = 1.5)') },
        { value: 'diamant', label: L('Diamant (n = 2,42)', 'diamond (n = 2.42)') },
      ],
      default: 'wasser',
      display: 'buttons',
      visibleIf: (v) => v.mode === 'spiegel',
    },
    { key: 'brille', type: 'boolean', label: L('Polarisations-Sonnenbrille aufsetzen', 'put on polarising sunglasses'), default: false, visibleIf: (v) => v.mode === 'spiegel' },
    { key: 'u', type: 'number', label: L('Spannung am Flüssigkristall', 'Voltage on the liquid crystal'), min: 0, max: 100, step: 5, default: 0, unit: '%', visibleIf: (v) => v.mode === 'lcd' },
    { key: 'ziffer', type: 'number', label: L('Angezeigte Ziffer', 'Digit shown'), min: 0, max: 9, step: 1, default: 4, visibleIf: (v) => v.mode === 'lcd' },
    {
      key: 'hs',
      type: 'number',
      label: L('Blickrichtung: Winkel zur Sonne', 'View direction: angle to the sun'),
      min: 0,
      max: 180,
      step: 5,
      default: 90,
      unit: '°',
      visibleIf: (v) => v.mode === 'himmel',
    },
    { key: 'hon', type: 'boolean', label: L('Polfilter vor der Kamera', 'polarising filter in front of the camera'), default: true, visibleIf: (v) => v.mode === 'himmel' },
    { key: 'hf', type: 'number', label: L('Polfilter drehen', 'Turn the filter'), min: 0, max: 180, step: 5, default: 90, unit: '°', visibleIf: (v) => v.mode === 'himmel' && v.hon === true },
    { key: 'kt', type: 'number', label: L('Kopf neigen', 'Tilt your head'), min: -45, max: 45, step: 5, default: 0, unit: '°', visibleIf: (v) => v.mode === 'kino' },
    { key: 'kb', type: 'boolean', label: L('3D-Brille aufsetzen', 'put on 3D glasses'), default: true, visibleIf: (v) => v.mode === 'kino' },
    { key: 'qn', type: 'number', label: L('Aufgabe Nr.', 'Task no.'), min: 1, max: 999, step: 1, default: 1, visibleIf: (v) => v.mode === 'ueben' },
    { key: 'qa', type: 'text', label: L('Deine Antwort', 'Your answer'), default: '', maxLength: 10, placeholder: L('Nummer oder Zahl', 'number'), visibleIf: (v) => v.mode === 'ueben' },
    { key: 'th1', type: 'number', label: L('Winkel Polarisator', 'Angle of polariser'), min: 0, max: 180, step: 5, default: 0, unit: '°', visibleIf: (v) => v.mode === 'pol' },
    { key: 'mitte', type: 'boolean', label: L('drittes Filter in der Mitte', 'third filter in the middle'), default: false, visibleIf: (v) => v.mode === 'pol' },
    {
      key: 'th3',
      type: 'number',
      label: L('Winkel mittleres Filter', 'Angle of middle filter'),
      min: 0,
      max: 180,
      step: 5,
      default: 45,
      unit: '°',
      visibleIf: (v) => v.mode === 'pol' && v.mitte === true,
    },
    { key: 'th2', type: 'number', label: L('Winkel Analysator', 'Angle of analyser'), min: 0, max: 180, step: 5, default: 60, unit: '°', visibleIf: (v) => v.mode === 'pol' },
    { key: 'alpha', type: 'number', label: L('Einfallswinkel', 'Angle of incidence'), min: 5, max: 80, step: 1, default: 40, unit: '°', visibleIf: (v) => v.mode === 'huygens' },
    { key: 'n', type: 'number', label: L('Brechzahl n = c₁/c₂', 'Refractive index n = c₁/c₂'), min: 0.5, max: 2.5, step: 0.05, default: 1.5, visibleIf: (v) => v.mode === 'huygens' },
  ],
  hint: (v) =>
    v.mode === 'welle'
      ? L(
          'Ein Spalt lässt nur Schwingungen in seiner Richtung durch. Drehe ihn – bei einer Längswelle ändert sich nichts.',
          'A slit lets through only oscillations along it. Turn it – with a longitudinal wave nothing changes.',
        )
      : v.mode === 'spiegel'
        ? L(
            'Spiegelndes Licht ist teilweise polarisiert, beim Brewster-Winkel sogar vollständig. Setz die Sonnenbrille auf!',
            'Reflected light is partly polarised, at Brewster’s angle even completely. Put on the sunglasses!',
          )
        : v.mode === 'himmel'
          ? L(
              'Das Blau des Himmels ist Streulicht – und teilweise polarisiert, am stärksten 90° neben der Sonne. Dreh das Polfilter: Der Himmel wird dunkel, die Wolke bleibt hell.',
              'The blue of the sky is scattered light – and partly polarised, most strongly 90° away from the sun. Turn the filter: the sky goes dark, the cloud stays bright.',
            )
          : v.mode === 'kino'
            ? L(
                'Die Bilder für das linke und das rechte Auge sind senkrecht zueinander polarisiert. Neig den Kopf – dann sieht jedes Auge auch etwas vom falschen Bild.',
                'The images for the left and right eye are polarised at right angles. Tilt your head – then each eye also sees some of the wrong image.',
              )
            : v.mode === 'lcd'
              ? L(
                  'Zwischen gekreuzten Filtern dreht der Flüssigkristall das Licht. Mit Spannung hört er damit auf – das Segment wird dunkel.',
                  'Between crossed filters the liquid crystal twists the light. With voltage it stops – the segment goes dark.',
                )
              : v.mode === 'ueben'
                ? L('Gib die Zahl oder die Nummer der Antwort ein und drücke „Prüfen“.', 'Enter the number or the number of the answer and press “Check”.')
                : v.mode === 'huygens'
                  ? L(
                      'Drücke Start: Jeder Punkt der Grenzfläche, den die Welle erreicht, sendet eine Elementarwelle aus. Ihre gemeinsame Tangente ist die neue Wellenfront.',
                      'Press play: every point of the boundary the wave reaches sends out a wavelet. Their common tangent is the new wave front.',
                    )
                  : L(
                      'Drehe den Analysator: Bei 90° zum Polarisator wird es dunkel. Was passiert, wenn du ein drittes Filter dazwischen stellst?',
                      'Turn the analyser: at 90° to the polariser it goes dark. What happens if you put a third filter in between?',
                    ),
  readouts: [
    { key: 'I', label: L('Helligkeit am Schirm', 'Brightness on the screen'), spoiler: true },
    { key: 'delta', label: L('Winkel zwischen den Filtern', 'Angle between the filters') },
    { key: 'beta', label: L('Brechungswinkel', 'Angle of refraction'), spoiler: true },
    { key: 'lam', label: L('Wellenlänge und Tempo im 2. Stoff', 'Wavelength and speed in medium 2') },
    { key: 'info', label: L('Erklärung', 'Explanation') },
  ],
  actions: [
    { id: 'check', label: L('Prüfen', 'Check'), primary: true, visibleIf: (v) => v.mode === 'ueben' },
    { id: 'next', label: L('Nächste Aufgabe', 'Next task'), visibleIf: (v) => v.mode === 'ueben' },
  ],
  presets: [
    { id: 'malus', label: L('Zwei Filter, 60°', 'Two filters, 60°'), values: { mode: 'pol', th1: 0, th2: 60, mitte: false } },
    { id: 'gekreuzt', label: L('Gekreuzte Filter', 'Crossed filters'), values: { mode: 'pol', th1: 0, th2: 90, mitte: false } },
    { id: 'drei', label: L('Drittes Filter dazwischen', 'Third filter in between'), values: { mode: 'pol', th1: 0, th2: 90, mitte: true, th3: 45 } },
    { id: 'glas', label: L('Luft → Glas', 'Air → glass'), values: { mode: 'huygens', alpha: 40, n: 1.5 } },
    { id: 'total', label: L('Glas → Luft: Totalreflexion', 'Glass → air: total internal reflection'), values: { mode: 'huygens', alpha: 50, n: 0.65 } },
    { id: 'seil', label: L('Seilwelle durch einen Spalt', 'Rope wave through a slit'), values: { mode: 'welle', wt: 'quer', wpol: false, wf: 30 } },
    { id: 'unpol', label: L('Unpolarisiertes Licht am Filter', 'Unpolarised light at a filter'), values: { mode: 'welle', wt: 'quer', wpol: true, wf: 90 } },
    { id: 'schall', label: L('Schall lässt sich nicht polarisieren', 'Sound cannot be polarised'), values: { mode: 'welle', wt: 'laengs', wf: 0 } },
    { id: 'see', label: L('Spiegelung auf dem See', 'Reflection on a lake'), values: { mode: 'spiegel', ra: 53, stoff: 'wasser', brille: false } },
    { id: 'brille', label: L('Mit Sonnenbrille beim Brewster-Winkel', 'With sunglasses at Brewster’s angle'), values: { mode: 'spiegel', ra: 53, stoff: 'wasser', brille: true } },
    { id: 'schaufenster', label: L('Schaufenster, flacher Blick', 'Shop window, grazing view'), values: { mode: 'spiegel', ra: 80, stoff: 'glas', brille: true } },
    { id: 'lcdAus', label: L('LCD: ohne Spannung hell', 'LCD: bright without voltage'), values: { mode: 'lcd', u: 0, ziffer: 4 } },
    { id: 'lcdAn', label: L('LCD: volle Spannung', 'LCD: full voltage'), values: { mode: 'lcd', u: 100, ziffer: 7 } },
    { id: 'himmel', label: L('Himmel 90° neben der Sonne', 'Sky 90° from the sun'), values: { mode: 'himmel', hs: 90, hon: true, hf: 90 } },
    { id: 'sonne', label: L('Himmel nahe der Sonne', 'Sky near the sun'), values: { mode: 'himmel', hs: 20, hon: true, hf: 90 } },
    { id: 'kino', label: L('3D-Kino, Kopf gerade', '3D cinema, head straight'), values: { mode: 'kino', kt: 0, kb: true } },
    { id: 'kopf', label: L('3D-Kino, Kopf schief', '3D cinema, head tilted'), values: { mode: 'kino', kt: 30, kb: true } },
    { id: 'quiz', label: L('Üben: acht Aufgabenarten', 'Practice: eight kinds of tasks'), values: { mode: 'ueben', qn: 1, qa: '' } },
  ],
  strings: {
    de: {
      canvasPol:
        'Lichtbündel von einer Lampe durch zwei oder drei Polarisationsfilter auf einen Schirm, mit schwingendem elektrischem Feld; daneben Diagramm der Helligkeit über dem Winkel des letzten Filters',
      canvasHuy: 'Ebene Welle trifft schräg auf eine Grenzfläche; Wellenfronten, Elementarwellen und Strahlen zeigen die Brechung',
      IVal: 'I = {p} · I₀ ({pc} %)',
      dVal: 'Δθ = {d}°',
      dVal3: 'Δθ = {a}° und {b}°',
      betaVal: 'β ≈ {b}°',
      betaTR: 'Totalreflexion (Grenzwinkel {g}°)',
      lamVal: 'λ₂ = {r} · λ₁,  c₂ = {r} · c₁',
      lamp: 'Lampe',
      screen: 'Schirm',
      unpol: 'unpolarisiert',
      f1: 'θ₁',
      f2: 'θ₂',
      f3: 'θ₃',
      Irel: 'I / I₀',
      thLast: 'Winkel Analysator in °',
      m1: 'Stoff 1',
      m2: 'Stoff 2',
      lot: 'Lot',
      total: 'Totalreflexion',
      canvasW: 'Eine Welle läuft auf einen drehbaren Spalt zu; Querwellen kommen nur durch, wenn sie in Spaltrichtung schwingen, Längswellen immer',
      canvasS: 'Licht wird an einer Oberfläche gespiegelt; Diagramm der Reflexion für beide Schwingungsrichtungen über dem Einfallswinkel, mit Brewster-Winkel',
      canvasH: 'Skizze mit Sonne am Horizont, Beobachter und Blickrichtung; daneben zwei Fotos des Himmels mit einer Wolke, ohne und mit Polfilter',
      canvasK: 'Kinoleinwand mit zwei verschieden polarisierten Bildern und einer 3D-Brille; daneben, was das linke und das rechte Auge sehen',
      hP: 'Himmelslicht dort zu {p} % polarisiert',
      hT: 'Durch das Filter: Himmel {s} %, Wolke 50 %',
      hInfo:
        'Die Luft streut blaues Licht zur Seite. Senkrecht zum Sonnenlicht gestreutes Licht schwingt fast nur in einer Richtung. Ein Polfilter kann es sperren – Fotografen machen so den Himmel dunkler und die Wolken treten hervor.',
      hSun: 'Sonne',
      hView: 'Blick',
      hBand: 'am stärksten polarisiert',
      hNo: 'ohne Filter',
      hWith: 'mit Polfilter',
      kOwn: 'Jedes Auge sieht {p} % seines Bildes',
      kGhost: 'Geisterbild: {p} % des falschen Bildes',
      kNoGlasses: 'Ohne Brille sehen beide Augen beide Bilder – alles doppelt.',
      kInfo: 'Zwei Projektoren werfen das Bild fürs linke Auge mit 45° und das fürs rechte mit 135° Schwingungsrichtung auf die Leinwand. Die Brillengläser lassen jeweils nur eine Richtung durch.',
      kLeft: 'linkes Auge',
      kRight: 'rechtes Auge',
      kScreen: 'Leinwand',
      canvasL: 'Aufbau eines LCD-Bildpunkts mit zwei gekreuzten Filtern und Flüssigkristall; daneben eine Sieben-Segment-Anzeige',
      canvasQ: 'Übungsaufgabe zur Polarisation mit Rückmeldung und Punktestand',
      wQuer: 'Querwelle: schwingt quer zur Laufrichtung',
      wLaengs: 'Längswelle: schwingt in Laufrichtung',
      wSlit: 'Spalt',
      wPass: 'kommt durch: {p} %',
      wInfoQ: 'Nur der Anteil der Schwingung in Spaltrichtung kommt durch. Darum lassen sich Querwellen polarisieren.',
      wInfoL: 'Eine Längswelle schwingt in Laufrichtung – jeder Spalt lässt sie gleich durch. Schall lässt sich nicht polarisieren.',
      sAxisA: 'Einfallswinkel in °',
      sAxisR: 'Reflexion',
      sS: 's: senkrecht zur Einfallsebene',
      sP: 'p: parallel zur Einfallsebene',
      sBrewster: 'Brewster-Winkel {b}°',
      sR: 'Gespiegelt: {r} % des Lichts',
      sRs: 'davon {s} % senkrecht schwingend',
      sGlare: 'Mit Brille bleibt {g} % der Spiegelung',
      sInfo: 'Beim Brewster-Winkel (tan θ = n) schwingt das gespiegelte Licht nur noch waagerecht. Polarisations-Sonnenbrillen lassen nur senkrechte Schwingungen durch und schlucken so die Blendung.',
      lFilter1: 'Filter senkrecht',
      lFilter2: 'Filter waagerecht',
      lCrystal: 'Flüssigkristall',
      lTwist: 'Drehung {d}°',
      lInfo: 'Ohne Spannung dreht der Kristall die Schwingungsrichtung um 90° – das Licht passt durch das zweite Filter. Mit Spannung bleibt sie stehen und wird gesperrt.',
      lPix: 'Bildpunkt mit Spannung: {p} % hell',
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
      canvasPol:
        'Light beam from a lamp through two or three polarising filters onto a screen, with the oscillating electric field; next to it a graph of brightness against the angle of the last filter',
      canvasHuy: 'A plane wave hits a boundary at an angle; wave fronts, wavelets and rays show the refraction',
      IVal: 'I = {p} · I₀ ({pc} %)',
      dVal: 'Δθ = {d}°',
      dVal3: 'Δθ = {a}° and {b}°',
      betaVal: 'β ≈ {b}°',
      betaTR: 'total internal reflection (critical angle {g}°)',
      lamVal: 'λ₂ = {r} · λ₁,  c₂ = {r} · c₁',
      lamp: 'lamp',
      screen: 'screen',
      unpol: 'unpolarised',
      f1: 'θ₁',
      f2: 'θ₂',
      f3: 'θ₃',
      Irel: 'I / I₀',
      thLast: 'angle of analyser in °',
      m1: 'medium 1',
      m2: 'medium 2',
      lot: 'normal',
      total: 'total internal reflection',
      canvasW: 'A wave travels towards a rotatable slit; transverse waves only pass if they oscillate along the slit, longitudinal waves always',
      canvasS: 'Light is reflected at a surface; graph of the reflection for both directions of oscillation against the angle of incidence, with Brewster’s angle',
      canvasH: 'Sketch with the sun on the horizon, an observer and the view direction; next to it two photos of the sky with a cloud, without and with a polarising filter',
      canvasK: 'Cinema screen with two differently polarised images and 3D glasses; next to it what the left and right eye see',
      hP: 'skylight there is {p} % polarised',
      hT: 'Through the filter: sky {s} %, cloud 50 %',
      hInfo:
        'Air scatters blue light sideways. Light scattered at right angles to the sunlight oscillates almost in one direction only. A polarising filter can block it – that is how photographers darken the sky and make clouds stand out.',
      hSun: 'sun',
      hView: 'view',
      hBand: 'most strongly polarised',
      hNo: 'without filter',
      hWith: 'with polarising filter',
      kOwn: 'Each eye sees {p} % of its image',
      kGhost: 'Ghost image: {p} % of the wrong image',
      kNoGlasses: 'Without glasses both eyes see both images – everything double.',
      kInfo: 'Two projectors throw the image for the left eye with a 45° direction of oscillation and the one for the right eye with 135° onto the screen. Each lens lets through only one direction.',
      kLeft: 'left eye',
      kRight: 'right eye',
      kScreen: 'screen',
      canvasL: 'Structure of an LCD pixel with two crossed filters and liquid crystal; next to it a seven-segment display',
      canvasQ: 'Practice task on polarisation with feedback and score',
      wQuer: 'transverse wave: oscillates across the direction of travel',
      wLaengs: 'longitudinal wave: oscillates along the direction of travel',
      wSlit: 'slit',
      wPass: 'gets through: {p} %',
      wInfoQ: 'Only the part of the oscillation along the slit gets through. That is why transverse waves can be polarised.',
      wInfoL: 'A longitudinal wave oscillates along its direction of travel – every slit lets it through equally. Sound cannot be polarised.',
      sAxisA: 'angle of incidence in °',
      sAxisR: 'reflection',
      sS: 's: perpendicular to the plane of incidence',
      sP: 'p: parallel to the plane of incidence',
      sBrewster: 'Brewster’s angle {b}°',
      sR: 'Reflected: {r} % of the light',
      sRs: '{s} % of it oscillating perpendicular',
      sGlare: 'With sunglasses {g} % of the glare remains',
      sInfo: 'At Brewster’s angle (tan θ = n) the reflected light oscillates only horizontally. Polarising sunglasses let only vertical oscillations through and so block the glare.',
      lFilter1: 'vertical filter',
      lFilter2: 'horizontal filter',
      lCrystal: 'liquid crystal',
      lTwist: 'twist {d}°',
      lInfo: 'Without voltage the crystal twists the direction of oscillation by 90° – the light passes the second filter. With voltage it stays put and is blocked.',
      lPix: 'Pixel with voltage: {p} % bright',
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
    const surface = new Surface(ctx, ctx.t('canvasPol'));
    /** 3D-Brille (Foto 512 × 256): Glasmitten bei x 139 und 371, y 128; Glasdurchmesser 152. */
    const CINEMA = { w: 512, h: 256, cx: 255, cy: 128, sep: 232 } as const;
    let cinemaCache: { base: HTMLCanvasElement; shade: string; canvas: HTMLCanvasElement } | null = null;
    /** Brillenfoto in w × h, im Dunkelmodus mit Schleier nur auf den Bildpunkten. */
    function cinemaSprite(img: HTMLImageElement, w: number, h: number): HTMLCanvasElement {
      const base = scaledSprite(img, w, h, surface.dpr);
      const th = ctx.theme;
      if (!th.dark) return base;
      const shade = withAlpha(th.bg, 0.45);
      if (cinemaCache && cinemaCache.base === base && cinemaCache.shade === shade) return cinemaCache.canvas;
      const { canvas, g } = offscreenCanvas(w, h, surface.dpr);
      g.drawImage(base, 0, 0, w, h);
      g.globalCompositeOperation = 'source-atop';
      g.fillStyle = shade;
      g.fillRect(0, 0, w, h);
      cinemaCache = { base, shade, canvas };
      return canvas;
    }
    /** 3D-Brille um den Ursprung (Glasmitten bei ±0,65 · lw); Foto, sonst Zeichnung. */
    function cinemaGlasses(g: CanvasRenderingContext2D, lw: number, on: boolean, frame: string): void {
      const img = ctx.images.get('cinema');
      if (!img) {
        drawCinemaGlasses(g, lw, on, frame);
        return;
      }
      const k = (1.3 * lw) / CINEMA.sep;
      const w = CINEMA.w * k;
      const h = CINEMA.h * k;
      g.drawImage(cinemaSprite(img, w, h), -CINEMA.cx * k, -CINEMA.cy * k, w, h);
    }
    // Bei großer Fläche alles gleichmäßig größer zeichnen (Schrift, Linien)
    surface.autoZoom(700, 380);
    const p = ctx.params;
    const fmt = ctx.fmt;
    const tr = (key: string, vars: Record<string, string | number>) => ctx.t(key).replace(/\{(\w+)\}/g, (_, k: string) => String(vars[k] ?? ''));
    const plot = new Plot(surface, {
      x: [0, 180],
      y: [0, 0.55],
      equalAspect: false,
      pan: false,
      zoom: false,
      controls: false,
      region: (w, h) => {
        const r = split(w, h).chart;
        return { x: r.x + 6, y: r.y + 6, w: r.w - 12, h: r.h - 12 };
      },
    });

    let t = 0;
    /** Startzeit: Die hervorgehobene Wellenfront hat die Grenzfläche schon halb überquert. */
    const t0 = () => (p.mode === 'huygens' ? HX * Math.sin(p.alpha * DEG) + 0.6 : 0);

    const filters = (): number[] => (p.mitte ? [p.th1, p.th3, p.th2] : [p.th1, p.th2]);
    const absDelta = (a: number, b: number) => {
      const d = Math.abs(a - b) % 180;
      return Math.min(d, 180 - d);
    };

    /* Übung */
    let task: PolTask = makeTask(1);
    let verdict: boolean | null = null;
    let tries = 0;
    let badInput = false;
    let score = { right: 0, all: 0, streak: 0 };

    const N_STOFF: Record<string, number> = { wasser: 1.33, glas: 1.5, diamant: 2.42 };
    const nS = () => N_STOFF[p.stoff as string] ?? 1.33;

    /* Diagramm der Reflexion */
    const refRegion = (w: number, h: number): Rect =>
      w >= MIRROR_WIDE ? { x: Math.round(w * 0.5) + 6, y: 6, w: Math.round(w * 0.5) - 12, h: h - 12 } : { x: 6, y: Math.round(h * 0.5) + 6, w: w - 12, h: Math.round(h * 0.5) - 12 };
    const refPlot = new Plot(surface, { x: [0, 90], y: [0, 1], equalAspect: false, pan: false, zoom: false, controls: false, region: refRegion });

    function updateReadouts(): void {
      for (const k of ['I', 'delta', 'beta', 'lam', 'info']) ctx.readout(k, null);
      if (p.mode === 'welle') {
        const pass = p.wt === 'laengs' ? 1 : p.wpol ? 0.5 : malus(p.wf);
        ctx.readout('I', tr('wPass', { p: fmt.num(pass * 100, 0) }));
        ctx.readout('info', ctx.t(p.wt === 'laengs' ? 'wInfoL' : 'wInfoQ'));
        return;
      }
      if (p.mode === 'spiegel') {
        const f = fresnel(p.ra, nS());
        const R = (f.rs + f.rp) / 2;
        ctx.readout('I', `${tr('sR', { r: fmt.num(R * 100, 1) })}, ${tr('sRs', { s: fmt.num((f.rs / (f.rs + f.rp || 1)) * 100, 0) })}`);
        ctx.readout('delta', tr('sBrewster', { b: fmt.num(brewster(nS()), 1) }));
        if (p.brille) ctx.readout('beta', tr('sGlare', { g: fmt.num(glareThroughSunglasses(p.ra, nS()) * 100, 0) }));
        ctx.readout('info', ctx.t('sInfo'));
        return;
      }
      if (p.mode === 'lcd') {
        ctx.readout('I', tr('lPix', { p: fmt.num((lcdBrightness(p.u / 100) / 0.5) * 100, 0) }));
        ctx.readout('delta', tr('lTwist', { d: fmt.num(90 * (1 - p.u / 100), 0) }));
        ctx.readout('info', ctx.t('lInfo'));
        return;
      }
      if (p.mode === 'himmel') {
        const P = skyPolarization(p.hs);
        ctx.readout('I', tr('hP', { p: fmt.num(P * 100, 0) }));
        if (p.hon) ctx.readout('delta', tr('hT', { s: fmt.num(skyThroughFilter(P, p.hf) * 100, 0) }));
        ctx.readout('info', ctx.t('hInfo'));
        return;
      }
      if (p.mode === 'kino') {
        const e = cinemaEye(p.kt);
        if (p.kb) {
          ctx.readout('I', tr('kOwn', { p: fmt.num(e.own * 100, 0) }));
          ctx.readout('delta', tr('kGhost', { p: fmt.num(e.ghost * 100, 0) }));
        } else ctx.readout('I', ctx.t('kNoGlasses'));
        ctx.readout('info', ctx.t('kInfo'));
        return;
      }
      if (p.mode === 'ueben') {
        ctx.readout('info', tr('qScore', { k: score.right, n: score.all, s: score.streak }));
        return;
      }
      if (p.mode === 'pol') {
        const I = chain(filters());
        ctx.readout('I', tr('IVal', { p: fmt.num(I, 3), pc: fmt.num(I * 100, 1) }));
        ctx.readout('delta', p.mitte ? tr('dVal3', { a: fmt.num(absDelta(p.th1, p.th3), 0), b: fmt.num(absDelta(p.th3, p.th2), 0) }) : tr('dVal', { d: fmt.num(absDelta(p.th1, p.th2), 0) }));
        ctx.readout('beta', null);
        ctx.readout('lam', null);
      } else {
        const b = refractionAngle(p.alpha, p.n);
        const g = criticalAngle(p.n);
        ctx.readout('beta', b === null ? tr('betaTR', { g: fmt.num(g ?? 0, 1) }) : tr('betaVal', { b: fmt.num(b, 1) }));
        ctx.readout('lam', tr('lamVal', { r: fmt.num(wavelengthRatio(p.n), 2) }));
        ctx.readout('I', null);
        ctx.readout('delta', null);
      }
    }

    /* ---------------- Polarisation ---------------- */
    function drawPol(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const y0 = r.y + r.h * 0.5;
      const R = Math.max(26, Math.min(r.h * 0.28, r.w * 0.11));
      const lampS = Math.min(R * 0.95, 46);
      const lampImg = ctx.images.get('lamp');
      const xL = r.x + 12 + (lampImg ? lampPhotoReach(lampS) : lampS * 1.15);
      const xR = r.x + r.w - 46;
      const footY = y0 + R * 1.18 + 6;
      const labelY = footY + 14;
      const P = (x: number, y: number, z: number): [number, number] => [x - 0.42 * z, y0 - y + 0.26 * z];
      const angles = filters();
      const pos = p.mitte ? [0.24, 0.5, 0.76] : [0.3, 0.7];
      const fx = pos.map((u) => xL + (xR - xL) * u);
      const names = p.mitte ? [ctx.t('f1'), ctx.t('f3'), ctx.t('f2')] : [ctx.t('f1'), ctx.t('f2')];
      const fieldColor = th.series[0]!;
      const I = chain(angles) / 0.5;

      // Lampe (hinten), danach das Feld
      const xOut = lampImg ? drawLampPhoto(g, th, lampImg, xL, y0, lampS, 1, surface.dpr) : drawLamp(g, th, xL, y0, lampS, 1);

      // Lichtbündel als Achse
      g.strokeStyle = withAlpha(th.muted, 0.6);
      g.lineWidth = 1;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(xOut, y0);
      g.lineTo(xR, y0);
      g.stroke();
      g.setLineDash([]);

      // Amplituden in den Abschnitten
      const A0 = R * 0.75;
      const amps: number[] = [A0];
      const dirs: number[] = [0];
      for (let i = 0; i < angles.length; i++) {
        if (i === 0) amps.push(A0 / Math.SQRT2);
        else amps.push(amps[i]! * Math.cos((angles[i]! - angles[i - 1]!) * DEG));
        dirs.push(angles[i]! * DEG);
      }
      const edges = [xOut + 8, ...fx, xR - 10];
      const k = (2 * Math.PI) / 70;
      const omega = 2 * Math.PI * 0.9;
      const drawFilter = (x: number, ang: number, name: string) => {
        const pts: [number, number][] = [];
        for (let i = 0; i <= 48; i++) {
          const a = (i / 48) * 2 * Math.PI;
          pts.push(P(x, R * Math.cos(a), R * Math.sin(a)));
        }
        drawFilterDisk(g, th, pts, x, y0, y0 + R, footY, R);
        // Durchlassrichtung: parallele Linien
        const c = Math.cos(ang * DEG);
        const s = Math.sin(ang * DEG);
        g.strokeStyle = th.dark ? 'rgba(255,255,255,0.55)' : 'rgba(20,24,30,0.55)';
        g.lineWidth = 1;
        for (const o of [-0.6, -0.3, 0, 0.3, 0.6]) {
          const half = Math.sqrt(1 - o * o) * R * 0.9;
          // Mittelpunkt der Linie senkrecht zur Durchlassrichtung verschoben
          const oy = -s * o * R;
          const oz = c * o * R;
          const a = P(x, oy - c * half, oz - s * half);
          const b = P(x, oy + c * half, oz + s * half);
          g.beginPath();
          g.moveTo(a[0], a[1]);
          g.lineTo(b[0], b[1]);
          g.stroke();
        }
        // Griffmarke am Rand zeigt die Durchlassrichtung
        const [mx, my] = P(x, c * R * 1.04, s * R * 1.04);
        g.beginPath();
        g.arc(mx, my, 4.5, 0, Math.PI * 2);
        g.fillStyle = th.series[3]!;
        g.fill();
        g.strokeStyle = '#2a2f37';
        g.lineWidth = 1.5;
        g.stroke();
        subText(g, `${name} = ${fmt.num(ang, 0)}°`, x, labelY, { size: 13, family: th.mathFont, weight: 600, color: th.text, halo: th.bg });
      };

      // Feld abschnittsweise; die Filter werden dazwischen gezeichnet (Tiefenwirkung)
      for (let seg = 0; seg < edges.length - 1; seg++) {
        const a = edges[seg]!;
        const b = edges[seg + 1]!;
        g.lineWidth = 2;
        for (let x = a + 6; x < b - 4; x += 9) {
          const phase = Math.cos(k * x - omega * t);
          let ang = dirs[seg]!;
          let amp = amps[seg]!;
          if (seg === 0) {
            ang = hashAngle(Math.round(x), Math.floor(t * 5));
            amp = A0;
          }
          const e = amp * phase;
          const tip = P(x, e * Math.cos(ang), e * Math.sin(ang));
          const base = P(x, 0, 0);
          g.strokeStyle = withAlpha(fieldColor, seg === 0 ? 0.45 : 0.9);
          g.beginPath();
          g.moveTo(base[0], base[1]);
          g.lineTo(tip[0], tip[1]);
          g.stroke();
        }
        if (seg < fx.length) drawFilter(fx[seg]!, angles[seg]!, names[seg]!);
      }

      text(g, ctx.t('lamp'), xL - (lampImg ? lampPhotoReach(lampS) / 2 : lampS * 0.55), lampImg ? Math.max(labelY, y0 + lampPhotoFoot(lampS) + 14) : labelY, { font: `600 12px ${th.font}`, color: th.muted });
      text(g, ctx.t('unpol'), (edges[0]! + edges[1]!) / 2, y0 - R - 14, { font: `600 12px ${th.font}`, color: th.muted });

      // Schirm mit Lichtfleck, Helligkeit wie I
      const h = R * 0.9;
      drawScreen(g, th, [P(xR, h, h), P(xR, h, -h), P(xR, -h, -h), P(xR, -h, h)], xR, y0, h * 0.75, I, footY);
      text(g, ctx.t('screen'), xR, labelY, { font: `600 12px ${th.font}`, color: th.muted });
    }

    function drawChart(): void {
      const th = ctx.theme;
      const others = p.mitte ? [p.th1, p.th3] : [p.th1];
      plot.begin();
      plot.grid({ minor: false });
      plot.axes();
      plot.fn((x) => chain([...others, x]), { color: th.series[1]!, width: 2, from: 0, to: 180 });
      plot.point(p.th2, chain(filters()), { color: th.series[1]!, radius: 5 });
      plot.end();
    }

    /* ---------------- Huygens ---------------- */
    function drawHuygens(r: Rect): void {
      const g = surface.g;
      const th = ctx.theme;
      const s = Math.min((r.w - 12) / (2 * HX), (r.h - 12) / (2 * HY));
      const cx = r.x + r.w / 2;
      const cy = r.y + r.h / 2;
      const P = (x: number, y: number): [number, number] => [cx + x * s, cy - y * s];
      const left = cx - HX * s;
      const right = cx + HX * s;
      const top = cy - HY * s;
      const bottom = cy + HY * s;
      const a = p.alpha * DEG;
      const sa = Math.sin(a);
      const bDeg = refractionAngle(p.alpha, p.n);
      const tir = bDeg === null;
      const b = (bDeg ?? 0) * DEG;
      const c2 = 1 / p.n;
      const shift = HX * sa;

      // Stoff 2 einfärben
      g.fillStyle = withAlpha(th.series[0]!, 0.09);
      g.fillRect(left, cy, right - left, bottom - cy);
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(left, cy);
      g.lineTo(right, cy);
      g.stroke();

      /** Gerade k·r = d im Halbraum (oben/unten) zeichnen. */
      const front = (kx: number, ky: number, d: number, upper: boolean, color: string, width: number, dash: number[] = []) => {
        g.save();
        g.beginPath();
        if (upper) g.rect(left, top, right - left, cy - top);
        else g.rect(left, cy, right - left, bottom - cy);
        g.clip();
        const L2 = 20;
        const ox = d * kx;
        const oy = d * ky;
        const p1 = P(ox - ky * L2, oy + kx * L2);
        const p2 = P(ox + ky * L2, oy - kx * L2);
        g.strokeStyle = color;
        g.lineWidth = width;
        g.setLineDash(dash);
        g.beginPath();
        g.moveTo(p1[0], p1[1]);
        g.lineTo(p2[0], p2[1]);
        g.stroke();
        g.restore();
      };

      const k1: [number, number] = [sa, -Math.cos(a)];
      const k2: [number, number] = [Math.sin(b), -Math.cos(b)];
      const kr: [number, number] = [sa, Math.cos(a)];
      const faint = withAlpha(th.muted, 0.6);
      const cycle = Math.ceil(2 * HX * sa + 3);
      const mH = t - (t % cycle);
      const tau = t - mH;
      const mMin = Math.floor(t) - 30;
      for (let m = mMin; m <= Math.floor(t) + 30; m++) {
        const ph = t - m;
        if (Math.abs(m - mH) < 1e-9) continue;
        front(k1[0], k1[1], ph - shift, true, faint, 1);
        if (!tir) front(k2[0], k2[1], c2 * ph - HX * Math.sin(b), false, faint, 1);
        else front(kr[0], kr[1], ph - shift, true, withAlpha(th.series[3]!, 0.45), 1, [4, 4]);
      }
      // hervorgehobene Wellenfront
      const hi = th.series[1]!;
      front(k1[0], k1[1], tau - shift, true, hi, 3);
      if (!tir) front(k2[0], k2[1], c2 * tau - HX * Math.sin(b), false, hi, 3);
      else front(kr[0], kr[1], tau - shift, true, th.series[3]!, 3);

      // Elementarwellen von der Grenzfläche
      const N = 10;
      const speed2 = tir ? 1 : c2;
      g.save();
      g.beginPath();
      if (tir) g.rect(left, top, right - left, cy - top);
      else g.rect(left, cy, right - left, bottom - cy);
      g.clip();
      for (let j = 0; j <= N; j++) {
        const xj = -HX + (2 * HX * j) / N;
        const tj = (xj + HX) * sa;
        if (tau <= tj) continue;
        const rad = speed2 * (tau - tj) * s;
        const [px, py] = P(xj, 0);
        g.strokeStyle = withAlpha(tir ? th.series[3]! : th.series[0]!, 0.8);
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(px, py, rad, 0, Math.PI * 2);
        g.stroke();
        g.fillStyle = th.series[0]!;
        g.beginPath();
        g.arc(px, py, 3, 0, Math.PI * 2);
        g.fill();
      }
      g.restore();

      // Lot und Strahlen
      g.strokeStyle = th.muted;
      g.lineWidth = 1;
      g.setLineDash([5, 4]);
      g.beginPath();
      g.moveTo(cx, top + 6);
      g.lineTo(cx, bottom - 6);
      g.stroke();
      g.setLineDash([]);
      const ray = (dx: number, dy: number, len: number, color: string, outward: boolean) => {
        const o = P(0, 0);
        const e = P(dx * len, dy * len);
        const [from, to] = outward ? [o, e] : [e, o];
        g.strokeStyle = color;
        g.fillStyle = color;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(from[0], from[1]);
        g.lineTo(to[0], to[1]);
        g.stroke();
        const ang = Math.atan2(to[1] - from[1], to[0] - from[0]);
        const hx = from[0] + (to[0] - from[0]) * 0.6;
        const hy = from[1] + (to[1] - from[1]) * 0.6;
        g.beginPath();
        g.moveTo(hx + 9 * Math.cos(ang), hy + 9 * Math.sin(ang));
        g.lineTo(hx - 6 * Math.cos(ang) - 5 * Math.sin(ang), hy - 6 * Math.sin(ang) + 5 * Math.cos(ang));
        g.lineTo(hx - 6 * Math.cos(ang) + 5 * Math.sin(ang), hy - 6 * Math.sin(ang) - 5 * Math.cos(ang));
        g.closePath();
        g.fill();
      };
      const rl = Math.min(HY * 0.9, 2.8);
      ray(-sa, Math.cos(a), rl, th.text, false);
      if (!tir) ray(Math.sin(b), -Math.cos(b), rl, th.text, true);
      else ray(sa, Math.cos(a), rl, th.series[3]!, true);

      // Winkelbögen
      const o = P(0, 0);
      const ra = 0.9 * s;
      g.strokeStyle = th.text;
      g.lineWidth = 1.5;
      g.beginPath();
      g.arc(o[0], o[1], ra, -Math.PI / 2 - a, -Math.PI / 2);
      g.stroke();
      subText(g, 'α', o[0] - (ra + 12) * Math.sin(a / 2), o[1] - (ra + 12) * Math.cos(a / 2), { size: 14, family: th.mathFont, weight: 700, color: th.text, halo: th.bg });
      if (!tir) {
        g.beginPath();
        g.arc(o[0], o[1], ra, Math.PI / 2 - b, Math.PI / 2);
        g.stroke();
        subText(g, 'β', o[0] + (ra + 12) * Math.sin(b / 2), o[1] + (ra + 12) * Math.cos(b / 2), { size: 14, family: th.mathFont, weight: 700, color: th.text, halo: th.bg });
      }

      // Beschriftung
      text(g, ctx.t('m1'), left + 8, top + 14, { font: `600 12px ${th.font}`, color: th.muted, align: 'left' });
      text(g, ctx.t('m2'), left + 8, cy + 16, { font: `600 12px ${th.font}`, color: th.muted, align: 'left' });
      text(g, ctx.t('lot'), cx + 6, top + 14, { font: `600 12px ${th.font}`, color: th.muted, align: 'left' });
      if (tir) subText(g, ctx.t('total'), right - 8, cy + 18, { size: 13, family: th.font, weight: 700, color: th.series[3]!, align: 'right', halo: th.bg });
    }

    /* ---------------- Querwelle / Längswelle ---------------- */
    function drawWave(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const narrow = W < 700;
      const cy = H * 0.46;
      const x0 = 30;
      const x1 = W - 30;
      const slitX = x0 + (x1 - x0) * 0.5;
      const amp = Math.min(H * 0.22, 80);
      const k = (2 * Math.PI) / Math.max(80, (x1 - x0) / 5);
      const om = 4;
      const fAng = p.wf * DEG;
      const col = th.series[0]!;
      // Laufrichtung
      g.strokeStyle = withAlpha(th.muted, 0.5);
      g.lineWidth = 1;
      g.setLineDash([4, 4]);
      g.beginPath();
      g.moveTo(x0, cy);
      g.lineTo(x1, cy);
      g.stroke();
      g.setLineDash([]);
      // Spalt (als gedrehter Schlitz, schräg perspektivisch: Kreis mit Strich)
      const R = amp * 1.25;
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(slitX, cy, R * 0.32, R, 0, 0, Math.PI * 2);
      g.stroke();
      const sx = Math.sin(fAng) * R * 0.32;
      const sy = Math.cos(fAng) * R;
      g.strokeStyle = th.series[2]!;
      g.lineWidth = 5;
      g.beginPath();
      g.moveTo(slitX - sx, cy - sy);
      g.lineTo(slitX + sx, cy + sy);
      g.stroke();
      text(g, `${ctx.t('wSlit')} ${fmt.num(p.wf, 0)}°`, slitX, cy - R - 14, { font: `700 13px ${th.font}`, color: th.series[2]! });
      if (p.wt === 'laengs') {
        // Dichte Streifen: Verdichtungen wandern nach rechts, unverändert hinter dem Spalt
        for (let x = x0; x <= x1; x += 6) {
          const d = Math.sin(k * x - om * t);
          const xx = x + d * 8;
          g.strokeStyle = withAlpha(col, 0.35 + 0.45 * (d + 1) * 0.5);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(xx, cy - amp * 0.6);
          g.lineTo(xx, cy + amp * 0.6);
          g.stroke();
        }
      } else {
        // Querwelle: Auslenkung in Richtung ψ; vor dem Spalt ψ wechselt (unpolarisiert) oder fest 0°
        const step = 10;
        for (let x = x0; x <= x1; x += step) {
          const phase = k * x - om * t;
          let ang: number;
          let a: number;
          if (x < slitX) {
            ang = p.wpol ? hashAngle(Math.floor((x - (om * t) / k) / 40), 0) : 0;
            a = Math.sin(phase);
          } else {
            ang = fAng;
            if (p.wpol) a = Math.sin(phase) * Math.SQRT1_2;
            else a = Math.sin(phase) * Math.cos(fAng);
          }
          // Projektion: senkrechte Komponente nach oben, waagerechte Komponente schräg (Tiefe)
          const dy = -Math.cos(ang) * a * amp;
          const dx = Math.sin(ang) * a * amp * 0.32;
          g.strokeStyle = withAlpha(col, x < slitX ? 0.7 : 0.95);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x, cy);
          g.lineTo(x + dx, cy + dy);
          g.stroke();
          g.beginPath();
          g.arc(x + dx, cy + dy, 2.2, 0, Math.PI * 2);
          g.fillStyle = col;
          g.fill();
        }
      }
      const pass = p.wt === 'laengs' ? 1 : p.wpol ? 0.5 : malus(p.wf);
      const fs = narrow ? 13 : 15;
      text(g, ctx.t(p.wt === 'laengs' ? 'wLaengs' : 'wQuer'), 16, 18, { font: `700 ${fs}px ${th.font}`, color: th.text, align: 'left' });
      text(g, tr('wPass', { p: fmt.num(pass * 100, 0) }), narrow ? 16 : slitX + 20, narrow ? H * 0.74 : H * 0.85, {
        font: `800 ${fs + 3}px ${th.font}`,
        color: pass > 0.05 ? th.series[2]! : th.series[3]!,
        align: 'left',
      });
      g.font = `500 ${fs - 1}px ${th.font}`;
      const lines = wrap(g, ctx.t(p.wt === 'laengs' ? 'wInfoL' : 'wInfoQ'), W - 32);
      lines.forEach((l, j) => text(g, l, 16, H - 14 - (lines.length - 1 - j) * (fs + 3), { font: `500 ${fs - 1}px ${th.font}`, color: th.muted, align: 'left' }));
    }

    /* ---------------- Reflexion und Sonnenbrille ---------------- */
    function drawMirror(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const wide = W >= MIRROR_WIDE;
      const scene: Rect = wide ? { x: 6, y: 6, w: W * 0.5 - 6, h: H - 12 } : { x: 6, y: 6, w: W - 12, h: H * 0.5 - 6 };
      const n = nS();
      const f = fresnel(p.ra, n);
      const a = p.ra * DEG;
      const sy = scene.y + scene.h * (wide ? 0.64 : 0.78);
      const cx = scene.x + scene.w / 2;
      const L0 = Math.min(scene.w * 0.42, wide ? scene.h * 0.52 : sy - scene.y - 30);
      // See als Foto (sonst gezeichnet), darüber ein Schleier für die Lesbarkeit
      g.save();
      roundRect(g, scene.x, scene.y, scene.w, scene.h, 12);
      g.clip();
      const lake = ctx.images.get('lake');
      if (lake) {
        // Uferlinie des Fotos liegt bei 56 % der Höhe; sie soll knapp über der Wasserlinie sitzen
        const s0 = Math.max(scene.w / lake.naturalWidth, scene.h / lake.naturalHeight);
        const ph = lake.naturalHeight * s0;
        const shore = sy - 18 - scene.y;
        const fy = ph > scene.h ? Math.max(0, Math.min(1, (0.56 * ph - shore) / (ph - scene.h))) : 0.5;
        drawCover(g, lake, scene.x, scene.y, scene.w, scene.h, fy);
      } else drawLakeFallback(g, th, scene.x, scene.y, scene.w, scene.h, sy);
      g.fillStyle = withAlpha(th.bg, th.dark ? 0.45 : 0.28);
      g.fillRect(scene.x, scene.y, scene.w, scene.h);
      g.restore();
      // Wasseroberfläche
      g.strokeStyle = withAlpha(th.dark ? '#ffffff' : '#1b3a5c', 0.55);
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(scene.x, sy);
      g.lineTo(scene.x + scene.w, sy);
      g.stroke();
      // Lot
      g.setLineDash([4, 4]);
      g.strokeStyle = th.text;
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(cx, sy - L0);
      g.lineTo(cx, Math.min(sy + 30, scene.y + scene.h - 4));
      g.stroke();
      g.setLineDash([]);
      // einfallender Strahl
      const ix = cx - L0 * Math.sin(a);
      const iy = sy - L0 * Math.cos(a);
      const rx = cx + L0 * Math.sin(a);
      const ry = iy;
      const ray = (x1: number, y1: number, x2: number, y2: number, col: string, w: number) => {
        g.lineCap = 'round';
        g.strokeStyle = th.dark ? 'rgba(0,0,0,0.45)' : 'rgba(255,255,255,0.75)';
        g.lineWidth = w + 3;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.strokeStyle = col;
        g.lineWidth = w;
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.stroke();
        g.lineCap = 'butt';
      };
      ray(ix, iy, cx, sy, th.series[3]!, 4);
      const R = (f.rs + f.rp) / 2;
      ray(cx, sy, rx, ry, withAlpha(th.series[3]!, 0.3 + 0.7 * Math.min(1, R * 4)), 2 + 6 * Math.min(1, R * 4));
      // Schwingungsrichtungen auf dem gespiegelten Strahl: Punkte (s, aus der Ebene) und Striche (p, in der Ebene)
      const len = Math.hypot(rx - cx, ry - sy);
      const ux = (rx - cx) / len;
      const uy = (ry - sy) / len;
      const share = f.rs / (f.rs + f.rp || 1);
      for (let j = 1; j <= 5; j++) {
        const px = cx + ux * len * (j / 6);
        const py = sy + uy * len * (j / 6);
        // s: Punkt
        g.beginPath();
        g.arc(px, py, 2 + 3 * share, 0, Math.PI * 2);
        g.fillStyle = th.series[1]!;
        g.fill();
        g.strokeStyle = th.bg;
        g.lineWidth = 1;
        g.stroke();
        // p: Strich senkrecht zum Strahl in der Ebene
        const pl = 12 * (1 - share);
        if (pl > 0.5) {
          g.strokeStyle = th.series[2]!;
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(px - uy * pl, py + ux * pl);
          g.lineTo(px + uy * pl, py - ux * pl);
          g.stroke();
        }
      }
      // Sonnenbrille am Ende des Strahls
      if (p.brille) {
        const gw = Math.min(scene.w * 0.3, wide ? 130 : 96);
        const gx = Math.min(rx + gw * 0.18, scene.x + scene.w - gw / 2 - 4);
        drawSunglasses(g, th, ctx.images.get('glasses'), gx, Math.max(ry - 4, scene.y + gw * 0.2), gw);
      }
      subText(g, `α = ${fmt.num(p.ra, 0)}°`, ix, iy - 14, { size: 13, family: th.font, weight: 700, color: th.text, halo: th.bg });
      // Werte in einer Karte (schmal: nur die Brille, der Rest steht unter der Fläche)
      const lines: [string, string, string][] = [];
      if (wide) {
        lines.push([tr('sR', { r: fmt.num(R * 100, 1) }), th.text, '700']);
        lines.push([tr('sRs', { s: fmt.num(share * 100, 0) }), th.muted, '500']);
      }
      if (p.brille) lines.push([tr('sGlare', { g: fmt.num(glareThroughSunglasses(p.ra, n) * 100, 0) }), th.series[2]!, '700']);
      if (lines.length) {
        const fs = wide ? 13 : 12;
        g.font = `700 ${fs}px ${th.font}`;
        const cw = Math.min(scene.w - 20, Math.max(...lines.map(([l]) => g.measureText(l).width)) + 24);
        const card: Rect = { x: scene.x + 10, y: scene.y + 10, w: cw, h: lines.length * (fs + 7) + 14 };
        drawCard(g, card, th, th.series[3]!);
        lines.forEach(([l, col, wt], i) => text(g, l, card.x + 12, card.y + 7 + (fs + 7) * (i + 0.5) + 3, { font: `${wt} ${fs}px ${th.font}`, color: col, align: 'left' }));
      }

      // Diagramm
      refPlot.setRangePadded([0, 90], [0, 1], { left: 40, right: 12, top: 20, bottom: 24 });
      refPlot.setAxes({ x: { label: ctx.t('sAxisA'), minStep: 15 }, y: { label: ctx.t('sAxisR') } });
      refPlot.begin();
      refPlot.grid({ minor: false });
      refPlot.axes();
      refPlot.fn((x) => fresnel(x, n).rs, { color: th.series[1]!, width: 2.5, from: 0, to: 89.9 });
      refPlot.fn((x) => fresnel(x, n).rp, { color: th.series[2]!, width: 2.5, from: 0, to: 89.9 });
      const b = brewster(n);
      refPlot.vline(b, { color: th.muted, width: 1.2, dash: [4, 4] });
      refPlot.text(b, 0.92, tr('sBrewster', { b: fmt.num(b, 1) }), { color: th.muted, align: 'right', offset: [-5, 0], size: 12, halo: true });
      refPlot.vline(p.ra, { color: th.series[3]!, width: 1.5 });
      refPlot.point(p.ra, f.rs, { color: th.series[1]!, radius: 4.5 });
      refPlot.point(p.ra, f.rp, { color: th.series[2]!, radius: 4.5 });
      refPlot.text(4, 0.62, ctx.t('sS'), { color: th.series[1]!, align: 'left', size: 12 });
      refPlot.text(4, 0.52, ctx.t('sP'), { color: th.series[2]!, align: 'left', size: 12 });
      refPlot.end();
    }

    /* ---------------- LCD ---------------- */
    function drawLcd(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const wide = W >= 560;
      const scene: Rect = wide ? { x: 0, y: 0, w: W * 0.6, h: H } : { x: 0, y: 0, w: W, h: H * 0.55 };
      const u = p.u / 100;
      const twist = 90 * (1 - u);
      const cy = scene.y + scene.h * 0.5;
      const xs = [0.12, 0.3, 0.5, 0.7, 0.88].map((f) => scene.x + scene.w * f);
      const hh = Math.min(scene.h * 0.32, 90);
      const col = th.series[0]!;
      // Hintergrundbeleuchtung
      const lampS = Math.min(34, hh * 0.6);
      const lampImg = ctx.images.get('lamp');
      xs[0] = Math.max(xs[0]!, scene.x + 10 + (lampImg ? lampPhotoReach(lampS) : lampS * 1.15));
      if (lampImg) drawLampPhoto(g, th, lampImg, xs[0]!, cy, lampS, 1, surface.dpr);
      else drawLamp(g, th, xs[0]!, cy, lampS, 1);
      // Filter 1 (senkrecht) und Filter 2 (waagerecht)
      const filter = (x: number, angDeg: number, label: string) => {
        drawFilterPlate(g, th, x, cy, hh);
        const a = angDeg * DEG;
        g.strokeStyle = th.dark ? '#ffffff' : th.text;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x - Math.sin(a) * 18, cy - Math.cos(a) * hh * 0.8);
        g.lineTo(x + Math.sin(a) * 18, cy + Math.cos(a) * hh * 0.8);
        g.stroke();
        text(g, label, x, cy + hh + 18, { font: `600 11px ${th.font}`, color: th.muted });
      };
      filter(xs[1]!, 0, ctx.t('lFilter1'));
      filter(xs[3]!, 90, ctx.t('lFilter2'));
      // Flüssigkristall: kleine Stäbchen, die sich von 0° auf „twist“ drehen
      const cw = (xs[3]! - xs[1]!) * 0.5;
      const cell = g.createLinearGradient(xs[2]! - cw / 2, 0, xs[2]! + cw / 2, 0);
      cell.addColorStop(0, withAlpha(th.series[2]!, th.dark ? 0.22 : 0.12));
      cell.addColorStop(0.5, withAlpha(th.series[2]!, th.dark ? 0.12 : 0.05));
      cell.addColorStop(1, withAlpha(th.series[2]!, th.dark ? 0.22 : 0.12));
      roundRect(g, xs[2]! - cw / 2, cy - hh, cw, hh * 2, 6);
      g.fillStyle = cell;
      g.fill();
      g.strokeStyle = withAlpha(th.series[2]!, 0.6);
      g.lineWidth = 1.5;
      g.stroke();
      // Glasplatten mit Elektroden links und rechts der Zelle
      for (const ex of [xs[2]! - cw / 2, xs[2]! + cw / 2]) {
        g.fillStyle = th.dark ? 'rgba(200,210,225,0.35)' : 'rgba(120,135,155,0.35)';
        g.fillRect(ex - 2, cy - hh - 4, 4, hh * 2 + 8);
      }
      for (let j = 0; j < 7; j++) {
        const x = xs[2]! - cw / 2 + (cw * (j + 0.5)) / 7;
        const ang = (twist * j) / 6;
        // mit Spannung richten sich die Stäbchen längs (in Laufrichtung) aus
        const len = 16;
        const lx = u > 0.5 ? len * u : Math.sin(ang * DEG) * 6;
        const ly = u > 0.5 ? 2 : Math.cos(ang * DEG) * len;
        g.strokeStyle = th.series[2]!;
        g.lineWidth = 3;
        g.beginPath();
        g.moveTo(x - lx / 2, cy - ly);
        g.lineTo(x + lx / 2, cy + ly);
        g.stroke();
      }
      text(g, `${ctx.t('lCrystal')} (${tr('lTwist', { d: fmt.num(twist, 0) })})`, xs[2]!, cy - hh - 12, { font: `600 11px ${th.font}`, color: th.series[2]! });
      // Lichtstrahl mit Schwingungsrichtung
      const bright = lcdBrightness(u) / 0.5;
      const seg = (xa: number, xb: number, angDeg: number, amp: number) => {
        for (let x = xa + 8; x < xb - 6; x += 14) {
          const a = angDeg * DEG;
          const s = Math.sin((x - t * 80) * 0.15) * amp * 14;
          g.strokeStyle = withAlpha(col, 0.3 + 0.7 * amp);
          g.lineWidth = 2;
          g.beginPath();
          g.moveTo(x - Math.sin(a) * s * 0.4, cy - Math.cos(a) * s);
          g.lineTo(x + Math.sin(a) * s * 0.4, cy + Math.cos(a) * s);
          g.stroke();
        }
      };
      seg(xs[0]!, xs[1]!, 0, 1);
      seg(xs[1]!, xs[2]! - cw / 2, 0, 0.7);
      seg(xs[2]! + cw / 2, xs[3]!, twist, 0.7);
      if (bright > 0.01) seg(xs[3]!, xs[4]!, 90, 0.7 * bright);
      // Bildpunkt: ein Stück der Anzeige im Gehäuse
      g.save();
      softShadow(g, th.dark, 8, 2);
      roundRect(g, xs[4]! - 20, cy - 36, 40, 72, 8);
      g.fillStyle = '#2a2f37';
      g.fill();
      g.restore();
      roundRect(g, xs[4]! - 14, cy - 30, 28, 60, 4);
      g.fillStyle = '#c3cfb0';
      g.fill();
      g.fillStyle = lcdInk(1 - bright);
      g.fill();

      // Sieben-Segment-Anzeige: Segmente der Ziffer bekommen Spannung (dunkel)
      const panel: Rect = wide ? { x: scene.w + 20, y: 30, w: W - scene.w - 40, h: H - 60 } : { x: 20, y: scene.h + 10, w: W - 40, h: H - scene.h - 20 };
      const dh = Math.min(panel.h * 0.62, panel.w * 0.9, 190);
      const dw = dh * 0.55;
      const ox = panel.x + (panel.w - dw) / 2;
      const oy = panel.y + (panel.h - dh) / 2;
      const tk = dw * 0.16;
      const lcdImg = ctx.images.get('lcd');
      if (lcdImg) drawLcdPanelPhoto(g, th, lcdImg, ox + dw / 2, oy + dh / 2, dh, surface.dpr);
      else drawLcdPanel(g, th, ox - tk * 2.2, oy - tk * 2.2, dw + 4.4 * tk, dh + 4.4 * tk);
      const on = SEGMENTS[Math.round(p.ziffer)] ?? '';
      const segs: Record<string, [number, number, number, number]> = {
        a: [tk, 0, dw - 2 * tk, tk],
        b: [dw - tk, tk, tk, dh / 2 - 1.5 * tk],
        c: [dw - tk, dh / 2 + tk / 2, tk, dh / 2 - 1.5 * tk],
        d: [tk, dh - tk, dw - 2 * tk, tk],
        e: [0, dh / 2 + tk / 2, tk, dh / 2 - 1.5 * tk],
        f: [0, tk, tk, dh / 2 - 1.5 * tk],
        g: [tk, dh / 2 - tk / 2, dw - 2 * tk, tk],
      };
      for (const [k, [sx, sy, sw, sh]] of Object.entries(segs)) {
        const active = on.includes(k);
        // aktive Segmente bekommen die eingestellte Spannung, die anderen keine
        const bri = active ? lcdBrightness(u) / 0.5 : 1;
        roundRect(g, ox + sx, oy + sy, sw, sh, tk / 2);
        g.fillStyle = lcdInk(1 - bri);
        g.fill();
      }
    }

    /* ---------------- Übung ---------------- */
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

    /* ---------- Blauer Himmel ---------- */
    function skyPhoto(r: Rect, rel: number, label: string): void {
      const g = surface.g;
      const th = ctx.theme;
      // rel: Himmelshelligkeit relativ zur Wolke (1 = ohne Filter)
      const dark = Math.max(0, Math.min(1, 1 - rel / (1 + SKY_PMAX)));
      const no = ctx.images.get('skyNo');
      const pol = ctx.images.get('skyPol');
      if (no && pol) {
        // Fotos: ohne Filter blass, mit Filter tiefblau; dazwischen überblenden
        g.save();
        softShadow(g, th.dark, 12, 3);
        roundRect(g, r.x, r.y, r.w, r.h, 10);
        g.fillStyle = th.bg;
        g.fill();
        g.restore();
        g.save();
        roundRect(g, r.x, r.y, r.w, r.h, 10);
        g.clip();
        drawCover(g, no, r.x, r.y, r.w, r.h, 0.5);
        const k = Math.max(0, Math.min(1, (1 - rel) / SKY_PMAX));
        if (k > 0.005) {
          g.globalAlpha = k;
          drawCover(g, pol, r.x, r.y, r.w, r.h, 0.5);
          g.globalAlpha = 1;
        }
        // heller als ohne Filter geht nicht: Schleier statt Farbe
        if (rel > 1.005) {
          g.fillStyle = `rgba(235,242,250,${Math.min(0.45, ((rel - 1) / SKY_PMAX) * 0.45)})`;
          g.fillRect(r.x, r.y, r.w, r.h);
        }
        g.restore();
        g.font = `700 12px ${th.font}`;
        const lw = g.measureText(label).width + 16;
        roundRect(g, r.x + 8, r.y + r.h - 30, lw, 22, 11);
        g.fillStyle = 'rgba(15,20,28,0.62)';
        g.fill();
        text(g, label, r.x + 16, r.y + r.h - 19, { font: `700 12px ${th.font}`, color: '#ffffff', align: 'left' });
        return;
      }
      g.save();
      roundRect(g, r.x, r.y, r.w, r.h, 6);
      g.clip();
      g.fillStyle = th.bg;
      g.fillRect(r.x, r.y, r.w, r.h);
      g.fillStyle = withAlpha(th.series[0]!, th.dark ? 0.95 - 0.75 * dark : 0.2 + 0.8 * dark);
      g.fillRect(r.x, r.y, r.w, r.h);
      // Wolke: unpolarisiert, bleibt gleich hell
      const cx = r.x + r.w * 0.38;
      const cy = r.y + r.h * 0.35;
      const s0 = Math.min(r.w, r.h) * 0.12;
      g.fillStyle = th.dark ? withAlpha(th.text, 0.85) : th.bg;
      for (const [dx, dy, k] of [
        [-1.2, 0.2, 0.8],
        [0, 0, 1.1],
        [1.2, 0.25, 0.85],
        [0.5, -0.5, 0.8],
      ] as const) {
        g.beginPath();
        g.arc(cx + dx * s0, cy + dy * s0, k * s0, 0, Math.PI * 2);
        g.fill();
      }
      // Hügel
      g.fillStyle = withAlpha(th.series[2]!, 0.75);
      g.beginPath();
      g.moveTo(r.x, r.y + r.h);
      g.lineTo(r.x, r.y + r.h * 0.78);
      g.quadraticCurveTo(r.x + r.w * 0.3, r.y + r.h * 0.6, r.x + r.w * 0.55, r.y + r.h * 0.78);
      g.quadraticCurveTo(r.x + r.w * 0.8, r.y + r.h * 0.9, r.x + r.w, r.y + r.h * 0.7);
      g.lineTo(r.x + r.w, r.y + r.h);
      g.fill();
      g.restore();
      g.strokeStyle = th.muted;
      g.lineWidth = 1;
      roundRect(g, r.x, r.y, r.w, r.h, 6);
      g.stroke();
      text(g, label, r.x + 8, r.y + r.h - 10, { font: `700 12px ${th.font}`, color: th.dark ? th.text : th.bg, align: 'left' });
    }

    function drawSky(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const wide = W >= 560;
      const scene: Rect = wide ? { x: 0, y: 0, w: W * 0.55, h: H } : { x: 0, y: 0, w: W, h: H * 0.5 };
      const P = skyPolarization(p.hs);
      // Skizze: Beobachter, Himmelskuppel, Sonne am Horizont links
      const ox = scene.x + scene.w / 2;
      const oy = scene.y + scene.h - 30;
      const R = Math.min(scene.w * 0.42, scene.h - 60);
      g.strokeStyle = th.muted;
      g.lineWidth = 1.5;
      g.beginPath();
      g.moveTo(scene.x + 10, oy);
      g.lineTo(scene.x + scene.w - 10, oy);
      g.stroke();
      g.beginPath();
      g.arc(ox, oy, R, Math.PI, 2 * Math.PI);
      g.strokeStyle = withAlpha(th.series[0]!, 0.5);
      g.stroke();
      // Band der stärksten Polarisation: 90° von der Sonne, hier durch den Zenit
      g.strokeStyle = withAlpha(th.series[3]!, 0.8);
      g.lineWidth = 8;
      g.beginPath();
      g.arc(ox, oy, R, -Math.PI / 2 - 0.12, -Math.PI / 2 + 0.12);
      g.stroke();
      text(g, ctx.t('hBand'), ox, oy - R - 14, { font: `600 11px ${th.font}`, color: th.series[3]! });
      // Sonne mit Schein
      const sx = ox - R;
      const glow = g.createRadialGradient(sx, oy, 4, sx, oy, 34);
      glow.addColorStop(0, 'rgba(255,214,90,0.6)');
      glow.addColorStop(1, 'rgba(255,214,90,0)');
      g.fillStyle = glow;
      g.beginPath();
      g.arc(sx, oy, 34, Math.PI, 2 * Math.PI);
      g.fill();
      g.fillStyle = th.series[3]!;
      g.beginPath();
      g.arc(sx, oy, 12, Math.PI, 2 * Math.PI);
      g.fill();
      text(g, ctx.t('hSun'), sx, oy + 14, { font: `600 11px ${th.font}`, color: th.muted });
      // Blickrichtung
      const a = Math.PI - p.hs * DEG;
      const vx = ox + Math.cos(a) * R * 0.92;
      const vy = oy - Math.sin(a) * R * 0.92;
      g.strokeStyle = th.text;
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(ox, oy);
      g.lineTo(vx, vy);
      g.stroke();
      g.beginPath();
      g.arc(vx, vy, 5, 0, Math.PI * 2);
      g.fillStyle = th.text;
      g.fill();
      // Winkel zur Sonne
      g.strokeStyle = th.muted;
      g.lineWidth = 1;
      g.beginPath();
      g.arc(ox, oy, 34, Math.PI, Math.PI + p.hs * DEG);
      g.stroke();
      text(g, `${fmt.num(p.hs, 0)}°`, ox - 48, oy - 30, { font: `700 12px ${th.font}`, color: th.text });
      g.fillStyle = th.text;
      g.beginPath();
      g.arc(ox, oy, 6, 0, Math.PI * 2);
      g.fill();
      text(g, `P ≈ ${fmt.num(P * 100, 0)} %`, scene.x + 14, scene.y + 18, { font: `800 15px ${th.font}`, color: th.series[0]!, align: 'left' });
      // Fotos
      const area: Rect = wide ? { x: W * 0.57, y: 12, w: W * 0.4, h: H - 24 } : { x: 10, y: H * 0.52, w: W - 20, h: H * 0.46 };
      const gap = 10;
      const r1: Rect = wide ? { x: area.x, y: area.y, w: area.w, h: (area.h - gap) / 2 } : { x: area.x, y: area.y, w: (area.w - gap) / 2, h: area.h };
      const r2: Rect = wide ? { x: area.x, y: area.y + r1.h + gap, w: area.w, h: r1.h } : { x: area.x + r1.w + gap, y: area.y, w: r1.w, h: area.h };
      skyPhoto(r1, 1, ctx.t('hNo'));
      if (p.hon) skyPhoto(r2, 2 * skyThroughFilter(P, p.hf), `${ctx.t('hWith')} (${fmt.num(p.hf, 0)}°)`);
      else skyPhoto(r2, 1, ctx.t('hNo'));
    }

    /* ---------- 3D-Kino ---------- */
    function drawCinema(): void {
      const g = surface.g;
      const th = ctx.theme;
      const W = surface.width;
      const H = surface.height;
      const wide = W >= 700;
      const scene: Rect = wide ? { x: 0, y: 0, w: W * 0.5, h: H } : { x: 0, y: 0, w: W, h: H * 0.5 };
      const colL = th.series[0]!;
      const colR = th.series[1]!;
      // Leinwand mit beiden Bildern
      // Breite Fläche: Brille rechts neben der Leinwand, sonst darunter
      const beside = scene.w >= 520;
      const sw = beside ? Math.min(scene.w * 0.56, 340) : Math.min(scene.w * 0.8, 340);
      let sh = Math.min(scene.h * 0.42, 170);
      const sx = beside ? scene.x + Math.max(14, (scene.w - sw - Math.min(220, scene.w - sw)) / 2) : scene.x + (scene.w - sw) / 2;
      g.font = `800 14px ${th.font}`;
      const msgLines = wrap(g, !p.kb ? ctx.t('kNoGlasses') : tr('kGhost', { p: fmt.num(cinemaEye(p.kt).ghost * 100, 0) }), scene.w - 28);
      const sy = scene.y + 24 + msgLines.length * 18 + 18;
      sh = Math.min(sh, (scene.y + scene.h - sy) * (beside ? 0.8 : 0.36));
      // Leinwand: silbrig, mit dunklem Rahmen
      g.save();
      softShadow(g, th.dark, 14, 4);
      roundRect(g, sx - 5, sy - 5, sw + 10, sh + 10, 6);
      g.fillStyle = '#23272e';
      g.fill();
      g.restore();
      const silver = g.createLinearGradient(sx, sy, sx, sy + sh);
      silver.addColorStop(0, th.dark ? '#d4d8de' : '#f5f6f8');
      silver.addColorStop(1, th.dark ? '#b7bcc4' : '#dfe2e7');
      g.fillStyle = silver;
      g.fillRect(sx, sy, sw, sh);
      text(g, ctx.t('kScreen'), sx + sw / 2, sy - 16, { font: `600 11px ${th.font}`, color: th.muted });
      const ball = (cx: number, cy: number, rad: number, col: string, alpha: number) => {
        if (alpha < 0.01) return;
        g.fillStyle = withAlpha(col, 0.85 * alpha);
        g.beginPath();
        g.arc(cx, cy, rad, 0, Math.PI * 2);
        g.fill();
      };
      const off = sw * 0.06;
      ball(sx + sw / 2 - off, sy + sh / 2, sh * 0.3, colL, 0.7);
      ball(sx + sw / 2 + off, sy + sh / 2, sh * 0.3, colR, 0.7);
      // Schwingungsrichtungen der beiden Bilder
      const dirArrow = (cx: number, cy: number, angDeg: number, col: string, len: number) => {
        const a = angDeg * DEG;
        g.strokeStyle = col;
        g.lineWidth = 2.5;
        g.beginPath();
        g.moveTo(cx - Math.cos(a) * len, cy + Math.sin(a) * len);
        g.lineTo(cx + Math.cos(a) * len, cy - Math.sin(a) * len);
        g.stroke();
      };
      dirArrow(sx + 26, sy + sh - 22, 45, colL, 14);
      dirArrow(sx + sw - 26, sy + sh - 22, 135, colR, 14);
      // Brille (gekippt)
      // Platz für die Brille auch bei 45° Neigung (Höhe dann etwa 2,4 Glasbreiten)
      const free = scene.x + scene.w - (sx + sw + 10);
      const space = scene.y + scene.h - (sy + sh + 10);
      const lw = beside ? Math.max(26, Math.min(56, (free - 40) / 2.9, sh / 1.4)) : Math.max(24, Math.min(60, sw * 0.22, (space - 6) / 2.3));
      const gx = beside ? sx + sw + 10 + (free - 34) / 2 : scene.x + scene.w / 2;
      const gy = beside ? sy + sh / 2 : sy + sh + 10 + space / 2;
      g.save();
      g.translate(gx, gy);
      g.rotate(-p.kt * DEG);
      if (p.kb) {
        g.save();
        softShadow(g, th.dark, 10, 3);
        cinemaGlasses(g, lw, true, th.dark ? '#6b7380' : '#1b1f25');
        g.restore();
        for (const [dx, ang, col] of [
          [-lw * 0.65, 45, colL],
          [lw * 0.65, 135, colR],
        ] as const) {
          g.save();
          g.translate(dx, 0);
          dirArrow(0, 0, ang, col, lw * 0.25);
          g.restore();
        }
      } else {
        g.save();
        g.globalAlpha = 0.35;
        g.setLineDash([5, 5]);
        cinemaGlasses(g, lw, false, th.dark ? '#6b7380' : '#1b1f25');
        g.restore();
      }
      g.restore();
      text(g, `${fmt.num(p.kt, 0)}°`, gx + lw * 1.75, gy, { font: `700 12px ${th.font}`, color: th.muted });
      // Was die Augen sehen
      const e = cinemaEye(p.kt);
      const area: Rect = wide ? { x: W * 0.52, y: 30, w: W * 0.45, h: H - 50 } : { x: 10, y: H * 0.53, w: W - 20, h: H * 0.44 };
      const gap = 10;
      const pw = (area.w - gap) / 2;
      (
        [
          [ctx.t('kLeft'), colL, colR, -1],
          [ctx.t('kRight'), colR, colL, 1],
        ] as const
      ).forEach(([lab, own, other, side], i) => {
        const r: Rect = { x: area.x + i * (pw + gap), y: area.y, w: pw, h: Math.min(area.h - 24, pw * 1.1) };
        g.strokeStyle = th.muted;
        g.lineWidth = 1;
        roundRect(g, r.x, r.y, r.w, r.h, 8);
        g.stroke();
        const cx = r.x + r.w / 2;
        const cy = r.y + r.h / 2;
        const rad = Math.min(r.w, r.h) * 0.25;
        const o = r.w * 0.08;
        const aOwn = p.kb ? e.own : 1;
        const aGhost = p.kb ? e.ghost : 1;
        ball(cx + side * -o * (p.kb ? 0 : 1), cy, rad, own, aOwn);
        ball(cx + side * o * (p.kb ? 2 : 1), cy, rad, other, aGhost);
        text(g, lab, cx, r.y + r.h + 14, { font: `700 12px ${th.font}`, color: th.text });
      });
      msgLines.forEach((ln, i) => text(g, ln, scene.x + 14, scene.y + 14 + i * 18, { font: `800 14px ${th.font}`, color: !p.kb || e.ghost > 0.05 ? th.series[1]! : th.series[2]!, align: 'left' }));
    }

    const canvasKey = () => ({ huygens: 'canvasHuy', welle: 'canvasW', spiegel: 'canvasS', lcd: 'canvasL', himmel: 'canvasH', kino: 'canvasK', ueben: 'canvasQ' })[p.mode as string] ?? 'canvasPol';

    return {
      update(changed, source) {
        if (source === 'init' || changed.has('mode') || changed.has('alpha') || changed.has('n')) t = t0();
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
        plot.setRangePadded([0, 180], [0, 0.55], { left: 40, right: 12, top: 22, bottom: 24 });
        plot.setAxes({ x: { label: ctx.t('thLast') }, y: { label: ctx.t('Irel') } });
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
        t += Math.min(dt, 0.05) * (p.mode === 'huygens' ? 0.8 : 1);
      },
      resetTime() {
        t = t0();
      },
      render() {
        surface.begin();
        if (p.mode === 'welle') return drawWave();
        if (p.mode === 'spiegel') {
          refPlot.resize();
          return drawMirror();
        }
        if (p.mode === 'lcd') return drawLcd();
        if (p.mode === 'himmel') return drawSky();
        if (p.mode === 'kino') return drawCinema();
        if (p.mode === 'ueben') return drawQuiz();
        if (p.mode === 'huygens') {
          drawHuygens({ x: 0, y: 0, w: surface.width, h: surface.height });
          return;
        }
        const sp = split(surface.width, surface.height);
        plot.resize();
        drawPol(sp.scene);
        drawChart();
      },
      destroy: () => surface.destroy(),
    };
  },
});
