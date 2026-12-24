# Informatik – Simulationsplan (Entwurf)

Stand: 20.12.2026, Entwurf, von der Projektleitung noch freizugeben.
Grundlage: Themenliste und Thema × Land aus `docs/lehrplaene/INFORMATIK-UEBERSICHT.md` (16 Länder mit Quelle, Gymnasium) und die Maßstäbe in `docs/agenten/QUALITAET-INFORMATIK.md`. Die IDs in der Spalte „Themen“ sind die Themen-IDs der Übersicht. Die Länder-Lernbereiche stehen als Codes der Länderprotokolle (`docs/lehrplaene/<land>-gymnasium-informatik.md`, Teil B).

**Grundsatz (wie Chemie):** lieber viele einzelne Simulationen als wenige große. Jedes Thema, das im Unterricht eine eigene Stunde oder Einheit bekommt, wird eine eigene Simulation. Insgesamt **85 Simulationen** in sechs Wellen.

**Leitlinien für Informatik:**
- Alles läuft im Browser auf dem Canvas, ohne Netzwerk und ohne Speicher. Netze, Server, Datenbanken und Angriffe sind **Modelle** in der Simulation.
- Programmieren geschieht in einer **eigenen kleinen, Python-nahen Lehrsprache mit englischen Begriffen** (Text oder Blöcke) mit Parser und Interpreter im Modell. Kein `eval`, kein `Function`, kein echtes Python oder JavaScript. Jede Ausführung hat eine Schrittgrenze.
- Algorithmen laufen **Schritt für Schritt** (vor, zurück, abspielen) mit sichtbarem Zustand und Zählern.
- KI-Simulationen rechnen mit **mitgelieferten, erfundenen Daten**; keine Kamera, kein Mikrofon, keine echten Personen.

**Stufe:** S = Schwerpunkt, N = Standard (Mindestmaße siehe `QUALITAET-INFORMATIK.md` Abschnitt 1).
**Priorität:** Welle, innerhalb der Welle nach Nummer.
**Niveau:** Die Grundansicht deckt ab, was in den meisten Ländern verbindlich ist; Inhalte, die überwiegend nur im Leistungskurs stehen, kommen als zuschaltbare Vertiefung.
**Klasse:** aus der Übersicht geschätzt; wird im Steckbrief je Simulation geprüft.
**Länder-Lernbereiche:** Codes aus den Protokollen; die Zahl in Klammern ist die Zahl der Länder (BE und BB einzeln gezählt). Die vollständige Zuordnung je Land steht im Anhang.

## Abdeckung

Die 16 Länderdateien haben **448 Lernbereich-Zeilen** (Unterbereiche einzeln). Mit diesem Plan:

| | Zeilen |
|---|---|
| mit mindestens einer Simulation | 403 |
| Methode, Projekt (schon so markiert) | 34 |
| ohne Simulation, Begründung im Anhang | 11 |

Ohne Simulation bleiben reine Anwendungs- und Diskussionsthemen: MV 5.3, 6.3, 9.2 (Präsentation, Textverarbeitung, Publikationen), SN LK5 (Softwareentwicklung), HB 2.3, 4.1, 4.3, TH W2.5.3 und H9.2.3, NW IF5.1 und SL 7.1.4 (Diskussion zu Gesellschaft, Arbeitswelt, Deepfakes). Vorschlag: die vier Anwendungszeilen (MV und SN) in den Länderdateien als `method` markieren. Für HB 4.1, NW IF5.1 und SL 7.1.4 passen Lektionen des KI-Kurses (siehe „Vorhandenes zuordnen“).

**Nachtrag (Quellen BW, SH und Oberstufen):** BW (Aufbaukurs, IMP, Schulversuch Informatik) und SH (Fachanforderungen 2021) sowie die Oberstufen von HE, HH, HB, TH und RP (Klasse 7/8, Oberstufe) sind erfasst und im Anhang zugeordnet. Die Themen dort werden fast alle von den vorhandenen Simulationen abgedeckt. Neu hinzugekommen sind zwei schlanke Simulationen in Welle 6, weil sie in keiner Simulation vorkamen: Nr. 84 `systemdynamik` (HH S3.4, SH D3, BW 9.P2) und Nr. 85 `zellulaere-automaten` (HH S3.4, erhöhtes Niveau). Als Ergänzung in bestehenden Simulationen stehen jetzt der minimale Spannbaum (Prim, Kruskal) in Nr. 24, das KV-Diagramm in Nr. 37 und LZW in Nr. 46. Nicht als Simulation geplant sind Map-Reduce und NoSQL (SH DB2, nur Datenspuren), Entwurfsmuster und UML-Diagramme (SH SE2, BW BF4; Methode) sowie Prolog und funktionale Programmierung über das Wahlthema `wissensbasis` hinaus (RP LF7). Die Zuordnung für die neuen Zeilen ist ein Entwurf und muss beim Bau der jeweiligen Simulation am Länderprotokoll geprüft werden.

**Nachtrag 2 (Niedersachsen, NRW, Thüringen):** Das Kerncurriculum Sek I von Niedersachsen (Schuljahrgänge 5–10, Module mit Basis, Vertiefung und Ergänzung), das Wahlpflichtfach Informatik 7–10 und die Oberstufe 2026 von NRW sowie der Thüringer Plan für Klasse 7/8 und 9 (Wahlpflichtfach, Archivfassung 2012, Regelschule) sind erfasst und im Anhang zugeordnet. Alle Themen werden von vorhandenen Simulationen abgedeckt; eine neue Simulation war nicht nötig. Die Zuordnung der neuen Zeilen ist ein Entwurf (Modul- und Jahrgangszuordnung in NI und NW stammt nicht aus den Plänen).

## Welle 1 – Kern: verbreitet und als Simulation besonders stark (17)

Themen, die in den meisten Ländern vorkommen und sich besonders gut simulieren lassen. KI-Themen (15–17) stehen trotz weniger Länder hier, weil sie neu in den Plänen sind und Lehrkräften Material fehlt. Nr. 2 und 3 legen die Lehrsprache an, die spätere Simulationen nutzen.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 1 | `binaerzahlen` | Binärzahlen und Stellenwertsysteme | S | 5–11 | Acht Lampen mit Stellenwerten an- und ausschalten, Zahl wächst mit; Umrechnen dezimal ↔ binär ↔ hexadezimal Schritt für Schritt (Restverfahren, Horner-Schema); Basis 2 bis 16 vergleichen. | Bit-Lampen; Umrechnen schrittweise; Hexadezimal (Nibbles); Stellenwertsysteme vergleichen | `binaerzahlen` | BY Inf11 2; BW 7.1, 8.M1, B9.1; BE/BB 3.4; HB 2.2, Q7; HH W2; HE T1.2, Q4.1; MV 10.3; NI S1.2, 11 LF2.3; NW IF1.1; RP LT3, GF1; SL 7.1.2, E1.2; SH D2, BK1; SN 7.1; ST 9.2.1; TH 2.1.3, Q4.2 (16) |
| 2 | `roboter-programmieren` | Programmieren mit Blöcken: Roboter in der Miniwelt | S | 5–10 | Eigene Block-Umgebung (Interpreter im Modell, kein eval): Roboter auf einem Gitter läuft, sammelt, malt. Wiederhole, solange, falls/sonst, Sensoren („vorne frei?“), Variablen, eigene Befehle mit Parameter. Ausführung Schritt für Schritt mit Hervorhebung des Blocks. | Sequenz; Wiederholung; Verzweigung und Sensoren; Variablen; eigene Befehle; freies Bauen mit Levels | `kontrollstrukturen`, `variablen-datentypen`, `funktionen-module` | BY NT7 2.3; BW 7.2, 8.2; BE/BB 3.5; HB 3.1, 3.2, 3.3; HH M1; HE T3.1; MV 5.1, 6.1, 7.1; NI S3.2, S4.1, S4.3, 11 LF1.1; NW IF2.1, IF2.2, WP2; RP LT1, AL.1; SL 7.3.1; SH A1; SN 7.3, 8.1; ST 9.1.1; TH 2.1.2, H9.2.1, H9.2.2, W2.5.1, W2.5.2 (16) |
| 3 | `pseudocode-werkstatt` | Programmieren Schritt für Schritt (Python-nah) | S | 8–13 | Kleine textbasierte Lehrsprache (eigener Parser und Interpreter, kein eval) mit Variablen, Verzweigung, Schleifen, Feldern, Zeichenketten und Funktionen. Einzelschritt, Variablentabelle (Tracetabelle), Aufrufstapel, verständliche Fehlermeldungen, Testfälle mit Ein- und Ausgabe. | Ablauf und Tracetabelle; Schleifen; Felder und Zeichenketten; Funktionen und Aufrufstapel; Testen und Fehlersuche | `textprogrammierung`, `variablen-datentypen`, `funktionen-module`, `darstellung-algorithmen` | BY Inf9 3, Inf11 1s; BW 8.2, 9.2, B9.2, 10.1, BF4, LF4; BE/BB 3.5, in-Z2; HB Q3; HH M3; HE T3.1, T3.2, T3.3, E.3; MV 10.2, Q2.1; NI S3.1, S3.2, 11 LF1.1, 11 LF1.2, 12–13 LF1.1; NW WP1, WP2, EF2; RP AL.1, GF4; SL 8.2.1, 10.1.1, E3; SH A1, A2, A3, AD2; SN 10.1, GK2; ST 10.1.2; TH H9.1, W2.3, E3.2, Q4.3 (16) |
| 4 | `pixelgrafik` | Pixel, Auflösung und Farben | S | 5–11 | Bild aus Kästchen malen und als Bitfolge sehen (Schwarz-Weiß wie PBM), Graustufen, RGB-Mischer mit Kanälen und Hex-Code, Auflösung und Speicherbedarf; Vergrößern zeigt die Pixel. | Schwarz-Weiß als Bits; Graustufen; RGB-Farben; Auflösung und Dateigröße | `rastergrafik` | BY NT6 2.1, Inf11 2; BW 7.1, 10.1; BE/BB 3.10, in-3.3; HB 2.2; HH W7; MV 5.2; NI S2.2, 11 LF2.3; NW WP1; RP LT3, GF1; SL 7.1.2; SH D3, BK1; SN 7.W; TH 2.1.3 (14) |
| 5 | `logikgatter` | Logikgatter und Schaltnetze | S | 8–13 | Schaltungs-Editor: Gatter (UND, ODER, NICHT, XOR, NAND, NOR) ziehen und verbinden, Schalter und Lampen; Wahrheitstafel entsteht automatisch; Einstieg über Schalter in Reihe und parallel; Schaltung aus Wahrheitstafel erzeugen; Aufgabe „alles nur aus NAND“. | Grundgatter; Schaltung bauen; Wahrheitstafel → Schaltung; Nur NAND | `logikgatter`, `aussagenlogik` | BY Inf12 4; BW 9.P1, 10.2, LF7; BE/BB in-3.3; HB Q7; HE Q4.1; MV 10.3; NI S4.3; NW WP5; RP ISN.2, GF2; SH BK1; SN GK1, LK1; ST 9.2.2; TH H9.2.2, W2.5.1, Q4.2 (14) |
| 6 | `sortieren` | Sortierverfahren im Vergleich | S | 8–13 | Balken oder Karten sortieren: erst selbst (Tauschen, Zähler läuft), dann Bubble-, Selection- und Insertionsort Schritt für Schritt mit Pseudocode-Zeile; Vergleiche und Vertauschungen zählen; günstige und ungünstige Eingaben; Wettlauf. | Selbst sortieren; Verfahren Schritt für Schritt; Wettlauf; Aufwand messen (Vergleiche über n) | `sortieren`, `komplexitaet` | BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (14) |
| 7 | `suchen` | Lineare und binäre Suche | N | 7–13 | Zahlenraten mit „größer/kleiner“, Suchen in einer sortierten Liste (Telefonbuch); Vergleiche zählen; warum binäre Suche nur bei sortierten Daten geht; log₂ n im Diagramm. | Zahlenraten; lineare Suche; binäre Suche; Vergleich der Vergleiche | `suchen`, `komplexitaet` | BY Inf12 3; BW BF5, LF5; HB Q2; HH S1; HE Q1.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL 10.1.2, H3; SH A3, AD1; SN LK3; ST 10.1.2; TH Q4.3 (13) |
| 8 | `endliche-automaten` | Endliche Automaten | S | 5–13 | Automaten-Editor: Zustände, Übergänge, Start- und Endzustand; Wort eingeben und Zeichen für Zeichen durchlaufen; Alltagsautomaten (Drehkreuz, Ampel, Türcode, Getränkeautomat); Übergangstabelle ↔ Graph; Akzeptor zu einer gegebenen Sprache entwerfen und automatisch prüfen. | Alltagsautomat; Akzeptor; Übergangstabelle; Entwerfen und Prüfen | `endliche-automaten` | BY Inf13 1; BW BF9, LF9; BE/BB in-3.2; HB Q6; HH W8, S3.2; HE Q3.2; MV Q6.1; NI S4.2, 12–13 LF3.1; NW IF3.1, WP3, Q3; RP GF5, LF1, LF6; SL E5, H8; SH I2; SN GK6, LK6; ST 10.2.1; TH H9.1, W2.3, E3.2, Q4.1 (16) |
| 9 | `caesar` | Caesar-Verschlüsselung | S | 5–11 | Chiffrierscheibe drehen, Klartext und Geheimtext gleichzeitig; Schlüsselraum zählen; Brute Force über alle 25 Schlüssel; allgemeine monoalphabetische Substitution und Prinzip von Kerckhoffs. | Chiffrierscheibe; Ver- und Entschlüsseln; Brute Force; beliebige Substitution | `klassische-verschluesselung`, `kryptoanalyse` | BY Inf11 2; BW 7.4, 10.M1; BE/BB in-3.3; HB 2.2, Q1; HH W2, S2.2; HE T5, E.5; MV 7.2; NI S1.3, 11 LF2.1; NW IF1.2, WP1; RP LT3, ID.2; SL 8.1.2, 8.1.3, E4, H7; SN 8.W; ST 10.1.2; TH W7.1, W2.1, E3.1, Q4.4 (15) |
| 10 | `asymmetrische-verschluesselung` | Asymmetrische Verschlüsselung: das Schlüsselpaar | S | 9–13 | Alice, Bob und Eve: Problem des Schlüsselaustauschs; Vorhängeschloss- und Briefkastenbild für öffentlichen und privaten Schlüssel; Signatur als „umgekehrte“ Richtung; Vertiefung mit kleinen Zahlen (Rechnen auf der Uhr). | Schlüsselaustausch; Schloss-Prinzip; Signatur; kleine Zahlen | `asymmetrisch`, `signatur-hash` | BY Inf11 2; BW 10.3, B10.2, BF8, LF8; BE/BB in-3.3; HB Q1; HH S2.2; HE T5; MV 9.3, Q5.2; NI S1.3, 12–13 LF2.1; NW Q1; RP ID.2, GF3, LF3; SH N2; SN 9.3, GK4; TH Q4.4 (14) |
| 11 | `internet-weg` | Wie eine Webseite zu dir kommt | S | 5–13 | Vom Tippen der Adresse bis zur Seite: Rechner, Heimrouter, Provider, Router, DNS-Server und Webserver; URL zerlegen; DNS-Auflösung; Anfrage und Antwort (HTTP) als animierte Nachrichten; dezentraler Aufbau. | Aufbau des Netzes; URL und DNS; Anfrage und Antwort; Adressen (IP, Port) | `internet-aufbau`, `adressen-dns` | BY NT7 2.1, Inf11 3; BW 7.3, 8.3, B10.1; BE/BB 3.2, in-Z1, in-3.1; HB 1.3; HH M2, S2.1; HE T2.1, E.1; MV 6.2, 9.3; NI S1.1, S1.2, 11 LF2.3; RP LT2, GF3, LF3; SL 7.2.3; SH N1, N3, BK3; TH 2.1.6, W7.1, W2.1, E3.1, Q4.4 (13) |
| 12 | `routing` | Datenpakete und Routing | S | 7–13 | Nachricht in nummerierte Pakete zerlegen, Pakete laufen über ein Router-Netz (Graph), Leitung kappen und Umweg sehen, Ankunft in falscher Reihenfolge und Zusammensetzen; Routingtabellen lesen und ausfüllen. | Pakete; Routingtabellen; Ausfall und Umweg; Tabellen aufbauen (LK) | `routing-pakete`, `internet-aufbau` | BY Inf11 3; BW 10.2, B10.1, LF7; BE/BB in-3.3; HH M2, S2.1; MV 9.3, Q5.1; RP LF3; SL 7.2.3; SH N1, BK3; SN 9.3, GK3, LK7; ST 10.2.2; TH Q4.4 (12) |
| 13 | `sql-abfragen` | Datenbanken abfragen mit SQL | S | 8–13 | Eigene kleine SQL-Teilmenge (SELECT, FROM, WHERE, AND/OR, ORDER BY, JOIN, GROUP BY, COUNT/SUM/AVG/MIN/MAX) auf festen Beispieldatenbanken; Zeilen, die WHERE erfüllen, leuchten; Abfrage per Klick oder getippt; Selektion, Projektion und Verbund als Relationenalgebra. | Filtern per Klick; SQL tippen; Verbund; Gruppieren und Aggregat; Relationenalgebra | `sql`, `datenbank-grundlagen` | BY Inf9 2, Inf10 1; BW BF3, LF3; BE/BB 3.7, in-Z1, in-1, in-2; HB Q5; HH M4, MVS; HE T4, Q2.2, Q2.5; MV Q1.1; NI S1.4, 12–13 LF2.4; NW Q3; RP ID.1; SL 9.1.4; SH DB1; SN 9.1, GK5, LK9; ST K2.2; TH W2.2 (16) |
| 14 | `von-neumann-rechner` | Von-Neumann-Rechner und Assembler | S | 9–13 | Registermaschine mit eigenem kleinen Befehlssatz (LOAD, STORE, ADD, SUB, JMP, JZ …): Speicherzellen, Akkumulator, Befehlszähler; Befehlszyklus Holen – Dekodieren – Ausführen über den Bus animiert; Programme schrittweise; Flaschenhals und Harvard als Vertiefung. | Aufbau; Befehlszyklus; Programmieren in Assembler; Flaschenhals und Harvard (LK) | `von-neumann`, `computer-aufbau`, `turingmaschine` | BY Inf12 4, Inf13 2; BW BF7, LF7; BE/BB in-Z1, in-3.1, in-3.2; HB Q7; HE T1.1, Q3.5; MV 10.3, Q4; NI S2.1; RP GF2, LF2; SL E1.1; SH I2, BK1; SN GK1, LK1; ST 9.2.2; TH Q4.2 (14) |
| 15 | `entscheidungsbaum` | Entscheidungsbaum lernen | S | 5–11 | Beispieldaten (Tiere, Früchte) mit Merkmalen; Baum von Hand bauen, dann automatisch lernen lassen (beste Frage zuerst); mit Testdaten prüfen; zu tiefer Baum lernt auswendig (Überanpassung). | Von Hand; automatisch lernen; testen; Überanpassung | `entscheidungsbaum`, `klassifikation-daten` | BY Inf11 4; HB 3.3; NW IF3.2, WP4, EF3, Q4; RP LT4; SL 9.2.1 (5) |
| 16 | `kuenstliches-neuron` | Künstliches Neuron und Perzeptron | S | 5–13 | Eingaben, Gewichte, Schwellenwert, Ausgabe; Lernregel Schritt für Schritt; die Trenngerade im Diagramm bewegt sich mit; UND und ODER lernbar, XOR nicht. | Ein Neuron; Lernregel; Trenngerade; Grenze (XOR) | `neuron-perzeptron` | BY Inf11 4; HH M5, S3.3; NW IF3.3, WP4, Q4; RP AL.2, ISN.3 (4) |
| 17 | `neuronales-netz` | Neuronales Netz trainieren | S | 7–13 | Kleines mehrschichtiges Netz auf 2D-Punktdaten: Vorwärtsrechnen sichtbar, Training live (Fehler sinkt), Hyperparameter (Schichten, Neuronen, Lernrate, Epochen), Trainings- gegen Testfehler. | Vorwärtsrechnen; Trainieren; Hyperparameter; Überanpassung | `neuronale-netze`, `klassifikation-daten` | BY Inf11 4, Inf13 4; BE/BB in-3.3; HH M5, S3.3; NW IF3.3, WP4, Q4; SH AD2; SN LK10 (7) |

