---
description: "Bubble Sort, Selection Sort, Insertion Sort, Merge Sort und Quicksort im Vergleich: Wettlauf auf denselben Daten, Aufwand über n, günstigster und ungünstigster Fall, Stabilität, Speicher und passende Verfahren für Alltagsfälle, mit Übungsaufgaben."
---

## Worum geht es?

Ein Spielkartenstapel, eine Notenliste, die Kontakte im Handy: Ständig werden Dinge **sortiert**. Ein Computer kann nicht „auf einen Blick“ sehen, welche Zahl die kleinste ist. Er darf immer nur **zwei Werte miteinander vergleichen** und danach etwas tun: tauschen, verschieben oder nichts. Ein **Sortierverfahren** ist eine Vorschrift, die aus diesen kleinen Schritten eine sortierte Reihung macht.

Die Zahlen stehen in einem **Feld** (auch **Reihung** oder **Array** genannt). Jeder Platz hat einen Index; in der Lehrsprache dieser Seite, die an Python angelehnt ist, zählt der Index **ab 0**: `f[0]` ist das erste Element. In manchen Schulbüchern und Struktogrammen beginnt die Zählung bei 1 – das ist nur eine andere Schreibweise.

### Die fünf Verfahren in Kürze

| Verfahren | Idee | Bewegt wird durch |
|---|---|---|
| **Bubble Sort** | Von links nach rechts Nachbarn vergleichen und bei falscher Reihenfolge tauschen. Das größte Element „steigt auf“ wie eine Blase. | Vertauschen |
| **Selection Sort** (auf Deutsch Sortieren durch Auswahl) | Das kleinste Element im Rest suchen und nach vorn tauschen. | Vertauschen (selten) |
| **Insertion Sort** (auf Deutsch Sortieren durch Einfügen) | Jedes Element in den schon sortierten linken Teil an die richtige Stelle schieben, wie beim Ordnen von Handkarten. | Verschieben |
| **Merge Sort** (auf Deutsch Sortieren durch Mischen) | Die Liste immer wieder halbieren, dann je zwei sortierte Teile zu einer neuen Liste mischen. | Ablegen in eine neue Liste |
| **Quicksort** | Einen Wert als **Pivot** wählen, kleinere Werte nach vorn, den Rest nach hinten, dann beide Seiten genauso sortieren. | Vertauschen |

Alle fünf sortieren korrekt, aber unterschiedlich **viel Arbeit**. Gezählt werden zwei Dinge:

- **Vergleiche:** Wie oft werden zwei Werte verglichen (`f[j] > f[j + 1]`)? Schleifenbedingungen wie `j >= 0` zählen nicht mit.
- **Bewegungen:** Vertauschungen (zwei Plätze tauschen) bzw. Verschiebungen (ein Wert rückt einen Platz weiter). Bei Merge Sort zählt jedes Ablegen in die neue Liste.

Die Simulation zählt Schritte, **keine Zeit**: Gemessene Zeiten hängen vom Gerät ab, gezählte Schritte nicht.

### Bubble Sort: mit und ohne Abbruch

Bei Bubble Sort gibt es zwei verbreitete Varianten, und die Simulation benennt immer, welche läuft:

- **Ohne vorzeitigen Abbruch:** Es gibt immer n − 1 Durchläufe. Der Bereich schrumpft pro Durchlauf um einen Platz, weil hinten die größten Elemente schon richtig stehen.
- **Mit vorzeitigem Abbruch:** Wird in einem Durchlauf nichts getauscht, ist alles sortiert, und das Verfahren hört auf (Merker `swapped`).

```
def bubble_sort(f):
  n = len(f)
  for i in range(n - 1):
    for j in range(n - 1 - i):
      if f[j] > f[j + 1]:
        f[j], f[j + 1] = f[j + 1], f[j]
```

Jedes Verfahren hat eine eigene Simulation mit Programm, eigenen Ansichten und typischen Programmfehlern: [Bubble Sort](../bubble-sort/), [Selection Sort](../selection-sort/), [Insertion Sort](../insertion-sort/), [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/). Hier geht es um den Vergleich.

### Wie viele Vergleiche?

Im ersten Durchlauf sind es n − 1 Vergleiche, im zweiten n − 2 und so weiter, im letzten 1. Das ergibt

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2}. $$

