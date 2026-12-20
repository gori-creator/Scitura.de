# Niedersachsen · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Niedersachsen | Niedersachsen |
| Schulart | Gymnasium | Gymnasium, Gesamtschule (gymnasiale Oberstufe), Kolleg |
| Fach | Informatik, vier Lernfelder (Schuljahrgänge 5–10, als Ganzes) | Informatik, grundlegendes Anforderungsniveau (gA) und erhöhtes Anforderungsniveau (eA) |
| Quelle | „Kerncurriculum für das Gymnasium, Schuljahrgänge 5–10: Informatik“, Niedersächsisches Kultusministerium, 2014 (Datei `Niedersachsen_Informatik_Gymnasium_Sek_I_Klasse_5-10_Kerncurriculum.pdf`) | „Kerncurriculum für das Gymnasium – gymnasiale Oberstufe, die Gesamtschule – gymnasiale Oberstufe, das Kolleg: Informatik“, Niedersächsisches Kultusministerium (Datei `Niedersachsen_Informatik_Gymnasium_Oberstufe_Kerncurriculum.pdf`, 26 Seiten) |
| Stand | 2014 | herausgegeben 2017 |
| Link | https://www.cuvo.nibis.de/ | https://www.cuvo.nibis.de/ (im Dokument als Bezugsquelle genannt: http://www.cuvo.nibis.de) |
| G8/G9 | Schuljahrgänge 5–10 nicht nach Klassen aufgeteilt (Annahme: ein Block 5–10) | Einführungsphase = Jg. 11, Qualifikationsphase = Jg. 12–13 (Annahme wie bei Chemie) |
| Pflicht/Wahl | Der Plan nennt keine Wochenstunden und kein Pflichtfach; die Schule wählt Module und Reihenfolge. In der Einführungsphase ist laut Kap. 3.4 ein Halbjahr mit zwei Stunden Informatik Voraussetzung für die Qualifikationsphase | In der Oberstufe als Unterrichtsfach mit gA und eA; ob Pflicht- oder Wahlfach und ab welcher Klasse Informatik in der Sek I unterrichtet wird, steht nicht in der Datei |
| Struktur | vier Lernfelder (Daten und ihre Spuren; Computerkompetenz; Algorithmisches Problemlösen; Automatisierte Prozesse) mit Modulen, je Spalten Basis, Vertiefung, Ergänzung; prozessbezogene und inhaltsbezogene Kompetenzen | drei Lernfelder (Algorithmen und Datenstrukturen; Informationen und Daten; Automaten und Sprachen), je in Module gegliedert; Spalten „Einführungsphase“, „Qualifikationsphase“ und „Erweiterung eA“; dazu vier prozessbezogene und vier inhaltsbezogene Kompetenzbereiche |

**Hinweis zur Spaltenzuordnung:** Die Tabellen des Kerncurriculums sind als Text mit Spalten ausgelesen; die Zuordnung der Zeilen zu den Spalten stützt sich auf die Einrückung und ist in Einzelfällen unsicher (siehe Teil E).

**Projektunterricht:** In der Qualifikationsphase mindestens eine Projektphase von drei Unterrichtswochen in einem der ersten drei Halbjahre und insgesamt mindestens acht Wochen Projektarbeit.

**Über den Kern hinaus empfohlen (nicht als Lernbereiche erfasst):** Algorithmen auf Graphen, genetische Algorithmen, Komplexitätstheorie; AES, RSA, Diffie-Hellman-Schlüsseltausch; Turingmaschine, Chomsky-Hierarchie, zelluläre Automaten, L-Systeme, Petri-Netze, Schaltnetze, Schaltwerke.

**Themen mit Simulationspotenzial:**
- Dualzahlen, ASCII, RGB (Einführungsphase)
- Caesar- und Vigenère-Verfahren, Häufigkeitsanalyse, symmetrische/asymmetrische Verschlüsselung
- Sortieren und Suchen in Reihungen, Stapel und Schlange, Binärbäume und binäre Suchbäume, Baumdurchläufe
- Rekursion und Teile-und-herrsche (eA)
- Lauflängen- und Huffman-Codierung, Paritätsbit und Hamming-Code
- Internet: Router, DNS, Client/Server
- relationale Datenbanken und SQL-Abfragen
- endliche Automaten, Mealy-Automat, Kellerautomat, Grammatiken
- Tracetabellen, Effizienz von Algorithmen

