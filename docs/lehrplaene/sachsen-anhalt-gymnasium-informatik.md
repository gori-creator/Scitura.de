# Sachsen-Anhalt · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Sachsen-Anhalt | Sachsen-Anhalt |
| Schulart | Gymnasium | Gymnasium (Einführungs- und Qualifikationsphase) |
| Fach | Informatik, Schuljahrgang 9 | Informatik, Schuljahrgang 10 (Einführungsphase) und 11/12 (Qualifikationsphase) |
| Quelle | „Fachlehrplan Gymnasium Informatik“, Land Sachsen-Anhalt (Datei `Sachsen-Anhalt_Informatik_Gymnasium_Fachlehrplan.pdf`, 26 Seiten); ein gemeinsames Dokument für alle Schuljahrgänge | dasselbe Dokument |
| Stand | 15.05.2017 (Titelseite) | 15.05.2017 |
| Link | https://www.lisa.sachsen-anhalt.de/ (im Dokument ist der Bildungsserver http://www.bildung-lsa.de genannt, Lizenz CC BY-SA 3.0) | ebenso |
| G8/G9 | Der Plan zählt die Einführungsphase als Schuljahrgang 10 und die Qualifikationsphase als 11/12 (Abitur nach Jahrgang 12); wie bei Chemie ist 11/12 als Stufe 11–12 erfasst | ebenso |
| Pflicht/Wahl | **Wahlpflichtfach** Informatik in den Schuljahrgängen **9 bis 12** (Kompetenzen auf grundlegendem Anforderungsniveau); Informatik in 5–8 wird nicht beschrieben | ebenso |
| Stunden | keine Wochenstunden im Plan | keine |
| Struktur | fünf Inhaltsbereiche (Information und Daten; Algorithmen; Sprachen und Automaten; Informatiksysteme; Informatik, Mensch und Gesellschaft) und fünf Kompetenzbereiche; je Schuljahrgang Kompetenzschwerpunkte mit grundlegenden Wissensbeständen und möglichen Projekten | Einführungsphase: zwei Kompetenzschwerpunkte; Qualifikationsphase: vier Kurse (1 Objektorientiertes Modellieren, 2 Daten erfassen, strukturieren und verarbeiten, 3 Software Engineering und Projektarbeit, 4 Aktuelle Entwicklungen) |

**Hinweis:** Das Dokument ist als Fachlehrplan nach Inhalts- und Kompetenzbereichen aufgebaut und enthält keine eigenen Stundenansätze. Die Sek I (5–8) wird nicht beschrieben, da Informatik erst ab Jahrgang 9 als Wahlpflichtfach besteht.

