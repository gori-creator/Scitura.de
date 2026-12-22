---
description: "Stapel (LIFO) und Schlange (FIFO) verstehen: push, pop, enqueue, dequeue, Rangieren, Klammerprüfung, Rückgängig, Druckaufträge, Feld, Ring und Liste, mit Aufgaben."
---

## Tellerstapel oder Schlange an der Kasse?

In der Schulküche stehen Teller übereinander. Du nimmst den obersten. Er wurde zuletzt hingestellt. An der Kasse ist es anders. Wer zuerst da war, kommt zuerst dran.

So unterscheiden sich zwei Arten, Werte aufzubewahren und wieder herauszugeben. Der **Stapel** (englisch **stack**, auch **Keller**) gibt den neuesten Wert zuerst her. Die **Schlange** (englisch **queue**, auch **Warteschlange**) gibt den ältesten zuerst her. Beide sind Listen mit strengen Regeln: Du darfst nur an bestimmten Stellen hinzufügen und wegnehmen. Die Programme in der Simulation sind in einer Sprache geschrieben, die Python ähnelt.

## LIFO und FIFO

**LIFO** heißt *last in, first out*: zuletzt hinein, zuerst heraus. Das ist der Stapel. **FIFO** heißt *first in, first out*: zuerst hinein, zuerst heraus. Das ist die Schlange.

| | Stapel | Schlange |
|---|---|---|
| Regel | LIFO | FIFO |
| hinein | oben, `push(x)` | hinten, `enqueue(x)` |
| heraus | oben, `pop()` | vorn, `dequeue()` |
| nur ansehen | `top()` | `front()` |
| Reihenfolge beim Leeren | umgekehrt | wie beim Füllen |

Legst du 1, 2 und 3 hinein, gibt der Stapel **3, 2, 1** zurück. Die Schlange gibt **1, 2, 3** zurück.

In der Simulation steht der oberste Wert des Stapels **oben**. Der vorderste Wert der Schlange steht **links**.

[Gleiche Werte in beide](?mode=grund&gm=hhh) · [Ein pop](?mode=grund&gm=hhhs) · [Beide leeren](?mode=grund&gm=hhhsssqqq)

## Die Operationen

Jede Struktur hat drei wichtige Operationen.

- **push(x)** legt x oben auf den Stapel.
- **pop()** nimmt den obersten Wert weg und gibt ihn zurück.
- **top()** zeigt den obersten Wert. Er bleibt liegen.
- **enqueue(x)** stellt x hinten in die Schlange.
- **dequeue()** nimmt den vordersten Wert weg und gibt ihn zurück.
- **front()** zeigt den vordersten Wert. Er bleibt stehen.

Auf einer leeren Struktur sind `pop`, `top`, `dequeue` und `front` ein Fehler. Darum prüft man oft zuerst, ob sie leer ist.

Mit einer Liste baust du beides nach. Beim Stapel ist `append` das `push`, `pop()` das `pop` und `s[-1]` das `top`.

```
s = []
s.append(3)
s.append(8)
s.append(5)
print(s[-1])
x = s.pop()
print(x)
print(s)
```

Ausgabe: **5**, dann **5**, dann **[3, 8]**.

Bei der Schlange ist `append` das `enqueue`, `pop(0)` das `dequeue` und `q[0]` das `front`.

```
q = []
q.append(3)
q.append(8)
q.append(5)
print(q[0])
x = q.pop(0)
print(x)
print(q)
```

Ausgabe: **3**, dann **3**, dann **[8, 5]**.

An die Werte in der Mitte kommst du bei Stapel und Schlange nicht heran. Eine Liste würde es erlauben, aber wer sie als Stapel oder Schlange benutzt, hält sich an die Regel.

## Ein Wort umdrehen

Wer alles auf einen Stapel legt und dann alles herunternimmt, dreht die Reihenfolge um.

```
s = []
for z in 'LAGER':
    s.append(z)
r = ''
while len(s) > 0:
    r = r + s.pop()
print(r)
```

