---
description: "Rekursion verstehen: Abbruchbedingung, Aufrufstapel, Euclidean Algorithm, Aufrufbaum mit Fibonacci, Tower of Hanoi, rekursive Grafik, Aufgaben."
---

## Eine Puppe in der Puppe

Du öffnest eine Matroschka. Darin steckt eine kleinere Puppe. Sie sieht fast gleich aus. Du öffnest auch diese. Wieder kommt eine kleinere. Irgendwann ist die Puppe so klein, dass man sie nicht mehr öffnen kann. Dann ist Schluss.

So arbeitet **Rekursion**: Eine Aufgabe wird auf dieselbe Aufgabe zurückgeführt, nur kleiner. Am Ende steht ein Fall, der so klein ist, dass die Antwort sofort feststeht.

Zwei Spiegel, die sich ansehen, zeigen auch Bild im Bild. Dort siehst du aber kein festes Ende. Ein Programm braucht eines.

[Die Fakultät am Aufrufstapel ansehen](?mode=stapel&pr=fakt&pn=4&st=8)

## Was ist Rekursion?

Eine Funktion heißt **rekursiv**, wenn sie sich selbst aufruft. Ein gutes Beispiel ist die **Fakultät**. 4! bedeutet 4 · 3 · 2 · 1 = 24. Man sieht: 4! = 4 · 3!.

```
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
```

Die Funktion hat zwei Teile:

- Die **Abbruchbedingung** (auch Basisfall): `if n <= 1: return 1`. Hier ist die Antwort sofort klar. Es folgt kein neuer Aufruf.
- Der **Rekursionsschritt**: `return n * factorial(n - 1)`. Die Funktion ruft sich selbst auf, aber mit einer **kleineren** Zahl.

Beides muss da sein. Jeder Aufruf muss dem Basisfall näher kommen.

[Programm Schritt für Schritt ab dem Anfang](?mode=stapel&pr=fakt&pn=4&st=0) · [Summe 1 + … + n](?mode=stapel&pr=summe&pn=5&st=0)

## Der Aufrufstapel

Ruft eine Funktion sich auf, ist der erste Aufruf noch nicht fertig. Er muss warten. Der Rechner merkt sich jeden offenen Aufruf in einem Kasten. Die Kästen liegen aufeinander wie Teller. Das ist der **Aufrufstapel**. Der neueste Aufruf liegt oben. Nur der oberste arbeitet.

Jeder Kasten hat **eigene Variablen**. Das n von `factorial(4)` bleibt 4, auch wenn `factorial(3)` mit n = 3 rechnet.

- Auf dem **Hinweg** kommen Kästen dazu, bis die Abbruchbedingung erfüllt ist.
- Auf dem **Rückweg** wird der oberste Kasten fertig. Er gibt seinen Wert zurück und verschwindet. Der Kasten darunter rechnet damit weiter.

**factorial(4) als Tabelle** (von oben nach unten: Hinweg; der Rückweg läuft von unten nach oben):

| Aufruf | n | wartet auf | gibt zurück |
|---|---|---|---|
| factorial(4) | 4 | 4 · factorial(3) | 4 · 6 = 24 |
| factorial(3) | 3 | 3 · factorial(2) | 3 · 2 = 6 |
| factorial(2) | 2 | 2 · factorial(1) | 2 · 1 = 2 |
| factorial(1) | 1 | nichts (Basisfall) | 1 |

Es sind 4 Aufrufe. Höchstens 4 sind gleichzeitig offen. Das Ergebnis ist 24.

[Der Stapel ist voll](?mode=stapel&pr=fakt&pn=4&st=7) · [Der Basisfall ist erreicht](?mode=stapel&pr=fakt&pn=4&st=8) · [Der erste Rückgabewert](?mode=stapel&pr=fakt&pn=4&st=9) · [Am Ende](?mode=stapel&pr=fakt&pn=4&st=9999)

### Ausgabe davor und danach

```
def wave(n):
    if n == 0:
        return
    print("down", n)
    wave(n - 1)
    print("up", n)

wave(2)
```

