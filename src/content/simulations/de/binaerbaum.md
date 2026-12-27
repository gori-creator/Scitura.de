---
description: "Binäre Suchbäume verstehen: suchen, einfügen, löschen, Preorder, Inorder, Postorder, Höhe und Vergleich mit sortiertem Feld und Liste, mit Aufgaben."
---

## Höher oder tiefer?

Ein Freund denkt sich eine Zahl zwischen 1 und 100. Du fragst: „Ist es 50?“ Er sagt „höher“ oder „tiefer“. Mit jeder Antwort fällt ein großer Teil der Zahlen weg. Du musst nicht alle nacheinander raten.

Ein **binärer Suchbaum** speichert Werte so, dass genau dieses Fragen möglich ist. Jeder Wert steht an einer Gabelung. Links davon geht es zu kleineren Werten, rechts zu größeren. So findest du etwas, ohne alles anzusehen.

## Die Fachwörter

Ein Baum besteht aus **Knoten**. Jeder Knoten trägt einen Wert. Linien verbinden die Knoten.

```
            50
          /    \
        30      70
       /  \    /  \
     20    40 60   80
          /
        35
```

- Die **Wurzel** ist der oberste Knoten. Hier ist es die 50.
- Ein **Kind** ist ein Knoten direkt darunter. Die 30 ist das linke Kind der 50, die 70 das rechte.
- Der Knoten darüber heißt **Elternknoten**. Jeder Knoten außer der Wurzel hat genau einen.
- Ein **Blatt** ist ein Knoten ohne Kinder. Blätter sind hier 20, 35, 60 und 80.
- Ein **Teilbaum** ist ein Knoten zusammen mit allem, was darunter hängt. Der linke Teilbaum der 50 enthält 30, 20, 40 und 35.
- Eine **Ebene** ist eine Zeile im Bild. Die Wurzel steht auf Ebene 1.
- Die **Höhe** ist die Zahl der Ebenen. Dieser Baum hat die Höhe 4.

Ein einzelner Knoten hat die Höhe 1. Der leere Baum hat die Höhe 0. Manche Bücher zählen stattdessen die **Kanten** (Verbindungslinien) auf dem längsten Weg. Dann ist die Höhe immer 1 kleiner. Dieser Baum hätte dort die Höhe 3. Die Simulation zählt die Ebenen.

**Binär** heißt: Jeder Knoten hat höchstens zwei Kinder, ein linkes und ein rechtes.

[Baum wachsen lassen](?mode=einfuegen&en=1) · [Ganzer Baum](?mode=einfuegen&en=8)

## Die Suchbaum-Eigenschaft

Ein binärer Baum wird erst durch eine Regel zum **Suchbaum**:

- Im **ganzen linken Teilbaum** eines Knotens stehen nur **kleinere** Werte.
- Im **ganzen rechten Teilbaum** stehen nur **größere** Werte.

Das gilt an **jedem** Knoten. Es genügt nicht, nur die beiden Kinder zu prüfen. Sieh dir diesen Baum an:

```
          50
        /    \
      30      70
     /  \
   20    60
```

Jedes Kind passt zu seinem Elternknoten: 20 ist kleiner als 30, 60 ist größer als 30. Trotzdem ist es **kein** Suchbaum. Die 60 steht im linken Teilbaum der 50 und ist größer als 50. Wer 60 sucht, geht von der 50 nach rechts und findet sie nie.

Werte kommen in diesem Suchbaum höchstens **einmal** vor. Ein doppelter Wert wird nicht eingefügt.

## Suchen

Du beginnst an der Wurzel. An jedem Knoten fällt genau eine Entscheidung:

1. Ist der gesuchte Wert gleich? Dann **gefunden**.
2. Ist er kleiner? Dann gehst du **links**.
3. Ist er größer? Dann gehst du **rechts**.
4. Gibt es dort keinen Knoten? Dann ist der Wert **nicht da**.

### Suche nach 35

| Schritt | angesehener Knoten | Vergleich | Entscheidung | noch mögliche Knoten |
|---|---|---|---|---|
| Start | – | – | – | 8 |
| 1 | 50 | 35 < 50 | links | 4 |
| 2 | 30 | 35 > 30 | rechts | 2 |
| 3 | 40 | 35 < 40 | links | 1 |
| 4 | 35 | 35 == 35 | gefunden | 1 |

