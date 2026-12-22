---
description: "Feld (Array) und verkettete Liste verstehen: Index ab 0, Schleifen, Linear Search, Einfügen und Löschen, Zeiger umhängen, Speicher und Aufwand, mit Aufgaben."
---

## Schließfächer oder Schnitzeljagd?

In einer Schule stehen Schließfächer in einer langen Reihe. Jedes hat eine Nummer. Du kennst die Nummer 17? Dann gehst du direkt hin. Bei einer Schnitzeljagd ist es anders. Jeder Zettel sagt nur, wo der nächste liegt. Den fünften Zettel findest du erst nach den ersten vier.

So unterscheiden sich zwei Arten, viele Werte zu speichern:

- das **Feld** (auch **Reihung** oder **Array**), wie die Schließfächer,
- die **verkettete Liste**, wie die Schnitzeljagd.

Die Programme in der Simulation sind in einer Sprache geschrieben, die Python ähnelt.

## Das Feld und sein Index

Ein Feld hat Plätze, die lückenlos hintereinander liegen. Jeder Platz hat eine Nummer, den **Index**. Der erste Index ist **0**. Bei n Werten ist der letzte Index **n − 1**.

| Index | 0 | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| Wert | 31 | 18 | 42 | 9 | 27 | 14 |

Dieses Feld heißt `f` und hat n = 6 Werte. `f[0]` ist 31. `f[2]` ist 42. Der letzte Platz ist `f[5]` mit dem Wert 14. Achtung: In manchen Struktogrammen zählt man ab 1. Hier und in Python beginnt der Index bei 0.

### Lesen und Schreiben

**Lesen** holt einen Wert, das Feld bleibt gleich. **Schreiben** ersetzt einen Wert, der alte ist weg.

```
f = [31, 18, 42, 9, 27, 14]
x = f[2]      # lesen: x wird 42
f[2] = 50     # schreiben: an Index 2 steht jetzt 50
```

Beides geht in einem Schritt, egal wie lang das Feld ist. Gib dem Rechner den Index, er findet den Platz sofort.

`f[6]` gibt es hier nicht. Das Programm bricht mit einer Fehlermeldung ab.

[Wert lesen](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=2) · [Wert schreiben](?mode=feld&fp=schreiben&fe=31+18+42+9+27+14&fi=2&fw=50) · [Index zu groß](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=6)

## Das Feld durchlaufen

Mit einer Schleife besuchst du jeden Wert der Reihe nach. `len(f)` ist die Zahl der Werte. `range(len(f))` zählt 0, 1, … bis n − 1. In der **Belegungstabelle** steht, welchen Wert jede Variable nach jedem Schritt hat. Rechne sie zuerst selbst aus.

### Summe

```
f = [4, 7, 1, 5]
s = 0
for i in range(len(f)):
    s = s + f[i]
print(s)
```

| i | f[i] | s danach |
|---|---|---|
| (vor der Schleife) | – | 0 |
| 0 | 4 | 4 |
| 1 | 7 | 11 |
| 2 | 1 | 12 |
| 3 | 5 | 17 |

Ausgabe: **17**.

[Summe Schritt für Schritt](?mode=feld&fp=summe&fe=4+7+1+5) · [Erste Addition](?mode=feld&fp=summe&fe=4+7+1+5&fs=3)

### Minimum

Das Programm merkt sich in `m` den kleinsten Wert, den es bisher gesehen hat. Es startet mit dem ersten Wert.

```
f = [31, 18, 42, 9, 27, 14]
m = f[0]
for i in range(1, len(f)):
    if f[i] < m:
        m = f[i]
print(m)
```

| i | f[i] | f[i] < m? | m danach |
|---|---|---|---|
| (Start) | 31 | – | 31 |
| 1 | 18 | ja | 18 |
| 2 | 42 | nein | 18 |
| 3 | 9 | ja | 9 |
| 4 | 27 | nein | 9 |
| 5 | 14 | nein | 9 |

