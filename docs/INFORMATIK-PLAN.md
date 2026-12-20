# Informatik – Simulationsplan (Entwurf)

Stand: 20.12.2026, Entwurf, von der Projektleitung noch freizugeben.
Grundlage: Themenliste und Thema × Land aus `docs/lehrplaene/INFORMATIK-UEBERSICHT.md` (14 Länder mit Quelle, Gymnasium) und die Maßstäbe in `docs/agenten/QUALITAET-INFORMATIK.md`. Die IDs in der Spalte „Themen“ sind die Themen-IDs der Übersicht. Die Länder-Lernbereiche stehen als Codes der Länderprotokolle (`docs/lehrplaene/<land>-gymnasium-informatik.md`, Teil B).

**Grundsatz (wie Chemie):** lieber viele einzelne Simulationen als wenige große. Jedes Thema, das im Unterricht eine eigene Stunde oder Einheit bekommt, wird eine eigene Simulation. Insgesamt **83 Simulationen** in sechs Wellen.

**Leitlinien für Informatik:**
- Alles läuft im Browser auf dem Canvas, ohne Netzwerk und ohne Speicher. Netze, Server, Datenbanken und Angriffe sind **Modelle** in der Simulation.
- Programmieren geschieht in einer **eigenen kleinen Lehrsprache** (Blöcke oder Pseudocode) mit Parser und Interpreter im Modell. Kein `eval`, kein `Function`, kein echtes Python oder JavaScript. Jede Ausführung hat eine Schrittgrenze.
- Algorithmen laufen **Schritt für Schritt** (vor, zurück, abspielen) mit sichtbarem Zustand und Zählern.
- KI-Simulationen rechnen mit **mitgelieferten, erfundenen Daten**; keine Kamera, kein Mikrofon, keine echten Personen.

**Stufe:** S = Schwerpunkt, N = Standard (Mindestmaße siehe `QUALITAET-INFORMATIK.md` Abschnitt 1).
**Priorität:** Welle, innerhalb der Welle nach Nummer.
**Niveau:** Die Grundansicht deckt ab, was in den meisten Ländern verbindlich ist; Inhalte, die überwiegend nur im Leistungskurs stehen, kommen als zuschaltbare Vertiefung.
**Klasse:** aus der Übersicht geschätzt; wird im Steckbrief je Simulation geprüft.
**Länder-Lernbereiche:** Codes aus den Protokollen; die Zahl in Klammern ist die Zahl der Länder (BE und BB einzeln gezählt). Die vollständige Zuordnung je Land steht im Anhang.

## Abdeckung

Die 14 Länderdateien haben **273 Lernbereich-Zeilen** (Unterbereiche einzeln). Mit diesem Plan:

| | Zeilen |
|---|---|
| mit mindestens einer Simulation | 242 |
| Methode, Projekt (schon so markiert) | 22 |
| ohne Simulation, Begründung im Anhang | 9 |

Ohne Simulation bleiben reine Anwendungs- und Diskussionsthemen: MV 5.3, 6.3, 9.2 (Präsentation, Textverarbeitung, Publikationen), SN LK5 (Softwareentwicklung), HB 2.3, 4.1, 4.3, NW IF5.1 und SL 7.1.4 (Diskussion zu Gesellschaft, Arbeitswelt, Deepfakes). Vorschlag: die vier Anwendungszeilen in den Länderdateien als `method` markieren. Für HB 4.1, NW IF5.1 und SL 7.1.4 passen Lektionen des KI-Kurses (siehe „Vorhandenes zuordnen“).

Für BW und SH fehlen die Quellen; für HB, HH, HE, NI, NW, RP und TH fehlen Stufen. Sobald diese nachgeliefert sind, wird die Zuordnung ergänzt; die Themen dort werden voraussichtlich von denselben Simulationen abgedeckt.

## Welle 1 – Kern: verbreitet und als Simulation besonders stark (17)