## Welle 2 – Algorithmen, Datenstrukturen und Modellierung (13)

**Baut Sitzung I** (seit 22.12.2026).

### Sortieren neu aufgeteilt (Projektleitung, 22.12.2026)

Jeder Sortieralgorithmus bekommt eine **eigene Simulation**: `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort` (Nr. 6a–6c, 19, 19a; die frühere gemeinsame Nr. 19 `mergesort-quicksort` entfällt). Dazu bleibt **eine allgemeine Simulation** `sortieren` (Nr. 6, ID und Adresse unverändert) über Sortieralgorithmen insgesamt und ihren Vergleich.

- **`sortieren` umbauen:** Selbst sortieren (Was heißt sortieren?); Wettlauf mit allen fünf Verfahren, frei wählbar und mit denselben Daten; Aufwand messen mit allen fünf Kurven; neu „Eigenschaften im Vergleich“ (günstigster, mittlerer, ungünstigster Fall, stabil, zusätzlicher Speicher) und „Welches Verfahren passt?“ mit Alltagsfällen; Üben zum Vergleichen. Die Ansicht „Schritt für Schritt“ bleibt kurz erhalten, damit geteilte Links weiter gehen, und verweist auf die einzelnen Simulationen.
- **Einzelne Simulationen:** Jede geht bei ihrem Verfahren in die Tiefe (selbst ausführen, Programm Zeile für Zeile, eigene Eingaben, was dieses Verfahren besonders macht, typische Fehler, Üben) und wiederholt nicht den allgemeinen Vergleich. Alle verlinken untereinander und auf `sortieren`.
- **Kern:** Die fünf Algorithmen stehen einmal in `src/sim-core/info/sort/` (reine Funktionen mit Schritten, Zählern und Programmzeile); `model.ts` von `sortieren` zieht dorthin um. Alle Simulationen lesen dieselben Schritte, damit Zahlen überall gleich sind. Bestehende Tests bleiben und werden erweitert.
- **Reihenfolge:** Kern und `bubble-sort` in einem PR, danach `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, zum Schluss der Umbau von `sortieren` mit allen fünf Verfahren.
- **Umfang:** Weil Algorithmus und Zeichnung im Kern liegen, zählt für die drei einfachen Verfahren die Tiefe (mindestens 4 Ansichten, 8 Aufgabenarten, eigene Bilder), nicht die Zeilenzahl.
- **Bilder** je Verfahren von Anfang an (z. B. Spielkarten auf der Hand, Seifenblasen, zwei Kartenstapel); die vorhandenen Fotos aus `sortieren` mitbenutzen.

Kern der Oberstufe in BY, MV, NI, SL, SN und ST; dazu Struktogramm (nutzt die Lehrsprache aus Nr. 3), Objektorientierung und Datenbankentwurf.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 18 | `rekursion` | Rekursion | S | 10–13 | Aufrufe als Stapel und als Baum: Fakultät, Fibonacci (doppelte Arbeit sichtbar), ggT, Türme von Hanoi, rekursive Grafik (Baum, Koch-Kurve) mit Turtle; Vergleich mit Iteration. | Aufrufstapel; Aufrufbaum; Türme von Hanoi; Fraktale; Rekursion und Iteration | `rekursion` | BY Inf12 1; BW BF6, LF6; BE/BB 3.10; HB Q2, Q8; HH S1, S3.1; HE Q1.3; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H2; SH AD1, AD2; SN GK2, LK2; TH Q4.3 (15) |
| 19 | `merge-sort` | Merge Sort | N | 11–13 | Teile und herrsche: Zerlegen und Zusammenfügen als Baum, Zusammenfügen zweier sortierter Stapel zum Selbermachen, zusätzlicher Speicher, stabil. | Zusammenfügen selbst machen; Schritt für Schritt; Baum der Aufrufe; Aufwand (n log n); Üben | `sortieren-effizient`, `komplexitaet` | BY Inf13 3; BW BF5, BF6, LF5; HE Q1.2; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H3; SH AD2; SN LK2; TH Q4.3 (11) |
| 19a | `quicksort` | Quicksort | N | 11–13 | Aufteilen um ein Pivot, Pivot-Wahl (erstes, mittleres, zufälliges, Median aus drei), günstiger und ungünstigster Fall, an Ort und Stelle, nicht stabil. | Aufteilen selbst machen; Schritt für Schritt; Baum der Aufrufe; Pivot-Wahl und schlechtester Fall; Üben | `sortieren-effizient`, `komplexitaet` | BY Inf13 3; BW BF5, BF6, LF5; HE Q1.2; MV Q2.2; NI 12–13 LF1.1; NW Q2; RP LF4; SL H3; SH AD2; SN LK2; TH Q4.3 (11) |
| 6a | `bubble-sort` | Bubble Sort | N | 8–13 | Nachbarn vergleichen und tauschen, große Werte steigen auf; mit und ohne vorzeitigen Abbruch; stabil. | Selbst tauschen; Schritt für Schritt; Durchläufe; Aufwand und Abbruch; Üben | `sortieren` | BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (14) |
| 6b | `selection-sort` | Selection Sort | N | 8–13 | Minimum suchen und nach vorn tauschen; immer gleich viele Vergleiche, wenige Vertauschungen; warum nicht stabil. | Minimum selbst suchen; Schritt für Schritt; Vergleiche gegen Vertauschungen; Stabilität; Üben | `sortieren` | BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (14) |
| 6c | `insertion-sort` | Insertion Sort | N | 8–13 | Karten auf der Hand einsortieren, Verschieben statt Tauschen; stark bei fast sortierten Daten; stabil. | Karten selbst einsortieren; Schritt für Schritt; fast sortierte Daten; Aufwand; Üben | `sortieren` | BY Inf11 1s; BW 9.2, B9.2, BF5, LF5; HB Q2; HH S1; HE Q1.2; MV 8.2, Q2.2; NI 12–13 LF1.3; NW EF2, Q2; RP GF4, LF4; SL H3; SH AD1; SN LK2, LK3; ST 10.1.2; TH Q4.3 (14) |
| 20 | `laufzeit` | Laufzeit und O-Notation | S | 10–13 | Schritte zählen und Laufzeit messen für wachsendes n; Wachstumskurven (1, log n, n, n log n, n², 2ⁿ) und „was schafft der Rechner in einer Sekunde“; bester, mittlerer, schlechtester Fall; O-Notation als obere Schranke; Ausblick P und NP. | Schritte zählen; Wachstum vergleichen; Fälle; O-Notation | `komplexitaet`, `optimierung` | BY Inf13 3; BW BF5, LF5; HB Q2; HH S3.1; HE Q1.2, Q3.5; MV Q2.2; NI S3.2, 12–13 LF1.1; NW Q2; RP GF4, LF4, LF5; SL 10.2.1, H5; SH AD1; SN GK2, LK3; TH Q4.1 (13) |
| 21 | `listen` | Feld und verkettete Liste | N | 8–13 | Feld mit Index: lesen, schreiben, Minimum, Summe, lineare Suche schrittweise; Einfügen und Löschen verschiebt Elemente; verkettete Liste: Zeiger umhängen; Aufwand im Vergleich. | Feld; Einfügen und Löschen im Feld; verkettete Liste; Vergleich | `listen-felder` | BY Inf10 2, Inf11 1s, Inf12 2; BW 8.2, 9.2, BF2, LF2; HB Q2, Q8; HH M3, S3.1; HE Q1.4; MV 9.1, Q2.1, Q3.3; NI 12–13 LF1.3; NW Q1, Q2; RP LF4; SL 10.1.2, E3, H4; SH A3, AD3; SN LK2; ST K1.2; TH Q4.3 (14) |
| 22 | `stapel-schlange` | Stapel und Schlange | N | 11–13 | push/pop und enqueue/dequeue animiert; Anwendungen: Klammerprüfung, Rückgängig-Funktion, Warteschlange am Drucker; Umsetzung mit Feld oder Liste. | Stapel; Schlange; Anwendungen; Umsetzung | `stapel-schlange` | BW BF2, LF2; HB Q2, Q8; HE Q1.4; NI 12–13 LF1.3; NW Q1; SL H4; SN LK2; TH Q4.3 (8) |
| 23 | `binaerbaum` | Binäre Suchbäume | S | 11–13 | Einfügen, Suchen (Vergleiche zählen), Löschen; Traversierung pre-, in-, postorder animiert; ausgeglichener gegen entarteten Baum; Vergleich mit Liste. | Einfügen und Suchen; Löschen; Traversierung; ausgeglichen und entartet | `baeume`, `suchen` | BY Inf12 3; BW BF2, LF2, LF5; HB Q8; HH S3.1; HE Q1.4; NI 12–13 LF1.3; NW Q1, Q2; RP LF4; SL H4; SH AD3; SN LK2; TH Q4.3 (12) |
| 24 | `graphen` | Graphen: modellieren und durchsuchen | S | 9–13 | Graph zeichnen (gerichtet, gewichtet), Adjazenzmatrix und -liste ändern sich mit; Breitensuche mit Schlange, Tiefensuche mit Stapel (sichtbar); minimaler Spannbaum mit Prim und Kruskal (Greedy), Euler- und Hamilton-Wege. | Modellieren; Matrix und Liste; Breitensuche; Tiefensuche | `graphen` | BY Inf11 1, Inf12 1; BW 8.1, 8.M2, BF2, BF5, LF2, LF5; HB Q8; HH S3.1; HE Q1.5; NW Q1; RP LF4; SL H10; SN 9.W; TH Q4.3 (10) |
| 25 | `dijkstra` | Kürzeste Wege mit Dijkstra | S | 10–13 | Straßennetz mit Entfernungen; Tabelle mit vorläufigen Abständen und Vorgängern, Prioritätsliste, fertig markierte Knoten; Weg zurückverfolgen; warum negative Kanten nicht gehen. | Schritt für Schritt; Tabelle; Navigationsbeispiel; Grenzen | `kuerzeste-wege`, `graphen` | BY Inf11 1, Inf11 1s; BW 9.1, BF5, LF5; HH S3.1; SL 10.2.1, H10; SH AD1; SN LK2 (6) |
| 26 | `handlungsreisender` | Optimieren: Brute Force und Heuristik | N | 10–13 | Städte ziehen, Rundreise suchen: alle Wege probieren (Zahl wächst wie (n−1)!/2), Nächster-Nachbar-Heuristik, Vergleich mit dem Optimum; Rucksackproblem mit Greedy. | Rundreise; Brute Force; Heuristik; Rucksack | `optimierung`, `komplexitaet` | BY Inf13 3; BW 8.M2, 9.1, LF5; HB Q8; RP GF4, LF5; SL 10.2.1, H5, H10; SH A2, AD1; TH Q4.1 (7) |
| 27 | `struktogramm` | Struktogramm, Programmablaufplan und Pseudocode | N | 6–13 | Ein Algorithmus in drei Darstellungen, die sich gegenseitig hervorheben; schrittweise ausführen mit Belegungstabelle; Struktogramm aus Bausteinen zusammensetzen. | Drei Darstellungen; Ausführen mit Tabelle; Bauen | `darstellung-algorithmen`, `variablen-datentypen` | BY NT7 2.3; BW 7.2, BF4, LF4; BE/BB 3.5, in-Z2; HB 3.2, Q2; HH M3; HE T3.2, E.3; MV 10.2, Q2.1; NI S3.1, S3.2, 11 LF1.1; NW IF2.1, WP2, EF2; RP LT1, GF4; SL 7.3.1, 8.2.1; SH A1; SN 8.1; ST 10.1.2; TH H9.1, W2.3, E3.2 (16) |
| 28 | `objekte-klassen` | Objekte und Klassen | S | 6–13 | Grafikobjekte als Objektkarten (Attribute, Werte), Klasse als Bauplan, Methodenaufruf ändert den Zustand; Klassendiagramm; Beziehungen und Referenzen; Vererbung. | Objekt und Attribut; Klasse und Methode; Beziehungen; Vererbung | `objektorientierung` | BY NT6 2.1, Inf9 3, Inf10 2; BW BF4, LF4; BE/BB 3.5, in-Z2, in-1, in-2; HB Q4; HH S1; HE Q1.1; MV Q3.1, Q3.2, Q3.3; NI S3.2, 12–13 LF1.2; NW EF1, Q1; RP GF5, LF6; SL H1; SH D3, AD3, SE2; SN 7.1, GK2, LK4; ST 10.1.1, K1.1, K1.2; TH 2.1.1, W7.1, Q4.3 (16) |
| 29 | `er-modell` | ER-Modell und relationales Schema | N | 9–13 | Entitäten, Attribute, Beziehungen mit Kardinalitäten zeichnen; automatische Überführung in Tabellen mit Primär- und Fremdschlüsseln; n:m wird zur Zwischentabelle. | ER-Diagramm; Kardinalitäten; Überführen in Tabellen | `er-modell`, `datenbank-grundlagen` | BY Inf9 2, Inf10 1; BW BF3, LF3; BE/BB 3.7, in-1; HB Q5; HH MVS; HE T4, Q2.1; MV Q1.2; NI 12–13 LF2.4; NW Q1; RP ID.1; SL 9.1.2, 9.1.3; SH DB1; SN 9.1, GK5, LK9; ST K2.1 (15) |
| 30 | `normalisierung` | Redundanz, Anomalien und Normalformen | N | 9–13 | Eine „Alles-in-einer-Tabelle“ zeigt Einfüge-, Änderungs- und Löschanomalien; schrittweise in 1., 2. und 3. Normalform zerlegen; Verbund liefert die Ausgangstabelle zurück. | Anomalien; Normalformen; Zurück per Verbund | `normalisierung` | BY Inf10 1; BW BF3, LF3; BE/BB in-1; HB Q5; HH MVS; HE T4, Q2.1; MV Q1.2; NI 12–13 LF2.4; NW Q1; SL 9.1.3; SH D2, DB1; ST K2.1 (13) |

## Welle 3 – Theoretische und Technische Informatik (10)

**Baut die Leitung, Sitzung A** (seit 22.12.2026).

Automaten, Sprachen, Berechenbarkeit; Logik, Addierer, Speicher. Nr. 37–40 werden auch in der Sek. I gebraucht (ST 9, RP 9/10, HH, MV 10).

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 31 | `automat-mit-ausgabe` | Automaten mit Ausgabe | N | 9–13 | Mealy-Automat am Getränkeautomaten (Münzen, Rückgeld) und an der Ampel; Ausgabe an den Übergängen; Automatentafel ↔ Zustandsdiagramm. | Getränkeautomat; Ampel; Tafel und Diagramm | `automaten-ausgabe` | BW BF9; HH W8; HE Q3.2; MV Q6.1; NI S4.1, S4.2, 12–13 LF3.1; NW WP3; RP GF5; SL H8; ST 9.1.2, K1.1 (9) |
| 32 | `nea-dea` | Nichtdeterministische Automaten | N | 12–13 | Mehrere Zustände gleichzeitig aktiv; Teilmengenkonstruktion Schritt für Schritt zum DEA; Vergleich der Zustandszahl. | NEA durchlaufen; Teilmengenkonstruktion; Vergleich | `nea` | BY Inf13 1; HE Q3.2; NW Q3; SL H8; SN LK6 (5) |
| 33 | `grammatiken` | Formale Sprachen und Grammatiken | S | 10–13 | Ableitungen Schritt für Schritt, Ableitungsbaum, Syntaxdiagramm; reguläre und kontextfreie Grammatik; Grammatik ↔ Automat; reguläre Ausdrücke testen; Chomsky-Hierarchie. | Ableiten; Ableitungsbaum; Syntaxdiagramm; reguläre Ausdrücke; Chomsky-Hierarchie | `grammatiken`, `regulaere-ausdruecke` | BY Inf13 1; BW LF9; BE/BB in-1, in-3.2; HB Q6; HH S3.2; HE Q3.1, Q3.2; MV 10.1, Q6.2; NI 12–13 LF3.2; NW Q3; RP LF1; SL H8; SN 10.2, GK6, LK6; ST 10.2.1; TH Q4.1 (15) |
| 34 | `kellerautomat` | Kellerautomat | N | 12–13 | Keller sichtbar; Klammerausdrücke und aⁿbⁿ erkennen; warum ein endlicher Automat das nicht kann. | Klammern; aⁿbⁿ; Grenze endlicher Automaten | `kellerautomat` | BW LF9; HE Q3.3; MV Q6.1; NI 12–13 LF3.1; NW Q3; RP LF1; SN LK6 (7) |
| 35 | `turingmaschine` | Turingmaschine | S | 11–13 | Band, Kopf, Zustandstabelle; Beispiele (binär +1, Kopieren, aⁿbⁿcⁿ); eigene Maschinen; Busy Beaver mit Schrittgrenze. | Maschine laufen lassen; Beispiele; eigene Maschine; Busy Beaver | `turingmaschine`, `berechenbarkeit` | BY Inf13 1, Inf13 3; BE/BB in-3.2; HE Q3.4; MV Q6.1; RP GF4, LF1, LF5; SL H9; TH Q4.1 (8) |
| 36 | `halteproblem` | Grenzen der Berechenbarkeit | N | 11–13 | Das Halteproblem als interaktives Gedankenexperiment (angenommenes Prüfprogramm und sein Widerspruch); Programme, bei denen niemand weiß, ob sie halten (Collatz); Bezug zur Turingmaschine. Didaktische Form noch Entwurf. | Halten oder nicht; Widerspruch; offene Fälle | `berechenbarkeit` | BY Inf13 3; HB Q6; HE Q3.3, Q3.4; MV Q6.1; RP GF4, LF5; SL H9; SN GK2, LK3; TH H9.1, W2.3, Q4.1 (8) |
| 37 | `aussagenlogik` | Aussagenlogik und Wahrheitstafeln | N | 6–13 | Aussagen verknüpfen (und, oder, nicht, xor), Wahrheitstafel ausfüllen, Bedingungen aus Programmen auswerten; disjunktive Normalform aus der Tafel; Umformen und Vereinfachen (De Morgan); Vereinfachen mit dem KV-Diagramm als Vertiefung. | Verknüpfungen; Wahrheitstafel; Bedingungen im Programm; Normalform | `aussagenlogik` | BY Inf12 4; BW 8.M2, 9.M2, 10.M2, LF7; HH M1; HE Q4.1; MV 6.1, 10.3; SL 8.2.1; SN 10.1 (7) |
| 38 | `addierer` | Halb- und Volladdierer | N | 9–13 | Halbaddierer aus XOR und UND, Volladdierer, Addierwerk für 4 oder 8 Bit; Übertrag läuft sichtbar durch; Vergleich mit schriftlicher Addition. | Halbaddierer; Volladdierer; Addierwerk | `addierer`, `logikgatter`, `binaer-rechnen` | BW 10.2, LF7; HB Q7; HE Q4.1; MV Q4; NW WP5; RP ISN.2, GF2; SH BK1; SN GK1, LK1; ST 9.2.2; TH Q4.2 (10) |
| 39 | `flipflop` | Speichern mit Flipflops | N | 9–13 | RS-Flipflop aus zwei NOR- oder NAND-Gattern, Rückkopplung sichtbar; D-Flipflop mit Takt; Register aus mehreren Flipflops. | RS-Flipflop; getaktet; Register | `flipflop` | BW 10.2, LF7; HB Q7; HE Q4.1; MV Q4; RP ISN.2, GF2; SN LK1; ST 9.2.2; TH Q4.2 (8) |
| 40 | `binaer-rechnen` | Rechnen mit Binärzahlen | N | 7–12 | Schriftliche Addition im Binärsystem, Überlauf bei fester Bitbreite, negative Zahlen im Zweierkomplement, Schieben als Verdoppeln, Multiplizieren. | Addieren; Überlauf; Zweierkomplement; Schieben und Multiplizieren | `binaer-rechnen`, `binaerzahlen` | BY Inf12 4; BW 8.M1, BF1, LF1; BE/BB 3.4; HB Q7; HE Q4.1; MV 10.3; SH D2, BK1; SN 7.W; TH Q4.2 (10) |

## Welle 4 – Daten, Codierung und Systeme in der Sek. I (15)

**Baut Sitzung I.**

Grundlagenthemen ab Klasse 5. Einfache Sprache und große Bedienelemente; Mikrocontroller nutzt den Block-Editor aus Nr. 2.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 41 | `zeichencodierung` | Texte als Bits: ASCII und Unicode | N | 5–11 | Text tippen, Codes und Bits erscheinen; ASCII-Tabelle, Umlaute (Latin-1 und UTF-8), Emoji brauchen mehr Bytes; Codieren und Decodieren. | ASCII; Umlaute und Unicode; Codieren und Decodieren | `zeichencodierung` | BW 7.1, LF1; BE/BB 3.4; HB 2.2; HH W2; HE T1.2; MV 9.3; NI S1.2, 11 LF2.3; RP ID.3, GF1; SL 7.1.1, 7.1.2, E1.2; SH BK1; ST 9.2.1 (12) |
| 42 | `datenmengen` | Bit, Byte und Datenmengen | N | 5–9 | Speicherbedarf von Text, Bild, Ton und Video vergleichen; Einheiten umrechnen (kB und KiB getrennt); Übertragungsdauer bei gegebener Bitrate. | Einheiten; Speicherbedarf; Übertragungsdauer | `datenmengen` | BW 7.1; MV 9.3; NI S2.2; NW IF1.1; RP LT3; SL 7.1.3, E1.2; SH D2; SN 7.1; ST 9.2.1; TH 2.1.3, Q4.2 (10) |
| 43 | `pruefziffern` | Strichcode, QR-Code und Prüfziffern | N | 5–11 | EAN- und ISBN-Prüfziffer berechnen, Tippfehler und Zahlendreher erkennen (und wann nicht); Strichcode aus Ziffern aufbauen; QR-Code mit verdeckten Stellen noch lesbar (qualitativ). | Prüfziffer; Fehler erkennen; Strichcode; QR-Code | `codes-pruefziffern` | BY Inf11 2; BW 7.1, 8.1, 9.M1; BE/BB 3.4; HB 2.2; HH W2; RP LT3; SL 7.1.1, 8.1.4 (8) |
| 44 | `paritaet-hamming` | Fehler erkennen und korrigieren | N | 7–13 | Paritätsbit, Kreuzparität im Bitfeld, Hamming(7,4): Bits kippen und sehen, was erkannt und was korrigiert wird. | Paritätsbit; Kreuzparität; Hamming-Code | `fehlererkennung` | BW 8.1; HB 2.2; MV 9.3; NI 12–13 LF2.3; SL 8.1.4 (5) |
| 45 | `lauflaengencodierung` | Kompression mit Lauflängen | N | 5–10 | Pixelbild als Lauflängen codieren, Kompressionsrate; Bilder, bei denen es schlechter wird; verlustbehaftet: Farben reduzieren und Qualität vergleichen. | Lauflänge; Rate; ungünstige Fälle; verlustbehaftet | `kompression` | BW 9.1, B9.1; HB 2.1; HH W7; MV 7.1; NI S2.2, 12–13 LF2.3; SH D2; SN 10.W; TH 2.1.3, W7.1, W2.1, E3.1, Q4.4 (8) |
| 46 | `huffman` | Huffman-Codierung | N | 9–13 | Häufigkeiten zählen, Baum schrittweise bauen, Codetabelle; mittlere Codelänge gegen feste Codelänge; präfixfreies Decodieren; LZW als Vertiefung (Wörterbuch wächst mit). | Häufigkeiten; Baum bauen; Codieren und Decodieren; Vergleich | `kompression` | BY Inf11 1s; BW 9.1, BF1, LF1; HB 2.1; NI 12–13 LF2.3; SH D2; TH W7.1, W2.1, E3.1, Q4.4 (6) |
| 47 | `vektorgrafik` | Vektor- und Rastergrafik | N | 5–10 | Grafik aus Objekten mit Attributen (Kreis: Mittelpunkt, Radius, Füllfarbe) gegen Pixelbild; Zoom; Rasterisierung und Kantenglättung. | Objekte und Attribute; Zoom; Rasterisierung | `rastergrafik`, `objektorientierung` | BY NT6 2.1; BE/BB 3.10; HH W4, W7; MV 5.2; NI S2.2; NW WP1; RP GF1; SH D3; TH W7.1, W2.1, E3.1 (10) |
| 48 | `abtasten` | Analog und digital: Abtasten und Quantisieren | N | 7–10 | Ton- oder Sensorkurve abtasten, Abtastrate und Bittiefe wählen, Treppenkurve und Fehler sehen, Dateigröße berechnen. | Abtasten; Quantisieren; Dateigröße | `digitalisierung` | BW 9.1; HB 2.1; HE T1.2; MV 8.1; SH D1, I2; SN 9.W, 10.W; TH W7.1, W2.1, E3.1, Q4.2 (7) |
| 49 | `dateisystem` | Ordner, Pfade und Bäume | N | 5–8 | Ordnerbaum aufklappen, Datei per absolutem und relativem Pfad finden, verschieben und Pfade ändern sich; Dateitypen an der Endung. | Ordnerbaum; Pfade; Dateitypen | `dateisystem` | BY NT6 2.3; BW 7.3, 8.1; BE/BB 3.2; HB Q5; HE T2.2, E.2; NI S2.2; NW IF4.1, WP5; SL 7.2.2; SH D2, BK2; SN 7.2; ST 9.2.2; TH 2.1.1, W7.3.2 (13) |
| 50 | `computer-aufbau` | Was steckt im Computer? Das EVA-Prinzip | N | 5–9 | Komponenten (Prozessor, Arbeitsspeicher, Massenspeicher, Ein- und Ausgabe) und der Weg der Daten bei Alltagsbeispielen (Taschenrechner, Smartphone, Waschmaschine). | Komponenten; EVA(S) im Beispiel; Geräte vergleichen | `computer-aufbau` | BY Inf12 4; BE/BB 3.2; HB 1.1, 1.2; HE T1.1; MV 9.1; NI S2.1; NW IF4.1, WP5; RP LT1, GF2; SL 7.2.1, E1.1; SH I1, I2; SN 7.2; ST 9.2.2; TH 2.1.1, W7.3.2 (14) |
| 51 | `tabellenkalkulation` | Tabellenkalkulation: Formeln und Zellbezüge | N | 7–9 | Formel kopieren und sehen, wie sich relative und absolute Bezüge verschieben; WENN; Funktionen als Datenflussdiagramm verketten; Diagramm aus Daten. | Bezüge; Funktionen und WENN; Datenfluss; Diagramm | `tabellenkalkulation` | BY Inf9 1; BW 9.P2; BE/BB 3.1; MV 7.3, 8.2; NI S1.4; SL 8.3.1; SH D3; TH W7.3.1 (9) |
| 52 | `datenbank-tabellen` | Tabellen, Datensätze und Schlüssel | N | 7–10 | Karteikarte ↔ Tabelle, Attribut, Wert, Datensatz; Suchen, Sortieren, Filtern; Primärschlüssel; doppelte Daten führen zu Widersprüchen. | Tabelle; Suchen und Filtern; Schlüssel; Redundanz | `datenbank-grundlagen` | BY Inf9 2; BW BF3, LF3; BE/BB 3.7; HB 4.2, Q5; HH M4; HE T4, Q2.1; NI S1.4, 12–13 LF2.4; NW Q1; RP ID.1, GF1; SL 9.1.1; SH DB1; SN 9.1; TH W7.3.1, W2.2 (14) |
| 53 | `html-css` | Webseiten: Inhalt, Struktur und Gestaltung | N | 6–10 | Kleine HTML- und CSS-Teilmenge, eigener Parser, Darstellung auf dem Canvas (kein innerHTML); Elementbaum sichtbar; Gestaltung austauschen, Inhalt bleibt; Links und Pfade. | Struktur; Elementbaum; Gestaltung; Links | `hypertext-html` | BY NT7 2.1; BW 8.3; HH W3; HE T2.2, E.2; NW WP3; RP GF1; SH D3, N3; SN 7.1, 9.W, 10.2, LK12; TH W7.1, W2.1, E3.1 (9) |
| 54 | `suchmaschine` | Wie eine Suchmaschine arbeitet | N | 7–10 | Kleines Netz aus Seiten: Crawler folgt Links, Index (Wort → Seiten) entsteht, Ranking nach Verlinkung; wie Einflussfaktoren die Reihenfolge ändern. | Crawler; Index; Ranking | `suchmaschinen` | BY NT7 2.1; BE/BB 3.3; HB 4.2; MV 8.3; SN 8.2; TH 2.1.6, W7.1, W2.1, E3.1 (7) |
| 55 | `mikrocontroller` | Mikrocontroller mit Sensoren und Aktoren | S | 7–13 | Virtueller Mikrocontroller mit LED-Feld, Tastern, Licht- und Temperatursensor, Motor; blockbasiert programmieren (Kern aus Nr. 2); Messwerte als Liste und Diagramm; Schwellwert-Steuerung; Ausblick Internet der Dinge. | Ausgabe; Eingabe und Sensoren; Messwerte; Steuern und Regeln; Internet der Dinge | `physical-computing` | BY Inf13 5; BW 9.P1; BE/BB 3.2, 3.9; HB 3.1, 3.3; HH W1, W6; MV 8.1, 9.1; NI S4.3; RP LT1, ISN.1; SH I2; SN 10.W, GK8, LK7; TH H9.2.2, W2.5.1 (12) |

## Welle 5 – Netze, Sicherheit, KI und Gesellschaft (17)

**Baut die Leitung, Sitzung A.**

Vertiefung zu Welle 1: weitere Netz- und Kryptothemen, weitere Lernverfahren, Datenschutz. Datenschutz ist sehr verbreitet, als Simulation aber schwächer; darum hier.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 56 | `schichtenmodell` | Protokolle und Schichtenmodell | N | 9–13 | Nachricht wandert durch Anwendungs-, Transport-, Internet- und Netzzugangsschicht und wird jeweils verpackt; TCP mit Bestätigung gegen UDP; Paketverlust. | Schichten und Verpacken; TCP und UDP; Verlust und Wiederholung | `schichtenmodell` | BY Inf11 3; BW 8.3, LF7; BE/BB in-Z1, in-3.1; HB Q7; HH M2, S2.1; HE T2.1, E.1; MV 6.2, Q5.1; NI S1.1, S1.2, 12–13 LF2.3; NW Q3; RP LT2, GF3, LF3; SH N1, BK3; SN 9.3, GK3, LK7; ST 10.2.2; TH 2.1.6, Q4.4 (15) |
| 57 | `netzwerk-adressen` | Adressen im Netz: IP, MAC und Subnetz | N | 8–13 | Heimnetz aufbauen (Switch, Router, WLAN); IP-Adresse und Subnetzmaske, MAC-Adresse; Ping; Weg im eigenen Netz und nach draußen. | Heimnetz; IP und Subnetz; MAC und Switch; Ping | `adressen-dns`, `netze-topologie` | BY Inf11 3; BW 8.3, 10.2, B10.1; HB 1.2, Q7; HH M2, S2.1; HE T2.1, E.1; MV 9.3, Q5.1; NI S1.1, 11 LF2.3; RP GF3; SH I2, N3, BK3; SN 8.2, 9.3, GK3, LK7; ST 10.2.2; TH W7.3.2, Q4.4 (12) |
| 58 | `transposition` | Transposition: die Skytale | N | 5–11 | Text um einen Stab wickeln, Stabdicke als Schlüssel; Zeilen-Spalten-Transposition; Unterschied zu Substitution. | Skytale; Zeilen und Spalten; Vergleich mit Substitution | `transposition` | BW 8.4, B10.2; HE E.5; NI S1.3, 11 LF2.1; NW IF1.2; RP LT3; SL 8.1.2, E4, H7 (6) |
| 59 | `haeufigkeitsanalyse` | Codes knacken: Häufigkeitsanalyse | N | 7–13 | Buchstabenhäufigkeit im Geheimtext gegen Deutsch oder Englisch; monoalphabetische Substitution Buchstabe für Buchstabe knacken; Grenzen bei kurzen Texten. | Häufigkeiten; Knacken; kurze Texte | `kryptoanalyse` | BY Inf11 2; BW 7.4; HH W2, S2.2; HE E.5; NI S1.3, 11 LF2.1; NW WP1; RP LT3; SL 8.1.3, E5; SN LK8; TH W7.1, W2.1, E3.1 (10) |
| 60 | `vigenere` | Vigenère und Kasiski-Test | N | 8–13 | Schlüsselwort über den Text legen, Vigenère-Quadrat; Häufigkeitsanalyse versagt; Kasiski-Test findet die Schlüssellänge; Alberti-Scheibe als Einstieg. | Verschlüsseln; Vigenère-Quadrat; Kasiski-Test | `vigenere`, `kryptoanalyse` | BY Inf11 2; BW 8.4, B10.2; HB 2.2; HH W2, S2.2; NI S1.3, 12–13 LF2.1; SL 8.1.2, E5, H7; SN 8.W (7) |
| 61 | `one-time-pad` | XOR und One-Time-Pad | N | 10–13 | Bits mit XOR verknüpfen, zweimal XOR gibt den Klartext; Zufallsschlüssel so lang wie die Nachricht; warum Wiederverwenden den Schlüssel verrät. | XOR; One-Time-Pad; Schlüssel wiederverwendet | `one-time-pad` | BW 8.4, B10.2; MV Q5.2; SL E4; SN LK8 (4) |
| 62 | `diffie-hellman` | Schlüsseltausch nach Diffie-Hellman | N | 11–13 | Farbmischbild und dieselbe Rechnung mit kleinen Zahlen (modulo); gemeinsames Geheimnis ohne Übertragung; Angriff durch einen Mann in der Mitte. | Farben mischen; Rechnung modulo; Mann in der Mitte | `rsa-dh` | HH S2.2; HE E.5; NW Q1; SL H6, H7; SN LK8 (5) |
| 63 | `rsa` | RSA am kleinen Beispiel | N | 11–13 | Primzahlen wählen, Schlüssel erzeugen (euklidischer Algorithmus), ver- und entschlüsseln, signieren; schnelles Potenzieren; Faktorisieren als Angriff. | Schlüssel erzeugen; Ver- und Entschlüsseln; Signieren; Angriff | `rsa-dh`, `asymmetrisch` | BW 10.M1; HH S2.2; HE E.5; NW Q1; RP LF3; SL H6, H7; SN LK8 (7) |
| 64 | `hashwert-signatur` | Hashwerte und digitale Signatur | N | 9–13 | Kleine Änderung, ganz anderer Hashwert (Lern-Hashfunktion, als solche gekennzeichnet); Integrität prüfen; Signatur und Zertifikat als Kette; Passwörter als Hash speichern. | Hashwert; Integrität; Signatur; Zertifikat | `signatur-hash` | BY Inf11 2; BW 10.3, BF8, LF1, LF8; HB Q1; HH S2.2; HE T5, E.5; MV Q5.2; NI S1.3, 12–13 LF2.1; RP ID.2, GF3, LF3; SL H6; SH N2; SN GK4 (11) |
| 65 | `passwoerter` | Sichere Passwörter | N | 5–13 | Zeichenvorrat hoch Länge, Brute-Force-Dauer bei angenommener Rechenleistung (Annahme sichtbar); Wörterbuchangriff; Zwei-Faktor-Anmeldung als Ablauf. | Anzahl Möglichkeiten; Angriffsdauer; Wörterbuch; Zwei-Faktor | `passwoerter` | BY Inf12 6, Inf13 3; BE/BB 3.3; HB Q1; MV 7.2; NI S1.3; NW IF5.2, WP6, EF4, Q5; RP IMG.1, ISN.3; SL 7.2.4, 8.1.5; SH I1, A3, N2; SN 8.2, 9.3, GK4; TH 2.1.1 (12) |
| 66 | `phishing` | Gefahren erkennen: Phishing und Schutzziele | N | 7–13 | Erfundene Nachrichten und Adressen untersuchen (keine echten Marken): Absender und Domain zerlegen, Warnzeichen finden; Schutzziele Vertraulichkeit, Integrität, Verfügbarkeit, Authentizität zuordnen; Backup. | Adressen prüfen; Warnzeichen; Schutzziele | `it-sicherheit` | BY NT7 2.2, Inf12 6; BW 7.4, 9.3, LF8; BE/BB 3.3; HB Q1; HH S2.1; HE Q2.4; NW WP6, EF4, Q5; RP GF3, LF9; SL 7.2.4, 8.1.1; SH I3, N2, BK3; SN GK4; ST 10.2.2; TH Q4.4 (14) |
| 67 | `datenspuren` | Datenspuren und Datenschutz | N | 6–13 | Mit erfundenen Personen: harmlose Einzelangaben (Postleitzahl, Geburtstag, Geschlecht) verknüpft machen eine Person erkennbar; Cookies verfolgen über Seiten; Datensparsamkeit wirkt. | Verknüpfen; Verfolgen; Datensparsamkeit | `datenschutz`, `datenanalyse` | BY NT7 2.2, Inf9 4, Inf10 1; BW 7.4, 8.4, B10.2, BF8, LF8; BE/BB 3.3, in-Z1; HB 4.2, Q1; HH M4, MVS; HE T2.3, Q2.4; MV 6.2; NI S1.3, S1.4, 11 LF2.2, 12–13 LF2.2; NW IF5.2, WP6, EF4, Q5; RP LT3, IMG.1, GF1, LF9; SL 9.1.1; SH D1, N3, DB2; SN 8.2, LK9; ST K4; TH W2.2, Q4.4 (16) |
| 68 | `klassifikation` | Trainieren und Testen: Daten machen die KI | N | 7–13 | Daten in Training und Test teilen, Genauigkeit und Fehlerarten (Konfusionsmatrix), zu wenige oder einseitige Daten führen zu Verzerrung (Bias); Wirkung auf einen einfachen Klassifikator. | Training und Test; Fehlerarten; Verzerrung | `klassifikation-daten` | BY Inf11 4; HB 3.1, 3.3; HH M5, S3.3; NW WP4, EF3, Q4; RP LT4, ID.3; SL 8.4.1, 9.2.1, 9.2.2; SH I1, AD2; SN 9.2, GK5, LK9, LK10 (8) |
| 69 | `naechste-nachbarn` | k-nächste Nachbarn | N | 9–13 | Punkte im Merkmalsraum, neuer Punkt wird nach Mehrheit der k Nachbarn eingeordnet; Wahl von k und Abstandsmaß; Entscheidungsgrenze. | Nachbarn finden; k wählen; Entscheidungsgrenze | `knn` | BY Inf11 4; SN LK10 (2) |
| 70 | `k-means` | Gruppen finden mit k-Means | N | 9–13 | Unbeschriftete Punkte, Zentren setzen, zuordnen, verschieben, wiederholen; Einfluss von Startwerten und k. | Schritt für Schritt; Startwerte; Wahl von k | `unueberwachtes-lernen` | BY Inf13 4; HH M5; NW WP4, EF3, Q4; SH AD2; SN 9.2, LK10 (5) |
| 71 | `sprachmodell` | Sprachmodell: das nächste Wort | N | 8–13 | n-Gramm-Wahrscheinlichkeiten aus einem kleinen Textkörper zählen, Text erzeugen mit Auswahlstrategien (wahrscheinlichstes Wort, Zufall, Temperatur); erfundene Fakten (Halluzination); Vergleich mit großen Modellen nur beschreibend. | Zählen; Text erzeugen; Auswahlstrategie; Grenzen | `sprachmodelle` | NW EF3, EF4, Q4, Q5; RP LT4, AL.2; SL 10.3.1 (3) |
| 72 | `spielbaum` | Spielbäume: NIM und Tic-Tac-Toe | N | 7–11 | Gegen den Rechner spielen, Spielbaum aufklappen, Gewinnstellungen markieren; Minimax als Vertiefung; Mensch oder Maschine (Turing-Test-Bezug). | Spielen; Spielbaum; Gewinnstrategie; Minimax | `spielbaum` | SL 7.4.1; TH W7.3.3, H9.2.1, W2.5.2 (2) |

## Welle 6 – Wahlthemen und Vertiefung (13)

**Nr. 73–79 baut die Leitung (Sitzung A), Nr. 80–85 Sitzung I.**

Themen aus nur einem bis vier Ländern, meist Wahl oder Leistungskurs. Bewusst schlank (Stufe N, zwei bis drei Ansichten). Bauen nach Entscheidung der Projektleitung (offene Frage 7).

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 73 | `scheduling` | Prozesse und Scheduling | N | 9–13 | Prozesse mit Ankunfts- und Rechenzeit; FCFS, kürzester zuerst, Round Robin als Zeitstrahl; Warte- und Antwortzeiten vergleichen. | Zeitstrahl; Strategien; Kennzahlen | `betriebssystem` | BY Inf12 5; RP LF2; SH BK2; ST 9.2.2 (4) |
| 74 | `synchronisation` | Nebenläufigkeit und Synchronisation | N | 12–13 | Zwei Threads auf gemeinsamem Konto: verlorene Aktualisierung; Sperre bzw. Monitor; Semaphor; Verklemmung am Betriebsmittelgraph. | Wettlauf; Monitor; Semaphor; Verklemmung | `betriebssystem` | BY Inf12 5; SH BK2, AD2 (2) |
| 75 | `https-hybrid` | Hybride Verschlüsselung und HTTPS | N | 10–13 | Sitzungsschlüssel symmetrisch, Austausch asymmetrisch; Ablauf einer gesicherten Verbindung vereinfacht; Transport- gegen Ende-zu-Ende-Verschlüsselung. | Hybrides Prinzip; gesicherte Verbindung; Ende-zu-Ende | `hybrid-tls` | BW BF8, LF8; HH S2.2; HE T5; MV Q5.2; SL H6; SH N2; SN GK3 (7) |
| 76 | `blockchiffre` | Moderne Blockchiffren (vereinfacht) | N | 12–13 | Vereinfachte Blockchiffre mit Runden aus Ersetzen, Vertauschen und XOR mit dem Rundenschlüssel; Lawineneffekt. Kein Nachbau eines echten Standards, als Lernmodell gekennzeichnet. | Runden; Lawineneffekt; Betriebsart | `blockchiffren` | BW 8.4; NI 12–13 LF2.1; SN LK8 (3) |
| 77 | `lineare-regression` | Lernen als Kurvenanpassung: lineare Regression | N | 10–13 | Gerade durch Punkte, Fehlerquadrate sichtbar, Gradientenabstieg Schritt für Schritt; Vorhersage und Grenzen. | Fehler sehen; Gradientenabstieg; Vorhersage | `regression` | SN GK8, LK10 (1) |
| 78 | `wissensbasis` | Wissensbasis und Schlussfolgern | N | 10–13 | Fakten und Regeln (Stammbaum, Tierbestimmung), Anfragen, Vorwärts- und Rückwärtsverkettung schrittweise; Bezug zur logischen Programmierung. | Fakten und Regeln; Anfrage; Schlussfolgern | `wissensbasen`, `paradigmen` | BY Inf13 4; HE Q4.2; MV 10.1; RP LF7 (4) |
| 79 | `quantenbit` | Quantenbits (Einführung) | N | 11–13 | Ein und zwei Qubits als Wahrscheinlichkeitsbild, einfache Gatter, Messung; Grenzen der Veranschaulichung. Fachlich als Entwurf, vor dem Bau mit Physik abstimmen. | Ein Qubit; Gatter; Messung | `quanteninformatik` | SN LK12 (1) |
| 80 | `3d-modellierung` | 3D-Modellierung aus Grundkörpern | N | 7–10 | Quader, Zylinder, Kugel verschieben, skalieren, vereinigen und abziehen; Polygonnetz; Schichten für den 3D-Druck. | Grundkörper; Verknüpfen; Netz und Schichten | `modellierung-3d` | HH W4, W5; SN 10.W, LK12 (2) |
| 81 | `digitaler-fussabdruck` | Energie und CO₂ digitaler Systeme | N | 7–13 | Abschätzen mit sichtbaren Annahmen: Streaming, Rechenzentrum, Gerätenutzung gegen Herstellung. Werte nur mit Quelle; Entwurf, bis Quellen festgelegt sind. | Nutzung; Herstellung; eigene Annahmen | `nachhaltigkeit` | HE T1.3; RP IMG.1; SL 7.2.4; SH I1; SN GK1 (5) |
| 82 | `rechenmaschinen` | Rechenmaschinen der Geschichte | N | 5–10 | Abakus, Napiers Rechenstäbchen, Staffelwalze und ein Relais-Addierer bedienen; Zeitleiste der Rechentechnik. | Abakus; mechanisch; Relais; Zeitleiste | `geschichte` | BE/BB 3.6; HE T1.1; SN 7.W (4) |
| 83 | `steganografie` | Steganografie: versteckte Botschaften | N | 7–10 | Nachricht im niederwertigsten Bit eines Pixelbilds verstecken und wieder auslesen; Unterschied zu Verschlüsselung. | Verstecken; Auslesen; Vergleich mit Verschlüsselung | `steganografie` | HB 2.2; HH W2 (2) |
| 84 | `systemdynamik` | Systemdynamik: Bestände, Flüsse und Rückkopplung | N | 9–13 | Bestände und Flüsse als Diagramm bauen (Wasserbecken, Population, Abkühlen), Rückkopplung, Zeitschritt und Euler-Verfahren sichtbar (kleiner Schritt gegen großen); lineares, beschränktes und logistisches Wachstum; Parameter ändern und Kurve vergleichen. Verwandt mit den Mathe-Simulationen zu Wachstum. | Bestand und Fluss; Zeitschritt; Wachstumsarten; Parameter vergleichen | `systemdynamik` | BW 9.P2; HH S3.4; SH D3 (3) |
| 85 | `zellulaere-automaten` | Zelluläre Automaten | N | 9–13 | Zellen auf einem Gitter, Nachbarschaft und Regel; Lebensspiel mit Anfangsmustern (Gleiter, Blinker), eindimensionale Regeln (Regel 90, 30, 110) mit Regelnummer; Einzelschritt und Abspielen. | Lebensspiel; Regel einstellen; Muster zeichnen | `zellulaere-automaten` | HH S3.4 (1) |

## Vorhandenes zuordnen

Diese Simulationen und Kurs-Lektionen gibt es schon. Sie passen als Ergänzung zu Informatik-Lernbereichen (nur genannt, im Einzelnen noch nicht geprüft). Ob ein Informatik-Länderlehrplan auf Simulationen anderer Fächer und auf Kurs-Lektionen verweisen darf, ist eine offene Frage (siehe unten).

| Vorhanden | passt zu | Länder-Lernbereiche |
|---|---|---|
| Mathe `stellenwerte` | Einstieg vor `binaerzahlen` (Bündeln im Zehnersystem) | NW IF1.1, TH 2.1.3; BW 8.M1 |
| Mathe `primfaktoren` | Primzahlen und ggT für `rsa` | SL H6, H7; SN LK8; BW 8.M1, 10.M1 |
| Mathe `zaehlprinzip` | Schlüsselraum, Brute Force (`passwoerter`, `caesar`) | BY Inf13 3; SL 8.1.3 |
| Mathe `termbaum` | Baum als Struktur (`binaerbaum`, `grammatiken`) | BY Inf12 3; SN LK6 |
| Mathe `diagramme`, `boxplot` | Datenvisualisierung | SN GK5, LK9; SH D3 |
| Mathe `wachstumsmodelle`, `exponentielles-wachstum` | Hintergrund und Vergleich zu `systemdynamik` | BW 9.P2; HH S3.4; SH D3 |
| Mathe `uebergangsmatrizen` | Markov-Kette als Hintergrund zu `sprachmodell` | SL 10.3.1 (Vertiefung) |
| Physik `reihe-parallel` | Einstieg in `logikgatter` (UND als Reihe, ODER parallel) | RP ISN.2; ST 9.2.2; BW 9.P1 |
| Physik `diode-transistor` | Transistor als Schalter | BY Inf12 4; BW 9.P1 |
| Physik `farben` | additive Farbmischung für RGB | HH W7; MV 5.2 |
| KI-Kurs: Hallo Bit, KI im Alltag | KI-Begriff, Diskussion | HB 4.1; NW IF5.1; SL 8.4.1 |
| KI-Kurs: Frag die Nachbarn | k-nächste Nachbarn (Klasse 5–7) | BY Inf11 4 |
| KI-Kurs: Der Fragen-Baum | Entscheidungsbaum (Klasse 5–7) | NW IF3.2; HB 3.3 |
| KI-Kurs: Ein Neuron, Das Neuron lernt, Bergab lernen | Neuron, Lernregel, Gradientenabstieg | NW IF3.3; RP AL.2, ISN.3 |
| KI-Kurs: Üben und Prüfen, Ist das fair? | Training und Test, Bias | SL 8.4.1, 9.2.1; HH M5 |
| KI-Kurs: Bilder sind Zahlen | Pixel als Zahlen | TH 2.1.3; MV 5.2 |
| KI-Kurs: Das nächste Wort, Stimmt das? | Sprachmodell, Halluzination | SL 10.3.1, 7.1.4; RP AL.2 |
| KI-Kurs: Meine Daten | Datenschutz | NW IF5.2; HB 4.2 |

Mathematik bekommt umgekehrt zwei Lücken geschlossen: SL Klasse 8, Nr. 6 (Zahlensysteme, Informatik-Zweig) mit `binaerzahlen` und `binaer-rechnen`, Nr. 7 (Aussagenlogik) mit `aussagenlogik` (siehe `docs/LEHRPLAN-LUECKEN.md`).

**Beim Freischalten der Informatik in den Mathematik-Lehrplänen eintragen** (vorher nicht, weil öffentliche Seiten nicht auf versteckte Simulationen verweisen dürfen; Entscheidung von Louis, 24.12.2026):

- Saarland, Klasse 8, Nr. 7 (Aussagenlogik): `aussagenlogik`
- Sachsen, Klasse 5, W2 (Mathematische Puzzles und Spiele): `spielbaum`. Dabei prüfen, ob der Einstieg (NIM spielen) für Klasse 5 verständlich ist und die Klassenangabe 7–11 nach unten erweitert werden kann.

## Vorschlag: gemeinsamer Informatik-Kern

Wie bei Chemie entsteht **vor** der ersten Simulation ein Kern unter `src/sim-core/info/` (Simulationen dürfen nur aus `src/sim-core` importieren). **Noch nicht anlegen**; erst nach Freigabe dieses Plans, mit eigenem Auftrag.

| Baustein | Inhalt | gebraucht von (Nr.) |
|---|---|---|
| Schritt-Player | Algorithmus liefert eine Folge von Zuständen; vor, zurück, abspielen, Tempo; Zähler (Vergleiche, Vertauschungen, Zuweisungen); hervorgehobene Pseudocode-Zeile; Text für Bildschirmleser je Schritt | fast alle |
| Lehrsprache | Lexer, Parser, Syntaxbaum und Interpreter einer kleinen Sprache (deutsche und englische Schlüsselwörter), Schrittgrenze, verständliche Fehlermeldungen; Ausgabe desselben Syntaxbaums als Blöcke, Pseudocode, Struktogramm und Programmablaufplan | 2, 3, 27, 55, Turtle in 18 |
| Block-Editor | Blöcke ziehen und schachteln auf dem Canvas, Tastaturbedienung | 2, 27, 55 |
| Feld- und Balkenansicht | Balken, Karten oder Zellen mit Index, Zeiger-Pfeile, Markierungen für „vergleichen“, „tauschen“, „fertig“ | 6, 7, 19, 21, 22 |
| Graph-Baustein | Datenmodell und Zeichner: Knoten ziehen, Kanten gerichtet und gewichtet, Schleifen, automatische Anordnung, Adjazenzmatrix und -liste | 12, 24, 25, 26, 54, 57 |
| Automaten-Editor | auf dem Graph-Baustein: Start-, End- und Fehlerzustand, Mehrfachbeschriftung, Übergangstabelle, Wort-Durchlauf, NEA, Keller | 8, 31, 32, 34 |
| Baum-Zeichner | Binärbaum, allgemeiner Baum, Aufruf-, Spiel-, Entscheidungs-, Ableitungs- und Huffman-Baum, Ordnerbaum | 15, 18, 23, 33, 46, 49, 72 |
| Schaltungs-Editor | Gatter (Symbole nach IEC, umschaltbar), Leitungen, Schalter, Lampen; kombinatorisch und getaktet mit Rückkopplung; Wahrheitstafel-Generator | 5, 37, 38, 39 |
| Bits und Zahlen | Formatierung (4er-Gruppen, Basis-Index, Präfix), Umrechnen mit Rechenweg, Zweierkomplement, Bit-Lampen | 1, 40, 41, 42, 44, 61 |
| Relationen | kleine Relationen-Engine (Selektion, Projektion, Verbund, Gruppierung), SQL-Teilmengen-Parser, Tabellenzeichner mit Zeilenmarkierung | 13, 29, 30, 52 |
| Krypto-Werkzeuge | Alphabet und Textnormalisierung (Umlaute, ß), Häufigkeitszählung mit Referenztabellen und Quelle, modulare Arithmetik mit BigInt (Potenz, erweiterter Euklid) | 9, 10, 58–64, 75, 76 |
| Netz-Baustein | Geräte-Zeichnungen (Rechner, Router, Switch, Server), Pakete entlang Kanten, Routingtabellen, Adressen | 11, 12, 56, 57 |
| ML-Baustein | erfundene Datensätze, Perzeptron, kleines neuronales Netz mit Rückwärtsrechnung, kNN, k-Means, Entscheidungsbaum, Regression, Entscheidungsgrenze als Rasterbild; vorher prüfen, was aus `src/kurse/ki-abenteuer/models/` übernommen werden kann | 15, 16, 17, 68–71, 77 |
| Speicher und Band | Speicherzellen mit Adressen (Registermaschine), Turingband mit Kopf | 14, 35 |

## Reihenfolge und Verteilung

- Zuerst Freigabe von Plan und Maßstäben, dann der Kern (Auftrag nach Vorbild `docs/agenten/AUFTRAG-CHEMIE-KERN.md`), dann Welle 1 in der Reihenfolge der Nummern.
- Lehrsprache und Schritt-Player sind die größten Kernbausteine; Nr. 2 und 3 sollten von derselben Sitzung gebaut werden, die sie anlegt.
- Verteilung auf Sitzungen legt die Leitung fest (Zweige `informatik/<buchstabe>-<id>`, ein Pull Request je Simulation, Steckbrief als erster Commit, wie in Chemie).
- Fach `informatik` und die Bereiche in `src/curriculum/informatik.ts` werden erst angelegt, wenn der Plan freigegeben ist; die Länderdateien werden dann nach `src/curriculum/lehrplaene/` übernommen und nach jedem Bau ergänzt, danach `npm run lehrplan:luecken`.

## Entscheidungen der Projektleitung (20.12.2026)

1. **Verweise über Fachgrenzen:** erlaubt. Informatik-Lernbereiche dürfen auf Mathe- und Physik-Simulationen und auf Lektionen des KI-Kurses verweisen.
2. **Lehrsprache:** Python-nah mit englischen Begriffen (`if`, `while`, `for i in range(n)`, `def`, `print`), Index ab 0. Einzelheiten in `QUALITAET-INFORMATIK.md` Abschnitt 2.2.
3. **Gattersymbole:** deutsche Norm (IEC-Rechtecke) als Standard, amerikanische Formen umschaltbar.
4. **Byte-Einheiten:** kB = 1000 B und KiB = 1024 B getrennt, mit Hinweis auf die Schreibweise mancher Schulbücher.
5. **Welle 6:** wird gebaut, zuletzt und mit fachlicher Zweitprüfung (Quantenbits, CO₂-Werte).
6. **Zuschnitt wie bei Chemie:** Eine Simulation darf in sich ruhig komplex und reichhaltig sein (viele Ansichten, Vertiefungen, Aufgaben). Verschiedene Themen kommen aber in getrennte Simulationen, nicht als Ansichten in eine. Maßstab ist ein Thema, das im Unterricht eine eigene Stunde oder Einheit bekommt.

Noch offen: nur noch die Rheinland-Pfalz-Entwürfe für Stufe 5 und 6. Niedersachsen Sek. I, NRW (Wahlpflicht und Oberstufe) und Thüringen 7/8 und 9 sind geliefert und im Anhang zugeordnet. Die Pläne von HB, TH und RP (Oberstufe), TH (7–9) und SH sind Archivfassungen. Kern und Welle 1 hängen von den offenen Quellen nicht ab. Mindestmaße (Frage 6), Anwendungszeilen (8) und Saarland-Mathe-Lücken (9) entscheidet die Leitung beim Bau.

## Anhang: Zuordnung je Land

Grundlage für die spätere Eintragung in `src/curriculum/lehrplaene/<land>-gymnasium-informatik.ts`. Entwurf, beim Bau jeder Simulation am Protokoll prüfen.

### BY – Bayern

| Code | Simulationen |
|---|---|
| NT6 2.1 | `pixelgrafik`, `vektorgrafik`, `objekte-klassen` |
| NT6 2.2 | *Methode* (keine Simulation) |
| NT6 2.3 | `dateisystem` |
| NT7 2.1 | `html-css`, `internet-weg`, `suchmaschine` |
| NT7 2.2 | `datenspuren`, `phishing` |
| NT7 2.3 | `roboter-programmieren`, `struktogramm` |
| NT7 2.4 | *Methode* (keine Simulation) |
| Inf9 1 | `tabellenkalkulation` |
| Inf9 2 | `datenbank-tabellen`, `er-modell`, `sql-abfragen` |
| Inf9 3 | `objekte-klassen`, `pseudocode-werkstatt` |
| Inf9 4 | `datenspuren` |
| Inf10 1 | `er-modell`, `normalisierung`, `sql-abfragen`, `datenspuren` |
| Inf10 2 | `listen`, `objekte-klassen` |
| Inf10 3 | *Methode* (keine Simulation) |
| Inf11 1 | `graphen`, `dijkstra` |
| Inf11 1s | `pseudocode-werkstatt`, `listen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `huffman`, `dijkstra` |
| Inf11 2 | `pruefziffern`, `pixelgrafik`, `binaerzahlen`, `caesar`, `vigenere`, `haeufigkeitsanalyse`, `asymmetrische-verschluesselung`, `hashwert-signatur` |
| Inf11 3 | `internet-weg`, `netzwerk-adressen`, `schichtenmodell`, `routing` |
| Inf11 4 | `entscheidungsbaum`, `naechste-nachbarn`, `klassifikation`, `kuenstliches-neuron`, `neuronales-netz` |
| Inf11 5 | *Methode* (keine Simulation) |
| Inf12 1 | `rekursion`, `graphen` |
| Inf12 2 | `listen` |
| Inf12 3 | `binaerbaum`, `suchen` |
| Inf12 4 | `computer-aufbau`, `von-neumann-rechner`, `binaer-rechnen`, `aussagenlogik`, `logikgatter` |
| Inf12 5 | `scheduling`, `synchronisation` |
| Inf12 6 | `phishing`, `passwoerter` |
| Inf12 7 | *Methode* (keine Simulation) |
| Inf13 1 | `endliche-automaten`, `grammatiken`, `nea-dea`, `turingmaschine` |
| Inf13 2 | `von-neumann-rechner` |
| Inf13 3 | `laufzeit`, `passwoerter`, `halteproblem`, `turingmaschine`, `handlungsreisender`, `merge-sort`, `quicksort` |
| Inf13 4 | `neuronales-netz`, `k-means`, `wissensbasis` |
| Inf13 5 | `mikrocontroller` |