Ausgabe: **REGAL**. Aber das ist nur ein Sonderfall. Nimmst du zwischendurch etwas heraus, entstehen andere Reihenfolgen.

## Rangieren: Was kann ein Stapel?

Stell dir einen Güterbahnhof vor. Die Wagen 1, 2, 3, … kommen in dieser Reihenfolge an. Sie dürfen in ein **Stapelgleis**, das nur an einem Ende offen ist. Wer zuletzt einfährt, muss zuerst wieder heraus. Ein Zug darf jederzeit: den nächsten Wagen einfahren (**push**) oder den vordersten im Gleis ausfahren (**pop**).

### Ein Ziel, das geht

Die Wagen sollen in der Reihenfolge **2, 4, 3, 1** ausfahren. Die Züge sind: einfahren, einfahren, ausfahren, einfahren, einfahren, ausfahren, ausfahren, ausfahren.

| Zug | Gleis (unten → oben) | ausgefahren |
|---|---|---|
| push 1 | 1 | – |
| push 2 | 1, 2 | – |
| pop | 1 | 2 |
| push 3 | 1, 3 | 2 |
| push 4 | 1, 3, 4 | 2 |
| pop | 1, 3 | 2, 4 |
| pop | 1 | 2, 4, 3 |
| pop | – | 2, 4, 3, 1 |

Jeder Wagen fährt genau einmal ein und einmal aus. Bei 4 Wagen sind das 8 Züge.

[Selbst rangieren](?mode=rangieren&rt=2+4+3+1) · [Fertig gelöst](?mode=rangieren&rt=2+4+3+1&rm=eeaeeaaa)

### Ein Ziel, das nicht geht: 3, 1, 2

Zuerst soll Wagen **3** heraus. Dafür müssen 1, 2 und 3 ins Gleis. Dann fährt 3 aus. Jetzt liegen noch 1 und 2 darin, **2 oben**. Als Nächstes soll aber **1** heraus. Die 2 steht davor. Es gibt keinen Zug, der das ändert.

Darum ist **3, 1, 2** mit einem Stapel unmöglich. Von den 6 Reihenfolgen dreier Wagen ist nur diese unmöglich.

[Selbst probieren](?mode=rangieren&rt=3+1+2) · [Sackgasse](?mode=rangieren&rt=3+1+2&rm=eeea) · [Geht nicht: Begründung](?mode=rangieren&rt=3+1+2&rm=x)

### Die allgemeine Regel

Eine Reihenfolge geht **nicht**, wenn es drei Wagen a < b < c gibt, die in der Ausfahrt in der Reihenfolge **c, a, b** stehen. Sie müssen dafür nicht direkt nebeneinanderstehen. Dann liegen a und b schon im Gleis, wenn c ausfährt, b über a. Also müsste b vor a heraus.

Gibt es kein solches Dreiergrüppchen, geht es. Bei **4 Wagen** sind **14 von 24** Reihenfolgen möglich. Bei 3 Wagen sind es 5 von 6, bei 5 Wagen 42 von 120. Die Zahl der unmöglichen Reihenfolgen wächst also schnell.

### Das Programm dazu

```
def geht(ziel):
    s = []
    n = 1
    for w in ziel:
        while len(s) == 0 or s[-1] != w:
            if n > len(ziel):
                return False
            s.append(n)
            n = n + 1
        s.pop()
    return True

print(geht([2, 4, 3, 1]))
print(geht([3, 1, 2]))
```

Ausgabe: **True** und **False**. Das Programm fährt so lange ein, bis der gesuchte Wagen oben liegt. Kommt kein Wagen mehr, ist das Ziel unmöglich.

## Klammern prüfen

In Formeln und Programmen müssen Klammern zusammenpassen. Ein Stapel merkt sich die **offenen** Klammern.

1. Öffnende Klammer: auf den Stapel legen (**push**).
2. Schließende Klammer: Sie muss zur obersten passen. Dann wird diese entfernt (**pop**).
3. Jedes andere Zeichen: **weiter**.
4. Am Ende muss der Stapel leer sein.