Bei n = 5 sind das 4 + 3 + 2 + 1 = 10 Vergleiche. Bei Bubble Sort ohne Abbruch und bei Selection Sort ist diese Zahl **immer** gleich, egal wie die Zahlen liegen. Bei Verdopplung von n wächst sie auf etwa das **Vierfache**: Das nennt man **quadratisches Wachstum**.

Die Zahl der Vertauschungen hängt von den **Fehlständen** ab: Ein Fehlstand ist ein Paar, das in falscher Reihenfolge steht (links größer als rechts). Jede Vertauschung zweier Nachbarn beseitigt genau einen Fehlstand, und jede Verschiebung beim Insertion Sort auch.

### Günstig, zufällig, ungünstig

Anzahl der Vergleiche:

- **Günstig (schon sortiert):** Bubble Sort ohne Abbruch n(n−1)/2; Bubble Sort mit Abbruch n − 1; Selection Sort n(n−1)/2; Insertion Sort n − 1.
- **Zufällig:** Bubble Sort ohne Abbruch n(n−1)/2; mit Abbruch etwas weniger; Selection Sort n(n−1)/2; Insertion Sort etwa ein Viertel von n².
- **Ungünstig (umgekehrt):** bei allen vier Varianten n(n−1)/2.

### Schneller als quadratisch: Teilen hilft

Merge Sort halbiert die Liste, bis nur noch einzelne Werte übrig sind. Bei n = 8 geht das 3-mal (8 → 4 → 2 → 1), bei n = 1000 rund 10-mal. Auf jeder dieser Ebenen sind weniger als n Vergleiche nötig. Zusammen wächst der Aufwand wie **n · log n**, also viel langsamer als n². Quicksort erreicht das auch, wenn der Pivot die Liste gut aufteilt.

Gezählte Vergleiche bei 1000 Werten (Quicksort nimmt den letzten Wert als Pivot):

| Verfahren | schon sortiert | zufällig | umgekehrt |
|---|---|---|---|
| Bubble Sort mit Abbruch | 999 | 499 035 | 499 500 |
| Selection Sort | 499 500 | 499 500 | 499 500 |
| Insertion Sort | 999 | 251 503 | 499 500 |
| Merge Sort | 5044 | 8707 | 4932 |
| Quicksort | 499 500 | 10 596 | 499 500 |

Kein Verfahren gewinnt immer: Auf sortierten Daten liegt Insertion Sort vorn, auf zufälligen Merge Sort. Bei Quicksort hilft eine andere Pivot-Wahl, zum Beispiel ein zufälliges Element.

Die O-Notation (z. B. $O(n^2)$) ist eine **obere Schranke für das Wachstum**, keine genaue Schrittzahl: „quadratisch“ heißt nicht „genau n² Schritte“.

### Stabilität und Speicher

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre ursprüngliche Reihenfolge behalten. Das wird wichtig, wenn man erst nach einem und dann nach einem zweiten Merkmal sortiert. Mit den hier benutzten strikten Vergleichen (`>` bzw. `<`) sind Bubble Sort, Insertion Sort und Merge Sort stabil. Selection Sort und Quicksort sind es nicht, weil sie über weite Strecken tauschen.

Bubble Sort, Selection Sort und Insertion Sort sortieren in der Liste selbst und brauchen dazu nur ein paar Variablen. Merge Sort braucht eine **zweite Liste**. Quicksort kommt ohne sie aus, muss sich aber die noch offenen Aufrufe merken.

### Grenzen der Simulation

- Es werden nur **Zahlen** sortiert, höchstens 32. Nur gezählt wird auch bei 1000. Echte Programme sortieren Millionen Einträge; dafür sind Bubble Sort, Selection Sort und Insertion Sort zu langsam.
- Der Wert „zufällig“ im Aufwandsdiagramm ist der Mittelwert über 20 feste Zufallsreihen, keine mathematische Erwartung.
- Ein Vergleich gilt als ein Schritt, egal wie groß die Zahlen sind.
- Der Code steht in einer an Python angelehnten Lehrsprache; er ist nicht ausführbar, die Simulation führt das Verfahren selbst aus.

## Ausprobieren