Vier Knoten reichen. **Linear Search** vergleicht die Liste 50, 30, 70, 20, 40, 60, 80, 35 von vorn bis hinten. Dort steht die 35 ganz hinten. Es wären 8 Vergleiche. Mehr dazu in [Lineare und binäre Suche](../lineare-binaere-suche/).

### Ein Wert, der fehlt

Suche 65. Du siehst 50, 70 und 60 an. Von der 60 müsstest du nach rechts, aber dort ist nichts. Also ist 65 nicht im Baum. Du hast nur **3 Knoten** angesehen. Linear Search müsste alle 8 Werte prüfen.

Wäre 65 im Baum, dann genau an diesem leeren Platz. Darum genügt das leere Ende als Beweis.

[35 selbst suchen](?mode=suchen&sx=35) · [Weg zur 35 fertig](?mode=suchen&sx=35&ss=4) · [65 suchen](?mode=suchen&sx=65) · [20 suchen](?mode=suchen&sx=20) · [Eine andere Zahlenreihe](?mode=suchen&bv=45+20+70+10+30+60+80+25+35&sx=25)

### Das Programm dazu

So steht das Programm in der Simulation. `k` ist ein Knoten. `k.wert` ist sein Wert, `k.links` und `k.rechts` sind seine Kinder. `None` heißt: kein Knoten.

```
def suche(k, x):
    while k != None:
        if x == k.wert:
            return True
        if x < k.wert:
            k = k.links
        else:
            k = k.rechts
    return False
```

Zum Selberausführen speicherst du den Baum in drei Listen. `W` enthält die Werte. `L` und `R` enthalten die Nummern der Kinder. `-1` heißt: kein Kind. Die Wurzel hat die Nummer 0. Zum Beispiel hat die Wurzel 50 die Kinder mit den Nummern 1 (die 30) und 5 (die 70).

```
W = [50, 30, 20, 40, 35, 70, 60, 80]
L = [1, 2, -1, 4, -1, 6, -1, -1]
R = [5, 3, -1, -1, -1, 7, -1, -1]

def suche(k, x):
    n = 0
    while k != -1:
        n = n + 1
        if x == W[k]:
            return n
        if x < W[k]:
            k = L[k]
        else:
            k = R[k]
    return -n

print(suche(0, 35))
print(suche(0, 65))
```

Ausgabe: **4** und **-3**. Die positive Zahl heißt: gefunden nach 4 Knoten. Die negative heißt: nicht da, nach 3 Knoten.

## Einfügen

Einfügen ist eine **Suche, die an einem freien Platz endet**. Dort kommt der neue Knoten hin. Er wird immer ein **Blatt**. Die alten Knoten bleiben, wo sie sind.

Die Werte 50, 30, 70, 20, 40, 60, 80, 35 werden der Reihe nach eingefügt:

| Wert | 50 | 30 | 70 | 20 | 40 | 60 | 80 | 35 |
|---|---|---|---|---|---|---|---|---|
| kommt | Wurzel | links unter 50 | rechts unter 50 | links unter 30 | rechts unter 30 | links unter 70 | rechts unter 70 | links unter 40 |

[Selbst einfügen](?mode=einfuegen&en=1) · [Kurz vor der 35](?mode=einfuegen&en=7) · [Sortiert einfügen](?mode=einfuegen&bv=10+20+30+40+50&en=1) · [Sortiert, fertig](?mode=einfuegen&bv=10+20+30+40+50&en=5)

### Das Programm dazu

```
def einfuegen(k, x):
    if k == None:
        return Knoten(x)
    if x < k.wert:
        k.links = einfuegen(k.links, x)
    elif x > k.wert:
        k.rechts = einfuegen(k.rechts, x)
    return k
```

Die Funktion ruft sich selbst auf. Sie liefert den Knoten zurück, der an dieser Stelle steht. Ein Wert, der schon da ist, ändert nichts. Mehr zu solchen Aufrufen in [Rekursion](../../algorithmen-programmierung/rekursion/).

Mit den drei Listen baust du denselben Baum selbst auf:

