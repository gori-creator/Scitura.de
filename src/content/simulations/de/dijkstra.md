---
description: "Kürzeste Wege mit Dijkstra: Tabelle Schritt für Schritt, Weg zurückverfolgen, Navigation, Suche im Gelände, A* und die Grenze bei negativen Gewichten, mit Aufgaben."
---

## Der kürzeste Weg zur Schule

Du willst zur Schule. Es gibt mehrere Wege: an der Hauptstraße entlang, durch den Park oder über die Brücke. Ein Weg hat wenige Abzweigungen und ist trotzdem weit. Ein anderer hat viele Ecken und ist kurz.

Ein Navigationsgerät löst genau diese Aufgabe, nur mit sehr vielen Kreuzungen. Der niederländische Informatiker Edsger Dijkstra hat in den 1950er Jahren ein Verfahren dafür gefunden. Es heißt nach ihm **Dijkstra** und ist bis heute eines der wichtigsten Verfahren der Informatik.

[Tabelle ausfüllen](?mode=tabelle&tz=1) · [Kürzeste Strecke suchen](?mode=navi&ng=km&nt=H) · [Durchs Gelände](?mode=gelaende&fo=sumpf&fa=dijkstra)

## Die Fachwörter

Ein **Graph** besteht aus **Knoten** (Punkten) und **Kanten** (Verbindungen). Mehr dazu steht in [Graphen](../graphen/). Trägt jede Kante eine Zahl, heißt der Graph **gewichtet**. Die Zahl ist das **Gewicht**: Kilometer, Minuten oder Kosten.

- Ein **Weg** führt über Kanten von Knoten zu Knoten.
- Die **Länge** eines Wegs in einem gewichteten Graphen ist hier die **Summe der Gewichte**.
- Der **Abstand** eines Knotens ist die kleinste Summe, mit der du ihn vom Start aus erreichst.
- Der **Vorgänger** eines Knotens ist der Knoten direkt davor auf dem besten bekannten Weg.
- Ein Knoten ist **fertig**, wenn sich sein Abstand nicht mehr ändern kann. Sonst ist er **offen**.
- **∞** („unendlich“) heißt: Bisher ist kein Weg zu diesem Knoten bekannt.

### Wenigste Kanten oder kleinste Summe?

Das sind zwei verschiedene Fragen. Im Straßennetz der Ansicht „Navigation“ hat der Weg A–D–G–H nur **3 Kanten**, aber **32 km**. Der Weg A–B–D–G–H hat **4 Kanten** und nur **29 km**.

Wenn nur die Zahl der Kanten zählt, genügt die **Breitensuche** (englisch **Breadth-First Search**, BFS). Zählen die Gewichte, braucht man ein anderes Verfahren.

[Wenigste Straßen](?mode=navi&ng=kanten&nt=H&nw=ADGH) · [Weniger Kilometer](?mode=navi&ng=km&nt=H&nw=ABDGH) · [Drei Kanten in Kilometern](?mode=navi&ng=km&nt=H&nw=ADGH)

## Der Dijkstra-Algorithmus

Du führst eine **Tabelle** mit drei Angaben je Knoten: Abstand, Vorgänger und „fertig“.

1. Der Start bekommt den Abstand **0**, alle anderen **∞**. Niemand ist fertig.
2. Wähle unter den offenen Knoten den mit dem **kleinsten Abstand**. Er ist jetzt **fertig**.
3. Prüfe jeden offenen Nachbarn dieses Knotens, hier in alphabetischer Reihenfolge. Rechne: **Abstand des fertigen Knotens + Gewicht der Kante**.
4. Ist diese Summe **kleiner** als der Wert beim Nachbarn, trage sie ein und merke dir den fertigen Knoten als **Vorgänger**. Sonst bleibt alles, wie es ist.
5. Wiederhole ab Schritt 2, bis kein offener Knoten mehr erreichbar ist.

Schritt 4 nennt man auch eine Kante **entspannen** (englisch „relax“): Ein Umweg wird geprüft und nur übernommen, wenn er sich lohnt. Bei gleicher Summe bleibt der alte Eintrag stehen.

[Anfang](?mode=tabelle&tz=1&ts=0) · [A ist fertig](?mode=tabelle&tz=1&ts=1) · [Nachbar B eintragen](?mode=tabelle&tz=1&ts=2)

## Netz Nr. 1 vollständig durchgerechnet

