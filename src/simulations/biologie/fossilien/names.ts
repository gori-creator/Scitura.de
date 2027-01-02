/** Zweisprachige Namen und kurze Texte der Simulation „Fossilien“. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Animal, Find, Index, Organ, Place } from './model';

export const PLACE: Record<Place, BiText> = { '1': L('an Land', 'on land'), '2': L('im Fluss', 'in a river'), '3': L('im Meer', 'in the sea'), '4': L('in Harz', 'in resin') };
export const STAGES: Record<'body' | 'resin', readonly BiText[]> = {
  body: [L('Tod', 'Death'), L('Bedeckung', 'Burial'), L('Versteinerung', 'Petrification'), L('Hebung', 'Uplift'), L('Freilegung', 'Exposure')],
  resin: [L('Harz fließt', 'Resin flows'), L('Einschluss', 'Enclosure'), L('Aushärten', 'Hardening'), L('Hebung', 'Uplift'), L('Fund', 'Find')],
};
export const RESULT: Record<Place, { name: BiText; text: BiText }> = {
  '1': { name: L('Knochen und Spur', 'Bones and trace'), text: L('Eine Spur ist ein Abdruck einer Bewegung, etwa eine Fußspur. Vom Körper bleiben höchstens Knochen und Zähne.', 'A trace records an activity, such as a footprint. Of the body at most bones and teeth remain.') },
  '2': { name: L('versteinertes Skelett', 'petrified skeleton'), text: L('Weichteile sind zersetzt. In den Knochen haben sich Minerale abgelagert.', 'Soft parts have decayed. Minerals have settled in the bones.') },
  '3': { name: L('Steinkern und Abdruck', 'internal mould and imprint'), text: L('Schlamm füllt die Schale und wird hart: der Steinkern. Die Außenseite hinterlässt im Gestein einen Abdruck.', 'Mud fills the shell and hardens: the internal mould. The outside leaves an imprint in the rock.') },
  '4': { name: L('Einschluss in Bernstein', 'inclusion in amber'), text: L('Harz umschließt das Insekt ganz und wird über Millionen Jahre zu Bernstein.', 'Resin surrounds the insect completely and turns into amber over millions of years.') },
};
export const NOTHING = L('Nichts bleibt übrig: Aasfresser und Bakterien waren schneller als die Bedeckung.', 'Nothing remains: scavengers and bacteria were faster than the burial.');
export const NO_INCLUSION = L('Kein Einschluss: Das Harz floss zu langsam. Das Insekt entkam oder wurde gefressen.', 'No inclusion: the resin flowed too slowly. The insect escaped or was eaten.');

export const INDEX: Record<Index, BiText> = {
  trilobit: L('Trilobit', 'trilobite'),
  graptolith: L('Graptolith', 'graptolite'),
  ammonit: L('Ammonit', 'ammonite'),
  belemnit: L('Belemnit', 'belemnite'),
  nummulit: L('Nummulit', 'nummulite'),
  mammut: L('Mammut', 'mammoth'),
};
export const FIND: Record<Find, BiText> = {
  trilobit: L('Trilobit', 'Trilobite'),
  ammonit: L('Ammonit', 'Ammonite'),
  farn: L('Farn', 'Fern'),
  saurier: L('Saurierspur', 'Dinosaur track'),
  archaeo: L('Archaeopteryx', 'Archaeopteryx'),
  quasten: L('Quastenflosser', 'Coelacanth'),
};
export const ANIMAL: Record<Animal, { name: BiText; age: BiText; a: BiText; b: BiText; note: BiText }> = {
  tikt: {
    name: L('Tiktaalik', 'Tiktaalik'),
    age: L('vor rund 375 Mio. Jahren', 'about 375 million years ago'),
    a: L('wie Fische', 'like fish'),
    b: L('wie Landwirbeltiere', 'like land vertebrates'),
    note: L('Ein Verwandter aus dem Umfeld der ersten Landwirbeltiere, nicht unbedingt ihr Vorfahr.', 'A relative from around the first land vertebrates, not necessarily their ancestor.'),
  },
  arch: {
    name: L('Archaeopteryx', 'Archaeopteryx'),
    age: L('vor rund 150 Mio. Jahren', 'about 150 million years ago'),
    a: L('wie Saurier', 'like dinosaurs'),
    b: L('wie heutige Vögel', 'like modern birds'),
    note: L('Ein Verwandter aus dem Umfeld der ersten Vögel, nicht der Urahn aller heutigen Vögel.', 'A relative from around the first birds, not the ancestor of all modern birds.'),
  },
};
export const FEATURE: Record<Animal, readonly { name: BiText; text: BiText }[]> = {
  tikt: [
    { name: L('Schuppen', 'Scales'), text: L('Der Körper war mit Schuppen bedeckt.', 'The body was covered in scales.') },
    { name: L('Kiemen', 'Gills'), text: L('Kiemenbögen zeigen: Es konnte unter Wasser atmen.', 'Gill arches show that it could breathe under water.') },
    { name: L('Flossenstrahlen', 'Fin rays'), text: L('Am Ende der Gliedmaßen saßen Flossenstrahlen, keine Finger.', 'The limbs ended in fin rays, not fingers.') },
    { name: L('beweglicher Hals', 'movable neck'), text: L('Der Kopf war nicht fest mit dem Schultergürtel verbunden.', 'The head was not firmly joined to the shoulder girdle.') },
    { name: L('Handgelenkknochen', 'wrist bones'), text: L('In der Brustflosse saßen Knochen wie in Arm und Handgelenk. Damit konnte sich das Tier abstützen.', 'The front fin had bones like an arm and wrist. With them the animal could prop itself up.') },
    { name: L('flacher Kopf, Augen oben', 'flat head, eyes on top'), text: L('Der flache Schädel mit Augen oben gleicht dem früher Landwirbeltiere.', 'The flat skull with eyes on top resembles that of early land vertebrates.') },
  ],
  arch: [
    { name: L('Zähne', 'Teeth'), text: L('Im Kiefer saßen kleine Zähne. Heutige Vögel haben keine.', 'There were small teeth in the jaws. Modern birds have none.') },
    { name: L('lange Schwanzwirbelsäule', 'long bony tail'), text: L('Der Schwanz bestand aus vielen einzelnen Wirbeln.', 'The tail consisted of many separate vertebrae.') },
    { name: L('Finger mit Krallen', 'clawed fingers'), text: L('Am Flügel saßen drei freie Finger mit Krallen.', 'The wing carried three free fingers with claws.') },
    { name: L('Schwungfedern', 'flight feathers'), text: L('Lange Federn bildeten Tragflächen. Federn gab es auch bei manchen Sauriern.', 'Long feathers formed wings. Some dinosaurs had feathers too.') },
    { name: L('Gabelbein', 'wishbone'), text: L('Die verwachsenen Schlüsselbeine, auch schon bei Raubsauriern vorhanden.', 'The fused collarbones, already present in predatory dinosaurs.') },
  ],
};
export const ORGAN: Record<Organ, { name: BiText; full: BiText; rest: BiText; task: BiText; shows: BiText }> = {
  wal: {
    name: L('Becken der Wale', 'Whale pelvis'),
    full: L('Becken mit Hinterbein, wie bei einem Landsäugetier', 'Pelvis with hind leg, as in a land mammal'),
    rest: L('kleine Beckenknochen beim heutigen Wal', 'small pelvic bones in a living whale'),
    task: L('Ansatz für Muskeln der Geschlechtsorgane.', 'Attachment for muscles of the reproductive organs.'),
    shows: L('Die Vorfahren der Wale liefen auf vier Beinen an Land.', 'The ancestors of whales walked on four legs on land.'),
  },
  steiss: {
    name: L('Steißbein des Menschen', 'Human tailbone'),
    full: L('langer Schwanz aus vielen Wirbeln, wie bei vielen Säugetieren', 'long tail of many vertebrae, as in many mammals'),
    rest: L('Steißbein aus 3 bis 5 kleinen Wirbeln', 'tailbone of 3 to 5 small vertebrae'),
    task: L('Ansatz für Muskeln des Beckenbodens.', 'Attachment for muscles of the pelvic floor.'),
    shows: L('Unsere Vorfahren hatten einen Schwanz.', 'Our ancestors had a tail.'),
  },
  strauss: {
    name: L('Flügel des Straußes', 'Ostrich wings'),
    full: L('Flügel, mit dem ein Vogel fliegen kann', 'wing that lets a bird fly'),
    rest: L('Flügel des Straußes: zu klein zum Fliegen', 'ostrich wing: too small for flight'),
    task: L('Gleichgewicht beim Laufen, Balz und Schatten für die Küken.', 'Balance while running, courtship and shade for the chicks.'),
    shows: L('Die Vorfahren des Straußes konnten fliegen.', 'The ancestors of the ostrich could fly.'),
  },
};
