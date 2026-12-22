---
description: "Struktogramm, Programmablaufplan und Pseudocode: denselben Algorithmus dreimal lesen, Schritt für Schritt ausführen, aus Bausteinen bauen und üben."
---

## Die Fahrkarte am Schalter

Am Schalter gilt: Unter 14 Jahren kostet die Fahrkarte 2 Euro, sonst 3 Euro. Du kannst diese Regel als Satz sagen, als Programmzeilen schreiben oder als Bild zeichnen. Der Ablauf bleibt dabei derselbe.

Ein **Algorithmus** ist eine eindeutige Folge von Schritten, die eine Aufgabe löst. Hier lernst du drei Arten, ihn aufzuschreiben.

[Drei Darstellungen vergleichen](?mode=formen&fa=fahrkarte&fp=2) · [Schritt für Schritt ausführen](?mode=ablauf&fa=euclid&ea=12&eb=8) · [Selbst bauen](?mode=bauen&bn=1) · [Üben](?mode=ueben&qn=1)

## Drei Darstellungen

- **Pseudocode** schreibt den Algorithmus als Zeilen, ähnlich wie ein Programm. Er muss nicht auf einem Computer laufen. Die Zeilen hier sind nah an Python.
- Ein **Struktogramm** (nach Nassi und Shneiderman, DIN 66261) besteht aus Kästen, die ineinander liegen. Es gibt keine Pfeile.
- Ein **Programmablaufplan** (kurz PAP, Sinnbilder nach DIN 66001) verbindet Sinnbilder mit Pfeilen.

[Euclidean Algorithm in allen drei Formen](?mode=formen&fa=euclid&fp=2) · [Heizung](?mode=formen&fa=heizung&fp=4) · [Countdown](?mode=formen&fa=countdown&fp=2)

### Die Sinnbilder

| Baustein | Pseudocode | Struktogramm | Programmablaufplan |
|---|---|---|---|
| Start und Ende | keine eigene Zeile | oberer und unterer Rand | abgerundeter Kasten |
| Eingabe | `# Eingabe: n` | einfacher Block | Parallelogramm |
| Ausgabe | `print(s)` | einfacher Block | Parallelogramm |
| Anweisung | `s = s + i` | einfacher Block | Rechteck |
| Verzweigung | `if …:` und `else:` | Dreieck mit zwei Spalten | Raute mit „ja“ und „nein“ |
| Schleife | `while …:` oder `for …:` | Balken links um den Körper | Raute mit Pfeil zurück |

So zeichnet die Simulation:

- Bei Verzweigungen steht **„ja“ links** und **„nein“ rechts**.
- `elif` ist eine weitere Verzweigung im **Nein-Zweig**.
- Die Zählschleife erscheint im Programmablaufplan als Raute **„i in range(…)?“**. Solange es noch einen Wert gibt, läuft der Körper. Andere Bücher zeichnen Startwert, Prüfung und Erhöhen als einzelne Sinnbilder.
- Viele Struktogramme schreiben Eingabe und Ausgabe als normalen Block. So auch hier.

## Sequenz, Verzweigung, Schleife

Aus drei Grundbausteinen kannst du jeden Algorithmus zusammensetzen.

### Sequenz

Eine **Sequenz** ist eine Folge von Anweisungen. Sie laufen nacheinander, von oben nach unten. Die Reihenfolge zählt.

```
# Eingabe: a, b
u = 2 * (a + b)
f = a * b
print(u)
print(f)
```

Für a = 12 und b = 8 ist die Ausgabe 40 und 96. [Rechteck ansehen](?mode=ablauf&fa=rechteck&ea=12&eb=8)

### Verzweigung

Eine **Verzweigung** wählt nach einer Bedingung einen Weg. Genau ein Zweig läuft.

- **Zweiseitig:** `if` mit `else`. Die Fahrkarte ist so ein Fall.
- **Einseitig:** `if` ohne `else`. Im Nein-Zweig steht nichts. Beim Vielfache-Zählen wird nur dann gezählt, wenn die Zahl teilbar ist.
- **Verschachtelt:** In einem Zweig steckt eine weitere Verzweigung.

Die Heizung hat drei Stufen und braucht zwei Verzweigungen:

```
# Eingabe: grad
if grad < 10:
    h = 5
elif grad < 18:
    h = 3
else:
    h = 1
print(h)
```

