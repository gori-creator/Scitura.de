import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Niedersachsen (Kerncurriculum).
 * Aufbereitung: docs/lehrplaene/niedersachsen-gymnasium-informatik.json und niedersachsen-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const niedersachsenGymnasiumInformatik: StateCurriculum = {
  id: "niedersachsen-gymnasium-informatik",
  subject: "informatik",
  slug: L('niedersachsen-gymnasium', 'lower-saxony-gymnasium'),
  state: L("Niedersachsen", "Lower Saxony"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Kerncurriculum",
  grades: [
    {
      grade: 11,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Einführungsphase. Erfasst ist nur die Oberstufe; die Sekundarstufe I ist nicht vorhanden (Quelle fehlt).", "Introductory phase. Only the upper secondary level is covered; lower secondary is missing (source missing)."),
      units: [
        {
          code: "LF1",
          title: L("Algorithmen und Datenstrukturen", "Algorithms and data structures"),
          summary: L("Grundbausteine von Algorithmen, Variablen und Operationen sowie einfache Zeichenkettenverarbeitung.", "Basic building blocks of algorithms, variables and operations, and simple string processing."),
          parts: [
            {
              code: "LF1.1",
              title: L("Grundlagen der Algorithmik", "Foundations of algorithmics"),
              summary: L("Anweisung, Sequenz, Schleife und Verzweigung; Algorithmen entwerfen und darstellen; Variablen, Wertzuweisung und Tracetabelle; Operationen zur Strukturierung.", "Statement, sequence, loop and branch; designing and presenting algorithms; variables, assignment and trace tables; operations for structuring code."),
            },
            {
              code: "LF1.2",
              title: L("Datenstrukturen", "Data structures"),
              summary: L("Algorithmen mit elementaren Zeichenkettenoperationen entwerfen und implementieren.", "Designing and implementing algorithms with elementary string operations."),
            },
          ],
        },
        {
          code: "LF2",
          title: L("Informationen und Daten", "Information and data"),
          summary: L("Einfache Verschlüsselung, Datenschutz, Codierung von Daten und Grundaufbau des Internets.", "Simple encryption, data protection, coding of data and the basic structure of the internet."),
          parts: [
            {
              code: "LF2.1",
              title: L("Kryptologie", "Cryptology"),
              summary: L("Transposition und Substitution, monoalphabetische Verfahren wie Caesar, Häufigkeitsanalyse und Sicherheit einfacher Verfahren.", "Transposition and substitution, monoalphabetic ciphers such as Caesar, frequency analysis and the security of simple ciphers."),
            },
            {
              code: "LF2.2",
              title: L("Datenschutz", "Data protection"),
              summary: L("Rechtliche Rahmenbedingungen im Umgang mit persönlichen Daten, etwa informationelle Selbstbestimmung.", "Legal framework for handling personal data, such as informational self-determination."),
            },
            {
              code: "LF2.3",
              title: L("Codierung und Übertragung von Daten", "Coding and transmission of data"),
              summary: L("Grundlegende Codierungen wie Dualzahlen, ASCII und RGB; zentrale Komponenten eines Informatiksystems und dezentraler Aufbau des Internets mit Client, Server, Router und DNS, Kommunikationswege und Sicherheit.", "Basic codings such as binary numbers, ASCII and RGB; central components of a computer system and the decentralised structure of the internet with client, server, router and DNS, communication paths and security."),
              simulations: ["binaerzahlen"],
            },
          ],
        },
      ],
    },
    {
      grade: 12,
      toGrade: 13,
      sourceUrl: "https://www.cuvo.nibis.de/",
      note: L("Qualifikationsphase; Kompetenzen der Spalte „Erweiterung eA“ gelten nur im erhöhten Anforderungsniveau. Zuordnung zu 12–13 ist eine Annahme.", "Qualification phase; competences in the “eA extension” column apply to the advanced level only. The assignment to 12–13 is an assumption."),
      units: [
        {
          code: "LF1",
          title: L("Algorithmen und Datenstrukturen", "Algorithms and data structures"),
          summary: L("Algorithmen analysieren und umsetzen, Parameter und Variablen, Klassen und Objekte, Reihungen, Stapel und Schlange; auf erhöhtem Niveau Effizienz, Rekursion, Klassenmodelle und Bäume.", "Analysing and implementing algorithms, parameters and variables, classes and objects, arrays, stacks and queues; at advanced level efficiency, recursion, class models and trees."),
          parts: [
            {
              code: "LF1.1",
              title: L("Grundlagen der Algorithmik", "Foundations of algorithmics"),
              summary: L("Funktionsweise gegebener Algorithmen analysieren, in Worten darstellen; Variablentypen, lokale und globale Variablen, Übergabeparameter und Rückgabewerte. Nur eA: Effizienz mit Abschätzung von Speicherbedarf und Operationenzahl, Rekursion, Teile-und-herrsche.", "Analysing given algorithms and describing them verbally; variable types, local and global variables, parameters and return values. Advanced level only: efficiency with estimates of memory and number of operations, recursion, divide and conquer."),
            },
            {
              code: "LF1.2",
              title: L("Klassen und Objekte", "Classes and objects"),
              summary: L("Algorithmen mit gegebenen und eigenen Klassen und Objekten. Nur eA: Klassen und Beziehungen (Assoziation, Vererbung) entwerfen und als Klassendiagramm darstellen.", "Algorithms using given and own classes and objects. Advanced level only: designing classes and relations (association, inheritance) and showing them in class diagrams."),
            },
            {
              code: "LF1.3",
              title: L("Statische und dynamische Datenstrukturen", "Static and dynamic data structures"),
              summary: L("Reihungen (ein- und zweidimensional) verwalten, suchen und sortieren; Stapel, Schlange und dynamische Reihung. Nur eA: Binärbaum, Baumdurchläufe (pre-, in-, postorder), binäre Suchbäume.", "Managing, searching and sorting arrays (one- and two-dimensional); stack, queue and dynamic array. Advanced level only: binary tree, tree traversals (pre-, in-, postorder), binary search trees."),
              simulations: ["sortieren"],
            },
          ],
        },
        {
          code: "LF2",
          title: L("Informationen und Daten", "Information and data"),
          summary: L("Verschlüsselung, Datenschutz, Kompression und Fehlererkennung, Protokolle und Datenbanken.", "Encryption, data protection, compression and error detection, protocols and databases."),
          parts: [
            {
              code: "LF2.1",
              title: L("Kryptologie", "Cryptology"),
              summary: L("Polyalphabetische Substitution (Vigenère), Sicherheit symmetrischer Verfahren, symmetrische und asymmetrische Verschlüsselung, digitale Signaturen und Zertifikate. Nur eA: ein symmetrisches Verfahren entwerfen, moderne Blockchiffren.", "Polyalphabetic substitution (Vigenère), security of symmetric ciphers, symmetric and asymmetric encryption, digital signatures and certificates. Advanced level only: designing a symmetric cipher, modern block ciphers."),
            },
            {
              code: "LF2.2",
              title: L("Datenschutz", "Data protection"),
              summary: L("Chancen und Risiken der automatisierten Datenanalyse.", "Opportunities and risks of automated data analysis."),
            },
            {
              code: "LF2.3",
              title: L("Codierung und Übertragung von Daten", "Coding and transmission of data"),
              summary: L("Datenkompression (Lauflängencodierung, Huffman-Codierung) und ein Protokoll zur Datenübertragung. Nur eA: Kompressionsverfahren entwerfen, verlustfreie und verlustbehaftete Kompression, Fehlererkennung und -korrektur (Paritätsbit, (7,4)-Hamming-Code).", "Data compression (run-length coding, Huffman coding) and a protocol for data transmission. Advanced level only: designing a compression method, lossless and lossy compression, error detection and correction (parity bit, (7,4) Hamming code)."),
            },
            {
              code: "LF2.4",
              title: L("Datenbanken", "Databases"),
              summary: L("Aufbau relationaler Datenbanken (Datensatz, Schlüssel, Tabelle), Anomalien, einfache und Verbundabfragen, Aggregatfunktionen. Nur eA: ER-Modelle lesen und entwerfen, in relationales Schema umsetzen.", "Structure of relational databases (record, key, table), anomalies, simple and join queries, aggregate functions. Advanced level only: reading and designing ER models and converting them to a relational schema."),
            },
          ],
        },
        {
          code: "LF3",
          title: L("Automaten und Sprachen", "Automata and languages"),
          summary: L("Zustandsbasierte Modellierung mit endlichen Automaten; auf erhöhtem Niveau Kellerautomaten und formale Grammatiken.", "State-based modelling with finite automata; at advanced level pushdown automata and formal grammars."),
          parts: [
            {
              code: "LF3.1",
              title: L("Automatenmodelle", "Automaton models"),
              summary: L("Deterministischer endlicher Automat und Mealy-Automat, Zustandsgraphen entwickeln und analysieren, Grenzen endlicher Automaten. Nur eA: Kellerautomat.", "Deterministic finite automaton and Mealy machine, developing and analysing state graphs, limits of finite automata. Advanced level only: pushdown automaton."),
            },
            {
              code: "LF3.2",
              title: L("Formale Sprachen", "Formal languages"),
              summary: L("Nur eA: Eigenschaften formaler Sprachen, Grammatiken (regulär, kontextfrei) entwerfen, von Grammatiken erzeugte Sprachen, Zusammenhang regulärer Grammatiken und endlicher Automaten.", "Advanced level only: properties of formal languages, designing grammars (regular, context-free), languages generated by grammars, relation between regular grammars and finite automata."),
            },
          ],
        },
        {
          code: "PROJ",
          title: L("Projektorientierter Unterricht", "Project-based teaching"),
          summary: L("In der Qualifikationsphase sind Projektphasen von insgesamt mindestens acht Wochen vorgesehen, eine davon mindestens drei Wochen am Stück.", "Project phases totalling at least eight weeks are required in the qualification phase, one of them at least three weeks in a row."),
          method: true,
        },
      ],
    },
  ],
};