Erlaubt sind `( )`, `[ ]` und `{ }`.

```
t = '(a + [b · c])'
s = []
ok = True
for z in t:
    if z in '([{':
        s.append(z)
    elif z in ')]}':
        if len(s) == 0:
            ok = False
            break
        p = s.pop() + z
        if p not in ['()', '[]', '{}']:
            ok = False
            break
print(ok and len(s) == 0)
```

Ausgabe: **True**. Hier ein Ablauf für `([a])`:

| Zeichen | Entscheidung | Stapel danach |
|---|---|---|
| ( | push | ( |
| [ | push | ( [ |
| a | weiter | ( [ |
| ] | pop | ( |
| ) | pop | – |
| Ende | alles gut | – |

[Klammern selbst prüfen](?mode=klammern&kt=%28a+%2B+%5Bb+%C2%B7+c%5D%29) · [Zwei Klammern offen](?mode=klammern&kt=%28a+%2B+%5Bb+%C2%B7+c%5D%29&ks=8)

### Die drei Fehlerarten

| Fehler | Beispiel | Wann er auffällt |
|---|---|---|
| **falsches Paar** | `([)]` | am 3. Zeichen: `)` trifft auf `[` |
| **nie geöffnet** | `())` | am 3. Zeichen: Der Stapel ist schon leer |
| **nie geschlossen** | `(()` | erst am Ende: Eine `(` liegt noch im Stapel |

Zählen reicht nicht: `([)]` hat gleich viele öffnende wie schließende Klammern jeder Art und ist trotzdem falsch.

[Über Kreuz](?mode=klammern&kt=%28%5B%29%5D&ks=3) · [Nie geöffnet](?mode=klammern&kt=%28%29%29&ks=3) · [Nie geschlossen](?mode=klammern&kt=%28%28%29&ks=4)

## Rückgängig und Wiederholen

Ein Zeichenprogramm merkt sich deine Schritte. Dafür braucht es **zwei Stapel**.

- Der **Rückgängig-Stapel** enthält, was du gesetzt hast. Oben liegt der letzte Schritt.
- Der **Wiederholen-Stapel** enthält, was du zurückgenommen hast.

**Rückgängig** nimmt oben vom ersten Stapel und legt auf den zweiten. **Wiederholen** macht es umgekehrt. Setzt du etwas **Neues**, wird der Wiederholen-Stapel **geleert**. Das Alte passt dann nicht mehr zum Bild.

```
u = ['A', 'B', 'C']
r = []
r.append(u.pop())
r.append(u.pop())
u.append(r.pop())
print(u)
print(r)
u.append('D')
r = []
print(u)
print(r)
```

Ausgabe: **['A', 'B']**, **['C']**, **['A', 'B', 'D']**, **[]**.

In der Simulation sind die Schritte Formen: Kreis, Quadrat, Dreieck, Raute. Es passen 6 Formen ins Bild. Die Aufträge heißen „zweite Form ersetzen“, „erste Form ersetzen“ und „zu viel rückgängig“.

Beim Auftrag „zweite Form ersetzen“ soll aus Kreis, Quadrat, Dreieck das Bild Kreis, Raute, Dreieck werden. Du kommst an das Quadrat nur, wenn du das Dreieck vorher wegnimmst. Dann musst du das Dreieck neu setzen: Rückgängig, Rückgängig, Raute, Dreieck. Das sind **4 Klicks**.

[Wiederholen wird geleert](?mode=undo&uo=frei&um=uud) · [Zweite Form ersetzen](?mode=undo&uo=tauschen) · [So geht es in vier Klicks](?mode=undo&uo=tauschen&um=uudc) · [Zu viel zurückgenommen](?mode=undo&uo=zurueck)

## Der Drucker: eine Schlange

Mehrere Geräte schicken Aufträge an einen Drucker. Der Drucker kann immer nur einen drucken. Die anderen warten. Hier gilt als Annahme: **Eine Seite dauert eine Minute.** Ein begonnener Auftrag wird zu Ende gedruckt. Trifft ein Auftrag genau in der Minute ein, in der der Drucker frei wird, zählt er bei der Wahl des nächsten schon mit.

**Wartezeit = Beginn − Ankunft**

| Auftrag | Ankunft (Minute) | Seiten |
|---|---|---|
| A | 0 | 6 |
| B | 2 | 2 |
| C | 3 | 1 |
| D | 5 | 1 |
| E | 7 | 1 |

Mit der **Schlange** wird in der Reihenfolge A, B, C, D, E gedruckt. Mit dem **Stapel** kommt immer der neueste wartende Auftrag zuerst: A, D, E, C, B.

| | Schlange | Stapel |
|---|---|---|
| Wartezeit A, B, C, D, E | 0, 4, 5, 4, 3 | 0, 7, 5, 1, 0 |
| Wartezeit im Mittel | 3,2 | 2,6 |
| längste Wartezeit | 5 (C) | 7 (B) |

Sieh genau hin: Hier ist der Stapel im Mittel sogar **schneller**. Aber Auftrag B wartet am längsten. Er wartete als Erster und wird als Letzter gedruckt. Kommen immer neue Aufträge dazu, wartet er vielleicht sehr lange. Darum nimmt man für Drucker eine Schlange. Sie ist **gerecht**: Niemand wird überholt.

[Schlange selbst abarbeiten](?mode=drucker&dr=schlange&dz=1) · [Schlange fertig](?mode=drucker&dr=schlange&dz=1&ds=5) · [Stapel fertig](?mode=drucker&dr=stapel&dz=1&ds=5)

### Das Programm dazu

```
ankunft = [0, 2, 3, 5, 7]
seiten = [6, 2, 1, 1, 1]
zeit = 0
summe = 0
for i in range(len(ankunft)):
    if zeit < ankunft[i]:
        zeit = ankunft[i]
    summe = summe + zeit - ankunft[i]
    zeit = zeit + seiten[i]
print(summe / len(ankunft))
```

Ausgabe: **3.2**. Die Aufträge stehen schon nach Ankunft sortiert. Darum ist die Reihenfolge der Schleife die Reihenfolge der Schlange. Echte Betriebssysteme kennen zusätzlich **Vorrang** (Prioritäten). Das zeigt die Simulation nicht.

## Umsetzung im Speicher

Wie speichert man Stapel und Schlange? Man nimmt ein **Feld** (auch **Reihung** oder **Array**) oder eine **verkettete Liste**. Das Feld hat in der Simulation 6 Plätze mit Index 0 bis 5. Mehr zu beiden steht in [Feld und verkettete Liste](../feld-verkettete-liste/).

### Stapel im Feld

`n` ist die Zahl der Werte. Der nächste freie Platz ist Index n.

```
f = [0, 0, 0, 0, 0, 0]
n = 0
f[n] = 46
n = n + 1
f[n] = 75
n = n + 1
n = n - 1
x = f[n]
print(x)
print(n)
```

Ausgabe: **75** und **1**. Beim `pop` wird nur `n` kleiner. Der alte Wert bleibt im Feld stehen, zählt aber nicht mehr. Nichts wird verschoben.

[Stapel im Feld](?mode=umsetzung&ib=stapelfeld&im=hhh)

### Schlange im Feld: alle rücken nach

Steht der vorderste Wert immer an Index 0, müssen nach jedem `dequeue` alle anderen einen Platz nach vorn.

```
f = [46, 75, 11, 30, 0, 0]
n = 4
x = f[0]
for i in range(n - 1):
    f[i] = f[i + 1]
n = n - 1
print(x)
print(f)
```

Ausgabe: **46** und **[75, 11, 30, 30, 0, 0]**. Am Platz 3 steht noch eine alte Kopie. Bei n Werten sind es **n − 1 Verschiebungen** pro `dequeue`.

[Alle rücken nach](?mode=umsetzung&ib=ruecken&im=hhhh&io=take) · [Nach dem Nachrücken](?mode=umsetzung&ib=ruecken&im=hhhht&io=take)

### Schlange im Feld als Ring

Besser: Die Werte bleiben liegen. Nur der **Anfang** wandert. Die Variable `a` ist der Index des vordersten Werts, `n` ihre Zahl. Nach Index 5 geht es wieder mit Index 0 weiter. Dafür rechnet man mit dem **Rest beim Teilen**, `%`:

- nächster freier Platz: `(a + n) % 6`
- neuer Anfang nach `dequeue`: `(a + 1) % 6`

```
f = [0, 0, 0, 0, 0, 0]
a = 4
n = 3
p = (a + n) % 6
print(p)
a = (a + 1) % 6
n = n - 1
print(a)
print(n)
```

Ausgabe: **1**, dann **5**, dann **2**. Beim Ring gibt es **0 Verschiebungen**. So ein Speicher heißt **Ringpuffer**.

[Ring mit Platz am Anfang](?mode=umsetzung&ib=ring&im=hhhhhttt) · [Über das Ende hinaus](?mode=umsetzung&ib=ring&im=hhhhhttthh)

### Verkettete Liste

In der Liste besteht jeder Knoten aus Wert und Zeiger. Sie braucht keine feste Größe. In der Simulation ist bei 6 Knoten Schluss, damit alles ins Bild passt.

| Struktur | hinein | heraus |
|---|---|---|
| Stapel | `neu.next = start`, `start = neu` (vorn) | `x = start.value`, `start = start.next` (vorn) |
| Schlange | `ende.next = neu`, `ende = neu` (hinten) | `x = start.value`, `start = start.next` (vorn) |

Der Stapel liegt vorn an der Liste. Dort genügen zwei Zeiger. Die Schlange braucht zusätzlich den Zeiger `ende` auf den letzten Knoten. Ohne ihn müsste man beim Anhängen erst durch die ganze Liste laufen.

Zwei Sonderfälle: Ist die Schlange **leer**, muss beim Hinzufügen auch `start` auf den neuen Knoten zeigen. Geht der **letzte** Knoten heraus, muss auch `ende` zurückgesetzt werden.

[Stapel als Liste](?mode=umsetzung&ib=stapelliste&im=hhh) · [Schlange als Liste](?mode=umsetzung&ib=schlangeliste&im=hhh)

## Aufwand: O(1) gegen O(n)

| Umsetzung | hineinlegen | herausnehmen |
|---|---|---|
| Stapel im Feld | O(1) | O(1) |
| Stapel als Liste (vorn) | O(1) | O(1) |
| Schlange im Feld mit Nachrücken | O(1) | O(n) |
| Schlange im Ring | O(1) | O(1) |
| Schlange als Liste mit `start` und `ende` | O(1) | O(1) |

**O(1)** heißt: Der Aufwand bleibt gleich, auch wenn n wächst. **O(n)** heißt: Er wächst höchstens so wie n. Mehr dazu in [Laufzeit und O-Notation](../laufzeit/). Der Ring hat einen Nachteil: Er hat eine feste Größe. Ist er voll, passt nichts mehr hinein.

## Stapel, die du schon kennst

Ruft eine Funktion sich selbst auf, merkt sich der Rechner jeden Aufruf in einem **Aufrufstapel**. Zuletzt aufgerufen, zuerst beendet. Mehr dazu in [Rekursion](../../algorithmen-programmierung/rekursion/). Auch „Zurück“ im Browser arbeitet wie ein Stapel. Eine Tastatur schickt Zeichen in eine Schlange, damit keines das andere überholt.

## So benutzt du die Simulation

Wähle oben bei **Ansicht** eines von sieben Themen:

- **Stapel und Schlange:** Mit dem Knopf „… in beide hineinlegen“ kommt eine Zahl in beide. Tippe dann den Wert an, der zuerst herauskommt. „Neue Zahlen“ würfelt neu. [Ausprobieren](?mode=grund&gm=hh&gz=3)
- **Rangieren:** „einfahren (push)“, „ausfahren (pop)“ oder „geht nicht“. Unter „Ziel: eigene Reihenfolge“ trägst du 3 bis 6 Wagen ein. „Neue Aufgabe“ wählt ein anderes Ziel, „Abspielen“ zeigt den Weg. [Ausprobieren](?mode=rangieren&rt=3+2+1)
- **Klammern prüfen:** Entscheide bei jedem Zeichen: push, pop, weiter oder Fehler. Unter „Text mit Klammern“ gibst du eigenen Text ein. [Ausprobieren](?mode=klammern&kt=%5Bx+%C2%B7+%7By+%2B+%28z%29%7D%5D)
- **Rückgängig:** Setze Formen und beobachte beide Stapel. [Ausprobieren](?mode=undo&uo=frei)
- **Drucker:** Wähle die Regel Schlange oder Stapel und tippe den nächsten Auftrag an. „Neue Aufträge“ gibt andere Daten. [Ausprobieren](?mode=drucker&dr=schlange&dz=4)
- **Umsetzung:** Wähle die Art und dann die Operation. Tippe den richtigen Platz an. [Ausprobieren](?mode=umsetzung&ib=stapelfeld&im=hh)
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antwort antippen oder eintragen, dann „Prüfen“. [Ausprobieren](?mode=ueben&qn=1)

Außer in „Rückgängig“ und „Üben“ nimmt „Zurück“ einen Schritt zurück. „Von vorn“ setzt die Ansicht zurück (nicht in „Üben“).

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „An jeden Wert im Stapel kommt man heran.“ | Nur der oberste lässt sich nehmen, bei der Schlange nur der vorderste. | [Antippen](?mode=grund&gm=hhhhh) |
| „Ein Stapel dreht die Reihenfolge immer nur um.“ | Wer zwischendurch herausnimmt, erzeugt andere Reihenfolgen, aber nicht alle. | [Rangieren](?mode=rangieren&rt=2+4+3+1) |
| „Für Klammern genügt das Zählen.“ | `([)]` hat gleich viele von jeder Art und ist trotzdem falsch. | [Über Kreuz](?mode=klammern&kt=%28%5B%29%5D) |
| „Nach einer neuen Aktion kann man Altes wiederholen.“ | Der Wiederholen-Stapel ist danach leer. | [Rückgängig](?mode=undo&uo=frei&um=uud) |
| „Der Stapel ist für den Drucker genauso gut.“ | Beim Stapel kann der erste Wartende sehr lange warten. | [Stapel-Drucker](?mode=drucker&dr=stapel&dz=1&ds=5) |
| „Beim `dequeue` müssen alle nachrücken.“ | Im Ringpuffer wandert nur der Anfang. | [Ring](?mode=umsetzung&ib=ring&im=hhhh&io=take) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Vier Zahlen liegen in Stapel und Schlange: nacheinander 46, 75, 11, 30. In welcher Reihenfolge kommen sie beim Leeren heraus? [Zu den Zahlen](?mode=grund&gm=hhhh&gz=1&_hide=1)

<details><summary>Lösung</summary>

Stapel: **30, 11, 75, 46**. Schlange: **46, 75, 11, 30**.

</details>

**2. Operationen verfolgen.** Ein Stapel ist leer. Es folgen: `push(4)`, `push(7)`, `pop()`, `push(2)`, `push(9)`, `pop()`, `pop()`. Welche Werte liefern die drei `pop()`? Was liegt danach im Stapel? Was wäre bei einer Schlange mit `enqueue` und `dequeue` anders? [Zum Ausprobieren](?mode=grund&gm=hh&gz=2&_hide=1)

<details><summary>Lösung</summary>

Stapel: **7, 9, 2**. Es bleibt die **4**. Die Schlange liefert **4, 7, 2**. Es bleibt die **9**.

</details>

**3. Rangieren.** Geht die Ausfahrt 2, 1, 4, 3? Wenn ja, gib die Züge an. [Zum Gleis](?mode=rangieren&rt=2+1+4+3&_hide=1)

<details><summary>Lösung</summary>

Ja: push, push, pop, pop, push, push, pop, pop. Die Wagen 2 und 1 kommen heraus, dann 4 und 3.

</details>

**4. Klammern.** Bei welchem Zeichen bricht die Prüfung von `((a + b) · [c - d)]` ab? Zähle ab 1 und zähle die Leerzeichen mit. Welche Art von Fehler ist es? [Zum Text](?mode=klammern&kt=%28%28a+%2B+b%29+%C2%B7+%5Bc+-+d%29%5D&_hide=1)

<details><summary>Lösung</summary>

Am **18. Zeichen**, einer `)`. Oben auf dem Stapel liegt `[`. Das ist ein **falsches Paar**.

</details>

**5. Rückgängig.** Das Bild zeigt Kreis, Quadrat, Dreieck. Die erste Form soll eine Raute werden, der Rest bleibt. Wie viele Klicks braucht man mindestens? [Zum Auftrag](?mode=undo&uo=erste&_hide=1)

<details><summary>Lösung</summary>

**6 Klicks:** dreimal Rückgängig, dann Raute, Quadrat, Dreieck. Die unterste Form liegt ganz unten im Stapel. Alles darüber muss vorher herunter.

</details>

**6. Wartezeit.** Fünf Aufträge kommen an (Minute, Seiten): A (0, 5), B (1, 2), C (3, 5), D (5, 1), E (6, 3). Der Drucker arbeitet als Schlange. Wie lange warten B und D? Wie groß ist die Wartezeit im Mittel? [Zum Drucker](?mode=drucker&dr=schlange&dz=2&_hide=1)

<details><summary>Lösung</summary>

A beginnt in Minute 0, B in 5, C in 7, D in 12, E in 13. B wartet 5 − 1 = **4**, D wartet 12 − 5 = **7** Minuten. Wartezeiten: 0, 4, 4, 7, 7. Mittel: 22 : 5 = **4,4** Minuten.

</details>

**Erhöhtes Niveau**

**7. Unmöglich?** Ist die Ausfahrt 4, 1, 3, 2 möglich? Begründe mit der Regel. [Zum Gleis](?mode=rangieren&rt=4+1+3+2&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Die Wagen 4, 1 und 3 stehen in der Reihenfolge c, a, b. Wenn 4 ausfährt, liegen 1, 2 und 3 im Gleis, 1 ganz unten. Die 1 kommt erst nach 2 und 3 heraus.

</details>

**8. Ring.** Ein Ring mit 6 Plätzen hat den Anfang a = 4 und n = 2 Werte. An welchen Index kommt der nächste Wert? Wo steht der hinterste Wert? [Zum Ring](?mode=umsetzung&ib=ring&im=hhhhhtttht&io=put&_hide=1)

<details><summary>Lösung</summary>

Nächster Platz: (4 + 2) % 6 = **0**. Der hinterste Wert steht an (4 + 2 − 1) % 6 = **5**.

</details>

**9. Aufwand.** Eine Schlange liegt im Feld, der vorderste Wert steht immer an Index 0. Es sind 50 Werte. Dreimal folgt `dequeue()`. Wie viele Verschiebungen sind es insgesamt? Wie viele wären es im Ring? [Zum Feld](?mode=umsetzung&ib=ruecken&im=hhhh&io=take&_hide=1)

<details><summary>Lösung</summary>

49 + 48 + 47 = **144** Verschiebungen. Im Ring **0**, nur der Anfang wandert.

</details>

**10. Transfer: eine Schlange aus zwei Stapeln.** Was gibt das Programm aus? Erkläre, warum es wie eine Schlange arbeitet.

```
ein = []
aus = []
ein.append(1)
ein.append(2)
ein.append(3)
while len(ein) > 0:
    aus.append(ein.pop())
print(aus.pop())
ein.append(4)
print(aus.pop())
print(aus.pop())
while len(ein) > 0:
    aus.append(ein.pop())
print(aus.pop())
```

<details><summary>Lösung</summary>

Ausgabe: **1, 2, 3, 4**. Das Umschütten dreht die Reihenfolge um. Wer zweimal umdreht, hat wieder die alte. Umgeschüttet wird nur, wenn `aus` leer ist.

</details>

**11. Transfer: Zurück und Vorwärts.** Ein Browser zeigt die Seite A. Du öffnest B, dann C. Du gehst zweimal „Zurück“, einmal „Vorwärts“ und öffnest dann D. Welche Seite siehst du? Was bringt „Vorwärts“ jetzt? [Zum Modell](?mode=undo&uo=frei&_hide=1)

<details><summary>Lösung</summary>

Du siehst **D**. Die Verläufe sind zwei Stapel. „Zurück“, „Zurück“ führt zu A, „Vorwärts“ zu B. Beim Öffnen von D wird der Vorwärts-Stapel geleert. „Vorwärts“ bewirkt also **nichts**. „Zurück“ führt zu B.

</details>

## Unplugged: Karten auf dem Tisch

**Stapel und Schlange:** Schreibt Zahlen auf Karten. Eine Gruppe legt sie aufeinander und nimmt nur die oberste. Eine zweite reiht sie auf und nimmt nur die vorderste. Vergleicht die Reihenfolgen. **Rangieren:** Zeichnet ein Gleis und ein Stapelgleis auf Papier. Nehmt vier Karten mit 1 bis 4. Findet heraus, welche der 24 Reihenfolgen gehen. Teilt euch die Arbeit auf. **Drucker:** Spielt Aufträge mit Zetteln nach, auf denen Ankunft und Seiten stehen.

## Grenzen des Modells

Die Regel „eine Seite dauert eine Minute“ ist eine Annahme. Echte Drucker und Betriebssysteme kennen Vorrang. Programme speichern beim Rückgängigmachen oft nur die Änderungen statt ganzer Bilder. Python hat für Schlangen eine eigene Struktur (`deque`). Mit `pop(0)` auf einer normalen Liste müssen alle Werte nachrücken. Hier wird der Aufbau selbst gezeigt. Das Feld mit 6 Plätzen und die Liste mit höchstens 6 Knoten passen ins Bild, echte Speicher sind viel größer.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 11 bis 13. „Stapel und Schlange“ und „Rangieren“ passen zum Einstieg, „Klammern prüfen“ und „Drucker“ zur Anwendung, „Umsetzung“ zur Vertiefung. **Verlauf:** Einstieg mit Teller und Kasse. Dann die Operationen mit Vorhersagen (Aufgaben 1, 2). Danach Rangieren und Klammern (3, 4, 7), Rückgängig und Drucker (5, 6). Zum Schluss Feld, Ring und Liste (8, 9, 10).

**Differenzierung:** Lernende mit wenig Vorwissen spielen mit Karten und rangieren mit 3 Wagen. Schnelle Gruppen begründen, warum es bei 4 Wagen genau 14 Reihenfolgen sind, oder schreiben eine Funktion, die für eine Schlange mit zwei Stapeln die Umschüttungen zählt.

**Hinweise:** Lassen Sie vor jedem Schritt voraussagen. Die Fehlvorstellungen aus der Tabelle lohnen ein kurzes Gespräch. Beim Drucker ist das Beispiel mit dem kleineren Mittelwert beim Stapel ein guter Anlass: Mittelwert und längste Wartezeit messen Verschiedenes. Unterscheiden Sie die Struktur (Regel LIFO oder FIFO) von der Umsetzung (Feld, Ring, Liste).

**Merksatz:** Beim Stapel kommt der Neueste zuerst. Bei der Schlange kommt der Älteste zuerst.
