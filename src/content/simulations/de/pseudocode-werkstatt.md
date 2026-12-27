---
description: "Programmieren Schritt für Schritt in einer kleinen Python-nahen Sprache: Variablen, Verzweigung, Schleifen, Listen, Zeichenketten, Funktionen und Rekursion. Programm schreiben, Ablauf mit Tracetabelle, Variablen und Aufrufstapel verfolgen, mit Testfällen prüfen, Fehlermeldungen lesen, Unplugged-Variante und Übungsaufgaben."
---

## Worum geht es?

Ein Programm tut **genau das, was dasteht**, und zwar Zeile für Zeile. Wer ein Programm verstehen will, muss deshalb mitrechnen: Welchen Wert hat welche Variable, welche Bedingung wird geprüft, welche Zeile kommt als Nächstes? In dieser Werkstatt schreibst du kurze Programme in einer **Python-nahen Lehrsprache**, siehst jeden Schritt einzeln und prüfst Funktionen mit **Testfällen**.

Die Simulation hat vier Ansichten:

- **Programm schreiben:** Editor mit Text (oder Blöcken), Ausgabe, Fehlermeldung mit Zeile und Zähler für Zeilen und Schritte. Dazu gibt es Beispielprogramme zum Laden.
- **Schritt für Schritt:** Das Programm mit markierter Zeile, die **Tracetabelle**, die Variablen (alter Wert → neuer Wert), der **Aufrufstapel**, die Ausgabe und ein Satz zu jedem Schritt. Mit Vor, Zurück, Anfang, Ende oder Abspielen in fünf Tempostufen.
- **Testen:** Eine Übung mit Aufgabe, Funktionskopf und Testfällen (Aufruf → erwartet). Jeder Fall zeigt ✓ oder ✗ und den erhaltenen Wert; ein fehlschlagender Fall lässt sich im Ablauf ansehen.
- **Üben:** Vorhersageaufgaben auf zwei Niveaus; die Zahlen wechseln mit der Aufgabennummer, der Lösungsweg steht dabei.

Ändern kannst du ein Programm in „Programm schreiben“ und „Testen“; der **Aufruf nach dem Programm** (z. B. `max_value([3, 7, 2])`) wird danach ausgewertet, und sein Wert erscheint als „→ 7“.

## Die Sprache

Die Sprache ist eine **kleine, Python-nahe Teilmenge** mit eigenem Interpreter, **kein vollständiges Python**. Es gibt kein `input()` (Eingaben kommen als Parameter und Testfälle), keine Wörterbücher, keine Klassen und keine Module.

| Baustein | Schreibweise | Beispiel und Ergebnis |
|---|---|---|
| Zuweisung | `name = Ausdruck` | `x = 3` |
| Rechenzeichen | `+`, `-`, `*`, `/`, `//`, `%`, `**` | `7 / 2` ergibt `3.5`, `7 // 2` ergibt `3`, `7 % 2` ergibt `1`, `2 ** 10` ergibt `1024` |
| Vergleiche | `==`, `!=`, `<`, `<=`, `>`, `>=` | `3 < 5` ergibt `True` |
| Logik | `and`, `or`, `not`, `True`, `False`, `in` | `"e" in "Hello"` ergibt `True` |
| Verzweigung | `if …:`, `elif …:`, `else:` | nur der erste zutreffende Zweig läuft |
| Schleife mit Bedingung | `while …:` | prüft vor jedem Durchlauf |
| Zählschleife | `for i in range(n):`, `range(a, b)`, `range(a, b, schritt)` | `range(1, 5)` liefert 1, 2, 3, 4 |
| Schleife über Inhalte | `for x in liste:`, `for ch in text:` | jedes Element der Reihe nach |
| Abbruch | `break`, `continue` | `break` verlässt die Schleife |
| Liste | `[4, 9, 2]`, `f[0]`, `f[len(f) - 1]` | Index ab **0** |
| Listenmethoden | `f.append(x)`, `f.pop()`, `f.insert(i, x)`, `f.index(x)`, `f.count(x)` | `append` hängt hinten an, `pop` entfernt das letzte Element |
| Zeichenkette | `"Hallo"`, `s[0]`, `s + "!"`, `s.upper()`, `s.lower()` | Index ab 0, `+` verbindet Texte |
| Eingebaute Funktionen | `len`, `range`, `abs`, `min`, `max`, `sum`, `int`, `float`, `str`, `bool`, `round`, `list` | `len("Hallo")` ergibt `5` |
| Funktion | `def name(a, b):` und `return wert` | siehe unten |
| Ausgabe | `print(a, b)` | Werte durch Leerzeichen getrennt |

Zeilen im Block werden mit **4 Leerzeichen eingerückt**; nach `if`, `elif`, `else`, `while`, `for` und `def` steht ein Doppelpunkt. Ausgaben erscheinen **wie in Python**: Kommazahlen mit Punkt (`3.5`), Wahrheitswerte als `True` und `False`, „kein Wert“ als `None`, Texte in Listen mit Hochkomma (`['a', 'b']`). Im Fließtext dieser Seite steht dagegen das deutsche Dezimalkomma.

```
print(7 // 2, 7 % 2, -7 // 2, -7 % 2, 7 / 2, 2 ** 10, 4 / 2)
```

Ausgabe: `3 1 -4 1 3.5 1024 2.0`. Zwei Dinge fallen auf: `//` **rundet ab** (zur kleineren Zahl hin), darum ist `-7 // 2` gleich −4 und nicht −3, und `/` liefert immer eine Kommazahl, auch `4 / 2` ergibt `2.0`. Mit `round(2.5)` bekommst du 2, mit `round(3.5)` die 4: Python rundet bei genau .5 zur geraden Zahl.

