# Qualitätsmaßstäbe Informatik (Entwurf)

Stand: 20.12.2026, Entwurf, von der Projektleitung noch freizugeben.
Gilt für **jede** Informatik-Simulation. Ergänzt (ersetzt nicht) `QUALITAETSSICHERUNG.md` (Ablauf, Screenshot-Runden, Abnahme) und `AUFTRAG.md` (was eine Simulation enthält). Aufbau nach dem Vorbild `QUALITAET-CHEMIE.md`. Simulationsliste: `docs/INFORMATIK-PLAN.md`.

Grundsatz: Eine Informatik-Simulation ist erst fertig, wenn eine Informatiklehrkraft sie ohne Einschränkung im Unterricht einsetzen würde und **jeder angezeigte Schritt, jede Zahl und jede Ausgabe durch einen Test belegt** ist.

---

## 1. Messbare Mindestmaße

Vorschlag: dieselben Zahlen wie in Chemie (`QUALITAET-CHEMIE.md` Abschnitt 1). Code = alle `.ts` im Simulationsordner, ohne Kern.

| | **Standard (N)** | **Schwerpunkt (S)** |
| --- | --- | --- |
| Code | ≥ 2.550 Zeilen | ≥ 2.850 Zeilen |
| Tests `tests/<id>*.test.ts` | ≥ 250 Zeilen | ≥ 330 Zeilen |
| Lernmaterial DE | ≥ 125 Zeilen, EN vollständig | ≥ 140 Zeilen, EN vollständig |
| Ansichten (`mode`) | ≥ 3 | ≥ 4 |
| Beispiele (`presets`) | ≥ 6 | ≥ 8 |
| Aufgaben (Aufgabenmodus) | Pflicht, ≥ 6, zwei Niveaus | Pflicht, ≥ 10, zwei Niveaus |

Die Zeilenzahl ist Folge von Tiefe, kein Ziel; Aufblähen gilt als Mangel. Für Welle 6 (Wahlthemen) und kleine Sek.-I-Themen entscheidet die Projektleitung über niedrigere Werte (offene Frage im Plan).

## 2. Fachliche Richtigkeit

### 2.1 Algorithmen: korrekt und getestet
- Jeder Algorithmus steht **einmal** in `model.ts` (oder im Kern) als reine Funktion, die die Folge der Schritte liefert. Die Anzeige liest nur diese Schritte; sie rechnet nichts selbst.
- Tests prüfen **Eigenschaften** und **feste Prüfwerte**. Eigenschaften: Ergebnis sortiert und eine Umordnung der Eingabe; Suche findet genau dann, wenn enthalten; Automat akzeptiert genau die Wörter der Sprache (Vergleich mit einer Referenzfunktion für alle Wörter bis Länge 8); SQL-Ergebnis gleich dem Ergebnis der Relationen-Engine.
- **Randfälle immer testen:** leere Eingabe, ein Element, gleiche Werte, schon sortiert, umgekehrt sortiert, größte erlaubte Eingabe.
- Varianten benennen: Bubblesort mit oder ohne vorzeitigen Abbruch, Quicksort mit welcher Pivot-Wahl, Stabilität ja oder nein. Die Simulation zeigt, welche Variante läuft.
- Feste Regeln, die gezeigt und getestet werden: binäre Suche mit Mitte = ⌊(links + rechts) / 2⌋; Breiten- und Tiefensuche besuchen Nachbarn in fester, sichtbarer Reihenfolge (alphabetisch); Dijkstra nur mit nicht negativen Gewichten (die Simulation verhindert negative Kanten und erklärt warum).
- **Automaten:** Ein DEA ist vollständig, oder fehlende Übergänge führen sichtbar in einen Fehlerzustand (Konvention im Lernmaterial nennen). Turingmaschine und Interpreter haben eine **Schrittgrenze**; bei Erreichen steht „angehalten nach N Schritten“, nie „hält nicht“.
- **Lernmodelle** (Spielzeug-Hash, Spielzeug-Blockchiffre, RSA mit kleinen Zahlen) sind als solche beschriftet: „Lernmodell, nicht sicher“.

### 2.2 Lehrsprache (entschieden 20.12.2026)
Eine gemeinsame, **Python-nahe Schreibweise mit englischen Begriffen** für alle Simulationen (Entscheidung des Projektinhabers). Sie wird aus einem Syntaxbaum erzeugt; Blöcke, Struktogramm und Programmablaufplan sind nur Ansichten davon. Es ist eine eigene kleine Teilmenge mit eigenem Parser und Interpreter, kein echtes Python.