Die zweite Bedingung wird nur geprüft, wenn die erste falsch war. Bei 12 Grad ist das Ergebnis Stufe 3.

[Heizung bei 12 Grad](?mode=ablauf&fa=heizung&ea=12&eb=8) · [Als Programmablaufplan](?mode=ablauf&fa=heizung&ea=12&eb=8&fd=pap) · [Einseitig: Vielfache](?mode=formen&fa=vielfache&fp=4)

### Schleife

Eine **Schleife** wiederholt ihren **Körper**. Die Simulation zeigt zwei Arten.

- Die **kopfgesteuerte Schleife** (`while`) prüft **vor** jedem Durchlauf. Ist die Bedingung gleich am Anfang falsch, läuft der Körper nie.
- Die **Zählschleife** (`for`) zählt selbst mit. `range(1, n + 1)` liefert die Zahlen von 1 bis n. Die obere Grenze gehört nicht dazu.

[Countdown ab 4](?mode=ablauf&fa=countdown&ea=4&eb=8) · [Countdown ab 0: nur „Start“](?mode=ablauf&fa=countdown&ea=0&eb=8) · [Zählschleife: Summe](?mode=ablauf&fa=summe&ea=5&eb=8)

### Zwei weitere Formen (nur im Text)

Die Lehrsprache der Simulation kennt sie nicht. Du solltest sie trotzdem erkennen.

**Fußgesteuerte Schleife:** Erst läuft der Körper, dann wird geprüft. Er läuft also **mindestens einmal**. Im Struktogramm steht die Bedingung unten unter dem Körper. Im Programmablaufplan kommt die Raute nach dem Körper. Achte darauf, ob dort „solange“ oder „bis“ steht: „bis“ beschreibt, wann die Schleife endet.

So ahmst du sie mit `while` nach. Du schreibst den Körper einmal vor die Schleife:

```
zahl = 7
zahl = zahl - 3
while zahl > 0:
    zahl = zahl - 3
print(zahl)
```

**Mehrfachauswahl:** Ein Wert wählt zwischen vielen Fällen, etwa die Note 1 bis 6. Im Struktogramm stehen dafür mehrere Spalten nebeneinander. In der Lehrsprache nimmst du eine Kette mit `if`, `elif` und `else`.

## Die Belegungstabelle

Eine **Belegungstabelle** (auch Tracetabelle) hält fest, welchen Wert jede Variable nach jedem Schritt hat. Prüfst du einen Algorithmus so mit Stift und Papier, heißt das **Schreibtischtest**.

Der **Euclidean Algorithm** bestimmt den größten gemeinsamen Teiler (ggT) von a und b:

```
# Eingabe: a, b
while b != 0:
    r = a % b
    a = b
    b = r
print(a)
```

`a % b` ist der Rest beim Teilen von a durch b. Für a = 12 und b = 8 sieht die Tabelle in der Ansicht „Ausführen“ so aus. Ein Punkt und Fettdruck markieren den neuen Wert.

| Schritt | a | b | r | Prüfung | Ausgabe |
|---|---|---|---|---|---|
| 1 | **• 12** | **• 8** | | | |
| 2 | 12 | 8 | | ja | |
| 3 | 12 | 8 | **• 4** | | |
| 4 | **• 8** | 8 | 4 | | |
| 5 | 8 | **• 4** | 4 | | |
| 6 | 8 | 4 | 4 | ja | |
| 7 | 8 | 4 | **• 0** | | |
| 8 | **• 4** | 4 | 0 | | |
| 9 | 4 | **• 0** | 0 | | |
| 10 | 4 | 0 | 0 | nein | |
| 11 | 4 | 0 | 0 | | 4 |

Der Körper läuft **zweimal**, die Bedingung wird **dreimal** geprüft. Bei `while` und `for` gilt hier: **Prüfungen = Durchläufe + 1**, denn die letzte Prüfung ergibt „nein“.

[Von vorn](?mode=ablauf&fa=euclid&ea=12&eb=8) · [Nach dem ersten Durchlauf](?mode=ablauf&fa=euclid&ea=12&eb=8&as=5) · [Letzte Prüfung](?mode=ablauf&fa=euclid&ea=12&eb=8&as=10) · [Fertig](?mode=ablauf&fa=euclid&ea=12&eb=8&as=12)

## Weitere Algorithmen