## Variablen und Zuweisung

Eine **Variable** ist ein Name für einen Wert. Das Gleichheitszeichen heißt hier **Zuweisung**, keine Gleichung: Erst wird rechts gerechnet, dann wird das Ergebnis links gespeichert.

```
x = 3
x = x + 1
print(x)
```

Ausgabe: `4`. Als Gleichung wäre `x = x + 1` unsinnig; als Zuweisung heißt sie „nimm den alten Wert von `x`, rechne +1 und speichere ihn wieder in `x`“. Die Variablenliste im Ablauf zeigt es als **alter Wert → neuer Wert**: x war 3, bekommt jetzt 4.

Eine Variable **merkt sich den Wert, nicht die Rechnung**:

```
a = 3
b = a + 1
a = 10
print(a, b)
```

Ausgabe: `10 4`. Die Zeile `b = a + 1` wurde einmal ausgeführt, als `a` noch 3 war. Danach hängt `b` nicht mehr an `a`. Wer zwei Werte **tauschen** will, braucht einen Zwischenspeicher (`temp = a`, `a = b`, `b = temp`): Würde man einfach `a = b` und dann `b = a` schreiben, wären danach beide gleich.

## Verzweigung

`if` prüft **einmal** eine Bedingung. Mit `elif` und `else` kommen weitere Fälle dazu. Die Bedingungen werden **von oben nach unten** geprüft, und **nur der erste zutreffende Zweig** läuft.

```
points = 37
if points >= 45:
    grade = 1
elif points >= 38:
    grade = 2
elif points >= 30:
    grade = 3
else:
    grade = 4
print("Note", grade)
```

Ausgabe: `Note 3`. Bei 37 Punkten sind `37 >= 45` und `37 >= 38` falsch, `37 >= 30` ist wahr: Der dritte Zweig läuft, `else` wird nicht mehr geprüft. Bei genau 38 Punkten ergibt sich `Note 2`, bei 29 Punkten `Note 4`. **Randwerte** wie 38 sind die Stellen, an denen Fehler stecken (`>=` oder `>`?).

Die Reihenfolge zählt: Stünde `points >= 30` zuerst, würden auch 50 Punkte die Note 3 bekommen, denn der erste wahre Zweig gewinnt.

## Schleifen

**Zählschleife mit `range`.** `for i in range(1, 5)` lässt `i` die Werte 1, 2, 3, 4 annehmen. Die **untere Grenze gehört dazu, die obere nicht**. `range(5)` ist `range(0, 5)` und liefert 0, 1, 2, 3, 4: genau fünf Durchläufe. Allgemein hat `range(a, b)` genau `b − a` Werte (für b > a).

```
for i in range(1, 5):
    print(i)
```

Ausgabe: `1`, `2`, `3`, `4` (je eine Zeile). Mit drittem Wert wird die Schrittweite festgelegt: `range(2, 10, 3)` liefert 2, 5, 8.

**Schleife mit Bedingung.** `while` prüft die Bedingung **vor jedem Durchlauf** und wiederholt, solange sie wahr ist. Im Körper muss sich etwas ändern, das die Bedingung irgendwann falsch macht.

```
i = 3
while i > 0:
    print(i)
    i = i - 1
print("Start")
```

Ausgabe: `3`, `2`, `1`, `Start`. Die Bedingung wird **einmal öfter geprüft** als der Körper läuft: 4-mal geprüft (dreimal wahr, einmal falsch), 3 Durchläufe. Vergisst man `i = i - 1`, bleibt `i > 0` für immer wahr: eine **Endlosschleife**. Die Simulation hält dann nach 10000 Schritten an (mehr dazu im Abschnitt zur Fehlersuche).

**Schleife über Inhalte.** `for x in liste:` und `for ch in text:` durchlaufen jedes Element bzw. jedes Zeichen der Reihe nach, ohne Index.

**Abbruch mit `break`.** Es beendet die innerste Schleife sofort:

```
n = 51
while True:
    if n % 7 == 0:
        break
    n = n + 1
print(n)
```

Ausgabe: `56`, die erste durch 7 teilbare Zahl nach 50. `continue` überspringt den Rest des Durchlaufs und beginnt den nächsten.

**Verschachtelte Schleifen:** Bei `for n in range(2, 31)` mit innerer Schleife `for d in range(2, n)` startet die innere Schleife für jedes `n` von vorn. Das Beispiel „Primzahlen bis 30“ nutzt das und beendet die innere Schleife mit `break`, sobald ein Teiler gefunden ist.

Wie Verzweigungen und Schleifen als Zeichnung aussehen, zeigt [Struktogramm, Programmablaufplan und Pseudocode](../struktogramm/).

## Listen und Zeichenketten

Eine **Liste** hält mehrere Werte in fester Reihenfolge, `[4, 9, 2]`. Der **Index beginnt bei 0**: `f[0]` ist das erste Element, `f[len(f) - 1]` das letzte. Eine Liste mit 3 Elementen hat die Indizes 0, 1, 2; `f[3]` gibt es nicht. (Manche Struktogramme und Schulbücher zählen ab 1; die Simulation immer ab 0.)

```
f = [4, 9, 2]
f.append(7)
print(f, len(f))
print(f[0], f[len(f) - 1])
last = f.pop()
print(last, f)
```

Ausgabe: `[4, 9, 2, 7] 4`, dann `4 7`, dann `7 [4, 9, 2]`. `append` hängt hinten an, `pop()` entfernt das letzte Element und gibt es zurück, `len` zählt die Elemente.

Eine **Zeichenkette** (Text) verhält sich wie eine Folge von Zeichen: auch hier Index ab 0, `len` und Durchlaufen mit `for`.