```
W = []
L = []
R = []

def neu(x):
    W.append(x)
    L.append(-1)
    R.append(-1)
    return len(W) - 1

def einfuegen(k, x):
    if k == -1:
        return neu(x)
    if x < W[k]:
        L[k] = einfuegen(L[k], x)
    elif x > W[k]:
        R[k] = einfuegen(R[k], x)
    return k

def hoehe(k):
    if k == -1:
        return 0
    return 1 + max(hoehe(L[k]), hoehe(R[k]))

w = -1
for x in [50, 30, 70, 20, 40, 60, 80, 35]:
    w = einfuegen(w, x)
print(len(W))
print(hoehe(w))
```

Ausgabe: **8** und **4**. Probiere eine andere Reihenfolge und sieh, wie sich die Höhe ändert.

## Löschen: drei Fälle

Ein Knoten soll weg. Der Baum muss danach noch ein Suchbaum sein. Es kommt darauf an, wie viele **Kinder** er hat.

| Fall | Beispiel | Was passiert |
|---|---|---|
| **kein Kind** (Blatt) | 20 löschen | Knoten einfach entfernen |
| **ein Kind** | 40 löschen (Kind 35) | Das Kind rückt an die Stelle |
| **zwei Kinder** | 30 oder 50 löschen | Ein Ersatzwert kommt an die Stelle |

### Fall 1 und Fall 2

Die 20 ist ein Blatt. Du nimmst sie weg. Die 40 hat nur das Kind 35. Die 35 rückt hoch. Sie steht dann rechts unter der 30. Das passt, denn sie ist größer als 30.

[20 löschen](?mode=loeschen&lx=20) · [Ohne die 20](?mode=loeschen&ld=20) · [40 löschen](?mode=loeschen&lx=40) · [Ohne die 40](?mode=loeschen&ld=40)

### Fall 3: zwei Kinder

Die Wurzel 50 hat zwei Kinder. Du darfst nicht einfach eines hochziehen. Du brauchst einen **Ersatzwert**, der links alles kleiner und rechts alles größer lässt. Nur zwei Werte passen:

- der **größte Wert im linken Teilbaum** (hier 40) oder
- der **kleinste Wert im rechten Teilbaum** (hier 60).

Beides ist richtig. Der Ersatzwert hat selbst höchstens ein Kind. Deshalb lässt er sich an seiner alten Stelle leicht entfernen.

| Ersatz | Preorder danach | Höhe |
|---|---|---|
| 40 | 40, 30, 20, 35, 70, 60, 80 | 3 |
| 60 | 60, 30, 20, 40, 35, 70, 80 | 4 |

Beide Bäume sind gültige Suchbäume. Sie sehen nur verschieden aus. Die Inorder-Ausgabe ist in beiden Fällen gleich: 20, 30, 35, 40, 60, 70, 80. Du musst den Baum **nicht neu aufbauen**.

[Die Wurzel löschen](?mode=loeschen&lx=50) · [Fall erkannt, Ersatz wählen](?mode=loeschen&lx=50&lf=1) · [Mit 40 ersetzt](?mode=loeschen&ld=50%3A40) · [Mit 60 ersetzt](?mode=loeschen&ld=50%3A60)

## Preorder, Inorder, Postorder

Manchmal willst du **alle** Knoten ausgeben. Du gehst dann den ganzen Baum durch. Der Weg ist immer derselbe: erst der linke Teilbaum, dann der rechte. Nur der **Zeitpunkt der Ausgabe** ändert sich.

| Name | Reihenfolge an jedem Knoten |
|---|---|
| **Preorder** | Knoten, linker Teilbaum, rechter Teilbaum |
| **Inorder** | linker Teilbaum, Knoten, rechter Teilbaum |
| **Postorder** | linker Teilbaum, rechter Teilbaum, Knoten |

Für den Beispielbaum:

| Name | Ausgabe |
|---|---|
| Preorder | 50, 30, 20, 40, 35, 70, 60, 80 |
| Inorder | 20, 30, 35, 40, 50, 60, 70, 80 |
| Postorder | 20, 35, 40, 30, 60, 80, 70, 50 |

[Preorder](?mode=durchlauf&da=pre) · [Inorder](?mode=durchlauf&da=in) · [Postorder](?mode=durchlauf&da=post) · [Inorder fertig](?mode=durchlauf&da=in&ds=8)

### Das Programm dazu

```
def inorder(k):
    if k != None:
        inorder(k.links)
        print(k.wert)
        inorder(k.rechts)
```