Themen, die in den meisten Ländern vorkommen und sich besonders gut simulieren lassen. KI-Themen (15–17) stehen trotz weniger Länder hier, weil sie neu in den Plänen sind und Lehrkräften Material fehlt. Nr. 2 und 3 legen die Lehrsprache an, die spätere Simulationen nutzen.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 1 | `binaerzahlen` | Binärzahlen und Stellenwertsysteme | S | 5–11 | Acht Lampen mit Stellenwerten an- und ausschalten, Zahl wächst mit; Umrechnen dezimal ↔ binär ↔ hexadezimal Schritt für Schritt (Restverfahren, Horner-Schema); Basis 2 bis 16 vergleichen. | Bit-Lampen; Umrechnen schrittweise; Hexadezimal (Nibbles); Stellenwertsysteme vergleichen | `binaerzahlen` | BY Inf11 2; BE/BB 3.4; HB 2.2; HH W2; HE T1.2; MV 10.3; NI 11 LF2.3; NW IF1.1; SL 7.1.2, E1.2; SN 7.1; ST 9.2.1; TH 2.1.3 (13) |
| 2 | `roboter-programmieren` | Programmieren mit Blöcken: Roboter in der Miniwelt | S | 5–10 | Eigene Block-Umgebung (Interpreter im Modell, kein eval): Roboter auf einem Gitter läuft, sammelt, malt. Wiederhole, solange, falls/sonst, Sensoren („vorne frei?“), Variablen, eigene Befehle mit Parameter. Ausführung Schritt für Schritt mit Hervorhebung des Blocks. | Sequenz; Wiederholung; Verzweigung und Sensoren; Variablen; eigene Befehle; freies Bauen mit Levels | `kontrollstrukturen`, `variablen-datentypen`, `funktionen-module` | BY NT7 2.3; BE/BB 3.5; HB 3.1, 3.2, 3.3; HH M1; HE T3.1; MV 5.1, 6.1, 7.1; NI 11 LF1.1; NW IF2.1, IF2.2; RP AL.1; SL 7.3.1; SN 7.3, 8.1; ST 9.1.1; TH 2.1.2 (14) |
| 3 | `pseudocode-werkstatt` | Programmieren in Pseudocode: Schritt für Schritt | S | 8–13 | Kleine textbasierte Lehrsprache (eigener Parser und Interpreter, kein eval) mit Variablen, Verzweigung, Schleifen, Feldern, Zeichenketten und Funktionen. Einzelschritt, Variablentabelle (Tracetabelle), Aufrufstapel, verständliche Fehlermeldungen, Testfälle mit Ein- und Ausgabe. | Ablauf und Tracetabelle; Schleifen; Felder und Zeichenketten; Funktionen und Aufrufstapel; Testen und Fehlersuche | `textprogrammierung`, `variablen-datentypen`, `funktionen-module`, `darstellung-algorithmen` | BY Inf9 3, Inf11 1s; BE/BB 3.5, in-Z2; HH M3; HE T3.1, T3.2, T3.3; MV 10.2, Q2.1; NI 11 LF1.1, 11 LF1.2, 12–13 LF1.1; RP AL.1; SL 8.2.1, 10.1.1, E3; SN 10.1, GK2; ST 10.1.2 (11) |
| 4 | `pixelgrafik` | Pixel, Auflösung und Farben | S | 5–11 | Bild aus Kästchen malen und als Bitfolge sehen (Schwarz-Weiß wie PBM), Graustufen, RGB-Mischer mit Kanälen und Hex-Code, Auflösung und Speicherbedarf; Vergrößern zeigt die Pixel. | Schwarz-Weiß als Bits; Graustufen; RGB-Farben; Auflösung und Dateigröße | `rastergrafik` | BY NT6 2.1, Inf11 2; BE/BB 3.10, in-3.3; HB 2.2; HH W7; MV 5.2; NI 11 LF2.3; SL 7.1.2; SN 7.W; TH 2.1.3 (10) |
| 5 | `logikgatter` | Logikgatter und Schaltnetze | S | 8–13 | Schaltungs-Editor: Gatter (UND, ODER, NICHT, XOR, NAND, NOR) ziehen und verbinden, Schalter und Lampen; Wahrheitstafel entsteht automatisch; Einstieg über Schalter in Reihe und parallel; Schaltung aus Wahrheitstafel erzeugen; Aufgabe „alles nur aus NAND“. | Grundgatter; Schaltung bauen; Wahrheitstafel → Schaltung; Nur NAND | `logikgatter`, `aussagenlogik` | BY Inf12 4; BE/BB in-3.3; MV 10.3; RP ISN.2; SN GK1, LK1; ST 9.2.2 (7) |
| 6 | `sortieren` | Sortierverfahren im Vergleich | S | 8–13 | Balken oder Karten sortieren: erst selbst (Tauschen, Zähler läuft), dann Bubble-, Selection- und Insertionsort Schritt für Schritt mit Pseudocode-Zeile; Vergleiche und Vertauschungen zählen; günstige und ungünstige Eingaben; Wettlauf. | Selbst sortieren; Verfahren Schritt für Schritt; Wettlauf; Aufwand messen (Vergleiche über n) | `sortieren`, `komplexitaet` | BY Inf11 1s; MV 8.2, Q2.2; NI 12–13 LF1.3; SL H3; SN LK2, LK3; ST 10.1.2 (6) |
| 7 | `suchen` | Lineare und binäre Suche | N | 7–13 | Zahlenraten mit „größer/kleiner“, Suchen in einer sortierten Liste (Telefonbuch); Vergleiche zählen; warum binäre Suche nur bei sortierten Daten geht; log₂ n im Diagramm. | Zahlenraten; lineare Suche; binäre Suche; Vergleich der Vergleiche | `suchen`, `komplexitaet` | BY Inf12 3; NI 12–13 LF1.3; SL 10.1.2, H3; SN LK3; ST 10.1.2 (5) |
| 8 | `endliche-automaten` | Endliche Automaten | S | 5–13 | Automaten-Editor: Zustände, Übergänge, Start- und Endzustand; Wort eingeben und Zeichen für Zeichen durchlaufen; Alltagsautomaten (Drehkreuz, Ampel, Türcode, Getränkeautomat); Übergangstabelle ↔ Graph; Akzeptor zu einer gegebenen Sprache entwerfen und automatisch prüfen. | Alltagsautomat; Akzeptor; Übergangstabelle; Entwerfen und Prüfen | `endliche-automaten` | BY Inf13 1; BE/BB in-3.2; HH W8; MV Q6.1; NI 12–13 LF3.1; NW IF3.1; SL E5, H8; SN GK6, LK6; ST 10.2.1 (10) |
| 9 | `caesar` | Caesar-Verschlüsselung | S | 5–11 | Chiffrierscheibe drehen, Klartext und Geheimtext gleichzeitig; Schlüsselraum zählen; Brute Force über alle 25 Schlüssel; allgemeine monoalphabetische Substitution und Prinzip von Kerckhoffs. | Chiffrierscheibe; Ver- und Entschlüsseln; Brute Force; beliebige Substitution | `klassische-verschluesselung`, `kryptoanalyse` | BY Inf11 2; BE/BB in-3.3; HB 2.2; HH W2; HE T5; MV 7.2; NI 11 LF2.1; NW IF1.2; RP ID.2; SL 8.1.2, 8.1.3, E4, H7; SN 8.W; ST 10.1.2 (13) |
| 10 | `asymmetrische-verschluesselung` | Asymmetrische Verschlüsselung: das Schlüsselpaar | S | 9–13 | Alice, Bob und Eve: Problem des Schlüsselaustauschs; Vorhängeschloss- und Briefkastenbild für öffentlichen und privaten Schlüssel; Signatur als „umgekehrte“ Richtung; Vertiefung mit kleinen Zahlen (Rechnen auf der Uhr). | Schlüsselaustausch; Schloss-Prinzip; Signatur; kleine Zahlen | `asymmetrisch`, `signatur-hash` | BY Inf11 2; BE/BB in-3.3; HE T5; MV 9.3, Q5.2; NI 12–13 LF2.1; RP ID.2; SN 9.3, GK4 (8) |
| 11 | `internet-weg` | Wie eine Webseite zu dir kommt | S | 5–13 | Vom Tippen der Adresse bis zur Seite: Rechner, Heimrouter, Provider, Router, DNS-Server und Webserver; URL zerlegen; DNS-Auflösung; Anfrage und Antwort (HTTP) als animierte Nachrichten; dezentraler Aufbau. | Aufbau des Netzes; URL und DNS; Anfrage und Antwort; Adressen (IP, Port) | `internet-aufbau`, `adressen-dns` | BY NT7 2.1, Inf11 3; BE/BB 3.2, in-Z1, in-3.1; HB 1.3; HH M2; HE T2.1; MV 6.2, 9.3; NI 11 LF2.3; SL 7.2.3; TH 2.1.6 (10) |
| 12 | `routing` | Datenpakete und Routing | S | 7–13 | Nachricht in nummerierte Pakete zerlegen, Pakete laufen über ein Router-Netz (Graph), Leitung kappen und Umweg sehen, Ankunft in falscher Reihenfolge und Zusammensetzen; Routingtabellen lesen und ausfüllen. | Pakete; Routingtabellen; Ausfall und Umweg; Tabellen aufbauen (LK) | `routing-pakete`, `internet-aufbau` | BY Inf11 3; BE/BB in-3.3; HH M2; MV 9.3, Q5.1; SL 7.2.3; SN 9.3, GK3, LK7; ST 10.2.2 (8) |
| 13 | `sql-abfragen` | Datenbanken abfragen mit SQL | S | 8–13 | Eigene kleine SQL-Teilmenge (SELECT, FROM, WHERE, AND/OR, ORDER BY, JOIN, GROUP BY, COUNT/SUM/AVG/MIN/MAX) auf festen Beispieldatenbanken; Zeilen, die WHERE erfüllen, leuchten; Abfrage per Klick oder getippt; Selektion, Projektion und Verbund als Relationenalgebra. | Filtern per Klick; SQL tippen; Verbund; Gruppieren und Aggregat; Relationenalgebra | `sql`, `datenbank-grundlagen` | BY Inf9 2, Inf10 1; BE/BB 3.7, in-Z1, in-1, in-2; HH M4, MVS; HE T4; MV Q1.1; NI 12–13 LF2.4; RP ID.1; SL 9.1.4; SN 9.1, GK5, LK9; ST K2.2 (11) |
| 14 | `von-neumann-rechner` | Von-Neumann-Rechner und Assembler | S | 9–13 | Registermaschine mit eigenem kleinen Befehlssatz (LOAD, STORE, ADD, SUB, JMP, JZ …): Speicherzellen, Akkumulator, Befehlszähler; Befehlszyklus Holen – Dekodieren – Ausführen über den Bus animiert; Programme schrittweise; Flaschenhals und Harvard als Vertiefung. | Aufbau; Befehlszyklus; Programmieren in Assembler; Flaschenhals und Harvard (LK) | `von-neumann`, `computer-aufbau`, `turingmaschine` | BY Inf12 4, Inf13 2; BE/BB in-Z1, in-3.1, in-3.2; HE T1.1; MV 10.3, Q4; SL E1.1; SN GK1, LK1; ST 9.2.2 (8) |
| 15 | `entscheidungsbaum` | Entscheidungsbaum lernen | S | 5–11 | Beispieldaten (Tiere, Früchte) mit Merkmalen; Baum von Hand bauen, dann automatisch lernen lassen (beste Frage zuerst); mit Testdaten prüfen; zu tiefer Baum lernt auswendig (Überanpassung). | Von Hand; automatisch lernen; testen; Überanpassung | `entscheidungsbaum`, `klassifikation-daten` | BY Inf11 4; HB 3.3; NW IF3.2; SL 9.2.1 (4) |
| 16 | `kuenstliches-neuron` | Künstliches Neuron und Perzeptron | S | 5–13 | Eingaben, Gewichte, Schwellenwert, Ausgabe; Lernregel Schritt für Schritt; die Trenngerade im Diagramm bewegt sich mit; UND und ODER lernbar, XOR nicht. | Ein Neuron; Lernregel; Trenngerade; Grenze (XOR) | `neuron-perzeptron` | BY Inf11 4; HH M5; NW IF3.3; RP AL.2, ISN.3 (4) |
| 17 | `neuronales-netz` | Neuronales Netz trainieren | S | 7–13 | Kleines mehrschichtiges Netz auf 2D-Punktdaten: Vorwärtsrechnen sichtbar, Training live (Fehler sinkt), Hyperparameter (Schichten, Neuronen, Lernrate, Epochen), Trainings- gegen Testfehler. | Vorwärtsrechnen; Trainieren; Hyperparameter; Überanpassung | `neuronale-netze`, `klassifikation-daten` | BY Inf11 4, Inf13 4; BE/BB in-3.3; HH M5; NW IF3.3; SN LK10 (6) |