```
s = "Hallo"
print(len(s), s[0], s[4])
print(s + "!", s.upper(), s.lower())
```

Ausgabe: `5 H o`, dann `Hallo! HALLO hallo`. `+` verbindet Texte; einen Text mit einer Zahl zu verbinden (`"a" + 1`) ist ein Fehler, `str(1)` macht aus der Zahl einen Text. Groß- und Kleinschreibung sind verschiedene Zeichen: `"A" == "a"` ist `False`.

Typisches Muster **Liste durchlaufen und eine Größe merken**: das Maximum.

```
numbers = [4, 9, 2, 7, 5]
best = numbers[0]
for x in numbers:
    if x > best:
        best = x
print("Maximum:", best)
```

Ausgabe: `Maximum: 9`. Startet man stattdessen mit `best = 0`, klappt es nur, wenn die Liste eine positive Zahl enthält.

## Funktionen, Rückgabewert und Aufrufstapel

Mit `def` legst du eine **Funktion** fest, ein benanntes Stück Programm mit **Parametern**. Beim `def` passiert noch nichts; erst der **Aufruf** führt die Zeilen aus. `return` beendet die Funktion und gibt einen Wert **an die Aufrufstelle zurück**.

**`print` ist nicht `return`.** `print` zeigt einen Wert nur an. Wer das Ergebnis weiterverwenden will, braucht `return`:

```
def double_p(n):
    print(n * 2)

x = double_p(4)
print(x)
```

Ausgabe: `8`, dann `None`. Die Funktion hat die 8 nur angezeigt; zurückgegeben hat sie nichts (`None`). Mit `return n * 2` statt `print(n * 2)` hätte `x` den Wert 8. Die Testfälle der Ansicht „Testen“ prüfen immer den **Rückgabewert**: Ein Startprogramm mit `print` zeigt „erhalten: None“, obwohl die richtige Zahl in der Ausgabe steht.

**Lokale Variablen.** Namen, die in der Funktion zugewiesen werden (auch die Parameter), gehören nur zu diesem Aufruf und verschwinden bei der Rückkehr. Eine gleichnamige Variable außerhalb bleibt unberührt:

```
def f(n):
    s = n * 2
    return s

s = 100
print(f(4), s)
```

Ausgabe: `8 100`. Das `s` in `f` und das `s` im Hauptprogramm sind zwei verschiedene Variablen; die Variablenliste im Ablauf führt sie getrennt (`s (f)` und `s`). Ruft man außerhalb ein nur in der Funktion angelegtes `s` ab, kommt die Fehlermeldung, dass der Name unbekannt ist.

**Aufrufstapel.** Ruft eine Funktion eine andere auf, entsteht eine neue **Ebene** über der alten. Erst wenn die obere Funktion mit `return` endet, wird die darunterliegende fortgesetzt. Der Stapel im Ablauf zeigt alle offenen Aufrufe mit ihren Argumenten.

**Rekursion** heißt: eine Funktion ruft sich selbst mit kleinerer Aufgabe auf, bis ein **Abbruchfall** erreicht ist.

```
def factorial(n):
    if n <= 1:
        return 1
    return n * factorial(n - 1)

print(factorial(4))
```

Ausgabe: `24`. Der Stapel wächst auf fünf Ebenen: Hauptprogramm, `factorial(4)`, `factorial(3)`, `factorial(2)`, `factorial(1)`. Dann wird er abgebaut, und die Rückgabewerte laufen nach unten: `factorial(1)` gibt 1 zurück, `factorial(2)` rechnet 2 · 1 = 2, `factorial(3)` rechnet 3 · 2 = 6, `factorial(4)` rechnet 4 · 6 = 24. Rekursion läuft also nicht im Kreis: Jeder Aufruf hat ein kleineres `n`. Fehlt der Abbruchfall, bricht die Simulation bei **Aufruftiefe 50** ab.

Als Beispiel für eine Funktion mit Schleife dient der **Euclidean algorithm** (auf Deutsch Euklidischer Algorithmus) für den größten gemeinsamen Teiler:

```
def gcd(a, b):
    while b != 0:
        r = a % b
        a = b
        b = r
    return a

print(gcd(48, 18))
```

Ausgabe: `6`. Die Paare (a, b) lauten nacheinander (48, 18), (18, 12), (12, 6), (6, 0); bei b = 0 endet die Schleife, und `a` = 6 wird zurückgegeben.

## Die Tracetabelle

Eine **Tracetabelle** (Ablaufprotokoll) hält fest, was ein Programm Schritt für Schritt tut. Man führt sie auf Papier so:

1. Schreibe das Programm mit **Zeilennummern** ab.
2. Zeichne eine Tabelle: eine Spalte für die **Zeile**, je eine für **jede Variable**, eine für die **Bedingung** (mit Ergebnis `True`/`False`) und eine für die **Ausgabe**.
3. Gehe die Zeilen genau in der Reihenfolge durch, in der der Rechner sie ausführt (bei Schleifen springst du zurück).
4. Trage bei jeder **Zuweisung** den **neuen Wert** der Variable ein, bei jeder Bedingung ihr Ergebnis, bei `print` den ausgegebenen Text. Leere Zellen heißen „unverändert“.

Das Programm „Summe mit while“ (die Zeilen sind nummeriert):

```
1  n = 5
2  i = 1
3  s = 0
4  while i <= n:
5      s = s + i
6      i = i + 1
7  print(s)
```

Die Tracetabelle (so führt die Simulation sie: eine Zeile je Zuweisung, Bedingung oder Ausgabe; in jeder Zeile steht nur, was sich ändert):

