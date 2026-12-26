/** Zwölf Aufgabenarten auf zwei Niveaus, aus der Aufgabennummer reproduzierbar erzeugt. */
import { formatNumber, seededRandom } from '../../../sim-core';
import { cyclotron, cyclotronMaxEnergy, deflection, E, fadenRadius, hallVoltage, ME, MP, specificCharge, spectrometerRadius, speedAfter, wienSpeed, type SampleId, SAMPLES } from './model';
import type { ImageKey } from './tiles';

export type Loc = { de: string; en: string };
export type TaskKind = 'speed' | 'deflect' | 'direction' | 'radius' | 'millikan' | 'charge' | 'force' | 'cycl' | 'circle' | 'em' | 'hall' | 'wien';

/** Reihenfolge der Aufgabenarten: abwechselnd Grundniveau und erhöhtes Niveau. */
export const KINDS: readonly TaskKind[] = ['speed', 'deflect', 'direction', 'radius', 'millikan', 'charge', 'force', 'cycl', 'circle', 'em', 'hall', 'wien'];

export interface FieldTask {
  kind: TaskKind;
  level: 'basic' | 'advanced';
  text: Loc;
  /** Zahl in `unit` bzw. Nummer der richtigen Antwort (ab 1). */
  answer: number;
  /** zulässige relative Abweichung (0 = genau) */
  tol: number;
  unit: string;
  choices: Loc[] | null;
  solution: Loc;
  photos: ImageKey[];
}

type Body = Omit<FieldTask, 'kind' | 'level'>;
type Rand = () => number;
type Lang = 'de' | 'en';

const pick = <T>(xs: readonly T[], r: Rand): T => xs[Math.floor(r() * xs.length)]!;
const txt = (de: string, en: string): Loc => ({ de, en });
const both = (f: (l: Lang) => string): Loc => ({ de: f('de'), en: f('en') });

/** Zahl mit Dezimalkomma (de) bzw. Punkt (en). */
export function numText(x: number, lang: Lang, d = 2): string {
  const s = String(Math.round(x * 10 ** d) / 10 ** d);
  return lang === 'de' ? s.replace('.', ',') : s;
}
const n = (x: number, l: Lang) => formatNumber(x, l, { decimals: 4 });
/** Ergebnis mit drei gültigen Ziffern. */
export const show = (x: number, l: Lang): string => formatNumber(x, l, { decimals: x === 0 ? 0 : Math.max(0, 2 - Math.floor(Math.log10(Math.abs(x)))) });

function shuffle<T>(list: readonly T[], r: Rand): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const number = (answer: number, unit: string, text: Loc, solution: Loc, photos: ImageKey[], tol = 0.02): Body => ({ answer, unit, text, solution, photos, tol, choices: null });

interface Concept {
  q: Loc;
  right: Loc;
  wrong: Loc[];
  why: Loc;
  photos: ImageKey[];
}

function concept(c: Concept, r: Rand): Body {
  const options = shuffle([c.right, ...c.wrong], r);
  return { text: c.q, choices: options, answer: options.indexOf(c.right) + 1, tol: 0, unit: '', solution: c.why, photos: c.photos };
}

const UP = txt('nach oben', 'upwards');
const DOWN = txt('nach unten', 'downwards');
const NONE = txt('gar nicht', 'not at all');