### BE – Berlin

| Code | Simulationen |
|---|---|
| 3.1 | `tabellenkalkulation` |
| 3.2 | `computer-aufbau`, `dateisystem`, `internet-weg`, `mikrocontroller` |
| 3.3 | `suchmaschine`, `datenspuren`, `phishing`, `passwoerter` |
| 3.4 | `binaerzahlen`, `binaer-rechnen`, `zeichencodierung`, `pruefziffern` |
| 3.5 | `roboter-programmieren`, `struktogramm`, `pseudocode-werkstatt`, `objekte-klassen` |
| 3.6 | `rechenmaschinen` |
| 3.7 | `datenbank-tabellen`, `er-modell`, `sql-abfragen` |
| 3.8 | *Methode* (keine Simulation) |
| 3.9 | `mikrocontroller` |
| 3.10 | `pixelgrafik`, `vektorgrafik`, `rekursion` |
| in-Z1 | `von-neumann-rechner`, `internet-weg`, `schichtenmodell`, `sql-abfragen`, `datenspuren` |
| in-Z2 | `objekte-klassen`, `struktogramm`, `pseudocode-werkstatt` |
| in-1 | `er-modell`, `sql-abfragen`, `normalisierung`, `objekte-klassen`, `grammatiken` |
| in-2 | `objekte-klassen`, `sql-abfragen` |
| in-3.1 | `von-neumann-rechner`, `schichtenmodell`, `internet-weg` |
| in-3.2 | `endliche-automaten`, `grammatiken`, `turingmaschine`, `von-neumann-rechner` |
| in-3.3 | `caesar`, `asymmetrische-verschluesselung`, `pixelgrafik`, `routing`, `neuronales-netz`, `logikgatter` |
| in-4 | *Methode* (keine Simulation) |

