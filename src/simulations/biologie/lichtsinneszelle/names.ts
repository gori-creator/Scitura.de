/** Namen und kurze Erklärungen, in beiden Sprachen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Link, Out, Sense } from './model';

export const LINK: Record<Link, { name: BiText; short: BiText; step: BiText }> = {
  rho: {
    name: L('Rhodopsin', 'Rhodopsin'),
    short: L('Sehfarbstoff in der Scheibchenmembran', 'visual pigment in the disc membrane'),
    step: L('Ein Lichtteilchen trifft Rhodopsin in der Membran eines Scheibchens.', 'A photon hits rhodopsin in the membrane of a disc.'),
  },
  meta: {
    name: L('Metarhodopsin II', 'Metarhodopsin II'),
    short: L('durch Licht aktivierte Form', 'form activated by light'),
    step: L('Der Farbstoffteil (Retinal) ändert seine Form. Das Rhodopsin wird aktiv.', 'The pigment part (retinal) changes shape. Rhodopsin becomes active.'),
  },
  trans: {
    name: L('Transducin', 'Transducin'),
    short: L('G-Protein: trägt das Signal weiter', 'G protein: passes the signal on'),
    step: L('Metarhodopsin II aktiviert nacheinander viele Transducine (G-Proteine).', 'Metarhodopsin II activates many transducins (G proteins) one after another.'),
  },
  pde: {
    name: L('Phosphodiesterase', 'Phosphodiesterase'),
    short: L('Enzym, das cGMP spaltet', 'enzyme that breaks down cGMP'),
    step: L('Aktives Transducin schaltet das Enzym Phosphodiesterase ein.', 'Active transducin switches on the enzyme phosphodiesterase.'),
  },
  cgmp: {
    name: L('weniger cGMP', 'less cGMP'),
    short: L('der Botenstoff im Zellinneren wird abgebaut', 'the messenger inside the cell is broken down'),
    step: L('Das Enzym spaltet viele cGMP zu GMP. Die Menge an cGMP sinkt.', 'The enzyme breaks down many cGMP into GMP. The amount of cGMP falls.'),
  },
  kanal: {
    name: L('Kanäle schließen', 'channels close'),
    short: L('kein Einstrom von Na⁺ und Ca²⁺', 'no more influx of Na⁺ and Ca²⁺'),
    step: L('Ohne cGMP schließen die Kanäle. Die Spannung sinkt, weniger Botenstoff wird frei.', 'Without cGMP the channels close. The voltage falls, less transmitter is released.'),
  },
};

export const OUT: Record<Out, BiText> = {
  nein: L('nichts', 'nothing'),
  rho: L('Rhodopsin', 'rhodopsin'),
  trans: L('Transducin', 'transducin'),
  pde: L('Phosphodiesterase', 'phosphodiesterase'),
  kanal: L('Kanal', 'channel'),
};
export const OUT_TEXT: Record<Out, BiText> = {
  nein: L('Alles läuft.', 'Everything works.'),
  rho: L('Es gibt kein funktionierendes Rhodopsin.', 'There is no working rhodopsin.'),
  trans: L('Transducin lässt sich nicht aktivieren.', 'Transducin cannot be activated.'),
  pde: L('Die Phosphodiesterase arbeitet nicht.', 'Phosphodiesterase does not work.'),
  kanal: L('Die Kanäle fehlen oder öffnen nie.', 'The channels are missing or never open.'),
};

export const SENSE: Record<Sense, { name: BiText; cell: BiText; stimulus: BiText; channel: BiText; volt: BiText; next: BiText; photo: string }> = {
  riechen: {
    name: L('Riechen', 'Smell'),
    cell: L('Riechsinneszelle', 'olfactory receptor cell'),
    stimulus: L('Duftstoff bindet an einen Rezeptor', 'odorant binds to a receptor'),
    channel: L('Über ein G-Protein steigt cAMP: Kationenkanäle öffnen', 'a G protein raises cAMP: cation channels open'),
    volt: L('Na⁺ und Ca²⁺ strömen ein: die Spannung steigt', 'Na⁺ and Ca²⁺ flow in: the voltage rises'),
    next: L('Die Zelle bildet selbst Aktionspotenziale', 'the cell itself fires action potentials'),
    photo: 'flakon',
  },
  hoeren: {
    name: L('Hören', 'Hearing'),
    cell: L('Haarsinneszelle im Ohr', 'hair cell in the ear'),
    stimulus: L('Schwingung biegt das Haarbündel', 'vibration bends the hair bundle'),
    channel: L('Feine Fäden ziehen Kanäle auf', 'fine links pull channels open'),
    volt: L('K⁺ strömt ein: die Spannung steigt', 'K⁺ flows in: the voltage rises'),
    next: L('Mehr Botenstoff an den Hörnerv', 'more transmitter to the auditory nerve'),
    photo: 'gabel',
  },
  tasten: {
    name: L('Tasten', 'Touch'),
    cell: L('Tastkörperchen in der Haut', 'touch receptor in the skin'),
    stimulus: L('Druck verformt die Membran', 'pressure deforms the membrane'),
    channel: L('Dehnungsempfindliche Kanäle öffnen', 'stretch-sensitive channels open'),
    volt: L('Na⁺ strömt ein: die Spannung steigt', 'Na⁺ flows in: the voltage rises'),
    next: L('Aktionspotenziale in der Nervenfaser', 'action potentials in the nerve fibre'),
    photo: 'feder',
  },
};

export const SEEING = {
  name: L('Sehen (Stäbchen)', 'Vision (rod)'),
  stimulus: L('Licht trifft Rhodopsin', 'light hits rhodopsin'),
  channel: L('cGMP sinkt: Kanäle schließen', 'cGMP falls: channels close'),
  volt: L('Die Spannung sinkt (bis etwa −60 mV)', 'the voltage falls (to about −60 mV)'),
  next: L('Weniger Botenstoff, kein Aktionspotenzial', 'less transmitter, no action potential'),
};
