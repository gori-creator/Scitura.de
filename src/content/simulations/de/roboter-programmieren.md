---
description: "Programmieren mit Blöcken und Text: Ein Roboter in der Miniwelt läuft, sammelt Münzen und malt Felder. Sequenz, Wiederholung (for und while), Verzweigung, Variablen, eigene Befehle mit Parameter, Testen in mehreren Welten, Fehlermeldungen lesen, Unplugged-Variante, Übungsaufgaben."
---

## Worum geht es?

Ein Staubsaugerroboter fährt durch die Wohnung, ein Lieferroboter findet den Weg durch das Lager. Beide tun **genau das, was ihr Programm sagt** – nicht mehr und nicht weniger. Ein **Programm** ist eine Folge von Anweisungen, die ein Rechner der Reihe nach abarbeitet. Hier steuerst du einen Roboter in einer **Miniwelt**: einem Gitter mit Wänden, Münzen, einem Zielfeld und Feldern, die gefärbt werden sollen. Der Roboter bewegt sich feldweise und dreht sich um 90°.

Du kannst das Programm aus **Blöcken** zusammenstecken oder als **Text** schreiben. Beides ist **dasselbe Programm**: Ändert man die Blöcke, ändert sich der Text, und umgekehrt. Die Textschreibweise ist an Python angelehnt, aber kein vollständiges Python.

Die Simulation hat vier Ansichten:

- **Programm bauen:** Welt, Editor, Start und Einzelschritte; das Ergebnis steht für jede Testwelt (✓ oder ✗).
- **Schritt für Schritt:** Das Programm als Text mit markierter Zeile, Variablentabelle (alter Wert → neuer Wert), Aufrufstapel und ein Satz zu jedem Schritt.
- **Welt bauen:** eigene Welt durch Antippen der Felder, bis 10 × 8, teilbar per Link.
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus: vorhersagen, was ein Programm tut, prüfen lassen und den Lösungsweg lesen.

### Die Befehle des Roboters

| Befehl | Wirkung | Wann gibt es einen Fehler? |
|---|---|---|
| `move()` | ein Feld in Blickrichtung vor | Wand oder Rand vor dem Roboter |
| `turn_left()` | Vierteldrehung nach links, Feld bleibt gleich | nie |
| `turn_right()` | Vierteldrehung nach rechts, Feld bleibt gleich | nie |
| `pick()` | Münze aufheben (in den Beutel) | keine Münze auf dem Feld |
| `put()` | Münze aus dem Beutel ablegen | Beutel leer |
| `paint()` | Feld färben | nie (ein gefärbtes Feld bleibt gefärbt) |

### Die Sensoren

Sensoren **fragen** etwas ab und liefern `True` (wahr) oder `False` (falsch). Sie verändern nichts.

| Sensor | Frage |
|---|---|
| `front_is_clear()` | Ist das Feld vor dem Roboter frei (keine Wand, kein Rand)? |
| `left_is_clear()`, `right_is_clear()` | Dasselbe links bzw. rechts vom Roboter |
| `on_coin()` | Liegt auf dem Feld eine Münze? |
| `on_goal()` | Steht der Roboter auf dem Zielfeld? |
| `is_painted()` | Ist das Feld schon gefärbt? |

Ein Level ist **gelöst**, wenn in **jeder** Testwelt das Ziel erreicht ist (Zielfeld erreicht, alle Münzen eingesammelt, genau die markierten Felder gefärbt oder die richtige Zahl ausgegeben) und dabei **kein Fehler** auftrat.

## Die Bausteine eines Programms

### Sequenz

Die einfachste Form: Anweisungen laufen **von oben nach unten**, jede genau einmal.

```
move()
move()
turn_left()
move()
```

### Wiederholung mit fester Zahl

Steht dasselbe mehrmals da, fasst man es zusammen. Der Block „repeat n“ heißt im Text `for i in range(n):`. Alles, was **eingerückt** darunter steht (4 Leerzeichen), gehört zum Körper der Schleife.

```
for i in range(4):
    move()
    turn_left()
    move()
    turn_right()
```

Die Zählvariable `i` läuft hier von 0 bis 3, der Körper wird 4-mal ausgeführt. Schleifen verschachteln sich: Im Level „Quadrat malen“ steht eine Schleife für die vier Seiten und darin eine für die drei Felder einer Seite.