Ausgabe: **9**. Es sind 5 Vergleiche, allgemein **n − 1**. Warum `range(1, len(f))`? Den Wert `f[0]` hat `m` schon. Du musst ihn nicht mit sich selbst vergleichen.

[Minimum Schritt für Schritt](?mode=feld&fp=minimum&fe=31+18+42+9+27+14)

### Linear Search

**Linear Search** sucht einen Wert, indem es der Reihe nach vergleicht. Auf Deutsch sagt man auch lineare Suche. Das Feld muss dafür nicht sortiert sein.

```
f = [31, 18, 42, 9, 27, 14]
x = 9
p = -1
for i in range(len(f)):
    if f[i] == x:
        p = i
        break
print(p)
```

| i | f[i] | f[i] == x? | p danach |
|---|---|---|---|
| (vor der Schleife) | – | – | −1 |
| 0 | 31 | nein | −1 |
| 1 | 18 | nein | −1 |
| 2 | 42 | nein | −1 |
| 3 | 9 | ja | 3 |

`break` beendet die Schleife. Ausgabe: **3**. Das ist der **Index**, nicht der Wert. Kommt x nicht vor, bleibt p = −1.

Bei n Werten sind höchstens n Vergleiche nötig. Mehr zum Suchen: [Suchen in Listen](../lineare-binaere-suche/).

[Linear Search: die 9](?mode=feld&fp=suche&fe=31+18+42+9+27+14&fw=9) · [Wert nicht vorhanden](?mode=feld&fp=suche&fe=31+18+42+9+27+14&fw=50)

## Einfügen und Löschen im Feld

Ein Feld hat keine Lücken. Darum musst du beim Einfügen und Löschen Werte **verschieben**. Jedes Kopieren auf den Nachbarplatz zählt als **eine Verschiebung**. In der Simulation hat das Feld 10 Plätze, davon sind n belegt.

### Einfügen: von hinten

Füge 49 an Index p = 2 ein. Das Feld hat n = 6 Werte: 88, 94, 24, 51, 60, 66.

```
i = n
while i > p:
    f[i] = f[i - 1]
    i = i - 1
f[p] = w
n = n + 1
```

Der letzte Wert rückt zuerst. So landet jeder Wert auf einem Platz, dessen Inhalt schon weitergereicht ist.

| Schritt | Feld (Plätze 0 bis 6) |
|---|---|
| Start | 88, 94, 24, 51, 60, 66, frei |
| Index 5 nach 6 | 88, 94, 24, 51, 60, 66, 66 |
| Index 4 nach 5 | 88, 94, 24, 51, 60, 60, 66 |
| Index 3 nach 4 | 88, 94, 24, 51, 51, 60, 66 |
| Index 2 nach 3 | 88, 94, 24, 24, 51, 60, 66 |
| 49 schreiben | 88, 94, 49, 24, 51, 60, 66 |

Das sind 4 Verschiebungen. Allgemein sind es **n − p**: 6 − 2 = 4. **Was passiert von vorn?** Kopierst du zuerst Index 2 nach 3, überschreibst du die 51. Sie steht dann nirgends mehr.

[Vorhersagen und selbst schieben](?mode=schieben&so=ein&sn=6&sp=2) · [Nach dem ersten Zug](?mode=schieben&so=ein&sn=6&sp=2&sm=5) · [Falsche Richtung](?mode=schieben&so=ein&sn=6&sp=2&sm=2) · [Fertig eingefügt](?mode=schieben&so=ein&sn=6&sp=2&sm=5432w)

### Löschen: von vorn

Lösche nun den Wert an Index p = 2 (die 24). Jetzt rücken die Werte **hinter** p nach links.

```
i = p
while i < n - 1:
    f[i] = f[i + 1]
    i = i + 1
n = n - 1
```

