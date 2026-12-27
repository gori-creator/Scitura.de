---
description: "Graphen verstehen: Knoten und Kanten, Adjazenzmatrix und Adjazenzliste, Breadth-First Search (BFS), Depth-First Search (DFS), minimaler Spannbaum, Euler- und Hamiltonwege, mit Aufgaben."
---

## Wer kennt wen?

In einer Klasse sind manche befreundet, andere nicht. Du malst für jede Person einen Punkt. Zwischen zwei Freunden ziehst du einen Strich. Jetzt siehst du auf einen Blick, wer viele Freunde hat und wer allein steht.

So ein Bild aus Punkten und Strichen ist ein **Graph**. Auch ein Netz aus Straßen, die Stationen einer U-Bahn, Webseiten mit Links oder Kabel zwischen Rechnern lassen sich so beschreiben. Der Graph merkt sich nur, **was mit was verbunden ist**. Farben, Entfernungen auf dem Papier und die Form der Linien lässt er weg.

[Freundschaften](?mode=modell&mk=freunde) · [Wer folgt wem?](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) · [Straßen](?mode=modell&mk=strassen&me=AB4+AF7+BC3+BF2+CD6+EF3)

## Die Fachwörter

- Ein **Knoten** ist ein Punkt: eine Person, eine Kreuzung, eine Webseite.
- Eine **Kante** ist eine Verbindung zwischen zwei Knoten.
- **Nachbarn** sind zwei Knoten, die durch eine Kante verbunden sind.
- Der **Grad** eines Knotens ist die Zahl der Kanten an ihm.
- Ein **Weg** führt über Kanten von Knoten zu Knoten. Seine **Länge** ist die Zahl der Kanten.
- Ein **Kreis** ist ein Weg, der wieder am Start endet und dabei keine Kante und keinen Knoten dazwischen doppelt benutzt.
- Ein Graph ist **zusammenhängend**, wenn du von jedem Knoten jeden anderen erreichen kannst.
- Ein **Baum** ist ein zusammenhängender Graph ohne Kreis. Er hat bei n Knoten genau **n − 1 Kanten**.

Im Beispiel „Freundschaft“ stehen diese Kanten: A–B, A–C, B–C, C–D und D–E. F hat keine.

| Knoten | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Grad | 2 | 2 | 3 | 2 | 1 | 0 |

A, B und C bilden einen Kreis. F hat den Grad 0. Deshalb ist der Graph **nicht zusammenhängend**: Zu F führt kein Weg.

### Die Summe der Grade

Zähle alle Grade zusammen: 2 + 2 + 3 + 2 + 1 + 0 = 10. Es gibt 5 Kanten. Das ist kein Zufall. Jede Kante hat **zwei Enden** und wird darum zweimal gezählt:

**Summe aller Grade = 2 · Zahl der Kanten**

Bei m Kanten ist die Summe also 2 · m. Daraus folgt: Es gibt immer eine **gerade** Anzahl von Knoten mit ungeradem Grad.

[F mit E verbinden](?mode=modell&mk=freunde&me=AB+AC+BC+CD+DE+EF) · [Alle Kanten weg](?mode=modell&mk=freunde&me=) · [Ein Baum aus 5 Kanten](?mode=modell&mk=freunde&me=AB+AC+BD+CE+CF)

## Gerichtet und gewichtet

Nicht jede Beziehung gilt in beide Richtungen. Wenn A der Person B **folgt**, muss B nicht zurückfolgen. Dann ist die Kante ein **Pfeil**. Ein solcher Graph heißt **gerichtet**, sonst **ungerichtet**.

Bei Pfeilen gibt es zwei Grade. Der **Ausgangsgrad** zählt die Pfeile, die vom Knoten weggehen. Der **Eingangsgrad** zählt die Pfeile, die ankommen. Im Beispiel „folgt“ sind es A → B, B → A, C → B, D → C, D → E und F → A. D hat den Ausgangsgrad 2 und den Eingangsgrad 0.

Manchmal trägt jede Kante eine Zahl, zum Beispiel die Länge in Kilometern oder die Kosten eines Kabels. Der Graph heißt dann **gewichtet**, die Zahl **Gewicht**.

Im Beispiel „Straßen“ ist A–F 7 km lang. Der Umweg A–B–F hat 4 + 2 = 6 km. Er nutzt zwei Kanten statt einer und ist trotzdem kürzer. **Wenigste Kanten** und **kürzeste Strecke** sind also nicht dasselbe.

[Pfeile: „folgt“](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) · [B folgt C zusätzlich](?mode=modell&mk=folgen&me=AB+BA+CB+BC+DC+DE+FA) · [Straßenkarte](?mode=modell&mk=strassen&me=AB4+AF7+BC3+BF2+CD6+EF3) · [Neue Straße, 2 km](?mode=modell&mk=strassen&mg=2&me=AB4+AF7+BC3+BF2+CD6+EF3)

