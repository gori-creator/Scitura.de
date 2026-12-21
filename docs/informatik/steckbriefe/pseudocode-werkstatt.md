# Programmieren Schritt für Schritt (pseudocode-werkstatt) – Schwerpunkt

Klassenstufen: 8–13 · Länder: BY Inf9 3, Inf11 1s; BW 8.2, 9.2, B9.2, 10.1, BF4, LF4; BE/BB 3.5, in-Z2; HB Q3; HH M3; HE T3.1, T3.2, T3.3, E.3; MV 10.2, Q2.1; NI S3.1, S3.2, 11 LF1.1, 11 LF1.2, 12–13 LF1.1; NW WP1, WP2, EF2; RP AL.1, GF4; SL 8.2.1, 10.1.1, E3; SH A1, A2, A3, AD2; SN 10.1, GK2; ST 10.1.2; TH H9.1, W2.3, E3.2, Q4.3 (aus `docs/INFORMATIK-PLAN.md` Nr. 3) · Niveau: Sek I (Variablen, Verzweigung, Schleifen, Tracetabelle, Grundaufgaben) und Sek II (Listen, Zeichenketten, Funktionen mit Rückgabe, Rekursion, Testfälle, erhöhte Aufgaben)

Der Name `pseudocode-werkstatt` stammt aus dem Plan; die Sprache ist die Python-nahe Lehrsprache des Kerns (`docs/agenten/AUFTRAG-INFORMATIK-SITZUNG.md`), kein freier Pseudocode.

## Lernziele

1. Ein kurzes Programm mit **Variablen, Zuweisung, Verzweigung und Schleifen** lesen, schreiben und ausführen; die Ausgabe vorhersagen.
2. Den Ablauf in einer **Tracetabelle** (Zeile, Variablen, Bedingung, Ausgabe) Schritt für Schritt verfolgen und selbst aufschreiben.
3. Mit **Listen und Zeichenketten** arbeiten: Index ab 0, `len`, Durchlaufen mit `for`, `append`.
4. **Funktionen** mit Parametern und **Rückgabewert** festlegen und aufrufen; den Unterschied zwischen `print` und `return` erklären; den **Aufrufstapel** bei verschachtelten und rekursiven Aufrufen deuten.
5. Programme mit **Testfällen** (Eingabe → erwartete Ausgabe) prüfen, Fehlermeldungen lesen und Fehler gezielt finden (Randfälle: 0, leere Liste, negative Zahlen).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „`x = x + 1` ist eine falsche Gleichung.“ | Tracetabelle und Variablenliste: alter Wert → neuer Wert; Satz „x war 3, bekommt jetzt 4 (Zuweisung, keine Gleichung)“. |
| „`b = a + 1` merkt sich die Rechnung; ändert sich `a`, ändert sich `b`.“ | Beispiel „Variablen“: Nach `a = 10` bleibt `b` in der Tracetabelle unverändert; nur die Zeile mit der Zuweisung ändert eine Variable. |
| „`range(1, 5)` geht bis 5.“ / „Listen beginnen bei Index 1.“ | Tracetabelle zeigt `i` = 1, 2, 3, 4; Aufgabe zum Zählen der Durchläufe; Zugriff `liste[len(liste)]` meldet „Index 3 liegt außerhalb … (Index ab 0)“. |
| „`print` in einer Funktion gibt das Ergebnis zurück.“ | Übung „double“: Das Startprogramm druckt statt zurückzugeben; die Testfälle zeigen „erhalten: None“, obwohl die Zahl in der Ausgabe steht. |
| „Ein Programm, das bei einem Beispiel stimmt, ist richtig.“ | Testfälle mit Randfällen: `max_value` mit `best = 0` besteht `[3, 7, 2]`, scheitert an `[-5, -2, -9]`; `sum_to` mit `range(1, n)` scheitert an allen Fällen außer 0 und 1. |
| „Die Variable in der Funktion ist dieselbe wie außen.“ | Variablenliste trennt Hauptprogramm und Funktion (`n (sum_to)`), Aufrufstapel zeigt jede Ebene; nach der Rückkehr verschwinden die lokalen Variablen. |
| „`7 // 2` ist 3,5“, „`-7 // 2` ist −3“. | Übung und Beispiel zu Ganzzahldivision und Rest: `17 // 5 = 3`, `17 % 5 = 2`, `-7 // 2 = -4` (abgerundet). |
| „Rekursion läuft im Kreis.“ | Beispiel `factorial(4)`: Der Aufrufstapel wächst auf fünf Ebenen und baut sich mit den Rückgabewerten 1, 1, 2, 6, 24 wieder ab. |

