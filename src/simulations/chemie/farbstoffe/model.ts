/**
 * Farbstoffe und Lichtabsorption: konjugierte Doppelbindungen und λmax,
 * Komplementärfarben, Farbe aus dem Absorptionsspektrum, Farbwechsel von
 * Indikatoren. Reine Rechenlogik; Wellenlängen sind gerundete Messwerte.
 */

type Loc = { de: string; en: string };
const L = (de: string, en: string): Loc => ({ de, en });

/* ---------- Licht und Farbe ---------- */

/** Farbe des Lichts einer Wellenlänge (Näherung für die Anzeige), 0–1 */
export function wavelengthRGB(l: number): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  if (l < 380 || l > 750) return [0, 0, 0];
  if (l < 440) [r, g, b] = [(440 - l) / 60, 0, 1];
  else if (l < 490) [r, g, b] = [0, (l - 440) / 50, 1];
  else if (l < 510) [r, g, b] = [0, 1, (510 - l) / 20];
  else if (l < 580) [r, g, b] = [(l - 510) / 70, 1, 0];
  else if (l < 645) [r, g, b] = [1, (645 - l) / 65, 0];
  else [r, g, b] = [1, 0, 0];
  const f = l < 420 ? 0.3 + (0.7 * (l - 380)) / 40 : l > 680 ? 0.3 + (0.7 * (750 - l)) / 70 : 1;
  return [r * f, g * f, b * f];
}

/** Absorptionsbande: Gauß-Kurve mit Maximum A bei λmax */
export interface Band {
  lmax: number;
  A: number;
  w: number;
}

export const absorbance = (bands: Band[], l: number): number => bands.reduce((s, b) => s + b.A * Math.exp(-0.5 * ((l - b.lmax) / b.w) ** 2), 0);

/**
 * Wahrgenommene Farbe einer Lösung im weißen Licht: Was nicht absorbiert wird,
 * kommt ans Auge. Ergebnis 0–255 je Kanal.
 */
export function perceivedColor(bands: Band[]): [number, number, number] {
  let r = 0;
  let g = 0;
  let b = 0;
  let wr = 0;
  let wg = 0;
  let wb = 0;
  for (let l = 380; l <= 750; l += 5) {
    const [cr, cg, cb] = wavelengthRGB(l);
    const T = 10 ** -absorbance(bands, l);
    r += cr * T;
    g += cg * T;
    b += cb * T;
    wr += cr;
    wg += cg;
    wb += cb;
  }
  return [Math.round((255 * r) / wr), Math.round((255 * g) / wg), Math.round((255 * b) / wb)];
}

export interface ColorRange {
  from: number;
  to: number;
  name: Loc;
  comp: Loc;
}

/** Spektralfarben und ihre Komplementärfarben (gerundete Bereiche) */
export const COLOR_RANGES: ColorRange[] = [
  { from: 380, to: 435, name: L('Violett', 'violet'), comp: L('Gelbgrün', 'yellow-green') },
  { from: 435, to: 480, name: L('Blau', 'blue'), comp: L('Gelb', 'yellow') },
  { from: 480, to: 490, name: L('Grünblau', 'green-blue'), comp: L('Orange', 'orange') },
  { from: 490, to: 500, name: L('Blaugrün', 'blue-green'), comp: L('Rot', 'red') },
  { from: 500, to: 560, name: L('Grün', 'green'), comp: L('Purpur', 'purple') },
  { from: 560, to: 580, name: L('Gelbgrün', 'yellow-green'), comp: L('Violett', 'violet') },
  { from: 580, to: 595, name: L('Gelb', 'yellow'), comp: L('Blau', 'blue') },
  { from: 595, to: 620, name: L('Orange', 'orange'), comp: L('Grünblau', 'green-blue') },
  { from: 620, to: 750, name: L('Rot', 'red'), comp: L('Blaugrün', 'blue-green') },
];

export function colorRange(l: number): ColorRange | null {
  return COLOR_RANGES.find((c) => l >= c.from && l < c.to) ?? (l >= 750 ? null : null);
}

/* ---------- Konjugation ---------- */

/** λmax von Polyenen H–(CH=CH)n–H in nm (gerundete Messwerte in Hexan; n = 11: β-Carotin-ähnlich) */
const POLYENE: [number, number][] = [
  [1, 165],
  [2, 217],
  [3, 258],
  [4, 290],
  [5, 334],
  [6, 364],
  [7, 390],
  [8, 410],
  [9, 425],
  [10, 440],
  [11, 450],
  [12, 460],
];

export const MAX_N = 12;

