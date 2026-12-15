import { L } from './helpers';
import type { Subject } from './types';

/**
 * Chemie im Aufbau: versteckt (`hidden`), nur über den direkten Link erreichbar
 * (/de/chemie/, /en/chemistry/), `noindex`, nirgends verlinkt oder gezählt.
 * Öffentlich wird das Fach erst, wenn die meisten Lehrplanthemen abgedeckt sind.
 */
export const chemie: Subject = {
  id: 'chemie',
  slug: L('chemie', 'chemistry'),
  title: L('Chemie', 'Chemistry'),
  description: L(
    'Teilchenmodell, Atombau, Reaktionen und Gleichgewichte – in Vorbereitung.',
    'Particle model, atomic structure, reactions and equilibria – in preparation.',
  ),
  status: 'planned',
  hidden: true,
  // Rahmen mit allen 78 geplanten Simulationen aus docs/CHEMIE-PLAN.md (Stand 06.12.2026).
  // Wer eine Simulation fertig baut, ergänzt nur ihren Eintrag (status 'ready', slug,
  // summary, keywords); Bereiche und Themen bleiben, damit parallel nichts kollidiert.
  areas: [
    {
      id: 'stoffe-teilchen',
      slug: L('stoffe-und-teilchen', 'substances-and-particles'),
      title: L('Stoffe und Teilchen', 'Substances and particles'),
      description: L('Stoffeigenschaften, Teilchenmodell und Trennverfahren.', 'Properties of substances, the particle model and separation techniques.'),
      grades: [7, 10],
      kmk: [],
      topics: [
        {
          id: 'teilchen',
          title: L('Teilchenmodell', 'Particle model'),
          grades: [7, 8],
          simulations: [
            {
              // Nr. 37 in docs/CHEMIE-PLAN.md
              id: 'aggregatzustaende',
              status: 'ready',
              slug: L('aggregatzustaende', 'states-of-matter'),
              title: L('Teilchenmodell und Aggregatzustände', 'Particle model and states of matter'),
              summary: L(
                'Wasser, Stickstoff, Eisen oder Trockeneis erwärmen und abkühlen: Die Teilchen zeigen, was beim Schmelzen, Sieden und Sublimieren passiert. Stoffe an Schmelz- und Siedetemperatur erkennen, die sechs Übergänge mit Alltagsbeispielen.',
                'Heat and cool water, nitrogen, iron or dry ice: the particles show what happens when melting, boiling and subliming. Identify substances by their melting and boiling points, and the six changes of state with everyday examples.',
              ),
              grades: [5, 8],
              keywords: L(
                ['Aggregatzustand', 'Teilchenmodell', 'fest', 'flüssig', 'gasförmig', 'Schmelztemperatur', 'Siedetemperatur', 'Schmelzen', 'Erstarren', 'Verdampfen', 'Kondensieren', 'Sublimieren', 'Resublimieren', 'Trockeneis', 'Stoffeigenschaft'],
                ['state of matter', 'particle model', 'solid', 'liquid', 'gas', 'melting point', 'boiling point', 'melting', 'freezing', 'evaporating', 'condensing', 'sublimation', 'deposition', 'dry ice', 'property of a substance'],
              ),
            },
            {
              // Nr. 38 in docs/CHEMIE-PLAN.md
              id: 'loesen-diffusion',
              status: 'ready',
              slug: L('loesen-diffusion', 'dissolving-diffusion'),
              title: L('Lösen und Diffusion', 'Dissolving and diffusion'),
              summary: L(
                'Zucker löst sich im Teilchenbild: warm, als Pulver und mit Rühren schneller. Bromdampf und Farbstoff mischen sich ohne Rühren – im Vakuum, in Luft und in Wasser verschieden schnell. Löslichkeit, Sättigung, Bodensatz und Massenerhaltung.',
                'Sugar dissolves in the particle picture: faster when warm, as powder and with stirring. Bromine vapour and dye mix without stirring – at different speeds in a vacuum, in air and in water. Solubility, saturation, undissolved solid and conservation of mass.',
              ),
              grades: [5, 8],
              keywords: L(
                ['Lösen', 'Lösung', 'Diffusion', 'Teilchenmodell', 'Löslichkeit', 'gesättigt', 'Bodensatz', 'Massenanteil', 'Zucker', 'Kochsalz', 'Kaliumnitrat', 'Brom', 'Vakuum', 'Kristallisation'],
                ['dissolving', 'solution', 'diffusion', 'particle model', 'solubility', 'saturated', 'undissolved solid', 'mass fraction', 'sugar', 'table salt', 'potassium nitrate', 'bromine', 'vacuum', 'crystallisation'],
              ),
            },
            {
              // Nr. 89 in docs/CHEMIE-PLAN.md
              id: 'kristalle',
              status: 'ready',
              slug: L('kristalle', 'crystals'),
              title: L('Kristalle', 'Crystals'),
              summary: L(
                'Kristalle aus Kochsalz, Alaun und Zucker wachsen lassen – durch Verdunsten oder Abkühlen, langsam oder schnell. Lösen bis zum Bodensatz, Kristallformen unter der Lupe und im Teilchenbild: Schicht für Schicht wächst das Gitter.',
                'Grow crystals of table salt, alum and sugar – by evaporating or cooling, slowly or quickly. Dissolve until some stays at the bottom, crystal shapes under the magnifier and in the particle model: the lattice grows layer by layer.',
              ),
              grades: [5, 7],
              keywords: L(
                ['Kristall', 'Kristalle züchten', 'Kristallform', 'Kochsalz', 'Alaun', 'Kandis', 'Zucker', 'Verdunsten', 'Abkühlen', 'gesättigte Lösung', 'Bodensatz', 'Löslichkeit', 'Impfkristall', 'Würfel', 'Oktaeder', 'Achtflächner', 'Gitter', 'Teilchenmodell', 'Schneeflocke'],
                ['crystal', 'growing crystals', 'crystal shape', 'table salt', 'alum', 'rock candy', 'sugar', 'evaporating', 'cooling', 'saturated solution', 'undissolved solid', 'solubility', 'seed crystal', 'cube', 'octahedron', 'lattice', 'particle model', 'snowflake'],
              ),
            },
          ],
        },
        {
          id: 'stoffe',
          title: L('Stoffe und ihre Eigenschaften', 'Substances and their properties'),
          grades: [7, 10],
          simulations: [
            {
              // Nr. 85 in docs/CHEMIE-PLAN.md
              id: 'luft',
              status: 'ready',
              slug: L('luft', 'air'),
              title: L('Luft und ihre Bestandteile', 'Air and what it is made of'),
              summary: L(
                'Woraus besteht Luft? Als Kreis, Balken und 100 Teilchen. Sauerstoff mit dem Glimmspan und Kohlenstoffdioxid mit Kalkwasser nachweisen, Einatemluft und Ausatemluft vergleichen und eine Kerze unter dem Glas beobachten. Erst vermuten, dann prüfen.',
                'What is air made of? As a pie, bars and 100 particles. Test for oxygen with a glowing splint and for carbon dioxide with limewater, compare inhaled and exhaled air and watch a candle under a glass. Guess first, then test.',
              ),
              grades: [5, 7],
              keywords: L(
                ['Luft', 'Zusammensetzung der Luft', 'Stoffgemisch', 'Stickstoff', 'Sauerstoff', 'Argon', 'Kohlenstoffdioxid', 'Glimmspanprobe', 'Glimmspan', 'Kalkwasser', 'Kalkwasserprobe', 'Ausatemluft', 'Einatemluft', 'Atmung', 'Kerze', 'Kerze unter dem Glas', 'Gasnachweis', 'Volumenanteil'],
                ['air', 'composition of air', 'mixture', 'nitrogen', 'oxygen', 'argon', 'carbon dioxide', 'glowing splint test', 'glowing splint', 'limewater', 'limewater test', 'exhaled air', 'inhaled air', 'breathing', 'candle', 'candle under a glass', 'gas test', 'percentage by volume'],
              ),
            },
            {
              // Nr. 39 in docs/CHEMIE-PLAN.md
              id: 'stoffeigenschaften',
              status: 'ready',
              slug: L('stoffeigenschaften', 'properties-of-substances'),
              title: L('Stoffeigenschaften', 'Properties of substances'),
              summary: L(
                'Eine unbekannte Probe im Labor untersuchen: Dichte messen, erhitzen, Leitfähigkeit, Löslichkeit, Magnet und Brennprobe. Nach jedem Versuch bleiben weniger Stoffe übrig. Eine Tabelle vergleicht 13 Stoffe; Übungsaufgaben.',
                'Examine an unknown sample in the lab: measure density, heat it, test conductivity, solubility, magnetism and burning. After each test fewer substances remain. Plus a comparison table of 13 substances and practice tasks.',
              ),
              grades: [5, 8],
              keywords: L(
                ['Stoffeigenschaften', 'Dichte', 'Schmelztemperatur', 'Siedetemperatur', 'elektrische Leitfähigkeit', 'Löslichkeit', 'Magnetismus', 'Brennbarkeit', 'Steckbrief', 'Stoffgruppen', 'Metalle', 'salzartige Stoffe', 'Reinstoff', 'Gemisch'],
                ['properties of substances', 'density', 'melting point', 'boiling point', 'electrical conductivity', 'solubility', 'magnetism', 'flammability', 'profile', 'groups of substances', 'metals', 'salts', 'pure substance', 'mixture'],
              ),
            },
            {
              // Nr. 40 in docs/CHEMIE-PLAN.md
              id: 'trennverfahren',
              status: 'ready',
              slug: L('trennverfahren', 'separation-techniques'),
              title: L('Trennverfahren', 'Separation techniques'),
              summary: L(
                'Gemische Schritt für Schritt in Reinstoffe trennen: sieben, Magnet, lösen, dekantieren, filtrieren, Scheidetrichter, eindampfen und destillieren. Welche Stoffeigenschaft nutzt jedes Verfahren, und wie kurz geht der Trennweg?',
                'Separate mixtures into pure substances step by step: sieving, magnet, dissolving, decanting, filtering, separating funnel, evaporating and distilling. Which property does each method use, and how short can the way be?',
              ),
              grades: [5, 8],
              keywords: L(
                ['Trennverfahren', 'Gemisch', 'Reinstoff', 'Sieben', 'Dekantieren', 'Filtrieren', 'Eindampfen', 'Destillieren', 'Scheidetrichter', 'Magnettrennung', 'Suspension', 'Emulsion', 'Lösung', 'Gemenge', 'Filtrat', 'Destillat'],
                ['separation techniques', 'mixture', 'pure substance', 'sieving', 'decanting', 'filtering', 'evaporating', 'distilling', 'separating funnel', 'magnetic separation', 'suspension', 'emulsion', 'solution', 'filtrate', 'distillate'],
              ),
            },
            {
              // Nr. 86 in docs/CHEMIE-PLAN.md
              id: 'naehrstoffe',
              status: 'ready',
              slug: L('naehrstoffe', 'nutrients'),
              title: L('Nährstoffe nachweisen', 'Testing food for nutrients'),
              summary: L(
                'Lebensmittel untersuchen wie im Labor: Stärke mit Iod-Kaliumiodid-Lösung, Fett mit der Fettfleckprobe, Traubenzucker mit dem Teststreifen. Erst vermuten, dann prüfen. Und beim Brennwert: Warum liefern Nüsse mehr Energie als Gummibärchen?',
                'Test food like in the lab: starch with iodine solution, fat with the grease-spot test, glucose with a test strip. Guess first, then test. Plus the energy value: why do nuts give more energy than gummy bears?',
              ),
              grades: [5, 7],
              keywords: L(
                ['Nährstoffe', 'Nährstoffnachweis', 'Stärke', 'Stärkenachweis', 'Iod-Kaliumiodid-Lösung', 'Lugolsche Lösung', 'Fettfleckprobe', 'Fett', 'Traubenzucker', 'Glucose', 'Teststreifen', 'Kohlenhydrate', 'Eiweiß', 'Brennwert', 'Kilojoule', 'Kalorien', 'Nährwerttabelle', 'Blindprobe', 'Lebensmittel'],
                ['nutrients', 'food tests', 'starch', 'starch test', 'iodine solution', "Lugol's iodine", 'grease-spot test', 'fat', 'glucose', 'test strip', 'carbohydrates', 'protein', 'energy value', 'kilojoule', 'calories', 'nutrition label', 'blank test', 'food'],
              ),
            },
            {
              // Nr. 91 in docs/CHEMIE-PLAN.md
              id: 'gefahrstoffe',
              status: 'ready',
              slug: L('gefahrstoffe', 'hazardous-substances'),
              title: L('Gefahrstoffe und Kennzeichnung', 'Hazardous substances and labelling'),
              summary: L(
                'Die neun GHS-Piktogramme und Signalwörter an Haushalts- und Laborstoffen zuordnen, Giftigkeit als LD50 auf eine Körpermasse hochrechnen und auf einer Log-Skala vergleichen, und verstehen, warum eine Explosion gefährlich ist: wenig Feststoff, sehr schnell sehr viel Gas. Mit Aufgaben.',
                'Match the nine GHS pictograms and signal words to household and laboratory substances, scale toxicity up as an LD50 to a body mass and compare it on a log scale, and understand why an explosion is dangerous: a little solid, very quickly a lot of gas. With tasks.',
              ),
              grades: [7, 10],
              keywords: L(
                ['Gefahrstoffe', 'Kennzeichnung', 'GHS', 'Piktogramm', 'Gefahrensymbol', 'Signalwort', 'Gefahr', 'Achtung', 'H-Sätze', 'CLP', 'LD50', 'Giftigkeit', 'Toxizität', 'Dosis macht das Gift', 'ätzend', 'entzündbar', 'giftig', 'Explosion', 'Sprengstoff', 'Airbag', 'Staubexplosion', 'Sicherheit im Labor'],
                ['hazardous substances', 'labelling', 'GHS', 'pictogram', 'hazard symbol', 'signal word', 'danger', 'warning', 'H statements', 'CLP', 'LD50', 'toxicity', 'dose makes the poison', 'corrosive', 'flammable', 'toxic', 'explosion', 'explosive', 'airbag', 'dust explosion', 'lab safety'],
              ),
            },
            {
              // Nr. 41 in docs/CHEMIE-PLAN.md
              id: 'chromatografie',
              status: 'ready',
              slug: L('chromatografie', 'chromatography'),
              title: L('Chromatografie', 'Chromatography'),
              summary: L(
                'Filzstiftfarben und Lebensmittelfarben auf Papier trennen, Rf-Werte messen und Stoffe mit Vergleichsproben erkennen. Im Teilchenbild: Haften und Wandern. Vertiefung: Fließmittel für Blattfarbstoffe wählen und Gaschromatogramme lesen.',
                'Separate felt-tip and food colours on paper, measure Rf values and identify substances with references. In the particle picture: sticking and moving. Advanced: choose a solvent for leaf pigments and read gas chromatograms.',
              ),
              grades: [7, 13],
              keywords: L(
                ['Chromatografie', 'Papierchromatografie', 'Dünnschichtchromatografie', 'Gaschromatografie', 'Rf-Wert', 'Fließmittel', 'stationäre Phase', 'mobile Phase', 'Startlinie', 'Front', 'Blattfarbstoffe', 'Chlorophyll', 'Retentionszeit', 'Gemisch', 'Trennverfahren'],
                ['chromatography', 'paper chromatography', 'thin-layer chromatography', 'gas chromatography', 'Rf value', 'solvent', 'stationary phase', 'mobile phase', 'start line', 'solvent front', 'leaf pigments', 'chlorophyll', 'retention time', 'mixture', 'separation'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'chemische-reaktion',
      slug: L('chemische-reaktion', 'chemical-reaction'),
      title: L('Chemische Reaktion', 'Chemical reactions'),
      description: L('Merkmale chemischer Reaktionen, Reaktionsgleichungen und Stoffmengen.', 'Characteristics of chemical reactions, equations and amounts of substance.'),
      grades: [7, 10],
      kmk: [],
      topics: [
        {
          id: 'reaktion',
          title: L('Merkmale und Gleichungen', 'Characteristics and equations'),
          grades: [7, 10],
          simulations: [
            {
              // Nr. 87 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'stoffumwandlung',
              status: 'ready',
              slug: L('stoffe-veraendern-sich', 'changes-of-substances'),
              title: L('Stoffe verändern sich', 'Substances change'),
              summary: L(
                'Kerze, Rosten, Brausetablette und Zucker erhitzen gegen Schmelzen, Lösen und Mischen: Entsteht ein neuer Stoff? Erst vermuten, dann die Eigenschaften vorher und nachher vergleichen. Zwölf Alltagskarten sortieren, Kennzeichen prüfen (Blasen sind kein Beweis), im Teilchenbild und auf der Waage nachsehen.',
                'Candle, rusting, a fizzy tablet and heating sugar versus melting, dissolving and mixing: does a new substance form? Predict first, then compare the properties before and after. Sort twelve everyday cards, check the signs (bubbles are no proof), look at the particle picture and the balance.',
              ),
              grades: [5, 6],
              keywords: L(
                ['Stoffumwandlung', 'chemische Reaktion', 'neuer Stoff', 'Kennzeichen', 'Eigenschaften', 'Schmelzen', 'Lösen', 'Mischen', 'Rosten', 'Kerze', 'Brausetablette', 'Zucker', 'Karamell', 'Teilchenmodell', 'Waage', 'Energie'],
                ['change of substance', 'chemical reaction', 'new substance', 'signs', 'properties', 'melting', 'dissolving', 'mixing', 'rusting', 'candle', 'fizzy tablet', 'sugar', 'caramel', 'particle model', 'balance', 'energy'],
              ),
            },
            {
              // Nr. 92 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'zellatmung-fotosynthese',
              status: 'ready',
              slug: L('zellatmung-und-fotosynthese', 'respiration-and-photosynthesis'),
              title: L('Zellatmung und Fotosynthese', 'Cellular respiration and photosynthesis'),
              summary: L(
                'Blatt und Maus tauschen Sauerstoff und Kohlenstoffdioxid aus: Fotosynthese und Zellatmung als Wortgleichung und Teilchenbild (Atome zählen). Wasserpest unter der Lampe: Gasbläschen, Glimmspanprobe, Energie von Licht zu Wärme und Bewegung, Kalkwasser an der Atemluft. Mit Aufgaben.',
                'Leaf and mouse exchange oxygen and carbon dioxide: photosynthesis and cellular respiration as word equation and particle picture (counting atoms). Waterweed under a lamp: gas bubbles, glowing-splint test, energy from light to heat and movement, limewater with breath. With tasks.',
              ),
              grades: [5, 7],
              keywords: L(
                ['Zellatmung', 'Fotosynthese', 'Photosynthese', 'Traubenzucker', 'Glucose', 'Sauerstoff', 'Kohlenstoffdioxid', 'Chloroplasten', 'Wasserpest', 'Gasbläschen', 'Glimmspanprobe', 'Kalkwasser', 'Ausatemluft', 'Energie', 'Wärme', 'Atmung', 'Pflanzen atmen', 'Teilchenbild'],
                ['cellular respiration', 'photosynthesis', 'glucose', 'oxygen', 'carbon dioxide', 'chloroplasts', 'waterweed', 'gas bubbles', 'glowing splint test', 'limewater', 'exhaled air', 'energy', 'heat', 'breathing', 'plants respire', 'particle picture'],
              ),
            },
            {
              // Nr. 42 in docs/CHEMIE-PLAN.md
              id: 'chemische-reaktion',
              status: 'ready',
              slug: L('merkmale-chemische-reaktion', 'characteristics-chemical-reaction'),
              title: L('Merkmale der chemischen Reaktion', 'Characteristics of a chemical reaction'),
              summary: L(
                'Eisen und Schwefel, Magnesium, Silberoxid und Kupfercarbonat erhitzen: Es entstehen neue Stoffe mit neuen Eigenschaften, Energie wird abgegeben oder aufgenommen. Brenner weg – läuft es weiter? Im Teilchenbild ordnen sich die Atome neu, im Energiediagramm braucht jede Reaktion einen Anstoß.',
                'Heat iron and sulfur, magnesium, silver oxide and copper carbonate: new substances with new properties form, energy is given off or taken in. Burner away – does it keep going? In the particle picture the atoms are rearranged; in the energy diagram every reaction needs a push.',
              ),
              grades: [7, 8],
              keywords: L(
                ['chemische Reaktion', 'Stoffumwandlung', 'Energieumsatz', 'exotherm', 'endotherm', 'Aktivierungsenergie', 'Edukte', 'Produkte', 'Eisensulfid', 'Gemisch', 'Verbindung', 'Wortgleichung', 'Aggregatzustand', 'Zersetzung', 'Magnesium'],
                ['chemical reaction', 'change of substance', 'energy change', 'exothermic', 'endothermic', 'activation energy', 'reactants', 'products', 'iron sulfide', 'mixture', 'compound', 'word equation', 'state of matter', 'decomposition', 'magnesium'],
              ),
            },
            {
              // Nr. 43 in docs/CHEMIE-PLAN.md
              id: 'massenerhaltung',
              status: 'ready',
              slug: L('erhaltung-der-masse', 'conservation-of-mass'),
              title: L('Gesetz von der Erhaltung der Masse', 'Law of conservation of mass'),
              summary: L(
                'Stahlwolle, Kerze, Brausetablette und Fällung auf der Digitalwaage – offen und geschlossen. Warum wird verbrannte Stahlwolle schwerer und die Kerze leichter? Im Teilchenbild nach Dalton zählst du Atome und addierst ihre Massen; Elemente verbinden sich in festen Massenverhältnissen.',
                'Steel wool, a candle, a fizzy tablet and a precipitation on the digital balance – open and closed. Why does burnt steel wool get heavier and the candle lighter? In Dalton’s particle picture you count atoms and add their masses; elements combine in fixed mass ratios.',
              ),
              grades: [7, 9],
              keywords: L(
                ['Massenerhaltung', 'Lavoisier', 'Dalton', 'Atommodell', 'Atommasse', 'Digitalwaage', 'offenes System', 'geschlossenes System', 'konstante Massenverhältnisse', 'Überschuss', 'Stahlwolle'],
                ['conservation of mass', 'Lavoisier', 'Dalton', 'atomic model', 'atomic mass', 'digital balance', 'open system', 'closed system', 'constant mass ratios', 'excess', 'steel wool'],
              ),
            },
            {
              // Nr. 60 in docs/CHEMIE-PLAN.md
              id: 'verbrennung',
              status: 'ready',
              slug: L('verbrennung', 'combustion'),
              title: L('Verbrennung und Oxidation', 'Combustion and oxidation'),
              summary: L(
                'Kerze unter dem Glas, Fettbrand und Löschdecke: Das Branddreieck zeigt, welche Bedingung jede Löschmaßnahme aufhebt. Eisennagel, Eisenwolle und Eisenpulver in der Brennerflamme machen den Zerteilungsgrad sichtbar. Magnesium, Eisen, Kupfer, Holzkohle und Schwefel verbrennen in Sauerstoff zu Oxiden, mit Gleichung, Massenbilanz und Indikator. Im Kolbenprober bindet glühendes Kupfer den Sauerstoff der Luft.',
                'A candle under a glass, a fat fire and a fire blanket: the fire triangle shows which condition each method removes. An iron nail, steel wool and iron powder in the burner flame make the degree of division visible. Magnesium, iron, copper, charcoal and sulfur burn in oxygen to oxides, with equation, mass balance and indicator. In the gas syringe glowing copper binds the oxygen of the air.',
              ),
              grades: [7, 8],
              keywords: L(
                ['Verbrennung', 'Oxidation', 'Oxid', 'Branddreieck', 'Brennstoff', 'Sauerstoff', 'Zündtemperatur', 'Löschen', 'Fettbrand', 'Fettexplosion', 'Zerteilungsgrad', 'Oberfläche', 'Staubexplosion', 'Metalloxid', 'Nichtmetalloxid', 'Magnesiumoxid', 'Kupferoxid', 'Kohlenstoffdioxid', 'Schwefeldioxid', 'Luft', 'Stickstoff', 'Kolbenprober', 'Glimmspanprobe', 'Massenzunahme'],
                ['combustion', 'oxidation', 'oxide', 'fire triangle', 'fuel', 'oxygen', 'ignition temperature', 'extinguishing', 'fat fire', 'fat explosion', 'degree of division', 'surface area', 'dust explosion', 'metal oxide', 'non-metal oxide', 'magnesium oxide', 'copper oxide', 'carbon dioxide', 'sulfur dioxide', 'air', 'nitrogen', 'gas syringe', 'glowing splint test', 'mass increase'],
              ),
            },
            {
              // Nr. 44 in docs/CHEMIE-PLAN.md
              id: 'reaktionsgleichung',
              status: 'ready',
              slug: L('reaktionsgleichungen', 'chemical-equations'),
              title: L('Reaktionsgleichungen aufstellen', 'Writing chemical equations'),
              summary: L(
                'Von der Wortgleichung zur Formelgleichung: Koeffizienten mit + und − ändern, bis links und rechts gleich viele Atome stehen. Das Teilchenbild zeigt, wie sich die Atome neu verbinden. Warum darf man den Index nicht ändern? Eigene Gleichungen prüfen und üben.',
                'From the word equation to the chemical equation: change the coefficients with + and − until both sides have equally many atoms. The particle picture shows how the atoms join up anew. Why must you not change a subscript? Check your own equations and practise.',
              ),
              grades: [7, 9],
              keywords: L(
                ['Reaktionsgleichung', 'Formelgleichung', 'Wortgleichung', 'Koeffizient', 'Index', 'ausgleichen', 'Atombilanz', 'Edukte', 'Produkte', 'Verbrennung', 'Knallgas', 'Thermit'],
                ['chemical equation', 'balanced equation', 'word equation', 'coefficient', 'subscript', 'balancing', 'atom balance', 'reactants', 'products', 'combustion', 'oxyhydrogen', 'thermite'],
              ),
            },
            {
              // Nr. 63 in docs/CHEMIE-PLAN.md
              id: 'nachweise',
              status: 'ready',
              slug: L('nachweise', 'chemical-tests'),
              title: L('Nachweisreaktionen', 'Chemical tests'),
              summary: L(
                'Glimmspan-, Knallgas- und Kalkwasserprobe für Gase, Wassernachweis mit Kupfersulfat, Halogenide mit Silbernitrat, Sulfat mit Bariumchlorid und Flammenfärbung – an bekannten und unbekannten Proben. Mit Aufgaben.',
                'Glowing splint, squeaky pop and limewater tests for gases, water test with copper sulfate, halides with silver nitrate, sulfate with barium chloride and flame tests – on known and unknown samples. With tasks.',
              ),
              grades: [7, 13],
              keywords: L(
                ['Nachweisreaktion', 'Glimmspanprobe', 'Knallgasprobe', 'Kalkwasser', 'Kupfersulfat', 'Silbernitrat', 'Chlorid', 'Bariumchlorid', 'Sulfat', 'Flammenfärbung', 'Niederschlag'],
                ['chemical test', 'glowing splint', 'squeaky pop test', 'limewater', 'copper sulfate', 'silver nitrate', 'chloride', 'barium chloride', 'sulfate', 'flame test', 'precipitate'],
              ),
            },
            {
              // Nr. 99 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'technische-verfahren',
              status: 'ready',
              slug: L('technische-verfahren', 'industrial-processes'),
              title: L('Technische Verfahren', 'Industrial processes'),
              summary: L(
                'Vom Reagenzglas zum Reaktor: Ausbeute aus Massenverhältnissen (Kalkbrennen, Eisen, Kupfer) mit drei Verlustgründen, Energiebilanz eines Kalkofens mit Dämmung und Wärmerückgewinnung als Sankey-Bild und Gegenstromprinzip am Wärmetauscher mit Temperaturverlauf. Mit Aufgaben.',
                'From test tube to reactor: yield from mass ratios (burning lime, iron, copper) with three reasons for losses, the energy balance of a lime kiln with insulation and heat recovery as a Sankey diagram, and the countercurrent principle at a heat exchanger with its temperature profile. With tasks.',
              ),
              grades: [7, 9],
              keywords: L(
                ['technische Verfahren', 'Ausbeute', 'theoretische Ausbeute', 'Umsatz', 'Nebenreaktion', 'Verlust', 'Energiebilanz', 'Wirkungsgrad', 'Abwärme', 'Wärmerückgewinnung', 'Sankey-Diagramm', 'Gegenstromprinzip', 'Gleichstrom', 'Wärmetauscher', 'Kalkofen', 'Hochofen', 'kontinuierlich', 'Batch'],
                ['industrial process', 'yield', 'theoretical yield', 'conversion', 'side reaction', 'loss', 'energy balance', 'efficiency', 'waste heat', 'heat recovery', 'Sankey diagram', 'countercurrent principle', 'cocurrent', 'heat exchanger', 'lime kiln', 'blast furnace', 'continuous', 'batch'],
              ),
            },
          ],
        },
        {
          id: 'stoffmengen',
          title: L('Stoffmenge und Konzentration', 'Amount of substance and concentration'),
          grades: [8, 10],
          simulations: [
            {
              // Nr. 55 in docs/CHEMIE-PLAN.md
              id: 'stoffmenge',
              status: 'ready',
              slug: L('stoffmenge', 'amount-of-substance'),
              title: L('Stoffmenge und molare Masse', 'Amount of substance and molar mass'),
              summary: L(
                'Teilchen kann man nicht zählen, aber wiegen: von der Masse über die molare Masse zur Stoffmenge und Teilchenzahl. 1 mol verschiedener Stoffe im Größenvergleich, molare Masse aus jeder Summenformel und Aufgaben.',
                'You cannot count particles, but you can weigh them: from mass via molar mass to amount and number of particles. 1 mol of different substances compared, molar mass from any formula, and tasks.',
              ),
              grades: [8, 11],
              keywords: L(
                ['Stoffmenge', 'Mol', 'molare Masse', 'Avogadro-Konstante', 'Teilchenzahl', 'Atommasse', 'Summenformel', 'n = m/M', 'Massenanteil', 'Formeleinheit'],
                ['amount of substance', 'mole', 'molar mass', 'Avogadro constant', 'number of particles', 'atomic mass', 'molecular formula', 'n = m/M', 'mass fraction', 'formula unit'],
              ),
            },
            {
              // Nr. 56 in docs/CHEMIE-PLAN.md
              id: 'konzentration',
              status: 'ready',
              slug: L('konzentration', 'concentration'),
              title: L('Konzentration', 'Concentration'),
              summary: L(
                'Lösungen ansetzen und verdünnen: Massenkonzentration in g/L, Stoffmengenkonzentration in mol/L und c₁ · V₁ = c₂ · V₂. Mit Lupe auf die gelösten Teilchen, Konzentrationen aus dem Alltag und Aufgaben.',
                'Make and dilute solutions: mass concentration in g/L, molar concentration in mol/L and c₁ · V₁ = c₂ · V₂. With a magnifier on the dissolved particles, everyday concentrations and tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Konzentration', 'Stoffmengenkonzentration', 'Massenkonzentration', 'Molarität', 'mol/L', 'g/L', 'Massenanteil', 'Verdünnen', 'Verdünnungsfaktor', 'Messkolben', 'Pipette', 'Lösung ansetzen', 'Maßlösung'],
                ['concentration', 'molar concentration', 'mass concentration', 'molarity', 'mol/L', 'g/L', 'mass fraction', 'dilution', 'dilution factor', 'volumetric flask', 'pipette', 'making a solution', 'standard solution'],
              ),
            },
            {
              // Nr. 57 in docs/CHEMIE-PLAN.md
              id: 'molares-volumen',
              status: 'ready',
              slug: L('molares-volumen', 'molar-volume'),
              title: L('Molares Volumen', 'Molar volume'),
              summary: L(
                '1 mol jedes Gases nimmt bei gleicher Temperatur und gleichem Druck dasselbe Volumen ein: etwa 24 L bei 20 °C. Ballons, die steigen oder sinken, ein Gas wiegen, der Satz von Avogadro mit bewegten Teilchen und Aufgaben.',
                '1 mol of any gas takes up the same volume at the same temperature and pressure: about 24 L at 20 °C. Balloons that rise or sink, weighing a gas, Avogadro’s law with moving particles, and tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['molares Volumen', 'Satz von Avogadro', 'Gasvolumen', '22,4 L/mol', 'Normbedingungen', 'Gasdichte', 'Kolbenprober', 'Gaswägekugel', 'ideales Gas', 'Stoffmenge'],
                ['molar volume', 'Avogadro’s law', 'gas volume', '22.4 L/mol', 'standard conditions', 'gas density', 'gas syringe', 'gas bulb', 'ideal gas', 'amount of substance'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'atombau-bindung',
      slug: L('atombau-und-bindung', 'atoms-and-bonding'),
      title: L('Atombau und Bindung', 'Atomic structure and bonding'),
      description: L('Vom Atomkern bis zu den Kräften zwischen Molekülen.', 'From the nucleus to the forces between molecules.'),
      grades: [8, 13],
      kmk: [],
      topics: [
        {
          id: 'atombau',
          title: L('Atombau und Periodensystem', 'Atomic structure and periodic table'),
          grades: [8, 9],
          simulations: [
            {
              // Nr. 45 in docs/CHEMIE-PLAN.md
              id: 'atombau',
              status: 'ready',
              slug: L('atombau', 'atomic-structure'),
              title: L('Atombau: Kern und Hülle', 'Atomic structure: nucleus and shell'),
              summary: L(
                'Rutherfords Streuversuch mit Goldfolie und Leuchtschirm, ein Atom aus Protonen, Neutronen und Elektronen selbst bauen, Isotope mit Massenspektrum und mittlerer Atommasse und der Größenvergleich vom Stecknadelkopf im Stadion.',
                'Rutherford’s scattering experiment with gold foil and screen, building an atom from protons, neutrons and electrons, isotopes with mass spectrum and average atomic mass, and the size comparison of a pinhead in a stadium.',
              ),
              grades: [7, 10],
              keywords: L(
                ['Atombau', 'Atomkern', 'Atomhülle', 'Proton', 'Neutron', 'Elektron', 'Rutherford', 'Streuversuch', 'Goldfolie', 'Kern-Hülle-Modell', 'Ordnungszahl', 'Massenzahl', 'Isotop', 'Ion', 'mittlere Atommasse', 'Massenspektrum'],
                ['atomic structure', 'nucleus', 'electron shell', 'proton', 'neutron', 'electron', 'Rutherford', 'scattering experiment', 'gold foil', 'nuclear model', 'atomic number', 'mass number', 'isotope', 'ion', 'average atomic mass', 'mass spectrum'],
              ),
            },
            {
              // Nr. 46 in docs/CHEMIE-PLAN.md
              id: 'schalenmodell',
              status: 'ready',
              slug: L('schalenmodell', 'shell-model'),
              title: L('Schalenmodell', 'Shell model'),
              summary: L(
                'Elektronen von Wasserstoff bis Calcium auf die Schalen K, L, M und N setzen, Periode, Hauptgruppe und Lewis-Punkte ablesen, den Sprung in den Ionisierungsenergien finden und Ionen mit Edelgaskonfiguration bilden.',
                'Placing the electrons of hydrogen to calcium on the shells K, L, M and N, reading off period, main group and Lewis dots, finding the jump in the ionisation energies and forming ions with a noble gas configuration.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Schalenmodell', 'Elektronenschale', 'Energiestufe', 'Elektronenverteilung', 'Valenzelektronen', 'Außenelektronen', 'Lewis-Schreibweise', 'Ionisierungsenergie', 'Edelgaskonfiguration', 'Oktettregel', 'Ion', 'Kation', 'Anion', 'Periode', 'Hauptgruppe'],
                ['shell model', 'electron shell', 'energy level', 'electron distribution', 'valence electrons', 'outer electrons', 'Lewis notation', 'ionisation energy', 'noble gas configuration', 'octet rule', 'ion', 'cation', 'anion', 'period', 'main group'],
              ),
            },
            {
              // Nr. 47 in docs/CHEMIE-PLAN.md
              id: 'periodensystem',
              status: 'ready',
              slug: L('periodensystem', 'periodic-table'),
              title: L('Interaktives Periodensystem', 'Interactive periodic table'),
              summary: L(
                'Alle 118 Elemente antippen: Schalenmodell, Konfiguration, Trends mit Begründung, Elementfamilien im Versuch, Ionenladung und Salzformeln ablesen, üben.',
                'Tap all 118 elements: shell model, configuration, trends with reasons, element groups in experiments, reading off ion charges and salt formulas, practice.',
              ),
              grades: [8, 13],
              keywords: L(
                ['Periodensystem', 'Ordnungszahl', 'Periode', 'Hauptgruppe', 'Valenzelektronen', 'Schalenmodell', 'Elektronenkonfiguration', 'Ionisierungsenergie', 'Elektronegativität', 'Atomradius', 'Alkalimetalle', 'Halogene', 'Edelgase', 'Ionenladung', 'Mendelejew'],
                ['periodic table', 'atomic number', 'period', 'main group', 'valence electrons', 'shell model', 'electron configuration', 'ionisation energy', 'electronegativity', 'atomic radius', 'alkali metals', 'halogens', 'noble gases', 'ion charge', 'Mendeleev'],
              ),
            },
            {
              // Nr. 90 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'massenspektrometrie',
              status: 'ready',
              slug: L('massenspektrometrie', 'mass-spectrometry'),
              title: L('Massenspektrometrie', 'Mass spectrometry'),
              summary: L(
                'Ein Sektorfeld-Massenspektrometer bedienen: Ionen beschleunigen und im Magnetfeld ablenken, das Spektrum Peak für Peak aufnehmen. Isotope und mittlere Atommasse, Isotopenmuster von Chlor und Brom, Molekül-Ion und Bruchstücke organischer Moleküle, Isomere unterscheiden. Mit Aufgaben.',
                'Operating a sector-field mass spectrometer: accelerating ions and deflecting them in a magnetic field, recording the spectrum peak by peak. Isotopes and average atomic mass, isotope patterns of chlorine and bromine, molecular ion and fragments of organic molecules, telling isomers apart. With tasks.',
              ),
              grades: [8, 13],
              keywords: L(
                ['Massenspektrometer', 'Massenspektrum', 'Isotop', 'mittlere Atommasse', 'Atommasse', 'Ionisierung', 'Elektronenstoß', 'Magnetfeld', 'Ablenkung', 'Molekül-Ion', 'Molekülpeak', 'Basispeak', 'Bruchstück', 'Fragmentierung', 'Isotopenmuster', 'M+2-Peak', 'Strukturaufklärung', 'Analytik'],
                ['mass spectrometer', 'mass spectrum', 'isotope', 'average atomic mass', 'atomic mass', 'ionisation', 'electron impact', 'magnetic field', 'deflection', 'molecular ion', 'molecular peak', 'base peak', 'fragment', 'fragmentation', 'isotope pattern', 'M+2 peak', 'structure determination', 'analysis'],
              ),
            },
            {
              // Nr. 93 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'radioaktivitaet',
              status: 'ready',
              slug: L('radioaktivitaet', 'radioactivity'),
              title: L('Radioaktivität', 'Radioactivity'),
              summary: L(
                'Kerne und Isotope in der Nuklidkarte, Zerfallsarten α, β und γ mit Kerngleichung und Abschirmung, Zählrohr, Halbwertszeit am Würfelmodell, Altersbestimmung mit Kohlenstoff-14 und Tracer in der Medizin. Mit Aufgaben.',
                'Nuclei and isotopes on the chart of nuclides, decay types alpha, beta and gamma with nuclear equation and shielding, Geiger counter, half-life with a dice model, dating with carbon-14 and tracers in medicine. With tasks.',
              ),
              grades: [9, 10],
              keywords: L(
                ['Radioaktivität', 'Atomkern', 'Isotop', 'Nuklidkarte', 'Zerfall', 'Alphastrahlung', 'Betastrahlung', 'Gammastrahlung', 'Kerngleichung', 'Halbwertszeit', 'Zählrohr', 'Abschirmung', 'Altersbestimmung', 'Kohlenstoff-14', 'Tracer', 'Kernspaltung', 'Kernfusion'],
                ['radioactivity', 'atomic nucleus', 'isotope', 'chart of nuclides', 'decay', 'alpha radiation', 'beta radiation', 'gamma radiation', 'nuclear equation', 'half-life', 'Geiger counter', 'shielding', 'radiocarbon dating', 'carbon-14', 'tracer', 'nuclear fission', 'nuclear fusion'],
              ),
            },
            {
              // Nr. 82 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'atomspektren',
              status: 'ready',
              slug: L('atomspektren', 'atomic-spectra'),
              title: L('Emissionsspektren und Energiestufen', 'Emission spectra and energy levels'),
              summary: L(
                'Flammenfärbung mit Spektroskop und Cobaltglas, Linienspektren als Fingerabdruck der Elemente, Energiestufen und Balmer-Serie des Wasserstoffs, Termschemata von Lithium, Natrium und Kalium mit Doppellinie, Spektralanalyse von Gemischen und Sonnenlicht. Mit Aufgaben.',
                'Flame tests with spectroscope and cobalt glass, line spectra as fingerprints of the elements, energy levels and Balmer series of hydrogen, term diagrams of lithium, sodium and potassium with doublet, spectral analysis of mixtures and sunlight. With tasks.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Flammenfärbung', 'Spektroskop', 'Linienspektrum', 'Emissionsspektrum', 'Energiestufe', 'Energieniveau', 'Balmer-Serie', 'Rydberg-Formel', 'Photon', 'Natrium-D-Linie', 'Cobaltglas', 'Spektralanalyse', 'Fraunhofer-Linien', 'Bunsen', 'Kirchhoff'],
                ['flame test', 'spectroscope', 'line spectrum', 'emission spectrum', 'energy level', 'energy state', 'Balmer series', 'Rydberg formula', 'photon', 'sodium D line', 'cobalt glass', 'spectral analysis', 'Fraunhofer lines', 'Bunsen', 'Kirchhoff'],
              ),
            },
          ],
        },
        {
          id: 'bindung',
          title: L('Chemische Bindung', 'Chemical bonding'),
          grades: [8, 13],
          simulations: [
            {
              // Nr. 48 in docs/CHEMIE-PLAN.md
              id: 'ionenbindung',
              status: 'ready',
              slug: L('ionenbindung', 'ionic-bonding'),
              title: L('Ionenbindung und Salze', 'Ionic bonding and salts'),
              summary: L(
                'Elektronen vom Metall zum Nichtmetall übertragen, Verhältnisformeln aus den Ionenladungen finden, das Natriumchlorid-Gitter drehen und eine Schicht verschieben, Leitfähigkeit und Schmelztemperaturen von Salzen erklären.',
                'Transferring electrons from metal to non-metal, finding empirical formulas from the ion charges, rotating the sodium chloride lattice and shifting a layer, explaining the conductivity and melting points of salts.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Ionenbindung', 'Salz', 'Ion', 'Kation', 'Anion', 'Elektronenübergang', 'Verhältnisformel', 'Ionenladung', 'Ionengitter', 'Natriumchlorid', 'Kochsalz', 'Koordinationszahl', 'Elementarzelle', 'Gitterenergie', 'Born-Haber', 'Schmelztemperatur', 'Leitfähigkeit', 'Sprödigkeit'],
                ['ionic bond', 'salt', 'ion', 'cation', 'anion', 'electron transfer', 'empirical formula', 'ion charge', 'ionic lattice', 'sodium chloride', 'table salt', 'coordination number', 'unit cell', 'lattice energy', 'Born-Haber', 'melting point', 'conductivity', 'brittleness'],
              ),
            },
            {
              // Nr. 49 in docs/CHEMIE-PLAN.md
              id: 'metallbindung',
              status: 'ready',
              slug: L('metallbindung', 'metallic-bonding'),
              title: L('Metallbindung', 'Metallic bonding'),
              summary: L(
                'Atome geben ihre Valenzelektronen ins Elektronengas ab, Rümpfe und Elektronen ziehen sich an. Strom und Wärme leiten, Drähte erhitzen, Metall und Salz unter dem Hammer vergleichen, Metalle nach Leitfähigkeit, Schmelztemperatur und Dichte ordnen.',
                'Atoms release their valence electrons into the electron gas, cores and electrons attract each other. Conducting current and heat, heating wires, comparing metal and salt under the hammer, ranking metals by conductivity, melting point and density.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Metallbindung', 'Elektronengas', 'Elektronengasmodell', 'Atomrumpf', 'Valenzelektron', 'Metallgitter', 'elektrische Leitfähigkeit', 'Wärmeleitfähigkeit', 'Widerstand', 'Verformbarkeit', 'Duktilität', 'Legierung', 'Leichtmetall', 'Schwermetall', 'Metallglanz', 'Schmelztemperatur', 'Kupfer'],
                ['metallic bond', 'electron gas', 'electron sea model', 'atomic core', 'valence electron', 'metal lattice', 'electrical conductivity', 'thermal conductivity', 'resistance', 'malleability', 'ductility', 'alloy', 'light metal', 'heavy metal', 'metallic lustre', 'melting point', 'copper'],
              ),
            },
            {
              // Nr. 50 in docs/CHEMIE-PLAN.md
              id: 'elektronenpaarbindung',
              status: 'ready',
              slug: L('elektronenpaarbindung', 'covalent-bonding'),
              title: L('Elektronenpaarbindung', 'Covalent bonding'),
              summary: L(
                'Wie halten Nichtmetallatome zusammen? Atome nähern sich, ungepaarte Elektronen bilden gemeinsame Paare, jedes Atom erreicht die Edelgaskonfiguration. Valenzstrichformeln in fünf Schritten, Einfach-, Doppel- und Dreifachbindung im Vergleich, Molekülstoffe beim Erwärmen. Mit Aufgaben.',
                'How do non-metal atoms hold together? Atoms approach, unpaired electrons form shared pairs, each atom reaches the noble-gas configuration. Lewis formulas in five steps, single, double and triple bonds compared, molecular substances when heated. With tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Elektronenpaarbindung', 'Atombindung', 'kovalente Bindung', 'Edelgasregel', 'Oktettregel', 'Valenzstrichformel', 'Lewis-Formel', 'freies Elektronenpaar', 'bindendes Elektronenpaar', 'Doppelbindung', 'Dreifachbindung', 'Bindungslänge', 'Bindungsenthalpie', 'Molekül'],
                ['covalent bond', 'electron pair bond', 'noble-gas rule', 'octet rule', 'Lewis structure', 'Lewis formula', 'lone pair', 'bonding pair', 'double bond', 'triple bond', 'bond length', 'bond enthalpy', 'molecule'],
              ),
            },
            {
              // Nr. 51 in docs/CHEMIE-PLAN.md
              id: 'molekuelgeometrie',
              status: 'ready',
              slug: L('molekuelgeometrie', 'molecular-geometry'),
              title: L('Molekülgeometrie (EPA-Modell)', 'Molecular geometry (VSEPR)'),
              summary: L(
                'Warum ist Wasser gewinkelt und Kohlenstoffdioxid linear? Elektronenpaarbereiche zählen, Grundanordnung und Gestalt ableiten, Moleküle in 3D drehen. Freie Elektronenpaare als Wolken, Bindungswinkel, Keilstrichformel und eine Abstoßungs-Ansicht, in der sich der Tetraederwinkel von selbst einstellt.',
                'Why is water bent and carbon dioxide linear? Count electron domains, derive the arrangement and shape, rotate molecules in 3D. Lone pairs as clouds, bond angles, wedge-dash formula and a repulsion view in which the tetrahedral angle appears by itself.',
              ),
              grades: [8, 12],
              keywords: L(
                ['EPA-Modell', 'Elektronenpaarabstoßung', 'VSEPR', 'Molekülgestalt', 'Bindungswinkel', 'tetraedrisch', 'trigonal-pyramidal', 'gewinkelt', 'linear', 'trigonal-planar', 'freies Elektronenpaar', 'Keilstrichformel'],
                ['VSEPR', 'electron pair repulsion', 'molecular shape', 'bond angle', 'tetrahedral', 'trigonal pyramidal', 'bent', 'linear', 'trigonal planar', 'lone pair', 'wedge-dash formula', 'electron domain'],
              ),
            },
            {
              // Nr. 52 in docs/CHEMIE-PLAN.md
              id: 'polaritaet',
              status: 'ready',
              slug: L('polaritaet', 'polarity'),
              title: L('Elektronegativität und Polarität', 'Electronegativity and polarity'),
              summary: L(
                'Wer zieht stärker am Elektronenpaar? Zwei Atome wählen und sehen, wie sich die Elektronenwolke verschiebt: unpolar, polar oder ionisch. EN-Tabelle als Farbkarte, Bindungsdipole als Pfeile, die man zur Summe addiert, und der Versuch mit dem abgelenkten Wasserstrahl.',
                'Who pulls harder on the electron pair? Choose two atoms and watch the electron cloud shift: nonpolar, polar or ionic. EN table as a colour map, bond dipoles as arrows that add up to a sum, and the experiment with the deflected water jet.',
              ),
              grades: [8, 11],
              keywords: L(
                ['Elektronegativität', 'ΔEN', 'polare Bindung', 'unpolare Bindung', 'Ionenbindung', 'Partialladung', 'Teilladung', 'Dipol', 'Dipolmolekül', 'Bindungsdipol', 'Wasserstrahl', 'Ladungsschwerpunkt'],
                ['electronegativity', 'ΔEN', 'polar bond', 'nonpolar bond', 'ionic bond', 'partial charge', 'dipole', 'dipole molecule', 'bond dipole', 'water jet', 'centre of charge', 'polarity'],
              ),
            },
            {
              // Nr. 53 in docs/CHEMIE-PLAN.md
              id: 'zwischenmolekulare-kraefte',
              status: 'ready',
              slug: L('zwischenmolekulare-kraefte', 'intermolecular-forces'),
              title: L('Zwischenmolekulare Kräfte und Siedetemperaturen', 'Intermolecular forces and boiling points'),
              summary: L(
                'Van-der-Waals-Kräfte, Dipol-Dipol-Kräfte und Wasserstoffbrücken zwischen Molekülen sehen und vergleichen. Siedetemperaturen von Reihen erklären, Ausreißer wie Wasser finden und in zwei Gefäßen beobachten, welcher Stoff zuerst siedet.',
                'See and compare van der Waals forces, dipole-dipole forces and hydrogen bonds between molecules. Explain the boiling points of series, find outliers such as water and watch in two vessels which substance boils first.',
              ),
              grades: [8, 12],
              keywords: L(
                ['zwischenmolekulare Kräfte', 'Van-der-Waals-Kräfte', 'Dipol-Dipol-Kräfte', 'Wasserstoffbrücke', 'Siedetemperatur', 'Alkane', 'Halogene', 'Isomere', 'Verdunsten', 'Sieden', 'Wasser', 'Polarität'],
                ['intermolecular forces', 'van der Waals forces', 'dipole-dipole forces', 'hydrogen bond', 'boiling point', 'alkanes', 'halogens', 'isomers', 'evaporation', 'boiling', 'water', 'polarity'],
              ),
            },
            {
              // Nr. 54 in docs/CHEMIE-PLAN.md
              id: 'wasser',
              status: 'ready',
              slug: L('wasser', 'water'),
              title: L('Wasser und Wasserstoffbrücken', 'Water and hydrogen bonds'),
              summary: L(
                'Warum Eis schwimmt und Seen von oben zufrieren: Eisgitter und flüssiges Wasser im Teilchenbild, Dichte mit Maximum bei 4 °C, ein See im Winter, Oberflächenspannung mit Büroklammer und Tropfen und Kochsalz, das sich mit Hydrathülle löst.',
                'Why ice floats and lakes freeze from the top: ice lattice and liquid water as particles, density with its maximum at 4 °C, a lake in winter, surface tension with a paper clip and drops, and table salt dissolving with a hydration shell.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Wasser', 'Wasserstoffbrücke', 'Dichteanomalie', 'Eis', 'größte Dichte', '4 °C', 'See im Winter', 'Oberflächenspannung', 'Spülmittel', 'Hydrathülle', 'Lösen', 'Kochsalz', 'Dipol'],
                ['water', 'hydrogen bond', 'density anomaly', 'ice', 'maximum density', '4 °C', 'lake in winter', 'surface tension', 'washing-up liquid', 'hydration shell', 'dissolving', 'table salt', 'dipole'],
              ),
            },
            {
              // Nr. 79 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'komplexe',
              status: 'ready',
              slug: L('komplexe', 'complexes'),
              title: L('Komplexverbindungen', 'Complex compounds'),
              summary: L(
                'Zentralion, Liganden und koordinative Bindung im drehbaren 3D-Modell, Koordinationszahl, Gestalt, Ladung und Name von 18 Komplexen; Ligandenaustausch mit Farbwechsel und Anteilen, Chelateffekt mit en und EDTA, Nachweisreaktionen im Reagenzglas. Mit Aufgaben.',
                'Central ion, ligands and coordinate bonds in a rotatable 3D model, coordination number, shape, charge and name of 18 complexes; ligand exchange with colour change and fractions, the chelate effect with en and EDTA, tests in the test tube. With tasks.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Komplex', 'Komplexverbindung', 'Zentralion', 'Ligand', 'koordinative Bindung', 'Koordinationszahl', 'Ligandenaustausch', 'Chelatkomplex', 'Chelateffekt', 'EDTA', 'Tetraamminkupfer', 'Berliner Blau', 'Thiocyanat', 'Nomenklatur', 'Komplexstabilität'],
                ['complex', 'coordination compound', 'central ion', 'ligand', 'coordinate bond', 'coordination number', 'ligand exchange', 'chelate complex', 'chelate effect', 'EDTA', 'tetraamminecopper', 'Prussian blue', 'thiocyanate', 'nomenclature', 'complex stability'],
              ),
            },
            {
              // Nr. 81 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'nanomaterialien',
              status: 'ready',
              slug: L('nanomaterialien', 'nanomaterials'),
              title: L('Nanomaterialien', 'Nanomaterials'),
              summary: L(
                'Einen Würfel bis in den Nanobereich teilen und die Oberfläche wachsen sehen, Wassertropfen auf Glas, Wachs und Lotusblatt kippen, Diamant, Graphit, Graphen, Nanoröhre und Fulleren drehen und auf Stromleitung prüfen, Goldlösungen je nach Teilchengröße rot bis violett färben und Nanoprodukte nach Chancen und Risiken bewerten. Mit Aufgaben.',
                'Dividing a cube down to the nanoscale and watching the surface grow, tilting water drops on glass, wax and a lotus leaf, rotating diamond, graphite, graphene, nanotube and fullerene and testing their conductivity, colouring gold solutions red to violet by particle size and assessing nanoproducts for opportunities and risks. With tasks.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Nanomaterial', 'Nanoteilchen', 'Nanometer', 'Nanostruktur', 'Oberfläche', 'Oberfläche zu Volumen', 'Lotus-Effekt', 'Kontaktwinkel', 'superhydrophob', 'Modifikation', 'Diamant', 'Graphit', 'Graphen', 'Nanoröhre', 'Fulleren', 'Gold-Nanopartikel', 'Plasmon', 'Nanosilber', 'Titandioxid', 'Chancen und Risiken'],
                ['nanomaterial', 'nanoparticle', 'nanometre', 'nanostructure', 'surface area', 'surface-to-volume ratio', 'lotus effect', 'contact angle', 'superhydrophobic', 'allotrope', 'diamond', 'graphite', 'graphene', 'nanotube', 'fullerene', 'gold nanoparticles', 'plasmon', 'nanosilver', 'titanium dioxide', 'opportunities and risks'],
              ),
            },
            {
              // Nr. 80 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'orbitalmodell',
              status: 'ready',
              slug: L('orbitalmodell', 'orbital-model'),
              title: L('Orbitalmodell und Hybridisierung', 'Orbital model and hybridisation'),
              summary: L(
                's-, p- und d-Orbitale als drehbare Grenzflächen und Punktwolken, Besetzung nach Aufbauprinzip, Pauli und Hund bis Krypton (auch selbst eintragen), Hybridisierung sp³, sp² und sp, σ- und π-Bindung mit Verdrillen und das MO-Schema von H₂ bis Ne₂. Mit Aufgaben.',
                's, p and d orbitals as rotatable boundary surfaces and dot clouds, filling by the Aufbau principle, Pauli and Hund up to krypton (also by hand), sp³, sp² and sp hybridisation, σ and π bonds with twisting and the MO diagram from H₂ to Ne₂. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Orbital', 'Orbitalmodell', 'Atomorbital', 'Quantenzahl', 'Elektronenkonfiguration', 'Kästchenschreibweise', 'Aufbauprinzip', 'Pauli-Prinzip', 'Hundsche Regel', 'Hybridisierung', 'sp3', 'sp2', 'Sigma-Bindung', 'Pi-Bindung', 'Molekülorbital', 'MO-Schema', 'HOMO', 'LUMO', 'Bindungsordnung', 'Paramagnetismus'],
                ['orbital', 'orbital model', 'atomic orbital', 'quantum number', 'electron configuration', 'orbital box diagram', 'Aufbau principle', 'Pauli principle', 'Hund’s rule', 'hybridisation', 'sp3', 'sp2', 'sigma bond', 'pi bond', 'molecular orbital', 'MO diagram', 'HOMO', 'LUMO', 'bond order', 'paramagnetism'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'saeuren-basen',
      slug: L('saeuren-und-basen', 'acids-and-bases'),
      title: L('Säuren und Basen', 'Acids and bases'),
      description: L('Von sauren Lösungen bis zu Titration und Puffer.', 'From acidic solutions to titration and buffers.'),
      grades: [8, 13],
      kmk: [],
      topics: [
        {
          id: 'saeuren-basen-sek1',
          title: L('Saure und alkalische Lösungen', 'Acidic and alkaline solutions'),
          grades: [8, 9],
          simulations: [
            {
              // Nr. 88 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'rotkohl',
              status: 'ready',
              slug: L('rotkohlsaft-als-anzeiger', 'red-cabbage-indicator'),
              title: L('Rotkohlsaft als Anzeiger', 'Red cabbage juice as an indicator'),
              summary: L(
                'Rotkohlsaft selbst herstellen und Zitronensaft, Essig, Seife, Natron oder Reiniger damit prüfen: rot heißt sauer, violett neutral, blau und grün alkalisch. Erst vermuten, dann Gläser ordnen, mit dem Teststreifen vergleichen, verdünnen, Essig in Natronlösung tropfen und unbekannte Flüssigkeiten erkennen.',
                'Make red cabbage juice and use it to test lemon juice, vinegar, soap, baking soda or cleaner: red means acidic, violet neutral, blue and green alkaline. Predict first, then order tubes, compare with a test strip, dilute, drip vinegar into baking soda solution and identify unknown liquids.',
              ),
              grades: [5, 7],
              keywords: L(
                ['Rotkohl', 'Rotkohlsaft', 'Anzeiger', 'Indikator', 'sauer', 'neutral', 'alkalisch', 'Farbskala', 'Teststreifen', 'Haushaltsstoffe', 'Zitronensaft', 'Essig', 'Natron', 'Seife', 'Verdünnen'],
                ['red cabbage', 'red cabbage juice', 'indicator', 'acidic', 'neutral', 'alkaline', 'colour scale', 'test strip', 'household substances', 'lemon juice', 'vinegar', 'baking soda', 'soap', 'dilution'],
              ),
            },
            {
              // Nr. 61 in docs/CHEMIE-PLAN.md
              id: 'saeuren-laugen',
              status: 'ready',
              slug: L('saure-und-alkalische-loesungen', 'acidic-and-alkaline-solutions'),
              title: L('Saure und alkalische Lösungen, Indikatoren', 'Acidic and alkaline solutions, indicators'),
              summary: L(
                'Essig, Seifenlösung oder Natronlauge mit fünf Indikatoren testen: sauer, neutral oder alkalisch? Farbtabelle der Indikatoren über die pH-Skala, Oxonium- und Hydroxid-Ionen im Teilchenbild und Aufgaben.',
                'Test vinegar, soap solution or sodium hydroxide solution with five indicators: acidic, neutral or alkaline? A colour chart of the indicators across the pH scale, oxonium and hydroxide ions in a particle picture, and tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Säure', 'Lauge', 'saure Lösung', 'alkalische Lösung', 'Indikator', 'Universalindikator', 'Rotkohl', 'Lackmus', 'Phenolphthalein', 'Bromthymolblau', 'pH-Wert', 'Oxonium-Ion', 'Hydroxid-Ion', 'ätzend'],
                ['acid', 'alkali', 'acidic solution', 'alkaline solution', 'indicator', 'universal indicator', 'red cabbage', 'litmus', 'phenolphthalein', 'bromothymol blue', 'pH', 'oxonium ion', 'hydroxide ion', 'corrosive'],
              ),
            },
            {
              // Nr. 62 in docs/CHEMIE-PLAN.md
              id: 'neutralisation',
              status: 'ready',
              slug: L('neutralisation', 'neutralisation'),
              title: L('Neutralisation', 'Neutralisation'),
              summary: L(
                'Salzsäure tropfenweise zu Natronlauge geben: Indikatorfarbe, pH-Kurve und Temperatur ändern sich. Im Teilchenbild reagieren H₃O⁺ und OH⁻ zu Wasser. Salze aus verschiedenen Säuren und Laugen und Aufgaben.',
                'Add hydrochloric acid drop by drop to sodium hydroxide solution: the indicator colour, pH curve and temperature change. In the particle picture H₃O⁺ and OH⁻ react to water. Salts from different acids and alkalis, and tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Neutralisation', 'Säure', 'Lauge', 'Salz', 'Salzbildung', 'Oxonium-Ion', 'Hydroxid-Ion', 'Wasser', 'Neutralpunkt', 'Indikator', 'exotherm', 'Natriumchlorid', 'Zuschauer-Ionen'],
                ['neutralisation', 'acid', 'alkali', 'salt', 'salt formation', 'oxonium ion', 'hydroxide ion', 'water', 'equivalence point', 'indicator', 'exothermic', 'sodium chloride', 'spectator ions'],
              ),
            },
            {
              // Nr. 84 in docs/CHEMIE-PLAN.md (Welle 5)
              id: 'kalk',
              status: 'ready',
              slug: L('kalk-und-carbonate', 'lime-and-carbonates'),
              title: L('Kalk und Carbonate', 'Lime and carbonates'),
              summary: L(
                'Kalkstein brennen, Branntkalk löschen, Mörtel abbinden lassen: der technische Kalkkreislauf mit Waage. Kalkwasser als Nachweis für Kohlenstoffdioxid, Marmor, Eierschale, Natron und Soda mit Säure, Wasserhärte mit Kalkrand, Seifentest und Kesselstein.',
                'Burn limestone, slake quicklime, let mortar set: the lime cycle with a balance. Limewater as a test for carbon dioxide, marble, eggshell, baking soda and washing soda with acid, water hardness with lime ring, soap test and kettle scale.',
              ),
              grades: [8, 11],
              keywords: L(
                ['Kalk', 'Kalkstein', 'Calciumcarbonat', 'Kalkkreislauf', 'Kalkbrennen', 'Branntkalk', 'Calciumoxid', 'Löschkalk', 'Calciumhydroxid', 'Mörtel', 'Abbinden', 'Kalkwasser', 'Kohlenstoffdioxid', 'Carbonat', 'Hydrogencarbonat', 'Natron', 'Soda', 'Backpulver', 'Wasserhärte', 'Kesselstein', 'Entkalken'],
                ['lime', 'limestone', 'calcium carbonate', 'lime cycle', 'lime burning', 'quicklime', 'calcium oxide', 'slaked lime', 'calcium hydroxide', 'mortar', 'setting', 'limewater', 'carbon dioxide', 'carbonate', 'hydrogencarbonate', 'baking soda', 'washing soda', 'baking powder', 'water hardness', 'limescale', 'descaling'],
              ),
            },
          ],
        },
        {
          id: 'protolyse',
          title: L('Protolyse und pH-Wert', 'Protolysis and pH'),
          grades: [10, 13],
          simulations: [
            {
              // Nr. 25 in docs/CHEMIE-PLAN.md
              id: 'ph-wert',
              status: 'ready',
              slug: L('ph-wert', 'ph-value'),
              title: L('pH-Wert', 'pH value'),
              summary: L(
                'pH-Wert messen und berechnen: starke und schwache Säuren und Basen, Salzlösungen, Universalindikator, Teilchenbild, Verdünnungsreihe und Autoprotolyse des Wassers bei verschiedenen Temperaturen.',
                'Measuring and calculating pH: strong and weak acids and bases, salt solutions, universal indicator, particle view, dilution series and autoprotolysis of water at different temperatures.',
              ),
              grades: [10, 13],
              keywords: L(
                ['pH-Wert', 'pOH', 'Autoprotolyse', 'Ionenprodukt', 'Universalindikator', 'pH-Meter', 'starke Säure', 'schwache Säure', 'Protolysegrad', 'Verdünnen', 'Salzlösung', 'Hydroniumion'],
                ['pH', 'pOH', 'autoprotolysis', 'ion product of water', 'universal indicator', 'pH meter', 'strong acid', 'weak acid', 'degree of protolysis', 'dilution', 'salt solution', 'hydronium ion'],
              ),
            },
            {
              // Nr. 26 in docs/CHEMIE-PLAN.md
              id: 'saeurestaerke',
              status: 'ready',
              slug: L('saeurestaerke', 'acid-strength'),
              title: L('Säurestärke und Protolyse', 'Acid strength and protolysis'),
              summary: L(
                'Protonenübergang nach Brønsted mit korrespondierenden Säure-Base-Paaren, pK_S-Leiter, Lage von Protolysegleichgewichten und Protolysegrad zweier Säuren im Vergleich.',
                'Proton transfer according to Brønsted with conjugate acid–base pairs, pK_a ladder, position of protolysis equilibria and degree of protolysis of two acids compared.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Brønsted', 'Säure-Base-Paar', 'korrespondierende Base', 'Protonendonator', 'Protonenakzeptor', 'Ampholyt', 'pKs', 'Ks', 'Säurekonstante', 'Protolysegrad', 'Ostwald', 'Säurestärke'],
                ['Brønsted', 'acid–base pair', 'conjugate base', 'proton donor', 'proton acceptor', 'ampholyte', 'pKa', 'Ka', 'acid constant', 'degree of protolysis', 'Ostwald', 'acid strength'],
              ),
            },
            {
              // Nr. 27 in docs/CHEMIE-PLAN.md
              id: 'puffer',
              status: 'ready',
              slug: L('puffer', 'buffer'),
              title: L('Puffer und Henderson-Hasselbalch', 'Buffers and the Henderson–Hasselbalch equation'),
              summary: L(
                'Wasser und Puffer im Vergleich beim Zutropfen von Säure oder Lauge, Pufferkurve mit Pufferbereich und Kapazität, Henderson-Hasselbalch-Gleichung, Blutpuffer.',
                'Water and buffer compared when acid or base is added, buffer curve with buffer range and capacity, Henderson–Hasselbalch equation, blood buffer.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Puffer', 'Pufferlösung', 'Henderson-Hasselbalch', 'Pufferkapazität', 'Pufferbereich', 'Acetatpuffer', 'Phosphatpuffer', 'Blutpuffer', 'Hydrogencarbonat', 'pKs'],
                ['buffer', 'buffer solution', 'Henderson–Hasselbalch', 'buffer capacity', 'buffer range', 'acetate buffer', 'phosphate buffer', 'blood buffer', 'hydrogen carbonate', 'pKa'],
              ),
            },
          ],
        },
        {
          id: 'titration',
          title: L('Titration', 'Titration'),
          grades: [10, 13],
          simulations: [
            {
              // Nr. 1 in docs/CHEMIE-PLAN.md
              id: 'titration',
              status: 'ready',
              slug: L('titration', 'titration'),
              title: L('Säure-Base-Titration: Titrationskurve', 'Acid–base titration: titration curve'),
              summary: L(
                'Selbst titrieren mit Bürette, pH-Meter und Teilchen-Lupe, dann die Kurve auswerten: Äquivalenzpunkt, pKs, passender Indikator, mehrprotonige Säuren.',
                'Titrate yourself with a burette, pH meter and particle lens, then analyse the curve: equivalence point, pKa, a suitable indicator, polyprotic acids.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Titration', 'Titrationskurve', 'Äquivalenzpunkt', 'Halbäquivalenzpunkt', 'pKs-Wert', 'Indikator', 'Umschlagbereich', 'Neutralisation', 'Bürette', 'Maßlösung', 'Pufferbereich', 'Phosphorsäure'],
                ['titration', 'titration curve', 'equivalence point', 'half-equivalence point', 'pKa', 'indicator', 'colour-change range', 'neutralisation', 'burette', 'titrant', 'buffer region', 'phosphoric acid'],
              ),
            },
            {
              // Nr. 2 in docs/CHEMIE-PLAN.md
              id: 'leitfaehigkeitstitration',
              status: 'ready',
              slug: L('leitfaehigkeitstitration', 'conductometric-titration'),
              title: L('Leitfähigkeitstitration', 'Conductometric titration'),
              summary: L(
                'Titrieren mit Messzelle statt Indikator: Ionen wandern verschieden schnell, die Kurve knickt am Äquivalenzpunkt. Geraden anlegen, Gemische und Fällungen auswerten.',
                'Titrate with a conductivity cell instead of an indicator: ions move at different speeds, the curve kinks at the equivalence point. Fit lines, evaluate mixtures and precipitations.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Leitfähigkeitstitration', 'Konduktometrie', 'Leitfähigkeit', 'Ionenleitfähigkeit', 'Äquivalenzpunkt', 'Ausgleichsgerade', 'Fällungstitration', 'Bariumsulfat', 'Silberchlorid', 'Grotthuss-Mechanismus', 'Kohlrausch'],
                ['conductometric titration', 'conductometry', 'conductivity', 'ionic conductivity', 'equivalence point', 'fitted line', 'precipitation titration', 'barium sulfate', 'silver chloride', 'Grotthuss mechanism', 'Kohlrausch'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'redox-elektrochemie',
      slug: L('redox-und-elektrochemie', 'redox-and-electrochemistry'),
      title: L('Redox und Elektrochemie', 'Redox and electrochemistry'),
      description: L('Elektronenübertragung, Zellen, Elektrolyse und Korrosion.', 'Electron transfer, cells, electrolysis and corrosion.'),
      grades: [8, 13],
      kmk: [],
      topics: [
        {
          id: 'redox',
          title: L('Redoxreaktionen', 'Redox reactions'),
          grades: [8, 13],
          simulations: [
            {
              // Nr. 58 in docs/CHEMIE-PLAN.md
              id: 'redox-elektronen',
              status: 'ready',
              slug: L('redoxreaktion-elektronenuebergang', 'redox-reaction-electron-transfer'),
              title: L('Redoxreaktion als Elektronenübergang', 'Redox reactions as electron transfer'),
              summary: L(
                'Metall und Nichtmetall im Teilchenbild: Elektronen wandern vom Metall- zum Nichtmetallatom, Oxidation und Reduktion als Teilgleichungen, Elektronen ausgleichen und Gesamtgleichung. Zink und Eisen in Kupfersulfatlösung, alter und erweiterter Redoxbegriff. Mit Aufgaben.',
                'Metal and non-metal at particle level: electrons move from the metal atom to the non-metal atom, oxidation and reduction as half-equations, balancing electrons and the overall equation. Zinc and iron in copper sulfate solution, old and extended redox concept. With tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Redoxreaktion', 'Oxidation', 'Reduktion', 'Elektronenübergang', 'Elektronenabgabe', 'Elektronenaufnahme', 'Oxidationsmittel', 'Reduktionsmittel', 'Elektronendonator', 'Elektronenakzeptor', 'Teilgleichung', 'Ionenbildung', 'Kupfersulfat', 'Zuschauer-Ion', 'erweiterter Redoxbegriff'],
                ['redox reaction', 'oxidation', 'reduction', 'electron transfer', 'loss of electrons', 'gain of electrons', 'oxidising agent', 'reducing agent', 'electron donor', 'electron acceptor', 'half-equation', 'ion formation', 'copper sulfate', 'spectator ion', 'extended redox concept'],
              ),
            },
            {
              // Nr. 59 in docs/CHEMIE-PLAN.md
              id: 'redoxreihe',
              status: 'ready',
              slug: L('redoxreihe', 'reactivity-series'),
              title: L('Redoxreihe der Metalle', 'Reactivity series of metals'),
              summary: L(
                'Eisennagel in Kupfersulfatlösung, Kupfer in Silbernitratlösung: Ein Metall reagiert nur mit den Ionen edlerer Metalle. Aus einer Versuchsmatrix entsteht die Redoxreihe Mg, Al, Zn, Fe, Cu, Ag. Metalle in Salzsäure zeigen, wo der Wasserstoff steht; Metall und Metalloxid (Thermit) zeigen die Sauerstoffübertragung. Mit Teilchenbild, Teilgleichungen, Massen, Gasvolumen und Aufgaben.',
                'An iron nail in copper sulfate solution, copper in silver nitrate solution: a metal only reacts with the ions of nobler metals. A test matrix gives the series Mg, Al, Zn, Fe, Cu, Ag. Metals in hydrochloric acid show where hydrogen stands; metal and metal oxide (thermite) show the oxygen transfer. With particle picture, half-equations, masses, gas volume and tasks.',
              ),
              grades: [8, 10],
              keywords: L(
                ['Redoxreihe', 'edle Metalle', 'unedle Metalle', 'Metall in Salzlösung', 'Kupfersulfatlösung', 'Silbernitratlösung', 'Silberbaum', 'Versuchsmatrix', 'Elektronenübergang', 'Oxidation', 'Reduktion', 'Elektronendonator', 'Elektronenakzeptor', 'Metall in Säure', 'Wasserstoff', 'Knallgasprobe', 'Thermitreaktion', 'Sauerstoffübertragung', 'Metalloxid', 'Elektronenbilanz'],
                ['reactivity series', 'noble metals', 'base metals', 'metal in salt solution', 'copper sulfate solution', 'silver nitrate solution', 'silver tree', 'test matrix', 'electron transfer', 'oxidation', 'reduction', 'electron donor', 'electron acceptor', 'metal in acid', 'hydrogen', 'squeaky pop test', 'thermite reaction', 'oxygen transfer', 'metal oxide', 'electron balance'],
              ),
            },
            {
              // Nr. 83 in docs/CHEMIE-PLAN.md
              id: 'metallgewinnung',
              status: 'ready',
              slug: L('metallgewinnung', 'winning-metals'),
              title: L('Metalle gewinnen und recyceln', 'Winning and recycling metals'),
              summary: L(
                'Welches Reduktionsmittel schafft welches Metalloxid? Kohle, Kohlenstoffmonooxid, Wasserstoff und Aluminium im Laborofen, Reihe der Sauerstoffaffinität und Zeitleiste der Metalle. Hochofen mit Zonen, Reaktionen und Massenbilanz, Frischen zu Stahl im Konverter, Schmelzflusselektrolyse von Aluminium mit Faraday-Rechnung und Energie, Recycling mit Energie- und CO₂-Vergleich. Mit Aufgaben.',
                'Which reducing agent can reduce which metal oxide? Carbon, carbon monoxide, hydrogen and aluminium in a laboratory furnace, oxygen affinity series and a timeline of metals. Blast furnace with zones, reactions and mass balance, refining to steel in the converter, fused-salt electrolysis of aluminium with Faraday calculation and energy, recycling with energy and CO₂ comparison. With tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Metallgewinnung', 'Reduktion', 'Reduktionsmittel', 'Sauerstoffübertragung', 'Sauerstoffaffinität', 'Hochofen', 'Möller', 'Koks', 'Kohlenstoffmonooxid', 'Boudouard-Gleichgewicht', 'Schlacke', 'Roheisen', 'Stahl', 'Frischen', 'Sauerstoffaufblasverfahren', 'Aluminium', 'Schmelzflusselektrolyse', 'Kryolith', 'Bauxit', 'Recycling', 'Thermit', 'Direktreduktion', 'grüner Stahl'],
                ['metal extraction', 'reduction', 'reducing agent', 'oxygen transfer', 'oxygen affinity', 'blast furnace', 'burden', 'coke', 'carbon monoxide', 'Boudouard equilibrium', 'slag', 'pig iron', 'steel', 'refining', 'basic oxygen process', 'aluminium', 'fused-salt electrolysis', 'cryolite', 'bauxite', 'recycling', 'thermite', 'direct reduction', 'green steel'],
              ),
            },
            {
              // Nr. 35 in docs/CHEMIE-PLAN.md
              id: 'oxidationszahlen',
              status: 'ready',
              slug: L('oxidationszahlen', 'oxidation-numbers'),
              title: L('Oxidationszahlen und Redoxgleichungen', 'Oxidation numbers and redox equations'),
              summary: L(
                'Oxidationszahlen nach Regeln und aus der Strukturformel, Ausnahmen und Mittelwerte, die Stufen eines Elements als Leiter und Redoxgleichungen in sieben Schritten – mit Übung.',
                'Oxidation numbers by rules and from the structural formula, exceptions and mean values, the levels of an element as a ladder and redox equations in seven steps – with practice.',
              ),
              grades: [8, 13],
              keywords: L(
                ['Oxidationszahl', 'Oxidationsstufe', 'Redoxgleichung', 'Teilgleichung', 'Halbreaktion', 'Oxidationsmittel', 'Reduktionsmittel', 'Elektronegativität', 'Disproportionierung', 'Komproportionierung', 'Permanganat', 'Dichromat'],
                ['oxidation number', 'oxidation state', 'redox equation', 'half-equation', 'half-reaction', 'oxidising agent', 'reducing agent', 'electronegativity', 'disproportionation', 'comproportionation', 'permanganate', 'dichromate'],
              ),
            },
            {
              // Nr. 36 in docs/CHEMIE-PLAN.md
              id: 'redoxtitration',
              status: 'ready',
              slug: L('redoxtitration', 'redox-titration'),
              title: L('Redoxtitration', 'Redox titration'),
              summary: L(
                'Eisen(II) mit Permanganat, Cer und Dichromat, Vitamin C mit Iod: Bürette, Farbumschlag und Spannung, potentiometrische Kurve nach Nernst, Elektronen in der Lupe und die Auswertung echter Proben von der Eisentablette bis zur Winkler-Methode.',
                'Iron(II) with permanganate, cerium and dichromate, vitamin C with iodine: burette, colour change and voltage, potentiometric curve by Nernst, electrons in a lens and the evaluation of real samples from the iron tablet to the Winkler method.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Redoxtitration', 'Manganometrie', 'Permanganat', 'Iodometrie', 'Cerimetrie', 'Dichromat', 'Äquivalenzpunkt', 'Endpunkt', 'potentiometrische Titration', 'Nernst-Gleichung', 'Ferroin', 'Stärke', 'Thiosulfat', 'Vitamin C', 'Winkler-Methode', 'Maßlösung'],
                ['redox titration', 'permanganometry', 'permanganate', 'iodometry', 'cerimetry', 'dichromate', 'equivalence point', 'end point', 'potentiometric titration', 'Nernst equation', 'ferroin', 'starch', 'thiosulfate', 'vitamin C', 'Winkler method', 'standard solution'],
              ),
            },
          ],
        },
        {
          id: 'zellen',
          title: L('Galvanische Zellen', 'Galvanic cells'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 28 in docs/CHEMIE-PLAN.md
              id: 'batterien-akkus',
              status: 'ready',
              slug: L('batterien-und-akkus', 'batteries'),
              title: L('Batterien und Akkus', 'Batteries and rechargeable cells'),
              summary: L(
                'Was steckt in einer Batterie? Zellen im Schnitt mit Teilchenlupe, Entladekurven, Laden mit Säureheber und CC-CV, Zellen in Reihe und parallel, Vergleich der Zelltypen und Kapazität aus den Faraday-Gesetzen.',
                'What is inside a battery? Cells in cross-section with a particle lens, discharge curves, charging with a hydrometer and CC-CV, cells in series and parallel, comparing cell types and capacity from Faraday’s laws.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Batterie', 'Akku', 'Primärzelle', 'Sekundärzelle', 'Bleiakku', 'Lithium-Ionen-Akku', 'Alkali-Mangan-Zelle', 'Zink-Kohle-Zelle', 'Nickel-Metallhydrid', 'Kapazität', 'Energiedichte', 'Entladekurve', 'Innenwiderstand', 'Säuredichte', 'Reihenschaltung', 'Parallelschaltung'],
                ['battery', 'rechargeable cell', 'primary cell', 'secondary cell', 'lead–acid battery', 'lithium-ion battery', 'alkaline cell', 'zinc–carbon cell', 'nickel–metal hydride', 'capacity', 'energy density', 'discharge curve', 'internal resistance', 'acid density', 'series circuit', 'parallel circuit'],
              ),
            },
            {
              // Nr. 29 in docs/CHEMIE-PLAN.md
              id: 'brennstoffzelle',
              status: 'ready',
              slug: L('brennstoffzelle', 'fuel-cell'),
              title: L('Brennstoffzelle', 'Fuel cell'),
              summary: L(
                'Wasserstoff und Sauerstoff liefern Strom ohne Flamme: PEM-, alkalische, Festoxid- und Methanol-Zelle im Schnitt mit Teilchen, Kennlinie mit Verlusten, Energiebilanz mit ΔG und ΔH, Stapel im Auto und der Kreislauf aus Elektrolyse und Brennstoffzelle.',
                'Hydrogen and oxygen give electricity without a flame: PEM, alkaline, solid oxide and methanol cells in cross-section with particles, characteristic with losses, energy balance with ΔG and ΔH, a stack in a car and the cycle of electrolysis and fuel cell.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Brennstoffzelle', 'Wasserstoff', 'Sauerstoff', 'Redoxreaktion', 'Anode', 'Kathode', 'Elektrolyt', 'PEM', 'Kennlinie', 'Wirkungsgrad', 'Gibbs-Energie', 'Elektrolyse', 'Energiespeicher', 'Brennstoffzellenstapel', 'Carnot'],
                ['fuel cell', 'hydrogen', 'oxygen', 'redox reaction', 'anode', 'cathode', 'electrolyte', 'PEM', 'polarisation curve', 'efficiency', 'Gibbs energy', 'electrolysis', 'energy storage', 'fuel cell stack', 'Carnot'],
              ),
            },
            {
              // Nr. 30 in docs/CHEMIE-PLAN.md
              id: 'korrosion',
              status: 'ready',
              slug: L('korrosion', 'corrosion'),
              title: L('Korrosion und Korrosionsschutz', 'Corrosion and corrosion protection'),
              summary: L(
                'Warum rostet Eisen? Rostversuch im Zeitraffer, Wassertropfen als Lokalelement mit Teilchen und Ferroxylindikator, Kontaktkorrosion zweier Metalle, Schutzverfahren über 30 Jahre und die Opferanode nach Faraday.',
                'Why does iron rust? Rust experiment in time-lapse, water drop as a local cell with particles and ferroxyl indicator, contact corrosion of two metals, protection methods over 30 years and the sacrificial anode by Faraday.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Rost', 'Rosten', 'Korrosion', 'Sauerstoffkorrosion', 'Säurekorrosion', 'Lokalelement', 'Kontaktkorrosion', 'Ferroxylindikator', 'Opferanode', 'Verzinken', 'Verzinnen', 'Fremdstrom', 'kathodischer Schutz', 'Passivierung', 'Edelstahl'],
                ['rust', 'rusting', 'corrosion', 'oxygen corrosion', 'acid corrosion', 'local cell', 'galvanic corrosion', 'ferroxyl indicator', 'sacrificial anode', 'galvanising', 'tin plating', 'impressed current', 'cathodic protection', 'passivation', 'stainless steel'],
              ),
            },
            {
              // Nr. 3 in docs/CHEMIE-PLAN.md
              id: 'galvanische-zelle',
              status: 'ready',
              slug: L('galvanische-zelle', 'galvanic-cell'),
              title: L('Galvanische Zelle', 'Galvanic cell'),
              summary: L(
                'Zwei Halbzellen, ein Draht und eine Salzbrücke: Wo ist der Minuspol, welche Teilchen wandern wohin, wie groß ist die Spannung und wie lange liefert die Zelle Strom?',
                'Two half-cells, a wire and a salt bridge: where is the negative pole, which particles move where, how large is the voltage and how long does the cell deliver current?',
              ),
              grades: [9, 13],
              keywords: L(
                ['galvanisches Element', 'Daniell-Element', 'Halbzelle', 'Anode', 'Kathode', 'Minuspol', 'Pluspol', 'Salzbrücke', 'Diaphragma', 'Standardpotenzial', 'Zellspannung', 'Elektronenfluss', 'Doppelschicht', 'Nernst-Gleichung', 'Faraday', 'freie Enthalpie', 'Zelldiagramm'],
                ['galvanic cell', 'voltaic cell', 'Daniell cell', 'half-cell', 'anode', 'cathode', 'negative pole', 'positive pole', 'salt bridge', 'standard potential', 'cell voltage', 'electron flow', 'double layer', 'Nernst equation', 'Faraday', 'Gibbs energy', 'cell diagram'],
              ),
            },
            {
              // Nr. 4 in docs/CHEMIE-PLAN.md
              id: 'spannungsreihe',
              status: 'ready',
              slug: L('spannungsreihe', 'electrochemical-series'),
              title: L('Elektrochemische Spannungsreihe', 'Electrochemical series'),
              summary: L(
                'Standardpotenziale gegen die Wasserstoff-Halbzelle messen, zur Reihe ordnen und damit vorhersagen: Reagiert Zink mit Kupfersulfat, Kupfer mit Salzsäure, Chlor mit Bromid?',
                'Measure standard potentials against the hydrogen half-cell, order them into a series and use it to predict: does zinc react with copper sulfate, copper with hydrochloric acid, chlorine with bromide?',
              ),
              grades: [11, 13],
              keywords: L(
                ['Spannungsreihe', 'Redoxreihe', 'Standardpotenzial', 'Standard-Wasserstoffelektrode', 'Wasserstoff-Halbzelle', 'Redoxpaar', 'edel', 'unedel', 'Oxidationsmittel', 'Reduktionsmittel', 'Metall in Salzlösung', 'Halogene', 'Halogenid', 'Heptan', 'freiwillige Reaktion', 'Zellspannung'],
                ['electrochemical series', 'reactivity series', 'standard electrode potential', 'standard hydrogen electrode', 'redox couple', 'noble', 'base metal', 'oxidising agent', 'reducing agent', 'displacement reaction', 'halogens', 'halide', 'heptane', 'spontaneous reaction', 'cell voltage'],
              ),
            },
            {
              // Nr. 5 in docs/CHEMIE-PLAN.md
              id: 'nernst',
              status: 'ready',
              slug: L('nernst', 'nernst-equation'),
              title: L('Nernst-Gleichung und Konzentrationszellen', 'Nernst equation and concentration cells'),
              summary: L(
                'Wie hängt das Elektrodenpotenzial von der Konzentration ab? Halbzellen, Konzentrationszellen, Zellen bis zum Gleichgewicht, pH-Abhängigkeit und das Löslichkeitsprodukt aus einer Spannung.',
                'How does the electrode potential depend on concentration? Half-cells, concentration cells, cells running to equilibrium, pH dependence and the solubility product from a voltage.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Nernst-Gleichung', 'Nernst', 'Elektrodenpotenzial', 'Konzentrationszelle', 'Konzentrationskette', 'Zellspannung', 'Umpolung', 'Gleichgewichtskonstante', 'pH-Abhängigkeit', 'Wasserstoffelektrode', 'pH-Messung', 'Löslichkeitsprodukt', 'Silberchlorid', '0,059 V'],
                ['Nernst equation', 'Nernst', 'electrode potential', 'concentration cell', 'cell voltage', 'reversal of polarity', 'equilibrium constant', 'pH dependence', 'hydrogen electrode', 'pH measurement', 'solubility product', 'silver chloride', '0.059 V'],
              ),
            },
          ],
        },
        {
          id: 'elektrolyse',
          title: L('Elektrolyse', 'Electrolysis'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 6 in docs/CHEMIE-PLAN.md
              id: 'elektrolyse',
              status: 'ready',
              slug: L('elektrolyse', 'electrolysis'),
              title: L('Elektrolyse', 'Electrolysis'),
              summary: L(
                'Strom zerlegt Salzlösungen und Wasser: Was entsteht an Minus- und Pluspol, ab welcher Spannung fließt Strom, warum entsteht aus Kochsalzlösung Wasserstoff statt Natrium und wie wird Kupfer gereinigt?',
                'Electric current splits salt solutions and water: what forms at the negative and positive poles, from which voltage does current flow, why does salt solution give hydrogen instead of sodium, and how is copper purified?',
              ),
              grades: [9, 13],
              keywords: L(
                ['Elektrolyse', 'Kathode', 'Anode', 'Minuspol', 'Pluspol', 'Zersetzungsspannung', 'Gegenspannung', 'Überspannung', 'Abscheidungspotenzial', 'Hofmann-Apparat', 'Wasserzerlegung', 'Knallgasprobe', 'Glimmspanprobe', 'Chloralkali-Elektrolyse', 'Kupferraffination', 'Anodenschlamm', 'Ionenwanderung', 'Zinkiodid', 'Kupfer(II)-chlorid'],
                ['electrolysis', 'cathode', 'anode', 'negative pole', 'positive pole', 'decomposition voltage', 'back voltage', 'overpotential', 'deposition potential', 'Hofmann apparatus', 'splitting water', 'pop test', 'glowing splint', 'chlor-alkali process', 'copper refining', 'anode slime', 'ion migration', 'zinc iodide', 'copper(II) chloride'],
              ),
            },
            {
              // Nr. 7 in docs/CHEMIE-PLAN.md
              id: 'faraday',
              status: 'ready',
              slug: L('faraday-gesetze', 'faradays-laws'),
              title: L('Faraday-Gesetze', 'Faraday\'s laws'),
              summary: L(
                'Wie viel Kupfer scheidet ein Strom von 0,5 A in 20 Minuten ab? Kathode wiegen, Faraday-Konstante messen, Ladung und Stoffmenge verknüpfen, Zellen in Reihe vergleichen und den Energiebedarf von Aluminium und Wasserstoff berechnen.',
                'How much copper does a current of 0.5 A deposit in 20 minutes? Weigh the cathode, measure the Faraday constant, link charge and amount of substance, compare cells in series and calculate the energy needed for aluminium and hydrogen.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Faraday-Gesetze', 'Faraday-Konstante', 'Ladung', 'Stromstärke', 'Coulomb', 'Coulometer', 'Kupfer-Coulometer', 'Gascoulometer', 'Stoffmenge', 'Avogadro-Konstante', 'Elementarladung', 'Stromausbeute', 'Galvanik', 'Vernickeln', 'Schichtdicke', 'Energiebedarf', 'Aluminium', 'Wasserelektrolyse'],
                ['Faraday\'s laws', 'Faraday constant', 'charge', 'current', 'coulomb', 'coulometer', 'copper coulometer', 'gas coulometer', 'amount of substance', 'Avogadro constant', 'elementary charge', 'current efficiency', 'electroplating', 'nickel plating', 'layer thickness', 'energy demand', 'aluminium', 'water electrolysis'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'energetik',
      slug: L('energetik', 'energetics'),
      title: L('Energetik', 'Energetics'),
      description: L('Enthalpie, Entropie und freie Enthalpie.', 'Enthalpy, entropy and Gibbs free energy.'),
      grades: [11, 13],
      kmk: [],
      topics: [
        {
          id: 'energetik',
          title: L('Energetik', 'Energetics'),
          grades: [11, 13],
          simulations: [
            {
              // Nr. 8 in docs/CHEMIE-PLAN.md
              id: 'kalorimetrie',
              status: 'ready',
              slug: L('kalorimetrie', 'calorimetry'),
              title: L('Reaktionsenthalpie und Kalorimetrie', 'Reaction enthalpy and calorimetry'),
              summary: L(
                'Um wie viel Grad erwärmt sich die Lösung, wenn Salzsäure und Natronlauge reagieren? Temperatur messen, Wärme und molare Reaktionsenthalpie berechnen, die Kalorimeterkonstante bestimmen, ΔT extrapolieren und Brennstoffe unter der Dose und im Bombenkalorimeter vergleichen.',
                'By how many degrees does the solution warm up when hydrochloric acid and sodium hydroxide react? Measure the temperature, calculate the heat and the molar enthalpy of reaction, determine the calorimeter constant, extrapolate ΔT and compare fuels under a can and in a bomb calorimeter.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Kalorimetrie', 'Kalorimeter', 'Reaktionsenthalpie', 'Neutralisationsenthalpie', 'Lösungsenthalpie', 'Verbrennungsenthalpie', 'exotherm', 'endotherm', 'Wärme', 'Temperaturänderung', 'spezifische Wärmekapazität', 'Kalorimeterkonstante', 'Mischtemperatur', 'Extrapolation', 'Brennwert', 'Wirkungsgrad', 'Bombenkalorimeter', 'Kältekompresse', 'Wärmekissen'],
                ['calorimetry', 'calorimeter', 'enthalpy of reaction', 'enthalpy of neutralisation', 'enthalpy of solution', 'enthalpy of combustion', 'exothermic', 'endothermic', 'heat', 'temperature change', 'specific heat capacity', 'calorimeter constant', 'mixing temperature', 'extrapolation', 'energy value', 'efficiency', 'bomb calorimeter', 'cold pack', 'heat pack'],
              ),
            },
            {
              // Nr. 9 in docs/CHEMIE-PLAN.md
              id: 'hess',
              status: 'ready',
              slug: L('satz-von-hess', 'hess-law'),
              title: L('Satz von Hess und Bildungsenthalpien', 'Hess\'s law and enthalpies of formation'),
              summary: L(
                'Zwei Wege, ein Ergebnis: Kreisprozesse im Enthalpiediagramm, Gleichungen umkehren und addieren, ΔrH° aus Bildungsenthalpien, Brennwert und Heizwert, Abschätzung über Bindungsenthalpien und der Born-Haber-Kreisprozess.',
                'Two routes, one result: cycles in the enthalpy diagram, reversing and adding equations, ΔrH° from enthalpies of formation, gross and net heating value, estimates from bond enthalpies and the Born–Haber cycle.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Satz von Hess', 'Bildungsenthalpie', 'Reaktionsenthalpie', 'Enthalpiediagramm', 'Kreisprozess', 'Zustandsgröße', 'Verbrennungsenthalpie', 'Brennwert', 'Heizwert', 'Bindungsenthalpie', 'Born-Haber', 'Gitterenthalpie'],
                ['Hess’s law', 'enthalpy of formation', 'enthalpy of reaction', 'enthalpy diagram', 'cycle', 'state function', 'enthalpy of combustion', 'gross heating value', 'net heating value', 'bond enthalpy', 'Born–Haber', 'lattice enthalpy'],
              ),
            },
            {
              // Nr. 10 in docs/CHEMIE-PLAN.md
              id: 'entropie',
              status: 'ready',
              slug: L('entropie', 'entropy'),
              title: L('Entropie', 'Entropy'),
              summary: L(
                'Warum verteilt sich ein Gas, warum fließt Wärme von heiß nach kalt? Möglichkeiten zählen, S = k · ln W, Standardentropien, Reaktionsentropie und der zweite Hauptsatz mit System und Umgebung.',
                'Why does a gas spread out, why does heat flow from hot to cold? Count the ways, S = k · ln W, standard entropies, entropy of reaction and the second law with system and surroundings.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Entropie', 'Mikrozustände', 'Boltzmann', 'zweiter Hauptsatz', 'dritter Hauptsatz', 'Standardentropie', 'Reaktionsentropie', 'Umgebung', 'Freiwilligkeit', 'Trouton-Regel', 'Einstein-Festkörper'],
                ['entropy', 'microstates', 'Boltzmann', 'second law', 'third law', 'standard entropy', 'entropy of reaction', 'surroundings', 'spontaneity', 'Trouton’s rule', 'Einstein solid'],
              ),
            },
            {
              // Nr. 11 in docs/CHEMIE-PLAN.md
              id: 'freie-enthalpie',
              status: 'ready',
              slug: L('freie-enthalpie', 'gibbs-free-energy'),
              title: L('Freie Enthalpie (Gibbs-Helmholtz)', 'Gibbs free energy'),
              summary: L(
                'Wann läuft eine Reaktion freiwillig ab? ΔG = ΔH − T · ΔS als Gerade über der Temperatur, Grenztemperatur, Gleichgewichtskonstante, Zellspannung und das Ellingham-Diagramm der Metallgewinnung.',
                'When does a reaction run by itself? ΔG = ΔH − T · ΔS as a line against temperature, limiting temperature, equilibrium constant, cell voltage and the Ellingham diagram of metal extraction.',
              ),
              grades: [11, 13],
              keywords: L(
                ['freie Enthalpie', 'Gibbs-Energie', 'Gibbs-Helmholtz-Gleichung', 'exergonisch', 'endergonisch', 'Grenztemperatur', 'Gleichgewichtskonstante', 'Zellspannung', 'Ellingham-Diagramm', 'Hochofen', 'Kalkbrennen'],
                ['Gibbs free energy', 'Gibbs–Helmholtz equation', 'exergonic', 'endergonic', 'limiting temperature', 'equilibrium constant', 'cell voltage', 'Ellingham diagram', 'blast furnace', 'lime burning'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'kinetik-gleichgewicht',
      slug: L('kinetik-und-gleichgewicht', 'kinetics-and-equilibrium'),
      title: L('Kinetik und Gleichgewicht', 'Kinetics and equilibrium'),
      description: L('Wie schnell Reaktionen laufen und wo sie stehen bleiben.', 'How fast reactions run and where they come to rest.'),
      grades: [9, 13],
      kmk: [],
      topics: [
        {
          id: 'kinetik',
          title: L('Reaktionsgeschwindigkeit', 'Reaction rate'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 22 in docs/CHEMIE-PLAN.md
              id: 'reaktionsgeschwindigkeit',
              status: 'ready',
              slug: L('reaktionsgeschwindigkeit', 'reaction-rate'),
              title: L('Reaktionsgeschwindigkeit und Geschwindigkeitsgesetz', 'Reaction rate and rate law'),
              summary: L(
                'Reaktionsgeschwindigkeit messen: Magnesium mit Kolbenprober, Marmor auf der Waage und der Kreuz-Versuch mit Thiosulfat, jeweils mit Vergleichsversuch für Konzentration, Temperatur und Zerteilungsgrad. Mittlere und momentane Geschwindigkeit als Sekante und Tangente, Stoßtheorie im Teilchenkasten und das Geschwindigkeitsgesetz mit Anfangsgeschwindigkeitsmethode, Reaktionsordnung und Halbwertszeit.',
                'Measuring reaction rates: magnesium with a gas syringe, marble on a balance and the disappearing-cross experiment with thiosulfate, each with a comparison run for concentration, temperature and particle size. Mean and instantaneous rate as secant and tangent, collision theory in a particle box and the rate law with the method of initial rates, reaction order and half-life.',
              ),
              grades: [7, 13],
              keywords: L(
                ['Reaktionsgeschwindigkeit', 'Geschwindigkeitsgesetz', 'Reaktionsordnung', 'Halbwertszeit', 'mittlere Geschwindigkeit', 'momentane Geschwindigkeit', 'Tangente', 'Stoßtheorie', 'wirksamer Stoß', 'RGT-Regel', 'Zerteilungsgrad', 'Konzentration', 'Temperatur', 'Kolbenprober', 'Marmor', 'Magnesium', 'Natriumthiosulfat', 'Anfangsgeschwindigkeitsmethode', 'Variablenkontrolle'],
                ['reaction rate', 'rate law', 'reaction order', 'half-life', 'mean rate', 'instantaneous rate', 'tangent', 'collision theory', 'effective collision', '10-degree rule', 'particle size', 'concentration', 'temperature', 'gas syringe', 'marble', 'magnesium', 'sodium thiosulfate', 'method of initial rates', 'control of variables'],
              ),
            },
            {
              // Nr. 23 in docs/CHEMIE-PLAN.md
              id: 'aktivierungsenergie',
              status: 'ready',
              slug: L('aktivierungsenergie', 'activation-energy'),
              title: L('Stoßtheorie und Aktivierungsenergie', 'Collision theory and activation energy'),
              summary: L(
                'Warum ein Eisen-Schwefel-Gemisch erst nach dem Erhitzen weiterglüht, Kupfersulfat-Hydrat aber nur mit Brenner zerfällt: Energiediagramm mit Aktivierungsenergie und Reaktionsenthalpie, wirksame Stöße mit Energie und Ausrichtung, die Energieverteilung bei zwei Temperaturen und die Arrhenius-Auswertung echter Messreihen.',
                'Why an iron–sulfur mixture keeps glowing once heated while copper sulfate hydrate only decomposes over the burner: energy diagram with activation energy and reaction enthalpy, effective collisions with energy and orientation, the energy distribution at two temperatures and the Arrhenius analysis of real data sets.',
              ),
              grades: [7, 13],
              keywords: L(
                ['Aktivierungsenergie', 'Stoßtheorie', 'wirksamer Stoß', 'Energiediagramm', 'Übergangszustand', 'Reaktionsenthalpie', 'exotherm', 'endotherm', 'Zündung', 'Knallgasprobe', 'Eisensulfid', 'Maxwell-Boltzmann-Verteilung', 'Energieverteilung', 'RGT-Regel', 'Arrhenius-Gleichung', 'Arrhenius-Diagramm', 'Geschwindigkeitskonstante'],
                ['activation energy', 'collision theory', 'effective collision', 'energy diagram', 'transition state', 'reaction enthalpy', 'exothermic', 'endothermic', 'ignition', 'hydrogen pop test', 'iron sulfide', 'Maxwell–Boltzmann distribution', 'energy distribution', '10-degree rule', 'Arrhenius equation', 'Arrhenius plot', 'rate constant'],
              ),
            },
            {
              // Nr. 24 in docs/CHEMIE-PLAN.md
              id: 'katalyse',
              status: 'ready',
              slug: L('katalyse', 'catalysis'),
              title: L('Katalyse', 'Catalysis'),
              summary: L(
                'Wasserstoffperoxid mit Braunstein, Kaliumiodid und Kartoffel zersetzen: Sauerstoff im Kolbenprober, Waage für den Katalysator und zweite Portion. Energiediagramm mit und ohne Katalysator mit Teilschritten, Platin-Oberfläche im Abgaskatalysator mit Anspringtemperatur und Katalysatorgift, Enzyme mit Optimum, Sättigung und Hemmstoff sowie die Veresterung: schneller im Gleichgewicht, aber nicht mehr Ester.',
                'Decomposing hydrogen peroxide with manganese dioxide, potassium iodide and potato: oxygen in a gas syringe, a balance for the catalyst and a second portion. Energy diagram with and without catalyst and its steps, the platinum surface in a catalytic converter with light-off temperature and catalyst poison, enzymes with optimum, saturation and inhibitor, and esterification: equilibrium sooner, but no more ester.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Katalyse', 'Katalysator', 'Aktivierungsenergie', 'Energiediagramm', 'Zwischenstufe', 'homogene Katalyse', 'heterogene Katalyse', 'Biokatalyse', 'Enzym', 'Katalase', 'Wasserstoffperoxid', 'Braunstein', 'Kaliumiodid', 'Abgaskatalysator', 'Platin', 'Adsorption', 'Katalysatorgift', 'Anspringtemperatur', 'Michaelis-Menten', 'Temperaturoptimum', 'Hemmstoff', 'Säurekatalyse', 'Veresterung', 'Gleichgewicht'],
                ['catalysis', 'catalyst', 'activation energy', 'energy diagram', 'intermediate', 'homogeneous catalysis', 'heterogeneous catalysis', 'biocatalysis', 'enzyme', 'catalase', 'hydrogen peroxide', 'manganese dioxide', 'potassium iodide', 'catalytic converter', 'platinum', 'adsorption', 'catalyst poison', 'light-off temperature', 'Michaelis–Menten', 'temperature optimum', 'inhibitor', 'acid catalysis', 'esterification', 'equilibrium'],
              ),
            },
          ],
        },
        {
          id: 'gleichgewicht',
          title: L('Chemisches Gleichgewicht', 'Chemical equilibrium'),
          grades: [10, 13],
          simulations: [
            {
              // Nr. 19 in docs/CHEMIE-PLAN.md
              id: 'gleichgewicht',
              status: 'ready',
              slug: L('chemisches-gleichgewicht', 'chemical-equilibrium'),
              title: L('Chemisches Gleichgewicht und MWG', 'Chemical equilibrium and the law of mass action'),
              summary: L(
                'Hin- und Rückreaktion im Teilchenmodell, Konzentrationen und Geschwindigkeiten über der Zeit, Gleichgewicht von beiden Seiten, Massenwirkungsgesetz mit Reaktionsquotient und Versuchsreihe.',
                'Forward and back reaction in the particle model, concentrations and rates over time, equilibrium from both sides, the law of mass action with reaction quotient and a series of experiments.',
              ),
              grades: [10, 13],
              keywords: L(
                ['chemisches Gleichgewicht', 'dynamisches Gleichgewicht', 'Massenwirkungsgesetz', 'MWG', 'Gleichgewichtskonstante', 'Reaktionsquotient', 'Hinreaktion', 'Rückreaktion', 'Veresterung', 'Iodwasserstoff', 'Katalysator'],
                ['chemical equilibrium', 'dynamic equilibrium', 'law of mass action', 'equilibrium constant', 'reaction quotient', 'forward reaction', 'back reaction', 'esterification', 'hydrogen iodide', 'catalyst'],
              ),
            },
            {
              // Nr. 20 in docs/CHEMIE-PLAN.md
              id: 'le-chatelier',
              status: 'ready',
              slug: L('prinzip-von-le-chatelier', 'le-chatelier-principle'),
              title: L('Prinzip von Le Chatelier', 'Le Chatelier\'s principle'),
              summary: L(
                'Ein Gleichgewicht stören: Stoffe zugeben und entziehen, verdünnen, Druck im Kolbenprober mit Teilchenbild, Temperatur und Gleichgewichtskonstante. Q und K zeigen, wohin das System ausweicht.',
                'Disturbing an equilibrium: adding and removing substances, diluting, pressure in a gas syringe with particle view, temperature and the equilibrium constant. Q and K show which way the system responds.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Le Chatelier', 'Prinzip vom kleinsten Zwang', 'Gleichgewichtsverschiebung', 'Konzentration', 'Druck', 'Temperatur', 'Eisenthiocyanat', 'Stickstoffdioxid', 'Kolbenprober', 'van ’t Hoff', 'Ammoniak'],
                ['Le Chatelier', 'equilibrium shift', 'concentration', 'pressure', 'temperature', 'iron thiocyanate', 'nitrogen dioxide', 'gas syringe', 'van ’t Hoff', 'ammonia'],
              ),
            },
            {
              // Nr. 21 in docs/CHEMIE-PLAN.md
              id: 'haber-bosch',
              status: 'ready',
              slug: L('haber-bosch-verfahren', 'haber-bosch-process'),
              title: L('Haber-Bosch-Verfahren', 'Haber–Bosch process'),
              summary: L(
                'Ammoniaksynthese: Lage des Gleichgewichts bei Temperatur und Druck mit Teilchenbild, der Kompromiss zwischen Lage und Geschwindigkeit, der Katalysator, die Anlage mit Kreislauf und das technische Verfahren mit Wärmetauscher und Energiebilanz.',
                'Ammonia synthesis: position of equilibrium with temperature and pressure and a particle view, the compromise between position and rate, the catalyst, the plant with its recycle loop and the industrial process with heat exchanger and energy balance.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Haber-Bosch', 'Ammoniak', 'Ammoniaksynthese', 'Gleichgewicht', 'Le Chatelier', 'Katalysator', 'Eisenkatalysator', 'Kreislauf', 'Düngemittel', 'großtechnisch', 'Ausbeute', 'Energiebilanz', 'Gegenstrom', 'Wärmetauscher'],
                ['Haber–Bosch', 'ammonia', 'ammonia synthesis', 'equilibrium', 'Le Chatelier', 'catalyst', 'iron catalyst', 'recycle loop', 'fertiliser', 'industrial process', 'yield', 'energy balance', 'countercurrent', 'heat exchanger'],
              ),
            },
            {
              // Nr. 31 in docs/CHEMIE-PLAN.md
              id: 'loeslichkeitsprodukt',
              status: 'ready',
              slug: L('loeslichkeitsprodukt', 'solubility-product'),
              title: L('Löslichkeitsgleichgewicht und Löslichkeitsprodukt', 'Solubility equilibrium and solubility product'),
              summary: L(
                'Salz lösen bis zur Sättigung mit Bodenkörper und dynamischem Gleichgewicht, Löslichkeit aus K_L, gleichioniger Zusatz und Fällung über das Ionenprodukt.',
                'Dissolve a salt up to saturation with solid and dynamic equilibrium, solubility from K_sp, common-ion effect and precipitation via the ion product.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Löslichkeitsprodukt', 'Löslichkeit', 'Sättigung', 'Bodenkörper', 'Ionenprodukt', 'Fällung', 'Niederschlag', 'gleichioniger Zusatz', 'Silberchlorid', 'Bariumsulfat', 'KL'],
                ['solubility product', 'solubility', 'saturation', 'solid', 'ion product', 'precipitation', 'precipitate', 'common-ion effect', 'silver chloride', 'barium sulfate', 'Ksp'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'organische-chemie',
      slug: L('organische-chemie', 'organic-chemistry'),
      title: L('Organische Chemie', 'Organic chemistry'),
      description: L('Stoffklassen, Isomerie und Reaktionsmechanismen.', 'Compound classes, isomerism and reaction mechanisms.'),
      grades: [9, 13],
      kmk: [],
      topics: [
        {
          id: 'stoffklassen',
          title: L('Stoffklassen', 'Compound classes'),
          grades: [9, 12],
          simulations: [
            {
              // Nr. 64 in docs/CHEMIE-PLAN.md
              id: 'alkane',
              status: 'ready',
              slug: L('alkane-und-homologe-reihe', 'alkanes-and-homologous-series'),
              title: L('Alkane und homologe Reihe', 'Alkanes and homologous series'),
              summary: L(
                'Von Methan bis Decan: Struktur- und Skelettformel, Kugel-Stab- und Kalottenmodell, Siedetemperaturen und Verbrennung. Isomere von Butan bis Heptan Schritt für Schritt nach IUPAC benennen, mit Aufgaben.',
                'From methane to decane: structural and skeletal formulas, ball-and-stick and space-filling models, boiling points and combustion. Name the isomers from butane to heptane step by step following IUPAC rules, with tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Alkane', 'homologe Reihe', 'Methan', 'Ethan', 'Propan', 'Butan', 'Summenformel', 'Halbstrukturformel', 'Skelettformel', 'Siedetemperatur', 'Van-der-Waals-Kräfte', 'Isomerie', 'Konstitutionsisomere', 'IUPAC', 'Nomenklatur', 'Verbrennung', 'gesättigte Kohlenwasserstoffe'],
                ['alkanes', 'homologous series', 'methane', 'ethane', 'propane', 'butane', 'molecular formula', 'condensed formula', 'skeletal formula', 'boiling point', 'van der Waals forces', 'isomerism', 'constitutional isomers', 'IUPAC', 'nomenclature', 'combustion', 'saturated hydrocarbons'],
              ),
            },
            {
              // Nr. 65 in docs/CHEMIE-PLAN.md
              id: 'alkene-alkine',
              status: 'ready',
              slug: L('alkene-und-alkine', 'alkenes-and-alkynes'),
              title: L('Alkene und Alkine', 'Alkenes and alkynes'),
              summary: L(
                'Ethan, Ethen und Ethin nebeneinander: Einfach-, Doppel- und Dreifachbindung mit Länge, Winkel und Molekülgestalt. Die Bromwasser-Probe zeigt Mehrfachbindungen. Isomere mit cis- und trans-Form und Aufgaben.',
                'Ethane, ethene and ethyne side by side: single, double and triple bonds with length, angle and molecular shape. The bromine water test reveals multiple bonds. Isomers with cis and trans forms, and tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Alkene', 'Alkine', 'Ethen', 'Ethin', 'Ethylen', 'Acetylen', 'Doppelbindung', 'Dreifachbindung', 'ungesättigt', 'Bromwasser', 'Bindungslänge', 'Bindungswinkel', 'cis-trans-Isomerie', 'E/Z-Isomerie', 'Butene', 'Nomenklatur'],
                ['alkenes', 'alkynes', 'ethene', 'ethyne', 'ethylene', 'acetylene', 'double bond', 'triple bond', 'unsaturated', 'bromine water', 'bond length', 'bond angle', 'cis-trans isomerism', 'E/Z isomerism', 'butenes', 'nomenclature'],
              ),
            },
            {
              // Nr. 66 in docs/CHEMIE-PLAN.md
              id: 'erdoel',
              status: 'ready',
              slug: L('erdoel-und-fraktionierte-destillation', 'crude-oil-and-fractional-distillation'),
              title: L('Erdöl und fraktionierte Destillation', 'Crude oil and fractional distillation'),
              summary: L(
                'Im Destillationsturm steigen die Moleküle des Rohöls auf und kondensieren je nach Siedetemperatur: Gas, Benzin, Kerosin, Diesel und Rückstand. Cracken spaltet lange Ketten, damit mehr Benzin entsteht. Mit Aufgaben.',
                'In the distillation column the molecules of crude oil rise and condense according to their boiling point: gas, petrol, kerosene, diesel and residue. Cracking splits long chains to make more petrol. With tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Erdöl', 'Rohöl', 'fraktionierte Destillation', 'Destillationskolonne', 'Raffinerie', 'Fraktion', 'Benzin', 'Kerosin', 'Diesel', 'Heizöl', 'Bitumen', 'Siedebereich', 'Cracken', 'Alkane', 'Alkene', 'fossile Brennstoffe'],
                ['crude oil', 'petroleum', 'fractional distillation', 'distillation column', 'refinery', 'fraction', 'petrol', 'kerosene', 'diesel', 'heating oil', 'bitumen', 'boiling range', 'cracking', 'alkanes', 'alkenes', 'fossil fuels'],
              ),
            },
            {
              // Nr. 67 in docs/CHEMIE-PLAN.md
              id: 'alkohole',
              status: 'ready',
              slug: L('alkohole', 'alcohols'),
              title: L('Alkohole', 'Alcohols'),
              summary: L(
                'Von Methanol bis Decanol: Die OH-Gruppe macht Alkohole wasserfreundlich, die Kette wasserabweisend. Siedetemperatur im Vergleich zu Alkanen, Löslichkeit, primäre bis tertiäre und mehrwertige Alkohole. Mit Aufgaben.',
                'From methanol to decanol: the OH group makes alcohols water-loving, the chain water-repelling. Boiling points compared with alkanes, solubility, primary to tertiary and polyhydric alcohols. With tasks.',
              ),
              grades: [8, 12],
              keywords: L(
                ['Alkohole', 'Alkanole', 'Ethanol', 'Methanol', 'Hydroxygruppe', 'funktionelle Gruppe', 'Wasserstoffbrücken', 'hydrophil', 'hydrophob', 'Löslichkeit', 'Siedetemperatur', 'primär', 'sekundär', 'tertiär', 'Glykol', 'Glycerin', 'mehrwertige Alkohole'],
                ['alcohols', 'alkanols', 'ethanol', 'methanol', 'hydroxyl group', 'functional group', 'hydrogen bonds', 'hydrophilic', 'hydrophobic', 'solubility', 'boiling point', 'primary', 'secondary', 'tertiary', 'glycol', 'glycerol', 'polyhydric alcohols'],
              ),
            },
            {
              // Nr. 69 in docs/CHEMIE-PLAN.md
              id: 'carbonsaeuren',
              status: 'ready',
              slug: L('carbonsaeuren', 'carboxylic-acids'),
              title: L('Carbonsäuren', 'Carboxylic acids'),
              summary: L(
                'Von Ameisensäure bis Decansäure: Die Carboxygruppe macht Carbonsäuren sauer und lässt sie hoch sieden. pH-Wert und Protolysegrad, Chloressigsäuren als stärkere Säuren. Mit Aufgaben.',
                'From formic acid to decanoic acid: the carboxy group makes carboxylic acids acidic and gives them high boiling points. pH and degree of protolysis, chloroacetic acids as stronger acids. With tasks.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Carbonsäure', 'Carboxygruppe', 'Essigsäure', 'Ameisensäure', 'Buttersäure', 'homologe Reihe', 'pKs-Wert', 'Protolysegrad', 'Chloressigsäure', 'Acetat', 'Wasserstoffbrücke', 'Dimer'],
                ['carboxylic acid', 'carboxy group', 'acetic acid', 'formic acid', 'butyric acid', 'homologous series', 'pKa', 'degree of protolysis', 'chloroacetic acid', 'acetate', 'hydrogen bond', 'dimer'],
              ),
            },
            {
              // Nr. 68 in docs/CHEMIE-PLAN.md
              id: 'oxidation-alkohole',
              status: 'ready',
              slug: L('oxidation-von-alkoholen', 'oxidation-of-alcohols'),
              title: L('Oxidation von Alkoholen: Aldehyde und Ketone', 'Oxidation of alcohols: aldehydes and ketones'),
              summary: L(
                'Ein heißer Kupferdraht macht aus Ethanol Ethanal: Primäre Alkohole werden zu Aldehyden und Carbonsäuren, sekundäre zu Ketonen, tertiäre gar nicht. Mit Oxidationszahlen, Fehling-, Tollens- und Schiff-Probe und Aufgaben.',
                'A hot copper wire turns ethanol into ethanal: primary alcohols become aldehydes and carboxylic acids, secondary ones ketones, tertiary ones nothing. With oxidation numbers, Fehling, Tollens and Schiff tests and tasks.',
              ),
              grades: [9, 12],
              keywords: L(
                ['Aldehyd', 'Keton', 'Ethanal', 'Propanon', 'Aceton', 'Oxidationszahl', 'Fehling-Probe', 'Tollens-Probe', 'Silberspiegel', 'Schiff-Probe', 'Kupferoxid', 'Carbonsäure'],
                ['aldehyde', 'ketone', 'ethanal', 'propanone', 'acetone', 'oxidation number', "Fehling's test", 'Tollens test', 'silver mirror', "Schiff's test", 'copper oxide', 'carboxylic acid'],
              ),
            },
          ],
        },
        {
          id: 'isomerie',
          title: L('Isomerie', 'Isomerism'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 70 in docs/CHEMIE-PLAN.md
              id: 'isomerie',
              status: 'ready',
              slug: L('isomerie-arten', 'types-of-isomerism'),
              title: L('Isomerie', 'Isomerism'),
              summary: L(
                'Gleiche Summenformel, verschiedene Stoffe: Ethanol und Dimethylether, Butan und Isobutan, cis- und trans-But-2-en. Isomere vergleichen und Ketten-, Stellungs-, Funktions- und cis-trans-Isomerie unterscheiden. Mit Aufgaben.',
                'Same molecular formula, different substances: ethanol and dimethyl ether, butane and isobutane, cis- and trans-but-2-ene. Compare isomers and tell chain, positional, functional group and cis-trans isomerism apart. With tasks.',
              ),
              grades: [8, 13],
              keywords: L(
                ['Isomerie', 'Isomer', 'Konstitutionsisomerie', 'Stereoisomerie', 'Kettenisomerie', 'Stellungsisomerie', 'Funktionsisomerie', 'cis-trans-Isomerie', 'Summenformel', 'Strukturformel', 'Dimethylether', 'Isobutan'],
                ['isomerism', 'isomer', 'constitutional isomerism', 'stereoisomerism', 'chain isomerism', 'positional isomerism', 'functional group isomerism', 'cis-trans isomerism', 'molecular formula', 'structural formula', 'dimethyl ether', 'isobutane'],
              ),
            },
            {
              // Nr. 71 in docs/CHEMIE-PLAN.md
              id: 'chiralitaet',
              status: 'ready',
              slug: L('chiralitaet-fischer-projektion', 'chirality-fischer-projection'),
              title: L('Chiralität und Fischer-Projektion', 'Chirality and Fischer projection'),
              summary: L(
                'Bild und Spiegelbild wie linke und rechte Hand: Milchsäure, Alanin und Glycerinaldehyd räumlich drehen, in die Fischer-Projektion übersetzen und mit den CIP-Regeln R oder S bestimmen. D/L, Enantiomere, Racemat. Mit Aufgaben.',
                'Image and mirror image like left and right hands: rotate lactic acid, alanine and glyceraldehyde in space, translate them into the Fischer projection and assign R or S with the CIP rules. D/L, enantiomers, racemate. With tasks.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Chiralität', 'chiral', 'Enantiomer', 'Spiegelbild', 'Stereozentrum', 'asymmetrisches C-Atom', 'Fischer-Projektion', 'CIP-Regeln', 'R/S', 'D/L', 'Milchsäure', 'Alanin', 'Racemat', 'optische Aktivität'],
                ['chirality', 'chiral', 'enantiomer', 'mirror image', 'stereocentre', 'asymmetric carbon', 'Fischer projection', 'CIP rules', 'R/S', 'D/L', 'lactic acid', 'alanine', 'racemate', 'optical activity'],
              ),
            },
          ],
        },
        {
          id: 'mechanismen',
          title: L('Reaktionsmechanismen', 'Reaction mechanisms'),
          grades: [10, 13],
          simulations: [
            {
              // Nr. 12 in docs/CHEMIE-PLAN.md
              id: 'radikalische-substitution',
              status: 'ready',
              slug: L('radikalische-substitution', 'free-radical-substitution'),
              title: L('Radikalische Substitution', 'Free-radical substitution'),
              summary: L(
                'Halogenierung von Alkanen als Kettenreaktion: Start, Kette und Abbruch mit Halbpfeilen, Teilchen im Licht, Energetik aus Bindungsenthalpien, Selektivität und Mehrfachsubstitution.',
                'Halogenation of alkanes as a chain reaction: initiation, propagation and termination with half-headed arrows, particles in light, energetics from bond enthalpies, selectivity and multiple substitution.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Radikal', 'Kettenreaktion', 'Homolyse', 'Halbpfeil', 'Chlorierung', 'Bromierung', 'Methan', 'Bindungsenthalpie', 'Selektivität', 'Halogenalkan'],
                ['radical', 'chain reaction', 'homolysis', 'fishhook arrow', 'chlorination', 'bromination', 'methane', 'bond enthalpy', 'selectivity', 'haloalkane'],
              ),
            },
            {
              // Nr. 13 in docs/CHEMIE-PLAN.md
              id: 'elektrophile-addition',
              status: 'ready',
              slug: L('elektrophile-addition', 'electrophilic-addition'),
              title: L('Elektrophile Addition', 'Electrophilic addition'),
              summary: L(
                'Addition an die C=C-Doppelbindung: Bromonium-Ion und Carbokation mit Elektronenpaar-Pfeilen, Bromwasser-Probe, Konkurrenzversuch als Teilchenmodell, Markownikow-Regel, anti-Addition und Energetik aus Bindungsenthalpien.',
                'Addition to the C=C double bond: bromonium ion and carbocation with electron-pair arrows, bromine water test, competition experiment as a particle model, Markovnikov\'s rule, anti addition and energetics from bond enthalpies.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Addition', 'Alken', 'Doppelbindung', 'Elektrophil', 'Nucleophil', 'Bromonium-Ion', 'Carbokation', 'Markownikow', 'Bromwasser', 'Heterolyse'],
                ['addition', 'alkene', 'double bond', 'electrophile', 'nucleophile', 'bromonium ion', 'carbocation', 'Markovnikov', 'bromine water', 'heterolysis'],
              ),
            },
            {
              // Nr. 14 in docs/CHEMIE-PLAN.md
              id: 'nukleophile-substitution',
              status: 'ready',
              slug: L('nukleophile-substitution', 'nucleophilic-substitution'),
              title: L('Nukleophile Substitution (SN1/SN2)', 'Nucleophilic substitution (SN1/SN2)'),
              summary: L(
                'SN2 und SN1 im räumlichen Modell: Rückseitenangriff mit Regenschirm-Umklappen, Carbokation als Zwischenstufe, Geschwindigkeitsgesetze aus Messreihen, Einflüsse von Substrat, Abgangsgruppe, Nucleophil und Lösemittel, Walden-Umkehr und Silbernitrat-Probe.',
                'SN2 and SN1 in a 3D model: backside attack with umbrella flip, carbocation as intermediate, rate laws from measurement series, effects of substrate, leaving group, nucleophile and solvent, Walden inversion and the silver nitrate test.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Substitution', 'SN1', 'SN2', 'Halogenalkan', 'Nucleophil', 'Abgangsgruppe', 'Carbokation', 'Übergangszustand', 'Walden-Umkehr', 'Geschwindigkeitsgesetz', 'Silbernitrat'],
                ['substitution', 'SN1', 'SN2', 'haloalkane', 'nucleophile', 'leaving group', 'carbocation', 'transition state', 'Walden inversion', 'rate law', 'silver nitrate'],
              ),
            },
            {
              // Nr. 15 in docs/CHEMIE-PLAN.md
              id: 'eliminierung',
              status: 'ready',
              slug: L('eliminierung', 'elimination'),
              title: L('Eliminierung (E1/E2)', 'Elimination (E1/E2)'),
              summary: L(
                'E2 und E1 im räumlichen Modell: Base am β-H, anti-periplanare Anordnung, Carbokation bei der Dehydratisierung, Regel von Saytzeff und Hofmann-Produkt, Konkurrenz mit der Substitution und der Versuch „Ethen aus Ethanol“ mit Bromwasser-Probe.',
                'E2 and E1 in a 3D model: base at the β hydrogen, anti-periplanar arrangement, carbocation in dehydration, Zaitsev’s rule and the Hofmann product, competition with substitution and the experiment “ethene from ethanol” with the bromine water test.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Eliminierung', 'E1', 'E2', 'Alken', 'Dehydratisierung', 'Saytzeff', 'Hofmann', 'anti-periplanar', 'Newman-Projektion', 'Carbokation', 'Bromwasser', 'Ethen'],
                ['elimination', 'E1', 'E2', 'alkene', 'dehydration', 'Zaitsev', 'Hofmann', 'anti-periplanar', 'Newman projection', 'carbocation', 'bromine water', 'ethene'],
              ),
            },
            {
              // Nr. 16 in docs/CHEMIE-PLAN.md
              id: 'benzol-mesomerie',
              status: 'ready',
              slug: L('benzol-mesomerie', 'benzene-resonance'),
              title: L('Benzol und Mesomerie', 'Benzene and resonance'),
              summary: L(
                'Das Benzol-Rätsel: gleich lange Bindungen und nur drei Dibrombenzole. Mesomere Grenzformeln mit Elektronenpfeilen (Benzol, Carbonat, Nitrat, Acetat, Ozon, Allyl, Phenolat), Mesomerieenergie aus Hydrierenthalpien, Orbitalmodell mit Hückel-Regel und der Bromwasser-Versuch mit Cyclohexen und Benzol.',
                'The benzene puzzle: equal bond lengths and only three dibromobenzenes. Resonance structures with curly arrows (benzene, carbonate, nitrate, acetate, ozone, allyl, phenoxide), resonance energy from hydrogenation enthalpies, the orbital model with Hückel’s rule and the bromine water test with cyclohexene and benzene.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Benzol', 'Mesomerie', 'Grenzformel', 'Kekulé', 'Aromat', 'aromatisch', 'Hückel-Regel', 'Mesomerieenergie', 'Hydrierenthalpie', 'Delokalisation', 'π-Elektronen', 'Carbonat', 'Bromwasser'],
                ['benzene', 'resonance', 'resonance structure', 'Kekulé', 'aromatic', 'aromaticity', 'Hückel’s rule', 'resonance energy', 'hydrogenation enthalpy', 'delocalisation', 'π electrons', 'carbonate', 'bromine water'],
              ),
            },
            {
              // Nr. 17 in docs/CHEMIE-PLAN.md
              id: 'aromatische-substitution',
              status: 'ready',
              slug: L('aromatische-substitution', 'aromatic-substitution'),
              title: L('Elektrophile aromatische Substitution', 'Electrophilic aromatic substitution'),
              summary: L(
                'Bromierung, Chlorierung, Nitrierung und Friedel-Crafts-Reaktionen Schritt für Schritt: Elektrophil mit Katalysator, π- und σ-Komplex mit Grenzformeln, Rückkehr zum Aromaten. Das Energieprofil zeigt, warum Benzol substituiert und nicht addiert; Zweitsubstitution mit dirigierender Wirkung und der Versuch Kern oder Seitenkette mit Toluol und Phenol.',
                'Bromination, chlorination, nitration and Friedel–Crafts reactions step by step: electrophile with catalyst, π and σ complex with resonance structures, return to the aromatic system. The energy profile shows why benzene is substituted rather than added to; second substitution with directing effects and the ring-or-side-chain experiment with toluene and phenol.',
              ),
              grades: [11, 13],
              keywords: L(
                ['elektrophile Substitution', 'SE-Ar', 'Aromat', 'Benzol', 'Bromierung', 'Nitrierung', 'Friedel-Crafts', 'σ-Komplex', 'Arenium-Ion', 'π-Komplex', 'Zweitsubstitution', 'dirigierende Wirkung', 'ortho', 'meta', 'para', 'Katalysator', 'KKK', 'SSS'],
                ['electrophilic substitution', 'SEAr', 'aromatic', 'benzene', 'bromination', 'nitration', 'Friedel–Crafts', 'σ complex', 'arenium ion', 'π complex', 'second substitution', 'directing effect', 'ortho', 'meta', 'para', 'catalyst', 'side chain'],
              ),
            },
            {
              // Nr. 18 in docs/CHEMIE-PLAN.md
              id: 'veresterung',
              status: 'ready',
              slug: L('veresterung', 'esterification'),
              title: L('Veresterung: Mechanismus und Gleichgewicht', 'Esterification: mechanism and equilibrium'),
              summary: L(
                'Säurekatalysierte Veresterung Schritt für Schritt mit Elektronenpaar-Pfeilen und ¹⁸O-Markierung, im Vergleich die nicht umkehrbare Verseifung. Das Estergleichgewicht mit K_c = 4 reagiert auf Überschuss und Wasserentzug, der Katalysator ändert nur die Geschwindigkeit; Ester-Baukasten mit Namen, Düften und Siedetemperaturen und der Schulversuch mit Titration.',
                'Acid-catalysed esterification step by step with curly arrows and an ¹⁸O label, compared with the irreversible saponification. The ester equilibrium with K_c = 4 responds to excess and removal of water, the catalyst only changes the rate; ester builder with names, smells and boiling points and the school experiment with a titration.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Veresterung', 'Ester', 'Kondensation', 'Esterhydrolyse', 'Verseifung', 'Additions-Eliminierung', 'nukleophiler Angriff', 'Säurekatalyse', '¹⁸O', 'Estergleichgewicht', 'Massenwirkungsgesetz', 'Le Chatelier', 'Katalysator', 'Ethylethanoat', 'Fruchtester', 'Duftstoffe', 'Titration'],
                ['esterification', 'ester', 'condensation', 'ester hydrolysis', 'saponification', 'addition–elimination', 'nucleophilic attack', 'acid catalysis', '¹⁸O', 'ester equilibrium', 'law of mass action', 'Le Chatelier', 'catalyst', 'ethyl ethanoate', 'fruit esters', 'fragrances', 'titration'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'naturstoffe-kunststoffe',
      slug: L('naturstoffe-und-kunststoffe', 'natural-products-and-plastics'),
      title: L('Naturstoffe und Kunststoffe', 'Natural products and plastics'),
      description: L('Fette, Kohlenhydrate, Proteine, Tenside und Kunststoffe.', 'Fats, carbohydrates, proteins, surfactants and plastics.'),
      grades: [9, 13],
      kmk: [],
      topics: [
        {
          id: 'naturstoffe',
          title: L('Naturstoffe', 'Natural products'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 75 in docs/CHEMIE-PLAN.md
              id: 'tenside',
              status: 'ready',
              slug: L('tenside', 'surfactants'),
              title: L('Tenside', 'Surfactants'),
              summary: L(
                'Seife und Waschmittel im Teilchenbild: Kopf und Schwanz, Tenside an der Wasseroberfläche, Oberflächenspannung und Mizellen, der Waschvorgang Schritt für Schritt und warum Seife in hartem Wasser Kalkseife bildet. Mit Aufgaben.',
                'Soap and detergent in the particle picture: head and tail, surfactants at the water surface, surface tension and micelles, washing step by step and why soap forms lime soap in hard water. With tasks.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Tenside', 'Seife', 'Waschmittel', 'hydrophil', 'hydrophob', 'lipophil', 'amphiphil', 'Mizelle', 'Oberflächenspannung', 'kritische Mizellkonzentration', 'Waschvorgang', 'Kalkseife', 'Wasserhärte', 'Verseifung'],
                ['surfactants', 'soap', 'detergent', 'hydrophilic', 'hydrophobic', 'lipophilic', 'amphiphilic', 'micelle', 'surface tension', 'critical micelle concentration', 'washing', 'lime soap', 'water hardness', 'saponification'],
              ),
            },
            {
              // Nr. 72 in docs/CHEMIE-PLAN.md
              id: 'fette',
              status: 'ready',
              slug: L('fette', 'fats'),
              title: L('Fette', 'Fats'),
              summary: L(
                'Fettmoleküle aus Glycerin und drei Fettsäuren bauen, gesättigte und ungesättigte Ketten vergleichen, Speisefette bei verschiedenen Temperaturen, Iodzahl, Verseifung zu Seife und Fetthärtung mit Bromwasser-Probe. Mit Aufgaben.',
                'Build fat molecules from glycerol and three fatty acids, compare saturated and unsaturated chains, edible fats at different temperatures, iodine value, saponification to soap and hardening with the bromine water test. With tasks.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Fette', 'Öle', 'Triglycerid', 'Glycerin', 'Fettsäure', 'gesättigt', 'ungesättigt', 'cis-Doppelbindung', 'Omega-3', 'Iodzahl', 'Verseifung', 'Verseifungszahl', 'Seife', 'Fetthärtung', 'Margarine', 'Bromwasser', 'Schmelztemperatur'],
                ['fats', 'oils', 'triglyceride', 'glycerol', 'fatty acid', 'saturated', 'unsaturated', 'cis double bond', 'omega-3', 'iodine value', 'saponification', 'saponification value', 'soap', 'hardening', 'margarine', 'bromine water', 'melting point'],
              ),
            },
            {
              // Nr. 73 in docs/CHEMIE-PLAN.md
              id: 'kohlenhydrate',
              status: 'ready',
              slug: L('kohlenhydrate', 'carbohydrates'),
              title: L('Kohlenhydrate', 'Carbohydrates'),
              summary: L(
                'Glucose, Fructose und Co. in Fischer-Projektion und Haworth-Formel, α- und β-Form, Mutarotation im Polarimeter. Disaccharide mit glycosidischer Bindung, Stärke, Glykogen und Cellulose im Vergleich, Fehling-, Tollens-, Iod- und Glucose-Nachweis. Mit Aufgaben.',
                'Glucose, fructose and others in Fischer projection and Haworth formula, α and β forms, mutarotation in the polarimeter. Disaccharides with glycosidic bonds, starch, glycogen and cellulose compared, Fehling’s, Tollens’, iodine and glucose tests. With tasks.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Kohlenhydrate', 'Glucose', 'Fructose', 'Monosaccharid', 'Disaccharid', 'Polysaccharid', 'Fischer-Projektion', 'Haworth-Formel', 'Halbacetal', 'anomer', 'Mutarotation', 'glycosidische Bindung', 'Saccharose', 'Maltose', 'Stärke', 'Cellulose', 'Fehling-Probe', 'Iod-Stärke-Probe'],
                ['carbohydrates', 'glucose', 'fructose', 'monosaccharide', 'disaccharide', 'polysaccharide', 'Fischer projection', 'Haworth formula', 'hemiacetal', 'anomeric', 'mutarotation', 'glycosidic bond', 'sucrose', 'maltose', 'starch', 'cellulose', 'Fehling’s test', 'iodine test'],
              ),
            },
            {
              // Nr. 74 in docs/CHEMIE-PLAN.md
              id: 'proteine',
              status: 'ready',
              slug: L('aminosaeuren-proteine', 'amino-acids-proteins'),
              title: L('Aminosäuren und Proteine', 'Amino acids and proteins'),
              summary: L(
                'Aminosäuren als Zwitterion: Formen und Ladung bei jedem pH-Wert, isoelektrischer Punkt. Peptidbindung, Primär- bis Quartärstruktur, Denaturierung durch Hitze, Säure oder Schwermetalle und die Nachweise mit Biuret, Xanthoprotein und Ninhydrin. Mit Aufgaben.',
                'Amino acids as zwitterions: forms and charge at every pH, isoelectric point. Peptide bond, primary to quaternary structure, denaturation by heat, acid or heavy metals and the biuret, xanthoprotein and ninhydrin tests. With tasks.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Aminosäure', 'Protein', 'Eiweiß', 'Zwitterion', 'isoelektrischer Punkt', 'Peptidbindung', 'Peptid', 'Primärstruktur', 'Sekundärstruktur', 'α-Helix', 'β-Faltblatt', 'Tertiärstruktur', 'Quartärstruktur', 'Denaturierung', 'Biuret-Probe', 'Xanthoprotein-Probe', 'Ninhydrin'],
                ['amino acid', 'protein', 'zwitterion', 'isoelectric point', 'peptide bond', 'peptide', 'primary structure', 'secondary structure', 'alpha helix', 'beta sheet', 'tertiary structure', 'quaternary structure', 'denaturation', 'biuret test', 'xanthoprotein test', 'ninhydrin'],
              ),
            },
            {
              // Nr. 96 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'arzneimittel',
              status: 'ready',
              slug: L('arzneimittel', 'pharmaceuticals'),
              title: L('Arzneimittel: von der Weidenrinde zur Tablette', 'Pharmaceuticals: from willow bark to tablet'),
              summary: L(
                'Acetylsalicylsäure als Leitbeispiel: von der Weidenrinde über die Salicylsäure zur Tablette, Synthese mit Massenbilanz, Ausbeute und Atomökonomie, Reinheitsprobe mit Eisen(III)-chlorid. Wirkort (Enzym blockieren), Aufnahme im Magen und Darm und der Weg eines Wirkstoffs bis zur Zulassung. Konzentrations-Zeit-Kurve eines Modellwirkstoffs mit therapeutischem Fenster. Mit Aufgaben.',
                'Acetylsalicylic acid as the leading example: from willow bark via salicylic acid to the tablet, synthesis with mass balance, yield and atom economy, purity test with iron(III) chloride. Site of action (blocking an enzyme), uptake in stomach and gut and the path of a drug to approval. Concentration-time curve of a model drug with its therapeutic window. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Arzneimittel', 'Medikament', 'Wirkstoff', 'Acetylsalicylsäure', 'ASS', 'Salicylsäure', 'Weidenrinde', 'Synthese', 'Ausbeute', 'Atomökonomie', 'Eisen(III)-chlorid-Probe', 'Wirkort', 'Enzym', 'Cyclooxygenase', 'Pharmakokinetik', 'Halbwertszeit', 'therapeutisches Fenster', 'Dosierung', 'klinische Studie'],
                ['pharmaceutical', 'medicine', 'drug', 'active substance', 'acetylsalicylic acid', 'salicylic acid', 'willow bark', 'synthesis', 'yield', 'atom economy', 'iron(III) chloride test', 'site of action', 'enzyme', 'cyclooxygenase', 'pharmacokinetics', 'half-life', 'therapeutic window', 'dosage', 'clinical trial'],
              ),
            },
          ],
        },
        {
          id: 'kunststoffe',
          title: L('Kunststoffe', 'Plastics'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 34 in docs/CHEMIE-PLAN.md
              id: 'kunststoffe',
              status: 'ready',
              slug: L('kunststoffe', 'plastics'),
              title: L('Kunststoffe: Eigenschaften und Recycling', 'Plastics: properties and recycling'),
              summary: L(
                'Thermoplaste, Duroplaste und Elastomere auf der Heizplatte und im Spannrahmen: Ketten, Vernetzung und Kristallbereiche, dazu die Modul-Temperatur-Kurve mit Glas- und Schmelztemperatur. Die Schwimm-Sink-Probe in Wasser, Salzlösung und Ethanol-Wasser erkennt PP, PE, PS, PET und PVC an der Dichte und trennt ein Gemisch in sortenreine Fraktionen. Werkstoffliches, rohstoffliches und energetisches Recycling mit Kettenlänge, Pyrolyseprodukten und Verbrennungsgleichung mit Massenbilanz.',
                'Thermoplastics, thermosets and elastomers on a hot plate and in a stretching frame: chains, cross-links and crystalline regions, with the modulus-temperature curve showing glass and melting temperature. The float-sink test in water, salt solution and ethanol-water identifies PP, PE, PS, PET and PVC by density and separates a mixture into single-type fractions. Mechanical, feedstock and energy recovery with chain length, pyrolysis products and the combustion equation with its mass balance.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Kunststoff', 'Thermoplast', 'Duroplast', 'Elastomer', 'amorph', 'teilkristallin', 'Vernetzung', 'Glasübergangstemperatur', 'Schmelztemperatur', 'Zersetzung', 'Dichte', 'Schwimm-Sink-Probe', 'Kunststofferkennung', 'Recycling', 'werkstoffliches Recycling', 'rohstoffliches Recycling', 'Pyrolyse', 'energetische Verwertung', 'Verbrennung', 'Chlorwasserstoff', 'Polyethen', 'Polypropen', 'Polystyrol', 'PET', 'PVC', 'Recyclingcode'],
                ['plastic', 'thermoplastic', 'thermoset', 'elastomer', 'amorphous', 'semi-crystalline', 'cross-linking', 'glass transition temperature', 'melting temperature', 'decomposition', 'density', 'float-sink test', 'identifying plastics', 'recycling', 'mechanical recycling', 'feedstock recycling', 'pyrolysis', 'energy recovery', 'combustion', 'hydrogen chloride', 'polyethene', 'polypropene', 'polystyrene', 'PET', 'PVC', 'recycling code'],
              ),
            },
            {
              // Nr. 32 in docs/CHEMIE-PLAN.md
              id: 'polymerisation',
              status: 'ready',
              slug: L('polymerisation', 'polymerization'),
              title: L('Polymerisation', 'Polymerisation'),
              summary: L(
                'Aus Ethen, Propen, Vinylchlorid, Styrol, Tetrafluorethen und Methylmethacrylat werden Kunststoffe: Strukturausschnitt, Wiederholungseinheit, Polymerisationsgrad und Reaktionsenthalpie. Der Mechanismus mit Halbpfeilen von Start, Wachstum und Abbruch, Ketten im Teilchenbild mit Längenverteilung und Styrol im Wasserbad, das mit Kugelfallprobe und Umsatzkurve fest wird.',
                'Ethene, propene, vinyl chloride, styrene, tetrafluoroethene and methyl methacrylate become plastics: chain segment, repeat unit, degree of polymerization and reaction enthalpy. The mechanism of initiation, propagation and termination with fishhook arrows, chains as a particle picture with their length distribution and styrene in a water bath that turns solid, with a falling-ball test and conversion curve.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Polymerisation', 'radikalische Polymerisation', 'Monomer', 'Polymer', 'Kunststoff', 'Makromolekül', 'Polyethen', 'Polypropen', 'PVC', 'Polystyrol', 'PTFE', 'PMMA', 'Initiator', 'Dibenzoylperoxid', 'Radikal', 'Kettenstart', 'Kettenwachstum', 'Kettenabbruch', 'Rekombination', 'Disproportionierung', 'Polymerisationsgrad', 'Wiederholungseinheit', 'Taktizität', 'kinetische Kettenlänge'],
                ['polymerization', 'free-radical polymerization', 'monomer', 'polymer', 'plastic', 'macromolecule', 'polyethene', 'polypropene', 'PVC', 'polystyrene', 'PTFE', 'PMMA', 'initiator', 'dibenzoyl peroxide', 'radical', 'initiation', 'propagation', 'termination', 'recombination', 'disproportionation', 'degree of polymerization', 'repeat unit', 'tacticity', 'kinetic chain length'],
              ),
            },
            {
              // Nr. 33 in docs/CHEMIE-PLAN.md
              id: 'polykondensation',
              status: 'ready',
              slug: L('polykondensation', 'polycondensation'),
              title: L('Polykondensation und Polyaddition', 'Polycondensation and polyaddition'),
              summary: L(
                'PET, Polyamid 6,6, Polyamid 6, Polymilchsäure und Polyurethan aus Monomeren mit zwei funktionellen Gruppen: Verknüpfung mit abgespaltenem Wasser oder ohne Nebenprodukt, Wiederholungseinheit und Massenbilanz. Stufenwachstum im Teilchenbild mit Carothers-Gleichung und Überschuss, das Gleichgewicht mit Wasserentzug und der Nylonseiltrick mit Ausbeutekurve.',
                'PET, polyamide 6,6, polyamide 6, polylactic acid and polyurethane from monomers with two functional groups: linkage with water split off or without a by-product, repeat unit and mass balance. Step growth as a particle picture with the Carothers equation and an excess, the equilibrium with water removal and the nylon rope trick with a yield curve.',
              ),
              grades: [9, 13],
              keywords: L(
                ['Polykondensation', 'Polyaddition', 'Kondensation', 'Polyester', 'PET', 'Polyamid', 'Nylon', 'Perlon', 'Polymilchsäure', 'PLA', 'Polyurethan', 'Estergruppe', 'Amidgruppe', 'Urethangruppe', 'funktionelle Gruppe', 'Diol', 'Dicarbonsäure', 'Diamin', 'Diisocyanat', 'Stufenwachstum', 'Carothers-Gleichung', 'Polykondensationsgrad', 'Wiederholungseinheit', 'Nylonseiltrick'],
                ['polycondensation', 'condensation polymerization', 'polyaddition', 'condensation', 'polyester', 'PET', 'polyamide', 'nylon', 'polylactic acid', 'PLA', 'polyurethane', 'ester group', 'amide group', 'urethane group', 'functional group', 'diol', 'dicarboxylic acid', 'diamine', 'diisocyanate', 'step growth', 'Carothers equation', 'degree of polymerization', 'repeat unit', 'nylon rope trick'],
              ),
            },
          ],
        },
      ],
    },
    {
      id: 'licht-umwelt',
      slug: L('licht-und-umwelt', 'light-and-environment'),
      title: L('Licht und Umwelt', 'Light and environment'),
      description: L('Farbstoffe, Fotometrie, Leuchtmittel und der Kohlenstoffkreislauf.', 'Dyes, photometry, light sources and the carbon cycle.'),
      grades: [9, 13],
      kmk: [],
      topics: [
        {
          id: 'umwelt',
          title: L('Umwelt', 'Environment'),
          grades: [9, 13],
          simulations: [
            {
              // Nr. 78 in docs/CHEMIE-PLAN.md
              id: 'kohlenstoffkreislauf',
              status: 'ready',
              slug: L('kohlenstoffkreislauf', 'carbon-cycle'),
              title: L('Kohlenstoffkreislauf und Klima', 'Carbon cycle and climate'),
              summary: L(
                'Kohlenstoffspeicher und jährliche Flüsse von Fotosynthese bis Verbrennung, CO₂-Gehalt der Luft und Erwärmung von 1850 bis 2100 in vier Szenarien, Versauerung der Meere mit pH-Wert und Carbonat-Ionen. Mit Aufgaben.',
                'Carbon stores and yearly fluxes from photosynthesis to combustion, CO₂ in the air and warming from 1850 to 2100 in four scenarios, ocean acidification with pH and carbonate ions. With tasks.',
              ),
              grades: [8, 13],
              keywords: L(
                ['Kohlenstoffkreislauf', 'Kohlenstoffdioxid', 'CO₂', 'Treibhauseffekt', 'Klimawandel', 'Fotosynthese', 'fossile Brennstoffe', 'Senke', 'Emissionen', 'netto null', 'Versauerung der Meere', 'Kohlensäure', 'Carbonat'],
                ['carbon cycle', 'carbon dioxide', 'CO₂', 'greenhouse effect', 'climate change', 'photosynthesis', 'fossil fuels', 'sink', 'emissions', 'net zero', 'ocean acidification', 'carbonic acid', 'carbonate'],
              ),
            },
            {
              // Nr. 94 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'nachhaltigkeit',
              status: 'ready',
              slug: L('nachhaltigkeit', 'sustainability'),
              title: L('Nachhaltigkeit und Energiebilanz', 'Sustainability and energy balance'),
              summary: L(
                'Zwei Herstellungswege desselben Produkts im Vergleich: PET, Aluminium und Ammoniak mit Energie und CO₂ je Kilogramm, Recyclinganteil und Strommix. Atomökonomie und E-Faktor von Reaktionspaaren, Energiebilanz mit Mindestbedarf, Abwärme und Wirkungsgrad. Mit Aufgaben.',
                'Two ways of making the same product compared: PET, aluminium and ammonia with energy and CO₂ per kilogram, recycled share and electricity mix. Atom economy and E factor of reaction pairs, energy balance with minimum demand, waste heat and efficiency. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Nachhaltigkeit', 'Energiebilanz', 'Ökobilanz', 'Atomökonomie', 'E-Faktor', 'grüne Chemie', 'Recycling', 'Aluminium', 'PET', 'Ammoniak', 'grüner Ammoniak', 'Strommix', 'Abwärme', 'Wirkungsgrad', 'Mindestbedarf', 'Ethylenoxid', 'CO₂-Bilanz'],
                ['sustainability', 'energy balance', 'life-cycle assessment', 'atom economy', 'E factor', 'green chemistry', 'recycling', 'aluminium', 'PET', 'ammonia', 'green ammonia', 'electricity mix', 'waste heat', 'efficiency', 'minimum energy demand', 'ethylene oxide', 'carbon footprint'],
                ),
              },
              {
              // Nr. 95 in docs/CHEMIE-PLAN.md (Welle 6)
              id: 'boden',
              status: 'ready',
              slug: L('boden', 'soil'),
              title: L('Boden und Dünger', 'Soil and fertiliser'),
              summary: L(
                'Boden-pH messen und kalken, Nährstoffe und Schwermetalle in Abhängigkeit vom pH, Ionenaustausch am Tonteilchen (Nitrat wird ausgewaschen), Düngung mit Minimumgesetz, Ertragskurve und Nitrat im Sickerwasser gegen den Grenzwert. Mit Aufgaben.',
                'Measuring and liming soil pH, nutrients and heavy metals depending on pH, ion exchange on a clay particle (nitrate is washed out), fertilising with the law of the minimum, yield curve and nitrate in seepage water against the limit. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Boden', 'Boden-pH', 'Kalken', 'Kalkbedarf', 'Düngung', 'Dünger', 'Stickstoff', 'Phosphor', 'Kalium', 'Minimumgesetz', 'Nitrat', 'Grenzwert', 'Grundwasser', 'Ionenaustausch', 'Tonteilchen', 'Austauschkapazität', 'Schwermetalle', 'Cadmium', 'Aluminium', 'Bodenschutz', 'Agrarchemie'],
                ['soil', 'soil pH', 'liming', 'lime requirement', 'fertilising', 'fertiliser', 'nitrogen', 'phosphorus', 'potassium', 'law of the minimum', 'nitrate', 'limit value', 'groundwater', 'ion exchange', 'clay particle', 'cation exchange capacity', 'heavy metals', 'cadmium', 'aluminium', 'soil protection', 'agricultural chemistry'],
              ),
            },
          ],
        },
        {
          id: 'licht',
          title: L('Farbe und Licht', 'Colour and light'),
          grades: [10, 13],
          simulations: [
            {
              // Nr. 77 in docs/CHEMIE-PLAN.md
              id: 'fotometrie',
              status: 'ready',
              slug: L('fotometrie', 'photometry'),
              title: L('Fotometrie (Lambert-Beer)', 'Photometry (Beer–Lambert law)'),
              summary: L(
                'Konzentration durch Farbvergleich mit einer Vergleichsreihe abschätzen und Nachweisgrenze mit dem Auge, Absorptionsspektren farbiger Lösungen und Komplementärfarben, Strahlengang im Fotometer mit Extinktion, Transmission und Lambert-Beer-Gesetz, Kalibriergerade mit unbekannter Probe und Grenzen der Linearität. Mit Aufgaben.',
                'Estimating concentration by colour comparison with a comparison series and the detection limit by eye, absorption spectra of coloured solutions and complementary colours, the light path in a photometer with absorbance, transmission and the Beer–Lambert law, a calibration line with an unknown sample and the limits of linearity. With tasks.',
              ),
              grades: [10, 13],
              keywords: L(
                ['Fotometrie', 'Photometrie', 'Lambert-Beer-Gesetz', 'Extinktion', 'Transmission', 'Extinktionskoeffizient', 'Absorptionsspektrum', 'Komplementärfarbe', 'Kalibriergerade', 'Küvette', 'Schichtdicke', 'Kaliumpermanganat', 'Methylenblau', 'Kolorimetrie', 'Farbvergleich', 'Nachweisgrenze', 'Vergleichsreihe'],
                ['photometry', 'Beer–Lambert law', 'absorbance', 'transmission', 'molar absorption coefficient', 'absorption spectrum', 'complementary colour', 'calibration line', 'cuvette', 'path length', 'potassium permanganate', 'methylene blue', 'colorimetry', 'colour comparison', 'detection limit', 'comparison series'],
              ),
            },
            {
              // Nr. 76 in docs/CHEMIE-PLAN.md
              id: 'farbstoffe',
              status: 'ready',
              slug: L('farbstoffe', 'dyes'),
              title: L('Farbstoffe und Lichtabsorption', 'Dyes and light absorption'),
              summary: L(
                'Konjugierte Doppelbindungen, HOMO-LUMO-Abstand und λmax von Polyenen, Farbe als Komplementärfarbe aus dem Absorptionsspektrum natürlicher Farbstoffe, Farbwechsel von Methylorange, Bromthymolblau und Phenolphthalein. Mit Aufgaben.',
                'Conjugated double bonds, HOMO–LUMO gap and λmax of polyenes, colour as complementary colour from the absorption spectrum of natural dyes, colour change of methyl orange, bromothymol blue and phenolphthalein. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Farbstoffe', 'Lichtabsorption', 'konjugierte Doppelbindungen', 'Konjugation', 'Chromophor', 'Auxochrom', 'HOMO', 'LUMO', 'Komplementärfarbe', 'Absorptionsspektrum', 'β-Carotin', 'Chlorophyll', 'Indigo', 'Indikator', 'Phenolphthalein'],
                ['dyes', 'light absorption', 'conjugated double bonds', 'conjugation', 'chromophore', 'auxochrome', 'HOMO', 'LUMO', 'complementary colour', 'absorption spectrum', 'β-carotene', 'chlorophyll', 'indigo', 'indicator', 'phenolphthalein'],
              ),
            },
            {
              // Nr. 97 in docs/CHEMIE-PLAN.md
              id: 'halbleiter-solarzelle',
              status: 'ready',
              slug: L('halbleiter-solarzelle', 'semiconductors-solar-cell'),
              title: L('Halbleiter und Solarzelle', 'Semiconductors and solar cell'),
              summary: L(
                'Leiter, Halbleiter und Isolator im Bändermodell mit Valenzband, Leitungsband und Bandlücke, Leitfähigkeit bei Wärme und Licht, n- und p-Dotierung mit Phosphor und Bor, p-n-Übergang mit Sperrschicht, Solarzelle mit Kennlinie, Punkt größter Leistung und Wirkungsgrad, blaues und rotes Licht. Mit Aufgaben.',
                'Conductors, semiconductors and insulators in the band model with valence band, conduction band and band gap, conductivity with heat and light, n and p doping with phosphorus and boron, p-n junction with depletion layer, solar cell with characteristic, maximum power point and efficiency, blue and red light. With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Halbleiter', 'Bändermodell', 'Valenzband', 'Leitungsband', 'Bandlücke', 'Dotierung', 'n-Typ', 'p-Typ', 'Loch', 'p-n-Übergang', 'Sperrschicht', 'Solarzelle', 'Photovoltaik', 'Silicium', 'Kennlinie', 'Wirkungsgrad', 'Leiter', 'Isolator', 'Phosphor', 'Bor'],
                ['semiconductor', 'band model', 'valence band', 'conduction band', 'band gap', 'doping', 'n type', 'p type', 'hole', 'p-n junction', 'depletion layer', 'solar cell', 'photovoltaics', 'silicon', 'characteristic', 'efficiency', 'conductor', 'insulator', 'phosphorus', 'boron'],
                ),
              },
              {
              // Nr. 98 in docs/CHEMIE-PLAN.md
              id: 'leuchtmittel',
              status: 'ready',
              slug: L('leuchtmittel', 'light-sources'),
              title: L('Leuchtmittel: Glühlampe, Leuchtstofflampe, LED', 'Light sources: incandescent, fluorescent, LED'),
              summary: L(
                'Vier Lampen mit gleicher Helligkeit im Vergleich (Leistung, Lichtausbeute, Lebensdauer, Energie und CO₂ im Jahr), Spektren von Temperaturstrahler, Leuchtstofflampe und LED mit Augenempfindlichkeit, Entstehung des Lichts im Glühdraht, in der Leuchtstofflampe (Quecksilber und Leuchtstoff) und in der LED (Bandlücke bestimmt die Farbe). Mit Aufgaben.',
                'Four equally bright lamps compared (power, luminous efficacy, lifetime, energy and CO₂ per year), spectra of a thermal radiator, fluorescent lamp and LED with eye sensitivity, how light arises in a hot wire, in the fluorescent lamp (mercury and phosphor) and in the LED (the band gap fixes the colour). With tasks.',
              ),
              grades: [11, 13],
              keywords: L(
                ['Leuchtmittel', 'Glühlampe', 'Halogenlampe', 'Leuchtstofflampe', 'LED', 'Lichtausbeute', 'Spektrum', 'Wärmestrahlung', 'Wiensches Verschiebungsgesetz', 'Quecksilber', 'Leuchtstoff', 'Bandlücke', 'p-n-Übergang', 'Photon', 'Energiesparlampe', 'Wolfram'],
                ['light sources', 'incandescent lamp', 'halogen lamp', 'fluorescent lamp', 'LED', 'luminous efficacy', 'spectrum', 'thermal radiation', 'Wien displacement law', 'mercury', 'phosphor', 'band gap', 'p-n junction', 'photon', 'energy-saving lamp', 'tungsten'],
              ),
            },
          ],
        },
      ],
    },
  ],
};
