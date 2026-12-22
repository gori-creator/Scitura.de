---
description: "Von-Neumann-Rechner und Assembler: Aufbau, Befehlszyklus, kleiner Befehlssatz, Schleifen, Befehl oder Zahl, Flaschenhals und Aufgaben."
---

## Worum geht es?

Ein **Von-Neumann-Rechner** ist ein Bauplan für Computer. Er führt ein Programm Befehl für Befehl aus. Das Programm liegt im Speicher, zusammen mit den Daten. Diese Grundidee stammt aus einem Entwurf von 1945, verbunden mit dem Namen John von Neumann. [Den Bauplan antippen](?mode=aufbau&tl=sw)

| Teil | Aufgabe |
|---|---|
| **Steuerwerk** | holt Befehle, entschlüsselt sie und steuert die anderen Teile |
| **Befehlszähler** (BZ) | enthält die Adresse des nächsten Befehls |
| **Befehlsregister** (BR) | enthält den Befehl, der gerade ausgeführt wird |
| **Rechenwerk** | addiert, subtrahiert und prüft Ergebnisse |
| **Akkumulator** (AK) | merkt sich genau eine Zahl, das letzte Ergebnis |
| **Speicherwerk** | 32 Zellen (0 bis 31) zu je 12 Bit, für Programm und Daten |
| **Ein-/Ausgabe** | bringt Zahlen hinein (`IN`) und hinaus (`OUT`) |
| **Bus** | verbindet alles: Der **Adressbus** nennt die Zelle, der **Datenbus** bringt den Inhalt |

Befehlszähler und Befehlsregister gehören zum Steuerwerk, der Akkumulator zum Rechenwerk. [Der Bus](?mode=aufbau&tl=bus)

## Der Befehlszyklus: Holen, Dekodieren, Ausführen

Jeder Befehl läuft in drei Phasen ab. Als Beispiel dient `LOAD 5`. In Zelle 5 steht die Zahl 23. [Schritt für Schritt](?mode=zyklus&bs=p1&st=1)

1. **Holen:** Der Befehlszähler (0) schickt die Adresse über den Adressbus.
2. **Holen:** Zelle 0 schickt `LOAD 5` über den Datenbus ins Befehlsregister.
3. **Holen:** Der Befehlszähler zählt um 1 weiter, auf 1.
4. **Dekodieren:** Das Steuerwerk zerlegt den Befehl in `LOAD` und `5`.
5. **Ausführen:** Die Adresse 5 geht über den Adressbus.
6. **Ausführen:** Zelle 5 schickt eine Kopie von 23 in den Akkumulator.

Der Befehlszähler wird also schon **beim Holen** erhöht. Ein Sprung schreibt später eine neue Zahl hinein. [Ein Sprung](?mode=zyklus&bs=p2&st=26)

## Der Befehlssatz

**Dieser Befehlssatz ist für die Simulation erfunden.** Echte Prozessoren haben andere Befehle.

| Befehl | Beispiel | Wirkung |
|---|---|---|
| `LOAD` | `LOAD 5` | Inhalt von Zelle 5 in den Akkumulator kopieren |
| `LOAD #` | `LOAD #5` | die Zahl 5 selbst in den Akkumulator |
| `STORE` | `STORE 7` | Akkumulator in Zelle 7 schreiben |
| `ADD` | `ADD 6`, `ADD #1` | Wert der Zelle oder die Zahl addieren |
| `SUB` | `SUB 6`, `SUB #1` | Wert der Zelle oder die Zahl abziehen |
| `JMP` | `JMP 0` | immer zu Zelle 0 springen |
| `JZ` | `JZ 8` | springen, wenn der Akkumulator 0 ist |
| `JN` | `JN 8` | springen, wenn der Akkumulator negativ ist |
| `IN` | `IN` | nächste Eingabe in den Akkumulator |
| `OUT` | `OUT` | Akkumulator ausgeben |
| `HALT` | `HALT` | anhalten |