Die Ausgabe ist: `down 2`, `down 1`, `up 1`, `up 2`. Die Zeile **vor** dem Aufruf läuft auf dem Hinweg. Die Zeile **nach** dem Aufruf läuft erst auf dem Rückweg. Darum kommen die Zahlen dort in umgekehrter Reihenfolge.

[Die Welle mit n = 2](?mode=stapel&pr=welle&pn=2&st=0) · [Die fertige Ausgabe](?mode=stapel&pr=welle&pn=2&st=9999)

## Wenn etwas schiefgeht

Zwei Fehler sind typisch:

1. **Ohne Abbruchbedingung.** `factorial(1)` ruft `factorial(0)` auf, dann `factorial(-1)` und so weiter. [Ansehen](?mode=stapel&pr=fakt&ab=ohne&st=9999)
2. **Der Aufruf wird nicht kleiner.** Steht dort `factorial(n)` statt `factorial(n - 1)`, kommt man nie zum Basisfall. [Ansehen](?mode=stapel&pr=fakt&ab=gleich&st=9999)

In beiden Fällen wächst der Stapel immer weiter. Die Simulation hält an, wenn **50 Aufrufe** offen sind. Echtes Python hält normalerweise bei etwa **1000** an und meldet einen Fehler.

## Drei weitere Beispiele

### Euclidean Algorithm (Euklidischer Algorithmus)

Er sucht den **größten gemeinsamen Teiler** (ggT) zweier Zahlen. Er ist nach Euklid benannt. Die Zeichen `a % b` geben den **Rest** beim Teilen.

```
def gcd(a, b):
    if b == 0:
        return a
    return gcd(b, a % b)

print(gcd(48, 18))
```

gcd(48, 18) → gcd(18, 12) → gcd(12, 6) → gcd(6, 0) = **6**. Das sind 4 Aufrufe.

[Euclidean Algorithm ansehen](?mode=stapel&pr=ggt&pa=48&pb=18&st=0)

### Quersumme

Die **Quersumme** ist die Summe der Ziffern. `n % 10` ist die letzte Ziffer. `n // 10` ist die Zahl ohne diese Ziffer.

```
def digit_sum(n):
    if n < 10:
        return n
    return n % 10 + digit_sum(n // 10)
```

digit_sum(4729) = 9 + 2 + 7 + 4 = **22**. [Ansehen](?mode=stapel&pr=quer&pz=4729&st=0)

### Wort umdrehen

```
def reverse(s, i):
    if i == len(s):
        return ""
    return reverse(s, i + 1) + s[i]
```

Erst wird der Rest ab Stelle i + 1 umgedreht. Dann kommt der Buchstabe an Stelle i dahinter. Gezählt wird ab 0. Aus REGAL wird **LAGER**. [Ansehen](?mode=stapel&pr=wort&pt=REGAL&st=0)

## Der Aufrufbaum

Manche Funktionen rufen sich **zweimal** auf. Dann entsteht kein Turm, sondern ein **Baum** aus Aufrufen. Beispiel: die **Fibonacci-Zahlen** 0, 1, 1, 2, 3, 5, 8, 13. Jede ist die Summe der beiden vorigen.

```
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)
```

Im Baum von fib(5) kommt `fib(3)` zweimal vor und `fib(2)` dreimal. Dieselbe Arbeit wird wiederholt.

**Merken** (auf Englisch **Memoization**) heißt: Ein berechnetes Ergebnis wird in einer Liste gespeichert. Beim nächsten Mal wird nur nachgesehen.

| Aufruf | ohne Merken | mit Merken |
|---|---|---|
| fib(5) | 15 Aufrufe | 9 Aufrufe |
| fib(7) | 41 Aufrufe | 13 Aufrufe |

[fib(5) ohne Merken](?mode=baum&bp=fib&bn=5) · [fib(5) mit Merken](?mode=baum&bp=fib&bn=5&mm=1) · [fib(7) ohne Merken](?mode=baum&bp=fib&bn=7) · [fib(7) mit Merken](?mode=baum&bp=fib&bn=7&mm=1)

