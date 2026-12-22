---
description: "Logikgatter und Schaltnetze: UND, ODER, NICHT, XOR, NAND, NOR und XNOR mit Schaltzeichen, Wahrheitstafel und Stromkreis. Schaltungen bauen, von der Tafel zur Formel, De Morgan, Normalform, KV-Diagramm, alles aus NAND, Übungsaufgaben."
---

## Worum geht es?

Ein Rechner arbeitet mit nur zwei Werten: **0** und **1**. Ein solcher Wert heißt **Signal**. In einer Schaltung bedeutet 1 meist „Spannung da“ und 0 „fast keine Spannung“. Du kannst dir auch „Schalter an“ und „Schalter aus“ oder „wahr“ und „falsch“ denken.

Ein **Logikgatter** ist ein kleiner Baustein. Er bekommt ein oder mehrere Signale an den **Eingängen** und gibt ein Signal am **Ausgang** aus. Verbindet man viele Gatter, entsteht ein **Schaltnetz**. Ein Schaltnetz merkt sich nichts: Der Ausgang hängt nur davon ab, was gerade an den Eingängen liegt.

Die Simulation hat fünf Ansichten:

- **Ein Gatter:** Schalter A und B antippen. Du siehst Lampe, Schaltzeichen, Wahrheitstafel, einen Stromkreis und ein Alltagsbeispiel.
- **Schaltung bauen:** eigene Schaltungen aus Bauteilen und Leitungen, frei oder mit einem Auftrag. Formel und Tafel entstehen von selbst.
- **Von der Tafel zur Schaltung:** du legst fest, wann die Lampe leuchten soll. Die Simulation zeigt Formel, KV-Diagramm und Schaltung.
- **Alles aus NAND:** andere Gatter nur aus NAND-Gattern nachbauen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Die Grundgatter

Eine **Wahrheitstafel** listet alle möglichen Eingaben auf und zeigt jeweils den Ausgang X.

| A | B | UND | ODER | XOR | NAND | NOR | XNOR |
|---|---|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 1 | 1 | 1 |
| 0 | 1 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 0 | 0 | 1 | 1 | 1 | 0 | 0 |
| 1 | 1 | 1 | 1 | 0 | 0 | 0 | 1 |

Das **NICHT** hat nur einen Eingang: Aus 0 wird 1, aus 1 wird 0.

| Gatter | Regel | Formel | Zeichen (IEC) | Alltagsbeispiel |
|---|---|---|---|---|
| UND | 1 nur, wenn beide 1 sind | A ∧ B | `&` | Presse mit zwei Tastern |
| ODER | 1, wenn mindestens einer 1 ist | A ∨ B | `≥1` | Glocke mit zwei Klingelknöpfen |
| NICHT | das Gegenteil | ¬A | `1` mit Kreis | Licht im Kühlschrank |
| XOR | 1, wenn genau einer 1 ist | A ⊕ B | `=1` | Treppenlicht mit zwei Schaltern |
| NAND | Gegenteil von UND | ¬(A ∧ B) | `&` mit Kreis | Warnlampe im Auto |
| NOR | Gegenteil von ODER | ¬(A ∨ B) | `≥1` mit Kreis | grüne Lampe, wenn zwei Parkplätze frei sind |
| XNOR | 1, wenn beide gleich sind | ¬(A ⊕ B) | `=1` mit Kreis | Vergleich zweier Bits |

Die **Schaltzeichen** sind Rechtecke nach der Norm IEC 60617. Ein kleiner Kreis am Ausgang bedeutet „umgekehrt“. Du kannst auf die amerikanischen Formen umschalten.

In Büchern siehst du auch andere Schreibweisen: A · B für UND, A + B für ODER, ein Strich über A für NICHT A.

## ODER und XOR: nicht verwechseln

Im Alltag heißt „oder“ oft „entweder das eine oder das andere“. In der Logik ist das anders:

- **ODER** ist auch dann 1, wenn **beide** Eingänge 1 sind.
- **XOR** (exklusives ODER, „entweder – oder“) ist dann **0**.

Nur die letzte Zeile der Tafel unterscheidet die beiden. Stelle beide Schalter auf 1 und wechsle zwischen ODER und XOR.