- `LOAD 5` meint die **Adresse** 5. `LOAD #5` meint die **Zahl** 5.
- `DAT 23` ist kein Befehl. Es legt die Zahl 23 in eine Zelle.
- Eine **Marke** ist ein Name für eine Zelle: `a: DAT 23`. Danach kannst du `LOAD a` schreiben.
- Im Feld „Eigenes Programm“ trennt `/` die Befehle. Nach `;` darf eine Bemerkung stehen.
- Zahlen mit `#` gehen von 0 bis 255, Zellen von 0 bis 31.

```text
LOAD a / ADD b / STORE c / OUT / HALT
a: DAT 23 / b: DAT 17 / c: DAT 0
```

[Zwei Zahlen addieren](?mode=programm&bs=p1): Am Ende steht 40 in der Ausgabe und in Zelle 7.

## Verzweigung und Schleife

Ohne Sprung geht es immer mit der nächsten Zelle weiter. Mit `JZ` und `JN` entscheidet das Programm. Mit `JMP` springt es zurück.

**Verzweigung:** Von zwei Eingaben wird die größere ausgegeben. `SUB a` rechnet „zweite minus erste“. Ist das negativ, war die erste größer. [Mit 23 und 17](?mode=programm&bs=p3): Ausgabe 23.

**Schleife mit Zähler:** Die Zelle `n` zählt rückwärts. Bei 0 springt `JZ` hinaus, sonst springt `JMP` nach oben.

```text
schleife: LOAD summe
          ADD n
          STORE summe
          LOAD n
          SUB #1
          STORE n
          JZ ende
          JMP schleife
ende:     LOAD summe
          OUT
          HALT
n:        DAT 5
summe:    DAT 0
```

[Summe 1 bis 5](?mode=programm&bs=p4): Ausgabe 15.

| Durchlauf | `n` am Anfang | `summe` danach | `n` danach | weiter mit |
|---|---|---|---|---|
| 1 | 5 | 5 | 4 | `JMP` |
| 2 | 4 | 9 | 3 | `JMP` |
| 3 | 3 | 12 | 2 | `JMP` |
| 4 | 2 | 14 | 1 | `JMP` |
| 5 | 1 | 15 | 0 | `JZ` springt hinaus |

Insgesamt werden 42 Befehle ausgeführt.

**Malnehmen durch Addieren:** Der Rechner kann nicht malnehmen. Er addiert 6 so oft, wie `b` sagt, also 7-mal. [6 · 7](?mode=programm&bs=p5): Ausgabe 42.

## Befehl oder Zahl?

Jede Zelle enthält nur 12 Bit. Vorn stehen 4 Bit für den Befehl, dahinter 8 Bit für den Operanden. Ob ein Bitmuster ein Befehl oder eine Zahl ist, sieht man ihm nicht an.

| Lesart derselben Zelle | Inhalt |
|---|---|
| als Befehl | `LOAD 14` |
| als Zahl | 270 |
| hexadezimal | 10E |
| Bits | `0001 0000 1110` |

[Diese Zelle ansehen](?mode=speicher&pr=LOAD%2014%20%2F%20HALT&ze=0)

Eine leere Zelle enthält 0. Als Befehl heißt das `HALT`.

**HALT vergessen:** Dann läuft der Befehlszähler in die Daten. Im [Beispiel](?mode=speicher&bs=p6&ze=3&nl=1) steht in Zelle 3 die Zahl 1281. Das ist auch `ADD #1`, und der Rechner führt es aus.

**Zahlenbereich:** Zahlen gehen von −2048 bis 2047. 2047 + 1 ergibt −2048. Das ist ein **Überlauf**. [Ansehen](?mode=programm&bs=p8)

Auch ein Programm kann Zellen mit Befehlen ändern. [Ein Programm ändert sich selbst](?mode=speicher&bs=p7&ze=0&nl=1)

## Der Flaschenhals (erhöhtes Niveau)