Bei größeren Zahlen wird der Unterschied riesig:

| n | 10 | 20 | 30 |
|---|---|---|---|
| ohne Merken | 177 | 21 891 | 2 692 537 |
| mit Merken | 19 | 39 | 59 |

Dafür gibt es Formeln. Ohne Merken sind es 2 · fib(n + 1) − 1 Aufrufe. Mit Merken sind es 2n − 1 (für n ≥ 2).

### Wege im Gitter

Du willst in einem Gitter 3 Felder nach rechts und 3 nach oben. Wie viele kürzeste Wege gibt es? Der letzte Schritt kam von links oder von unten. Also addiert man die Wege zu diesen beiden Nachbarn. Am Rand gibt es nur einen Weg. Bei 3 × 3 sind es **20 Wege**.

[Wege im Gitter 3 × 3](?mode=baum&bp=wege&ba=3&bb=3) · [Dasselbe mit Merken](?mode=baum&bp=wege&ba=3&bb=3&mm=1)

## Tower of Hanoi (Türme von Hanoi)

Es gibt drei Stäbe A, B und C. Auf A liegen Scheiben, unten die größte. Alle sollen nach C. Du bewegst immer nur die oberste Scheibe. Eine größere darf nie auf einer kleineren liegen.

Die Idee teilt die Aufgabe in **drei Teile**:

1. Den kleineren Turm (n − 1 Scheiben) von A nach B bringen.
2. Die größte Scheibe von A nach C legen.
3. Den kleineren Turm von B nach C bringen.

```
def hanoi(n, a, b, c):
    if n == 1:
        move(1, a, b)
        return
    hanoi(n - 1, a, c, b)
    move(n, a, b)
    hanoi(n - 1, c, b, a)

hanoi(3, "A", "C", "B")
```

Hier ist `b` immer das Ziel und `c` der Hilfsstab. Scheibe 1 ist die kleinste.

**Zahl der Züge:** T(n) sind die Züge für n Scheiben. Es ist T(1) = 1 und T(n) = 2 · T(n − 1) + 1. Daraus folgt **T(n) = 2ⁿ − 1**.

| Scheiben | 1 | 2 | 3 | 4 | 5 | 6 | 7 |
|---|---|---|---|---|---|---|---|
| Züge | 1 | 3 | 7 | 15 | 31 | 63 | 127 |

[Teil 1 ist fertig](?mode=hanoi&hn=3&hs=3) · [Die größte Scheibe zieht](?mode=hanoi&hn=3&hs=4) · [Von Anfang an](?mode=hanoi&hn=3&hs=0) · [Selbst spielen mit 4 Scheiben](?mode=hanoi&hm=selbst&hn=4)

Eine erzählte Geschichte: In einem Tempel sollen 64 Scheiben umgelegt werden. Danach endet die Welt. Bei einem Zug je Sekunde dauern die 2⁶⁴ − 1 Züge rund **585 Milliarden Jahre**.

## Rekursive Grafik

Auch Bilder lassen sich rekursiv zeichnen. Eine **Schildkröte** ist ein gedachter Zeichenstift. Sie läuft vorwärts und dreht sich. Die **Tiefe** t sagt, wie oft das Muster eingesetzt wird.

| Figur | Regel | Anzahl bei Tiefe t |
|---|---|---|
| Baum | ein Ast mit zwei kleineren Bäumen | 2ᵗ − 1 Äste |
| Koch-Kurve | jede Strecke wird zu vier Strecken | 4ᵗ Strecken |
| Sierpinski-Dreieck | ein Dreieck wird zu drei halb so großen | 3ᵗ Dreiecke |

Bei der Koch-Kurve ist jede neue Strecke ein Drittel so lang. Vier davon ergeben 4/3 der alten Länge. Nach t Stufen ist die Kurve (4/3)ᵗ-mal so lang. Drei Koch-Kurven an den Seiten eines Dreiecks ergeben die **Schneeflocke**. Die Figuren sind nach Koch und Sierpiński benannt.