| Element | Schreibweise |
| --- | --- |
| Zuweisung | `x = 5` |
| Vergleich | `==`, `!=`, `<`, `<=`, `>`, `>=` |
| Logik | `and`, `or`, `not`, `True`, `False` |
| Verzweigung | `if …:` / `elif …:` / `else:` mit Einrückung |
| Schleifen | `while …:`, `for i in range(n):`, `for i in range(a, b):`, `for x in liste:` |
| Funktion | `def name(a, b):` … `return …` |
| Listen | `f[0]` bis `f[len(f) - 1]`, `f.append(x)`, `len(f)`; Tausch als `f[i], f[j] = f[j], f[i]` |
| Ganzzahlrechnung | `//`, `%` |
| Ausgabe | `print(…)` |

- Listenindex ab **0** wie in Python; das Lernmaterial weist darauf hin, dass manche Struktogramme ab 1 zählen.
- Block-Ansicht (für jüngere Klassen) zeigt dieselben Begriffe (`repeat`, `if`, `while`) und kann jederzeit in Text umgeschaltet werden.
- Struktogramme nach DIN 66261, Programmablaufpläne nach DIN 66001 (Formen), jeweils mit Text in der Lehrsprache.
- Fehlermeldungen auf Deutsch (bzw. Englisch in der englischen Oberfläche) in ganzen Sätzen mit Zeile und Hinweis („In Zeile 4 fehlt der Doppelpunkt nach `if`“), nie Parser-Fachsprache.

### 2.3 Schrittzähler und Aufwand
- Die Simulation sagt, **was** gezählt wird (Schlüsselvergleiche, Vertauschungen, Verschiebungen, Zuweisungen, Aufrufe), und zählt nur das.
- Prüfwerte im Test, z. B.: Bubblesort ohne Abbruch, 5 Elemente umgekehrt: 10 Vergleiche, 10 Vertauschungen; Selectionsort, 5 Elemente: immer 10 Vergleiche; Insertionsort, 5 Elemente umgekehrt: 10 Vergleiche, 10 Verschiebungen; binäre Suche in 100 Elementen: höchstens 7 Vergleiche; Mergesort, 8 Elemente, schlechtester Fall: 17 Vergleiche; Türme von Hanoi mit 3 Scheiben: 7 Züge; naive Fibonacci-Rekursion fib(5) mit Basisfall n < 2: 15 Aufrufe.
- O-Notation ist eine **obere Schranke für das Wachstum**, keine genaue Schrittzahl. Formulierungen wie „O(n²) braucht n² Schritte“ sind falsch.
- Gemessene Zeiten hängen vom Gerät ab: nur qualitativ zeigen, nie in Tests oder Bildtests verwenden. Tests nutzen gezählte Schritte.
- Rechenleistung für Brute-Force-Zeiten (z. B. „10⁹ Versuche pro Sekunde“) ist eine sichtbare, einstellbare **Annahme**.

### 2.4 Bits, Zahlen und Einheiten
- Bitfolgen in **Vierergruppen** mit schmalem Abstand, höchstwertiges Bit links, bei fester Bitbreite mit führenden Nullen (`0010 1101`).
- Basis als Index im Text (`1011₂`, `2F₁₆`, `45₁₀`); Präfixe `0b`, `0x` nur in Code-Ansichten. Hex-Ziffern groß.
- In Bit- und Hexfolgen **keine** Tausenderpunkte und kein Dezimalkomma. Dezimalzahlen sonst über `ctx.fmt`/`formatNumber`, Minus als `−` (in Code-Ansichten das getippte Zeichen).
- Zweierkomplement mit Wertebereich der Bitbreite (8 Bit: −128 bis 127); Überlauf wird angezeigt, nicht still abgeschnitten.
- Einheiten: **b** = Bit, **B** = Byte; kB = 1000 B, KiB = 1024 B getrennt; Datenraten in bit/s (kbit/s, Mbit/s). Abweichende Schulbuchschreibweise (KB = 1024 B) nennt das Lernmaterial.
- Zeichen: ASCII-Werte und Unicode-Codepunkte (`U+00E4`) korrekt; UTF-8-Bytes werden im Test gegen `TextEncoder` geprüft.