Das Netz hat 8 Knoten und 13 Kanten: A–B 9, A–C 4, A–D 9, B–D 9, B–E 6, C–D 1, C–F 4, D–E 12, D–F 1, D–G 11, E–G 2, F–G 12, G–H 2. Start ist A.

Jede Zeile zeigt die Tabelle, nachdem ein Knoten fertig ist und alle seine Nachbarn geprüft sind. In Klammern steht der Vorgänger.

| fertig | A | B | C | D | E | F | G | H |
|---|---|---|---|---|---|---|---|---|
| Start | 0 | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ | ∞ |
| A | 0 | 9 (A) | 4 (A) | 9 (A) | ∞ | ∞ | ∞ | ∞ |
| C | 0 | 9 (A) | 4 (A) | **5 (C)** | ∞ | 8 (C) | ∞ | ∞ |
| D | 0 | 9 (A) | 4 (A) | 5 (C) | 17 (D) | **6 (D)** | 16 (D) | ∞ |
| F | 0 | 9 (A) | 4 (A) | 5 (C) | 17 (D) | 6 (D) | 16 (D) | ∞ |
| B | 0 | 9 (A) | 4 (A) | 5 (C) | **15 (B)** | 6 (D) | 16 (D) | ∞ |
| E | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | ∞ |
| G | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | 18 (G) |
| H | 0 | 9 (A) | 4 (A) | 5 (C) | 15 (B) | 6 (D) | 16 (D) | 18 (G) |

Fett steht, was besser geworden ist. Die Knoten werden in der Reihenfolge **A, C, D, F, B, E, G, H** fertig. Bis dahin sind es **21 Schritte** (Auswählen und Prüfen zusammen).

[Nach A](?mode=tabelle&tz=1&ts=4) · [Nach C](?mode=tabelle&tz=1&ts=7) · [Nach D](?mode=tabelle&tz=1&ts=12) · [Nach F](?mode=tabelle&tz=1&ts=14) · [Nach B](?mode=tabelle&tz=1&ts=16) · [Nach E](?mode=tabelle&tz=1&ts=18) · [Nach G](?mode=tabelle&tz=1&ts=20) · [Fertige Tabelle](?mode=tabelle&tz=1&ts=21)

### Ein paar Schritte genauer

- **D wird verbessert:** Direkt kostet A–D 9. Über C sind es 4 + 1 = **5**. Das ist kleiner, also wird 5 mit Vorgänger C eingetragen. [Zu diesem Schritt](?mode=tabelle&tz=1&ts=5)
- **F wird verbessert:** Über C sind es 4 + 4 = 8. Über D sind es 5 + 1 = **6**. [Zu diesem Schritt](?mode=tabelle&tz=1&ts=10)
- **B bleibt:** Über D wäre B 5 + 9 = 14. Die 9 ist besser. [Zu diesem Schritt](?mode=tabelle&tz=1&ts=8)
- **E wird verbessert:** Über D sind es 17, über B nur 9 + 6 = **15**. [Zu diesem Schritt](?mode=tabelle&tz=1&ts=15)

Wichtig: Nach D ist **F** dran, nicht E oder G. Es zählt nicht die kürzeste Kante vom letzten Knoten, sondern der kleinste **Abstand vom Start** unter allen offenen Knoten. Nach F folgt **B** (9), weit weg vom letzten Knoten.

## Warum ist der kleinste Abstand endgültig?

Nimm den offenen Knoten mit dem kleinsten Abstand, etwa C mit 4. Könnte es noch einen billigeren Weg zu C geben?

So ein Weg müsste irgendwann die fertigen Knoten verlassen und zu einem **offenen** Knoten gehen. Dieser erste offene Knoten hat schon einen Eintrag, denn seine Kante vom fertigen Knoten wurde geprüft. Sein Eintrag ist mindestens so groß wie der Abstand von C, denn C war der kleinste. Von dort bis zu C kommen nur weitere Kanten dazu. Sind alle Gewichte **0 oder größer**, wird die Summe dabei nicht kleiner.

Also ist der Weg nicht billiger. C ist **fertig**. Die Begründung setzt voraus, dass **kein Gewicht negativ** ist. Ohne diese Voraussetzung kann sie scheitern (siehe unten).

Dijkstra ist ein **Greedy-Verfahren** („gierig“): Er nimmt immer den im Moment besten offenen Knoten und ändert diese Wahl nie mehr. Bei nicht negativen Gewichten führt das zum besten Ergebnis. Bei vielen anderen Aufgaben führt Greedy nicht zum Besten.

