/** Namen und Erklärtexte (de/en). */
import { L, type BiText } from '../../../sim-core/bio';
import type { Example, Phase, Step } from './model';

export const PARTS = ['geissel', 'wand', 'membran', 'plasma', 'dna', 'plasmid', 'ribosom', 'spikes', 'huelle', 'kapsid', 'genom'] as const;
export type Part = (typeof PARTS)[number];
export const BACT_PARTS: readonly Part[] = ['geissel', 'wand', 'membran', 'plasma', 'dna', 'plasmid', 'ribosom'];
export const VIRUS_PARTS: readonly Part[] = ['spikes', 'huelle', 'kapsid', 'genom'];

export const PART: Record<Part, BiText> = {
  geissel: L('Geißel', 'Flagellum'),
  wand: L('Zellwand', 'Cell wall'),
  membran: L('Zellmembran', 'Cell membrane'),
  plasma: L('Zellplasma', 'Cytoplasm'),
  dna: L('Erbgut (DNA)', 'Genome (DNA)'),
  plasmid: L('Plasmid', 'Plasmid'),
  ribosom: L('Ribosomen', 'Ribosomes'),
  spikes: L('Stacheln', 'Spikes'),
  huelle: L('Hülle', 'Envelope'),
  kapsid: L('Kapsid', 'Capsid'),
  genom: L('Erbgut', 'Genome'),
};

export const PART_TEXT: Record<Part, BiText> = {
  geissel: L('Dreht sich und treibt das Bakterium an. Nicht jedes Bakterium hat eine.', 'Rotates and drives the bacterium. Not every bacterium has one.'),
  wand: L('Gibt Form und Halt. Menschliche Zellen haben keine Zellwand.', 'Gives shape and support. Human cells have no cell wall.'),
  membran: L('Regelt, was in die Zelle hinein und heraus gelangt.', 'Controls what gets into and out of the cell.'),
  plasma: L('Hier läuft der eigene Stoffwechsel ab.', 'This is where the bacterium’s own metabolism takes place.'),
  dna: L('Ein ringförmiges Chromosom, frei im Plasma. Es gibt keinen Zellkern.', 'A ring-shaped chromosome, free in the cytoplasm. There is no nucleus.'),
  plasmid: L('Kleiner zusätzlicher DNA-Ring, er kann an andere Bakterien weitergegeben werden.', 'A small extra DNA ring; it can be passed on to other bacteria.'),
  ribosom: L('Stellen Proteine her. Sie sind anders gebaut als unsere.', 'Make proteins. They are built differently from ours.'),
  spikes: L('Passen nur an bestimmte Rezeptoren auf Wirtszellen.', 'Fit only certain receptors on host cells.'),
  huelle: L('Fetthaltige Hülle, sie stammt von der Wirtszelle. Nicht alle Viren haben eine.', 'Fatty envelope taken from the host cell. Not all viruses have one.'),
  kapsid: L('Gehäuse aus Proteinen, schützt das Erbgut.', 'A case of proteins that protects the genome.'),
  genom: L('DNA oder RNA. Ein Virus hat keine Ribosomen und keinen eigenen Stoffwechsel.', 'DNA or RNA. A virus has no ribosomes and no metabolism of its own.'),
};

export const PHASE: Record<Phase, BiText> = {
  anlauf: L('Anlauf', 'Lag phase'),
  teilung: L('Vermehrung', 'Growth phase'),
  stillstand: L('Stillstand', 'Stationary phase'),
  absterben: L('Absterben', 'Death phase'),
  ruhe: L('keine Vermehrung', 'no growth'),
};

export const PHASE_TEXT: Record<Phase, BiText> = {
  anlauf: L('Die Bakterien stellen sich um und wachsen, teilen sich aber noch kaum.', 'The bacteria adjust and grow, but hardly divide yet.'),
  teilung: L('Nach jeder Verdopplungszeit gibt es doppelt so viele.', 'After each doubling time there are twice as many.'),
  stillstand: L('Nährstoffe werden knapp und Abfälle häufen sich. Es entstehen etwa so viele, wie absterben.', 'Nutrients run short and waste builds up. About as many arise as die.'),
  absterben: L('Mehr Bakterien sterben ab, als neu entstehen.', 'More bacteria die than arise.'),
  ruhe: L('Bei dieser Temperatur teilen sich die Bakterien im Modell nicht. Sie sind nicht unbedingt tot.', 'At this temperature the bacteria do not divide in the model. They are not necessarily dead.'),
};

export const STEP: Record<Step, BiText> = {
  andocken: L('Andocken', 'Attachment'),
  eindringen: L('Eindringen', 'Entry'),
  umsteuern: L('Umsteuern', 'Takeover'),
  bauteile: L('Bauteile', 'Parts'),
  zusammenbau: L('Zusammenbau', 'Assembly'),
  freisetzen: L('Freisetzen', 'Release'),
};

