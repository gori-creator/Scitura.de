/** Namen und Erklärungen der Teile, Wege und Quellen in beiden Sprachen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Move, PartId, Region, Source } from './model';

export const PART: Record<PartId, BiText> = {
  ohrmuschel: L('Ohrmuschel', 'Auricle'),
  gehoergang: L('Gehörgang', 'Ear canal'),
  trommelfell: L('Trommelfell', 'Eardrum'),
  hammer: L('Hammer', 'Hammer'),
  amboss: L('Amboss', 'Anvil'),
  steigbuegel: L('Steigbügel', 'Stirrup'),
  fenster: L('ovales Fenster', 'oval window'),
  schnecke: L('Hörschnecke', 'Cochlea'),
  nerv: L('Hörnerv', 'Auditory nerve'),
  bogen: L('Bogengänge', 'Semicircular canals'),
  trompete: L('Ohrtrompete', 'Eustachian tube'),
};

export const PART_TEXT: Record<PartId, BiText> = {
  ohrmuschel: L('Sie fängt den Schall auf und lenkt ihn in den Gehörgang. Ihre Form hilft zu erkennen, ob etwas von vorn, hinten oder oben kommt.', 'It catches sound and guides it into the ear canal. Its shape helps to tell whether something comes from the front, behind or above.'),
  gehoergang: L('Eine leicht gebogene Röhre, etwa 2,5 cm lang. Sie leitet die Luftschwingungen zum Trommelfell. Ohrenschmalz schützt die Haut.', 'A slightly curved tube, about 2.5 cm long. It leads the vibrations of the air to the eardrum. Earwax protects the skin.'),
  trommelfell: L('Ein dünnes Häutchen. Die Luft bringt es zum Schwingen. Es gibt die Schwingung an den Hammer weiter.', 'A thin membrane. The air makes it vibrate. It passes the vibration on to the hammer.'),
  hammer: L('Das erste Gehörknöchelchen. Sein Stiel ist mit dem Trommelfell verwachsen.', 'The first ear ossicle. Its handle is joined to the eardrum.'),
  amboss: L('Das mittlere Knöchelchen. Hammer und Amboss wirken zusammen wie ein Hebel.', 'The middle ossicle. Hammer and anvil work together like a lever.'),
  steigbuegel: L('Das kleinste Knöchelchen. Seine Fußplatte drückt auf das ovale Fenster.', 'The smallest ossicle. Its footplate pushes on the oval window.'),
  fenster: L('Eine Haut an der Grenze zum Innenohr. Ihre Fläche ist viel kleiner als die des Trommelfells. So wird der Druck größer.', 'A membrane at the border to the inner ear. Its area is much smaller than that of the eardrum. So the pressure gets larger.'),
  schnecke: L('Sie ist mit Flüssigkeit gefüllt. Darin sitzen Haarzellen auf einer Haut. Sie wandeln Bewegung in Nervensignale um. Fallen viele aus, kann ein Cochlea-Implantat helfen.', 'It is filled with fluid. Inside, hair cells sit on a membrane. They turn movement into nerve signals. If many fail, a cochlear implant can help.'),
  nerv: L('Er leitet die Signale zum Gehirn. Erst dort entsteht das Hören. Gehörlose Menschen verständigen sich oft in Gebärdensprache.', 'It carries the signals to the brain. Hearing only arises there. Deaf people often communicate in sign language.'),
  bogen: L('Drei Bögen in drei Richtungen. Sie gehören nicht zum Hören, sondern zum Drehsinn.', 'Three loops in three directions. They are not for hearing but for the sense of rotation.'),
  trompete: L('Sie verbindet das Mittelohr mit dem Rachen. Beim Schlucken gleicht sie den Luftdruck aus.', 'It connects the middle ear with the throat. Swallowing lets it even out the air pressure.'),
};

export const REGION_NAME: Record<Region, BiText> = {
  aussen: L('Außenohr', 'Outer ear'),
  mittel: L('Mittelohr', 'Middle ear'),
  innen: L('Innenohr', 'Inner ear'),
};

export const SOURCE: Record<Source, BiText> = {
  gespraech: L('Gespräch', 'Conversation'),
  strasse: L('Straße', 'Road traffic'),
  kopfhoerer: L('Kopfhörer laut', 'Loud headphones'),
  konzert: L('Konzert', 'Concert'),
  hammer: L('Presslufthammer', 'Jackhammer'),
};

export const MOVE: Record<Move, BiText> = {
  ruhe: L('Ruhe', 'At rest'),
  start: L('Drehung beginnt', 'Rotation starts'),
  dauer: L('dreht gleichmäßig', 'Steady rotation'),
  stopp: L('Anhalten', 'Stopping'),
  neigen: L('Kopf neigen', 'Tilting the head'),
};

/** Stationen auf dem Weg des Schalls */
export const STEPS: readonly { name: BiText; text: BiText }[] = [
  { name: L('Luft', 'Air'), text: L('Eine Schallquelle lässt die Luft schwingen. Die Ohrmuschel lenkt die Schwingungen in den Gehörgang.', 'A sound source makes the air vibrate. The auricle guides the vibrations into the ear canal.') },
  { name: L('Trommelfell', 'Eardrum'), text: L('Das Trommelfell schwingt im Takt der Luft hin und her.', 'The eardrum moves back and forth in time with the air.') },
  { name: L('Knöchelchen', 'Ossicles'), text: L('Hammer, Amboss und Steigbügel übertragen die Schwingung und verstärken den Druck.', 'Hammer, anvil and stirrup pass the vibration on and raise the pressure.') },
  { name: L('Flüssigkeit', 'Fluid'), text: L('Der Steigbügel drückt auf das ovale Fenster. In der Schnecke läuft eine Welle durch die Flüssigkeit und die Haut darin.', 'The stirrup pushes on the oval window. In the cochlea a wave runs through the fluid and the membrane inside.') },
  { name: L('Haarzellen', 'Hair cells'), text: L('An einer bestimmten Stelle schwingt die Haut am stärksten. Dort werden die Haarzellen gereizt.', 'At one particular place the membrane moves most. The hair cells there are stimulated.') },
  { name: L('Gehirn', 'Brain'), text: L('Der Hörnerv leitet Signale zum Gehirn. Erst das Gehirn macht daraus einen Höreindruck.', 'The auditory nerve carries signals to the brain. Only the brain turns them into what we hear.') },
];
