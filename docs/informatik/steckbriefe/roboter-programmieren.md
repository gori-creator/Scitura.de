# Programmieren mit Blöcken: Roboter in der Miniwelt (roboter-programmieren) – Schwerpunkt

Klassenstufen: 5–10 · Länder: BY NT7 2.3; BW 7.2, 8.2; BE/BB 3.5; HB 3.1, 3.2, 3.3; HH M1; HE T3.1; MV 5.1, 6.1, 7.1; NI S3.2, S4.1, S4.3, 11 LF1.1; NW IF2.1, IF2.2, WP2; RP LT1, AL.1; SL 7.3.1; SH A1; SN 7.3, 8.1; ST 9.1.1; TH 2.1.2, H9.2.1, H9.2.2, W2.5.1, W2.5.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 2) · Niveau: Sek I (Blöcke, Levels 1–6, Grundaufgaben) und Übergang zur Textprogrammierung (Text-Ansicht, Variablen, eigene Befehle mit Parameter, Ablauf mit Variablentabelle, erhöhte Aufgaben)

## Lernziele

1. Einen Ablauf als **Folge von Anweisungen** (Sequenz) planen und mit Blöcken bauen; erkennen, dass der Roboter genau das tut, was dasteht, und an einer Wand mit einer Fehlermeldung stehen bleibt.
2. **Wiederholungen** einsetzen: zählergesteuert (`for i in range(n):`, als Block „repeat n“) und bedingt (`while …:`); die Zahl der Durchläufe bestimmen.
3. **Verzweigungen** mit **Sensoren** einsetzen (`if front_is_clear():` … `else:`) und den Unterschied zwischen `if` (einmal prüfen) und `while` (prüfen, solange wahr) erklären.
4. **Variablen** zum Zählen und Merken benutzen (`count = count + 1` als Zuweisung, nicht als Gleichung).
5. **Eigene Befehle** (Funktionen) mit und ohne Parameter festlegen und aufrufen (`def go(n):`), und so Programme kürzer und lesbarer machen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Der Roboter weiß, wohin er soll / versteht, was ich meine.“ | Der Roboter führt genau die Blöcke aus. Fehlt eine Drehung, läuft er gegen die Wand: Er bleibt stehen, der Block ist rot markiert (✗), die Meldung nennt Zeile und Grund („In Zeile 4 steht eine Wand vor dem Roboter“). |
| „Wenn das Programm in einer Welt klappt, ist es richtig.“ | Ab Level 5 hat jedes Level **mehrere Testwelten** (verschiedene Längen, Münzen an anderen Stellen). Ein Programm mit fester Zahl („repeat 5“) besteht Welt 1, scheitert an Welt 2; erst `while front_is_clear():` besteht alle. Die Ergebnisse stehen je Welt nebeneinander (✓/✗). |
| „`if` wiederholt den Block, solange die Bedingung gilt.“ | Ablauf: Bei `if` steht die Prüfung einmal in der Spur („vorne frei? ja → Block einmal“), bei `while` mehrmals; Level 6 und Aufgabe „if oder while“ zeigen den Unterschied an derselben Welt. |
| „`count = count + 1` ist eine falsche Gleichung.“ | Variablentabelle im Ablauf: alter Wert durchgestrichen, Pfeil, neuer Wert; Satz „count bekommt den Wert 2 + 1 = 3“. |
| „Ein eigener Befehl wird dort ausgeführt, wo er steht (bei `def`).“ | Ablauf: Beim `def` steht „Befehl turn_around festgelegt (noch nicht ausgeführt)“, der Roboter bewegt sich nicht; erst der Aufruf springt hinein, der Aufrufstapel zeigt „turn_around ← Hauptprogramm“. |
| „Eine Schleife macht das Programm schneller.“ | Zähler „Blöcke im Programm“ und „ausgeführte Befehle“ nebeneinander: Die Schleife verkürzt das Programm (5 statt 16 Blöcke), der Roboter führt aber gleich viele Befehle aus (16). |

## Algorithmen und Modell

Lehrsprache Python-nah (`docs/agenten/QUALITAET-INFORMATIK.md` 2.2). Die Blöcke sind eine Ansicht des Syntaxbaums; Text und Blöcke lassen sich jederzeit umschalten. Der Block „repeat n“ steht im Text als `for i in range(n):` (verschachtelt `j`, `k`).

**Roboter-Befehle** (eingebaute Funktionen ohne Rückgabewert):

| Befehl | Wirkung | Fehler |
| --- | --- | --- |
| `move()` | ein Feld in Blickrichtung | Wand oder Rand vor dem Roboter |
| `turn_left()`, `turn_right()` | Vierteldrehung | – |
| `pick()` | Münze aufheben (in den Beutel) | keine Münze auf dem Feld |
| `put()` | Münze aus dem Beutel ablegen | Beutel leer |
| `paint()` | Feld färben | – (schon gefärbt bleibt gefärbt) |