## Matrix und Liste

Ein Computer kann keine Zeichnung lesen. Er braucht Zahlen. Dafür gibt es zwei übliche Speicherformen.

### Adjazenzmatrix

„Adjazent“ heißt benachbart. Die **Adjazenzmatrix** ist eine Tabelle mit einer Zeile und einer Spalte je Knoten. In Zeile X und Spalte Y steht eine **1**, wenn es die Kante gibt, sonst eine **0**. **Zeile = Start, Spalte = Ziel.** Bei gewichteten Graphen steht das Gewicht in der Zelle, ein Strich bedeutet keine Kante.

Als Programm ist das ein **Feld** von Feldern (auch **Reihung** oder **Array**). Der Graph „Nr. 1“ der Ansicht „Matrix und Liste“ sieht so aus:

| | A | B | C | D | E |
|---|---|---|---|---|---|
| A | 0 | 1 | 1 | 1 | 1 |
| B | 1 | 0 | 1 | 0 | 1 |
| C | 1 | 1 | 0 | 1 | 0 |
| D | 1 | 0 | 1 | 0 | 0 |
| E | 1 | 1 | 0 | 0 | 0 |

Ungerichtet ist die Matrix an der Diagonale **gespiegelt**. Gerichtet muss das nicht so sein.

### Adjazenzliste

Die **Adjazenzliste** merkt sich für jeden Knoten nur seine Nachbarn:

```
A: B, C, D, E
B: A, C, E
C: A, B, D
D: A, C
E: A, B
```

Ungerichtet steht jede Kante **zweimal** darin, einmal bei jedem Ende.

[Matrix ausfüllen](?mode=matrix&mr=matrix&mz=1) · [Fertig ausgefüllt](?mode=matrix&mr=matrix&mz=1&mf=AB+AC+AD+AE+BA+BC+BE+CA+CB+CD+DA+DC+EA+EB) · [Mit Pfeilen](?mode=matrix&md=1&mz=1) · [Graph aus der Matrix zeichnen](?mode=matrix&mr=graph&mz=2) · [Noch ein Graph](?mode=matrix&mr=graph&mz=3)

### Speicherbedarf

Die Matrix hat für **jedes Paar** ein Feld, also n · n Felder. Die Liste braucht nur die echten Nachbarn, ungerichtet 2 · m Einträge.

| Knoten n | Kanten m | Matrix (n · n) | Liste (2 · m) |
|---|---|---|---|
| 5 | 7 | 25 | 14 |
| 1000 | 3000 | 1 000 000 | 6000 |

Echte Netze haben meist viele Knoten, aber pro Knoten nur wenige Nachbarn. Dann ist die Liste viel sparsamer. Die Matrix lohnt sich, wenn fast alle Paare verbunden sind. Sie beantwortet außerdem sofort, ob es die Kante X–Y gibt: Ein Blick in eine Zelle genügt. In der Liste muss man die Nachbarn von X durchsehen.

```
M = [[0, 1, 1, 1, 1], [1, 0, 1, 0, 1], [1, 1, 0, 1, 0], [1, 0, 1, 0, 0], [1, 1, 0, 0, 0]]
s = 0
for i in range(5):
    for j in range(i):
        s = s + M[i][j]
print(s)
```

Ausgabe: **7**. Das Programm addiert nur die Zellen unter der Diagonale. Dort steht jede Kante genau einmal. Die Knoten haben die Nummern 0 bis 4: A = 0, B = 1 und so weiter.

## Das Netz für die Suche

Die nächsten Abschnitte benutzen ein Netz mit 8 Knoten und 13 Kanten: A–B, A–C, A–D, B–D, B–E, C–D, C–F, D–E, D–F, D–G, E–G, F–G, G–H.

```
nachbarn = [[1, 2, 3], [0, 3, 4], [0, 3, 5], [0, 1, 2, 4, 5, 6], [1, 3, 6], [2, 3, 6], [3, 4, 5, 7], [6]]
grade = []
summe = 0
for liste in nachbarn:
    grade.append(len(liste))
    summe = summe + len(liste)
print(grade)
print(summe)
print(summe // 2)
```

Ausgabe: **[3, 3, 3, 6, 3, 3, 4, 1]**, dann **26** und **13**. Die Zahl 26 ist die Summe der Grade, 13 ist die Zahl der Kanten.

Eine **Suche** besucht alle Knoten, die man vom Start aus erreichen kann. Jeder Knoten wird genau einmal **entdeckt**. Kommen mehrere Nachbarn infrage, geht es hier **alphabetisch**. So ist jede Lösung eindeutig.