**Collatz-Folge:** Ist n gerade, halbiere n. Ist n ungerade, rechne 3 · n + 1. Wiederhole das, solange n größer als 1 ist, und zähle die Rechenschritte. Ab 6 entsteht 6 → 3 → 10 → 5 → 16 → 8 → 4 → 2 → 1, das sind 8 Rechenschritte.

Ob wirklich **jede** Startzahl bei 1 endet, ist unbewiesen. Für alle Eingaben bis 30 klappt es. Die Startzahl 27 braucht dabei 111 Rechenschritte.

[Collatz ab 6](?mode=ablauf&fa=collatz&ea=6&eb=8&fd=pap) · [Collatz ab 27](?mode=ablauf&fa=collatz&ea=27&eb=8)

**Summe:** Die Variable `s` beginnt bei 0. In jedem Durchlauf kommt die nächste Zahl dazu. Für n = 12 ist die Ausgabe 78.

[Summe bis 12](?mode=ablauf&fa=summe&ea=12&eb=8)

**Vielfache zählen:** Die Schleife geht alle Zahlen von 1 bis n durch. Ist `i % k == 0`, ist i durch k teilbar, und `z` wird um 1 größer. Für n = 7 und k = 3 ist die Ausgabe 2 (nämlich 3 und 6). Bei k = 0 hält die Simulation an, denn durch 0 kann man nicht teilen.

[Vielfache von 3 bis 7](?mode=ablauf&fa=vielfache&ea=7&eb=3) · [Teilen durch 0](?mode=ablauf&fa=vielfache&ea=7&eb=0)

## Selbst bauen

In der Ansicht „Bauen“ bekommst du einen Auftrag und eine Liste von Bausteinen.

1. Tippe einen Baustein an. Er landet an der **orangen Marke** im Struktogramm.
2. Tippe im Struktogramm, um die Marke zu versetzen: auf einen Block, dann steht sie dahinter, oder auf ein leeres Feld. „Marke weiter“ geht auch.
3. „Baustein entfernen“ legt den Baustein vor der Marke zurück. „Von vorn“ leert alles.
4. Drücke **„Testen“**. Das Struktogramm läuft mit mehreren Eingaben. Du siehst „erwartet“ und „deins“ nebeneinander.

Manche Aufträge haben einen Baustein zu viel. Jede Anordnung, die alle Testfälle besteht, zählt als richtig.

[Auftrag 1: Umfang](?mode=bauen&bn=1) · [Auftrag 2: Fahrkarte](?mode=bauen&bn=2) · [Auftrag 4: Summe](?mode=bauen&bn=4) · [Auftrag 8: Euclidean Algorithm](?mode=bauen&bn=8)

### Was Testfälle können und was nicht

Ein bestandener Test **beweist nicht**, dass ein Algorithmus richtig ist. Er zeigt nur, dass bei diesen Eingaben nichts schiefging. Ein einziger nicht bestandener Test zeigt aber sicher einen Fehler.

Teste deshalb die **Grenzwerte**. Bei der Fahrkarte testet die Simulation mit 13, 14 und 30 Jahren. Warum nicht mit 10 statt 13? Die falsche Bedingung `alter < 11` würde die Tests mit 10, 14 und 30 alle bestehen, obwohl sie bei 11, 12 und 13 Jahren falsch rechnet. Der Test mit 13 deckt das auf. Bei der Summe prüft die Simulation auch n = 0: Die Schleife läuft dann gar nicht, die Ausgabe muss 0 sein.

[Fehler sehen: Zwischensummen](?mode=bauen&bn=4&bb=dc%28ab%29&bm=4&bt=1) · [Fehler sehen: Tauschen](?mode=bauen&bn=3&bb=adceb&bm=5&bt=1)

## Welche Darstellung wofür?

| | Vorteile | Nachteile | passt gut, wenn … |
|---|---|---|---|
| Pseudocode | kurz, schnell geschrieben, nah am Programm | Schachtelung nur an der Einrückung erkennbar | du bald programmieren willst |
| Struktogramm | Schachtelung sofort sichtbar, keine wilden Sprünge | wird bei tiefer Schachtelung schmal, Ändern beim Zeichnen mühsam | du sauber planen und erklären willst |
| Programmablaufplan | Weg lässt sich mit dem Finger verfolgen, gut für Anfänger | braucht viel Platz, Pfeile werden schnell unübersichtlich | du einen Ablauf erklärst oder Alltagsprozesse zeigst |

