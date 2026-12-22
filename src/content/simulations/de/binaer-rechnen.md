---
description: "Rechnen mit Binärzahlen: schriftlich addieren mit Übertrag, Überlauf bei fester Bitbreite, negative Zahlen im Zweierkomplement, Schieben als Verdoppeln und Halbieren, schriftlich multiplizieren. Mit Aufgaben."
---

## Worum geht es?

Ein Rechner arbeitet nur mit **0 und 1**. Trotzdem kann er addieren, subtrahieren und malnehmen. Wie das auf dem Papier geht, zeigt diese Simulation. Wie man Zahlen ins Binärsystem **umrechnet**, steht in der Simulation [Binärzahlen und Stellenwertsysteme](../binaerzahlen/). Wie eine **Schaltung** addiert, zeigt [Halb- und Volladdierer](../../technische-informatik/halbaddierer-volladdierer/).

Die Simulation hat fünf Ansichten:

- **Addieren:** schriftlich, Spalte für Spalte von rechts, mit Übertrag und Probe im Zehnersystem.
- **Überlauf:** Was passiert, wenn der Platz nicht reicht? Zahlenkreis mit fester Bitbreite.
- **Zweierkomplement:** negative Zahlen bilden, subtrahieren, Bitmuster lesen.
- **Schieben und Multiplizieren:** Bits nach links oder rechts schieben, schriftlich malnehmen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Addieren

Wie im Zehnersystem rechnet man **von rechts nach links**. Wird eine Spalte zu groß, entsteht ein **Übertrag**. Im Binärsystem passiert das schon ab 2.

| Spalte | Summe | binär | Ziffer | Übertrag |
|---|---|---|---|---|
| 0 + 0 | 0 | 0 | 0 | 0 |
| 1 + 0 | 1 | 1 | 1 | 0 |
| 1 + 1 | 2 | 10 | 0 | 1 |
| 1 + 1 + 1 | 3 | 11 | 1 | 1 |

Eine **2 gibt es als Ziffer nicht**: 1 + 1 ist 10₂. Wähle in „Selbst rechnen“ ruhig die 2 – die Simulation erklärt, warum das nicht geht.

Beispiel: 1011 + 0110 = 1 0001₂, denn 11 + 6 = 17. Die Überträge aus den Spalten 0 bis 3 sind 0, 1, 1 und 1.

## Überlauf: Der Platz ist begrenzt

Ein Speicherplatz hat eine **feste Zahl von Bits**. Mit n Bit gibt es genau 2ⁿ Muster. Deshalb ordnet man sie auf einem **Kreis** an: Nach dem letzten kommt wieder das erste.

Man kann die Muster auf zwei Arten lesen:

- **ohne Vorzeichen:** 0 bis 2ⁿ − 1 (8 Bit: 0 bis 255),
- **mit Vorzeichen** (Zweierkomplement): −2ⁿ⁻¹ bis 2ⁿ⁻¹ − 1 (8 Bit: −128 bis 127).

Zwei Warnzeichen werden getrennt geführt:

- **Carry** (Übertrag): Aus der höchsten Spalte kommt eine 1. Beim Rechnen **ohne** Vorzeichen ist das Ergebnis dann falsch.
- **Overflow** (Überlauf): Zwei Zahlen mit gleichem Vorzeichen ergeben ein Ergebnis mit anderem Vorzeichen. Beim Rechnen **mit** Vorzeichen ist es dann falsch.

| Rechnung (4 Bit) | Carry | Overflow |
|---|---|---|
| 0001 + 0010 | 0 | 0 |
| 1111 + 1111 (−1 + −1) | 1 | 0 |
| 0111 + 0001 (7 + 1) | 0 | 1 |
| 1000 + 1000 (−8 + −8) | 1 | 1 |

Ein Übertrag vorn ist also **nicht immer** ein Überlauf: −1 + (−1) = −2 stimmt, obwohl es einen Carry gibt.

## Zweierkomplement: negative Zahlen

Die höchste Spalte bekommt einen **negativen Stellenwert**. Bei 8 Bit sind die Werte −128, 64, 32, 16, 8, 4, 2, 1. So ist 1000 0101 = −128 + 4 + 1 = −123.

