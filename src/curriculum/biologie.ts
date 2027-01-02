import { L, area, planned, topic } from './helpers';
import type { Subject } from './types';

/**
 * Biologie: im Aufbau, nur per Link erreichbar (hidden), mit noindex.
 * Auftrag und Aufteilung: docs/agenten/AUFTRAG-BIOLOGIE-SITZUNG.md (Welle 1: Nr. 1–14, Welle 2: Nr. 15–27).
 * Klassenstufen nach den Länder-Lehrplänen (01.01.2027, Entwurf): docs/lehrplaene/BIOLOGIE-UEBERSICHT.md.
 * Wer eine Simulation fertig baut, ersetzt nur ihren `planned(...)`-Eintrag durch den
 * vollständigen Eintrag (status 'ready', slug, summary, keywords); Bereiche und Themen
 * bleiben, damit parallel nichts kollidiert.
 */
export const biologie: Subject = {
  id: 'biologie',
  slug: L('biologie', 'biology'),
  title: L('Biologie', 'Biology'),
  description: L(
    'Zellen, Vererbung, Körper und Lebensräume: Biologie zum Ausprobieren, Schritt für Schritt.',
    'Cells, heredity, the body and habitats: biology to try out, step by step.',
  ),
  status: 'active',
  hidden: true,
  areas: [
    area({
      id: 'zelle',
      slug: L('zelle', 'cell'),
      title: L('Zelle', 'Cell'),
      description: L('Aufbau der Zelle, Membran und Stofftransport.', 'Cell structure, membranes and transport.'),
      kmk: [],
      topics: [
        topic('kennzeichen', L('Kennzeichen des Lebendigen', 'Signs of life'), [
          // Nr. 39
          {
            id: 'kennzeichen-lebendiges',
            status: 'ready',
            slug: L('was-lebt', 'what-is-alive'),
            title: L('Was lebt? Kennzeichen des Lebendigen', 'What is alive? Signs of life'),
            summary: L(
              'Prüfe Hund, Samen, Kerze, Roboter und Virus an sechs Kennzeichen. Mit Keimungsversuch, Atemversuch, Reaktion auf Licht, Wachsen von Kristall und Pflanze und Aufgaben.',
              'Check dog, seed, candle, robot and virus against six signs. With a germination test, a respiration test, reaction to light, growth of crystal and plant and tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Kennzeichen des Lebendigen', 'Kennzeichen der Lebewesen', 'Lebewesen', 'lebendig', 'unbelebt', 'Stoffwechsel', 'Bewegung', 'Wachstum', 'Fortpflanzung', 'Reizbarkeit', 'Zellen', 'Keimung', 'Samen', 'Kerze', 'Roboter', 'Virus', 'Kristall', 'Atmung'],
              ['signs of life', 'characteristics of life', 'living things', 'alive', 'non-living', 'metabolism', 'movement', 'growth', 'reproduction', 'sensitivity', 'cells', 'germination', 'seed', 'candle', 'robot', 'virus', 'crystal', 'respiration'],
            ),
          },
        ]),
        topic('zellaufbau', L('Aufbau der Zelle', 'Cell structure'), [
          // Nr. 1
          {
            id: 'zelle-mikroskop',
            status: 'ready',
            slug: L('zellen-mikroskop', 'cells-microscope'),
            title: L('Zellen unter dem Mikroskop', 'Cells under the microscope'),
            summary: L(
              'Mikroskopiere Zwiebelhaut, Wasserpest, Mundschleimhaut und Bakterien, vergleiche Zellen und ordne Größen.',
              'Look at onion skin, waterweed, cheek cells and bacteria, compare cells and order sizes.',
            ),
            keywords: L(
              ['Mikroskop', 'Zelle', 'Zellorganellen', 'Zellkern', 'Pflanzenzelle', 'Tierzelle', 'Bakterium', 'Vergrößerung', 'Sehfeld'],
              ['microscope', 'cell', 'organelles', 'nucleus', 'plant cell', 'animal cell', 'bacterium', 'magnification', 'field of view'],
            ),
            grades: [5, 11],
            kmk: [],
          },
          // Nr. 52
          {
            id: 'einzeller',
            status: 'ready',
            slug: L('einzeller-vielzeller', 'single-cells-to-multicellular'),
            title: L('Vom Einzeller zum Vielzeller', 'From single cells to multicellular life'),
            summary: L(
              'Durchsuche einen Tropfen Heuaufguss, lege dem Pantoffeltierchen einen Stein in den Weg, füttere eine Amöbe, löse Zellen aus Verbänden und ordne die Ebenen von der Zelle bis zum Lebewesen. Mit Aufgaben.',
              'Search a drop of hay infusion, put a stone in the way of a paramecium, feed an amoeba, take cells out of groups and order the levels from cell to organism. With tasks.',
            ),
            grades: [5, 8],
            keywords: L(
              ['Einzeller', 'Vielzeller', 'Heuaufguss', 'Mikroskop', 'Pantoffeltierchen', 'Paramecium', 'Amöbe', 'Wechseltierchen', 'Augentierchen', 'Euglena', 'Kieselalge', 'Bakterien', 'pulsierende Vakuole', 'Wimpern', 'Scheinfüßchen', 'Zellkolonie', 'Gonium', 'Eudorina', 'Volvox', 'Chlamydomonas', 'Arbeitsteilung', 'Oberfläche', 'Volumen', 'Gewebe', 'Organ', 'Organsystem'],
              ['single-celled', 'protozoa', 'multicellular', 'hay infusion', 'microscope', 'paramecium', 'amoeba', 'euglena', 'diatom', 'bacteria', 'contractile vacuole', 'cilia', 'pseudopod', 'cell colony', 'Gonium', 'Eudorina', 'Volvox', 'Chlamydomonas', 'division of labour', 'surface', 'volume', 'tissue', 'organ', 'organ system'],
            ),
          },
        ]),
        topic('stofftransport', L('Membran und Stofftransport', 'Membranes and transport'), [
          // Nr. 2
          {
            id: 'osmose',
            status: 'ready',
            slug: L('osmose', 'osmosis'),
            title: L('Osmose: Wasser wandert durch die Membran', 'Osmosis: water moves through the membrane'),
            summary: L(
              'Wasserteilchen gehen durch eine teildurchlässige Membran in beide Richtungen. Zwiebelzelle in Zuckerlösung (Plasmolyse), rote Blutkörperchen in Salzlösung, Kartoffel-Versuch mit isotonischer Konzentration, Beispiele aus dem Alltag und Aufgaben.',
              'Water particles cross a partially permeable membrane in both directions. Onion cell in sugar solution (plasmolysis), red blood cells in salt solution, potato experiment with the isotonic concentration, everyday examples and tasks.',
            ),
            keywords: L(
              ['Osmose', 'Diffusion', 'Membran', 'Plasmolyse', 'Turgor', 'Hämolyse', 'isotonisch', 'osmotischer Druck', 'Kartoffel'],
              ['osmosis', 'diffusion', 'membrane', 'plasmolysis', 'turgor', 'haemolysis', 'isotonic', 'osmotic pressure', 'potato'],
            ),
            grades: [8, 12],
          },
          // Nr. 65
          {
            id: 'biomembran',
            status: 'ready',
            slug: L('bau-der-biomembran', 'structure-of-the-biomembrane'),
            title: L('Bau der Biomembran', 'Structure of the biomembrane'),
            summary: L(
              'Lass Lipide sich von selbst ordnen, erkunde das Flüssig-Mosaik-Modell, prüfe, was durch die Membran kommt, und teste Temperatur, Rote Bete und alte Membranmodelle. Mit Natrium-Kalium-Pumpe und Aufgaben.',
              'Watch lipids arrange themselves, explore the fluid mosaic model, check what passes the membrane and test temperature, beetroot and older membrane models. With the sodium-potassium pump and tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Biomembran', 'Zellmembran', 'Phospholipid', 'Lipiddoppelschicht', 'Flüssig-Mosaik-Modell', 'hydrophil', 'hydrophob', 'Mizelle', 'Vesikel', 'Cholesterin', 'Membranprotein', 'Kanalprotein', 'Carrier', 'Rezeptor', 'Glykoprotein', 'Diffusion', 'erleichterte Diffusion', 'aktiver Transport', 'Natrium-Kalium-Pumpe', 'ATP', 'Fluidität', 'Rote Bete', 'Membranmodelle', 'Davson-Danielli', 'Singer-Nicolson'],
              ['biomembrane', 'cell membrane', 'phospholipid', 'lipid bilayer', 'fluid mosaic model', 'hydrophilic', 'hydrophobic', 'micelle', 'vesicle', 'cholesterol', 'membrane protein', 'channel protein', 'carrier', 'receptor', 'glycoprotein', 'diffusion', 'facilitated diffusion', 'active transport', 'sodium-potassium pump', 'ATP', 'fluidity', 'beetroot', 'membrane models', 'Davson-Danielli', 'Singer-Nicolson'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'stoffwechsel',
      slug: L('stoffwechsel', 'metabolism'),
      title: L('Stoffwechsel', 'Metabolism'),
      description: L('Fotosynthese, Enzyme und Energie in Lebewesen.', 'Photosynthesis, enzymes and energy in living things.'),
      kmk: [],
      topics: [
        topic('fotosynthese', L('Fotosynthese', 'Photosynthesis'), [
          // Nr. 4
          {
            id: 'fotosynthese-faktoren',
            status: 'ready',
            slug: L('fotosynthese-licht-co2-temperatur', 'photosynthesis-light-co2-temperature'),
            title: L('Fotosynthese: Licht, CO₂ und Temperatur', 'Photosynthesis: light, CO₂ and temperature'),
            summary: L(
              'Zähle Gasbläschen an der Wasserpest, vergleiche Sonnen- und Schattenblatt und finde heraus, ob Licht, CO₂ oder Temperatur die Fotosynthese bremst. Mit Gewächshaus und Aufgaben.',
              'Count gas bubbles from waterweed, compare sun and shade leaves and find out whether light, CO₂ or temperature limits photosynthesis. With a greenhouse and tasks.',
            ),
            grades: [6, 13],
            keywords: L(
              ['Fotosynthese', 'Photosynthese', 'Licht', 'Kohlenstoffdioxid', 'CO₂', 'Temperatur', 'Wasserpest', 'begrenzender Faktor', 'Lichtkompensationspunkt', 'Lichtsättigung', 'Brutto', 'Netto', 'Zellatmung', 'Sonnenblatt', 'Schattenblatt', 'Gewächshaus', 'Temperaturoptimum', 'Lichtfarbe'],
              ['photosynthesis', 'light', 'carbon dioxide', 'CO₂', 'temperature', 'waterweed', 'limiting factor', 'light compensation point', 'light saturation', 'gross', 'net', 'respiration', 'sun leaf', 'shade leaf', 'greenhouse', 'temperature optimum', 'colour of light'],
            ),
          },
          // Nr. 43
          {
            id: 'fotosynthese-reaktionen',
            status: 'ready',
            slug: L('reaktionen-der-fotosynthese', 'reactions-of-photosynthesis'),
            title: L('Die Reaktionen der Fotosynthese', 'The reactions of photosynthesis'),
            summary: L(
              'Vom Blatt bis zur Thylakoidmembran: Lichtreaktionen und Calvin-Zyklus mit Bilanz, Herkunft des Sauerstoffs, Blattfarbstoffe, C4-Pflanzen und Aufgaben auf zwei Niveaus.',
              'From the leaf to the thylakoid membrane: light reactions and Calvin cycle with their balance, origin of the oxygen, leaf pigments, C4 plants and tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Fotosynthese', 'Photosynthese', 'Lichtreaktion', 'Calvin-Zyklus', 'Dunkelreaktion', 'Chloroplast', 'Thylakoid', 'Stroma', 'Fotosystem', 'ATP-Synthase', 'NADPH', 'Protonengradient', 'Wasserspaltung', 'Rubisco', 'Chlorophyll', 'Carotinoide', 'Absorptionsspektrum', 'Wirkungsspektrum', 'Engelmann', 'Chromatografie', 'C4-Pflanzen', 'Tracer', 'Sauerstoff-18'],
              ['photosynthesis', 'light reactions', 'Calvin cycle', 'dark reaction', 'chloroplast', 'thylakoid', 'stroma', 'photosystem', 'ATP synthase', 'NADPH', 'proton gradient', 'water splitting', 'Rubisco', 'chlorophyll', 'carotenoids', 'absorption spectrum', 'action spectrum', 'Engelmann', 'chromatography', 'C4 plants', 'tracer', 'oxygen-18'],
            ),
          },
        ]),
        topic('zellatmung', L('Zellatmung und Gärung', 'Cellular respiration and fermentation'), [
          // Nr. 28
          {
            id: 'zellatmung',
            status: 'ready',
            slug: L('zellatmung-und-gaerung', 'cellular-respiration-and-fermentation'),
            title: L('Zellatmung und Gärung', 'Cellular respiration and fermentation'),
            summary: L(
              'Verfolge ein Zuckermolekül durch das Mitochondrium, zähle das ATP und drehe der Atmungskette den Sauerstoff ab. Mit Hefeversuch, Muskeln beim Sport und Aufgaben auf zwei Niveaus.',
              'Follow a sugar molecule through the mitochondrion, count the ATP and cut off the oxygen supply of the respiratory chain. With a yeast experiment, muscles during sport and tasks on two levels.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Zellatmung', 'Gärung', 'Dissimilation', 'Mitochondrium', 'Glykolyse', 'Pyruvat', 'oxidative Decarboxylierung', 'Citratzyklus', 'Atmungskette', 'ATP', 'NADH', 'FADH₂', 'ATP-Synthase', 'Protonengradient', 'Entkoppler', 'Milchsäuregärung', 'alkoholische Gärung', 'Hefe', 'Lactat', 'Ethanol', 'Sport', 'anaerob', 'aerob'],
              ['cellular respiration', 'fermentation', 'catabolism', 'mitochondrion', 'glycolysis', 'pyruvate', 'oxidative decarboxylation', 'citric acid cycle', 'Krebs cycle', 'respiratory chain', 'electron transport chain', 'ATP', 'NADH', 'FADH₂', 'ATP synthase', 'proton gradient', 'uncoupler', 'lactic acid fermentation', 'alcoholic fermentation', 'yeast', 'lactate', 'ethanol', 'sport', 'anaerobic', 'aerobic'],
            ),
          },
        ]),
        topic('enzyme', L('Enzyme', 'Enzymes'), [
          // Nr. 3
          {
            id: 'enzyme',
            status: 'ready',
            slug: L('enzyme', 'enzymes'),
            title: L('Enzyme', 'Enzymes'),
            summary: L(
              'Zieh das Substrat ins aktive Zentrum und miss, wie Temperatur, pH-Wert, Substratmenge und Hemmstoffe die Geschwindigkeit ändern. Mit Versuch zum Stärkeabbau und Aufgaben.',
              'Drag the substrate into the active site and measure how temperature, pH, amount of substrate and inhibitors change the rate. With an experiment on breaking down starch and tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Enzyme', 'Schlüssel-Schloss-Modell', 'aktives Zentrum', 'Substratspezifität', 'Wirkungsspezifität', 'induzierte Passform', 'Denaturierung', 'RGT-Regel', 'Temperaturoptimum', 'pH-Optimum', 'Pepsin', 'Trypsin', 'Amylase', 'Lactase', 'Sättigung', 'Michaelis-Menten', 'Hemmung', 'kompetitiv', 'Iod-Stärke-Probe'],
              ['enzymes', 'lock and key', 'active site', 'substrate specificity', 'reaction specificity', 'induced fit', 'denaturation', 'Q10 rule', 'temperature optimum', 'pH optimum', 'pepsin', 'trypsin', 'amylase', 'lactase', 'saturation', 'Michaelis-Menten', 'inhibition', 'competitive', 'iodine-starch test'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'koerper-des-menschen',
      slug: L('koerper-des-menschen', 'human-body'),
      title: L('Körper des Menschen', 'Human body'),
      description: L('Organe und wie sie zusammenarbeiten.', 'Organs and how they work together.'),
      kmk: [],
      topics: [
        topic('herz-kreislauf', L('Herz und Blutkreislauf', 'Heart and circulation'), [
          // Nr. 5
          {
            id: 'herz-kreislauf',
            status: 'ready',
            slug: L('herz-und-blutkreislauf', 'heart-and-blood-circulation'),
            title: L('Herz und Blutkreislauf', 'Heart and blood circulation'),
            summary: L(
              'Sieh dem Herzen beim Schlagen zu, begleite ein Blutkörperchen durch Lunge und Körper, vergleiche Arterie, Vene und Kapillare und finde heraus, was sich bei Belastung ändert. Mit Druckkurven und Aufgaben.',
              'Watch the heart beat, follow a blood cell through lungs and body, compare artery, vein and capillary and find out what changes during exercise. With pressure curves and tasks.',
            ),
            grades: [5, 12],
            keywords: L(
              ['Herz', 'Blutkreislauf', 'Lungenkreislauf', 'Körperkreislauf', 'Vorhof', 'Herzkammer', 'Herzklappen', 'Segelklappe', 'Taschenklappe', 'Systole', 'Diastole', 'Arterie', 'Vene', 'Kapillare', 'Puls', 'Schlagvolumen', 'Herzminutenvolumen', 'Blutdruck', 'Aorta', 'Muskelpumpe'],
              ['heart', 'circulation', 'pulmonary circuit', 'systemic circuit', 'atrium', 'ventricle', 'heart valves', 'systole', 'diastole', 'artery', 'vein', 'capillary', 'pulse', 'stroke volume', 'cardiac output', 'blood pressure', 'aorta', 'muscle pump'],
            ),
          },
          // Nr. 60
          {
            id: 'blut',
            status: 'ready',
            slug: L('blut-und-blutgruppen', 'blood-and-blood-groups'),
            title: L('Blut und Blutgruppen', 'Blood and blood groups'),
            summary: L(
              'Trenne Blut in der Zentrifuge, suche weiße Blutkörperchen unter dem Mikroskop, schließe eine Wunde Schritt für Schritt, bestimme Blutgruppen mit der Testkarte und prüfe, welche Konserve zu wem passt. Mit Aufgaben.',
              'Separate blood in a centrifuge, search for white blood cells under the microscope, close a wound step by step, find blood groups with a test card and check which blood bag fits whom. With tasks.',
            ),
            grades: [7, 10],
            keywords: L(
              ['Blut', 'Blutplasma', 'rote Blutkörperchen', 'Erythrozyten', 'weiße Blutkörperchen', 'Leukozyten', 'Blutplättchen', 'Thrombozyten', 'Hämoglobin', 'Hämatokrit', 'Zentrifuge', 'Blutausstrich', 'Blutgerinnung', 'Wundverschluss', 'Fibrin', 'Thrombin', 'Blutgruppen', 'AB0', 'Rhesusfaktor', 'Antigen', 'Antikörper', 'Blutspende', 'Bluttransfusion', 'Verklumpung'],
              ['blood', 'blood plasma', 'red blood cells', 'erythrocytes', 'white blood cells', 'leucocytes', 'platelets', 'thrombocytes', 'haemoglobin', 'haematocrit', 'centrifuge', 'blood smear', 'blood clotting', 'wound closure', 'fibrin', 'thrombin', 'blood groups', 'ABO', 'Rhesus factor', 'antigen', 'antibody', 'blood donation', 'blood transfusion', 'agglutination'],
            ),
          },
        ]),
        topic('verdauung', L('Ernährung und Verdauung', 'Nutrition and digestion'), [
          // Nr. 45
          {
            id: 'ernaehrung',
            status: 'ready',
            slug: L('ernaehrung-und-energiebedarf', 'nutrition-and-energy-needs'),
            title: L('Ernährung und Energiebedarf', 'Nutrition and energy needs'),
            summary: L(
              'Stelle eine Mahlzeit zusammen, lies Nährwerttabellen, finde heraus, wofür der Körper Nährstoffe braucht, vergleiche Grund- und Leistungsumsatz und mache Lebensmittel haltbar. Mit Aufgaben.',
              'Put a meal together, read nutrition tables, find out what the body needs nutrients for, compare basal and activity energy use and preserve food. With tasks.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Ernährung', 'Nährstoffe', 'Kohlenhydrate', 'Fette', 'Eiweiß', 'Proteine', 'Vitamine', 'Mineralstoffe', 'Ballaststoffe', 'Wasser', 'Nährwerttabelle', 'Brennwert', 'Kilojoule', 'Kilokalorien', 'Grundumsatz', 'Leistungsumsatz', 'Energiebedarf', 'Zuckerwürfel', 'Haltbarmachen', 'Konservierung', 'Hygiene', 'Keime', 'Kühlen', 'Trocknen'],
              ['nutrition', 'nutrients', 'carbohydrates', 'fats', 'protein', 'vitamins', 'minerals', 'dietary fibre', 'water', 'nutrition table', 'energy content', 'kilojoules', 'kilocalories', 'basal metabolic rate', 'activity energy', 'energy needs', 'sugar cubes', 'preserving food', 'preservation', 'hygiene', 'germs', 'cooling', 'drying'],
            ),
          },
          // Nr. 15
          {
            id: 'verdauung',
            status: 'ready',
            slug: L('verdauung', 'digestion'),
            title: L('Verdauung', 'Digestion'),
            summary: L(
              'Begleite einen Bissen durch den Körper, zerlege Nährstoffe mit Enzymen, teste Galle und Lipase und finde heraus, warum der Dünndarm innen so riesig ist. Mit Aufgaben.',
              'Follow a bite through the body, break down nutrients with enzymes, test bile and lipase and find out why the small intestine is so huge inside. With tasks.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Verdauung', 'Verdauungsorgane', 'Magen', 'Dünndarm', 'Dickdarm', 'Speiseröhre', 'Peristaltik', 'Leber', 'Gallenblase', 'Galle', 'Bauchspeicheldrüse', 'Enzyme', 'Amylase', 'Pepsin', 'Lipase', 'Nährstoffe', 'Zotten', 'Mikrovilli', 'Lymphe', 'Ernährung'],
              ['digestion', 'digestive organs', 'stomach', 'small intestine', 'large intestine', 'gullet', 'peristalsis', 'liver', 'gall bladder', 'bile', 'pancreas', 'enzymes', 'amylase', 'pepsin', 'lipase', 'nutrients', 'villi', 'microvilli', 'lymph', 'nutrition'],
            ),
          },
        ]),
        topic('atmung', L('Atmung', 'Breathing'), [
          // Nr. 16
          {
            id: 'atmung',
            status: 'ready',
            slug: L('atmung-und-lunge', 'breathing-and-lungs'),
            title: L('Atmung und Lunge', 'Breathing and lungs'),
            summary: L(
              'Begleite die Luft von der Nase bis zu den Lungenbläschen, lass das Zwerchfell arbeiten, sieh den Gasaustausch und miss Lungenvolumen und Atemminutenvolumen. Mit Glockenmodell, Kalkwasserversuch und Aufgaben.',
              'Follow the air from the nose to the air sacs, make the diaphragm work, watch gas exchange and measure lung volume and breathing volume per minute. With bell jar model, limewater experiment and tasks.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Atmung', 'Lunge', 'Zwerchfell', 'Zwischenrippenmuskeln', 'Bauchatmung', 'Brustatmung', 'Lungenbläschen', 'Alveolen', 'Gasaustausch', 'Diffusion', 'Sauerstoff', 'Kohlenstoffdioxid', 'Luftröhre', 'Bronchien', 'Flimmerhärchen', 'Spirometer', 'Vitalkapazität', 'Restvolumen', 'Atemminutenvolumen', 'Glockenmodell', 'Kalkwasser'],
              ['breathing', 'lungs', 'diaphragm', 'intercostal muscles', 'belly breathing', 'chest breathing', 'air sacs', 'alveoli', 'gas exchange', 'diffusion', 'oxygen', 'carbon dioxide', 'windpipe', 'bronchi', 'cilia', 'spirometer', 'vital capacity', 'residual volume', 'minute volume', 'bell jar model', 'limewater'],
            ),
          },
        ]),
        topic('bewegung', L('Bewegung', 'Movement'), [
          // Nr. 19
          {
            id: 'bewegung',
            status: 'ready',
            slug: L('muskeln-und-gelenke', 'muscles-and-joints'),
            title: L('Muskeln und Gelenke', 'Muscles and joints'),
            summary: L(
              'Beuge und strecke einen Arm mit Bizeps und Trizeps, teste vier Gelenkarten, schau in ein Knie, erkunde das Skelett und vergrößere einen Muskel. Mit Hebel und Aufgaben.',
              'Bend and stretch an arm with biceps and triceps, try four kinds of joints, look inside a knee, explore the skeleton and zoom into a muscle. With the lever and tasks.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Muskeln', 'Gelenke', 'Skelett', 'Knochen', 'Bizeps', 'Trizeps', 'Gegenspieler', 'Beuger', 'Strecker', 'Sehnen', 'Bänder', 'Kugelgelenk', 'Scharniergelenk', 'Sattelgelenk', 'Drehgelenk', 'Kniegelenk', 'Knorpel', 'Hebel', 'Sarkomer', 'Bewegungsapparat'],
              ['muscles', 'joints', 'skeleton', 'bones', 'biceps', 'triceps', 'antagonists', 'flexor', 'extensor', 'tendons', 'ligaments', 'ball-and-socket joint', 'hinge joint', 'saddle joint', 'pivot joint', 'knee joint', 'cartilage', 'lever', 'sarcomere', 'musculoskeletal system'],
            ),
          },
        ]),
        topic('fortpflanzung', L('Fortpflanzung und Entwicklung', 'Reproduction and development'), [
          // Nr. 30
          {
            id: 'zyklus',
            status: 'ready',
            slug: L('pubertaet-zyklus-schwangerschaft', 'puberty-cycle-pregnancy'),
            title: L('Pubertät, Zyklus und Schwangerschaft', 'Puberty, cycle and pregnancy'),
            summary: L(
              'Verfolge Hormone und Gebärmutter Tag für Tag, begleite die Eizelle bis zur Einnistung, sieh die Entwicklung vor der Geburt und vergleiche Verhütungsmethoden. Mit Aufgaben auf zwei Niveaus.',
              'Follow hormones and uterus day by day, accompany the egg cell to implantation, see the development before birth and compare methods of contraception. With tasks on two levels.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Pubertät', 'Menstruation', 'Zyklus', 'Eisprung', 'Follikel', 'Gelbkörper', 'Östrogen', 'Progesteron', 'Testosteron', 'FSH', 'LH', 'HCG', 'Befruchtung', 'Einnistung', 'Embryo', 'Fetus', 'Schwangerschaft', 'Plazenta', 'Geburt', 'Verhütung', 'Pearl-Index', 'Sexualerziehung'],
              ['puberty', 'menstruation', 'menstrual cycle', 'ovulation', 'follicle', 'corpus luteum', 'oestrogen', 'progesterone', 'testosterone', 'FSH', 'LH', 'hCG', 'fertilisation', 'implantation', 'embryo', 'fetus', 'pregnancy', 'placenta', 'birth', 'contraception', 'Pearl index', 'sex education'],
            ),
          },
        ]),
        topic('sinne', L('Sinne', 'Senses'), [
          // Nr. 47
          {
            id: 'sinne',
            status: 'ready',
            slug: L('sinne-und-wahrnehmung', 'senses-and-perception'),
            title: L('Sinne und Wahrnehmung', 'Senses and perception'),
            summary: L(
              'Verfolge den Weg vom Reiz zur Wahrnehmung, erlebe den Warm-kalt-Versuch, vergleiche Tastpunkte, schmecke und rieche, prüfe Täuschungen mit dem Lineal und sieh die Welt mit Sinnen von Tieren. Mit Aufgaben.',
              'Follow the path from stimulus to perception, try the warm-cold experiment, compare touch points, taste and smell, check illusions with a ruler and see the world through animal senses. With tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Sinne', 'Sinnesorgane', 'Reiz', 'Sinneszelle', 'Nerv', 'Gehirn', 'Wahrnehmung', 'Reiz-Reaktions-Kette', 'Tastsinn', 'Tastkörperchen', 'Zweipunktschwelle', 'Temperatursinn', 'Anpassung', 'Geschmack', 'Geruch', 'Zunge', 'Nase', 'umami', 'Sinnestäuschung', 'Müller-Lyer', 'Echoortung', 'Ultraschall', 'UV-Sehen', 'elektrischer Sinn', 'Wärmesinn'],
              ['senses', 'sense organs', 'stimulus', 'sensory cell', 'nerve', 'brain', 'perception', 'sense of touch', 'touch receptors', 'two-point threshold', 'temperature sense', 'adaptation', 'taste', 'smell', 'tongue', 'nose', 'umami', 'illusion', 'Müller-Lyer', 'echolocation', 'ultrasound', 'UV vision', 'electric sense', 'heat sense'],
            ),
          },
          // Nr. 46
          {
            id: 'ohr',
            status: 'ready',
            slug: L('ohr-und-hoeren', 'ear-and-hearing'),
            title: L('Ohr und Hören', 'The ear and hearing'),
            summary: L(
              'Erkunde den Schnitt durch das Ohr, verfolge den Schall bis zum Hörnerv, finde in der Hörschnecke den Ort jeder Tonhöhe, prüfe Lärm und Hörschutz, höre Richtungen und verstehe das Gleichgewichtsorgan. Mit Aufgaben.',
              'Explore a section through the ear, follow sound to the auditory nerve, find the place of each pitch in the cochlea, check noise and hearing protection, locate directions and understand the organ of balance. With tasks.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Ohr', 'Hören', 'Ohrmuschel', 'Gehörgang', 'Trommelfell', 'Gehörknöchelchen', 'Hammer', 'Amboss', 'Steigbügel', 'ovales Fenster', 'Hörschnecke', 'Haarzellen', 'Hörnerv', 'Ohrtrompete', 'Lärm', 'Hörschutz', 'Hörschaden', 'Richtungshören', 'Gleichgewichtssinn', 'Bogengänge', 'Hörgerät', 'Cochlea-Implantat', 'Gebärdensprache'],
              ['ear', 'hearing', 'auricle', 'ear canal', 'eardrum', 'ossicles', 'hammer', 'anvil', 'stirrup', 'oval window', 'cochlea', 'hair cells', 'auditory nerve', 'Eustachian tube', 'noise', 'hearing protection', 'hearing damage', 'sound localisation', 'sense of balance', 'semicircular canals', 'hearing aid', 'cochlear implant', 'sign language'],
            ),
          },
          // Nr. 20
          {
            id: 'auge',
            status: 'ready',
            slug: L('auge-und-sehen', 'eye-and-vision'),
            title: L('Auge und Sehen', 'Eye and vision'),
            summary: L(
              'Erkunde den Schnitt durch das Auge, stelle auf Nah und Fern ein, verändere das Licht für die Pupille, sieh Stäbchen und Zapfen, finde deinen blinden Fleck und wähle die passende Brille. Mit Aufgaben.',
              'Explore a section through the eye, focus near and far, change the light for the pupil, see rods and cones, find your blind spot and choose the matching glasses. With tasks.',
            ),
            grades: [7, 12],
            keywords: L(
              ['Auge', 'Sehen', 'Hornhaut', 'Linse', 'Iris', 'Pupille', 'Netzhaut', 'Stäbchen', 'Zapfen', 'gelber Fleck', 'blinder Fleck', 'Sehnerv', 'Akkommodation', 'Nahpunkt', 'Kurzsichtigkeit', 'Weitsichtigkeit', 'Brille', 'Dioptrien', 'Farbensehen', 'Dämmerungssehen'],
              ['eye', 'vision', 'cornea', 'lens', 'iris', 'pupil', 'retina', 'rods', 'cones', 'yellow spot', 'blind spot', 'optic nerve', 'accommodation', 'near point', 'short-sightedness', 'long-sightedness', 'glasses', 'dioptre', 'colour vision', 'night vision'],
            ),
          },
        ]),
        topic('ausscheidung', L('Niere und Haut', 'Kidneys and skin'), [
          // Nr. 61
          {
            id: 'niere',
            status: 'ready',
            slug: L('niere-und-haut', 'kidneys-and-skin'),
            title: L('Niere und Haut', 'Kidneys and skin'),
            summary: L(
              'Finde heraus, was durch die Filterwand der Niere passt, ziehe einen Tropfen durch das Nierenkanälchen, vergleiche Trinken, Schwitzen und Harn, starte eine Dialyse und erkunde die Schichten der Haut bei Hitze und Kälte. Mit Aufgaben.',
              'Find out what fits through the filter wall of the kidney, drag a drop through the tubule, compare drinking, sweating and urine, start a dialysis and explore the layers of the skin in heat and cold. With tasks.',
            ),
            grades: [7, 8],
            keywords: L(
              ['Niere', 'Haut', 'Ausscheidung', 'Harn', 'Urin', 'Primärharn', 'Nephron', 'Nierenkörperchen', 'Nierenkanälchen', 'Nierenrinde', 'Nierenmark', 'Nierenbecken', 'Harnleiter', 'Harnblase', 'Harnstoff', 'Wasserhaushalt', 'Dialyse', 'Nierenschwelle', 'Oberhaut', 'Lederhaut', 'Unterhaut', 'Schweißdrüse', 'Schwitzen', 'Gänsehaut'],
              ['kidney', 'skin', 'excretion', 'urine', 'primary urine', 'nephron', 'glomerulus', 'tubule', 'renal cortex', 'renal medulla', 'renal pelvis', 'ureter', 'bladder', 'urea', 'water balance', 'dialysis', 'renal threshold', 'epidermis', 'dermis', 'subcutis', 'sweat gland', 'sweating', 'goose bumps'],
            ),
          },
        ]),
        topic('abwehr', L('Immunsystem', 'Immune system'), [
          // Nr. 48
          {
            id: 'bakterien-viren',
            status: 'ready',
            slug: L('bakterien-und-viren', 'bacteria-and-viruses'),
            title: L('Bakterien und Viren', 'Bacteria and viruses'),
            summary: L(
              'Vergleiche Bau und Größe von Bakterium und Virus, lass Bakterien wachsen, verfolge die Vermehrung eines Virus und verschiebe die Anteile mit einem Antibiotikum. Mit Ausbreitung, nützlichen Bakterien und Aufgaben.',
              'Compare the structure and size of a bacterium and a virus, let bacteria grow, follow how a virus replicates and watch the shares shift under an antibiotic. With spread of infections, useful bacteria and tasks.',
            ),
            grades: [7, 10],
            keywords: L(
              ['Bakterien', 'Viren', 'Bakterium', 'Virus', 'Zellwand', 'Plasmid', 'Kapsid', 'Zellteilung', 'Verdopplungszeit', 'Wachstumskurve', 'exponentielles Wachstum', 'Wirtszelle', 'Virusvermehrung', 'Antibiotikum', 'Antibiotika', 'Resistenz', 'Selektion', 'Ansteckung', 'R-Wert', 'Reproduktionszahl', 'Herdenschutz', 'Infektionskrankheiten', 'Mikroorganismen', 'Milchsäurebakterien', 'Darmbakterien', 'Knöllchenbakterien', 'Karies', 'Salmonellen'],
              ['bacteria', 'viruses', 'bacterium', 'virus', 'cell wall', 'plasmid', 'capsid', 'cell division', 'doubling time', 'growth curve', 'exponential growth', 'host cell', 'virus replication', 'antibiotic', 'antibiotics', 'resistance', 'selection', 'infection', 'R value', 'reproduction number', 'herd immunity', 'infectious diseases', 'microorganisms', 'lactic acid bacteria', 'gut bacteria', 'rhizobia', 'tooth decay', 'Salmonella'],
            ),
          },
          // Nr. 17
          {
            id: 'immunsystem',
            status: 'ready',
            slug: L('immunsystem-impfung', 'immune-system-vaccination'),
            title: L('Immunsystem und Impfung', 'Immune system and vaccination'),
            summary: L(
              'Verfolge, wie der Körper einen Erreger abwehrt. Mit Antigen und Antikörper, Gedächtniszellen, aktiver und passiver Impfung, Schutz in der Gruppe und Aufgaben.',
              'Follow how the body fights off a pathogen. With antigens and antibodies, memory cells, active and passive immunisation, protection in a group and tasks.',
            ),
            grades: [7, 12],
            keywords: L(
              ['Immunsystem', 'Impfung', 'Antigen', 'Antikörper', 'Schlüssel-Schloss-Prinzip', 'Fresszelle', 'T-Helferzelle', 'T-Killerzelle', 'B-Zelle', 'Plasmazelle', 'Gedächtniszelle', 'Lymphozyten', 'angeborene Abwehr', 'erworbene Abwehr', 'Klonselektion', 'Erstreaktion', 'Zweitreaktion', 'aktive Immunisierung', 'passive Immunisierung', 'Herdenschutz', 'Antibiotika'],
              ['immune system', 'vaccination', 'antigen', 'antibody', 'lock and key', 'phagocyte', 'T helper cell', 'T killer cell', 'B cell', 'plasma cell', 'memory cell', 'lymphocyte', 'innate immunity', 'adaptive immunity', 'clonal selection', 'primary response', 'secondary response', 'active immunisation', 'passive immunisation', 'herd immunity', 'antibiotics'],
            ),
          },
          // Nr. 64
          {
            id: 'allergien',
            status: 'ready',
            slug: L('allergien', 'allergies'),
            title: L('Allergien', 'Allergies'),
            summary: L(
              'Warum reagiert die Abwehr auf Pollen? Mit erstem und weiterem Kontakt, Mastzelle und Histamin, Pollenkalender, gezeichnetem Hauttest, Notfall mit 112 und Aufgaben.',
              'Why does the immune system react to pollen? With first and later contact, mast cell and histamine, pollen calendar, drawn skin test, emergency with 112 and tasks.',
            ),
            grades: [8, 9],
            keywords: L(
              ['Allergie', 'Allergen', 'Heuschnupfen', 'IgE', 'Mastzelle', 'Histamin', 'Sensibilisierung', 'Pollen', 'Pollenkalender', 'Hausstaubmilbe', 'Hauttest', 'Prick-Test', 'Unverträglichkeit', 'anaphylaktischer Schock', 'Notfall-Pen', 'Notruf 112'],
              ['allergy', 'allergen', 'hay fever', 'IgE', 'mast cell', 'histamine', 'sensitisation', 'pollen', 'pollen calendar', 'house dust mite', 'skin prick test', 'intolerance', 'anaphylactic shock', 'emergency pen', 'call 112'],
            ),
          },
        ]),
        topic('hormone', L('Hormone', 'Hormones'), [
          // Nr. 37
          {
            id: 'stress-hormone',
            status: 'ready',
            slug: L('hormone-und-stress', 'hormones-and-stress'),
            title: L('Hormone und Stress', 'Hormones and stress'),
            summary: L(
              'Verfolge, wie Nerven und Hormone den Körper bei Stress in Alarm versetzen. Mit Adrenalin und Cortisol im Blut, sechs Organen, passenden Empfängern, der Bremse im Regelkreis und Aufgaben.',
              'Follow how nerves and hormones put the body on alert during stress. With adrenaline and cortisol in the blood, six organs, matching receptors, the brake in the control loop and tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Stress', 'Stressreaktion', 'Hormon', 'Adrenalin', 'Cortisol', 'CRH', 'ACTH', 'Nebenniere', 'Nebennierenmark', 'Nebennierenrinde', 'Hypothalamus', 'Hypophyse', 'Sympathikus', 'Parasympathikus', 'vegetatives Nervensystem', 'negative Rückkopplung', 'Regelkreis', 'Rezeptor', 'Zielzelle', 'Tagesrhythmus', 'Halbwertszeit'],
              ['stress', 'stress response', 'hormone', 'adrenaline', 'cortisol', 'CRH', 'ACTH', 'adrenal gland', 'adrenal medulla', 'adrenal cortex', 'hypothalamus', 'pituitary gland', 'sympathetic nervous system', 'parasympathetic nervous system', 'autonomic nervous system', 'negative feedback', 'control loop', 'receptor', 'target cell', 'daily rhythm', 'half-life'],
            ),
          },
          // Nr. 18
          {
            id: 'blutzucker',
            status: 'ready',
            slug: L('blutzucker-hormone', 'blood-sugar-hormones'),
            title: L('Blutzucker und Hormone', 'Blood sugar and hormones'),
            summary: L(
              'Halte den Blutzucker im Regelkreis mit Insulin und Glucagon. Mit Zelle und Rezeptor, einem Tag mit Mahlzeiten und Sport, einem Regelspiel, Diabetes Typ 1 und 2, Hormonen und Aufgaben.',
              'Keep blood sugar in a control loop with insulin and glucagon. With cell and receptor, a day with meals and exercise, a control game, type 1 and type 2 diabetes, hormones and tasks.',
            ),
            grades: [8, 12],
            keywords: L(
              ['Blutzucker', 'Glucose', 'Hormon', 'Insulin', 'Glucagon', 'Adrenalin', 'Thyroxin', 'Bauchspeicheldrüse', 'Leber', 'Glykogen', 'Regelkreis', 'negative Rückkopplung', 'Rezeptor', 'Glucosetransporter', 'Diabetes', 'Typ 1', 'Typ 2', 'Langerhans-Inseln', 'B-Zellen', 'A-Zellen'],
              ['blood sugar', 'glucose', 'hormone', 'insulin', 'glucagon', 'adrenaline', 'thyroxine', 'pancreas', 'liver', 'glycogen', 'control loop', 'negative feedback', 'receptor', 'glucose transporter', 'diabetes', 'type 1', 'type 2', 'islets of Langerhans', 'B cells', 'A cells'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'genetik',
      slug: L('genetik', 'genetics'),
      title: L('Genetik', 'Genetics'),
      description: L('Zellteilung, Vererbung, DNA und der Weg vom Gen zum Protein.', 'Cell division, heredity, DNA and the path from gene to protein.'),
      kmk: [],
      topics: [
        topic('zellteilung', L('Zellteilung', 'Cell division'), [
          // Nr. 6
          {
            id: 'mitose',
            status: 'ready',
            slug: L('mitose', 'mitosis'),
            title: L('Mitose und Zellzyklus', 'Mitosis and the cell cycle'),
            summary: L(
              'Eine Zelle teilt sich stufenlos vom Zellkern bis zu zwei Tochterzellen: Chromosomen und Chromatiden zählen, Uhr des Zellzyklus, Zwiebelwurzel auszählen, Tier- und Pflanzenzelle vergleichen. Mit Aufgaben.',
              'A cell divides step by step from one nucleus to two daughter cells: count chromosomes and chromatids, clock of the cell cycle, count an onion root, compare animal and plant cells. With tasks.',
            ),
            grades: [9, 12],
            keywords: L(
              ['Mitose', 'Zellteilung', 'Zellzyklus', 'Chromosom', 'Chromatid', 'Interphase', 'Prophase', 'Metaphase', 'Anaphase', 'Telophase', 'Spindel', 'Centriolen', 'Zellplatte', 'DNA-Gehalt', 'S-Phase', 'Kontrollpunkt', 'Zwiebelwurzel'],
              ['mitosis', 'cell division', 'cell cycle', 'chromosome', 'chromatid', 'interphase', 'prophase', 'metaphase', 'anaphase', 'telophase', 'spindle', 'centrioles', 'cell plate', 'DNA content', 'S phase', 'checkpoint', 'onion root tip'],
            ),
          },
          // Nr. 7
          {
            id: 'meiose',
            slug: L('meiose', 'meiosis'),
            title: L('Meiose', 'Meiosis'),
            summary: L(
              'Wie aus einer Zelle vier Keimzellen mit halbem Chromosomensatz werden: beide Reifeteilungen, Neukombination, Crossing-over und Fehlverteilung.',
              'How one cell becomes four gametes with half the chromosomes: both meiotic divisions, recombination, crossing over and nondisjunction.',
            ),
            status: 'ready',
            grades: [9, 12],
            keywords: L(
              ['Meiose', 'Reifeteilung', 'Keimzellen', 'Spermien', 'Eizelle', 'Polkörperchen', 'Crossing-over', 'Rekombination', 'homologe Chromosomen', 'Chromatiden', 'diploid', 'haploid', 'Trisomie 21', 'Fehlverteilung'],
              ['meiosis', 'meiotic division', 'gametes', 'sperm', 'egg cell', 'polar body', 'crossing over', 'recombination', 'homologous chromosomes', 'chromatids', 'diploid', 'haploid', 'trisomy 21', 'nondisjunction'],
            ),
          },
        ]),
        topic('vererbung', L('Vererbung', 'Heredity'), [
          // Nr. 8
          {
            id: 'mendel',
            status: 'ready',
            title: L('Mendelsche Regeln', 'Mendel’s laws'),
            summary: L(
              'Erbsen kreuzen, Keimzellen ins Schema ziehen, Nachkommen ziehen: dominant und rezessiv, 3 : 1, Rückkreuzung, zwei Merkmale und Stammbaum.',
              'Cross peas, drag gametes into the square, draw offspring: dominant and recessive, 3 : 1, test cross, two traits and pedigrees.',
            ),
            slug: L('mendelsche-regeln', 'mendels-laws'),
            grades: [9, 12],
            keywords: L(
              ['Mendel', 'Vererbung', 'Kreuzungsschema', 'Genotyp', 'Phänotyp', 'dominant', 'rezessiv', 'Rückkreuzung', 'Stammbaum', 'Blutgruppen', 'Erbse'],
              ['Mendel', 'heredity', 'Punnett square', 'genotype', 'phenotype', 'dominant', 'recessive', 'test cross', 'pedigree', 'blood groups', 'pea'],
            ),
          },
          // Nr. 41
          {
            id: 'humangenetik',
            status: 'ready',
            slug: L('stammbaeume-beim-menschen', 'human-pedigrees'),
            title: L('Stammbäume beim Menschen', 'Human pedigrees'),
            summary: L(
              'Lies Stammbäume, finde den Erbgang durch Ausschluss, lose Kinder aus, verfolge X und Y, ordne ein Karyogramm und vergleiche die Häufigkeit der Trisomie 21 nach dem Alter. Mit Aufgaben auf zwei Niveaus.',
              'Read pedigrees, find the mode of inheritance by elimination, draw children at random, follow X and Y, sort a karyogram and see how trisomy 21 depends on age. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Stammbaum', 'Stammbaumanalyse', 'Humangenetik', 'Erbgang', 'autosomal', 'X-chromosomal', 'dominant', 'rezessiv', 'Überträger', 'Genotyp', 'Mukoviszidose', 'Rot-Grün-Sehschwäche', 'Hämophilie', 'Karyogramm', 'Trisomie 21', 'Chromosomen'],
              ['pedigree', 'pedigree analysis', 'human genetics', 'inheritance', 'autosomal', 'X-linked', 'dominant', 'recessive', 'carrier', 'genotype', 'cystic fibrosis', 'colour blindness', 'haemophilia', 'karyogram', 'trisomy 21', 'chromosomes'],
            ),
          },
        ]),
        topic('molekulargenetik', L('Molekulargenetik', 'Molecular genetics'), [
          // Nr. 9
          {
            id: 'dna-replikation',
            status: 'ready',
            slug: L('dna-replikation', 'dna-replication'),
            title: L('DNA: Aufbau und Verdopplung', 'DNA: structure and replication'),
            summary: L(
              'Drehbare Doppelhelix, Basen paaren, laufende Replikationsgabel mit Leit- und Folgestrang, Meselson-Stahl-Versuch, Größen der DNA und Aufgaben.',
              'Rotatable double helix, pairing bases, a running replication fork with leading and lagging strand, the Meselson–Stahl experiment, sizes of DNA and tasks.',
            ),
            keywords: L(
              ['DNA', 'Doppelhelix', 'Basenpaarung', 'Nukleotid', 'Replikation', 'semikonservativ', 'Okazaki', 'Polymerase', 'Meselson-Stahl', 'Chargaff', 'Chromosom'],
              ['DNA', 'double helix', 'base pairing', 'nucleotide', 'replication', 'semiconservative', 'Okazaki', 'polymerase', 'Meselson–Stahl', 'Chargaff', 'chromosome'],
            ),
            grades: [9, 12],
          },
          // Nr. 10
          {
            id: 'proteinbiosynthese',
            status: 'ready',
            slug: L('proteinbiosynthese', 'protein-synthesis'),
            title: L('Vom Gen zum Protein', 'From gene to protein'),
            summary: L(
              'Transkription und Translation in Bewegung: mRNA selbst ergänzen, am Ribosom zusehen, mit der Code-Sonne übersetzen, Mutationen ausprobieren und Spleißen ansehen. Mit Aufgaben.',
              'Transcription and translation in motion: complete the mRNA, watch the ribosome, translate with the codon wheel, try out mutations and see splicing. With tasks.',
            ),
            grades: [9, 12],
            keywords: L(
              ['Proteinbiosynthese', 'Transkription', 'Translation', 'mRNA', 'tRNA', 'Ribosom', 'Codon', 'Anticodon', 'Code-Sonne', 'genetischer Code', 'Mutation', 'Leserasterverschiebung', 'Sichelzelle', 'Spleißen', 'Intron', 'Exon', 'codogener Strang', 'RNA-Polymerase'],
              ['protein synthesis', 'transcription', 'translation', 'mRNA', 'tRNA', 'ribosome', 'codon', 'anticodon', 'codon wheel', 'genetic code', 'mutation', 'frameshift', 'sickle cell', 'splicing', 'intron', 'exon', 'template strand', 'RNA polymerase'],
            ),
          },
          // Nr. 42
          {
            id: 'mutation',
            status: 'ready',
            slug: L('mutationen', 'mutations'),
            title: L('Mutationen und ihre Folgen', 'Mutations and their effects'),
            summary: L(
              'Ändere eine Base, brich ein Chromosom und zähle Chromosomensätze. Mit UV-Schäden und Reparatur, Mutation oder Modifikation und Sichelzellen und Malaria. Mit Aufgaben.',
              'Change one base, break a chromosome and count sets of chromosomes. Plus UV damage and repair, mutation or modification, sickle cells and malaria. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Mutation', 'Genmutation', 'Punktmutation', 'Chromosomenmutation', 'Genommutation', 'Polyploidie', 'Modifikation', 'UV-Strahlung', 'DNA-Reparatur', 'Thymindimer', 'Lichtschutzfaktor', 'Sichelzellanämie', 'Malaria', 'Rastermutation', 'Missense', 'Nonsense', 'stille Mutation'],
              ['mutation', 'gene mutation', 'point mutation', 'chromosome mutation', 'genome mutation', 'polyploidy', 'modification', 'UV light', 'DNA repair', 'thymine dimer', 'sun protection factor', 'sickle cell disease', 'malaria', 'frameshift', 'missense', 'nonsense', 'silent mutation'],
            ),
          },
          // Nr. 49
          {
            id: 'krebs',
            status: 'ready',
            slug: L('krebs-und-zellteilung', 'cancer-and-cell-division'),
            title: L('Krebs: wenn die Zellteilung entgleist', 'Cancer: when cell division goes wrong'),
            summary: L(
              'Beobachte Kontrollpunkte im Zellzyklus, betätige Gas und Bremse der Teilung, sieh Veränderungen im Gewebe, Zufall und Alter und vergleiche Behandlungen. Mit Aufgaben.',
              'Watch checkpoints in the cell cycle, work the accelerator and brake of division, see changes in tissue, chance and age, and compare treatments. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Krebs', 'Tumor', 'Zellzyklus', 'Kontrollpunkt', 'p53', 'Proto-Onkogen', 'Onkogen', 'Tumorsuppressorgen', 'Apoptose', 'Metastase', 'gutartig', 'bösartig', 'Chemotherapie', 'Bestrahlung', 'Immuntherapie', 'zielgerichtete Therapie'],
              ['cancer', 'tumour', 'cell cycle', 'checkpoint', 'p53', 'proto-oncogene', 'oncogene', 'tumour suppressor gene', 'apoptosis', 'metastasis', 'benign', 'malignant', 'chemotherapy', 'radiotherapy', 'immunotherapy', 'targeted therapy'],
            ),
          },
        ]),
        topic('gentechnik', L('Gentechnik und Genregulation', 'Genetic engineering and gene regulation'), [
          // Nr. 53
          {
            id: 'gentechnik-nutzen',
            status: 'ready',
            slug: L('gentechnik-anwendungen', 'uses-of-genetic-engineering'),
            title: L('Gentechnik: Anwendungen', 'Uses of genetic engineering'),
            summary: L(
              'Baue einen Plasmidring für Insulin, führe die Genschere CRISPR/Cas9 zur Schnittstelle, verfolge Resistenz bei Bt-Mais, ergänze den Stoffwechsel von Reis und wäge Argumente ab. Mit Aufgaben.',
              'Build a plasmid ring for insulin, lead the CRISPR/Cas9 gene scissors to the cutting site, follow resistance to Bt maize, complete the metabolism of rice and weigh up arguments. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Gentechnik', 'Insulin', 'Proinsulin', 'Plasmid', 'Promotor', 'Introns', 'Antibiotikaresistenz', 'Bioreaktor', 'CRISPR', 'Cas9', 'Genschere', 'Leit-RNA', 'PAM', 'Leseraster', 'Gentherapie', 'Sichelzellkrankheit', 'Bt-Mais', 'Maiszünsler', 'Resistenz', 'Goldener Reis', 'Beta-Carotin', 'Soja', 'transgen', 'GVO', 'Abwägen', 'Bewertung'],
              ['genetic engineering', 'insulin', 'proinsulin', 'plasmid', 'promoter', 'introns', 'antibiotic resistance', 'bioreactor', 'CRISPR', 'Cas9', 'gene scissors', 'guide RNA', 'PAM', 'reading frame', 'gene therapy', 'sickle cell disease', 'Bt maize', 'corn borer', 'resistance', 'Golden Rice', 'beta-carotene', 'soya', 'transgenic', 'GMO', 'evaluation'],
            ),
          },
          // Nr. 75
          {
            id: 'klonen',
            status: 'ready',
            slug: L('klonen', 'cloning'),
            title: L('Klonen und Fortpflanzung im Labor', 'Cloning and reproduction in the lab'),
            summary: L(
              'Vermehre Pflanzen ohne Samen, übertrage beim Klonschaf einen Zellkern, vergleiche Klone, Zwillinge und Geschwister, verfolge eine künstliche Befruchtung und wäge Argumente ab. Mit Aufgaben.',
              'Propagate plants without seeds, transfer a nucleus for a cloned sheep, compare clones, twins and siblings, follow an in vitro fertilisation and weigh up arguments. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Klonen', 'Klon', 'Dolly', 'Kerntransfer', 'Kernübertragung', 'Leihmutter', 'ungeschlechtliche Vermehrung', 'Ausläufer', 'Knolle', 'Gewebekultur', 'Zwillinge', 'Mitochondrien', 'künstliche Befruchtung', 'In-vitro-Fertilisation', 'IVF', 'ICSI', 'Vorkern', 'Embryo', 'Blastozyste', 'Keimblase', 'Reproduktionsbiologie', 'Abwägen', 'Ethik'],
              ['cloning', 'clone', 'Dolly', 'nuclear transfer', 'surrogate', 'asexual reproduction', 'runner', 'tuber', 'tissue culture', 'twins', 'mitochondria', 'in vitro fertilisation', 'IVF', 'ICSI', 'pronucleus', 'embryo', 'blastocyst', 'reproductive biology', 'evaluation', 'ethics'],
            ),
          },
          // Nr. 24
          {
            id: 'gentechnik',
            status: 'ready',
            slug: L('pcr-und-gelelektrophorese', 'pcr-and-gel-electrophoresis'),
            title: L('PCR und Gelelektrophorese', 'PCR and gel electrophoresis'),
            summary: L(
              'Vervielfältige einen DNA-Abschnitt Zyklus für Zyklus, schneide DNA mit Enzymen, lass Banden im Gel laufen und vergleiche genetische Fingerabdrücke. Mit Aufgaben.',
              'Copy a DNA section cycle by cycle, cut DNA with enzymes, run bands through a gel and compare genetic fingerprints. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['PCR', 'Polymerase-Kettenreaktion', 'Gelelektrophorese', 'Primer', 'Thermocycler', 'DNA-Polymerase', 'Nukleotide', 'Restriktionsenzym', 'EcoRI', 'klebrige Enden', 'Agarose', 'Banden', 'Größenmarker', 'genetischer Fingerabdruck', 'STR', 'Gentechnik'],
              ['PCR', 'polymerase chain reaction', 'gel electrophoresis', 'primer', 'thermocycler', 'DNA polymerase', 'nucleotides', 'restriction enzyme', 'EcoRI', 'sticky ends', 'agarose', 'bands', 'size marker', 'genetic fingerprint', 'STR', 'genetic engineering'],
            ),
          },
          // Nr. 25
          {
            id: 'genregulation',
            status: 'ready',
            slug: L('genregulation-lac-operon', 'gene-regulation-lac-operon'),
            title: L('Genregulation bei Bakterien', 'Gene regulation in bacteria'),
            summary: L(
              'Schalte Lactose, Glucose und Tryptophan ein und aus. So reagieren Lac- und Trp-Operon. Mit Zeitverlauf, Wachstum mit zwei Zuckern, Mutanten und Aufgaben.',
              'Switch lactose, glucose and tryptophan on and off. This is how the lac and trp operons react. With time course, growth on two sugars, mutants and tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Genregulation', 'Operon', 'Lac-Operon', 'Trp-Operon', 'Operator', 'Promotor', 'Repressor', 'Regulatorgen', 'Strukturgene', 'Substratinduktion', 'Endprodukt-Repression', 'Katabolitrepression', 'cAMP', 'CAP', 'Diauxie', 'Jacob-Monod-Modell', 'Mutanten', 'Bakterien', 'Lactose', 'Tryptophan'],
              ['gene regulation', 'operon', 'lac operon', 'trp operon', 'operator', 'promoter', 'repressor', 'regulator gene', 'structural genes', 'substrate induction', 'end-product repression', 'catabolite repression', 'cAMP', 'CAP', 'diauxic growth', 'Jacob-Monod model', 'mutants', 'bacteria', 'lactose', 'tryptophan'],
            ),
          },
          // Nr. 44
          {
            id: 'epigenetik',
            status: 'ready',
            slug: L('epigenetik-gene-an-und-aus', 'epigenetics-genes-on-and-off'),
            title: L('Epigenetik: Gene an und aus', 'Epigenetics: genes on and off'),
            summary: L(
              'Gleiche DNA, verschiedene Zellen: Setze Methyl- und Acetylgruppen, schalte Transkriptionsfaktoren und erkunde Schildpattkatze, Bienen und die Frage, was gesichert ist.',
              'Same DNA, different cells: add methyl and acetyl groups, switch transcription factors and explore the tortoiseshell cat, bees and what is really certain.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Epigenetik', 'DNA-Methylierung', 'Methylgruppe', 'Histon', 'Histon-Acetylierung', 'Acetylgruppe', 'Nukleosom', 'Chromatin', 'Transkriptionsfaktoren', 'Enhancer', 'Promotor', 'Genregulation bei Eukaryoten', 'Zelldifferenzierung', 'X-Inaktivierung', 'Barr-Körperchen', 'Schildpattkatze', 'Honigbiene', 'Gelée royale', 'Agouti-Maus', 'Vererbung'],
              ['epigenetics', 'DNA methylation', 'methyl group', 'histone', 'histone acetylation', 'acetyl group', 'nucleosome', 'chromatin', 'transcription factors', 'enhancer', 'promoter', 'eukaryotic gene regulation', 'cell differentiation', 'X inactivation', 'Barr body', 'tortoiseshell cat', 'honeybee', 'royal jelly', 'agouti mouse', 'inheritance'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'neurobiologie',
      slug: L('neurobiologie', 'neurobiology'),
      title: L('Nerven und Verhalten', 'Nerves and behaviour'),
      description: L('Verhalten von Tieren, Gehirn und Lernen, Nervenzellen, elektrische Signale und Synapsen.', 'Animal behaviour, brain and learning, nerve cells, electrical signals and synapses.'),
      kmk: [],
      topics: [
        topic('verhalten-tiere', L('Verhalten', 'Behaviour'), [
          // Nr. 33
          {
            id: 'verhalten',
            status: 'ready',
            slug: L('verhalten-bei-tieren', 'animal-behaviour'),
            title: L('Verhalten bei Tieren', 'Animal behaviour'),
            summary: L(
              'Ordne Verhalten als angeboren oder erlernt ein, teste Attrappen mit Möwenküken, präge Entenküken, trainiere einen Hund mit der Glocke und finde die günstigste Abwurfhöhe der Krähe. Mit Aufgaben.',
              'Classify behaviour as innate or learned, test dummies with gull chicks, imprint ducklings, train a dog with a bell and find the best drop height for a crow. With tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Verhalten', 'angeboren', 'erlernt', 'Instinkt', 'Schlüsselreiz', 'Attrappe', 'Prägung', 'klassische Konditionierung', 'operante Konditionierung', 'Lernen am Erfolg', 'Pawlow', 'Lorenz', 'Tinbergen', 'Skinner', 'Kosten-Nutzen-Analyse', 'Verhaltensökologie', 'proximate und ultimate Ursachen', 'Kaspar-Hauser-Versuch'],
              ['behaviour', 'innate', 'learned', 'instinct', 'key stimulus', 'dummy', 'imprinting', 'classical conditioning', 'operant conditioning', 'learning by success', 'Pavlov', 'Lorenz', 'Tinbergen', 'Skinner', 'cost-benefit analysis', 'behavioural ecology', 'proximate and ultimate causes', 'isolation experiment'],
            ),
          },
        ]),
        topic('gehirn', L('Gehirn und Lernen', 'Brain and learning'), [
          // Nr. 36
          {
            id: 'gehirn-lernen',
            status: 'ready',
            slug: L('gehirn-und-lernen', 'brain-and-learning'),
            title: L('Gehirn und Lernen', 'Brain and learning'),
            summary: L(
              'Entdecke, welcher Teil des Gehirns wobei hilft, vergleiche Reflex und bewusste Reaktion, teste deine Reaktionszeit und dein Gedächtnis. Die Vergessenskurve zeigt, warum Wiederholen wirkt. Mit Aufgaben.',
              'Discover which part of the brain helps with what, compare reflex and conscious reaction and test your reaction time and your memory. The forgetting curve shows why repetition works. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Gehirn', 'Großhirn', 'Kleinhirn', 'Hirnstamm', 'Stirnlappen', 'Scheitellappen', 'Schläfenlappen', 'Hinterhauptslappen', 'Reflex', 'Kniesehnenreflex', 'Reflexbogen', 'Rückenmark', 'Reiz-Reaktions-Schema', 'Reaktionszeit', 'Lernen', 'Gedächtnis', 'Arbeitsgedächtnis', 'Vergessenskurve', 'Ebbinghaus', 'verteiltes Wiederholen', 'neuronale Plastizität'],
              ['brain', 'cerebrum', 'cerebellum', 'brain stem', 'frontal lobe', 'parietal lobe', 'temporal lobe', 'occipital lobe', 'reflex', 'knee-jerk reflex', 'reflex arc', 'spinal cord', 'stimulus and response', 'reaction time', 'learning', 'memory', 'working memory', 'forgetting curve', 'Ebbinghaus', 'spaced repetition', 'neuronal plasticity'],
            ),
          },
          // Nr. 68
          {
            id: 'sucht',
            status: 'ready',
            slug: L('wie-sucht-entsteht', 'how-addiction-develops'),
            title: L('Wie Sucht entsteht', 'How addiction develops'),
            summary: L(
              'Verstehe, wie Lernen, Erwartung und Auslöser zu einer Sucht beitragen können. Mit Gewöhnung, der Schleife einer Gewohnheit, einem Modell zum Glücksspiel, Wegen heraus, Hilfsangeboten und Aufgaben.',
              'Understand how learning, expectation and cues can contribute to addiction. With habituation, the loop of a habit, a model of gambling, ways out, places to get help and tasks.',
            ),
            grades: [7, 10],
            keywords: L(
              ['Sucht', 'Suchtprävention', 'Abhängigkeit', 'Belohnungssystem', 'Dopamin', 'Erwartung', 'Gewöhnung', 'Habituation', 'Auslöser', 'Verlangen', 'Gewohnheit', 'Glücksspiel', 'Verhaltenssucht', 'Rückfall', 'Beratung', 'Hilfsangebote'],
              ['addiction', 'addiction prevention', 'dependence', 'reward system', 'dopamine', 'expectation', 'habituation', 'cue', 'craving', 'habit', 'gambling', 'behavioural addiction', 'relapse', 'counselling', 'helpline'],
            ),
          },
        ]),
        topic('erregungsleitung', L('Erregung und Übertragung', 'Excitation and transmission'), [
          // Nr. 12
          {
            id: 'synapse',
            status: 'ready',
            slug: L('synapse', 'synapse'),
            title: L('Synapse', 'Synapse'),
            summary: L(
              'Verfolge ein Signal in sieben Schritten von der Nervenzelle zum Muskel. Mit Karten zum Ordnen, EPSP und IPSP, Verrechnung, Giften und Medikamenten und Aufgaben.',
              'Follow a signal in seven steps from the nerve cell to the muscle. With cards to put in order, EPSP and IPSP, summation, poisons and medicines and tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Synapse', 'Nervenzelle', 'Endknöpfchen', 'synaptischer Spalt', 'Botenstoff', 'Neurotransmitter', 'Acetylcholin', 'Vesikel', 'Rezeptor', 'motorische Endplatte', 'EPSP', 'IPSP', 'Summation', 'Verrechnung', 'Axonhügel', 'Curare', 'Botulinumtoxin', 'Atropin', 'Nikotin', 'Acetylcholin-Esterase'],
              ['synapse', 'nerve cell', 'terminal button', 'synaptic cleft', 'transmitter', 'neurotransmitter', 'acetylcholine', 'vesicle', 'receptor', 'neuromuscular junction', 'EPSP', 'IPSP', 'summation', 'axon hillock', 'curare', 'botulinum toxin', 'atropine', 'nicotine', 'acetylcholinesterase'],
            ),
          },
          // Nr. 11
          {
            id: 'aktionspotenzial',
            status: 'ready',
            slug: L('ruhe-und-aktionspotenzial', 'resting-and-action-potential'),
            title: L('Nervenzelle: Ruhe- und Aktionspotenzial', 'Nerve cell: resting and action potential'),
            summary: L(
              'Stelle Ionen und Kanäle ein, löse ein Aktionspotenzial aus und verfolge, welche Kanäle dabei öffnen und schließen. Mit Schwelle, Refraktärzeit, Reizstärke, Wettlauf zweier Axone und Aufgaben.',
              'Set ions and channels, trigger an action potential and see which channels are open. With threshold, refractory period, stimulus strength, a race between two axons and tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Nervenzelle', 'Neuron', 'Axon', 'Ruhepotenzial', 'Aktionspotenzial', 'Natriumkanal', 'Kaliumkanal', 'Natrium-Kalium-Pumpe', 'Depolarisation', 'Repolarisation', 'Hyperpolarisation', 'Schwelle', 'Alles-oder-nichts', 'Refraktärzeit', 'Myelin', 'Schnürring', 'saltatorisch', 'Erregungsleitung', 'Goldman', 'Hodgkin-Huxley'],
              ['nerve cell', 'neuron', 'axon', 'resting potential', 'action potential', 'sodium channel', 'potassium channel', 'sodium-potassium pump', 'depolarisation', 'repolarisation', 'hyperpolarisation', 'threshold', 'all or nothing', 'refractory period', 'myelin', 'node of Ranvier', 'saltatory', 'conduction', 'Goldman', 'Hodgkin-Huxley'],
            ),
          },
          // Nr. 67
          {
            id: 'lichtsinneszelle',
            status: 'ready',
            slug: L('vom-licht-zum-nervensignal', 'from-light-to-nerve-signal'),
            title: L('Vom Licht zum Nervensignal', 'From light to nerve signal'),
            summary: L(
              'Beobachte ein Stäbchen im Dunkeln und im Licht, ordne die Signalkette vom Rhodopsin bis zum Ionenkanal, zähle die Verstärkung, nimm eine Spannungskurve auf und vergleiche mit Riechen, Hören und Tasten. Mit Aufgaben.',
              'Watch a rod cell in the dark and in light, order the signal chain from rhodopsin to the ion channel, count the amplification, record a voltage curve and compare with smell, hearing and touch. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Lichtsinneszelle', 'Fotorezeptor', 'Stäbchen', 'Rhodopsin', 'Retinal', 'Transducin', 'G-Protein', 'Phosphodiesterase', 'cGMP', 'Second Messenger', 'Dunkelstrom', 'Rezeptorpotenzial', 'Hyperpolarisation', 'Glutamat', 'Signaltransduktion', 'Signalverstärkung', 'Dunkeladaptation', 'Kohlrausch-Knick', 'Sinneszelle', 'Transduktion'],
              ['photoreceptor', 'rod cell', 'rhodopsin', 'retinal', 'transducin', 'G protein', 'phosphodiesterase', 'cGMP', 'second messenger', 'dark current', 'receptor potential', 'hyperpolarisation', 'glutamate', 'signal transduction', 'amplification', 'dark adaptation', 'Kohlrausch kink', 'sensory cell', 'transduction'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'oekologie',
      slug: L('oekologie', 'ecology'),
      title: L('Ökologie', 'Ecology'),
      description: L('Lebewesen und ihre Beziehungen im Lebensraum.', 'Living things and their relationships in a habitat.'),
      kmk: [],
      topics: [
        topic('tiere', L('Tiere', 'Animals'), [
          // Nr. 34
          {
            id: 'wirbeltiere',
            status: 'ready',
            slug: L('wirbeltierklassen', 'vertebrate-classes'),
            title: L('Die fünf Wirbeltierklassen', 'The five classes of vertebrates'),
            summary: L(
              'Ordne zwölf Tiere ihren Klassen zu, betrachte ihre Haut unter der Lupe, vergleiche Atmung, Körpertemperatur und Nachwuchs und begleite eine Kaulquappe bis zum Frosch. Mit Aufgaben.',
              'Sort twelve animals into their classes, look at their skin under the magnifier, compare breathing, body temperature and young, and follow a tadpole until it is a frog. With tasks.',
            ),
            grades: [5, 6],
            keywords: L(
              ['Wirbeltiere', 'Wirbeltierklassen', 'Fische', 'Amphibien', 'Lurche', 'Reptilien', 'Kriechtiere', 'Vögel', 'Säugetiere', 'Körperbedeckung', 'Schuppen', 'Federn', 'Fell', 'Kiemen', 'Lunge', 'Hautatmung', 'gleichwarm', 'wechselwarm', 'Laich', 'Kaulquappe', 'Metamorphose', 'Grasfrosch'],
              ['vertebrates', 'classes of vertebrates', 'fish', 'amphibians', 'reptiles', 'birds', 'mammals', 'body covering', 'scales', 'feathers', 'fur', 'gills', 'lungs', 'skin breathing', 'warm-blooded', 'cold-blooded', 'spawn', 'tadpole', 'metamorphosis', 'common frog'],
            ),
          },
          // Nr. 40
          {
            id: 'insekten',
            status: 'ready',
            slug: L('insekten', 'insects'),
            title: L('Insekten', 'Insects'),
            summary: L(
              'Erkunde den Körper der Honigbiene, ordne zwölf Tiere, begleite Raupe und Grashüpfer beim Wachsen, vergleiche Mundwerkzeuge und Atmung, sieh eine Blüte durch Facettenaugen und folge einer Biene durch ihr Leben. Mit Aufgaben.',
              'Explore the body of the honeybee, sort twelve animals, watch a caterpillar and a grasshopper grow, compare mouthparts and breathing, see a flower through compound eyes and follow a bee through its life. With tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Insekten', 'Körperbau', 'Kopf', 'Brust', 'Hinterleib', 'Außenskelett', 'Chitin', 'Honigbiene', 'Bienenstaat', 'Königin', 'Arbeiterin', 'Drohn', 'Schmetterling', 'Käfer', 'Hautflügler', 'Zweiflügler', 'Metamorphose', 'Verwandlung', 'Raupe', 'Puppe', 'Larve', 'Häutung', 'Mundwerkzeuge', 'Tracheen', 'offener Blutkreislauf', 'Strickleiternervensystem', 'Facettenauge'],
              ['insects', 'body plan', 'head', 'thorax', 'abdomen', 'exoskeleton', 'chitin', 'honeybee', 'bee colony', 'queen', 'worker', 'drone', 'butterfly', 'beetle', 'hymenoptera', 'true flies', 'metamorphosis', 'caterpillar', 'pupa', 'larva', 'moulting', 'mouthparts', 'tracheae', 'open circulation', 'ladder-like nervous system', 'compound eye'],
            ),
          },
          // Nr. 54
          {
            id: 'vogelflug',
            status: 'ready',
            slug: L('voegel-und-fliegen', 'birds-and-flight'),
            title: L('Vögel und Fliegen', 'Birds and flight'),
            summary: L(
              'Reiße eine Feder auf und streiche sie wieder glatt, lass einen Bussard im Wind abheben, im Aufwind kreisen und weit gleiten, vergleiche Flugarten, hohle Knochen und Flügelformen. Mit Aufgaben.',
              'Tear a feather open and stroke it smooth again, let a buzzard lift off in the wind, circle in rising air and glide far, compare ways of flying, hollow bones and wing shapes. With tasks.',
            ),
            grades: [5, 6],
            keywords: L(
              ['Vögel', 'Vogelflug', 'Fliegen', 'Feder', 'Schwungfeder', 'Daune', 'Haken', 'Auftrieb', 'Anstellwinkel', 'Gleitflug', 'Segelflug', 'Aufwind', 'Thermik', 'Schlagflug', 'Schwirrflug', 'hohle Knochen', 'Brustbeinkamm', 'Flugmuskeln', 'Bussard', 'Mauersegler', 'Albatros', 'Kolibri', 'Taube', 'Pinguin', 'Strauß', 'Angepasstheit', 'Leichtbau'],
              ['birds', 'bird flight', 'flying', 'feather', 'flight feather', 'down feather', 'hooks', 'lift', 'angle of attack', 'gliding', 'soaring', 'rising air', 'thermal', 'flapping flight', 'hovering', 'hollow bones', 'keel', 'flight muscles', 'buzzard', 'swift', 'albatross', 'hummingbird', 'pigeon', 'penguin', 'ostrich', 'adaptation', 'lightweight construction'],
            ),
          },
          // Nr. 50
          {
            id: 'wirbellose',
            status: 'ready',
            slug: L('wirbellose-tiere', 'invertebrates'),
            title: L('Wirbellose Tiere', 'Invertebrates'),
            summary: L(
              'Ordne zwölf wirbellose Tiere ihren Gruppen zu, zähle Beine, blicke in Regenwurm, Schnecke, Spinne und Krebs, lass einen Regenwurm kriechen und Böden durchmischen und mache einen Wahlversuch mit Kellerasseln. Mit Aufgaben.',
              'Sort twelve invertebrates into their groups, count legs, look inside earthworm, snail, spider and crayfish, let an earthworm creep and mix the soil and run a choice experiment with woodlice. With tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Wirbellose', 'Regenwurm', 'Ringelwürmer', 'Weichtiere', 'Schnecke', 'Muschel', 'Kalmar', 'Spinnentiere', 'Kreuzspinne', 'Krebstiere', 'Flusskrebs', 'Kellerassel', 'Gliederfüßer', 'Tausendfüßer', 'Nesseltiere', 'Qualle', 'Koralle', 'Stachelhäuter', 'Seestern', 'Seeigel', 'Außenskelett', 'Hautatmung', 'Kiemen', 'offener Blutkreislauf', 'Bauchmark', 'Ringmuskeln', 'Längsmuskeln', 'Boden', 'Wahlversuch'],
              ['invertebrates', 'earthworm', 'ringed worms', 'annelids', 'molluscs', 'snail', 'mussel', 'squid', 'arachnids', 'garden spider', 'crustaceans', 'crayfish', 'woodlouse', 'arthropods', 'myriapods', 'centipede', 'cnidarians', 'jellyfish', 'coral', 'echinoderms', 'starfish', 'sea urchin', 'exoskeleton', 'skin breathing', 'gills', 'open circulation', 'ventral nerve cord', 'circular muscles', 'longitudinal muscles', 'soil', 'choice experiment'],
            ),
          },
          // Nr. 38
          {
            id: 'haustiere',
            status: 'ready',
            slug: L('vom-wolf-zum-hund', 'from-wolf-to-dog'),
            title: L('Vom Wolf zum Hund: Züchtung', 'From wolf to dog: breeding'),
            summary: L(
              'Züchte Hunde über zwölf Generationen und beobachte, wie Auslese wirkt. Mit Wildtier und Haustier im Vergleich, Zeitleiste, Eiern und Milch, Haltung von Hennen und Aufgaben.',
              'Breed dogs over twelve generations and watch how selection works. With wild and domestic animals compared, a timeline, eggs and milk, the keeping of hens and tasks.',
            ),
            grades: [5, 7],
            keywords: L(
              ['Haustiere', 'Nutztiere', 'Züchtung', 'Auslese', 'Zuchtwahl', 'Hund', 'Wolf', 'Rasse', 'Wildtier', 'Domestikation', 'Auerochse', 'Wildschwein', 'Falbkatze', 'Abstammung', 'Vererbung', 'Variation', 'Hennenhaltung', 'Tierschutz', 'artgerechte Haltung', 'Eier', 'Milch'],
              ['domestic animals', 'farm animals', 'breeding', 'selection', 'artificial selection', 'dog', 'wolf', 'breed', 'wild animal', 'domestication', 'aurochs', 'wild boar', 'wildcat', 'ancestry', 'heredity', 'variation', 'hen keeping', 'animal welfare', 'appropriate housing', 'eggs', 'milk'],
            ),
          },
          // Nr. 35
          {
            id: 'angepasstheit',
            status: 'ready',
            slug: L('angepasst-an-kaelte-und-wueste', 'adapted-to-cold-and-desert'),
            title: L('Angepasst an Kälte, Wüste und Wasser', 'Adapted to cold, desert and water'),
            summary: L(
              'Begleite fünf Tiere durch den Winter, vergleiche den Igel wach und im Winterschlaf, untersuche Körpergröße, Fell und Fett und finde heraus, wie ein Dromedar Wasser spart. Mit Aufgaben.',
              'Follow five animals through the winter, compare the hedgehog awake and hibernating, explore body size, fur and fat, and find out how a dromedary saves water. With tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Angepasstheit', 'Anpassung', 'Überwinterung', 'Winterschlaf', 'Winterruhe', 'Kältestarre', 'Winterstarre', 'winteraktiv', 'Vogelzug', 'Igel', 'Eichhörnchen', 'Reh', 'Zauneidechse', 'Weißstorch', 'Pinguin', 'Bergmannsche Regel', 'Oberfläche und Volumen', 'Wärmedämmung', 'Winterfell', 'Fettschicht', 'Dromedar', 'Wüste', 'Wasserhaushalt'],
              ['adaptation', 'overwintering', 'hibernation', 'winter rest', 'cold torpor', 'migration', 'hedgehog', 'squirrel', 'roe deer', 'sand lizard', 'white stork', 'penguin', 'Bergmann’s rule', 'surface and volume', 'insulation', 'winter coat', 'layer of fat', 'dromedary', 'desert', 'water balance'],
            ),
          },
        ]),
        topic('pflanzen', L('Blütenpflanzen', 'Flowering plants'), [
          // Nr. 21
          {
            id: 'bluetenpflanzen',
            status: 'ready',
            slug: L('bluete-und-frucht', 'flower-and-fruit'),
            title: L('Von der Blüte zur Frucht', 'From flower to fruit'),
            summary: L(
              'Schneide eine Kirschblüte auf, lass Biene und Wind bestäuben, verfolge den Pollenschlauch, prüfe im Versuch, was Samen zum Keimen brauchen, und vergleiche, wie sie reisen. Mit Aufgaben.',
              'Cut open a cherry flower, let bee and wind pollinate, follow the pollen tube, run germination experiments and see how seeds travel. With tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Blütenpflanzen', 'Blüte', 'Kirschblüte', 'Bestäubung', 'Befruchtung', 'Pollen', 'Pollenschlauch', 'Staubblatt', 'Fruchtblatt', 'Narbe', 'Griffel', 'Fruchtknoten', 'Samenanlage', 'Frucht', 'Samen', 'Keimung', 'Keimungsversuch', 'Bohne', 'Kresse', 'Honigbiene', 'Hasel', 'Windbestäubung', 'Samenverbreitung', 'Blütendiagramm'],
              ['flowering plants', 'flower', 'cherry blossom', 'pollination', 'fertilisation', 'pollen', 'pollen tube', 'stamen', 'carpel', 'stigma', 'style', 'ovary', 'ovule', 'fruit', 'seed', 'germination', 'germination experiment', 'bean', 'cress', 'honeybee', 'hazel', 'wind pollination', 'seed dispersal', 'floral diagram'],
            ),
          },
          // Nr. 58
          {
            id: 'pflanzenorgane',
            status: 'ready',
            slug: L('wurzel-spross-blatt', 'root-stem-leaf'),
            title: L('Wurzel, Spross, Blatt: Wasser in der Pflanze', 'Root, stem, leaf: water in the plant'),
            summary: L(
              'Nimm einer Rapspflanze ein Organ weg und vergleiche sie mit einer gesunden. Lass Wurzelhaare wachsen, schneide eine blau gefärbte Selleriestange durch, miss den Sog der Blätter mit einer Luftblase, enttarne Kartoffel und Kaktusdorn und tippe Gewebe im Querschnitt an. Mit Aufgaben.',
              'Take an organ away from a rapeseed plant and compare it with a healthy one. Grow root hairs, cut a celery stick dyed blue, measure the pull of the leaves with an air bubble, unmask potato and cactus spine and tap tissues in cross section. With tasks.',
            ),
            grades: [5, 9],
            keywords: L(
              ['Pflanzenorgane', 'Wurzel', 'Spross', 'Sprossachse', 'Stängel', 'Blatt', 'Wurzelhaare', 'Oberflächenvergrößerung', 'Leitungsbahnen', 'Leitbündel', 'Wassertransport', 'Transpiration', 'Verdunstung', 'Transpirationssog', 'Spaltöffnung', 'Schließzellen', 'Potometer', 'Sellerie', 'Raps', 'Metamorphosen', 'Kartoffel', 'Zwiebel', 'Kohlrabi', 'Ranke', 'Dorn', 'Holzteil', 'Siebteil', 'Xylem', 'Phloem', 'Kambium', 'Jahresringe', 'Blattquerschnitt'],
              ['plant organs', 'root', 'shoot', 'stem', 'leaf', 'root hairs', 'surface area', 'vascular bundles', 'water transport', 'transpiration', 'evaporation', 'transpiration pull', 'stoma', 'guard cells', 'potometer', 'celery', 'rapeseed', 'modified organs', 'potato', 'onion', 'kohlrabi', 'tendril', 'spine', 'xylem', 'phloem', 'cambium', 'annual rings', 'leaf section'],
            ),
          },
        ]),
        topic('oekosystem', L('Ökosystem', 'Ecosystem'), [
          // Nr. 55
          {
            id: 'wald',
            status: 'ready',
            slug: L('wald-im-jahr', 'forest-through-the-year'),
            title: L('Der Wald im Jahr', 'The forest through the year'),
            summary: L(
              'Ordne Tiere und Pflanzen in die Stockwerke ein, drehe das Jahr und miss das Licht am Boden, sieh zu, wie Laub zu Erde wird, verbinde Baum und Pilz und setze Borkenkäfer in Forst oder Mischwald aus. Mit Aufgaben.',
              'Place animals and plants in the layers, move through the year and measure the light on the ground, watch leaves become soil, connect tree and fungus and release bark beetles in a plantation or a mixed forest. With tasks.',
            ),
            grades: [5, 8],
            keywords: L(
              ['Wald', 'Ökosystem Wald', 'Stockwerke', 'Baumschicht', 'Strauchschicht', 'Krautschicht', 'Moosschicht', 'Wurzelschicht', 'Frühblüher', 'Buschwindröschen', 'Laubwald', 'Buche', 'Fichte', 'Laubstreu', 'Zersetzung', 'Humus', 'Destruenten', 'Bodentiere', 'Regenwurm', 'Totholz', 'Mykorrhiza', 'Symbiose', 'Steinpilz', 'Borkenkäfer', 'Monokultur', 'Mischwald', 'Forst'],
              ['forest', 'forest ecosystem', 'layers', 'tree layer', 'shrub layer', 'herb layer', 'moss layer', 'root layer', 'spring flowers', 'wood anemone', 'deciduous forest', 'beech', 'spruce', 'leaf litter', 'decomposition', 'humus', 'decomposers', 'soil animals', 'earthworm', 'dead wood', 'mycorrhiza', 'symbiosis', 'penny bun', 'bark beetle', 'monoculture', 'mixed forest', 'plantation'],
            ),
          },
          // Nr. 22
          {
            id: 'nahrungsnetz',
            status: 'ready',
            slug: L('nahrungsnetz-energiefluss', 'food-web-energy-flow'),
            title: L('Nahrungsnetz und Energiefluss', 'Food web and energy flow'),
            summary: L(
              'Lege Nahrungsketten, knüpfe das Nahrungsnetz von Wald, See und Wiese, nimm eine Art weg und verfolge die Energie durch die Stufen. Mit Pyramiden, Stoffkreislauf und Aufgaben.',
              'Build food chains, weave the food web of forest, lake and meadow, take a species away and follow the energy through the levels. With pyramids, matter cycle and tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Nahrungsnetz', 'Nahrungskette', 'Produzent', 'Konsument', 'Destruent', 'Ernährungsstufe', 'Trophieebene', 'Energiefluss', 'Stoffkreislauf', 'Energiepyramide', 'Biomassepyramide', 'Zahlenpyramide', 'Ökosystem', 'Wald', 'See', 'Wiese', 'Räuber', 'Beute', 'Ökologie'],
              ['food web', 'food chain', 'producer', 'consumer', 'decomposer', 'trophic level', 'energy flow', 'matter cycle', 'pyramid of energy', 'pyramid of biomass', 'pyramid of numbers', 'ecosystem', 'forest', 'lake', 'meadow', 'predator', 'prey', 'ecology'],
            ),
          },
          // Nr. 32
          {
            id: 'bestimmen',
            status: 'ready',
            slug: L('bestimmen-und-ordnen', 'identifying-and-classifying'),
            title: L('Bestimmen und Ordnen', 'Identifying and classifying'),
            summary: L(
              'Bestimme kleine Tiere und Baumblätter mit Ja-Nein-Fragen, baue einen eigenen Schlüssel, ordne Tiere nach verschiedenen Merkmalen und vergleiche Arten vom Reich bis zur Art. Mit Aufgaben.',
              'Identify small animals and tree leaves with yes-no questions, build your own key, sort animals by different features and compare species from kingdom to species. With tasks.',
            ),
            grades: [5, 12],
            keywords: L(
              ['Bestimmungsschlüssel', 'dichotomer Schlüssel', 'Bestimmen', 'Ordnen', 'Systematik', 'Artenkenntnis', 'Laubbäume', 'Nadelbäume', 'Blattform', 'Insekten', 'Spinnentiere', 'Wirbellose', 'Wirbeltiere', 'Art', 'Gattung', 'Familie', 'Klasse', 'Stamm', 'Reich', 'Doppelname', 'Linné', 'Verwandtschaft'],
              ['identification key', 'dichotomous key', 'identifying', 'classification', 'taxonomy', 'trees', 'conifers', 'leaf shape', 'insects', 'arachnids', 'invertebrates', 'vertebrates', 'species', 'genus', 'family', 'class', 'phylum', 'kingdom', 'binomial name', 'Linnaeus', 'relationship'],
            ),
          },
          // Nr. 29
          {
            id: 'biodiversitaet',
            status: 'ready',
            slug: L('artenvielfalt-naturschutz', 'biodiversity-conservation'),
            title: L('Artenvielfalt und Naturschutz', 'Biodiversity and conservation'),
            summary: L(
              'Zähle Arten auf Probeflächen, vergleiche die Vielfalt, verbinde Teiche durch Tunnel, prüfe eingeführte Arten und plane Naturschutz mit wenigen Punkten. Mit Aufgaben auf zwei Niveaus.',
              'Count species on sample plots, compare diversity, link ponds by tunnels, examine introduced species and plan conservation with a few points. With tasks on two levels.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Artenvielfalt', 'Biodiversität', 'biologische Vielfalt', 'Naturschutz', 'Artenschutz', 'Biotopverbund', 'Shannon-Index', 'Evenness', 'Probefläche', 'Arten-Areal-Beziehung', 'Aussterben', 'Neobiota', 'Neophyten', 'Neozoen', 'invasive Arten', 'Waschbär', 'Springkraut', 'Blühstreifen', 'Hecke', 'Nachhaltigkeit', 'Ökosystemmanagement'],
              ['biodiversity', 'species richness', 'conservation', 'species protection', 'habitat corridor', 'Shannon index', 'evenness', 'sample plot', 'quadrat', 'species-area relationship', 'extinction', 'alien species', 'neophytes', 'neozoa', 'invasive species', 'raccoon', 'Himalayan balsam', 'flower strip', 'hedge', 'sustainability', 'ecosystem management'],
            ),
          },
          // Nr. 56
          {
            id: 'gewaesser',
            status: 'ready',
            slug: L('bach-und-see', 'stream-and-lake'),
            title: L('Bach und See', 'Stream and lake'),
            summary: L(
              'Zähle Tiere aus dem Kescher und berechne die Gewässergüte, lass den Wind einen See mischen, versenke die Sichtscheibe, miss mit dem Boot unterhalb eines Abflusses und vergleiche Süßwasser mit dem Meer. Mit Aufgaben.',
              'Count animals from the net and calculate the water quality, let the wind mix a lake, lower the visibility disc, measure by boat below an outflow and compare fresh water with the sea. With tasks.',
            ),
            grades: [6, 9],
            keywords: L(
              ['Gewässer', 'Bach', 'See', 'Fluss', 'Ökosystem See', 'Gewässergüte', 'Zeigertiere', 'Saprobienindex', 'Steinfliegenlarve', 'Köcherfliegenlarve', 'Bachflohkrebs', 'Schlammröhrenwurm', 'Sprungschicht', 'Sommerstagnation', 'Herbstzirkulation', 'Dichteanomalie', 'Eutrophierung', 'Algenblüte', 'Phosphat', 'Sichttiefe', 'Secchi-Scheibe', 'Sauerstoff', 'Selbstreinigung', 'Abwasser', 'Salzgehalt', 'Meer', 'Ostsee'],
              ['water bodies', 'stream', 'lake', 'river', 'lake ecosystem', 'water quality', 'indicator animals', 'saprobic index', 'stonefly larva', 'caddisfly larva', 'freshwater shrimp', 'sludge worm', 'thermocline', 'summer stratification', 'autumn turnover', 'density anomaly', 'eutrophication', 'algal bloom', 'phosphate', 'visibility', 'Secchi disc', 'oxygen', 'self-purification', 'waste water', 'salinity', 'sea', 'Baltic Sea'],
            ),
          },
          // Nr. 73
          {
            id: 'parasiten',
            status: 'ready',
            slug: L('parasiten-und-wirte', 'parasites-and-hosts'),
            title: L('Parasiten und ihre Wirte', 'Parasites and their hosts'),
            summary: L(
              'Folge dem Bandwurm von Wirt zu Wirt und unterbrich den Kreislauf, setz eine Zecke an den Grashalm, vergleiche Mistel und Schuppenwurz, beobachte Kuckuckseier über viele Generationen und ordne Beziehungen. Mit Aufgaben.',
              'Follow the tapeworm from host to host and break the cycle, place a tick on a blade of grass, compare mistletoe and toothwort, watch cuckoo eggs over many generations and sort relationships. With tasks.',
            ),
            grades: [6, 10],
            keywords: L(
              ['Parasit', 'Parasitismus', 'Wirt', 'Endwirt', 'Zwischenwirt', 'Bandwurm', 'Rinderbandwurm', 'Finne', 'Zecke', 'Holzbock', 'Larve', 'Nymphe', 'Kopflaus', 'Läuse', 'Floh', 'Mistel', 'Schuppenwurz', 'Halbparasit', 'Vollparasit', 'Kuckuck', 'Brutparasitismus', 'Symbiose', 'Räuber', 'Beute', 'Hygiene', 'Angepasstheit', 'Koevolution'],
              ['parasite', 'parasitism', 'host', 'final host', 'intermediate host', 'tapeworm', 'beef tapeworm', 'bladder worm', 'tick', 'larva', 'nymph', 'head louse', 'lice', 'flea', 'mistletoe', 'toothwort', 'hemiparasite', 'cuckoo', 'brood parasitism', 'symbiosis', 'predator', 'prey', 'hygiene', 'adaptation', 'coevolution'],
            ),
          },
          // Nr. 23
          {
            id: 'oekologische-nische',
            status: 'ready',
            slug: L('oekologische-nische', 'ecological-niche'),
            title: L('Umweltfaktoren und ökologische Nische', 'Environmental factors and ecological niche'),
            summary: L(
              'Ziehe den Punkt auf der Toleranzkurve, teste eine Temperaturorgel, lass Arten um Nahrung und Platz konkurrieren und entdecke, warum eine ökologische Nische kein Ort ist. Mit Aufgaben.',
              'Drag the point on the tolerance curve, try a temperature gradient trough, let species compete for food and space and discover why an ecological niche is not a place. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Ökologie', 'Umweltfaktoren', 'abiotisch', 'biotisch', 'Toleranzkurve', 'Optimum', 'Pessimum', 'Vorzugsbereich', 'Temperaturorgel', 'Konkurrenz', 'Konkurrenzausschluss', 'Konkurrenzvermeidung', 'ökologische Nische', 'physiologische Potenz', 'ökologische Potenz', 'Lotka-Volterra', 'Pantoffeltierchen', 'Hohenheimer Versuch', 'Ökogramm', 'gleichwarm', 'wechselwarm'],
              ['ecology', 'environmental factors', 'abiotic', 'biotic', 'tolerance curve', 'optimum', 'pessimum', 'preferred range', 'temperature gradient trough', 'competition', 'competitive exclusion', 'competition avoidance', 'ecological niche', 'physiological potential', 'ecological potential', 'Lotka-Volterra', 'paramecium', 'water table experiment', 'ecogram', 'warm-blooded', 'cold-blooded'],
            ),
          },
          // Nr. 51
          {
            id: 'klimawandel-lebewesen',
            status: 'ready',
            slug: L('lebewesen-im-klimawandel', 'life-and-climate-change'),
            title: L('Lebewesen im Klimawandel', 'Living things in climate change'),
            summary: L(
              'Verschiebe Raupen und Küken im Frühling, lass Apfelbäume früher blühen, folge dem Schneehuhn auf den Berg, erwärme ein Korallenriff und zähle die Generationen des Borkenkäfers. Mit belegten Zahlen und Aufgaben.',
              'Shift caterpillars and chicks in spring, let apple trees bloom earlier, follow the ptarmigan up the mountain, warm a coral reef and count the generations of the bark beetle. With sourced figures and tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Klimawandel', 'Erwärmung', 'Phänologie', 'Apfelblüte', 'Spätfrost', 'Trauerschnäpper', 'Zugvögel', 'Raupen', 'Nahrungsnetz', 'zeitliche Entkopplung', 'Alpenschneehuhn', 'Höhenstufen', 'Verbreitungsgebiet', 'Korallenbleiche', 'Korallenriff', 'Gradwochen', 'Symbiose', 'Borkenkäfer', 'Buchdrucker', 'Fichte', 'Trockenheit', 'Waldsterben', 'Artensterben', 'Biodiversität'],
              ['climate change', 'warming', 'phenology', 'apple blossom', 'late frost', 'pied flycatcher', 'migratory birds', 'caterpillars', 'food web', 'phenological mismatch', 'rock ptarmigan', 'altitudinal zones', 'range shift', 'coral bleaching', 'coral reef', 'degree heating weeks', 'symbiosis', 'bark beetle', 'spruce', 'drought', 'forest dieback', 'extinction', 'biodiversity'],
            ),
          },
          // Nr. 59
          {
            id: 'stickstoffkreislauf',
            status: 'ready',
            slug: L('stickstoffkreislauf', 'nitrogen-cycle'),
            title: L('Stickstoffkreislauf', 'Nitrogen cycle'),
            summary: L(
              'Begleite ein Stickstoffatom durch Luft, Boden, Klee, Kuh und See, gib Bodenbakterien Luft oder Wasser, sage im Topfversuch voraus, welche Pflanzen klein bleiben, plane vier Jahre Acker ohne zu viel Nitrat und schätze den Anteil des Menschen. Mit Aufgaben.',
              'Follow a nitrogen atom through air, soil, clover, cow and lake, give soil bacteria air or water, predict which plants stay small in a pot experiment, plan four years of farming without too much nitrate and estimate the human share. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Stickstoffkreislauf', 'Stickstoff', 'Stoffkreislauf', 'Stickstoff-Fixierung', 'Nitrifikation', 'Denitrifikation', 'Ammonifikation', 'Ammonium', 'Nitrat', 'Nitrit', 'Lachgas', 'Knöllchenbakterien', 'Symbiose', 'Klee', 'Nitrosomonas', 'Nitrobacter', 'Bodenbakterien', 'Destruenten', 'Dünger', 'Gülle', 'Fruchtfolge', 'Zwischenfrucht', 'Auswaschung', 'Grundwasser', 'Algenblüte', 'Eutrophierung'],
              ['nitrogen cycle', 'nitrogen', 'nutrient cycle', 'nitrogen fixation', 'nitrification', 'denitrification', 'ammonification', 'ammonium', 'nitrate', 'nitrite', 'nitrous oxide', 'root nodule bacteria', 'symbiosis', 'clover', 'Nitrosomonas', 'Nitrobacter', 'soil bacteria', 'decomposers', 'fertiliser', 'slurry', 'crop rotation', 'cover crop', 'leaching', 'groundwater', 'algal bloom', 'eutrophication'],
            ),
          },
        ]),
        topic('populationen', L('Populationen', 'Populations'), [
          {
            id: 'raeuber-beute',
            status: 'ready',
            slug: L('raeuber-und-beute', 'predators-and-prey'),
            title: L('Räuber und Beute', 'Predators and prey'),
            summary: L(
              'Hasen und Füchse auf der Wiese: Zähle mit, probiere Hecken, Gift und knappe Nahrung aus und entdecke die Lotka-Volterra-Regeln. Mit Freilandversuch und Aufgaben.',
              'Hares and foxes on the meadow: count along, try hedges, poison and scarce food and discover the Lotka-Volterra rules. With a field experiment and tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Räuber', 'Beute', 'Räuber-Beute-Beziehung', 'Lotka-Volterra', 'Population', 'Populationsdynamik', 'Fuchs', 'Hase', 'Luchs', 'Schneeschuhhase', 'Nahrungskette', 'Nahrungsnetz', 'Ökosystem', 'Kapazität', 'Schädlingsbekämpfung', 'Ökologie'],
              ['predator', 'prey', 'predator-prey relationship', 'Lotka-Volterra', 'population', 'population dynamics', 'fox', 'hare', 'lynx', 'snowshoe hare', 'food chain', 'food web', 'ecosystem', 'carrying capacity', 'pest control', 'ecology'],
            ),
          },
          // Nr. 57
          {
            id: 'populationswachstum',
            status: 'ready',
            slug: L('populationen-wachsen', 'populations-grow'),
            title: L('Populationen wachsen', 'Populations grow'),
            summary: L(
              'Lass Wasserlinsen einen Teich bedecken, finde die Kapazität einer Kaninchenwiese, vergleiche Feldmaus und Elefant, fische 30 Jahre lang, ohne das Meer zu leeren, und folge den Rentieren auf eine Insel. Mit Aufgaben.',
              'Let duckweed cover a pond, find the capacity of a rabbit meadow, compare vole and elephant, fish for 30 years without emptying the sea and follow the reindeer to an island. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Population', 'Populationswachstum', 'exponentielles Wachstum', 'logistisches Wachstum', 'begrenztes Wachstum', 'Kapazität', 'Umweltkapazität', 'Geburtenrate', 'Sterberate', 'dichteabhängig', 'dichteunabhängig', 'r-Strategie', 'K-Strategie', 'Fortpflanzungsstrategie', 'Überlebenskurve', 'Populationsdynamik', 'Nachhaltigkeit', 'Fischerei', 'Überfischung', 'Kabeljau', 'Rentier', 'Wasserlinse', 'Kaninchen', 'Feldmaus', 'Elefant'],
              ['population', 'population growth', 'exponential growth', 'logistic growth', 'limited growth', 'carrying capacity', 'birth rate', 'death rate', 'density-dependent', 'density-independent', 'r strategy', 'K strategy', 'reproductive strategy', 'survivorship curve', 'population dynamics', 'sustainability', 'fishery', 'overfishing', 'cod', 'reindeer', 'duckweed', 'rabbit', 'vole', 'elephant'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'evolution',
      slug: L('evolution', 'evolution'),
      title: L('Evolution', 'Evolution'),
      description: L('Wie sich Lebewesen über Generationen verändern.', 'How living things change over generations.'),
      kmk: [],
      topics: [
        topic('evolutionsfaktoren', L('Evolutionsfaktoren', 'Evolutionary factors'), [
          // Nr. 13
          {
            id: 'selektion',
            status: 'ready',
            slug: L('natuerliche-selektion', 'natural-selection'),
            title: L('Natürliche Selektion', 'Natural selection'),
            summary: L(
              'Jage als Vogel helle und dunkle Falter und verfolge ihre Anteile über viele Generationen. Mit Antibiotikum, Formen der Selektion, Gendrift und Aufgaben.',
              'Hunt light and dark moths as a bird and follow their shares over many generations. With an antibiotic, forms of selection, genetic drift and tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Selektion', 'Evolution', 'natürliche Auslese', 'Birkenspanner', 'Industriemelanismus', 'Tarnung', 'Allelhäufigkeit', 'Hardy-Weinberg', 'Antibiotikaresistenz', 'Bakterien', 'Gendrift', 'Darwinfinken', 'Mutation', 'Population', 'Darwin', 'Fitness'],
              ['selection', 'evolution', 'natural selection', 'peppered moth', 'industrial melanism', 'camouflage', 'allele frequency', 'Hardy-Weinberg', 'antibiotic resistance', 'bacteria', 'genetic drift', "Darwin's finches", 'mutation', 'population', 'Darwin', 'fitness'],
            ),
          },
        ]),
        topic('arten', L('Arten und Verwandtschaft', 'Species and relationships'), [
          // Nr. 31
          {
            id: 'evolution-mensch',
            status: 'ready',
            slug: L('evolution-des-menschen', 'human-evolution'),
            title: L('Evolution des Menschen', 'Human evolution'),
            summary: L(
              'Reise durch sieben Millionen Jahre: Welche Arten lebten nebeneinander? Vergleiche Schädel, Becken und Füße, folge Homo sapiens um die Welt und vergleiche DNA. Mit Aufgaben.',
              'Travel through seven million years: which species lived side by side? Compare skulls, pelvises and feet, follow Homo sapiens around the world and compare DNA. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Evolution des Menschen', 'Menschwerdung', 'Hominisation', 'Homininen', 'Australopithecus', 'Lucy', 'Homo erectus', 'Neandertaler', 'Homo sapiens', 'Schädel', 'Gehirnvolumen', 'aufrechter Gang', 'Fossilien', 'Schimpanse', 'Ausbreitung', 'Out of Africa', 'Beringia', 'DNA-Vergleich', 'kulturelle Evolution', 'Steinwerkzeug'],
              ['human evolution', 'hominins', 'Australopithecus', 'Lucy', 'Homo erectus', 'Neanderthal', 'Homo sapiens', 'skull', 'brain volume', 'bipedalism', 'walking upright', 'fossils', 'chimpanzee', 'dispersal', 'out of Africa', 'Beringia', 'DNA comparison', 'cultural evolution', 'stone tools'],
            ),
          },
          // Nr. 62
          {
            id: 'fossilien',
            status: 'ready',
            slug: L('fossilien', 'fossils'),
            title: L('Fossilien und Belege der Evolution', 'Fossils and evidence for evolution'),
            summary: L(
              'Lass ein Fossil entstehen, vergleiche Gesteinsschichten, grenze ihr Alter ein und untersuche Übergangsformen und Rudimente. Mit Aufgaben.',
              'Let a fossil form, compare rock layers, narrow down their age and examine transitional forms and vestigial structures. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Fossil', 'Fossilien', 'Versteinerung', 'Abdruck', 'Steinkern', 'Einschluss', 'Bernstein', 'Leitfossil', 'Stratigraphie', 'Gesteinsschichten', 'Erdzeitalter', 'Übergangsform', 'Brückentier', 'Mosaikform', 'Tiktaalik', 'Archaeopteryx', 'Rudiment', 'Quastenflosser', 'Belege der Evolution', 'Evolution'],
              ['fossil', 'fossils', 'petrification', 'imprint', 'internal mould', 'inclusion', 'amber', 'index fossil', 'stratigraphy', 'rock layers', 'geological time', 'transitional form', 'missing link', 'mosaic form', 'Tiktaalik', 'Archaeopteryx', 'vestigial structure', 'coelacanth', 'evidence for evolution', 'evolution'],
            ),
          },
          // Nr. 26
          {
            id: 'artbildung',
            status: 'ready',
            slug: L('artbildung', 'speciation'),
            title: L('Artbildung', 'Speciation'),
            summary: L(
              'Prüfe, was eine Art ist, trenne Käfer durch eine Schlucht, ordne Schranken zu und verfolge Finken, Weizen und Krähen. Mit Aufgaben.',
              'Test what a species is, separate beetles with a gorge, match barriers and follow finches, wheat and crows. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Artbildung', 'Art', 'Artbegriff', 'Evolution', 'allopatrisch', 'sympatrisch', 'Isolation', 'Isolationsmechanismen', 'Gendrift', 'Gründereffekt', 'Darwinfinken', 'adaptive Radiation', 'Polyploidie', 'Weizen', 'Maultier', 'Hybride', 'Rabenkrähe', 'Nebelkrähe', 'Genfluss'],
              ['speciation', 'species', 'species concept', 'evolution', 'allopatric', 'sympatric', 'isolation', 'reproductive barriers', 'genetic drift', 'founder effect', "Darwin's finches", 'adaptive radiation', 'polyploidy', 'wheat', 'mule', 'hybrid', 'carrion crow', 'hooded crow', 'gene flow'],
            ),
          },
          // Nr. 27
          {
            id: 'verwandtschaft',
            status: 'ready',
            slug: L('stammbaeume-und-verwandtschaft', 'phylogenetic-trees'),
            title: L('Stammbäume und Verwandtschaft', 'Family trees and relationships'),
            summary: L(
              'Lies Stammbäume, zähle Unterschiede in der DNA, baue daraus selbst einen Baum, unterscheide homologe und analoge Merkmale und nutze die molekulare Uhr. Mit Aufgaben.',
              'Read phylogenetic trees, count differences in DNA, build a tree from them, tell homologous from analogous traits and use the molecular clock. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Stammbaum', 'Phylogenie', 'Verwandtschaft', 'letzter gemeinsamer Vorfahr', 'Schwestergruppe', 'DNA-Vergleich', 'UPGMA', 'Homologie', 'Analogie', 'Konvergenz', 'Homologiekriterien', 'monophyletisch', 'abgeleitete Merkmale', 'molekulare Uhr', 'Wirbeltiere', 'Vordergliedmaßen', 'Evolution'],
              ['phylogenetic tree', 'phylogeny', 'relationship', 'last common ancestor', 'sister group', 'DNA comparison', 'UPGMA', 'homology', 'analogy', 'convergence', 'criteria of homology', 'monophyletic', 'derived traits', 'molecular clock', 'vertebrates', 'forelimbs', 'evolution'],
            ),
          },
          // Nr. 63
          {
            id: 'entstehung-leben',
            status: 'ready',
            slug: L('entstehung-des-lebens', 'origin-of-life'),
            title: L('Entstehung des Lebens', 'Origin of life'),
            summary: L(
              'Wiederhole den Miller-Urey-Versuch, lege Schritte zur ersten Zelle, prüfe die Endosymbiontentheorie und ordne große Ereignisse in die Erdgeschichte ein. Gesichertes und Vermutetes bleiben getrennt. Mit Aufgaben.',
              'Repeat the Miller–Urey experiment, order steps towards the first cell, test the endosymbiotic theory and place great events in Earth’s history. Established facts and hypotheses stay apart. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Entstehung des Lebens', 'Miller-Urey', 'Uratmosphäre', 'Ursuppe', 'chemische Evolution', 'Aminosäuren', 'erste Zelle', 'Protozelle', 'RNA-Welt', 'Schwarzer Raucher', 'Meteorit', 'Endosymbiontentheorie', 'Endosymbiose', 'Mitochondrien', 'Chloroplasten', 'Stromatolithen', 'Erdzeitalter', 'Zeitachse'],
              ['origin of life', 'Miller–Urey', 'early atmosphere', 'primordial soup', 'chemical evolution', 'amino acids', 'first cell', 'protocell', 'RNA world', 'black smoker', 'meteorite', 'endosymbiotic theory', 'endosymbiosis', 'mitochondria', 'chloroplasts', 'stromatolites', 'geological time', 'timeline'],
            ),
          },
        ]),
      ],
    }),
  ],
};
