/**
 * Elektromagnetisches Spektrum: Bereiche, Frequenz und Photonenenergie,
 * Hertz’scher Dipol (λ/2-Antenne) sowie Amplituden- und Frequenzmodulation.
 */

export const C_LIGHT = 299_792_458;
export const PLANCK = 6.626_070_15e-34;
export const E_CHARGE = 1.602_176_634e-19;

export type RegionId = 'radio' | 'micro' | 'ir' | 'visible' | 'uv' | 'xray' | 'gamma';

/** Bereiche mit Wellenlängen-Grenzen in m (von, bis); die Grenzen sind fließend. */
export const REGIONS: readonly { id: RegionId; min: number; max: number }[] = [
  { id: 'gamma', min: 1e-15, max: 1e-11 },
  { id: 'xray', min: 1e-11, max: 1e-8 },
  { id: 'uv', min: 1e-8, max: 380e-9 },
  { id: 'visible', min: 380e-9, max: 780e-9 },
  { id: 'ir', min: 780e-9, max: 1e-3 },
  { id: 'micro', min: 1e-3, max: 1 },
  { id: 'radio', min: 1, max: 1e5 },
];

/** Bereich, zu dem die Wellenlänge λ (m) gehört. */
export function regionOf(lambda: number): RegionId {
  for (const r of REGIONS) if (lambda >= r.min && lambda < r.max) return r.id;
  return lambda < 1e-15 ? 'gamma' : 'radio';
}

/** Frequenz f = c / λ in Hz. */
export function frequencyOf(lambda: number): number {
  return C_LIGHT / lambda;
}

/** Photonenenergie E = h · f in eV. */
export function photonEnergyEv(lambda: number): number {
  return (PLANCK * frequencyOf(lambda)) / E_CHARGE;
}

/**
 * Die Ionisationsgrenze ist kein scharfer Wert, sondern hängt vom Stoff ab (Richtwert:
 * etwa 8 bis 12 eV, im fernen UV-C). Zur Einteilung dient die Mitte, etwa 10 eV.
 */
export const ION_EV = 10;
export const ION_RANGE_EV: readonly [number, number] = [8, 12];

/** Ionisierend ab etwa 10 eV (fernes UV): genug Energie, um Elektronen aus Atomen zu lösen. */
export function isIonizing(lambda: number): boolean {
  return photonEnergyEv(lambda) >= ION_EV;
}

/** Wellenlänge (m) eines Photons mit der Energie E (eV): λ = h · c / (E · e). */
export function lambdaOfEv(eV: number): number {
  return (PLANCK * C_LIGHT) / (eV * E_CHARGE);
}

/** Wellenlänge λ = c / f in m. */
export function wavelengthOf(f: number): number {
  return C_LIGHT / f;
}

/** Länge eines Hertz’schen Dipols in Grundschwingung: l = λ / 2. */
export function dipoleLength(f: number): number {
  return wavelengthOf(f) / 2;
}

/** Amplitudenmodulation: (1 + m · sin(ω_s t)) · sin(ω_t t). */
export function am(t: number, fc: number, fs: number, m: number): number {
  return (1 + m * Math.sin(2 * Math.PI * fs * t)) * Math.sin(2 * Math.PI * fc * t);
}

/** Frequenzmodulation mit Hub Δf: sin(2π fc t − (Δf/fs) · cos(2π fs t)). */
export function fm(t: number, fc: number, fs: number, df: number): number {
  return Math.sin(2 * Math.PI * fc * t - (df / fs) * Math.cos(2 * Math.PI * fs * t));
}

/** Momentane Frequenz der FM-Schwingung. */
export function fmInstantFrequency(t: number, fc: number, fs: number, df: number): number {
  return fc + df * Math.sin(2 * Math.PI * fs * t);
}

/** Spektralfarbe (sRGB, 0–255) für eine Wellenlänge in nm (380–780). */
export function wavelengthToRgb(l: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 440) {
    r = -(l - 440) / 60;
    b = 1;
  } else if (l < 490) {
    g = (l - 440) / 50;
    b = 1;
  } else if (l < 510) {
    g = 1;
    b = -(l - 510) / 20;
  } else if (l < 580) {
    r = (l - 510) / 70;
    g = 1;
  } else if (l < 645) {
    r = 1;
    g = -(l - 645) / 65;
  } else r = 1;
  let k = 1;
  if (l < 420) k = 0.3 + (0.7 * (l - 380)) / 40;
  else if (l > 700) k = 0.3 + (0.7 * (780 - l)) / 80;
  const c = (v: number) => Math.round(255 * Math.pow(Math.max(0, Math.min(1, v * k)), 0.8));
  return [c(r), c(g), c(b)];
}