- [Fünf Elemente umgekehrt, Bubble Sort](?mode=schritt&alg=bubble&inp=reversed&n=5): 10 Vergleiche und 10 Vertauschungen. Verfolge die markierte Code-Zeile.
- [Insertion Sort, zwölf Elemente](?mode=schritt&alg=insertion&inp=random&n=12&sd=3): Achte auf den gestrichelten Kasten „bisher sortiert“.
- [Bubble Sort ohne Abbruch, schon sortiert](?mode=schritt&alg=bubble&inp=sorted&n=8): Es wird nichts getauscht, aber alle 28 Vergleiche gemacht.
- [Bubble Sort mit Abbruch, schon sortiert](?mode=schritt&alg=bubblestop&inp=sorted&n=8): Nach 7 Vergleichen ist Schluss.
- [Selection Sort, schon sortiert](?mode=schritt&alg=selection&inp=sorted&n=8): Vorsortiert hilft hier nicht.
- [Gleiche Werte und Herkunftsbuchstaben](?mode=schritt&alg=selection&inp=duplicates&n=7&sd=7&tg=1): Die Buchstaben zeigen, dass die Reihenfolge gleicher Werte durcheinandergerät. Probiere dasselbe mit [Insertion Sort](?mode=schritt&alg=insertion&inp=duplicates&n=7&sd=7&tg=1).
- [Selbst sortieren, sechs Elemente](?mode=selbst&inp=random&ns=6&sd=4): Zwei Elemente antippen, „Tauschen“. Wie weit kommst du mit wenigen Zügen?
- [Wettlauf, 16 zufällige Elemente](?mode=rennen&inp=random&n=16&sd=1&stop=0&sp=3): Wer ist zuerst fertig, wer tauscht am wenigsten?
- [Wettlauf, schon sortiert, Bubble Sort mit Abbruch](?mode=rennen&inp=sorted&n=16&stop=1&sp=3): Jetzt teilen sich zwei Verfahren den ersten Platz.
- [Aufwand: alle fünf, zufällig](?mode=kurven&ca=random&n=16): Bei kleinen n liegen die Kurven eng beieinander, bei 1000 Werten weit auseinander.
- [Aufwand: alle fünf, schon sortiert](?mode=kurven&ca=sorted&n=16&av=quick): Welche Kurve ist jetzt nach oben gewandert? Ändere dann den Pivot.
- [Eigenschaften im Vergleich](?mode=eigen): Tippe eine Zelle an und lies die Begründung. [Als Rätsel](?mode=eigen&eg=1) füllst du die Tabelle selbst aus.
- [Welches Verfahren passt?](?mode=fall): Acht Fälle aus dem Alltag, vom Kartenspiel bis zum Roboterarm.
- [Aufwand: Selection Sort](?mode=aufwand&alg=selection&mt=comparisons&n=16): Alle drei Kurven fallen zusammen.
- [Aufwand: Insertion Sort, erst schätzen](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=reversed&vp=1): Tippe eine Zahl, dann „Prüfen und aufdecken“.
- [Üben](?mode=ueben&qn=1): Achtzehn Aufgabenarten auf Grundniveau und erhöhtem Niveau. Ab [Aufgabe 13](?mode=ueben&qn=13) vergleichst du alle fünf Verfahren.

## Aufgaben

**Grundniveau**

**1. Fünf Karten.** Fünf Karten liegen in der Reihenfolge 5, 4, 3, 2, 1. Wie viele Vergleiche und wie viele Vertauschungen braucht Bubble Sort ohne Abbruch? Schätze erst, dann [schau nach](?mode=schritt&alg=bubble&inp=reversed&n=5).

<details>
<summary>Lösung</summary>

Vergleiche: 4 + 3 + 2 + 1 = 10. Weil jedes Paar in falscher Reihenfolge steht, gibt es 10 Fehlstände, also auch 10 Vertauschungen.

</details>

**2. Nach dem ersten Durchlauf.** Die Reihung 5, 1, 3, 2, 4 wird mit Bubble Sort sortiert. Wie sieht sie nach dem ersten Durchlauf aus? [Zur Kontrolle](?mode=schritt&alg=bubble&inp=random&n=5&sd=1)

<details>
<summary>Lösung</summary>

Das Paar 5, 1 wird getauscht, dann 5, 3, dann 5, 2, dann 5, 4: Die 5 wandert ganz nach rechts. Ergebnis: 1, 3, 2, 4, 5. Dabei: 4 Vergleiche und 4 Vertauschungen.

</details>