## Schalter in Reihe und parallel

Man kann die Gatter auch mit Schaltern und einer Lampe nachbauen. Dabei heißt 1: Der Schalter ist gedrückt.

- Ein **Schließer** schließt den Stromkreis, wenn man drückt.
- Ein **Öffner** unterbricht ihn, wenn man drückt.
- **In Reihe** (hintereinander) heißt: Beide müssen leiten. Zwei Schließer in Reihe ergeben ein **UND**.
- **Parallel** (nebeneinander) heißt: Ein Weg genügt. Zwei Schließer parallel ergeben ein **ODER**.
- Ein Öffner allein ergibt **NICHT**.
- Zwei Öffner parallel ergeben **NAND**, zwei Öffner in Reihe **NOR**.

In echten Chips schalten **Transistoren** (winzige elektronische Schalter). Die Logik bleibt dieselbe.

## Wahrheitstafel und Zahl der Zeilen

Jeder Eingang kann zwei Werte haben. Bei n Eingängen gibt es deshalb **2ⁿ** Zeilen.

| Eingänge n | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| Zeilen 2ⁿ | 2 | 4 | 8 | 16 | 32 |

Jeder neue Eingang **verdoppelt** die Zahl der Zeilen. Schreibe die Zeilen wie beim Zählen mit Binärzahlen: 000, 001, 010, 011, 100, 101, 110, 111. Der Eingang A steht links.

## Schaltungen lesen und Formeln

Lies eine Schaltung **von links nach rechts**. Berechne jedes Gatter erst, wenn du beide Eingänge kennst. Zwischenergebnisse bekommen eigene Spalten.

Beispiel: X = A ∧ (B ∨ C), die Alarmanlage (A = scharf, B = Tür offen, C = Fenster offen).

| A | B | C | B ∨ C | X |
|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 1 | 0 |
| 0 | 1 | 0 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 |
| 1 | 0 | 0 | 0 | 0 |
| 1 | 0 | 1 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 |
| 1 | 1 | 1 | 1 | 1 |

Die Klammer wird zuerst berechnet. Ohne Klammer ist vereinbart: erst NICHT, dann UND, dann ODER.

## Rechenregeln

Zwei Formeln sind **gleichwertig**, wenn sie dieselbe Wahrheitstafel haben.

| Regel | Formel |
|---|---|
| Vertauschen | A ∧ B = B ∧ A, A ∨ B = B ∨ A |
| Mit 0 und 1 | A ∧ 1 = A, A ∧ 0 = 0, A ∨ 0 = A, A ∨ 1 = 1 |
| Mit sich selbst | A ∧ A = A, A ∨ A = A |
| Mit dem Gegenteil | A ∧ ¬A = 0, A ∨ ¬A = 1 |
| Doppelt verneint | ¬¬A = A |
| Ausklammern | (A ∧ B) ∨ (A ∧ C) = A ∧ (B ∨ C) |
| De Morgan 1 | ¬(A ∧ B) = ¬A ∨ ¬B |
| De Morgan 2 | ¬(A ∨ B) = ¬A ∧ ¬B |

**De Morgan** heißt: Löst du die Klammer unter einem NICHT auf, verneinst du jeden Teil und tauschst UND mit ODER. Die Tafel zu ¬(A ∧ B) ist 1, 1, 1, 0. Die Tafel zu ¬A ∧ ¬B ist 1, 0, 0, 0. Beide sind also **nicht** gleich.

## Die disjunktive Normalform

So findest du zu jeder Tafel eine Formel:

1. Suche alle Zeilen mit X = 1.
2. Schreibe zu jeder Zeile einen **UND-Term**: Eingänge mit 1 bleiben, Eingänge mit 0 werden verneint.
3. Verbinde alle Terme mit **ODER**.

Das Ergebnis heißt **disjunktive Normalform** (disjunktiv = mit ODER verbunden).

Beispiel **Mehrheit aus drei**: X = 1, wenn mindestens zwei Eingänge 1 sind. Das sind die Zeilen 011, 101, 110 und 111.

X = (¬A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ ¬C) ∨ (A ∧ B ∧ C)