| Nr. | Zeile | n | i | s | Bedingung | Ausgabe |
|---|---|---|---|---|---|---|
| 1 | 1 | 5 | | | | |
| 2 | 2 | | 1 | | | |
| 3 | 3 | | | 0 | | |
| 4 | 4 | | | | `i <= n`: True | |
| 5 | 5 | | | 1 | | |
| 6 | 6 | | 2 | | | |
| 7 | 4 | | | | `i <= n`: True | |
| 8 | 5 | | | 3 | | |
| 9 | 6 | | 3 | | | |
| 10 | 4 | | | | `i <= n`: True | |
| 11 | 5 | | | 6 | | |
| 12 | 6 | | 4 | | | |
| 13 | 4 | | | | `i <= n`: True | |
| 14 | 5 | | | 10 | | |
| 15 | 6 | | 5 | | | |
| 16 | 4 | | | | `i <= n`: True | |
| 17 | 5 | | | 15 | | |
| 18 | 6 | | 6 | | | |
| 19 | 4 | | | | `i <= n`: False | |
| 20 | 7 | | | | | 15 |

Gelesen wird so: Fünfmal ist die Bedingung wahr (Zeilen 4, 7, 10, 13, 16 der Tabelle), `s` wächst 0 → 1 → 3 → 6 → 10 → 15, und `i` zählt bis 6. Beim sechsten Prüfen ist `6 <= 5` falsch, die Schleife endet, die Ausgabe ist **15** (= 1 + 2 + 3 + 4 + 5). Man sieht auch: Die Bedingung wird **6-mal** geprüft, der Körper läuft **5-mal**.

Kürzer geht es mit einer Tabelle je **Durchlauf**:

| Durchlauf | i (vor dem Durchlauf) | s (vorher) | s (nachher) |
|---|---|---|---|
| 1 | 1 | 0 | 1 |
| 2 | 2 | 1 | 3 |
| 3 | 3 | 3 | 6 |
| 4 | 4 | 6 | 10 |
| 5 | 5 | 10 | 15 |

Die ausführliche Tabelle kannst du jederzeit mit der Ansicht „Schritt für Schritt“ vergleichen: Sie zeigt dieselben Zeilen und markiert den aktuellen Schritt im Programm.

## Testen und Fehlersuche

**Testfälle.** Ein Testfall besteht aus einem **Aufruf** und dem **erwarteten Rückgabewert**, z. B. `sum_to(4)` → `10`. Jeder Fall läuft in einem frischen Interpreter: erst das Programm, dann der Aufruf. Verglichen wird die Textdarstellung des Rückgabewerts (`3.0` ist etwas anderes als `3`). Jeder Fall ist **bestanden** (✓), **falsch** (✗, mit „erwartet“ und „erhalten“) oder löst einen **Fehler** aus (mit Meldung und Zeile).

**Randfälle.** Ein Programm, das bei einem Beispiel stimmt, ist nicht richtig. Teste immer auch: **0**, **negative Zahlen**, **leere Liste**, **leeren Text**, **ein einziges Element**, die **Grenzwerte** einer Bedingung. Das Startprogramm von `max_value` mit `best = 0` besteht `max_value([3, 7, 2])` und `max_value([4])`, scheitert aber an `max_value([-5, -2, -9])`: erwartet −2, erhalten 0. Das Startprogramm von `sum_to` mit `range(1, n)` besteht nur den Fall `sum_to(0)`; bei `sum_to(4)` liefert es 6 statt 10.

Testfälle **zeigen Fehler, beweisen aber nicht die Richtigkeit**: Auch wenn alle Fälle bestanden sind, kann es einen Eingabewert geben, an dem das Programm scheitert. Je mehr verschiedene Fälle (vor allem Randfälle), desto besser.

**Fehlermeldungen lesen.** Die Meldung nennt die **Zeile** und sagt in ganzen Sätzen, was nicht geht. Gehe zu dieser Zeile, aber denke daran: Die eigentliche Ursache kann davor liegen.

| Programm | Meldung (sinngemäß) | Ursache |
|---|---|---|
| `print(x)` ohne vorherige Zuweisung | „In Zeile 1 kenne ich den Namen „x“ nicht.“ | Tippfehler oder fehlende Zuweisung |
| `if 3 > 2` ohne `:` | „In Zeile 1 fehlt der Doppelpunkt am Ende der Zeile mit `if`.“ | Schreibfehler, das Programm läuft gar nicht |
| `print(1 / 0)` | „In Zeile 1 wird durch null geteilt.“ | Teilung durch 0 |
| `print("a" + 1)` | „… lassen sich ein Text und eine ganze Zahl nicht durch „+“ verknüpfen.“ | Typen mischen; `str(1)` hilft |
| `marks[3]` bei 3 Elementen | „In Zeile 4 gibt es den Index 3 nicht: die Liste hat 3 Elemente, gültig sind 0 bis 2.“ | Index ab 0 vergessen |
| Funktion ohne Abbruchfall | „… mehr als 50 eigene Befehle gleichzeitig aufgerufen (Aufruftiefe). Fehlt ein Abbruch?“ | Rekursion ohne Basisfall |

**Schrittgrenze.** Damit eine Endlosschleife die Seite nicht blockiert, bricht die Simulation nach **10000 Schritten** ab. Die Meldung lautet: „Angehalten nach 10000 Schritten (Schrittgrenze). Vielleicht endet eine Schleife nie: Ändert sich ihre Bedingung?“ Das ist eine **Schutzgrenze, kein Beweis** für eine Endlosschleife: Auch ein sehr langes, aber endliches Programm würde so gestoppt. Das Beispiel „Endlosschleife“ (`while i < 5` ohne `i = i + 1`) zeigt den Fall.

