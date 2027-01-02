/** Namen und kurze Erklärungen, zweisprachig. */
import { L, type BiText } from '../../../sim-core/bio';
import type { Finding, Stuff, Structure, Verdict, Year } from './model';

export const PARTS = ['lipid', 'chol', 'kanal', 'rezeptor', 'zucker', 'peripher'] as const;
export type Part = (typeof PARTS)[number];

export const PART: Record<Part, BiText> = {
  lipid: L('Phospholipid', 'Phospholipid'),
  chol: L('Cholesterin', 'Cholesterol'),
  kanal: L('Kanalprotein', 'Channel protein'),
  rezeptor: L('Rezeptorprotein', 'Receptor protein'),
  zucker: L('Zuckerkette', 'Sugar chain'),
  peripher: L('Angelagertes Protein', 'Peripheral protein'),
};

export const PART_TEXT: Record<Part, BiText> = {
  lipid: L('Kopf wasserliebend, zwei Schwänze wassermeidend. Zwei Lagen davon bilden die Grundschicht.', 'Water-loving head, two water-avoiding tails. Two layers of them form the basic sheet.'),
  chol: L('Kleines Lipid zwischen den Schwänzen tierischer Zellen. Es dämpft die Wirkung der Temperatur auf die Beweglichkeit.', 'Small lipid between the tails in animal cells. It damps the effect of temperature on mobility.'),
  kanal: L('Durchspannt die Membran und hat eine Pore. Bestimmte Ionen oder Wasser können hindurch.', 'Spans the membrane and has a pore. Certain ions or water can pass through.'),
  rezeptor: L('Durchspannt die Membran. Passt außen ein Botenstoff, ändert sich innen die Form und löst etwas aus.', 'Spans the membrane. When a messenger fits outside, the shape changes inside and starts a response.'),
  zucker: L('Sitzt außen an Lipiden (Glykolipid) oder Proteinen (Glykoprotein). Daran erkennen sich Zellen.', 'Sits outside on lipids (glycolipid) or proteins (glycoprotein). Cells recognise each other by it.'),
  peripher: L('Liegt an der Oberfläche an und taucht nicht durch die Schwänze hindurch.', 'Rests on the surface and does not reach through the tails.'),
};

export const STRUCTURE: Record<Structure, BiText> = {
  mizelle: L('Mizellen', 'Micelles'),
  doppel: L('Stück Doppelschicht', 'Patch of bilayer'),
  blaeschen: L('Bläschen (Vesikel)', 'Bubble (vesicle)'),
  invers: L('umgekehrte Mizellen', 'inverted micelles'),
};

export const STRUCTURE_TEXT: Record<Structure, BiText> = {
  mizelle: L('Ein Schwanz: Die Form ähnelt einem Kegel. Die Schwänze liegen innen in kleinen Kugeln, die Köpfe zeigen zum Wasser.', 'One tail: the shape is like a cone. The tails lie inside small balls, the heads face the water.'),
  doppel: L('Zwei Schwänze: Die Form ähnelt einem Zylinder. Zwei Lagen liegen Schwanz an Schwanz. Nur die Ränder sind noch ungünstig.', 'Two tails: the shape is like a cylinder. Two layers lie tail to tail. Only the edges are still unfavourable.'),
  blaeschen: L('Bei vielen Lipiden schließt sich die Doppelschicht. So gibt es keinen Rand mehr. Innen und außen ist Wasser.', 'With many lipids the bilayer closes up. There is no edge left. There is water inside and outside.'),
  invers: L('In Öl ist es umgekehrt: Die Schwänze zeigen nach außen ins Öl, die Köpfe sammeln sich um etwas Wasser.', 'In oil it is the other way round: the tails point out into the oil, the heads gather around a little water.'),
};

export const STUFF: Record<Stuff, BiText> = {
  o2: L('Sauerstoff O₂', 'Oxygen O₂'),
  co2: L('Kohlenstoffdioxid CO₂', 'Carbon dioxide CO₂'),
  h2o: L('Wasser H₂O', 'Water H₂O'),
  glc: L('Glucose', 'Glucose'),
  na: L('Natrium-Ion Na⁺', 'Sodium ion Na⁺'),
  k: L('Kalium-Ion K⁺', 'Potassium ion K⁺'),
  pumpe: L('Natrium-Kalium-Pumpe', 'Sodium-potassium pump'),
};
export const STUFF_SHORT: Record<Stuff, BiText> = {
  o2: L('O₂', 'O₂'),
  co2: L('CO₂', 'CO₂'),
  h2o: L('H₂O', 'H₂O'),
  glc: L('Glucose', 'Glucose'),
  na: L('Na⁺', 'Na⁺'),
  k: L('K⁺', 'K⁺'),
  pumpe: L('Na⁺/K⁺-Pumpe', 'Na⁺/K⁺ pump'),
};