Als Schaltung braucht das 3 NICHT, 4 UND und 1 ODER, also **8 Gatter**. Ist X in keiner Zeile 1, so ist X = 0. Ist X in jeder Zeile 1, so ist X = 1. Dafür braucht man kein Gatter.

## Vereinfachen mit dem KV-Diagramm

Das **KV-Diagramm** (nach Karnaugh und Veitch) ist die Tafel als Raster. Benachbarte Felder unterscheiden sich in genau **einem** Eingang. Deshalb stehen die Spalten in der Reihenfolge **00, 01, 11, 10**, nicht in der Zählreihenfolge.

Mehrheit aus drei:

| A \ BC | 00 | 01 | 11 | 10 |
|---|---|---|---|---|
| 0 | 0 | 0 | 1 | 0 |
| 1 | 0 | 1 | 1 | 1 |

So gehst du vor:

1. Fasse Einsen zu **Blöcken** mit 1, 2, 4, 8 oder 16 Feldern zusammen (Rechtecke).
2. Nimm die Blöcke so groß wie möglich und so wenige wie möglich. Sie dürfen sich überlappen.
3. Jede 1 muss in einem Block liegen, keine 0 darf darin sein.
4. Zu jedem Block gehört ein Term. Eingänge, die sich im Block **ändern**, fallen weg.

Im Beispiel gibt es drei Zweierblöcke: B ∧ C, A ∧ C und A ∧ B. Also:

**X = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)**, nur **4 Gatter** statt 8.

**Die Ränder sind Nachbarn.** Das Diagramm ist wie aufgerollt: Die linke Spalte grenzt an die rechte, die obere Zeile an die untere. Bei 4 Eingängen bilden sogar die **vier Ecken** einen Block. Sind nur die Ecken 1 (Zeilen 0000, 0010, 1000, 1010), so ist X = ¬B ∧ ¬D.

## Alles aus NAND

Aus dem NAND-Gatter allein lässt sich jedes andere Gatter bauen. Man sagt: NAND ist **universell**. Das gilt auch für NOR.

| Gatter | Umformung | NAND-Gatter |
|---|---|---|
| NICHT | A NAND A | 1 |
| UND | erst A NAND B, dann NICHT | 2 |
| ODER | (¬A) NAND (¬B) | 3 |
| NOR | ODER, dann NICHT | 4 |
| XOR | M = A NAND B, dann (A NAND M) NAND (B NAND M) | 4 |
| XNOR | XOR, dann NICHT | 5 |

Beim XOR wird M **zweimal** benutzt. Gezählt werden NAND-Gatter mit zwei Eingängen.

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „ODER heißt: entweder das eine oder das andere.“ | ODER mit A = B = 1 liefert 1. XOR liefert 0. |
| „UND ist wie Plus: 1 und 1 ergibt 2.“ | Es gibt nur 0 und 1. 1 ∧ 1 = 1. |
| „¬(A ∧ B) ist dasselbe wie ¬A ∧ ¬B.“ | Die Tafeln sind verschieden. Richtig ist ¬A ∨ ¬B. |
| „Zu einer Tafel gibt es genau eine Schaltung.“ | Normalform und vereinfachte Form: gleiche Tafel, verschieden viele Gatter. |
| „NAND und NOR sind seltene Sonderfälle.“ | Ansicht „Alles aus NAND“: Aus einer Sorte entsteht alles. |
| „Ausgang 0 heißt kaputt oder nicht angeschlossen.“ | 0 ist ein gültiges Signal. Ein offener Eingang wird mit „?“ gezeigt. |
| „Drei Eingänge haben 6 Zeilen.“ | Es sind 2 · 2 · 2 = 8 Zeilen. |

Typische Fehler beim Rechnen: Zeilen vergessen, die Reihenfolge 00, 01, 11, 10 im KV-Diagramm nicht einhalten und Randnachbarn übersehen.

## Ausprobieren

