import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Sachsen-Anhalt (Fachlehrplan).
 * Aufbereitung: docs/lehrplaene/sachsen-anhalt-gymnasium-informatik.json und sachsen-anhalt-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const sachsenAnhaltGymnasiumInformatik: StateCurriculum = {
  id: "sachsen-anhalt-gymnasium-informatik",
  subject: "informatik",
  slug: L('sachsen-anhalt-gymnasium', 'saxony-anhalt-gymnasium'),
  state: L("Sachsen-Anhalt", "Saxony-Anhalt"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Fachlehrplan",
  grades: [
    {
      grade: 9,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Wahlpflichtfach Informatik ab Schuljahrgang 9. Codes sind eigene Kürzel.", "Informatics is an elective-compulsory subject from grade 9. Codes are own abbreviations."),
      units: [
        {
          code: "9.1",
          title: L("Algorithmen interpretieren und entwickeln", "Interpreting and developing algorithms"),
          summary: L("Handlungsabläufe und Algorithmen formulieren, algorithmische Grundbausteine, ikonische Programmiersprache, endliche Automaten mit Ausgabe.", "Formulating courses of action and algorithms, basic algorithmic building blocks, iconic programming language, finite automata with output."),
          parts: [
            {
              code: "9.1.1",
              title: L("Algorithmen und Programmierung (ikonische Sprache)", "Algorithms and programming (iconic language)"),
              summary: L("Algorithmus, Eigenschaften, Anweisung, Folge, Verzweigung und Wiederholung, Variable als Speicherplatz, Problemlösungszyklus, Testen und Weiterentwickeln.", "Algorithm, its properties, statement, sequence, branch and repetition, variable as a memory location, problem-solving cycle, testing and refining."),
              simulations: ["roboter-programmieren"],
            },
            {
              code: "9.1.2",
              title: L("Endliche Automaten mit Ausgabe", "Finite automata with output"),
              summary: L("Reale Automaten analysieren, Automatentafel und Zustandsdiagramm als zwei Darstellungen der Überführungs- und Ausgabefunktion.", "Analysing real automata, automaton table and state diagram as two representations of the transition and output function."),
              simulations: ["automat-mit-ausgabe"],
            },
          ],
        },
        {
          code: "9.2",
          title: L("Grundlagen von Informatiksystemen verstehen", "Understanding the foundations of computer systems"),
          summary: L("Information und Daten, Zahlensysteme und Codierung, Dateiformate, Aufbau von Rechnern, logische Grundschaltungen, Netze.", "Information and data, number systems and coding, file formats, structure of computers, basic logic circuits, networks."),
          parts: [
            {
              code: "9.2.1",
              title: L("Daten, Codierung und Zahlensysteme", "Data, coding and number systems"),
              summary: L("Information als kontextbezogene Interpretation von Daten, Maßeinheiten und Kodierung, Zahlensysteme der Informatik, Dateiformate, Datensicherheit.", "Information as context-dependent interpretation of data, units and coding, number systems of computing, file formats, data security."),
              simulations: ["binaerzahlen", "zeichencodierung", "datenmengen"],
            },
            {
              code: "9.2.2",
              title: L("Rechneraufbau, Grundschaltungen und Netze", "Computer structure, basic circuits and networks"),
              summary: L("Logische Funktionen und Grundbausteine, Grundschaltungen (Flipflop, Halb- und Volladdierer), EVA-Prinzip und von-Neumann-Rechner, Dateiverwaltung, Prozesse, Intranet und Internet.", "Logic functions and basic building blocks, basic circuits (flip-flop, half and full adder), IPO principle and von Neumann computer, file management, processes, intranet and internet."),
              simulations: ["logikgatter", "addierer", "flipflop", "von-neumann-rechner", "scheduling", "dateisystem", "computer-aufbau"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      units: [
        {
          code: "10.1",
          title: L("Algorithmen- und Datenstrukturen implementieren und testen", "Implementing and testing algorithms and data structures"),
          summary: L("Textbasierte Programmierung, Klassen und Objekte mit UML, Datentypen und Variablen, Sortier- und Verschlüsselungsverfahren.", "Text-based programming, classes and objects with UML, data types and variables, sorting and encryption methods."),
          parts: [
            {
              code: "10.1.1",
              title: L("Klassen, Objekte und Datentypen", "Classes, objects and data types"),
              summary: L("Klasse, Objekt, Attribut, Methode, UML-Klassen- und Objektdiagramm; einfache und strukturierte Datentypen, Variablen und Konstanten, Operatoren.", "Class, object, attribute, method, UML class and object diagram; simple and structured data types, variables and constants, operators."),
              simulations: ["objekte-klassen"],
            },
            {
              code: "10.1.2",
              title: L("Algorithmen in einer textbasierten Sprache, Sortieren und Verschlüsseln", "Algorithms in a text-based language, sorting and encrypting"),
              summary: L("Algorithmische Grundbausteine textbasiert umsetzen und grafisch darstellen; ein elementares Sortierverfahren und ein elementares Verschlüsselungsverfahren implementieren und testen; mögliche Vertiefung mit weiterem Sortier-, Verschlüsselungs- oder Suchverfahren.", "Implementing basic algorithmic building blocks in text and showing them graphically; implementing and testing an elementary sorting method and an elementary encryption method; possible extension with another sorting, encryption or search method."),
              simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "suchen", "caesar", "struktogramm"],
            },
          ],
        },
        {
          code: "10.2",
          title: L("Informatiksysteme in der Lebens- und Arbeitswelt verstehen", "Understanding computer systems in daily and working life"),
          summary: L("Endliche Automaten ohne Ausgabe, formale Sprachen und Grammatiken, TCP/IP-Netzwerke und Netzsicherheit.", "Finite automata without output, formal languages and grammars, TCP/IP networks and network security."),
          parts: [
            {
              code: "10.2.1",
              title: L("Endliche Automaten und formale Sprachen", "Finite automata and formal languages"),
              summary: L("Automaten ohne Ausgabe entwerfen, akzeptierte Sprache darstellen, Grammatik, Syntaxdiagramme, Akzeptor implementieren, Grenzen automatisierter Systeme (z. B. Turing-Test).", "Designing automata without output, representing the accepted language, grammar, syntax diagrams, implementing an acceptor, limits of automated systems (for example the Turing test)."),
              simulations: ["endliche-automaten", "grammatiken"],
            },
            {
              code: "10.2.2",
              title: L("Netzwerke", "Networks"),
              summary: L("TCP/IP-Netzwerke mit Schichtenmodell, Adressierung, Adressauflösung und Routing, Dienste, Protokolle und Ports, Peer-to-Peer und Client-Server, Firewall, Virenschutz und Backup.", "TCP/IP networks with layer model, addressing, address resolution and routing, services, protocols and ports, peer-to-peer and client-server, firewall, virus protection and backup."),
              simulations: ["routing", "netzwerk-adressen", "schichtenmodell", "phishing"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 12,
      sourceUrl: "https://www.lisa.sachsen-anhalt.de/",
      note: L("Qualifikationsphase in vier Kursen; Reihenfolge nicht festgelegt.", "Qualification phase in four courses; order not fixed."),
      units: [
        {
          code: "K1",
          title: L("Kurs 1: Objektorientiertes Modellieren", "Course 1: object-oriented modelling"),
          summary: L("Objektorientierte Analyse, UML, Klassen, dynamische Datenstrukturen, Vererbung und Kommunikation zwischen Objekten.", "Object-oriented analysis, UML, classes, dynamic data structures, inheritance and communication between objects."),
          parts: [
            {
              code: "K1.1",
              title: L("Objektorientierte Analyse und Entwurf", "Object-oriented analysis and design"),
              summary: L("Anwendungsfalldiagramme, Klassen und Beziehungen, Aktivitäts- und Zustandsdiagramme, Entwurf in UML.", "Use case diagrams, classes and relations, activity and state diagrams, design in UML."),
              simulations: ["automat-mit-ausgabe", "objekte-klassen"],
            },
            {
              code: "K1.2",
              title: L("Implementierung", "Implementation"),
              summary: L("Klassen und Methoden implementieren, Objekte in dynamischen Datenstrukturen verwalten, speichern und laden, Konstruktoren, Überladen, Vererbung, Module und Bibliotheken, grafische Oberflächen, Tests.", "Implementing classes and methods, managing objects in dynamic data structures, saving and loading, constructors, overloading, inheritance, modules and libraries, graphical interfaces, testing."),
              simulations: ["listen", "objekte-klassen"],
            },
          ],
        },
        {
          code: "K2",
          title: L("Kurs 2: Daten erfassen, strukturieren und verarbeiten", "Course 2: collecting, structuring and processing data"),
          summary: L("Datenbankentwurf mit dem Entity-Relationship-Modell, relationale Schemata bis zur dritten Normalform und Abfragesprache.", "Database design with the entity-relationship model, relational schemas up to third normal form and a query language."),
          parts: [
            {
              code: "K2.1",
              title: L("Datenmodellierung und relationale Datenbanken", "Data modelling and relational databases"),
              summary: L("Entitäten, Attribute, Relationen, Kardinalitäten, ER-Diagramm, Primär- und Sekundärschlüssel, Normalisierung bis zur 3. Normalform, Frontend und Backend.", "Entities, attributes, relations, cardinalities, ER diagram, primary and secondary keys, normalisation up to third normal form, frontend and backend."),
              simulations: ["er-modell", "normalisierung"],
            },
            {
              code: "K2.2",
              title: L("Abfragesprache", "Query language"),
              summary: L("Daten mit einer Abfragesprache anzeigen und manipulieren.", "Displaying and manipulating data with a query language."),
              simulations: ["sql-abfragen"],
            },
          ],
        },
        {
          code: "K3",
          title: L("Kurs 3: Software Engineering und Projektarbeit", "Course 3: software engineering and project work"),
          summary: L("Softwareprojekt im Team von Analyse über Entwurf und Implementierung bis zu Test, Dokumentation und Präsentation.", "Software project in a team from analysis via design and implementation to testing, documentation and presentation."),
          method: true,
        },
        {
          code: "K4",
          title: L("Kurs 4: Aktuelle Entwicklungen der Informatik im gesellschaftlichen Kontext", "Course 4: current developments in computing in a social context"),
          summary: L("Chancen, Risiken und Grenzen von Informatiksystemen an aktuellen Beispielen wie Smart Home, Big Data, virtuelle Welten.", "Opportunities, risks and limits of computer systems with current examples such as smart home, big data, virtual worlds."),
          simulations: ["datenspuren"],
        },
      ],
    },
  ],
};