## Den Weg ablesen

Die Tabelle speichert keine ganzen Wege. Sie merkt sich nur zu jedem Knoten den **Vorgänger**. Das reicht: Du fängst beim Ziel an und gehst rückwärts, bis du beim Start bist.

Ziel H: H hat den Vorgänger G, G den Vorgänger D, D den Vorgänger C, C den Vorgänger A. Rückwärts also H ← G ← D ← C ← A. Vorwärts heißt der Weg **A–C–D–G–H**. Seine Summe ist 4 + 1 + 11 + 2 = **18**, genau der Abstand in der Tabelle.

[Am Ziel beginnen](?mode=weg&bz=1&bg=H) · [G ist gefunden](?mode=weg&bz=1&bg=H&bt=G) · [Weg nach H komplett](?mode=weg&bz=1&bg=H&bt=GDCA) · [Weg nach E](?mode=weg&bz=1&bg=E&bt=BA)

## Die Prioritätsliste

Die offenen Knoten mit einem Abstand stehen in der **Prioritätsliste** (auch **Prioritätswarteschlange**). Vorn steht immer der kleinste Wert. In einer gewöhnlichen [Schlange](../stapel-schlange/) kommt zuerst, wer zuerst da war. Hier kommt zuerst, wer den kleinsten Abstand hat. Ein [Stapel](../stapel-schlange/) dagegen nimmt das Neueste.

In Netz Nr. 1 stehen nach A die Knoten C (4), B (9) und D (9) in der Liste. Nach C stehen D (5), F (8) und B (9) darin.

[Liste nach A](?mode=tabelle&tz=1&ts=4) · [Liste nach C](?mode=tabelle&tz=1&ts=7)

## Die Programme

Diese Programme stehen in der Lehrsprache. Die Knoten haben Nummern: A = 0, B = 1, C = 2 und so weiter. **999** steht für ∞, also „noch unbekannt“. **−1** beim Vorgänger heißt „kein Vorgänger“.

### Der ganze Algorithmus für Netz Nr. 1

Die Liste `nachbarn` ist ein **Feld** (auch **Reihung** oder **Array**). Sie enthält zu jedem Knoten Paare aus Nachbar und Gewicht. Die Funktion `kleinster` sucht den offenen Knoten mit dem kleinsten Abstand.

```
nachbarn = [[[1, 9], [2, 4], [3, 9]], [[0, 9], [3, 9], [4, 6]], [[0, 4], [3, 1], [5, 4]], [[0, 9], [1, 9], [2, 1], [4, 12], [5, 1], [6, 11]], [[1, 6], [3, 12], [6, 2]], [[2, 4], [3, 1], [6, 12]], [[3, 11], [4, 2], [5, 12], [7, 2]], [[6, 2]]]
n = 8
start = 0
abstand = [999, 999, 999, 999, 999, 999, 999, 999]
vorgaenger = [-1, -1, -1, -1, -1, -1, -1, -1]
fertig = [False, False, False, False, False, False, False, False]

def kleinster():
    k = -1
    for i in range(n):
        if not fertig[i] and abstand[i] < 999:
            if k == -1 or abstand[i] < abstand[k]:
                k = i
    return k

abstand[start] = 0
k = kleinster()
while k != -1:
    fertig[k] = True
    for paar in nachbarn[k]:
        x = paar[0]
        neu = abstand[k] + paar[1]
        if not fertig[x] and neu < abstand[x]:
            abstand[x] = neu
            vorgaenger[x] = k
    k = kleinster()
print(abstand)
print(vorgaenger)
```

Ausgabe:

```
[0, 9, 4, 5, 15, 6, 16, 18]
[-1, 0, 0, 2, 1, 3, 3, 6]
```

Die erste Zeile sind die Abstände von A bis H. Die zweite sind die Vorgänger: H (Nummer 7) hat den Vorgänger 6, also G.

### Den Weg zurückverfolgen

```
vorgaenger = [-1, 0, 0, 2, 1, 3, 3, 6]
start = 0
ziel = 7
k = ziel
weg = [k]
while k != start:
    k = vorgaenger[k]
    weg.append(k)
print(weg)
```

Ausgabe: **[7, 6, 3, 2, 0]**. Das ist der Weg H, G, D, C, A, also rückwärts.

## Wie viel Arbeit ist das?