**Datenlage:** Sek I (Kerncurriculum 2014, Schuljahrgänge 5–10) und Oberstufe (2017) liegen vor.

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Sekundarstufe I, Schuljahrgänge 5–10 (Kerncurriculum 2014)  
Jahrgangsstufe(n) im JSON: 5–10  
(Quelle: „Kerncurriculum für das Gymnasium, Schuljahrgänge 5–10: Informatik“, Niedersächsisches Kultusministerium, 2014 (Datei `Niedersachsen_Informatik_Gymnasium_Sek_I_Klasse_5-10_Kerncurriculum.pdf`), Kap. 3 (Lernfelder und Module); Link: https://www.cuvo.nibis.de/)

> Kerncurriculum 2014 für die Schuljahrgänge 5–10 als Ganzes. Vier Lernfelder mit Modulen; jedes Modul hat drei Spalten (Basis, Vertiefung, Ergänzung). Wird ein Modul gewählt, ist die Basis verbindlich; Auswahl und Reihenfolge der Module sowie die Zuordnung zu Schuljahrgängen legt die Schule fest. Daher ist hier ein einziger Block 5–10 geführt, die Codes S1.1 bis S4.3 sind eigene Kürzel. ENTWURF: Jahrgangszuordnung nicht im Plan.

### S1.1 Aufbau von Netzwerken (Schwerpunkt Internet)
*EN: Structure of networks (focus on the internet)*

- Kurz (DE): Bausteine und Aufbau von Netzwerken, Weg einer Nachricht durch das Internet, Adressen und Dienste; Basis, Vertiefung und Ergänzung steigern Tiefe und Abstraktion.
- Kurz (EN): Components and structure of networks, path of a message through the internet, addresses and services; basic, advanced and supplementary levels increase depth and abstraction.

### S1.2 Datenaustausch in Netzwerken
*EN: Data exchange in networks*

- Kurz (DE): Codierung von Nachrichten, Protokolle als vereinbarte Regeln der Kommunikation, Ablauf einer Übertragung.
- Kurz (EN): Coding of messages, protocols as agreed communication rules, course of a transmission.

### S1.3 Datenschutz und Datensicherheit
*EN: Data protection and data security*

- Kurz (DE): Missbrauch von Daten, sichere Passwörter, Verschlüsselung durch Substitution und Transposition (Caesar, Vigenère), asymmetrische Verfahren und digitale Signatur, AGB und informationelle Selbstbestimmung.
- Kurz (EN): Misuse of data, secure passwords, encryption by substitution and transposition (Caesar, Vigenère), asymmetric methods and digital signature, terms of use and informational self-determination.

### S1.4 Verwaltung von Daten
*EN: Managing data*

- Kurz (DE): Daten in Tabellen, Schlüssel, Filtern und Sortieren, Suchanfragen und Aggregate, Chancen und Risiken der Datenanalyse.
- Kurz (EN): Data in tables, keys, filtering and sorting, queries and aggregates, opportunities and risks of data analysis.

### S2.1 Aufbau von Computersystemen
*EN: Structure of computer systems*

- Kurz (DE): Hardwarekomponenten, EVA-Prinzip, Betriebssystem, Lizenzmodelle.
- Kurz (EN): Hardware components, input-processing-output principle, operating system, licence models.

### S2.2 Speichern von Daten
*EN: Storing data*

- Kurz (DE): Speichermedien, Dateiverwaltung, Datensicherung, Dateiformate, Kompression (Lauflängencodierung), Bilddaten (Pixel, Farbmodelle).
- Kurz (EN): Storage media, file management, backups, file formats, compression (run-length coding), image data (pixels, colour models).

### S2.3 Textverarbeitung, Präsentation und Bildbearbeitung *(Methode)*
*EN: Word processing, presentation and image editing*

- Kurz (DE): Anwendungsprogramme zielgerichtet nutzen, Farbmodelle RGB/CMYK, Pixel- und Vektorgrafik, Urheberrecht.
- Kurz (EN): Using application programs purposefully, colour models RGB/CMYK, raster and vector graphics, copyright.

### S3.1 Algorithmusbegriff
*EN: Concept of an algorithm*

- Kurz (DE): Algorithmen aus dem Alltag, Eigenschaften eines Algorithmus, Darstellung als Ablaufbeschreibung.
- Kurz (EN): Everyday algorithms, properties of an algorithm, representation as a process description.

### S3.2 Algorithmisieren und Implementieren
*EN: Algorithmising and implementing*

- Kurz (DE): Grafische Programmierung und textbasierte Sprache, Struktogramm und Tracetabelle, Variablen, Bedingungen und Schleifen, Objekte und Attribute, Testen, Effizienzvergleich.
- Kurz (EN): Graphical programming and a text-based language, structure diagram and trace table, variables, conditions and loops, objects and attributes, testing, efficiency comparison.

### S4.1 Automatisierte Prozesse im Alltag
*EN: Automated processes in everyday life*

- Kurz (DE): Beispiele automatisierter Abläufe erkennen und beschreiben, Auswirkungen auf Alltag und Beruf.
- Kurz (EN): Recognising and describing examples of automated processes, effects on everyday life and work.

### S4.2 Modellierung von Automaten
*EN: Modelling automata*

- Kurz (DE): Zustandsgraph eines Automaten zeichnen, Eingaben und Übergänge, Simulation des Verhaltens.
- Kurz (EN): Drawing the state graph of an automaton, inputs and transitions, simulating the behaviour.

### S4.3 Technische Realisierung automatisierter Prozesse
*EN: Technical realisation of automated processes*

- Kurz (DE): Sensoren und Aktoren, Roboter, Steuerungsalgorithmus, einfache Schaltnetze.
- Kurz (EN): Sensors and actuators, robots, control algorithm, simple switching circuits.

## Jahrgangsstufe 11  
Jahrgangsstufe(n) im JSON: 11  
(Quelle: Kerncurriculum Informatik, gymnasiale Oberstufe (2017), Kap. 3.3 Lernfelder, Spalte „Einführungsphase“; Link: https://www.cuvo.nibis.de/)

> Einführungsphase. Erfasst ist nur die Oberstufe; die Sekundarstufe I ist nicht vorhanden (Quelle fehlt).

### LF1 Algorithmen und Datenstrukturen
*EN: Algorithms and data structures*

- Kurz (DE): Grundbausteine von Algorithmen, Variablen und Operationen sowie einfache Zeichenkettenverarbeitung.
- Kurz (EN): Basic building blocks of algorithms, variables and operations, and simple string processing.
- Unterbereiche:
  - LF1.1 Grundlagen der Algorithmik · *Foundations of algorithmics* – Anweisung, Sequenz, Schleife und Verzweigung; Algorithmen entwerfen und darstellen; Variablen, Wertzuweisung und Tracetabelle; Operationen zur Strukturierung. · *EN: Statement, sequence, loop and branch; designing and presenting algorithms; variables, assignment and trace tables; operations for structuring code.*
  - LF1.2 Datenstrukturen · *Data structures* – Algorithmen mit elementaren Zeichenkettenoperationen entwerfen und implementieren. · *EN: Designing and implementing algorithms with elementary string operations.*

### LF2 Informationen und Daten
*EN: Information and data*

- Kurz (DE): Einfache Verschlüsselung, Datenschutz, Codierung von Daten und Grundaufbau des Internets.
- Kurz (EN): Simple encryption, data protection, coding of data and the basic structure of the internet.
- Unterbereiche:
  - LF2.1 Kryptologie · *Cryptology* – Transposition und Substitution, monoalphabetische Verfahren wie Caesar, Häufigkeitsanalyse und Sicherheit einfacher Verfahren. · *EN: Transposition and substitution, monoalphabetic ciphers such as Caesar, frequency analysis and the security of simple ciphers.*
  - LF2.2 Datenschutz · *Data protection* – Rechtliche Rahmenbedingungen im Umgang mit persönlichen Daten, etwa informationelle Selbstbestimmung. · *EN: Legal framework for handling personal data, such as informational self-determination.*
  - LF2.3 Codierung und Übertragung von Daten · *Coding and transmission of data* – Grundlegende Codierungen wie Dualzahlen, ASCII und RGB; zentrale Komponenten eines Informatiksystems und dezentraler Aufbau des Internets mit Client, Server, Router und DNS, Kommunikationswege und Sicherheit. · *EN: Basic codings such as binary numbers, ASCII and RGB; central components of a computer system and the decentralised structure of the internet with client, server, router and DNS, communication paths and security.*

## Jahrgangsstufe 12–13  
Jahrgangsstufe(n) im JSON: 12–13  
(Quelle: Kerncurriculum Informatik, gymnasiale Oberstufe (2017), Kap. 3.3 Lernfelder, Spalten „Qualifikationsphase“ und „Erweiterung eA“; Link: https://www.cuvo.nibis.de/)

> Qualifikationsphase; Kompetenzen der Spalte „Erweiterung eA“ gelten nur im erhöhten Anforderungsniveau. Zuordnung zu 12–13 ist eine Annahme.

### LF1 Algorithmen und Datenstrukturen
*EN: Algorithms and data structures*

- Kurz (DE): Algorithmen analysieren und umsetzen, Parameter und Variablen, Klassen und Objekte, Reihungen, Stapel und Schlange; auf erhöhtem Niveau Effizienz, Rekursion, Klassenmodelle und Bäume.
- Kurz (EN): Analysing and implementing algorithms, parameters and variables, classes and objects, arrays, stacks and queues; at advanced level efficiency, recursion, class models and trees.
- Unterbereiche:
  - LF1.1 Grundlagen der Algorithmik · *Foundations of algorithmics* – Funktionsweise gegebener Algorithmen analysieren, in Worten darstellen; Variablentypen, lokale und globale Variablen, Übergabeparameter und Rückgabewerte. Nur eA: Effizienz mit Abschätzung von Speicherbedarf und Operationenzahl, Rekursion, Teile-und-herrsche. · *EN: Analysing given algorithms and describing them verbally; variable types, local and global variables, parameters and return values. Advanced level only: efficiency with estimates of memory and number of operations, recursion, divide and conquer.*
  - LF1.2 Klassen und Objekte · *Classes and objects* – Algorithmen mit gegebenen und eigenen Klassen und Objekten. Nur eA: Klassen und Beziehungen (Assoziation, Vererbung) entwerfen und als Klassendiagramm darstellen. · *EN: Algorithms using given and own classes and objects. Advanced level only: designing classes and relations (association, inheritance) and showing them in class diagrams.*
  - LF1.3 Statische und dynamische Datenstrukturen · *Static and dynamic data structures* – Reihungen (ein- und zweidimensional) verwalten, suchen und sortieren; Stapel, Schlange und dynamische Reihung. Nur eA: Binärbaum, Baumdurchläufe (pre-, in-, postorder), binäre Suchbäume. · *EN: Managing, searching and sorting arrays (one- and two-dimensional); stack, queue and dynamic array. Advanced level only: binary tree, tree traversals (pre-, in-, postorder), binary search trees.*

### LF2 Informationen und Daten
*EN: Information and data*

- Kurz (DE): Verschlüsselung, Datenschutz, Kompression und Fehlererkennung, Protokolle und Datenbanken.
- Kurz (EN): Encryption, data protection, compression and error detection, protocols and databases.
- Unterbereiche:
  - LF2.1 Kryptologie · *Cryptology* – Polyalphabetische Substitution (Vigenère), Sicherheit symmetrischer Verfahren, symmetrische und asymmetrische Verschlüsselung, digitale Signaturen und Zertifikate. Nur eA: ein symmetrisches Verfahren entwerfen, moderne Blockchiffren. · *EN: Polyalphabetic substitution (Vigenère), security of symmetric ciphers, symmetric and asymmetric encryption, digital signatures and certificates. Advanced level only: designing a symmetric cipher, modern block ciphers.*
  - LF2.2 Datenschutz · *Data protection* – Chancen und Risiken der automatisierten Datenanalyse. · *EN: Opportunities and risks of automated data analysis.*
  - LF2.3 Codierung und Übertragung von Daten · *Coding and transmission of data* – Datenkompression (Lauflängencodierung, Huffman-Codierung) und ein Protokoll zur Datenübertragung. Nur eA: Kompressionsverfahren entwerfen, verlustfreie und verlustbehaftete Kompression, Fehlererkennung und -korrektur (Paritätsbit, (7,4)-Hamming-Code). · *EN: Data compression (run-length coding, Huffman coding) and a protocol for data transmission. Advanced level only: designing a compression method, lossless and lossy compression, error detection and correction (parity bit, (7,4) Hamming code).*
  - LF2.4 Datenbanken · *Databases* – Aufbau relationaler Datenbanken (Datensatz, Schlüssel, Tabelle), Anomalien, einfache und Verbundabfragen, Aggregatfunktionen. Nur eA: ER-Modelle lesen und entwerfen, in relationales Schema umsetzen. · *EN: Structure of relational databases (record, key, table), anomalies, simple and join queries, aggregate functions. Advanced level only: reading and designing ER models and converting them to a relational schema.*

### LF3 Automaten und Sprachen
*EN: Automata and languages*

- Kurz (DE): Zustandsbasierte Modellierung mit endlichen Automaten; auf erhöhtem Niveau Kellerautomaten und formale Grammatiken.
- Kurz (EN): State-based modelling with finite automata; at advanced level pushdown automata and formal grammars.
- Unterbereiche:
  - LF3.1 Automatenmodelle · *Automaton models* – Deterministischer endlicher Automat und Mealy-Automat, Zustandsgraphen entwickeln und analysieren, Grenzen endlicher Automaten. Nur eA: Kellerautomat. · *EN: Deterministic finite automaton and Mealy machine, developing and analysing state graphs, limits of finite automata. Advanced level only: pushdown automaton.*
  - LF3.2 Formale Sprachen · *Formal languages* – Nur eA: Eigenschaften formaler Sprachen, Grammatiken (regulär, kontextfrei) entwerfen, von Grammatiken erzeugte Sprachen, Zusammenhang regulärer Grammatiken und endlicher Automaten. · *EN: Advanced level only: properties of formal languages, designing grammars (regular, context-free), languages generated by grammars, relation between regular grammars and finite automata.*

### PROJ Projektorientierter Unterricht *(Methode)*
*EN: Project-based teaching*

- Kurz (DE): In der Qualifikationsphase sind Projektphasen von insgesamt mindestens acht Wochen vorgesehen, eine davon mindestens drei Wochen am Stück.
- Kurz (EN): Project phases totalling at least eight weeks are required in the qualification phase, one of them at least three weeks in a row.

# Teil C – JSON

Siehe `niedersachsen-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- Sek I: Der Plan nennt weder Wochenstunden noch eine Klassenstufe, ab der Informatik unterrichtet wird, noch ob es Pflichtfach ist; Module sind frei wählbar und nicht den Schuljahrgängen zugeordnet.
- Die prozessbezogenen und inhaltsbezogenen Kompetenzen (Kap. 3.1 und 3.2) sowie die Anhänge der Sek-I-Datei sind nicht als Lernbereiche erfasst.
- Die Datei enthält nur die Oberstufe; Stundentafel, Wochenstunden und Verteilung auf die Halbjahre stehen nicht darin (die Fachkonferenz legt die Zuordnung zu den Halbjahren fest).
- Das gesonderte Dokument mit den Standards und Schreibweisen für die Abiturprüfung (Kap. 3.5) liegt nicht vor.
- Die Anhänge (Operatorenliste, Kompetenzübersicht) sind nicht als Lernbereiche erfasst.

# Teil E – Unklarheiten

- Jahrgangszuordnung: Einführungsphase = 11, Qualifikationsphase = 12–13 (Annahme wie bei Chemie, Entwurf, bitte am Lehrplan prüfen).
- Spaltenzuordnung der Tabellen (Einführungsphase, Qualifikationsphase, Erweiterung eA) ist aus der Textdarstellung abgeleitet. Unsicher: Die Zeilen „Fehlererkennung, Paritätsbit, Hamming-Code“ und „Kompression verlustfrei/verlustbehaftet“ stehen in der Spalte eA; die Module „Datenbanken“ und „Automatenmodelle“ haben keinen Eintrag in der Einführungsphase.
- Die Einführungsphase der Lernfelder erscheint im JSON als Jahrgang 11; Qualifikationsphase und eA-Erweiterung sind in Jahrgang 12–13 zusammengefasst, die eA-Anteile sind im Text mit „Nur eA“ gekennzeichnet.
- Das Kerncurriculum beschreibt Module nicht als Unterrichtsfolge; die Codes (LF1, LF1.1 …) sind eigene Kürzel.
- Sek I: Weil der Plan keine Klassen zuordnet, ist alles ein Block „Jahrgangsstufe 5–10“ (Entwurf). Die Codes S1.1 bis S4.3 (S = Sekundarstufe I) sind eigene Kürzel und kollidieren nicht mit LF1 bis LF3 der Oberstufe. Die drei Spalten Basis/Vertiefung/Ergänzung sind in einer Kurzbeschreibung zusammengefasst.
- Kap. 3.4 (Einführungsphase des Gymnasiums als Brücke) nennt verpflichtende Kompetenzen aus dem Modul „Algorithmisieren und Implementieren“; diese sind nicht als eigener Eintrag geführt, sondern über S3.2 und die Oberstufe (Einführungsphase, Jahrgang 11) abgedeckt.
