---
description: "k-Means: Zentren setzen, Punkte zuordnen und Zentren verschieben. Startwerte, Wahl von k, Grenzen und Farbreduktion eines Bildes, mit Aufgaben."
---

## Worum geht es?

Auf dem Tisch liegt ein Haufen Knöpfe. Du sollst sie in drei Schalen sortieren. Niemand sagt dir, welcher Knopf in welche Schale gehört. Du legst die Knöpfe zusammen, die sich **ähnlich** sind: die kleinen zu den kleinen, die großen zu den großen.

Ein Computer kann das auch, wenn man jedem Ding **Zahlen** gibt, zum Beispiel Breite und Höhe. Dann ist jedes Ding ein Punkt auf einer Karte. Ähnliche Dinge liegen nah beieinander.

**k-Means** ist ein Verfahren, das solche Punkte in **k Gruppen** teilt. Die Zahl k gibst du vor. Zu den Punkten gehört **keine Beschriftung** (kein Label): Man nennt das **unüberwachtes Lernen**. Alle Daten in der Simulation sind erfunden.

[Das Obst sortieren](?mode=schritt&ds=obst&k=3&st=0) · [Haltestellen für Häuser suchen](?mode=schritt&ds=stadt&k=4&sn=2)

## Das Verfahren

1. **Zentren setzen.** Jede Gruppe bekommt ein Zentrum. Am Anfang liegt es zum Beispiel auf einem zufälligen Datenpunkt.
2. **Zuordnen.** Jeder Punkt geht zum **nächsten** Zentrum.
3. **Verschieben.** Jedes Zentrum rückt in die **Mitte** seiner Punkte: Der neue x-Wert ist der Mittelwert aller x-Werte, der neue y-Wert der Mittelwert aller y-Werte.
4. **Wiederholen**, bis beim Zuordnen kein Punkt mehr die Gruppe wechselt.

Der Name kommt vom englischen „mean“ für Mittelwert.

So sieht das in einer Python-nahen Schreibweise aus:

```
centres = start_centres(k)
repeat:
    for p in points:
        label[p] = nearest(centres, p)
    if no label changed:
        stop
    for c in centres:
        if c has points:
            c = mean(points of c)
```

[Schritt 1: zum ersten Mal zuordnen](?st=1) · [Schritt 2: die Zentren verschieben](?st=2) · [Bis zum Ende](?st=7)

## Abstand und Fehlersumme

Wie nah ist ein Punkt an einem Zentrum? Man rechnet mit dem **Quadrat des Abstands**:

Abstand² = (x − x_Zentrum)² + (y − y_Zentrum)²

Beispiel: Punkt (1 | 6), Zentrum (9 | 4). Abstand² = 8² + 2² = 68. Die Wurzel braucht man nicht, denn wer das kleinere Quadrat hat, ist auch näher.

Die **Fehlersumme** zählt die Quadrate aller Punkte zu ihrem eigenen Zentrum zusammen. Sie sagt, wie eng die Gruppen sind.

**Sie steigt nie.** Beim Zuordnen wechselt ein Punkt nur, wenn ein anderes Zentrum näher ist. Beim Verschieben ist der Mittelwert genau der Ort, an dem die Summe der Quadrate einer Gruppe am kleinsten ist. Weil es nur endlich viele Einteilungen gibt, **endet** das Verfahren.

### Drei Vereinbarungen

- **Gleicher Abstand:** Der Punkt bleibt in seiner Gruppe; beim ersten Mal gewinnt die kleinere Nummer.
- **Leere Gruppe:** Hat ein Zentrum keine Punkte, gibt es keinen Mittelwert. Es bleibt stehen. Manche Programme setzen es stattdessen neu.
- **Ende:** kein Punkt wechselt.

[Eine leere Gruppe ansehen](?mode=schritt&art=orte&sn=2&st=3&sel=3)

## Startwerte: nicht immer dasselbe Ergebnis

k-Means findet ein Ergebnis, das sich durch Zuordnen und Verschieben nicht mehr verbessern lässt. Das muss nicht das beste sein. Man nennt das ein **örtliches Minimum**.

Darum startet man das Verfahren **mehrmals** mit anderen Zentren und nimmt das Ergebnis mit der **kleinsten Fehlersumme**.

[Sechs Starts für den Stadtplan](?mode=start&ds=stadt&k=4) · [Knöpfe mit drei Gruppen](?mode=start&ds=knoepfe&k=3) · [Obst mit vier Gruppen](?mode=start&ds=obst&k=4)

## Wie groß soll k sein?

Je mehr Gruppen es gibt, desto kleiner wird die Fehlersumme. Wenn jeder Punkt seine eigene Gruppe hat, ist sie 0. Nützlich ist das nicht: Nichts ist zusammengefasst.

Man zeichnet die beste Fehlersumme gegen k. Sinkt die Kurve erst stark und dann nur noch wenig, liegt an der Knickstelle ein gutes k. Das heißt **Ellenbogen-Methode**. Sie ist eine Daumenregel: Oft gibt es keinen klaren Knick.

