# Von-Neumann-Rechner und Assembler (von-neumann-rechner) – Standard

Klassenstufen: 9–13 · Länder: BY Inf12 4, Inf13 2; BW BF7, LF7; BE/BB in-Z1, in-3.1, in-3.2; HB Q7; HE T1.1, Q3.5; MV 10.3, Q4; NI S2.1; RP GF2, LF2; SL E1.1; SH I2, BK1; SN GK1, LK1; ST 9.2.2; TH Q4.2 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `von-neumann`, `computer-aufbau`, `turingmaschine`

## Lernziele

1. Die Teile des Von-Neumann-Rechners nennen und ihre Aufgabe erklären: Steuerwerk, Rechenwerk, Speicherwerk, Ein- und Ausgabe, Bus.
2. Den Befehlszyklus Holen – Dekodieren – Ausführen an einem Befehl Schritt für Schritt verfolgen.
3. Kleine Programme in Assembler lesen, schreiben und testen: laden, rechnen, speichern, springen.
4. Verzweigung und Schleife mit JZ, JN und JMP bauen.
5. Erklären, dass Befehle und Daten im selben Speicher liegen und beide nur Bitmuster sind.
6. (Leistungskurs) Den Flaschenhals begründen und mit der Harvard-Architektur vergleichen.

## Vereinbarungen

- Eigener kleiner Befehlssatz: LOAD, STORE, ADD, SUB, JMP, JZ, JN, IN, OUT, HALT. `#5` ist die Zahl 5 selbst, `5` ist Zelle 5. Marken enden mit `:`, `DAT` legt eine Zahl ab, `;` leitet eine Bemerkung ein.
- 32 Speicherzellen (0 bis 31) zu je 12 Bit. Ein Befehl braucht genau eine Zelle: 4 Bit Befehlscode, 8 Bit Operand. Darum lässt sich jede Zelle auch als drei Hexadezimalziffern lesen, die erste ist der Befehl.
- Zahlen im Zweierkomplement von −2048 bis 2047. Beim Überlauf wird im Kreis weitergezählt, die Simulation sagt es an.
- Register: Befehlszähler (BZ), Befehlsregister (BR), Akkumulator (AK), dazu Adress- und Datenleitung des Busses. Der Befehlszähler wird beim Holen um 1 erhöht.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Programm und Daten liegen getrennt.“ | „Speicher“: Dieselbe Zelle als Befehl, Dezimalzahl und Bitmuster; läuft der Befehlszähler in die Daten, werden sie ausgeführt. |
| „LOAD 5 lädt die Zahl 5.“ | „Befehlszyklus“: LOAD 5 holt den Inhalt von Zelle 5, erst LOAD #5 lädt die 5. |
| „LOAD nimmt den Wert aus der Zelle heraus.“ | Der Wert bleibt in der Zelle stehen, es entsteht eine Kopie. |
| „Der Prozessor sieht das ganze Programm auf einmal.“ | Er holt je Zyklus genau eine Zelle; mehr als den Befehlszähler kennt er nicht. |
| „Ein Sprung überspringt nur Zeilen, er rechnet nichts.“ | JMP schreibt eine neue Zahl in den Befehlszähler. |
| „Ein schnellerer Prozessor macht den Rechner immer genauso viel schneller.“ | „Flaschenhals“: Auch ein doppelt so schnelles Rechenwerk wartet auf den Bus. |

## Ansichten (`mode`)

- `aufbau` – **Aufbau:** Bauplan des Rechners, Teile antippen, Weg eines Werts verfolgen.
- `zyklus` – **Befehlszyklus:** ein Befehl in Teilschritten, Adressen und Daten laufen über den Bus.
- `programm` – **Assembler:** Beispiel oder eigenes Programm, Befehl für Befehl, mit Fehlermeldung zur Zeile.
- `speicher` – **Befehl oder Zahl?:** jede Zelle als Befehl, Zahl, Hexadezimal- und Bitmuster.
- `flaschenhals` – **Flaschenhals:** Zeitleiste der Buszugriffe, Von-Neumann und Harvard im Vergleich.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus, davon mehrere mit selbst geschriebenem Programm.

## Prüfwerte

- `LOAD 14` = Hexadezimal 10E = 0001 0000 1110 = 270.
- Summe 1 bis 5 mit einer Schleife → Ausgabe 15.
- 6 · 7 durch wiederholtes Addieren → Ausgabe 42.
- Maximum von 23 und 17 → Ausgabe 23.
- 2047 + 1 → −2048 (Überlauf).

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/machine/` (Übersetzer mit Fehlerstellen, Speicher, Befehlszyklus in Teilschritten), gedacht auch für `computer-aufbau` und `laufzeit`.

## Modellgrenzen, die genannt werden

- Echte Prozessoren haben viele Register, Zwischenspeicher (Cache) und bearbeiten mehrere Befehle zugleich.
- Echte Befehle sind oft verschieden lang und liegen über mehreren Speicherzellen.
- Der Befehlssatz ist erfunden; jede Prozessorfamilie hat ihren eigenen.
- Die Zeiten im Flaschenhals sind gleich lange Modelltakte, keine Messwerte.
- Heutige Rechner mischen beide Bauarten: getrennte Zwischenspeicher, gemeinsamer Hauptspeicher.

## Bilder

Runde 34 in `docs/BILDER-WUNSCHLISTE.md`.
