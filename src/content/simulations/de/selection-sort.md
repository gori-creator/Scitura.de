---
description: "Selection Sort verstehen: das Minimum suchen und nach vorn tauschen, viele Vergleiche, wenige Tausche, Stabilität, typische Programmfehler, Aufgaben."
---

## Der kleinste Apfel zuerst

Vor dir liegen Äpfel. Du sollst sie der Größe nach in eine Reihe legen. Ein einfacher Plan: Suche den **kleinsten** Apfel und lege ihn nach links. Suche dann den kleinsten vom Rest und lege ihn daneben. So geht es weiter, bis alle liegen.

**Selection Sort** arbeitet genau so. Der Name heißt auf Deutsch „Sortieren durch Auswählen“.

Für dich ist das Suchen leicht, du siehst alle Äpfel auf einmal. Ein Programm kann das nicht. Stell dir verdeckte Karten vor. Du darfst immer nur **zwei Werte** vergleichen und musst jede Karte ansehen.

[Das Minimum selbst suchen: 5 verdeckte Karten](?mode=selbst&hn=5&hs=1&hc=1)

## Die Regel

1. Merke dir den ersten Platz. Dort steht vorläufig der kleinste Wert.
2. Gehe die anderen Plätze der Reihe nach durch. Ist ein Wert **kleiner** als der gemerkte, merke dir seinen Platz.
3. Am Ende der Liste ist die Suche fertig. **Tausche** den kleinsten Wert mit dem Wert ganz vorn. Steht er schon vorn, tausche nicht.
4. Der erste Platz ist jetzt endgültig. Suche ab dem zweiten Platz weiter.
5. Wiederhole das, bis nur noch ein Wert übrig ist. Er ist dann der größte.

Eine Suche mit dem Tausch am Ende heißt **Durchlauf**.

## Das Programm

Die Zahlen stehen in einer Liste (auch **Feld**, **Reihung** oder **Array**). Der Index zählt **ab 0**: `f[0]` ist der erste Wert.

```
def selection_sort(f):
    n = len(f)
    for i in range(n - 1):
        m = i
        for j in range(i + 1, n):
            if f[j] < f[m]:
                m = j
        if m != i:
            f[i], f[m] = f[m], f[i]
```

Drei Variablen haben je eine Aufgabe:

- `i` ist der Platz, der in diesem Durchlauf seinen Wert bekommt.
- `j` wandert von `i + 1` bis zum letzten Platz und sieht sich jeden Wert an.
- `m` merkt sich, **wo** der bisher kleinste Wert steht.

Wichtig: `m` ist ein **Platz**, kein Wert. Den Wert liest man mit `f[m]`. Den Platz braucht man am Ende zum Tauschen.

[Vom Start an Schritt für Schritt](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=0) · [Das erste neue Minimum](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=3) · [Der erste Tausch](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=9)

## Ein Beispiel von Hand

Die Liste ist 4, 2, 5, 1, 3.

**Durchlauf 1** im Einzelnen (`i = 0`, Start mit `m = 0`):

| j | Vergleich | Folge | m |
|---|---|---|---|
| 1 | 2 < 4 ist wahr | neues Minimum | 1 |
| 2 | 5 < 2 ist falsch | Minimum bleibt | 1 |
| 3 | 1 < 2 ist wahr | neues Minimum | 3 |
| 4 | 3 < 1 ist falsch | Minimum bleibt | 3 |

Jetzt wird **einmal** getauscht: die 4 auf Platz 0 mit der 1 auf Platz 3. Die Liste ist dann 1, 2, 5, 4, 3.

**Alle Durchläufe:**

| Stand | Liste | Vergleiche | Tausch |
|---|---|---|---|
| Eingabe | 4, 2, 5, 1, 3 | – | – |
| nach Durchlauf 1 | 1, 2, 5, 4, 3 | 4 | 4 mit 1 |
| nach Durchlauf 2 | 1, 2, 5, 4, 3 | 3 | keiner |
| nach Durchlauf 3 | 1, 2, 3, 4, 5 | 2 | 5 mit 3 |
| nach Durchlauf 4 | 1, 2, 3, 4, 5 | 1 | keiner |

