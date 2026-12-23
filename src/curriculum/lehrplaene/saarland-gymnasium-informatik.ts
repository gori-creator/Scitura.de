import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Saarland (Lehrplan).
 * Aufbereitung: docs/lehrplaene/saarland-gymnasium-informatik.json und saarland-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const saarlandGymnasiumInformatik: StateCurriculum = {
  id: "saarland-gymnasium-informatik",
  subject: "informatik",
  slug: L('saarland-gymnasium', 'saarland-gymnasium'),
  state: L("Saarland", "Saarland"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplan",
  grades: [
    {
      grade: 7,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Neunjähriges Gymnasium; Prozentangaben sind grobe Zeitanteile. Codes sind eigene Kürzel.", "Nine-year Gymnasium; percentages are rough time shares. Codes are own abbreviations."),
      units: [
        {
          code: "7.1",
          title: L("Information und Daten: Grundlagen der Codierung (ca. 25 %)", "Information and data: foundations of coding (about 25 %)"),
          summary: L("Information und Daten, binäre Codierung von Zahlen, Zeichen und Rastergrafiken, Maßeinheiten für Datenmengen, Urheberrecht und Manipulierbarkeit.", "Information and data, binary coding of numbers, characters and raster graphics, units for data quantities, copyright and manipulability."),
          parts: [
            {
              code: "7.1.1",
              title: L("Grundbegriffe und Alltagsbezug", "Basic concepts and everyday use"),
              summary: L("Codierungen im Alltag (z. B. QR-Code, EAN), Codieren und Decodieren, gleiche Information in verschiedenen Codierungen.", "Codings in everyday life (for example QR code, EAN), encoding and decoding, the same information in different codings."),
              simulations: ["zeichencodierung", "pruefziffern"],
            },
            {
              code: "7.1.2",
              title: L("Binäre Codierungen", "Binary codings"),
              summary: L("Natürliche Zahlen (0 bis 255) im Binärsystem, Zeichen und Texte mit ASCII/Latin-1, Rastergrafiken aus Pixeln, einfaches Bildformat (z. B. PBM).", "Natural numbers (0 to 255) in binary, characters and text with ASCII/Latin-1, raster graphics made of pixels, a simple image format (for example PBM)."),
              simulations: ["binaerzahlen", "pixelgrafik", "zeichencodierung"],
            },
            {
              code: "7.1.3",
              title: L("Maßeinheiten für Datenmengen", "Units for data quantities"),
              summary: L("Datenmenge als Länge einer Bitfolge, Bit und Byte, SI-Präfixe, Umrechnen zwischen Einheiten.", "Data quantity as the length of a bit sequence, bit and byte, SI prefixes, converting between units."),
              simulations: ["datenmengen"],
            },
            {
              code: "7.1.4",
              title: L("Datenschutz und Datensicherheit", "Data protection and data security"),
              summary: L("Konflikte mit Urheber- und Persönlichkeitsrecht durch Vervielfältigung, leichte Manipulierbarkeit digitaler Werke (z. B. Deep Fakes).", "Conflicts with copyright and personality rights through copying, easy manipulation of digital works (for example deep fakes)."),
            },
          ],
        },
        {
          code: "7.2",
          title: L("Informatiksysteme: Computer und das Internet (ca. 25 %)", "Computer systems: computers and the internet (about 25 %)"),
          summary: L("Aufbau und EVA(S)-Prinzip des Computers, Datenspeicherung, Aufbau des Internets, Client-Server-Kommunikation und Schutzmaßnahmen.", "Structure and IPO(S) principle of the computer, data storage, structure of the internet, client-server communication and protection measures."),
          parts: [
            {
              code: "7.2.1",
              title: L("Computer in der Lebenswelt", "Computers in everyday life"),
              summary: L("Hardware und Software, Betriebssystem und Apps, EVA(S)-Prinzip, klassische und besondere Erscheinungsformen.", "Hardware and software, operating system and apps, IPO(S) principle, classic and special forms."),
              simulations: ["computer-aufbau"],
            },
            {
              code: "7.2.2",
              title: L("Datenspeicherung", "Data storage"),
              summary: L("Dateimanager, Ordnerstrukturen als Baum mit Pfaden, Speichermedien, Datenverlust und Backup.", "File manager, folder structures as a tree with paths, storage media, data loss and backups."),
              simulations: ["dateisystem"],
            },
            {
              code: "7.2.3",
              title: L("Das Internet: Aufbau und Funktionsweise", "The internet: structure and function"),
              summary: L("Client, Heimrouter, Provider, Router und Server, dezentraler Aufbau, Ablauf einer Client-Server-Kommunikation.", "Client, home router, provider, router and server, decentralised structure, course of a client-server communication."),
              simulations: ["internet-weg", "routing"],
            },
            {
              code: "7.2.4",
              title: L("Das Internet: Nutzungsaspekte", "The internet: aspects of use"),
              summary: L("Internetdienste, sichere Passwörter, Gefahren wie Phishing und Schadprogramme, Schutzmaßnahmen, Energiebedarf.", "Internet services, secure passwords, dangers such as phishing and malware, protection measures, energy demand."),
              simulations: ["phishing", "passwoerter", "digitaler-fussabdruck"],
            },
          ],
        },
        {
          code: "7.3",
          title: L("Algorithmen und Programmierung: Entwurf und blockbasierte Implementierung (ca. 35 %)", "Algorithms and programming: design and block-based implementation (about 35 %)"),
          summary: L("Algorithmusbegriff und Programmieren mit Sequenz, Verzweigung und Schleife in einer blockbasierten Umgebung.", "The concept of algorithm and programming with sequence, branch and loop in a block-based environment."),
          parts: [
            {
              code: "7.3.1",
              title: L("Einführung in die Programmierung", "Introduction to programming"),
              summary: L("Programme analysieren, modifizieren und entwerfen, testen, Probleme zerlegen; Algorithmus als präzise Beschreibung eines Handlungsablaufs.", "Analysing, modifying and designing programs, testing, splitting problems; algorithm as a precise description of a course of action."),
              simulations: ["roboter-programmieren", "struktogramm"],
            },
          ],
        },
        {
          code: "7.4",
          title: L("Künstliche Intelligenz: Spiele und Künstliche Intelligenz (ca. 15 %)", "Artificial intelligence: games and artificial intelligence (about 15 %)"),
          summary: L("Zwei-Spieler-Spiele mit perfekter Information, Spielbäume und der Turing-Test.", "Two-player games with perfect information, game trees and the Turing test."),
          parts: [
            {
              code: "7.4.1",
              title: L("Zwei-Spieler-Spiele, Spielbäume und Turing-Test", "Two-player games, game trees and the Turing test"),
              summary: L("Spiele wie NIM, Tic-Tac-Toe oder 4 Gewinnt, Spielbaum mit Wurzel, Knoten und Blättern, Unterscheidung menschlicher und maschineller Gegner.", "Games such as Nim, tic-tac-toe or Connect Four, game tree with root, nodes and leaves, telling human and machine opponents apart."),
              simulations: ["spielbaum"],
            },
          ],
        },
      ],
    },
    {
      grade: 8,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "8.1",
          title: L("IT-Sicherheit: Datensicherheit und klassische Kryptologie (ca. 30 %)", "IT security: data security and classical cryptology (about 30 %)"),
          summary: L("Schutzziele, klassische Verschlüsselung und ihre Angriffe, fehlererkennende Codierungen und Authentifizierung.", "Protection goals, classical encryption and attacks on it, error-detecting codes and authentication."),
          parts: [
            {
              code: "8.1.1",
              title: L("Schutzziele der Datensicherheit", "Protection goals of data security"),
              summary: L("Vertraulichkeit, Integrität und Authentizität sowie Maßnahmen zu ihrer Umsetzung.", "Confidentiality, integrity and authenticity and measures to achieve them."),
              simulations: ["phishing"],
            },
            {
              code: "8.1.2",
              title: L("Grundlagen der klassischen Kryptologie", "Foundations of classical cryptology"),
              summary: L("Klartext, Geheimtext, Schlüssel; Transposition (z. B. Skytale) und Substitution (Cäsar, Vigenère); Prinzip von Kerckhoffs.", "Plaintext, ciphertext, key; transposition (for example scytale) and substitution (Caesar, Vigenère); Kerckhoffs’s principle."),
              simulations: ["caesar", "vigenere", "transposition"],
            },
            {
              code: "8.1.3",
              title: L("Angriffsmöglichkeiten", "Attack options"),
              summary: L("Brute-Force-Angriff, Known-Plaintext-Angriff und Häufigkeitsanalyse; Sicherheit der Verfahren beurteilen.", "Brute-force attack, known-plaintext attack and frequency analysis; judging the security of ciphers."),
              simulations: ["caesar", "haeufigkeitsanalyse"],
            },
            {
              code: "8.1.4",
              title: L("Datenintegrität: fehlererkennende Codierungen", "Data integrity: error-detecting codes"),
              summary: L("Paritätsbit, Prüfsummen und Prüfziffern (z. B. IBAN, EAN, ISBN) und ihre Grenzen.", "Parity bit, checksums and check digits (for example IBAN, EAN, ISBN) and their limits."),
              simulations: ["pruefziffern", "paritaet-hamming"],
            },
            {
              code: "8.1.5",
              title: L("Authentifizierung", "Authentication"),
              summary: L("Passwörter und Zwei-Faktor-Authentifizierung.", "Passwords and two-factor authentication."),
              simulations: ["passwoerter"],
            },
          ],
        },
        {
          code: "8.2",
          title: L("Algorithmen und Programmierung: Modellieren und Implementieren (ca. 35 %)", "Algorithms and programming: modelling and implementing (about 35 %)"),
          summary: L("Variablen, Operatoren und Funktionen in Algorithmen sowie ein Programmierprojekt im Team.", "Variables, operators and functions in algorithms and a team programming project."),
          parts: [
            {
              code: "8.2.1",
              title: L("Algorithmen entwerfen, implementieren und beurteilen", "Designing, implementing and assessing algorithms"),
              summary: L("Variablen, arithmetische, Vergleichs- und Boolesche Operatoren, Variablenbelegungstabellen, Funktionen als Unterprogramme und Modularisierung.", "Variables, arithmetic, comparison and Boolean operators, variable assignment tables, functions as subprograms and modularisation."),
              simulations: ["pseudocode-werkstatt", "aussagenlogik", "struktogramm"],
            },
            {
              code: "8.2.2",
              title: L("Programmierprojekt", "Programming project"),
              summary: L("Analyse und Zielsetzung, Entwurf, Implementierung, Test mit Debugging, Dokumentation und Präsentation im Team.", "Analysis and goal setting, design, implementation, testing with debugging, documentation and presentation in a team."),
              method: true,
            },
          ],
        },
        {
          code: "8.3",
          title: L("Information und Daten: Daten darstellen und verarbeiten (Tabellenkalkulation) (ca. 20 %)", "Information and data: representing and processing data (spreadsheets) (about 20 %)"),
          summary: L("Daten in Tabellen darstellen, Sortieren und Filtern, Formeln mit Zellbezügen und einfache Diagramme.", "Representing data in tables, sorting and filtering, formulas with cell references and simple charts."),
          parts: [
            {
              code: "8.3.1",
              title: L("Grundlagen der Tabellenkalkulation, Daten darstellen und verarbeiten", "Spreadsheet basics, representing and processing data"),
              summary: L("Mappe, Arbeitsblatt, Zelle; Attributname und -wert, Datensatz, Datentypen; Sortieren und Filtern; Formeln, relative und absolute Adressierung, EVA-Prinzip; Diagramme.", "Workbook, sheet, cell; attribute name and value, record, data types; sorting and filtering; formulas, relative and absolute addressing, IPO principle; charts."),
              simulations: ["tabellenkalkulation"],
            },
          ],
        },
        {
          code: "8.4",
          title: L("Künstliche Intelligenz: Einführung in das Maschinelle Lernen (ca. 15 %)", "Artificial intelligence: introduction to machine learning (about 15 %)"),
          summary: L("Begriff der KI, maschinelles Lernen als Klassifikation mit Trainings- und Testdaten.", "The concept of AI, machine learning as classification with training and test data."),
          parts: [
            {
              code: "8.4.1",
              title: L("ML im Kontext von KI und am Beispiel von Klassifikationsaufgaben", "ML in the context of AI and with classification tasks"),
              summary: L("KI-Anwendungen im Alltag, Meilensteine; Klassifikator mit Trainingsdaten erstellen, mit Testdaten bewerten, Chancen und Risiken.", "AI applications in daily life, milestones; building a classifier from training data, testing it with test data, opportunities and risks."),
              simulations: ["klassifikation"],
            },
          ],
        },
      ],
    },
    {
      grade: 9,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "9.1",
          title: L("Information und Daten: Datenbankentwurf und -abfragen (ca. 55 %)", "Information and data: database design and queries (about 55 %)"),
          summary: L("Datenbanksysteme, Datenmodellierung mit Klassen, Beziehungen und Kardinalitäten, relationales Schema und SQL-Abfragen.", "Database systems, data modelling with classes, relations and cardinalities, relational schema and SQL queries."),
          parts: [
            {
              code: "9.1.1",
              title: L("Datenbanksysteme", "Database systems"),
              summary: L("Datenbasis und Datenbankmanagementsystem, Beispiele aus dem Alltag, Risiken beim Umgang mit personenbezogenen Daten.", "Database and database management system, everyday examples, risks of handling personal data."),
              simulations: ["datenspuren", "datenbank-tabellen"],
            },
            {
              code: "9.1.2",
              title: L("Datenbankentwurf (Datenmodellierung)", "Database design (data modelling)"),
              summary: L("Objekte, Klassen und Attribute, binäre Beziehungen mit Kardinalitäten, ER- oder UML-Diagramm.", "Objects, classes and attributes, binary relations with cardinalities, ER or UML diagram."),
              simulations: ["er-modell"],
            },
            {
              code: "9.1.3",
              title: L("Relationales Schema", "Relational schema"),
              summary: L("Konzeptuelles in relationales Schema überführen, Primär- und Fremdschlüssel, Redundanz und Aufspaltung in Tabellen.", "Converting a conceptual schema to a relational schema, primary and foreign keys, redundancy and splitting into tables."),
              simulations: ["er-modell", "normalisierung"],
            },
            {
              code: "9.1.4",
              title: L("Datenbankabfragen mit SQL", "Database queries with SQL"),
              summary: L("Grundmuster select-from-where, Sortieren, Join über mehrere Tabellen, logische und arithmetische Operatoren.", "Basic select-from-where pattern, sorting, joins over several tables, logical and arithmetic operators."),
              simulations: ["sql-abfragen"],
            },
          ],
        },
        {
          code: "9.2",
          title: L("Künstliche Intelligenz: Maschinelles Lernen am Beispiel von Entscheidungsbäumen (ca. 45 %)", "Artificial intelligence: machine learning using decision trees (about 45 %)"),
          summary: L("Entscheidungsbäume lernen und bewerten, Fehlerquellen wie Überanpassung und Verzerrung, Chancen und Risiken.", "Learning and evaluating decision trees, sources of error such as overfitting and bias, opportunities and risks."),
          parts: [
            {
              code: "9.2.1",
              title: L("Entscheidungsbäume entwickeln und bewerten", "Developing and evaluating decision trees"),
              summary: L("Klassifikation, Aufbau eines Entscheidungsbaums, Lernalgorithmus mit Trainingsdaten, Genauigkeit und Fehlerrate mit Testdaten, Überanpassung und Verzerrung.", "Classification, structure of a decision tree, learning algorithm with training data, accuracy and error rate on test data, overfitting and bias."),
              simulations: ["entscheidungsbaum", "klassifikation"],
            },
            {
              code: "9.2.2",
              title: L("Chancen und Risiken", "Opportunities and risks"),
              summary: L("Beispiele aus dem Alltag (z. B. Empfehlungsdienste, autonomes Fahren) und ethische Leitlinien für maschinelles Lernen.", "Everyday examples (for example recommendation services, autonomous driving) and ethical guidelines for machine learning."),
              simulations: ["klassifikation"],
            },
          ],
        },
      ],
    },
    {
      grade: 10,
      sourceUrl: "https://www.saarland.de/mbk",
      units: [
        {
          code: "10.1",
          title: L("Algorithmen und Programmierung: Textuelle Programmierung und Datenstrukturen (ca. 50 %)", "Algorithms and programming: textual programming and data structures (about 50 %)"),
          summary: L("Imperative Programmierung in einer textbasierten Sprache und die Liste (das Feld) als Datenstruktur.", "Imperative programming in a text-based language and the list (array) as a data structure."),
          parts: [
            {
              code: "10.1.1",
              title: L("Grundkonzepte imperativer Programmierung", "Basic concepts of imperative programming"),
              summary: L("Variablen und Operatoren, Verzweigungen, for- und while-Schleifen, Ein- und Ausgabe, Funktionen mit Parametern und Rückgabewert.", "Variables and operators, branches, for and while loops, input and output, functions with parameters and return values."),
              simulations: ["pseudocode-werkstatt"],
            },
            {
              code: "10.1.2",
              title: L("Datenstrukturen: Liste bzw. Feld", "Data structures: list or array"),
              summary: L("Liste als lineare Struktur, Index, Zugriff lesend und schreibend, Iteration über Elemente; Minimum, lineare Suche, Summe.", "List as a linear structure, index, reading and writing access, iterating over elements; minimum, linear search, sum."),
              simulations: ["suchen", "listen"],
            },
          ],
        },
        {
          code: "10.2",
          title: L("Algorithmen und Programmierung: Informatisches Problemlösen (ca. 25 %)", "Algorithms and programming: computational problem solving (about 25 %)"),
          summary: L("Probleme und Probleminstanzen, optimale Lösungen, Brute-Force und Heuristiken, Aufwand.", "Problems and problem instances, optimal solutions, brute force and heuristics, effort."),
          parts: [
            {
              code: "10.2.1",
              title: L("Problemverständnis, Lösungsentwicklung, Aufwand und Bewertung", "Understanding problems, developing solutions, effort and assessment"),
              summary: L("Abstrakte Darstellung von Probleminstanzen, optimale Lösung, Brute-Force-Ansatz, Heuristik (z. B. Greedy), Aufwandsvergleich; Beispiele wie Handlungsreisender, kürzeste Wege, Rucksack, Behälter- und Aufgabenplanung.", "Abstract representation of problem instances, optimal solution, brute-force approach, heuristics (for example greedy), comparing effort; examples such as travelling salesman, shortest paths, knapsack, bin packing and scheduling."),
              simulations: ["laufzeit", "dijkstra", "handlungsreisender"],
            },
          ],
        },
        {
          code: "10.3",
          title: L("Künstliche Intelligenz: Sprachmodelle (ca. 25 %)", "Artificial intelligence: language models (about 25 %)"),
          summary: L("n-Gramm-Modelle als einfache Sprachmodelle, Textkörperanalyse und Textgenerierung.", "n-gram models as simple language models, corpus analysis and text generation."),
          parts: [
            {
              code: "10.3.1",
              title: L("Sprachmodelle: n-Gramm-Analyse und Textgenerierung", "Language models: n-gram analysis and text generation"),
              summary: L("Regelbasierte Systeme und n-Gramm-Modelle, n-Gramm-Wahrscheinlichkeiten aus Textkörpern, Auswahl des Folgewortes mit Sampling-Strategien, Halluzination, Vergleich mit modernen LLMs.", "Rule-based systems and n-gram models, n-gram probabilities from text corpora, choosing the next word with sampling strategies, hallucination, comparison with modern LLMs."),
              simulations: ["sprachmodell"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("ARCHIVFASSUNG (2006, achtjähriges Gymnasium). Einführungsphase = Jahrgang 11 (Annahme).", "ARCHIVE VERSION (2006, eight-year Gymnasium). Introductory phase = grade 11 (assumption)."),
      units: [
        {
          code: "E1",
          title: L("Grundbegriffe (5 Std.)", "Basic concepts (5 h)"),
          summary: L("Aufbau von Informatiksystemen, Rechnerarchitektur, Zahlensysteme und Codierung.", "Structure of computer systems, computer architecture, number systems and coding."),
          parts: [
            {
              code: "E1.1",
              title: L("Aufbau und Funktionsweise von Informatiksystemen", "Structure and function of computer systems"),
              summary: L("Hardware (Zentraleinheit, Prozessor, Speicher, Ein- und Ausgabe), Software, Rechnerarchitektur und Von-Neumann-Prinzipien.", "Hardware (central unit, processor, memory, input and output), software, computer architecture and von Neumann principles."),
              simulations: ["von-neumann-rechner", "computer-aufbau"],
            },
            {
              code: "E1.2",
              title: L("Zahlensysteme und Codierung", "Number systems and coding"),
              summary: L("Binär- und Hexadezimalsystem, Bit und Byte, ASCII, Codierung von Zeichen und Zahlen.", "Binary and hexadecimal systems, bit and byte, ASCII, coding of characters and numbers."),
              simulations: ["binaerzahlen", "zeichencodierung", "datenmengen"],
            },
          ],
        },
        {
          code: "E2",
          title: L("Modellieren und Entwerfen (10 Std.)", "Modelling and designing (10 h)"),
          summary: L("Phasen des Problemlösungsprozesses von der Beschreibung über das Modell bis zur Implementierung.", "Phases of problem solving from description via the model to implementation."),
          method: true,
        },
        {
          code: "E3",
          title: L("Einführung in die Programmentwicklung (20 Std.)", "Introduction to program development (20 h)"),
          summary: L("Sprachelemente, einfache Datentypen, Kontrollfluss (Sequenz, Auswahl, Iteration), Felder und Zeichenketten, Test und Dokumentation.", "Language elements, simple data types, control flow (sequence, selection, iteration), arrays and strings, testing and documentation."),
          simulations: ["pseudocode-werkstatt", "listen"],
        },
        {
          code: "E4",
          title: L("Klassische kryptographische Verfahren (5 Std.)", "Classical cryptographic methods (5 h)"),
          summary: L("Grundbegriffe der Chiffrierung, historische Transpositions- und Substitutionsverfahren, Kerckhoffs, One-Time-Pad und Angriffsarten.", "Basic concepts of encryption, historical transposition and substitution ciphers, Kerckhoffs, one-time pad and types of attack."),
          simulations: ["caesar", "one-time-pad", "transposition"],
        },
        {
          code: "E5",
          title: L("Fakultativ: Vertiefung Kryptographie und Modellieren mit Automaten", "Optional: deepening cryptography and modelling with automata"),
          summary: L("Homophone und polyalphabetische Verfahren, einfache Kryptoanalyse; endliche deterministische Automaten (Ampel, Verkaufsautomat, Paritätsbitprüfer).", "Homophonic and polyalphabetic ciphers, simple cryptanalysis; deterministic finite automata (traffic light, vending machine, parity checker)."),
          simulations: ["endliche-automaten", "vigenere", "haeufigkeitsanalyse"],
        },
      ],
    },
    {
      grade: 12,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Hauptphase Halbjahr 1–2; GK und LK in einem Eintrag, Unterschiede in den Texten („im LK“, „nur LK“). Erprobungsfassung 2019. Zuordnung zu Jahrgang 12 ist eine Annahme.", "Main phase half-years 1–2; basic and advanced course in one entry, differences stated in the texts (“advanced course”). Trial version 2019. The assignment to grade 12 is an assumption."),
      units: [
        {
          code: "H1",
          title: L("Objektorientierte Modellierung/Programmierung (GK 25 %, LK 15 %)", "Object-oriented modelling/programming (GK 25 %, LK 15 %)"),
          summary: L("Message-Passing-Modell, Klassen, Objekte, Konstruktoren, Methoden, UML; im Leistungskurs zusätzlich Vererbung und Polymorphie.", "Message-passing model, classes, objects, constructors, methods, UML; in the advanced course additionally inheritance and polymorphism."),
          simulations: ["objekte-klassen"],
        },
        {
          code: "H2",
          title: L("Rekursion (10 %)", "Recursion (10 %)"),
          summary: L("Rekursive Methoden, lineare und baumförmige Aufrufschemata, Fakultät und Fibonacci; im LK endständige Rekursion und Potenz (square-and-multiply).", "Recursive methods, linear and tree-shaped call patterns, factorial and Fibonacci; in the advanced course tail recursion and powers (square-and-multiply)."),
          simulations: ["rekursion"],
        },
        {
          code: "H3",
          title: L("Suchen und Sortieren (GK 15 %, LK 10 %)", "Searching and sorting (GK 15 %, LK 10 %)"),
          summary: L("Sequenzielle und binäre Suche, Bubblesort, Selectionsort, Insertionsort und Laufzeit; im LK zusätzlich Mergesort und Quicksort.", "Sequential and binary search, bubble sort, selection sort, insertion sort and running time; in the advanced course additionally merge sort and quicksort."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen"],
        },
        {
          code: "H4",
          title: L("Dynamische Datenstrukturen: lineare Listen und binäre Bäume (GK 15 %, LK 10 %)", "Dynamic data structures: linear lists and binary trees (GK 15 %, LK 10 %)"),
          summary: L("Binäre Bäume und Suchbäume mit Suchen, Einfügen, Löschen und Baumdurchläufen; im LK zusätzlich lineare Listen, Stack, Queue und strukturelle Induktion.", "Binary trees and search trees with searching, inserting, deleting and traversals; in the advanced course additionally linear lists, stack, queue and structural induction."),
          simulations: ["listen", "stapel-schlange", "binaerbaum"],
        },
        {
          code: "H5",
          title: L("Komplexitätstheorie (nur LK, 5 %)", "Complexity theory (advanced course only, 5 %)"),
          summary: L("Problemgröße und Laufzeit, best-, average- und worst-case, O-Notation, Klassen P und NP, P-NP-Problem.", "Problem size and running time, best, average and worst case, big-O notation, classes P and NP, the P vs NP problem."),
          simulations: ["laufzeit", "handlungsreisender"],
        },
        {
          code: "H6",
          title: L("Kryptologie im 2. Halbjahr (LK 15 %)", "Cryptology in the second half-year (advanced course 15 %)"),
          summary: L("Klassische Verfahren, Diffie-Hellman mit Man-in-the-middle, RSA mit euklidischem Algorithmus, digitale Signatur und hybride Verfahren.", "Classical ciphers, Diffie-Hellman with man-in-the-middle, RSA with the Euclidean algorithm, digital signature and hybrid methods."),
          simulations: ["hashwert-signatur", "rsa", "diffie-hellman", "https-hybrid"],
        },
      ],
    },
    {
      grade: 13,
      sourceUrl: "https://www.saarland.de/mbk",
      note: L("Hauptphase Halbjahr 3–4 (Erprobungsfassung 2019). Zuordnung zu Jahrgang 13 ist eine Annahme.", "Main phase half-years 3–4 (trial version 2019). The assignment to grade 13 is an assumption."),
      units: [
        {
          code: "H7",
          title: L("Kryptologie (GK 20 %, im LK in Halbjahr 2)", "Cryptology (GK 20 %, advanced course in half-year 2)"),
          simulations: ["vigenere", "diffie-hellman", "rsa"],
          summary: L("Skytale, Cäsar, Vigenère und Angriffe, Diffie-Hellman und RSA am kleinen Beispiel (GK ohne Berechnung des privaten Schlüssels).", "Scytale, Caesar, Vigenère and attacks, Diffie-Hellman and RSA with small numbers (GK without computing the private key)."),
        },
        {
          code: "H8",
          title: L("Formale Sprachen (15 %)", "Formal languages (15 %)"),
          summary: L("Endliche Automaten (deterministisch und nichtdeterministisch), Teilmengenkonstruktion, Grammatiken und Umwandlung; im LK auch Automaten mit Ausgabe und Chomsky-Hierarchie.", "Finite automata (deterministic and nondeterministic), subset construction, grammars and conversion; in the advanced course also automata with output and the Chomsky hierarchy."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe", "nea-dea", "grammatiken"],
        },
        {
          code: "H9",
          title: L("Berechenbarkeit und ihre Grenzen (nur LK, 10 %)", "Computability and its limits (advanced course only, 10 %)"),
          summary: L("Turingmaschine, Turingmaschinenprogramme, busy-beaver-Funktion, Halteproblem, universelle Maschine.", "Turing machine, Turing machine programs, busy beaver function, halting problem, universal machine."),
          simulations: ["turingmaschine", "halteproblem"],
        },
        {
          code: "H10",
          title: L("Graphentheorie (nur LK, 10 %)", "Graph theory (advanced course only, 10 %)"),
          summary: L("Graphen und ihre Darstellung (Mengen, Adjazenzliste und -matrix), Breiten- und Tiefensuche, Spannbäume, Dijkstra, Hamilton-Kreis und Traveling-Salesman-Problem.", "Graphs and their representation (sets, adjacency list and matrix), breadth- and depth-first search, spanning trees, Dijkstra, Hamiltonian cycle and travelling salesman problem."),
          simulations: ["graphen", "dijkstra", "handlungsreisender"],
        },
      ],
    },
  ],
};