Sei n die Zahl der Knoten und m die Zahl der Kanten. Die **O-Notation** ist eine **obere Schranke für das Wachstum**, keine genaue Schrittzahl. Mehr dazu in [Laufzeit und O-Notation](../laufzeit/).

- **Einfache Fassung** (wie oben): Für jede Auswahl schaut `kleinster` alle n Knoten an. Bei n Auswahlen sind das etwa n · n Vergleiche. Dazu kommen die Kanten. Der Aufwand ist **O(n²)**.
- **Mit guter Prioritätswarteschlange** (einem **Heap**, einer baumartig geordneten Struktur) und **Adjazenzliste**: Der Aufwand ist **O((n + m) · log n)**.

Der Unterschied ist groß, wenn der Graph viele Knoten, aber pro Knoten wenige Kanten hat, wie ein Straßennetz. Bei sehr vielen Kanten lohnt sich der Heap weniger.

## Navigation: Was heißt „kurz“?

Dasselbe Netz gibt je nach Gewicht verschiedene Antworten. Die Orte und Straßen sind erfunden. Autobahnen haben 120 km/h, Landstraßen 60 km/h und Stadtstraßen 30 km/h.

| Gewicht | Bester Weg von A nach H | Wert |
|---|---|---|
| Kilometer | A–B–D–G–H | 29 km |
| Minuten | A–C–F–G–H | 28 min |
| Minuten mit Stau auf C–F | A–B–D–G–H | 32 min |
| immer 1 | A–D–G–H | 3 Straßen |

Der schnellste Weg ist **47 km** lang, viel länger als der kürzeste mit 29 km. Die 29 km dauern 32 Minuten. Die Autobahn ist also schneller, obwohl sie weiter ist.

Ein **Stau** vervierfacht in diesem Modell die Fahrzeit einer Straße. Dann rechnet Dijkstra neu, und der beste Weg kann sich ändern. Mit „immer 1“ zählt nur die Zahl der Straßen. Dafür reicht schon die Breitensuche.

[Kilometer](?mode=navi&ng=km&nt=H) · [29 km](?mode=navi&ng=km&nt=H&nw=ABDGH) · [28 Minuten](?mode=navi&ng=min&nt=H&nw=ACFGH) · [Stau auf C–F](?mode=navi&ng=min&nt=H&nj=CF&nw=ABDGH) · [Stau auf C–F und A–B](?mode=navi&ng=min&nt=H&nj=CF+AB) · [Nur Straßen zählen](?mode=navi&ng=kanten&nt=H&nw=ADGH) · [Ziel E](?mode=navi&ng=km&nt=E)

## Gelände: Ein Raster ist auch ein Graph

In der Ansicht „Gelände“ ist jedes Feld ein Knoten. Nachbarfelder (oben, unten, links, rechts) sind durch Kanten verbunden. Du zahlst beim **Betreten** eines Feldes: Weg 1, Wiese 3, Sumpf 6. Mauern sind gesperrt.

Drei Verfahren suchen auf demselben Gelände:

- **Breitensuche** zählt nur Schritte. Sumpf und Weg sind für sie gleich.
- **Dijkstra** sucht nach den Kosten vom Start aus.
- **A*** (gesprochen „A-Stern“) rechnet zu den Kosten bisher noch eine **Schätzung** für den Rest dazu. Hier ist das die Zahl der Schritte bis zum Ziel, ohne Hindernisse gezählt.

| Gelände | Breitensuche | Dijkstra | A* |
|---|---|---|---|
| Sumpf: untersuchte Felder / Kosten | 36 / 26 | 35 / 11 | 20 / 11 |
| Mauer: untersuchte Felder / Kosten | 38 / 11 | 38 / 11 | 19 / 11 |
| Ebene: untersuchte Felder / Kosten | 36 / 7 | 36 / 7 | 8 / 7 |

Die Breitensuche läuft im Sumpfbeispiel mitten hindurch. Ihr Weg hat die wenigsten Schritte, ist aber teuer.

**Warum findet A* trotzdem das Beste?** Weil die Schätzung **nie zu groß** ist. Jeder Schritt kostet mindestens 1, also kostet der Rest mindestens so viel wie die Zahl der Schritte. Eine zu große Schätzung könnte den besten Weg übersehen lassen. A* untersucht **nicht immer** viel weniger Felder. Der Gewinn hängt vom Gelände und von der Güte der Schätzung ab.

