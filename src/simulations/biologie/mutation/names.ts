/** Namen, die Ansichten und Aufgaben teilen. */
import { L, type BiText } from '../../../sim-core/bio';
import type { ChromType, Effect, Kind, Plant } from './model';

export const KIND: Record<Kind, BiText> = { tausch: L('Tausch', 'Swap'), einschub: L('Einschub', 'Insertion'), verlust: L('Verlust', 'Deletion') };
export const EFFECT: Record<Effect, BiText> = {
  keine: L('keine Änderung', 'no change'),
  stumm: L('stille Mutation', 'silent mutation'),
  missense: L('Missense-Mutation', 'missense mutation'),
  nonsense: L('Nonsense-Mutation', 'nonsense mutation'),
  raster: L('Rastermutation', 'frameshift mutation'),
  start: L('Verlust des Startcodons', 'loss of the start codon'),
};
export const EFFECT_WHY: Record<Effect, BiText> = {
  keine: L('Die neue Base ist dieselbe wie vorher.', 'The new base is the same as before.'),
  stumm: L('Das neue Codon steht für dieselbe Aminosäure. Das Protein bleibt gleich.', 'The new codon stands for the same amino acid. The protein stays the same.'),
  missense: L('Eine Aminosäure ist ausgetauscht. Die Folge kann klein oder groß sein.', 'One amino acid is replaced. The effect can be small or large.'),
  nonsense: L('Ein Stoppcodon ist entstanden. Die Kette bricht zu früh ab.', 'A stop codon has appeared. The chain ends too early.'),
  start: L('Das Startcodon ATG ist zerstört. Im Modell entsteht kein Protein.', 'The start codon ATG is destroyed. In the model no protein is made.'),
  raster: L('Die Dreiergruppen sind verschoben. Dahinter ändern sich die Aminosäuren.', 'The groups of three are shifted. The amino acids behind change.'),
};
export const CHROM: Record<ChromType, { name: BiText; why: BiText; example: BiText; short: BiText }> = {
  verlust: { name: L('Verlust', 'Deletion'), short: L('Verlust', 'Deletion'), why: L('Ein Stück geht verloren. Die Gene darauf fehlen.', 'A piece is lost. The genes on it are missing.'), example: L('Beispiel: Katzenschrei-Syndrom, ein Stück am Chromosom 5 fehlt.', 'Example: cri-du-chat syndrome, a piece of chromosome 5 is missing.') },
  verdopplung: { name: L('Verdopplung', 'Duplication'), short: L('Doppelt', 'Double'), why: L('Ein Stück liegt zweimal hintereinander.', 'A piece is present twice in a row.'), example: L('Beispiel: schmale „Bar-Augen“ bei der Taufliege Drosophila.', 'Example: narrow “bar eyes” in the fruit fly Drosophila.') },
  umkehr: { name: L('Umkehr', 'Inversion'), short: L('Umkehr', 'Inversion'), why: L('Ein Stück dreht sich um. Alle Gene sind noch da.', 'A piece turns round. All genes are still there.'), example: L('Oft ohne sichtbare Folge, aber Probleme bei der Meiose sind möglich.', 'Often without visible effect, but problems in meiosis are possible.') },
  verlagerung: { name: L('Verlagerung', 'Translocation'), short: L('Umzug', 'Move'), why: L('Ein Stück wandert an ein anderes Chromosom.', 'A piece moves to another chromosome.'), example: L('Beispiel: Philadelphia-Chromosom bei einer Form von Blutkrebs. Dort tauschen zwei Chromosomen Stücke aus.', 'Example: the Philadelphia chromosome in one form of blood cancer. There two chromosomes swap pieces.') },
};
export const PLANT: Record<Plant, { title: BiText; wild: BiText; kultur: BiText }> = {
  erdbeere: { title: L('Erdbeere', 'Strawberry'), wild: L('Walderdbeere', 'wild strawberry'), kultur: L('Gartenerdbeere', 'garden strawberry') },
  banane: { title: L('Banane', 'Banana'), wild: L('Wildbanane', 'wild banana'), kultur: L('Kulturbanane', 'cultivated banana') },
};