export const STEP_TEXT: Record<Step, BiText> = {
  andocken: L('Die Stacheln passen wie ein Schlüssel an Rezeptoren der Zelle. Deshalb befällt ein Virus nur bestimmte Zellen.', 'The spikes fit receptors of the cell like a key. That is why a virus infects only certain cells.'),
  eindringen: L('Die Hülle verschmilzt mit der Membran. Das Kapsid gelangt hinein und gibt das Erbgut frei.', 'The envelope fuses with the membrane. The capsid gets inside and releases the genome.'),
  umsteuern: L('Das Erbgut des Virus wird abgelesen. Die Zelle stellt jetzt nach diesem Bauplan her.', 'The virus genome is read. The cell now produces according to this plan.'),
  bauteile: L('Die Ribosomen der Zelle bauen Virusproteine, und das Erbgut wird vielfach kopiert.', 'The ribosomes of the cell build virus proteins, and the genome is copied many times.'),
  zusammenbau: L('Kapside entstehen und nehmen je ein Erbgut auf.', 'Capsids form and each takes up one copy of the genome.'),
  freisetzen: L('Neue Viren schnüren sich ab und können weitere Zellen befallen. Die Wirtszelle wird oft geschädigt.', 'New viruses bud off and can infect further cells. The host cell is often damaged.'),
};

export interface ExampleInfo {
  name: BiText;
  short: BiText;
  where: BiText;
  text: BiText;
}

export const EXAMPLE: Record<Example, ExampleInfo> = {
  darm: { name: L('Darm', 'Intestine'), short: L('Darm', 'Gut'), where: L('Darmbakterien', 'Gut bacteria'), text: L('Im Dickdarm bauen sie unverdauliche Ballaststoffe ab und bilden unter anderem Vitamin K. Sie lassen wenig Platz für andere Keime.', 'In the large intestine they break down fibre and form vitamin K, among other things. They leave little room for other germs.') },
  joghurt: { name: L('Joghurt', 'Yoghurt'), short: L('Joghurt', 'Yoghurt'), where: L('Milchsäurebakterien', 'Lactic acid bacteria'), text: L('Sie bauen Milchzucker zu Milchsäure ab. Die Milch wird fest und säuerlich und hält länger.', 'They turn milk sugar into lactic acid. The milk thickens, turns sour and keeps longer.') },
  boden: { name: L('Boden', 'Soil'), short: L('Boden', 'Soil'), where: L('Zersetzer im Boden', 'Decomposers in the soil'), text: L('Zusammen mit Pilzen zersetzen sie totes Laub. Mineralstoffe stehen den Pflanzen wieder zur Verfügung.', 'Together with fungi they break down dead leaves. Minerals become available to plants again.') },
  knoellchen: { name: L('Wurzelknöllchen', 'Root nodules'), short: L('Knöllchen', 'Nodules'), where: L('Knöllchenbakterien', 'Rhizobia'), text: L('In den Wurzeln von Klee, Bohne und Erbse binden sie Stickstoff aus der Luft. Die Pflanze gibt ihnen Zucker.', 'In the roots of clover, beans and peas they fix nitrogen from the air. The plant gives them sugar.') },
  klaer: { name: L('Kläranlage', 'Sewage plant'), short: L('Klärwerk', 'Sewage'), where: L('Bakterien im Belebtschlamm', 'Bacteria in activated sludge'), text: L('Sie bauen Schmutzstoffe im Abwasser ab. Dafür wird Luft eingeblasen.', 'They break down pollutants in waste water. Air is blown in for this.') },
  haut: { name: L('Haut', 'Skin'), short: L('Haut', 'Skin'), where: L('Hautbakterien', 'Skin bacteria'), text: L('Auf gesunder Haut leben viele Bakterien. Sie gehören dazu und machen es anderen Keimen schwerer.', 'Many bacteria live on healthy skin. They belong there and make it harder for other germs.') },
  karies: { name: L('Karies', 'Tooth decay'), short: L('Karies', 'Caries'), where: L('Streptokokken im Zahnbelag', 'Streptococci in dental plaque'), text: L('Sie bauen Zucker zu Säure ab. Die Säure greift den Zahnschmelz an. Zähneputzen entfernt den Belag.', 'They turn sugar into acid. The acid attacks tooth enamel. Brushing removes the plaque.') },
  salmonellen: { name: L('Salmonellen', 'Salmonella'), short: L('Salmonellen', 'Salmonella'), where: L('Salmonellen in Lebensmitteln', 'Salmonella in food'), text: L('Sie können Durchfall auslösen, etwa durch rohe Eispeisen. Kühlen bremst ihre Vermehrung, gutes Erhitzen tötet sie ab.', 'They can cause diarrhoea, for example via raw egg dishes. Cooling slows their growth, thorough heating kills them.') },
};