[Sumpf, Breitensuche fertig](?mode=gelaende&fo=sumpf&fa=breite&fs=99) · [Sumpf, Dijkstra fertig](?mode=gelaende&fo=sumpf&fa=dijkstra&fs=99) · [Sumpf, A* fertig](?mode=gelaende&fo=sumpf&fa=astern&fs=99) · [Mauer, A*](?mode=gelaende&fo=mauer&fa=astern&fs=99) · [Ebene, Dijkstra](?mode=gelaende&fo=ebene&fa=dijkstra&fs=99) · [Ebene, A*](?mode=gelaende&fo=ebene&fa=astern&fs=99) · [Alles Wiese](?mode=gelaende&fo=ebene&ff=gggggggggggggggggggggggggggggggggggggggggg&fa=dijkstra&fs=99)

## Grenzen: negative Gewichte

Manchmal bringt eine Kante etwas ein, zum Beispiel einen Gutschein. Dann ist ihr Gewicht **negativ**. Im Beispiel gibt es Pfeile: A → B 3, A → C 5, B → D 2 und C → B mit einem einstellbaren Gewicht.

Dijkstra macht B mit dem Abstand 3 fertig, bevor C (5) an der Reihe ist. Danach ändert er B nicht mehr.

| Gewicht C → B | Umweg A–C–B–D | Dijkstra sagt | Ergebnis |
|---|---|---|---|
| −2 | 5 − 2 + 2 = 5 | 5 | stimmt, der Umweg ist nur gleich teuer |
| −3 | 5 − 3 + 2 = 4 | 5 | falsch, möglich wäre 4 |
| −4 | 5 − 4 + 2 = 3 | 5 | falsch, möglich wäre 3 |

Negative Kanten machen also **nicht immer** ein falsches Ergebnis. Aber Dijkstra kann sich dann nicht mehr sicher sein. Deshalb verwendet man ihn nur mit Gewichten von 0 oder größer.

[Gewicht −2](?mode=grenzen&kw=-2&kg=j) · [Gewicht −3](?mode=grenzen&kw=-3&kg=n) · [Gewicht −4](?mode=grenzen&kw=-4&kg=n) · [Ohne negative Kante](?mode=grenzen&kw=1&kg=j)

### Hilft ein Zuschlag auf jede Kante?

Die Idee: Addiere auf **jede** Kante so viel, dass keine mehr negativ ist. Bei −4 sind das 4 auf jede Kante. Das hilft **nicht**.

Der Weg A–B–D hat 2 Kanten und wird um 2 · 4 teurer: 5 + 8 = 13. Der Weg A–C–B–D hat 3 Kanten und wird um 3 · 4 teurer: 3 + 12 = 15. Jetzt sieht der schlechtere Weg billiger aus. Ein Zuschlag bestraft Wege mit **vielen Kanten** stärker und verändert darum den Vergleich.

[Mit Zuschlag](?mode=grenzen&kw=-4&kp=1&kg=n) · [Zuschlag bei −3](?mode=grenzen&kw=-3&kp=1&kg=n)

Für negative Gewichte gibt es andere Verfahren, zum Beispiel den **Bellman-Ford-Algorithmus**. Er prüft alle Kanten mehrmals und braucht mehr Zeit. Er wird hier nur genannt.

## Unterschied zum minimalen Spannbaum

Der **minimale Spannbaum** verbindet alle Knoten so billig wie möglich. Ein Verfahren dafür ist **Prim** (siehe [Graphen](../graphen/)). Es sieht Dijkstra sehr ähnlich, stellt aber eine andere Frage:

| | Prim | Dijkstra |
|---|---|---|
| Gewählt wird | die billigste Kante zum Baum | der kleinste Gesamtabstand vom Start |
| Ziel | alle verbinden, Gesamtkosten klein | kurze Wege von einem Start |

Ein kleines Beispiel: A–B 3, B–C 3, A–C 4. Der Spannbaum nimmt A–B und B–C (zusammen 6). Der kürzeste Weg von A nach C ist aber die direkte Kante mit 4.

In Netz Nr. 1 kosten die Kanten von Dijkstras Vorgängern zusammen 34. Ein minimaler Spannbaum kostet nur 25. In ihm ist der Weg von A nach G aber länger: mindestens 17 statt 16.

Müssen alle Orte in **einer Rundreise** vorkommen, ist es das Problem des Handlungsreisenden. Darum geht es in [Optimieren](../handlungsreisender/).

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen.