### BB – Brandenburg

Wie Berlin (gemeinsamer Rahmenlehrplan); Unterschied nur bei 3.7 Datenbanken (in Brandenburg Wahlthema).

### BW – Baden-Württemberg

Aufbaukurs Informatik 7, Informatik-Mathematik-Physik (IMP) 8–10, Brückenkurs und Kursstufe (Schulversuch Informatik: Basis- und Leistungsfach). Die Zeilen mit M und P im Code sind IMP-Mathematik und IMP-Physik; Teilbarkeit und Primfaktoren (8.M1) decken auch die Mathe-Simulationen `stellenwerte` und `primfaktoren` ab (siehe „Vorhandenes zuordnen“).

| Code | Simulationen |
|---|---|
| 7.1 | `binaerzahlen`, `zeichencodierung`, `datenmengen`, `pixelgrafik`, `pruefziffern` |
| 7.2 | `roboter-programmieren`, `struktogramm` |
| 7.3 | `internet-weg`, `dateisystem` |
| 7.4 | `phishing`, `caesar`, `haeufigkeitsanalyse`, `datenspuren` |
| 8.1 | `paritaet-hamming`, `pruefziffern`, `graphen`, `dateisystem` |
| 8.2 | `pseudocode-werkstatt`, `roboter-programmieren`, `listen` |
| 8.3 | `netzwerk-adressen`, `internet-weg`, `schichtenmodell`, `html-css` |
| 8.4 | `vigenere`, `transposition`, `one-time-pad`, `blockchiffre`, `datenspuren` |
| 8.M1 | `binaerzahlen`, `binaer-rechnen` |
| 8.M2 | `graphen`, `handlungsreisender`, `aussagenlogik` |
| 9.1 | `abtasten`, `lauflaengencodierung`, `huffman`, `dijkstra`, `handlungsreisender` |
| 9.2 | `pseudocode-werkstatt`, `listen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort` |
| 9.3 | `phishing` |
| 9.M1 | `pruefziffern` |
| 9.M2 | `aussagenlogik` |
| 9.P1 | `logikgatter`, `mikrocontroller` |
| 9.P2 | `tabellenkalkulation`, `systemdynamik` |
| B9.1 | `binaerzahlen`, `lauflaengencodierung` |
| B9.2 | `pseudocode-werkstatt`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort` |
| 10.1 | `pixelgrafik`, `pseudocode-werkstatt` |
| 10.2 | `logikgatter`, `addierer`, `flipflop`, `netzwerk-adressen`, `routing` |
| 10.3 | `asymmetrische-verschluesselung`, `hashwert-signatur` |
| 10.M1 | `rsa`, `caesar` |
| 10.M2 | `aussagenlogik` |
| B10.1 | `netzwerk-adressen`, `internet-weg`, `routing` |
| B10.2 | `vigenere`, `transposition`, `one-time-pad`, `asymmetrische-verschluesselung`, `datenspuren` |
| BF1 | `binaer-rechnen`, `huffman` |
| BF2 | `listen`, `binaerbaum`, `stapel-schlange`, `graphen` |
| BF3 | `datenbank-tabellen`, `er-modell`, `normalisierung`, `sql-abfragen` |
| BF4 | `pseudocode-werkstatt`, `objekte-klassen`, `struktogramm` |
| BF5 | `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, `laufzeit`, `graphen`, `dijkstra` |
| BF6 | `rekursion`, `merge-sort`, `quicksort` |
| BF7 | `von-neumann-rechner` |
| BF8 | `asymmetrische-verschluesselung`, `hashwert-signatur`, `https-hybrid`, `datenspuren` |
| BF9 | `endliche-automaten`, `automat-mit-ausgabe` |
| BF10 | *Methode* (keine Simulation) |
| LF1 | `binaer-rechnen`, `huffman`, `hashwert-signatur`, `zeichencodierung` |
| LF2 | `listen`, `binaerbaum`, `stapel-schlange`, `graphen` |
| LF3 | `datenbank-tabellen`, `er-modell`, `normalisierung`, `sql-abfragen` |
| LF4 | `pseudocode-werkstatt`, `objekte-klassen`, `struktogramm` |
| LF5 | `binaerbaum`, `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, `laufzeit`, `graphen`, `dijkstra`, `handlungsreisender` |
| LF6 | `rekursion` |
| LF7 | `logikgatter`, `addierer`, `flipflop`, `aussagenlogik`, `von-neumann-rechner`, `routing`, `schichtenmodell` |
| LF8 | `asymmetrische-verschluesselung`, `hashwert-signatur`, `https-hybrid`, `datenspuren`, `phishing` |
| LF9 | `grammatiken`, `endliche-automaten`, `kellerautomat` |
| LF10 | *Methode* (keine Simulation) |

### HB – Bremen (Entwurf)

| Code | Simulationen |
|---|---|
| 1.1 | `computer-aufbau` |
| 1.2 | `computer-aufbau`, `netzwerk-adressen` |
| 1.3 | `internet-weg` |
| 2.1 | `abtasten`, `lauflaengencodierung`, `huffman` |
| 2.2 | `binaerzahlen`, `zeichencodierung`, `pruefziffern`, `paritaet-hamming`, `pixelgrafik`, `caesar`, `vigenere`, `steganografie` |
| 2.3 | *ohne Simulation:* Geschichte der Mensch-Maschine-Interaktion, kaum simulierbar; teilweise `rechenmaschinen` |
| 3.1 | `roboter-programmieren`, `mikrocontroller`, `klassifikation` |
| 3.2 | `roboter-programmieren`, `struktogramm` |
| 3.3 | `roboter-programmieren`, `mikrocontroller`, `entscheidungsbaum`, `klassifikation` |
| 4.1 | *ohne Simulation:* KI im Alltag, Diskussion; passt zum KI-Kurs (Lektion „KI im Alltag“) |
| 4.2 | `datenspuren`, `suchmaschine`, `datenbank-tabellen` |
| 4.3 | *ohne Simulation:* Diskussion (Digitalisierung, Arbeitswelt, Verwaltung) |
| Q1 | `datenspuren`, `phishing`, `caesar`, `asymmetrische-verschluesselung`, `hashwert-signatur`, `passwoerter` |
| Q2 | `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen`, `rekursion`, `laufzeit`, `listen`, `stapel-schlange`, `struktogramm` |
| Q3 | `pseudocode-werkstatt` |
| Q4 | `objekte-klassen` |
| Q5 | `sql-abfragen`, `er-modell`, `normalisierung`, `datenbank-tabellen`, `dateisystem` |
| Q6 | `grammatiken`, `endliche-automaten`, `halteproblem` |
| Q7 | `binaerzahlen`, `binaer-rechnen`, `logikgatter`, `addierer`, `flipflop`, `von-neumann-rechner`, `schichtenmodell`, `netzwerk-adressen` |
| Q8 | `handlungsreisender`, `rekursion`, `listen`, `stapel-schlange`, `binaerbaum`, `graphen` |

### HH – Hamburg

| Code | Simulationen |
|---|---|
| M1 | `roboter-programmieren`, `aussagenlogik` |
| M2 | `internet-weg`, `netzwerk-adressen`, `routing`, `schichtenmodell` |
| M3 | `struktogramm`, `pseudocode-werkstatt`, `listen` |
| M4 | `datenspuren`, `datenbank-tabellen`, `sql-abfragen` |
| M5 | `kuenstliches-neuron`, `neuronales-netz`, `klassifikation`, `k-means` |
| MVS | `sql-abfragen`, `er-modell`, `normalisierung`, `datenspuren` |
| W1 | `mikrocontroller` |
| W2 | `pruefziffern`, `zeichencodierung`, `binaerzahlen`, `steganografie`, `caesar`, `vigenere`, `haeufigkeitsanalyse` |
| W3 | `html-css` |
| W4 | `3d-modellierung`, `vektorgrafik` |
| W5 | `3d-modellierung` |
| W6 | `mikrocontroller` |
| W7 | `pixelgrafik`, `vektorgrafik`, `lauflaengencodierung` |
| W8 | `endliche-automaten`, `automat-mit-ausgabe` |
| I1 | *Methode* (keine Simulation) |
| S1 | `objekte-klassen`, `rekursion`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen` |
| S2.1 | `schichtenmodell`, `internet-weg`, `netzwerk-adressen`, `routing`, `phishing` |
| S2.2 | `caesar`, `haeufigkeitsanalyse`, `vigenere`, `asymmetrische-verschluesselung`, `rsa`, `diffie-hellman`, `hashwert-signatur`, `https-hybrid` |
| S3.1 | `graphen`, `dijkstra`, `rekursion`, `laufzeit`, `binaerbaum`, `listen` |
| S3.2 | `endliche-automaten`, `grammatiken` |
| S3.3 | `neuronales-netz`, `kuenstliches-neuron`, `klassifikation` |
| S3.4 | `systemdynamik`, `zellulaere-automaten` |