Ein Programmablaufplan kann auch beliebige Sprünge zeichnen. Ein Struktogramm kann das nicht. Das hält den Ablauf übersichtlich.

## So benutzt du die Simulation

- **Drei Darstellungen:** Wähle einen Algorithmus. Tippe einen Teil an, dieselbe Stelle leuchtet überall auf. Auf schmalen Bildschirmen wählst du zwischen Struktogramm und Ablaufplan. [Ausprobieren](?mode=formen&fa=summe&fp=4)
- **Ausführen:** „Nächster Schritt“, „Zurück“, „Bis zum Ende“ oder „Abspielen“. Stelle die Eingaben von 0 bis 30 ein und wähle das Diagramm. [Ausprobieren](?mode=ablauf&fa=countdown&ea=4&eb=8&fd=pap)
- **Bauen:** acht Aufträge. „Nächster Auftrag“ geht weiter. [Ausprobieren](?mode=bauen&bn=7)
- **Üben:** zwölf Aufgabenarten auf zwei Niveaus. Antwort antippen oder eintragen, dann „Prüfen“. [Ausprobieren](?mode=ueben&qn=1)

Verwandt: [Programmieren Schritt für Schritt](../programmieren-schritt-fuer-schritt/) und [Rekursion](../rekursion/), bei der eine Funktion sich selbst aufruft.

## Typische Denkfehler

| Vorstellung | Richtig ist | Widerlegt in |
|---|---|---|
| „Ein Struktogramm ist ein anderes Programm als der Code.“ | Es ist derselbe Ablauf, nur anders gezeichnet. | [Drei Darstellungen](?mode=formen&fa=euclid&fp=2) |
| „Bei einer Verzweigung laufen beide Zweige nacheinander.“ | Genau ein Zweig läuft. | [Fahrkarte mit 12 Jahren](?mode=ablauf&fa=fahrkarte&ea=12&eb=8&as=3) |
| „Die Schleife hört sofort auf, wenn die Bedingung falsch wird.“ | Der Körper läuft zu Ende, erst dann wird wieder geprüft. Bei Collatz wird n zu 1, trotzdem wird noch z erhöht. | [Collatz: n wird 1](?mode=ablauf&fa=collatz&ea=6&eb=8&as=33) |
| „Die Bedingung wird so oft geprüft, wie die Schleife läuft.“ | Prüfungen = Durchläufe + 1. | [Letzte Prüfung](?mode=ablauf&fa=euclid&ea=12&eb=8&as=10) |
| „Was unter der Schleife steht, gehört zu ihr.“ | Nur was der Balken links umfasst, wird wiederholt. | [Zwischensummen](?mode=bauen&bn=4&bb=dc%28ab%29&bm=4&bt=1) |
| „Die Reihenfolge der Anweisungen ist egal.“ | Beim Tauschen geht sonst ein Wert verloren. | [Falsch getauscht](?mode=bauen&bn=3&bb=adceb&bm=5&bt=1) |

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Jemand ist genau 14 Jahre alt. Was kostet die Fahrkarte? Welcher Zweig läuft? [Zur Fahrkarte](?mode=ablauf&fa=fahrkarte&ea=14&eb=8&_hide=1)

<details><summary>Lösung</summary>

`14 < 14` ist falsch. Es läuft der Nein-Zweig, die Fahrkarte kostet **3 Euro**.

</details>

**2. Sinnbilder zählen.** Wie viele Rauten hat der Programmablaufplan der Heizung? Wie viele Parallelogramme? [Zur Heizung](?mode=formen&fa=heizung&_hide=1)

<details><summary>Lösung</summary>

**2 Rauten** für die beiden Bedingungen und **2 Parallelogramme** für Eingabe und Ausgabe.

</details>

**3. Countdown.** Eingabe n = 5. Was wird ausgegeben? Wie oft läuft der Körper, wie oft wird geprüft? [Zum Countdown](?mode=ablauf&fa=countdown&ea=5&eb=8&_hide=1)

<details><summary>Lösung</summary>

Ausgabe: **5, 4, 3, 2, 1, Start**. Der Körper läuft **5-mal**, geprüft wird **6-mal**.

</details>

**4. Belegungstabelle.** Fülle für die Summe mit n = 5 eine Tabelle mit den Spalten i und s aus. [Zur Summe](?mode=ablauf&fa=summe&ea=5&eb=8&_hide=1)

