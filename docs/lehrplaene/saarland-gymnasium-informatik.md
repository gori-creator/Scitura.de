# Saarland · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I (G9) | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Saarland | Saarland |
| Schulart | neunjähriges Gymnasium (eingeführt zum Schuljahr 2023/24) | gymnasiale Oberstufe |
| Fach | Informatik, Klassenstufen 7–10 (je ein Lehrplan pro Jahrgang) | Informatik: Einführungsphase, Hauptphase Grundkurs (2-stündig) und Leistungskurs (5-stündig) |
| Quellen | (1) „Lehrplan Informatik, Neunjähriges Gymnasium, Klassenstufe 7“, 2023, redaktionell geänderte Fassung Februar 2025 (Datei `Saarland_Informatik_Gymnasium_Klasse_7.pdf`); (2) Klassenstufe 8, 2023, redaktionell geänderte Fassung April 2025 (`…_Klasse_8.pdf`); (3) Klassenstufe 9, 2025 (`…_Klasse_9.pdf`); (4) Klassenstufe 10, 2026 (`…_Klasse_10.pdf`) | (5) „Lehrplan Informatik für die Einführungsphase der gymnasialen Oberstufe“, Februar 2006 (Datei `Saarland_Lehrplan_Informatik_Einführungsphase_…_2006.pdf`), **Archivfassung für das achtjährige Gymnasium**; (6) „Lehrplan Informatik, Gymnasiale Oberstufe, Hauptphase, Grundkurs 2-stündig“, Juli 2019, **Erprobungsphase**; (7) dasselbe für den Leistungskurs 5-stündig, Juli 2019; (8) „Allgemeine Prüfungsanforderungen für das Abitur im Fach Informatik (APA Informatik)“, Juli 2019 |
| Herausgeber | Ministerium für Bildung und Kultur des Saarlandes | ebenso |
| Link | https://www.saarland.de/mbk (Startseite des Ministeriums; in den Dateien ist kein genauer Link genannt) | ebenso |
| G8/G9 | G9 | Einführungsphase = Kl. 11; Hauptphase = Kl. 12–13, Halbjahr 1–2 = Kl. 12, Halbjahr 3–4 = Kl. 13 (Annahme wie bei Chemie). Der Plan für die Einführungsphase (2006) gehört zum G8, die Hauptphasenpläne (2019) wurden vor der G9-Einführung erarbeitet; beides **Archiv- bzw. Erprobungsstand** |
| Pflicht/Wahl | **Pflichtfach** (Kl. 8 nennt ausdrücklich das „Pflichtfach der Klassenstufe 8“; Informatik beginnt mit Klasse 7; die Pflicht für 7, 9 und 10 ist eine Annahme) | in der Oberstufe als Grund- oder Leistungskursfach wählbar |
| Stunden | Zeitanteile je Themenfeld in Prozent; keine Wochenstunden | Einführungsphase: 5 + 10 + 20 + 5 Std. (+ fakultativ); Hauptphase: Prozentanteile je Halbjahr |
| Struktur | Inhaltsbereiche Algorithmen und Programmierung, Informatiksysteme, Information und Daten, Künstliche Intelligenz sowie Querschnittsbereiche Informatik, Mensch und Gesellschaft und IT-Sicherheit; je Themenfeld Inhalte und Kompetenzerwartungen | Einführungsphase: verbindliche und fakultative Inhalte; Hauptphase: Themenfelder je Halbjahr (GK 6, LK 9) |

**Spiralcurriculum Sek I:** 7 Codierung, Computer und Internet, blockbasiertes Programmieren, Spiele und KI; 8 Kryptologie und IT-Sicherheit, Programmierprojekt, Tabellenkalkulation, Einführung ins maschinelle Lernen; 9 Datenbanken (SQL) und Entscheidungsbäume; 10 textuelle Programmierung mit Listen, informatisches Problemlösen (Heuristiken), Sprachmodelle (n-Gramme).

**Oberstufe:** Zugelassene Programmiersprachen im Hauptphasenplan: Delphi, Java, Python. GK und LK haben dieselben Grundthemen; der LK ergänzt Vererbung, Mergesort/Quicksort, Listen/Stack/Queue, Komplexitätstheorie, Berechenbarkeit (Turingmaschine), Graphentheorie und vertiefte Kryptologie. Die APA enthält keine Lerninhalte, sondern Prüfungsformen, Anforderungsbereiche und Operatoren; sie ist nicht als Lernbereich erfasst.