1. [UND: Presse mit zwei Tastern](?mode=gatter&gt=and&a=1&_hide=1): Schalte B ein. Wann läuft die Presse?
2. [ODER: beide Schalter an](?mode=gatter&gt=or&a=1&b=1&_hide=1): Wechsle zu XOR. Was ändert sich?
3. [Treppenlicht](?mode=gatter&gt=xor&a=1&_hide=1): Lege abwechselnd A und B um. Ändert sich das Licht jedes Mal?
4. [Warnlampe im Auto](?mode=gatter&gt=nand&a=1&b=1&_hide=1): Wann geht die Lampe an?
5. [NOR: zwei Parkplätze](?mode=gatter&gt=nor&_hide=1): Sage vorher, wann die grüne Lampe leuchtet.
6. [Lüfter im Bad bauen](?mode=bauen&zl=lueften&_hide=1): Der Lüfter läuft, wenn das Licht an ist und das Fenster zu ist.
7. [Fertige Alarmanlage](?mode=bauen&zl=alarm&cb=i02i07i0com55r78212ae5204&a=1&c=1&_hide=1): Drücke „Signal Schritt für Schritt“.
8. [XOR aus Grundgattern bauen](?mode=bauen&zl=xor&_hide=1): Nur UND, ODER und NICHT sind erlaubt.
9. [De Morgan: NAND ohne NAND](?mode=bauen&zl=demorgan&_hide=1): Nimm NICHT und ODER.
10. [Genau einer von dreien](?mode=bauen&zl=genau1&_hide=1): Warum reicht A ⊕ B ⊕ C nicht?
11. [Freie Schaltung](?mode=bauen&zl=frei&_hide=1): Baue eine Schaltung und lies die Formel.
12. [Normalform der Mehrheit](?mode=tafel&n=3&f=00010111&vf=dnf&_hide=1): Zähle die Gatter.
13. [Vereinfachte Mehrheit](?mode=tafel&n=3&f=00010111&vf=kurz&_hide=1): Welche Blöcke siehst du?
14. [Vier Ecken, ein Block](?mode=tafel&n=4&f=1010000010100000&vf=kurz&_hide=1): Tippe weitere Felder an.
15. [NICHT aus NAND](?mode=nand&nz=not&_hide=1): Schaffst du es mit einem Gatter?
16. [XOR aus vier NAND](?mode=nand&nz=xor&_hide=1): Probiere selbst, dann „Lösung zeigen“.
17. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1&_hide=1): sechs Arten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

**Grundniveau**

**1. Ausgänge bestimmen.** A = 1, B = 0. Was liefern UND, ODER, XOR, NAND und NOR? [Zur Kontrolle](?mode=gatter&gt=and&a=1&b=0&_hide=1)

<details>
<summary>Lösung</summary>

UND **0**, ODER **1**, XOR **1**, NAND **1**, NOR **0**.

</details>

**2. Gatter erkennen.** Die Ergebnisspalte für die Zeilen 00, 01, 10, 11 ist 1, 0, 0, 0. Welches Gatter ist das? [Zur Kontrolle](?mode=gatter&gt=nor&_hide=1)

<details>
<summary>Lösung</summary>

Nur wenn beide Eingänge 0 sind, kommt 1 heraus: **NOR**.

</details>

**3. Alltag.** Im Auto soll die Innenlampe leuchten, wenn die Fahrertür oder die Beifahrertür offen ist, auch wenn beide offen sind. Welches Gatter passt? [Zur Kontrolle](?mode=gatter&gt=or&_hide=1)

<details>
<summary>Lösung</summary>

**ODER** (A = Fahrertür offen, B = Beifahrertür offen). Ein XOR wäre falsch, denn bei zwei offenen Türen wäre das Licht aus.

</details>

**4. Zeilen zählen.** Wie viele Zeilen hat die Tafel bei 3 und bei 5 Eingängen? [Ansicht mit 3 Eingängen](?mode=tafel&n=3&_hide=1)

<details>
<summary>Lösung</summary>

2³ = **8** und 2⁵ = **32** Zeilen.

</details>

**5. Schaltung lesen.** X = A ∧ (B ∨ C). Bestimme X für A = 1, B = 0, C = 1. Wie oft ist X = 1 in der ganzen Tafel? [Zur Kontrolle](?mode=bauen&zl=alarm&cb=i02i07i0com55r78212ae5204&a=1&b=0&c=1&_hide=1)

<details>
<summary>Lösung</summary>