## Welle 2 – Algorithmen, Datenstrukturen und Modellierung (13)

Kern der Oberstufe in BY, MV, NI, SL, SN und ST; dazu Struktogramm (nutzt die Lehrsprache aus Nr. 3), Objektorientierung und Datenbankentwurf.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 18 | `rekursion` | Rekursion | S | 10–13 | Aufrufe als Stapel und als Baum: Fakultät, Fibonacci (doppelte Arbeit sichtbar), ggT, Türme von Hanoi, rekursive Grafik (Baum, Koch-Kurve) mit Turtle; Vergleich mit Iteration. | Aufrufstapel; Aufrufbaum; Türme von Hanoi; Fraktale; Rekursion und Iteration | `rekursion` | BY Inf12 1; BE/BB 3.10; MV Q2.2; NI 12–13 LF1.1; SL H2; SN GK2, LK2 (7) |
| 19 | `mergesort-quicksort` | Teile und herrsche: Mergesort und Quicksort | N | 11–13 | Zerlegen und Zusammenfügen als Baum; Pivot-Wahl bei Quicksort und schlechtester Fall; Vergleiche zählen und gegen einfache Verfahren antreten lassen. | Mergesort; Quicksort; Pivot und schlechtester Fall; Vergleich mit einfachen Verfahren | `sortieren-effizient`, `komplexitaet` | BY Inf13 3; MV Q2.2; NI 12–13 LF1.1; SL H3; SN LK2 (5) |
| 20 | `laufzeit` | Laufzeit und O-Notation | S | 10–13 | Schritte zählen und Laufzeit messen für wachsendes n; Wachstumskurven (1, log n, n, n log n, n², 2ⁿ) und „was schafft der Rechner in einer Sekunde“; bester, mittlerer, schlechtester Fall; O-Notation als obere Schranke; Ausblick P und NP. | Schritte zählen; Wachstum vergleichen; Fälle; O-Notation | `komplexitaet`, `optimierung` | BY Inf13 3; MV Q2.2; NI 12–13 LF1.1; SL 10.2.1, H5; SN GK2, LK3 (5) |
| 21 | `listen` | Feld und verkettete Liste | N | 9–13 | Feld mit Index: lesen, schreiben, Minimum, Summe, lineare Suche schrittweise; Einfügen und Löschen verschiebt Elemente; verkettete Liste: Zeiger umhängen; Aufwand im Vergleich. | Feld; Einfügen und Löschen im Feld; verkettete Liste; Vergleich | `listen-felder` | BY Inf10 2, Inf11 1s, Inf12 2; HH M3; MV 9.1, Q2.1, Q3.3; NI 12–13 LF1.3; SL 10.1.2, E3, H4; SN LK2; ST K1.2 (7) |
| 22 | `stapel-schlange` | Stapel und Schlange | N | 11–13 | push/pop und enqueue/dequeue animiert; Anwendungen: Klammerprüfung, Rückgängig-Funktion, Warteschlange am Drucker; Umsetzung mit Feld oder Liste. | Stapel; Schlange; Anwendungen; Umsetzung | `stapel-schlange` | NI 12–13 LF1.3; SL H4; SN LK2 (3) |
| 23 | `binaerbaum` | Binäre Suchbäume | S | 11–13 | Einfügen, Suchen (Vergleiche zählen), Löschen; Traversierung pre-, in-, postorder animiert; ausgeglichener gegen entarteten Baum; Vergleich mit Liste. | Einfügen und Suchen; Löschen; Traversierung; ausgeglichen und entartet | `baeume`, `suchen` | BY Inf12 3; NI 12–13 LF1.3; SL H4; SN LK2 (4) |
| 24 | `graphen` | Graphen: modellieren und durchsuchen | S | 9–13 | Graph zeichnen (gerichtet, gewichtet), Adjazenzmatrix und -liste ändern sich mit; Breitensuche mit Schlange, Tiefensuche mit Stapel (sichtbar); Spannbaum. | Modellieren; Matrix und Liste; Breitensuche; Tiefensuche | `graphen` | BY Inf11 1, Inf12 1; SL H10; SN 9.W (3) |
| 25 | `dijkstra` | Kürzeste Wege mit Dijkstra | S | 10–13 | Straßennetz mit Entfernungen; Tabelle mit vorläufigen Abständen und Vorgängern, Prioritätsliste, fertig markierte Knoten; Weg zurückverfolgen; warum negative Kanten nicht gehen. | Schritt für Schritt; Tabelle; Navigationsbeispiel; Grenzen | `kuerzeste-wege`, `graphen` | BY Inf11 1, Inf11 1s; SL 10.2.1, H10; SN LK2 (3) |
| 26 | `handlungsreisender` | Optimieren: Brute Force und Heuristik | N | 10–13 | Städte ziehen, Rundreise suchen: alle Wege probieren (Zahl wächst wie (n−1)!/2), Nächster-Nachbar-Heuristik, Vergleich mit dem Optimum; Rucksackproblem mit Greedy. | Rundreise; Brute Force; Heuristik; Rucksack | `optimierung`, `komplexitaet` | BY Inf13 3; SL 10.2.1, H5, H10 (2) |
| 27 | `struktogramm` | Struktogramm, Programmablaufplan und Pseudocode | N | 6–13 | Ein Algorithmus in drei Darstellungen, die sich gegenseitig hervorheben; schrittweise ausführen mit Belegungstabelle; Struktogramm aus Bausteinen zusammensetzen. | Drei Darstellungen; Ausführen mit Tabelle; Bauen | `darstellung-algorithmen`, `variablen-datentypen` | BY NT7 2.3; BE/BB 3.5, in-Z2; HB 3.2; HH M3; HE T3.2; MV 10.2, Q2.1; NI 11 LF1.1; NW IF2.1; SL 7.3.1, 8.2.1; SN 8.1; ST 10.1.2 (12) |
| 28 | `objekte-klassen` | Objekte und Klassen | S | 6–13 | Grafikobjekte als Objektkarten (Attribute, Werte), Klasse als Bauplan, Methodenaufruf ändert den Zustand; Klassendiagramm; Beziehungen und Referenzen; Vererbung. | Objekt und Attribut; Klasse und Methode; Beziehungen; Vererbung | `objektorientierung` | BY NT6 2.1, Inf9 3, Inf10 2; BE/BB 3.5, in-Z2, in-1, in-2; MV Q3.1, Q3.2, Q3.3; NI 12–13 LF1.2; SL H1; SN 7.1, GK2, LK4; ST 10.1.1, K1.1, K1.2; TH 2.1.1 (9) |
| 29 | `er-modell` | ER-Modell und relationales Schema | N | 9–13 | Entitäten, Attribute, Beziehungen mit Kardinalitäten zeichnen; automatische Überführung in Tabellen mit Primär- und Fremdschlüsseln; n:m wird zur Zwischentabelle. | ER-Diagramm; Kardinalitäten; Überführen in Tabellen | `er-modell`, `datenbank-grundlagen` | BY Inf9 2, Inf10 1; BE/BB 3.7, in-1; HH MVS; HE T4; MV Q1.2; NI 12–13 LF2.4; RP ID.1; SL 9.1.2, 9.1.3; SN 9.1, GK5, LK9; ST K2.1 (11) |
| 30 | `normalisierung` | Redundanz, Anomalien und Normalformen | N | 9–13 | Eine „Alles-in-einer-Tabelle“ zeigt Einfüge-, Änderungs- und Löschanomalien; schrittweise in 1., 2. und 3. Normalform zerlegen; Verbund liefert die Ausgangstabelle zurück. | Anomalien; Normalformen; Zurück per Verbund | `normalisierung` | BY Inf10 1; BE/BB in-1; HH MVS; HE T4; MV Q1.2; NI 12–13 LF2.4; SL 9.1.3; ST K2.1 (9) |