### Bedingte Wiederholung

Oft weiß man vorher nicht, wie oft. Dann **prüft** `while` vor jedem Durchlauf eine Bedingung und wiederholt, **solange sie wahr ist**:

```
while front_is_clear():
    move()
```

Bei 3 freien Feldern vor dem Roboter wird die Bedingung 4-mal geprüft (3-mal wahr, einmal falsch), bei 5 Feldern 6-mal, bei 8 Feldern 9-mal: immer eine Prüfung mehr als Durchläufe.

### Verzweigung

`if` prüft **einmal** und führt den Block aus oder nicht. Mit `elif` und `else` entstehen weitere Fälle:

```
if right_is_clear():
    turn_right()
    move()
elif front_is_clear():
    move()
else:
    turn_left()
```

Die Zweige werden von oben nach unten geprüft; der erste, dessen Bedingung stimmt, wird ausgeführt, die übrigen werden übersprungen.

### Variablen als Zähler

Eine **Variable** ist ein benannter Speicherplatz. Mit `=` bekommt sie einen Wert zugewiesen:

```
count = 0
count = count + 1
```

`count = count + 1` ist **keine Gleichung** (die wäre falsch), sondern eine **Zuweisung**: Erst wird rechts gerechnet (alter Wert plus 1), dann wird das Ergebnis in `count` gespeichert. Die Variablentabelle im Ablauf zeigt das: der alte Wert durchgestrichen, ein Pfeil, der neue Wert. Gleichheit prüft man mit `==`.

### Eigene Befehle

Mit `def` legst du einen **neuen Befehl** fest. Das **führt noch nichts aus**: Der Roboter bewegt sich erst, wenn der Befehl **aufgerufen** wird. Ein Parameter in Klammern macht den Befehl flexibel:

```
def step(h):
    turn_left()
    for i in range(h):
        move()
    turn_right()
    move()

step(1)
step(2)
step(3)
```

Beim Aufruf `step(2)` springt der Ablauf in den Befehl hinein, `h` hat dabei den Wert 2; danach kehrt er hinter den Aufruf zurück. Der **Aufrufstapel** zeigt, wo man gerade ist, zum Beispiel „step (aufgerufen in Zeile 9)“ über „Hauptprogramm“. Eigene Befehle machen ein Programm kürzer und lesbarer; der Roboter führt trotzdem alle Einzelbefehle aus.

## Testen: In welchen Welten klappt es?

Ein Programm, das in **einer** Welt funktioniert, ist noch nicht richtig. In vielen Leveln ab Level 5 gibt es mehrere **Testwelten** (verschiedene Gänge, Münzen an anderen Stellen). Das Programm `for i in range(5): move()` besteht den Gang mit 5 freien Feldern und scheitert an den anderen: im kürzeren Gang stößt der Roboter an die Wand, im längeren bleibt er vor dem Ziel stehen. Erst `while front_is_clear():` passt zu jeder Länge. Gutes Testen heißt: **verschiedene und besondere Fälle** ausprobieren (kurzer Gang, langer Gang, keine Münze, viele Münzen).

## Fehlermeldungen lesen

Fehler sind **Hinweise, keine Strafe**. Die Meldung nennt die **Zeile** und den **Grund**:

| Meldung | Bedeutung |
|---|---|
| „Zeile 6: Vor dem Roboter ist eine Wand (Blick nach Osten). Er bleibt stehen.“ | Das sechste `move()` ging gegen Wand oder Rand. Der Block ist rot markiert. |
| „Zeile 3: Auf diesem Feld liegt keine Münze.“ | `pick()` ohne Münze; mit `if on_coin():` absichern. |
| „In Zeile 1 fehlt der Doppelpunkt am Ende der Zeile mit `while`.“ | Schreibfehler: wird gemeldet, **bevor** der Roboter losläuft. |
| „In Zeile 1 kenne ich den Namen „mvoe“ nicht … Meintest du „move“?“ | Tippfehler im Befehl. |
| „Angehalten nach 2000 Schritten (Schrittgrenze).“ | Eine Schleife hört nicht auf, etwa `while True:`. Prüfe, ob sich die Bedingung je ändert. |