**Fehler gezielt finden.** (1) Lies die Meldung und gehe zur genannten Zeile. (2) Rate nicht, sondern führe die Tracetabelle für den **kleinsten** fehlschlagenden Fall. (3) Vergleiche Zeile für Zeile den erwarteten mit dem tatsächlichen Wert; die erste Abweichung zeigt die Stelle. (4) Ändere **eine** Sache und teste alle Fälle erneut.

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „`x = x + 1` ist eine falsche Gleichung.“ | Die Variablenliste zeigt alter Wert → neuer Wert: „x war 3, bekommt jetzt 4“. |
| „`b = a + 1` merkt sich die Rechnung: Ändert sich `a`, ändert sich `b`.“ | Beispiel „Variablen und Zuweisung“: Nach `a = 10` bleibt `b` bei 4; nur eine Zeile mit Zuweisung ändert eine Variable. |
| „`range(1, 5)` geht bis 5.“ / „Listen beginnen bei Index 1.“ | Die Tracetabelle zeigt `i` = 1, 2, 3, 4. `liste[len(liste)]` meldet, dass der Index nicht existiert (Index ab 0). |
| „`print` in einer Funktion gibt das Ergebnis zurück.“ | Übung „Verdoppeln“: Das Startprogramm druckt; der Test zeigt „erhalten: None“. |
| „Ein Programm, das bei einem Beispiel stimmt, ist richtig.“ | `max_value` mit `best = 0` besteht `[3, 7, 2]` und scheitert an `[-5, -2, -9]`. |
| „Die Variable in der Funktion ist dieselbe wie außen.“ | Die Variablenliste trennt Hauptprogramm und Funktion; bei der Rückkehr verschwinden die lokalen Variablen. |
| „`7 // 2` ist 3,5“ und „`-7 // 2` ist −3“. | `7 // 2` ergibt 3, `7 / 2` ergibt `3.5`; `-7 // 2` ergibt −4, weil abgerundet wird. |
| „Rekursion läuft im Kreis.“ | `factorial(4)`: Der Stapel wächst auf fünf Ebenen und baut sich mit den Rückgabewerten 1, 2, 6, 24 wieder ab. |
| „Eine Schleife prüft ihre Bedingung nur am Anfang.“ | `while` prüft vor **jedem** Durchlauf: Bei „Summe mit while“ steht die Prüfung `i <= n` sechsmal in der Tracetabelle. |

## Ausprobieren

1. [Summe 1 + … + 5 mit while](?mode=schreiben&ex=summe&_hide=1): Starte das Beispiel und lies die Ausgabe (15). Ändere `n` auf 10 und sage vorher, was herauskommt (55).
2. [Tracetabelle: Summe Schritt für Schritt](?mode=ablauf&ex=summe&_hide=1): Gehe mit „Vor“ durch alle Schritte und vergleiche mit der Tabelle oben. Wann wird `s` geändert, wann `i`?
3. [Zuweisung ist keine Gleichung (Tausch)](?mode=ablauf&ex=variablen&_hide=1): Beobachte, dass `b` nach `a = 10` bei 4 bleibt, und wie der Tausch mit `temp` gelingt.
4. [range(1, 6): die 6 gehört nicht dazu](?mode=ablauf&ex=quadrate&_hide=1): Zähle die Durchläufe und lies die Werte von `i`.
5. [if, elif, else: nur ein Zweig läuft](?mode=ablauf&ex=noten&_hide=1): Welche Bedingungen werden geprüft? Wechsle dann zu „Programm schreiben“ und ändere `points` auf 38 und auf 29.
6. [Zeichenkette: Vokale zählen](?mode=ablauf&ex=vokale&_hide=1): Beobachte `count` und welches Zeichen gerade `ch` ist; die Ausgabe nennt auch erstes und letztes Zeichen.
7. [Funktionen: Aufrufstapel mit 3 Ebenen](?mode=ablauf&ex=funktion&_hide=1): Achte darauf, wie `area` auf den Stapel kommt und wieder verschwindet, und auf die Variablen jeder Ebene.
8. [Rekursion: factorial(4) mit 5 Ebenen](?mode=ablauf&ex=rekursion&_hide=1): Beobachte, wie der Stapel wächst und mit den Rückgabewerten 1, 2, 6, 24 abgebaut wird.
9. [Euclidean algorithm: gcd(48, 18) = 6](?mode=ablauf&ex=ggt&_hide=1): Verfolge die Paare (a, b); sie sollten dem Text oben entsprechen.
10. [Primzahlen bis 30 (verschachtelte Schleifen)](?mode=schreiben&ex=primzahlen&_hide=1): Zehn Primzahlen. Wo wirkt `break`?
11. [Fehler lesen: Index außerhalb](?mode=schreiben&ex=fehler&_hide=1): Lies die Meldung. Wie muss `range` lauten, damit das Programm läuft?
12. [Endlosschleife: angehalten nach 10000 Schritten](?mode=schreiben&ex=endlos&_hide=1): Lies die Meldung zur Schrittgrenze und ergänze die fehlende Zeile.
13. [Aufruf nach dem Programm: max_value](?mode=ablauf&ex=aufruf&cl=max_value%28%5B3%2C%207%2C%202%5D%29&_hide=1): Das Programm legt nur die Funktion fest, der Aufruf liefert „→ 7“. Ändere den Aufruf in `max_value([-5, -2, -9])`.
14. [Testen: best = 0 scheitert an negativen Zahlen](?mode=testen&ue=max_value&_hide=1): Welcher Fall schlägt fehl? Öffne ihn im Ablauf und behebe den Fehler.
15. [Testen: print ist nicht return](?mode=testen&ue=double&_hide=1): Was steht unter „erhalten“, und warum?
16. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1&_hide=1): sechs Arten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