## Breadth-First Search (BFS)

Die **Breadth-First Search** (**BFS**), auf Deutsch Breitensuche, arbeitet mit einer **Schlange**: Wer zuerst hineinkommt, kommt zuerst heraus. Mehr dazu in [Stapel und Schlange](../stapel-schlange/).

1. Stelle den Start in die Schlange.
2. Sieh den **vordersten** Knoten an. Hat er einen noch unentdeckten Nachbarn, entdecke ihn und stelle ihn **hinten** an.
3. Sonst entferne den vordersten Knoten.
4. Wiederhole, bis die Schlange leer ist.

Ab A kommen erst B, C und D, also alle mit Abstand 1. Dann folgen E, F und G mit Abstand 2. Zuletzt kommt H mit Abstand 3. Die Reihenfolge ist **A, B, C, D, E, F, G, H**.

**Warum findet die BFS Wege mit den wenigsten Kanten?** In der Schlange stehen die Knoten nach dem Abstand geordnet. Erst wenn alle mit Abstand 1 bearbeitet sind, kommen die mit Abstand 2 an die Reihe. Ein Knoten mit Abstand k kann darum nicht übersehen und erst später über einen längeren Weg entdeckt werden. Merkt man sich, von wo jeder Knoten entdeckt wurde, erhält man den Weg: **A–D–G–H** mit 3 Kanten.

[Start](?mode=suche&sa=breite&sg=netz) · [Nachbarn von A entdeckt](?mode=suche&sa=breite&sg=netz&ss=3) · [H wird entdeckt](?mode=suche&sa=breite&sg=netz&ss=13) · [Fertig](?mode=suche&sa=breite&sg=netz&ss=15) · [Ab H starten](?mode=suche&sa=breite&sg=netz&sv=H) · [Zwei getrennte Teile](?mode=suche&sa=breite&sg=teile&ss=9)

Im letzten Beispiel zerfällt der Graph in zwei Teile. Von A aus erreichst du nur A, B, C, D und E. F, G und H bleiben unentdeckt. So prüft man mit einer Suche, ob ein Graph zusammenhängt.

## Depth-First Search (DFS)

Die **Depth-First Search** (**DFS**), auf Deutsch Tiefensuche, arbeitet mit einem **Stapel**: Was zuletzt hineinkommt, kommt zuerst heraus.

1. Lege den Start auf den Stapel.
2. Sieh den **obersten** Knoten an. Hat er einen noch unentdeckten Nachbarn, entdecke ihn und lege ihn **oben** drauf.
3. Sonst entferne den obersten Knoten. Du gehst damit **einen Schritt zurück**.
4. Wiederhole, bis der Stapel leer ist.

Der oberste Knoten bleibt also liegen, bis er keinen freien Nachbarn mehr hat. Deshalb zeigt der Stapel immer den **Weg vom Start zum aktuellen Knoten**. Geht es nicht weiter, kehrt die Suche um. Dieses Umkehren heißt **Backtracking**.

Ab A geht die Suche A, B, D, C, F, G, E. E ist eine **Sackgasse**: Alle Nachbarn sind schon entdeckt. Die Suche geht zurück zu G und entdeckt H. Die Reihenfolge ist **A, B, D, C, F, G, E, H**.

[In der Sackgasse E](?mode=suche&sa=tiefe&sg=netz&ss=6) · [E entfernt](?mode=suche&sa=tiefe&sg=netz&ss=7) · [Weg zu H](?mode=suche&sa=tiefe&sg=netz&ss=8) · [DFS fertig](?mode=suche&sa=tiefe&sg=netz&ss=15)

### Vergleich im Netz

| | BFS | DFS |
|---|---|---|
| Speicher | Schlange | Stapel |
| Reihenfolge ab A | A B C D E F G H | A B D C F G E H |
| Weg nach H | 3 Kanten: A–D–G–H | 6 Kanten: A–B–D–C–F–G–H |

Die DFS geht immer weiter, solange es geht. Sie prüft nicht, ob ein kürzerer Weg existiert. Manchmal findet sie trotzdem einen kurzen Weg, aber **eine Garantie gibt es nicht**. Wer den Weg mit den wenigsten Kanten braucht, nimmt die BFS.

Ein **Labyrinth** zeigt die Stärke der DFS. Sie läuft in einen Gang hinein und kehrt um, wenn er endet, so wie du mit einem Faden in der Hand.

[Labyrinth, DFS](?mode=suche&sa=tiefe&sg=labyrinth) · [Erste Sackgasse](?mode=suche&sa=tiefe&sg=labyrinth&ss=4) · [Labyrinth, BFS](?mode=suche&sa=breite&sg=labyrinth)

### Die zwei Zeilen