/** Richtungsfragen für beide Feldarten und alle Vorzeichen (kein Bild der Ablenkröhre: Ihr Strahl verriete die Richtung). */
export const DIRECTIONS: readonly Concept[] = [
  {
    q: txt('Ein Elektron fliegt nach rechts zwischen zwei Platten; die obere ist positiv. Wohin wird es abgelenkt?', 'An electron flies to the right between two plates; the top one is positive. Which way is it deflected?'),
    right: UP,
    wrong: [DOWN, NONE],
    why: txt('Elektronen sind negativ und werden zur positiven Platte gezogen, also gegen die Feldrichtung.', 'Electrons are negative and are pulled towards the positive plate, against the field direction.'),
    photos: ['strahlrohr', 'netzgeraet'],
  },
  {
    q: txt('Ein Proton fliegt nach rechts zwischen zwei Platten; die obere ist positiv. Wohin wird es abgelenkt?', 'A proton flies to the right between two plates; the top one is positive. Which way is it deflected?'),
    right: DOWN,
    wrong: [UP, NONE],
    why: txt('Protonen sind positiv: Die Kraft zeigt in Feldrichtung, von der positiven zur negativen Platte.', 'Protons are positive: the force points along the field, from the positive to the negative plate.'),
    photos: ['strahlrohr', 'netzgeraet'],
  },
  {
    q: txt('Ein Neutron fliegt zwischen zwei geladenen Platten hindurch. Wohin wird es abgelenkt?', 'A neutron flies between two charged plates. Which way is it deflected?'),
    right: NONE,
    wrong: [UP, DOWN],
    why: txt('Neutronen sind ungeladen; auf sie wirken weder das elektrische noch die Lorentzkraft.', 'Neutrons have no charge; neither the electric field nor the Lorentz force acts on them.'),
    photos: ['strahlrohr', 'netzgeraet'],
  },
  {
    q: txt('Ein Proton fliegt nach rechts; das Magnetfeld zeigt in die Zeichenebene hinein. Wohin zeigt die Lorentzkraft zuerst?', 'A proton flies to the right; the magnetic field points into the page. Which way does the Lorentz force point at first?'),
    right: UP,
    wrong: [DOWN, NONE],
    why: txt('Drei-Finger-Regel der rechten Hand: Geschwindigkeit nach rechts, Feld nach hinten, Kraft nach oben.', 'Right-hand rule: velocity to the right, field away from you, force upwards.'),
    photos: ['kupferspule', 'fadenrohr'],
  },
  {
    q: txt('Ein Elektron fliegt nach rechts; das Magnetfeld zeigt in die Zeichenebene hinein. Wohin zeigt die Lorentzkraft zuerst?', 'An electron flies to the right; the magnetic field points into the page. Which way does the Lorentz force point at first?'),
    right: DOWN,
    wrong: [UP, NONE],
    why: txt('Für negative Ladungen kehrt sich die Richtung um: Beim Proton zeigte sie nach oben, beim Elektron nach unten (linke Hand).', 'For negative charges the direction is reversed: upwards for a proton, downwards for an electron (left hand).'),
    photos: ['kupferspule', 'fadenrohr'],
  },
];