/* ------------------------------------------------------------------ */
/* Alltag: Geräte im Spektrum                                          */
/* ------------------------------------------------------------------ */

export type Loc = { de: string; en: string };
export type GadgetId = 'mittelwelle' | 'ukw' | 'handy' | 'gps' | 'wlan' | 'mikro' | 'fernbed' | 'lampe' | 'uvlampe' | 'roentgen';

export interface Gadget {
  id: GadgetId;
  /** Frequenz in Hz */
  f: number;
  name: Loc;
  fact: Loc;
}

export const GADGETS: Record<GadgetId, Gadget> = {
  mittelwelle: {
    id: 'mittelwelle',
    f: 1e6,
    name: { de: 'Mittelwellen-Radio', en: 'medium-wave radio' },
    fact: {
      de: 'Die Wellen sind 300 m lang. Nachts wirft die hohe Atmosphäre (Ionosphäre) sie zurück, dann reichen sie weit über den Horizont.',
      en: 'The waves are 300 m long. At night the upper atmosphere (ionosphere) reflects them, so they reach far beyond the horizon.',
    },
  },
  ukw: {
    id: 'ukw',
    f: 100e6,
    name: { de: 'UKW-Radio', en: 'FM radio' },
    fact: { de: 'Eine Stabantenne ist am besten etwa ein Viertel der Wellenlänge lang: rund 75 cm.', en: 'A rod antenna works best at about a quarter of the wavelength: around 75 cm.' },
  },
  handy: {
    id: 'handy',
    f: 1.8e9,
    name: { de: 'Handy (LTE)', en: 'mobile phone (LTE)' },
    fact: { de: 'Die Antenne steckt als wenige Zentimeter langer Leiterstreifen im Gehäuse.', en: 'The antenna is a conductor strip a few centimetres long inside the case.' },
  },
  gps: {
    id: 'gps',
    f: 1.57542e9,
    name: { de: 'GPS-Satellit', en: 'GPS satellite' },
    fact: {
      de: 'Das Signal braucht vom Satelliten etwa 0,07 s – aus den Laufzeiten berechnet das Handy seinen Ort.',
      en: 'The signal takes about 0.07 s from the satellite – the phone works out its position from the travel times.',
    },
  },
  wlan: {
    id: 'wlan',
    f: 2.4e9,
    name: { de: 'WLAN (2,4 GHz)', en: 'Wi-Fi (2.4 GHz)' },
    fact: {
      de: 'Fast dieselbe Frequenz wie die Mikrowelle – deshalb stört eine laufende Mikrowelle manchmal das WLAN.',
      en: 'Almost the same frequency as a microwave oven – that is why a running microwave sometimes disturbs Wi-Fi.',
    },
  },
  mikro: {
    id: 'mikro',
    f: 2.45e9,
    name: { de: 'Mikrowellenherd', en: 'microwave oven' },
    fact: {
      de: 'Das wechselnde E-Feld dreht Wassermoleküle hin und her, ihre Reibung heizt das Essen. Die Wellen dringen nur wenige Zentimeter ein; das ist keine Resonanz des Wassers. Die Löcher im Türgitter sind viel kleiner als 12 cm.',
      en: 'The alternating E-field turns water molecules to and fro and their friction heats the food. The waves penetrate only a few centimetres; this is not a resonance of water. The holes in the door mesh are much smaller than 12 cm.',
    },
  },
  fernbed: {
    id: 'fernbed',
    f: C_LIGHT / 940e-9,
    name: { de: 'Fernbedienung (Infrarot)', en: 'remote control (infrared)' },
    fact: { de: 'Unsichtbar fürs Auge, aber eine Handykamera zeigt das Blinken der Leuchtdiode.', en: 'Invisible to the eye, but a phone camera shows the LED flashing.' },
  },
  lampe: {
    id: 'lampe',
    f: C_LIGHT / 550e-9,
    name: { de: 'Licht (grün)', en: 'light (green)' },
    fact: {
      de: 'Unser Auge ist bei etwa 550 nm am empfindlichsten – ganz in der Nähe strahlt auch die Sonne am stärksten.',
      en: 'Our eyes are most sensitive at about 550 nm – close to where the Sun shines most strongly.',
    },
  },
  uvlampe: {
    id: 'uvlampe',
    f: C_LIGHT / 365e-9,
    name: { de: 'UV-Lampe (Geldscheinprüfer)', en: 'UV lamp (banknote checker)' },
    fact: {
      de: 'UV-Licht bringt die Sicherheitsfasern im Geldschein zum Leuchten. Sonnen-UV kann die Haut schädigen.',
      en: 'UV light makes the security fibres in banknotes glow. UV from the Sun can damage skin.',
    },
  },
  roentgen: {
    id: 'roentgen',
    f: C_LIGHT / 0.05e-9,
    name: { de: 'Röntgen beim Arzt', en: 'X-ray at the doctor’s' },
    fact: {
      de: 'Die Photonen haben so viel Energie, dass sie Gewebe durchdringen und Atome ionisieren – deshalb die Bleischürze.',
      en: 'The photons have so much energy that they pass through tissue and ionise atoms – hence the lead apron.',
    },
  },
};

