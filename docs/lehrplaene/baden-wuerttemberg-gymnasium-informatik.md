# Baden-Württemberg · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Kursstufe (Oberstufe) |
|---|---|---|
| Bundesland | Baden-Württemberg | Baden-Württemberg |
| Schulart | Gymnasium (Normalform und Aufbauform mit Internat) | Gymnasium, Kursstufe |
| Fach | Aufbaukurs Informatik (Klasse 7), Profilfach Informatik, Mathematik, Physik (IMP, Klassen 8–10), Brückenkurs Informatik (Klassen 9/10) | Informatik als Basisfach oder Leistungsfach |
| Quelle | „Bildungsplan des Gymnasiums – Aufbaukurs Informatik“ (Datei `Baden-Wuerttemberg_Informatik_Gymnasium_Aufbaukurs_Klasse_7.pdf`); „Bildungsplan 2016 – Informatik, Mathematik, Physik (IMP) – Profilfach“ (Datei `Baden-Wuerttemberg_Informatik_Gymnasium_Imp_Klasse_8-10.pdf`); „Bildungsplan 2016 – Informatik (Schulversuch)“ mit Brückenkurs 9/10 (Datei `Baden-Wuerttemberg_Informatik_Gymnasium_Schulversuch_Informatik.pdf`) | „Informatik (Schulversuch)“, Abschnitte 3.2 (Basisfach) und 3.3 (Leistungsfach) |
| Stand | Aufbaukurs: Amtsblatt vom 28.07.2017; IMP: Bildungsplan 2016; Schulversuchsfassung: Stand 21.01.2020 (Datei 2026 gedruckt) | Schulversuchsfassung, Stand 21.01.2020 |
| Link | https://www.bildungsplaene-bw.de (Bildungsplanportal des Landes; kein Direktlink zu den Dateien) | ebenso |
| G8/G9 | Plan des G8; Klassen 8 bis 10 getrennt nach Klassenstufe (IMP) | Kursstufe 11/12 (G8); im G9 wäre sie 12/13 |
| Pflicht/Wahl | Klasse 7: Pflichtfach in allen Schularten (laut Schulversuchs-Plan). Klassen 8–10: IMP ist ein wählbares Profilfach (4 Jahreswochenstunden Informatik über drei Jahre); der Brückenkurs hat 2 Jahreswochenstunden (einstündig in 9 und 10 oder zweistündig in 10) | Basis- oder Leistungsfach |
| Stunden | siehe links; der Aufbaukurs nennt keine Stundenzahl | im Plan nicht angegeben |
| Struktur | je Klasse vier Inhaltsbereiche (Daten und Codierung, Algorithmen, Rechner und Netze, Informationsgesellschaft und Datensicherheit) mit nummerierten Teilkompetenzen | je Fach zehn Themenbereiche (Bitebene, Datenstrukturen, Datenbanken, Programmierung, Algorithmen, Rekursion, Rechner und Netze, Datensicherheit, Automaten und Sprachen, Projektmanagement); gleiche Nummerierung in Basis- und Leistungsfach |

**Themen mit Simulationspotenzial:**
- Binärsystem 0–255, Hexadezimal, Zweierkomplement, Überlauf, Datenmengen
- Alltagscodes (Barcode, EAN, IBAN), Prüfziffern und Fehlererkennung
- Kompression: Lauflängencodierung, Huffman, LZW
- Abtasten und Quantisieren, Bitmaps (Kontrast, Weichzeichnen)
- Caesar, Vigenère, Skytale, One-Time-Pad, Häufigkeitsanalyse; asymmetrische Verschlüsselung, RSA mit kleinen Zahlen, Hashwert und Signatur
- Programmieren mit Variablen, Arrays, Unterprogrammen, Rekursion (Hanoi, Koch-Schneeflocke)
- Sortieren und Suchen, Dijkstra, Breiten- und Tiefensuche, Binärbäume, Stack und Queue
- Gatter, Schaltnetze, Addierer, Latch und Flipflop, Von-Neumann-Rechner und Assembler
- lokales Netz, DNS, Subnetz, Routing, Schichtenmodell
- SQL, ER-Diagramm, Normalform; endliche Automaten, Kellerautomaten, Grammatiken

**Stufenlogik der Quellen:** Klasse 7 ist Pflicht für alle. Wer in der Kursstufe Informatik belegen will, muss entweder das Profilfach IMP (Klassen 8–10) oder den Brückenkurs (9/10) besucht haben. Der Plan der Kursstufe stammt aus dem Schulversuch.

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet.
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