**Grundniveau**

**1. Zuweisungen.** Was gibt das Programm aus? [Zur Kontrolle](?mode=ablauf&prg=a%20%3D%204%7Cb%20%3D%20a%20*%202%7Ca%20%3D%20a%20%2B%20b%7Cprint%28a%2C%20b%29&_hide=1)

```
a = 4
b = a * 2
a = a + b
print(a, b)
```

<details>
<summary>Lösung</summary>

`b = 4 * 2 = 8`, dann `a = 4 + 8 = 12`. Ausgabe: **12 8**. Die Variablenliste zeigt: `a` 4 → 12, `b` 8.

</details>

**2. Wie oft läuft die Schleife?** Wie oft läuft der Körper, und welche Werte haben `s` und `i` am Ende? [Zur Kontrolle](?mode=ablauf&prg=s%20%3D%200%7Ccount%20%3D%200%7Cfor%20i%20in%20range%283%2C%207%29%3A%7C%3Es%20%3D%20s%20%2B%20i%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%2C%20s%2C%20i%29&_hide=1)

```
s = 0
count = 0
for i in range(3, 7):
    s = s + i
    count = count + 1
print(count, s, i)
```

<details>
<summary>Lösung</summary>

`range(3, 7)` liefert 3, 4, 5, 6: **4 Durchläufe** (7 − 3). `s` wächst 0 → 3 → 7 → 12 → 18, `i` ist am Ende 6. Ausgabe: **4 18 6**. Wer 3 bis 7 aufsummiert (25), hat die obere Grenze mitgezählt.

</details>

**3. Ganzzahldivision und Rest.** Was gibt das Programm aus? [Zur Kontrolle](?mode=ablauf&prg=print%2823%20%2F%2F%204%2C%2023%20%25%204%2C%20-9%20%2F%2F%202%29&_hide=1)

```
print(23 // 4, 23 % 4, -9 // 2)
```

<details>
<summary>Lösung</summary>

23 = 5 · 4 + 3, also ist `23 // 4` gleich 5 und `23 % 4` gleich 3. `-9 / 2` wäre −4,5; `//` rundet **ab**, also auf −5. Ausgabe: **5 3 -5**.

</details>

**4. Wie oft wird halbiert?** Was gibt das Programm aus, wie oft wird die Bedingung geprüft? [Zur Kontrolle](?mode=ablauf&prg=n%20%3D%20100%7Ccount%20%3D%200%7Cwhile%20n%20%3E%2010%3A%7C%3En%20%3D%20n%20%2F%2F%202%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%2C%20n%29&_hide=1)

```
n = 100
count = 0
while n > 10:
    n = n // 2
    count = count + 1
print(count, n)
```

<details>
<summary>Lösung</summary>

`n` läuft 100 → 50 → 25 → 12 → 6. Bei 12 ist `12 > 10` noch wahr, bei 6 falsch: **4 Durchläufe**, die Bedingung wird **5-mal** geprüft. Ausgabe: **4 6**.

</details>

**5. Welcher Zweig?** Was gibt das Programm aus, und welche Bedingungen werden geprüft? [Zur Kontrolle](?mode=ablauf&prg=t%20%3D%2015%7Cif%20t%20%3E%2025%3A%7C%3Eprint%28%22heiss%22%29%7Celif%20t%20%3E%3D%2015%3A%7C%3Eprint%28%22mild%22%29%7Celse%3A%7C%3Eprint%28%22kalt%22%29&_hide=1)

```
t = 15
if t > 25:
    print("heiss")
elif t >= 15:
    print("mild")
else:
    print("kalt")
```

<details>
<summary>Lösung</summary>

`15 > 25` ist falsch, `15 >= 15` ist wahr: Ausgabe **mild**. Es werden zwei Bedingungen geprüft, `else` wird nicht erreicht. Bei `t = 14` käme „kalt“, bei 26 „heiss“: Der Randwert 15 gehört wegen `>=` zu „mild“.

</details>

**Erhöhtes Niveau**

**6. Zeichen an einem Index.** Was wird ausgegeben? [Zur Kontrolle](?mode=ablauf&prg=word%20%3D%20%22Programm%22%7Cprint%28word%5B3%5D%2C%20word%5Blen%28word%29%20-%201%5D%2C%20len%28word%29%29&_hide=1)

```
word = "Programm"
print(word[3], word[len(word) - 1], len(word))
```

<details>
<summary>Lösung</summary>

P(0) r(1) o(2) g(3) r(4) a(5) m(6) m(7): `word[3]` ist **g**, `len(word)` ist 8, `word[7]` ist das letzte Zeichen **m**. Ausgabe: **g m 8**. Mit `word[8]` bekäme man die Meldung, dass es den Index 8 nicht gibt.

</details>

**7. Liste verändern.** Was wird ausgegeben? [Zur Kontrolle](?mode=ablauf&prg=f%20%3D%20%5B5%2C%201%2C%204%5D%7Cf.append%282%29%7Cx%20%3D%20f.pop%28%29%7Cf.append%289%29%7Cprint%28x%2C%20f%2C%20len%28f%29%29&_hide=1)

```
f = [5, 1, 4]
f.append(2)
x = f.pop()
f.append(9)
print(x, f, len(f))
```

<details>
<summary>Lösung</summary>

Nach `append(2)`: `[5, 1, 4, 2]`. `pop()` entfernt das **letzte** Element, die 2, und gibt sie zurück: `x = 2`, `f = [5, 1, 4]`. Nach `append(9)`: `[5, 1, 4, 9]`. Ausgabe: **2 [5, 1, 4, 9] 4**.

</details>