B ∨ C = 0 ∨ 1 = 1, dann 1 ∧ 1 = **1**. Die Einsen stehen in den Zeilen 101, 110 und 111: **3 Mal**.

</details>

**6. Lüfter.** Der Lüfter läuft, wenn das Licht an ist (A = 1) und das Fenster nicht offen ist (B = 0). Schreibe die Tafel und die Formel auf. [Zur Kontrolle](?mode=bauen&zl=lueften&_hide=1)

<details>
<summary>Lösung</summary>

Zeilen 00, 01, 10, 11: **0, 0, 1, 0**. Formel: **X = A ∧ ¬B**. Man braucht 2 Gatter: ein NICHT und ein UND.

</details>

**Erhöhtes Niveau**

**7. Tafel aufstellen.** Stelle die Tafel zu X = ¬(A ∨ B) ∧ C auf. [Zur Kontrolle](?mode=tafel&n=3&f=01000000&vf=kurz&_hide=1)

<details>
<summary>Lösung</summary>

¬(A ∨ B) = 1 nur bei A = B = 0. Dazu muss C = 1 sein. Ergebnisspalte 000 bis 111: **0, 1, 0, 0, 0, 0, 0, 0**. Also X = ¬A ∧ ¬B ∧ C.

</details>

**8. Normalform.** Gib die disjunktive Normalform zum XOR an. Wie viele Gatter braucht sie? [Zur Kontrolle](?mode=tafel&n=2&f=0110&vf=dnf&_hide=1)

<details>
<summary>Lösung</summary>

Einsen in den Zeilen 01 und 10: **X = (¬A ∧ B) ∨ (A ∧ ¬B)**. 2 NICHT, 2 UND, 1 ODER: **5 Gatter**. Mit NAND allein reichen 4.

</details>

**9. Umschalter.** Die Ergebnisspalte für 000 bis 111 ist 0, 0, 1, 1, 0, 1, 0, 1. Gib die Normalform an und vereinfache mit dem KV-Diagramm. [Zur Kontrolle](?mode=tafel&n=3&f=00110101&vf=kurz&_hide=1)

<details>
<summary>Lösung</summary>

Einsen in den Zeilen 010, 011, 101, 111. Normalform: (¬A ∧ B ∧ ¬C) ∨ (¬A ∧ B ∧ C) ∨ (A ∧ ¬B ∧ C) ∨ (A ∧ B ∧ C). Vereinfacht: **X = (¬A ∧ B) ∨ (A ∧ C)**. A wählt also aus, ob B oder C durchkommt. Gatter: 4 statt 8.

</details>

**10. De Morgan.** Forme ¬(¬A ∨ B) um, sodass kein NICHT mehr vor einer Klammer steht. [Zur Kontrolle](?mode=tafel&n=2&f=0010&vf=kurz&_hide=1)

<details>
<summary>Lösung</summary>

¬(¬A ∨ B) = ¬¬A ∧ ¬B = **A ∧ ¬B**. Die Tafel ist 0, 0, 1, 0, wie beim Lüfter.

</details>

**11. KV-Diagramm mit 4 Eingängen.** X ist 1 in den Zeilen 0011, 0110, 0111, 1011, 1110 und 1111. Vereinfache. [Zur Kontrolle](?mode=tafel&n=4&f=0001001100010011&vf=kurz&_hide=1)

<details>
<summary>Lösung</summary>

Ein Viererblock C ∧ D (0011, 0111, 1011, 1111) und ein Viererblock B ∧ C (0110, 0111, 1110, 1111). Also **X = (B ∧ C) ∨ (C ∧ D)** mit 3 Gattern. Die Normalform braucht 10 Gatter (3 NICHT, 6 UND, 1 ODER). Ausklammern: C ∧ (B ∨ D), sogar nur 2 Gatter.

</details>

**12. XOR aus NAND.** Zeige mit einer Tafel: Mit M = A NAND B ist (A NAND M) NAND (B NAND M) gleich A XOR B. [Zur Kontrolle](?mode=nand&nz=xor&_hide=1)

<details>
<summary>Lösung</summary>