export function polyeneLambda(n: number): number {
  const k = Math.min(MAX_N, Math.max(1, Math.round(n)));
  return POLYENE[k - 1]![1];
}

/** Energie (eV) eines Photons der Wellenlänge λ in nm */
export const photonEV = (l: number): number => 1239.84 / l;

/**
 * Teilchen im Kasten (Elektronengas-Modell nach Kuhn): Energieniveaus
 * E_k ∝ k²/L² mit L ∝ (2n + 1). Liefert relative Niveaus für die Zeichnung.
 */
export function boxLevels(n: number): { levels: number[]; homo: number } {
  const len = 2 * n + 1;
  const levels: number[] = [];
  for (let k = 1; k <= n + 2; k++) levels.push((k * k) / (len * len));
  return { levels, homo: n - 1 };
}

/** Bandenbreite und Höhe für die Anzeige des Polyen-Spektrums */
export function polyeneBands(n: number): Band[] {
  const l = polyeneLambda(n);
  return [
    { lmax: l, A: 1.2, w: 22 + n * 1.5 },
    { lmax: l - 28, A: 0.45, w: 16 + n },
  ];
}

/* ---------- Farbstoffe und Indikatoren ---------- */

export interface Dye {
  id: string;
  name: Loc;
  bands: Band[];
  note: Loc;
  /** bekannte Farben: absorbiert und wahrgenommen (bei Farbstoffen mit mehreren Banden oder gemischter Farbe genauer als die Komplementärfarbe von λmax allein) */
  colors: { absorbs: Loc; sees: Loc };
}

export const DYES: Dye[] = [
  { id: 'carotin', name: L('β-Carotin (Karotte)', 'β-carotene (carrot)'), bands: [{ lmax: 452, A: 1.1, w: 26 }, { lmax: 480, A: 0.7, w: 16 }, { lmax: 425, A: 0.55, w: 15 }], note: L('11 konjugierte C=C-Doppelbindungen absorbieren Blau: orange.', '11 conjugated C=C double bonds absorb blue: orange.'), colors: { absorbs: L('Blau', 'blue'), sees: L('Orange', 'orange') } },
  { id: 'chlorophyll', name: L('Chlorophyll (Blatt)', 'chlorophyll (leaf)'), bands: [{ lmax: 430, A: 1.6, w: 18 }, { lmax: 662, A: 1.3, w: 16 }], note: L('Absorbiert Blau und Rot, Grün bleibt übrig.', 'Absorbs blue and red, green is left over.'), colors: { absorbs: L('Blau und Rot', 'blue and red'), sees: L('Grün', 'green') } },
  { id: 'indigo', name: L('Indigo (Jeans)', 'indigo (jeans)'), bands: [{ lmax: 605, A: 1.6, w: 38 }], note: L('Absorbiert Orange: blau.', 'Absorbs orange: blue.'), colors: { absorbs: L('Orange', 'orange'), sees: L('Blau', 'blue') } },
  { id: 'betanin', name: L('Betanin (Rote Bete)', 'betanin (beetroot)'), bands: [{ lmax: 538, A: 1.6, w: 34 }], note: L('Absorbiert Grün: purpurrot.', 'Absorbs green: purple-red.'), colors: { absorbs: L('Grün', 'green'), sees: L('Purpurrot', 'purple-red') } },
  { id: 'tartrazin', name: L('Tartrazin (E 102)', 'tartrazine (E 102)'), bands: [{ lmax: 427, A: 1.6, w: 38 }], note: L('Absorbiert Blau: gelb.', 'Absorbs blue: yellow.'), colors: { absorbs: L('Blau', 'blue'), sees: L('Gelb', 'yellow') } },
];

export const dyeById = (id: string): Dye => DYES.find((d) => d.id === id) ?? DYES[0]!;

export interface Indicator {
  id: string;
  name: Loc;
  pKs: number;
  acid: Band[];
  base: Band[];
  acidName: Loc;
  baseName: Loc;
  why: Loc;
}