**Unterstufe 5–6:** Eine Datei dazu liegt nicht vor.

**Themen mit Simulationspotenzial:**
- Binärsystem, ASCII, Rastergrafik/Pixel (Kl. 7), Hexadezimal (Einführungsphase)
- Client-Server, Router, Weg der Daten im Internet (Kl. 7)
- Spielbäume (NIM, Tic-Tac-Toe) und Turing-Test (Kl. 7)
- Cäsar-, Vigenère-, Skytale-Verschlüsselung, Häufigkeitsanalyse, Brute-Force (Kl. 8, Oberstufe)
- Paritätsbit und Prüfziffern (IBAN, EAN, ISBN) (Kl. 8)
- Entscheidungsbaum-Lernen, Überanpassung (Kl. 9)
- Datenbankentwurf und SQL-Join (Kl. 9)
- Handlungsreisender, Dijkstra, Rucksack, Behälterproblem, Scheduling mit Heuristiken (Kl. 10)
- n-Gramm-Textgenerator, Sampling (Kl. 10)
- Rekursion (Aufrufbäume), Such- und Sortieralgorithmen (bubble, selection, insertion, merge, quick), binäre Suchbäume, Baumdurchläufe
- Diffie-Hellman und RSA mit kleinen Zahlen
- endliche Automaten (Teilmengenkonstruktion), Grammatiken, Chomsky-Hierarchie
- Turingmaschine, Halteproblem, busy beaver
- Graphen: Breiten-/Tiefensuche, Spannbäume
- Landau-Notation und Laufzeitvergleich

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufe 7  
Jahrgangsstufe(n) im JSON: 7  
(Quelle: Lehrplan Informatik, Neunjähriges Gymnasium, Ministerium für Bildung und Kultur des Saarlandes, Klassenstufe 7 (2023, red. Fassung Februar 2025); Link: https://www.saarland.de/mbk)

> Neunjähriges Gymnasium; Prozentangaben sind grobe Zeitanteile. Codes sind eigene Kürzel.

### 7.1 Information und Daten: Grundlagen der Codierung (ca. 25 %)
*EN: Information and data: foundations of coding (about 25 %)*

- Kurz (DE): Information und Daten, binäre Codierung von Zahlen, Zeichen und Rastergrafiken, Maßeinheiten für Datenmengen, Urheberrecht und Manipulierbarkeit.
- Kurz (EN): Information and data, binary coding of numbers, characters and raster graphics, units for data quantities, copyright and manipulability.
- Unterbereiche:
  - 7.1.1 Grundbegriffe und Alltagsbezug · *Basic concepts and everyday use* – Codierungen im Alltag (z. B. QR-Code, EAN), Codieren und Decodieren, gleiche Information in verschiedenen Codierungen. · *EN: Codings in everyday life (for example QR code, EAN), encoding and decoding, the same information in different codings.*
  - 7.1.2 Binäre Codierungen · *Binary codings* – Natürliche Zahlen (0 bis 255) im Binärsystem, Zeichen und Texte mit ASCII/Latin-1, Rastergrafiken aus Pixeln, einfaches Bildformat (z. B. PBM). · *EN: Natural numbers (0 to 255) in binary, characters and text with ASCII/Latin-1, raster graphics made of pixels, a simple image format (for example PBM).*
  - 7.1.3 Maßeinheiten für Datenmengen · *Units for data quantities* – Datenmenge als Länge einer Bitfolge, Bit und Byte, SI-Präfixe, Umrechnen zwischen Einheiten. · *EN: Data quantity as the length of a bit sequence, bit and byte, SI prefixes, converting between units.*
  - 7.1.4 Datenschutz und Datensicherheit · *Data protection and data security* – Konflikte mit Urheber- und Persönlichkeitsrecht durch Vervielfältigung, leichte Manipulierbarkeit digitaler Werke (z. B. Deep Fakes). · *EN: Conflicts with copyright and personality rights through copying, easy manipulation of digital works (for example deep fakes).*

### 7.2 Informatiksysteme: Computer und das Internet (ca. 25 %)
*EN: Computer systems: computers and the internet (about 25 %)*

- Kurz (DE): Aufbau und EVA(S)-Prinzip des Computers, Datenspeicherung, Aufbau des Internets, Client-Server-Kommunikation und Schutzmaßnahmen.
- Kurz (EN): Structure and IPO(S) principle of the computer, data storage, structure of the internet, client-server communication and protection measures.
- Unterbereiche:
  - 7.2.1 Computer in der Lebenswelt · *Computers in everyday life* – Hardware und Software, Betriebssystem und Apps, EVA(S)-Prinzip, klassische und besondere Erscheinungsformen. · *EN: Hardware and software, operating system and apps, IPO(S) principle, classic and special forms.*
  - 7.2.2 Datenspeicherung · *Data storage* – Dateimanager, Ordnerstrukturen als Baum mit Pfaden, Speichermedien, Datenverlust und Backup. · *EN: File manager, folder structures as a tree with paths, storage media, data loss and backups.*
  - 7.2.3 Das Internet: Aufbau und Funktionsweise · *The internet: structure and function* – Client, Heimrouter, Provider, Router und Server, dezentraler Aufbau, Ablauf einer Client-Server-Kommunikation. · *EN: Client, home router, provider, router and server, decentralised structure, course of a client-server communication.*
  - 7.2.4 Das Internet: Nutzungsaspekte · *The internet: aspects of use* – Internetdienste, sichere Passwörter, Gefahren wie Phishing und Schadprogramme, Schutzmaßnahmen, Energiebedarf. · *EN: Internet services, secure passwords, dangers such as phishing and malware, protection measures, energy demand.*

### 7.3 Algorithmen und Programmierung: Entwurf und blockbasierte Implementierung (ca. 35 %)
*EN: Algorithms and programming: design and block-based implementation (about 35 %)*

- Kurz (DE): Algorithmusbegriff und Programmieren mit Sequenz, Verzweigung und Schleife in einer blockbasierten Umgebung.
- Kurz (EN): The concept of algorithm and programming with sequence, branch and loop in a block-based environment.
- Unterbereiche:
  - 7.3.1 Einführung in die Programmierung · *Introduction to programming* – Programme analysieren, modifizieren und entwerfen, testen, Probleme zerlegen; Algorithmus als präzise Beschreibung eines Handlungsablaufs. · *EN: Analysing, modifying and designing programs, testing, splitting problems; algorithm as a precise description of a course of action.*

### 7.4 Künstliche Intelligenz: Spiele und Künstliche Intelligenz (ca. 15 %)
*EN: Artificial intelligence: games and artificial intelligence (about 15 %)*

- Kurz (DE): Zwei-Spieler-Spiele mit perfekter Information, Spielbäume und der Turing-Test.
- Kurz (EN): Two-player games with perfect information, game trees and the Turing test.
- Unterbereiche:
  - 7.4.1 Zwei-Spieler-Spiele, Spielbäume und Turing-Test · *Two-player games, game trees and the Turing test* – Spiele wie NIM, Tic-Tac-Toe oder 4 Gewinnt, Spielbaum mit Wurzel, Knoten und Blättern, Unterscheidung menschlicher und maschineller Gegner. · *EN: Games such as Nim, tic-tac-toe or Connect Four, game tree with root, nodes and leaves, telling human and machine opponents apart.*

## Jahrgangsstufe 8  
Jahrgangsstufe(n) im JSON: 8  
(Quelle: Lehrplan Informatik, Neunjähriges Gymnasium, Ministerium für Bildung und Kultur des Saarlandes, Klassenstufe 8 (2023, red. Fassung April 2025); Link: https://www.saarland.de/mbk)

### 8.1 IT-Sicherheit: Datensicherheit und klassische Kryptologie (ca. 30 %)
*EN: IT security: data security and classical cryptology (about 30 %)*

- Kurz (DE): Schutzziele, klassische Verschlüsselung und ihre Angriffe, fehlererkennende Codierungen und Authentifizierung.
- Kurz (EN): Protection goals, classical encryption and attacks on it, error-detecting codes and authentication.
- Unterbereiche:
  - 8.1.1 Schutzziele der Datensicherheit · *Protection goals of data security* – Vertraulichkeit, Integrität und Authentizität sowie Maßnahmen zu ihrer Umsetzung. · *EN: Confidentiality, integrity and authenticity and measures to achieve them.*
  - 8.1.2 Grundlagen der klassischen Kryptologie · *Foundations of classical cryptology* – Klartext, Geheimtext, Schlüssel; Transposition (z. B. Skytale) und Substitution (Cäsar, Vigenère); Prinzip von Kerckhoffs. · *EN: Plaintext, ciphertext, key; transposition (for example scytale) and substitution (Caesar, Vigenère); Kerckhoffs’s principle.*
  - 8.1.3 Angriffsmöglichkeiten · *Attack options* – Brute-Force-Angriff, Known-Plaintext-Angriff und Häufigkeitsanalyse; Sicherheit der Verfahren beurteilen. · *EN: Brute-force attack, known-plaintext attack and frequency analysis; judging the security of ciphers.*
  - 8.1.4 Datenintegrität: fehlererkennende Codierungen · *Data integrity: error-detecting codes* – Paritätsbit, Prüfsummen und Prüfziffern (z. B. IBAN, EAN, ISBN) und ihre Grenzen. · *EN: Parity bit, checksums and check digits (for example IBAN, EAN, ISBN) and their limits.*
  - 8.1.5 Authentifizierung · *Authentication* – Passwörter und Zwei-Faktor-Authentifizierung. · *EN: Passwords and two-factor authentication.*

### 8.2 Algorithmen und Programmierung: Modellieren und Implementieren (ca. 35 %)
*EN: Algorithms and programming: modelling and implementing (about 35 %)*

- Kurz (DE): Variablen, Operatoren und Funktionen in Algorithmen sowie ein Programmierprojekt im Team.
- Kurz (EN): Variables, operators and functions in algorithms and a team programming project.
- Unterbereiche:
  - 8.2.1 Algorithmen entwerfen, implementieren und beurteilen · *Designing, implementing and assessing algorithms* – Variablen, arithmetische, Vergleichs- und Boolesche Operatoren, Variablenbelegungstabellen, Funktionen als Unterprogramme und Modularisierung. · *EN: Variables, arithmetic, comparison and Boolean operators, variable assignment tables, functions as subprograms and modularisation.*
  - 8.2.2 Programmierprojekt *(Methode)* · *Programming project* – Analyse und Zielsetzung, Entwurf, Implementierung, Test mit Debugging, Dokumentation und Präsentation im Team. · *EN: Analysis and goal setting, design, implementation, testing with debugging, documentation and presentation in a team.*

### 8.3 Information und Daten: Daten darstellen und verarbeiten (Tabellenkalkulation) (ca. 20 %)
*EN: Information and data: representing and processing data (spreadsheets) (about 20 %)*

- Kurz (DE): Daten in Tabellen darstellen, Sortieren und Filtern, Formeln mit Zellbezügen und einfache Diagramme.
- Kurz (EN): Representing data in tables, sorting and filtering, formulas with cell references and simple charts.
- Unterbereiche:
  - 8.3.1 Grundlagen der Tabellenkalkulation, Daten darstellen und verarbeiten · *Spreadsheet basics, representing and processing data* – Mappe, Arbeitsblatt, Zelle; Attributname und -wert, Datensatz, Datentypen; Sortieren und Filtern; Formeln, relative und absolute Adressierung, EVA-Prinzip; Diagramme. · *EN: Workbook, sheet, cell; attribute name and value, record, data types; sorting and filtering; formulas, relative and absolute addressing, IPO principle; charts.*

### 8.4 Künstliche Intelligenz: Einführung in das Maschinelle Lernen (ca. 15 %)
*EN: Artificial intelligence: introduction to machine learning (about 15 %)*

- Kurz (DE): Begriff der KI, maschinelles Lernen als Klassifikation mit Trainings- und Testdaten.
- Kurz (EN): The concept of AI, machine learning as classification with training and test data.
- Unterbereiche:
  - 8.4.1 ML im Kontext von KI und am Beispiel von Klassifikationsaufgaben · *ML in the context of AI and with classification tasks* – KI-Anwendungen im Alltag, Meilensteine; Klassifikator mit Trainingsdaten erstellen, mit Testdaten bewerten, Chancen und Risiken. · *EN: AI applications in daily life, milestones; building a classifier from training data, testing it with test data, opportunities and risks.*

## Jahrgangsstufe 9  
Jahrgangsstufe(n) im JSON: 9  
(Quelle: Lehrplan Informatik, Neunjähriges Gymnasium, Ministerium für Bildung und Kultur des Saarlandes, Klassenstufe 9 (2025); Link: https://www.saarland.de/mbk)

### 9.1 Information und Daten: Datenbankentwurf und -abfragen (ca. 55 %)
*EN: Information and data: database design and queries (about 55 %)*

- Kurz (DE): Datenbanksysteme, Datenmodellierung mit Klassen, Beziehungen und Kardinalitäten, relationales Schema und SQL-Abfragen.
- Kurz (EN): Database systems, data modelling with classes, relations and cardinalities, relational schema and SQL queries.
- Unterbereiche:
  - 9.1.1 Datenbanksysteme · *Database systems* – Datenbasis und Datenbankmanagementsystem, Beispiele aus dem Alltag, Risiken beim Umgang mit personenbezogenen Daten. · *EN: Database and database management system, everyday examples, risks of handling personal data.*
  - 9.1.2 Datenbankentwurf (Datenmodellierung) · *Database design (data modelling)* – Objekte, Klassen und Attribute, binäre Beziehungen mit Kardinalitäten, ER- oder UML-Diagramm. · *EN: Objects, classes and attributes, binary relations with cardinalities, ER or UML diagram.*
  - 9.1.3 Relationales Schema · *Relational schema* – Konzeptuelles in relationales Schema überführen, Primär- und Fremdschlüssel, Redundanz und Aufspaltung in Tabellen. · *EN: Converting a conceptual schema to a relational schema, primary and foreign keys, redundancy and splitting into tables.*
  - 9.1.4 Datenbankabfragen mit SQL · *Database queries with SQL* – Grundmuster select-from-where, Sortieren, Join über mehrere Tabellen, logische und arithmetische Operatoren. · *EN: Basic select-from-where pattern, sorting, joins over several tables, logical and arithmetic operators.*

### 9.2 Künstliche Intelligenz: Maschinelles Lernen am Beispiel von Entscheidungsbäumen (ca. 45 %)
*EN: Artificial intelligence: machine learning using decision trees (about 45 %)*

- Kurz (DE): Entscheidungsbäume lernen und bewerten, Fehlerquellen wie Überanpassung und Verzerrung, Chancen und Risiken.
- Kurz (EN): Learning and evaluating decision trees, sources of error such as overfitting and bias, opportunities and risks.
- Unterbereiche:
  - 9.2.1 Entscheidungsbäume entwickeln und bewerten · *Developing and evaluating decision trees* – Klassifikation, Aufbau eines Entscheidungsbaums, Lernalgorithmus mit Trainingsdaten, Genauigkeit und Fehlerrate mit Testdaten, Überanpassung und Verzerrung. · *EN: Classification, structure of a decision tree, learning algorithm with training data, accuracy and error rate on test data, overfitting and bias.*
  - 9.2.2 Chancen und Risiken · *Opportunities and risks* – Beispiele aus dem Alltag (z. B. Empfehlungsdienste, autonomes Fahren) und ethische Leitlinien für maschinelles Lernen. · *EN: Everyday examples (for example recommendation services, autonomous driving) and ethical guidelines for machine learning.*

## Jahrgangsstufe 10  
Jahrgangsstufe(n) im JSON: 10  
(Quelle: Lehrplan Informatik, Neunjähriges Gymnasium, Ministerium für Bildung und Kultur des Saarlandes, Klassenstufe 10 (2026); Link: https://www.saarland.de/mbk)

### 10.1 Algorithmen und Programmierung: Textuelle Programmierung und Datenstrukturen (ca. 50 %)
*EN: Algorithms and programming: textual programming and data structures (about 50 %)*

- Kurz (DE): Imperative Programmierung in einer textbasierten Sprache und die Liste (das Feld) als Datenstruktur.
- Kurz (EN): Imperative programming in a text-based language and the list (array) as a data structure.
- Unterbereiche:
  - 10.1.1 Grundkonzepte imperativer Programmierung · *Basic concepts of imperative programming* – Variablen und Operatoren, Verzweigungen, for- und while-Schleifen, Ein- und Ausgabe, Funktionen mit Parametern und Rückgabewert. · *EN: Variables and operators, branches, for and while loops, input and output, functions with parameters and return values.*
  - 10.1.2 Datenstrukturen: Liste bzw. Feld · *Data structures: list or array* – Liste als lineare Struktur, Index, Zugriff lesend und schreibend, Iteration über Elemente; Minimum, lineare Suche, Summe. · *EN: List as a linear structure, index, reading and writing access, iterating over elements; minimum, linear search, sum.*

### 10.2 Algorithmen und Programmierung: Informatisches Problemlösen (ca. 25 %)
*EN: Algorithms and programming: computational problem solving (about 25 %)*

- Kurz (DE): Probleme und Probleminstanzen, optimale Lösungen, Brute-Force und Heuristiken, Aufwand.
- Kurz (EN): Problems and problem instances, optimal solutions, brute force and heuristics, effort.
- Unterbereiche:
  - 10.2.1 Problemverständnis, Lösungsentwicklung, Aufwand und Bewertung · *Understanding problems, developing solutions, effort and assessment* – Abstrakte Darstellung von Probleminstanzen, optimale Lösung, Brute-Force-Ansatz, Heuristik (z. B. Greedy), Aufwandsvergleich; Beispiele wie Handlungsreisender, kürzeste Wege, Rucksack, Behälter- und Aufgabenplanung. · *EN: Abstract representation of problem instances, optimal solution, brute-force approach, heuristics (for example greedy), comparing effort; examples such as travelling salesman, shortest paths, knapsack, bin packing and scheduling.*

### 10.3 Künstliche Intelligenz: Sprachmodelle (ca. 25 %)
*EN: Artificial intelligence: language models (about 25 %)*

- Kurz (DE): n-Gramm-Modelle als einfache Sprachmodelle, Textkörperanalyse und Textgenerierung.
- Kurz (EN): n-gram models as simple language models, corpus analysis and text generation.
- Unterbereiche:
  - 10.3.1 Sprachmodelle: n-Gramm-Analyse und Textgenerierung · *Language models: n-gram analysis and text generation* – Regelbasierte Systeme und n-Gramm-Modelle, n-Gramm-Wahrscheinlichkeiten aus Textkörpern, Auswahl des Folgewortes mit Sampling-Strategien, Halluzination, Vergleich mit modernen LLMs. · *EN: Rule-based systems and n-gram models, n-gram probabilities from text corpora, choosing the next word with sampling strategies, hallucination, comparison with modern LLMs.*

## Jahrgangsstufe 11  
Jahrgangsstufe(n) im JSON: 11  
(Quelle: Lehrplan Informatik für die Einführungsphase der gymnasialen Oberstufe (Februar 2006, Archivfassung G8); Link: https://www.saarland.de/mbk)

> ARCHIVFASSUNG (2006, achtjähriges Gymnasium). Einführungsphase = Jahrgang 11 (Annahme).

### E1 Grundbegriffe (5 Std.)
*EN: Basic concepts (5 h)*

- Kurz (DE): Aufbau von Informatiksystemen, Rechnerarchitektur, Zahlensysteme und Codierung.
- Kurz (EN): Structure of computer systems, computer architecture, number systems and coding.
- Unterbereiche:
  - E1.1 Aufbau und Funktionsweise von Informatiksystemen · *Structure and function of computer systems* – Hardware (Zentraleinheit, Prozessor, Speicher, Ein- und Ausgabe), Software, Rechnerarchitektur und Von-Neumann-Prinzipien. · *EN: Hardware (central unit, processor, memory, input and output), software, computer architecture and von Neumann principles.*
  - E1.2 Zahlensysteme und Codierung · *Number systems and coding* – Binär- und Hexadezimalsystem, Bit und Byte, ASCII, Codierung von Zeichen und Zahlen. · *EN: Binary and hexadecimal systems, bit and byte, ASCII, coding of characters and numbers.*

### E2 Modellieren und Entwerfen (10 Std.) *(Methode)*
*EN: Modelling and designing (10 h)*

- Kurz (DE): Phasen des Problemlösungsprozesses von der Beschreibung über das Modell bis zur Implementierung.
- Kurz (EN): Phases of problem solving from description via the model to implementation.

### E3 Einführung in die Programmentwicklung (20 Std.)
*EN: Introduction to program development (20 h)*

- Kurz (DE): Sprachelemente, einfache Datentypen, Kontrollfluss (Sequenz, Auswahl, Iteration), Felder und Zeichenketten, Test und Dokumentation.
- Kurz (EN): Language elements, simple data types, control flow (sequence, selection, iteration), arrays and strings, testing and documentation.

### E4 Klassische kryptographische Verfahren (5 Std.)
*EN: Classical cryptographic methods (5 h)*

- Kurz (DE): Grundbegriffe der Chiffrierung, historische Transpositions- und Substitutionsverfahren, Kerckhoffs, One-Time-Pad und Angriffsarten.
- Kurz (EN): Basic concepts of encryption, historical transposition and substitution ciphers, Kerckhoffs, one-time pad and types of attack.

### E5 Fakultativ: Vertiefung Kryptographie und Modellieren mit Automaten
*EN: Optional: deepening cryptography and modelling with automata*

- Kurz (DE): Homophone und polyalphabetische Verfahren, einfache Kryptoanalyse; endliche deterministische Automaten (Ampel, Verkaufsautomat, Paritätsbitprüfer).
- Kurz (EN): Homophonic and polyalphabetic ciphers, simple cryptanalysis; deterministic finite automata (traffic light, vending machine, parity checker).

## Jahrgangsstufe 12  
Jahrgangsstufe(n) im JSON: 12  
(Quelle: Lehrplan Informatik, Hauptphase, Grundkurs und Leistungskurs (Juli 2019, Erprobungsphase), Halbjahre 1–2; Link: https://www.saarland.de/mbk)

> Hauptphase Halbjahr 1–2; GK und LK in einem Eintrag, Unterschiede in den Texten („im LK“, „nur LK“). Erprobungsfassung 2019. Zuordnung zu Jahrgang 12 ist eine Annahme.

### H1 Objektorientierte Modellierung/Programmierung (GK 25 %, LK 15 %)
*EN: Object-oriented modelling/programming (GK 25 %, LK 15 %)*

- Kurz (DE): Message-Passing-Modell, Klassen, Objekte, Konstruktoren, Methoden, UML; im Leistungskurs zusätzlich Vererbung und Polymorphie.
- Kurz (EN): Message-passing model, classes, objects, constructors, methods, UML; in the advanced course additionally inheritance and polymorphism.

### H2 Rekursion (10 %)
*EN: Recursion (10 %)*

- Kurz (DE): Rekursive Methoden, lineare und baumförmige Aufrufschemata, Fakultät und Fibonacci; im LK endständige Rekursion und Potenz (square-and-multiply).
- Kurz (EN): Recursive methods, linear and tree-shaped call patterns, factorial and Fibonacci; in the advanced course tail recursion and powers (square-and-multiply).

### H3 Suchen und Sortieren (GK 15 %, LK 10 %)
*EN: Searching and sorting (GK 15 %, LK 10 %)*

- Kurz (DE): Sequenzielle und binäre Suche, Bubblesort, Selectionsort, Insertionsort und Laufzeit; im LK zusätzlich Mergesort und Quicksort.
- Kurz (EN): Sequential and binary search, bubble sort, selection sort, insertion sort and running time; in the advanced course additionally merge sort and quicksort.

### H4 Dynamische Datenstrukturen: lineare Listen und binäre Bäume (GK 15 %, LK 10 %)
*EN: Dynamic data structures: linear lists and binary trees (GK 15 %, LK 10 %)*

- Kurz (DE): Binäre Bäume und Suchbäume mit Suchen, Einfügen, Löschen und Baumdurchläufen; im LK zusätzlich lineare Listen, Stack, Queue und strukturelle Induktion.
- Kurz (EN): Binary trees and search trees with searching, inserting, deleting and traversals; in the advanced course additionally linear lists, stack, queue and structural induction.

### H5 Komplexitätstheorie (nur LK, 5 %)
*EN: Complexity theory (advanced course only, 5 %)*

- Kurz (DE): Problemgröße und Laufzeit, best-, average- und worst-case, O-Notation, Klassen P und NP, P-NP-Problem.
- Kurz (EN): Problem size and running time, best, average and worst case, big-O notation, classes P and NP, the P vs NP problem.

### H6 Kryptologie im 2. Halbjahr (LK 15 %)
*EN: Cryptology in the second half-year (advanced course 15 %)*

- Kurz (DE): Klassische Verfahren, Diffie-Hellman mit Man-in-the-middle, RSA mit euklidischem Algorithmus, digitale Signatur und hybride Verfahren.
- Kurz (EN): Classical ciphers, Diffie-Hellman with man-in-the-middle, RSA with the Euclidean algorithm, digital signature and hybrid methods.

## Jahrgangsstufe 13  
Jahrgangsstufe(n) im JSON: 13  
(Quelle: Lehrplan Informatik, Hauptphase, Grundkurs und Leistungskurs (Juli 2019, Erprobungsphase), Halbjahre 3–4; Link: https://www.saarland.de/mbk)

> Hauptphase Halbjahr 3–4 (Erprobungsfassung 2019). Zuordnung zu Jahrgang 13 ist eine Annahme.

### H7 Kryptologie (GK 20 %, im LK in Halbjahr 2)
*EN: Cryptology (GK 20 %, advanced course in half-year 2)*

- Kurz (DE): Skytale, Cäsar, Vigenère und Angriffe, Diffie-Hellman und RSA am kleinen Beispiel (GK ohne Berechnung des privaten Schlüssels).
- Kurz (EN): Scytale, Caesar, Vigenère and attacks, Diffie-Hellman and RSA with small numbers (GK without computing the private key).

### H8 Formale Sprachen (15 %)
*EN: Formal languages (15 %)*

- Kurz (DE): Endliche Automaten (deterministisch und nichtdeterministisch), Teilmengenkonstruktion, Grammatiken und Umwandlung; im LK auch Automaten mit Ausgabe und Chomsky-Hierarchie.
- Kurz (EN): Finite automata (deterministic and nondeterministic), subset construction, grammars and conversion; in the advanced course also automata with output and the Chomsky hierarchy.

### H9 Berechenbarkeit und ihre Grenzen (nur LK, 10 %)
*EN: Computability and its limits (advanced course only, 10 %)*

- Kurz (DE): Turingmaschine, Turingmaschinenprogramme, busy-beaver-Funktion, Halteproblem, universelle Maschine.
- Kurz (EN): Turing machine, Turing machine programs, busy beaver function, halting problem, universal machine.

### H10 Graphentheorie (nur LK, 10 %)
*EN: Graph theory (advanced course only, 10 %)*

- Kurz (DE): Graphen und ihre Darstellung (Mengen, Adjazenzliste und -matrix), Breiten- und Tiefensuche, Spannbäume, Dijkstra, Hamilton-Kreis und Traveling-Salesman-Problem.
- Kurz (EN): Graphs and their representation (sets, adjacency list and matrix), breadth- and depth-first search, spanning trees, Dijkstra, Hamiltonian cycle and travelling salesman problem.

# Teil C – JSON

Siehe `saarland-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- Unterstufe 5–6: **Quelle fehlt** (nicht hochgeladen; vom Projekt bewusst nicht verfolgt).
- Wochenstunden der Sekundarstufe I stehen nicht in den Plänen (nur Prozentanteile).
- Der Plan der **Einführungsphase** ist eine Archivfassung von 2006 (achtjähriges Gymnasium); ein aktueller G9-Plan für die Einführungsphase liegt nicht vor.
- Die Pläne der Hauptphase (GK/LK, 2019) sind als **Erprobungsphase** gekennzeichnet; ob eine G9-Anpassung existiert, ist unbekannt.
- Die APA Informatik enthält keine Lernbereiche (Prüfungsregeln, Operatoren) und ist nicht im JSON erfasst.
- Hinweise zum sprachsensiblen Unterricht, Berufsorientierung und Querschnittsthemen sind nicht als eigene Lernbereiche erfasst.

# Teil E – Unklarheiten

- Einzel-Jahrgänge 7, 8, 9 und 10 sind getrennt erfasst, weil die Pläne einzelne Jahrgänge sind (Kl. 7 und 8 sind laut Vorwort „im Verbund zu betrachten“, Verschiebungen sind möglich).
- Jahrgangszuordnung der Oberstufe: Einführungsphase = 11; Hauptphase Halbjahr 1–2 = 12, Halbjahr 3–4 = 13 (Annahme, bitte am Lehrplan prüfen). Im LK steht Kryptologie im 2. Halbjahr (Jg. 12), im GK in den Halbjahren 3 und 4 (Jg. 13); im JSON stehen daher zwei Einträge (H6 für den LK, H7 für GK).
- Der Plan der Einführungsphase gehört zum achtjährigen Gymnasium (2006); ob er im G9 weiter gilt oder ersetzt wird, ist nicht bekannt.
- Codes: Sek I nach Jahrgang (7.1 …), Oberstufe E1…, H1… sind eigene Kürzel; die Pläne nummerieren die Themenfelder nicht.
- Die Zuordnung „Pflichtfach“ für Klasse 7, 9 und 10 ist abgeleitet (Kl. 8 nennt „Pflichtfach“).
- Zweige: Für Informatik nennen die Dateien keine Zweige (naturwissenschaftlich/sprachlich).