## Welle 3 – Theoretische und Technische Informatik (10)

Automaten, Sprachen, Berechenbarkeit; Logik, Addierer, Speicher. Nr. 37–40 werden auch in der Sek. I gebraucht (ST 9, RP 9/10, HH, MV 10).

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 31 | `automat-mit-ausgabe` | Automaten mit Ausgabe | N | 9–13 | Mealy-Automat am Getränkeautomaten (Münzen, Rückgeld) und an der Ampel; Ausgabe an den Übergängen; Automatentafel ↔ Zustandsdiagramm. | Getränkeautomat; Ampel; Tafel und Diagramm | `automaten-ausgabe` | HH W8; MV Q6.1; NI 12–13 LF3.1; SL H8; ST 9.1.2, K1.1 (5) |
| 32 | `nea-dea` | Nichtdeterministische Automaten | N | 12–13 | Mehrere Zustände gleichzeitig aktiv; Teilmengenkonstruktion Schritt für Schritt zum DEA; Vergleich der Zustandszahl. | NEA durchlaufen; Teilmengenkonstruktion; Vergleich | `nea` | BY Inf13 1; SL H8; SN LK6 (3) |
| 33 | `grammatiken` | Formale Sprachen und Grammatiken | S | 10–13 | Ableitungen Schritt für Schritt, Ableitungsbaum, Syntaxdiagramm; reguläre und kontextfreie Grammatik; Grammatik ↔ Automat; reguläre Ausdrücke testen; Chomsky-Hierarchie. | Ableiten; Ableitungsbaum; Syntaxdiagramm; reguläre Ausdrücke; Chomsky-Hierarchie | `grammatiken`, `regulaere-ausdruecke` | BY Inf13 1; BE/BB in-1, in-3.2; MV 10.1, Q6.2; NI 12–13 LF3.2; SL H8; SN 10.2, GK6, LK6; ST 10.2.1 (8) |
| 34 | `kellerautomat` | Kellerautomat | N | 12–13 | Keller sichtbar; Klammerausdrücke und aⁿbⁿ erkennen; warum ein endlicher Automat das nicht kann. | Klammern; aⁿbⁿ; Grenze endlicher Automaten | `kellerautomat` | MV Q6.1; NI 12–13 LF3.1; SN LK6 (3) |
| 35 | `turingmaschine` | Turingmaschine | S | 11–13 | Band, Kopf, Zustandstabelle; Beispiele (binär +1, Kopieren, aⁿbⁿcⁿ); eigene Maschinen; Busy Beaver mit Schrittgrenze. | Maschine laufen lassen; Beispiele; eigene Maschine; Busy Beaver | `turingmaschine`, `berechenbarkeit` | BY Inf13 1, Inf13 3; BE/BB in-3.2; MV Q6.1; SL H9 (5) |
| 36 | `halteproblem` | Grenzen der Berechenbarkeit | N | 11–13 | Das Halteproblem als interaktives Gedankenexperiment (angenommenes Prüfprogramm und sein Widerspruch); Programme, bei denen niemand weiß, ob sie halten (Collatz); Bezug zur Turingmaschine. Didaktische Form noch Entwurf. | Halten oder nicht; Widerspruch; offene Fälle | `berechenbarkeit` | BY Inf13 3; MV Q6.1; SL H9; SN GK2, LK3 (4) |
| 37 | `aussagenlogik` | Aussagenlogik und Wahrheitstafeln | N | 6–13 | Aussagen verknüpfen (und, oder, nicht, xor), Wahrheitstafel ausfüllen, Bedingungen aus Programmen auswerten; disjunktive Normalform aus der Tafel; Umformen und Vereinfachen (De Morgan). | Verknüpfungen; Wahrheitstafel; Bedingungen im Programm; Normalform | `aussagenlogik` | BY Inf12 4; HH M1; MV 6.1, 10.3; SL 8.2.1; SN 10.1 (5) |
| 38 | `addierer` | Halb- und Volladdierer | N | 9–13 | Halbaddierer aus XOR und UND, Volladdierer, Addierwerk für 4 oder 8 Bit; Übertrag läuft sichtbar durch; Vergleich mit schriftlicher Addition. | Halbaddierer; Volladdierer; Addierwerk | `addierer`, `logikgatter`, `binaer-rechnen` | MV Q4; RP ISN.2; SN GK1, LK1; ST 9.2.2 (4) |
| 39 | `flipflop` | Speichern mit Flipflops | N | 9–13 | RS-Flipflop aus zwei NOR- oder NAND-Gattern, Rückkopplung sichtbar; D-Flipflop mit Takt; Register aus mehreren Flipflops. | RS-Flipflop; getaktet; Register | `flipflop` | MV Q4; RP ISN.2; SN LK1; ST 9.2.2 (4) |
| 40 | `binaer-rechnen` | Rechnen mit Binärzahlen | N | 7–12 | Schriftliche Addition im Binärsystem, Überlauf bei fester Bitbreite, negative Zahlen im Zweierkomplement, Schieben als Verdoppeln, Multiplizieren. | Addieren; Überlauf; Zweierkomplement; Schieben und Multiplizieren | `binaer-rechnen`, `binaerzahlen` | BY Inf12 4; BE/BB 3.4; MV 10.3; SN 7.W (5) |