- **Tabelle:** Tippe den offenen Knoten mit dem kleinsten Abstand an. Entscheide dann für jeden Nachbarn: eintragen oder lassen. „Abspielen“ zeigt den Ablauf, „Neues Netz“ ein anderes Beispiel. [Ausprobieren](?mode=tabelle&tz=5)
- **Weg ablesen:** Wähle das Ziel und tippe von dort die Vorgänger an. [Ausprobieren](?mode=weg&bz=5&bg=G)
- **Navigation:** Tippe die Orte deines Wegs an. Wähle Kilometer, Minuten oder „immer 1“. Bei Minuten setzt du Staus an den Zahlen. [Ausprobieren](?mode=navi&ng=min&nt=G)
- **Gelände:** Felder antippen ändert den Boden. Vergleiche die drei Verfahren. [Ausprobieren](?mode=gelaende&fo=mauer&fa=breite)
- **Grenzen:** Stelle das Gewicht ein und sag voraus, ob Dijkstra richtig liegt. [Ausprobieren](?mode=grenzen&kw=-1)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort antippen oder eintragen, dann „Prüfen“. [Ausprobieren](?mode=ueben&qn=1)

„Zurück“ nimmt einen Schritt zurück (bei Tabelle, Weg ablesen und Navigation). „Von vorn“ setzt die Ansicht zurück (nicht in „Üben“).

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Der Weg mit den wenigsten Kanten ist der kürzeste.“ | 3 Straßen sind 32 km, 4 Straßen nur 29 km. | [Kilometer](?mode=navi&ng=km&nt=H&nw=ADGH) |
| „Der kürzeste Weg ist auch der schnellste.“ | 47 km dauern 28 Minuten, 29 km dauern 32 Minuten. | [Minuten](?mode=navi&ng=min&nt=H&nw=ABDGH) |
| „Der erste gefundene Abstand gilt.“ | Einträge werden oft noch verbessert, bevor der Knoten fertig ist. | [D wird besser](?mode=tabelle&tz=1&ts=6) |
| „Man geht immer über die kürzeste nächste Kante weiter.“ | Gewählt wird der kleinste Abstand vom Start. | [Nach F kommt B](?mode=tabelle&tz=1&ts=14) |
| „Negative Kanten machen immer alles falsch.“ | Mit −2 stimmt das Ergebnis noch. | [Gewicht −2](?mode=grenzen&kw=-2&kg=j) |
| „Dijkstra klappt immer.“ | Mit −3 ist das Ergebnis falsch. | [Gewicht −3](?mode=grenzen&kw=-3&kg=n) |
| „Ein Zuschlag auf jede Kante ändert den besten Weg nicht.“ | Wege mit mehr Kanten werden stärker verteuert. | [Zuschlag](?mode=grenzen&kw=-4&kp=1&kg=n) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** In Netz Nr. 1 kostet die direkte Kante A–D 9. Hat D am Ende auch den Abstand 9? [Zum Netz](?mode=tabelle&tz=1&_hide=1)

<details><summary>Lösung</summary>

Nein. D hat den Abstand **5**, denn A–C–D kostet 4 + 1. Die direkte Kante ist nicht der kürzeste Weg.

</details>

**2. Tabelle ausfüllen.** Führe Dijkstra in Netz Nr. 2 ab A aus. Gib alle Abstände und die Reihenfolge an, in der die Knoten fertig werden. [Zum Netz](?mode=tabelle&tz=2&_hide=1)

<details><summary>Lösung</summary>

Abstände: A 0, B 10, C 6, D 8, E 13, F 9, G 12, H 18. Reihenfolge: **A, C, D, F, B, G, E, H**.

</details>

**3. Weg ablesen.** Bestimme in Netz Nr. 3 den kürzesten Weg von A nach H über die Vorgänger. Rechne die Summe über die Kanten nach. [Zum Ziel H](?mode=weg&bz=3&bg=H&_hide=1)

<details><summary>Lösung</summary>

Rückwärts: H ← G ← F ← D ← A. Der Weg ist **A–D–F–G–H** mit 7 + 3 + 6 + 6 = **22**.

</details>

**4. Kilometer.** Finde im Straßennetz den kürzesten Weg von A nach H. Vergleiche ihn mit dem Weg mit den wenigsten Straßen. [Zum Netz](?mode=navi&ng=km&nt=H&_hide=1)