<details><summary>Lösung</summary>

| i | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|
| s | 1 | 3 | 6 | 10 | 15 |

Vor der Schleife ist s = 0. Die Ausgabe ist **15**.

</details>

**5. Vielfache.** Eingaben n = 10 und k = 3. Was wird ausgegeben, und bei welchen Werten von i wird z erhöht? [Zur Simulation](?mode=ablauf&fa=vielfache&ea=10&eb=3&_hide=1)

<details><summary>Lösung</summary>

Bei i = 3, 6 und 9 ist der Rest 0. Die Ausgabe ist **3**.

</details>

**6. Umfang bauen.** Baue Auftrag 1 und teste ihn. Erkläre, warum `s = a + b` vor `u = 2 * s` stehen muss. [Zum Auftrag](?mode=bauen&bn=1&_hide=1)

<details><summary>Lösung</summary>

Richtig ist `s = a + b`, dann `u = 2 * s`, dann `print(u)`. Vorher hat `s` noch keinen Wert, und das Programm bricht ab.

</details>

**7. Tauschen bauen.** Baue Auftrag 3. Wozu brauchst du die Variable h? [Zum Auftrag](?mode=bauen&bn=3&_hide=1)

<details><summary>Lösung</summary>

`h = a`, `a = b`, `b = h`, dann `print(a)` und `print(b)`. In `h` liegt der alte Wert von a. Ohne ihn geht er bei `a = b` verloren.

</details>

**Erhöhtes Niveau**

**8. Collatz.** Wie viele Rechenschritte braucht die Startzahl 7? [Zur Collatz-Folge](?mode=ablauf&fa=collatz&ea=7&eb=8&_hide=1)

<details><summary>Lösung</summary>

7 → 22 → 11 → 34 → 17 → 52 → 26 → 13 → 40 → 20 → 10 → 5 → 16 → 8 → 4 → 2 → 1. Das sind **16** Rechenschritte.

</details>

**9. Vertauschte Eingaben.** Führe den Euclidean Algorithm mit a = 18 und b = 30 aus. Was passiert im ersten Durchlauf? Wie oft wird geprüft, und was wird ausgegeben? [Zum Algorithmus](?mode=ablauf&fa=euclid&ea=18&eb=30&_hide=1)

<details><summary>Lösung</summary>

Im ersten Durchlauf ist `r = 18 % 30 = 18`. Danach ist a = 30 und b = 18: Die Zahlen sind getauscht. Der Körper läuft **4-mal**, geprüft wird **5-mal**, die Ausgabe ist **6**.

</details>

**10. Verdoppeln.** Baue Auftrag 5. Erkläre, was bei n = 1 passiert. [Zum Auftrag](?mode=bauen&bn=5&_hide=1)

<details><summary>Lösung</summary>

Zum Beispiel: `m = 1`, `tag = 0`, solange `m < n`: `m = 2 * m` und `tag = tag + 1`, dann `print(tag)`. Bei n = 1 ist `1 < 1` falsch. Der Körper läuft nie, die Ausgabe ist **0**.

</details>

**11. Größte Zahl.** Baue Auftrag 6. Jemand beginnt mit `m = 0` statt mit `m = a`. Gib zwei Eingaben an, bei denen das falsch wird. [Zum Auftrag](?mode=bauen&bn=6&_hide=1)

<details><summary>Lösung</summary>

Der Wert von a wird dann nie beachtet. Bei **7, 3, 5** kommt 5 statt 7 heraus. Bei **−5, −2, −9** kommt 0 heraus, richtig ist −2. Richtig: `m = a`, dann `if b > m:` mit `m = b`, dann `if c > m:` mit `m = c`, dann `print(m)`.

</details>

**12. Transfer: Code in Struktogramm.** Beschreibe ohne Simulation, wie das Struktogramm zu diesem Code aussieht.

```
# Eingabe: n
z = 0
while n > 0:
    z = z + 1
    n = n // 10
print(z)
```

<details><summary>Lösung</summary>

Von oben nach unten: Block „Eingabe: n“, Block `z = 0`, eine Schleife mit dem Kopf `while n > 0`, darin (rechts vom Balken) die Blöcke `z = z + 1` und `n = n // 10`, darunter der Block `print(z)`. Der Algorithmus zählt die Ziffern. Bei n = 4071 ist die Ausgabe **4**. Bei n = 0 ist sie 0, obwohl die Zahl 0 eine Ziffer hat.

