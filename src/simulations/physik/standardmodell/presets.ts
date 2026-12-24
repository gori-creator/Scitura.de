import { txt as L } from './tasks';

/** Hält die Werte als feste Zeichenketten (sonst passt der Typ nicht zu den Auswahlreglern). */
const val = <const T>(values: T): T => values;

export const PRESETS = [
  { id: 'electron', label: L('Teilchentafel: Elektron', 'Particle table: electron'), values: val({ mode: 'tafel', teil: 'e', anti: false, zeige: 'm' }) },
  { id: 'top', label: L('Top-Quark: schwer wie ein Goldatom', 'Top quark: as heavy as a gold atom'), values: val({ mode: 'tafel', teil: 't', anti: false, zeige: 'm' }) },
  { id: 'antiq', label: L('Antiteilchen und ihre Ladung', 'Antiparticles and their charge'), values: val({ mode: 'tafel', teil: 'u', anti: true, zeige: 'q' }) },
  { id: 'proton', label: L('Irrtum: Protonmasse = Quarkmassen?', 'Misconception: proton mass = quark masses?'), values: val({ mode: 'hadron', q1: 'u', q2: 'u', q3: 'd', farbe: true }) },
  { id: 'pion', label: L('Pion: Quark und Antiquark', 'Pion: quark and antiquark'), values: val({ mode: 'hadron', q1: 'u', q2: 'db', q3: '0', farbe: true }) },
  { id: 'jpsi', label: L('J/ψ: hier zählen die Quarkmassen', 'J/ψ: here quark masses count'), values: val({ mode: 'hadron', q1: 'c', q2: 'cb', q3: '0', farbe: false }) },
  { id: 'two', label: L('Zwei Quarks allein: verboten', 'Two quarks alone: forbidden'), values: val({ mode: 'hadron', q1: 'u', q2: 'u', q3: '0', farbe: true }) },
  { id: 'strong', label: L('Irrtum: Gluonen reichen unendlich?', 'Misconception: gluons reach forever?'), values: val({ mode: 'kraefte', ww: 'st', pt: 'u', d: -15 }) },
  { id: 'weak', label: L('Schwache Kraft: nur 10⁻¹⁸ m', 'Weak force: only 10⁻¹⁸ m'), values: val({ mode: 'kraefte', ww: 'sw', pt: 'nu', d: -18 }) },
  { id: 'gravity', label: L('Schwerkraft gehört nicht dazu', 'Gravity is not part of it'), values: val({ mode: 'kraefte', ww: 'gr', pt: 'p', d: -15 }) },
  { id: 'neutron', label: L('Neutronzerfall prüfen', 'Check neutron decay'), values: val({ mode: 'umwandlung', rk: 'beta', vd: false, ur: '' }) },
  { id: 'guess', label: L('Selbst urteilen: p → e⁺ π⁰', 'Guess first: p → e⁺ π⁰'), values: val({ mode: 'umwandlung', rk: 'pdecay', vd: true, ur: '' }) },
  { id: 'antiproton', label: L('Antiproton erzeugen: Schwelle', 'Making an antiproton: threshold'), values: val({ mode: 'umwandlung', rk: 'pp', vd: false, ur: '' }) },
  { id: 'betaminus', label: L('β⁻ im Quarkbild (Tritium)', 'β⁻ in the quark picture (tritium)'), values: val({ mode: 'beta', bz: 'h3', st: 2 }) },
  { id: 'freeproton', label: L('Irrtum: freies Proton mit β⁺?', 'Misconception: a free proton with β⁺?'), values: val({ mode: 'beta', bz: 'p', st: 1 }) },
  { id: 'pet', label: L('β⁺ für die PET (Fluor-18)', 'β⁺ for PET (fluorine-18)'), values: val({ mode: 'beta', bz: 'f18', st: 3 }) },
  { id: 'muon', label: L('Myon: durch den ganzen Detektor', 'Muon: through the whole detector'), values: val({ mode: 'detektor', dt: 'sch', dp: 'mu', pg: 20, bf: 3.8 }) },
  { id: 'neutrino', label: L('Irrtum: Neutrino „unsichtbar“?', 'Misconception: an “invisible” neutrino?'), values: val({ mode: 'detektor', dt: 'sch', dp: 'nu', pg: 20, bf: 3.8 }) },
  { id: 'pair', label: L('Paarbildung bei 4 MeV', 'Pair production at 4 MeV'), values: val({ mode: 'detektor', dt: 'bk', E: 4 }) },
  { id: 'below', label: L('Zu wenig Energie für ein Paar', 'Too little energy for a pair'), values: val({ mode: 'detektor', dt: 'bk', E: 0.8 }) },
  { id: 'practice', label: L('Üben: Aufgabe 1', 'Practice: task 1'), values: val({ mode: 'ueben', qn: 1, qa: '' }) },
];
