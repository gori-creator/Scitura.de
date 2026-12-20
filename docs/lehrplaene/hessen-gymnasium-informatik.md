# Hessen · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Hessen | Hessen |
| Schulart | Gymnasium (gymnasialer Bildungsgang, G9) | gymnasiale Oberstufe |
| Fach | Informatik (Wahlunterricht), Sek I | Informatik, Grundkurs und Leistungskurs |
| Quelle | „Kerncurriculum Informatik für den Wahlunterricht, Sekundarstufe I – gymnasialer Bildungsgang“, Hessisches Kultusministerium (Datei `Hessen_Informatik_Gymnasium_Sek1_Wahlunterricht.pdf`) | „Kerncurriculum Informatik, gymnasiale Oberstufe“, Hessisches Ministerium für Kultus, Bildung und Chancen (Datei `Hessen_Informatik_Gymnasium_Oberstufe.pdf`, 43 Seiten) |
| Stand | Wiesbaden, August 2021 | Ausgabe 2024 (die Datei nennt Änderungen zum 01.08.2025 für das Kurshalbjahr Q4) |
| Link | https://kultus.hessen.de (Impressum: www.kultusministerium.hessen.de) | https://kultus.hessen.de |
| G8/G9 | G9 (wie bei Chemie: Lehrplan für Jahrgangsstufen 8 bis 13) | Einführungsphase E = Jahrgang 11, Q1/Q2 = 12, Q3/Q4 = 13 (wie bei Chemie in Hessen) |
| Informatik Pflicht oder Wahl | **Wahlunterricht** nach den Stundentafeln (§ 30 VOBGM); das Kerncurriculum ist für diesen Wahlunterricht die verbindliche Grundlage | Fach der Oberstufe (Grund- und Leistungskurs); Wahl nach OAVO |
| Informatik ab Klasse | **7** (konzipiert für 4 Jahreswochenstunden insgesamt ab Jahrgangsstufe 7); Standards am Ende von 9/10 | Einführungsphase (Jahrgang 11) |
| Stunden | 4 Jahreswochenstunden insgesamt; keine Stunden je Themenfeld | Zeitrichtwerte in Unterrichtswochen: E ≈ 24 verbindlich (3, 5, 16 als Beispiel), Q1 bis Q3 je ≈ 12, Q4 ≈ 4 |
| Struktur | fünf Themenfelder mit inhaltlichen Schwerpunkten und Bezug zu prozess- und inhaltsbezogenen Kompetenzbereichen (I1–I5, P1–P5) | Einführungsphase E1/E2 und Q1 bis Q4, je fünf (Q4: zwei) Themenfelder; grundlegendes Niveau (Grund- und Leistungskurs) und erhöhtes Niveau (Leistungskurs); fünf prozess- und fünf inhaltsbezogene Kompetenzbereiche |

**Datenlage:** Beide Pläne liegen vor (Sek I Wahlunterricht 2021, Oberstufe Ausgabe 2024). Einige Themenfelder der Q-Phase sind nur durch Erlass verbindlich festgelegt; der Erlass liegt nicht vor.

**Themen mit Simulationspotenzial:**