### HE – Hessen

| Code | Simulationen |
|---|---|
| T1.1 | `computer-aufbau`, `von-neumann-rechner`, `rechenmaschinen` |
| T1.2 | `binaerzahlen`, `zeichencodierung`, `abtasten` |
| T1.3 | `digitaler-fussabdruck` |
| T2.1 | `internet-weg`, `schichtenmodell`, `netzwerk-adressen` |
| T2.2 | `html-css`, `dateisystem` |
| T2.3 | `datenspuren` |
| T3.1 | `roboter-programmieren`, `pseudocode-werkstatt` |
| T3.2 | `struktogramm`, `pseudocode-werkstatt` |
| T3.3 | `pseudocode-werkstatt` |
| T4 | `datenbank-tabellen`, `er-modell`, `normalisierung`, `sql-abfragen` |
| T5 | `caesar`, `asymmetrische-verschluesselung`, `hashwert-signatur`, `https-hybrid` |
| E.1 | `internet-weg`, `netzwerk-adressen`, `schichtenmodell` |
| E.2 | `html-css`, `dateisystem` |
| E.3 | `pseudocode-werkstatt`, `struktogramm` |
| E.4 | *Methode* (keine Simulation) |
| E.5 | `caesar`, `transposition`, `haeufigkeitsanalyse`, `diffie-hellman`, `rsa`, `hashwert-signatur` |
| Q1.1 | `objekte-klassen` |
| Q1.2 | `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, `laufzeit` |
| Q1.3 | `rekursion` |
| Q1.4 | `listen`, `stapel-schlange`, `binaerbaum` |
| Q1.5 | `graphen` |
| Q2.1 | `er-modell`, `normalisierung`, `datenbank-tabellen` |
| Q2.2 | `sql-abfragen` |
| Q2.3 | *Methode* (keine Simulation) |
| Q2.4 | `datenspuren`, `phishing` |
| Q2.5 | `sql-abfragen` |
| Q3.1 | `grammatiken` |
| Q3.2 | `endliche-automaten`, `automat-mit-ausgabe`, `nea-dea`, `grammatiken` |
| Q3.3 | `kellerautomat`, `halteproblem` |
| Q3.4 | `turingmaschine`, `halteproblem` |
| Q3.5 | `von-neumann-rechner`, `laufzeit` |
| Q4.1 | `binaerzahlen`, `binaer-rechnen`, `logikgatter`, `aussagenlogik`, `addierer`, `flipflop` |
| Q4.2 | `wissensbasis` |

### MV – Mecklenburg-Vorpommern

| Code | Simulationen |
|---|---|
| 5.1 | `roboter-programmieren` |
| 5.2 | `pixelgrafik`, `vektorgrafik` |
| 5.3 | *ohne Simulation:* Anwendungskompetenz (Präsentation), sollte als Methode markiert werden |
| 6.1 | `roboter-programmieren`, `aussagenlogik` |
| 6.2 | `internet-weg`, `schichtenmodell`, `datenspuren` |
| 6.3 | *ohne Simulation:* Anwendungskompetenz (Textverarbeitung), sollte als Methode markiert werden |
| 7.1 | `roboter-programmieren`, `lauflaengencodierung` |
| 7.2 | `caesar`, `passwoerter` |
| 7.3 | `tabellenkalkulation` |
| 8.1 | `mikrocontroller`, `abtasten` |
| 8.2 | `tabellenkalkulation`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort` |
| 8.3 | `suchmaschine` |
| 9.1 | `mikrocontroller`, `listen`, `computer-aufbau` |
| 9.2 | *ohne Simulation:* Anwendungskompetenz (Publikationen), sollte als Methode markiert werden |
| 9.3 | `internet-weg`, `netzwerk-adressen`, `routing`, `asymmetrische-verschluesselung`, `zeichencodierung`, `paritaet-hamming`, `datenmengen` |
| 10.1 | `grammatiken`, `wissensbasis` |
| 10.2 | `struktogramm`, `pseudocode-werkstatt` |
| 10.3 | `von-neumann-rechner`, `aussagenlogik`, `logikgatter`, `binaer-rechnen`, `binaerzahlen` |
| Q1.1 | `sql-abfragen` |
| Q1.2 | `er-modell`, `normalisierung` |
| Q2.1 | `listen`, `struktogramm`, `pseudocode-werkstatt` |
| Q2.2 | `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort`, `laufzeit`, `rekursion` |
| Q3.1 | `objekte-klassen` |
| Q3.2 | `objekte-klassen` |
| Q3.3 | `objekte-klassen`, `listen` |
| Q4 | `von-neumann-rechner`, `addierer`, `flipflop` |
| Q5.1 | `schichtenmodell`, `netzwerk-adressen`, `routing` |
| Q5.2 | `asymmetrische-verschluesselung`, `hashwert-signatur`, `one-time-pad`, `https-hybrid` |
| Q6.1 | `endliche-automaten`, `automat-mit-ausgabe`, `kellerautomat`, `turingmaschine`, `halteproblem` |
| Q6.2 | `grammatiken` |
| Q7 | *Methode* (keine Simulation) |

