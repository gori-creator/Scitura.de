---
description: Interaktives Ziegenproblem (Monty Hall) – selbst spielen, alle Fälle zählen, 100 Türen, Regeln ändern und Üben.
---

## Worum geht es?

In einer Spielshow gibt es drei Türen. Hinter einer steht ein **Auto**, hinter den beiden anderen je eine **Ziege**.

1. Du wählst eine Tür. Sie wird mit „Deine Wahl“ markiert.
2. Die Moderation weiß, wo das Auto steht. Sie öffnet eine **andere** Tür mit einer Ziege.
3. Du darfst bei deiner Tür **bleiben** oder zur „anderen Tür“ **wechseln**.

Viele denken: Zwei Türen sind übrig, also ist es 50 : 50. Das stimmt aber nicht!

- **Bleiben** gewinnt nur, wenn die erste Wahl richtig war: Wahrscheinlichkeit $\frac{1}{3}$.
- **Wechseln** gewinnt genau dann, wenn die erste Wahl falsch war: Wahrscheinlichkeit $\frac{2}{3}$.

War die erste Wahl falsch, bleibt nach dem Öffnen nur die Tür mit dem Auto übrig, denn die Moderation darf das Auto nicht zeigen. Bei $n$ Türen öffnet die Moderation alle Türen außer deiner und einer weiteren. Dann gewinnt Bleiben mit $\frac{1}{n}$ und Wechseln mit $\frac{n-1}{n}$.

Das Rätsel wurde 1990 durch die Kolumne von Marilyn vos Savant bekannt. Gestellt hatte es Steve Selvin 1975.

## Bedienung

Wähle unter **Modus** eine Ansicht:

- **Selbst spielen:** Tür antippen, dann bleiben oder wechseln. Unter den Ergebnissen steht deine Bilanz.
- **Viele Spiele simulieren:** Tausende Spiele, Säulen und Verlauf der Gewinnanteile.
- **Baumdiagramm:** die zwei Wege, je nach Strategie hervorgehoben.
- **Alle Fälle:** die gleich wahrscheinlichen Fälle als Türreihen, Schritt für Schritt (Knopf „Nächster Schritt“).
- **100 Türen:** eine Tür wählen, 98 gehen auf. „Viele Runden“ spielt 1000-mal.
- **Regeln ändern:** fünf Moderationen im Vergleich, als Flächenbild und mit Simulation.
- **Verwandte Rätsel:** drei Schachteln und drei Gefangene.
- **Üben:** Aufgaben in zwei Niveaus. Brüche, Dezimalzahlen und Prozent sind erlaubt.

Mit der Tastatur: Bühne anwählen, mit den Pfeiltasten ein Ziel wählen, Enter drücken.

## Die Spielregeln sind entscheidend

Die $\frac{2}{3}$ setzen voraus, dass die Moderation **immer** eine Ziegentür öffnet, **nie** deine Tür, **immer** den Wechsel anbietet und bei zwei Ziegen zufällig wählt. Ändert man das, ändert sich die Antwort. Wichtig ist auch die **Frage**: Wonach genau wird gefragt?

| Regel | gefragt: Wechseln gewinnt, wenn … | Wert |
| --- | --- | --- |
| Moderation weiß Bescheid | … eine Ziege geöffnet wurde | $\frac{2}{3}$ |
| öffnet zufällig | … zufällig eine Ziege zu sehen ist | $\frac{1}{2}$ |
| Wechsel nur, wenn du das Auto hast | … der Wechsel angeboten wird | $0$ |
| Wechsel nur, wenn du eine Ziege hast | … der Wechsel angeboten wird | $1$ |
| nimmt bevorzugt die rechte Tür 3 | … Tür 3 offen ist bzw. Tür 2 offen ist | $\frac{1}{2}$ bzw. $1$ |

Bei der letzten Regel gewinnt Wechseln über alle Spiele trotzdem mit $\frac{2}{3}$. Die geöffnete Tür verrät nur mehr über den Einzelfall.

## Häufigkeit und Wahrscheinlichkeit

