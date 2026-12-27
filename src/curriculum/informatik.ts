import { L, area, planned, topic } from './helpers';
import type { Subject } from './types';

/**
 * Informatik: im Aufbau, nur per Link erreichbar (hidden), mit noindex.
 * Plan: docs/INFORMATIK-PLAN.md (85 Simulationen in sechs Wellen).
 * Rahmen mit allen geplanten Simulationen (Stand 20.12.2026). Wer eine Simulation fertig baut,
 * ersetzt nur ihren `planned(...)`-Eintrag durch den vollständigen Eintrag (status 'ready', slug,
 * summary, keywords); Bereiche und Themen bleiben, damit parallel nichts kollidiert.
 */
export const informatik: Subject = {
  id: 'informatik',
  slug: L('informatik', 'computer-science'),
  title: L('Informatik', 'Computer science'),
  description: L(
    'Daten, Algorithmen, Rechner und Netze: Informatik zum Ausprobieren, Schritt für Schritt.',
    'Data, algorithms, computers and networks: computer science to try out, step by step.',
  ),
  status: 'active',
  hidden: true,
  areas: [
    area({
      id: 'daten-und-codierung',
      slug: L('daten-und-codierung', 'data-and-encoding'),
      title: L('Daten und Codierung', 'Data and encoding'),
      description: L(
        'Information, Zahlensysteme, Zeichen, Bilder, Kompression und Fehlererkennung.',
        'Information, number systems, characters, images, compression and error detection.',
      ),
      kmk: [],
      topics: [
        topic('binaerzahlen', L('Binärzahlen und Stellenwertsysteme', 'Binary numbers and place-value systems'), [
          // Nr. 1 in docs/INFORMATIK-PLAN.md
          {
            id: 'binaerzahlen',
            status: 'ready',
            slug: L('binaerzahlen', 'binary-numbers'),
            title: L('Binärzahlen und Stellenwertsysteme', 'Binary numbers and place-value systems'),
            summary: L(
              'Acht Bit-Lampen mit Stellenwerten an- und ausschalten, Dezimal-, Binär- und Hexadezimalzahlen Schritt für Schritt umrechnen (Restverfahren, Horner-Schema), Nibbles und Basen von 2 bis 16 vergleichen. Mit Aufgaben.',
              'Switch eight bit lamps with their place values on and off, convert decimal, binary and hexadecimal numbers step by step (repeated division, Horner’s method), compare nibbles and bases from 2 to 16. With tasks.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Binärzahl', 'Dualzahl', 'Dualsystem', 'Bit', 'Byte', 'Stellenwertsystem', 'Hexadezimalzahl', 'Hexadezimalsystem', 'Oktalzahl', 'Restverfahren', 'Horner-Schema', 'Nibble', 'Zahlensystem umrechnen', 'Basis'],
              ['binary number', 'binary system', 'bit', 'byte', 'place-value system', 'positional notation', 'hexadecimal', 'octal', 'repeated division', 'Horner’s method', 'nibble', 'base conversion', 'radix'],
            ),
          },
        ]),
        topic('rastergrafik', L('Bilder und Farben', 'Images and colours'), [
          // Nr. 4 in docs/INFORMATIK-PLAN.md
          {
            id: 'pixelgrafik',
            status: 'ready',
            slug: L('pixel-aufloesung-farben', 'pixels-resolution-colours'),
            title: L('Pixel, Auflösung und Farben', 'Pixels, resolution and colours'),
            summary: L(
              'Bilder aus Pixeln: Schwarz-Weiß-Bilder malen und als Bitfolge lesen, Graustufen mit 1 bis 8 Bit vergleichen, Farben aus Rot, Grün und Blau mischen und als Hexcode schreiben, Auflösung und Farbtiefe eines Bildes ändern und den Speicherbedarf berechnen. Mit Aufgaben.',
              'Pictures made of pixels: draw black-and-white pictures and read them as bit sequences, compare grey levels with 1 to 8 bits, mix colours from red, green and blue and write them as hex codes, change the resolution and colour depth of a picture and calculate its storage size. With tasks.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Pixel', 'Rastergrafik', 'Pixelgrafik', 'Bild', 'Bitfolge', 'Codierung', 'Graustufen', 'Farbtiefe', 'RGB', 'Farbmischung', 'additiv', 'Hexadezimal', 'Hexcode', 'Farbcode', 'Auflösung', 'Megapixel', 'Speicherbedarf', 'Dateigröße', 'PBM', 'PGM'],
              ['pixel', 'raster graphics', 'bitmap', 'image', 'bit sequence', 'encoding', 'greyscale', 'colour depth', 'RGB', 'colour mixing', 'additive', 'hexadecimal', 'hex code', 'colour code', 'resolution', 'megapixel', 'storage size', 'file size', 'PBM', 'PGM'],
            ),
          },
          // Nr. 47 in docs/INFORMATIK-PLAN.md
          {
            id: 'vektorgrafik',
            status: 'ready',
            slug: L('vektorgrafik-und-rastergrafik', 'vector-and-raster-graphics'),
            title: L('Vektor- und Rastergrafik', 'Vector and raster graphics'),
            summary: L(
              'Zeichne mit Kreisen, Rechtecken, Dreiecken und Linien und ändere ihre Attributwerte. Vergrößere dieselbe Zeichnung als Vektor- und als Pixelbild, beobachte, wie aus einer Figur Pixel werden und was Kantenglättung bewirkt, und vergleiche die Dateigrößen. Mit Aufgaben auf zwei Niveaus.',
              'Draw with circles, rectangles, triangles and lines and change their attribute values. Magnify the same drawing as a vector and as a pixel picture, watch how a figure turns into pixels and what anti-aliasing does, and compare the file sizes. With tasks on two levels.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Vektorgrafik', 'Rastergrafik', 'Pixelgrafik', 'Objekt', 'Attribut', 'Attributwert', 'Klasse', 'SVG', 'Kreis', 'Rechteck', 'Zoom', 'Vergrößern', 'Rasterisierung', 'Kantenglättung', 'Antialiasing', 'Speicherbedarf', 'Dateigröße', 'Logo', 'Zeichenprogramm'],
              ['vector graphics', 'raster graphics', 'bitmap', 'object', 'attribute', 'attribute value', 'class', 'SVG', 'circle', 'rectangle', 'zoom', 'magnify', 'rasterisation', 'anti-aliasing', 'storage size', 'file size', 'logo', 'drawing program'],
            ),
          },
        ]),
        topic('zeichencodierung', L('Zeichencodierung', 'Character encoding'), [
          // Nr. 41 in docs/INFORMATIK-PLAN.md
          {
            id: 'zeichencodierung',
            status: 'ready',
            slug: L('zeichencodierung', 'character-encoding'),
            title: L('Texte als Bits: ASCII und Unicode', 'Text as bits: ASCII and Unicode'),
            summary: L(
              'Tippe einen Text, sieh seine Codes und Bits und schalte sie um. Finde heraus, wie viele Byte ein Umlaut oder ein Emoji braucht und wie Zeichensalat entsteht. Übersetze Wörter selbst in Bits und zurück.',
              'Type a text, see its codes and bits and toggle them. Find out how many bytes an umlaut or an emoji needs and how text gets garbled. Translate words into bits and back yourself.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Zeichencodierung', 'Zeichenkodierung', 'ASCII', 'Unicode', 'UTF-8', 'UTF-16', 'Latin-1', 'Codepunkt', 'Bit', 'Byte', 'Binärcode', 'Umlaut', 'Emoji', 'Zeichensalat', 'Codieren', 'Decodieren', 'ASCII-Tabelle'],
              ['character encoding', 'ASCII', 'Unicode', 'UTF-8', 'UTF-16', 'Latin-1', 'code point', 'bit', 'byte', 'binary code', 'umlaut', 'emoji', 'mojibake', 'garbled text', 'encoding', 'decoding', 'ASCII table'],
            ),
          },
        ]),
        topic('datenmengen', L('Datenmengen', 'Amounts of data'), [
          // Nr. 42 in docs/INFORMATIK-PLAN.md
          {
            id: 'datenmengen',
            status: 'ready',
            slug: L('datenmengen', 'amounts-of-data'),
            title: L('Bit, Byte und Datenmengen', 'Bits, bytes and amounts of data'),
            summary: L(
              'Berechne, wie viel Speicher Text, Bild, Ton und Video brauchen. Rechne zwischen kB, MB und GB um, ordne Dateien nach ihrer Größe und schätze, wie lange eine Übertragung dauert. Fülle einen Speicher, bis nichts mehr passt.',
              'Work out how much storage text, pictures, sound and video need. Convert between kB, MB and GB, put files in order of size and estimate how long a transfer takes. Fill a storage device until nothing more fits.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Datenmenge', 'Speicherbedarf', 'Bit', 'Byte', 'Kilobyte', 'Megabyte', 'Gigabyte', 'Terabyte', 'KiB', 'MiB', 'GiB', 'Kibibyte', 'Bitrate', 'Mbit/s', 'Übertragungsdauer', 'Download', 'Speicherplatz', 'Dateigröße', 'Komprimierung', 'Einheiten umrechnen'],
              ['amount of data', 'storage', 'bit', 'byte', 'kilobyte', 'megabyte', 'gigabyte', 'terabyte', 'KiB', 'MiB', 'GiB', 'kibibyte', 'bit rate', 'Mbit/s', 'transfer time', 'download', 'file size', 'compression', 'converting units'],
            ),
          },
        ]),
        topic('codes-pruefziffern', L('Strichcode, QR-Code und Prüfziffern', 'Barcodes, QR codes and check digits'), [
          // Nr. 43 in docs/INFORMATIK-PLAN.md
          {
            id: 'pruefziffern',
            status: 'ready',
            slug: L('pruefziffern', 'check-digits'),
            title: L('Strichcode, QR-Code und Prüfziffern', 'Barcodes, QR codes and check digits'),
            summary: L(
              'Berechne die letzte Ziffer unter einem Strichcode und finde heraus, welche Tippfehler sie bemerkt und welche nicht. Lies Ziffern aus den Strichen und setze Flecken auf einen QR-Code, bis er nicht mehr lesbar ist.',
              'Work out the last digit under a barcode and find out which typing errors it notices and which it does not. Read digits from the bars and put stains on a QR code until it can no longer be read.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Prüfziffer', 'Strichcode', 'Barcode', 'EAN', 'EAN-13', 'GTIN', 'ISBN', 'ISBN-10', 'ISBN-13', 'QR-Code', 'Zahlendreher', 'Tippfehler', 'Fehlererkennung', 'Fehlerkorrektur', 'Prüfsumme', 'Modulo', 'Kasse', 'Scanner'],
              ['check digit', 'barcode', 'EAN', 'EAN-13', 'GTIN', 'ISBN', 'ISBN-10', 'ISBN-13', 'QR code', 'transposition', 'typing error', 'error detection', 'error correction', 'checksum', 'modulo', 'till', 'scanner'],
            ),
          },
        ]),
        topic('kompression', L('Kompression', 'Compression'), [
          {
            id: 'lauflaengencodierung',
            status: 'ready',
            slug: L('kompression-mit-lauflaengen', 'run-length-encoding'),
            title: L('Kompression mit Lauflängen', 'Compression with run-length encoding'),
            summary: L(
              'Male ein kleines Bild und packe es Lauf für Lauf. Finde heraus, welche Bilder dabei schrumpfen und welche sogar wachsen, und verringere die Farben eines Fotos, bis sich das Packen lohnt.',
              'Paint a small picture and pack it run by run. Find out which pictures shrink and which even grow, and reduce the colours of a photo until packing pays off.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Lauflängencodierung', 'Lauflängenkodierung', 'Kompression', 'Komprimierung', 'Datenkompression', 'Kompressionsrate', 'verlustfrei', 'verlustbehaftet', 'packen', 'entpacken', 'Farbtiefe', 'Pixel', 'Fax', 'RLE'],
              ['run-length encoding', 'compression', 'data compression', 'compression ratio', 'lossless', 'lossy', 'pack', 'unpack', 'colour depth', 'pixel', 'fax', 'RLE'],
            ),
          },
          // Nr. 46 in docs/INFORMATIK-PLAN.md
          {
            id: 'huffman',
            status: 'ready',
            slug: L('huffman-codierung', 'huffman-coding'),
            title: L('Huffman-Codierung', 'Huffman coding'),
            summary: L(
              'Zähle die Zeichen eines Textes und baue daraus Schritt für Schritt einen Codebaum. Lies die Bits ohne Trennzeichen zurück, vergleiche mit einer festen Codelänge und sieh bei LZW zu, wie ein Wörterbuch mitwächst.',
              'Count the characters of a text and build a code tree from them step by step. Read the bits back without separators, compare with a fixed code length and watch a dictionary grow with LZW.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Huffman', 'Huffman-Baum', 'Codebaum', 'präfixfrei', 'Präfixcode', 'Fano-Bedingung', 'variable Codelänge', 'mittlere Codelänge', 'Entropie', 'Kompression', 'verlustfrei', 'LZW', 'Wörterbuch', 'Greedy'],
              ['Huffman', 'Huffman tree', 'code tree', 'prefix-free', 'prefix code', 'variable-length code', 'average code length', 'entropy', 'compression', 'lossless', 'LZW', 'dictionary', 'greedy'],
            ),
          },
        ]),
        topic('dateisystem', L('Dateien und Ordner', 'Files and folders'), [
          // Nr. 49 in docs/INFORMATIK-PLAN.md
          {
            id: 'dateisystem',
            status: 'ready',
            slug: L('ordner-pfade-baeume', 'folders-paths-trees'),
            title: L('Ordner, Pfade und Bäume', 'Folders, paths and trees'),
            summary: L(
              'Öffne Ordner und finde Dateien im Ordnerbaum. Lies absolute und relative Pfade ab, gehe einen Weg mit .. selbst, verschiebe oder kopiere Ordner und prüfe, ob ein Verweis danach noch stimmt. Erkenne Dateitypen an der Endung und übe mit Aufgaben auf zwei Niveaus.',
              'Open folders and find files in the folder tree. Read absolute and relative paths, walk a path with .. yourself, move or copy folders and check whether a link still works afterwards. Recognise file types by their ending and practise with tasks on two levels.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Ordner', 'Datei', 'Verzeichnis', 'Dateisystem', 'Ordnerbaum', 'Pfad', 'absoluter Pfad', 'relativer Pfad', 'Wurzel', 'Dateiendung', 'Dateityp', 'verschieben', 'kopieren', 'Verweis', 'Baum', 'Hierarchie', 'Dateiverwaltung'],
              ['folder', 'file', 'directory', 'file system', 'folder tree', 'path', 'absolute path', 'relative path', 'root', 'file extension', 'file type', 'move', 'copy', 'link', 'tree', 'hierarchy', 'file management'],
            ),
          },
        ]),
        topic('hypertext-html', L('Hypertext und HTML', 'Hypertext and HTML'), [
          // Nr. 53 in docs/INFORMATIK-PLAN.md
          {
            id: 'html-css',
            status: 'ready',
            slug: L('webseiten-html-css', 'web-pages-html-css'),
            title: L('Webseiten: Inhalt, Struktur und Gestaltung', 'Web pages: content, structure and design'),
            summary: L(
              'Tippe HTML-Tags an und beobachte, was der Browser daraus macht. Untersuche den Elementbaum, tausche die Gestaltung mit CSS aus, folge Links von Ordner zu Ordner und schreibe eigene kleine Seiten. Mit eingebauten Fehlern und Aufgaben auf zwei Niveaus.',
              'Tap HTML tags and see what the browser makes of them. Explore the element tree, swap the design with CSS, follow links from folder to folder and write small pages of your own. With built-in mistakes and tasks on two levels.',
            ),
            grades: [6, 13],
            keywords: L(
              ['HTML', 'CSS', 'Webseite', 'Website', 'Tag', 'Element', 'Attribut', 'Elementbaum', 'Hypertext', 'Link', 'relativer Pfad', 'Klasse', 'Vererbung', 'Browser', 'Struktur', 'Gestaltung'],
              ['HTML', 'CSS', 'web page', 'website', 'tag', 'element', 'attribute', 'element tree', 'hypertext', 'link', 'relative path', 'class', 'inheritance', 'browser', 'structure', 'design'],
            ),
          },
        ]),
        topic('binaer-rechnen', L('Rechnen mit Binärzahlen', 'Arithmetic with binary numbers'), [
          // Nr. 40 in docs/INFORMATIK-PLAN.md
          {
            id: 'binaer-rechnen',
            status: 'ready',
            slug: L('binaerzahlen-rechnen', 'binary-arithmetic'),
            title: L('Rechnen mit Binärzahlen', 'Calculating with binary numbers'),
            summary: L(
              'Schriftlich addieren mit Übertrag, Überlauf bei fester Bitbreite am Zahlenkreis, negative Zahlen im Zweierkomplement, Schieben als Verdoppeln und Halbieren und schriftlich multiplizieren. Mit Aufgaben.',
              'Add on paper with carries, see overflow with a fixed bit width on the number circle, negative numbers in two’s complement, shifting as doubling and halving, and written multiplication. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Binäraddition', 'schriftliches Addieren', 'Übertrag', 'Überlauf', 'Carry', 'Overflow', 'Zweierkomplement', 'negative Binärzahlen', 'Subtraktion', 'Shift', 'Schiebeoperation', 'Verdoppeln', 'Halbieren', 'Binärmultiplikation', 'Bitbreite', 'Hexadezimal'],
              ['binary addition', 'written addition', 'carry', 'overflow', 'two’s complement', 'negative binary numbers', 'subtraction', 'shift', 'doubling', 'halving', 'binary multiplication', 'bit width', 'hexadecimal'],
            ),
          },
        ]),
        topic('fehlererkennung', L('Fehlererkennung', 'Error detection'), [
          // Nr. 44 in docs/INFORMATIK-PLAN.md
          {
            id: 'paritaet-hamming',
            status: 'ready',
            slug: L('fehler-erkennen-und-korrigieren', 'detecting-and-correcting-errors'),
            title: L('Fehler erkennen und korrigieren', 'Detecting and correcting errors'),
            summary: L(
              'Kippe Bits auf dem Weg zum Empfänger und finde heraus, ob er es bemerkt. Suche mit Prüfzeilen und Prüfspalten das falsche Bit in einem Bild und lass den Hamming-Code die Fehlerstelle ausrechnen.',
              'Flip bits on their way to the receiver and find out whether it notices. Use check rows and check columns to find the wrong bit in a picture and let the Hamming code work out where the error is.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Paritätsbit', 'Parität', 'Kreuzparität', 'Blockparität', 'Prüfbit', 'Prüfsumme', 'Hamming-Code', 'Hamming-Abstand', 'Fehlererkennung', 'Fehlerkorrektur', 'Übertragungsfehler', 'Redundanz', 'Bitfehler', 'Kanal', 'Rauschen'],
              ['parity bit', 'parity', 'two-dimensional parity', 'check bit', 'checksum', 'Hamming code', 'Hamming distance', 'error detection', 'error correction', 'transmission error', 'redundancy', 'bit error', 'channel', 'noise'],
            ),
          },
        ]),
        topic('digitalisierung', L('Analog und digital', 'Analogue and digital'), [
          // Nr. 48 in docs/INFORMATIK-PLAN.md
          {
            id: 'abtasten',
            status: 'ready',
            slug: L('analog-und-digital', 'analog-and-digital'),
            title: L('Analog und digital: Abtasten und Quantisieren', 'Analogue and digital: sampling and quantising'),
            summary: L(
              'Ordne Dinge aus dem Alltag nach analog und digital. Taste einen Ton, einen Klang, eine Temperaturkurve oder einen Herzschlag ab, wähle Abtastrate und Bittiefe und beobachte Treppenkurve, Rundungsfehler und falsche Töne. Berechne die Größe einer Aufnahme und übe mit Aufgaben auf zwei Niveaus.',
              'Sort everyday things into analogue and digital. Sample a tone, a sound, a temperature curve or a heartbeat, choose sampling rate and bit depth and watch the staircase, rounding errors and wrong tones. Calculate the size of a recording and practise with tasks on two levels.',
            ),
            grades: [7, 12],
            keywords: L(
              ['analog', 'digital', 'Digitalisierung', 'Abtasten', 'Abtastrate', 'Sampling', 'Quantisieren', 'Bittiefe', 'Messwert', 'Stufe', 'Rundungsfehler', 'Aliasing', 'Abtasttheorem', 'Audio', 'Ton', 'CD', 'Sensor', 'Analog-Digital-Wandler', 'Dateigröße'],
              ['analogue', 'analog', 'digital', 'digitisation', 'sampling', 'sampling rate', 'quantising', 'bit depth', 'sample', 'level', 'rounding error', 'aliasing', 'sampling theorem', 'audio', 'tone', 'CD', 'sensor', 'analogue-to-digital converter', 'file size'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'algorithmen-programmierung',
      slug: L('algorithmen-programmierung', 'algorithms-programming'),
      title: L('Algorithmen und Programmierung', 'Algorithms and programming'),
      description: L(
        'Algorithmen entwerfen, darstellen und in Programme umsetzen.',
        'Designing and representing algorithms and turning them into programs.',
      ),
      kmk: [],
      topics: [
        topic('kontrollstrukturen', L('Algorithmen und Kontrollstrukturen', 'Algorithms and control structures'), [
          // Nr. 2 in docs/INFORMATIK-PLAN.md
          {
            id: 'roboter-programmieren',
            status: 'ready',
            slug: L('roboter-programmieren', 'robot-programming'),
            title: L('Programmieren mit Blöcken: Roboter in der Miniwelt', 'Programming with blocks: robot in a mini world'),
            summary: L(
              'Einen Roboter mit Blöcken oder als Python-Text programmieren: Sequenz, Wiederholung, Bedingung, Variablen und eigene Befehle in zwölf Levels, jedes Programm in mehreren Testwelten prüfen, Schritt für Schritt mit Variablen und Aufrufstapel verfolgen, eigene Welten bauen. Mit Aufgaben.',
              'Program a robot with blocks or as Python text: sequence, repetition, conditions, variables and own commands in twelve levels, test every program in several worlds, follow it step by step with variables and call stack, build your own worlds. With tasks.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Programmieren', 'Blockprogrammierung', 'Roboter', 'Algorithmus', 'Sequenz', 'Wiederholung', 'Schleife', 'Verzweigung', 'Bedingung', 'Variable', 'Zähler', 'Funktion', 'Parameter', 'Python', 'Kontrollstrukturen', 'Endlosschleife', 'Fehlersuche'],
              ['programming', 'block-based programming', 'robot', 'algorithm', 'sequence', 'repetition', 'loop', 'branch', 'condition', 'variable', 'counter', 'function', 'parameter', 'Python', 'control structures', 'infinite loop', 'debugging'],
            ),
          },
        ]),
        topic('darstellung-algorithmen', L('Darstellung von Algorithmen', 'Representing algorithms'), [
          // Nr. 27 in docs/INFORMATIK-PLAN.md
          {
            id: 'struktogramm',
            status: 'ready',
            slug: L('struktogramm', 'structure-diagram'),
            title: L('Struktogramm, Programmablaufplan und Pseudocode', 'Structure diagram, flowchart and pseudocode'),
            summary: L(
              'Denselben Algorithmus als Pseudocode, Struktogramm und Programmablaufplan vergleichen: Ein Tipp hebt die Stelle überall hervor. Acht Algorithmen mit eigenen Eingaben Schritt für Schritt ausführen und die Belegungstabelle verfolgen. Struktogramme aus Bausteinen bauen und testen. Mit Aufgaben auf zwei Niveaus.',
              'Compare the same algorithm as pseudocode, structure diagram and flowchart: one tap highlights the place everywhere. Run eight algorithms step by step with your own inputs and follow the trace table. Build structure diagrams from blocks and test them. With tasks on two levels.',
            ),
            grades: [6, 13],
            keywords: L(
              ['Struktogramm', 'Nassi-Shneiderman-Diagramm', 'Programmablaufplan', 'PAP', 'Flussdiagramm', 'Pseudocode', 'Algorithmus', 'Sequenz', 'Verzweigung', 'Schleife', 'Kontrollstrukturen', 'Belegungstabelle', 'Tracetabelle', 'Schreibtischtest', 'Euclidean Algorithm', 'euklidischer Algorithmus', 'Collatz'],
              ['structure diagram', 'structogram', 'Nassi-Shneiderman diagram', 'flowchart', 'flow chart', 'pseudocode', 'algorithm', 'sequence', 'branch', 'selection', 'loop', 'control structures', 'trace table', 'desk check', 'Euclidean algorithm', 'Collatz'],
            ),
          },
        ]),
        topic('objektorientierung', L('Objektorientierung', 'Object orientation'), [
          // Nr. 28 in docs/INFORMATIK-PLAN.md
          {
            id: 'objekte-klassen',
            status: 'ready',
            slug: L('objekte-klassen', 'objects-classes'),
            title: L('Objekte und Klassen', 'Objects and classes'),
            summary: L(
              'Ein Bild aus Figuren zeigt Objekte mit Attributen; Methodenaufrufe ändern ihre Werte. Aus einer Klasse als Bauplan mehrere Objekte erzeugen, Objekte nach dem Klassendiagramm verbinden, Verweise im Speicher verfolgen und sehen, woher eine geerbte Methode stammt. Mit Aufgaben auf zwei Niveaus.',
              'A picture made of shapes shows objects with attributes; method calls change their values. Create several objects from a class as a blueprint, link objects according to the class diagram, follow references in memory and see where an inherited method comes from. With tasks on two levels.',
            ),
            grades: [6, 13],
            keywords: L(
              ['Objekt', 'Klasse', 'Attribut', 'Attributwert', 'Methode', 'Objektkarte', 'Klassendiagramm', 'UML', 'Konstruktor', 'Objektorientierung', 'OOP', 'Assoziation', 'Aggregation', 'Komposition', 'Multiplizität', 'Referenz', 'Verweis', 'Vererbung', 'Oberklasse', 'Unterklasse', 'Polymorphie', 'Instanz'],
              ['object', 'class', 'attribute', 'attribute value', 'method', 'object card', 'class diagram', 'UML', 'constructor', 'object orientation', 'OOP', 'association', 'aggregation', 'composition', 'multiplicity', 'reference', 'inheritance', 'superclass', 'subclass', 'polymorphism', 'instance'],
            ),
          },
        ]),
        topic('textprogrammierung', L('Textbasierte Programmierung', 'Text-based programming'), [
          // Nr. 3 in docs/INFORMATIK-PLAN.md
          {
            id: 'pseudocode-werkstatt',
            status: 'ready',
            slug: L('programmieren-schritt-fuer-schritt', 'programming-step-by-step'),
            title: L('Programmieren Schritt für Schritt (Python-nah)', 'Programming step by step (Python-like)'),
            summary: L(
              'Kleine Programme in einer Python-nahen Lehrsprache schreiben und ausführen: Variablen, Verzweigungen, Schleifen, Listen, Zeichenketten und Funktionen. Jeden Schritt mit Tracetabelle, Variablen und Aufrufstapel verfolgen, Fehlermeldungen mit Zeile lesen, Funktionen mit Testfällen prüfen. Mit Aufgaben.',
              'Write and run small programs in a Python-like teaching language: variables, branches, loops, lists, strings and functions. Follow every step with a trace table, variables and call stack, read error messages with line numbers, check functions with test cases. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Programmieren', 'Python', 'Textprogrammierung', 'Variable', 'Datentyp', 'Zuweisung', 'Verzweigung', 'Schleife', 'Liste', 'Feld', 'Zeichenkette', 'Funktion', 'Rückgabewert', 'Parameter', 'Rekursion', 'Aufrufstapel', 'Tracetabelle', 'Testfall', 'Fehlersuche', 'Debugging'],
              ['programming', 'Python', 'text-based programming', 'variable', 'data type', 'assignment', 'branch', 'loop', 'list', 'array', 'string', 'function', 'return value', 'parameter', 'recursion', 'call stack', 'trace table', 'test case', 'debugging'],
            ),
          },
        ]),
        topic('systemdynamik', L('Modellbildung und Simulation', 'Modelling and simulation'), [
          // Nr. 84 in docs/INFORMATIK-PLAN.md
          {
            id: 'systemdynamik',
            status: 'ready',
            slug: L('systemdynamik-bestaende-fluesse-rueckkopplung', 'system-dynamics-stocks-flows-feedback'),
            title: L('Systemdynamik: Bestände, Flüsse und Rückkopplung', 'System dynamics: stocks, flows and feedback'),
            summary: L(
              'Ein Wasserbecken Minute für Minute füllen und leeren, Rückkopplung bei Kaninchen, Tee und Gerüchten verfolgen, mit verschieden großen Zeitschritten rechnen (Euler-Verfahren), vier Arten von Wachstum vergleichen und eigene Modelle zu Messwerten bauen. Mit Aufgaben auf zwei Niveaus.',
              'Fill and empty a water tank minute by minute, follow feedback with rabbits, tea and rumours, calculate with time steps of different size (Euler method), compare four kinds of growth and build your own models for measured data. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Systemdynamik', 'Modellbildung', 'Simulation', 'Bestand', 'Fluss', 'Zufluss', 'Abfluss', 'Rückkopplung', 'Gleichgewicht', 'Zeitschritt', 'Euler-Verfahren', 'lineares Wachstum', 'exponentielles Wachstum', 'beschränktes Wachstum', 'logistisches Wachstum'],
              ['system dynamics', 'modelling', 'simulation', 'stock', 'flow', 'inflow', 'outflow', 'feedback', 'balance', 'time step', 'Euler method', 'linear growth', 'exponential growth', 'limited growth', 'logistic growth'],
            ),
          },
        ]),
        topic('rekursion', L('Rekursion', 'Recursion'), [
          // Nr. 18 in docs/INFORMATIK-PLAN.md
          {
            id: 'rekursion',
            status: 'ready',
            slug: L('rekursion', 'recursion'),
            title: L('Rekursion', 'Recursion'),
            summary: L(
              'Rekursive Funktionen Schritt für Schritt verfolgen: Aufrufstapel und Aufrufbaum, Abbruchbedingung und Rückweg, Tower of Hanoi zum Selbstspielen, Fraktale wie Baum und Koch-Schneeflocke. Rekursion und Schleife vergleichen. Mit Aufgaben, auch zum Reparieren einer Funktion.',
              'Follow recursive functions step by step: call stack and call tree, base case and way back, Tower of Hanoi to play yourself, fractals such as tree and Koch snowflake. Compare recursion and loops. With tasks, including repairing a function.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Rekursion', 'rekursive Funktion', 'Abbruchbedingung', 'Basisfall', 'Rekursionsschritt', 'Aufrufstapel', 'Call Stack', 'Aufrufbaum', 'Iteration', 'Schleife', 'Fakultät', 'Fibonacci', 'Memoization', 'Türme von Hanoi', 'Tower of Hanoi', 'Fraktal', 'Koch-Kurve', 'Sierpinski-Dreieck', 'größter gemeinsamer Teiler', 'Euklidischer Algorithmus'],
              ['recursion', 'recursive function', 'base case', 'recursive step', 'call stack', 'call tree', 'iteration', 'loop', 'factorial', 'Fibonacci', 'memoization', 'Tower of Hanoi', 'fractal', 'Koch curve', 'Sierpinski triangle', 'greatest common divisor', 'Euclidean algorithm'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'datenstrukturen-algorithmen',
      slug: L('datenstrukturen-algorithmen', 'data-structures-algorithms'),
      title: L('Datenstrukturen und klassische Algorithmen', 'Data structures and classic algorithms'),
      description: L(
        'Suchen, Sortieren, Listen, Bäume, Graphen und ihre Laufzeit.',
        'Searching, sorting, lists, trees, graphs and their running time.',
      ),
      kmk: [],
      topics: [
        topic('suchen', L('Suchen', 'Searching'), [
          // Nr. 7 in docs/INFORMATIK-PLAN.md
          {
            id: 'suchen',
            status: 'ready',
            slug: L('lineare-binaere-suche', 'linear-binary-search'),
            title: L('Linear Search und Binary Search', 'Linear Search and Binary Search'),
            summary: L(
              'Zahlen raten und Karten aufdecken, Linear Search und Binary Search Schritt für Schritt mit Programm verfolgen, Vergleiche bis zu einer Million Elementen messen und herausfinden, ab wann sich Sortieren lohnt. Mit Aufgaben.',
              'Guess numbers and turn over cards, follow Linear Search and Binary Search step by step with the program, measure comparisons for up to a million elements and find out when sorting pays off. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Suchen', 'lineare Suche', 'sequentielle Suche', 'binäre Suche', 'Linear Search', 'Binary Search', 'Intervallhalbierung', 'Zahlenraten', 'Vergleiche zählen', 'Logarithmus', 'Laufzeit', 'Algorithmus', 'sortierte Liste', 'Telefonbuch'],
              ['search', 'linear search', 'sequential search', 'binary search', 'halving', 'guess the number', 'counting comparisons', 'logarithm', 'running time', 'algorithm', 'sorted list', 'phone book'],
            ),
          },
        ]),
        topic('sortieren', L('Einfache Sortierverfahren', 'Simple sorting algorithms'), [
          // Nr. 6 in docs/INFORMATIK-PLAN.md
          {
            id: 'sortieren',
            status: 'ready',
            slug: L('sortieren', 'sorting'),
            title: L('Sortierverfahren im Vergleich', 'Comparing sorting algorithms'),
            summary: L(
              'Bubble Sort, Selection Sort, Insertion Sort, Merge Sort und Quicksort auf denselben Daten um die Wette laufen lassen: Vergleiche und Bewegungen zählen, Aufwand über n, günstigster und ungünstigster Fall, Stabilität und Speicher. Für Alltagsfälle das passende Verfahren wählen. Mit Aufgaben.',
              'Let Bubble Sort, Selection Sort, Insertion Sort, Merge Sort and Quicksort race on the same data: count comparisons and moves, cost over n, best and worst case, stability and memory. Then choose fitting algorithms for everyday cases. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Sortieren', 'Sortierverfahren', 'Sortieralgorithmus', 'Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quicksort', 'Bubblesort', 'Sortieren durch Auswahl', 'Sortieren durch Einfügen', 'Vergleich', 'stabil', 'Vergleiche', 'Vertauschungen', 'Laufzeit', 'Aufwand', 'quadratisch', 'Algorithmus'],
              ['sorting', 'sorting algorithm', 'Bubble Sort', 'Selection Sort', 'Insertion Sort', 'Merge Sort', 'Quicksort', 'comparing', 'stable', 'comparisons', 'swaps', 'running time', 'complexity', 'quadratic', 'algorithm'],
            ),
          },
          // Nr. 6a bis 6c in docs/INFORMATIK-PLAN.md
          {
            id: 'bubble-sort',
            status: 'ready',
            slug: L('bubble-sort', 'bubble-sort'),
            title: L('Bubble Sort', 'Bubble Sort'),
            summary: L(
              'Nachbarn selbst vergleichen und tauschen, das Programm Zeile für Zeile verfolgen, den Weg einzelner Werte durch die Durchläufe sehen, Vergleiche mit und ohne vorzeitigen Abbruch zählen und typische Programmfehler finden. Mit Aufgaben.',
              'Compare and swap neighbours yourself, follow the program line by line, see the path of single values through the passes, count comparisons with and without early exit and find typical programming faults. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Bubble Sort', 'Bubblesort', 'Sortieren', 'Sortieren durch Vertauschen', 'Nachbarn tauschen', 'Durchlauf', 'vorzeitiger Abbruch', 'Vergleiche', 'Vertauschungen', 'Fehlstand', 'stabil', 'quadratisch', 'Programmfehler', 'Algorithmus'],
              ['Bubble Sort', 'sorting', 'swap neighbours', 'pass', 'early exit', 'comparisons', 'swaps', 'inversion', 'stable', 'quadratic', 'debugging', 'algorithm'],
            ),
          },
          {
            id: 'selection-sort',
            status: 'ready',
            slug: L('selection-sort', 'selection-sort'),
            title: L('Selection Sort', 'Selection Sort'),
            summary: L(
              'Das Minimum verdeckter Karten selbst suchen, das Programm Zeile für Zeile verfolgen, viele Vergleiche und wenige Vertauschungen zählen, sehen, warum das Verfahren nicht stabil ist, und typische Programmfehler finden. Mit Aufgaben.',
              'Find the minimum of covered cards yourself, follow the program line by line, count many comparisons and few swaps, see why the algorithm is not stable and find typical programming faults. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Selection Sort', 'Sortieren', 'Sortieren durch Auswählen', 'Minimum suchen', 'Vergleiche', 'Vertauschungen', 'stabil', 'Stabilität', 'quadratisch', 'Durchlauf', 'Programmfehler', 'Algorithmus'],
              ['Selection Sort', 'sorting', 'find the minimum', 'comparisons', 'swaps', 'stable', 'stability', 'quadratic', 'pass', 'debugging', 'algorithm'],
            ),
          },
          {
            id: 'insertion-sort',
            status: 'ready',
            slug: L('insertion-sort', 'insertion-sort'),
            title: L('Insertion Sort', 'Insertion Sort'),
            summary: L(
              'Karten selbst in eine sortierte Hand einsortieren, das Programm Zeile für Zeile verfolgen, sehen, warum fast sortierte Daten kaum Arbeit machen, günstigsten und ungünstigsten Fall vergleichen und typische Programmfehler finden. Mit Aufgaben.',
              'Sort cards into a sorted hand yourself, follow the program line by line, see why almost sorted data is hardly any work, compare the best and the worst case and find typical programming faults. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Insertion Sort', 'Sortieren', 'Sortieren durch Einfügen', 'Einsortieren', 'Verschieben', 'Vergleiche', 'fast sortiert', 'Fehlstand', 'günstigster Fall', 'stabil', 'Programmfehler', 'Algorithmus'],
              ['Insertion Sort', 'sorting', 'insert', 'shift', 'comparisons', 'almost sorted', 'inversion', 'best case', 'worst case', 'stable', 'debugging', 'algorithm'],
            ),
          },
        ]),
        topic('listen-felder', L('Felder und Listen', 'Arrays and lists'), [
          // Nr. 21 in docs/INFORMATIK-PLAN.md
          {
            id: 'listen',
            status: 'ready',
            slug: L('feld-verkettete-liste', 'array-linked-list'),
            title: L('Feld und verkettete Liste', 'Array and linked list'),
            summary: L(
              'Ein Feld mit dem Index durchlaufen, beim Einfügen Werte verschieben, in der verketteten Liste Zeiger umhängen. Der Blick in den Speicher erklärt, warum beide ihre Stärken haben. Mit Aufgaben.',
              'Walk through an array with an index, shift values when inserting, rehook pointers in a linked list. A look into memory explains why both have their strengths. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Feld', 'Array', 'Reihung', 'Index', 'verkettete Liste', 'Knoten', 'Zeiger', 'Referenz', 'dynamische Datenstruktur', 'Einfügen', 'Löschen', 'Minimum', 'Linear Search', 'Speicher', 'Adresse'],
              ['array', 'index', 'linked list', 'node', 'pointer', 'reference', 'dynamic data structure', 'insert', 'delete', 'minimum', 'Linear Search', 'memory', 'address'],
            ),
          },
        ]),
        topic('optimierung', L('Optimierungsprobleme', 'Optimisation problems'), [
          // Nr. 26 in docs/INFORMATIK-PLAN.md
          {
            id: 'handlungsreisender',
            status: 'ready',
            slug: L('handlungsreisender', 'travelling-salesman'),
            title: L('Optimieren: Brute Force und Heuristik', 'Optimising: brute force and heuristics'),
            summary: L(
              'Eine Rundreise durch alle Städte antippen, Städte verschieben und mit der kürzesten vergleichen. Brute Force alle Rundreisen prüfen lassen, das Wachstum einschätzen, Nearest Neighbour ausführen und verbessern. Im Rucksack Greedy-Regeln gegen die beste Auswahl testen. Mit Aufgaben auf zwei Niveaus.',
              'Tap a round trip through all cities, move cities and compare with the shortest. Let brute force check all round trips, judge the growth, carry out nearest neighbour and improve it. In the backpack test greedy rules against the best selection. With tasks on two levels.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Handlungsreisender', 'Problem des Handlungsreisenden', 'TSP', 'Rundreise', 'Optimierung', 'Optimierungsproblem', 'Brute Force', 'Heuristik', 'Greedy', 'Nearest Neighbour', 'Nächster Nachbar', '2-opt', 'Rucksackproblem', 'Rucksack', 'Fakultät', 'Kombinatorik'],
              ['travelling salesman', 'traveling salesman', 'TSP', 'round trip', 'tour', 'optimisation', 'optimization', 'brute force', 'heuristic', 'greedy', 'nearest neighbour', 'nearest neighbor', '2-opt', 'knapsack problem', 'backpack', 'factorial'],
            ),
          },
        ]),
        topic('graphen', L('Graphen', 'Graphs'), [
          // Nr. 24 in docs/INFORMATIK-PLAN.md
          {
            id: 'graphen',
            status: 'ready',
            slug: L('graphen', 'graphs'),
            title: L('Graphen: modellieren und durchsuchen', 'Graphs: modelling and searching'),
            summary: L(
              'Freundschaften, „folgt“ und Straßen als Graph zeichnen und als Matrix und Liste speichern. Breadth-First Search (BFS) mit Schlange und Depth-First Search (DFS) mit Stapel selbst ausführen, minimale Spannbäume mit Kruskal und Prim finden, Eulerwege beurteilen. Mit Aufgaben auf zwei Niveaus.',
              'Draw friendships, “follows” and roads as a graph and store it as a matrix and a list. Carry out breadth-first search with a queue and depth-first search with a stack, find minimum spanning trees with Kruskal and Prim, judge Euler paths. With tasks on two levels.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Graph', 'Knoten', 'Kante', 'Adjazenzmatrix', 'Adjazenzliste', 'gerichtet', 'gewichtet', 'Breitensuche', 'Tiefensuche', 'Breadth-First Search', 'Depth-First Search', 'BFS', 'DFS', 'Backtracking', 'Spannbaum', 'Kruskal', 'Prim', 'Greedy', 'Eulerweg', 'Hamiltonweg', 'Haus vom Nikolaus', 'Königsberger Brückenproblem'],
              ['graph', 'node', 'vertex', 'edge', 'adjacency matrix', 'adjacency list', 'directed', 'weighted', 'breadth-first search', 'depth-first search', 'BFS', 'DFS', 'backtracking', 'spanning tree', 'Kruskal', 'Prim', 'greedy', 'Euler path', 'Hamiltonian path', 'bridges of Königsberg'],
            ),
          },
        ]),
        topic('kuerzeste-wege', L('Kürzeste Wege', 'Shortest paths'), [
          // Nr. 25 in docs/INFORMATIK-PLAN.md
          {
            id: 'dijkstra',
            status: 'ready',
            slug: L('dijkstra', 'dijkstra'),
            title: L('Kürzeste Wege mit Dijkstra', 'Shortest paths with Dijkstra'),
            summary: L(
              'Den Dijkstra-Algorithmus mit Tabelle und Prioritätsliste selbst ausführen und den Weg über die Vorgänger ablesen. Als Navi Kilometer, Minuten und Staus vergleichen, im Gelände Breadth-First Search (BFS) und A* daneben laufen lassen und mit negativen Kanten eine Grenze finden. Mit Aufgaben auf zwei Niveaus.',
              'Carry out Dijkstra’s algorithm yourself with a table and a priority queue and read the path from the predecessors. As a navigation device compare kilometres, minutes and traffic jams, run breadth-first search and A* next to it in a terrain and find a limit with negative edges. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Dijkstra', 'kürzester Weg', 'kürzeste Wege', 'gewichteter Graph', 'Abstand', 'Vorgänger', 'Prioritätsliste', 'Prioritätswarteschlange', 'Greedy', 'Navigation', 'Navi', 'Routenplaner', 'A*', 'A-Stern', 'Heuristik', 'negative Kante', 'Breitensuche', 'Breadth-First Search', 'BFS'],
              ['Dijkstra', 'shortest path', 'shortest paths', 'weighted graph', 'distance', 'predecessor', 'priority queue', 'greedy', 'navigation', 'route planner', 'A*', 'A star', 'heuristic', 'negative edge', 'breadth-first search', 'BFS'],
            ),
          },
        ]),
        topic('komplexitaet', L('Laufzeit und Komplexität', 'Running time and complexity'), [
          // Nr. 20 in docs/INFORMATIK-PLAN.md
          {
            id: 'laufzeit',
            status: 'ready',
            slug: L('laufzeit', 'running-time'),
            title: L('Laufzeit und O-Notation', 'Running time and big-O notation'),
            summary: L(
              'Schritte kleiner Programme zählen und auf dem eigenen Gerät stoppen, Wachstum von log n bis 2ⁿ vergleichen, besten und schlechtesten Fall finden und eine obere Schranke begründen. Zum Schluss: Lösungen finden oder nur prüfen, P und NP. Mit Aufgaben.',
              'Count the steps of small programs and time them on your own device, compare growth from log n to 2ⁿ, find the best and worst case and justify an upper bound. Finally: finding solutions or just checking them, P and NP. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Laufzeit', 'O-Notation', 'Landau-Notation', 'Komplexität', 'Aufwand', 'Schritte zählen', 'Wachstum', 'logarithmisch', 'linear', 'quadratisch', 'exponentiell', 'bester Fall', 'schlechtester Fall', 'obere Schranke', 'P und NP', 'Brute Force'],
              ['running time', 'big-O notation', 'complexity', 'cost', 'counting steps', 'growth', 'logarithmic', 'linear', 'quadratic', 'exponential', 'best case', 'worst case', 'upper bound', 'P and NP', 'brute force'],
            ),
          },
        ]),
        topic('sortieren-effizient', L('Effiziente Sortierverfahren', 'Efficient sorting algorithms'), [
          // Nr. 19 und 19a in docs/INFORMATIK-PLAN.md
          {
            id: 'merge-sort',
            status: 'ready',
            slug: L('merge-sort', 'merge-sort'),
            title: L('Merge Sort', 'Merge Sort'),
            summary: L(
              'Zwei sortierte Stapel selbst mischen, das Programm mit dem Baum der Teile Schritt für Schritt verfolgen, die Reihenfolge der Aufrufe erkunden, den Aufwand n · log₂ n Ebene für Ebene sehen und typische Programmfehler finden. Mit Aufgaben.',
              'Merge two sorted piles yourself, follow the program with the tree of parts step by step, explore the order of the calls, see the cost n · log₂ n level by level and find typical programming faults. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Merge Sort', 'Sortieren', 'Mischen', 'Zusammenfügen', 'Teile und herrsche', 'Rekursion', 'Aufrufbaum', 'n log n', 'Vergleiche', 'stabil', 'Speicherbedarf', 'Programmfehler'],
              ['Merge Sort', 'sorting', 'merge', 'divide and conquer', 'recursion', 'call tree', 'n log n', 'comparisons', 'stable', 'extra memory', 'debugging'],
            ),
          },
          {
            id: 'quicksort',
            status: 'ready',
            slug: L('quicksort', 'quicksort'),
            title: L('Quicksort', 'Quicksort'),
            summary: L(
              'Eine Liste selbst um den Pivot aufteilen, das Programm mit dem Baum der Teile Schritt für Schritt verfolgen, die Reihenfolge der Aufrufe erkunden, fünf Regeln für die Pivot-Wahl vergleichen, den schlechtesten Fall entdecken und typische Programmfehler finden. Mit Aufgaben.',
              'Split a list around the pivot yourself, follow the program with the tree of parts step by step, explore the order of the calls, compare five rules for choosing the pivot, discover the worst case and find typical programming faults. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Quicksort', 'Sortieren', 'Pivot', 'Partition', 'Aufteilen', 'Teile und herrsche', 'Rekursion', 'Aufrufbaum', 'Median aus drei', 'schlechtester Fall', 'nicht stabil', 'in place', 'Programmfehler'],
              ['Quicksort', 'sorting', 'pivot', 'partition', 'divide and conquer', 'recursion', 'call tree', 'median of three', 'worst case', 'not stable', 'in place', 'debugging'],
            ),
          },
        ]),
        topic('stapel-schlange', L('Stapel und Schlange', 'Stack and queue'), [
          {
            id: 'stapel-schlange',
            slug: { de: 'stapel-schlange', en: 'stack-queue' },
            title: L('Stapel und Schlange', 'Stack and queue'),
            summary: L(
              'Zuletzt hinein, zuerst heraus oder immer der Reihe nach? Werte aus Stapel und Schlange nehmen, Wagen rangieren, Klammern prüfen, Rückgängig verstehen, Druckaufträge ordnen und beide Strukturen in Feld und Liste umsetzen, mit Aufgaben auf zwei Niveaus.',
              'Last in, first out, or strictly in order? Take values from a stack and a queue, shunt wagons, check brackets, understand undo, order print jobs and implement both structures in an array and a list, with tasks on two levels.',
            ),
            grades: [11, 13],
            status: 'ready',
            keywords: { de: ['Stapel', 'Schlange', 'Stack', 'Queue', 'LIFO', 'FIFO', 'push', 'pop', 'enqueue', 'dequeue', 'Ringpuffer', 'Klammerprüfung', 'Warteschlange', 'abstrakter Datentyp'], en: ['stack', 'queue', 'LIFO', 'FIFO', 'push', 'pop', 'enqueue', 'dequeue', 'ring buffer', 'bracket matching', 'abstract data type'] },
          },
        ]),
        topic('baeume', L('Bäume', 'Trees'), [
          {
            id: 'binaerbaum',
            slug: { de: 'binaere-suchbaeume', en: 'binary-search-trees' },
            title: L('Binäre Suchbäume', 'Binary search trees'),
            summary: L(
              'Im Suchbaum suchen, Werte einfügen und löschen, den Baum in Preorder, Inorder und Postorder durchlaufen. Dieselben Werte ergeben einen flachen Baum oder eine Kette; der Vergleich mit Feld und Liste zeigt, warum das zählt. Mit Aufgaben auf zwei Niveaus.',
              'Search in a search tree, insert and delete values, traverse the tree in preorder, inorder and postorder. The same values give a flat tree or a chain; the comparison with array and list shows why that matters. With tasks on two levels.',
            ),
            grades: [11, 13],
            status: 'ready',
            keywords: { de: ['Suchbaum', 'Binärbaum', 'Baum', 'Knoten', 'Wurzel', 'Blatt', 'Teilbaum', 'Höhe', 'Preorder', 'Inorder', 'Postorder', 'Traversierung', 'Rekursion', 'entartet', 'ausgeglichen', 'AVL-Baum'], en: ['search tree', 'binary tree', 'BST', 'node', 'root', 'leaf', 'subtree', 'height', 'preorder', 'inorder', 'postorder', 'traversal', 'recursion', 'degenerate', 'balanced', 'AVL tree'] },
          },
        ]),
      ],
    }),
    area({
      id: 'theoretische-informatik',
      slug: L('theoretische-informatik', 'theoretical-computer-science'),
      title: L('Theoretische Informatik', 'Theoretical computer science'),
      description: L(
        'Automaten, formale Sprachen, Turingmaschine und Grenzen der Berechenbarkeit.',
        'Automata, formal languages, the Turing machine and the limits of computability.',
      ),
      kmk: [],
      topics: [
        topic('endliche-automaten', L('Endliche Automaten', 'Finite automata'), [
          // Nr. 8 in docs/INFORMATIK-PLAN.md
          {
            id: 'endliche-automaten',
            status: 'ready',
            slug: L('endliche-automaten', 'finite-automata'),
            title: L('Endliche Automaten', 'Finite automata'),
            summary: L(
              'Drehkreuz, Ampel und Getränkeautomat als Zustandsdiagramm erleben, Wörter Zeichen für Zeichen prüfen, zwischen Übergangstabelle und Diagramm wechseln und eigene Automaten bauen, die für alle Wörter geprüft werden. Mit Aufgaben.',
              'Experience a turnstile, traffic lights and a drinks machine as state diagrams, check words symbol by symbol, switch between transition table and diagram and build your own automata, which are checked for all words. With tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Automat', 'endlicher Automat', 'DEA', 'Akzeptor', 'erkennender Automat', 'Zustand', 'Zustandsdiagramm', 'Übergang', 'Übergangstabelle', 'Endzustand', 'Fehlerzustand', 'Alphabet', 'Wort', 'formale Sprache', 'Getränkeautomat', 'Ampel'],
              ['automaton', 'finite automaton', 'DFA', 'finite-state machine', 'acceptor', 'state', 'state diagram', 'transition', 'transition table', 'accepting state', 'error state', 'alphabet', 'word', 'formal language', 'drinks machine', 'traffic lights'],
            ),
          },
        ]),
        topic('automaten-ausgabe', L('Automaten mit Ausgabe', 'Automata with output'), [
          // Nr. 31 in docs/INFORMATIK-PLAN.md
          {
            id: 'automat-mit-ausgabe',
            status: 'ready',
            slug: L('automaten-mit-ausgabe', 'automata-with-output'),
            title: L('Automaten mit Ausgabe', 'Automata with output'),
            summary: L(
              'Am Getränkeautomaten und an der Fußgängerampel sehen, wie ein Mealy-Automat an jedem Übergang etwas ausgibt, Automatentafel und Zustandsdiagramm vergleichen und eigene Automaten entwerfen. Mit Aufgaben.',
              'See on a drinks machine and pedestrian lights how a Mealy machine outputs something on every transition, compare transition table and state diagram and design your own machines. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Automat mit Ausgabe', 'Mealy-Automat', 'Moore-Automat', 'Transduktor', 'Ausgabefunktion', 'Überführungsfunktion', 'Automatentafel', 'Zustandsdiagramm', 'Ausgabewort', 'Getränkeautomat', 'Ampel', 'Paritätsbit', 'Serienaddierer'],
              ['automaton with output', 'Mealy machine', 'Moore machine', 'transducer', 'output function', 'transition function', 'transition table', 'state diagram', 'output word', 'drinks machine', 'traffic lights', 'parity bit', 'serial adder'],
            ),
          },
        ]),
        topic('zellulaere-automaten', L('Zelluläre Automaten', 'Cellular automata'), [
          // Nr. 85 in docs/INFORMATIK-PLAN.md
          {
            id: 'zellulaere-automaten',
            status: 'ready',
            slug: L('zellulaere-automaten-lebensspiel-regeln', 'cellular-automata-game-of-life-rules'),
            title: L('Zelluläre Automaten: Lebensspiel und einfache Regeln', 'Cellular automata: Game of Life and simple rules'),
            summary: L(
              'Im Lebensspiel Gleiter, Blinker und Kanonen verfolgen, die Regel für Geburt und Überleben selbst einstellen, eigene Muster zeichnen und einordnen, die 256 Regeln für eine Reihe als Tabelle und Nummer lesen und an einer Ringstraße sehen, wie ein Stau aus dem Nichts entsteht. Mit Aufgaben auf zwei Niveaus.',
              'Follow gliders, blinkers and guns in the Game of Life, set the rule for birth and survival yourself, draw and classify your own patterns, read the 256 rules for one row as a table and a number, and see on a ring road how a traffic jam arises out of nowhere. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['zellulärer Automat', 'Lebensspiel', 'Game of Life', 'Conway', 'Gleiter', 'Blinker', 'Oszillator', 'Stillleben', 'Nachbarschaft', 'Regelnummer', 'Regel 30', 'Regel 90', 'Regel 110', 'Regel 184', 'Verkehrsmodell', 'Stau', 'Simulation'],
              ['cellular automaton', 'Game of Life', 'Conway', 'glider', 'blinker', 'oscillator', 'still life', 'neighbourhood', 'rule number', 'rule 30', 'rule 90', 'rule 110', 'rule 184', 'traffic model', 'traffic jam', 'simulation'],
            ),
          },
        ]),
        topic('grammatiken', L('Formale Sprachen und Grammatiken', 'Formal languages and grammars'), [
          // Nr. 33 in docs/INFORMATIK-PLAN.md
          {
            id: 'grammatiken',
            status: 'ready',
            slug: L('formale-sprachen-grammatiken', 'formal-languages-grammars'),
            title: L('Formale Sprachen und Grammatiken', 'Formal languages and grammars'),
            summary: L(
              'Wörter Schritt für Schritt ableiten, den Ableitungsbaum wachsen sehen, Syntaxdiagramme ablaufen, reguläre Ausdrücke testen, Grammatik und Automat vergleichen und Sprachen in die Chomsky-Hierarchie einordnen. Mit Aufgaben.',
              'Derive words step by step, watch the parse tree grow, walk through syntax diagrams, test regular expressions, compare grammar and automaton and place languages in the Chomsky hierarchy. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['formale Sprache', 'Grammatik', 'Ableitung', 'Ableitungsbaum', 'Terminal', 'Nichtterminal', 'Syntaxdiagramm', 'EBNF', 'BNF', 'regulärer Ausdruck', 'reguläre Grammatik', 'kontextfreie Grammatik', 'Chomsky-Hierarchie', 'Mehrdeutigkeit', 'Syntax', 'Kellerautomat'],
              ['formal language', 'grammar', 'derivation', 'parse tree', 'terminal', 'nonterminal', 'syntax diagram', 'railroad diagram', 'EBNF', 'BNF', 'regular expression', 'regex', 'regular grammar', 'context-free grammar', 'Chomsky hierarchy', 'ambiguity', 'pushdown automaton'],
            ),
          },
        ]),
        topic('turingmaschine', L('Turingmaschine', 'Turing machine'), [
          // Nr. 35 in docs/INFORMATIK-PLAN.md
          {
            id: 'turingmaschine',
            status: 'ready',
            slug: L('turingmaschine', 'turing-machine'),
            title: L('Turingmaschine', 'Turing machine'),
            summary: L(
              'Band, Kopf und Regeltabelle Schritt für Schritt: Beispielmaschinen verstehen, eigene Maschinen bauen und prüfen, zwei Lösungen vergleichen und den Busy Beaver beobachten. Mit Aufgaben.',
              'Tape, head and rule table step by step: understand example machines, build and check your own, compare two solutions and watch the busy beaver. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Turingmaschine', 'Turing', 'Band', 'Regeltabelle', 'Überführungsfunktion', 'Zustand', 'Halt', 'Busy Beaver', 'fleißiger Biber', 'Berechenbarkeit', 'Church-Turing-These', 'aⁿbⁿcⁿ', 'Palindrom'],
              ['Turing machine', 'Turing', 'tape', 'rule table', 'transition function', 'state', 'halting', 'busy beaver', 'computability', 'Church–Turing thesis', 'aⁿbⁿcⁿ', 'palindrome'],
            ),
          },
        ]),
        topic('berechenbarkeit', L('Berechenbarkeit und Halteproblem', 'Computability and the halting problem'), [
          // Nr. 36 in docs/INFORMATIK-PLAN.md
          {
            id: 'halteproblem',
            status: 'ready',
            slug: L('grenzen-der-berechenbarkeit', 'limits-of-computability'),
            title: L('Grenzen der Berechenbarkeit', 'Limits of computability'),
            summary: L(
              'Hält ein Programm an? Programme laufen lassen, die Collatz-Folge erkunden, den Widerspruch zum Halteproblem selbst durchspielen und Probleme einordnen. Mit Aufgaben.',
              'Does a program halt? Run programs, explore the Collatz sequence, play through the halting problem contradiction and classify problems. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Halteproblem', 'Berechenbarkeit', 'Entscheidbarkeit', 'halbentscheidbar', 'unentscheidbar', 'Diagonalargument', 'Collatz', 'Endlosschleife', 'Turingmaschine', 'Church-Turing-These'],
              ['halting problem', 'computability', 'decidability', 'semi-decidable', 'undecidable', 'diagonal argument', 'Collatz', 'infinite loop', 'Turing machine', 'Church–Turing thesis'],
            ),
          },
        ]),
        topic('nea', L('Nichtdeterministische Automaten', 'Nondeterministic automata'), [
          // Nr. 32 in docs/INFORMATIK-PLAN.md
          {
            id: 'nea-dea',
            status: 'ready',
            slug: L('nichtdeterministische-automaten', 'nondeterministic-automata'),
            title: L('Nichtdeterministische Automaten', 'Nondeterministic automata'),
            summary: L(
              'Sehen, wie ein NEA alle Wege gleichzeitig verfolgt, mit der Powerset Construction Schritt für Schritt den DEA bauen und die Zahl der Zustände vergleichen. Eigene Automaten und Aufgaben.',
              'See how an NFA follows all paths at once, build the DFA step by step with the powerset construction and compare the numbers of states. With your own automata and tasks.',
            ),
            grades: [12, 13],
            keywords: L(
              ['NEA', 'nichtdeterministischer Automat', 'DEA', 'Nichtdeterminismus', 'Teilmengenkonstruktion', 'Potenzmengenkonstruktion', 'Powerset Construction', 'ε-Übergang', 'ε-Hülle', 'reguläre Sprache', 'endlicher Automat'],
              ['NFA', 'nondeterministic automaton', 'DFA', 'nondeterminism', 'powerset construction', 'subset construction', 'ε-transition', 'ε-closure', 'regular language', 'finite automaton'],
            ),
          },
        ]),
        topic('kellerautomat', L('Kellerautomat', 'Pushdown automaton'), [
          // Nr. 34 in docs/INFORMATIK-PLAN.md
          {
            id: 'kellerautomat',
            status: 'ready',
            slug: L('kellerautomat', 'pushdown-automaton'),
            title: L('Kellerautomat', 'Pushdown automaton'),
            summary: L(
              'Zusehen, wie ein Kellerautomat Zeichen auf den Stapel legt und wieder wegnimmt, Klammern und aⁿbⁿ erkennen, verstehen, warum ein endlicher Automat das nicht kann, und eigene Regeln bauen. Mit Aufgaben.',
              'Watch a pushdown automaton put symbols on its stack and take them away, recognise brackets and aⁿbⁿ, understand why a finite automaton cannot, and build your own rules. With tasks.',
            ),
            grades: [12, 13],
            keywords: L(
              ['Kellerautomat', 'Stapel', 'Keller', 'LIFO', 'Klammerausdruck', 'aⁿbⁿ', 'kontextfreie Sprache', 'Überführungsfunktion', '7-Tupel', 'Schubfachprinzip', 'endlicher Automat', 'Palindrom'],
              ['pushdown automaton', 'stack', 'LIFO', 'bracket expression', 'aⁿbⁿ', 'context-free language', 'transition function', 'seven-tuple', 'pigeonhole principle', 'finite automaton', 'palindrome'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'technische-informatik',
      slug: L('technische-informatik', 'computer-engineering'),
      title: L('Technische Informatik', 'Computer engineering'),
      description: L(
        'Logik, Schaltungen, Rechneraufbau, Betriebssystem und Physical Computing.',
        'Logic, circuits, computer architecture, operating systems and physical computing.',
      ),
      kmk: [],
      topics: [
        topic('computer-aufbau', L('Aufbau des Computers', 'Structure of a computer'), [
          // Nr. 50 in docs/INFORMATIK-PLAN.md
          {
            id: 'computer-aufbau',
            status: 'ready',
            slug: L('computer-aufbau-eva-prinzip', 'computer-parts-ipo-principle'),
            title: L('Was steckt im Computer? Das EVA-Prinzip', 'What is inside a computer? The IPO principle'),
            summary: L(
              'Öffne einen PC und ein Handy und tippe die Bauteile an. Verfolge Daten von der Eingabe über die Verarbeitung zur Ausgabe, ordne Geräte zu und probiere aus, was ohne Speichern verloren geht. Prüfe, ob der Arbeitsspeicher reicht, und übe mit Aufgaben auf zwei Niveaus.',
              'Open a PC and a phone and tap the parts. Follow data from input through processing to output, sort devices and try out what is lost without saving. Check whether main memory is big enough and practise with tasks on two levels.',
            ),
            grades: [5, 12],
            keywords: L(
              ['Computer', 'Hardware', 'EVA-Prinzip', 'Eingabe', 'Verarbeitung', 'Ausgabe', 'Prozessor', 'CPU', 'Arbeitsspeicher', 'RAM', 'Massenspeicher', 'SSD', 'Festplatte', 'Hauptplatine', 'Eingabegerät', 'Ausgabegerät', 'Handy', 'Speichern'],
              ['computer', 'hardware', 'IPO model', 'input', 'processing', 'output', 'processor', 'CPU', 'main memory', 'RAM', 'storage', 'SSD', 'hard disk', 'motherboard', 'input device', 'output device', 'phone', 'saving'],
            ),
          },
        ]),
        topic('geschichte', L('Geschichte der Informatik', 'History of computing'), [
          // Nr. 82 in docs/INFORMATIK-PLAN.md
          {
            id: 'rechenmaschinen',
            status: 'ready',
            slug: L('rechenmaschinen-der-geschichte', 'calculating-machines-through-history'),
            title: L('Rechenmaschinen der Geschichte', 'Calculating machines through history'),
            summary: L(
              'Bediene Abakus, Rechenstäbchen, Staffelwalze und einen Addierer aus Relais. Sieh, wie der Übertrag wandert, und ordne zwölf Meilensteine auf einer Zeitleiste. Mit Aufgaben auf zwei Niveaus.',
              'Operate an abacus, Napier’s bones, a stepped drum and an adder made of relays. See how the carry travels and order twelve milestones on a timeline. With tasks on two levels.',
            ),
            grades: [5, 10],
            keywords: L(
              ['Abakus', 'Soroban', 'Rechenstäbchen', 'Napier', 'Staffelwalze', 'Leibniz', 'Pascaline', 'Schickard', 'Relais', 'Zuse', 'Z3', 'ENIAC', 'Lochkarte', 'Zeitleiste', 'Geschichte', 'Übertrag'],
              ['abacus', 'soroban', 'Napier’s bones', 'Napier', 'stepped drum', 'Leibniz', 'Pascaline', 'Schickard', 'relay', 'Zuse', 'Z3', 'ENIAC', 'punched card', 'timeline', 'history', 'carry'],
            ),
          },
        ]),
        topic('aussagenlogik', L('Aussagenlogik', 'Propositional logic'), [
          // Nr. 37 in docs/INFORMATIK-PLAN.md
          {
            id: 'aussagenlogik',
            status: 'ready',
            slug: L('aussagenlogik-wahrheitstafeln', 'propositional-logic-truth-tables'),
            title: L('Aussagenlogik und Wahrheitstafeln', 'Propositional logic and truth tables'),
            summary: L(
              'Und, oder, nicht: Aussagen aus dem Alltag verknüpfen, Wahrheitstafeln ausfüllen, Bedingungen in Programmen auswerten, Ausdrücke umformen und mit dem KV-Diagramm vereinfachen. Mit Aufgaben.',
              'And, or, not: combine everyday statements, fill in truth tables, evaluate conditions in programs, rewrite expressions and simplify them with a Karnaugh map. With tasks.',
            ),
            grades: [6, 13],
            keywords: L(
              ['Aussagenlogik', 'Wahrheitstafel', 'Wahrheitstabelle', 'UND', 'ODER', 'NICHT', 'XOR', 'entweder-oder', 'wenn-dann', 'Implikation', 'Bedingung', 'and or not', 'Kurzschlussauswertung', 'De Morgan', 'boolesche Algebra', 'disjunktive Normalform', 'DNF', 'KV-Diagramm', 'Karnaugh-Veitch'],
              ['propositional logic', 'truth table', 'AND', 'OR', 'NOT', 'XOR', 'either-or', 'if-then', 'implication', 'condition', 'short-circuit evaluation', 'De Morgan', 'Boolean algebra', 'disjunctive normal form', 'DNF', 'Karnaugh map'],
            ),
          },
        ]),
        topic('physical-computing', L('Physical Computing', 'Physical computing'), [
          // Nr. 55 in docs/INFORMATIK-PLAN.md
          {
            id: 'mikrocontroller',
            status: 'ready',
            slug: L('mikrocontroller-sensoren-aktoren', 'microcontrollers-sensors-actuators'),
            title: L('Mikrocontroller mit Sensoren und Aktoren', 'Microcontrollers with sensors and actuators'),
            summary: L(
              'Programmiere ein virtuelles Board mit LED-Feld, Tastern, Sensoren und Lüfter. Dimme eine LED mit Pulsen, nimm Messreihen auf, vergleiche Steuern und Regeln und entdecke, was vernetzte Dinge verraten. Mit Aufgaben auf zwei Niveaus.',
              'Program a virtual board with an LED field, buttons, sensors and a fan. Dim an LED with pulses, take series of readings, compare open and closed loops and discover what connected things give away. With tasks on two levels.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Mikrocontroller', 'Physical Computing', 'Sensor', 'Aktor', 'LED', 'Taster', 'Motor', 'Schwellwert', 'Regelkreis', 'Steuern', 'Regeln', 'PWM', 'Analog-Digital-Wandler', 'Messreihe', 'Internet der Dinge', 'IoT', 'Blöcke', 'Python'],
              ['microcontroller', 'physical computing', 'sensor', 'actuator', 'LED', 'button', 'motor', 'threshold', 'closed loop', 'open loop', 'feedback', 'PWM', 'analogue-to-digital converter', 'data logging', 'Internet of Things', 'IoT', 'blocks', 'Python'],
            ),
          },
        ]),
        topic('logikgatter', L('Logikgatter und Schaltnetze', 'Logic gates and switching circuits'), [
          // Nr. 5 in docs/INFORMATIK-PLAN.md
          {
            id: 'logikgatter',
            status: 'ready',
            slug: L('logikgatter-schaltnetze', 'logic-gates-circuits'),
            title: L('Logikgatter und Schaltnetze', 'Logic gates and switching circuits'),
            summary: L(
              'UND, ODER, NICHT, XOR, NAND und NOR mit Schaltern und Lampe ausprobieren, eigene Schaltungen bauen und mit der Wahrheitstafel prüfen, aus einer Tafel die Normalform ablesen, mit dem KV-Diagramm vereinfachen und alles nur aus NAND-Gattern nachbauen. Mit Aufgaben.',
              'Try AND, OR, NOT, XOR, NAND and NOR with switches and a lamp, build your own circuits and check them with the truth table, read the normal form from a table, simplify it with a Karnaugh map and rebuild everything from NAND gates only. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Logikgatter', 'Gatter', 'UND', 'ODER', 'NICHT', 'XOR', 'NAND', 'NOR', 'Schaltnetz', 'Wahrheitstafel', 'Wahrheitstabelle', 'boolesche Algebra', 'De Morgan', 'disjunktive Normalform', 'DNF', 'KV-Diagramm', 'Karnaugh-Veitch', 'Digitaltechnik', 'Aussagenlogik', 'Multiplexer'],
              ['logic gate', 'AND', 'OR', 'NOT', 'XOR', 'NAND', 'NOR', 'combinational circuit', 'truth table', 'Boolean algebra', 'De Morgan', 'disjunctive normal form', 'DNF', 'Karnaugh map', 'digital electronics', 'propositional logic', 'multiplexer'],
            ),
          },
        ]),
        topic('von-neumann', L('Von-Neumann-Rechner', 'Von Neumann computer'), [
          // Nr. 14 in docs/INFORMATIK-PLAN.md
          {
            id: 'von-neumann-rechner',
            status: 'ready',
            slug: L('von-neumann-rechner-assembler', 'von-neumann-computer-assembly'),
            title: L('Von-Neumann-Rechner und Assembler', 'Von Neumann computer and assembly language'),
            summary: L(
              'Den Bauplan des Rechners antippen, einem Befehl beim Holen, Dekodieren und Ausführen über den Bus folgen, eigene Programme in Assembler schreiben und Schritt für Schritt ausführen, Speicherzellen als Befehl oder Zahl lesen und den Flaschenhals mit der Harvard-Architektur vergleichen. Mit Aufgaben.',
              'Tap the plan of the computer, follow an instruction along the bus as it is fetched, decoded and executed, write your own assembly programs and run them step by step, read memory cells as an instruction or a number and compare the bottleneck with the Harvard architecture. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Von-Neumann-Rechner', 'Von-Neumann-Architektur', 'Assembler', 'Maschinensprache', 'Registermaschine', 'Befehlszyklus', 'Steuerwerk', 'Rechenwerk', 'Speicherwerk', 'Bus', 'Adressbus', 'Datenbus', 'Befehlszähler', 'Befehlsregister', 'Akkumulator', 'CPU', 'Prozessor', 'Arbeitsspeicher', 'Flaschenhals', 'Harvard-Architektur', 'Rechnerarchitektur', 'EVA-Prinzip'],
              ['von Neumann computer', 'von Neumann architecture', 'assembly language', 'assembler', 'machine code', 'register machine', 'instruction cycle', 'fetch decode execute', 'control unit', 'arithmetic unit', 'ALU', 'memory', 'bus', 'address bus', 'data bus', 'program counter', 'instruction register', 'accumulator', 'CPU', 'processor', 'bottleneck', 'Harvard architecture', 'computer architecture'],
            ),
          },
        ]),
        topic('addierer', L('Addierer', 'Adders'), [
          // Nr. 38 in docs/INFORMATIK-PLAN.md
          {
            id: 'addierer',
            status: 'ready',
            slug: L('halbaddierer-volladdierer', 'half-and-full-adder'),
            title: L('Halb- und Volladdierer', 'Half and full adders'),
            summary: L(
              'Vom Halbaddierer aus XOR und UND über den Volladdierer zum Addierwerk mit 4 oder 8 Bit: den Übertrag Stelle für Stelle durchlaufen sehen, mit der schriftlichen Addition vergleichen, Überlauf erkennen und die Laufzeit in Gatterstufen zählen. Mit Aufgaben.',
              'From the half adder made of XOR and AND to the full adder and a 4 or 8 bit adder: watch the carry ripple position by position, compare with written addition, spot overflow and count the delay in gate levels. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Addierer', 'Halbaddierer', 'Volladdierer', 'Addierwerk', 'Ripple-Carry', 'Übertrag', 'Überlauf', 'Binäraddition', 'Rechenwerk', 'ALU', 'Gatterlaufzeit', 'XOR', 'UND', 'Digitaltechnik', 'Carry-Lookahead'],
              ['adder', 'half adder', 'full adder', 'ripple carry adder', 'carry', 'overflow', 'binary addition', 'arithmetic logic unit', 'ALU', 'gate delay', 'XOR', 'AND', 'digital electronics', 'carry lookahead'],
            ),
          },
        ]),
        topic('flipflop', L('Speicherschaltung', 'Memory circuits'), [
          // Nr. 39 in docs/INFORMATIK-PLAN.md
          {
            id: 'flipflop',
            status: 'ready',
            slug: L('speichern-mit-flipflops', 'storing-with-flip-flops'),
            title: L('Speichern mit Flipflops', 'Storing with flip-flops'),
            summary: L(
              'RS-Flipflop aus zwei NOR- oder NAND-Gattern mit sichtbarer Rückkopplung, verbotener Zustand, D-Latch gegen flankengesteuertes D-Flipflop im Zeitdiagramm, Register, Schieberegister und Zähler. Mit Aufgaben.',
              'SR flip-flop made of two NOR or NAND gates with visible feedback, the forbidden state, D latch versus edge-triggered D flip-flop in a timing diagram, registers, shift registers and counters. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Flipflop', 'RS-Flipflop', 'D-Flipflop', 'Latch', 'Speicher', 'Rückkopplung', 'NOR', 'NAND', 'Takt', 'Taktflanke', 'Register', 'Schieberegister', 'Zähler', 'Frequenzteiler', 'Schaltwerk', 'bistabil'],
              ['flip-flop', 'SR flip-flop', 'D flip-flop', 'latch', 'memory', 'feedback', 'NOR', 'NAND', 'clock', 'edge triggered', 'register', 'shift register', 'counter', 'frequency divider', 'sequential circuit', 'bistable'],
            ),
          },
        ]),
        topic('betriebssystem', L('Betriebssystem und Prozesse', 'Operating system and processes'), [
          // Nr. 73 in docs/INFORMATIK-PLAN.md
          {
            id: 'scheduling',
            status: 'ready',
            slug: L('prozesse-und-scheduling', 'processes-and-scheduling'),
            title: L('Prozesse und Scheduling', 'Processes and scheduling'),
            summary: L(
              'Ein Prozessorkern, viele Programme: Zeitstrahl und Zustände verfolgen, Strategien wie Round Robin und Shortest Job First vergleichen, Wartezeiten berechnen, Zeitscheibe und Verhungern untersuchen. Mit Aufgaben.',
              'One processor core, many programs: follow timeline and states, compare strategies such as Round Robin and Shortest Job First, calculate waiting times, explore time slice and starvation. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Scheduling', 'Prozesse', 'Betriebssystem', 'Round Robin', 'FCFS', 'Shortest Job First', 'Prioritäten', 'Zeitscheibe', 'Wartezeit', 'Durchlaufzeit', 'Antwortzeit', 'Verhungern', 'Gantt-Diagramm', 'Prozesszustände'],
              ['scheduling', 'processes', 'operating system', 'Round Robin', 'FCFS', 'Shortest Job First', 'priorities', 'time slice', 'waiting time', 'turnaround time', 'response time', 'starvation', 'Gantt chart', 'process states'],
            ),
          },
          // Nr. 74 in docs/INFORMATIK-PLAN.md
          {
            id: 'synchronisation',
            status: 'ready',
            slug: L('synchronisation', 'synchronisation'),
            title: L('Nebenläufigkeit und Synchronisation', 'Concurrency and synchronisation'),
            summary: L(
              'Zwei Threads buchen auf ein Konto und verlieren Geld. Schütze den kritischen Abschnitt mit Sperre, Monitor und Semaphor und finde Verklemmungen. Mit Aufgaben.',
              'Two threads book onto one account and lose money. Protect the critical section with a lock, monitor and semaphore and find deadlocks. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Nebenläufigkeit', 'Threads', 'Synchronisation', 'Wettlauf', 'kritischer Abschnitt', 'Sperre', 'Monitor', 'Semaphor', 'Verklemmung', 'Deadlock', 'Betriebsmittelgraph', 'speisende Philosophen', 'Erzeuger und Verbraucher', 'parallel'],
              ['concurrency', 'threads', 'synchronisation', 'race condition', 'critical section', 'lock', 'monitor', 'semaphore', 'deadlock', 'resource allocation graph', 'dining philosophers', 'producer consumer', 'parallel'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'netze-und-internet',
      slug: L('netze-und-internet', 'networks-and-internet'),
      title: L('Netze und Internet', 'Networks and the internet'),
      description: L(
        'Aufbau des Internets, Adressen, Pakete, Protokolle und Suchmaschinen.',
        'Structure of the internet, addresses, packets, protocols and search engines.',
      ),
      kmk: [],
      topics: [
        topic('internet-aufbau', L('Aufbau des Internets', 'Structure of the internet'), [
          // Nr. 11 in docs/INFORMATIK-PLAN.md
          {
            id: 'internet-weg',
            status: 'ready',
            slug: L('wie-eine-webseite-zu-dir-kommt', 'how-a-web-page-reaches-you'),
            title: L('Wie eine Webseite zu dir kommt', 'How a web page reaches you'),
            summary: L(
              'Vom Eintippen der Adresse bis zur fertigen Seite: Router ausfallen lassen, Webadressen zerlegen, Namen auflösen, Anfrage und Antwort lesen, Ladezeit untersuchen. Mit Aufgaben.',
              'From typing the address to the finished page: let routers fail, take web addresses apart, resolve names, read request and response, explore the loading time. With tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Internet', 'WWW', 'Router', 'Provider', 'Server', 'Client', 'DNS', 'IP-Adresse', 'Port', 'URL', 'Webadresse', 'Domain', 'HTTP', 'HTTPS', 'Statuscode', '404', 'Ladezeit', 'Ping', 'NAT', 'Heimnetz'],
              ['internet', 'WWW', 'router', 'provider', 'server', 'client', 'DNS', 'IP address', 'port', 'URL', 'web address', 'domain', 'HTTP', 'HTTPS', 'status code', '404', 'loading time', 'ping', 'NAT', 'home network'],
            ),
          },
        ]),
        topic('suchmaschinen', L('Suchmaschinen', 'Search engines'), [
          // Nr. 54 in docs/INFORMATIK-PLAN.md
          {
            id: 'suchmaschine',
            status: 'ready',
            slug: L('wie-eine-suchmaschine-arbeitet', 'how-a-search-engine-works'),
            title: L('Wie eine Suchmaschine arbeitet', 'How a search engine works'),
            summary: L(
              'Schicke einen Crawler durch ein kleines Web, baue aus den Seiten einen Index und suche darin. Verändere die Regeln der Rangfolge, entlarve Tricks und beobachte, wie Links einer Seite Gewicht geben. Mit Aufgaben auf zwei Niveaus.',
              'Send a crawler through a small web, build an index from its pages and search it. Change the rules of the ranking, expose tricks and watch how links give a page weight. With tasks on two levels.',
            ),
            grades: [6, 13],
            keywords: L(
              ['Suchmaschine', 'Crawler', 'Index', 'Ranking', 'Rangfolge', 'Links', 'PageRank', 'Suchwörter', 'UND', 'ODER', 'Warteschlange', 'Anzeige', 'Werbung', 'Internetrecherche', 'Graph'],
              ['search engine', 'crawler', 'index', 'ranking', 'links', 'PageRank', 'search words', 'AND', 'OR', 'queue', 'ad', 'advertising', 'web research', 'graph'],
            ),
          },
        ]),
        topic('routing-pakete', L('Pakete und Routing', 'Packets and routing'), [
          // Nr. 12 in docs/INFORMATIK-PLAN.md
          {
            id: 'routing',
            status: 'ready',
            slug: L('datenpakete-und-routing', 'data-packets-and-routing'),
            title: L('Datenpakete und Routing', 'Data packets and routing'),
            summary: L(
              'Nachricht in nummerierte Pakete zerlegen und wieder zusammensetzen, Leitungen kappen und Umwege sehen, Routingtabellen lesen, ausfüllen und durch Austausch entstehen lassen, längstes Präfix finden. Mit Aufgaben.',
              'Split a message into numbered packets and put it back together, cut lines and see detours, read routing tables, fill them in and let them arise from exchange, find the longest prefix. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Datenpaket', 'Paket', 'Paketvermittlung', 'Router', 'Routing', 'Routingtabelle', 'Weg', 'Umweg', 'Ausfall', 'Laufzeit', 'Netz', 'Graph', 'Schleife', 'TTL', 'Distanzvektor', 'Zählen bis unendlich', 'Präfix', 'IP-Adresse', 'TCP/IP'],
              ['data packet', 'packet', 'packet switching', 'router', 'routing', 'routing table', 'route', 'detour', 'failure', 'travel time', 'network', 'graph', 'loop', 'TTL', 'distance vector', 'counting to infinity', 'prefix', 'IP address', 'TCP/IP'],
            ),
          },
        ]),
        topic('adressen-dns', L('Adressen und DNS', 'Addresses and DNS'), [
          // Nr. 57 in docs/INFORMATIK-PLAN.md
          {
            id: 'netzwerk-adressen',
            status: 'ready',
            slug: L('adressen-im-netz', 'addresses-in-the-network'),
            title: L('Adressen im Netz: IP, MAC und Subnetz', 'Addresses in the network: IP, MAC and subnet'),
            summary: L(
              'Baue ein Heimnetz, finde Adressfehler, rechne mit Subnetzmasken und sieh zu, wie ein Switch lernt, wie Ping und NAT funktionieren. Mit Aufgaben.',
              'Build a home network, find address errors, work with subnet masks and watch a switch learn, see how ping and NAT work. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['IP-Adresse', 'IPv4', 'IPv6', 'MAC-Adresse', 'Subnetz', 'Subnetzmaske', 'Netzadresse', 'Broadcast', 'Switch', 'Router', 'WLAN', 'DHCP', 'Gateway', 'ARP', 'Ping', 'NAT', 'Heimnetz', 'Fehlersuche'],
              ['IP address', 'IPv4', 'IPv6', 'MAC address', 'subnet', 'subnet mask', 'network address', 'broadcast', 'switch', 'router', 'Wi-Fi', 'DHCP', 'gateway', 'ARP', 'ping', 'NAT', 'home network', 'troubleshooting'],
            ),
          },
        ]),
        topic('schichtenmodell', L('Protokolle und Schichtenmodell', 'Protocols and the layer model'), [
          // Nr. 56 in docs/INFORMATIK-PLAN.md
          {
            id: 'schichtenmodell',
            status: 'ready',
            slug: L('protokolle-und-schichtenmodell', 'protocols-and-the-layer-model'),
            title: L('Protokolle und Schichtenmodell', 'Protocols and the layer model'),
            summary: L(
              'Eine Nachricht wird Schicht für Schicht verpackt und ausgepackt, Protokolle werden den Schichten zugeordnet, TCP wiederholt verlorene Pakete, UDP nicht, und die Köpfe kosten Platz. Mit Aufgaben.',
              'A message is wrapped and unwrapped layer by layer, protocols are sorted into layers, TCP repeats lost packets and UDP does not, and the headers take up room. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Protokoll', 'Schichtenmodell', 'TCP/IP', 'OSI', 'TCP', 'UDP', 'IP', 'Ethernet', 'MAC-Adresse', 'Port', 'Kapselung', 'Verpacken', 'Handshake', 'Sequenznummer', 'Bestätigung', 'Paketverlust', 'Overhead', 'Header'],
              ['protocol', 'layer model', 'TCP/IP', 'OSI', 'TCP', 'UDP', 'IP', 'Ethernet', 'MAC address', 'port', 'encapsulation', 'handshake', 'sequence number', 'acknowledgement', 'packet loss', 'overhead', 'header'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'datenbanken',
      slug: L('datenbanken', 'databases'),
      title: L('Datenbanken und Datenverarbeitung', 'Databases and data processing'),
      description: L(
        'Tabellenkalkulation, Datenbanken, Abfragen und Datenmodelle.',
        'Spreadsheets, databases, queries and data models.',
      ),
      kmk: [],
      topics: [
        topic('tabellenkalkulation', L('Tabellenkalkulation', 'Spreadsheets'), [
          // Nr. 51 in docs/INFORMATIK-PLAN.md
          {
            id: 'tabellenkalkulation',
            status: 'ready',
            slug: L('tabellenkalkulation-formeln-zellbezuege', 'spreadsheets-formulas-cell-references'),
            title: L('Tabellenkalkulation: Formeln und Zellbezüge', 'Spreadsheets: formulas and cell references'),
            summary: L(
              'Ändere Zellen und sieh zu, wie Formeln neu rechnen. Kopiere Formeln mit und ohne $, schreibe eigene Formeln, entscheide mit WENN und verfolge die Daten im Datenflussdiagramm. Wähle ein passendes Diagramm und übe mit Aufgaben auf zwei Niveaus.',
              'Change cells and watch formulas recalculate. Copy formulas with and without $, write your own formulas, decide with IF and follow the data in a data flow diagram. Choose a fitting chart and practise with tasks on two levels.',
            ),
            grades: [7, 9],
            keywords: L(
              ['Tabellenkalkulation', 'Tabelle', 'Zelle', 'Formel', 'Zellbezug', 'relativer Bezug', 'absoluter Bezug', 'SUMME', 'MITTELWERT', 'WENN', 'Datenflussdiagramm', 'Diagramm', 'Säulendiagramm', 'Kreisdiagramm', 'Liniendiagramm'],
              ['spreadsheet', 'table', 'cell', 'formula', 'cell reference', 'relative reference', 'absolute reference', 'SUM', 'AVERAGE', 'IF', 'data flow diagram', 'chart', 'column chart', 'pie chart', 'line chart'],
            ),
          },
        ]),
        topic('datenbank-grundlagen', L('Datenbank-Grundlagen', 'Database basics'), [
          // Nr. 52 in docs/INFORMATIK-PLAN.md
          {
            id: 'datenbank-tabellen',
            status: 'ready',
            slug: L('tabellen-datensaetze-schluessel', 'tables-records-keys'),
            title: L('Tabellen, Datensätze und Schlüssel', 'Tables, records and keys'),
            summary: L(
              'Finde eine Karteikarte in der Tabelle wieder und lerne Attribut, Datensatz und Attributwert kennen. Suche mit UND und ODER, sortiere nach Zahlen und Texten, wähle einen Primärschlüssel und erkenne, wie doppelte Daten zu Widersprüchen führen. Mit Aufgaben auf zwei Niveaus.',
              'Find an index card again in the table and get to know attribute, record and attribute value. Search with AND and OR, sort by numbers and texts, choose a primary key and see how double data leads to contradictions. With tasks on two levels.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Datenbank', 'Tabelle', 'Datensatz', 'Attribut', 'Attributwert', 'Datentyp', 'Karteikarte', 'suchen', 'filtern', 'sortieren', 'UND', 'ODER', 'Primärschlüssel', 'Fremdschlüssel', 'Redundanz', 'Widerspruch'],
              ['database', 'table', 'record', 'attribute', 'attribute value', 'data type', 'index card', 'search', 'filter', 'sort', 'AND', 'OR', 'primary key', 'foreign key', 'redundancy', 'contradiction'],
            ),
          },
        ]),
        topic('sql', L('SQL-Abfragen', 'SQL queries'), [
          // Nr. 13 in docs/INFORMATIK-PLAN.md
          {
            id: 'sql-abfragen',
            status: 'ready',
            slug: L('datenbanken-abfragen-mit-sql', 'querying-databases-with-sql'),
            title: L('Datenbanken abfragen mit SQL', 'Querying databases with SQL'),
            summary: L(
              'Zeilen und Spalten antippen und dabei SQL entstehen sehen, eigene Abfragen Schritt für Schritt auswerten, Tabellen verbinden, Gruppen zählen und Relationenalgebra als Baum lesen. Mit Aufgaben, auch mit selbst geschriebenem SQL.',
              'Tap rows and columns and watch the SQL appear, evaluate your own queries step by step, join tables, count groups and read relational algebra as a tree. With tasks, including SQL you write yourself.',
            ),
            grades: [8, 13],
            keywords: L(
              ['SQL', 'Datenbank', 'Abfrage', 'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'JOIN', 'Verbund', 'Kreuzprodukt', 'GROUP BY', 'HAVING', 'COUNT', 'SUM', 'AVG', 'Aggregat', 'Tabelle', 'Datensatz', 'Attribut', 'Primärschlüssel', 'Fremdschlüssel', 'NULL', 'Relationenalgebra', 'Selektion', 'Projektion'],
              ['SQL', 'database', 'query', 'SELECT', 'FROM', 'WHERE', 'AND', 'OR', 'ORDER BY', 'JOIN', 'join', 'cross product', 'GROUP BY', 'HAVING', 'COUNT', 'SUM', 'AVG', 'aggregate', 'table', 'record', 'attribute', 'primary key', 'foreign key', 'NULL', 'relational algebra', 'selection', 'projection'],
            ),
          },
        ]),
        topic('er-modell', L('ER-Modell', 'ER model'), [
          // Nr. 29 in docs/INFORMATIK-PLAN.md
          {
            id: 'er-modell',
            status: 'ready',
            slug: L('er-modell', 'er-model'),
            title: L('ER-Modell und relationales Schema', 'ER model and relational schema'),
            summary: L(
              'In einem kurzen Text Entitätstypen, Attribute und Beziehungen finden, während das ER-Diagramm mitwächst. Kardinalitäten an verbundenen Datensätzen ausprobieren und das Diagramm Schritt für Schritt in Tabellen mit Primär- und Fremdschlüsseln überführen. Mit Aufgaben auf zwei Niveaus.',
              'Find entity types, attributes and relationships in a short text while the ER diagram grows. Try out cardinalities with linked records and turn the diagram step by step into tables with primary and foreign keys. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['ER-Modell', 'ER-Diagramm', 'Entity-Relationship', 'Entität', 'Entitätstyp', 'Attribut', 'Beziehung', 'Kardinalität', '1:n', 'n:m', 'Primärschlüssel', 'Fremdschlüssel', 'relationales Schema', 'Datenbankentwurf', 'Zwischentabelle', 'Chen-Notation'],
              ['ER model', 'ER diagram', 'entity relationship', 'entity', 'entity type', 'attribute', 'relationship', 'cardinality', '1:n', 'n:m', 'primary key', 'foreign key', 'relational schema', 'database design', 'junction table', 'Chen notation'],
            ),
          },
        ]),
        topic('normalisierung', L('Normalisierung', 'Normalisation'), [
          // Nr. 30 in docs/INFORMATIK-PLAN.md
          {
            id: 'normalisierung',
            status: 'ready',
            slug: L('normalisierung', 'normalisation'),
            title: L('Redundanz, Anomalien und Normalformen', 'Redundancy, anomalies and normal forms'),
            summary: L(
              'In einer großen Tabelle ändern, einfügen und löschen und erleben, was dabei schiefgeht. Abhängigkeiten bestimmen, die Tabelle Schritt für Schritt bis zur 3. Normalform zerlegen und mit dem Verbund prüfen, ob nichts verloren ging. Mit Aufgaben auf zwei Niveaus.',
              'Change, insert and delete in one big table and see what goes wrong. Find dependencies, decompose the table step by step up to third normal form and use the join to check that nothing was lost. With tasks on two levels.',
            ),
            grades: [9, 13],
            keywords: L(
              ['Normalisierung', 'Normalform', '1. Normalform', '2. Normalform', '3. Normalform', 'Redundanz', 'Anomalie', 'Änderungsanomalie', 'Einfügeanomalie', 'Löschanomalie', 'funktionale Abhängigkeit', 'Verbund', 'Join', 'Datenbankentwurf', 'Datenbank'],
              ['normalisation', 'normalization', 'normal form', '1NF', '2NF', '3NF', 'redundancy', 'anomaly', 'update anomaly', 'insertion anomaly', 'deletion anomaly', 'functional dependency', 'join', 'database design', 'database'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'kryptologie-und-sicherheit',
      slug: L('kryptologie-und-sicherheit', 'cryptology-and-security'),
      title: L('Kryptologie und Sicherheit', 'Cryptology and security'),
      description: L(
        'Verschlüsseln, Entschlüsseln, Signaturen und sicherer Umgang mit Daten.',
        'Encrypting, decrypting, signatures and handling data securely.',
      ),
      kmk: [],
      topics: [
        topic('klassische-verschluesselung', L('Klassische Verschlüsselung', 'Classical encryption'), [
          // Nr. 9 in docs/INFORMATIK-PLAN.md
          {
            id: 'caesar',
            status: 'ready',
            slug: L('caesar-verschluesselung', 'caesar-cipher'),
            title: L('Caesar-Verschlüsselung', 'Caesar cipher'),
            summary: L(
              'Chiffrierscheibe drehen, eigene Nachrichten ver- und entschlüsseln, Geheimtexte mit allen 25 Schlüsseln knacken, das Alphabet beliebig mischen und prüfen, wie sicher das ist. Mit Aufgaben.',
              'Turn the cipher disc, encrypt and decrypt your own messages, break ciphertexts with all 25 keys, shuffle the alphabet in any way and check how secure that is. With tasks.',
            ),
            grades: [5, 11],
            keywords: L(
              ['Caesar', 'Cäsar', 'Verschlüsselung', 'verschlüsseln', 'entschlüsseln', 'Chiffrierscheibe', 'Klartext', 'Geheimtext', 'Schlüssel', 'Schlüsselraum', 'Brute Force', 'Substitution', 'monoalphabetisch', 'Kerckhoffs', 'Geheimschrift', 'Kryptologie'],
              ['Caesar', 'cipher', 'encryption', 'encrypt', 'decrypt', 'cipher disc', 'plaintext', 'ciphertext', 'key', 'key space', 'brute force', 'substitution', 'monoalphabetic', 'Kerckhoffs', 'secret writing', 'cryptology'],
            ),
          },
        ]),
        topic('transposition', L('Transposition', 'Transposition'), [
          // Nr. 58 in docs/INFORMATIK-PLAN.md
          {
            id: 'transposition',
            status: 'ready',
            slug: L('transposition-skytale', 'transposition-scytale'),
            title: L('Transposition: die Skytale', 'Transposition: the scytale'),
            summary: L(
              'Text um einen Stab wickeln, Spalten nach einem Schlüsselwort vertauschen, mit dem Gartenzaun schreiben, Geheimtexte knacken und sehen, warum die Buchstabenhäufigkeit gleich bleibt. Mit Aufgaben.',
              'Wrap text around a stick, rearrange columns by a keyword, write a rail fence, break ciphertexts and see why the letter frequencies stay the same. With tasks.',
            ),
            grades: [5, 11],
            kmk: [],
            keywords: L(
              ['Transposition', 'Skytale', 'Spaltentransposition', 'Gartenzaun', 'Rail Fence', 'Verschlüsselung', 'Schlüsselwort', 'Klartext', 'Geheimtext', 'Buchstabenhäufigkeit', 'Substitution', 'Kryptologie', 'Geheimschrift', 'Anagramm'],
              ['transposition', 'scytale', 'columnar transposition', 'rail fence', 'cipher', 'encryption', 'keyword', 'plaintext', 'ciphertext', 'letter frequency', 'substitution', 'cryptology', 'secret writing', 'anagram'],
            ),
          },
        ]),
        topic('passwoerter', L('Passwörter und Authentifizierung', 'Passwords and authentication'), [
          // Nr. 65 in docs/INFORMATIK-PLAN.md
          {
            id: 'passwoerter',
            status: 'ready',
            slug: L('sichere-passwoerter', 'secure-passwords'),
            title: L('Sichere Passwörter', 'Secure passwords'),
            summary: L(
              'Wie viele Möglichkeiten hat ein Passwort, wie lange dauert das Ausprobieren, warum fällt P@ssw0rt so früh? Mit Passwortsätzen, Manager, Wiederverwenden und Zwei-Faktor-Anmeldung. Ohne Eingabe eigener Passwörter, mit Aufgaben.',
              'How many possibilities does a password have, how long does trying out take, why does P@ssw0rt fall so early? With passphrases, a manager, password reuse and two-factor login. No typing of your own passwords, with tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Passwort', 'Kennwort', 'Brute Force', 'Wörterbuchangriff', 'Passwortsatz', 'Merksatz', 'Passwortmanager', 'Zwei-Faktor-Authentifizierung', '2FA', 'Phishing', 'Authentifizierung', 'Passkey', 'Informationssicherheit', 'PIN'],
              ['password', 'passphrase', 'brute force', 'dictionary attack', 'password manager', 'two-factor authentication', '2FA', 'phishing', 'authentication', 'passkey', 'information security', 'PIN', 'mnemonic'],
            ),
          },
        ]),
        topic('kryptoanalyse', L('Kryptoanalyse', 'Cryptanalysis'), [
          // Nr. 59 in docs/INFORMATIK-PLAN.md
          {
            id: 'haeufigkeitsanalyse',
            status: 'ready',
            slug: L('haeufigkeitsanalyse', 'frequency-analysis'),
            title: L('Codes knacken: Häufigkeitsanalyse', 'Breaking codes: frequency analysis'),
            summary: L(
              'Buchstaben, Paare und Wörter zählen, Caesar und Substitution knacken, prüfen, wann die Methode versagt, und Gegenmittel wie Homophone ausprobieren. Mit Aufgaben.',
              'Count letters, pairs and words, break Caesar and substitution ciphers, check when the method fails and try countermeasures such as homophones. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['Häufigkeitsanalyse', 'Kryptoanalyse', 'Buchstabenhäufigkeit', 'Geheimtext', 'Caesar', 'Substitution', 'monoalphabetisch', 'Bigramme', 'Chi-Quadrat', 'Homophone', 'Codes knacken', 'Geheimschrift'],
              ['frequency analysis', 'cryptanalysis', 'letter frequency', 'ciphertext', 'Caesar', 'substitution', 'monoalphabetic', 'bigrams', 'chi-square', 'homophones', 'code breaking', 'secret writing'],
            ),
          },
        ]),
        topic('it-sicherheit', L('IT-Sicherheit', 'IT security'), [
          // Nr. 66 in docs/INFORMATIK-PLAN.md
          {
            id: 'phishing',
            status: 'ready',
            slug: L('phishing-und-schutzziele', 'phishing-and-security-goals'),
            title: L('Gefahren erkennen: Phishing und Schutzziele', 'Spotting dangers: phishing and security goals'),
            summary: L(
              'Erfundene Adressen und Nachrichten untersuchen, Warnzeichen finden, richtig handeln, Vorfälle den Schutzzielen zuordnen und sehen, welches Backup rettet. Mit Aufgaben.',
              'Inspect invented addresses and messages, find warning signs, act correctly, assign incidents to security goals and see which backup saves your files. With tasks.',
            ),
            grades: [7, 13],
            kmk: [],
            keywords: L(
              ['Phishing', 'IT-Sicherheit', 'Schutzziele', 'Vertraulichkeit', 'Integrität', 'Verfügbarkeit', 'Authentizität', 'Domain', 'URL', 'Schadsoftware', 'Virus', 'Trojaner', 'Backup', '3-2-1-Regel', 'Datensicherung'],
              ['phishing', 'IT security', 'security goals', 'confidentiality', 'integrity', 'availability', 'authenticity', 'domain', 'URL', 'malware', 'virus', 'trojan', 'backup', '3-2-1 rule'],
            ),
          },
        ]),
        topic('steganografie', L('Steganografie', 'Steganography'), [
          // Nr. 83 in docs/INFORMATIK-PLAN.md
          {
            id: 'steganografie',
            status: 'ready',
            slug: L('steganografie-versteckte-botschaften', 'steganography-hidden-messages'),
            title: L('Steganografie: versteckte Botschaften', 'Steganography: hidden messages'),
            summary: L(
              'Verstecke eine Nachricht in den letzten Bits eines Pixelbilds und lies sie wieder aus. Finde Botschaften in Briefen, decke verdächtige Bitebenen auf und vergleiche Verstecken mit Verschlüsseln. Mit Aufgaben auf zwei Niveaus.',
              'Hide a message in the last bits of a pixel image and read it out again. Find messages in letters, uncover suspicious bit planes and compare hiding with encrypting. With tasks on two levels.',
            ),
            grades: [7, 10],
            keywords: L(
              ['Steganografie', 'versteckte Nachricht', 'niederwertigstes Bit', 'LSB', 'Pixel', 'Farbwert', 'Bitebene', 'Geheimschrift', 'Verschlüsselung', 'Akrostichon'],
              ['steganography', 'hidden message', 'least significant bit', 'LSB', 'pixel', 'colour value', 'bit plane', 'secret writing', 'encryption', 'acrostic'],
            ),
          },
        ]),
        topic('vigenere', L('Polyalphabetische Verfahren', 'Polyalphabetic ciphers'), [
          // Nr. 60 in docs/INFORMATIK-PLAN.md
          {
            id: 'vigenere',
            status: 'ready',
            slug: L('vigenere-verschluesselung', 'vigenere-cipher'),
            title: L('Vigenère und Kasiski-Test', 'Vigenère and the Kasiski test'),
            summary: L(
              'Mit Schlüsselwort und Vigenère-Quadrat verschlüsseln, die Häufigkeiten mit Caesar vergleichen und den Schlüssel mit Kasiski-Test und Spaltenanalyse finden. Mit Aufgaben.',
              'Encrypt with a keyword and the Vigenère square, compare letter frequencies with Caesar and find the key with the Kasiski test and column analysis. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Vigenère', 'Vigenere', 'Schlüsselwort', 'polyalphabetisch', 'Kasiski', 'Kryptoanalyse', 'Friedman', 'Koinzidenzindex', 'Alberti', 'Verschlüsselung', 'Kryptologie'],
              ['Vigenère', 'Vigenere', 'keyword', 'polyalphabetic', 'Kasiski', 'cryptanalysis', 'Friedman', 'index of coincidence', 'Alberti', 'encryption', 'cryptology'],
            ),
          },
        ]),
        topic('one-time-pad', L('One-Time-Pad und XOR', 'One-time pad and XOR'), [
          // Nr. 61 in docs/INFORMATIK-PLAN.md
          {
            id: 'one-time-pad',
            status: 'ready',
            slug: L('xor-one-time-pad', 'xor-one-time-pad'),
            title: L('XOR und One-Time-Pad', 'XOR and the one-time pad'),
            summary: L(
              'Bits mit XOR verknüpfen, Nachrichten mit Zufallsschlüssel verschlüsseln, prüfen, warum das sicher ist, und sehen, was ein doppelt benutzter Schlüssel verrät. Mit Bildern und Aufgaben.',
              'Combine bits with XOR, encrypt messages with a random key, check why this is secure and see what a key used twice gives away. With pictures and tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['XOR', 'exklusives Oder', 'Antivalenz', 'One-Time-Pad', 'Einmalschlüssel', 'Zufallsschlüssel', 'Verschlüsselung', 'perfekte Sicherheit', 'Schlüssel wiederverwenden', 'Crib', 'Bitmaske', 'Kryptologie', 'ASCII', 'Geheimtext'],
              ['XOR', 'exclusive or', 'one-time pad', 'random key', 'encryption', 'perfect secrecy', 'key reuse', 'crib dragging', 'bit mask', 'cryptology', 'ASCII', 'ciphertext'],
            ),
          },
        ]),
        topic('blockchiffren', L('Moderne Blockchiffren', 'Modern block ciphers'), [
          // Nr. 76 in docs/INFORMATIK-PLAN.md
          {
            id: 'blockchiffre',
            status: 'ready',
            slug: L('moderne-blockchiffren', 'modern-block-ciphers'),
            title: L('Moderne Blockchiffren (vereinfacht)', 'Modern block ciphers (simplified)'),
            summary: L(
              'Eine kleine 16-Bit-Blockchiffre als Lernmodell: Runden aus XOR, Ersetzen und Vertauschen, Lawineneffekt, Betriebsarten am Pixelbild und Schlüssellänge. Mit Aufgaben.',
              'A small 16-bit block cipher as a learning model: rounds of XOR, substitution and permutation, avalanche effect, modes of operation on a pixel picture and key length. With tasks.',
            ),
            grades: [8, 13],
            kmk: [],
            keywords: L(
              ['Blockchiffre', 'symmetrische Verschlüsselung', 'Substitution', 'Permutation', 'XOR', 'Rundenschlüssel', 'Lawineneffekt', 'Verwirrung', 'Streuung', 'ECB', 'CBC', 'Betriebsart', 'Schlüssellänge', 'AES', 'DES', 'Kerckhoffs'],
              ['block cipher', 'symmetric encryption', 'substitution', 'permutation', 'XOR', 'round key', 'avalanche effect', 'confusion', 'diffusion', 'ECB', 'CBC', 'mode of operation', 'key length', 'AES', 'DES', 'Kerckhoffs'],
            ),
          },
        ]),
        topic('asymmetrisch', L('Asymmetrische Verschlüsselung', 'Asymmetric encryption'), [
          // Nr. 10 in docs/INFORMATIK-PLAN.md
          {
            id: 'asymmetrische-verschluesselung',
            status: 'ready',
            slug: L('asymmetrische-verschluesselung', 'asymmetric-encryption'),
            title: L('Asymmetrische Verschlüsselung', 'Asymmetric encryption'),
            summary: L(
              'Alice, Bob und Eve: den Schlüsselaustausch verfolgen, mit offenen Schlössern verschlüsseln, digital unterschreiben, gefälschte Schlüssel erkennen und mit kleinen Zahlen selbst rechnen. Mit Aufgaben.',
              'Alice, Bob and Eve: follow the key exchange, encrypt with open padlocks, sign digitally, detect fake keys and calculate with small numbers yourself. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['asymmetrisch', 'symmetrisch', 'Verschlüsselung', 'Schlüsselpaar', 'öffentlicher Schlüssel', 'privater Schlüssel', 'Schlüsselaustausch', 'digitale Signatur', 'Zertifikat', 'Man-in-the-Middle', 'RSA', 'Alice und Bob', 'Kryptologie', 'modulo', 'Primzahlen'],
              ['asymmetric', 'symmetric', 'encryption', 'key pair', 'public key', 'private key', 'key exchange', 'digital signature', 'certificate', 'man in the middle', 'RSA', 'Alice and Bob', 'cryptology', 'modulo', 'prime numbers'],
            ),
          },
        ]),
        topic('signatur-hash', L('Hashfunktion und Signatur', 'Hash functions and signatures'), [
          // Nr. 64 in docs/INFORMATIK-PLAN.md
          {
            id: 'hashwert-signatur',
            status: 'ready',
            slug: L('hashwert-digitale-signatur', 'hash-values-digital-signatures'),
            title: L('Hashwerte und digitale Signatur', 'Hash values and digital signatures'),
            summary: L(
              'Hashwerte vergleichen, Kollisionen suchen, eine Datei prüfen, unterschreiben, eine Zertifikatskette durchgehen und Passwörter mit Salt speichern. Mit Aufgaben.',
              'Compare hash values, search for collisions, check a file, sign, walk through a certificate chain and store passwords with salt. With tasks.',
            ),
            grades: [9, 13],
            kmk: [],
            keywords: L(
              ['Hashwert', 'Hashfunktion', 'Kollision', 'digitale Signatur', 'Zertifikat', 'Zertifikatskette', 'Integrität', 'Prüfsumme', 'Salt', 'Passwort', 'Einbahnfunktion', 'Geburtstagsproblem', 'HTTPS'],
              ['hash value', 'hash function', 'collision', 'digital signature', 'certificate', 'certificate chain', 'integrity', 'checksum', 'salt', 'password', 'one-way function', 'birthday problem', 'HTTPS'],
            ),
          },
        ]),
        topic('hybrid-tls', L('Hybride Verfahren und HTTPS', 'Hybrid methods and HTTPS'), [
          // Nr. 75 in docs/INFORMATIK-PLAN.md
          {
            id: 'https-hybrid',
            status: 'ready',
            slug: L('hybride-verschluesselung-https', 'hybrid-encryption-https'),
            title: L('Hybride Verschlüsselung und HTTPS', 'Hybrid encryption and HTTPS'),
            summary: L(
              'Sitzungsschlüssel verpacken, Zeiten vergleichen, eine gesicherte Verbindung mit Zertifikat durchgehen und prüfen, wer was sieht: Transport oder Ende-zu-Ende. Mit Aufgaben.',
              'Wrap a session key, compare times, walk through a secured connection with a certificate and check who sees what: transport or end-to-end. With tasks.',
            ),
            grades: [10, 13],
            kmk: [],
            keywords: L(
              ['hybride Verschlüsselung', 'HTTPS', 'TLS', 'Sitzungsschlüssel', 'Zertifikat', 'Transportverschlüsselung', 'Ende-zu-Ende', 'Metadaten', 'öffentlicher Schlüssel', 'symmetrisch', 'asymmetrisch', 'Browserwarnung', 'Kryptologie'],
              ['hybrid encryption', 'HTTPS', 'TLS', 'session key', 'certificate', 'transport encryption', 'end-to-end', 'metadata', 'public key', 'symmetric', 'asymmetric', 'browser warning', 'cryptology'],
            ),
          },
        ]),
        topic('rsa-dh', L('RSA und Diffie-Hellman', 'RSA and Diffie-Hellman'), [
          // Nr. 63 in docs/INFORMATIK-PLAN.md
          {
            id: 'rsa',
            status: 'ready',
            slug: L('rsa-kleines-beispiel', 'rsa-small-example'),
            title: L('RSA am kleinen Beispiel', 'RSA with a small example'),
            summary: L('Aus zwei Primzahlen ein Schlüsselpaar bauen, verschlüsseln, signieren und als Angreifer n zerlegen.', 'Build a key pair from two primes, encrypt, sign and, as an attacker, factorise n.'),
            grades: [10, 13],
            kmk: [],
            keywords: L(['RSA', 'Primzahlen', 'euklidischer Algorithmus', 'modulo', 'digitale Signatur', 'Faktorisieren'], ['RSA', 'primes', 'Euclidean algorithm', 'modular arithmetic', 'digital signature', 'factorisation']),
          },
          // Nr. 62 in docs/INFORMATIK-PLAN.md
          {
            id: 'diffie-hellman',
            status: 'ready',
            slug: L('diffie-hellman', 'diffie-hellman'),
            title: L('Schlüsseltausch nach Diffie-Hellman', 'Key exchange with Diffie-Hellman'),
            summary: L(
              'Alice und Bob vereinbaren über eine abgehörte Leitung einen Schlüssel: erst mit Farben, dann mit Resten. Außerdem zeigt die Simulation den Angriff durch Ausprobieren und den Mann in der Mitte. Mit Aufgaben.',
              'Alice and Bob agree on a key over a bugged line: first with paint, then with remainders. The simulation also shows the attack by trying out and the man in the middle. With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Diffie-Hellman', 'Schlüsseltausch', 'Schlüsselaustausch', 'diskreter Logarithmus', 'Erzeuger', 'Primzahl', 'modulo', 'Mann in der Mitte', 'Man-in-the-Middle', 'Kryptologie', 'Alice und Bob', 'schnelles Potenzieren'],
              ['Diffie-Hellman', 'key exchange', 'discrete logarithm', 'generator', 'prime number', 'modulo', 'man in the middle', 'cryptology', 'Alice and Bob', 'fast exponentiation'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'kuenstliche-intelligenz',
      slug: L('kuenstliche-intelligenz', 'artificial-intelligence'),
      title: L('Künstliche Intelligenz und maschinelles Lernen', 'Artificial intelligence and machine learning'),
      description: L(
        'Wie Maschinen aus Daten lernen: Bäume, Neuronen, Cluster und Sprachmodelle.',
        'How machines learn from data: trees, neurons, clusters and language models.',
      ),
      kmk: [],
      topics: [
        topic('entscheidungsbaum', L('Entscheidungsbaum', 'Decision tree'), [
          // Nr. 15 in docs/INFORMATIK-PLAN.md
          {
            id: 'entscheidungsbaum',
            status: 'ready',
            slug: L('entscheidungsbaum-lernen', 'learning-a-decision-tree'),
            title: L('Entscheidungsbaum lernen', 'Learning a decision tree'),
            summary: L(
              'Tiere, Schulweg, E-Mails und Obst mit Ja-Nein-Fragen einteilen: den Baum selbst bauen, den Rechner die besten Fragen suchen lassen, mit neuen Beispielen testen und sehen, warum ein zu tiefer Baum nur auswendig lernt. Mit Aufgaben.',
              'Sort animals, ways to school, e-mails and fruit with yes/no questions: build the tree yourself, let the computer find the best questions, test it with new examples and see why a tree that is too deep only memorises. With tasks.',
            ),
            grades: [5, 12],
            keywords: L(
              ['Entscheidungsbaum', 'maschinelles Lernen', 'künstliche Intelligenz', 'KI', 'Klassifikation', 'Klassifizieren', 'Merkmal', 'Label', 'Trainingsdaten', 'Testdaten', 'überwachtes Lernen', 'Überanpassung', 'Overfitting', 'Gini', 'Entropie', 'Informationsgewinn', 'Genauigkeit', 'Konfusionsmatrix', 'Spamfilter'],
              ['decision tree', 'machine learning', 'artificial intelligence', 'AI', 'classification', 'feature', 'label', 'training data', 'test data', 'supervised learning', 'overfitting', 'Gini', 'entropy', 'information gain', 'accuracy', 'confusion matrix', 'spam filter'],
            ),
          },
        ]),
        topic('neuron-perzeptron', L('Neuron und Perzeptron', 'Neuron and perceptron'), [
          // Nr. 16 in docs/INFORMATIK-PLAN.md
          {
            id: 'kuenstliches-neuron',
            status: 'ready',
            slug: L('kuenstliches-neuron', 'artificial-neuron'),
            title: L('Künstliches Neuron und Perzeptron', 'Artificial neuron and perceptron'),
            summary: L(
              'Eingaben, Gewichte und Schwellenwert an Alltagsbeispielen einstellen, die Trenngerade im Diagramm verschieben, die Lernregel Schritt für Schritt verfolgen und sehen, warum XOR drei Neuronen braucht. Mit Stufenfunktion, Sigmoid, ReLU und Aufgaben.',
              'Set inputs, weights and threshold in everyday examples, move the dividing line in the diagram, follow the learning rule step by step and see why XOR needs three neurons. With step function, sigmoid, ReLU and tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['künstliches Neuron', 'Perzeptron', 'Gewicht', 'Schwellenwert', 'Bias', 'Lernregel', 'Lernrate', 'Epoche', 'Trenngerade', 'linear trennbar', 'XOR', 'UND', 'ODER', 'Aktivierungsfunktion', 'Sigmoid', 'ReLU', 'maschinelles Lernen', 'künstliche Intelligenz', 'KI', 'neuronales Netz'],
              ['artificial neuron', 'perceptron', 'weight', 'threshold', 'bias', 'learning rule', 'learning rate', 'epoch', 'decision boundary', 'linearly separable', 'XOR', 'AND', 'OR', 'activation function', 'sigmoid', 'ReLU', 'machine learning', 'artificial intelligence', 'AI', 'neural network'],
            ),
          },
        ]),
        topic('neuronale-netze', L('Neuronale Netze', 'Neural networks'), [
          // Nr. 17 in docs/INFORMATIK-PLAN.md
          {
            id: 'neuronales-netz',
            status: 'ready',
            slug: L('neuronales-netz', 'neural-network'),
            title: L('Neuronales Netz trainieren', 'Training a neural network'),
            summary: L(
              'Ein kleines neuronales Netz Neuron für Neuron durchrechnen, live trainieren und zusehen, wie der Fehler sinkt. Neuronen, Schichten, Lernrate und Startgewichte in Versuchen vergleichen, Überanpassung mit Testdaten erkennen. Mit Gradient Descent und Aufgaben.',
              'Calculate a small neural network neuron by neuron, train it live and watch the error fall. Compare neurons, layers, learning rate and starting weights in trials, recognise overfitting with test data. With gradient descent and tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['neuronales Netz', 'künstliche Intelligenz', 'KI', 'maschinelles Lernen', 'Training', 'Trainingsdaten', 'Testdaten', 'Fehler', 'Epoche', 'Lernrate', 'Gewicht', 'Bias', 'versteckte Schicht', 'Hyperparameter', 'Gradient Descent', 'Gradientenabstieg', 'Backpropagation', 'Überanpassung', 'Overfitting', 'Aktivierungsfunktion', 'Klassifikation'],
              ['neural network', 'artificial intelligence', 'AI', 'machine learning', 'training', 'training data', 'test data', 'error', 'loss', 'epoch', 'learning rate', 'weight', 'bias', 'hidden layer', 'hyperparameter', 'gradient descent', 'backpropagation', 'overfitting', 'activation function', 'classification'],
            ),
          },
        ]),
        topic('klassifikation-daten', L('Trainings- und Testdaten', 'Training and test data'), [
          // Nr. 68 in docs/INFORMATIK-PLAN.md
          {
            id: 'klassifikation',
            status: 'ready',
            slug: L('trainieren-und-testen', 'training-and-testing'),
            title: L('Trainieren und Testen: Daten machen die KI', 'Training and testing: data makes the AI'),
            summary: L(
              'Daten in Training und Test teilen, Fehlerarten zählen und sehen, warum 95 % Genauigkeit nichts wert sein können. Verzerrung durch lückenhafte Daten, Lernkurven und falsche Beschriftungen. Mit Aufgaben.',
              'Split data into training and test sets, count kinds of errors and see why 95 % accuracy can be worthless. Bias from gaps in the data, learning curves and wrong labels. With tasks.',
            ),
            grades: [7, 13],
            keywords: L(
              ['maschinelles Lernen', 'künstliche Intelligenz', 'KI', 'Klassifikation', 'Klassifikator', 'Trainingsdaten', 'Testdaten', 'Beschriftung', 'Label', 'Konfusionsmatrix', 'Genauigkeit', 'Trefferquote', 'Recall', 'Präzision', 'falsch positiv', 'falsch negativ', 'Verzerrung', 'Bias', 'Überanpassung', 'Lernkurve', 'Spamfilter', 'Rauchmelder'],
              ['machine learning', 'artificial intelligence', 'AI', 'classification', 'classifier', 'training data', 'test data', 'label', 'confusion matrix', 'accuracy', 'recall', 'precision', 'false positive', 'false negative', 'bias', 'overfitting', 'learning curve', 'spam filter', 'smoke detector'],
            ),
          },
        ]),
        topic('spielbaum', L('Spielbäume', 'Game trees'), [
          // Nr. 72 in docs/INFORMATIK-PLAN.md
          {
            id: 'spielbaum',
            status: 'ready',
            slug: L('spielbaum', 'game-trees'),
            title: L('Spielbäume: NIM und Tic-Tac-Toe', 'Game trees: Nim and tic-tac-toe'),
            summary: L(
              'Spiele NIM und Tic-Tac-Toe gegen den Rechner, finde Gewinnstellungen, klappe Spielbäume auf und werte sie mit Minimax aus. Mit Turing-Test und Aufgaben.',
              'Play Nim and tic-tac-toe against the computer, find winning positions, open game trees and evaluate them with minimax. With the Turing test and tasks.',
            ),
            grades: [7, 11],
            keywords: L(
              ['Spielbaum', 'NIM', 'Tic-Tac-Toe', 'Gewinnstellung', 'Verluststellung', 'Gewinnstrategie', 'Minimax', 'Alpha-Beta', 'Turing-Test', 'künstliche Intelligenz', 'KI', 'Wurzel', 'Knoten', 'Blatt', 'Zwei-Spieler-Spiel'],
              ['game tree', 'Nim', 'tic-tac-toe', 'winning position', 'losing position', 'winning strategy', 'minimax', 'alpha-beta pruning', 'Turing test', 'artificial intelligence', 'AI', 'root', 'node', 'leaf', 'two-player game'],
            ),
          },
        ]),
        topic('sprachmodelle', L('Sprachmodelle', 'Language models'), [
          // Nr. 71 in docs/INFORMATIK-PLAN.md
          {
            id: 'sprachmodell',
            status: 'ready',
            slug: L('sprachmodell-naechstes-wort', 'language-model-next-word'),
            title: L('Sprachmodell: das nächste Wort', 'Language model: the next word'),
            summary: L(
              'Folgewörter in kleinen Texten zählen, Sätze Wort für Wort würfeln und Temperatur ausprobieren. Sieh, warum aus wahren Sätzen falsche entstehen. Mit Aufgaben.',
              'Count next words in small texts, roll sentences word by word and try the temperature. See why true sentences can turn into false ones. With tasks.',
            ),
            grades: [8, 13],
            keywords: L(
              ['Sprachmodell', 'n-Gramm', 'Markov-Kette', 'Wahrscheinlichkeit', 'Textgenerierung', 'Temperatur', 'Halluzination', 'künstliche Intelligenz', 'KI', 'Chatbot', 'Token', 'Trainingstext', 'Kontext', 'Verzerrung'],
              ['language model', 'n-gram', 'Markov chain', 'probability', 'text generation', 'temperature', 'hallucination', 'artificial intelligence', 'AI', 'chatbot', 'token', 'training text', 'context', 'bias'],
            ),
          },
        ]),
        topic('knn', L('k-nächste Nachbarn', 'k-nearest neighbours'), [
          // Nr. 69 in docs/INFORMATIK-PLAN.md
          {
            id: 'naechste-nachbarn',
            status: 'ready',
            slug: L('k-naechste-nachbarn', 'k-nearest-neighbours'),
            title: L('k-nächste Nachbarn', 'k-nearest neighbours'),
            summary: L(
              'Obst und Bücher als Punkte: Abstände berechnen, die k nächsten abstimmen lassen, k und das Abstandsmaß wählen, die Entscheidungsgrenze selbst verändern und sehen, warum Gramm statt Kilogramm die Nachbarn ändert. Mit Empfehlungen, Irrtümern und Aufgaben.',
              'Fruit and books as points: calculate distances, let the k nearest vote, choose k and the distance measure, change the decision boundary and see why grams instead of kilograms change the neighbours. With recommendations, misconceptions and tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['k-nächste Nachbarn', 'kNN', 'k-Nearest Neighbors', 'Klassifikation', 'maschinelles Lernen', 'künstliche Intelligenz', 'KI', 'euklidischer Abstand', 'Manhattan-Abstand', 'Entscheidungsgrenze', 'Merkmal', 'Normierung', 'Trainingsdaten', 'Testdaten', 'Empfehlungssystem', 'überwachtes Lernen', 'Überanpassung'],
              ['k-nearest neighbours', 'kNN', 'classification', 'machine learning', 'artificial intelligence', 'AI', 'Euclidean distance', 'Manhattan distance', 'decision boundary', 'feature', 'normalisation', 'training data', 'test data', 'recommender system', 'supervised learning', 'overfitting'],
            ),
          },
        ]),
        topic('unueberwachtes-lernen', L('Unüberwachtes Lernen', 'Unsupervised learning'), [
          // Nr. 70 in docs/INFORMATIK-PLAN.md
          {
            id: 'k-means',
            status: 'ready',
            slug: L('k-means', 'k-means'),
            title: L('Gruppen finden mit k-Means', 'Finding groups with k-means'),
            summary: L(
              'Zentren setzen, Punkte zuordnen und Zentren verschieben, bis sich nichts mehr ändert. Startwerte und die Zahl der Gruppen vergleichen, Grenzen erkunden und die Farben eines Bildes verringern. Mit Aufgaben.',
              'Place centres, assign points and move the centres until nothing changes. Compare start values and the number of groups, explore the limits and reduce the colours of a picture. With tasks.',
            ),
            grades: [9, 13],
            keywords: L(
              ['k-Means', 'Clustering', 'Clusteranalyse', 'unüberwachtes Lernen', 'maschinelles Lernen', 'künstliche Intelligenz', 'Zentrum', 'Mittelwert', 'Abstand', 'Ellenbogen', 'örtliches Minimum', 'Farbreduktion', 'Gruppen'],
              ['k-means', 'clustering', 'cluster analysis', 'unsupervised learning', 'machine learning', 'artificial intelligence', 'centroid', 'mean', 'distance', 'elbow', 'local minimum', 'colour quantisation', 'groups'],
            ),
          },
        ]),
        topic('regression', L('Lineare Regression', 'Linear regression'), [
          // Nr. 77 in docs/INFORMATIK-PLAN.md
          {
            id: 'lineare-regression',
            status: 'ready',
            slug: L('lineare-regression', 'linear-regression'),
            title: L('Lernen als Kurvenanpassung: lineare Regression', 'Learning as curve fitting: linear regression'),
            summary: L(
              'Eine Gerade an Punkte anpassen, Fehlerquadrate sehen und den Gradientenabstieg Schritt für Schritt verfolgen. Lernrate, Vorhersagen, Ausreißer und Überanpassung erkunden. Mit Aufgaben.',
              'Fit a line to points, see the squared errors and follow gradient descent step by step. Explore the learning rate, predictions, outliers and overfitting. With tasks.',
            ),
            grades: [10, 13],
            keywords: L(
              ['lineare Regression', 'Regression', 'Gradientenabstieg', 'Lernrate', 'Fehlerquadrate', 'Ausgleichsgerade', 'mittlerer quadratischer Fehler', 'maschinelles Lernen', 'künstliche Intelligenz', 'Überanpassung', 'Ausreißer', 'Vorhersage', 'Kausalität'],
              ['linear regression', 'regression', 'gradient descent', 'learning rate', 'squared errors', 'best-fit line', 'mean squared error', 'machine learning', 'artificial intelligence', 'overfitting', 'outlier', 'prediction', 'causation'],
            ),
          },
        ]),
        topic('wissensbasen', L('Wissensbasen', 'Knowledge bases'), [
          // Nr. 78 in docs/INFORMATIK-PLAN.md
          {
            id: 'wissensbasis',
            status: 'ready',
            slug: L('wissensbasis-und-schlussfolgern', 'knowledge-base-and-reasoning'),
            title: L('Wissensbasis und Schlussfolgern', 'Knowledge base and reasoning'),
            summary: L(
              'Aus Fakten und Regeln neue Aussagen ableiten: Anfragen mit Suchbaum und Rückverfolgung, Tiere durch Vorwärtsverkettung bestimmen, beide Richtungen vergleichen und die Grenzen erkunden (geschlossene Welt, Ausnahmen, Endlosschleife). Mit Aufgaben auf zwei Niveaus.',
              'Derive new statements from facts and rules: queries with a search tree and backtracking, identify animals by forward chaining, compare both directions and explore the limits (closed world, exceptions, endless loop). With tasks on two levels.',
            ),
            grades: [10, 13],
            keywords: L(
              ['Wissensbasis', 'Fakten', 'Regeln', 'Anfrage', 'Inferenz', 'Schlussfolgern', 'Vorwärtsverkettung', 'Rückwärtsverkettung', 'logische Programmierung', 'Prolog', 'Suchbaum', 'Backtracking', 'Rückverfolgung', 'geschlossene Welt', 'Expertensystem', 'Prädikat', 'Rekursion', 'künstliche Intelligenz', 'KI'],
              ['knowledge base', 'facts', 'rules', 'query', 'inference', 'reasoning', 'forward chaining', 'backward chaining', 'logic programming', 'Prolog', 'search tree', 'backtracking', 'closed-world assumption', 'expert system', 'predicate', 'recursion', 'artificial intelligence', 'AI'],
            ),
          },
        ]),
      ],
    }),
    area({
      id: 'informatik-und-gesellschaft',
      slug: L('informatik-und-gesellschaft', 'computing-and-society'),
      title: L('Informatik und Gesellschaft', 'Computing and society'),
      description: L(
        'Datenschutz, Nachhaltigkeit, Fertigung und neue Technologien.',
        'Data protection, sustainability, fabrication and new technologies.',
      ),
      kmk: [],
      topics: [
        topic('datenschutz', L('Datenschutz', 'Data protection'), [
          // Nr. 67 in docs/INFORMATIK-PLAN.md
          {
            id: 'datenspuren',
            status: 'ready',
            slug: L('datenspuren', 'data-traces'),
            title: L('Datenspuren und Datenschutz', 'Data traces and data protection'),
            summary: L(
              'Mit erfundenen Personen: zwei Tabellen verknüpfen und vergröbern (k-Anonymität), verfolgen, was ein eingebetteter Werbedienst über Cookies erfährt, Spuren eines Tages zu einem Profil fügen, bei Apps nur das Nötige angeben und Fälle den Grundsätzen des Datenschutzes zuordnen. Mit Aufgaben.',
              'With invented people: link two tables and coarsen them (k-anonymity), see what an embedded ad service learns via cookies, put the traces of a day into a profile, give apps only what is needed and match cases to data protection principles. With tasks.',
            ),
            grades: [5, 13],
            keywords: L(
              ['Datenschutz', 'Datenspuren', 'Anonymität', 'Anonymisierung', 'k-Anonymität', 'Verknüpfung', 'personenbezogene Daten', 'Cookies', 'Tracking', 'Datensparsamkeit', 'Datenminimierung', 'DSGVO', 'Einwilligung', 'informationelle Selbstbestimmung', 'Recht am eigenen Bild', 'privates Fenster'],
              ['data protection', 'data traces', 'anonymity', 'anonymisation', 'k-anonymity', 'linking', 'personal data', 'cookies', 'tracking', 'data minimisation', 'GDPR', 'consent', 'privacy', 'right to one’s own picture', 'private browsing'],
            ),
          },
        ]),
        topic('modellierung-3d', L('3D-Modellierung', '3D modelling'), [
          // Nr. 80 in docs/INFORMATIK-PLAN.md
          {
            id: '3d-modellierung',
            status: 'ready',
            slug: L('3d-modellierung', '3d-modelling'),
            title: L('3D-Modellierung aus Grundkörpern', '3D modelling from basic solids'),
            summary: L(
              'Baue Modelle aus Quader, Zylinder und Kugel: hinzufügen, abziehen, schneiden. Sieh dir das Netz aus Dreiecken an und zerlege das Modell in Schichten für den 3D-Druck. Mit Aufgaben auf zwei Niveaus.',
              'Build models from box, cylinder and sphere: add, subtract, intersect. Look at the mesh of triangles and cut the model into layers for 3D printing. With tasks on two levels.',
            ),
            grades: [7, 12],
            keywords: L(
              ['3D-Modell', '3D-Druck', 'CAD', 'Grundkörper', 'Quader', 'Zylinder', 'Kugel', 'Vereinigung', 'Differenz', 'Schnitt', 'Dreiecksnetz', 'STL', 'Schichten', 'Stützen', 'Koordinaten', 'Volumen'],
              ['3D model', '3D printing', 'CAD', 'basic solids', 'box', 'cylinder', 'sphere', 'union', 'difference', 'intersection', 'triangle mesh', 'STL', 'layers', 'supports', 'coordinates', 'volume'],
            ),
          },
        ]),
        topic('nachhaltigkeit', L('Nachhaltigkeit', 'Sustainability'), [
          // Nr. 81 in docs/INFORMATIK-PLAN.md
          {
            id: 'digitaler-fussabdruck',
            status: 'ready',
            slug: L('energie-und-co2-digitaler-systeme', 'energy-and-co2-of-digital-systems'),
            title: L('Energie und CO₂ digitaler Systeme', 'Energy and CO₂ of digital systems'),
            summary: L(
              'Schätze ab, wie viel Strom und CO₂ Streaming, Smartphone und Router verursachen: Herstellung gegen Nutzung, Strommix von 1990 bis 2025 und dein eigenes digitales Jahr. Alle Werte mit Quelle, alle Annahmen einstellbar (Entwurf). Mit Aufgaben auf zwei Niveaus.',
              'Estimate how much electricity and CO₂ streaming, smartphone and router cause: production versus use, the electricity mix from 1990 to 2025 and your own digital year. All values with a source, all assumptions adjustable (draft). With tasks on two levels.',
            ),
            grades: [7, 13],
            keywords: L(
              ['CO₂', 'Fußabdruck', 'Energie', 'Strom', 'Kilowattstunde', 'Streaming', 'Rechenzentrum', 'Datennetz', 'Router', 'Smartphone', 'Herstellung', 'Nutzungsdauer', 'Strommix', 'Standby', 'Green IT', 'Nachhaltigkeit', 'Elektroschrott'],
              ['CO₂', 'footprint', 'energy', 'electricity', 'kilowatt-hour', 'streaming', 'data centre', 'data network', 'router', 'smartphone', 'production', 'service life', 'electricity mix', 'standby', 'green IT', 'sustainability', 'e-waste'],
            ),
          },
        ]),
        topic('quanteninformatik', L('Quanteninformatik', 'Quantum computing'), [
          // Nr. 79 in docs/INFORMATIK-PLAN.md
          {
            id: 'quantenbit',
            status: 'ready',
            slug: L('quantenbits', 'qubits'),
            title: L('Quantenbits (Einführung)', 'Qubits (introduction)'),
            summary: L(
              'Ein Qubit als Pfeil auf dem Kreis messen und mit den Gattern X, Z und H drehen, zwei Qubits verschränken und sehen, was Quantencomputer können und was nicht. Lernmodell mit reellen Zahlen (Entwurf). Mit Aufgaben.',
              'Measure a qubit drawn as an arrow on a circle and turn it with the gates X, Z and H, entangle two qubits and see what quantum computers can and cannot do. Teaching model with real numbers (draft). With tasks.',
            ),
            grades: [11, 13],
            keywords: L(
              ['Quantenbit', 'Qubit', 'Quantencomputer', 'Quanteninformatik', 'Superposition', 'Messung', 'Wahrscheinlichkeit', 'Amplitude', 'Hadamard', 'CNOT', 'Verschränkung', 'Interferenz', 'Grover'],
              ['quantum bit', 'qubit', 'quantum computer', 'quantum computing', 'superposition', 'measurement', 'probability', 'amplitude', 'Hadamard', 'CNOT', 'entanglement', 'interference', 'Grover'],
            ),
          },
        ]),
      ],
    }),
  ],
};