**3. Sortiert und trotzdem Arbeit.** Eine schon sortierte Reihung mit 8 Elementen wird mit Bubble Sort ohne Abbruch und mit Abbruch sortiert. Wie viele Vergleiche sind es jeweils? [Ohne](?mode=schritt&alg=bubble&inp=sorted&n=8), [mit Abbruch](?mode=schritt&alg=bubblestop&inp=sorted&n=8)

<details>
<summary>Lösung</summary>

Ohne Abbruch: 7 + 6 + … + 1 = 28 Vergleiche, obwohl nichts zu tun ist. Mit Abbruch: Der erste Durchlauf (7 Vergleiche) tauscht nichts, danach hört das Verfahren auf: 7 Vergleiche.

</details>

**4. Immer gleich viele.** Wie viele Vergleiche braucht Selection Sort für 5 Elemente, wenn sie schon sortiert sind? Und wenn sie umgekehrt liegen?

<details>
<summary>Lösung</summary>

In beiden Fällen 10. Das Verfahren sucht in jedem Durchlauf im ganzen Rest das Minimum (4 + 3 + 2 + 1 Vergleiche) und kann nicht abkürzen. Die Reihenfolge der Eingabe ändert nur die Zahl der Vertauschungen.

</details>

**5. Selbst sortieren.** Sortiere die [Reihung 3, 2, 5, 6, 4, 1](?mode=selbst&inp=random&ns=6&sd=4) von Hand. Was ist die kleinste Zahl von Vertauschungen, die möglich ist, wenn du beliebige Plätze tauschen darfst?

<details>
<summary>Lösung</summary>

4 Vertauschungen. Die 2 steht schon richtig. Die übrigen fünf Elemente bilden einen „Kreis“, in dem jedes Element am Platz eines anderen liegt: Die 3 gehört an Platz 2, die 5 an Platz 4, die 4 an Platz 3, die 6 an Platz 5 und die 1 an Platz 0. Ein Kreis aus k Elementen lässt sich mit k − 1 Vertauschungen auflösen, hier also 4. Allgemein: Mindestzahl = n minus Zahl der Kreise (hier 6 − 2). Die Simulation nennt sie nach dem Sortieren.

</details>

**6. Gleiche Werte.** Selection Sort bekommt 2a, 2b, 1 (zwei gleiche Zweien, a und b merken die Herkunft). Was kommt heraus? Ist das Verfahren stabil?

<details>
<summary>Lösung</summary>

Das Minimum 1 steht an Platz 2 und wird mit 2a an Platz 0 getauscht: 1, 2b, 2a. Die Reihenfolge der Zweien hat sich umgekehrt: nicht stabil.

</details>

**Erhöhtes Niveau**

**7. Fehlstände.** Bestimme für die [Reihung 5, 7, 8, 6, 4, 1, 3, 2](?mode=schritt&alg=insertion&inp=random&n=8&sd=1) die Zahl der Fehlstände und sage damit die Zahl der Vertauschungen bei Bubble Sort und der Verschiebungen beim Insertion Sort voraus.

<details>
<summary>Lösung</summary>

Fehlstände (links größer als rechts): 5 → 4 Paare (4, 1, 3, 2), 7 → 5 (6, 4, 1, 3, 2), 8 → 5 (6, 4, 1, 3, 2), 6 → 4 (4, 1, 3, 2), 4 → 3 (1, 3, 2), 1 → 0, 3 → 1 (2). Summe: 4 + 5 + 5 + 4 + 3 + 0 + 1 = 22. Bubble Sort macht 22 Vertauschungen, Insertion Sort 22 Verschiebungen; Selection Sort nur 6 Vertauschungen.

</details>

**8. Verdopplung.** Insertion Sort braucht im ungünstigen Fall bei 8 Elementen 28 Vergleiche. Wie viele sind es bei 16 und bei 32? Schätze erst, dann [prüfe](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=reversed&vp=1&_hide=1).

<details>
<summary>Lösung</summary>

n(n−1)/2: für 16 Elemente 120, für 32 Elemente 496. Verdoppelt man n, wächst die Zahl auf etwa das Vierfache (28 → 120 → 496), nicht auf das Doppelte.

</details>

**9. Wenig Tauschen, viel Vergleichen.** Selection Sort tauscht höchstens n − 1-mal. Ist es deshalb schneller als Bubble Sort und Insertion Sort? Begründe mit dem [Wettlauf der drei](?mode=rennen&inp=random&n=16&sd=1&rm=0&rq=0&stop=0&sp=3).

