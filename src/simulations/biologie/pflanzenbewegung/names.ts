/** Namen und Erklärungen der sechs Versuche und Antwortwörter. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Bend } from './model';

export interface Experiment {
  name: BiText;
  setup: BiText;
  why: BiText;
}

export const EXPERIMENTS: readonly Experiment[] = [
  {
    name: L('Spitze heil', 'Tip intact'),
    setup: L('Nichts verändert. Das Licht kommt von rechts.', 'Nothing changed. Light comes from the right.'),
    why: L('Der Keimling krümmt sich zum Licht. Das ist der Vergleichsversuch (Charles und Francis Darwin, 1880).', 'The seedling bends towards the light. This is the control (Charles and Francis Darwin, 1880).'),
  },
  {
    name: L('Spitze ab', 'Tip cut off'),
    setup: L('Die Spitze ist abgeschnitten. Licht von rechts.', 'The tip is cut off. Light from the right.'),
    why: L('Ohne Spitze keine Krümmung: Die Spitze wird für die Antwort gebraucht (Darwin).', 'Without the tip there is no bending: the tip is needed for the response (Darwin).'),
  },
  {
    name: L('Kappe', 'Cap'),
    setup: L('Eine lichtdichte Kappe sitzt auf der Spitze. Licht von rechts.', 'A lightproof cap sits on the tip. Light from the right.'),
    why: L('Die Spitze nimmt das Licht auf. Die Krümmung entsteht weiter unten (Darwin).', 'The tip takes up the light. The bending happens further down (Darwin).'),
  },
  {
    name: L('Gelatine', 'Gelatine'),
    setup: L('Spitze abgeschnitten und mit einer Gelatinescheibe wieder aufgesetzt. Licht von rechts.', 'Tip cut off and put back on a disc of gelatine. Light from the right.'),
    why: L('Er krümmt sich trotzdem: Von der Spitze wandert ein Stoff durch die Gelatine nach unten (Boysen-Jensen, um 1910).', 'It still bends: a substance moves from the tip down through the gelatine (Boysen-Jensen, around 1910).'),
  },
  {
    name: L('Plättchen', 'Mica plate'),
    setup: L('Ein undurchlässiges Plättchen steckt auf der Schattenseite (links). Licht von rechts.', 'An impermeable plate is pushed into the shaded (left) side. Light from the right.'),
    why: L('Keine Krümmung: Der Stoff muss auf der Schattenseite nach unten wandern (Boysen-Jensen). Auf der Lichtseite stört das Plättchen kaum.', 'No bending: the substance has to move down the shaded side (Boysen-Jensen). On the lit side the plate hardly matters.'),
  },
  {
    name: L('Agarblock', 'Agar block'),
    setup: L('Dunkelheit. Ein Agarblock, auf dem vorher Spitzen lagen, sitzt rechts auf dem Stumpf.', 'Darkness. An agar block that had tips on it sits on the right half of the stump.'),
    why: L('Die Seite unter dem Block streckt sich mehr, der Stumpf biegt nach links, auch ohne Licht (Went, 1926–1928). Er nannte den Stoff Auxin.', 'The side under the block stretches more, the stump bends left, even without light (Went, 1926–1928). He called the substance auxin.'),
  },
];

export const BEND_NAME: Record<Bend, BiText> = {
  links: L('nach links', 'to the left'),
  gerade: L('bleibt gerade', 'stays straight'),
  rechts: L('nach rechts', 'to the right'),
};