> Codes sind eigene Kürzel. 7.x: Aufbaukurs; 8.x, 9.x, 10.x: Profilfach IMP (Informatik); .M: informatiknahe Mathematik-Teile von IMP; .P: Physik-Teile von IMP; B9.x, B10.x: Brückenkurs; BF…: Basisfach; LF…: Leistungsfach. Die Überschriften der Lernbereiche sind zusammenfassende eigene Formulierungen.

## Jahrgangsstufe 7  
Jahrgangsstufe(n) im JSON: 7  
(Quelle: Bildungsplan 2016 Aufbaukurs Informatik, Klasse 7 (Amtsblatt 28.07.2017); Link: https://www.bildungsplaene-bw.de)

> Aufbaukurs Informatik: Pflichtfach in Klasse 7 in allen Schularten (laut Schulversuchs-Plan). Die vier Lernbereiche des Plans sind hier unverändert als 7.1 bis 7.4 gezählt; der Plan nennt keine Stundenzahl.

### 7.1 Daten und Codierung
*EN: Data and coding*

- Kurz (DE): Alltagscodierungen (KFZ-Kennzeichen, Barcode, Morsecode), Binärsystem im Bereich 0–255, Bitfolgen als Zahlen, Texte und Bilder als Bitfolgen, Datenmengen in Bit und Byte, Zusammenhang von Zeichenvorrat, Codelänge und Zahl der Codewörter.
- Kurz (EN): Everyday codes (number plates, barcodes, Morse), the binary system in the range 0–255, bit strings as numbers, text and images as bit strings, data quantities in bits and bytes, relation of alphabet size, code length and number of code words.

### 7.2 Algorithmen
*EN: Algorithms*

- Kurz (DE): Algorithmen aus dem Alltag, Anweisung, Sequenz, Schleife, Verzweigung und Bedingung, Variablen als Wertespeicher, Flussdiagramme lesen, Umsetzung in einer visuellen Programmierumgebung, Code schrittweise nachvollziehen und testen.
- Kurz (EN): Everyday algorithms, instruction, sequence, loop, branch and condition, variables as value stores, reading flow charts, implementing in a visual programming environment, tracing and testing code step by step.

### 7.3 Rechner und Netze
*EN: Computers and networks*

- Kurz (DE): Aufbau lokaler Netze und des Internets (Knoten, Verbindungen, Weiterleitung), Ablauf Anfrage Client und Antwort Server, Datenspeicherung lokal, im Schulnetz und in der Cloud im Vergleich.
- Kurz (EN): Structure of local networks and the internet (nodes, links, forwarding), request by client and response by server, comparing storage locally, in the school network and in the cloud.

### 7.4 Informationsgesellschaft und Datensicherheit
*EN: Information society and data security*

- Kurz (DE): Schutzziele Verfügbarkeit, Vertraulichkeit und Integrität, Cäsar- und monoalphabetische Verschlüsselung samt Angriffen (Brute Force, Häufigkeitsanalyse), Datenschutz, Recht am Bild, Urheberrecht, personenbezogene Daten bei Diensten.
- Kurz (EN): Protection goals availability, confidentiality and integrity, Caesar and monoalphabetic encryption with attacks (brute force, frequency analysis), data protection, image rights, copyright, personal data in services.

## Jahrgangsstufe 8  
Jahrgangsstufe(n) im JSON: 8  
(Quelle: Bildungsplan 2016 Profilfach IMP, Klassen 8–10, Klasse 8; Link: https://www.bildungsplaene-bw.de)

> Profilfach Informatik, Mathematik, Physik (IMP), Klassen 8–10, mit 4 Jahreswochenstunden Informatik über drei Jahre. Hier erfasst sind der Informatik-Teil (Codes 8.1 bis 8.4) und die informatiknahen Mathematik-Teile (M); die Physik-Teile zu Optik und Astronomie sind nicht erfasst. Entwurf, bitte am Lehrplan prüfen.

### 8.1 IMP Informatik: Daten und Codierung
*EN: IMP computer science: data and coding*

- Kurz (DE): Fehlererkennung und Fehlerkorrektur (Redundanz, Prüfsumme, EAN), Güte von Verfahren bei Einbit-, Zweibit- und Zahlendreherfehlern, Strukturen Liste, Baum und Graph im Alltag.
- Kurz (EN): Error detection and correction (redundancy, checksum, EAN), quality of methods for single-bit, two-bit and transposition errors, list, tree and graph structures in daily life.

### 8.2 IMP Informatik: Algorithmen
*EN: IMP computer science: algorithms*

- Kurz (DE): Logische Verknüpfungen in Bedingungen, Zufallszahlen, indexbasierte Datenstruktur (Feld) mit Füllen, Maximumsuche und Summe, Unterprogramme, Testfälle, kleines Softwareprojekt (Spiel, App, Robotik).
- Kurz (EN): Logical operators in conditions, random numbers, index-based data structure (array) with filling, maximum search and sum, subprograms, test cases, a small software project (game, app, robotics).

### 8.3 IMP Informatik: Rechner und Netze
*EN: IMP computer science: computers and networks*

- Kurz (DE): Aufbau eines lokalen Netzes, eindeutige Adressierung, paketorientierte Übertragung, Protokolle, Namensauflösung (DNS), lokales Netz mit DNS und Webserver in einer Simulationsumgebung, eigene Webseiten mit Links.
- Kurz (EN): Structure of a local network, unique addressing, packet-oriented transmission, protocols, name resolution (DNS), a local network with DNS and web server in a simulation environment, own web pages with links.

### 8.4 IMP Informatik: Informationsgesellschaft und Datensicherheit
*EN: IMP computer science: information society and data security*

- Kurz (DE): Vigenère-Verfahren und Angriff darauf, Transposition (Skytale), One-Time-Pad als absolut sicheres Verfahren, Kerckhoffs-Prinzip, moderne symmetrische Verfahren, Verschlüsseln eigener Daten, Datensammlung (Tracking, Cookies) und Schutz.
- Kurz (EN): Vigenère cipher and an attack on it, transposition (scytale), the one-time pad as absolutely secure, Kerckhoffs principle, modern symmetric methods, encrypting own data, data collection (tracking, cookies) and protection.

### 8.M1 IMP Mathematik: Mathematische Grundlagen der Kryptologie
*EN: IMP mathematics: mathematical foundations of cryptology*

- Kurz (DE): Dezimal-, Binär- und Hexadezimalsystem, Umwandeln, Addition und eine weitere Rechenart im Binärsystem, Teilbarkeitsregeln, Primfaktorzerlegung, Teilermenge.
- Kurz (EN): Decimal, binary and hexadecimal systems, converting, addition and a further operation in binary, divisibility rules, prime factorisation, set of divisors.

### 8.M2 IMP Mathematik: Aussagenlogik und Graphen
*EN: IMP mathematics: propositional logic and graphs*

- Kurz (DE): Graphbegriffe (Knoten, Kanten, Euler- und Hamilton-Wege), Königsberger Brücken, einfache Handlungsreisenden-Probleme, bewertete Graphen, systematisches Lösen von Logikrätseln.
- Kurz (EN): Graph terms (nodes, edges, Euler and Hamilton paths), Königsberg bridges, simple travelling-salesman problems, weighted graphs, solving logic puzzles systematically.

## Jahrgangsstufe 9  
Jahrgangsstufe(n) im JSON: 9  
(Quelle: Bildungsplan 2016 Profilfach IMP, Klassen 8–10, Klasse 9; Schulversuch Brückenkurs 9/10; Link: https://www.bildungsplaene-bw.de)

> Codes 9.x: Profilfach IMP (Informatik, informatiknahe Mathematik und Physik). Codes B9.x und B10.x: Brückenkurs Informatik als Weg in die Kursstufe (insgesamt 2 Jahreswochenstunden, einstündig in 9 und 10 oder zweistündig in 10), aus dem Schulversuchs-Plan. Entwurf, bitte am Lehrplan prüfen.

### 9.1 IMP Informatik: Daten und Codierung
*EN: IMP computer science: data and coding*

- Kurz (DE): Digitalisierung analoger Signale (Abtastrate, Samplingtiefe, Datenmenge), verlustfreie und verlustbehaftete Kompression, Lauflängencodierung von Hand, kürzeste Wege und Dijkstra-Algorithmus, Brute Force als ungeeignet.
- Kurz (EN): Digitising analogue signals (sampling rate, sampling depth, data quantity), lossless and lossy compression, run-length encoding by hand, shortest paths and Dijkstra algorithm, brute force as unsuitable.

### 9.2 IMP Informatik: Algorithmen (textuelle Programmiersprache)
*EN: IMP computer science: algorithms (text-based language)*

- Kurz (DE): Umstieg auf eine textuelle Programmiersprache: Datentypen, Zufallszahlen, Arrays mit Maximumsuche, Summe und Bubblesort, Unterprogramme mit Parametern, Testroutinen, syntaktische und semantische Fehler, Debugging, Dateien lesen und schreiben.
- Kurz (EN): Switching to a text-based language: data types, random numbers, arrays with maximum search, sum and bubble sort, subprograms with parameters, test routines, syntactic and semantic errors, debugging, reading and writing files.

### 9.3 IMP Informatik: Informationsgesellschaft und Datensicherheit
*EN: IMP computer science: information society and data security*

- Kurz (DE): Ursachen von Datenverlust, Datensicherung mit Vollbackup, inkrementellem und differentiellem Backup, eigene Backupstrategie entwerfen.
- Kurz (EN): Causes of data loss, backup methods (full, incremental, differential), designing a backup strategy.

### 9.M1 IMP Mathematik: Mathematische Grundlagen der Kryptologie (Modulo)
*EN: IMP mathematics: mathematical foundations of cryptology (modulo)*

- Kurz (DE): Modulo-Operation und Kongruenz, Prüfziffern bei ISBN, EAN und IBAN bestimmen und prüfen, Grenzen der Fehlererkennung.
- Kurz (EN): Modulo operation and congruence, determining and checking check digits for ISBN, EAN and IBAN, limits of error detection.

### 9.M2 IMP Mathematik: Aussagenlogik und Graphen (Wahrheitstafeln)
*EN: IMP mathematics: propositional logic and graphs (truth tables)*

- Kurz (DE): Wahrheitstafeln für UND, ODER, NICHT, Subjunktion und Äquivalenz, zusammengesetzte Aussagen, Logikrätsel mit bis zu vier Aussagenvariablen.
- Kurz (EN): Truth tables for AND, OR, NOT, implication and equivalence, compound statements, logic puzzles with up to four variables.

### 9.P1 IMP Physik: Elektrodynamik und Informationsverarbeitung
*EN: IMP physics: electrodynamics and information processing*

- Kurz (DE): Logische Schaltungen mit UND und ODER (zum Beispiel mit Relais), Leitungsvorgänge in Halbleitern, Diode, Transistor als Schalter und Verstärker, Sensoren aus Alltagsgeräten.
- Kurz (EN): Logic circuits with AND and OR (for example with relays), conduction in semiconductors, diode, transistor as switch and amplifier, sensors in everyday devices.

### 9.P2 IMP Physik: Computergestützte Physik
*EN: IMP physics: computer-aided physics*

- Kurz (DE): Physikalische Abhängigkeiten und zeitliche Abläufe (Abkühlen, Ausfließen) mit Tabellenkalkulation oder visueller Programmierung iterativ modellieren und mit Messwerten vergleichen.
- Kurz (EN): Modelling physical dependencies and time processes (cooling, outflow) iteratively with spreadsheets or visual programming and comparing with measurements.

### B9.1 Brückenkurs: Daten und Codierung (Klasse 9, falls einstündig)
*EN: Bridge course: data and coding (grade 9, if taught one hour)*

- Kurz (DE): Hexadezimalsystem, Umrechnung zwischen Hexadezimal, Binär und Dezimal, Datenreduktion, Lauflängencodierung, Einsatzbereiche von Kompression.
- Kurz (EN): Hexadecimal system, converting between hexadecimal, binary and decimal, data reduction, run-length encoding, areas of use for compression.

### B9.2 Brückenkurs: Algorithmen (Klasse 9/10)
*EN: Bridge course: algorithms (grades 9/10)*

- Kurz (DE): Textuelle Programmierung mit Variablen, Datentypen, Wahrheitstafeln für Bedingungen, Zufallszahlen, Unterprogrammen, Arrays und Bubblesort, Fehlerarten, Debugger, Dateien, Benutzereingaben und einfache grafische Oberfläche.
- Kurz (EN): Text-based programming with variables, data types, truth tables for conditions, random numbers, subprograms, arrays and bubble sort, kinds of errors, debugger, files, user input and a simple graphical interface.

## Jahrgangsstufe 10  
Jahrgangsstufe(n) im JSON: 10  
(Quelle: Bildungsplan 2016 Profilfach IMP, Klassen 8–10, Klasse 10; Schulversuch Brückenkurs 9/10; Link: https://www.bildungsplaene-bw.de)

> Codes 10.x: Profilfach IMP (ohne die Physik-Teile zu Mechanik und Himmelsmechanik). Codes B10.x: Brückenkurs Informatik, wie in Klasse 9. Entwurf, bitte am Lehrplan prüfen.

### 10.1 IMP Informatik: Algorithmen
*EN: IMP computer science: algorithms*

- Kurz (DE): Mehrdimensionale Arrays für Bilddaten (Bitmaps), Algorithmen zur Bildbearbeitung (Grauwerte zählen, Kontrast, Weichzeichnen), interaktives Programm mit einfacher grafischer Oberfläche.
- Kurz (EN): Multidimensional arrays for image data (bitmaps), image-processing algorithms (counting grey values, contrast, blurring), an interactive program with a simple graphical interface.

### 10.2 IMP Informatik: Schaltnetze, Speicher und Netzwerke
*EN: IMP computer science: circuits, memory and networks*

- Kurz (DE): Gatter AND, OR, NOT, NAND, NOR, XOR, Schaltnetze und Wahrheitstafeln, Halb- und Volladdierer bis Mehrbitaddierer, bistabile Bauteile (Latch, Flipflop), Subnetze, Routing und Namensauflösung in Simulationsumgebungen.
- Kurz (EN): Gates AND, OR, NOT, NAND, NOR, XOR, circuits and truth tables, half and full adders up to multi-bit adders, bistable components (latch, flip-flop), subnets, routing and name resolution in simulation environments.

### 10.3 IMP Informatik: Asymmetrische Verschlüsselung
*EN: IMP computer science: asymmetric encryption*

- Kurz (DE): Schlüsselaustausch mit öffentlichem und privatem Schlüssel, Signieren, Vergleich mit symmetrischen Verfahren, Zertifizierung gegen Man-in-the-Middle, Arbeiten mit einem didaktischen Werkzeug.
- Kurz (EN): Key exchange with public and private keys, signing, comparison with symmetric methods, certification against man-in-the-middle attacks, working with a didactic tool.

### 10.M1 IMP Mathematik: Mathematische Grundlagen der Kryptologie (RSA)
*EN: IMP mathematics: mathematical foundations of cryptology (RSA)*

- Kurz (DE): Modulare Arithmetik, Kongruenzgleichungen mit dem euklidischen Algorithmus, Cäsar als modulare Addition, modulare Multiplikation und Inverse, Einwegfunktion Primfaktorprodukt, modulares Potenzieren, RSA an kleinen Beispielen.
- Kurz (EN): Modular arithmetic, congruence equations with the Euclidean algorithm, Caesar as modular addition, modular multiplication and inverses, one-way function product of primes, modular exponentiation, RSA with small examples.

### 10.M2 IMP Mathematik: Aussagenlogik und Graphen (Beweisen)
*EN: IMP mathematics: propositional logic and graphs (proving)*

- Kurz (DE): Umkehrung und Kontraposition, De Morgansche Regeln mit Wahrheitstafeln, zusammengesetzte Aussagen, Beweis durch Kontraposition.
- Kurz (EN): Converse and contrapositive, De Morgan rules with truth tables, compound statements, proof by contraposition.

### B10.1 Brückenkurs: Rechner und Netze (Klasse 10)
*EN: Bridge course: computers and networks (grade 10)*

- Kurz (DE): Lokales Netz mit Komponenten, Adressierung, Namensauflösung per DNS, Netz mit Webserver in einer Simulationsumgebung, lokale und globale Adressen (Subnetzmaske), Routingszenario.
- Kurz (EN): Local network with components, addressing, name resolution via DNS, a network with web server in a simulation environment, local and global addresses (subnet mask), a routing scenario.

### B10.2 Brückenkurs: Informationsgesellschaft und Datensicherheit (Klasse 10)
*EN: Bridge course: information society and data security (grade 10)*

- Kurz (DE): Vigenère-Verfahren und Angriff, Vergleich von Transposition und Substitution, One-Time-Pad, Kerckhoffs-Prinzip, Anwendungen der Verschlüsselung, Datensammlung und Schutz, Konzept der asymmetrischen Verschlüsselung.
- Kurz (EN): Vigenère cipher and attack, comparing transposition and substitution, one-time pad, Kerckhoffs principle, uses of encryption, data collection and protection, concept of asymmetric encryption.

## Jahrgangsstufe 11–12  
Jahrgangsstufe(n) im JSON: 11–12  
(Quelle: Bildungsplan 2016 Informatik (Schulversuch), Stand 21.01.2020, Klassen 11/12 (Basisfach und Leistungsfach); Link: https://www.bildungsplaene-bw.de)

> Kursstufe Klassen 11/12 laut Schulversuchs-Plan (Schulversuchsfassung, Stand 21.01.2020, gedruckt 2026). Codes BF… für das Basisfach, LF… für das Leistungsfach; im Plan sind beide Fassungen gleich nummeriert, einzelne Kompetenzen sind nur im Leistungsfach. Ob dies die reguläre Kursstufe ist, ist unklar (Entwurf). Jahrgangszählung wie bei Chemie in BW (11–12, G8); im G9 verschiebt sich die Kursstufe auf 12/13.

### BF1 Basisfach: Bitebene
*EN: Basic course: bit level*

- Kurz (DE): Negative Zahlen im Einer- und Zweierkomplement, Addition und Subtraktion von Hand, Überlauf und Genauigkeit, Merkmale von Codes (Präfixfreiheit, feste oder variable Länge), Huffman-Verfahren mit Baum von Hand.
- Kurz (EN): Negative numbers in ones and twos complement, addition and subtraction by hand, overflow and precision, features of codes (prefix-free, fixed or variable length), Huffman coding with a tree by hand.

### BF2 Basisfach: Datenstrukturen
*EN: Basic course: data structures*

- Kurz (DE): Einfach verkettete Listen und Binärbäume implementieren, Graphen als Adjazenzmatrix und Adjazenzliste, Graphbegriffe, abstrakte Datentypen Stack (LIFO) und Queue (FIFO).
- Kurz (EN): Implementing singly linked lists and binary trees, graphs as adjacency matrix and list, graph terms, abstract data types stack (LIFO) and queue (FIFO).

### BF3 Basisfach: Relationale Datenbanksysteme
*EN: Basic course: relational database systems*

- Kurz (DE): Komponenten eines Datenbanksystems, relationales Modell, Schlüssel, ER- oder Klassendiagramm modellieren, dritte Normalform, SQL-Abfragen mit Projektion, Selektion und Verbund, Einfügen, Ändern, Löschen.
- Kurz (EN): Components of a database system, relational model, keys, modelling with ER or class diagrams, third normal form, SQL queries with projection, selection and join, inserting, updating, deleting.

### BF4 Basisfach: Strukturierte und objektorientierte Programmierung
*EN: Basic course: structured and object-oriented programming*

- Kurz (DE): Variablen, Datentypen und Typumwandlung, Zeichenketten, Klassen mit Attributen und Methoden, Referenzen, Zugriffsmodifikatoren und Kapselung, Konstruktoren, Vererbung, Struktogramm und Pseudocode, UML-Klassendiagramme, Kommentieren und Dokumentation.
- Kurz (EN): Variables, data types and type casts, strings, classes with attributes and methods, references, access modifiers and encapsulation, constructors, inheritance, Nassi-Shneiderman diagrams and pseudocode, UML class diagrams, commenting and documentation.

### BF5 Basisfach: Algorithmen auf Datenstrukturen
*EN: Basic course: algorithms on data structures*

- Kurz (DE): Lineare und binäre Suche, Breiten- und Tiefensuche auf Bäumen, Bubblesort, Selectionsort und Insertionsort, ein rekursives Sortierverfahren (Mergesort oder Quicksort), Laufzeit in O-Notation und Stabilität, kürzeste Wege mit Dijkstra von Hand.
- Kurz (EN): Linear and binary search, breadth-first and depth-first search on trees, bubble, selection and insertion sort, a recursive sorting method (merge sort or quicksort), running time in big-O and stability, shortest paths with Dijkstra by hand.

### BF6 Basisfach: Rekursion
*EN: Basic course: recursion*

- Kurz (DE): Rekursive Algorithmen mit Basis und Rekursionsschritt (Türme von Hanoi, Baumtraversierung), Teile-und-herrsche, Implementierung (Fakultät, Fibonacci, Kochsche Schneeflocke).
- Kurz (EN): Recursive algorithms with base case and recursive step (towers of Hanoi, tree traversal), divide and conquer, implementation (factorial, Fibonacci, Koch snowflake).

### BF7 Basisfach: Rechner und Netze
*EN: Basic course: computers and networks*

- Kurz (DE): Aufbau und Befehlszyklus einer Von-Neumann-Modellmaschine (Busse, Rechenwerk, Register, Steuerwerk, Speicher), Mikroprogramme für Assemblerbefehle in einer Simulationsumgebung.
- Kurz (EN): Structure and instruction cycle of a von Neumann model machine (buses, ALU, registers, control unit, memory), micro-programs for assembler instructions in a simulation environment.

### BF8 Basisfach: Informationsgesellschaft und Datensicherheit
*EN: Basic course: information society and data security*

- Kurz (DE): Symmetrische und asymmetrische Verschlüsselung im Vergleich, Signatur, Einwegfunktionen, kryptographische Ziele, Public-Key-Infrastrukturen, Datenschutz und Datensicherheit, massenhafte Datenerhebung bewerten.
- Kurz (EN): Comparing symmetric and asymmetric encryption, signatures, one-way functions, cryptographic goals, public-key infrastructures, data protection and security, assessing mass data collection.

### BF9 Basisfach: Automaten und formale Sprachen
*EN: Basic course: automata and formal languages*

- Kurz (DE): Anwendungen von Automaten, endliche Automaten mit und ohne Ausgabe (Mealy), Zustandsdiagramm und Übergangstabelle ineinander überführen, Einsatz in GUI und Protokollen.
- Kurz (EN): Applications of automata, finite automata with and without output (Mealy), converting between state diagram and transition table, use in GUIs and protocols.

### BF10 Basisfach: Projektmanagement *(Methode)*
*EN: Basic course: project management*

- Kurz (DE): Projektauftrag, Phasen, Anforderungen und Abnahme, Vorgehensmodelle (agil, iterativ, Wasserfall), Projektentwurf mit Lasten- und Pflichtenheft oder User Stories, eigenes Teilprojekt.
- Kurz (EN): Project order, phases, requirements and acceptance, process models (agile, iterative, waterfall), project design with requirement specifications or user stories, a sub-project of one’s own.

### LF1 Leistungsfach: Bitebene
*EN: Advanced course: bit level*

- Kurz (DE): Zweierkomplement und Rechnen mit Überlauf, Festkommadarstellung, Erweiterung von Textcodierungen (Codepages, Escape), Huffman und LZW von Hand, Hashfunktionen (Nichtumkehrbarkeit, Kollisionen, Integritätsprüfung).
- Kurz (EN): Twos complement and overflow, fixed-point representation, extending text encodings (code pages, escapes), Huffman and LZW by hand, hash functions (non-invertibility, collisions, integrity checks).

### LF2 Leistungsfach: Datenstrukturen
*EN: Advanced course: data structures*

- Kurz (DE): Zweidimensionale Arrays, verkettete Listen und Binärbäume implementieren, Graphen und Bäume als Spezialfall, ADT Set, Stack und Queue mit Operationen implementieren, Datenstrukturen für Anwendungsfälle (Straßennetz, Klammerausdrücke), Graphalgorithmus mit Bibliothek.
- Kurz (EN): Two-dimensional arrays, implementing linked lists and binary trees, graphs with trees as a special case, ADT set, implementing stack and queue with operations, data structures for use cases (road network, bracket expressions), a graph algorithm with a library.

### LF3 Leistungsfach: Relationale Datenbanksysteme
*EN: Advanced course: relational database systems*

- Kurz (DE): Wie im Basisfach, zusätzlich Aggregatfunktionen und Gruppierung in SQL-Abfragen sowie ER-Diagramm und UML-Klassendiagramm zur Modellierung.
- Kurz (EN): As in the basic course, in addition aggregate functions and grouping in SQL queries as well as ER and UML class diagrams for modelling.

### LF4 Leistungsfach: Strukturierte und objektorientierte Programmierung
*EN: Advanced course: structured and object-oriented programming*

- Kurz (DE): Wie im Basisfach, zusätzlich Nullpointerfehler, Klassen- und Objektmitglieder, Lebenszyklus von Objekten, generische Typen, Collections und Iteration, Polymorphie, abstrakte Klassen.
- Kurz (EN): As in the basic course, in addition null pointer errors, class and object members, object life cycle, generic types, collections and iteration, polymorphism, abstract classes.

### LF5 Leistungsfach: Algorithmen auf Datenstrukturen
*EN: Advanced course: algorithms on data structures*

- Kurz (DE): Traversierung von Binärbäumen (Inorder, Preorder, Postorder), Suchen und Sortieren mit Implementierung, nicht vergleichsbasierte Sortierverfahren, Breiten- und Tiefensuche auf Graphen, minimaler Spannbaum (Prim, Kruskal) und kürzeste Wege (Dijkstra, Bellman-Ford), Problemklassen und Näherungsverfahren (Greedy).
- Kurz (EN): Traversal of binary trees (in-, pre-, post-order), searching and sorting with implementation, non-comparison sorting, breadth-first and depth-first search on graphs, minimum spanning tree (Prim, Kruskal) and shortest paths (Dijkstra, Bellman-Ford), problem classes and approximations (greedy).

### LF6 Leistungsfach: Rekursion
*EN: Advanced course: recursion*

- Kurz (DE): Wie im Basisfach, zusätzlich Rekursionsabläufe am Aufrufstapel und Baum darstellen, iterativ und rekursiv vergleichen, Backtracking (Acht-Damen-Problem).
- Kurz (EN): As in the basic course, in addition showing recursion on the call stack and as a tree, comparing iterative and recursive solutions, backtracking (eight queens).

### LF7 Leistungsfach: Rechner und Netze
*EN: Advanced course: computers and networks*

- Kurz (DE): Schaltnetze aus Gattern, Halb- und Volladdierer, Mehrbitaddierer, SR- und D-Latch, boolesche Algebra, Normalformen, Vereinfachen mit KV-Diagrammen, Von-Neumann-Modellmaschine, Mikroprogramme und Assemblerprogramme, Paketvermittlung, Schichtenmodell (TCP/IP), Sequenzdiagramme.
- Kurz (EN): Circuits from gates, half and full adders, multi-bit adders, SR and D latches, Boolean algebra, normal forms, simplifying with Karnaugh maps, von Neumann model machine, micro-programs and assembler programs, packet switching, layer model (TCP/IP), sequence diagrams.

### LF8 Leistungsfach: Informationsgesellschaft und Datensicherheit
*EN: Advanced course: information society and data security*

- Kurz (DE): Wie im Basisfach, zusätzlich kryptologische Hashfunktionen, digitale Zertifikate und Vertrauensmodelle, Angriffe wie SQL-Injection, DDoS und Phishing, Schutzmaßnahmen.
- Kurz (EN): As in the basic course, in addition cryptographic hash functions, digital certificates and trust models, attacks such as SQL injection, DDoS and phishing, protective measures.

### LF9 Leistungsfach: Automaten und formale Sprachen
*EN: Advanced course: automata and formal languages*

- Kurz (DE): Formale Sprachen, Syntax und Semantik, Syntaxdiagramme, Grammatiken (auch EBNF), Wortproblem und Ableitung, deterministische endliche Automaten, reguläre Grammatiken und Ausdrücke, Grenzen regulärer Sprachen, Kellerautomaten und kontextfreie Grammatiken, Chomsky-Hierarchie.
- Kurz (EN): Formal languages, syntax and semantics, syntax diagrams, grammars (also EBNF), word problem and derivation, deterministic finite automata, regular grammars and expressions, limits of regular languages, pushdown automata and context-free grammars, Chomsky hierarchy.

### LF10 Leistungsfach: Projektmanagement *(Methode)*
*EN: Advanced course: project management*

- Kurz (DE): Projektmanagement mit Vorgehensmodellen und ein Projekt, das Datenbanken, formale Sprachen, Automaten oder Kryptographie verbindet.
- Kurz (EN): Project management with process models and a project linking databases, formal languages, automata or cryptography.

# Teil C – JSON

Siehe `baden-wuerttemberg-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- Klassen 5/6: Informatik gibt es dort nicht als eigenes Fach; Inhalte stehen im Fächerverbund Biologie, Naturphänomene und Technik (BNT), der nicht geliefert wurde.
- Das Profilfach IMP besteht aus Informatik-, Mathematik- und Physik-Teilen. Erfasst sind der Informatik-Teil und die informatiknahen Mathematik- und Physik-Teile (Kryptologie, Aussagenlogik, Graphen, Schaltungen, computergestützte Physik). Nicht erfasst sind die übrigen Mathematik-Teile (Geometrie, Funktionen im Sachkontext) und Physik-Teile (Optik, Astronomie, Geophysik, Mechanik, Astrophysik).
- Die Wochenstunden des Aufbaukurses und der Kursstufenfächer stehen nicht in den Plänen.
- Die Operatoren-Listen, die Leitperspektiven-Verweise und die prozessbezogenen Kompetenzen sind nicht erfasst.
- Die Teilkompetenzen sind je Themenbereich zu einem Eintrag verdichtet; einzelne Standards sind nicht einzeln aufgeführt.

# Teil E – Unklarheiten

- Der Kursstufen-Plan trägt den Titel „Informatik (Schulversuch)“ (Schulversuchsfassung, Stand 21.01.2020). Ob er der reguläre Plan der Kursstufe ist oder nur für Versuchsschulen gilt, geht aus der Datei nicht hervor. Hier als Entwurf übernommen.
- Jahrgangszählung wie bei Chemie in BW: Kursstufe als 11–12 (G8). Im G9 liegt die Kursstufe in Klasse 12/13; die Neufassung des Bildungsplans für G9 wurde nicht geliefert (siehe Chemie in BW: Neufassung V3.0 (2026)). Neufassung prüfen.
- Basis- und Leistungsfach stehen in einem Eintrag 11–12; sie sind im Plan gleich nummeriert, einzelne Kompetenzen gelten nur im Leistungsfach. Die Zusammenfassungen nennen Unterschiede nur dort, wo sie auffallen.
- Der Brückenkurs ist an die Klassen 9 und 10 gebunden; ob der Inhalt auf beide Jahre aufgeteilt wird, hängt von der Stundenzahl ab (einstündig in 9 und 10 oder zweistündig in 10). Die Einordnung in Klasse 9 bzw. 10 folgt den Angaben des Plans („Klasse 9*“ nur bei einstündigem Unterricht).
- Die IMP-Mathematik- und Physik-Teile (Codes .M und .P) sind Teile eines Profilfachs, nicht des Fachs Informatik. Sie sind hier nur wegen ihrer Nähe zu Informatik-Themen erfasst; Zuordnung zu Simulationen wie bei Informatik.
- Das Fach Informatik ist in Klasse 7 Pflicht (Angabe im Schulversuchs-Plan), das genaue Stundenkontingent steht nicht in den gelieferten Dateien.