**Sensoren** (geben `True`/`False` zurück): `front_is_clear()`, `left_is_clear()`, `right_is_clear()`, `on_coin()`, `on_goal()`, `is_painted()`.

**Ablauf der Ausführung:** Das Programm läuft einmal vollständig im Modell (`model.ts`, reine Funktion) und zeichnet jeden Schritt auf (Kern: `StepRecorder`). Ein Schritt ist: eine ausgeführte einfache Anweisung, eine geprüfte Bedingung (`if`, `elif`, `while`) mit Ergebnis, ein Schleifendurchlauf mit neuem Wert der Zählvariablen, ein Aufruf und eine Rückkehr. Die Anzeige liest nur diese Schritte.

**Grenzen (Kern, Interpreter):** höchstens 2000 Schritte („angehalten nach 2000 Schritten“, nie „hält nicht“), Aufruftiefe 50, Listenlänge 1000, Text 1000 Zeichen, Programmtext im Link 2000 Zeichen.

**Gezählt wird:** Blöcke im Programm (Anweisungen im Syntaxbaum), ausgeführte Roboter-Befehle (`move`, `turn_*`, `pick`, `put`, `paint`), geprüfte Bedingungen, Schritte insgesamt.

**Erfolg eines Levels:** in **jeder** Testwelt gilt das Ziel des Levels (Zielfeld erreicht; alle Münzen eingesammelt; alle Zielfelder gefärbt und keine anderen; ausgegebene Zahl stimmt) und kein Fehler trat auf.

Beispiel-Lösungen (Level 3 und 5):

```
for i in range(4):
    move()
    turn_left()
    move()
    turn_right()
```

```
while front_is_clear():
    move()
```

## Ansichten (`mode`)

- **Programm bauen** (`bauen`): Welt mit Roboter, daneben der Editor (Blöcke oder Text, Schalter `ed`), Start/Schritt/Zurück; Ergebnis je Testwelt. Standard.
- **Schritt für Schritt** (`ablauf`): Welt, Programm als Text mit hervorgehobener Zeile, Variablentabelle (alt → neu), Aufrufstapel, Satz je Schritt; Vor, Zurück, Abspielen.
- **Welt bauen** (`welt`): eigene Welt durch Antippen der Felder (Wand, Münze, Ziel, Zielfarbe, Roboter), Größe bis 10 × 8; teilbar per Link.
- **Üben** (`ueben`): Vorhersage-Aufgaben (erst schätzen, dann ausführen) auf zwei Niveaus.

## Interaktion

- Blöcke aus der Palette in das Programm ziehen; Einfügemarke zeigt die Stelle (auch in Schleifen und Verzweigungen). Ohne Ziehen: Block antippen → wird an der Einfügemarke eingefügt (Handy, Tastatur).
- Block im Programm antippen → auswählen; Knöpfe „nach oben“, „nach unten“, „löschen“; Zahlen und Bedingungen im Block antippen → Auswahlliste bzw. Eingabe.
- Tastatur: Tab erreicht die Bühne, Pfeiltasten wählen Palette und Programmzeilen, Enter fügt ein bzw. wählt aus, Entf löscht, Alt + ↑/↓ verschiebt.
- Text-Ansicht: Eingabefeld mit Einrückung (Tab = 4 Leerzeichen); Fehler erscheinen sofort mit Zeile und Hinweis, die Blöcke übernehmen das Programm, sobald es fehlerfrei ist.
- Programm, Level und eigene Welt stehen im Link (kompakt, mit Längengrenze); beim Öffnen wird das Programm nur gelesen, nicht ausgeführt.

## Beispiele (`presets`, mindestens 8)

Level 1 „Geradeaus“, 2 „Um die Ecke“, 3 „Treppe“ (repeat), 4 „Münzreihe“ (repeat + pick), 5 „Bis zur Wand“ (while, 3 Testwelten), 6 „Münzen hier und da“ (if, 3 Testwelten), 7 „Quadrat malen“ (verschachtelte Schleifen), 8 „Münzen zählen“ (Variable + print), 9 „Kehrt marsch“ (eigener Befehl), 10 „Stufen“ (eigener Befehl mit Parameter), 11 „Labyrinth“ (while + if/elif/else, Rechte-Hand-Regel, 2 Testwelten), 12 „Freie Welt“. Dazu fertige Musterprogramme für die Lehrkraft (Treppe mit repeat, Labyrinth).

## Aufgaben

- **Grundniveau:** Wo steht der Roboter nach dem Programm? In welche Richtung schaut er? Wie oft wird `move()` ausgeführt? Welches der Programme erreicht das Ziel? In welcher Zeile stößt der Roboter an die Wand?
- **Erhöhtes Niveau:** Was gibt `print` aus? Wie oft wird die Bedingung der `while`-Schleife geprüft? `if` oder `while`: Wie viele Münzen sammelt das Programm? Wie viele Felder färbt die verschachtelte Schleife? Wie weit läuft der Roboter mit `go(n)`? Welches Programm besteht alle Testwelten?