Für „Wahl von k“ werden für jedes k zehn Starts gerechnet. Ein zusätzlicher Start baut auf dem Ergebnis für k − 1 auf.

[Stadtplan: Knick bei k = 4](?mode=wahl&ds=stadt&wk=4) · [Jeder Punkt allein](?mode=wahl&ds=obst&wk=22) · [Zufallspunkte: kein Knick](?mode=wahl&ds=gleich&wk=3)

## Grenzen von k-Means

k-Means teilt die Fläche mit **geraden Grenzen** um die Zentren auf. Es passt gut zu rundlichen, ähnlich großen Gruppen mit Abstand. Schwierig sind:

- **Ringe** ineinander,
- **lange Streifen** nebeneinander,
- Gruppen von **sehr verschiedener Größe**,
- **Ausreißer**, weil große Abstände quadriert zählen,
- Merkmale mit **verschiedenen Einheiten**: Bei Gramm (100 bis 200) und Süße-Punkten (0 bis 10) bestimmt fast nur das Gewicht die Gruppen. Rechnet man jede Achse auf 0 bis 1 um, zählen beide gleich viel.

Und: k-Means liefert **immer** k Gruppen, auch bei reinem Zufall.

[Zwei Ringe](?mode=grenzen&g=ringe) · [Ein Ausreißer](?mode=grenzen&g=ausreisser) · [Gramm gegen Süße](?mode=grenzen&g=einheiten) · [Nach dem Umrechnen](?mode=grenzen&g=einheiten&nm=1) · [Reiner Zufall](?mode=grenzen&g=zufall)

## Anwendung: die Farben eines Bildes verringern

Ein Bild besteht aus Pixeln. Jedes Pixel hat drei Zahlen: Rot, Grün und Blau. Damit ist jedes Pixel ein Punkt im **Farbraum**. k-Means fasst ähnliche Farben zu k Gruppen zusammen. Jedes Pixel bekommt die Farbe seines Zentrums.

Gespeichert werden dann eine **Palette** mit k Farben und je Pixel nur noch die **Nummer** der Farbe.

Beispiel: 24 · 18 = 432 Pixel.

- Vorher: 432 · 24 Bit = 10 368 Bit = 1296 B.
- Mit k = 4: 432 · 2 Bit = 864 Bit, dazu die Palette 4 · 24 Bit = 96 Bit, zusammen 960 Bit = 120 B.

Die Rechnung lässt Dateikopf und Kompression weg.

[Haus mit 4 Farben](?mode=farben&bild=haus&fk=4) · [Obstschale mit 2 Farben](?mode=farben&bild=obst&fk=2) · [Obstschale mit 16 Farben](?mode=farben&bild=obst&fk=16)

## Nicht verwechseln: k-nächste Nachbarn

Beide Namen beginnen mit k, die Verfahren sind verschieden:

| | k-Means | k-nächste Nachbarn |
| --- | --- | --- |
| Beschriftete Beispiele | keine | nötig |
| Aufgabe | Gruppen bilden | Neues einer bekannten Klasse zuordnen |
| Bedeutung von k | Zahl der Gruppen | Zahl der befragten Nachbarn |

## So benutzt du die Simulation

- **Schritt für Schritt:** mit den Knöpfen oder „Abspielen“. Tippe auf die Karte, um das gewählte Zentrum selbst zu setzen. Ohne Maus schreibst du die Zentren als `x|y` in das Feld „Eigene Zentren“.
- Die Gruppen erkennst du an **Zeichen und Farbe**: Kreis, Quadrat, Dreieck, Raute, Kreuz, Stern. Ein großes Zeichen mit Kreuz in der Mitte ist ein Zentrum.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1.** Lade [das Obst-Beispiel](?mode=schritt&ds=obst&k=3&st=0&_hide=1). Sage voraus, wohin sich die drei Zentren bewegen. Decke dann auf und vergleiche.

<details><summary>Lösung anzeigen</summary>

Jedes Zentrum wandert zur Mitte der Punkte, die ihm am nächsten sind. Am Ende liegen die Zentren in den drei Punktwolken; die Fehlersumme ist etwa 21,9.

</details>

**2.** Zuordnen: Zentrum A liegt bei (2 | 2), Zentrum B bei (8 | 8). Zu welchem gehört der Punkt (4 | 5)?

<details><summary>Lösung anzeigen</summary>

Abstand² zu A: 2² + 3² = 13. Abstand² zu B: 4² + 3² = 25. Der Punkt gehört zu A.

</details>

**3.** Eine Gruppe besteht aus (1 | 2), (3 | 2) und (5 | 8). Wohin rückt ihr Zentrum?

<details><summary>Lösung anzeigen</summary>

x = (1 + 3 + 5) : 3 = 3, y = (2 + 2 + 8) : 3 = 4. Neues Zentrum (3 | 4).

</details>

**4.** Vergleiche [sechs Starts auf dem Stadtplan](?mode=start&ds=stadt&k=4&_hide=1). Warum sollte man mehr als einmal starten?