Befehle und Daten gehen beim Von-Neumann-Rechner über **denselben** Bus. Es geht immer nur eins. Das nennt man **Von-Neumann-Flaschenhals**. Die **Harvard-Architektur** hat getrennte Speicher und Wege für Befehle und Daten.

Die Simulation zählt gleich lange **Modelltakte**. In beiden Bauarten darf der nächste Befehl schon geholt werden, während der vorige ausgeführt wird, wenn der Weg frei ist. Beispiel Summe 1 bis 5:

| Takte je Zugriff, fürs Rechnen | Von-Neumann | Harvard |
|---|---|---|
| 4 und 1 | 282 | 204 (spart 28 %) |
| 1 und 2 | 120 | 120 |
| 3 und 2 | 224 | 198 |
| 3 und 1 | 214 | 162 |

[Langsamer Speicher](?mode=flaschenhals&bs=p4&zm=4&zr=1): Harvard gewinnt. [Schneller Speicher](?mode=flaschenhals&bs=p4&zm=1&zr=2): kein Unterschied.

Rechnet das Rechenwerk doppelt so schnell (2 Takte werden 1), braucht der Von-Neumann-Rechner 214 statt 224 Takte. Das Programm wird also nicht doppelt so schnell. Es wartet auf den Speicher.

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „Programm und Daten liegen getrennt.“ | Beides liegt im selben Speicher. | [Daten als Befehl](?mode=speicher&bs=p6&ze=3&nl=1) |
| „`LOAD 5` lädt die Zahl 5.“ | Es lädt den Inhalt von Zelle 5. Erst `LOAD #5` lädt die 5. | [Zyklus](?mode=zyklus&bs=p1&st=6) |
| „`LOAD` nimmt den Wert aus der Zelle heraus.“ | Der Wert wird kopiert und bleibt stehen. | [Kopie](?mode=zyklus&bs=p1&st=6) |
| „Der Prozessor sieht das ganze Programm auf einmal.“ | Er holt je Zyklus genau eine Befehlszelle. | [Holen](?mode=zyklus&bs=p1&st=2) |
| „Ein Sprung überspringt nur Zeilen.“ | `JMP` schreibt eine neue Zahl in den Befehlszähler. | [Sprung](?mode=zyklus&bs=p2&st=26) |
| „Ein doppelt so schnelles Rechenwerk macht alles doppelt so schnell.“ | Die Wartezeit auf den Speicher bleibt. | [Flaschenhals](?mode=flaschenhals&bs=p4&zm=3&zr=2) |

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema.

- **Aufbau:** Tippe einen Teil an und lies, was er tut.
- **Befehlszyklus:** Mit „Nächster Schritt“ wandert ein Wert über den Bus.
- **Assembler:** Beispiel wählen oder eigenes Programm tippen. Bei Fehlern nennt die Meldung die Zeile.
- **Befehl oder Zahl?:** Tippe eine Speicherzelle an.
- **Flaschenhals:** Stelle die Takte ein und vergleiche.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus, bei drei schreibst du ein Programm.

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Bus.** Beim Holen wandern eine Adresse und ein Befehl. Welche Leitung nimmt was? [Zum Bauplan](?mode=aufbau&tl=bus&_hide=1)

<details>
<summary>Lösung</summary>

Die Adresse geht über den **Adressbus**, der Befehl über den **Datenbus**.
</details>

**2. Erst vermuten, dann prüfen.** Welche Zahl steht am Ende im Akkumulator? `LOAD #7 / ADD #5 / SUB #2 / HALT` [Zur Kontrolle](?mode=programm&pr=LOAD%20%237%20%2F%20ADD%20%235%20%2F%20SUB%20%232%20%2F%20HALT&_hide=1)

<details>
<summary>Lösung</summary>

7 + 5 − 2 = **10**.
</details>

**3. Erst vermuten, dann prüfen.** Was gibt `LOAD 3 / OUT / HALT / DAT 40` aus? Was wäre mit `LOAD #3`? [Zur Kontrolle](?mode=programm&pr=LOAD%203%20%2F%20OUT%20%2F%20HALT%20%2F%20DAT%2040&_hide=1)