Beide Suchen laufen mit **demselben Programm**. Nur zwei Zeilen unterscheiden sich:

| | BFS | DFS |
|---|---|---|
| Knoten ansehen | `k = offen[0]` | `k = offen[-1]` |
| Knoten entfernen | `offen.pop(0)` | `offen.pop()` |

`offen[0]` ist das vorderste Element, `offen[-1]` das letzte. `pop(0)` entfernt vorn, `pop()` hinten.

So sieht die BFS aus. Die Liste `nachbarn` enthält zu jedem Knoten die Nummern seiner Nachbarn (A = 0, …, H = 7). `kanten` merkt sich den Abstand zum Start.

```
nachbarn = [[1, 2, 3], [0, 3, 4], [0, 3, 5], [0, 1, 2, 4, 5, 6], [1, 3, 6], [2, 3, 6], [3, 4, 5, 7], [6]]
start = 0
gefunden = [True, False, False, False, False, False, False, False]
kanten = [0, 0, 0, 0, 0, 0, 0, 0]
def naechster(k):
    for x in nachbarn[k]:
        if not gefunden[x]:
            return x
    return -1

reihe = [start]
offen = [start]
while len(offen) > 0:
    k = offen[0]
    neu = naechster(k)
    if neu == -1:
        offen.pop(0)
    else:
        gefunden[neu] = True
        offen.append(neu)
        reihe.append(neu)
        kanten[neu] = kanten[k] + 1
print(reihe)
print(kanten[7])
```

Ausgabe: **[0, 1, 2, 3, 4, 5, 6, 7]** und **3**. Ersetze die beiden Zeilen durch `k = offen[-1]` und `offen.pop()`. Dann lautet die Ausgabe **[0, 1, 3, 2, 5, 6, 4, 7]** und **6**.

Bei der DFS entsteht derselbe Ablauf oft auch durch eine Funktion, die sich selbst aufruft. Dann übernimmt der Aufrufstapel die Arbeit des Stapels. Mehr dazu in [Rekursion](../../algorithmen-programmierung/rekursion/).

### Wie lange dauert die Suche?

Mit der **Adjazenzliste** wird jeder Knoten einmal entfernt und jede Kante an beiden Enden angesehen. Der Aufwand ist **O(n + m)**. Mit der **Matrix** muss man zu jedem Knoten die ganze Zeile durchsehen: **O(n²)**.

Die **O-Notation** ist eine **obere Schranke für das Wachstum**, keine genaue Schrittzahl. Das kurze Programm oben beginnt bei `naechster` jedes Mal wieder am Anfang der Nachbarliste. Für die Schranke O(n + m) merkt man sich zu jedem Knoten, wie weit man schon gesehen hat. Außerdem muss das Entfernen vorn wenig kosten. Mehr zur O-Notation in [Laufzeit und O-Notation](../laufzeit/).

## Minimaler Spannbaum

Acht Orte sollen ans Stromnetz. Jede mögliche Leitung hat Kosten. Gesucht sind Leitungen, die **alle Orte verbinden** und zusammen **möglichst billig** sind. Ein Kreis lohnt sich nie, denn eine seiner Leitungen wäre überflüssig. Die Lösung ist also ein Baum. Er heißt **minimaler Spannbaum** und hat **n − 1 Kanten**, bei 8 Orten 7.

Zwei bekannte Verfahren finden ihn:

- **Kruskal:** Gehe die Kanten von billig nach teuer durch. Nimm jede, die **keinen Kreis** mit den gewählten schließt. Höre nach n − 1 Kanten auf.
- **Prim:** Lass einen Baum wachsen. Starte bei A. Nimm immer die billigste Kante, die vom Baum zu einem **neuen** Knoten führt.

Beide sind **Greedy-Verfahren** („gierig“): Sie nehmen immer das, was im Moment am besten ist. Beim Spannbaum führt das zum besten Ergebnis. Bei vielen anderen Aufgaben führt Greedy nicht zum besten Ergebnis.

Sind alle Gewichte **verschieden**, gibt es genau einen minimalen Spannbaum. Dann finden Kruskal und Prim **dieselben Kanten**, nur in anderer Reihenfolge.

Im „Netz Nr. 1“ ergibt sich:

| Verfahren | Reihenfolge der gewählten Kanten (Gewicht) |
|---|---|
| Kruskal | F–G (2), B–D (3), D–G (4), G–H (5), D–E (6), C–D (8), A–C (14) |
| Prim | A–C (14), C–D (8), B–D (3), D–G (4), F–G (2), G–H (5), D–E (6) |

Die Summe ist in beiden Fällen **42**. Alle 13 Kanten zusammen kosten 122. Kruskal überspringt B–E (7), weil B und E schon über D verbunden sind. Die billigsten Kanten allein genügen also nicht: Es darf kein Kreis entstehen.