## Algorithmen und Modell

Lehrsprache des Kerns (`src/sim-core/info/lang/`): Zahlen (ganze und Kommazahlen), Wahrheitswerte, Zeichenketten, Listen, `if`/`elif`/`else`, `while`, `for … in range(…)`, `for … in liste/text`, `break`, `continue`, `def`, `return`, eingebaute Funktionen `print`, `len`, `range`, `abs`, `min`, `max`, `int`, `float`, `str`, `bool`, `round`, `sum`, `list`; Methoden `append`, `pop`, `insert`, `index`, `count`, `upper`, `lower`.

**Ablauf:** Das Programm läuft einmal vollständig im Modell (`model.ts`, reine Funktion) und zeichnet jeden Schritt auf (Kern: `StepRecorder`): Zuweisung (alt → neu, Bereich), Listenänderung, geprüfte Bedingung mit Ergebnis, Schleifendurchlauf, Aufruf mit Argumenten, Rückkehr mit Wert, Ausgabe. Daraus entstehen Variablenliste, Aufrufstapel und **Tracetabelle** (eine Zeile je Zuweisung, Bedingung, Ausgabe oder Rückgabe; in einer Zeile steht nur der geänderte Wert, wie auf Papier).

**Aufruf nach dem Programm:** Optional ein Ausdruck (z. B. `max_value([3, 7, 2])`), der nach dem Programm ausgewertet wird; sein Wert erscheint als „→ 7“.

**Testfälle:** Für jede Übung eine Funktion mit Kopf und 3–5 Testfällen `aufruf → erwartet`. Jeder Fall läuft in einem frischen Interpreter (Programm, dann Aufruf); verglichen wird die Textdarstellung (`repr`) des Rückgabewerts. Ergebnis je Fall: bestanden, falsch (erwartet/erhalten), Fehler (Meldung mit Zeile).

**Grenzen:** 10 000 Schritte („angehalten nach 10000 Schritten“), Aufruftiefe 50, Listen 1000 Elemente, Texte 1000 Zeichen, Ausgabe 500 Zeilen, Programm im Link 4000 Zeichen.

## Ansichten (`mode`)

- **Programm schreiben** (`schreiben`): Programm als Text (oder Blöcke, Schalter `ed`), Ausgabe, Fehlermeldung mit Zeile, Zähler (Zeilen, Schritte). Beispielprogramme zum Laden. Standard.
- **Schritt für Schritt** (`ablauf`): Code mit hervorgehobener Zeile, Tracetabelle, Variablen (alt → neu), Aufrufstapel, Ausgabe, Satz je Schritt; optional Aufruf nach dem Programm (`call`).
- **Testen** (`testen`): Übung mit Aufgabe und Funktionskopf, Editor, Testfälle als Tabelle (✓/✗, erwartet, erhalten); „Testfall im Ablauf ansehen“ öffnet den ersten fehlschlagenden Fall Schritt für Schritt.
- **Üben** (`ueben`): Vorhersage-Aufgaben auf zwei Niveaus mit Lösungsweg.

## Interaktion

- Text-Editor mit automatischer Einrückung (Enter nach „:“), Fehler sofort mit Zeile; Blöcke als zweite Ansicht desselben Programms.
- Vor, Zurück, Anfang, Ende, Abspielen mit Tempo; Tastatur wie im Kern.
- Programm, Beispiel, Übung und Aufruf stehen im Link; beim Öffnen wird nichts ausgeführt, bevor die Ansicht zeichnet (das Programm läuft im Modell mit Schrittgrenze).

## Beispiele (`presets`, mindestens 8)

Variablen und Zuweisung (Tausch), Summe mit `while`, Quadratzahlen mit `for`, Notenstufen mit `if`/`elif`/`else`, Maximum einer Liste, Vokale zählen (Zeichenkette), Funktion mit Rückgabe und Aufrufstapel, Rekursion (`factorial`), Euclidean algorithm (ggT), Primzahlen bis 30, Fehler lesen (Index außerhalb), Endlosschleife (Schrittgrenze), Testen: `max_value` mit Randfall.

## Übungen mit Testfällen (`testen`)

`double`, `sum_to`, `max_value`, `count_char`, `is_even`, `reverse`, `average`, `factorial`, `is_prime`, `count_vowels`, `index_of`, `grade`. Jede Übung: Aufgabe, Startprogramm mit typischem Fehler, Musterlösung (im Test: besteht alle Fälle; das Startprogramm besteht nicht alle).

## Aufgaben

