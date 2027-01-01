/** Texte für Bildschirmleser und Ansagen; Texte im Bild stehen bei den Ansichten. */
import { bioStrings } from '../../../sim-core/bio';

export const STRINGS = bioStrings({
  canvas: ['Zellatmung und Gärung', 'Cellular respiration and fermentation'],
  canvas_reise: ['Zelle mit Mitochondrium: der Weg der Glucose durch Glykolyse, CO₂-Abspaltung, Citratzyklus und Atmungskette, daneben die Bilanz je Glucose', 'Cell with a mitochondrion: the path of glucose through glycolysis, removal of CO₂, citric acid cycle and respiratory chain, next to it the balance per glucose'],
  canvas_kette: ['Innenmembran des Mitochondriums mit Elektronenkette, Protonenpumpen und ATP-Synthase, daneben vier Anzeigen', 'Inner membrane of the mitochondrion with electron chain, proton pumps and ATP synthase, next to it four gauges'],
  canvas_gaer: ['Glucose wird zu Pyruvat; je nach Weg folgen Zellatmung, Milchsäure oder Ethanol und Kohlenstoffdioxid. NADH wird dabei wieder zu NAD⁺', 'Glucose becomes pyruvate; depending on the pathway respiration, lactic acid or ethanol and carbon dioxide follow. NADH becomes NAD⁺ again'],
  canvas_bilanz: ['ATP-Münzen für Zellatmung und Gärung und der Anteil der Energie, der in ATP steckt', 'ATP coins for respiration and fermentation and the share of energy stored in ATP'],
  canvas_hefe: ['Flasche mit Hefelösung und Luftballon im Wasserbad, daneben das Volumen des Kohlenstoffdioxids über der Zeit', 'Bottle with yeast solution and balloon in a water bath, next to it the volume of carbon dioxide against time'],
  canvas_sport: ['Radfahrer und der Anteil der Zellatmung an der Energie, abhängig von der Dauer der Anstrengung', 'Cyclist and the share of respiration in the energy supply depending on the duration of the effort'],
  canvas_ueben: ['Übungsaufgabe zu Zellatmung und Gärung', 'Practice task on cellular respiration and fermentation'],
  sayGas: ['Nach 60 Minuten: etwa {n} mL Kohlenstoffdioxid.', 'After 60 minutes: about {n} mL of carbon dioxide.'],
  sayDone: ['Die Stunde ist um.', 'The hour is over.'],
});