/** Fragen zu Kreisbahnen und Fehlvorstellungen. */
export const CIRCLES: readonly Concept[] = [
  {
    q: txt('Im Fadenstrahlrohr wird die Beschleunigungsspannung erhöht. Wie ändert sich der Kreisradius?', 'In the fine-beam tube the accelerating voltage is increased. How does the radius of the circle change?'),
    right: txt('er wird größer', 'it gets larger'),
    wrong: [txt('er wird kleiner', 'it gets smaller'), txt('er bleibt gleich', 'it stays the same')],
    why: txt('r = m·v / (e·B): Mehr Spannung macht die Elektronen schneller, der Kreis wird größer.', 'r = m·v / (e·B): a higher voltage makes the electrons faster, so the circle gets larger.'),
    photos: ['fadenrohr', 'kupferspule'],
  },
  {
    q: txt('Im Fadenstrahlrohr wird der Spulenstrom, also B, erhöht. Wie ändert sich der Kreisradius?', 'In the fine-beam tube the coil current, and so B, is increased. How does the radius of the circle change?'),
    right: txt('er wird kleiner', 'it gets smaller'),
    wrong: [txt('er wird größer', 'it gets larger'), txt('er bleibt gleich', 'it stays the same')],
    why: txt('r = m·v / (e·B): Ein stärkeres Feld zwingt die Elektronen auf einen kleineren Kreis.', 'r = m·v / (e·B): a stronger field forces the electrons onto a smaller circle.'),
    photos: ['fadenrohr', 'kupferspule'],
  },
  {
    q: txt('Ein geladenes Teilchen fliegt nur im Magnetfeld (senkrecht zum Feld). Was passiert mit seiner Geschwindigkeit?', 'A charged particle moves in a magnetic field only (perpendicular to it). What happens to its speed?'),
    right: txt('der Betrag bleibt gleich, nur die Richtung ändert sich', 'the speed stays the same, only the direction changes'),
    wrong: [txt('das Teilchen wird immer schneller', 'the particle keeps speeding up'), txt('das Teilchen wird immer langsamer', 'the particle keeps slowing down')],
    why: txt('Die Lorentzkraft steht immer senkrecht zur Bewegung und verrichtet keine Arbeit. Im Zyklotron beschleunigt nur das elektrische Feld im Spalt.', 'The Lorentz force is always perpendicular to the motion and does no work. In a cyclotron only the electric field in the gap accelerates.'),
    photos: ['zyklotron', 'kupferspule'],
  },
  {
    q: txt('Im Zyklotron wird das Proton immer schneller. Wie ändert sich die Zeit für eine halbe Runde?', 'In a cyclotron the proton gets faster and faster. How does the time for half a turn change?'),
    right: txt('sie bleibt gleich', 'it stays the same'),
    wrong: [txt('sie wird länger, weil der Weg länger wird', 'it gets longer because the path gets longer'), txt('sie wird kürzer, weil das Proton schneller ist', 'it gets shorter because the proton is faster')],
    why: txt('Weg π·r und r = m·v / (e·B) ergeben t = π·m / (e·B). Die Geschwindigkeit kürzt sich heraus (nichtrelativistisch).', 'The path π·r with r = m·v / (e·B) gives t = π·m / (e·B). The speed cancels (non-relativistic).'),
    photos: ['zyklotron', 'pet'],
  },
  {
    q: txt('Elektron und Proton durchlaufen die gleiche Spannung U_B und dann dieselben Platten mit U_y. Welche Aussage zur Ablenkung stimmt?', 'An electron and a proton are accelerated through the same U_B and then pass the same plates at U_y. Which statement about the deflection is right?'),
    right: txt('gleich weit, aber in entgegengesetzte Richtungen', 'by the same amount, but in opposite directions'),
    wrong: [txt('das Proton wird viel schwächer abgelenkt, weil es schwerer ist', 'the proton is deflected much less because it is heavier'), txt('das Proton wird viel stärker abgelenkt, weil es langsamer ist', 'the proton is deflected much more because it is slower')],
    why: txt('y = U_y · l² / (4 · d · U_B): Masse und Betrag der Ladung kürzen sich. Nur das Vorzeichen bestimmt die Richtung.', 'y = U_y · l² / (4 · d · U_B): mass and magnitude of the charge cancel. Only the sign sets the direction.'),
    photos: ['ablenkroehre', 'roehrentv'],
  },
];

export const HALLS: readonly Concept[] = [
  {
    q: txt('Wo ist die Hall-Spannung bei gleichem Strom, gleichem Feld und gleicher Dicke größer?', 'Where is the Hall voltage larger for the same current, field and thickness?'),
    right: txt('im Halbleiterplättchen', 'in the semiconductor plate'),
    wrong: [txt('im Kupferplättchen', 'in the copper plate'), txt('in beiden gleich', 'the same in both')],
    why: txt('U_H = I·B / (n·e·d): Im Halbleiter gibt es viel weniger Ladungsträger, sie driften schneller und die Lorentzkraft ist größer.', 'U_H = I·B / (n·e·d): a semiconductor has far fewer carriers, they drift faster and the Lorentz force is larger.'),
    photos: ['wafer', 'kupfer', 'teslameter'],
  },
  {
    q: txt('Ein Plättchen mit Strom nach rechts liegt in einem Feld, das in die Ebene zeigt. Oben misst man eine positive Spannung gegen unten. Welche Ladungen tragen den Strom?', 'A plate carries a current to the right in a field pointing into the page. The top is positive compared with the bottom. Which charges carry the current?'),
    right: txt('positive Träger (Löcher)', 'positive carriers (holes)'),
    wrong: [txt('Elektronen', 'electrons'), txt('Neutronen', 'neutrons')],
    why: txt('Beide Sorten werden hier nach oben gedrückt, Löcher laden die Oberseite positiv, Elektronen negativ. So verrät der Hall-Effekt das Vorzeichen.', 'Both kinds are pushed upwards here; holes make the top positive, electrons negative. That is how the Hall effect reveals the sign.'),
    photos: ['wafer', 'teslameter'],
  },
  {
    q: txt('Eine Hall-Sonde zeigt an, wie stark ein Magnetfeld ist. Was passiert mit der Hall-Spannung, wenn B doppelt so groß ist (gleicher Strom)?', 'A Hall probe measures a magnetic field. What happens to the Hall voltage if B is twice as large (same current)?'),
    right: txt('sie verdoppelt sich', 'it doubles'),
    wrong: [txt('sie vervierfacht sich', 'it quadruples'), txt('sie bleibt gleich', 'it stays the same')],
    why: txt('U_H = I·B / (n·e·d) ist proportional zu B. Darum eignet sich der Hall-Effekt zum Messen von Feldern.', 'U_H = I·B / (n·e·d) is proportional to B. That is why the Hall effect is used to measure fields.'),
    photos: ['teslameter', 'drehzahl'],
  },
];