[Kruskal starten](?mode=spannbaum&pa=kruskal&pz=1) · [Kruskal nach 5 Kanten](?mode=spannbaum&pa=kruskal&pz=1&ps=5) · [Kruskal fertig](?mode=spannbaum&pa=kruskal&pz=1&ps=7) · [Prim starten](?mode=spannbaum&pa=prim&pz=1) · [Prim nach 3 Kanten](?mode=spannbaum&pa=prim&pz=1&ps=3) · [Prim fertig](?mode=spannbaum&pa=prim&pz=1&ps=7) · [Netz Nr. 4](?mode=spannbaum&pz=4)

## Eulerweg und Hamiltonweg

Kann man alle Brücken einer Stadt bei **einem** Spaziergang genau einmal überqueren? Diese Frage zu den **sieben Brücken** von Königsberg hat Leonhard Euler im 18. Jahrhundert beantwortet. Er zeichnete Landstücke als Knoten und Brücken als Kanten.

- Ein **Eulerweg** benutzt jede **Kante** genau einmal. Endet er am Start, heißt er **Eulerkreis**.
- Ein **Hamiltonweg** besucht jeden **Knoten** genau einmal. Endet er am Start, heißt er **Hamiltonkreis**. Kanten dürfen übrig bleiben.

### Die Gradregel

Läufst du durch einen Knoten, brauchst du eine Kante hinein und eine hinaus. Nur am Start und am Ende darf der Grad ungerade sein. Darum gilt:

**Einen Eulerweg gibt es genau dann, wenn der Graph zusammenhängt und höchstens 2 Knoten einen ungeraden Grad haben.**

| Ungerade Grade | Ergebnis |
|---|---|
| 0 | Eulerkreis, du kannst überall starten |
| 2 | Eulerweg, Start und Ende sind diese beiden Knoten |
| mehr als 2 | kein Eulerweg |

(Knoten ohne jede Kante zählen nicht mit; nur die Kanten müssen zusammenhängen.) Die Regel fragt nur nach Kanten.

| Figur | Grade | Eulerweg | Hamiltonweg |
|---|---|---|---|
| Haus vom Nikolaus | 3, 3, 4, 4, 2 | ja, von A nach B | ja |
| sieben Brücken | 5, 3, 3, 3 | **nein** | ja |
| Windrad | 6, 2, 2, 2, 2, 2, 2 | ja, Eulerkreis | **nein** |

Beim **Haus vom Nikolaus** fängst du an einer der beiden unteren Ecken an und endest an der anderen. Von A aus gibt es 44 verschiedene Lösungen. Bei den **Brücken** haben alle vier Knoten einen ungeraden Grad. Darum ist der Spaziergang unmöglich. Die Doppelbrücken zählen dabei als zwei Kanten. Beim **Windrad** treffen sich drei Dreiecke nur in A. Ein Hamiltonweg müsste dafür zweimal durch A, das ist nicht erlaubt.

[Haus](?mode=wege&wa=euler&wg=haus) · [Eine Lösung](?mode=wege&wa=euler&wg=haus&wp=ABCADCEDB) · [Sackgasse](?mode=wege&wa=euler&wg=haus&wp=ABDACB) · [Sieben Brücken](?mode=wege&wa=euler&wg=bruecken) · [Brücken: „geht nicht“](?mode=wege&wa=euler&wg=bruecken&wp=x) · [Hamiltonweg über die Brücken](?mode=wege&wa=hamilton&wg=bruecken&wp=ABDC) · [Windrad: Eulerkreis](?mode=wege&wa=euler&wg=windrad&wp=ABCADEAFGA) · [Windrad: kein Hamiltonweg](?mode=wege&wa=hamilton&wg=windrad&wp=x)

Die beiden Fragen klingen ähnlich, sind aber sehr verschieden. Für Eulerwege genügt ein Blick auf die Grade. Für Hamiltonwege ist kein schnelles Verfahren bekannt, das immer funktioniert. Man muss oft viele Möglichkeiten durchprobieren.

## Ausblick: kürzeste Wege mit Gewichten

Die BFS zählt Kanten. Haben die Kanten Gewichte, etwa Kilometer, braucht man ein anderes Verfahren, zum Beispiel den [**Algorithmus von Dijkstra**](../dijkstra/). Er wählt immer den Knoten mit der bisher kürzesten Strecke. Er setzt voraus, dass kein Gewicht negativ ist.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sechs Themen.