Der erste Wert hinter der Lücke rückt zuerst. Aus 88, 94, 24, 51, 60, 66 wird 88, 94, 51, 60, 66. Das sind **n − 1 − p** = 6 − 1 − 2 = 3 Verschiebungen. Am letzten Platz steht noch eine alte 66. Er zählt nicht mehr, weil n jetzt 5 ist.

[Selbst löschen](?mode=schieben&so=aus&sn=6&sp=2) · [Fertig gelöscht](?mode=schieben&so=aus&sn=6&sp=2&sm=345)

## Die verkettete Liste

Eine verkettete Liste besteht aus **Knoten**. Jeder Knoten hat zwei Teile:

- einen **Wert**,
- einen **Zeiger** auf den nächsten Knoten.

Der Zeiger `start` führt zum ersten Knoten. Der letzte Knoten zeigt auf `None`. Das heißt: Hier ist Schluss.

```
start → [12] → [29] → [10] → [18] → None
```

Hier ist die Liste **einfach verkettet**: Jeder Zeiger führt nur vorwärts. Der Knoten hat keinen Index. Um den Wert mit Index 2 zu finden, gehst du von `start` aus zwei Zeiger weit.

## Zeiger umhängen

Zum Einfügen oder Löschen änderst du Zeiger. Kein Wert wird verschoben. Der Hilfszeiger `v` zeigt auf den Knoten vor der Stelle.

### Einfügen hinter v

Die Liste ist 12, 29, 10, 18. `v` zeigt auf 29. Der neue Knoten `neu` hat den Wert 49.

```
neu.next = v.next    # zuerst: den Rest sichern
v.next = neu         # danach: umhängen
```

Ergebnis: 12, 29, 49, 10, 18. Zwei Zeiger wurden geändert. **Falsche Reihenfolge:** Schreibst du zuerst `v.next = neu`, führt kein Zeiger mehr zur 10. Die Werte 10 und 18 sind verloren. Holst du danach `neu.next = v.next` nach, zeigt `neu` auf sich selbst. Die Zeiger laufen im Kreis.

[Knoten hinter v einfügen](?mode=zeiger&zo=mitte&zn=4&zk=1) · [Erster Schritt richtig](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=b) · [Rest verloren](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=a) · [Im Kreis](?mode=zeiger&zo=mitte&zn=4&zk=1&zm=ab)

### Die anderen drei Fälle

| Aufgabe | Anweisungen | geänderte Zeiger |
|---|---|---|
| vorn einfügen | `neu.next = start`, dann `start = neu` | 2 |
| Knoten hinter v löschen | `v.next = v.next.next` | 1 |
| ersten Knoten löschen | `start = start.next` | 1 |

Ein gelöschter Knoten kann noch im Speicher stehen. Aber kein Zeiger führt mehr zu ihm.

[Vorn einfügen](?mode=zeiger&zo=vorn&zn=4) · [Hinter v löschen](?mode=zeiger&zo=weg&zn=4&zk=1) · [Ersten Knoten löschen](?mode=zeiger&zo=wegvorn&zn=4)

## Im Speicher

Der Speicher besteht aus Zellen mit **Adressen**. In der Simulation belegt jede Zelle 4 Byte. Die Adressen sind erfunden.

**Feld:** Die Werte liegen am Stück. Darum kann der Rechner die Adresse ausrechnen:

$$ \text{Adresse von } f[i] = \text{Anfang} + i \cdot \text{Größe} $$

Beginnt das Feld bei 1000 und belegt jeder Wert 4 Byte, liegt `f[5]` bei 1000 + 5 · 4 = **1020**. **Liste:** Die Knoten liegen verstreut, wo gerade Platz war. Jeder Knoten belegt 8 Byte: 4 für den Wert, 4 für den Zeiger. Es gibt keine Formel. Du liest `start` und folgst dann i Zeigern.