const PROBE_PHOTO: Record<SampleId, ImageKey> = { kohlenstoff: 'graphit', chlor: 'chlor', neon: 'neon', uran: 'uran' };

const BUILD: Record<TaskKind, (r: Rand, round: number) => Body> = {
  speed(r) {
    const U = pick([100, 250, 500, 1000, 2000, 4000], r);
    const v = speedAfter(U) / 1e6;
    return number(
      v,
      '10⁶ m/s',
      both((l) => (l === 'de' ? `Ein Elektron wird aus der Ruhe mit U = ${U} V beschleunigt. Wie schnell ist es danach, in 10⁶ m/s? (m_e = ${n(9.11, l)} · 10⁻³¹ kg)` : `An electron is accelerated from rest through U = ${U} V. How fast is it then, in 10⁶ m/s? (m_e = 9.11 · 10⁻³¹ kg)`)),
      both((l) => `v = √(2 · e · U / m) ≈ ${show(v, l)} · 10⁶ m/s.`),
      ['strahlrohr', 'netzgeraet'],
    );
  },
  deflect(r) {
    const Ub = pick([500, 1000, 1500, 2000], r);
    const Uy = pick([50, 100, 150, 200], r);
    const l = 0.05;
    const d = 0.02;
    const y = deflection(Uy, d, l, speedAfter(Ub)).yEnd * 1000;
    return number(
      y,
      'mm',
      both((lg) =>
        lg === 'de'
          ? `Elektronen werden mit U_B = ${Ub} V beschleunigt und fliegen durch 5 cm lange Platten im Abstand 2 cm mit U_y = ${Uy} V. Wie weit sind sie am Plattenende abgelenkt (in mm)?`
          : `Electrons are accelerated through U_B = ${Ub} V and fly through 5 cm long plates, 2 cm apart, at U_y = ${Uy} V. How far are they deflected at the end of the plates (in mm)?`,
      ),
      both((lg) => `y = U_y · l² / (4 · d · U_B) = ${n(Uy, lg)} · (${n(0.05, lg)} m)² / (4 · ${n(0.02, lg)} m · ${n(Ub, lg)} V) ≈ ${show(y, lg)} mm.`),
      ['ablenkroehre', 'roehrentv'],
    );
  },
  direction: (r, round) => concept(DIRECTIONS[(round + 0) % DIRECTIONS.length]!, r),
  radius(r) {
    const B = pick([0.25, 0.5, 1, 2], r);
    const v6 = pick([1, 2, 4, 5], r);
    const rcm = ((MP * v6 * 1e6) / (E * B)) * 100;
    return number(
      rcm,
      'cm',
      both((l) =>
        l === 'de'
          ? `Ein Proton (m = ${n(1.67, l)} · 10⁻²⁷ kg) fliegt mit ${v6} · 10⁶ m/s senkrecht in ein Magnetfeld mit B = ${n(B, l)} T. Wie groß ist der Bahnradius (in cm)?`
          : `A proton (m = 1.67 · 10⁻²⁷ kg) enters a magnetic field with B = ${n(B, l)} T perpendicularly at ${v6} · 10⁶ m/s. What is the radius of its path (in cm)?`,
      ),
      both((l) => `r = m · v / (e · B) ≈ ${show(rcm, l)} cm.`),
      ['zyklotron', 'kupferspule'],
      0.03,
    );
  },
  millikan(r) {
    const k = pick([2, 3, 4, 5, 6], r);
    const q = k * 1.6;
    return {
      text: both((l) => (l === 'de' ? `Im Millikan-Versuch misst man für ein Tröpfchen die Ladung q = ${numText(q, l, 1)} · 10⁻¹⁹ C. Wie viele Elementarladungen trägt es? (e ≈ 1,6 · 10⁻¹⁹ C)` : `In the Millikan experiment a droplet has the charge q = ${numText(q, l, 1)} · 10⁻¹⁹ C. How many elementary charges does it carry? (e ≈ 1.6 · 10⁻¹⁹ C)`)),
      answer: k,
      tol: 0,
      unit: '',
      choices: null,
      solution: both((l) => (l === 'de' ? `${numText(q, l, 1)} : 1,6 = ${k}. Ladung tritt nur in ganzen Vielfachen von e auf.` : `${numText(q, l, 1)} / 1.6 = ${k}. Charge only occurs in whole multiples of e.`)),
      photos: ['millikan', 'zerstaeuber'],
    };
  },
  charge(r) {
    const k = pick([2, 3, 4, 5], r);
    const m = pick([1.5, 1.9, 2.4, 3.2], r); // 10⁻¹⁵ kg
    const d = 0.005;
    const U = Math.round((m * 1e-15 * 9.81 * d) / (k * E));
    const q = (m * 1e-15 * 9.81 * d) / U / 1e-19;
    return number(
      q,
      '10⁻¹⁹ C',
      both((l) =>
        l === 'de'
          ? `Ein Öltröpfchen mit m = ${n(m, l)} · 10⁻¹⁵ kg schwebt bei U = ${U} V zwischen Platten im Abstand 5 mm. Wie groß ist seine Ladung (in 10⁻¹⁹ C)? (g = ${n(9.81, l)} m/s²)`
          : `An oil droplet with m = ${n(m, l)} · 10⁻¹⁵ kg hovers at U = ${U} V between plates 5 mm apart. What is its charge (in 10⁻¹⁹ C)? (g = 9.81 m/s²)`,
      ),
      both((l) => `q · U / d = m · g ⇒ q = m · g · d / U ≈ ${show(q, l)} · 10⁻¹⁹ C (≈ ${k} e).`),
      ['zerstaeuber', 'millikan', 'netzgeraet'],
    );
  },
  force(r) {
    const B = pick([0.1, 0.2, 0.5], r);
    const v6 = pick([1, 2, 5, 8], r);
    const F = (E * v6 * 1e6 * B) / 1e-14;
    return number(
      F,
      '10⁻¹⁴ N',
      both((l) =>
        l === 'de'
          ? `Ein Elektron fliegt mit ${v6} · 10⁶ m/s senkrecht durch ein Magnetfeld mit B = ${n(B, l)} T. Wie groß ist die Lorentzkraft (in 10⁻¹⁴ N)? (e ≈ 1,6 · 10⁻¹⁹ C)`
          : `An electron flies at ${v6} · 10⁶ m/s perpendicularly through a magnetic field with B = ${n(B, l)} T. What is the Lorentz force (in 10⁻¹⁴ N)? (e ≈ 1.6 · 10⁻¹⁹ C)`,
      ),
      both((l) => `F = e · v · B ≈ ${show(F, l)} · 10⁻¹⁴ N.`),
      ['fadenrohr', 'kupferspule'],
    );
  },
  cycl(r) {
    const B = pick([0.5, 1, 1.5, 2], r);
    const R = pick([0.2, 0.3, 0.5], r);
    const Emax = cyclotronMaxEnergy(B, R) / E / 1e6;
    if (r() < 0.5) {
      const f = cyclotron(B, 1e6).f / 1e6;
      return number(
        f,
        'MHz',
        both((l) => (l === 'de' ? `Protonen kreisen in einem Zyklotron im Feld B = ${n(B, l)} T. Mit welcher Frequenz muss die Wechselspannung zwischen den Duanten arbeiten (in MHz)?` : `Protons circle in a cyclotron in a field of B = ${n(B, l)} T. At which frequency must the alternating voltage between the dees operate (in MHz)?`)),
        both((l) => `f = e · B / (2π · m_p) ≈ ${show(f, l)} MHz.`),
        ['zyklotron', 'pet'],
      );
    }
    return number(
      Emax,
      'MeV',
      both((l) => (l === 'de' ? `Ein Zyklotron für Protonen hat B = ${n(B, l)} T und einen nutzbaren Bahnradius von ${n(R, l)} m. Wie groß ist die größte Bewegungsenergie (in MeV, klassisch gerechnet)?` : `A proton cyclotron has B = ${n(B, l)} T and a usable path radius of ${n(R, l)} m. What is the largest kinetic energy (in MeV, classical calculation)?`)),
      both((l) => `E = (e · B · R)² / (2 · m_p) ≈ ${show(Emax, l)} MeV.`),
      ['zyklotron', 'pet'],
      0.03,
    );
  },
  circle: (r, round) => concept(CIRCLES[round % CIRCLES.length]!, r),
  em(r) {
    const U = pick([150, 200, 250, 300], r);
    const Bm = pick([1, 1.2, 1.5], r);
    const rc = Math.round(fadenRadius(U, Bm * 1e-3) * 1000) / 10;
    const em = specificCharge(U, Bm * 1e-3, rc / 100) / 1e11;
    return number(
      em,
      '10¹¹ C/kg',
      both((l) =>
        l === 'de'
          ? `Im Fadenstrahlrohr kreisen Elektronen (U = ${U} V, B = ${n(Bm, l)} mT) auf einer Bahn mit r = ${n(rc, l)} cm. Wie groß ist e/m (in 10¹¹ C/kg)?`
          : `In the fine-beam tube electrons circle (U = ${U} V, B = ${n(Bm, l)} mT) on a path with r = ${n(rc, l)} cm. What is e/m (in 10¹¹ C/kg)?`,
      ),
      both((l) => `e/m = 2 · U / (B² · r²) = 2 · ${U} V / ((${n(Bm, l)} · 10⁻³ T)² · (${numText(rc / 100, l, 3)} m)²) ≈ ${show(em, l)} · 10¹¹ C/kg.`),
      ['fadenrohr', 'netzgeraet'],
      0.03,
    );
  },
  hall(r, round) {
    if (round % 2 === 0) return concept(HALLS[(round / 2) % HALLS.length]!, r);
    const B = pick([0.2, 0.5, 1], r);
    const I = pick([0.5, 1, 2], r);
    const U = hallVoltage(B, I, 1e22, 1e-3) * 1000;
    return number(
      U,
      'mV',
      both((l) =>
        l === 'de'
          ? `Ein Halbleiterplättchen (n = 10²² Ladungsträger je m³, Dicke 1 mm) führt I = ${n(I, l)} A in einem Feld B = ${n(B, l)} T. Wie groß ist die Hall-Spannung (in mV)?`
          : `A semiconductor plate (n = 10²² carriers per m³, thickness 1 mm) carries I = ${n(I, l)} A in a field of B = ${n(B, l)} T. What is the Hall voltage (in mV)?`,
      ),
      both((l) => `U_H = B · I / (n · e · d) ≈ ${show(U, l)} mV.`),
      ['wafer', 'teslameter'],
    );
  },
  wien(r, round) {
    if (round % 2 === 0) {
      const Ef = pick([10, 20, 30, 40], r);
      const B1 = pick([0.1, 0.2, 0.25], r);
      const v = wienSpeed(Ef * 1000, B1) / 1000;
      return number(
        v,
        'km/s',
        both((l) => (l === 'de' ? `In einem Geschwindigkeitsfilter stehen E = ${n(Ef, l)} kV/m und B = ${n(B1, l)} T senkrecht zueinander. Welche Geschwindigkeit müssen Ionen haben, um geradeaus hindurchzufliegen (in km/s)?` : `In a velocity filter E = ${n(Ef, l)} kV/m and B = ${n(B1, l)} T are perpendicular to each other. Which speed must ions have to pass straight through (in km/s)?`)),
        both((l) => `q · E = q · v · B ⇒ v = E / B ≈ ${show(v, l)} km/s.`),
        ['spektrometer', 'netzgeraet'],
      );
    }
    const id = pick(['kohlenstoff', 'chlor', 'neon'] as const, r);
    const s = SAMPLES[id];
    const B = pick([0.3, 0.5, 0.6], r);
    const a = s.isotopes[0]!;
    const b = s.isotopes[s.isotopes.length - 1]!;
    const gap = 2 * (spectrometerRadius(b.A, 1e5, B) - spectrometerRadius(a.A, 1e5, B)) * 100;
    return number(
      gap,
      'cm',
      both((l) =>
        l === 'de'
          ? `Einfach geladene Ionen von ${s.name.de}-${a.A} und ${s.name.de}-${b.A} fliegen mit 10⁵ m/s senkrecht in B = ${n(B, l)} T und treffen nach einem Halbkreis auf den Detektor. Wie weit liegen die Treffer auseinander (in cm)? (m ≈ Massenzahl · ${n(1.66, l)} · 10⁻²⁷ kg)`
          : `Singly charged ions of ${s.name.en}-${a.A} and ${s.name.en}-${b.A} enter B = ${n(B, l)} T perpendicularly at 10⁵ m/s and hit the detector after a semicircle. How far apart are the hits (in cm)? (m ≈ mass number · 1.66 · 10⁻²⁷ kg)`,
      ),
      both((l) => `Δ = 2 · (r₂ − r₁) = 2 · v · (m₂ − m₁) / (e · B) ≈ ${show(gap, l)} cm.`),
      [PROBE_PHOTO[id], 'spektrometer'],
      0.03,
    );
  },
};