- **Modellieren:** Wähle die „Situation“. Tippe zwei Knoten an, um eine Kante zu ziehen oder zu löschen. Matrix und Liste ändern sich mit. Bei Straßen stellst du die „Länge der nächsten Straße“ ein. [Ausprobieren](?mode=modell&mk=strassen&mg=9&me=AB4+AF7+BC3+BF2+CD6+EF3)
- **Matrix und Liste:** Fülle die Matrix zum Graphen aus oder zeichne den Graphen zur Matrix. „Neuer Graph“ gibt ein anderes Beispiel. [Ausprobieren](?mode=matrix&mz=7)
- **Durchsuchen:** Wähle Verfahren, Graph und Start. Tippe den Knoten an, der als Nächstes entdeckt wird, oder den Knopf für einen fertigen Knoten. „Abspielen“ zeigt den ganzen Ablauf. [Ausprobieren](?mode=suche&sa=tiefe&sg=netz&sv=E)
- **Spannbaum:** Wähle Kruskal oder Prim. Tippe die Zahl an der Kante an, die das Verfahren als Nächstes nimmt. [Ausprobieren](?mode=spannbaum&pa=kruskal&pz=5)
- **Euler und Hamilton:** Tippe die Knoten der Reihe nach an, oder „geht nicht“. [Ausprobieren](?mode=wege&wa=hamilton&wg=haus)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort antippen oder eintragen, dann „Prüfen“. [Ausprobieren](?mode=ueben&qn=1)

„Zurück“ nimmt einen Schritt zurück (nicht in „Modellieren“ und „Üben“). „Von vorn“ setzt die Ansicht zurück (nicht in „Üben“).

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Die Zeichnung ist der Graph.“ | Wichtig ist nur, was verbunden ist. Matrix und Liste beschreiben denselben Graphen. | [Aus der Matrix](?mode=matrix&mr=graph&mz=2) |
| „Jede Beziehung gilt in beide Richtungen.“ | Ein Pfeil gibt nur einen Eintrag, eine Freundschaft zwei. | [„folgt“](?mode=modell&mk=folgen&me=AB+BA+CB+DC+DE+FA) |
| „Die DFS findet auch den Weg mit den wenigsten Kanten.“ | Das garantiert sie nicht. Nach H sind es 6 statt 3 Kanten. | [DFS](?mode=suche&sa=tiefe&sg=netz&ss=15) |
| „Für den Spannbaum nimmt man einfach die billigsten Kanten.“ | Kanten, die einen Kreis schließen, werden übersprungen. | [Kruskal](?mode=spannbaum&pa=kruskal&pz=1&ps=5) |
| „Prim und Kruskal liefern verschiedene Netze.“ | Bei verschiedenen Gewichten derselbe Baum, andere Reihenfolge. | [Prim](?mode=spannbaum&pa=prim&pz=1&ps=7) |
| „Wenn ich keinen Weg finde, gibt es bestimmt doch einen.“ | Vier ungerade Grade beweisen, dass es nicht geht. | [Brücken](?mode=wege&wa=euler&wg=bruecken&wp=x) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** BFS ab A im Netz, Nachbarn alphabetisch. In welcher Reihenfolge werden die Knoten entdeckt? Wie viele Kanten hat der gefundene Weg nach H? [Zum Netz](?mode=suche&sa=breite&sg=netz&_hide=1)

<details><summary>Lösung</summary>

Reihenfolge **A, B, C, D, E, F, G, H**. Der Weg A–D–G–H hat **3 Kanten**.

</details>

**2. Grade.** Bestimme beim Haus vom Nikolaus alle Grade. Prüfe die Regel mit der Summe. Gibt es einen Eulerweg? Wo startet er? [Zum Haus](?mode=wege&wa=euler&wg=haus&_hide=1)

<details><summary>Lösung</summary>

Die unteren Ecken A und B haben den Grad **3**, die oberen C und D den Grad **4**, die Spitze E den Grad **2**. Summe 16 = 2 · 8 Kanten. Zwei Grade sind ungerade: Es gibt einen Eulerweg. Er startet an **A oder B** und endet an der anderen Ecke.

</details>

**3. Matrix.** Fülle die Adjazenzmatrix zum gezeigten Graphen aus. Wie viele Einsen stehen darin? [Zur Matrix](?mode=matrix&mr=matrix&mz=1&_hide=1)

<details><summary>Lösung</summary>

Zeilen A bis E: **01111, 10101, 11010, 10100, 11000**. Es sind **14 Einsen**, denn es gibt 7 Kanten.

</details>

**4. Pfeile.** Der Graph ist gerichtet. Gib zu jedem Knoten den Ausgangs- und den Eingangsgrad an. Welchen Knoten erreicht kein Pfeil? [Zum Graphen](?mode=matrix&md=1&mz=1&_hide=1)

<details><summary>Lösung</summary>

Die Pfeile: A → B, A → E, B → E, C → A, C → B, D → C, E → B, E → C.