### NI – Niedersachsen

| Code | Simulationen |
|---|---|
| S1.1 | `internet-weg`, `netzwerk-adressen`, `schichtenmodell` |
| S1.2 | `zeichencodierung`, `binaerzahlen`, `schichtenmodell`, `internet-weg` |
| S1.3 | `passwoerter`, `caesar`, `transposition`, `vigenere`, `haeufigkeitsanalyse`, `asymmetrische-verschluesselung`, `hashwert-signatur`, `datenspuren` |
| S1.4 | `datenbank-tabellen`, `tabellenkalkulation`, `sql-abfragen`, `datenspuren` |
| S2.1 | `computer-aufbau`, `von-neumann-rechner` |
| S2.2 | `dateisystem`, `lauflaengencodierung`, `pixelgrafik`, `vektorgrafik`, `datenmengen` |
| S2.3 | *Methode* (keine Simulation) |
| S3.1 | `pseudocode-werkstatt`, `struktogramm` |
| S3.2 | `pseudocode-werkstatt`, `struktogramm`, `roboter-programmieren`, `objekte-klassen`, `laufzeit` |
| S4.1 | `automat-mit-ausgabe`, `roboter-programmieren` |
| S4.2 | `endliche-automaten`, `automat-mit-ausgabe` |
| S4.3 | `roboter-programmieren`, `mikrocontroller`, `logikgatter` |
| 11 LF1.1 | `struktogramm`, `pseudocode-werkstatt`, `roboter-programmieren` |
| 11 LF1.2 | `pseudocode-werkstatt` |
| 11 LF2.1 | `transposition`, `caesar`, `haeufigkeitsanalyse` |
| 11 LF2.2 | `datenspuren` |
| 11 LF2.3 | `binaerzahlen`, `zeichencodierung`, `pixelgrafik`, `internet-weg`, `netzwerk-adressen` |
| 12–13 LF1.1 | `pseudocode-werkstatt`, `laufzeit`, `rekursion`, `merge-sort`, `quicksort` |
| 12–13 LF1.2 | `objekte-klassen` |
| 12–13 LF1.3 | `listen`, `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `stapel-schlange`, `binaerbaum` |
| 12–13 LF2.1 | `vigenere`, `asymmetrische-verschluesselung`, `hashwert-signatur`, `blockchiffre` |
| 12–13 LF2.2 | `datenspuren` |
| 12–13 LF2.3 | `lauflaengencodierung`, `huffman`, `schichtenmodell`, `paritaet-hamming` |
| 12–13 LF2.4 | `datenbank-tabellen`, `sql-abfragen`, `normalisierung`, `er-modell` |
| 12–13 LF3.1 | `endliche-automaten`, `automat-mit-ausgabe`, `kellerautomat` |
| 12–13 LF3.2 | `grammatiken` |
| 12–13 PROJ | *Methode* (keine Simulation) |

### NW – Nordrhein-Westfalen

| Code | Simulationen |
|---|---|
| IF1.1 | `binaerzahlen`, `datenmengen` |
| IF1.2 | `transposition`, `caesar` |
| IF2.1 | `roboter-programmieren`, `struktogramm` |
| IF2.2 | `roboter-programmieren` |
| IF3.1 | `endliche-automaten` |
| IF3.2 | `entscheidungsbaum` |
| IF3.3 | `kuenstliches-neuron`, `neuronales-netz` |
| IF4.1 | `computer-aufbau`, `dateisystem` |
| IF4.2 | *Methode* (keine Simulation) |
| IF5.1 | *ohne Simulation:* Diskussion (Informatiksysteme in Lebens- und Arbeitswelt); passt zum KI-Kurs |
| IF5.2 | `datenspuren`, `passwoerter` |
| WP1 | `pixelgrafik`, `vektorgrafik`, `caesar`, `haeufigkeitsanalyse`, `pseudocode-werkstatt` |
| WP2 | `pseudocode-werkstatt`, `struktogramm`, `roboter-programmieren` |
| WP3 | `endliche-automaten`, `automat-mit-ausgabe`, `html-css` |
| WP4 | `entscheidungsbaum`, `klassifikation`, `k-means`, `kuenstliches-neuron`, `neuronales-netz` |
| WP5 | `logikgatter`, `addierer`, `dateisystem`, `computer-aufbau` |
| WP6 | `passwoerter`, `datenspuren`, `phishing` |
| EF1 | `objekte-klassen` |
| EF2 | `pseudocode-werkstatt`, `struktogramm`, `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort` |
| EF3 | `klassifikation`, `k-means`, `entscheidungsbaum`, `sprachmodell` |
| EF4 | `sprachmodell`, `datenspuren`, `passwoerter`, `phishing` |
| Q1 | `objekte-klassen`, `listen`, `stapel-schlange`, `binaerbaum`, `graphen`, `asymmetrische-verschluesselung`, `diffie-hellman`, `rsa`, `er-modell`, `normalisierung`, `datenbank-tabellen` |
| Q2 | `rekursion`, `merge-sort`, `quicksort`, `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `laufzeit`, `listen`, `binaerbaum` |
| Q3 | `endliche-automaten`, `nea-dea`, `grammatiken`, `kellerautomat`, `sql-abfragen`, `schichtenmodell` |
| Q4 | `klassifikation`, `k-means`, `neuronales-netz`, `kuenstliches-neuron`, `entscheidungsbaum`, `sprachmodell` |
| Q5 | `datenspuren`, `passwoerter`, `phishing`, `sprachmodell` |