[Feld im Speicher](?mode=speicher&mv=feld&mn=7&mi=5) · [Liste im Speicher](?mode=speicher&mv=liste&mn=6&mi=3) · [Zwei Knoten weit gefolgt](?mode=speicher&mv=liste&mn=6&mi=3&mk=2)

## Aufwand im Vergleich

Die Tabelle zeigt die Schritte bei **n = 100**. Ein Schritt ist: eine Adresse berechnen, einen Wert verschieben oder schreiben, einem Zeiger folgen (auch `start` lesen), einen Zeiger ändern oder einen Wert vergleichen.

| Aufgabe | Feld | Liste |
|---|---|---|
| Wert mit Index n/2 lesen | 1, O(1) | 51, O(n) |
| vorn einfügen | 101, O(n) | 2, O(1) |
| bei n/2 einfügen, Knoten davor bekannt | 51, O(n) | 2, O(1) |
| bei n/2 einfügen, nur `start` bekannt | 51, O(n) | 52, O(n) |
| hinten anfügen | 1, O(1) | 101, O(n) |
| ersten Wert löschen | 99, O(n) | 1, O(1) |
| Wert suchen, der nicht vorkommt | 100, O(n) | 100, O(n) |

**O(1)** heißt: Der Aufwand bleibt gleich, auch wenn n wächst. **O(n)** heißt: Er wächst höchstens so wie n. Mehr dazu in [Laufzeit und O-Notation](../laufzeit/). **Wichtige Regel:** Bei der Liste zählt das **Suchen der Stelle** mit. Nur wenn du den Knoten davor schon kennst, ist Einfügen billig. Kennst du nur `start`, ist die Liste hier nicht besser als das Feld. Merkt sich die Liste auch ihren letzten Knoten, geht Anfügen ebenfalls schnell. Das gibt es in dieser einfachen Liste nicht.

[Lesen bei n = 100](?mode=vergleich&vj=lesen&vn=100) · [Einfügen mit bekanntem Knoten](?mode=vergleich&vj=bekannt&vn=100) · [Nur start bekannt](?mode=vergleich&vj=stelle&vn=100) · [Hinten anfügen bei n = 1000](?mode=vergleich&vj=hinten&vn=1000)

**Hinweis zu Python und Java:** Die Listen in Python und die `ArrayList` in Java sind innen **Felder**, keine verketteten Listen. Der Name „Liste“ sagt also nicht, wie die Werte gespeichert sind.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen:

