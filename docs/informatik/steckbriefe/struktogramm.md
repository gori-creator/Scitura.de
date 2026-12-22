# Struktogramm, Programmablaufplan und Pseudocode (struktogramm) – Standard

Klassenstufen: 6–13 · Länder: BY NT7 2.3; BW 7.2, BF4, LF4; BE/BB 3.5, in-Z2; HB 3.2, Q2; HH M3; HE T3.2, E.3; MV 10.2, Q2.1; NI S3.1, S3.2, 11 LF1.1; NW IF2.1, WP2, EF2; RP LT1, GF4; SL 7.3.1, 8.2.1; SH A1; SN 8.1; ST 10.1.2; TH W2.3, E3.2 (16; H9.1 aus dem Plan gibt es in den erfassten Daten nicht, W2.3 deckt Klasse 9 ab) (aus `docs/INFORMATIK-PLAN.md`) · Themen: `darstellung-algorithmen`, `variablen-datentypen` · Baut auf `pseudocode-werkstatt` (Nr. 3) auf.

## Lernziele

1. Denselben Algorithmus in Pseudocode, Struktogramm und Programmablaufplan wiedererkennen.
2. Sequenz, Verzweigung und Schleife in jeder Darstellung lesen und benennen.
3. Einen Algorithmus schrittweise ausführen und eine Belegungstabelle führen.
4. Ein Struktogramm aus Bausteinen zusammensetzen und mit Testfällen prüfen.
5. Vor- und Nachteile der Darstellungen nennen.

## Vereinbarungen

- Struktogramm nach DIN 66261 (Nassi-Shneiderman), Programmablaufplan mit den Sinnbildern nach DIN 66001.
- Text in allen Darstellungen in der Lehrsprache (Python-nah). Die erste Zeile nennt die Eingabe als Kommentar.
- Verzweigung: „ja“ links, „nein“ rechts. `elif` erscheint als Verzweigung im Nein-Zweig.
- Die `for`-Schleife steht im Programmablaufplan als Raute „i in range(…)?“: Solange es noch einen Wert gibt, läuft der Körper. Andere Bücher zeichnen Startwert, Prüfung und Erhöhen einzeln.
- Die Bedingung einer Schleife wird vor jedem Durchlauf geprüft (kopfgesteuert). Fußgesteuerte Schleife und Mehrfachauswahl stehen nur im Lernmaterial; die Lehrsprache kennt sie nicht.
- Belegungstabelle: eine Zeile je Schritt, geänderte Werte fett und mit Punkt markiert.
- Bauen: Jede Anordnung ist richtig, die alle Testfälle besteht, nicht nur die Musterlösung.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ein Struktogramm ist ein anderes Programm als der Code.“ | „Drei Darstellungen“: Antippen eines Teils hebt dieselbe Stelle überall hervor. |
| „Beide Zweige einer Verzweigung werden nacheinander ausgeführt.“ | „Ausführen“, Fahrkarte: Nur ein Zweig leuchtet auf, der andere wird übersprungen. |
| „Die Schleife hört sofort auf, wenn die Bedingung falsch wird.“ | „Ausführen“, Collatz-Folge ab 6: n wird 1, trotzdem wird z noch erhöht. Erst dann wird wieder geprüft. |
| „Die Bedingung wird so oft geprüft, wie die Schleife läuft.“ | Zähler: Prüfungen = Durchläufe + 1. |
| „Was unter der Schleife steht, gehört zur Schleife.“ | „Bauen“: `print(s)` in der Schleife gibt jede Zwischensumme aus, der Testfall schlägt fehl. |
| „Die Reihenfolge der Anweisungen ist egal.“ | „Bauen“, Tauschen: `a = b` vor `h = a` verliert einen Wert. |

## Ansichten (`mode`)

- `formen` – **Drei Darstellungen:** Pseudocode, Struktogramm, Programmablaufplan; Antippen hebt zusammengehörige Teile hervor.
- `ablauf` – **Ausführen:** Schritt für Schritt mit eigenen Eingaben, Belegungstabelle und Zählern.
- `bauen` – **Bauen:** acht Aufträge, Bausteine einsetzen, mit Testfällen prüfen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Rechteck a = 12, b = 8: Umfang 40, Fläche 96.
- Euclidean Algorithm 12, 8: zwei Durchläufe (12, 8 → 8, 4 → 4, 0), Ausgabe 4; die Bedingung wird dreimal geprüft.
- Summe bis n = 12: 78, zwölf Durchläufe.

## Verwendete Kern-Bausteine

Lehrsprache (Parser, Interpreter, Ereignisse), Drucker für Ausdrücke, Code-Feld, `fill`.

## Bilder

17 Fotos: neun schon vorhanden und übernommen (eierkarton, fliesen, bausteine, spielwuerfel, notizblock, lupe, sanduhr, puzzle, abakus), acht neue und das Titelbild als 9 Fotos aus anderen Simulationen übernommen, 8 neue und das Titelbild bestellt: Runde 52 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken. Beide Diagramme zeichnet die Simulation selbst.

## Modellgrenzen, die genannt werden

- Große Programme werden in beiden Diagrammen schnell unübersichtlich; dafür gibt es Funktionen und eigene Diagramme je Funktion.
- Ein Programmablaufplan erlaubt Sprünge, die ein Struktogramm nicht darstellen kann.
- Testfälle zeigen Fehler, beweisen aber nicht die Richtigkeit.