## Welle 4 – Daten, Codierung und Systeme in der Sek. I (15)

Grundlagenthemen ab Klasse 5. Einfache Sprache und große Bedienelemente; Mikrocontroller nutzt den Block-Editor aus Nr. 2.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 41 | `zeichencodierung` | Texte als Bits: ASCII und Unicode | N | 5–11 | Text tippen, Codes und Bits erscheinen; ASCII-Tabelle, Umlaute (Latin-1 und UTF-8), Emoji brauchen mehr Bytes; Codieren und Decodieren. | ASCII; Umlaute und Unicode; Codieren und Decodieren | `zeichencodierung` | BE/BB 3.4; HB 2.2; HH W2; HE T1.2; MV 9.3; NI 11 LF2.3; RP ID.3; SL 7.1.1, 7.1.2, E1.2; ST 9.2.1 (10) |
| 42 | `datenmengen` | Bit, Byte und Datenmengen | N | 5–9 | Speicherbedarf von Text, Bild, Ton und Video vergleichen; Einheiten umrechnen (kB und KiB getrennt); Übertragungsdauer bei gegebener Bitrate. | Einheiten; Speicherbedarf; Übertragungsdauer | `datenmengen` | MV 9.3; NW IF1.1; SL 7.1.3, E1.2; SN 7.1; ST 9.2.1; TH 2.1.3 (6) |
| 43 | `pruefziffern` | Strichcode, QR-Code und Prüfziffern | N | 5–11 | EAN- und ISBN-Prüfziffer berechnen, Tippfehler und Zahlendreher erkennen (und wann nicht); Strichcode aus Ziffern aufbauen; QR-Code mit verdeckten Stellen noch lesbar (qualitativ). | Prüfziffer; Fehler erkennen; Strichcode; QR-Code | `codes-pruefziffern` | BY Inf11 2; BE/BB 3.4; HB 2.2; HH W2; SL 7.1.1, 8.1.4 (6) |
| 44 | `paritaet-hamming` | Fehler erkennen und korrigieren | N | 7–13 | Paritätsbit, Kreuzparität im Bitfeld, Hamming(7,4): Bits kippen und sehen, was erkannt und was korrigiert wird. | Paritätsbit; Kreuzparität; Hamming-Code | `fehlererkennung` | HB 2.2; MV 9.3; NI 12–13 LF2.3; SL 8.1.4 (4) |
| 45 | `lauflaengencodierung` | Kompression mit Lauflängen | N | 5–10 | Pixelbild als Lauflängen codieren, Kompressionsrate; Bilder, bei denen es schlechter wird; verlustbehaftet: Farben reduzieren und Qualität vergleichen. | Lauflänge; Rate; ungünstige Fälle; verlustbehaftet | `kompression` | HB 2.1; HH W7; MV 7.1; NI 12–13 LF2.3; SN 10.W; TH 2.1.3 (6) |
| 46 | `huffman` | Huffman-Codierung | N | 9–13 | Häufigkeiten zählen, Baum schrittweise bauen, Codetabelle; mittlere Codelänge gegen feste Codelänge; präfixfreies Decodieren. | Häufigkeiten; Baum bauen; Codieren und Decodieren; Vergleich | `kompression` | BY Inf11 1s; HB 2.1; NI 12–13 LF2.3 (3) |
| 47 | `vektorgrafik` | Vektor- und Rastergrafik | N | 5–10 | Grafik aus Objekten mit Attributen (Kreis: Mittelpunkt, Radius, Füllfarbe) gegen Pixelbild; Zoom; Rasterisierung und Kantenglättung. | Objekte und Attribute; Zoom; Rasterisierung | `rastergrafik`, `objektorientierung` | BY NT6 2.1; BE/BB 3.10; HH W4, W7; MV 5.2 (5) |
| 48 | `abtasten` | Analog und digital: Abtasten und Quantisieren | N | 7–10 | Ton- oder Sensorkurve abtasten, Abtastrate und Bittiefe wählen, Treppenkurve und Fehler sehen, Dateigröße berechnen. | Abtasten; Quantisieren; Dateigröße | `digitalisierung` | HB 2.1; HE T1.2; MV 8.1; SN 9.W, 10.W (4) |
| 49 | `dateisystem` | Ordner, Pfade und Bäume | N | 5–8 | Ordnerbaum aufklappen, Datei per absolutem und relativem Pfad finden, verschieben und Pfade ändern sich; Dateitypen an der Endung. | Ordnerbaum; Pfade; Dateitypen | `dateisystem` | BY NT6 2.3; BE/BB 3.2; HE T2.2; NW IF4.1; SL 7.2.2; SN 7.2; ST 9.2.2; TH 2.1.1 (9) |
| 50 | `computer-aufbau` | Was steckt im Computer? Das EVA-Prinzip | N | 5–9 | Komponenten (Prozessor, Arbeitsspeicher, Massenspeicher, Ein- und Ausgabe) und der Weg der Daten bei Alltagsbeispielen (Taschenrechner, Smartphone, Waschmaschine). | Komponenten; EVA(S) im Beispiel; Geräte vergleichen | `computer-aufbau` | BY Inf12 4; BE/BB 3.2; HB 1.1, 1.2; HE T1.1; MV 9.1; NW IF4.1; SL 7.2.1, E1.1; SN 7.2; ST 9.2.2; TH 2.1.1 (11) |
| 51 | `tabellenkalkulation` | Tabellenkalkulation: Formeln und Zellbezüge | N | 7–9 | Formel kopieren und sehen, wie sich relative und absolute Bezüge verschieben; WENN; Funktionen als Datenflussdiagramm verketten; Diagramm aus Daten. | Bezüge; Funktionen und WENN; Datenfluss; Diagramm | `tabellenkalkulation` | BY Inf9 1; BE/BB 3.1; MV 7.3, 8.2; SL 8.3.1 (5) |
| 52 | `datenbank-tabellen` | Tabellen, Datensätze und Schlüssel | N | 7–10 | Karteikarte ↔ Tabelle, Attribut, Wert, Datensatz; Suchen, Sortieren, Filtern; Primärschlüssel; doppelte Daten führen zu Widersprüchen. | Tabelle; Suchen und Filtern; Schlüssel; Redundanz | `datenbank-grundlagen` | BY Inf9 2; BE/BB 3.7; HB 4.2; HH M4; HE T4; NI 12–13 LF2.4; RP ID.1; SL 9.1.1; SN 9.1 (10) |
| 53 | `html-css` | Webseiten: Inhalt, Struktur und Gestaltung | N | 6–10 | Kleine HTML- und CSS-Teilmenge, eigener Parser, Darstellung auf dem Canvas (kein innerHTML); Elementbaum sichtbar; Gestaltung austauschen, Inhalt bleibt; Links und Pfade. | Struktur; Elementbaum; Gestaltung; Links | `hypertext-html` | BY NT7 2.1; HH W3; HE T2.2; SN 7.1, 9.W, 10.2, LK12 (4) |
| 54 | `suchmaschine` | Wie eine Suchmaschine arbeitet | N | 7–10 | Kleines Netz aus Seiten: Crawler folgt Links, Index (Wort → Seiten) entsteht, Ranking nach Verlinkung; wie Einflussfaktoren die Reihenfolge ändern. | Crawler; Index; Ranking | `suchmaschinen` | BY NT7 2.1; BE/BB 3.3; HB 4.2; MV 8.3; SN 8.2; TH 2.1.6 (7) |
| 55 | `mikrocontroller` | Mikrocontroller mit Sensoren und Aktoren | S | 7–13 | Virtueller Mikrocontroller mit LED-Feld, Tastern, Licht- und Temperatursensor, Motor; blockbasiert programmieren (Kern aus Nr. 2); Messwerte als Liste und Diagramm; Schwellwert-Steuerung; Ausblick Internet der Dinge. | Ausgabe; Eingabe und Sensoren; Messwerte; Steuern und Regeln; Internet der Dinge | `physical-computing` | BY Inf13 5; BE/BB 3.2, 3.9; HB 3.1, 3.3; HH W1, W6; MV 8.1, 9.1; RP ISN.1; SN 10.W, GK8, LK7 (8) |