**Themen mit Simulationspotenzial:**
- endliche Automaten mit und ohne Ausgabe (Automatentafel, Zustandsdiagramm), Akzeptoren
- Grundschaltungen: Flipflop, Halb- und Volladdierer, logische Funktionen
- Zahlensysteme und Codierung, Maßeinheiten
- Sortier- und Verschlüsselungsverfahren
- Grammatiken und Syntaxdiagramme
- TCP/IP-Schichtenmodell, Adressierung und Routing, Ports
- ER-Modell, Normalisierung, Abfragesprache
- UML-Klassendiagramm, Objekte

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufe 9  
Jahrgangsstufe(n) im JSON: 9  
(Quelle: Fachlehrplan Gymnasium Informatik, Stand 15.05.2017, Kap. 3.2 (Schuljahrgang 9); Link: https://www.lisa.sachsen-anhalt.de/)

> Wahlpflichtfach Informatik ab Schuljahrgang 9. Codes sind eigene Kürzel.

### 9.1 Algorithmen interpretieren und entwickeln
*EN: Interpreting and developing algorithms*

- Kurz (DE): Handlungsabläufe und Algorithmen formulieren, algorithmische Grundbausteine, ikonische Programmiersprache, endliche Automaten mit Ausgabe.
- Kurz (EN): Formulating courses of action and algorithms, basic algorithmic building blocks, iconic programming language, finite automata with output.
- Unterbereiche:
  - 9.1.1 Algorithmen und Programmierung (ikonische Sprache) · *Algorithms and programming (iconic language)* – Algorithmus, Eigenschaften, Anweisung, Folge, Verzweigung und Wiederholung, Variable als Speicherplatz, Problemlösungszyklus, Testen und Weiterentwickeln. · *EN: Algorithm, its properties, statement, sequence, branch and repetition, variable as a memory location, problem-solving cycle, testing and refining.*
  - 9.1.2 Endliche Automaten mit Ausgabe · *Finite automata with output* – Reale Automaten analysieren, Automatentafel und Zustandsdiagramm als zwei Darstellungen der Überführungs- und Ausgabefunktion. · *EN: Analysing real automata, automaton table and state diagram as two representations of the transition and output function.*

### 9.2 Grundlagen von Informatiksystemen verstehen
*EN: Understanding the foundations of computer systems*

- Kurz (DE): Information und Daten, Zahlensysteme und Codierung, Dateiformate, Aufbau von Rechnern, logische Grundschaltungen, Netze.
- Kurz (EN): Information and data, number systems and coding, file formats, structure of computers, basic logic circuits, networks.
- Unterbereiche:
  - 9.2.1 Daten, Codierung und Zahlensysteme · *Data, coding and number systems* – Information als kontextbezogene Interpretation von Daten, Maßeinheiten und Kodierung, Zahlensysteme der Informatik, Dateiformate, Datensicherheit. · *EN: Information as context-dependent interpretation of data, units and coding, number systems of computing, file formats, data security.*
  - 9.2.2 Rechneraufbau, Grundschaltungen und Netze · *Computer structure, basic circuits and networks* – Logische Funktionen und Grundbausteine, Grundschaltungen (Flipflop, Halb- und Volladdierer), EVA-Prinzip und von-Neumann-Rechner, Dateiverwaltung, Prozesse, Intranet und Internet. · *EN: Logic functions and basic building blocks, basic circuits (flip-flop, half and full adder), IPO principle and von Neumann computer, file management, processes, intranet and internet.*

## Jahrgangsstufe 10  
Jahrgangsstufe(n) im JSON: 10  
(Quelle: Fachlehrplan Gymnasium Informatik, Stand 15.05.2017, Kap. 3.3 (Schuljahrgang 10, Einführungsphase); Link: https://www.lisa.sachsen-anhalt.de/)

### 10.1 Algorithmen- und Datenstrukturen implementieren und testen
*EN: Implementing and testing algorithms and data structures*

- Kurz (DE): Textbasierte Programmierung, Klassen und Objekte mit UML, Datentypen und Variablen, Sortier- und Verschlüsselungsverfahren.
- Kurz (EN): Text-based programming, classes and objects with UML, data types and variables, sorting and encryption methods.
- Unterbereiche:
  - 10.1.1 Klassen, Objekte und Datentypen · *Classes, objects and data types* – Klasse, Objekt, Attribut, Methode, UML-Klassen- und Objektdiagramm; einfache und strukturierte Datentypen, Variablen und Konstanten, Operatoren. · *EN: Class, object, attribute, method, UML class and object diagram; simple and structured data types, variables and constants, operators.*
  - 10.1.2 Algorithmen in einer textbasierten Sprache, Sortieren und Verschlüsseln · *Algorithms in a text-based language, sorting and encrypting* – Algorithmische Grundbausteine textbasiert umsetzen und grafisch darstellen; ein elementares Sortierverfahren und ein elementares Verschlüsselungsverfahren implementieren und testen; mögliche Vertiefung mit weiterem Sortier-, Verschlüsselungs- oder Suchverfahren. · *EN: Implementing basic algorithmic building blocks in text and showing them graphically; implementing and testing an elementary sorting method and an elementary encryption method; possible extension with another sorting, encryption or search method.*

### 10.2 Informatiksysteme in der Lebens- und Arbeitswelt verstehen
*EN: Understanding computer systems in daily and working life*

- Kurz (DE): Endliche Automaten ohne Ausgabe, formale Sprachen und Grammatiken, TCP/IP-Netzwerke und Netzsicherheit.
- Kurz (EN): Finite automata without output, formal languages and grammars, TCP/IP networks and network security.
- Unterbereiche:
  - 10.2.1 Endliche Automaten und formale Sprachen · *Finite automata and formal languages* – Automaten ohne Ausgabe entwerfen, akzeptierte Sprache darstellen, Grammatik, Syntaxdiagramme, Akzeptor implementieren, Grenzen automatisierter Systeme (z. B. Turing-Test). · *EN: Designing automata without output, representing the accepted language, grammar, syntax diagrams, implementing an acceptor, limits of automated systems (for example the Turing test).*
  - 10.2.2 Netzwerke · *Networks* – TCP/IP-Netzwerke mit Schichtenmodell, Adressierung, Adressauflösung und Routing, Dienste, Protokolle und Ports, Peer-to-Peer und Client-Server, Firewall, Virenschutz und Backup. · *EN: TCP/IP networks with layer model, addressing, address resolution and routing, services, protocols and ports, peer-to-peer and client-server, firewall, virus protection and backup.*

## Jahrgangsstufe 11–12  
Jahrgangsstufe(n) im JSON: 11–12  
(Quelle: Fachlehrplan Gymnasium Informatik, Stand 15.05.2017, Kap. 3.4 (Schuljahrgänge 11/12, Qualifikationsphase); Link: https://www.lisa.sachsen-anhalt.de/)

> Qualifikationsphase in vier Kursen; Reihenfolge nicht festgelegt.

### K1 Kurs 1: Objektorientiertes Modellieren
*EN: Course 1: object-oriented modelling*

- Kurz (DE): Objektorientierte Analyse, UML, Klassen, dynamische Datenstrukturen, Vererbung und Kommunikation zwischen Objekten.
- Kurz (EN): Object-oriented analysis, UML, classes, dynamic data structures, inheritance and communication between objects.
- Unterbereiche:
  - K1.1 Objektorientierte Analyse und Entwurf · *Object-oriented analysis and design* – Anwendungsfalldiagramme, Klassen und Beziehungen, Aktivitäts- und Zustandsdiagramme, Entwurf in UML. · *EN: Use case diagrams, classes and relations, activity and state diagrams, design in UML.*
  - K1.2 Implementierung · *Implementation* – Klassen und Methoden implementieren, Objekte in dynamischen Datenstrukturen verwalten, speichern und laden, Konstruktoren, Überladen, Vererbung, Module und Bibliotheken, grafische Oberflächen, Tests. · *EN: Implementing classes and methods, managing objects in dynamic data structures, saving and loading, constructors, overloading, inheritance, modules and libraries, graphical interfaces, testing.*

### K2 Kurs 2: Daten erfassen, strukturieren und verarbeiten
*EN: Course 2: collecting, structuring and processing data*

- Kurz (DE): Datenbankentwurf mit dem Entity-Relationship-Modell, relationale Schemata bis zur dritten Normalform und Abfragesprache.
- Kurz (EN): Database design with the entity-relationship model, relational schemas up to third normal form and a query language.
- Unterbereiche:
  - K2.1 Datenmodellierung und relationale Datenbanken · *Data modelling and relational databases* – Entitäten, Attribute, Relationen, Kardinalitäten, ER-Diagramm, Primär- und Sekundärschlüssel, Normalisierung bis zur 3. Normalform, Frontend und Backend. · *EN: Entities, attributes, relations, cardinalities, ER diagram, primary and secondary keys, normalisation up to third normal form, frontend and backend.*
  - K2.2 Abfragesprache · *Query language* – Daten mit einer Abfragesprache anzeigen und manipulieren. · *EN: Displaying and manipulating data with a query language.*

### K3 Kurs 3: Software Engineering und Projektarbeit *(Methode)*
*EN: Course 3: software engineering and project work*

- Kurz (DE): Softwareprojekt im Team von Analyse über Entwurf und Implementierung bis zu Test, Dokumentation und Präsentation.
- Kurz (EN): Software project in a team from analysis via design and implementation to testing, documentation and presentation.

### K4 Kurs 4: Aktuelle Entwicklungen der Informatik im gesellschaftlichen Kontext
*EN: Course 4: current developments in computing in a social context*

- Kurz (DE): Chancen, Risiken und Grenzen von Informatiksystemen an aktuellen Beispielen wie Smart Home, Big Data, virtuelle Welten.
- Kurz (EN): Opportunities, risks and limits of computer systems with current examples such as smart home, big data, virtual worlds.

# Teil C – JSON

Siehe `sachsen-anhalt-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- Unterstufe 5–6 und Jahrgänge 7–8: im Plan nicht beschrieben (Informatik beginnt als Wahlpflichtfach in Jahrgang 9).
- Wochenstunden und Stundenansätze stehen nicht im Plan.
- Der Abschnitt „Kompetenzbereiche“ (2.3) und der Beitrag zu Schlüsselkompetenzen sind nicht als eigene Lernbereiche erfasst.
- Konkrete Themen der Qualifikationsphase (Kurs 4) werden nur beispielhaft genannt.

# Teil E – Unklarheiten

- Die Zuordnung der Einführungsphase zu Jahrgang 10 steht im Plan selbst (Schuljahrgang 10 (Einführungsphase)); die Qualifikationsphase 11/12 ist als Stufe 11–12 erfasst (wie bei Chemie).
- Die vier Kurse der Qualifikationsphase sind nicht auf Halbjahre verteilt; die Reihenfolge ist nicht festgelegt (Annahme: alle gehören zu 11–12).
- Die Codes (9.1, K1 …) sind eigene Kürzel; der Plan nummeriert die Kompetenzschwerpunkte nicht.
- In der Datei gibt es kein Grund-/Leistungskursniveau; das Wahlpflichtfach strebt grundlegendes Niveau an, mit erweiterten Kompetenzen in einigen Bereichen.
