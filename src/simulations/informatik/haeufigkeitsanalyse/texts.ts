/**
 * Selbst geschriebene Texte zum Auszählen und Knacken. Keine fremden Texte.
 * Umlaute und ß werden erst beim Vorbereiten ersetzt (Ä → AE, ß → SS).
 */

/** Lange Beispieltexte je Sprache (je mindestens 150 Buchstaben), gleich viele. */
export const SAMPLE_TEXTS: Record<'de' | 'en', readonly string[]> = {
  de: [
    'Am frühen Morgen stehen die Kinder vor der Bäckerei und warten auf frische Brötchen. Der Bäcker öffnet die Tür, und der Duft zieht über die ganze Straße bis zum Marktplatz. Wer zuerst kommt, bekommt das größte Stück Kuchen.',
    'Im alten Leuchtturm wohnte einmal ein Wärter, der jede Nacht die Lampe entzündete. Die Schiffer sahen das Licht schon von weitem und fanden sicher in den Hafen. Heute steuert eine Maschine das Feuer, doch die Treppe ist noch dieselbe.',
    'Unsere Klasse plant eine Reise an die Nordsee. Wir wollen Muscheln sammeln, im Watt wandern und abends am Strand Geschichten erzählen. Jeder soll eine warme Jacke einpacken, denn der Wind kann dort sehr kalt werden.',
    'Die Bibliothek der Schule hat eine neue Ecke mit bequemen Sesseln bekommen. Hier darf man in der Pause lesen, leise reden oder einfach aus dem Fenster schauen. Am liebsten sitzen die Jüngeren neben dem großen Bücherregal.',
    'Ein Detektiv muss genau hinsehen. Kleine Spuren verraten oft mehr als große Worte: ein verschobener Stuhl, ein Krümel auf dem Teppich oder ein Zettel im Mantel. Wer geduldig sammelt, findet am Ende die Wahrheit.',
    'Der Garten hinter unserem Haus ist im Sommer voller Leben. Bienen summen um die Blüten, eine Amsel zieht Würmer aus der Erde und der Igel wartet, bis es dunkel wird. Abends gießen wir die Beete mit Regenwasser aus der Tonne.',
  ],
  en: [
    'Early in the morning the children wait outside the bakery for warm bread. When the baker opens the door, the smell drifts across the whole street as far as the market square. Whoever arrives first gets the biggest piece of cake.',
    'A keeper once lived in the old lighthouse and lit the lamp every night. Sailors could see the light from far away and found their way safely into the harbour. Today a machine controls the beacon, but the staircase is still the same.',
    'Our class is planning a trip to the seaside. We want to collect shells, walk across the mud flats and tell stories on the beach in the evening. Everyone should pack a warm jacket because the wind there can be very cold.',
    'The school library has a new corner with comfortable chairs. Here you may read during the break, talk quietly or simply look out of the window. The younger pupils like to sit next to the large bookshelf.',
    'A detective has to look closely. Small traces often tell more than big words: a chair that has been moved, a crumb on the carpet or a note in the pocket of a coat. Those who collect them patiently find the truth in the end.',
    'The garden behind our house is full of life in summer. Bees hum around the flowers, a blackbird pulls worms out of the soil and the hedgehog waits until it gets dark. In the evening we water the beds with rain from the barrel.',
  ],
};

/** Deutscher Text ganz ohne E (auch ohne Umlaute, denn Ä wird zu AE). */
export const NO_E_TEXT = [
  'Toni und Anna sind am Strand. Das Nass ist klar und kalt, doch Toni will sofort hinaus.',
  'Anna sitzt im Sand und schaut auf ihr Floss, das bunt und schmal im Schilf schwimmt.',
  'Nach und nach kommt auch Opa dazu, mit Brot, Obst und Saft im Korb.',
  'Alma, Ina und Otto sind auch schon da. Das ist ja ganz toll, ruft Anna.',
  'Am Abhang singt ganz laut ihr Spatz, bis Toni kurz staunt.',
  'Nun baut das Trio aus Sand und Schlamm Burg und Turm mit Tor und Wall.',
  'Vom Turm aus ruft Mama: Kommt, bald ist Schluss! Toni ist traurig, doch Anna lacht.',
  'Toni schnappt sich Tuch und Ball, Anna nimmt ihr Floss auf und mit nach Haus.',
  'Zum Schluss ist auch Toni satt und froh, nur voll Sand bis zum Hals.',
].join(' ');

/** Text mit vielen seltenen Buchstaben (Z, J, P): So etwas verschiebt jede Statistik. */
export const ODD_TEXT = [
  'Jazz, Pizza und Zirkus: Zazie tanzt zur Musik, Zorro jongliert mit Pizzastücken.',
  'Die Katze springt zuckend auf den Zaun, und der Puma faucht im Zelt.',
  'Jeden Dienstag um zwölf proben zwanzig Zauberer ihre Zaubertricks im Zelt am Platz.',
  'Jonas jubelt, Jutta juchzt, und ein Papagei plappert pausenlos von Pizza mit Paprika.',
  'Zwischen zwei Zügen zappelt ein Zebra, das Zimtzucker und Zwetschgen verspeist.',
].join(' ');
