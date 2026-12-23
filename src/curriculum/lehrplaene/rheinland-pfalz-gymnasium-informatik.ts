import { L } from "../helpers";
import type { StateCurriculum } from "./types";

/**
 * Informatik am Gymnasium in Rheinland-Pfalz (Lehrplanentwurf IPS).
 * Aufbereitung: docs/lehrplaene/rheinland-pfalz-gymnasium-informatik.json und rheinland-pfalz-gymnasium-informatik.md.
 * Überschriften wie im Lehrplan, Kurzbeschreibungen in eigenen Worten (Entwurf).
 * Simulationen nur, wo ihre Klassenstufe passt. Verbindlich ist der Originaltext.
 */
export const rheinlandPfalzGymnasiumInformatik: StateCurriculum = {
  id: "rheinland-pfalz-gymnasium-informatik",
  subject: "informatik",
  slug: L('rheinland-pfalz-gymnasium', 'rhineland-palatinate-gymnasium'),
  state: L("Rheinland-Pfalz", "Rhineland-Palatinate"),
  schoolType: L("Gymnasium", "Gymnasium"),
  sourceName: "Lehrplanentwurf IPS",
  grades: [
    {
      grade: 7,
      toGrade: 8,
      sourceUrl: "https://bm.rlp.de/",
      note: L("ENTWURF (Stand 18.05.2026), vorläufige Arbeitsgrundlage für den Informatikunterricht in Klasse 7/8; vier Leitthemen (statt Inhaltsbereichen), je Thema drei Niveaustufen (elementar, aufbauend, vertiefend; Berufsreife bis „aufbauend“, Sekundarabschluss I alle drei). Zeitansatz zusammen 60 Stunden. Der Entwurf nennt keine Schulart; es wird angenommen, dass er für die Schulen gilt, an denen das Fach unterrichtet wird (siehe Teil E). Codes sind eigene Kürzel; bitte am Lehrplan prüfen.", "DRAFT (as of 18 May 2026), provisional basis for computer science teaching in grades 7/8; four guiding themes (instead of content areas), each with three levels (elementary, building, advanced; basic school-leaving certificate up to “building”, lower secondary certificate all three). Time approach 60 hours in total. The draft names no school type; it is assumed to apply to the schools where the subject is taught (see Part E). Codes are our own; please check against the curriculum."),
      units: [
        {
          code: "LT1",
          title: L("Von der Idee zum Code(n)", "From idea to code"),
          summary: L("Handlungsabläufe aus dem Alltag Schritt für Schritt ausführen, in Einzelschritte zerlegen und formal darstellen (Pseudocode, Flussdiagramm), einfache Programme mit Wiederholungen, Fallunterscheidungen und Variablen in einer blockbasierten Umgebung, auch mit Mikrocontroller und Sensor; EVA-Prinzip an Informatiksystemen. Ansatz im Entwurf: 20 Stunden.", "Carrying out everyday procedures step by step, splitting them into single steps and representing them formally (pseudocode, flow chart), simple programs with loops, branches and variables in a block-based environment, also with microcontroller and sensor; IPO principle in computer systems. Approach in the draft: 20 hours."),
          simulations: ["roboter-programmieren", "struktogramm", "computer-aufbau", "mikrocontroller"],
        },
        {
          code: "LT2",
          title: L("Im Netz", "On the network"),
          summary: L("Dezentraler Aufbau des Internets, Unterschied zwischen Infrastruktur und Diensten (WWW, soziale Netzwerke), Ablauf Client – Server (Webseitenaufruf, Nachricht), Sender, Empfänger, Nachricht und Vereinbarungen als Protokoll, Abhängigkeiten von digitalen Netzen, eigenes Mediennutzungsverhalten und Suchtkriterien. Ansatz im Entwurf: 12 Stunden.", "Decentralised structure of the internet, difference between infrastructure and services (WWW, social networks), client–server sequence (page request, message), sender, receiver, message and agreements as a protocol, dependence on digital networks, own media use and addiction criteria. Approach in the draft: 12 hours."),
          simulations: ["internet-weg"],
        },
        {
          code: "LT3",
          title: L("Daten überall", "Data everywhere"),
          summary: L("Codierungen im Alltag (KFZ-Kennzeichen, Eiercode), Bit und Byte, Zahlen als Bitfolge, Daten und Information, Pixelbilder und RGB, Auflösung, schützenswerte Daten, einfache Verschlüsselung (Skytale, Caesar) und Brute-Force-Angriff, Schutz eigener Daten. Ansatz im Entwurf: 14 Stunden.", "Codes in daily life (number plates, egg codes), bit and byte, numbers as bit strings, data and information, pixel images and RGB, resolution, data worth protecting, simple encryption (scytale, Caesar) and brute-force attack, protecting own data. Approach in the draft: 14 hours."),
          simulations: ["binaerzahlen", "pixelgrafik", "caesar", "haeufigkeitsanalyse", "transposition", "datenmengen", "pruefziffern", "datenspuren"],
        },
        {
          code: "LT4",
          title: L("Intelligente Maschinen?!", "Intelligent machines?!"),
          summary: L("Künstliche Intelligenz im Alltag, überwachtes Lernen mit Trainingsdaten (Bias), generative KI als Wahrscheinlichkeitsmodell (n-Gramme, nächstes Wort, Halluzinationen), Chancen und Risiken, kritische Bewertung der Ergebnisse. Ansatz im Entwurf: 14 Stunden.", "Artificial intelligence in daily life, supervised learning with training data (bias), generative AI as a probability model (n-grams, next word, hallucinations), chances and risks, critical assessment of results. Approach in the draft: 14 hours."),
          simulations: ["entscheidungsbaum", "klassifikation", "sprachmodell"],
        },
      ],
    },
    {
      grade: 9,
      toGrade: 10,
      sourceUrl: "https://bm.rlp.de/",
      note: L("ENTWURF für Informatik-Profil-Schulen (Stand 07.05.2025); Stufen 5–8 und Oberstufe fehlen. Codes sind eigene Kürzel; bitte am Lehrplan prüfen.", "DRAFT for computer science profile schools (as of 7 May 2025); grades 5–8 and upper secondary missing. Codes are own abbreviations; please check against the curriculum."),
      units: [
        {
          code: "AL",
          title: L("Algorithmen", "Algorithms"),
          summary: L("Textuelle Programmierung mit algorithmischen Grundstrukturen in einer reduzierten Umgebung, Problemzerlegung, Testen; erste Ansätze der Künstlichen Intelligenz.", "Textual programming with basic algorithmic structures in a reduced environment, problem decomposition, testing; first approaches to artificial intelligence."),
          parts: [
            {
              code: "AL.1",
              title: L("Textuelle Programmierung (Kontext Spacebug)", "Textual programming (context Spacebug)"),
              summary: L("Einfache Problemstellungen in Teilprobleme zerlegen, Algorithmen in einer textbasierten Umgebung mit grafischer Welt implementieren, systematisch testen und Fehler beheben, gegebene Algorithmen nach Funktion und Aufwand analysieren; Unterprogramme und lesbarer Quellcode.", "Splitting simple problems into subproblems, implementing algorithms in a text-based environment with a graphical world, testing systematically and fixing errors, analysing given algorithms for function and effort; subprograms and readable source code."),
              simulations: ["roboter-programmieren", "pseudocode-werkstatt"],
            },
            {
              code: "AL.2",
              title: L("Ansätze der Künstlichen Intelligenz (Kontexte Neuron, Papagei)", "Approaches to artificial intelligence (contexts Neuron, Parrot)"),
              summary: L("An Beispielen Ansätze der Künstlichen Intelligenz beschreiben, etwa überwachtes Lernen an einzelnen künstlichen Neuronen und die Funktionsweise von Textgeneratoren spielerisch nachvollziehen.", "Describing approaches to artificial intelligence using examples, such as supervised learning with single artificial neurons and playfully reproducing how text generators work."),
              simulations: ["kuenstliches-neuron", "sprachmodell"],
            },
          ],
        },
        {
          code: "IMG",
          title: L("Informatik, Mensch und Gesellschaft", "Computing, people and society"),
          summary: L("Datenschutz, Passwortsicherheit, Auswirkungen von Informatiksystemen, Nachhaltigkeit und CO2-Fußabdruck.", "Data protection, password security, effects of computer systems, sustainability and CO2 footprint."),
          parts: [
            {
              code: "IMG.1",
              title: L("Verantwortungsvoller Umgang mit Informatiksystemen", "Responsible use of computer systems"),
              summary: L("Ziele und Interessen hinter Informatiksystemen, Einfluss menschlichen Verhaltens auf die IT-Sicherheit, Chancen und Risiken von IoT und KI, digitaler CO2-Fußabdruck.", "Goals and interests behind computer systems, influence of human behaviour on IT security, opportunities and risks of IoT and AI, digital CO2 footprint."),
              simulations: ["datenspuren", "passwoerter", "digitaler-fussabdruck"],
            },
          ],
        },
        {
          code: "ISN",
          title: L("Informatiksysteme und Netze", "Computer systems and networks"),
          summary: L("Aufbau von Informatiksystemen, Internet der Dinge mit Sensoren und Aktoren, Logikgatter, Authentifizierung und künstliche Neuronen.", "Structure of computer systems, the Internet of Things with sensors and actuators, logic gates, authentication and artificial neurons."),
          parts: [
            {
              code: "ISN.1",
              title: L("Internet der Dinge", "Internet of Things"),
              summary: L("Kleine Informatiksysteme (z. B. mit Calliope) entwerfen und programmieren, die Messwerte erfassen, verarbeiten und ins Internet senden; Sensoren und Aktoren.", "Designing and programming small computer systems (for example with Calliope) that record, process and send measurements to the internet; sensors and actuators."),
              simulations: ["mikrocontroller"],
            },
            {
              code: "ISN.2",
              title: L("Rechnen und Speichern mit Logikgattern", "Computing and storing with logic gates"),
              summary: L("Grundverständnis der technischen Funktionsweise: Logikgatter (NOT, AND, OR, XOR), einfache Rechen- und Speicherschaltungen.", "Basic understanding of the technology: logic gates (NOT, AND, OR, XOR), simple arithmetic and memory circuits."),
              simulations: ["logikgatter", "addierer", "flipflop"],
            },
            {
              code: "ISN.3",
              title: L("Schutz von Informatiksystemen und künstliche Neuronen", "Protecting computer systems and artificial neurons"),
              summary: L("Authentifizierungsmethoden und Sicherheitsfunktionen; Schwellenwerte und Kantengewichte eines künstlichen Neurons nach einer vereinfachten Lernregel anpassen.", "Authentication methods and security functions; adjusting thresholds and edge weights of an artificial neuron by a simplified learning rule."),
              simulations: ["kuenstliches-neuron", "passwoerter"],
            },
          ],
        },
        {
          code: "ID",
          title: L("Information und Daten", "Information and data"),
          summary: L("Codierung, Modellierung mit mehreren Tabellen, Datenbanken, symmetrische und asymmetrische Verschlüsselung, digitale Signatur.", "Coding, modelling with several tables, databases, symmetric and asymmetric encryption, digital signature."),
          parts: [
            {
              code: "ID.1",
              title: L("Modellierung und Datenbanken (Kontext Die Welt im Modell)", "Modelling and databases (context The world in a model)"),
              summary: L("Daten und Beziehungen in mehreren Tabellen ablegen, Primär- und Fremdschlüssel, neue Informationen aus vernetzten Daten gewinnen, Grenzen der Modellierung.", "Storing data and relations in several tables, primary and foreign keys, gaining new information from linked data, limits of modelling."),
              simulations: ["sql-abfragen", "er-modell", "datenbank-tabellen"],
            },
            {
              code: "ID.2",
              title: L("Daten schützen: Verschlüsselung (Kontext Meine Daten aber sicher)", "Protecting data: encryption (context But my data is safe)"),
              summary: L("Historische symmetrische Verschlüsselung, Grenzen davon und Idee der asymmetrischen Verschlüsselung, digitale Signaturen.", "Historical symmetric encryption, their limits and the idea of asymmetric encryption, digital signatures."),
              simulations: ["caesar", "asymmetrische-verschluesselung", "hashwert-signatur"],
            },
            {
              code: "ID.3",
              title: L("Daten, Codierung und maschinelles Lernen", "Data, coding and machine learning"),
              summary: L("Codierungen beschreiben und verwenden, Daten interpretieren, Einfluss der Daten auf Verfahren des maschinellen Lernens.", "Describing and using codings, interpreting data, influence of data on machine learning methods."),
              simulations: ["zeichencodierung", "klassifikation"],
            },
          ],
        },
      ],
    },
    {
      grade: 11,
      toGrade: 13,
      sourceUrl: "https://bm.rlp.de/",
      note: L("ARCHIVFASSUNG: Lehrplan für die gymnasiale Oberstufe (Mainzer Studienstufe), Einführungs- und Qualifikationsphase zusammen (Jahrgangsstufen 11–13 wie bei Chemie in RP). Die Datei nennt weder Jahr noch Stand. Der Plan gibt keine Zeitansätze und keine Zuordnung zu Halbjahren. Codes GF1 bis GF6 für das Grundfach, LF1 bis LF9 für das Leistungsfach (Reihenfolge der Kapitel 2.1 bis 2.6 und 3.1 bis 3.9). Das Leistungsfach setzt den Besuch des Wahl- oder Wahlpflichtfachs Informatik in den zwei Klassenstufen davor voraus. Entwurf, bitte am Lehrplan prüfen.", "ARCHIVE VERSION: curriculum for upper secondary (Mainz course phase), introductory and qualification phase together (years 11–13 as for chemistry in RP). The file names neither year nor date. The plan gives no time allocation and no assignment to half-years. Codes GF1 to GF6 for the basic course, LF1 to LF9 for the advanced course (order of chapters 2.1 to 2.6 and 3.1 to 3.9). The advanced course presupposes the elective subject computer science in the two grades before. Draft, please check against the curriculum."),
      units: [
        {
          code: "GF1",
          title: L("Grundfach: Information und ihre Darstellung", "Basic course: information and its representation"),
          summary: L("Information und Daten, strukturierte Darstellung (Inhalt, Struktur, Formatierung; XHTML und CSS), binäre Darstellung (Bit, Byte, Dualzahlen, Hexadezimal, ASCII, Unicode, Bilder im Format PBM, Pixel- und Vektorgrafik), Persönlichkeitsrechte und Urheberrecht, Datenbanken mit verknüpften Tabellen, Abfragen (QbE, SQL: Selektion, Projektion, Produkt), Datenschutz, formale Sprachen und Automaten als Additum (Zusatz).", "Information and data, structured representation (content, structure, formatting; XHTML and CSS), binary representation (bit, byte, binary numbers, hexadecimal, ASCII, Unicode, images in PBM format, raster and vector graphics), personality rights and copyright, databases with linked tables, queries (QbE, SQL: selection, projection, product), data protection, formal languages and automata as an optional addition."),
          simulations: ["binaerzahlen", "pixelgrafik", "zeichencodierung", "datenspuren", "vektorgrafik", "datenbank-tabellen", "html-css"],
        },
        {
          code: "GF2",
          title: L("Grundfach: Aufbau und Funktionsweise eines Rechners", "Basic course: structure and operation of a computer"),
          summary: L("Assembler und Maschinensprache (Registermaschine als Modellrechner), Übersetzung und Interpretation, Komponenten eines Rechners (Von-Neumann-Architektur, Buskonzept), logische Grundlagen, Schaltnetze und Schaltwerke.", "Assembler and machine language (register machine as a model computer), translation and interpretation, components of a computer (von Neumann architecture, bus concept), logic basics, combinational and sequential circuits."),
          simulations: ["logikgatter", "addierer", "flipflop", "von-neumann-rechner", "computer-aufbau"],
        },
        {
          code: "GF3",
          title: L("Grundfach: Kommunikation in Rechnernetzen", "Basic course: communication in computer networks"),
          summary: L("Elemente und Eigenschaften von Kommunikationssystemen, Grundprobleme (Adressierung, Fehler) und Lösungen, Dienste und Protokolle des Internets, Sicherheitsziele, moderne Verfahren der Verschlüsselung und Signierung, Sicherheitsinfrastruktur.", "Elements and properties of communication systems, basic problems (addressing, errors) and solutions, services and protocols of the internet, security goals, modern methods of encryption and signing, security infrastructure."),
          simulations: ["asymmetrische-verschluesselung", "internet-weg", "netzwerk-adressen", "schichtenmodell", "phishing", "hashwert-signatur"],
        },
        {
          code: "GF4",
          title: L("Grundfach: Algorithmisches Problemlösen", "Basic course: algorithmic problem solving"),
          summary: L("Algorithmusbegriff, historische Bedeutung, Kontrollstrukturen, Datenstrukturen, Darstellungsformen, Problemanalyse und Entwurfsstrategien, Korrektheit und Effizienz, Implementierung, praktische Grenzen (exponentieller Aufwand), prinzipielle Grenzen (Berechnungsmodell, Church-Turing-These).", "Concept of algorithm, historical importance, control structures, data structures, forms of representation, problem analysis and design strategies, correctness and efficiency, implementation, practical limits (exponential effort), fundamental limits (model of computation, Church–Turing thesis)."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "pseudocode-werkstatt", "suchen", "laufzeit", "turingmaschine", "halteproblem", "handlungsreisender", "struktogramm"],
        },
        {
          code: "GF5",
          title: L("Grundfach: Informatische Modellierung", "Basic course: computing modelling"),
          summary: L("Zustandsbasierte Modelle (Basiskonzepte, Darstellung, Systembeschreibung, Simulation), objektorientierte Modellierung (Basiskonzepte, Beziehungen, Vererbung, Prinzipien) und Implementierung zu einfachen Problembereichen.", "State-based models (basic concepts, representation, system description, simulation), object-oriented modelling (basic concepts, relations, inheritance, principles) and implementation for simple problem domains."),
          simulations: ["endliche-automaten", "automat-mit-ausgabe", "objekte-klassen"],
        },
        {
          code: "GF6",
          title: L("Grundfach: Software-Entwicklung", "Basic course: software development"),
          summary: L("Qualität und Verantwortlichkeit für Software, Entwicklungsschritte, Dokumentation, Organisation eines Software-Projekts.", "Quality of and responsibility for software, development steps, documentation, organising a software project."),
          method: true,
        },
        {
          code: "LF1",
          title: L("Leistungsfach: Sprachen und Automaten", "Advanced course: languages and automata"),
          summary: L("Künstliche Sprachen, Syntax (Syntaxdiagramme, Grammatiken, reguläre Ausdrücke) und Semantik, Spracherkennung mit endlichen Automaten, Kellerautomaten und Turingmaschinen, Sprachklassen und Chomsky-Hierarchie.", "Artificial languages, syntax (syntax diagrams, grammars, regular expressions) and semantics, language recognition with finite automata, pushdown automata and Turing machines, language classes and Chomsky hierarchy."),
          simulations: ["endliche-automaten", "grammatiken", "turingmaschine", "kellerautomat"],
        },
        {
          code: "LF2",
          title: L("Leistungsfach: Aufbau und Funktionsweise eines Rechners", "Advanced course: structure and operation of a computer"),
          summary: L("Assembler und Maschinensprache, Übersetzung und Interpretation, Komponenten eines Rechners, Befehlszyklus, Steuerwerk, Bewertung des Rechnerkonzepts, grundlegende Funktionen eines Betriebssystems.", "Assembler and machine language, translation and interpretation, components of a computer, instruction cycle, control unit, assessing the computer concept, basic operating system functions."),
          simulations: ["von-neumann-rechner", "scheduling"],
        },
        {
          code: "LF3",
          title: L("Leistungsfach: Kommunikation in Rechnernetzen", "Advanced course: communication in computer networks"),
          summary: L("Strukturen von Kommunikationssystemen, Grundprobleme und Lösungsansätze, Schichtenarchitektur, Dienste und Protokolle des Internets, Sicherheitsziele, moderne Verschlüsselung und Signierung (auch RSA-Grundprinzip), Sicherheitsinfrastruktur.", "Structures of communication systems, basic problems and approaches, layered architecture, services and protocols of the internet, security goals, modern encryption and signing (including the basic principle of RSA), security infrastructure."),
          simulations: ["asymmetrische-verschluesselung", "internet-weg", "routing", "schichtenmodell", "hashwert-signatur", "rsa"],
        },
        {
          code: "LF4",
          title: L("Leistungsfach: Algorithmen und Datenstrukturen", "Advanced course: algorithms and data structures"),
          summary: L("Algorithmusbegriff, Basiskonzepte und Kontrollstrukturen (auch Rekursion), Datenstrukturen, Entwurfsstrategien, Standardalgorithmen, Korrektheit und Effizienz.", "Concept of algorithm, basic concepts and control structures (also recursion), data structures, design strategies, standard algorithms, correctness and efficiency."),
          simulations: ["sortieren", "bubble-sort", "selection-sort", "insertion-sort", "merge-sort", "quicksort", "suchen", "rekursion", "laufzeit", "listen", "binaerbaum", "graphen"],
        },
        {
          code: "LF5",
          title: L("Leistungsfach: Grenzen algorithmisch arbeitender Systeme", "Advanced course: limits of algorithmic systems"),
          summary: L("Präzisierung des Algorithmusbegriffs (Turingmaschine, Registermaschine, WHILE-Sprache, Church-Turing-These), Berechenbarkeit und Entscheidbarkeit, nicht berechenbare Funktionen, Halteproblem, exponentieller Aufwand (Handlungsreisender, Rucksack), Näherungslösungen.", "Making the concept of algorithm precise (Turing machine, register machine, WHILE language, Church–Turing thesis), computability and decidability, non-computable functions, the halting problem, exponential effort (travelling salesman, knapsack), approximations."),
          simulations: ["laufzeit", "turingmaschine", "halteproblem", "handlungsreisender"],
        },
        {
          code: "LF6",
          title: L("Leistungsfach: Informatische Modellierung", "Advanced course: computing modelling"),
          summary: L("Zustandsbasierte Modelle zu komplexeren Problembereichen, objektorientierte Modellierung mit Entwurfsmustern und Darstellung, Implementierung.", "State-based models for more complex problem domains, object-oriented modelling with design patterns and representation, implementation."),
          simulations: ["endliche-automaten", "objekte-klassen"],
        },
        {
          code: "LF7",
          title: L("Leistungsfach: Deklarative Programmierung", "Advanced course: declarative programming"),
          summary: L("Wahlpflichtthemen logische Programmierung (Prädikatenlogik, Abgleich imperativ und logisch) und funktionale Programmierung (Modellierung mit Funktionen, Berechnung durch Funktionsauswertung, imperativ gegen funktional).", "Elective topics logic programming (predicate logic, comparing imperative and logical) and functional programming (modelling with functions, computation by function evaluation, imperative versus functional)."),
          simulations: ["wissensbasis"],
        },
        {
          code: "LF8",
          title: L("Leistungsfach: Software-Entwicklung", "Advanced course: software development"),
          summary: L("Gütekriterien, Verantwortlichkeit, Entwicklungsschritte, prozessbegleitende Dokumentation, Organisation eines Projekts.", "Quality criteria, responsibility, development steps, process documentation, organising a project."),
          method: true,
        },
        {
          code: "LF9",
          title: L("Leistungsfach: Wechselwirkungen zwischen Informatiksystemen, Individuum und Gesellschaft", "Advanced course: interactions between computer systems, individual and society"),
          summary: L("Chancen und Risiken der Informationstechnik, ethische Aspekte, Datenschutz und Datensicherheit, einfache Rechtsgrundlagen.", "Chances and risks of information technology, ethical aspects, data protection and security, basic legal principles."),
          simulations: ["phishing", "datenspuren"],
        },
      ],
    },
  ],
};