Bei Preorder steht `print` vor den beiden Aufrufen, bei Postorder dahinter.

```
def preorder(k):
    if k != None:
        print(k.wert)
        preorder(k.links)
        preorder(k.rechts)

def postorder(k):
    if k != None:
        postorder(k.links)
        postorder(k.rechts)
        print(k.wert)
```

### Wozu braucht man das?

- **Inorder** gibt einen Suchbaum **sortiert** aus. So kommt ein Wörterbuch heraus.
- **Preorder** nennt den Knoten zuerst. Fügst du die Werte in dieser Reihenfolge in einen leeren Baum ein, entsteht **derselbe Baum**. So kann man ihn speichern.
- **Postorder** nennt einen Knoten erst nach allem, was darunter hängt. Das braucht man, wenn man zuerst die Teile erledigen muss. Zum Beispiel beim Löschen eines ganzen Baums.

[Preorder als Bauplan](?mode=einfuegen&bv=50+30+20+40+35+70+60+80&en=1)

## Eine Rechnung als Baum

Auch eine Rechnung lässt sich als Baum zeichnen. Die Zahlen sind Blätter. Jedes Rechenzeichen verbindet zwei Teile. Zu (3 + 4) · (9 − 2) gehört:

```
            ·
          /   \
        +       −
       / \     / \
      3   4   9   2
```

Das ist **kein** Suchbaum. Die Werte sind nicht nach Größe geordnet. Die Durchläufe funktionieren trotzdem.

| Name | Ausgabe | Schreibweise |
|---|---|---|
| Preorder | · + 3 4 − 9 2 | Präfix |
| Inorder | 3 + 4 · 9 − 2 | gewohnt, aber Klammern fehlen |
| Postorder | 3 4 + 9 2 − · | Postfix |

Die Inorder-Ausgabe verliert die Klammern. Ohne sie ergäbe 3 + 4 · 9 − 2 die Zahl 37. Der Baum meint aber 49. Die Postfix-Schreibweise braucht keine Klammern. Ein Programm kann sie mit einem Stapel auswerten, siehe [Stapel und Schlange](../stapel-schlange/).

[Rechnung in Postorder](?mode=durchlauf&dt=rechnung&da=post) · [Rechnung in Preorder](?mode=durchlauf&dt=rechnung&da=pre) · [Inorder ohne Klammern](?mode=durchlauf&dt=rechnung&da=in&ds=7)

## Höhe und Reihenfolge

Die **Höhe** bestimmt, wie viele Knoten eine Suche höchstens ansieht. Ein Baum der Höhe 4 braucht höchstens 4 Knoten.

Wie hoch ein Baum wird, hängt von der **Reihenfolge des Einfügens** ab. Fügst du 1 bis 7 in der Reihenfolge 4, 2, 6, 1, 3, 5, 7 ein, entsteht ein flacher Baum mit Höhe 3. Fügst du sie sortiert ein, 1, 2, 3, 4, 5, 6, 7, entsteht eine **Kette** mit Höhe 7. Jeder Knoten hat höchstens ein Kind. Man sagt: Der Baum ist **entartet**.

Eine Kette entsteht nicht nur bei sortierten Werten. Auch 7, 1, 6, 2, 5, 3, 4 ergibt Höhe 7. Sie geht im Zickzack nach unten.

Es gibt 1 · 2 · 3 · 4 · 5 · 6 · 7 = **5040** Reihenfolgen für sieben Werte.

Höhe 3 ergeben **80 von 5040** Reihenfolgen. Höhe 4 ergeben 2240, Höhe 5 ergeben 2048, Höhe 6 ergeben 608. Eine Kette mit Höhe 7 entsteht bei **64 von 5040**. Die meisten liegen also dazwischen.

[Flacher Baum](?mode=hoehe&fo=4261357) · [Sortiert: Kette](?mode=hoehe&fo=1234567) · [Zickzack-Kette](?mode=hoehe&fo=7162534) · [Selbst flach bauen](?mode=hoehe&fz=flach) · [Selbst eine Kette bauen](?mode=hoehe&fz=kette)

### Wie viele Werte passen hinein?