/** Gleichungen und Zahl mit Einheit nicht über das Zeilenende trennen. */
const glue = (s: string): string =>
  s
    .replace(/ (=|≈) /g, '\u00A0$1\u00A0')
    .replace(/(\d) · (10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+)/g, '$1\u00A0·\u00A0$2')
    .replace(/(\d|10[⁰¹²³⁴⁵⁶⁷⁸⁹⁻]+) (?=(?:T|mT|V|kV|A|C|kg|N|m|mm|cm|km\/s|m\/s|MHz|MeV|mV|kV\/m)(?![a-zäöü]))/g, '$1\u00A0');

/** Übungsaufgabe Nummer n (gleiche Nummer → gleiche Aufgabe). */
export function makeTask(nr: number): FieldTask {
  const k = Math.round(nr) - 1;
  const index = ((k % KINDS.length) + KINDS.length) % KINDS.length;
  const kind = KINDS[index]!;
  const r = seededRandom(Math.round(nr) * 71 + 3);
  const body = BUILD[kind](r, Math.abs(Math.floor(k / KINDS.length)));
  return { kind, level: index % 2 === 0 ? 'basic' : 'advanced', ...body, text: { de: glue(body.text.de), en: glue(body.text.en) }, solution: { de: glue(body.solution.de), en: glue(body.solution.en) } };
}

/** Antwort prüfen: null bei unlesbarer Eingabe. */
export function checkTask(task: FieldTask, input: string): boolean | null {
  const s = input
    .trim()
    .replace(/\s/g, '')
    .replace(',', '.')
    .replace(/[a-zA-Z]+$/, '');
  if (!/^\d*\.?\d+$/.test(s)) return null;
  const x = Number(s);
  if (task.tol === 0) return x === task.answer;
  return Math.abs(x - task.answer) <= task.tol * Math.abs(task.answer) + 1e-9;
}