**Die Gegenzahl bilden:**

1. Alle Bits umkehren.
2. 1 addieren.

Beispiel: 5 = 0000 0101, umgekehrt 1111 1010, plus 1: 1111 1011 = −5. Probe: 0000 0101 + 1111 1011 = 1 0000 0000. Die vordere 1 fällt weg, es bleibt 0.

**Nur das erste Bit zu kippen genügt nicht:** 1000 0101 ist −123, nicht −5.

**Subtrahieren ist Addieren:** a − b = a + (−b). Beispiel: 13 − 20 = 13 + (−20) = −7 = 1111 1001.

**Sonderfall:** Die kleinste Zahl (8 Bit: −128) hat keine Gegenzahl. 128 passt nicht in die Bits; Umkehren und plus 1 ergibt wieder 1000 0000.

## Schieben und Multiplizieren

**Links schieben** um eine Stelle **verdoppelt** die Zahl: 13 = 0000 1101 wird zu 0001 1010 = 26. Fallen dabei Einsen links hinaus, stimmt das Ergebnis nicht mehr.

**Rechts schieben** um eine Stelle **halbiert**, der Rest fällt weg. Es gibt zwei Arten:

| Art | Links kommt nach | 1111 1011 (−5) um 1 |
|---|---|---|
| logisch | eine 0 | 0111 1101 = 125 |
| arithmetisch | das Vorzeichenbit | 1111 1101 = −3 |

Der arithmetische Shift rundet **nach unten**: −2,5 wird −3. Viele Programmiersprachen runden bei der Division zur 0 hin, also −2. In Python liefert `-5 // 2` wie der Shift −3.

**Multiplizieren** ist Addieren verschobener Zeilen: Für jede 1 im zweiten Faktor wird der erste Faktor um diese Stelle verschoben hingeschrieben.

Beispiel: 1011 · 0101 = 1011 + 101100 = 110111₂, also 11 · 5 = 55.

## Kurzschreibweise Hexadezimal

Lange Bitfolgen schreibt man oft **hexadezimal**: Vier Bits ergeben eine Ziffer (0–9, A–F). So ist 1010 1101 = AD₁₆. Gerechnet wird weiter mit den Bits.

## Ausprobieren

1. [1011 + 0110](?mode=add&x=11&y=6&st=0): Drücke „Ein Schritt“ und sage vorher Ziffer und Übertrag.
2. [Selbst rechnen: 1101 + 0111](?mode=add&x=13&y=7&tr=1&st=0): Versuche auch die Ziffer 2.
3. [Carry ohne Overflow](?mode=over&n=4&sg=1&p=-1&q=-1&_hide=1): Welches Ergebnis steht im Speicher?
4. [Overflow ohne Carry](?mode=over&n=8&sg=1&p=127&q=1&_hide=1): Warum wird aus 127 + 1 eine negative Zahl?
5. [200 + 100 im Byte](?mode=over&n=8&sg=0&p=200&q=100&_hide=1): Schätze das gespeicherte Ergebnis.
6. [Gegenzahl von 5](?mode=tc&tv=neg&v=5&ts=0): Gehe Schritt für Schritt vor.
7. [−128 hat keine Gegenzahl](?mode=tc&tv=neg&v=-128): Was fällt auf?
8. [13 − 20](?mode=tc&tv=sub&a=13&b=20&ts=0): Rechne selbst mit.
9. [Bitmuster lesen](?mode=tc&tv=wert&bp=133): Kippe einzelne Bits.
10. [−5 nach rechts](?mode=shift&sv=rechts&z=251&k=1): Schalte zwischen logisch und arithmetisch um.
11. [100 nach links](?mode=shift&sv=links&z=100&k=2&_hide=1): Passt 400 in 8 Bit?
12. [1011 · 0101](?mode=shift&sv=mal&mx=11&my=5&ms=0): Zeile für Zeile.
13. [Üben](?mode=ueben&qn=1): 12 Aufgabenarten.

## Aufgaben