Jede Ebene fasst doppelt so viele Knoten wie die darüber: 1, 2, 4, 8, … Ein Baum mit Höhe h fasst höchstens 2^h − 1 Werte. Mit Höhe 10 sind es 1023 Werte. „Ausgeglichen“ heißt hier: so flach wie möglich. Darum braucht ein **ausgeglichener** Baum mit 1023 Werten höchstens 10 Knoten pro Suche. Eine Kette braucht bis zu 1023.

## Vergleich mit Feld und Liste

Die Simulation vergleicht vier Strukturen:

- ein **sortiertes Feld** (auch Reihung oder Array) mit **Binary Search**,
- eine **unsortierte verkettete Liste**,
- einen **ausgeglichenen Suchbaum**,
- einen zur **Kette entarteten Suchbaum**.

Gezählt wird, was im **schlechtesten Fall** angesehen, verschoben oder umgehängt wird. Für 1023 Werte:

| Arbeit | sortiertes Feld | Liste | flacher Baum | Kette |
|---|---|---|---|---|
| einen Wert suchen | 10 | 1023 | 10 | 1023 |
| einen Wert einfügen | 1033 | 1 | 11 | 1024 |
| kleinsten Wert finden | 1 | 1023 | 10 | 1023 |
| einfügen, dann suchen | 1044 | 1025 | 22 | 2048 |

Keine Struktur gewinnt immer. Die Liste hängt vorn sofort an, sucht aber lange. Das sortierte Feld sucht schnell, aber beim Einfügen rücken Werte. Der flache Suchbaum ist bei allen vier Arbeiten **schnell**. Mehr zu Feld und Liste in [Feld und verkettete Liste](../feld-verkettete-liste/).

[Suchen](?mode=vergleich&vw=suchen&vn=1023) · [Einfügen](?mode=vergleich&vw=einfuegen&vn=1023&vg=-l) · [Kleinster Wert](?mode=vergleich&vw=kleinster&vn=1023&vg=--f) · [Einfügen und suchen](?mode=vergleich&vw=wechsel&vn=1023&vg=---b) · [Eine Million Werte](?mode=vergleich&vw=suchen&vn=1048575&vg=b)

### Mit O-Notation

Suchen: flacher Baum und sortiertes Feld O(log n), Liste und Kette O(n). Einfügen: Liste O(1), flacher Baum O(log n), Feld und Kette O(n). Kleinsten Wert finden: Feld O(1), flacher Baum O(log n), Liste und Kette O(n).

Die **O-Notation** gibt eine **obere Schranke für das Wachstum** an. Sie ist keine genaue Schrittzahl. **O(log n)** heißt: Der Aufwand wächst höchstens so wie der Logarithmus. Verdoppelst du n, kommt ungefähr ein Schritt dazu. **O(n)** heißt: Er wächst höchstens so wie n. Mehr dazu in [Laufzeit und O-Notation](../laufzeit/).

Beim Suchbaum hängt der Aufwand an der Höhe. Darum gibt es Bäume, die sich beim Einfügen und Löschen selbst ausgleichen, zum Beispiel **AVL-Bäume** und **Rot-Schwarz-Bäume**. Sie werden hier nur erwähnt.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sieben Themen.

- **Suchen:** Entscheide an jedem Knoten mit „links“, „gefunden“, „rechts“ oder „nicht da“. Unter „Gesuchter Wert“ stellst du die Zahl ein, unter „Eigene Werte, der Reihe nach eingefügt“ den Baum. „Abspielen“ zeigt den ganzen Weg. [Ausprobieren](?mode=suchen&sx=60)
- **Einfügen:** Tippe auf den freien Platz (+). „Neue Zahlen“ gibt einen neuen Baum. [Ausprobieren](?mode=einfuegen&bv=62+37+81+24+50&en=2)
- **Löschen:** Tippe einen Knoten an, wähle den Fall, tippe bei zwei Kindern den Ersatz an. [Ausprobieren](?mode=loeschen&bv=62+37+81+24+50+93+44)
- **Durchlaufen:** Wähle bei „Reihenfolge“ Preorder, Inorder oder Postorder und bei „Baum“ Suchbaum oder Rechnung. Tippe die Knoten in der Ausgabe-Reihenfolge an. [Ausprobieren](?mode=durchlauf&bv=62+37+81+24+50+93+44&da=pre)
- **Höhe:** Tippe die Werte 1 bis 7 in deiner Reihenfolge an. Bei „Ziel“ wählst du frei, Höhe 3 oder Höhe 7. [Ausprobieren](?mode=hoehe&fz=frei)
- **Vergleich:** Wähle „Arbeit“ und „Zahl der Werte n“. Tippe zuerst deine Vorhersage an. [Ausprobieren](?mode=vergleich&vw=wechsel&vn=127)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort antippen oder bei „Deine Antwort“ eintragen, dann „Prüfen“. „Nächste Aufgabe“ geht weiter. [Ausprobieren](?mode=ueben&qn=1)