Die Schrittgrenze ist eine **Schutzgrenze**: Sie beweist nicht, dass ein Programm unendlich läuft, sie bricht nur nach 2000 Schritten ab. Außerdem gilt: höchstens 50 verschachtelte Aufrufe und ein Programmtext im Link bis 4000 Zeichen.

## Blöcke und Text: dasselbe Programm

- Der Block „repeat n“ ist im Text `for i in range(n):`. Verschachtelte Schleifen heißen `i`, `j`, `k`.
- `range(n)` zählt **ab 0**: `range(5)` liefert 0, 1, 2, 3, 4. Fünf Durchläufe, aber der letzte Wert ist 4. Deshalb ergibt `count = count + i` über `range(5)` die Summe 0 + 1 + 2 + 3 + 4 = 10 und nicht 15.
- In Python bestimmt die **Einrückung** den Körper: je Ebene **4 Leerzeichen**, nach `if …:`, `while …:`, `for …:` und `def …:` steht ein Doppelpunkt. Zu wenig oder zu viel Einrückung ändert die Bedeutung oder erzeugt eine Fehlermeldung.
- In anderen Sprachen und in Struktogrammen sieht dasselbe anders aus (Klammern, `end`, Kästen); die Idee bleibt gleich.

## Typische Fehlvorstellungen

| Fehlvorstellung | Gegenbeispiel in der Simulation |
|---|---|
| „Der Roboter weiß, wohin er soll.“ | Fehlt eine Drehung, läuft er gegen die Wand: Er bleibt stehen, der Block ist rot, die Meldung nennt Zeile und Grund. |
| „Klappt es in einer Welt, ist es richtig.“ | Level 5 mit `range(5)`: Welt 2 ✓, Welt 1 und 3 ✗. |
| „`if` wiederholt, solange die Bedingung gilt.“ | Drei Münzen auf einem Feld: `if on_coin(): pick()` hebt **eine** auf, `while on_coin(): pick()` alle drei. |
| „`count = count + 1` ist eine falsche Gleichung.“ | Die Variablentabelle zeigt alter Wert → neuer Wert. |
| „Ein eigener Befehl läuft schon bei `def`.“ | Beim `def` steht „festgelegt (noch nicht ausgeführt)“, der Roboter bleibt stehen. |
| „Eine Schleife macht das Programm schneller.“ | Treppe: 5 statt 16 Blöcke, aber beide Programme führen 16 Befehle aus. |

## Ausprobieren

- [Level 1: geradeaus](?mode=bauen&lv=gerade&_hide=1): Das Startprogramm hat 2 Blöcke. Ergänze es.
- [Treppe mit repeat](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&ed=blocks&_hide=1): 5 Blöcke, 16 Befehle. Schalte [auf Text](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&ed=text&_hide=1) um.
- [Feste Zahl, nur eine Welt klappt](?mode=bauen&lv=bis-wand&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29&wv=2&_hide=1): Schau dir die Ergebnisse der drei Testwelten an.
- [Schleife bis zur Wand](?mode=bauen&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=3&_hide=1): besteht alle drei Welten.
- [if wiederholt nicht](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=if%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1): drei Münzen, ein `pick()`.
- [Zähler Schritt für Schritt](?mode=ablauf&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1): Beobachte die Variablentabelle.
- [Eigener Befehl im Aufrufstapel](?mode=ablauf&lv=stufen&prg=def%20step%28h%29%3A%7C%3Eturn_left%28%29%7C%3Efor%20i%20in%20range%28h%29%3A%7C%3E%3Emove%28%29%7C%3Eturn_right%28%29%7C%3Emove%28%29%7C%7Cstep%281%29%7Cstep%282%29%7Cstep%283%29&_hide=1): `step(1)`, `step(2)`, `step(3)`.
- [Labyrinth, Rechte-Hand-Regel](?mode=bauen&lv=labyrinth&prg=while%20not%20on_goal%28%29%3A%7C%3Eif%20right_is_clear%28%29%3A%7C%3E%3Eturn_right%28%29%7C%3E%3Emove%28%29%7C%3Eelif%20front_is_clear%28%29%3A%7C%3E%3Emove%28%29%7C%3Eelse%3A%7C%3E%3Eturn_left%28%29&_hide=1): dasselbe Programm in zwei Labyrinthen.
- [Endlosschleife](?mode=bauen&lv=frei&prg=while%20True%3A%7C%3Eturn_left%28%29&ed=text&_hide=1): Lies die Meldung zur Schrittgrenze.
- [Welt bauen](?mode=welt&ww=8&wh=5&_hide=1): eigene Welt, danach „Mit dieser Welt programmieren“.
- [Üben](?mode=ueben&qn=1&_hide=1): zwölf Aufgabenarten auf Grundniveau und erhöhtem Niveau.