Zusammen sind das 10 Vergleiche und 2 Tausche.

[Durchlauf 2: kein Tausch nötig](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=14) · [Das fertige Ergebnis](?mode=schritt&inp=eigene&ew=4+2+5+1+3&st=999)

## Wie viel Arbeit ist das?

Gezählt werden **Vergleiche** und **Tausche**, keine Sekunden.

### Immer gleich viele Vergleiche

Der erste Durchlauf macht n − 1 Vergleiche, der zweite n − 2, der letzte 1:

$$ (n-1) + (n-2) + \dots + 1 = \frac{n(n-1)}{2} $$

| n | 5 | 10 | 20 | 100 | 1000 |
|---|---|---|---|---|---|
| Vergleiche | 10 | 45 | 190 | 4950 | 499 500 |

Diese Zahl hängt **nur von n** ab. Sortiert, umgekehrt oder gemischt: Das ist egal. Die Suche weiß ja erst am Ende, welcher Wert der kleinste ist. Darum muss sie jeden Platz ansehen.

Verdoppelst du n, wächst die Zahl auf ungefähr das **Vierfache**. Das heißt **quadratisches Wachstum**, kurz O(n²).

[10 Werte, schon sortiert](?mode=wenig&ak=sorted&an=10) · [10 Werte, umgekehrt](?mode=wenig&ak=reversed&an=10)

### Höchstens n − 1 Tausche

Es gibt n − 1 Durchläufe. Jeder tauscht **höchstens einmal**. Also sind es höchstens n − 1 Tausche, egal wie durcheinander die Liste ist.

Bei einer sortierten Liste sind es 0. Die umgekehrte Liste ist hier **nicht** der schlimmste Fall: Ein Tausch bringt oft gleich zwei Werte an ihren Platz. Die meisten Tausche braucht zum Beispiel 2, 3, 4, 5, 1.

[2, 3, 4, 5, 1: in jedem Durchlauf ein Tausch](?mode=schritt&inp=eigene&ew=2+3+4+5+1&st=0)

### Kein vorzeitiger Abbruch

Bei Bubble Sort darf man aufhören, wenn ein Durchlauf nichts tauscht. Hier wäre das **falsch**. „Kein Tausch“ heißt nur: Das Minimum stand schon vorn. Über den Rest weiß man nichts.

Beispiel 1, 3, 2: Im ersten Durchlauf steht die 1 schon richtig, es wird nicht getauscht. Die Liste ist aber noch nicht sortiert. Erst der zweite Durchlauf tauscht 3 und 2.

[1, 3, 2: Der erste Durchlauf tauscht nicht](?mode=schritt&inp=eigene&ew=1+3+2&st=0)

## Vergleich mit Bubble Sort

Ein **Fehlstand** ist ein Paar, das falsch herum steht: Der linke Wert ist größer. [Bubble Sort](../bubble-sort/) tauscht nur Nachbarn. Jeder Tausch beseitigt genau einen Fehlstand. Bubble Sort tauscht also so oft, wie es Fehlstände gibt.

Selection Sort tauscht über weite Strecken. Ein Tausch kann viele Fehlstände auf einmal beseitigen. Darum tauscht es nie öfter als Bubble Sort, oft viel seltener.

| 10 Werte | Vergleiche | Tausche Selection Sort | Tausche Bubble Sort |
|---|---|---|---|
| schon sortiert | 45 | 0 | 0 |
| zufällig (Liste 1) | 45 | 9 | 21 |
| umgekehrt | 45 | 5 | 45 |

[Zufällige Liste mit 10 Werten](?mode=wenig&ak=random&an=10&as=1) · [Umgekehrt, 12 Werte](?mode=wenig&ak=reversed&an=12)

### Wann lohnen sich wenige Tausche?