export const ROUTE_NAME = {
  lipid: L('einfache Diffusion durch die Lipidschicht', 'simple diffusion through the lipid layer'),
  wasserkanal: L('Wasserkanal (Aquaporin), ohne ATP', 'water channel (aquaporin), no ATP'),
  carrier: L('Carrier (erleichterte Diffusion), ohne ATP', 'carrier (facilitated diffusion), no ATP'),
  kanal: L('Ionenkanal (erleichterte Diffusion), ohne ATP', 'ion channel (facilitated diffusion), no ATP'),
  pumpe: L('aktiver Transport, verbraucht ATP', 'active transport, uses ATP'),
  keiner: L('praktisch kein Durchtritt', 'practically no passage'),
} as const;

export const PUMP_TEXT: readonly BiText[] = [
  L('Innen binden 3 Na⁺ an die Pumpe.', 'Inside, 3 Na⁺ bind to the pump.'),
  L('ATP wird gespalten. Eine Phosphatgruppe bleibt an der Pumpe.', 'ATP is split. A phosphate group stays on the pump.'),
  L('Die Pumpe ändert ihre Form und gibt die 3 Na⁺ nach außen ab.', 'The pump changes shape and releases the 3 Na⁺ outside.'),
  L('Außen binden 2 K⁺. Die Phosphatgruppe löst sich.', 'Outside, 2 K⁺ bind. The phosphate group comes off.'),
  L('Die Pumpe ändert die Form zurück und gibt die 2 K⁺ innen ab.', 'The pump changes back and releases the 2 K⁺ inside.'),
];

export const MODEL_NAME: Record<Year, BiText> = {
  '1925': L('1925: Doppelschicht (Gorter und Grendel)', '1925: bilayer (Gorter and Grendel)'),
  '1935': L('1935: Sandwich (Davson und Danielli)', '1935: sandwich (Davson and Danielli)'),
  '1972': L('1972: Flüssig-Mosaik (Singer und Nicolson)', '1972: fluid mosaic (Singer and Nicolson)'),
};
export const MODEL_TEXT: Record<Year, BiText> = {
  '1925': L('Zwei Lagen Lipide, sonst nichts.', 'Two layers of lipids, nothing else.'),
  '1935': L('Doppelschicht, außen auf beiden Seiten eine Schicht Proteine.', 'Bilayer with a coat of proteins on both outer sides.'),
  '1972': L('Bewegliche Doppelschicht, Proteine darin eingebettet oder angelagert.', 'Mobile bilayer with proteins embedded in it or attached to it.'),
};

export const FINDING: Record<Finding, BiText> = {
  film: L('Lipidfilm doppelt so groß', 'Lipid film twice as large'),
  spannung: L('Geringe Oberflächenspannung', 'Low surface tension'),
  gefrier: L('Körnchen im Inneren', 'Grains in the interior'),
  wasser: L('Proteine meiden teils Wasser', 'Proteins partly avoid water'),
  misch: L('Proteine vermischen sich', 'Proteins mix'),
};
export const FINDING_TEXT: Record<Finding, BiText> = {
  film: L('1925: Die Lipide roter Blutkörperchen bedecken als Film etwa die doppelte Zelloberfläche.', '1925: The lipids of red blood cells cover about twice the cell surface as a film.'),
  spannung: L('Um 1935: Die Oberflächenspannung von Zellen ist viel kleiner als die von Öltröpfchen. Das spricht für Proteine.', 'Around 1935: The surface tension of cells is far lower than that of oil droplets. This points to proteins.'),
  gefrier: L('Um 1970: Spaltet man gefrorene Membranen, sieht man im Elektronenmikroskop Körnchen mitten in der Membran.', 'Around 1970: Splitting frozen membranes shows grains in the middle of the membrane in the electron microscope.'),
  wasser: L('Um 1970: Viele Membranproteine haben wassermeidende Bereiche und lösen sich nur mit Spülmittel-ähnlichen Stoffen heraus.', 'Around 1970: Many membrane proteins have water-avoiding regions and come out only with detergents.'),
  misch: L('1970 (Frye und Edidin): Nach dem Verschmelzen zweier Zellen vermischen sich ihre Membranproteine.', '1970 (Frye and Edidin): After two cells fuse, their membrane proteins mix.'),
};
export const VERDICT: Record<Verdict, BiText> = {
  ja: L('passt', 'fits'),
  nein: L('passt nicht', 'does not fit'),
  offen: L('erklärt es nicht', 'does not explain it'),
};