## Aufgaben

**Grundniveau**

**1. Gerade aus.** Der Roboter steht links, das Ziel ist 5 Felder entfernt. Das Startprogramm hat 2-mal `move()`. Ergänze es und prüfe. [Level 1](?mode=bauen&lv=gerade&_hide=1)

<details>
<summary>Lösung</summary>

Es braucht 5-mal `move()`: also 3 weitere. Mit 4 Befehlen steht der Roboter einen Schritt vor dem Ziel, die Welt ist erst gelöst, wenn er **auf** dem Zielfeld steht.

</details>

**2. Wo steht der Roboter?** Der Roboter steht in Spalte 1, Zeile 2 (gezählt ab 0, oben links) und schaut nach Osten. Welche Lage hat er nach `move()`, `move()`, `turn_left()`, `move()`? [Zur Kontrolle](?mode=ablauf&lv=frei&w=....../....../.>..../....../......&prg=move%28%29%7Cmove%28%29%7Cturn_left%28%29%7Cmove%28%29&_hide=1)

<details>
<summary>Lösung</summary>

Zwei Felder nach Osten: Spalte 3, Zeile 2. Linksdrehung: Blick nach Norden. Ein Feld nach Norden: Zeile 1. Ergebnis: **Spalte 3, Zeile 1, Blick nach Norden**. Drehen ändert nur die Richtung, nicht das Feld.

</details>

**3. Dreimal links.** Der Roboter schaut nach Osten und führt dreimal `turn_left()` aus. Wohin schaut er? Welcher einzelne Befehl hätte dasselbe bewirkt? [Ausprobieren](?mode=ablauf&lv=frei&w=....../....../.>..../....../......&prg=turn_left%28%29%7Cturn_left%28%29%7Cturn_left%28%29&_hide=1)

<details>
<summary>Lösung</summary>

Osten → Norden → Westen → **Süden**. Dasselbe bewirkt ein einziges `turn_right()`.

</details>

**4. In welcher Zeile?** In Level 1 stehen sechs `move()` untereinander. Was meldet die Simulation, und was musst du ändern? [Programm ansehen](?mode=bauen&lv=gerade&prg=move%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29%7Cmove%28%29&_hide=1)

<details>
<summary>Lösung</summary>

„Zeile 6: Vor dem Roboter ist eine Wand (Blick nach Osten). Er bleibt stehen.“ Nach 5 Schritten steht der Roboter auf dem Ziel, das sechste `move()` geht über den Rand. Weil ein Fehler auftrat, gilt das Level nicht als gelöst. Lösung: das sechste `move()` löschen.

</details>

**5. Treppe: Blöcke und Befehle.** Vergleiche die Treppe mit `for i in range(4):` und als reine Folge von 16 Anweisungen. Wie viele Blöcke hat jedes Programm, wie viele Roboterbefehle werden ausgeführt? [Mit Schleife](?mode=bauen&lv=treppe&prg=for%20i%20in%20range%284%29%3A%7C%3Emove%28%29%7C%3Eturn_left%28%29%7C%3Emove%28%29%7C%3Eturn_right%28%29&_hide=1)

<details>
<summary>Lösung</summary>

Mit Schleife: 5 Blöcke (die Schleife und 4 Befehle darin), 16 ausgeführte Befehle (4 · 4). Als Folge: 16 Blöcke, 16 Befehle. Die Schleife macht das **Programm kürzer**, nicht den Ablauf schneller.

</details>

**6. Wie oft `move()`?** `for i in range(3):` mit zwei `move()` im Körper. Wie oft wird `move()` ausgeführt, und wo steht der Roboter am Ende, wenn er am linken Rand einer 8 Felder breiten Welt nach Osten schaut? [Zur Kontrolle](?mode=ablauf&lv=frei&w=%3E......./......../........&prg=for%20i%20in%20range%283%29%3A%7C%3Emove%28%29%7C%3Emove%28%29&_hide=1)