„Wechseln: 7 von 10 gewonnen (70 %)“ ist eine **relative Häufigkeit**. Sie schwankt von Serie zu Serie. Die **Wahrscheinlichkeit** $\frac{2}{3}$ ist ein fester Wert, dem sich die Häufigkeit bei vielen Spielen nähert.

## Modellgrenzen

- Die Moderation hält sich streng an die Regel. In einer echten Show wäre das nicht sicher.
- Die Zufallszahlen sind berechnet. Die Simulation zeigt keine neue Theorie, sie bestätigt nur die Rechnung.
- „Gemein“ und „freundlich“ sind erfundene Extremfälle.
- In „Alle Fälle“ wird gezeigt, wie es ist, wenn du Tür 1 wählst. Die anderen Wahlen sehen genauso aus.

## Ausprobieren

1. Spiele zehnmal und **bleibe** immer, dann zehnmal und **wechsle** immer. Vergleiche die Ergebnisse.
2. Zehn Türen: Würdest du wechseln? [10 Türen](?doors=10)
3. Lass 1000 Spiele laufen. Wo pendeln sich die Anteile ein? [Simulation](?mode=simulate) Und mit vier Türen? [4 Türen simulieren](?mode=simulate&doors=4)
4. Zähle die Häkchen. [Alle Fälle](?mode=cases) · [mit 10 Türen](?mode=cases&doors=10)
5. Wähle eine von 100 Türen und sieh zu. [100 Türen](?mode=hundred)
6. Stell die Moderation auf „weiß es nicht“. [Moderation rät](?mode=simulate&host=guess)
7. Zieh Münzen aus den drei Schachteln. [Schachteln](?mode=cousins) · [Gefangene](?mode=cousins&rz=prisoners)

## Aufgaben

### Aufgabe 1: Baumdiagramm