export const INDICATORS: Indicator[] = [
  {
    id: 'mo',
    name: L('Methylorange', 'methyl orange'),
    pKs: 3.4,
    acid: [{ lmax: 507, A: 1.5, w: 40 }],
    base: [{ lmax: 464, A: 1.5, w: 42 }],
    acidName: L('rot', 'red'),
    baseName: L('gelb', 'yellow'),
    why: L('Die Protonierung an der Azogruppe verschiebt die π-Elektronen (chinoide Grenzstruktur): Das System ist stärker delokalisiert, λmax wandert von 464 nm nach 507 nm.', 'Protonation at the azo group shifts the π electrons (quinoid resonance structure): the system is more delocalised, λmax shifts from 464 nm to 507 nm.'),
  },
  {
    id: 'btb',
    name: L('Bromthymolblau', 'bromothymol blue'),
    pKs: 7.1,
    acid: [{ lmax: 432, A: 1.4, w: 38 }],
    base: [{ lmax: 617, A: 1.6, w: 40 }],
    acidName: L('gelb', 'yellow'),
    baseName: L('blau', 'blue'),
    why: L('Das Anion ist über das ganze Molekül konjugiert und absorbiert Orange; die Säureform absorbiert Blau.', 'The anion is conjugated over the whole molecule and absorbs orange; the acid form absorbs blue.'),
  },
  {
    id: 'pp',
    name: L('Phenolphthalein', 'phenolphthalein'),
    pKs: 9.4,
    acid: [{ lmax: 280, A: 1.5, w: 20 }],
    base: [{ lmax: 553, A: 1.6, w: 34 }],
    acidName: L('farblos', 'colourless'),
    baseName: L('pink', 'pink'),
    why: L('In der Säureform trennt ein sp³-C-Atom die drei Ringe – absorbiert nur UV. Im Dianion sind alle Ringe konjugiert: Grün wird absorbiert. Im Modell steht „Ind⁻“ vereinfacht für die farbige Basenform (hier das Dianion).', 'In the acid form an sp³ carbon separates the three rings – it only absorbs UV. In the dianion all rings are conjugated: green is absorbed. In the model “Ind⁻” stands simply for the coloured base form (here the dianion).'),
  },
];

export const indicatorById = (id: string): Indicator => INDICATORS.find((d) => d.id === id) ?? INDICATORS[0]!;

/** Anteil der Basenform beim pH-Wert (Henderson-Hasselbalch) */
export const baseFraction = (pKs: number, pH: number): number => 1 / (1 + 10 ** (pKs - pH));

export function indicatorBands(ind: Indicator, pH: number): Band[] {
  const f = baseFraction(ind.pKs, pH);
  return [...ind.acid.map((b) => ({ ...b, A: b.A * (1 - f) })), ...ind.base.map((b) => ({ ...b, A: b.A * f }))];
}

/* ---------- Aufgaben ---------- */

export type TaskKind = 'comp' | 'longer' | 'energy' | 'uv' | 'chloro' | 'ind' | 'frac' | 'carot' | 'photon' | 'auxo' | 'homo' | 'pp';
export const TASK_KINDS: TaskKind[] = ['comp', 'longer', 'uv', 'chloro', 'ind', 'energy', 'carot', 'frac', 'homo', 'photon', 'pp', 'auxo'];

export interface DyeTask {
  kind: TaskKind;
  level: 1 | 2;
  text: Loc;
  choices?: Loc[];
  answer: number;
  tol: number;
  solution: Loc;
}

const pick = <T>(r: () => number, a: readonly T[]): T => a[Math.floor(r() * a.length)]!;

function shuffled(r: () => number, right: Loc, wrong: Loc[]): { choices: Loc[]; answer: number } {
  const all = [right, ...wrong];
  for (let i = all.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [all[i], all[j]] = [all[j]!, all[i]!];
  }
  return { choices: all, answer: all.indexOf(right) + 1 };
}

/** Zahl für Lösungstexte, Minus als typografisches „−“ */
const de = (x: number, d: number) => x.toFixed(d).replace('.', ',').replace('-', '−');
const en = (x: number, d: number) => x.toFixed(d).replace('-', '−');