- Binärzahlen, Horner-Schema, ASCII-Codierung, Zweierkomplement, Logikgatter, Schaltnetze, KV-Diagramme, Volladdierer, Flip-Flops
- von-Neumann-Architektur und EVA-Prinzip; Registermaschine
- Baumstrukturen (Hypertext, Dateisystem, DNS) und Netzstruktur des Internets; IP, DNS, TCP/IP
- Algorithmen mit Schleifen und Verzweigungen, Struktogramm und Programmablaufplan; Suchen und Sortieren; Rekursion und Backtracking
- Listen, Stapel, Warteschlange, binäre Bäume, Graphen (Tiefen- und Breitensuche)
- Datenbanken: ER-Diagramm, Tabellen, SQL, Normalisierung, Relationenalgebra
- Caesar-Chiffre, Transposition, Diffie-Hellman, RSA, Signatur, Hashfunktionen
- formale Sprachen, Grammatiken, endliche Automaten, Kellerautomat, Turingmaschine, Halteproblem
- Prolog (Fakten, Regeln, Anfragen), Logikrätsel

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufen 7–10 – Informatik (Wahlunterricht)  
Jahrgangsstufe(n) im JSON: 7–10  
(Quelle: Kerncurriculum Informatik für den Wahlunterricht, Sekundarstufe I, gymnasialer Bildungsgang, Hessisches Kultusministerium, August 2021, Abschnitt 3.2 Themenfelder im Wahlunterricht Informatik; Link: https://kultus.hessen.de)

> Das Kerncurriculum nennt keine einzelnen Jahrgänge, sondern fünf Themenfelder für einen Wahlunterricht mit insgesamt vier Jahreswochenstunden ab Jahrgang 7 und Standards am Ende von Jahrgang 9/10; die Reihenfolge der Themenfelder ist frei wählbar. Der Plan nummeriert nicht: Die Codes T1–T5 (Themenfelder) und T1.1 usw. (inhaltliche Schwerpunkte, zusammengefasst) sind eigene Nummern (Entwurf, bitte am Lehrplan prüfen).

### T1 Hardware und Rechnerarchitektur
*EN: Hardware and computer architecture*

- Kurz (DE): Geschichte des Computers, Bestandteile und EVA-Prinzip, von-Neumann-Architektur, analoge und digitale Darstellung, Stellenwertsysteme und Umrechnung Dezimal–Binär (Horner-Schema), Zeichencodierung (ASCII, Ausblick Unicode), Umweltbilanz von Medien.
- Kurz (EN): History of the computer, components and the IPO (input-processing-output) principle, von Neumann architecture, analogue and digital representation, place-value systems and decimal–binary conversion (Horner scheme), character encoding (ASCII, outlook on Unicode), environmental footprint of media.
- Unterbereiche:
  - T1.1 Aufbau eines Computers · *Structure of a computer* – Historische Entwicklung, Bestandteile (Prozessor, Register, Arbeitsspeicher, Ein-/Ausgabe), EVA-Prinzip und von-Neumann-Architektur. · *EN: Historical development, components (processor, registers, main memory, input/output), the IPO principle and von Neumann architecture.*
  - T1.2 Darstellung von Information · *Representing information* – Analog und digital, Stellenwertsystem, Umrechnung zwischen Dezimal- und Binärzahlen mit dem Horner-Schema, Zeichencodes ASCII und Ausblick auf Unicode. · *EN: Analogue and digital, place-value system, conversion between decimal and binary numbers with the Horner scheme, character codes ASCII and an outlook on Unicode.*
  - T1.3 Umweltbilanz analoger und digitaler Medien · *Environmental balance of analogue and digital media* – Umweltwirkungen von Herstellung, Nutzung und Entsorgung, z. B. Papier im Vergleich zum Computer. · *EN: Environmental effects of production, use and disposal, e.g. paper compared with the computer.*

### T2 Internet und HTML
*EN: Internet and HTML*

- Kurz (DE): Netzstruktur des Internets, Client und Webserver, Dienste und Protokolle, Datenschutz und Datensicherheit, Hypertext und Baumstrukturen, HTML und CSS, Browser und URL, Urheber- und Persönlichkeitsrecht, Big Data, Barrierefreiheit.
- Kurz (EN): Structure of the internet, client and web server, services and protocols, data protection and security, hypertext and tree structures, HTML and CSS, browser and URL, copyright and personality rights, big data, accessibility.
- Unterbereiche:
  - T2.1 Aufbau und Dienste des Internets · *Structure and services of the internet* – Lokale und globale Netze, Client und Webserver, Netzwerkdienste und -protokolle, Funktionsweise eines Browsers, Aufbau einer URL. · *EN: Local and global networks, client and web server, network services and protocols, how a browser works, structure of a URL.*
  - T2.2 Hypertext, HTML und CSS · *Hypertext, HTML and CSS* – Struktur von Hypertexten und baumartige Strukturen (auch Dateisysteme, DNS), Syntax und Semantik von HTML-Elementen, Formatierung mit CSS-Dateien. · *EN: Structure of hypertext and tree-like structures (also file systems, DNS), syntax and semantics of HTML elements, formatting with CSS files.*
  - T2.3 Recht, Sicherheit und Gesellschaft · *Law, security and society* – Datenschutz und Datensicherheit, Urheber- und Persönlichkeitsrecht, Chancen und Risiken der Internetnutzung und von Big Data, barrierefreie Internetseiten. · *EN: Data protection and security, copyright and personality rights, opportunities and risks of internet use and big data, accessible websites.*

### T3 Grundlagen der Programmierung
*EN: Fundamentals of programming*

- Kurz (DE): Anweisungen, Variablen, Datentypen, Verzweigungen und Wiederholungen, Eigenschaften und Darstellung von Algorithmen (Struktogramm, Programmablaufplan, Pseudocode), Syntax und Semantik, Ereignissteuerung, Compiler und Interpreter, Fehleranalyse, eigene Anwendung.
- Kurz (EN): Statements, variables, data types, branches and loops, properties and representation of algorithms (structure diagram, flowchart, pseudocode), syntax and semantics, event handling, compilers and interpreters, error analysis, own application.
- Unterbereiche:
  - T3.1 Algorithmische Grundbausteine · *Algorithmic building blocks* – Sequenzen, Variablen, Datentypen (Text, Zahl, Wahrheitswert), Operationen, Verzweigungen und Wiederholungen. · *EN: Sequences, variables, data types (text, number, truth value), operations, branches and loops.*
  - T3.2 Algorithmen beschreiben und umsetzen · *Describing and implementing algorithms* – Eigenschaften von Algorithmen, grafische Darstellungen und Pseudocode, Quellcode, Compiler und Interpreter, Fehleranalyse und Testen. · *EN: Properties of algorithms, graphical representations and pseudocode, source code, compilers and interpreters, error analysis and testing.*
  - T3.3 Eigene Anwendung · *Own application* – Ereignissteuerung, Programmierumgebung, Interaktion zwischen Informatiksystem und selbst entwickelter Anwendung, Teamarbeit und Dokumentation. · *EN: Event handling, programming environment, interaction between a computer system and a self-developed application, teamwork and documentation.*

### T4 Grundlagen Datenbanken
*EN: Database fundamentals*

- Kurz (DE): Datenbanken im Alltag, Tabelle versus Datenbank, Redundanz und Inkonsistenz, Entity-Relationship-Diagramm, Tabellenstruktur, Datenbank mit mehreren Tabellen, Datensätze bearbeiten, einfache Abfragen (Selektion, Projektion), personenbezogene Daten.
- Kurz (EN): Databases in everyday life, table versus database, redundancy and inconsistency, entity-relationship diagram, table structure, database with several tables, editing records, simple queries (selection, projection), personal data.

### T5 Kryptologie
*EN: Cryptology*

- Kurz (DE): Symmetrische und asymmetrische Verfahren, Caesar-Chiffre und Chiffrierscheibe, Hashfunktionen, Transport- und Ende-zu-Ende-Verschlüsselung, HTTPS, Datenschutz und Datensicherheit.
- Kurz (EN): Symmetric and asymmetric methods, Caesar cipher and cipher disc, hash functions, transport and end-to-end encryption, HTTPS, data protection and security.

## Einführungsphase (E1/E2), Jahrgangsstufe 11 – Informatik  
Jahrgangsstufe(n) im JSON: 11  
(Quelle: Kerncurriculum Informatik gymnasiale Oberstufe, Hessisches Ministerium für Kultus, Bildung und Chancen, Ausgabe 2024 (Stand 01.08.2025), Abschnitt 3.3 Kurshalbjahre und Themenfelder; Einführungsphase E1/E2, verbindlich Themenfelder 1–3 (E.1–E.3); Link: https://kultus.hessen.de)

> Einführungsphase E1/E2 „Einführung in die Informatik“ mit fünf Themenfeldern; verbindlich sind E.1 bis E.3 (etwa 24 Unterrichtswochen, davon laut Beispiel 3, 5 und 16 Wochen), E.4 und E.5 dürfen in der übrigen Zeit gewählt werden. Die Codes E.1 bis E.5 stammen aus dem Plan.

### E.1 Internetprotokolle
*EN: Internet protocols*

- Kurz (DE): Rechnernetze als Vorstufe des Internets (Aufbau, Komponenten), IP-Adresse, Domain Name System, TCP/IP-Referenzmodell, Client-Server-Architektur mit Dienst, Protokoll und Sicherheitsaspekten; Protokollanalyse z. B. an POP3 oder SMTP.
- Kurz (EN): Computer networks as a first step to the internet (structure, components), IP address, Domain Name System, TCP/IP reference model, client-server architecture with service, protocol and security aspects; protocol analysis e.g. of POP3 or SMTP.

### E.2 HTML-Dokumente
*EN: HTML documents*

- Kurz (DE): HTML5-Grundgerüst, Elemente, Tags, Attribute und Hyperlinks, Dokumentbaum und Schachtelung, CSS3 (Selektoren, Grid-Layout), Formulare und Versand der Eingabedaten.
- Kurz (EN): HTML5 skeleton, elements, tags, attributes and hyperlinks, document tree and nesting, CSS3 (selectors, grid layout), forms and sending input data.

### E.3 Grundlagen der Programmierung
*EN: Fundamentals of programming*

- Kurz (DE): Einfache und strukturierte Datentypen, Variablen, Operationen, logische Ausdrücke, Typkonvertierung, Algorithmen mit Kontrollstrukturen und Struktogramm, Methoden mit Parametern und Rückgabewert, einfache grafische Oberflächen mit Ereignissteuerung (objektorientierte Sprache, Modellierung noch nicht im Mittelpunkt). Der Plan nennt etwa 16 von 24 Wochen für dieses Feld.
- Kurz (EN): Simple and structured data types, variables, operations, logical expressions, type conversion, algorithms with control structures and structure charts, methods with parameters and return values, simple graphical interfaces with event handling (object-oriented language, modelling not yet the focus). The plan allots about 16 of 24 weeks to this field.

### E.4 Informatikprojekt *(Methode)*
*EN: Computer science project*

- Kurz (DE): Projektaufgaben aus den Themenfeldern 1–3; Arbeitsteilung, Absprachen und Termine, Zusammenführen der Ergebnisse, Beachtung von Datenschutz und Urheberrecht (nicht verbindlich).
- Kurz (EN): Project tasks from fields 1–3; division of work, agreements and deadlines, merging results, observing data protection and copyright (not mandatory).

### E.5 Kryptologie
*EN: Cryptology*

- Kurz (DE): Symmetrische Verfahren (Substitution, Transposition), Bewertung der Sicherheit, Modellierung und Implementierung eines Verfahrens, Schlüsseltausch nach Diffie-Hellman, Grundlagen von RSA und digitaler Signatur (nicht verbindlich).
- Kurz (EN): Symmetric methods (substitution, transposition), assessing security, modelling and implementing a method, Diffie-Hellman key exchange, basics of RSA and digital signatures (not mandatory).

## Qualifikationsphase Q1 und Q2, Jahrgangsstufe 12 – Informatik  
Jahrgangsstufe(n) im JSON: 12  
(Quelle: Kerncurriculum Informatik gymnasiale Oberstufe, Hessisches Ministerium für Kultus, Bildung und Chancen, Ausgabe 2024 (Stand 01.08.2025), Abschnitt 3.3 Kurshalbjahre und Themenfelder; Qualifikationsphase Q1 und Q2; Link: https://kultus.hessen.de)

> Qualifikationsphase, Kurshalbjahre Q1 „Algorithmik und objektorientierte Modellierung“ und Q2 „Datenbanken“, je fünf Themenfelder; in Q1 bis Q3 sind die Themenfelder 1 und 2 verbindlich, ein weiteres wird per Erlass festgelegt; je Kurshalbjahr etwa 12 Wochen verbindlich. Inhalte gelten für grundlegendes Niveau (Grund- und Leistungskurs); erhöhtes Niveau (Leistungskurs) ist in den Kurzbeschreibungen genannt. Zuordnung Q1/Q2 zu Jahrgang 12 und Q3/Q4 zu 13 ist eine Annahme (wie in der Chemie-Datei).

### Q1.1 Q1 Klassen und Objekte
*EN: Q1 Classes and objects*

- Kurz (DE): Objekt als Instanz einer Klasse, Attribute, Methoden, Konstruktor, Felder und Listen von Objekten, Geheimnisprinzip, Sichtbarkeit, get-/set-Methoden, UML-Klassendiagramm mit Assoziation und Aggregation; erhöhtes Niveau: Vererbung, abstrakte Klassen, Polymorphie.
- Kurz (EN): Object as instance of a class, attributes, methods, constructor, arrays and lists of objects, information hiding, visibility, getters/setters, UML class diagram with association and aggregation; advanced level: inheritance, abstract classes, polymorphism.

### Q1.2 Q1 Such- und Sortieralgorithmen
*EN: Q1 Search and sort algorithms*

- Kurz (DE): Lineare und binäre Suche, einfache Sortierverfahren mit quadratischer Laufzeit, Analyse und Bewertung der Laufzeit; erhöhtes Niveau: ein effizienter Sortieralgorithmus.
- Kurz (EN): Linear and binary search, simple sorting methods with quadratic running time, analysing and evaluating running time; advanced level: one efficient sorting algorithm.

### Q1.3 Q1 Rekursion
*EN: Q1 Recursion*

- Kurz (DE): Rekursive Grafiken und Funktionen, „teile und herrsche“, Abbruchbedingung, Parameterübergabe, einfache und mehrfache Rekursion, Vergleich mit Iteration; erhöhtes Niveau: Backtracking.
- Kurz (EN): Recursive graphics and functions, divide and conquer, termination condition, parameter passing, single and multiple recursion, comparison with iteration; advanced level: backtracking.

### Q1.4 Q1 Höhere Datenstrukturen und ihre objektorientierte Modellierung
*EN: Q1 Higher data structures and their object-oriented modelling*

- Kurz (DE): Lineare Listen (Durchlaufen, Einfügen, Löschen), Stapel und Warteschlange; erhöhtes Niveau: binäre Bäume mit Durchlaufen, Einfügen, Löschen.
- Kurz (EN): Linear lists (traversing, inserting, deleting), stack and queue; advanced level: binary trees with traversing, inserting, deleting.

### Q1.5 Q1 Graphen (nur Leistungskurs)
*EN: Q1 Graphs (advanced course only)*

- Kurz (DE): Knoten, Kanten, Grad, Pfade, gerichtete und ungerichtete Graphen mit und ohne Gewichte, Adjazenzlisten, Tiefensuche, Breitensuche, kürzeste Wege mit Breitensuche.
- Kurz (EN): Nodes, edges, degree, paths, directed and undirected graphs with and without weights, adjacency lists, depth-first search, breadth-first search, shortest paths with breadth-first search.

### Q2.1 Q2 ER- und Relationenmodell
*EN: Q2 ER and relational model*

- Kurz (DE): ER-Modell (Entität, Attribut, Beziehungstyp, Kardinalität, Optionalität, schwacher Entitätstyp), Relationenmodell (Schlüssel, Schema, Tabellen); erhöhtes Niveau: rekursive und ternäre Beziehungen, Anomalien und Normalformen 1 bis 3.
- Kurz (EN): ER model (entity, attribute, relationship type, cardinality, optionality, weak entity type), relational model (keys, schema, tables); advanced level: recursive and ternary relationships, anomalies and normal forms 1 to 3.

### Q2.2 Q2 SQL
*EN: Q2 SQL*

- Kurz (DE): Select-Abfragen mit Projektion, Selektion, Aggregatfunktionen, Join, Sortierung und Gruppierung; erhöhtes Niveau: Unterabfragen, rekursive Beziehungen, DML, DDL und DCL.
- Kurz (EN): Select queries with projection, selection, aggregate functions, join, sorting and grouping; advanced level: subqueries, recursive relationships, DML, DDL and DCL.

### Q2.3 Q2 Webdatenbankprojekt *(Methode)*
*EN: Q2 Web database project*

- Kurz (DE): HTML-Formulare (get und post), Datenbankverbindung und Ausführen von SQL aus einem Programm, dynamische Webseiten mit Darstellung der Ergebnismenge; erhöhtes Niveau: Benutzerverwaltung und Zugriffsrechte.
- Kurz (EN): HTML forms (get and post), database connection and running SQL from a program, dynamic web pages showing the result set; advanced level: user management and access rights.

### Q2.4 Q2 Datenschutz und Datensicherheit
*EN: Q2 Data protection and data security*

- Kurz (DE): Recht auf informationelle Selbstbestimmung, Datenschutzprinzipien und -gesetze, Vertraulichkeit, Integrität und Verfügbarkeit, Zutritts-, Zugangs- und Zugriffskontrolle, Sicherheit bei der Internetnutzung.
- Kurz (EN): Right to informational self-determination, data protection principles and laws, confidentiality, integrity and availability, physical, system and data access control, security when using the internet.

### Q2.5 Q2 Relationenalgebra
*EN: Q2 Relational algebra*

- Kurz (DE): Kartesisches Produkt, Selektion, Projektion, Join, Abfrageterme und ihre Abbildung in SQL; erhöhtes Niveau: Vereinigung, Schnitt, Differenz, Umbenennung.
- Kurz (EN): Cartesian product, selection, projection, join, query terms and their mapping to SQL; advanced level: union, intersection, difference, renaming.

## Qualifikationsphase Q3 und Q4, Jahrgangsstufe 13 – Informatik  
Jahrgangsstufe(n) im JSON: 13  
(Quelle: Kerncurriculum Informatik gymnasiale Oberstufe, Hessisches Ministerium für Kultus, Bildung und Chancen, Ausgabe 2024 (Stand 01.08.2025), Abschnitt 3.3 Kurshalbjahre und Themenfelder; Qualifikationsphase Q3 und Q4; Link: https://kultus.hessen.de)

> Kurshalbjahr Q3 „Konzepte und Anwendungen der theoretischen Informatik“ (fünf Themenfelder, Themenfelder 1 und 2 verbindlich, etwa 12 Wochen) und Q4 „Vertiefendes Themenfeld“ (ein Themenfeld per Erlass, etwa 4 Wochen; zur Wahl stehen Q4.1, Q4.2 oder nicht bereits in Q1 bis Q3 festgelegte Felder wie Q1.3 bis Q1.5, Q3.3 bis Q3.5). Hier ist nur das Q4-Neue (Q4.1, Q4.2) als eigene Einheit aufgenommen; die wählbaren Q1/Q3-Felder sind dort schon erfasst.

### Q3.1 Q3 Formale Sprachen und Grammatiken
*EN: Q3 Formal languages and grammars*

- Kurz (DE): Reguläre und kontextfreie Grammatiken, Ableitung und Ableitungsbaum, Syntaxdiagramm, Sprache L(G); erhöhtes Niveau: Chomsky-Hierarchie.
- Kurz (EN): Regular and context-free grammars, derivation and derivation tree, syntax diagram, language L(G); advanced level: Chomsky hierarchy.

### Q3.2 Q3 Endliche Automaten
*EN: Q3 Finite automata*

- Kurz (DE): Deterministischer endlicher Automat, Akzeptor, Transduktor (Mealy-Automat), Zustandsdiagramm, Übergangstabelle, reguläre Ausdrücke, Grenzen; erhöhtes Niveau: nichtdeterministischer Automat und Potenzmengenkonstruktion.
- Kurz (EN): Deterministic finite automaton, acceptor, transducer (Mealy machine), state diagram, transition table, regular expressions, limits; advanced level: nondeterministic automaton and powerset construction.

### Q3.3 Q3 Kellerautomat
*EN: Q3 Pushdown automaton*

- Kurz (DE): Aufbau und Funktion des deterministischen Kellerautomaten, Zustandsdiagramm, Überführungsfunktion, Klammerausdrücke, Grenzen; erhöhtes Niveau: nichtdeterministischer Kellerautomat, kontextfreie Sprachen, Berechenbarkeit, Entscheidbarkeit, Halteproblem.
- Kurz (EN): Structure and function of the deterministic pushdown automaton, state diagram, transition function, bracket expressions, limits; advanced level: nondeterministic pushdown automaton, context-free languages, computability, decidability, halting problem.

### Q3.4 Q3 Turingmaschine
*EN: Q3 Turing machine*

- Kurz (DE): Aufbau, Zustandsdiagramm, Überführungsfunktion, Simulation von Turingmaschinen; erhöhtes Niveau: Turing-Berechenbarkeit, Churchsche These, Entscheidbarkeit, Halteproblem.
- Kurz (EN): Structure, state diagram, transition function, simulating Turing machines; advanced level: Turing computability, Church’s thesis, decidability, halting problem.

### Q3.5 Q3 Registermaschine
*EN: Q3 Register machine*

- Kurz (DE): Aufbau und Funktion, Befehlssatz mit Syntax und Semantik, einfache Registermaschinenprogramme (nah an Assembler), Klassifizierung von Problemen (polynomiale Laufzeit, asymptotische Laufzeit); erhöhtes Niveau: Registermaschinen-Berechenbarkeit.
- Kurz (EN): Structure and function, instruction set with syntax and semantics, simple register machine programs (close to assembler), classifying problems (polynomial running time, asymptotic running time); advanced level: register machine computability.

### Q4.1 Q4 Grundlagen der technischen Informatik
*EN: Q4 Fundamentals of technical computer science*

- Kurz (DE): Binär- und Hexadezimalzahlen, Rechnen mit Binärzahlen, Zweierkomplement, logische Gatter (IEC-Schreibweise), Schaltnetzanalyse mit Wahrheitstabelle, disjunktive Normalform, Vereinfachung mit KV-Diagrammen, Volladdierer; erhöhtes Niveau: RS- und D-Flip-Flop mit Anwendungen.
- Kurz (EN): Binary and hexadecimal numbers, binary arithmetic, two’s complement, logic gates (IEC notation), analysing combinational circuits with truth tables, disjunctive normal form, simplification with Karnaugh maps, full adder; advanced level: RS and D flip-flop with applications.

### Q4.2 Q4 Prolog als logische Programmiersprache
*EN: Q4 Prolog as a logic programming language*

- Kurz (DE): Fakten, Regeln, Prädikate (auch einfach rekursiv), Anfragen, Anwendungen wie Verwandtschaftsbeziehungen, Verkehrsverbindungen und Logikrätsel; erhöhtes Niveau: Listen und Listenoperationen.
- Kurz (EN): Facts, rules, predicates (also simple recursive ones), queries, applications such as kinship relations, transport connections and logic puzzles; advanced level: lists and list operations.

# Teil C – JSON

Siehe `hessen-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer).

# Teil D – Lücken

- Der Erlass, der in Q1 bis Q4 weitere Themenfelder und Schwerpunkte verbindlich festlegt, liegt nicht vor; dadurch ist nicht klar, welche der Felder Q1.3 bis Q1.5, Q3.3 bis Q3.5, Q4.1 und Q4.2 tatsächlich geprüft werden.
- Kein Informatik-Plan für die Jahrgänge 5/6 (nicht verfolgt).
- Stundenangaben je Themenfeld fehlen in der Sek I; in der Oberstufe nur als Richtwerte in Wochen je Kurshalbjahr.
- Die prozess- und inhaltsbezogenen Kompetenzen (P1–P5, I1–I5) sind nicht einzeln erfasst, nur die Themenfelder.

# Teil E – Unklarheiten

- Jahrgangszuordnung Sek I: Der Plan ordnet die Themenfelder keinem Jahrgang zu; im JSON eine Stufe 7–10 (Annahme: Wahlunterricht ab Jahrgang 7, Standards am Ende von 9/10).
- Die Unterbereiche T1.1 usw. sind eine eigene Gruppierung der inhaltlichen Schwerpunkte, die im Plan als Liste stehen.
- Da es sich um Wahlunterricht handelt, ist unklar, an welchen Schulen und in welchen Jahrgängen die Inhalte tatsächlich unterrichtet werden.
- Oberstufe: Jahrgangszählung wie in der Chemie-Datei des Landes (E = 11, Q1/Q2 = 12, Q3/Q4 = 13); der Plan selbst nennt nur Kurshalbjahre. Die Codes E.1 bis E.5 und Q1.1 bis Q4.2 stammen aus dem Plan.
- Grundlegendes Niveau (Grund- und Leistungskurs) und erhöhtes Niveau (nur Leistungskurs) stehen im selben Eintrag; das erhöhte Niveau ist in der Kurzbeschreibung als „erhöhtes Niveau“ gekennzeichnet. Q1.5 Graphen gilt nur für den Leistungskurs.
- Q4: Die wählbaren Felder aus Q1 und Q3 sind nicht doppelt aufgeführt, nur die neuen Felder Q4.1 und Q4.2.
- Der Plan nennt Halbjahrbezeichnungen Q1 bis Q4 für das Fach; welcher Jahrgang welches Kurshalbjahr hat, folgt der hessischen Zählung (Q1/Q2 im Jahr 12, Q3/Q4 im Jahr 13).
