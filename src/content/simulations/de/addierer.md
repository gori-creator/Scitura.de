---
description: "Halbaddierer und Volladdierer: Addieren mit XOR, UND und ODER, Addierwerk für 4 und 8 Bit mit sichtbarem Übertrag, schriftliche Addition im Binärsystem, Überlauf, Laufzeit in Gatterstufen und Übungsaufgaben."
---

## Worum geht es?

Ein Rechner addiert mit **Logikgattern**. Ein Gatter kennt nur 0 und 1. Trotzdem lässt sich aus wenigen Gattern ein Schaltnetz bauen, das zwei Zahlen addiert. Man beginnt mit einer einzigen Stelle und setzt viele solche Bausteine hintereinander.

Die Simulation hat fünf Ansichten:

- **Halbaddierer:** zwei Bits addieren. Schalter antippen, Lampen und Wahrheitstafel beobachten.
- **Volladdierer:** drei Bits addieren (A, B und den Übertrag von rechts), als Gatterbild oder als Bausteine.
- **Addierwerk:** 4 oder 8 Volladdierer in einer Kette. Der Übertrag läuft sichtbar von rechts nach links.
- **Laufzeit:** Zeitdiagramm. Wie lange dauert es, bis alle Ausgänge stimmen?
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Addieren im Binärsystem

Wie beim schriftlichen Addieren im Zehnersystem rechnet man **von rechts nach links**. Wird eine Stelle zu groß, gibt es einen **Übertrag** in die nächste. Im Binärsystem passiert das schon ab 2:

| Rechnung | Ergebnis | Übertrag | Summenbit |
|---|---|---|---|
| 0 + 0 | 0 | 0 | 0 |
| 0 + 1 | 1 | 0 | 1 |
| 1 + 0 | 1 | 0 | 1 |
| 1 + 1 | 10₂ = 2 | 1 | 0 |

**1 + 1 ist 10₂, nicht 11₂.** 11₂ wäre die Zahl 3.

## Der Halbaddierer

Der **Halbaddierer** hat zwei Eingänge A und B und zwei Ausgänge: die **Summe S** und den **Übertrag Ü** (englisch carry).

- S ist 1, wenn **genau ein** Eingang 1 ist: ein **XOR**-Gatter. S = A ⊕ B.
- Ü ist 1, wenn **beide** Eingänge 1 sind: ein **UND**-Gatter. Ü = A ∧ B.

Zusammen ergeben Ü und S die zweistellige Binärzahl „Ü S“. Ihr Wert ist genau A + B.

**Warum nicht ODER?** Ein ODER-Gatter liefert bei A = B = 1 eine 1. Zusammen mit dem Übertrag stünde dann 11₂ = 3 da. Schalte in der Ansicht „Halbaddierer“ auf „Summe mit ODER“: Nur die letzte Zeile der Tafel ist falsch.

„Halb“ heißt der Baustein, weil ihm etwas fehlt: Er kann keinen Übertrag aus der Stelle rechts entgegennehmen.

## Der Volladdierer

Ab der zweiten Stelle müssen **drei Bits** addiert werden: A, B und der Übertrag Üₑ von rechts (englisch carry-in). Das macht der **Volladdierer**. Er besteht aus zwei Halbaddierern und einem ODER:

1. Erster Halbaddierer: A + B gibt eine Zwischensumme s₁ und den Übertrag ü₁.
2. Zweiter Halbaddierer: s₁ + Üₑ gibt die Summe S und den Übertrag ü₂.
3. Der ausgehende Übertrag ist Üₐ = ü₁ ∨ ü₂.

Die Teilüberträge ü₁ und ü₂ sind **nie gleichzeitig 1**. Deshalb genügt ein ODER.

| A | B | Üₑ | Üₐ | S | Wert |
|---|---|---|---|---|---|
| 0 | 0 | 0 | 0 | 0 | 0 |
| 0 | 0 | 1 | 0 | 1 | 1 |
| 0 | 1 | 0 | 0 | 1 | 1 |
| 0 | 1 | 1 | 1 | 0 | 2 |
| 1 | 0 | 0 | 0 | 1 | 1 |
| 1 | 0 | 1 | 1 | 0 | 2 |
| 1 | 1 | 0 | 1 | 0 | 2 |
| 1 | 1 | 1 | 1 | 1 | 3 |