### RP – Rheinland-Pfalz (Entwurf)

| Code | Simulationen |
|---|---|
| LT1 | `roboter-programmieren`, `struktogramm`, `mikrocontroller`, `computer-aufbau` |
| LT2 | `internet-weg`, `schichtenmodell` |
| LT3 | `pruefziffern`, `binaerzahlen`, `datenmengen`, `pixelgrafik`, `transposition`, `caesar`, `haeufigkeitsanalyse`, `datenspuren` |
| LT4 | `klassifikation`, `sprachmodell`, `entscheidungsbaum` |
| AL.1 | `pseudocode-werkstatt`, `roboter-programmieren` |
| AL.2 | `kuenstliches-neuron`, `sprachmodell` |
| IMG.1 | `digitaler-fussabdruck`, `passwoerter`, `datenspuren` |
| ISN.1 | `mikrocontroller` |
| ISN.2 | `logikgatter`, `addierer`, `flipflop` |
| ISN.3 | `passwoerter`, `kuenstliches-neuron` |
| ID.1 | `datenbank-tabellen`, `er-modell`, `sql-abfragen` |
| ID.2 | `caesar`, `asymmetrische-verschluesselung`, `hashwert-signatur` |
| ID.3 | `klassifikation`, `zeichencodierung` |
| GF1 | `html-css`, `binaerzahlen`, `zeichencodierung`, `pixelgrafik`, `vektorgrafik`, `datenbank-tabellen`, `datenspuren` |
| GF2 | `von-neumann-rechner`, `computer-aufbau`, `logikgatter`, `addierer`, `flipflop` |
| GF3 | `internet-weg`, `schichtenmodell`, `netzwerk-adressen`, `phishing`, `asymmetrische-verschluesselung`, `hashwert-signatur` |
| GF4 | `pseudocode-werkstatt`, `struktogramm`, `laufzeit`, `handlungsreisender`, `turingmaschine`, `halteproblem`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen` |
| GF5 | `endliche-automaten`, `automat-mit-ausgabe`, `objekte-klassen` |
| GF6 | *Methode* (keine Simulation) |
| LF1 | `grammatiken`, `endliche-automaten`, `kellerautomat`, `turingmaschine` |
| LF2 | `von-neumann-rechner`, `scheduling` |
| LF3 | `schichtenmodell`, `internet-weg`, `routing`, `asymmetrische-verschluesselung`, `rsa`, `hashwert-signatur` |
| LF4 | `rekursion`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen`, `merge-sort`, `quicksort`, `laufzeit`, `listen`, `binaerbaum`, `graphen` |
| LF5 | `turingmaschine`, `halteproblem`, `handlungsreisender`, `laufzeit` |
| LF6 | `endliche-automaten`, `objekte-klassen` |
| LF7 | `wissensbasis` |
| LF8 | *Methode* (keine Simulation) |
| LF9 | `datenspuren`, `phishing` |