„Zurück“ nimmt einen Schritt zurück (nicht in „Vergleich“ und „Üben“). „Von vorn“ setzt die Ansicht zurück (nicht in „Üben“). Eigene Werte: 3 bis 10 verschiedene ganze Zahlen von 0 bis 99.

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Es genügt, jeden Knoten mit seinen beiden Kindern zu vergleichen.“ | Die Regel gilt für den ganzen Teilbaum. Auch ein Enkel kann falsch stehen. | [Ist das ein Suchbaum?](?mode=ueben&qn=18) |
| „Ein neuer Wert kommt zwischen zwei Knoten.“ | Jeder neue Wert wird ein Blatt. Die alten Knoten bleiben. | [Freie Plätze](?mode=einfuegen&en=7) |
| „Der Suchbaum ist immer schnell.“ | Sortiert eingefügt wird er zur Kette mit Höhe n. | [Kette](?mode=hoehe&fo=1234567) |
| „Die Reihenfolge beim Einfügen ist egal, es sind dieselben Werte.“ | Dieselben sieben Werte geben Höhe 3 oder Höhe 7. | [Zwei Höhen](?mode=hoehe&fo=4261357) |
| „Löscht man die Wurzel, muss man den Baum neu bauen.“ | Ein einziger Ersatzwert genügt. | [Ersetzt](?mode=loeschen&ld=50%3A60) |
| „Preorder, Inorder und Postorder gehen verschiedene Wege.“ | Der Weg ist gleich. Nur der Zeitpunkt der Ausgabe wechselt. | [Durchlaufen](?mode=durchlauf&da=post) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Die Werte 45, 20, 70, 10, 30, 60, 80, 25, 35 werden der Reihe nach eingefügt. Du suchst 65. Welche Knoten sieht die Suche an? Wie viele Vergleiche bräuchte Linear Search? [Zum Baum](?mode=suchen&bv=45+20+70+10+30+60+80+25+35&sx=65&_hide=1)

<details><summary>Lösung</summary>

Die Suche sieht **45, 70, 60** an, also 3 Knoten. Rechts unter der 60 ist nichts: 65 ist nicht da. Linear Search muss alle **9** Werte ansehen.

</details>

**2. Fachwörter.** Die Werte 62, 37, 81, 24, 50, 93, 44 werden der Reihe nach eingefügt. Nenne die Wurzel, alle Blätter, alle Knoten mit genau einem Kind und die Höhe. [Zum Baum](?mode=durchlauf&bv=62+37+81+24+50+93+44&_hide=1)

<details><summary>Lösung</summary>

Wurzel **62**. Blätter **24, 44, 93**. Genau ein Kind haben **81** (93) und **50** (44). Höhe **4** (nach Kanten gezählt: 3).

</details>

**3. Einfügen.** In den Baum aus Aufgabe 2 kommt die 55. Welche Knoten werden angesehen? Wohin kommt der neue Knoten? [Zum Baum](?mode=einfuegen&bv=62+37+81+24+50+93+44+55&en=7&_hide=1)

<details><summary>Lösung</summary>

Angesehen werden **62, 37, 50**. 55 ist größer als 50. Der neue Knoten kommt **rechts unter die 50**.

</details>

**4. Ist das ein Suchbaum?** Prüfe den Baum in der Aufgabe. Schau nicht nur auf die Kinder. [Zur Aufgabe](?mode=ueben&qn=6&_hide=1)

<details><summary>Lösung</summary>

**Nein, die 50 steht falsch.** Sie steht rechts unter der 19, das passt. Sie steht aber im linken Teilbaum der Wurzel 46 und ist größer als 46.

</details>

**5. Drei Fälle.** Nimm den Baum aus Aufgabe 2. Lösche jeweils aus dem ursprünglichen Baum die 24, die 81 und die 37. Welcher Fall liegt vor? [Zum Baum](?mode=loeschen&bv=62+37+81+24+50+93+44&lx=24&_hide=1)