[Baum](?mode=grafik&gf=baum&gt=7) · [Koch-Kurve, Tiefe 1](?mode=grafik&gf=koch&gt=1) · [Koch-Kurve, Tiefe 3](?mode=grafik&gf=koch&gt=3) · [Schneeflocke](?mode=grafik&gf=flocke&gt=3&gc=teil) · [Sierpinski-Dreieck](?mode=grafik&gf=dreieck&gt=4&gc=teil)

**Selbstähnlich** heißt: Ein Teil sieht aus wie das Ganze. In der Natur findet man das bei Farnen, Bäumen oder Romanesco, aber nur ungefähr und nur wenige Stufen weit. Ein **Fraktal** in der Mathematik hat unendlich viele Stufen. Ein Bild zeigt immer nur endlich viele.

## Rekursion und Schleife

Vieles geht auch mit einer **Schleife**. Die Fakultät zum Beispiel:

```
def factorial(n):
    result = 1
    for i in range(1, n + 1):
        result = result * i
    return result
```

| | Rekursion | Schleife |
|---|---|---|
| Speicher bei n! | wächst: n Kästen | bleibt klein: ein Aufruf |
| Aufwand bei n! | n Aufrufe | n Durchläufe |
| Speicher bei fib | höchstens n Aufrufe offen | zwei Zahlen und ein Zähler |
| Aufwand bei fib | bei fib(5) schon 15 Aufrufe | 5 Durchläufe bei fib(5) |
| Lesbarkeit | oft nah an der Definition | oft nah am Ablauf |

**Was passt wann?** Eine Schleife passt gut, wenn man Schritt für Schritt vorwärts rechnet. Rekursion passt gut, wenn die Aufgabe in kleinere Aufgaben derselben Art zerfällt, etwa beim Tower of Hanoi oder bei Bäumen.

Jede Rekursion lässt sich auch mit einer Schleife schreiben. Dann führt man den Stapel selbst, zum Beispiel in einer Liste:

```
stack = []
n = 4
while n > 1:
    stack.append(n)
    n = n - 1
result = 1
i = len(stack) - 1
while i >= 0:
    result = result * stack[i]
    i = i - 1
print(result)
```