### 2.5 Fachbegriffe
- **Namen von Algorithmen und Verfahren immer englisch**, auch in der deutschen Oberfläche (Wunsch des Projektinhabers, 21.12.2026): Bubble Sort, Selection Sort, Insertion Sort, Merge Sort, Quicksort, Binary Search, Linear Search, Dijkstra, Breadth-First Search (BFS), Depth-First Search (DFS), Huffman Coding, Run-Length Encoding usw. Die deutsche Bezeichnung steht nur einmal erklärend im Lernmaterial („Insertion Sort, auf Deutsch Sortieren durch Einfügen“). Allgemeine Begriffe (Sortieren, Suchen, Vergleich, Vertauschung) bleiben deutsch.
- Begriffe wie in den Lehrplänen; wo Länder verschieden benennen, beide im Lernmaterial: Binärzahl/Dualzahl, Feld/Reihung/Array, Akzeptor/erkennender Automat, Endzustand/akzeptierender Zustand, Wiederholung/Schleife (zählergesteuert, kopf-, fußgesteuert).
- Strenge Trennungen, die die Simulation nie verwischt: **codieren** ≠ **verschlüsseln**; **Hashwert** ≠ Verschlüsselung; **Internet** ≠ **WWW**; **Information** ≠ **Daten**; Klasse ≠ Objekt; Primärschlüssel ≠ Fremdschlüssel; Router ≠ Switch.
- KI-Sprache ohne Vermenschlichung: „das Modell ordnet ein“, nicht „die KI denkt“ oder „versteht“. Begriffe: Merkmal, Beschriftung (Label), Trainings- und Testdaten, Gewicht, Schwellenwert, Genauigkeit.
- Gattersymbole nach IEC 60617 (Rechteck mit `&`, `≥1`, `=1`), amerikanische Formen umschaltbar (Entscheidung offen). Automaten: Startpfeil, Endzustand als Doppelkreis.

### 2.6 Netze und Sicherheit
- Netze sind Modelle. Beispieladressen nur aus privaten Bereichen (`192.168.…`, `10.…`) oder den Dokumentationsbereichen `192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`; Namen mit `.example` oder `.test`. Keine echten Firmen, Marken oder Personen (auch nicht in Phishing-Beispielen).
- Keine Anleitungen für echte Angriffe. Angriffe (Brute Force, Häufigkeitsanalyse, Mann in der Mitte) nur am Lernmodell und immer mit Schutzmaßnahme.
- Häufigkeitstabellen für Deutsch und Englisch mit Quellenangabe im Code-Kommentar; Umlaute und ß werden vor dem Verschlüsseln sichtbar ersetzt (Ä → AE, ß → SS).

### 2.7 KI und Datenschutz
- Daten sind **erfunden** und mitgeliefert, Textkörper selbst geschrieben oder gemeinfrei (Quelle nennen). Keine Kamera, kein Mikrofon, keine Daten echter Personen.
- Was Lernende eingeben oder zeichnen, bleibt im Browser und wird nicht gespeichert (Regel aus `CLAUDE.md`: kein Netzwerk, kein Speicher).
- Training ist **reproduzierbar** (`seededRandom`), damit Bildtests und Aufgaben stabil sind.
- Jede KI-Simulation zeigt mindestens eine Grenze (Fehlklassifikation, Verzerrung durch einseitige Daten, Überanpassung, erfundene Ausgabe). Aussagen über bestimmte reale KI-Produkte nur allgemein und ohne Zahlen, die veralten.

## 3. Didaktik

### 3.1 Zustand sichtbar machen
Informatik spielt sich im Unsichtbaren ab. Jede Simulation zeigt gleichzeitig und gekoppelt: **das Problem** (Daten, Netz, Bild), **den Ablauf** (Programmzeile, Zustand, Schritt) und **den Zustand** (Variablen, Speicher, Zähler). Ändert man etwas, ändert sich alles im selben Moment.