<details>
<summary>Lösung</summary>

3 · 2 = 6-mal. Der Roboter steht in Spalte 6 (ab 0 gezählt), Blick nach Osten.

</details>

**7. Eine Münze bleibt liegen.** Die Münzreihe hat 6 Münzen. Was passiert mit `for i in range(5):`, `move()`, `pick()`? [Ausprobieren](?mode=bauen&lv=muenzreihe&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29%7C%3Epick%28%29&_hide=1)

<details>
<summary>Lösung</summary>

Der Roboter sammelt 5 Münzen (10 Befehle), das Programm endet ohne Fehler, aber die Meldung lautet: „Programm fertig, aber noch nicht gelöst: Es liegt noch 1 Münze in der Welt.“ Nötig ist `range(6)`. Zähle die Durchläufe, nicht den letzten Wert von `i`.

</details>

**Erhöhtes Niveau**

**8. Wie oft wird geprüft?** Das Programm `while front_is_clear(): move()` läuft in Gängen mit 3, 5 und 8 freien Feldern. Wie oft wird `move()` ausgeführt, wie oft die Bedingung geprüft? [Level 5, Welt 1](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=1&_hide=1), [Welt 2](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=2&_hide=1), [Welt 3](?mode=ablauf&lv=bis-wand&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29&wv=3&_hide=1)

<details>
<summary>Lösung</summary>

`move()`: 3-, 5- und 8-mal. Bedingung: **4-, 6- und 9-mal**, denn nach dem letzten Schritt wird noch einmal geprüft und ist dann falsch. Die Zahl der Prüfungen ist immer um 1 größer als die der Durchläufe.

</details>

**9. Feste Zahl oder Sensor?** Prüfe `for i in range(5): move()` in allen drei Welten von Level 5. In welcher Welt klappt es, und was geht in den anderen schief? [Programm](?mode=bauen&lv=bis-wand&prg=for%20i%20in%20range%285%29%3A%7C%3Emove%28%29&wv=1&_hide=1)

<details>
<summary>Lösung</summary>

Welt 1 (3 freie Felder): ✗, in Zeile 2 steht der Roboter vor der Wand, nachdem er 3 Schritte gemacht hat. Welt 2 (5 freie Felder): ✓. Welt 3 (8 freie Felder): ✗, nach 5 Schritten ist das Programm zu Ende, der Roboter steht nicht auf dem Ziel. Das Programm passt **nur zufällig** zu einer Länge; mit `while front_is_clear():` klappen alle drei.

</details>

**10. if oder while?** Auf dem Feld des Roboters liegen 3 Münzen. Wie viele sammelt `if on_coin(): pick()` ein, wie viele `while on_coin(): pick()`? Wie oft wird jeweils die Bedingung geprüft? [if](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=if%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1), [while](?mode=ablauf&lv=frei&w=.3../....@1,0,E&prg=while%20on_coin%28%29%3A%7C%3Epick%28%29&_hide=1)

<details>
<summary>Lösung</summary>

`if`: 1 Münze, 1 Prüfung; 2 Münzen bleiben liegen. `while`: 3 Münzen, 4 Prüfungen (dreimal wahr, dann falsch). `if` prüft **einmal**, `while` prüft **immer wieder**.

</details>

**11. Münzen hier und da.** In Level 6 liegen die Münzen in jeder Welt woanders. Warum bricht `while front_is_clear(): move()` und dann `pick()` ab, und wie behebst du es? [Fehlerhaftes Programm](?mode=bauen&lv=luecken&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Epick%28%29&wv=1&_hide=1), [Musterlösung](?mode=bauen&lv=luecken&prg=while%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Epick%28%29&wv=1&_hide=1)

<details>
<summary>Lösung</summary>

Das erste Feld nach dem Start hat keine Münze: „Zeile 3: Auf diesem Feld liegt keine Münze.“ `pick()` darf nur aufgerufen werden, wenn eine Münze da ist. Lösung: `if on_coin():` vor `pick()`. Dann klappt es in allen drei Welten.

</details>