**Aufgabe 1.** Addiere schriftlich 0110 und 0111. [Laden](?mode=add&x=6&y=7&_hide=1)

<details><summary>Lösung anzeigen</summary>

0110 + 0111 = 1101₂ = 13. Überträge entstehen in den Spalten 1 und 2.

</details>

**Aufgabe 2.** Ein 8-Bit-Speicher ohne Vorzeichen rechnet 173 + 90. Was steht danach darin? [Laden](?mode=over&n=8&sg=0&p=173&q=90&_hide=1)

<details><summary>Lösung anzeigen</summary>

173 + 90 = 263 = 1 0000 0111₂. Die vordere 1 (Carry) passt nicht hinein, gespeichert bleibt 0000 0111 = 7.

</details>

**Aufgabe 3.** Gib −20 als 8-Bit-Zweierkomplement an. [Laden](?mode=tc&tv=neg&v=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

20 = 0001 0100, umgekehrt 1110 1011, plus 1: 1110 1100.

</details>

**Aufgabe 4.** Bei 4 Bit mit Vorzeichen: Was ergibt 5 + 4? Carry, Overflow? [Laden](?mode=over&n=4&sg=1&p=5&q=4&_hide=1)

<details><summary>Lösung anzeigen</summary>

5 + 4 = 9 passt nicht in den Bereich −8 bis 7. Gespeichert wird 1001 = −7. Carry 0, Overflow 1.

</details>

**Aufgabe 5.** Welche Zahl ist 1001 0110 als Zweierkomplement? [Laden](?mode=tc&tv=wert&bp=150&_hide=1)

<details><summary>Lösung anzeigen</summary>

−128 + 16 + 4 + 2 = −106. Ohne Vorzeichen wäre es 150.

</details>

**Aufgabe 6.** Schiebe 0000 1011 um 3 Stellen nach links. Welche Zahl entsteht? [Laden](?mode=shift&sv=links&z=11&k=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

0101 1000 = 88 = 11 · 8. Nur Nullen sind hinausgefallen, das Ergebnis stimmt.

</details>

**Aufgabe 7 (erhöhtes Niveau).** Warum hat der Bereich im Zweierkomplement eine negative Zahl mehr als positive?

<details><summary>Lösung anzeigen</summary>

Von den 2ⁿ Mustern beginnen die Hälfte mit 1 (negativ) und die Hälfte mit 0. Zu den Mustern mit 0 gehört auch die 0 selbst. Daher bleiben 2ⁿ⁻¹ − 1 positive, aber 2ⁿ⁻¹ negative Zahlen.

</details>

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „1 + 1 = 2, also schreibe ich 2.“ | „Selbst rechnen“ lehnt die Ziffer 2 ab. |
| „Ein Übertrag vorn ist immer ein Überlauf.“ | −1 + (−1): Carry ja, Overflow nein. |
| „Für eine negative Zahl kippt man nur das erste Bit.“ | 1000 0101 ist −123, nicht −5. |
| „Der Computer rechnet immer richtig.“ | 127 + 1 ergibt bei 8 Bit −128. |
| „Rechts schieben ist immer genau halbieren.“ | −5 wird −3, 7 wird 3. |

## Ideen für den Unterricht

- **Rollenspiel:** Jede Person ist eine Spalte und gibt den Übertrag nach links weiter.
- **Unplugged:** Den Zahlenkreis mit 4 Bit auf Karten legen und mit einer Spielfigur vorrücken.
- **Vorhersagen:** Vor dem Laden schätzen, ob Carry oder Overflow entsteht.
- **Programmieren:** In einer Sprache mit festen Zahltypen ein Byte bis über 255 hochzählen und das Verhalten erklären. Python selbst rechnet mit beliebig großen Zahlen.
- **Anschluss:** Die Schaltung dazu behandelt das Addierwerk.

Hinweis: In echten Rechnern merken sich Statusbits, ob Carry oder Overflow aufgetreten ist. Die Simulation behandelt nur ganze Zahlen mit fester Breite von 4 bis 16 Bit; Kommazahlen und Division kommen nicht vor.