- **Feld durchlaufen:** Wähle ein **Programm**: Wert lesen, Wert schreiben, Summe, Minimum oder Linear Search. Mit „Nächster Schritt“, „Zurück“ oder „Abspielen“ läuft es ab. Unter „Eigene Zahlen“ trägst du 2 bis 10 Werte ein. „Neue Zahlen“ würfelt neu. [Ausprobieren](?mode=feld&fp=minimum&fn=6)
- **Einfügen im Feld:** Wähle „einfügen“ oder „löschen“. Sag die Zahl der Verschiebungen voraus. Tippe dann die Werte an. [Ausprobieren](?mode=schieben&so=ein&sn=6&sp=1)
- **Zeiger umhängen:** Tippe die Anweisungen in deiner Reihenfolge an. „Von vorn“ setzt zurück. [Ausprobieren](?mode=zeiger&zo=mitte&zn=5&zk=2)
- **Im Speicher:** Wähle Feld oder verkettete Liste und tippe die Zellen an. [Ausprobieren](?mode=speicher&mv=liste&mn=5&mi=2)
- **Vergleich:** Wähle eine Zeile und sag voraus, wer weniger Schritte braucht. n ist 10, 100 oder 1000. [Ausprobieren](?mode=vergleich&vj=vorn&vn=1000)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort antippen oder eintragen, dann „Prüfen“. [Ausprobieren](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Das erste Element hat den Index 1.“ | Der erste Index ist 0, der letzte n − 1. | [Index zu groß](?mode=feld&fp=lesen&fn=6&fi=6) |
| „Beim Einfügen rückt das Feld von selbst zusammen.“ | Jeder Wert wird einzeln verschoben. | [Selbst schieben](?mode=schieben&so=ein&sn=8&sp=2) |
| „Man schiebt beim Einfügen von vorn nach hinten.“ | Von hinten, sonst wird überschrieben. | [Falsche Richtung](?mode=schieben&so=ein&sn=6&sp=1&sm=1) |
| „Die Reihenfolge beim Umhängen ist egal.“ | Zuerst den Rest sichern, dann umhängen. | [Rest verloren](?mode=zeiger&zo=vorn&zn=4&zm=a) |
| „Knoten liegen im Speicher hintereinander.“ | Sie liegen verstreut. Nur Zeiger geben die Reihenfolge an. | [Liste im Speicher](?mode=speicher&mv=liste&mn=7&mi=4) |
| „Verkettete Listen sind immer schneller.“ | Beim Lesen mit Index ist das Feld viel schneller. | [Vergleich](?mode=vergleich&vj=lesen&vn=1000) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Index.** `f = [31, 18, 42, 9, 27, 14]`. Welchen Wert hat `f[4]`? Welcher Index gehört zum letzten Wert? [Zum Feld](?mode=feld&fp=lesen&fe=31+18+42+9+27+14&fi=4&_hide=1)

<details><summary>Lösung</summary>

`f[4]` ist **27**. Der letzte Index ist **5**, denn n = 6 und 6 − 1 = 5.

</details>

**2. Summe.** `f = [3, 8, 2, 6]`. Fülle die Belegungstabelle für s aus. Was wird ausgegeben? [Zum Programm](?mode=feld&fp=summe&fe=3+8+2+6&_hide=1)

<details><summary>Lösung</summary>

s wird nacheinander 0, 3, 11, 13, 19. Ausgabe: **19**.

</details>

**3. Einfügen.** Ein Feld hat 8 Werte. Ein neuer Wert kommt an Index 3. Wie viele Werte werden verschoben? Welcher zuerst? [Zum Feld](?mode=schieben&so=ein&sn=8&sp=3&_hide=1)

<details><summary>Lösung</summary>

8 − 3 = **5** Werte. Zuerst der letzte, an Index 7.

</details>

**4. Löschen.** Ein Feld hat 9 Werte. Der Wert an Index 4 wird gelöscht. Wie viele Werte rücken nach? [Zum Feld](?mode=schieben&so=aus&sn=9&sp=4&_hide=1)

<details><summary>Lösung</summary>

9 − 1 − 4 = **4** Werte.

</details>

**5. Adresse.** Die Simulation zeigt ein Feld mit 8 Werten. Lies die Anfangsadresse ab. Bei welcher Adresse liegt `f[6]`? [Zum Speicher](?mode=speicher&mv=feld&mn=8&mi=6&ms=1&_hide=1)

<details><summary>Lösung</summary>

Anfang 1148. 1148 + 6 · 4 = **1172**.

</details>

**Erhöhtes Niveau**

**6. Linear Search.** `f = [12, 40, 7, 25, 7]`, `x = 7`. Was gibt das Programm aus? Wie viele Vergleiche sind es? Was ändert sich ohne `break`? [Zum Programm](?mode=feld&fp=suche&fe=12+40+7+25+7&fw=7&_hide=1)

<details><summary>Lösung</summary>

Ausgabe **2** nach **3** Vergleichen. Ohne `break` läuft die Schleife weiter. Dann wird p später auf **4** gesetzt, und es sind 5 Vergleiche.

</details>

**7. Vorn einfügen.** Welche zwei Anweisungen brauchst du, um `neu` an den Anfang zu setzen? In welcher Reihenfolge? Was passiert bei der umgekehrten? [Zur Liste](?mode=zeiger&zo=vorn&zn=4&_hide=1)

<details><summary>Lösung</summary>

Zuerst `neu.next = start`, dann `start = neu`. Umgekehrt zeigt `start` auf `neu`, und `neu.next = start` zeigt dann auf `neu` selbst. Die alte Liste ist verloren.

</details>

**8. Löschen mit Fehler.** `v` zeigt auf den zweiten Knoten der Liste 12, 29, 10, 18. Jemand schreibt `v.next = None`, um die 10 zu löschen. Was steht danach in der Liste? Wie geht es richtig? [Zur Liste](?mode=zeiger&zo=weg&zn=4&zk=1&_hide=1)

<details><summary>Lösung</summary>

Nur noch **12, 29**. Auch die 18 ist verloren. Richtig ist `v.next = v.next.next`.

</details>

**9. Aufwand.** n = 1000. Du willst bei n/2 einfügen und kennst nur `start`. Wie viele Schritte brauchen Feld und Liste? Warum hilft das schnelle Umhängen hier nicht? [Zum Vergleich](?mode=vergleich&vj=stelle&vn=1000&_hide=1)

<details><summary>Lösung</summary>

Feld: 500 Verschiebungen und 1 Schreiben, also **501**. Liste: `start` lesen, 499 Zeigern folgen und 2 Zeiger ändern, also **502**. Das Suchen der Stelle wächst mit n.

</details>

## Unplugged: Stühle und Hände

**Feld:** Stellt fünf Stühle in eine Reihe und nummeriert sie von 0 bis 4. Vier Personen setzen sich auf 0 bis 3. Eine fünfte will auf Stuhl 1. Wer muss zuerst aufstehen und weiterrücken? Zählt die Wechsel. **Liste:** Verteilt die Personen im Raum. Jede hält eine Karte mit einem Wert und zeigt mit dem Arm auf die nächste. Eine Person ist `start`. Fügt jemanden ein, ohne dass sich die anderen bewegen. Probiert auch die falsche Reihenfolge aus.

## Grenzen des Modells

- Echte Speicheradressen sind größer. Zeiger sind meist 8 Byte groß.
- Die Größen 4 Byte und 8 Byte sind Annahmen, die Adressen sind erfunden.
- Doppelt verkettete Listen und ein Zeiger auf das letzte Element werden nur erwähnt.
- Echte Rechner haben einen schnellen Zwischenspeicher. Er bevorzugt Felder zusätzlich.
- Die Schrittzahl im Vergleich zählt Grundschritte, keine Zeit.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 9 bis 13. „Feld durchlaufen“ und „Einfügen im Feld“ passen zum Einstieg, „Zeiger umhängen“ und „Vergleich“ zur Vertiefung. **Verlauf:** Einstieg mit Schließfächern und Schnitzeljagd. Dann Index und Schleifen mit Belegungstabelle (Aufgaben 1, 2). Danach Verschieben (3, 4) und Zeiger (7, 8). Zum Schluss Speicher und Aufwand (5, 9).

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten mit Lesen, Summe und Minimum. Sie legen Karten in eine Reihe. Schnelle Gruppen begründen die Formeln n − p und n − 1 − p oder schreiben eigene Programme, etwa den Index des Minimums.

**Hinweise:**

- Lassen Sie vor jedem Schritt voraussagen, etwa die Zahl der Verschiebungen oder die Ausgabe.
- Die Fehlvorstellungen aus der Tabelle oben lohnen ein kurzes Gespräch. Provozieren Sie die Fehler bewusst, zum Beispiel die falsche Zeigerreihenfolge.
- Trennen Sie die abstrakte Liste von der Listenart in Python oder Java. Sonst wird „Liste“ mit „verkettet“ gleichgesetzt.

**Merksatz:** Im Feld rechnest du die Adresse aus. In der Liste folgst du Zeigern.