**12. Zähler.** In Level 8 gibt das Programm `count = 0`, `while front_is_clear():`, `move()`, `if on_coin(): count = count + 1`, am Ende `print(count)` die Zahl der Münzen aus. Was gibt es in Welt 1 aus? Was passiert, wenn `count = count + 1` nicht in der `if`-Verzweigung steht? [Richtig](?mode=ablauf&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Eif%20on_coin%28%29%3A%7C%3E%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1), [ohne if](?mode=bauen&lv=zaehlen&prg=count%20%3D%200%7Cwhile%20front_is_clear%28%29%3A%7C%3Emove%28%29%7C%3Ecount%20%3D%20count%20%2B%201%7Cprint%28count%29&wv=1&_hide=1)

<details>
<summary>Lösung</summary>

Welt 1 hat 4 Münzen: Ausgabe **4**. Ohne `if` wird bei jedem Schritt gezählt, also die Zahl der Schritte: Ausgabe **8**, erwartet 4. Das Programm läuft fehlerfrei und liefert trotzdem das falsche Ergebnis: Ein Programm kann „laufen“ und falsch sein.

</details>

**13. Summe.** Was gibt `count = 0`, `for i in range(5): count = count + i`, `print(count)` aus? Begründe mit der Variablentabelle. [Ablauf](?mode=ablauf&lv=frei&w=%3E.&prg=count%20%3D%200%7Cfor%20i%20in%20range%285%29%3A%7C%3Ecount%20%3D%20count%20%2B%20i%7Cprint%28count%29&_hide=1)

<details>
<summary>Lösung</summary>

`i` läuft von 0 bis 4, also wird 0 + 1 + 2 + 3 + 4 aufsummiert: Ausgabe **10**. Die Tabelle zeigt: `count` geht von 0 auf 0, 1, 3, 6 und zuletzt 10. Wer 1 bis 5 erwartet (Ergebnis 15), vergisst, dass `range` bei 0 beginnt.

</details>

**14. Wie weit läuft `go(n)`?** Mit `def go(n):` (Schleife mit `move()`) und den Aufrufen `go(1)`, `go(2)`, `go(3)`, `turn_right()`, `go(4)` startet der Roboter oben links und schaut nach Osten. Wie viele Felder läuft er, und wo steht er? [Ablauf](?mode=ablauf&lv=frei&w=%3E....../......./......./......./.......&prg=def%20go%28n%29%3A%7C%3Efor%20i%20in%20range%28n%29%3A%7C%3E%3Emove%28%29%7C%7Cgo%281%29%7Cgo%282%29%7Cgo%283%29%7Cturn_right%28%29%7Cgo%284%29&_hide=1)

<details>
<summary>Lösung</summary>

1 + 2 + 3 + 4 = **10 Felder**. Erst 6 nach Osten (Spalte 6), dann 4 nach Süden (Zeile 4): Er steht in Spalte 6, Zeile 4 und schaut nach Süden. Beim `def` selbst bewegt sich nichts; erst jeder Aufruf führt die Schleife aus.

</details>

**15. Quadrat.** Das Quadrat in Level 7 besteht aus vier Seiten zu je drei Feldern. Wie viele Felder werden gefärbt, wie viele Roboterbefehle und wie viele Blöcke hat die Lösung mit verschachtelten Schleifen? [Level 7](?mode=bauen&lv=quadrat&prg=for%20i%20in%20range%284%29%3A%7C%3Efor%20j%20in%20range%283%29%3A%7C%3E%3Epaint%28%29%7C%3E%3Emove%28%29%7C%3Eturn_right%28%29&ed=text&_hide=1)

<details>
<summary>Lösung</summary>

Gefärbt: 4 · 3 = **12 Felder** (der Rand eines 4 × 4-Quadrats; die Ecken zählen jeweils nur zu einer Seite). Befehle: 4 · (3 · `paint()` + 3 · `move()` + `turn_right()`) = 4 · 7 = **28**. Blöcke: 5 (zwei Schleifen, `paint`, `move`, `turn_right`).

</details>

**16. Immer weiter?** Was meldet die Simulation bei `while True: turn_left()`, und warum lautet die Meldung nicht „Das Programm hört nie auf“? [Ausprobieren](?mode=bauen&lv=frei&prg=while%20True%3A%7C%3Eturn_left%28%29&ed=text&_hide=1)