## Welle 5 – Netze, Sicherheit, KI und Gesellschaft (17)

Vertiefung zu Welle 1: weitere Netz- und Kryptothemen, weitere Lernverfahren, Datenschutz. Datenschutz ist sehr verbreitet, als Simulation aber schwächer; darum hier.

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 56 | `schichtenmodell` | Protokolle und Schichtenmodell | N | 9–13 | Nachricht wandert durch Anwendungs-, Transport-, Internet- und Netzzugangsschicht und wird jeweils verpackt; TCP mit Bestätigung gegen UDP; Paketverlust. | Schichten und Verpacken; TCP und UDP; Verlust und Wiederholung | `schichtenmodell` | BY Inf11 3; BE/BB in-Z1, in-3.1; HH M2; HE T2.1; MV 6.2, Q5.1; NI 12–13 LF2.3; SN 9.3, GK3, LK7; ST 10.2.2; TH 2.1.6 (10) |
| 57 | `netzwerk-adressen` | Adressen im Netz: IP, MAC und Subnetz | N | 8–13 | Heimnetz aufbauen (Switch, Router, WLAN); IP-Adresse und Subnetzmaske, MAC-Adresse; Ping; Weg im eigenen Netz und nach draußen. | Heimnetz; IP und Subnetz; MAC und Switch; Ping | `adressen-dns`, `netze-topologie` | BY Inf11 3; HB 1.2; HH M2; HE T2.1; MV 9.3, Q5.1; NI 11 LF2.3; SN 8.2, 9.3, GK3, LK7; ST 10.2.2 (8) |
| 58 | `transposition` | Transposition: die Skytale | N | 5–11 | Text um einen Stab wickeln, Stabdicke als Schlüssel; Zeilen-Spalten-Transposition; Unterschied zu Substitution. | Skytale; Zeilen und Spalten; Vergleich mit Substitution | `transposition` | NI 11 LF2.1; NW IF1.2; SL 8.1.2, E4, H7 (3) |
| 59 | `haeufigkeitsanalyse` | Codes knacken: Häufigkeitsanalyse | N | 7–13 | Buchstabenhäufigkeit im Geheimtext gegen Deutsch oder Englisch; monoalphabetische Substitution Buchstabe für Buchstabe knacken; Grenzen bei kurzen Texten. | Häufigkeiten; Knacken; kurze Texte | `kryptoanalyse` | BY Inf11 2; HH W2; NI 11 LF2.1; SL 8.1.3, E5; SN LK8 (5) |
| 60 | `vigenere` | Vigenère und Kasiski-Test | N | 8–13 | Schlüsselwort über den Text legen, Vigenère-Quadrat; Häufigkeitsanalyse versagt; Kasiski-Test findet die Schlüssellänge; Alberti-Scheibe als Einstieg. | Verschlüsseln; Vigenère-Quadrat; Kasiski-Test | `vigenere`, `kryptoanalyse` | BY Inf11 2; HB 2.2; HH W2; NI 12–13 LF2.1; SL 8.1.2, E5, H7; SN 8.W (6) |
| 61 | `one-time-pad` | XOR und One-Time-Pad | N | 10–13 | Bits mit XOR verknüpfen, zweimal XOR gibt den Klartext; Zufallsschlüssel so lang wie die Nachricht; warum Wiederverwenden den Schlüssel verrät. | XOR; One-Time-Pad; Schlüssel wiederverwendet | `one-time-pad` | MV Q5.2; SL E4; SN LK8 (3) |
| 62 | `diffie-hellman` | Schlüsseltausch nach Diffie-Hellman | N | 11–13 | Farbmischbild und dieselbe Rechnung mit kleinen Zahlen (modulo); gemeinsames Geheimnis ohne Übertragung; Angriff durch einen Mann in der Mitte. | Farben mischen; Rechnung modulo; Mann in der Mitte | `rsa-dh` | SL H6, H7; SN LK8 (2) |
| 63 | `rsa` | RSA am kleinen Beispiel | N | 11–13 | Primzahlen wählen, Schlüssel erzeugen (euklidischer Algorithmus), ver- und entschlüsseln, signieren; schnelles Potenzieren; Faktorisieren als Angriff. | Schlüssel erzeugen; Ver- und Entschlüsseln; Signieren; Angriff | `rsa-dh`, `asymmetrisch` | SL H6, H7; SN LK8 (2) |
| 64 | `hashwert-signatur` | Hashwerte und digitale Signatur | N | 9–13 | Kleine Änderung, ganz anderer Hashwert (Lern-Hashfunktion, als solche gekennzeichnet); Integrität prüfen; Signatur und Zertifikat als Kette; Passwörter als Hash speichern. | Hashwert; Integrität; Signatur; Zertifikat | `signatur-hash` | BY Inf11 2; HE T5; MV Q5.2; NI 12–13 LF2.1; RP ID.2; SL H6; SN GK4 (7) |
| 65 | `passwoerter` | Sichere Passwörter | N | 5–13 | Zeichenvorrat hoch Länge, Brute-Force-Dauer bei angenommener Rechenleistung (Annahme sichtbar); Wörterbuchangriff; Zwei-Faktor-Anmeldung als Ablauf. | Anzahl Möglichkeiten; Angriffsdauer; Wörterbuch; Zwei-Faktor | `passwoerter` | BY Inf12 6, Inf13 3; BE/BB 3.3; MV 7.2; NW IF5.2; RP IMG.1, ISN.3; SL 7.2.4, 8.1.5; SN 8.2, 9.3, GK4; TH 2.1.1 (9) |
| 66 | `phishing` | Gefahren erkennen: Phishing und Schutzziele | N | 7–13 | Erfundene Nachrichten und Adressen untersuchen (keine echten Marken): Absender und Domain zerlegen, Warnzeichen finden; Schutzziele Vertraulichkeit, Integrität, Verfügbarkeit, Authentizität zuordnen; Backup. | Adressen prüfen; Warnzeichen; Schutzziele | `it-sicherheit` | BY NT7 2.2, Inf12 6; BE/BB 3.3; SL 7.2.4, 8.1.1; SN GK4; ST 10.2.2 (6) |
| 67 | `datenspuren` | Datenspuren und Datenschutz | N | 6–13 | Mit erfundenen Personen: harmlose Einzelangaben (Postleitzahl, Geburtstag, Geschlecht) verknüpft machen eine Person erkennbar; Cookies verfolgen über Seiten; Datensparsamkeit wirkt. | Verknüpfen; Verfolgen; Datensparsamkeit | `datenschutz`, `datenanalyse` | BY NT7 2.2, Inf9 4, Inf10 1; BE/BB 3.3, in-Z1; HB 4.2; HH M4, MVS; HE T2.3; MV 6.2; NI 11 LF2.2, 12–13 LF2.2; NW IF5.2; RP IMG.1; SL 9.1.1; SN 8.2, LK9; ST K4 (13) |
| 68 | `klassifikation` | Trainieren und Testen: Daten machen die KI | N | 7–13 | Daten in Training und Test teilen, Genauigkeit und Fehlerarten (Konfusionsmatrix), zu wenige oder einseitige Daten führen zu Verzerrung (Bias); Wirkung auf einen einfachen Klassifikator. | Training und Test; Fehlerarten; Verzerrung | `klassifikation-daten` | BY Inf11 4; HB 3.1, 3.3; HH M5; RP ID.3; SL 8.4.1, 9.2.1, 9.2.2; SN 9.2, GK5, LK9, LK10 (6) |
| 69 | `naechste-nachbarn` | k-nächste Nachbarn | N | 9–13 | Punkte im Merkmalsraum, neuer Punkt wird nach Mehrheit der k Nachbarn eingeordnet; Wahl von k und Abstandsmaß; Entscheidungsgrenze. | Nachbarn finden; k wählen; Entscheidungsgrenze | `knn` | BY Inf11 4; SN LK10 (2) |
| 70 | `k-means` | Gruppen finden mit k-Means | N | 9–13 | Unbeschriftete Punkte, Zentren setzen, zuordnen, verschieben, wiederholen; Einfluss von Startwerten und k. | Schritt für Schritt; Startwerte; Wahl von k | `unueberwachtes-lernen` | BY Inf13 4; HH M5; SN 9.2, LK10 (3) |
| 71 | `sprachmodell` | Sprachmodell: das nächste Wort | N | 8–13 | n-Gramm-Wahrscheinlichkeiten aus einem kleinen Textkörper zählen, Text erzeugen mit Auswahlstrategien (wahrscheinlichstes Wort, Zufall, Temperatur); erfundene Fakten (Halluzination); Vergleich mit großen Modellen nur beschreibend. | Zählen; Text erzeugen; Auswahlstrategie; Grenzen | `sprachmodelle` | RP AL.2; SL 10.3.1 (2) |
| 72 | `spielbaum` | Spielbäume: NIM und Tic-Tac-Toe | N | 7–11 | Gegen den Rechner spielen, Spielbaum aufklappen, Gewinnstellungen markieren; Minimax als Vertiefung; Mensch oder Maschine (Turing-Test-Bezug). | Spielen; Spielbaum; Gewinnstrategie; Minimax | `spielbaum` | SL 7.4.1 (1) |

