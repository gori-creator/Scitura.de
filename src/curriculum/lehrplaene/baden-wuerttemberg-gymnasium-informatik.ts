import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Baden-Württemberg (Bildungsplan 2016).
 * Aufbereitung: docs/lehrplaene/baden-wuerttemberg-gymnasium-informatik.json und baden-wuerttemberg-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const badenWuerttembergGymnasiumInformatik: StateCurriculum = {
  id: "baden-wuerttemberg-gymnasium-informatik",
  subject: "informatik",
  slug: L("baden-wuerttemberg-gymnasium", "baden-wuerttemberg-gymnasium"),
  state: L("Baden-Württemberg", "Baden-Württemberg"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Bildungsplan 2016",
  grades: [
    {
      grade: 7,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Aufbaukurs Informatik: Pflichtfach in Klasse 7 in allen Schularten (laut Schulversuchs-Plan). Die vier Lernbereiche des Plans sind hier unverändert als 7.1 bis 7.4 gezählt; der Plan nennt keine Stundenzahl.", "Basic course in computer science: compulsory in grade 7 in all school types (according to the pilot curriculum). The four areas of the plan are numbered 7.1 to 7.4; the plan gives no number of lessons."),
      units: [
        {
          code: "7.1",
          title: L("Daten und Codierung", "Data and coding"),
          summary: L("Alltagscodierungen (KFZ-Kennzeichen, Barcode, Morsecode), Binärsystem im Bereich 0–255, Bitfolgen als Zahlen, Texte und Bilder als Bitfolgen, Datenmengen in Bit und Byte, Zusammenhang von Zeichenvorrat, Codelänge und Zahl der Codewörter.", "Everyday codes (number plates, barcodes, Morse), the binary system in the range 0–255, bit strings as numbers, text and images as bit strings, data quantities in bits and bytes, relation of alphabet size, code length and number of code words."),
          simulations: ["binaerzahlen", "pixelgrafik", "zeichencodierung", "datenmengen", "pruefziffern"],
        },
        {
          code: "7.2",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Algorithmen aus dem Alltag, Anweisung, Sequenz, Schleife, Verzweigung und Bedingung, Variablen als Wertespeicher, Flussdiagramme lesen, Umsetzung in einer visuellen Programmierumgebung, Code schrittweise nachvollziehen und testen.", "Everyday algorithms, instruction, sequence, loop, branch and condition, variables as value stores, reading flow charts, implementing in a visual programming environment, tracing and testing code step by step."),
          simulations: ["roboter-programmieren", "struktogramm"],
        },
        {
          code: "7.3",
          title: L("Rechner und Netze", "Computers and networks"),
          summary: L("Aufbau lokaler Netze und des Internets (Knoten, Verbindungen, Weiterleitung), Ablauf Anfrage Client und Antwort Server, Datenspeicherung lokal, im Schulnetz und in der Cloud im Vergleich.", "Structure of local networks and the internet (nodes, links, forwarding), request by client and response by server, comparing storage locally, in the school network and in the cloud."),
          simulations: ["internet-weg", "dateisystem"],
        },
        {
          code: "7.4",
          title: L("Informationsgesellschaft und Datensicherheit", "Information society and data security"),
          summary: L("Schutzziele Verfügbarkeit, Vertraulichkeit und Integrität, Cäsar- und monoalphabetische Verschlüsselung samt Angriffen (Brute Force, Häufigkeitsanalyse), Datenschutz, Recht am Bild, Urheberrecht, personenbezogene Daten bei Diensten.", "Protection goals availability, confidentiality and integrity, Caesar and monoalphabetic encryption with attacks (brute force, frequency analysis), data protection, image rights, copyright, personal data in services."),
          simulations: ["caesar", "haeufigkeitsanalyse", "phishing", "datenspuren"],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Profilfach Informatik, Mathematik, Physik (IMP), Klassen 8–10, mit 4 Jahreswochenstunden Informatik über drei Jahre. Hier erfasst sind der Informatik-Teil (Codes 8.1 bis 8.4) und die informatiknahen Mathematik-Teile (M); die Physik-Teile zu Optik und Astronomie sind nicht erfasst. Entwurf, bitte am Lehrplan prüfen.", "Profile subject computer science, mathematics, physics (IMP), grades 8–10, with 4 yearly lessons per week of computer science over three years. Captured are the computer science part (codes 8.1 to 8.4) and the mathematics parts close to computing (M); the physics parts on optics and astronomy are not captured. Draft, please check against the curriculum."),
      units: [
        {
          code: "8.1",
          title: L("IMP Informatik: Daten und Codierung", "IMP computer science: data and coding"),
          summary: L("Fehlererkennung und Fehlerkorrektur (Redundanz, Prüfsumme, EAN), Güte von Verfahren bei Einbit-, Zweibit- und Zahlendreherfehlern, Strukturen Liste, Baum und Graph im Alltag.", "Error detection and correction (redundancy, checksum, EAN), quality of methods for single-bit, two-bit and transposition errors, list, tree and graph structures in daily life."),
          simulations: ["graphen", "pruefziffern", "paritaet-hamming", "dateisystem"],
        },
        {
          code: "8.2",
          title: L("IMP Informatik: Algorithmen", "IMP computer science: algorithms"),
          summary: L("Logische Verknüpfungen in Bedingungen, Zufallszahlen, indexbasierte Datenstruktur (Feld) mit Füllen, Maximumsuche und Summe, Unterprogramme, Testfälle, kleines Softwareprojekt (Spiel, App, Robotik).", "Logical operators in conditions, random numbers, index-based data structure (array) with filling, maximum search and sum, subprograms, test cases, a small software project (game, app, robotics)."),
          simulations: ["roboter-programmieren", "pseudocode-werkstatt", "listen"],
        },
        {
          code: "8.3",
          title: L("IMP Informatik: Rechner und Netze", "IMP computer science: computers and networks"),
          summary: L("Aufbau eines lokalen Netzes, eindeutige Adressierung, paketorientierte Übertragung, Protokolle, Namensauflösung (DNS), lokales Netz mit DNS und Webserver in einer Simulationsumgebung, eigene Webseiten mit Links.", "Structure of a local network, unique addressing, packet-oriented transmission, protocols, name resolution (DNS), a local network with DNS and web server in a simulation environment, own web pages with links."),
          simulations: ["internet-weg", "netzwerk-adressen", "html-css"],
        },
        {
          code: "8.4",
          title: L("IMP Informatik: Informationsgesellschaft und Datensicherheit", "IMP computer science: information society and data security"),
          summary: L("Vigenère-Verfahren und Angriff darauf, Transposition (Skytale), One-Time-Pad als absolut sicheres Verfahren, Kerckhoffs-Prinzip, moderne symmetrische Verfahren, Verschlüsseln eigener Daten, Datensammlung (Tracking, Cookies) und Schutz.", "Vigenère cipher and an attack on it, transposition (scytale), the one-time pad as absolutely secure, Kerckhoffs principle, modern symmetric methods, encrypting own data, data collection (tracking, cookies) and protection."),
          simulations: ["one-time-pad", "transposition", "vigenere", "datenspuren", "blockchiffre"],
        },
        {
          code: "8.M1",
          title: L("IMP Mathematik: Mathematische Grundlagen der Kryptologie", "IMP mathematics: mathematical foundations of cryptology"),
          summary: L("Dezimal-, Binär- und Hexadezimalsystem, Umwandeln, Addition und eine weitere Rechenart im Binärsystem, Teilbarkeitsregeln, Primfaktorzerlegung, Teilermenge.", "Decimal, binary and hexadecimal systems, converting, addition and a further operation in binary, divisibility rules, prime factorisation, set of divisors."),
          simulations: ["binaerzahlen", "binaer-rechnen"],
        },
        {
          code: "8.M2",
          title: L("IMP Mathematik: Aussagenlogik und Graphen", "IMP mathematics: propositional logic and graphs"),
          summary: L("Graphbegriffe (Knoten, Kanten, Euler- und Hamilton-Wege), Königsberger Brücken, einfache Handlungsreisenden-Probleme, bewertete Graphen, systematisches Lösen von Logikrätseln.", "Graph terms (nodes, edges, Euler and Hamilton paths), Königsberg bridges, simple travelling-salesman problems, weighted graphs, solving logic puzzles systematically."),
          simulations: ["aussagenlogik", "graphen", "handlungsreisender"],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Codes 9.x: Profilfach IMP (Informatik, informatiknahe Mathematik und Physik). Codes B9.x und B10.x: Brückenkurs Informatik als Weg in die Kursstufe (insgesamt 2 Jahreswochenstunden, einstündig in 9 und 10 oder zweistündig in 10), aus dem Schulversuchs-Plan. Entwurf, bitte am Lehrplan prüfen.", "Codes 9.x: profile subject IMP (computer science, computing-related mathematics and physics). Codes B9.x and B10.x: bridge course computer science as a route into the course phase (2 yearly lessons per week in total, one hour in 9 and 10 or two hours in 10), from the pilot curriculum. Draft, please check against the curriculum."),
      units: [
        {
          code: "9.1",
          title: L("IMP Informatik: Daten und Codierung", "IMP computer science: data and coding"),
          summary: L("Digitalisierung analoger Signale (Abtastrate, Samplingtiefe, Datenmenge), verlustfreie und verlustbehaftete Kompression, Lauflängencodierung von Hand, kürzeste Wege und Dijkstra-Algorithmus, Brute Force als ungeeignet.", "Digitising analogue signals (sampling rate, sampling depth, data quantity), lossless and lossy compression, run-length encoding by hand, shortest paths and Dijkstra algorithm, brute force as unsuitable."),
          simulations: ["dijkstra", "handlungsreisender", "lauflaengencodierung", "huffman", "abtasten"],
        },
        {
          code: "9.2",
          title: L("IMP Informatik: Algorithmen (textuelle Programmiersprache)", "IMP computer science: algorithms (text-based language)"),
          summary: L("Umstieg auf eine textuelle Programmiersprache: Datentypen, Zufallszahlen, Arrays mit Maximumsuche, Summe und Bubblesort, Unterprogramme mit Parametern, Testroutinen, syntaktische und semantische Fehler, Debugging, Dateien lesen und schreiben.", "Switching to a text-based language: data types, random numbers, arrays with maximum search, sum and bubble sort, subprograms with parameters, test routines, syntactic and semantic errors, debugging, reading and writing files."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "listen"],
        },
        {
          code: "9.3",
          title: L("IMP Informatik: Informationsgesellschaft und Datensicherheit", "IMP computer science: information society and data security"),
          summary: L("Ursachen von Datenverlust, Datensicherung mit Vollbackup, inkrementellem und differentiellem Backup, eigene Backupstrategie entwerfen.", "Causes of data loss, backup methods (full, incremental, differential), designing a backup strategy."),
          simulations: ["phishing"],
        },
        {
          code: "9.M1",
          title: L("IMP Mathematik: Mathematische Grundlagen der Kryptologie (Modulo)", "IMP mathematics: mathematical foundations of cryptology (modulo)"),
          summary: L("Modulo-Operation und Kongruenz, Prüfziffern bei ISBN, EAN und IBAN bestimmen und prüfen, Grenzen der Fehlererkennung.", "Modulo operation and congruence, determining and checking check digits for ISBN, EAN and IBAN, limits of error detection."),
          simulations: ["pruefziffern"],
        },
        {
          code: "9.M2",
          title: L("IMP Mathematik: Aussagenlogik und Graphen (Wahrheitstafeln)", "IMP mathematics: propositional logic and graphs (truth tables)"),
          summary: L("Wahrheitstafeln für UND, ODER, NICHT, Subjunktion und Äquivalenz, zusammengesetzte Aussagen, Logikrätsel mit bis zu vier Aussagenvariablen.", "Truth tables for AND, OR, NOT, implication and equivalence, compound statements, logic puzzles with up to four variables."),
          simulations: ["aussagenlogik"],
        },
        {
          code: "9.P1",
          title: L("IMP Physik: Elektrodynamik und Informationsverarbeitung", "IMP physics: electrodynamics and information processing"),
          summary: L("Logische Schaltungen mit UND und ODER (zum Beispiel mit Relais), Leitungsvorgänge in Halbleitern, Diode, Transistor als Schalter und Verstärker, Sensoren aus Alltagsgeräten.", "Logic circuits with AND and OR (for example with relays), conduction in semiconductors, diode, transistor as switch and amplifier, sensors in everyday devices."),
          simulations: ["logikgatter", "mikrocontroller"],
        },
        {
          code: "9.P2",
          title: L("IMP Physik: Computergestützte Physik", "IMP physics: computer-aided physics"),
          summary: L("Physikalische Abhängigkeiten und zeitliche Abläufe (Abkühlen, Ausfließen) mit Tabellenkalkulation oder visueller Programmierung iterativ modellieren und mit Messwerten vergleichen.", "Modelling physical dependencies and time processes (cooling, outflow) iteratively with spreadsheets or visual programming and comparing with measurements."),
          simulations: ["tabellenkalkulation", "systemdynamik"],
        },
        {
          code: "B9.1",
          title: L("Brückenkurs: Daten und Codierung (Klasse 9, falls einstündig)", "Bridge course: data and coding (grade 9, if taught one hour)"),
          summary: L("Hexadezimalsystem, Umrechnung zwischen Hexadezimal, Binär und Dezimal, Datenreduktion, Lauflängencodierung, Einsatzbereiche von Kompression.", "Hexadecimal system, converting between hexadecimal, binary and decimal, data reduction, run-length encoding, areas of use for compression."),
          simulations: ["binaerzahlen", "lauflaengencodierung"],
        },
        {
          code: "B9.2",
          title: L("Brückenkurs: Algorithmen (Klasse 9/10)", "Bridge course: algorithms (grades 9/10)"),
          summary: L("Textuelle Programmierung mit Variablen, Datentypen, Wahrheitstafeln für Bedingungen, Zufallszahlen, Unterprogrammen, Arrays und Bubblesort, Fehlerarten, Debugger, Dateien, Benutzereingaben und einfache grafische Oberfläche.", "Text-based programming with variables, data types, truth tables for conditions, random numbers, subprograms, arrays and bubble sort, kinds of errors, debugger, files, user input and a simple graphical interface."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "listen"],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Codes 10.x: Profilfach IMP (ohne die Physik-Teile zu Mechanik und Himmelsmechanik). Codes B10.x: Brückenkurs Informatik, wie in Klasse 9. Entwurf, bitte am Lehrplan prüfen.", "Codes 10.x: profile subject IMP (without the physics parts on mechanics and celestial mechanics). Codes B10.x: bridge course computer science, as in grade 9. Draft, please check against the curriculum."),
      units: [
        {
          code: "10.1",
          title: L("IMP Informatik: Algorithmen", "IMP computer science: algorithms"),
          summary: L("Mehrdimensionale Arrays für Bilddaten (Bitmaps), Algorithmen zur Bildbearbeitung (Grauwerte zählen, Kontrast, Weichzeichnen), interaktives Programm mit einfacher grafischer Oberfläche.", "Multidimensional arrays for image data (bitmaps), image-processing algorithms (counting grey values, contrast, blurring), an interactive program with a simple graphical interface."),
          simulations: ["pseudocode-werkstatt", "pixelgrafik"],
        },
        {
          code: "10.2",
          title: L("IMP Informatik: Schaltnetze, Speicher und Netzwerke", "IMP computer science: circuits, memory and networks"),
          summary: L("Gatter AND, OR, NOT, NAND, NOR, XOR, Schaltnetze und Wahrheitstafeln, Halb- und Volladdierer bis Mehrbitaddierer, bistabile Bauteile (Latch, Flipflop), Subnetze, Routing und Namensauflösung in Simulationsumgebungen.", "Gates AND, OR, NOT, NAND, NOR, XOR, circuits and truth tables, half and full adders up to multi-bit adders, bistable components (latch, flip-flop), subnets, routing and name resolution in simulation environments."),
          simulations: ["logikgatter", "addierer", "flipflop", "routing", "netzwerk-adressen"],
        },
        {
          code: "10.3",
          title: L("IMP Informatik: Asymmetrische Verschlüsselung", "IMP computer science: asymmetric encryption"),
          summary: L("Schlüsselaustausch mit öffentlichem und privatem Schlüssel, Signieren, Vergleich mit symmetrischen Verfahren, Zertifizierung gegen Man-in-the-Middle, Arbeiten mit einem didaktischen Werkzeug.", "Key exchange with public and private keys, signing, comparison with symmetric methods, certification against man-in-the-middle attacks, working with a didactic tool."),
          simulations: ["asymmetrische-verschluesselung", "hashwert-signatur"],
        },
        {
          code: "10.M1",
          title: L("IMP Mathematik: Mathematische Grundlagen der Kryptologie (RSA)", "IMP mathematics: mathematical foundations of cryptology (RSA)"),
          summary: L("Modulare Arithmetik, Kongruenzgleichungen mit dem euklidischen Algorithmus, Cäsar als modulare Addition, modulare Multiplikation und Inverse, Einwegfunktion Primfaktorprodukt, modulares Potenzieren, RSA an kleinen Beispielen.", "Modular arithmetic, congruence equations with the Euclidean algorithm, Caesar as modular addition, modular multiplication and inverses, one-way function product of primes, modular exponentiation, RSA with small examples."),
          simulations: ["caesar", "rsa"],
        },
        {
          code: "10.M2",
          title: L("IMP Mathematik: Aussagenlogik und Graphen (Beweisen)", "IMP mathematics: propositional logic and graphs (proving)"),
          summary: L("Umkehrung und Kontraposition, De Morgansche Regeln mit Wahrheitstafeln, zusammengesetzte Aussagen, Beweis durch Kontraposition.", "Converse and contrapositive, De Morgan rules with truth tables, compound statements, proof by contraposition."),
          simulations: ["aussagenlogik"],
        },
        {
          code: "B10.1",
          title: L("Brückenkurs: Rechner und Netze (Klasse 10)", "Bridge course: computers and networks (grade 10)"),
          summary: L("Lokales Netz mit Komponenten, Adressierung, Namensauflösung per DNS, Netz mit Webserver in einer Simulationsumgebung, lokale und globale Adressen (Subnetzmaske), Routingszenario.", "Local network with components, addressing, name resolution via DNS, a network with web server in a simulation environment, local and global addresses (subnet mask), a routing scenario."),
          simulations: ["internet-weg", "routing", "netzwerk-adressen"],
        },
        {
          code: "B10.2",
          title: L("Brückenkurs: Informationsgesellschaft und Datensicherheit (Klasse 10)", "Bridge course: information society and data security (grade 10)"),
          summary: L("Vigenère-Verfahren und Angriff, Vergleich von Transposition und Substitution, One-Time-Pad, Kerckhoffs-Prinzip, Anwendungen der Verschlüsselung, Datensammlung und Schutz, Konzept der asymmetrischen Verschlüsselung.", "Vigenère cipher and attack, comparing transposition and substitution, one-time pad, Kerckhoffs principle, uses of encryption, data collection and protection, concept of asymmetric encryption."),
          simulations: ["asymmetrische-verschluesselung", "one-time-pad", "vigenere", "transposition", "datenspuren"],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.bildungsplaene-bw.de",
      note: L("Kursstufe Klassen 11/12 laut Schulversuchs-Plan (Schulversuchsfassung, Stand 21.01.2020, gedruckt 2026). Codes BF… für das Basisfach, LF… für das Leistungsfach; im Plan sind beide Fassungen gleich nummeriert, einzelne Kompetenzen sind nur im Leistungsfach. Ob dies die reguläre Kursstufe ist, ist unklar (Entwurf). Jahrgangszählung wie bei Chemie in BW (11–12, G8); im G9 verschiebt sich die Kursstufe auf 12/13.", "Course phase grades 11/12 according to the pilot curriculum (pilot version dated 21.01.2020, printed 2026). Codes BF… for the basic course, LF… for the advanced course; the plan numbers both versions alike, some competences exist only in the advanced course. Whether this is the regular course phase is unclear (draft). Grade count as for chemistry in BW (11–12, 8-year track); in the 9-year track the course phase moves to 12/13."),
      units: [
        {
          code: "BF1",
          title: L("Basisfach: Bitebene", "Basic course: bit level"),
          summary: L("Negative Zahlen im Einer- und Zweierkomplement, Addition und Subtraktion von Hand, Überlauf und Genauigkeit, Merkmale von Codes (Präfixfreiheit, feste oder variable Länge), Huffman-Verfahren mit Baum von Hand.", "Negative numbers in ones and twos complement, addition and subtraction by hand, overflow and precision, features of codes (prefix-free, fixed or variable length), Huffman coding with a tree by hand."),
          simulations: ["binaer-rechnen", "huffman"],
        },
        {
          code: "BF2",
          title: L("Basisfach: Datenstrukturen", "Basic course: data structures"),
          summary: L("Einfach verkettete Listen und Binärbäume implementieren, Graphen als Adjazenzmatrix und Adjazenzliste, Graphbegriffe, abstrakte Datentypen Stack (LIFO) und Queue (FIFO).", "Implementing singly linked lists and binary trees, graphs as adjacency matrix and list, graph terms, abstract data types stack (LIFO) and queue (FIFO)."),
          simulations: ["listen", "stapel-schlange", "binaerbaum", "graphen"],
        },
        {
          code: "BF3",
          title: L("Basisfach: Relationale Datenbanksysteme", "Basic course: relational database systems"),
          summary: L("Komponenten eines Datenbanksystems, relationales Modell, Schlüssel, ER- oder Klassendiagramm modellieren, dritte Normalform, SQL-Abfragen mit Projektion, Selektion und Verbund, Einfügen, Ändern, Löschen.", "Components of a database system, relational model, keys, modelling with ER or class diagrams, third normal form, SQL queries with projection, selection and join, inserting, updating, deleting."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenbank-tabellen"],
        },
        {
          code: "BF4",
          title: L("Basisfach: Strukturierte und objektorientierte Programmierung", "Basic course: structured and object-oriented programming"),
          summary: L("Variablen, Datentypen und Typumwandlung, Zeichenketten, Klassen mit Attributen und Methoden, Referenzen, Zugriffsmodifikatoren und Kapselung, Konstruktoren, Vererbung, Struktogramm und Pseudocode, UML-Klassendiagramme, Kommentieren und Dokumentation.", "Variables, data types and type casts, strings, classes with attributes and methods, references, access modifiers and encapsulation, constructors, inheritance, Nassi-Shneiderman diagrams and pseudocode, UML class diagrams, commenting and documentation."),
          simulations: ["pseudocode-werkstatt", "struktogramm", "objekte-klassen"],
        },
        {
          code: "BF5",
          title: L("Basisfach: Algorithmen auf Datenstrukturen", "Basic course: algorithms on data structures"),
          summary: L("Lineare und binäre Suche, Breiten- und Tiefensuche auf Bäumen, Bubblesort, Selectionsort und Insertionsort, ein rekursives Sortierverfahren (Mergesort oder Quicksort), Laufzeit in O-Notation und Stabilität, kürzeste Wege mit Dijkstra von Hand.", "Linear and binary search, breadth-first and depth-first search on trees, bubble, selection and insertion sort, a recursive sorting method (merge sort or quicksort), running time in big-O and stability, shortest paths with Dijkstra by hand."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen", "laufzeit", "dijkstra"],
        },
        {
          code: "BF6",
          title: L("Basisfach: Rekursion", "Basic course: recursion"),
          summary: L("Rekursive Algorithmen mit Basis und Rekursionsschritt (Türme von Hanoi, Baumtraversierung), Teile-und-herrsche, Implementierung (Fakultät, Fibonacci, Kochsche Schneeflocke).", "Recursive algorithms with base case and recursive step (towers of Hanoi, tree traversal), divide and conquer, implementation (factorial, Fibonacci, Koch snowflake)."),
          simulations: ["rekursion", "merge-sort", "quicksort"],
        },
        {
          code: "BF7",
          title: L("Basisfach: Rechner und Netze", "Basic course: computers and networks"),
          summary: L("Aufbau und Befehlszyklus einer Von-Neumann-Modellmaschine (Busse, Rechenwerk, Register, Steuerwerk, Speicher), Mikroprogramme für Assemblerbefehle in einer Simulationsumgebung.", "Structure and instruction cycle of a von Neumann model machine (buses, ALU, registers, control unit, memory), micro-programs for assembler instructions in a simulation environment."),
          simulations: ["von-neumann-rechner"],
        },
        {
          code: "BF8",
          title: L("Basisfach: Informationsgesellschaft und Datensicherheit", "Basic course: information society and data security"),
          summary: L("Symmetrische und asymmetrische Verschlüsselung im Vergleich, Signatur, Einwegfunktionen, kryptographische Ziele, Public-Key-Infrastrukturen, Datenschutz und Datensicherheit, massenhafte Datenerhebung bewerten.", "Comparing symmetric and asymmetric encryption, signatures, one-way functions, cryptographic goals, public-key infrastructures, data protection and security, assessing mass data collection."),
          simulations: ["asymmetrische-verschluesselung", "hashwert-signatur", "datenspuren", "https-hybrid"],
        },
        {
          code: "BF9",
          title: L("Basisfach: Automaten und formale Sprachen", "Basic course: automata and formal languages"),
          summary: L("Anwendungen von Automaten, endliche Automaten mit und ohne Ausgabe (Mealy), Zustandsdiagramm und Übergangstabelle ineinander überführen, Einsatz in GUI und Protokollen.", "Applications of automata, finite automata with and without output (Mealy), converting between state diagram and transition table, use in GUIs and protocols."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe"],
        },
        {
          code: "BF10",
          title: L("Basisfach: Projektmanagement", "Basic course: project management"),
          summary: L("Projektauftrag, Phasen, Anforderungen und Abnahme, Vorgehensmodelle (agil, iterativ, Wasserfall), Projektentwurf mit Lasten- und Pflichtenheft oder User Stories, eigenes Teilprojekt.", "Project order, phases, requirements and acceptance, process models (agile, iterative, waterfall), project design with requirement specifications or user stories, a sub-project of one’s own."),
          method: true,
        },
        {
          code: "LF1",
          title: L("Leistungsfach: Bitebene", "Advanced course: bit level"),
          summary: L("Zweierkomplement und Rechnen mit Überlauf, Festkommadarstellung, Erweiterung von Textcodierungen (Codepages, Escape), Huffman und LZW von Hand, Hashfunktionen (Nichtumkehrbarkeit, Kollisionen, Integritätsprüfung).", "Twos complement and overflow, fixed-point representation, extending text encodings (code pages, escapes), Huffman and LZW by hand, hash functions (non-invertibility, collisions, integrity checks)."),
          simulations: ["binaer-rechnen", "zeichencodierung", "hashwert-signatur", "huffman"],
        },
        {
          code: "LF2",
          title: L("Leistungsfach: Datenstrukturen", "Advanced course: data structures"),
          summary: L("Zweidimensionale Arrays, verkettete Listen und Binärbäume implementieren, Graphen und Bäume als Spezialfall, ADT Set, Stack und Queue mit Operationen implementieren, Datenstrukturen für Anwendungsfälle (Straßennetz, Klammerausdrücke), Graphalgorithmus mit Bibliothek.", "Two-dimensional arrays, implementing linked lists and binary trees, graphs with trees as a special case, ADT set, implementing stack and queue with operations, data structures for use cases (road network, bracket expressions), a graph algorithm with a library."),
          simulations: ["listen", "stapel-schlange", "binaerbaum", "graphen"],
        },
        {
          code: "LF3",
          title: L("Leistungsfach: Relationale Datenbanksysteme", "Advanced course: relational database systems"),
          summary: L("Wie im Basisfach, zusätzlich Aggregatfunktionen und Gruppierung in SQL-Abfragen sowie ER-Diagramm und UML-Klassendiagramm zur Modellierung.", "As in the basic course, in addition aggregate functions and grouping in SQL queries as well as ER and UML class diagrams for modelling."),
          simulations: ["sql-abfragen", "er-modell", "normalisierung", "datenbank-tabellen"],
        },
        {
          code: "LF4",
          title: L("Leistungsfach: Strukturierte und objektorientierte Programmierung", "Advanced course: structured and object-oriented programming"),
          summary: L("Wie im Basisfach, zusätzlich Nullpointerfehler, Klassen- und Objektmitglieder, Lebenszyklus von Objekten, generische Typen, Collections und Iteration, Polymorphie, abstrakte Klassen.", "As in the basic course, in addition null pointer errors, class and object members, object life cycle, generic types, collections and iteration, polymorphism, abstract classes."),
          simulations: ["pseudocode-werkstatt", "struktogramm", "objekte-klassen"],
        },
        {
          code: "LF5",
          title: L("Leistungsfach: Algorithmen auf Datenstrukturen", "Advanced course: algorithms on data structures"),
          summary: L("Traversierung von Binärbäumen (Inorder, Preorder, Postorder), Suchen und Sortieren mit Implementierung, nicht vergleichsbasierte Sortierverfahren, Breiten- und Tiefensuche auf Graphen, minimaler Spannbaum (Prim, Kruskal) und kürzeste Wege (Dijkstra, Bellman-Ford), Problemklassen und Näherungsverfahren (Greedy).", "Traversal of binary trees (in-, pre-, post-order), searching and sorting with implementation, non-comparison sorting, breadth-first and depth-first search on graphs, minimum spanning tree (Prim, Kruskal) and shortest paths (Dijkstra, Bellman-Ford), problem classes and approximations (greedy)."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen", "laufzeit", "binaerbaum", "graphen", "dijkstra", "handlungsreisender"],
        },
        {
          code: "LF6",
          title: L("Leistungsfach: Rekursion", "Advanced course: recursion"),
          summary: L("Wie im Basisfach, zusätzlich Rekursionsabläufe am Aufrufstapel und Baum darstellen, iterativ und rekursiv vergleichen, Backtracking (Acht-Damen-Problem).", "As in the basic course, in addition showing recursion on the call stack and as a tree, comparing iterative and recursive solutions, backtracking (eight queens)."),
          simulations: ["rekursion"],
        },
        {
          code: "LF7",
          title: L("Leistungsfach: Rechner und Netze", "Advanced course: computers and networks"),
          summary: L("Schaltnetze aus Gattern, Halb- und Volladdierer, Mehrbitaddierer, SR- und D-Latch, boolesche Algebra, Normalformen, Vereinfachen mit KV-Diagrammen, Von-Neumann-Modellmaschine, Mikroprogramme und Assemblerprogramme, Paketvermittlung, Schichtenmodell (TCP/IP), Sequenzdiagramme.", "Circuits from gates, half and full adders, multi-bit adders, SR and D latches, Boolean algebra, normal forms, simplifying with Karnaugh maps, von Neumann model machine, micro-programs and assembler programs, packet switching, layer model (TCP/IP), sequence diagrams."),
          simulations: ["logikgatter", "addierer", "flipflop", "routing", "von-neumann-rechner", "schichtenmodell", "aussagenlogik"],
        },
        {
          code: "LF8",
          title: L("Leistungsfach: Informationsgesellschaft und Datensicherheit", "Advanced course: information society and data security"),
          summary: L("Wie im Basisfach, zusätzlich kryptologische Hashfunktionen, digitale Zertifikate und Vertrauensmodelle, Angriffe wie SQL-Injection, DDoS und Phishing, Schutzmaßnahmen.", "As in the basic course, in addition cryptographic hash functions, digital certificates and trust models, attacks such as SQL injection, DDoS and phishing, protective measures."),
          simulations: ["asymmetrische-verschluesselung", "phishing", "hashwert-signatur", "datenspuren", "https-hybrid"],
        },
        {
          code: "LF9",
          title: L("Leistungsfach: Automaten und formale Sprachen", "Advanced course: automata and formal languages"),
          summary: L("Formale Sprachen, Syntax und Semantik, Syntaxdiagramme, Grammatiken (auch EBNF), Wortproblem und Ableitung, deterministische endliche Automaten, reguläre Grammatiken und Ausdrücke, Grenzen regulärer Sprachen, Kellerautomaten und kontextfreie Grammatiken, Chomsky-Hierarchie.", "Formal languages, syntax and semantics, syntax diagrams, grammars (also EBNF), word problem and derivation, deterministic finite automata, regular grammars and expressions, limits of regular languages, pushdown automata and context-free grammars, Chomsky hierarchy."),
          simulations: ["endliche-automaten", "grammatiken", "kellerautomat"],
        },
        {
          code: "LF10",
          title: L("Leistungsfach: Projektmanagement", "Advanced course: project management"),
          summary: L("Projektmanagement mit Vorgehensmodellen und ein Projekt, das Datenbanken, formale Sprachen, Automaten oder Kryptographie verbindet.", "Project management with process models and a project linking databases, formal languages, automata or cryptography."),
          method: true,
        },
      ],
    },
  ],
};
