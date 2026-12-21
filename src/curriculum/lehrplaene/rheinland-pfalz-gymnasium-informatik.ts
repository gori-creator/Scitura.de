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
            },
            {
              code: "AL.2",
              title: L("Ansätze der Künstlichen Intelligenz (Kontexte Neuron, Papagei)", "Approaches to artificial intelligence (contexts Neuron, Parrot)"),
              summary: L("An Beispielen Ansätze der Künstlichen Intelligenz beschreiben, etwa überwachtes Lernen an einzelnen künstlichen Neuronen und die Funktionsweise von Textgeneratoren spielerisch nachvollziehen.", "Describing approaches to artificial intelligence using examples, such as supervised learning with single artificial neurons and playfully reproducing how text generators work."),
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
            },
            {
              code: "ISN.2",
              title: L("Rechnen und Speichern mit Logikgattern", "Computing and storing with logic gates"),
              summary: L("Grundverständnis der technischen Funktionsweise: Logikgatter (NOT, AND, OR, XOR), einfache Rechen- und Speicherschaltungen.", "Basic understanding of the technology: logic gates (NOT, AND, OR, XOR), simple arithmetic and memory circuits."),
            },
            {
              code: "ISN.3",
              title: L("Schutz von Informatiksystemen und künstliche Neuronen", "Protecting computer systems and artificial neurons"),
              summary: L("Authentifizierungsmethoden und Sicherheitsfunktionen; Schwellenwerte und Kantengewichte eines künstlichen Neurons nach einer vereinfachten Lernregel anpassen.", "Authentication methods and security functions; adjusting thresholds and edge weights of an artificial neuron by a simplified learning rule."),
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
            },
            {
              code: "ID.2",
              title: L("Daten schützen: Verschlüsselung (Kontext Meine Daten aber sicher)", "Protecting data: encryption (context But my data is safe)"),
              summary: L("Historische symmetrische Verschlüsselung, Grenzen davon und Idee der asymmetrischen Verschlüsselung, digitale Signaturen.", "Historical symmetric encryption, their limits and the idea of asymmetric encryption, digital signatures."),
            },
            {
              code: "ID.3",
              title: L("Daten, Codierung und maschinelles Lernen", "Data, coding and machine learning"),
              summary: L("Codierungen beschreiben und verwenden, Daten interpretieren, Einfluss der Daten auf Verfahren des maschinellen Lernens.", "Describing and using codings, interpreting data, influence of data on machine learning methods."),
            },
          ],
        },
      ],
    },
  ],
};