Ausgang: A 2, B 1, C 2, D 1, E 2. Eingang: A 1, B 3, C 2, D 0, E 2. **D** erreicht kein Pfeil. Beide Summen sind 8, die Zahl der Pfeile.

</details>

**5. Aus der Matrix.** Zeichne zur Matrix den Graphen. Hängt er zusammen? [Zur Matrix](?mode=matrix&mr=graph&mz=2&_hide=1)

<details><summary>Lösung</summary>

Kanten: **A–B, A–D, A–E, B–E, C–D, C–E, D–E**. Das sind 7 Kanten. Der Graph hängt **zusammen**. Deine Zeichnung darf anders aussehen.

</details>

**6. Transfer: Händeschütteln.** Fünf Personen begrüßen sich, jede gibt jeder genau einmal die Hand. Wie viele Handschläge sind es? Können bei 7 Personen alle genau 3 Personen die Hand geben? [Zum Probieren](?mode=modell&mk=freunde&me=&_hide=1)

<details><summary>Lösung</summary>

Jede Person hat den Grad 4. Die Summe ist 5 · 4 = 20, also **10 Handschläge**. Bei 7 Personen mit Grad 3 wäre die Summe 21. Sie ist ungerade, aber die Summe der Grade ist immer gerade. **Das geht nicht.**

</details>

**7. Brücken.** Warum kann man die sieben Brücken nicht alle genau einmal überqueren? Könnte man jedes Landstück genau einmal besuchen? [Zu den Brücken](?mode=wege&wa=euler&wg=bruecken&_hide=1)

<details><summary>Lösung</summary>

Die Grade sind **5, 3, 3, 3**, also vier ungerade. Erlaubt sind höchstens zwei. Ein Hamiltonweg existiert dagegen, zum Beispiel **A, B, D, C**.

</details>

**Erhöhtes Niveau**

**8. DFS.** Führe im Netz die DFS ab A aus. Gib die Reihenfolge an, den Stapel beim Entdecken von E und den Weg nach H. Wann geht die Suche zum ersten Mal zurück? [Zum Netz](?mode=suche&sa=tiefe&sg=netz&_hide=1)

<details><summary>Lösung</summary>

Reihenfolge **A, B, D, C, F, G, E, H**. Stapel bei E: **A, B, D, C, F, G, E**. Zuerst zurück geht es **von E**, denn E hat keine freien Nachbarn. Der Weg nach H ist A–B–D–C–F–G–H mit **6 Kanten**.

</details>

**9. Labyrinth.** Suche ab A mit der DFS. In welcher Reihenfolge werden die Knoten entdeckt? Wie lang ist der Weg zu E? Vergleiche mit der BFS. [Zum Labyrinth](?mode=suche&sa=tiefe&sg=labyrinth&_hide=1)

<details><summary>Lösung</summary>

Reihenfolge **A, B, C, D, G, H, F, E**. Der DFS-Weg nach E ist A–B–F–E mit **3 Kanten**. Die BFS nimmt direkt **A–E** mit 1 Kante.

</details>

**10. Kruskal.** Finde im Netz Nr. 2 den minimalen Spannbaum mit Kruskal. Nenne die Summe und die erste übersprungene Kante. [Zum Netz](?mode=spannbaum&pa=kruskal&pz=2&_hide=1)

<details><summary>Lösung</summary>

Gewählt: **F–G (2), A–D (6), C–D (7), E–G (8), A–B (9), D–G (10), G–H (16)**, Summe **58**. Zuerst übersprungen wird **D–E (11)**, denn D und E sind schon über G verbunden.

</details>

**11. Prim.** Bestimme im Netz Nr. 3 die Reihenfolge der Kanten nach Prim ab A. Warum kommt F–G (11) vor E–G (6)? [Zum Netz](?mode=spannbaum&pa=prim&pz=3&_hide=1)

<details><summary>Lösung</summary>

**A–C (3), C–F (9), D–F (2), F–G (11), E–G (6), B–E (4), G–H (14)**, Summe **49**. E–G ist erst möglich, wenn G oder E zum Baum gehört. Als F–G gewählt wird, gehört weder E noch G dazu. Kruskal nimmt E–G früher, erhält aber denselben Baum.

</details>

**12. Transfer: Speicher.** Ein Netzwerk hat 10 000 Personen. Jede hat 100 Freunde. Wie viele Felder hat die Matrix, wie viele Einträge die Liste? Welche Form wählst du?

<details><summary>Lösung</summary>

Matrix: 10 000 · 10 000 = **100 000 000** Felder. Kanten: 10 000 · 100 : 2 = 500 000. Liste: 2 · 500 000 = **1 000 000** Einträge. Die **Liste** ist hundertmal kleiner.

</details>