<details>
<summary>Lösung</summary>

`LOAD 3` holt den Inhalt von Zelle 3: **40**. `LOAD #3` lädt die Zahl **3**.
</details>

**4. Ein Zyklus.** Im Addierprogramm ist der erste Befehl `LOAD 5`, in Zelle 5 steht 23. Was steht nach diesem Befehl in BZ, BR, AK und Zelle 5? [Zur Kontrolle](?mode=zyklus&bs=p1&st=1&_hide=1)

<details>
<summary>Lösung</summary>

BZ **1**, BR **LOAD 5**, AK **23**, Zelle 5 weiterhin **23**.
</details>

**5. Sprung.** `LOAD #5 / SUB #4 / JZ 5 / OUT / HALT / HALT`: Wird gesprungen, und was wird ausgegeben? Was ändert sich mit `SUB #5`? [Zur Kontrolle](?mode=programm&pr=LOAD%20%235%20%2F%20SUB%20%234%20%2F%20JZ%205%20%2F%20OUT%20%2F%20HALT%20%2F%20HALT&_hide=1)

<details>
<summary>Lösung</summary>

Mit `SUB #4` bleibt 1. Kein Sprung, die Ausgabe ist **1**. Mit `SUB #5` ist das Ergebnis 0. `JZ 5` springt, der Befehlszähler wird 5, ausgegeben wird nichts.
</details>

**6. Schreib selbst.** Lies eine Zahl ein, addiere 8 und gib das Ergebnis aus. Teste mit der Eingabe 4. [Zur Simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=4)

<details>
<summary>Lösung</summary>

`IN / ADD #8 / OUT / HALT`, Ausgabe **12**.
</details>

**7. Schreib selbst.** Lies zwei Zahlen ein und gib ihre Summe aus. Teste mit 20 und 6. [Zur Simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=20,6)

<details>
<summary>Lösung</summary>

`IN / STORE 20 / IN / ADD 20 / OUT / HALT`, Ausgabe **26**. Ohne `STORE` würde das zweite `IN` die erste Zahl überschreiben.
</details>

**Erhöhtes Niveau**

**8. Erst vermuten, dann prüfen.** Hier fehlt das `HALT`. Was wird ausgegeben, und was steht am Ende im Akkumulator? [Zur Kontrolle](?mode=programm&bs=p6&_hide=1)

<details>
<summary>Lösung</summary>

Ausgabe **1282**. Danach läuft die Zahl 1281 als `ADD #1`: Der Akkumulator wird **1283**. Die nächste Zelle ist leer, also `HALT`.
</details>

**9. Hexadezimal.** Die erste Hex-Ziffer ist der Befehlscode. Code 4 ist `ADD`, Code 5 ist `ADD #`. Welche Befehle sind 405 und 501? [Zur Kontrolle](?mode=speicher&pr=DAT%201029%20%2F%20DAT%201281&fm=hex&_hide=1)

<details>
<summary>Lösung</summary>

405 ist `ADD 5`. 501 ist `ADD #1`. Als Zahl ist 501 (hexadezimal) 1281.
</details>

**10. Überlauf.** Ein Programm lädt 2047 und addiert 1. Was wird ausgegeben? [Zur Kontrolle](?mode=programm&bs=p8&_hide=1)

<details>
<summary>Lösung</summary>

**−2048**. Die Zahlen laufen im Kreis, die Simulation meldet den Überlauf.
</details>

**11. Speicherzugriffe.** Wie oft wird bei `LOAD 6 / ADD 7 / STORE 6 / HALT` auf den Speicher zugegriffen? [Zur Kontrolle](?mode=zyklus&pr=LOAD%206%20%2F%20ADD%207%20%2F%20STORE%206%20%2F%20HALT&st=1&_hide=1)

<details>
<summary>Lösung</summary>