export function makeTask(kind: TaskKind, r: () => number): DyeTask {
  switch (kind) {
    case 'comp': {
      const c = pick(r, [COLOR_RANGES[1]!, COLOR_RANGES[4]!, COLOR_RANGES[7]!]);
      const others = COLOR_RANGES.filter((x) => x !== c && x.comp.de !== c.comp.de).slice(0, 2);
      const x = shuffled(r, c.comp, [c.name, others[0]!.comp]);
      return { kind, level: 1, text: L(`Ein Farbstoff absorbiert Licht der Farbe ${c.name.de} (${c.from}–${c.to} nm). Welche Farbe hat er?`, `A dye absorbs ${c.name.en} light (${c.from}–${c.to} nm). What colour is it?`), ...x, tol: 0, solution: L(`${c.comp.de}: Man sieht die Komplementärfarbe des absorbierten Lichts.`, `${c.comp.en}: you see the complementary colour of the absorbed light.`) };
    }
    case 'longer': {
      const x = shuffled(r, L('Das Absorptionsmaximum verschiebt sich zu größeren Wellenlängen.', 'The absorption maximum shifts to longer wavelengths.'), [L('Das Absorptionsmaximum verschiebt sich zu kleineren Wellenlängen.', 'The absorption maximum shifts to shorter wavelengths.'), L('Die Wellenlänge bleibt gleich, nur die Farbe wird kräftiger.', 'The wavelength stays the same, only the colour gets stronger.')]);
      return { kind, level: 1, text: L('Was passiert, wenn das konjugierte System eines Moleküls länger wird?', 'What happens when the conjugated system of a molecule gets longer?'), ...x, tol: 0, solution: L('Die π-Elektronen verteilen sich über einen größeren Bereich, der Abstand zwischen HOMO und LUMO wird kleiner. Energieärmeres, langwelligeres Licht genügt zur Anregung.', 'The π electrons spread over a larger region and the gap between HOMO and LUMO gets smaller. Lower-energy, longer-wavelength light is enough for excitation.') };
    }
    case 'uv': {
      const n = pick(r, [2, 3, 4]);
      const x = shuffled(r, L('farblos', 'colourless'), [L('gelb', 'yellow'), L('blau', 'blue')]);
      return { kind, level: 1, text: L(`Ein Polyen mit ${n} konjugierten Doppelbindungen hat λmax = ${polyeneLambda(n)} nm. Welche Farbe hat es?`, `A polyene with ${n} conjugated double bonds has λmax = ${polyeneLambda(n)} nm. What colour is it?`), ...x, tol: 0, solution: L('Farblos: Die Absorption liegt im UV unter 380 nm, sichtbares Licht geht ungehindert durch.', 'Colourless: the absorption lies in the UV below 380 nm, visible light passes through unhindered.') };
    }
    case 'chloro': {
      const x = shuffled(r, L('Blau und Rot', 'blue and red'), [L('Grün', 'green'), L('nur Gelb', 'only yellow')]);
      return { kind, level: 1, text: L('Blätter sind grün. Welches Licht absorbiert Chlorophyll vor allem?', 'Leaves are green. Which light does chlorophyll mainly absorb?'), ...x, tol: 0, solution: L('Blau (um 430 nm) und Rot (um 660 nm). Grün wird kaum absorbiert und ins Auge zurückgeworfen.', 'Blue (around 430 nm) and red (around 660 nm). Green is hardly absorbed and reaches the eye.') };
    }
    case 'ind': {
      const x = shuffled(r, L('Bromthymolblau', 'bromothymol blue'), [L('Methylorange', 'methyl orange'), L('Phenolphthalein', 'phenolphthalein')]);
      return { kind, level: 1, text: L('Welcher Indikator schlägt nahe pH 7 um?', 'Which indicator changes colour near pH 7?'), ...x, tol: 0, solution: L('Bromthymolblau (pKs ≈ 7,1): gelb unter pH 6, blau über pH 7,6.', 'Bromothymol blue (pKa ≈ 7.1): yellow below pH 6, blue above pH 7.6.') };
    }
    case 'energy': {
      const l = pick(r, [400, 500, 620]);
      const e = photonEV(l);
      return { kind, level: 2, text: L(`Berechne die Energie eines Photons mit λ = ${l} nm in eV (E = h·c/λ, h·c = 1240 eV·nm; zwei Nachkommastellen).`, `Calculate the energy of a photon with λ = ${l} nm in eV (E = h·c/λ, h·c = 1240 eV·nm; two decimal places).`), answer: Math.round(e * 100) / 100, tol: 0.011, solution: L(`E = 1240 eV·nm / ${l} nm = ${de(e, 2)} eV.`, `E = 1240 eV·nm / ${l} nm = ${en(e, 2)} eV.`) };
    }
    case 'carot': {
      return { kind, level: 1, text: L('Wie viele konjugierte C=C-Doppelbindungen hat β-Carotin?', 'How many conjugated C=C double bonds does β-carotene have?'), answer: 11, tol: 0, solution: L('11: Erst so ein langes konjugiertes System verschiebt λmax in den sichtbaren Bereich (Blau, ≈ 450 nm), Karotten sind orange.', '11: only such a long conjugated system shifts λmax into the visible range (blue, ≈ 450 nm); carrots are orange.') };
    }
    case 'frac': {
      const ind = pick(r, INDICATORS);
      const pH = ind.pKs + pick(r, [1, -1, 0]);
      const f = baseFraction(ind.pKs, pH) * 100;
      return { kind, level: 2, text: L(`${ind.name.de} hat pKs = ${de(ind.pKs, 1)}. Wie viel Prozent liegen bei pH ${de(pH, 1)} in der Basenform vor (auf ganze Zahlen)?`, `${ind.name.en} has pKa = ${en(ind.pKs, 1)}. What percentage is in the base form at pH ${en(pH, 1)} (to whole numbers)?`), answer: Math.round(f), tol: 1, solution: L(`Anteil = 1/(1 + 10^(pKs − pH)) = 1/(1 + 10^${de(ind.pKs - pH, 0)}) = ${de(f, 0)} %.`, `fraction = 1/(1 + 10^(pKa − pH)) = 1/(1 + 10^${en(ind.pKs - pH, 0)}) = ${en(f, 0)} %.`) };
    }
    case 'homo': {
      const x = shuffled(r, L('vom höchsten besetzten zum niedrigsten unbesetzten Orbital (HOMO → LUMO)', 'from the highest occupied to the lowest unoccupied orbital (HOMO → LUMO)'), [L('aus dem Atomkern heraus', 'out of the atomic nucleus'), L('von einem Molekül zum nächsten', 'from one molecule to the next')]);
      return { kind, level: 2, text: L('Wohin wird ein π-Elektron bei der Lichtabsorption angehoben?', 'Where is a π electron lifted to when light is absorbed?'), ...x, tol: 0, solution: L('HOMO → LUMO. Die Energiedifferenz entspricht genau der Photonenenergie h·c/λmax.', 'HOMO → LUMO. The energy difference equals the photon energy h·c/λmax.') };
    }
    case 'photon': {
      const x = shuffled(r, L('blaues Licht', 'blue light'), [L('rotes Licht', 'red light'), L('beide gleich', 'both the same')]);
      return { kind, level: 1, text: L('Welche Photonen haben mehr Energie?', 'Which photons have more energy?'), ...x, tol: 0, solution: L('Blaues Licht: kürzere Wellenlänge, größere Energie (E = h·c/λ). Rot um 650 nm hat etwa 1,9 eV, Blau um 450 nm etwa 2,8 eV.', 'Blue light: shorter wavelength, more energy (E = h·c/λ). Red around 650 nm has about 1.9 eV, blue around 450 nm about 2.8 eV.') };
    }
    case 'pp': {
      const x = shuffled(r, L('Das zentrale C-Atom wird sp²-hybridisiert, alle drei Ringe sind konjugiert.', 'The central carbon becomes sp² hybridised and all three rings are conjugated.'), [L('Es entstehen mehr Moleküle.', 'More molecules form.'), L('Das Molekül zerfällt in kleinere Teile.', 'The molecule breaks into smaller parts.')]);
      return { kind, level: 2, text: L('Warum wird Phenolphthalein in alkalischer Lösung pink?', 'Why does phenolphthalein turn pink in alkaline solution?'), ...x, tol: 0, solution: L('Im Dianion ist das zentrale C-Atom sp²-hybridisiert. Das konjugierte System reicht über alle Ringe, λmax wandert von UV nach 553 nm (Grün): pink.', 'In the dianion the central carbon is sp² hybridised. The conjugated system spans all rings, λmax moves from UV to 553 nm (green): pink.') };
    }
    case 'auxo': {
      const x = shuffled(r, L('Sie verlängern das konjugierte System mit freien Elektronenpaaren (z. B. –OH, –NH₂).', 'They extend the conjugated system with lone pairs (e.g. –OH, –NH₂).'), [L('Sie färben das Lösungsmittel.', 'They colour the solvent.'), L('Sie machen das Molekül kleiner.', 'They make the molecule smaller.')]);
      return { kind, level: 2, text: L('Was bewirken Auxochrome an einem Farbstoffmolekül?', 'What do auxochromes do on a dye molecule?'), ...x, tol: 0, solution: L('Elektronendonatoren wie –OH, –NH₂, –N(CH₃)₂ (und Akzeptoren wie –NO₂) beteiligen sich am π-System. Das verschiebt λmax zu größeren Wellenlängen und vertieft die Farbe.', 'Donors such as –OH, –NH₂, –N(CH₃)₂ (and acceptors such as –NO₂) take part in the π system. This shifts λmax to longer wavelengths and deepens the colour.') };
    }
  }
}

export function taskFor(qn: number): DyeTask {
  const n = Math.max(1, Math.round(qn));
  let seed = (n * 7919 + 76) % 2147483647;
  const r = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  return makeTask(TASK_KINDS[(n - 1) % TASK_KINDS.length]!, r);
}

export function checkTask(t: DyeTask, raw: string): boolean | null {
  const v = Number(raw.trim().replace('−', '-').replace(',', '.'));
  if (raw.trim() === '' || !Number.isFinite(v)) return null;
  return Math.abs(v - t.answer) <= t.tol + 1e-9;
}