### 3.2 Fehlvorstellungen gezielt angehen
Im Steckbrief stehen **mindestens drei** typische Fehlvorstellungen, und die Simulation widerlegt sie sichtbar. Beispiele:
- „`x ← x + 1` ist eine falsche Gleichung.“ → Zuweisung als Pfeil, alter und neuer Wert in der Tabelle.
- „Nach `b ← a` ändert sich b mit, wenn a sich ändert.“ → Tracetabelle zeigt Werte, keine Formeln.
- „Binäre Suche geht immer.“ → unsortierte Liste liefert falsches Ergebnis.
- „Ein Paket geht direkt von A nach B.“ → mehrere Router, verschiedene Wege.
- „Eine IP-Adresse gehört zu einer Person.“ → Heimnetz, gemeinsame öffentliche Adresse.
- „Ein geheimes Verfahren ist sicher.“ → Kerckhoffs: Sicherheit liegt im Schlüssel.
- „Hohe Trefferquote auf den Trainingsdaten heißt gutes Modell.“ → Testdaten zeigen Überanpassung.
- „Gelöscht ist weg.“ → Datenspuren, Kopien, Verknüpfung.
Das Lernmaterial nennt sie im Abschnitt für Lehrkräfte.

### 3.3 Vorhersagen vor Ausführen
Wo es passt: erst schätzen („Was gibt das Programm aus?“, „Wie viele Vergleiche?“, „Akzeptiert der Automat?“), dann ausführen. Im Aufgabenmodus mindestens eine Aufgabe dieser Art.

### 3.4 Zwei Niveaus und Einstieg ohne Vorwissen
Informatik beginnt je nach Land in Klasse 5 bis 9. Jede Sek.-I-Simulation hat eine Ansicht ohne Vorwissen (kurze Sätze, große Bedienelemente, keine Formeln); jede Oberstufen-Simulation eine vertiefte Ansicht für den Leistungskurs. Aufgaben auf beiden Niveaus.

### 3.5 Für die Lehrkraft
Startzustand zeigt sofort das Wesentliche (Beamer, 30 Sekunden). Jedes Beispiel, auch ein Programm, ein Graph oder ein Automat, ist per Link teilbar: kompakt kodiert, mit Längengrenze, beim Öffnen nur **gelesen**, nie ausgeführt, bevor die Person startet (Ausnahme: Programme der Lehrsprache; sie laufen im eigenen Interpreter mit Grenzen für Schritte, Ausgabe, Text und Listen und dürfen sofort ein Ergebnis zeigen). Das Lernmaterial nennt **keine Ländernamen** (Regel des Projekts, `tests/lernmaterial-neutral.test.ts`); der Lehrplanbezug je Land steht in den Länder-Lehrplänen (`src/curriculum/lehrplaene/`) und im Steckbrief. Wo sinnvoll, nennt das Lernmaterial eine Unplugged-Variante für den Unterricht.

## 4. Einheitliches Aussehen

- Farben nur über `ctx.theme`. Feste Rollen in allen Simulationen: **aktuell** (gerade bearbeitet), **verglichen**, **getauscht/geändert**, **fertig**, **Fehler**. Jede Rolle hat zusätzlich eine Form oder Beschriftung (Rahmen, Haken, Muster), nie nur Farbe.
- Code, Bits und Tabellenwerte in der **Systemschrift für Festbreite** (keine Webfonts).
- Gleiche Zeichenbausteine aus dem Kern für Felder, Graphen, Bäume, Automaten, Gatter, Netzgeräte und Tabellen (Plan, Abschnitt „Informatik-Kern“).
- Animationen zeigen Ursache und Wirkung (Paket wandert, Wert fliegt in die Variable) und sind abschaltbar; ohne Animation springt die Ansicht Schritt für Schritt.
- **Bilder von Anfang an und so viel wie möglich** (Wunsch des Projektinhabers, 21.12.2026; Bilder heben die Qualität deutlich). Schon beim Planen jeder Simulation entsteht eine **Bilderliste** im Steckbrief und als neue Runde in `docs/BILDER-WUNSCHLISTE.md` (Format wie dort: Datei, Größe, Hintergrund, Ordner, Priorität, Prompt). Fotos/Bilder für alles Gegenständliche: Geräte (Rechner, Router, Switch, Server, Mikrocontroller, Sensoren, Roboter), Alltagsgegenstände und Situationen (Strichcode an der Kasse, Ampel, Getränkeautomat, Bücherregal, Briefumschlag, Schlüssel und Schloss, Spielkarten zum Sortieren), historische Maschinen, Personen nur als echte Fotos (keine Strichmännchen).
- **Beispiele mit Bildern:** Wo es sinnvoll ist, bekommt jedes Beispiel ein eigenes Bild (z. B. Sortieren mit Spielkarten oder Bücherregal, Automat am Getränkeautomaten, Routing mit Stadtplan, Verschlüsselung mit Brief und Schloss, Pixelgrafik mit echtem Foto). Bilder werden bei Codex in Auftrag gegeben; bis sie da sind, steht die gezeichnete Ersatzgrafik.
- Veränderliche Teile (Bits, Balken, Zeiger, Code, Zustände) bleiben gezeichnet; jedes Bild hat eine gezeichnete Ersatzgrafik und steht mit Prompt in `docs/BILDER.md`.

