# Hessen · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Hessen | Hessen |
| Schulart | Gymnasium (gymnasialer Bildungsgang, G9) | gymnasiale Oberstufe |
| Fach | Informatik (Wahlunterricht), Sek I | **Quelle fehlt** (Bericht des Projektinhabers: im Bericht vorhanden, nicht hochgeladen) |
| Quelle | „Kerncurriculum Informatik für den Wahlunterricht, Sekundarstufe I – gymnasialer Bildungsgang“, Hessisches Kultusministerium (Datei `Hessen_Informatik_Gymnasium_Sek1_Wahlunterricht.pdf`) | – |
| Stand | Wiesbaden, August 2021 | – |
| Link | https://kultus.hessen.de (Impressum: www.kultusministerium.hessen.de) | – |
| G8/G9 | G9 (wie bei Chemie: Lehrplan für Jahrgangsstufen 8 bis 13); Oberstufe wäre E = 11, Q1/Q2 = 12, Q3/Q4 = 13 | – |
| Informatik Pflicht oder Wahl | **Wahlunterricht** nach den Stundentafeln (§ 30 VOBGM); das Kerncurriculum ist für diesen Wahlunterricht die verbindliche Grundlage | – |
| Informatik ab Klasse | **7** (konzipiert für 4 Jahreswochenstunden insgesamt ab Jahrgangsstufe 7); Standards am Ende von 9/10 | – |
| Stunden | 4 Jahreswochenstunden insgesamt; keine Stunden je Themenfeld | – |
| Struktur | fünf Themenfelder mit inhaltlichen Schwerpunkten und Bezug zu prozess- und inhaltsbezogenen Kompetenzbereichen (I1–I5, P1–P5) | – |

**Themen mit Simulationspotenzial:**

- Binärzahlen, Horner-Schema, ASCII-Codierung (Themenfeld Hardware und Rechnerarchitektur)
- von-Neumann-Architektur und EVA-Prinzip
- Baumstrukturen (Hypertext, Dateisystem, DNS) und Netzstruktur des Internets
- Algorithmen mit Schleifen und Verzweigungen, Struktogramm und Programmablaufplan
- Datenbanken: ER-Diagramm, Tabellen, Selektion und Projektion
- Caesar-Chiffre und Chiffrierscheibe, Hashfunktionen, symmetrische und asymmetrische Verschlüsselung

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

# Teil C – JSON

Siehe `hessen-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer).

# Teil D – Lücken

- **Oberstufe: Quelle fehlt.** Das Kerncurriculum Informatik für die gymnasiale Oberstufe ist im Bericht des Projektinhabers vorhanden, aber nicht hochgeladen; nicht erfasst.
- Kein Informatik-Plan für die Jahrgänge 5/6 (nicht verfolgt).
- Stundenangaben je Themenfeld fehlen im Plan.

# Teil E – Unklarheiten

- Jahrgangszuordnung: Der Plan ordnet die Themenfelder keinem Jahrgang zu; im JSON eine Stufe 7–10 (Annahme: Wahlunterricht ab Jahrgang 7, Standards am Ende von 9/10).
- Die Unterbereiche T1.1 usw. sind eine eigene Gruppierung der inhaltlichen Schwerpunkte, die im Plan als Liste stehen.
- Da es sich um Wahlunterricht handelt, ist unklar, an welchen Schulen und in welchen Jahrgängen die Inhalte tatsächlich unterrichtet werden.