**8. Rückgabewert.** Was gibt das Programm aus? [Zur Kontrolle](?mode=ablauf&prg=def%20f%28n%29%3A%7C%3Eif%20n%20%25%202%20%3D%3D%200%3A%7C%3E%3Ereturn%20n%20%2F%2F%202%7C%3Ereturn%203%20*%20n%20%2B%201%7C%7Cprint%28f%286%29%2C%20f%287%29%2C%20f%28f%285%29%29%29&_hide=1)

```
def f(n):
    if n % 2 == 0:
        return n // 2
    return 3 * n + 1

print(f(6), f(7), f(f(5)))
```

<details>
<summary>Lösung</summary>

`f(6)`: 6 ist gerade, also 6 // 2 = **3**. `f(7)`: ungerade, 3 · 7 + 1 = **22**. `f(f(5))`: `f(5)` = 16, dann `f(16)` = **8**. Ausgabe: **3 22 8**. Das zweite `return` wird nur erreicht, wenn das erste nicht greift.

</details>

**9. Fehlerzeile.** Was wird ausgegeben, welche Meldung erscheint, und wie behebst du den Fehler? [Zur Kontrolle](?mode=schreiben&prg=marks%20%3D%20%5B3%2C%201%2C%202%5D%7Ci%20%3D%200%7Cwhile%20i%20%3C%3D%20len%28marks%29%3A%7C%3Eprint%28marks%5Bi%5D%29%7C%3Ei%20%3D%20i%20%2B%201&_hide=1)

```
marks = [3, 1, 2]
i = 0
while i <= len(marks):
    print(marks[i])
    i = i + 1
```

<details>
<summary>Lösung</summary>

Ausgegeben werden `3`, `1`, `2`. Dann ist `i` gleich 3 und `3 <= 3` noch wahr: In Zeile 4 meldet die Simulation, dass es den Index 3 nicht gibt (die Liste hat 3 Elemente, gültig sind 0 bis 2). Lösung: `i < len(marks)` statt `<=`. Index ab 0: `len(marks)` selbst ist kein gültiger Index.

</details>

**10. Wert nach k Durchläufen.** Welchen Wert hat `s` nach dem dritten Durchlauf, was wird ausgegeben? [Zur Kontrolle](?mode=ablauf&prg=s%20%3D%201%7Cfor%20i%20in%20range%284%29%3A%7C%3Es%20%3D%20s%20*%202%20%2B%201%7Cprint%28s%29&_hide=1)

```
s = 1
for i in range(4):
    s = s * 2 + 1
print(s)
```

<details>
<summary>Lösung</summary>

`s` startet bei 1: nach dem 1. Durchlauf 3, nach dem 2. 7, nach dem **3. 15**, nach dem 4. 31. Ausgabe: **31**. In der Tracetabelle steht in der Spalte `s` die Folge 1, 3, 7, 15, 31.

</details>

**11. Zahl der Aufrufe.** Wie oft wird `fib` bei `fib(4)` aufgerufen, und was wird ausgegeben? [Zur Kontrolle](?mode=ablauf&prg=def%20fib%28n%29%3A%7C%3Eif%20n%20%3C%202%3A%7C%3E%3Ereturn%20n%7C%3Ereturn%20fib%28n%20-%201%29%20%2B%20fib%28n%20-%202%29%7C%7Cprint%28fib%284%29%29&_hide=1)

```
def fib(n):
    if n < 2:
        return n
    return fib(n - 1) + fib(n - 2)

print(fib(4))
```

<details>
<summary>Lösung</summary>

`fib(4)` ruft `fib(3)` und `fib(2)` auf, `fib(3)` ruft `fib(2)` und `fib(1)` auf, und jedes `fib(2)` ruft `fib(1)` und `fib(0)` auf. Zusammen: `fib(4)`, `fib(3)`, `fib(2)`, `fib(1)`, `fib(0)`, `fib(1)`, `fib(2)`, `fib(1)`, `fib(0)` = **9 Aufrufe**. Ausgabe: **3** (fib(3) + fib(2) = 2 + 1). Gleiche Teilaufgaben werden mehrfach gerechnet.

</details>

**12. Welche Testfälle besteht das Startprogramm?** `sum_to(n)` soll 1 + 2 + … + n zurückgeben. Das Startprogramm benutzt `range(1, n)`. Testfälle: `sum_to(4)` → 10, `sum_to(1)` → 1, `sum_to(0)` → 0, `sum_to(10)` → 55. Was erhält es, welche Fälle bestehen, und wie lautet die Korrektur? [Testen](?mode=testen&ue=sum_to&_hide=1)

<details>
<summary>Lösung</summary>

Erhalten: 6, 0, 0, 45. Nur `sum_to(0)` besteht. Bei `n = 4` fehlt die 4 (1 + 2 + 3 = 6): `range(1, n)` endet bei n − 1. Korrektur: `range(1, n + 1)`. Dass ein Fall besteht, heißt nicht, dass das Programm richtig ist.

</details>

**13. Euclidean algorithm von Hand.** Berechne `gcd(84, 36)` (Funktion siehe oben) mit einer Tabelle für `a`, `b`, `r` und prüfe in der Simulation. [Zur Kontrolle](?mode=ablauf&prg=def%20gcd%28a%2C%20b%29%3A%7C%3Ewhile%20b%20!%3D%200%3A%7C%3E%3Er%20%3D%20a%20%25%20b%7C%3E%3Ea%20%3D%20b%7C%3E%3Eb%20%3D%20r%7C%3Ereturn%20a%7C%7Cprint%28gcd%2884%2C%2036%29%29&_hide=1)

<details>
<summary>Lösung</summary>