- **Grundniveau:** Ausgabe nach Zuweisungen; Wert einer Variablen nach einer Folge von Zuweisungen; Zahl der Durchläufe von `range(a, b)`; Ausgabe einer `while`-Summe; `//` und `%`; welcher Zweig von `if`/`elif`/`else` läuft.
- **Erhöhtes Niveau:** Zeichen an Index k; Liste nach `append`/`pop`; Rückgabewert einer Funktion; Fehlerzeile finden; Wert in der Tracetabelle nach k Durchläufen; Zahl der Aufrufe bei Rekursion.

## Prüfwerte (von Hand gerechnet)

- `sum_to(4)` = 10, `sum_to(10)` = 55, `sum_to(0)` = 0.
- `max_value([3, 7, 2])` = 7, `max_value([-5, -2, -9])` = −2.
- `count_vowels("Informatik")` = 4 (I, o, a, i).
- `factorial(5)` = 120, `factorial(0)` = 1; `factorial(4)`: 5 Aufrufe, größte Tiefe 5.
- `17 // 5` = 3, `17 % 5` = 2, `-7 // 2` = −4; `round(2.5)` = 2 (Python rundet auf die gerade Zahl).
- Summe mit `for i in range(1, 5)`: `i` = 1, 2, 3, 4; `s` = 1, 3, 6, 10 (Tracetabelle mit 4 Zuweisungen an `s` nach `s = 0`).
- `ggt(48, 18)` = 6 (Euclidean algorithm: 48, 18 → 18, 12 → 12, 6 → 6, 0).
- Primzahlen bis 30: 2, 3, 5, 7, 11, 13, 17, 19, 23, 29 (10 Stück).
- `while True: pass` → „angehalten nach 10000 Schritten“.

## Verwendete Kern-Bausteine

Lehrsprache und Block-Editor (aus gori-creator/Scitura.de#785), Schritt-Player, Code-Feld, Rollen. Neu im Kern: keine Änderung geplant; Tracetabelle entsteht in der Simulation aus den Ereignissen des Interpreters.

## Modellgrenzen, die genannt werden

- Kleine Python-nahe Teilmenge, kein vollständiges Python: keine Klassen, keine Module, kein `input()` (Eingaben kommen über Parameter und Testfälle), keine Wörterbücher.
- Testfälle zeigen Fehler, beweisen aber nicht die Richtigkeit.
- Die Schrittgrenze ist eine Schutzgrenze, kein Beweis für eine Endlosschleife.

## Datenschutz und Daten

Alle Programme und Testfälle sind selbst geschrieben. Eingaben bleiben im Browser; gespeichert wird nur im Link, den die Person selbst teilt.

## Bilder

Bilderliste (Runde 24 in `docs/BILDER-WUNSCHLISTE.md`, Einträge mit Ersatzgrafik in `docs/BILDER.md`). Code, Tracetabelle, Variablen, Aufrufstapel und Testergebnisse bleiben gezeichnet; die Fotos sind Kacheln mit Alltagsbezug.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 1 | `schubladen.webp` | 512 × 384 | Programm schreiben: Beispiele „Variablen“, „Summe“, „Quadratzahlen“, „Notenstufen“ | Kästen mit Griff |
| 2 | `eierkarton.webp` | 512 × 384 | Programm schreiben: Beispiele mit Listen („Maximum“, „Primzahlen“) | Reihe von Mulden |
| 3 | `perlenkette.webp` | 512 × 384 | Programm schreiben: Beispiel „Vokale zählen“ (Zeichenkette) | Perlen auf einer Schnur |
| 4 | `matroschka.webp` | 512 × 384 | Programm schreiben: Beispiel „Rekursion“ | ineinander gezeichnete Umrisse |
| 5 | `lupe.webp` | 384 × 384 | Programm schreiben: Beispiele „Fehler lesen“, „Endlosschleife“ | Lupe |
| 6 | `notizblock.webp` | 512 × 384 | Schritt für Schritt: Kachel neben der Tracetabelle (breite Bühne) | Block mit Tabellenlinien |
| 7 | `tellerstapel.webp` | 384 × 384 | Schritt für Schritt: Kachel unter dem Aufrufstapel | gestapelte Ellipsen |
| 8 | `klemmbrett.webp` | 512 × 384 | Testen: Kachel neben der Aufgabe | Klemmbrett mit Haken |
| 9 | `zahnraeder.webp` | 512 × 384 | Programm schreiben: Beispiele „Funktion“, „Euclidean algorithm“ | zwei Zahnräder |

Titelbild: Runde 24 Nr. 10, bis dahin `thumb.svg`.