<details>
<summary>Lösung</summary>

„Angehalten nach 2000 Schritten (Schrittgrenze).“ Die Bedingung `True` ändert sich nie. Die Simulation bricht aus Schutz ab; sie beweist nicht, dass es endlos wäre, sie kann nur nach einer festen Zahl von Schritten aufhören. Abhilfe: eine Bedingung, die sich durch das Programm ändert, zum Beispiel `front_is_clear()`.

</details>

## Unplugged: ohne Rechner

Der Roboter lässt sich ohne Technik nachspielen.

1. Mit Kreppband oder Kreide ein Gitter auf den Boden kleben (etwa 6 × 5 Felder). Wände aus Stühlen oder Büchern, Münzen aus Papier, ein Zielfeld mit Karte.
2. **Pfeilkarten** vorbereiten: „vor“ (`move()`), „links“ (`turn_left()`), „rechts“ (`turn_right()`), dazu „aufheben“ und „ablegen“. Eine Karte „wiederhole 4-mal“ mit einer Klammer aus Kartenstreifen.
3. Eine Gruppe legt ein Programm als Kartenfolge. Eine **Person spielt den Roboter**, bekommt die Karten der Reihe nach vorgelesen und tut **genau** das, nichts anderes. Läuft sie gegen eine Wand, bleibt sie stehen und die Gruppe sagt die „Zeile“ (Kartennummer).
4. Wechsel: Wer den Roboter spielt, schreibt das nächste Programm. Zum Schluss dieselbe Aufgabe mit weniger Karten lösen (mit „wiederhole“).
5. Für Fortgeschrittene: Sensorkarten („Wand vor dir?“) und Verzweigungskarten. Die Roboter-Person antwortet nur mit „ja“ oder „nein“.

Wichtig ist, dass der „Roboter“ **nicht mitdenkt**: So wird sichtbar, dass jede Lücke im Programm zu einem Fehler führt.

## Für Lehrkräfte

**Einsatz:** Die Simulation passt für die Sekundarstufe I (Blöcke, Level 1 bis 6) und den Übergang zur Textprogrammierung (Text-Ansicht, Variablen, eigene Befehle, Ablauf mit Variablentabelle). Die Programme stehen im Link und werden beim Öffnen **nur gelesen, nicht ausgeführt**; so lassen sich fertige oder fehlerhafte Programme verteilen.

**Reihenfolge der Level:**

| Level | Idee |
|---|---|
| 1 Geradeaus, 2 Um die Ecke | Sequenz, Drehung ändert nur die Richtung |
| 3 Treppe, 4 Münzreihe | Wiederholung mit fester Zahl |
| 5 Bis zur Wand | bedingte Wiederholung, mehrere Testwelten |
| 6 Münzen hier und da | Verzweigung mit Sensor |
| 7 Quadrat malen | verschachtelte Schleifen |
| 8 Münzen zählen | Variable als Zähler |
| 9 Kehrt marsch, 10 Stufen | eigener Befehl, Parameter |
| 11 Labyrinth | `while` mit `if`, `elif`, `else` (Rechte-Hand-Regel) |
| 12 Freie Welt | eigene Aufgaben in selbst gebauten Welten |

**Differenzierung:** Das Grundniveau (Aufgaben 1 bis 7) arbeitet mit Blöcken und kleinen Vorhersagen. Wer schneller ist, wechselt in die Text-Ansicht und löst Aufgaben 8 bis 16. Leistungsstarke können in „Welt bauen“ eigene Aufgaben mit Testwelten erfinden, die ein `for` besteht und ein `while` nicht (oder umgekehrt). Unterstützung: Musterlösung und Startprogramm per Knopf, Einzelschritte im Ablauf, Unplugged-Variante vorab.

**Immer zuerst vorhersagen:** Erst auf Papier schätzen (Endposition, Zahl der Befehle, Ausgabe), dann ausführen. Das schärft das Bild vom Programm als genauer Vorschrift.

**Grenzen:** Die Lehrsprache ist eine kleine Python-nahe Teilmenge ohne Klassen und Bibliotheken. Die Miniwelt ist ein Gitter; echte Roboter haben Messfehler, Trägheit und Sensorrauschen.