Begründe mit einem Baumdiagramm, dass Wechseln mit $\frac{2}{3}$ gewinnt. [Baumdiagramm](?mode=tree&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Erste Stufe: Die erste Wahl ist mit $\frac{1}{3}$ das Auto, mit $\frac{2}{3}$ eine Ziege. Bei „Auto“ führt Wechseln sicher zur Ziege. Bei „Ziege“ muss die Moderation die andere Ziege zeigen, und Wechseln führt sicher zum Auto. Also $P = \frac{2}{3} \cdot 1 = \frac{2}{3}$.

</details>

### Aufgabe 2: Alle Fälle auszählen

Gehe die drei Fälle durch. In wie vielen gewinnt Bleiben, in wie vielen Wechseln? [Alle Fälle](?mode=cases&cs=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bleiben gewinnt nur, wenn das Auto hinter Tür 1 steht: 1 von 3. Wechseln gewinnt in den anderen 2 von 3 Fällen.

</details>

### Aufgabe 3: Zehn Türen

Wie groß sind die Gewinnchancen bei zehn Türen, wenn acht Ziegentüren geöffnet werden? [10 Türen](?doors=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bleiben $\frac{1}{10}$, Wechseln $\frac{9}{10}$. Die erste Wahl trifft fast nie, und die Moderation lässt ausgerechnet eine Tür zu. Das ist fast immer die mit dem Auto.

</details>

### Aufgabe 4: Die Moderation weiß nichts (Knobelaufgabe)

Die Moderation öffnet zufällig eine der beiden anderen Türen. Zufällig steht dahinter eine Ziege. Lohnt sich das Wechseln jetzt? [Zufällige Moderation](?mode=rules&rule=random&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein, jetzt ist es $\frac{1}{2}$ zu $\frac{1}{2}$. Von sechs gleich wahrscheinlichen Fällen scheiden zwei aus, weil das Auto zum Vorschein käme. Von den übrigen vier gewinnt Wechseln in zwei. Das Wissen der Moderation macht also den Unterschied. [Simulation mit „rät“](?mode=simulate&host=guess)

</details>

### Aufgabe 5: Die faule Moderation

Die Moderation nimmt, wenn sie wählen darf, die rechte Tür 3. Du wählst Tür 1, und sie öffnet Tür 2. Wie groß ist die Chance beim Wechseln? Und wenn sie Tür 3 öffnet? [Faule Moderation](?mode=rules&rule=lazy&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Tür 2 öffnet sie nur, wenn sie muss, also steht das Auto hinter Tür 3: Wechseln gewinnt sicher ($1$). Tür 3 öffnet sie, wenn das Auto hinter Tür 1 oder 2 steht (je $\frac{1}{3}$): Wechseln gewinnt mit $\frac{1}{2}$. Insgesamt: $\frac{1}{3} \cdot 1 + \frac{2}{3} \cdot \frac{1}{2} = \frac{2}{3}$.

</details>

### Aufgabe 6: Vier Türen, nur eine wird geöffnet

Es gibt vier Türen. Die Moderation öffnet nur **eine** Ziegentür. Du darfst bleiben oder zu einer bestimmten der zwei anderen geschlossenen Türen wechseln. Berechne beide Chancen.

<details>
<summary>Lösung anzeigen</summary>

Bleiben: $\frac{1}{4} = 25\,\%$. Wechseln: Mit $\frac{3}{4}$ war die erste Wahl falsch, dann steht das Auto hinter einer der zwei anderen Türen. $P = \frac{3}{4} \cdot \frac{1}{2} = \frac{3}{8} = 37{,}5\,\%$. Wechseln lohnt sich, aber weniger als beim Öffnen von zwei Türen ($\frac{3}{4}$).

</details>

### Aufgabe 7: Häufigkeit oder Wahrscheinlichkeit?

Lea wechselt in 10 Spielen immer und gewinnt 5-mal. Sie sagt: „Wechseln bringt also nur 50 %.“ Was meinst du? [Simulation](?mode=simulate&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\frac{5}{10}$ ist eine relative Häufigkeit aus nur 10 Spielen. Höchstens 5 Gewinne in 10 Spielen kommen beim Wechseln mit etwa 21 % vor. Bei 1000 Spielen liegt der Anteil dagegen meist zwischen $63{,}7\,\%$ und $69{,}6\,\%$.

</details>

### Aufgabe 8: Drei Schachteln

Drei Schachteln enthalten Gold-Gold, Gold-Silber und Silber-Silber. Du ziehst blind eine Münze aus einer zufälligen Schachtel: Sie ist aus Gold. Wie wahrscheinlich ist die andere auch Gold? [Schachteln](?mode=cousins&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\frac{2}{3}$. Gezählt werden die drei Goldmünzen, nicht die Schachteln: Bei zwei davon liegt Gold daneben.

</details>

## Verwandte Themen

- [Baumdiagramm und Pfadregeln](../baumdiagramm-pfadregeln/)
- [Bedingte Wahrscheinlichkeit am Beispiel medizinischer Tests](../bedingte-wahrscheinlichkeit-medizinische-tests/)
- [Vierfeldertafel und Mengendiagramm](../vierfeldertafel-mengendiagramm/)
- [Geburtstagsproblem](../geburtstagsproblem/)

## Ideen für den Unterricht

- **Einsatz:** mehrstufige Zufallsexperimente und Simulationen, etwa ab Klasse 9. Bitte am Lehrplan prüfen.
- **Einstieg:** Lassen Sie die Klasse vorher abstimmen, ob sie wechseln würde. Danach jede Gruppe zehnmal bleiben und zehnmal wechseln, dann alle Ergebnisse sammeln.
- **Aha-Moment:** Mit 100 Türen wird das Ergebnis für viele sofort einleuchtend.
- **Sichern:** Baumdiagramm und „Alle Fälle“ zeigen dieselbe Rechnung auf zwei Arten.
- **Regeln:** „Wonach ist gefragt?“ bei jeder Moderation laut formulieren lassen.
- **Typische Fehlvorstellungen:**
  - „Es sind noch zwei Türen, also 50 : 50.“ Die Moderation wählt nicht zufällig.
  - „Die Moderation gibt mir keine Information.“ Welche Tür sie nicht öffnet, verrät viel.
  - „Es ist egal, ob sie Bescheid weiß.“ Siehe Aufgabe 4.
  - „Wechseln gewinnt immer.“ Mit $\frac{1}{3}$ verliert man beim Wechseln.
  - „Zehnmal verloren, also ist die Rechnung falsch.“ Siehe Aufgabe 7.