### SL – Saarland

| Code | Simulationen |
|---|---|
| 7.1.1 | `pruefziffern`, `zeichencodierung` |
| 7.1.2 | `binaerzahlen`, `zeichencodierung`, `pixelgrafik` |
| 7.1.3 | `datenmengen` |
| 7.1.4 | *ohne Simulation:* Urheberrecht und Deepfakes, Diskussion; passt zur KI-Kurs-Lektion „Stimmt das?“ |
| 7.2.1 | `computer-aufbau` |
| 7.2.2 | `dateisystem` |
| 7.2.3 | `internet-weg`, `routing` |
| 7.2.4 | `passwoerter`, `phishing`, `digitaler-fussabdruck` |
| 7.3.1 | `roboter-programmieren`, `struktogramm` |
| 7.4.1 | `spielbaum` |
| 8.1.1 | `phishing` |
| 8.1.2 | `transposition`, `caesar`, `vigenere` |
| 8.1.3 | `haeufigkeitsanalyse`, `caesar` |
| 8.1.4 | `pruefziffern`, `paritaet-hamming` |
| 8.1.5 | `passwoerter` |
| 8.2.1 | `pseudocode-werkstatt`, `struktogramm`, `aussagenlogik` |
| 8.2.2 | *Methode* (keine Simulation) |
| 8.3.1 | `tabellenkalkulation` |
| 8.4.1 | `klassifikation` |
| 9.1.1 | `datenbank-tabellen`, `datenspuren` |
| 9.1.2 | `er-modell` |
| 9.1.3 | `er-modell`, `normalisierung` |
| 9.1.4 | `sql-abfragen` |
| 9.2.1 | `entscheidungsbaum`, `klassifikation` |
| 9.2.2 | `klassifikation` |
| 10.1.1 | `pseudocode-werkstatt` |
| 10.1.2 | `listen`, `suchen` |
| 10.2.1 | `handlungsreisender`, `dijkstra`, `laufzeit` |
| 10.3.1 | `sprachmodell` |
| E1.1 | `computer-aufbau`, `von-neumann-rechner` |
| E1.2 | `binaerzahlen`, `zeichencodierung`, `datenmengen` |
| E2 | *Methode* (keine Simulation) |
| E3 | `pseudocode-werkstatt`, `listen` |
| E4 | `transposition`, `caesar`, `one-time-pad` |
| E5 | `vigenere`, `haeufigkeitsanalyse`, `endliche-automaten` |
| H1 | `objekte-klassen` |
| H2 | `rekursion` |
| H3 | `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort` |
| H4 | `binaerbaum`, `listen`, `stapel-schlange` |
| H5 | `laufzeit`, `handlungsreisender` |
| H6 | `diffie-hellman`, `rsa`, `hashwert-signatur`, `https-hybrid` |
| H7 | `transposition`, `caesar`, `vigenere`, `diffie-hellman`, `rsa` |
| H8 | `endliche-automaten`, `nea-dea`, `grammatiken`, `automat-mit-ausgabe` |
| H9 | `turingmaschine`, `halteproblem` |
| H10 | `graphen`, `dijkstra`, `handlungsreisender` |

### SH – Schleswig-Holstein

Fachanforderungen 2021 (Archivfassung). Map-Reduce und NoSQL in DB2 sind nur über die Datenspuren-Simulation (Big Data) angedeutet; kein eigener Baustein.

| Code | Simulationen |
|---|---|
| D1 | `abtasten`, `datenspuren` |
| D2 | `dateisystem`, `binaerzahlen`, `binaer-rechnen`, `datenmengen`, `lauflaengencodierung`, `huffman`, `normalisierung` |
| D3 | `html-css`, `tabellenkalkulation`, `systemdynamik`, `objekte-klassen`, `vektorgrafik`, `pixelgrafik` |
| I1 | `computer-aufbau`, `passwoerter`, `digitaler-fussabdruck`, `klassifikation` |
| I2 | `computer-aufbau`, `von-neumann-rechner`, `abtasten`, `mikrocontroller`, `endliche-automaten`, `netzwerk-adressen` |
| I3 | `phishing` |
| A1 | `roboter-programmieren`, `pseudocode-werkstatt`, `struktogramm` |
| A2 | `pseudocode-werkstatt`, `handlungsreisender` |
| A3 | `pseudocode-werkstatt`, `suchen`, `listen`, `passwoerter` |
| N1 | `schichtenmodell`, `routing`, `internet-weg` |
| N2 | `phishing`, `asymmetrische-verschluesselung`, `hashwert-signatur`, `https-hybrid`, `passwoerter` |
| N3 | `internet-weg`, `netzwerk-adressen`, `html-css`, `datenspuren` |
| BK1 | `binaerzahlen`, `zeichencodierung`, `pixelgrafik`, `binaer-rechnen`, `von-neumann-rechner`, `logikgatter`, `addierer` |
| BK2 | `scheduling`, `dateisystem`, `synchronisation` |
| BK3 | `schichtenmodell`, `routing`, `netzwerk-adressen`, `phishing`, `internet-weg` |
| AD1 | `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen`, `laufzeit`, `handlungsreisender`, `dijkstra`, `rekursion` |
| AD2 | `pseudocode-werkstatt`, `rekursion`, `merge-sort`, `quicksort`, `synchronisation`, `neuronales-netz`, `klassifikation`, `k-means` |
| AD3 | `objekte-klassen`, `listen`, `binaerbaum` |
| DB1 | `datenbank-tabellen`, `sql-abfragen`, `er-modell`, `normalisierung` |
| DB2 | `datenspuren` |
| SE1 | *Methode* (keine Simulation) |
| SE2 | `objekte-klassen` |

### SN – Sachsen

| Code | Simulationen |
|---|---|
| 7.1 | `binaerzahlen`, `datenmengen`, `objekte-klassen`, `html-css` |
| 7.2 | `computer-aufbau`, `dateisystem` |
| 7.3 | `roboter-programmieren` |
| 7.W | `binaer-rechnen`, `pixelgrafik`, `rechenmaschinen` |
| 8.1 | `roboter-programmieren`, `struktogramm` |
| 8.2 | `suchmaschine`, `datenspuren`, `passwoerter`, `netzwerk-adressen` |
| 8.3 | *Methode* (keine Simulation) |
| 8.W | `caesar`, `vigenere` |
| 9.1 | `datenbank-tabellen`, `sql-abfragen`, `er-modell` |
| 9.2 | `klassifikation`, `k-means` |
| 9.3 | `netzwerk-adressen`, `routing`, `schichtenmodell`, `asymmetrische-verschluesselung`, `passwoerter` |
| 9.W | `html-css`, `abtasten`, `graphen` |
| 10.1 | `pseudocode-werkstatt`, `aussagenlogik` |
| 10.2 | `grammatiken`, `html-css` |
| 10.3 | *Methode* (keine Simulation) |
| 10.W | `3d-modellierung`, `abtasten`, `lauflaengencodierung`, `mikrocontroller` |
| GK1 | `logikgatter`, `addierer`, `von-neumann-rechner`, `digitaler-fussabdruck` |
| GK2 | `pseudocode-werkstatt`, `objekte-klassen`, `rekursion`, `laufzeit`, `halteproblem` |
| GK3 | `netzwerk-adressen`, `routing`, `schichtenmodell`, `https-hybrid` |
| GK4 | `asymmetrische-verschluesselung`, `hashwert-signatur`, `passwoerter`, `phishing` |
| GK5 | `er-modell`, `sql-abfragen`, `klassifikation` |
| GK6 | `grammatiken`, `endliche-automaten` |
| GK7 | *Methode* (keine Simulation) |
| GK8 | `lineare-regression`, `mikrocontroller` |
| LK1 | `logikgatter`, `addierer`, `flipflop`, `von-neumann-rechner` |
| LK2 | `listen`, `stapel-schlange`, `binaerbaum`, `rekursion`, `dijkstra`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `merge-sort`, `quicksort` |
| LK3 | `laufzeit`, `suchen`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `halteproblem` |
| LK4 | `objekte-klassen` |
| LK5 | *ohne Simulation:* Softwareentwicklung (MVC, Versionsverwaltung, agile Methoden), sollte als Methode markiert werden |
| LK6 | `grammatiken`, `endliche-automaten`, `kellerautomat`, `nea-dea` |
| LK7 | `routing`, `netzwerk-adressen`, `schichtenmodell`, `mikrocontroller` |
| LK8 | `one-time-pad`, `blockchiffre`, `rsa`, `diffie-hellman`, `haeufigkeitsanalyse` |
| LK9 | `er-modell`, `sql-abfragen`, `klassifikation`, `datenspuren` |
| LK10 | `neuronales-netz`, `klassifikation`, `naechste-nachbarn`, `k-means`, `lineare-regression` |
| LK11 | *Methode* (keine Simulation) |
| LK12 | `quantenbit`, `3d-modellierung`, `html-css` |

### ST – Sachsen-Anhalt

| Code | Simulationen |
|---|---|
| 9.1.1 | `roboter-programmieren` |
| 9.1.2 | `automat-mit-ausgabe` |
| 9.2.1 | `binaerzahlen`, `zeichencodierung`, `datenmengen` |
| 9.2.2 | `logikgatter`, `addierer`, `flipflop`, `computer-aufbau`, `von-neumann-rechner`, `dateisystem`, `scheduling` |
| 10.1.1 | `objekte-klassen` |
| 10.1.2 | `pseudocode-werkstatt`, `struktogramm`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `caesar`, `suchen` |
| 10.2.1 | `endliche-automaten`, `grammatiken` |
| 10.2.2 | `schichtenmodell`, `netzwerk-adressen`, `routing`, `phishing` |
| K1.1 | `objekte-klassen`, `automat-mit-ausgabe` |
| K1.2 | `objekte-klassen`, `listen` |
| K2.1 | `er-modell`, `normalisierung` |
| K2.2 | `sql-abfragen` |
| K3 | *Methode* (keine Simulation) |
| K4 | `datenspuren` |

### TH – Thüringen

| Code | Simulationen |
|---|---|
| 2.1.1 | `computer-aufbau`, `dateisystem`, `passwoerter`, `objekte-klassen` |
| 2.1.2 | `roboter-programmieren` |
| 2.1.3 | `pixelgrafik`, `binaerzahlen`, `datenmengen`, `lauflaengencodierung` |
| 2.1.4 | *Methode* (keine Simulation) |
| 2.1.5 | *Methode* (keine Simulation) |
| 2.1.6 | `internet-weg`, `schichtenmodell`, `suchmaschine` |
| 2.1.7 | *Methode* (keine Simulation) |
| W7.1 | `abtasten`, `internet-weg`, `suchmaschine`, `lauflaengencodierung`, `huffman`, `vektorgrafik`, `html-css`, `caesar`, `haeufigkeitsanalyse`, `objekte-klassen` |
| W7.2 | *Methode* (keine Simulation) |
| W7.3.1 | `datenbank-tabellen`, `tabellenkalkulation` |
| W7.3.2 | `computer-aufbau`, `netzwerk-adressen`, `dateisystem` |
| W7.3.3 | `spielbaum` |
| W2.1 | `abtasten`, `internet-weg`, `suchmaschine`, `lauflaengencodierung`, `huffman`, `vektorgrafik`, `html-css`, `caesar`, `haeufigkeitsanalyse` |
| W2.2 | `datenbank-tabellen`, `sql-abfragen`, `datenspuren` |
| W2.3 | `struktogramm`, `pseudocode-werkstatt`, `endliche-automaten`, `halteproblem` |
| W2.4 | *Methode* (keine Simulation) |
| W2.5.1 | `logikgatter`, `roboter-programmieren`, `mikrocontroller` |
| W2.5.2 | `spielbaum`, `roboter-programmieren` |
| W2.5.3 | *ohne Simulation:* Diskussion zu Alltag, Arbeitswelt und Geschichte, kaum simulierbar; teilweise `rechenmaschinen` |
| E3.1 | `abtasten`, `internet-weg`, `suchmaschine`, `lauflaengencodierung`, `huffman`, `vektorgrafik`, `html-css`, `caesar`, `haeufigkeitsanalyse` |
| E3.2 | `struktogramm`, `pseudocode-werkstatt`, `endliche-automaten` |
| E3.3 | *Methode* (keine Simulation) |
| Q4.1 | `grammatiken`, `endliche-automaten`, `turingmaschine`, `halteproblem`, `laufzeit`, `handlungsreisender` |
| Q4.2 | `von-neumann-rechner`, `binaerzahlen`, `binaer-rechnen`, `datenmengen`, `abtasten`, `logikgatter`, `addierer`, `flipflop` |
| Q4.3 | `pseudocode-werkstatt`, `rekursion`, `sortieren`, `bubble-sort`, `selection-sort`, `insertion-sort`, `suchen`, `merge-sort`, `quicksort`, `objekte-klassen`, `listen`, `stapel-schlange`, `binaerbaum`, `graphen` |
| Q4.4 | `internet-weg`, `schichtenmodell`, `netzwerk-adressen`, `routing`, `lauflaengencodierung`, `huffman`, `caesar`, `asymmetrische-verschluesselung`, `datenspuren`, `phishing` |