## 5. Barrierefreiheit

- **Tastatur:** alle Editoren (Blöcke, Graph, Automat, Schaltung, Code) ohne Maus bedienbar; Tab wechselt Elemente, Pfeile verschieben, Enter verbindet oder bestätigt.
- **Bildschirmleser:** Zu jedem Schritt gibt es einen Satz („Vergleiche 7 und 3, tausche“), der über eine Live-Region vorgelesen wird; Programmtext ist als Text verfügbar.
- **Farbe nie allein:** Bits als `0`/`1`, Zustände mit Form und Beschriftung, Gatterausgänge mit Wert.
- **Bewegung reduzieren:** `prefers-reduced-motion` schaltet Animationen auf Schritte um.
- **Hell, dunkel, 390 px:** Kontrast in beiden Modi; bei 390 px Breite Bedienflächen ≥ 44 px, Editoren mit Zoom und Verschieben, kein waagrechtes Scrollen der Seite.

## 6. Sicherheit des Codes

- Kein `eval`, kein `new Function`, kein `innerHTML`, kein Netzwerk, kein Speicher (`tests/simulations-sicherheit.test.ts`). Simulationen importieren nur aus `src/sim-core` und dem eigenen Ordner.
- Interpreter der Lehrsprache: Grenzen für Schritte, Rekursionstiefe, Feldgröße und Textlänge; jede Grenze mit verständlicher Meldung.
- Eingaben aus geteilten Links werden geparst und geprüft; ungültige Eingaben führen zum Startzustand mit Hinweis, nie zu einem Absturz.

## 7. Abnahme (zusätzlich zu `QUALITAETSSICHERUNG.md` Abschnitt 5)

1. **Fünf Werte nachrechnen**, davon mindestens eine Schrittzahl, eine Umrechnung oder Codierung und ein Ergebnis über mehrere Schritte (z. B. Dijkstra-Tabelle, SQL-Verbund, Huffman-Codelänge).
2. **Alle Beispiele und Aufgaben laufen im Test:** jedes Programm, jeder Automat, jede Abfrage aus `presets` und Aufgabenmodus wird ausgeführt und das Ergebnis geprüft.
3. **Eigenschaftstests** aus Abschnitt 2.1 vorhanden, mit Randfällen.
4. **Fehlvorstellungen:** je ein Screenshot, der die Widerlegung zeigt.
5. **Screenshots** hell, dunkel und 390 px; Tastaturbedienung einmal ganz durchgespielt.
6. **Mindestmaße** aus Abschnitt 1 mit Zahlen im Pull Request.

## 8. Steckbrief vor dem Bau (Pflicht)

Vor jeder Informatik-Simulation schreibt die bauende Sitzung einen Steckbrief in `docs/informatik/steckbriefe/<id>.md` und pusht ihn als ersten Commit des Pull Requests.

```
# <Titel> (<id>) – Standard | Schwerpunkt
Klassenstufen: … · Länder: … (aus INFORMATIK-UEBERSICHT) · Niveau: Sek I / GK / LK
Lernziele (3–5): …
Fehlvorstellungen (≥ 3) und wie die Simulation sie widerlegt: …
Algorithmen bzw. Modelle: Variante, Pseudocode in der Lehrsprache, was gezählt wird
Ansichten (mode): … (je ein Satz)
Interaktion: was zieht/tippt man, Tastaturbedienung
Beispiele (presets): …
Aufgaben: Grundniveau … / erhöhtes Niveau …
Prüfwerte (von Hand gerechnet): …
Verwendete Kern-Bausteine: …
Modellgrenzen, die genannt werden: …
Datenschutz und Daten: woher die Beispieldaten kommen
Bilder: Schlüssel, Datei, Größe, was gezeichnet darüberliegt
```

## 9. Noch zu entscheiden (Projektleitung)

- Freigabe dieser Maßstäbe, besonders Abschnitt 1 (Zahlen). Abschnitt 2.2 ist entschieden.
- Gattersymbole (IEC als Standard) und Byte-Einheiten (kB und KiB getrennt).
- Auftrag für den Informatik-Kern (Vorschlag im Plan).