Manchmal ist **Vergleichen billig, Bewegen aber teuer**. Beispiele: Du ordnest schwere Kisten. Die Schilder kannst du schnell lesen, das Umstellen ist mühsam. Oder ein Speicher verträgt nur begrenzt viele Schreibvorgänge. Dann ist es gut, wenig zu bewegen.

Kostet das Bewegen fast nichts, hilft dieser Vorteil kaum. Die vielen Vergleiche bleiben.

## Stabilität

Ein Verfahren ist **stabil**, wenn gleiche Werte ihre Reihenfolge behalten. Selection Sort ist **nicht stabil**.

Schon drei Werte zeigen das: 2a, 2b, 1. Die Buchstaben merken nur die Reihenfolge, verglichen werden die Zahlen. Die 1 tauscht mit 2a. Danach steht 1, 2b, 2a. Die 2a ist über ihren Zwilling gesprungen.

Ein zweites Beispiel: 5a, 8, 5b, 2, 9. Schon im ersten Durchlauf tauscht die 2 mit 5a. Am Ende steht 2, 5b, 5a, 8, 9.

[2, 2, 1: erst vorhersagen](?mode=stabil&sb=klein&sh=0) · [5, 8, 5, 2, 9: der Sprung über den Zwilling](?mode=stabil&sb=fuenf&sh=0)

Manchmal geht es gut, etwa bei 1, 3, 2, 3. Ein Glücksfall macht das Verfahren aber nicht stabil.

[1, 3, 2, 3: Hier bleibt die Reihenfolge](?mode=stabil&sb=glueck&sh=0)

### Variante: Einschieben statt tauschen

Man kann das Minimum auch **einschieben**. Alle Werte dazwischen rücken dann einen Platz nach rechts. So überholt kein Wert seinen Zwilling: Diese Variante ist stabil.

Der Preis: Jeder verschobene Wert beseitigt nur einen Fehlstand. Es sind also **so viele Verschiebungen wie Fehlstände**. Bei 5a, 8, 5b, 2, 9 sind es 4 Verschiebungen statt 3 Tausche. Bei langen Listen wird der Unterschied groß, und der Vorteil der wenigen Bewegungen ist weg.

[Dieselbe Liste mit Einschieben](?mode=stabil&sb=fuenf&sh=1)

### Kein zusätzlicher Speicher

Selection Sort sortiert in der Liste selbst. Es braucht keine zweite Liste. Dazu kommen nur die Variablen `n`, `i`, `j` und `m` und kurz ein Platz beim Tauschen.

## Typische Programmfehler

Sechs Fehler kommen oft vor. Überlege vorher, was passiert, und prüfe dann.

1. **Start mit `m = 0`** statt `m = i`. [Fehler 1](?mode=fehler&fb=null)
2. **Innere Schleife ab `i`** statt ab `i + 1`. [Fehler 2](?mode=fehler&fb=start)
3. **Innere Schleife nur bis `n - 2`** (`range(i + 1, n - 1)`). [Fehler 3](?mode=fehler&fb=kurz)
4. **Vergleich mit `>`** statt `<`. [Fehler 4](?mode=fehler&fb=zeichen)
5. **Vergleich mit `<=`** statt `<`. [Fehler 5](?mode=fehler&fb=gleich)
6. **Der Tausch steht in der inneren Schleife.** [Fehler 6](?mode=fehler&fb=ebene)

<details>
<summary>Was passiert jeweils?</summary>

1. Der Wert auf Platz 0 ist schon fertig, gewinnt aber immer wieder die Suche. Er wird wieder weggetauscht. Die Liste kann am Ende falsch sein.
2. Die Liste wird richtig sortiert. Jeder Durchlauf vergleicht aber einen Wert mit sich selbst. Das ist unnötige Arbeit.
3. Der letzte Wert wird nie angesehen. Steht dort das Minimum, wird es übersehen.
4. Gesucht wird das Maximum. Es wird absteigend sortiert.
5. Bei gleichen Werten gewinnt der letzte. Gleiche Werte tauschen ohne Grund.
6. Während der Suche ändern sich die Werte. `m` zeigt dann auf den falschen Wert. Die Liste wird oft nicht richtig sortiert.