## Welle 6 – Wahlthemen und Vertiefung (11)

Themen aus nur einem bis vier Ländern, meist Wahl oder Leistungskurs. Bewusst schlank (Stufe N, zwei bis drei Ansichten). Bauen nach Entscheidung der Projektleitung (offene Frage 7).

| Nr. | ID | Titel | Prio | Klasse | Kurzbeschreibung | Ansichten | Themen | Länder-Lernbereiche (Länder) |
|---|---|---|---|---|---|---|---|---|
| 73 | `scheduling` | Prozesse und Scheduling | N | 9–13 | Prozesse mit Ankunfts- und Rechenzeit; FCFS, kürzester zuerst, Round Robin als Zeitstrahl; Warte- und Antwortzeiten vergleichen. | Zeitstrahl; Strategien; Kennzahlen | `betriebssystem` | BY Inf12 5; ST 9.2.2 (2) |
| 74 | `synchronisation` | Nebenläufigkeit und Synchronisation | N | 12–13 | Zwei Threads auf gemeinsamem Konto: verlorene Aktualisierung; Sperre bzw. Monitor; Semaphor; Verklemmung am Betriebsmittelgraph. | Wettlauf; Monitor; Semaphor; Verklemmung | `betriebssystem` | BY Inf12 5 (1) |
| 75 | `https-hybrid` | Hybride Verschlüsselung und HTTPS | N | 10–13 | Sitzungsschlüssel symmetrisch, Austausch asymmetrisch; Ablauf einer gesicherten Verbindung vereinfacht; Transport- gegen Ende-zu-Ende-Verschlüsselung. | Hybrides Prinzip; gesicherte Verbindung; Ende-zu-Ende | `hybrid-tls` | HE T5; MV Q5.2; SL H6; SN GK3 (4) |
| 76 | `blockchiffre` | Moderne Blockchiffren (vereinfacht) | N | 12–13 | Vereinfachte Blockchiffre mit Runden aus Ersetzen, Vertauschen und XOR mit dem Rundenschlüssel; Lawineneffekt. Kein Nachbau eines echten Standards, als Lernmodell gekennzeichnet. | Runden; Lawineneffekt; Betriebsart | `blockchiffren` | NI 12–13 LF2.1; SN LK8 (2) |
| 77 | `lineare-regression` | Lernen als Kurvenanpassung: lineare Regression | N | 10–13 | Gerade durch Punkte, Fehlerquadrate sichtbar, Gradientenabstieg Schritt für Schritt; Vorhersage und Grenzen. | Fehler sehen; Gradientenabstieg; Vorhersage | `regression` | SN GK8, LK10 (1) |
| 78 | `wissensbasis` | Wissensbasis und Schlussfolgern | N | 10–13 | Fakten und Regeln (Stammbaum, Tierbestimmung), Anfragen, Vorwärts- und Rückwärtsverkettung schrittweise; Bezug zur logischen Programmierung. | Fakten und Regeln; Anfrage; Schlussfolgern | `wissensbasen`, `paradigmen` | BY Inf13 4; MV 10.1 (2) |
| 79 | `quantenbit` | Quantenbits (Einführung) | N | 11–13 | Ein und zwei Qubits als Wahrscheinlichkeitsbild, einfache Gatter, Messung; Grenzen der Veranschaulichung. Fachlich als Entwurf, vor dem Bau mit Physik abstimmen. | Ein Qubit; Gatter; Messung | `quanteninformatik` | SN LK12 (1) |
| 80 | `3d-modellierung` | 3D-Modellierung aus Grundkörpern | N | 7–10 | Quader, Zylinder, Kugel verschieben, skalieren, vereinigen und abziehen; Polygonnetz; Schichten für den 3D-Druck. | Grundkörper; Verknüpfen; Netz und Schichten | `modellierung-3d` | HH W4, W5; SN 10.W, LK12 (2) |
| 81 | `digitaler-fussabdruck` | Energie und CO₂ digitaler Systeme | N | 7–13 | Abschätzen mit sichtbaren Annahmen: Streaming, Rechenzentrum, Gerätenutzung gegen Herstellung. Werte nur mit Quelle; Entwurf, bis Quellen festgelegt sind. | Nutzung; Herstellung; eigene Annahmen | `nachhaltigkeit` | HE T1.3; RP IMG.1; SL 7.2.4; SN GK1 (4) |
| 82 | `rechenmaschinen` | Rechenmaschinen der Geschichte | N | 5–10 | Abakus, Napiers Rechenstäbchen, Staffelwalze und ein Relais-Addierer bedienen; Zeitleiste der Rechentechnik. | Abakus; mechanisch; Relais; Zeitleiste | `geschichte` | BE/BB 3.6; HE T1.1; SN 7.W (4) |
| 83 | `steganografie` | Steganografie: versteckte Botschaften | N | 7–10 | Nachricht im niederwertigsten Bit eines Pixelbilds verstecken und wieder auslesen; Unterschied zu Verschlüsselung. | Verstecken; Auslesen; Vergleich mit Verschlüsselung | `steganografie` | HB 2.2; HH W2 (2) |