<details><summary>Lösung</summary>

Kürzester Weg: **A–B–D–G–H** mit **29 km**. Die wenigsten Straßen hat A–D–G–H mit 3 Straßen, aber 32 km.

</details>

**5. Fahrzeit und Stau.** Welcher Weg nach H ist am schnellsten? Was ändert sich, wenn auf C–F Stau ist? [Ohne Stau](?mode=navi&ng=min&nt=H&_hide=1) · [Mit Stau](?mode=navi&ng=min&nt=H&nj=CF&_hide=1)

<details><summary>Lösung</summary>

Ohne Stau: **A–C–F–G–H** mit **28 min**. Mit Stau: **A–B–D–G–H** mit **32 min**. Der alte Weg bräuchte dann 55 Minuten.

</details>

**6. Transfer: ohne Bildschirm.** Orte P, Q, R, S, T mit Straßen: P–Q 4, P–R 2, R–Q 1, Q–S 5, R–S 8, S–T 3, Q–T 10. Bestimme alle Abstände ab P und den kürzesten Weg nach T.

<details><summary>Lösung</summary>

Reihenfolge P, R, Q, S, T. Abstände: P 0, R 2, Q 3, S 8, T 11. Weg: **P–R–Q–S–T**. Er ist kürzer als P–R–Q–T (13), obwohl er eine Kante mehr hat.

</details>

**7. Sumpf.** Schätze zuerst: Was kostet der Weg, den die Breitensuche findet, und was der von Dijkstra? [Breitensuche](?mode=gelaende&fo=sumpf&fa=breite&_hide=1) · [Dijkstra](?mode=gelaende&fo=sumpf&fa=dijkstra&_hide=1)

<details><summary>Lösung</summary>

Breitensuche: Kosten **26**, sie läuft mit 7 Schritten durch den Sumpf. Dijkstra: Kosten **11**, er macht einen Bogen mit 11 Schritten.

</details>

**Erhöhtes Niveau**

**8. Verbesserungen.** Führe Dijkstra in Netz Nr. 4 aus. Welche Einträge werden nach dem ersten Eintrag noch besser? Gib alten und neuen Wert an. [Zum Netz](?mode=tabelle&tz=4&_hide=1)

<details><summary>Lösung</summary>

Drei Einträge: **D von 12 auf 7** (über C), **F von 12 auf 9** (über D), **E von 19 auf 16** (über B).

</details>

**9. Zuschlag.** Bei C → B = −4 ist keine Kante mehr negativ, wenn du auf alle 4 addierst. Findet Dijkstra dann den richtigen Weg? Begründe. [Zur Frage](?mode=grenzen&kw=-4&kp=1&_hide=1)

<details><summary>Lösung</summary>

**Nein.** A–B–D wird 5 + 2 · 4 = 13, A–C–B–D wird 3 + 3 · 4 = 15. Dijkstra nimmt A–B–D (5), richtig wäre A–C–B–D (3). Der Zuschlag trifft den Weg mit mehr Kanten stärker.

</details>

**10. A* auf der Ebene.** Warum untersucht A* auf der freien Ebene viel weniger Felder als Dijkstra? Warum findet er trotzdem den besten Weg? [Dijkstra](?mode=gelaende&fo=ebene&fa=dijkstra&_hide=1) · [A*](?mode=gelaende&fo=ebene&fa=astern&_hide=1)

<details><summary>Lösung</summary>

A* bevorzugt Felder, die auch näher am Ziel liegen: **8** statt **36** Felder. Die Schätzung (Schritte bis zum Ziel) ist nie zu groß, weil jeder Schritt mindestens 1 kostet. Darum ist der Weg mit Kosten **7** wirklich der beste.

</details>

**11. Transfer: Negativer Pfeil.** Pfeile: S → U 2, S → V 6, V → U −5, U → T 1. Was berechnet Dijkstra ab S für T? Was ist richtig?

<details><summary>Lösung</summary>

Dijkstra macht U mit 2 fertig und T mit 3, bevor V an der Reihe ist. Er sagt **3**. Richtig wäre S–V–U–T mit 6 − 5 + 1 = **2**.

</details>

**12. Transfer: Aufwand.** Ein Netz hat n = 1024 Knoten und m = 3072 Kanten. Schätze den Aufwand beider Fassungen ab. Nutze n² und (n + m) · log₂ n.

<details><summary>Lösung</summary>

