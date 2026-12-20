# Thüringen · Gymnasium · Informatik – Lehrplan-Aufbereitung

# Teil A – Überblick

| Merkmal | Sekundarstufe I | Gymnasiale Oberstufe |
|---|---|---|
| Bundesland | Thüringen | Thüringen |
| Schulart | Gymnasium (der Lehrplan gilt für die allgemein bildenden Schulen) | – |
| Fach | **Medienbildung und Informatik**, Klassenstufen 5/6 (Verbundfach) | **Quelle fehlt** |
| Quelle | „Lehrplan für die Klassenstufen 5 und 6, Medienbildung und Informatik“, Thüringer Ministerium für Bildung, Jugend und Sport, 2024 (Datei `Thueringen_Medienbildung_und_Informatik_Klasse_5-6_2024.pdf`, 18 Seiten) | nicht hochgeladen |
| Stand | 2024 | – |
| Link | https://www.schulportal-thueringen.de/ (Startseite; im Dokument ist kein Link genannt) | – |
| G8/G9 | G8-Zählung; Thüringen vergibt Abitur nach Klasse 12 (Annahme wie bei Chemie) | – |
| Pflicht/Wahl | Pflichtfach in Klassenstufe 5/6 (im Plan: ein Wahlpflichtthema ist verbindlich zu wählen); Informatik in 7–10 und in der Oberstufe nicht in den Dateien | – |
| Struktur | Prozessbereiche (Modellieren und Implementieren; Begründen und Bewerten; Strukturieren und Vernetzen; Kommunizieren und Kooperieren; Darstellen und Interpretieren) und Inhaltsbereiche (Information und Daten; Algorithmen; Sprachen und Automaten; Informatiksysteme; Informatik, Mensch und Gesellschaft); sieben Themen 2.1.1–2.1.7 mit Sach-, Methoden- sowie Selbst- und Sozialkompetenz | – |

**Hinweis:** Die Unterstufe (5–6) wird vom Projekt bewusst nicht verfolgt; sie ist hier erfasst, weil die Datei vorliegt und es ein Informatikplan (Medienbildung und Informatik) ist. Die Kompetenzen sollen am Ende der Klassenstufe 6 erworben sein.

**Themen mit Simulationspotenzial:**
- Binärsystem und Rastergrafik (Pixel, RGB, Graustufen)
- Datenkompression (verlustfrei/verlustbehaftet)
- EVAS-Prinzip
- Schleifen und algorithmische Grundbausteine in grafischen Umgebungen
- Schichtenmodell des Internets, Aufbau von Adressen
- Passwortsicherheit

# Teil B – Lehrplan im Detail

Erzeugt aus dem JSON (Teil C); Simulationen sind in diesem Auftrag noch nicht zugeordnet. 
Methoden-, Praktikums- und Projektthemen sind mit *(Methode)* markiert.

## Jahrgangsstufe 5–6  
Jahrgangsstufe(n) im JSON: 5–6  
(Quelle: Lehrplan Medienbildung und Informatik, Klassenstufen 5 und 6 (2024), Kap. 2.1; Link: https://www.schulportal-thueringen.de/)

> Medienbildung und Informatik 5/6; Klassenstufen 7–10 und Oberstufe fehlen (Quelle fehlt).

### 2.1.1 Informatiksysteme kompetent nutzen
*EN: Using computer systems competently*

- Kurz (DE): Bestandteile von Rechenanlagen, Zusammenspiel von Hardware, Software und Vernetzung, EVAS-Prinzip, Dateitypen, Daten und Informationen, sichere Passwörter, Begriffe Klasse, Objekt und Attribut.
- Kurz (EN): Components of computers, interplay of hardware, software and networking, IPOS principle, file types, data and information, secure passwords, the terms class, object and attribute.

### 2.1.2 Algorithmen in Informatikprojekten
*EN: Algorithms in computing projects*

- Kurz (DE): Handlungsvorschriften entwerfen, algorithmische Grundbausteine, Parameter, feste Wiederholungen statt gleicher Sequenzen, elementare Algorithmen in grafischen Programmierwerkzeugen.
- Kurz (EN): Designing instructions, basic algorithmic building blocks, parameters, fixed-count repetition instead of identical sequences, elementary algorithms in graphical programming tools.

### 2.1.3 Bilder und Grafiken gestalten
*EN: Creating images and graphics*

- Kurz (DE): Rastergrafik aus Pixeln, Graustufen und RGB, Binärsystem, Größeneinheiten, verlustfreie und verlustbehaftete Kompression, Bild in Bitfolge überführen.
- Kurz (EN): Raster graphics made of pixels, grey scale and RGB, binary system, size units, lossless and lossy compression, turning an image into a bit sequence.

### 2.1.4 Präsentationen unter Beachtung des Urheberrechts gestalten *(Methode)*
*EN: Creating presentations with respect to copyright*

- Kurz (DE): Suchstrategien, Bildrecherche und Lizenzen, Gestaltungsgrundsätze, Urheber- und Persönlichkeitsrecht.
- Kurz (EN): Search strategies, image research and licences, design principles, copyright and personality rights.

### 2.1.5 Texte strukturieren und gestalten, Zitate und Quellenangaben *(Methode)*
*EN: Structuring and formatting texts, quotations and sources*

- Kurz (DE): Dateiformate, Strukturierung von Dokumenten, Formatvorlagen, Quellenangaben.
- Kurz (EN): File formats, structuring documents, style templates, source citations.

### 2.1.6 In der vernetzten Welt kommunizieren
*EN: Communicating in the networked world*

- Kurz (DE): Kommunikationsmodell, lokale und globale Netze, einfaches Schichtenmodell des Internets, E-Mail- und WWW-Adressen, Suchmaschinen, sicheres Kommunizieren, Netiquette.
- Kurz (EN): Communication model, local and global networks, a simple layer model of the internet, email and web addresses, search engines, safe communication, netiquette.

### 2.1.7 Projektarbeit an Wahlpflichtthemen (Multimedia, Computerspiele, Informatik historisch) *(Methode)*
*EN: Project work on elective topics (multimedia, computer games, history of computing)*

- Kurz (DE): Ein Wahlthema ist verbindlich zu wählen und im Projekt zu vertiefen.
- Kurz (EN): One elective topic must be chosen and deepened in a project.

# Teil C – JSON

Siehe `thueringen-gymnasium-informatik.json` (Format `StateCurriculum` aus `src/curriculum/lehrplaene/types.ts`; `simulations` überall leer, Fach `informatik`).

# Teil D – Lücken

- **Quelle fehlt:** Lehrpläne Informatik für die Klassenstufen 7–10 (Thüringen, Gymnasium).
- **Quelle fehlt:** Lehrplan Informatik der gymnasialen Oberstufe (Thüringen).
- Wochenstunden und Stundenansätze stehen nicht im Plan.
- Die Lernkompetenzen (Abschnitt 1.1) und Leistungseinschätzung (Kap. 3) sind nicht als Lernbereiche erfasst.

# Teil E – Unklarheiten

- Klassenstufen 5/6 sind als eine Stufe 5–6 erfasst, weil der Plan beide gemeinsam beschreibt.
- Die Codes entsprechen den Kapitelnummern des Plans (2.1.1 …).
- Das Fach heißt „Medienbildung und Informatik“; ein erheblicher Teil ist Mediennutzung (Textverarbeitung, Präsentation) statt Informatik, daher sind diese Themen als Methode gekennzeichnet.
- Ob das Fach am Gymnasium verpflichtend ist und mit wie vielen Wochenstunden, steht nicht im Plan.