/* ------------------------------------------------------------------ */
/* Laufzeit von Signalen                                               */
/* ------------------------------------------------------------------ */

export type TargetId = 'raum' | 'gps' | 'geo' | 'mond' | 'sonne' | 'mars';

export const TARGETS: Record<TargetId, { d: number; name: Loc }> = {
  raum: { d: 10, name: { de: 'WLAN-Router im Raum (10 m)', en: 'Wi-Fi router in the room (10 m)' } },
  gps: { d: 20_200e3, name: { de: 'GPS-Satellit (20 200 km)', en: 'GPS satellite (20 200 km)' } },
  geo: { d: 35_786e3, name: { de: 'Fernsehsatellit (35 786 km)', en: 'TV satellite (35 786 km)' } },
  mond: { d: 384_400e3, name: { de: 'Mond (384 400 km)', en: 'Moon (384 400 km)' } },
  sonne: { d: 149.6e9, name: { de: 'Sonne (149,6 Mio. km)', en: 'Sun (149.6 million km)' } },
  mars: { d: 225e9, name: { de: 'Mars (im Mittel 225 Mio. km)', en: 'Mars (225 million km on average)' } },
};

/** Laufzeit t = s / c in s. */
export function travelTime(d: number): number {
  return d / C_LIGHT;
}

/* ------------------------------------------------------------------ */
/* Antennen, Modulation, Laufzeit                                      */
/* ------------------------------------------------------------------ */

/** Verkürzungsfaktor eines dünnen Drahtdipols gegenüber λ/2 (Richtwert). */
export const SHORTENING = 0.95;

/** Praktische Länge eines Halbwellendipols (etwas kürzer als λ/2). */
export function realDipoleLength(f: number): number {
  return SHORTENING * dipoleLength(f);
}

/** Länge einer Stabantenne über leitender Fläche: λ/4. */
export function monopoleLength(f: number): number {
  return wavelengthOf(f) / 4;
}

/** Bandbreite bei AM: zwei Seitenbänder im Abstand der Tonfrequenz. */
export function amBandwidth(fs: number): number {
  return 2 * fs;
}

/** Bandbreite bei FM nach der Carson-Faustformel. */
export function fmBandwidth(fs: number, df: number): number {
  return 2 * (df + fs);
}

/** Reproduzierbares „Rauschen“ zwischen −1 und 1 für die Störung der Empfangsbilder. */
export function noise(i: number): number {
  const x = Math.sin((i + 1) * 12.9898) * 43758.5453;
  return 2 * (x - Math.floor(x)) - 1;
}

/** Strecke, die ein Signal in der Zeit t (s) zurücklegt. */
export function distanceOf(t: number): number {
  return C_LIGHT * t;
}

/** Kleinste und größte Entfernung Erde–Mars in m (Richtwerte). */
export const MARS_RANGE: readonly [number, number] = [54.6e9, 401e9];

export { checkTask, makeTask, numText, type SpecTask, type TaskKind } from './tasks';