</details>

Manche Fehler fallen nur bei bestimmten Eingaben auf. Fehler 2 sieht man am Ergebnis gar nicht, nur beim Zählen. Teste dein Programm darum mit mehreren Listen.

## Wofür benutzt man Selection Sort?

Selection Sort ist vor allem ein **Lernverfahren**. Es zeigt gut, wie man ein Minimum sucht und wie zwei Schleifen zusammenarbeiten. Brauchbar ist es bei **kurzen Listen**, wenn das Bewegen teuer ist.

Nicht geeignet ist es:

- für **große Datenmengen**: Schon 1000 Werte brauchen 499 500 Vergleiche.
- für **fast sortierte Listen**: Es spart dort keinen einzigen Vergleich. [Insertion Sort](../insertion-sort/) ist dann viel besser.
- wenn die **Reihenfolge gleicher Werte** erhalten bleiben muss.

Fertige Sortierfunktionen in Programmiersprachen benutzen schnellere Verfahren. Ideen dafür liefern zum Beispiel [Merge Sort](../merge-sort/) und [Quicksort](../quicksort/). Mehrere Verfahren vergleichst du in der Simulation [Sortierverfahren im Vergleich](../sortieren/).

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Minimum selbst suchen:** Die Karten liegen verdeckt. Entscheide „Neues Minimum“ oder „Minimum bleibt“, am Ende „Tauschen“ oder nicht. Fehlgriffe werden gezählt. [Ausprobieren](?mode=selbst&hn=5&hs=2&hc=1)
- **Schritt für Schritt:** Balken oder Karten, Programmzeile, Variablen und Zähler. Eigene Zahlen sind möglich. [Ausprobieren](?mode=schritt&inp=reversed&n=5&st=0)
- **Vergleiche und Tausche:** Jedes Feld ist ein Vergleich, am Ende jeder Zeile steht der Tausch. Die Kurven zeigen die Zahlen über n. [Ausprobieren](?mode=wenig&ak=random&an=10&as=1)
- **Stabilität:** Erst vorhersagen, dann den Weg gleicher Werte verfolgen. Du kannst auf Einschieben umschalten. [Ausprobieren](?mode=stabil&sb=fuenf&sh=0)
- **Fehler finden:** Lies das Programm, sag das Ergebnis voraus und tippe es an. [Ausprobieren](?mode=fehler&fb=null)
- **Üben:** 10 Aufgabenarten auf zwei Niveaus, eine davon zum Reparieren. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Das Minimum sieht man sofort.“ | Ein Programm vergleicht immer nur zwei Werte. Es muss jeden Platz ansehen. | [Verdeckte Karten](?mode=selbst&hn=6&hs=1&hc=1) |
| „Bei sortierten Daten geht es schneller.“ | Die Zahl der Vergleiche ist für jede Eingabe gleich. | [Sortierte Liste](?mode=wenig&ak=sorted&an=12) |
| „Bei jedem neuen Minimum wird getauscht.“ | Erst wird nur `m` geändert. Getauscht wird höchstens einmal je Durchlauf. | [Schrittweise](?mode=schritt&inp=eigene&ew=9+7+4+2+8&st=0) |
| „Gleiche Werte behalten immer ihre Reihenfolge.“ | Ein weiter Tausch kann einen Wert über seinen Zwilling werfen. | [Stabilität](?mode=stabil&sb=klein&sh=0) |
| „`<` oder `<=` ist egal.“ | Mit `<=` tauschen gleiche Werte ohne Grund. | [Der Vergleich mit <=](?mode=fehler&fb=gleich) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Ein Durchlauf.** Wie sieht die Liste 6, 3, 8, 2, 5 nach dem ersten Durchlauf aus? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=6+3+8+2+5&st=0&_hide=1)