Die Summe ist 1, wenn eine **ungerade** Zahl der drei Bits 1 ist: S = A ⊕ B ⊕ Üₑ. Der Übertrag ist 1, wenn **mindestens zwei** Bits 1 sind: Üₐ = (A ∧ B) ∨ (Üₑ ∧ (A ⊕ B)). Ein Volladdierer braucht **5 Gatter**: 2 XOR, 2 UND, 1 ODER.

## Das Addierwerk (Ripple-Carry)

Für Zahlen mit mehreren Stellen setzt man je Stelle einen Volladdierer. Der Übertrag einer Stelle geht in den Eingang der nächsten. So entsteht das **Ripple-Carry-Addierwerk** (ripple heißt „sich kräuseln“: der Übertrag läuft wie eine Welle).

**Stelle 0** hat keinen Übertrag von rechts. Deshalb genügt dort ein **Halbaddierer** (2 Gatter). Nimmt man trotzdem einen Volladdierer mit Übertrag 0, kommt dasselbe heraus. Der Eingang bleibt dann frei für andere Zwecke, zum Beispiel um noch 1 dazuzuzählen.

**Überlauf:** Ein 4-Bit-Addierwerk hat nur vier Summenausgänge, also Werte von 0 bis 15. Ist das Ergebnis größer, ist der letzte Übertrag Ü₄ = 1. Er darf nicht verloren gehen.

Beispiel: 1111 + 0001 = 1 0000₂ = 16. Die vier Summenbits sind 0000, Ü₄ = 1.

## Laufzeit: Warum nicht alles gleichzeitig fertig ist

Jedes Gatter braucht eine kurze Zeit, bis sein Ausgang stimmt. **Annahme der Simulation:** Jedes Gatter braucht **1 Zeiteinheit**, Leitungen brauchen keine. Vor dem Start liegen überall 0.

Die Stelle 2 kann erst richtig rechnen, wenn der Übertrag aus Stelle 1 angekommen ist, und die Stelle 1 erst, wenn der aus Stelle 0 da ist. Die Stellen rechnen zwar alle gleichzeitig los, aber **nicht alle sind gleichzeitig fertig**. Unterwegs zeigen die Ausgänge **falsche Zwischenwerte**.

Für 1111 + 0001 (Volladdierer überall):

| t | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|---|
| Summe S₃ S₂ S₁ S₀ | 0000 | 0000 | 1110 | 1100 | 1100 | 1000 | 1000 | 0000 |

Die Überträge Ü₁ bis Ü₄ stimmen nach 2, 4, 6 und 8 Einheiten. Mit einem Halbaddierer an Stelle 0 sind es 1, 3, 5 und 7.

Der **längste mögliche Weg** hängt nicht von den Zahlen ab. Mit Volladdierer an Stelle 0 sind es **2n + 1** Einheiten, mit Halbaddierer **2n − 1**:

| Stellen n | 4 | 8 | 16 | 32 | 64 |
|---|---|---|---|---|---|
| 2n + 1 | 9 | 17 | 33 | 65 | 129 |

Die Zeit wächst also **linear** mit der Zahl der Stellen. Echte Prozessoren verkürzen die Kette, indem sie Überträge im Voraus bestimmen (**Carry-Lookahead**). Das braucht mehr Gatter, ist aber schneller.

## Ausprobieren

1. [Halbaddierer: 1 + 1](?mode=halb&a=1&b=1&_hide=1): Sage vorher, was die beiden Lampen zeigen.
2. [Falscher Versuch mit ODER](?mode=halb&sg=or&a=1&b=1&_hide=1): Welche Zeile ist falsch?
3. [Volladdierer: 1 + 1 + 1](?mode=voll&a=1&b=1&c=1&_hide=1): Bestimme beide Ausgänge.
4. [Als Bausteine](?mode=voll&fv=baustein&a=1&b=0&c=1&_hide=1): Welche Halbaddierer liefern einen Übertrag?
5. [Addierwerk: 5 + 3](?mode=werk&x=5&y=3&_hide=1): Rechne zuerst schriftlich.
6. [Der Übertrag läuft](?mode=werk&x=15&y=1&t=2): Drücke „Ein Zeitschritt“, bis alle Stellen ein Häkchen haben.
7. [Stelle 0 mit Halbaddierer](?mode=werk&x=15&y=1&h0=halb&t=1): Vergleiche die Zeiten.
8. [8 Bit: 200 + 100](?mode=werk&n=8&x=200&y=100&_hide=1): Passt die Summe in 8 Bit?
9. [Längster Weg](?mode=zeit&x=15&y=0&c=1&_hide=1): Nach wie vielen Einheiten ist alles richtig?
10. [8 Bit: 255 + 1](?mode=zeit&n=8&x=255&y=1&_hide=1): Schätze die Zeit, dann lass den Übertrag laufen.
11. [Üben](?mode=ueben&qn=1): 12 Aufgabenarten.