<details><summary>Lösung</summary>

**24:** kein Kind, einfach entfernen. **81:** ein Kind, die 93 rückt an die Stelle. **37:** zwei Kinder, Ersatz ist **24** (größter links) oder **44** (kleinster rechts).

</details>

**6. Durchlaufen.** Gib für den Baum aus Aufgabe 2 die Ausgabe bei Preorder und bei Postorder an. [Zum Baum](?mode=durchlauf&bv=62+37+81+24+50+93+44&da=post&_hide=1)

<details><summary>Lösung</summary>

Preorder: **62, 37, 24, 50, 44, 81, 93**. Postorder: **24, 44, 50, 37, 93, 81, 62**.

</details>

**7. Höhe.** Die Werte 1 bis 7 werden in der Reihenfolge 7, 1, 6, 2, 5, 3, 4 eingefügt. Welche Höhe hat der Baum? Ist er sortiert eingefügt worden? [Zum Nachprüfen](?mode=einfuegen&bv=7+1+6+2+5+3+4&en=1&_hide=1)

<details><summary>Lösung</summary>

Höhe **7**. Die Reihenfolge ist **nicht** sortiert. Trotzdem hat jeder Knoten höchstens ein Kind: Der Baum ist eine Kette.

</details>

**Erhöhtes Niveau**

**8. Wurzel löschen.** Im Baum aus Aufgabe 1 soll die 45 weg. Welche zwei Werte können sie ersetzen? Schreibe für beide Bäume die Preorder-Ausgabe auf. [Zum Baum](?mode=loeschen&bv=45+20+70+10+30+60+80+25+35&lx=45&_hide=1)

<details><summary>Lösung</summary>

Ersatz ist **35** (größter links) oder **60** (kleinster rechts). Mit 35: **35, 20, 10, 30, 25, 70, 60, 80**. Mit 60: **60, 20, 10, 30, 25, 35, 70, 80**. Beide Bäume haben die Höhe 4.

</details>

**9. Rechnung.** Zeichne den Baum zu (8 − 3) · (2 + 4). Nenne Preorder und Postorder und den Wert. Vergleiche mit dem Baum der Simulation. [Zur Rechnung](?mode=durchlauf&dt=rechnung&da=post&_hide=1)

<details><summary>Lösung</summary>

Wurzel ist `·`, links `−` mit 8 und 3, rechts `+` mit 2 und 4. Preorder: **· − 8 3 + 2 4**. Postorder: **8 3 − 2 4 + ·**. Wert: 5 · 6 = **30**.

</details>

**10. Aufwand.** Wie viele Knoten sieht die Suche in einem ausgeglichenen Baum mit 1 048 575 Werten höchstens an? Wie viele in einer Kette? Welche Höhe hat ein Baum mit 5000 Werten mindestens? [Zum Vergleich](?mode=vergleich&vw=suchen&vn=1048575&_hide=1)

<details><summary>Lösung</summary>

Ausgeglichen höchstens **20**, in der Kette **1 048 575**. Mit 5000 Werten ist die Höhe mindestens **13**, denn 2^12 − 1 = 4095 reicht nicht, 2^13 − 1 = 8191 reicht.

</details>

**11. Transfer: Baum aus der Ausgabe.** Preorder eines Suchbaums ist 40, 22, 15, 31, 28, 55, 70. Zeichne den Baum und nenne Postorder. [Zum Nachprüfen](?mode=einfuegen&bv=40+22+15+31+28+55+70&en=1&_hide=1)

<details><summary>Lösung</summary>

Füge die Werte in der Preorder-Reihenfolge ein. Das ergibt den Baum: 40 ist Wurzel. Links 22 mit den Kindern 15 und 31, unter 31 links die 28. Rechts 55 mit dem rechten Kind 70. Postorder: **15, 28, 31, 22, 70, 55, 40**.

</details>

**12. Transfer: ein Bereich.** Was gibt das Programm aus? Warum muss es nicht alle Knoten ansehen?