<details>
<summary>Lösung</summary>

**2, 3, 8, 6, 5.** Das Minimum 2 tauscht mit der 6. Alle anderen bleiben stehen.

</details>

**2. Vergleiche zählen.** Wie viele Vergleiche macht Selection Sort bei 8 Werten? [Zur Kontrolle](?mode=wenig&ak=random&an=8&as=1&_hide=1)

<details>
<summary>Lösung</summary>

7 + 6 + 5 + 4 + 3 + 2 + 1 = 8 · 7 / 2 = **28**.

</details>

**3. Schon sortiert.** Eine sortierte Liste hat 9 Werte. Wie viele Vergleiche und wie viele Tausche gibt es? [Zur Kontrolle](?mode=wenig&ak=sorted&an=9&_hide=1)

<details>
<summary>Lösung</summary>

**36 Vergleiche** (9 · 8 / 2) und **0 Tausche**. Das Programm sucht trotzdem jedes Mal bis zum Ende.

</details>

**4. Selbst suchen.** Sechs verdeckte Karten: Wie viele Vergleiche wirst du brauchen? Sage die Zahl voraus und suche dann. [Zur Aufgabe](?mode=selbst&hn=6&hs=3&hc=1&_hide=1)

<details>
<summary>Lösung</summary>

5 + 4 + 3 + 2 + 1 = **15 Vergleiche**, egal welche Werte auf den Karten stehen. Hier ist die Liste 21, 8, 6, 15, 1, 12, und es sind 4 Tausche.

</details>

**5. Umgekehrte Liste.** 10 Werte stehen umgekehrt sortiert. Wie oft tauscht Selection Sort? Wie oft Bubble Sort? [Zur Kontrolle](?mode=wenig&ak=reversed&an=10&_hide=1)

<details>
<summary>Lösung</summary>

Selection Sort tauscht **5-mal**: Jeder Tausch bringt zwei Werte an ihren Platz. Bubble Sort tauscht **45-mal**, einmal für jeden Fehlstand.

</details>

**6. Sag zuerst voraus.** Die Liste ist 3a, 5, 3b, 1. Steht am Ende die 3a noch vor der 3b? [Zur Kontrolle](?mode=stabil&sb=eigene&sw=3+5+3+1&sh=0&_hide=1)

<details>
<summary>Lösung</summary>

**Nein.** Im ersten Durchlauf tauscht die 1 mit 3a. Am Ende steht 1, 3b, 3a, 5.

</details>

**Erhöhtes Niveau**

**7. Zwei Durchläufe.** Wie sieht 7, 5, 9, 1, 3 nach zwei Durchläufen aus? Wie viele Tausche braucht die ganze Liste? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=7+5+9+1+3&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Nach dem ersten: 1, 5, 9, 7, 3. Nach dem zweiten: **1, 3, 9, 7, 5**. Danach tauscht noch die 5 mit der 9. Zusammen **3 Tausche**.

</details>

**8. Die Variable m.** Die Liste ist 8, 6, 4, 2, 7, 1. Wie oft wird im ersten Durchlauf `m = j` ausgeführt? [Zur Kontrolle](?mode=schritt&inp=eigene&ew=8+6+4+2+7+1&st=0&_hide=1)

<details>
<summary>Lösung</summary>

**4-mal:** bei 6, 4, 2 und 1. Die 7 ist nicht kleiner als 2. Getauscht wird in diesem Durchlauf trotzdem nur einmal.

</details>

**9. Zwei Verfahren.** Wie oft tauschen Selection Sort und Bubble Sort bei 5, 2, 3, 4, 1? Begründe den Unterschied. [Zur Kontrolle](?mode=schritt&inp=eigene&ew=5+2+3+4+1&st=0&_hide=1) · [Bubble Sort](../bubble-sort/?mode=lauf&inp=eigene&ew=5+2+3+4+1&ab=0&_hide=1)

<details>
<summary>Lösung</summary>