</details>

**13. Transfer: Fehler finden.** Das Programm soll die Quadratzahlen von 1 bis n addieren. Für n = 3 erwartest du 14. Was kommt heraus, und was ist falsch?

```
n = 3
s = 0
for i in range(1, n):
    s = s + i * i
print(s)
```

<details><summary>Lösung</summary>

Es kommt **5** heraus (1 + 4). `range(1, n)` endet vor n. Richtig ist `range(1, n + 1)`, dann ergibt sich 1 + 4 + 9 = **14**.

</details>

**14. Transfer: Alltag.** Zeichne ein Struktogramm zu diesem Ablauf: Du willst über eine Fußgängerampel. Drücke den Knopf. Warte, solange die Ampel rot ist. Schau dann nach links und rechts. Kommt ein Auto, warte, bis es weg ist. Geh los.

<details><summary>Lösung</summary>

Mögliche Lösung: Block „Knopf drücken“, Schleife „solange Ampel rot“ mit „warten“, Block „nach links und rechts schauen“, Schleife „solange ein Auto kommt“ mit „warten“, Block „losgehen“. Auch eine einseitige Verzweigung um die zweite Schleife ist möglich, aber unnötig: Die Schleife läuft ohne Auto gar nicht.

</details>

**15. Transfer: selbst schreiben.** Schreibe in der Lehrsprache: Gib für `temp = -3` das Wort „Frost“ aus, für Werte von 0 bis 24 „mild“, ab 25 „heiß“. Teste mit −3, 0, 24 und 25.

<details><summary>Lösung</summary>

```
temp = -3
if temp < 0:
    print("Frost")
elif temp < 25:
    print("mild")
else:
    print("heiß")
```

Die Ausgabe ist **Frost**. Mit 0 und 24 kommt „mild“, mit 25 „heiß“. Die Grenzen 0 und 25 sind die wichtigsten Testfälle.

</details>

## Unplugged: Ablauf im Klassenzimmer

**Lebender Ablaufplan:** Klebt Rauten, Rechtecke und Pfeile aus Klebeband auf den Boden. Eine Person ist der „Computer“ und läuft die Wege ab. Eine zweite führt an der Tafel die Belegungstabelle.

**Kartenpuzzle:** Schreibt jeden Baustein auf eine Karte. Legt daraus ein Struktogramm. Tauscht dann mit der Nachbargruppe und sucht Fehler.

## Grenzen des Modells

Die Lehrsprache ist eine kleine Teilmenge von Python. Sie hat keine fußgesteuerte Schleife und keine Mehrfachauswahl. Die Eingaben sind ganze Zahlen von 0 bis 30. Große Programme werden in beiden Diagrammen schnell unübersichtlich. Dann zerlegt man sie in Funktionen und zeichnet jede einzeln. Testfälle zeigen Fehler, sie beweisen keine Richtigkeit.

## Für Lehrkräfte

**Einsatz:** Gedacht für die Klassenstufen 6 bis 13. In den unteren Klassen reichen Sequenz, Verzweigung und eine Schleife. In höheren Klassen kommen Belegungstabellen, Testfälle und der Vergleich der Darstellungen dazu.

**Verlauf:** Zum Einstieg die Ansicht „Drei Darstellungen“ mit der Fahrkarte. Danach sagen die Lernenden voraus (Aufgabe 1) und prüfen in „Ausführen“. Dann führen sie eine Belegungstabelle (Aufgaben 3, 4, 9). Zum Schluss bauen und testen sie (6, 7, 10, 11) und übertragen auf Papier (12 bis 15).

**Differenzierung:** Lernende mit wenig Vorwissen arbeiten im Programmablaufplan und verfolgen die Wege mit dem Finger. Schnelle Gruppen finden Testfälle, die einen Fehler aufdecken, oder formulieren Aufgabe 15 selbst neu.

**Hinweise:** Lassen Sie vor jedem Schritt voraussagen. Fragen Sie bei Schleifen nach beidem: Wie oft läuft der Körper, wie oft wird geprüft? Die Darstellung der Zählschleife als eine Raute ist eine Vereinfachung. Weisen Sie darauf hin, wenn Ihr Buch Startwert, Prüfung und Erhöhen getrennt zeichnet.

**Merksatz:** Der Algorithmus bleibt derselbe, nur die Zeichnung wechselt.