```
W = [50, 30, 20, 40, 35, 70, 60, 80]
L = [1, 2, -1, 4, -1, 6, -1, -1]
R = [5, 3, -1, -1, -1, 7, -1, -1]
n = [0]

def bereich(k, a, b):
    if k != -1:
        n[0] = n[0] + 1
        if a < W[k]:
            bereich(L[k], a, b)
        if a <= W[k] and W[k] <= b:
            print(W[k])
        if W[k] < b:
            bereich(R[k], a, b)

bereich(0, 33, 55)
print(n[0])
```

<details><summary>Lösung</summary>

Ausgabe: **35, 40, 50** und dann die Zahl **6**. Es ist ein Inorder-Durchlauf mit Abkürzungen. Ist der Wert eines Knotens nicht größer als a, lohnt sich links nicht. Ist er nicht kleiner als b, lohnt sich rechts nicht. Angesehen werden nur 50, 30, 40, 35, 70 und 60. Die 20 und die 80 bleiben aus.

</details>

**13. Transfer: sortierte Daten.** Ein Programm lädt sieben Mitgliedsnummern, die schon sortiert sind: 1 bis 7. Es fügt sie in dieser Reihenfolge in einen Suchbaum ein. Wie viele Knoten sieht die Suche nach 7 an? Nenne eine bessere Reihenfolge. [Zum Probieren](?mode=hoehe&fz=flach&_hide=1)

<details><summary>Lösung</summary>

Sortiert eingefügt entsteht eine Kette. Die Suche nach 7 sieht **7 Knoten** an. Besser ist zum Beispiel **4, 2, 6, 1, 3, 5, 7**: immer zuerst die Mitte, wie bei Binary Search. Dann sieht die Suche nur 3 Knoten an.

</details>

## Unplugged: Zettel auf dem Tisch

**Suchbaum legen:** Schreibt Zahlen auf Zettel. Mischt sie. Legt den ersten Zettel oben hin. Jeder weitere Zettel wandert von oben nach unten, links bei kleiner, rechts bei größer. **Löschen:** Nehmt einen Zettel weg und klärt gemeinsam, welcher ihn ersetzen kann. **Durchlaufen:** Ein Kind geht mit dem Finger um den Baum herum. Es nennt jeden Knoten beim ersten, zweiten oder dritten Vorbeikommen. Vergleicht Preorder, Inorder und Postorder. **Höhe:** Zwei Gruppen bekommen dieselben Zahlen in verschiedener Reihenfolge. Vergleicht die Bäume.

## Grenzen des Modells

Die Simulation zählt **Schritte**, keine Zeit. In echten Rechnern kosten Speicherzugriffe verschieden viel. Bäume, die sich selbst ausgleichen, werden nur genannt. Datenbanken benutzen meist Bäume mit vielen Kindern je Knoten (**B-Bäume**). Die Werte sind kleine Zahlen und kommen nie doppelt vor. Echte Suchbäume speichern oft ganze Datensätze und ordnen sie nach einem Schlüssel.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 11 bis 13. „Suchen“ und „Einfügen“ passen zum Einstieg. „Löschen“ und „Durchlaufen“ zur Erarbeitung. „Höhe“ und „Vergleich“ zur Bewertung. Am Beamer zeigt der Startzustand sofort einen kleinen Baum. **Verlauf:** Einstieg mit „höher oder tiefer“. Dann Fachwörter und Regel (Aufgaben 2, 4). Danach Suchen und Einfügen (1, 3) und Löschen (5, 8). Dann Durchläufe (6, 9, 11). Zum Schluss Höhe und Aufwand (7, 10, 13).

**Differenzierung:** Lernende mit wenig Vorwissen legen Bäume mit Zetteln und nutzen die Ansicht „Suchen“. Schnelle Gruppen schreiben eine Funktion, die die Blätter zählt, oder begründen, warum der größte Wert im linken Teilbaum höchstens ein linkes Kind hat.

**Hinweise:** Lassen Sie vor jedem Tippen voraussagen. Die Fehlvorstellungen aus der Tabelle lohnen ein kurzes Gespräch. Weisen Sie darauf hin, dass manche Bücher die Höhe über Kanten zählen. Beim Löschen mit zwei Kindern sind beide Ersatzwerte richtig. Trennen Sie die Struktur (Suchbaum-Eigenschaft) vom Verfahren (Durchlauf, Suche).

**Merksatz:** Links kleiner, rechts größer, im ganzen Teilbaum. Die Höhe bestimmt den Aufwand.