4-mal Befehle holen und 3-mal Daten lesen oder schreiben: **7**. `HALT` wird auch geholt.
</details>

**12. Erst vermuten, dann prüfen.** Summe 1 bis 5, 3 Takte je Zugriff. Das Rechnen wird von 2 Takten auf 1 verkürzt. Wird das Programm doppelt so schnell? [Zur Kontrolle](?mode=flaschenhals&bs=p4&zm=3&zr=2&_hide=1)

<details>
<summary>Lösung</summary>

**Nein.** Von-Neumann: 224 Takte werden 214. Stelle „Takte fürs Rechnen“ nach dem Aufdecken auf 1.
</details>

**13. Schreib selbst.** Lies eine Zahl ein und gib ihr Dreifaches aus. Teste mit 4. [Zur Simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=4)

<details>
<summary>Lösung</summary>

`IN / STORE 20 / ADD 20 / ADD 20 / OUT / HALT`, Ausgabe **12**.
</details>

**14. Schreib selbst.** Lies eine Zahl ein. Gib 1 aus, wenn sie negativ ist, sonst 0. Teste mit −4 und 7. [Zur Simulation](?mode=programm&pr=IN%20%2F%20OUT%20%2F%20HALT&ei=-4)

<details>
<summary>Lösung</summary>

`IN / JN neg / LOAD #0 / OUT / HALT / neg: LOAD #1 / OUT / HALT`. Ausgabe 1 bei −4 und 0 bei 7. Jeder Zweig braucht sein eigenes `HALT`.
</details>

## Unplugged: Menschen als Rechner

Eine Person ist das Steuerwerk, eine das Rechenwerk. 32 Briefumschläge sind der Speicher, jeder mit einem Zettel darin. Ein Finger auf der Tafel ist der Befehlszähler. Der Bote zwischen Speicher und Prozessor darf nur einen Zettel zugleich tragen. So wird der Flaschenhals spürbar.

## Grenzen des Modells

- Echte Prozessoren haben viele Register, Zwischenspeicher (Cache) und bearbeiten mehrere Befehle zugleich.
- Echte Befehle sind oft verschieden lang und liegen über mehreren Speicherzellen.
- Der Befehlssatz ist erfunden. Jede Prozessorfamilie hat ihren eigenen.
- Die Zeiten im Flaschenhals sind gleich lange Modelltakte, keine Messwerte.
- Heutige Rechner mischen beide Bauarten: getrennte Zwischenspeicher, gemeinsamer Hauptspeicher.
- Ein Programm bricht nach 150 Befehlen ab. Das heißt nicht, dass es nie halten könnte.

## Für Lehrkräfte

**Einsatz:** „Aufbau“ und „Befehlszyklus“ eignen sich ab etwa Klasse 9, „Assembler“ danach. „Befehl oder Zahl?“ vertieft den Speicher. Der Flaschenhals passt eher in den Leistungskurs.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Beschreiben des Rechneraufbaus, das Lesen, Schreiben und Testen kleiner Programme, das Erklären von Abläufen und das Bewerten von Grenzen eines Modells.

**Verlauf:** Einstieg mit „Aufbau“ und `LOAD 5` (Aufgaben 1 bis 4). Danach eigene Programme (5 bis 7). Dann Speicher und Zahlen (8 bis 10). Zum Schluss Flaschenhals und weitere Programme (11 bis 14) sowie „Üben“.

**Fehlvorstellungen:** Die Tabelle „Häufige Irrtümer“ nennt sechs mit einem Link. Lassen Sie jede Aussage vor dem Klick bewerten.

**Differenzierung:** Aufgaben 1 bis 7 sind Grundniveau, 8 bis 14 erhöhtes Niveau. Schwächere Gruppen ändern Beispiele mit „Programm ändern“. Starke Gruppen schreiben eigene Schleifen und vergleichen die Zahl der Befehle.

**Merksatz:** Der Rechner holt einen Befehl, dekodiert ihn und führt ihn aus. Befehle und Daten sind Bitmuster im selben Speicher.