<details><summary>Lösung anzeigen</summary>

Manche Starts bleiben in einem örtlichen Minimum mit hoher Fehlersumme stehen, zum Beispiel wenn zwei Zentren in derselben Siedlung beginnen. Nach dem Aufdecken nimmt man das Ergebnis mit der kleinsten Summe.

</details>

**5.** Suche bei [den Häusern](?mode=wahl&ds=stadt&wk=1&_hide=1) das passende k. Begründe mit der Kurve.

<details><summary>Lösung anzeigen</summary>

k = 4: Von 1 bis 4 sinkt die Fehlersumme stark, danach nur noch wenig.

</details>

**6.** Eine Klasse findet mit k = 10 eine kleinere Fehlersumme als mit k = 3. Ist k = 10 deshalb besser?

<details><summary>Lösung anzeigen</summary>

Nein. Die Fehlersumme sinkt mit wachsendem k immer. Sie sagt nichts darüber, ob die zusätzlichen Gruppen sinnvoll sind.

</details>

**7.** Warum scheitert k-Means an [zwei Ringen](?mode=grenzen&g=ringe&_hide=1)?

<details><summary>Lösung anzeigen</summary>

Beide Ringe haben dieselbe Mitte. Zentren trennen die Ebene mit geraden Grenzen; ein Ring lässt sich so nicht vom anderen trennen.

</details>

**8.** Ein Bild hat 100 · 50 Pixel und soll nur noch 8 Farben haben. Wie viele Bit braucht es mit Palette? Wie viele vorher?

<details><summary>Lösung anzeigen</summary>

8 Farben brauchen 3 Bit je Nummer: 5000 · 3 = 15 000 Bit, dazu 8 · 24 = 192 Bit, zusammen 15 192 Bit. Vorher 5000 · 24 = 120 000 Bit.

</details>

**9.** (erhöht) Begründe, warum das Verfahren immer endet.

<details><summary>Lösung anzeigen</summary>

Die Fehlersumme steigt in keinem Schritt, und es gibt nur endlich viele Einteilungen der Punkte in k Gruppen. Weil bei Gleichstand der Punkt in seiner Gruppe bleibt, kann sich keine Einteilung im Kreis wiederholen.

</details>

**10.** (erhöht) Eine Schule will mit k-Means Standorte für drei Fahrradständer finden. Die Punkte sind die Eingänge. Nenne zwei Dinge, die das Verfahren dabei nicht weiß.

<details><summary>Lösung anzeigen</summary>

Zum Beispiel: Mauern und Wege (es rechnet mit Luftlinie), wie viele Menschen welchen Eingang benutzen, ob am berechneten Ort Platz ist.

</details>

## Unplugged: Menschenfrei sortieren

Legt Plättchen oder Knöpfe auf ein kariertes Blatt und drei Münzen als Zentren dazu. Eine Gruppe ordnet zu (mit einem Faden messen), eine zweite verschiebt die Münzen in die Mitte (nach Augenmaß oder mit den Mittelwerten). Sortiert werden Dinge, **keine Personen**.

## Grenzen des Modells

- Die Karten zeigen nur **zwei Merkmale**. Echte Daten haben oft viele.
- Die Startzentren werden einfach gezogen. Verbreitete Programme wählen sie geschickter (zum Beispiel weit auseinander).
- Es gibt andere Maße für die Güte als die Ellenbogen-Methode.

## Ideen für den Unterricht

- Vor jedem Schritt eine Vorhersage notieren lassen.
- Gruppen deuten lassen: Was könnten „Gruppe 1“ und „Gruppe 2“ beim Obst sein? Woran sieht man, dass das nur eine Vermutung ist?
- Gesellschaftliche Frage: Was passiert, wenn man Menschen nach Daten in Gruppen einteilt und Entscheidungen daran knüpft? Gruppen hängen von Merkmalen, Einheiten, k und Start ab.

## Für Lehrkräfte

**Fehlvorstellungen**, die die Ansicht „Irrtümer“ aufgreift: k-Means erkenne Bedeutungen; das Ergebnis sei immer gleich; mehr Gruppen seien besser; k-Means und k-nächste Nachbarn seien dasselbe; Startzentren müssten Datenpunkte sein; gefundene Gruppen gebe es auch wirklich.

[Irrtum: Bedeutung](?mode=irrtum&ir=1) · [Irrtum: immer dasselbe](?mode=irrtum&ir=2) · [Irrtum: mehr ist besser](?mode=irrtum&ir=3) · [Irrtum: wie k-nächste Nachbarn](?mode=irrtum&ir=4) · [Irrtum: Start auf Punkten](?mode=irrtum&ir=5) · [Irrtum: gefunden heißt echt](?mode=irrtum&ir=6)

Die Grundaufgaben kommen ohne Wurzeln und Formelzeichen aus. Für die Oberstufe bieten sich Fehlersumme, Abbruchbegründung und Farbraum an.