n² = 1024 · 1024 = **1 048 576**. (1024 + 3072) · 10 = **40 960**. Das sind Wachstumsgrößen, keine genauen Schrittzahlen. Hier ist die Fassung mit Heap etwa 25-mal sparsamer.

</details>

**13. Transfer: Spannbaum oder kürzester Weg?** Vier Häuser W, X, Y, Z mit Leitungen: W–X 2, X–Y 2, Y–Z 2, W–Z 5. Welche Kanten nimmt der minimale Spannbaum? Wie lang ist der kürzeste Weg von W nach Z?

<details><summary>Lösung</summary>

Spannbaum: **W–X, X–Y, Y–Z** mit zusammen 6. Kürzester Weg W–Z: die direkte Kante mit **5**, denn über X und Y sind es 6. Der Spannbaum liefert also nicht immer kürzeste Wege.

</details>

**14. Programmieren.** Schreibe eine Funktion, die aus der Liste der Vorgänger den Weg vom Start **vorwärts** ausgibt. Teste mit Netz Nr. 1 und den Zielen E und H. Zur Kontrolle: [Weg nach E](?mode=weg&bz=1&bg=E&_hide=1)

<details><summary>Lösung</summary>

Erst sammelst du den Weg rückwärts, dann liest du die Liste von hinten.

```
def weg_zu(ziel):
    rueck = [ziel]
    k = ziel
    while vorgaenger[k] != -1:
        k = vorgaenger[k]
        rueck.append(k)
    vor = []
    for i in range(len(rueck)):
        vor.append(rueck[len(rueck) - 1 - i])
    return vor

vorgaenger = [-1, 0, 0, 2, 1, 3, 3, 6]
print(weg_zu(4))
print(weg_zu(7))
```

Ausgabe: **[0, 1, 4]** und **[0, 2, 3, 6, 7]**, also A–B–E und A–C–D–G–H.

</details>

## Unplugged: Dijkstra mit Schnur und Karten

**Knoten mit Schnur:** Acht Kinder sind die Orte. Zwischen zwei Orten liegt eine Schnur mit einer Zahl. Jedes Kind hält ein Schild mit seinem Abstand (am Anfang „∞“). Die Klasse ruft das Kind mit der kleinsten offenen Zahl auf. Es setzt sich und ist fertig. Seine Nachbarn rechnen neu und wischen die alte Zahl nur dann weg, wenn die neue kleiner ist.

**Karten:** Schreibt jeden Ort auf eine Karte mit Abstand und Vorgänger. Die offenen Karten werden nach dem Abstand sortiert. Das ist die Prioritätsliste.

**Gelände:** Legt ein Raster mit Zetteln für Wiese und Sumpf. Läuft einmal mit den wenigsten Schritten und einmal mit den kleinsten Kosten.

## Grenzen des Modells

Echte Navigationssysteme rechnen mit Millionen Kreuzungen. Sie nutzen Abkürzungen wie A* und vorbereitete Daten. Fahrzeiten hängen von Verkehr, Ampeln und Wetter ab. Hier sind sie fest. Dijkstra findet kürzeste Wege von **einem** Start. Für negative Gewichte gibt es andere Verfahren.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 9 bis 13. „Navigation“ und „Gelände“ eignen sich zum Einstieg. „Tabelle“ und „Weg ablesen“ passen zur Erarbeitung. „Grenzen“ eignet sich zum Argumentieren und Begründen. **Verlauf:** Zuerst Alltagsfrage und wenigste Kanten gegen kleinste Summe (Aufgaben 4, 5). Dann die Tabelle (1, 2, 3, 6, 8). Danach Gelände und A* (7, 10) und zum Schluss Grenzen und Vergleiche (9, 11 bis 14).

**Differenzierung:** Lernende mit wenig Vorwissen legen Netze mit Schnur und arbeiten in „Navigation“. Schnelle Gruppen begründen die Endgültigkeit des kleinsten Abstands oder programmieren eine Fassung, die beim Ziel abbricht.

**Hinweise:** Lassen Sie vor jedem Tippen voraussagen. Trennen Sie klar „wenigste Kanten“ und „kleinste Summe“. Sagen Sie, dass die Begründung nicht negative Gewichte braucht. Die Tabelle der Denkfehler eignet sich für ein kurzes Gespräch.

**Merksatz:** Nimm immer den offenen Knoten mit dem kleinsten Abstand. Ohne negative Gewichte ist er fertig.