<details>
<summary>Lösung</summary>

Nein. Auf der Zufallsreihe braucht Selection Sort 120 Vergleiche und 14 Vertauschungen (134 Takte), Insertion Sort 73 Vergleiche und 62 Verschiebungen (135 Takte), Bubble Sort 120 Vergleiche und 62 Vertauschungen (182 Takte). Selection Sort und Insertion Sort liegen fast gleichauf, obwohl Selection Sort viel weniger Bewegungen macht: Ihre vielen Vergleiche fressen den Vorsprung auf. Auf schon sortierten Daten läge Insertion Sort mit n − 1 Vergleichen sogar klar vorn.

</details>

**10. Fast sortiert.** Eine Reihung mit 16 Elementen ist fast sortiert (nur zwei benachbarte Paare vertauscht). Wie viele Vergleiche brauchen Bubble Sort ohne und mit Abbruch, Selection Sort und Insertion Sort? [Ansehen](?mode=rennen&inp=nearly&n=16&sd=1&rm=0&rq=0&stop=1&sp=3)

<details>
<summary>Lösung</summary>

Bubble Sort ohne Abbruch: 120, Selection Sort: 120, Bubble Sort mit Abbruch: 29, Insertion Sort: 17. Alle machen nur 2 Vertauschungen bzw. Verschiebungen, aber nur die Verfahren, die vorsortierte Teile erkennen, sparen Vergleiche.

</details>

**11. Vorhersage zufällig.** Insertion Sort sortiert 16 zufällige Elemente. Ist die mittlere Zahl der Vergleiche näher an 15, an 68 oder an 120? [Aufwandsdiagramm](?mode=aufwand&alg=insertion&mt=comparisons&n=16&ca=random&vp=1&_hide=1)

<details>
<summary>Lösung</summary>

Etwa 69 (Mittel über 20 Zufallsreihen), also ungefähr die Hälfte des ungünstigen Falls 120. Im Mittel steht die Hälfte aller Paare in falscher Reihenfolge, deshalb brauchen Bubble Sort und Insertion Sort im Mittel etwa halb so viele Vertauschungen bzw. Verschiebungen wie im ungünstigsten Fall.

</details>

**12. Wann Bubble Sort mit Abbruch?** Gib eine Eingabe mit 8 Elementen an, bei der Bubble Sort mit Abbruch genauso viele Vergleiche braucht wie ohne Abbruch, und begründe.

<details>
<summary>Lösung</summary>

Jede Reihung, bei der das kleinste Element ganz hinten steht, zum Beispiel 2, 3, 4, 5, 6, 7, 8, 1: Pro Durchlauf wandert die 1 nur einen Platz nach links, also gibt es in jedem der 7 Durchläufe einen Tausch und der Abbruch greift erst nach dem letzten. Auch die umgekehrte Reihung leistet das (28 Vergleiche).

</details>

**13. Quicksort immer vorn?** Auf 32 schon sortierten Werten laufen Selection Sort, Insertion Sort, Merge Sort und Quicksort um die Wette, Quicksort mit dem letzten Element als Pivot. In welcher Reihenfolge kommen sie an? Überlege zuerst, dann [starte den Wettlauf](?mode=rennen&inp=sorted&n=32&rb=0&sp=3).

<details>
<summary>Lösung</summary>

Insertion Sort braucht 31 Takte, Merge Sort 240 (80 Vergleiche und 160 Ablagen). Selection Sort und Quicksort brauchen beide 496 Takte. Der letzte Wert ist hier immer der größte. Deshalb wird die Liste bei Quicksort je Aufruf nur um einen Wert kürzer, genau wie bei Selection Sort. Mit dem [mittleren Element als Pivot](?mode=rennen&inp=sorted&n=32&rb=0&pv=mitte&sp=3) teilt Quicksort die Liste dagegen gut auf.

</details>

**14. Merge Sort von Hand zählen.** Wie viele Vergleiche braucht Merge Sort für 16 Werte höchstens? Beim Mischen zu k Werten sind es höchstens k − 1 Vergleiche. Wie viel weniger ist das als bei Selection Sort?

<details>
<summary>Lösung</summary>

Von unten nach oben: 8 · 1 + 4 · 3 + 2 · 7 + 1 · 15 = 49 Vergleiche. Selection Sort braucht 16 · 15 / 2 = 120, also 71 mehr. Bei 1000 Werten ist der Abstand viel größer: höchstens 8977 gegen 499 500.

