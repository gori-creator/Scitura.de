/** Meilensteine der Rechentechnik für die Zeitleiste. */
import { txt, type Txt } from '../../../sim-core/info';
import type { ImageKey } from './tiles';

export type Era = 'hand' | 'mech' | 'elec' | 'electron';
export interface Event {
  id: string;
  /** Jahr zum Ordnen; Angaben vor Christus sind negativ. */
  year: number;
  when: Txt;
  name: Txt;
  image: ImageKey;
  era: Era;
  text: Txt;
}
const y = (year: number): Txt => txt(String(year), String(year));
export const EVENTS: readonly Event[] = [
  {
    id: 'rechentafel',
    year: -300,
    when: txt('um 300 v. Chr.', 'about 300 BC'),
    name: txt('Rechentafel und Abakus', 'Counting board and abacus'),
    image: 'abakus',
    era: 'hand',
    text: txt(
      'Aus dieser Zeit stammt vermutlich die Rechentafel von der Insel Salamis. Steine auf Linien stehen für Einer, Zehner und Hunderter. Später entstehen Geräte mit Perlen auf Stäben.',
      'The counting board from the island of Salamis probably dates from this time. Pebbles on lines stand for ones, tens and hundreds. Later, devices with beads on rods appear.',
    ),
  },
  {
    id: 'staebchen',
    year: 1617,
    when: y(1617),
    name: txt('Rechenstäbchen', 'Napier’s bones'),
    image: 'staebchen',
    era: 'hand',
    text: txt('John Napier beschreibt Stäbchen mit dem Einmaleins. Wer multipliziert, muss nur noch ablesen und addieren.', 'John Napier describes rods with the times tables on them. To multiply you only read off and add.'),
  },
  {
    id: 'rechenuhr',
    year: 1623,
    when: y(1623),
    name: txt('Rechenuhr', 'Calculating clock'),
    image: 'rechenuhr',
    era: 'mech',
    text: txt(
      'Wilhelm Schickard in Tübingen verbindet Rechenstäbchen mit einem Zählwerk aus Zahnrädern. Es gibt den Übertrag selbst weiter.',
      'Wilhelm Schickard in Tübingen combines Napier’s bones with a counter made of gear wheels. It passes on the carry by itself.',
    ),
  },
  {
    id: 'pascaline',
    year: 1642,
    when: txt('ab 1642', 'from 1642'),
    name: txt('Pascaline', 'Pascaline'),
    image: 'pascaline',
    era: 'mech',
    text: txt(
      'Blaise Pascal entwickelt eine Addiermaschine mit Rädern zum Drehen. In den folgenden Jahren entstehen mehrere Exemplare.',
      'Blaise Pascal develops an adding machine with wheels to turn. Several machines are built in the following years.',
    ),
  },
  {
    id: 'staffelwalze',
    year: 1672,
    when: txt('ab 1672', 'from 1672'),
    name: txt('Staffelwalze', 'Stepped drum'),
    image: 'staffelwalze',
    era: 'mech',
    text: txt(
      'Gottfried Wilhelm Leibniz entwirft eine Maschine, die auch multipliziert: mit Staffelwalzen und einem Schlitten zum Verschieben.',
      'Gottfried Wilhelm Leibniz designs a machine that can also multiply: with stepped drums and a carriage that shifts.',
    ),
  },
  {
    id: 'arithmometer',
    year: 1820,
    when: y(1820),
    name: txt('Arithmometer', 'Arithmometer'),
    image: 'arithmometer',
    era: 'mech',
    text: txt(
      'Charles Xavier Thomas entwirft eine Maschine mit Staffelwalzen. Ab etwa 1850 wird sie in größerer Zahl gebaut und in Büros benutzt.',
      'Charles Xavier Thomas designs a machine with stepped drums. From about 1850 it is built in larger numbers and used in offices.',
    ),
  },
  {
    id: 'analytisch',
    year: 1837,
    when: txt('um 1837', 'about 1837'),
    name: txt('Analytische Maschine', 'Analytical Engine'),
    image: 'zahnraeder',
    era: 'mech',
    text: txt(
      'Charles Babbage plant eine Maschine mit Rechenwerk, Speicher und Programm auf Lochkarten. Sie wird nie fertig gebaut. Ada Lovelace veröffentlicht 1843 eine Rechenvorschrift für sie.',
      'Charles Babbage plans a machine with a calculating unit, a store and a program on punched cards. It is never completed. In 1843 Ada Lovelace publishes a procedure for it.',
    ),
  },
  {
    id: 'lochkarten',
    year: 1890,
    when: y(1890),
    name: txt('Lochkarten zählen', 'Counting punched cards'),
    image: 'lochkarte',
    era: 'elec',
    text: txt(
      'Die Volkszählung in den USA wird mit Maschinen von Herman Hollerith ausgewertet. Löcher in Karten schließen Stromkreise und schalten Zähler weiter.',
      'The census in the USA is evaluated with machines by Herman Hollerith. Holes in cards close circuits and advance counters.',
    ),
  },
  {
    id: 'z3',
    year: 1941,
    when: y(1941),
    name: txt('Z3 mit Relais', 'Z3 with relays'),
    image: 'relais',
    era: 'elec',
    text: txt(
      'Konrad Zuse stellt in Berlin die Z3 vor: ein programmgesteuerter Rechner mit rund 2000 Relais, der mit Dualzahlen arbeitet. Eine Multiplikation dauert etwa 3 Sekunden.',
      'Konrad Zuse presents the Z3 in Berlin: a program-controlled computer with about 2000 relays that works with binary numbers. One multiplication takes about 3 seconds.',
    ),
  },
  {
    id: 'eniac',
    year: 1946,
    when: y(1946),
    name: txt('ENIAC mit Röhren', 'ENIAC with valves'),
    image: 'roehre',
    era: 'electron',
    text: txt(
      'In den USA wird der ENIAC vorgestellt. Rund 18 000 Elektronenröhren schalten ohne bewegte Teile. Sechs Frauen programmieren ihn anfangs mit Kabeln und Schaltern.',
      'The ENIAC is presented in the USA. About 18,000 valves switch without moving parts. At first, six women program it with cables and switches.',
    ),
  },
  {
    id: 'transistor',
    year: 1947,
    when: y(1947),
    name: txt('Transistor', 'Transistor'),
    image: 'transistor',
    era: 'electron',
    text: txt(
      'An den Bell Labs in den USA entsteht der erste Transistor. Er schaltet wie eine Röhre, ist aber viel kleiner und braucht weniger Strom.',
      'The first transistor is made at Bell Labs in the USA. It switches like a valve but is much smaller and needs less power.',
    ),
  },
  {
    id: 'mikroprozessor',
    year: 1971,
    when: y(1971),
    name: txt('Mikroprozessor', 'Microprocessor'),
    image: 'prozessor',
    era: 'electron',
    text: txt('Der Intel 4004 vereint rund 2300 Transistoren auf einem Chip. Er war zuerst für einen Tischrechner gedacht.', 'The Intel 4004 combines about 2300 transistors on one chip. It was first meant for a desktop calculator.'),
  },
];