## Vorhandenes zuordnen

Diese Simulationen und Kurs-Lektionen gibt es schon. Sie passen als Ergänzung zu Informatik-Lernbereichen (nur genannt, im Einzelnen noch nicht geprüft). Ob ein Informatik-Länderlehrplan auf Simulationen anderer Fächer und auf Kurs-Lektionen verweisen darf, ist eine offene Frage (siehe unten).

| Vorhanden | passt zu | Länder-Lernbereiche |
|---|---|---|
| Mathe `stellenwerte` | Einstieg vor `binaerzahlen` (Bündeln im Zehnersystem) | NW IF1.1, TH 2.1.3 |
| Mathe `primfaktoren` | Primzahlen und ggT für `rsa` | SL H6, H7; SN LK8 |
| Mathe `zaehlprinzip` | Schlüsselraum, Brute Force (`passwoerter`, `caesar`) | BY Inf13 3; SL 8.1.3 |
| Mathe `termbaum` | Baum als Struktur (`binaerbaum`, `grammatiken`) | BY Inf12 3; SN LK6 |
| Mathe `diagramme`, `boxplot` | Datenvisualisierung | SN GK5, LK9 |
| Mathe `uebergangsmatrizen` | Markov-Kette als Hintergrund zu `sprachmodell` | SL 10.3.1 (Vertiefung) |
| Physik `reihe-parallel` | Einstieg in `logikgatter` (UND als Reihe, ODER parallel) | RP ISN.2; ST 9.2.2 |
| Physik `diode-transistor` | Transistor als Schalter | BY Inf12 4 |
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

## Offene Fragen an die Projektleitung

1. **Verweise über Fachgrenzen:** Dürfen Informatik-Lernbereiche auf Mathe-, Physik-Simulationen und auf Lektionen des KI-Kurses verweisen? Sonst bleiben z. B. HB 4.1, NW IF5.1 und SL 7.1.4 Lücken.
2. **Lehrsprache:** deutsche Schlüsselwörter (`wenn`, `solange`) mit englischer Umschaltung, oder Python-nahe Schreibweise? Feldindex ab 0 (wie Python und Java) oder ab 1 (wie manche Struktogramme)? Vorschlag in `QUALITAET-INFORMATIK.md` Abschnitt 2.2.
3. **Gattersymbole:** IEC-Rechtecke als Standard und amerikanische Formen umschaltbar?
4. **Byte-Einheiten:** kB = 1000 B und KiB = 1024 B getrennt (Norm), obwohl manche Schulbücher KB = 1024 B schreiben?
5. **Fehlende Quellen:** BW und SH ganz; Oberstufe für HB, HH, HE, NW, RP, TH; Sek. I für NI; NW Wahlpflicht 7–10; TH 7–10; RP Stufen 5–8. Sollen sie nachgeliefert werden, bevor die Bereiche in `src/curriculum/informatik.ts` festgelegt werden?
6. **Mindestmaße:** Zahlen aus Chemie übernehmen (Entwurf in `QUALITAET-INFORMATIK.md` Abschnitt 1) oder für kleine Sek.-I-Themen niedriger ansetzen?
7. **Welle 6:** Wahlthemen (Quantenbits, 3D-Modellierung, CO₂-Abschätzung, Rechenmaschinen) bauen oder vorerst offen lassen? Quantenbits und CO₂-Werte brauchen fachliche Zweitprüfung.
8. **Anwendungszeilen:** MV 5.3, 6.3, 9.2 und SN LK5 in den Länderdateien als `method` markieren?
9. **Mathe-Lücken SL 8.6 und 8.7** mit Informatik-Simulationen schließen?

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
| Inf11 1s | `pseudocode-werkstatt`, `listen`, `sortieren`, `huffman`, `dijkstra` |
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
| Inf13 3 | `laufzeit`, `passwoerter`, `halteproblem`, `turingmaschine`, `handlungsreisender`, `mergesort-quicksort` |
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
| 8.2 | `tabellenkalkulation`, `sortieren` |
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
| Q2.2 | `sortieren`, `mergesort-quicksort`, `laufzeit`, `rekursion` |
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
| 11 LF1.1 | `struktogramm`, `pseudocode-werkstatt`, `roboter-programmieren` |
| 11 LF1.2 | `pseudocode-werkstatt` |
| 11 LF2.1 | `transposition`, `caesar`, `haeufigkeitsanalyse` |
| 11 LF2.2 | `datenspuren` |
| 11 LF2.3 | `binaerzahlen`, `zeichencodierung`, `pixelgrafik`, `internet-weg`, `netzwerk-adressen` |
| 12–13 LF1.1 | `pseudocode-werkstatt`, `laufzeit`, `rekursion`, `mergesort-quicksort` |
| 12–13 LF1.2 | `objekte-klassen` |
| 12–13 LF1.3 | `listen`, `suchen`, `sortieren`, `stapel-schlange`, `binaerbaum` |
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

### RP – Rheinland-Pfalz (Entwurf)

| Code | Simulationen |
|---|---|
| AL.1 | `pseudocode-werkstatt`, `roboter-programmieren` |
| AL.2 | `kuenstliches-neuron`, `sprachmodell` |
| IMG.1 | `digitaler-fussabdruck`, `passwoerter`, `datenspuren` |
| ISN.1 | `mikrocontroller` |
| ISN.2 | `logikgatter`, `addierer`, `flipflop` |
| ISN.3 | `passwoerter`, `kuenstliches-neuron` |
| ID.1 | `datenbank-tabellen`, `er-modell`, `sql-abfragen` |
| ID.2 | `caesar`, `asymmetrische-verschluesselung`, `hashwert-signatur` |
| ID.3 | `klassifikation`, `zeichencodierung` |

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
| H3 | `suchen`, `sortieren`, `mergesort-quicksort` |
| H4 | `binaerbaum`, `listen`, `stapel-schlange` |
| H5 | `laufzeit`, `handlungsreisender` |
| H6 | `diffie-hellman`, `rsa`, `hashwert-signatur`, `https-hybrid` |
| H7 | `transposition`, `caesar`, `vigenere`, `diffie-hellman`, `rsa` |
| H8 | `endliche-automaten`, `nea-dea`, `grammatiken`, `automat-mit-ausgabe` |
| H9 | `turingmaschine`, `halteproblem` |
| H10 | `graphen`, `dijkstra`, `handlungsreisender` |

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
| LK2 | `listen`, `stapel-schlange`, `binaerbaum`, `rekursion`, `dijkstra`, `sortieren`, `mergesort-quicksort` |
| LK3 | `laufzeit`, `suchen`, `sortieren`, `halteproblem` |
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
| 10.1.2 | `pseudocode-werkstatt`, `struktogramm`, `sortieren`, `caesar`, `suchen` |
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