**13. Transfer: ohne Zeichnung.** Fünf Orte P, Q, R, S, T mit möglichen Kabeln und Kosten: P–Q 4, P–R 2, Q–R 1, Q–S 7, R–S 8, R–T 9, S–T 3. Bestimme einen minimalen Spannbaum.

<details><summary>Lösung</summary>

Kruskal: Q–R (1), P–R (2), S–T (3), P–Q (4) wird übersprungen (Kreis), Q–S (7). Vier Kanten sind n − 1. Summe **13**. Alle Gewichte sind verschieden, darum gibt es nur diesen Baum.

</details>

**14. Programmieren.** Schreibe eine Funktion, die aus einer Matrix zählt, wie viele Knoten einen ungeraden Grad haben. Entscheide für das Haus und die Brücken, ob es einen Eulerweg gibt. Beide Graphen hängen zusammen. Zum Vergleich: [Haus](?mode=wege&wa=euler&wg=haus&_hide=1) und [Brücken](?mode=wege&wa=euler&wg=bruecken&_hide=1)

<details><summary>Lösung</summary>

Bei den Brücken steht in der Zelle die **Zahl der Brücken** zwischen zwei Landstücken. Darum wird die Zeile addiert, nicht gezählt.

```
def ungerade(M):
    u = 0
    for zeile in M:
        g = 0
        for wert in zeile:
            g = g + wert
        if g % 2 == 1:
            u = u + 1
    return u

haus = [[0, 1, 1, 1, 0], [1, 0, 1, 1, 0], [1, 1, 0, 1, 1], [1, 1, 1, 0, 1], [0, 0, 1, 1, 0]]
bruecken = [[0, 2, 2, 1], [2, 0, 0, 1], [2, 0, 0, 1], [1, 1, 1, 0]]
for M in [haus, bruecken]:
    u = ungerade(M)
    if u <= 2:
        print(u, "Eulerweg")
    else:
        print(u, "kein Eulerweg")
```

Ausgabe: **2 Eulerweg** und **4 kein Eulerweg**.

</details>

## Unplugged: Wollfaden im Klassenzimmer

**Netz spannen:** Acht Kinder sind die Knoten A bis H. Wollfäden sind die Kanten. Jedes Kind nennt seinen Grad. Vergleicht die Summe mit der Zahl der Fäden.

**BFS:** Das Kind A gibt eine Karte an alle Nachbarn. Danach geben die Nachbarn weiter, Runde für Runde. Die Runde zeigt den Abstand.

**DFS:** Ein Kind läuft an den Fäden entlang und rollt eine zweite Schnur ab. In einer Sackgasse rollt es zurück.

**Spannbaum:** Auf Karten stehen Kosten. Legt die billigsten Karten hin, bis alle Orte verbunden sind. Nehmt eine Karte wieder weg, wenn sie einen Kreis schließt.

## Grenzen des Modells

Die Graphen sind klein. Echte soziale Netze oder Straßennetze haben Millionen Knoten. Dafür wäre die Matrix viel zu groß. Die Lage der Knoten in der Zeichnung bedeutet nichts. Kürzeste Wege mit Gewichten kommen hier nicht vor. Die alphabetische Reihenfolge ist eine Vereinbarung, damit Lösungen eindeutig sind. Mit anderer Reihenfolge findet die Suche andere, ebenfalls richtige Reihenfolgen.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 8 bis 13. In Klasse 8 genügen „Modellieren“ und „Euler und Hamilton“. „Modellieren“ und „Matrix und Liste“ eignen sich zum Einstieg. „Durchsuchen“ und „Spannbaum“ zur Erarbeitung, „Euler und Hamilton“ zum Argumentieren. **Verlauf:** Zuerst Alltagsbeispiele (Aufgabe 6). Dann Fachwörter und Speicherformen (2 bis 5, 12). Danach die Suchen (1, 8, 9), Spannbäume (10, 11, 13) und zum Schluss Eulerwege (7, 14).

**Differenzierung:** Lernende mit wenig Vorwissen spannen Netze mit Wolle und nutzen die Ansicht „Modellieren“. Schnelle Gruppen begründen, warum in einem Baum n − 1 Kanten liegen, oder programmieren die Prüfung, ob ein Graph zusammenhängt.

**Hinweise:** Lassen Sie vor jedem Tippen voraussagen. Die Tabelle der Denkfehler eignet sich für ein kurzes Gespräch. Trennen Sie „wenigste Kanten“ (BFS) und „kürzeste Strecke“ (Gewichte). Sagen Sie klar, dass die Gradregel für Eulerwege auch den Zusammenhang verlangt.

**Merksatz:** Schlange sucht in die Breite, Stapel in die Tiefe. Ein Eulerweg braucht höchstens zwei ungerade Grade.