[Fakultät vergleichen](?mode=vergleich&ip=fakt&in=5) · [Summe vergleichen](?mode=vergleich&ip=summe&in=5) · [Fibonacci vergleichen](?mode=vergleich&ip=fib&in=5)

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema: **Aufrufstapel** (Programme Schritt für Schritt), **Aufrufbaum** (doppelte Aufrufe und Merken), **Tower of Hanoi** (ansehen oder selbst spielen), **Grafik** (Figuren je Tiefe), **Rekursion und Schleife** (nebeneinander) und **Üben** (12 Aufgabenarten auf zwei Niveaus). [Zur ersten Übungsaufgabe](?mode=ueben&qn=1)

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Beim Aufruf springt das Programm an den Anfang wie in einer Schleife.“ | Jeder Aufruf ist ein neuer Kasten mit eigenem n. Die alten warten. | [Voller Stapel](?mode=stapel&pr=fakt&pn=4&st=7) |
| „Nach dem rekursiven Aufruf passiert nichts mehr.“ | Die Zeilen danach laufen auf dem Rückweg. | [Welle](?mode=stapel&pr=welle&pn=2&st=9999) |
| „Die Abbruchbedingung ist nur Vorsicht.“ | Ohne sie füllt sich der Stapel, bis angehalten wird. | [Ohne Abbruchbedingung](?mode=stapel&pr=fakt&ab=ohne&st=9999) |
| „Kurzer Code ist schneller Code.“ | fib(7) braucht 41 Aufrufe, mit Merken 13. | [Aufrufbaum](?mode=baum&bp=fib&bn=7) |
| „Rekursion ist immer schlechter als eine Schleife.“ Oder: immer besser. | Es kommt auf die Aufgabe an. | [Vergleich](?mode=vergleich&ip=fakt&in=5) und [Tower of Hanoi](?mode=hanoi&hn=3&hs=4) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Teile benennen.** Wo stehen bei `sum_to` die Abbruchbedingung und der Rekursionsschritt? [Zum Programm](?mode=stapel&pr=summe&pn=5&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Abbruchbedingung: `if n == 0: return 0`. Rekursionsschritt: `return n + sum_to(n - 1)`.
</details>

**2. Sag zuerst voraus.** Was liefert `power(4)`? Wie viele Aufrufe sind höchstens offen? [Zur Kontrolle](?mode=stapel&pr=potenz&pn=4&st=0&_hide=1)

<details>
<summary>Lösung</summary>

Ergebnis **16**. Offen sind höchstens **5** Aufrufe: power(4) bis power(0).
</details>

**3. Sag zuerst voraus.** Was gibt `wave(4)` aus, und in welcher Reihenfolge? [Zur Kontrolle](?mode=stapel&pr=welle&pn=4&st=0&_hide=1)

<details>
<summary>Lösung</summary>

down 4, down 3, down 2, down 1, up 1, up 2, up 3, up 4.
</details>

**4. Quersumme.** Schreibe alle Aufrufe von `digit_sum(5083)` auf und berechne das Ergebnis. [Zur Kontrolle](?mode=stapel&pr=quer&pz=5083&st=0&_hide=1)

<details>
<summary>Lösung</summary>

digit_sum(5083), digit_sum(508), digit_sum(50), digit_sum(5). Ergebnis: 3 + 8 + 0 + 5 = **16**.
</details>

**5. Züge zählen.** Wie viele Züge braucht man mindestens für 4 Scheiben? Rechne mit dem Wert für 3 Scheiben. [Zur Kontrolle](?mode=hanoi&hn=4&hs=0&_hide=1)

<details>
<summary>Lösung</summary>

7 + 1 + 7 = **15**.
</details>

**6. Strecken zählen.** Wie viele Strecken hat die Koch-Kurve bei Tiefe 4? [Zur Kontrolle](?mode=grafik&gf=koch&gt=4&_hide=1)

<details>
<summary>Lösung</summary>

4 · 4 · 4 · 4 = **256**.
</details>

**7. Funktion reparieren.** Die Funktion soll 1 + 2 + … + n liefern. Sie hat Fehler. [Zur Aufgabe](?mode=ueben&qn=12&_hide=1)

<details>
<summary>Lösung</summary>

Beim Basisfall muss `return 0` stehen. Der Aufruf muss `f(n - 1)` sein: `return n + f(n - 1)`.
</details>

**Erhöhtes Niveau**

**8. Euclidean Algorithm.** Führe `gcd(100, 36)` von Hand aus. Wie viele Aufrufe sind es? [Zur Kontrolle](?mode=stapel&pr=ggt&pa=100&pb=36&st=0&_hide=1)

<details>
<summary>Lösung</summary>

gcd(100, 36) → gcd(36, 28) → gcd(28, 8) → gcd(8, 4) → gcd(4, 0). Ergebnis **4**, **5** Aufrufe.
</details>

**9. Sag zuerst voraus.** Wie viele Aufrufe braucht `fib(6)` ohne Merken? Wie viele mit Merken? [Zur Kontrolle](?mode=baum&bp=fib&bn=6&_hide=1)

<details>
<summary>Lösung</summary>

Ohne Merken **25** (1 + 15 + 9). Mit Merken **11** (2 · 6 − 1).
</details>

**10. Gitter.** Wie viele kürzeste Wege gibt es bei 2 Feldern nach rechts und 2 nach oben? Zeichne den Aufrufbaum. [Zur Kontrolle](?mode=baum&bp=wege&ba=2&bb=2&_hide=1)

<details>
<summary>Lösung</summary>

**6 Wege**. Der Baum hat **11** Aufrufe.
</details>

**11. Formel begründen.** Begründe T(n) = 2 · T(n − 1) + 1. Berechne T(7) und T(10). [Zu 7 Scheiben](?mode=hanoi&hn=7&hs=0&_hide=1)

<details>
<summary>Lösung</summary>

Der kleine Turm wird zweimal versetzt, die größte Scheibe einmal. T(7) = 2⁷ − 1 = **127**. T(10) = 2¹⁰ − 1 = **1023**.
</details>

**12. Schreiben.** Schreibe `digits(n)`. Die Funktion soll zählen, wie viele Ziffern n hat. Nutze `n // 10`. Vergleiche mit der Quersumme. [Zur Quersumme](?mode=stapel&pr=quer&pz=4085&st=0&_hide=1)

<details>
<summary>Lösung</summary>

```
def digits(n):
    if n < 10:
        return 1
    return 1 + digits(n // 10)
```

digits(4085) = **4**.
</details>

**13. Länge.** Die Koch-Kurve ist bei Tiefe 0 genau 81 lang. Wie lang ist sie bei Tiefe 3? [Zur Kontrolle](?mode=grafik&gf=koch&gt=3&_hide=1)

<details>
<summary>Lösung</summary>

81 · (4/3)³ = 81 · 64 / 27 = **192**.
</details>

**14. Speicher vergleichen.** `sum_to(8)`: Wie viele Aufrufe sind höchstens offen? Wie viele Durchläufe braucht die Schleife? [Zur Kontrolle](?mode=vergleich&ip=summe&in=8&is=0&_hide=1)

<details>
<summary>Lösung</summary>

Rekursion: **9** offene Aufrufe (n = 8 bis 0). Schleife: **8** Durchläufe in einem einzigen Aufruf.
</details>

## Unplugged: Der Menschen-Stapel

Eine Person fragt: „Was ist 4!?“ Sie kann nur antworten, wenn sie 3! kennt. Also fragt sie die nächste Person und wartet. So geht es weiter bis 1!. Die letzte Person antwortet sofort. Dann wandern die Antworten zurück. Jede multipliziert mit ihrer eigenen Zahl. Wer wartet, bleibt stehen. So sieht man den Stapel wachsen und schrumpfen. Den Tower of Hanoi kann man mit verschieden großen Büchern oder Pappscheiben spielen.

## Grenzen des Modells

- Echte Rechner haben viel Platz auf dem Stapel, aber nicht unbegrenzt. Die Grenze von 50 Aufrufen dient nur der Übersicht.
- Manche Sprachen verwandeln einfache Rekursion beim Übersetzen in eine Schleife. Python tut das nicht.
- Die Lehrsprache ähnelt Python, ist aber nur ein kleiner Teil davon.
- Gezählt werden Aufrufe, Züge und Strecken, keine Zeiten. Echte Zeiten hängen vom Gerät ab.
- Fraktale haben in der Mathematik unendlich viele Stufen, ein Bild nur endlich viele.

## Für Lehrkräfte

**Einsatz:** Gedacht für Klasse 10 bis 13. Abbruchbedingung, Aufrufstapel und Tower of Hanoi eignen sich zum Einstieg. Aufrufbaum, Memoization, Aufwand und Umschreiben in eine Schleife eignen sich zur Vertiefung.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Analysieren und Entwerfen von Algorithmen, das Verfolgen von Programmabläufen, das Vergleichen von Lösungen nach Aufwand und Speicher und das Begründen mit Formeln.

**Verlauf:** Matroschka und factorial (Aufgaben 1, 2), dann Ausgabe davor und danach (3, 4). Danach Tower of Hanoi (5, 11) und Aufrufbaum (9, 10). Zum Schluss Vergleich mit der Schleife (14), Schreiben und Reparieren (7, 12).

**Differenzierung:** Gruppen mit wenig Vorwissen spielen den Menschen-Stapel und lösen Hanoi mit 3 Scheiben. Schnelle Gruppen schreiben eine Rekursion in eine Schleife mit eigenem Stapel um und begründen 2 · fib(n + 1) − 1.

**Merksatz:** Eine rekursive Funktion braucht eine Abbruchbedingung und einen Aufruf mit einer kleineren Aufgabe. Offene Aufrufe warten auf dem Aufrufstapel.