Tippe in den Ansichten „Addierwerk“ und „Laufzeit“ auf die Bits, um andere Zahlen einzustellen.

## Aufgaben

**Aufgabe 1.** Addiere 0110 und 0111 schriftlich. Wie groß sind die Überträge Ü₁ bis Ü₄? [Laden](?mode=werk&x=6&y=7&_hide=1)

<details><summary>Lösung anzeigen</summary>

0110 + 0111 = 1101₂ = 13 (6 + 7). Überträge: Ü₁ = 0 (0 + 1), Ü₂ = 1 (1 + 1), Ü₃ = 1 (1 + 1 + 1), Ü₄ = 0 (0 + 0 + 1). Kein Überlauf.

</details>

**Aufgabe 2.** Ein Volladdierer bekommt A = 1, B = 0 und Üₑ = 1. Was liegt an S und Üₐ? [Laden](?mode=voll&a=1&b=0&c=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

1 + 0 + 1 = 2 = 10₂, also S = 0 und Üₐ = 1.

</details>

**Aufgabe 3.** Wie viele Gatter hat ein 8-Bit-Addierwerk mit einem Halbaddierer an Stelle 0?

<details><summary>Lösung anzeigen</summary>

2 + 7 · 5 = 37 Gatter. Mit acht Volladdierern wären es 40.

</details>

**Aufgabe 4.** Wie viele Zeiteinheiten braucht der längste Weg bei 16 Bit mit Volladdierern?

<details><summary>Lösung anzeigen</summary>

2 · 16 + 1 = 33 Einheiten. Mit Halbaddierer an Stelle 0 sind es 31.

</details>

**Aufgabe 5.** Bei 4 Bit ergibt 9 + 8 einen Überlauf. Was steht in den vier Summenbits, und was bedeutet Ü₄? [Laden](?mode=werk&x=9&y=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

9 + 8 = 17 = 1 0001₂. Die Summenbits sind 0001, Ü₄ = 1. Ü₄ steht für 16: 16 + 1 = 17.

</details>

**Aufgabe 6 (erhöhtes Niveau).** Warum dauert 5 + 2 im Addierwerk nur 2 Zeiteinheiten, obwohl die Kette vier Stellen lang ist? [Laden](?mode=werk&x=5&y=2&t=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

5 = 0101, 2 = 0010: In keiner Stelle sind beide Bits 1, also entsteht kein Übertrag. Jede Summe braucht nur zwei XOR hintereinander. Nur Überträge, die weitergereicht werden, machen die Laufzeit lang.

</details>

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „1 + 1 = 11₂.“ | Halbaddierer mit A = B = 1 zeigt 10₂ = 2. |
| „Ein ODER-Gatter kann addieren.“ | „Summe mit ODER“: Bei 1 + 1 kommt 3 heraus. |
| „Alle Stellen sind gleichzeitig fertig.“ | Die höheren Stellen zeigen erst falsche Werte. |
| „Die Summe passt immer in die vorhandenen Bits.“ | 1111 + 0001 ergibt 0000 mit Überlauf. |
| „Der Übertrag ist nur auf Papier nötig.“ | Jeder Volladdierer hat dafür einen eigenen Eingang. |

## Ideen für den Unterricht

- **Rollenspiel:** Vier Personen sind je eine Stelle. Jede bekommt zwei Karten (0 oder 1) und darf erst rechnen, wenn die rechte Nachbarin ihren Übertrag weitergibt. Mit Stoppuhr wird sichtbar, warum die Kette Zeit kostet.
- **Unplugged:** Die Wahrheitstafel des Halbaddierers aus Karten legen und erst dann die Gatter benennen.
- **Bauen:** Den Halbaddierer in der Simulation zu Logikgattern nachbauen und die Tafel vergleichen.
- **Vorhersagen:** Vor „Ein Zeitschritt“ raten, welche Stellen sich ändern.
- **Weiterdenken:** Wie könnte man den Übertrag aller Stellen gleichzeitig berechnen? Damit kommt man auf Carry-Lookahead.
- **Anschluss:** Negative Zahlen und Subtraktion (Zweierkomplement) und das Speichern von Bits (Flipflops) sind eigene Themen.