## Prüfwerte (von Hand gerechnet)

- Level 3 Treppe mit Schleife: 5 Blöcke im Programm, 16 ausgeführte Befehle; als Sequenz 16 Blöcke, 16 Befehle.
- `for i in range(3):` mit zwei `move()` im Körper: 6 Aufrufe von `move()`.
- Drei Linksdrehungen von Osten aus: Norden, Westen, Süden (wie eine Rechtsdrehung).
- Level 5 mit Ganglänge 3, 5, 8: Schleifenkörper 3-, 5-, 8-mal; Bedingung 4-, 6-, 9-mal geprüft.
- `count = 0`, `for i in range(5): count = count + i`, `print(count)` → Ausgabe 10.
- `def go(n):` mit `go(1)`, `go(2)`, `go(3)`, `go(4)` → 10 Schritte nach vorn.
- Quadrat 4 × (3 · `paint()` + 3 · `move()` + `turn_right()`) → 12 gefärbte Felder (Rand eines 4 × 4-Quadrats), 28 Befehle.
- `while True: turn_left()` → „angehalten nach 2000 Schritten“.

## Verwendete Kern-Bausteine

Neu in diesem PR: **Lehrsprache** (`src/sim-core/info/lang/`: Lexer, Parser, Syntaxbaum, Interpreter mit Schritt-, Tiefen- und Größengrenzen, Fehlermeldungen DE/EN, Ausgabe als Text, kompakte Link-Kodierung) und **Block-Editor** (`src/sim-core/info/blocks/`: Blöcke aus dem Syntaxbaum, Palette, Ziehen und Einfügemarke, Tastatur, Wertauswahl). Vorhanden: Schritt-Player, Code-Feld, Rollen.

## Modellgrenzen, die genannt werden

- Die Lehrsprache ist eine kleine Python-nahe Teilmenge, kein vollständiges Python (keine Klassen, keine Bibliotheken).
- Die Miniwelt ist ein Gitter: Der Roboter bewegt sich feldweise und dreht sich um 90°; echte Roboter haben Messfehler, Trägheit und Sensorrauschen.
- Die Schrittgrenze ist eine Schutzgrenze: Ein Programm, das sie erreicht, ist nicht bewiesen endlos.

## Datenschutz und Daten

Alle Welten und Programme sind selbst ausgedacht. Eingaben bleiben im Browser; gespeichert wird nur im Link, den die Person selbst teilt.

## Bilder

Bilderliste (Runde 23 in `docs/BILDER-WUNSCHLISTE.md`, Einträge mit Ersatzgrafik in `docs/BILDER.md`). Roboter, Münzen, Wände, Zielfelder und Farbe bleiben gezeichnet (sie ändern sich beim Ablauf); die Fotos sind Kacheln zu den Levels.

| Nr. | Datei | Größe | Stelle | Ersatzgrafik |
| --- | --- | --- | --- | --- |
| 1 | `lernroboter.webp` | 512 × 384 | Programm bauen, Kachel „Echte Lernroboter“ (Level 1–2, Freie Welt) | gezeichneter Roboter mit Rädern |
| 2 | `saugroboter.webp` | 512 × 384 | Level 5 „Bis zur Wand“: Sensor „vorne frei?“ | flacher Kreis mit Stoßleiste |
| 3 | `treppe.webp` | 512 × 384 | Level 3 „Treppe“ und 10 „Stufen“ | gezeichnete Stufen |
| 4 | `muenzen.webp` | 384 × 384 | Level 4, 6 und 8 (Münzen) | gezeichneter Münzstapel |
| 5 | `heckenlabyrinth.webp` | 768 × 384 | Level 11 „Labyrinth“ | gezeichnetes Wegenetz |
| 6 | `fliesen.webp` | 512 × 384 | Level 7 „Quadrat malen“ | Kachelmuster aus Quadraten |
| 7 | `handzaehler.webp` | 384 × 384 | Level 8 „Münzen zählen“ (Variable) | gezeichneter Zähler mit Kasten |
| 8 | `bausteine.webp` | 512 × 384 | Level 9 und 10 (eigene Befehle) | gestapelte Rechtecke |
| 9 | `pfeilkarten.webp` | 512 × 384 | Welt bauen: Hinweis „Unplugged: Pfeilkarten auf dem Boden“ | drei Karten mit Pfeilen |
| 10 | `spielmatte.webp` | 512 × 384 | Schritt für Schritt, Kachel neben dem Aufrufstapel (breite Bühne) | Gittermatte |

Titelbild: Runde 23 Nr. 11 (Lernroboter auf einer Gittermatte mit Münzen), bis dahin `thumb.svg`.