(a, b) = (84, 36): `r = 84 % 36 = 12`. Dann (36, 12): `r = 0`. Dann (12, 0): Die Schleife endet, `return 12`. Ausgabe: **12**. Kontrolle: 84 = 7 · 12 und 36 = 3 · 12, und 7 und 3 haben keinen gemeinsamen Teiler.

</details>

## Unplugged: ohne Rechner

**Tracetabelle auf Papier.**

1. Gib jeder Gruppe ein kurzes Programm auf Papier (Zeilen nummeriert), z. B. die Summe mit `while` oder `count = 0` mit einer `for`-Schleife über `range(1, 5)`.
2. Die Gruppe zeichnet die Tabelle (Zeile, Variablen, Bedingung, Ausgabe) und füllt sie **nur mit Bleistift und Kopf** aus: eine Person „führt“ den Finger durchs Programm, eine schreibt.
3. Dann tauschen die Gruppen: Die zweite Gruppe sucht in der Tabelle der ersten Fehler. Zum Schluss wird mit der Ansicht „Schritt für Schritt“ verglichen.
4. Eine Variante: Ein Programm hat **einen eingebauten Fehler** (`range(1, n)` statt `range(1, n + 1)`). Wo weicht die Tabelle von der erwarteten Summe ab?

**Menschen spielen den Aufrufstapel.**

1. Jede Person ist eine **Ebene** (ein Aufruf). Eine Person spielt das Hauptprogramm, ihr Zettel: `print(factorial(4))`.
2. Das Hauptprogramm ruft `factorial(4)`: Es bekommt eine **neue Person** zugeteilt, die einen Zettel mit `n = 4` und der Funktion in die Hand nimmt und sich **vor** das Hauptprogramm stellt. Sie ruft `factorial(3)`, die nächste Person stellt sich wieder davor, und so weiter bis `factorial(1)`.
3. Die letzte Person kennt den Abbruchfall und ruft laut „**1**“. Sie setzt sich, die Person dahinter rechnet („2 mal 1“) und ruft „**2**“, dann „6“, dann „24“.
4. Fragen: Wie viele Personen stehen gleichzeitig da (5)? Wer hat welches `n`? Was passiert, wenn niemand den Abbruchfall kennt (der Stapel wird zu hoch)?

Wichtig ist, dass jede Person **nur ihre eigenen Variablen** kennt: So wird greifbar, was „lokale Variable“ bedeutet.

## Für Lehrkräfte

**Einsatz:** Die Simulation passt zum Einstieg in die Programmierung (Variablen, Verzweigung, Schleifen, Tracetabelle) und zur Vertiefung mit Listen, Zeichenketten, Funktionen, Rückgabewert, Rekursion und Testfällen. Sie ersetzt keine Entwicklungsumgebung: Die Sprache ist eine **kleine Python-nahe Teilmenge**, kein vollständiges Python. Eingaben (`input()`) gibt es nicht; sie ersetzen Parameter und Testfälle.

**Bezug zu Bildungsstandards:** Allgemein formuliert fördert die Simulation das Darstellen von Abläufen in einer Programmiersprache, das Lesen und Nachvollziehen fremder Programme (Tracetabelle), das Zerlegen von Aufgaben in Funktionen, das Testen und Fehlersuchen sowie das Erkennen von Schleifen- und Verzweigungsstrukturen.

**Reihenfolge:**

| Stufe | Inhalt | Beispiele und Aufgaben |
|---|---|---|
| Einstieg | Zuweisung, Tausch, Tracetabelle | „Variablen“, „Summe mit while“, Aufgabe 1 |
| Steuerung | `if`/`elif`/`else`, `for`, `while`, `range` | „Notenstufen“, „Quadratzahlen“, Aufgaben 2 bis 5 |
| Daten | Listen, Zeichenketten, Index ab 0 | „Maximum“, „Vokale zählen“, Aufgaben 6, 7 |
| Funktionen | `def`, `return`, Aufrufstapel, Rekursion | „Funktion“, „factorial“, „Euclidean algorithm“, Aufgaben 8, 11, 13 |
| Qualität | Testfälle, Randfälle, Fehlermeldungen | „Testen“, „Fehler lesen“, Aufgaben 9, 10, 12 |

**Differenzierung:** Das Grundniveau (Aufgaben 1 bis 5) arbeitet mit Vorhersagen kurzer Programme; wer weiterkommt, löst Aufgaben 6 bis 13 und schreibt in der Ansicht „Testen“ eigene Lösungen für die Übungen. Zur Unterstützung dienen Hinweis, Startprogramm und Musterlösung per Knopf, die Einzelschritte im Ablauf und die Unplugged-Variante vorab.

**Immer zuerst vorhersagen:** Erst auf Papier die Ausgabe schätzen oder die Tracetabelle führen, dann ausführen. Das schärft das Bild vom Programm als **genauer Vorschrift** und deckt Fehlvorstellungen (`range`, `//`, `print` und `return`) schnell auf.

**Geteilte Links:** Das Programm, das Beispiel, die Übung und der Aufruf stehen im Link. Beim Öffnen wird das Programm nur gelesen und in der Simulation mit Schrittgrenze gestartet; so lassen sich fertige oder fehlerhafte Programme verteilen („Finde den Fehler“) und Ergebnisse der Lernenden einsammeln. Das Programm im Link darf höchstens 4000 Zeichen haben.

**Grenzen des Modells:** Das Programm läuft höchstens 10000 Schritte, mit Aufruftiefe 50, Listen bis 1000 Elementen, Texten bis 1000 Zeichen und bis zu 500 Ausgabezeilen. Testfälle zeigen Fehler, beweisen aber nicht die Richtigkeit; die Schrittgrenze ist eine Schutzgrenze und kein Beweis für eine Endlosschleife.