Selection Sort tauscht **1-mal** (5 mit 1). Die Liste hat 7 Fehlstände, also tauscht Bubble Sort **7-mal**. Der weite Tausch beseitigt alle 7 Fehlstände auf einmal.

</details>

**10. Teures Bewegen.** Ein Tausch kostet so viel wie 10 Vergleiche. Berechne die Kosten für 16 umgekehrt sortierte Werte: Selection Sort und Bubble Sort ohne Abbruch. [Zur Kontrolle](?mode=wenig&ak=reversed&an=16&_hide=1)

<details>
<summary>Lösung</summary>

Beide machen 120 Vergleiche. Selection Sort: 120 + 8 · 10 = **200**. Bubble Sort: 120 + 120 · 10 = **1320**.

</details>

**11. Höchstzahl.** Finde eine Liste mit 6 Werten, für die Selection Sort 5-mal tauscht. [Trage deine Liste bei „Eigene Zahlen“ ein](?mode=schritt&inp=eigene&ew=6+5+4+3+2+1&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Zum Beispiel **2, 3, 4, 5, 6, 1**. In jedem der 5 Durchläufe steht das Minimum nicht vorn. Die vorgegebene umgekehrte Liste braucht nur 3 Tausche.

</details>

**12. Reparieren.** Die Funktion soll aufsteigend sortieren, hat aber Fehler. Finde und repariere sie. [Zur Aufgabe](?mode=ueben&qn=10&_hide=1)

<details>
<summary>Lösung</summary>

Die Suche beginnt mit `m = i`, und die innere Schleife läuft bis `n`, also `range(i + 1, n)`. Der Vergleich `<` war richtig.

</details>

## Unplugged: Verdeckte Karten

Legt sechs Zahlenkarten verdeckt in eine Reihe. Eine Person ist das Programm. Eine zweite hält einen **Spielstein** auf den Platz `m`, eine dritte zählt. Das Programm darf immer nur die Karte unter dem Stein und eine weitere Karte aufdecken. Ist die neue kleiner, wandert der Stein. Am Ende des Durchlaufs wird höchstens einmal getauscht, und die vorderste offene Stelle bleibt aufgedeckt.

Spielt danach mit zwei roten und zwei schwarzen Karten gleicher Zahl. So seht ihr, ob sich ihre Reihenfolge ändert.

## Grenzen des Modells

- Die Simulation sortiert nur ganze Zahlen. In „Schritt für Schritt“ sind es höchstens 12 eigene Zahlen, in „Vergleiche und Tausche“ höchstens 16 Werte.
- Gezählt werden Vergleiche und Tausche, keine Zeiten. Echte Zeiten hängen vom Gerät und von den Daten ab.
- Ein Vergleich und ein Tausch zählen je als ein Schritt, egal wie groß die Daten sind.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.
- Es gibt weitere Varianten, zum Beispiel die Suche nach Minimum und Maximum zugleich. Sie werden hier nicht gezeigt.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 8 bis 13. Verdeckte Karten und das Programm eignen sich zum Einstieg. Aufwand, Stabilität und Fehlersuche eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Ausführen und Verfolgen von Algorithmen, das Begründen der Zahl der Schritte, das Vergleichen von Verfahren nach Kosten und das Testen von Programmen.

**Verlauf:** Kartenspiel, dann „Minimum selbst suchen“ (Aufgabe 4). Danach Programm und Variablen (1, 7, 8). Dann Vergleiche und Tausche (2, 3, 5, 9, 10, 11). Zum Schluss Stabilität und Fehler (6, 12).

**Differenzierung:** Gruppen mit wenig Vorwissen arbeiten mit Karten und der Ansicht „Minimum selbst suchen“. Schnelle Gruppen begründen, warum Selection Sort nie öfter tauscht als Bubble Sort.

**Merksatz:** Selection Sort sucht im unsortierten Teil das Minimum und tauscht es nach vorn. Viele Vergleiche, wenige Tausche.