| A | B | M | P = A NAND M | Q = B NAND M | P NAND Q |
|---|---|---|---|---|---|
| 0 | 0 | 1 | 1 | 1 | 0 |
| 0 | 1 | 1 | 1 | 0 | 1 |
| 1 | 0 | 1 | 0 | 1 | 1 |
| 1 | 1 | 0 | 1 | 1 | 0 |

Die letzte Spalte 0, 1, 1, 0 ist **XOR**.

</details>

**13. Mehrheit von Hand.** Vereinfache die Normalform der Mehrheit ohne KV-Diagramm. Tipp: Den Term A ∧ B ∧ C darfst du mehrfach benutzen. [Zur Kontrolle](?mode=tafel&n=3&f=00010111&vf=kurz&_hide=1)

<details>
<summary>Lösung</summary>

Kombiniere jeden der drei anderen Terme mit A ∧ B ∧ C. Zum Beispiel: (¬A ∧ B ∧ C) ∨ (A ∧ B ∧ C) = (¬A ∨ A) ∧ B ∧ C = B ∧ C. Ebenso entstehen A ∧ C und A ∧ B. Also **X = (A ∧ B) ∨ (A ∧ C) ∨ (B ∧ C)**.

</details>

## Unplugged: ohne Rechner

**Menschliche Gatter.**

1. Jedes Kind ist ein Gatter mit einem Zettel (UND, ODER, NICHT).
2. Die Signale sind Karten mit 0 oder 1.
3. Zwei Kinder sind die Schalter, eines ist die Lampe.
4. Gebt die Karten weiter und prüft alle vier Schalterstellungen.
5. Überlegt: Wer muss warten, bis er rechnen darf? Das ist die Reihenfolge der Gatter.

**Stromkreis im Kleinen.** Mit Batterie, Lämpchen und zwei Tastern (nur mit kleiner Spannung) lassen sich UND (in Reihe) und ODER (parallel) nachbauen.

## Für Lehrkräfte

**Einsatz:** Die Simulation passt zu Schaltalgebra und technischer Informatik ab Klasse 8. Grundgatter, Schalter und Tafeln eignen sich für die Sekundarstufe I, Normalform, KV-Diagramm und NAND-Schaltungen für die Oberstufe.

**Bezug zu Bildungsstandards:** Allgemein formuliert fördert die Simulation das Modellieren mit logischen Verknüpfungen, das Darstellen in Tafeln, Formeln und Schaltplänen, das Argumentieren mit Gleichwertigkeit und das Testen von Lösungen.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Signale, UND, ODER, NICHT | „Presse“, „Glocke“, Aufgaben 1 bis 3 |
| Schaltnetze | Tafel lesen, Schaltung bauen | „Lüfter“, „Alarmanlage“, Aufgaben 4 bis 6 |
| Algebra | De Morgan, Normalform | Aufgaben 7, 8 und 10 |
| Vereinfachen | KV-Diagramm | Aufgaben 9, 11 und 13 |
| Vertiefung | universelles Gatter | „XOR aus vier NAND“, Aufgabe 12 |

**Differenzierung:** Das Grundniveau (Aufgaben 1 bis 6) arbeitet mit Tafeln und kleinen Schaltungen. Schnelle Lernende lösen Aufgaben 7 bis 13 oder bauen „Genau einer von dreien“ und „Umschalter“ selbst. Zur Unterstützung dienen „Schritt für Schritt“, die Kontaktbilder und die Lösung zum Einblenden.

**Geteilte Links:** Ansicht, Auftrag, Schalter, Ergebnisspalte und gebaute Schaltung stehen im Link. So kannst du Schaltungen verteilen oder Ergebnisse einsammeln.

**Grenzen des Modells:** Die Gatter schalten hier **sofort**. Echte Gatter brauchen eine kurze Laufzeit; „Schritt für Schritt“ zeigt nur die Reihenfolge. 0 und 1 sind idealisierte Spannungsbereiche. Es gibt keine **Rückkopplung** (Leitung zurück zu einem früheren Gatter), also auch keinen Speicher. Das Kontaktbild erklärt nur die Logik; in Chips schalten Transistoren. Der Editor ist auf 4 Schalter, 3 Lampen und 24 Bauteile begrenzt. Die Gatterzahl zählt ein Gatter mit drei oder vier Eingängen als eines.