</details>

**15. Verfahren begründen.** Zwölf schwere Kisten stehen in einer Reihe, das Gewicht steht darauf. Vergleichen kostet kaum Zeit, jedes Umstellen ist harte Arbeit. Welches Verfahren nimmst du? Begründe, dann [prüfe deine Wahl](?mode=fall&fn=5&_hide=1).

<details>
<summary>Lösung</summary>

Selection Sort. Jeder Tausch bringt eine Kiste an ihren endgültigen Platz, deshalb sind es höchstens n − 1 = 11 Vertauschungen. In diesem Fall sind es 9. Bubble Sort und Insertion Sort brauchen 35 Bewegungen, Merge Sort 44, Quicksort 13. Dass Selection Sort viele Vergleiche macht, stört hier nicht.

</details>

## Ideen für den Unterricht

- **Ohne Computer (Unplugged), Karten:** Zehn Zahlenkarten mischen, verdeckt in einer Reihe auslegen. Eine Person darf immer nur **zwei** Karten aufdecken (das ist der Vergleich) und dann zwei Karten vertauschen. Alle zählen die Aufdeckungen. Danach dieselbe Reihe mit Bubble Sort, Selection Sort und Insertion Sort abarbeiten und die Zählerstände der Gruppen vergleichen.
- **Ohne Computer, Balkenwaage:** Sieben undurchsichtige Dosen mit verschiedenen Füllungen sortieren, nur mit einer Balkenwaage. So wird klar, dass ein Computer nur „leichter oder schwerer“ erfährt, nie den Wert selbst. Jede Wägung ist ein Vergleich.
- **Bewegungsspiel:** Die Klasse stellt sich als Reihung auf. Bubble Sort: Nachbarn vergleichen und tauschen. Insertion Sort: Eine Person nach der anderen tritt in die schon sortierte Gruppe ein.
- **Vorhersagen:** Erst schätzen, dann laufen lassen – etwa die Vergleichszahl für 32 Elemente im ungünstigen Fall. Das Ergebnis (496) überrascht viele.
- **Gruppenpuzzle:** Jede Gruppe wird mit einer der fünf Einzelsimulationen Fachgruppe für ein Verfahren. In gemischten Gruppen füllen dann alle zusammen die [Tabelle der Eigenschaften](?mode=eigen&eg=1) aus und bearbeiten die [Alltagsfälle](?mode=fall).
- **Hausaufgabe:** Zählen, wie viele Vergleiche man beim Sortieren eines Kartenspiels von Hand braucht.
- **Weiter:** [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/) (Divide and Conquer), Laufzeit und O-Notation, Linear Search und Binary Search (setzt sortierte Daten voraus).

### Für Lehrkräfte: typische Fehlvorstellungen

| Fehlvorstellung | Was die Simulation zeigt |
|---|---|
| „Bubble Sort ist bei sortierter Eingabe genauso schnell oder langsam wie immer.“ | Mit Abbruch genügen n − 1 Vergleiche, ohne Abbruch bleiben es n(n−1)/2; im Wettlauf und im Aufwandsdiagramm sichtbar. |
| „Weniger Vertauschungen heißt schneller.“ | Selection Sort tauscht wenig und vergleicht trotzdem immer n(n−1)/2-mal. |
| „Selection Sort profitiert von vorsortierten Daten.“ | Im Aufwandsdiagramm liegen die drei Kurven übereinander. |
| „Doppelt so viele Elemente heißt doppelt so viel Arbeit.“ | Der Hinweis „von n auf 2n“ im Aufwandsdiagramm zeigt etwa das Vierfache. |
| „Gleiche Werte sind austauschbar.“ | Die Herkunftsbuchstaben zeigen, dass Selection Sort ihre Reihenfolge ändert. |
| „Quicksort ist immer das schnellste Verfahren.“ | Auf sortierten Daten mit dem letzten Element als Pivot braucht es so viele Vergleiche wie Selection Sort. |
| „Es gibt ein bestes Verfahren für alles.“ | Bei „Welches Verfahren passt?“ ist jedes der fünf Verfahren mindestens einmal die beste Wahl. |
| „Bei kleinen Listen lohnt sich ein schnelles Verfahren genauso.“ | Die fünf Kurven liegen bei wenigen Werten dicht beieinander und laufen erst dann auseinander. |
