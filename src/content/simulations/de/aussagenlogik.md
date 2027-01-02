---
description: "Aussagenlogik: und, oder, nicht im Alltag, Wahrheitstafeln, Bedingungen im Programm, Umformen mit De Morgan, Normalform und KV-Diagramm mit Übungsaufgaben."
---

## Worum geht es?

„Wenn es regnet **oder** die Sonne sticht, nehme ich den Schirm.“ Solche Sätze bestehen aus **Aussagen**. Eine Aussage ist ein Satz, der entweder **wahr** oder **falsch** ist. „Es regnet.“ ist eine Aussage, „Mach das Fenster zu!“ ist keine.

Aus einfachen Aussagen werden mit **und**, **oder** und **nicht** zusammengesetzte Aussagen. Ob sie wahr sind, hängt nur von den Wahrheitswerten der Teile ab, nicht davon, worum es geht. Deshalb kann man alle Fälle in einer **Wahrheitstafel** aufschreiben. Genau so entscheidet auch ein Computerprogramm, ob es einen `if`-Block ausführt.

## Ansichten

- **Verknüpfungen:** Zwei Aussagen aus dem Alltag umschalten, ohne ein einziges Zeichen.
- **Wahrheitstafel:** Eigenen Ausdruck eingeben, mit Zwischenspalten, auch zum Selbstausfüllen.
- **Bedingungen im Programm:** `if` und `while` Schritt für Schritt auswerten.
- **Umformen:** Gesetze wie De Morgan prüfen, zwei Ausdrücke vergleichen, schrittweise vereinfachen.
- **Normalform und KV:** Disjunktive Normalform ablesen und im KV-Diagramm Blöcke bilden (Vertiefung).
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Die Verknüpfungen

| Verknüpfung | Zeichen | wahr ist sie, wenn … |
| --- | --- | --- |
| A und B | $A \land B$ | beide wahr sind |
| A oder B | $A \lor B$ | mindestens eins wahr ist |
| entweder A oder B | $A \oplus B$ | genau eins wahr ist |
| nicht A | $\lnot A$ | A falsch ist |
| wenn A, dann B | $A \to B$ | nicht zugleich A wahr und B falsch ist |

Statt „wahr“ und „falsch“ schreibt man auch 1 und 0.

## Ausprobieren

### Im Alltag

Bei der [Tür mit zwei Schlössern](?mode=verkn&sc=tuer&op=und&a=1&b=0) reicht ein offenes Schloss nicht: Es ist ein **und**. Beim [Regenschirm](?mode=verkn&sc=regen&op=oder&a=1&b=1) reicht ein Grund: Es ist ein **oder**.

**Oder heißt nicht „entweder-oder“.** Sind beim Regenschirm beide Gründe wahr, bleibt die Aussage wahr. Die Speisekarte meint mit [„Eis oder Kuchen“](?mode=verkn&sc=menu&op=xoder&a=1&b=1) dagegen nur eins davon. In der Umgangssprache kann „oder“ beides bedeuten, in der Logik ist es festgelegt.

**Wenn, dann.** Die Regel [„Wenn es dunkel ist, muss das Licht an sein“](?mode=verkn&sc=licht&op=wenn&a=0&b=1&sym=1) wird nur gebrochen, wenn es dunkel und das Licht aus ist. Brennt das Licht bei Tag, ist alles in Ordnung. Die Umkehrung „Wenn das Licht an ist, dann ist es dunkel“ wäre hier falsch.

### Wahrheitstafeln

Bei $n$ Variablen hat die Tafel $2^n$ Zeilen: 2 Variablen geben 4 Zeilen, 4 Variablen 16. Größere Ausdrücke zerlegt man in [Zwischenspalten](?mode=tafel&ex=A%20and%20%28B%20or%20not%20C%29): erst $\lnot C$, dann $B \lor \lnot C$, zuletzt das Ganze. Probiere es selbst mit [leeren Feldern](?mode=tafel&ex=not%20%28A%20and%20B%29%20or%20C&sm=1).

Eingeben kannst du Zeichen (¬ ∧ ∨ ⊕ →) oder Wörter (`not`, `and`, `or`, `xor`). Ohne Klammern gilt: **nicht** vor **und** vor **entweder-oder** vor **oder** vor **wenn-dann**.

### Bedingungen im Programm

```python
if age >= 12 and height >= 140:
    print("please get on")
else:
    print("sorry")
```

Zuerst entstehen aus den [Vergleichen die Wahrheitswerte](?mode=bed&cs=bahn&vv=13%2C135), dann werden sie verknüpft. Die Rangfolge ist `not` vor `and` vor `or`: Für [`sunny or free and not rain`](?mode=bed&cs=rang&vv=1%2C0%2C1) gilt `sunny or (free and (not rain))`. Ausgewertet wird trotzdem von links: Ist `sunny` wahr, steht das Ergebnis schon fest.

**Kurzschlussauswertung:** Steht das Ergebnis nach dem linken Teil schon fest, wird der rechte nicht mehr ausgewertet. Deshalb ist [`n != 0 and total // n > 4`](?mode=bed&cs=kurz&vv=0%2C20) auch für `n = 0` ungefährlich. Vertauscht man die Teile, bricht das Programm mit einer Division durch 0 ab.

**Die Falle `x > 3 or 5`:** Das liest sich wie „x ist größer als 3 oder gleich 5“, bedeutet aber `(x > 3) or 5`. Die Zahl 5 zählt als wahr, also ist die [Bedingung immer erfüllt](?mode=bed&cs=oder5&vv=2). Richtig ist `x > 3 or x == 5`.

### Umformen

Zwei Ausdrücke sind **gleichwertig**, wenn ihre Tafeln übereinstimmen. Die wichtigsten Gesetze:

- **De Morgan:** $\lnot(A \land B) = \lnot A \lor \lnot B$ und $\lnot(A \lor B) = \lnot A \land \lnot B$ ([ansehen](?mode=umform&um=regel&rl=dmAnd))
- **Doppelte Verneinung:** $\lnot\lnot A = A$
- **Ausklammern:** $(A \land B) \lor (A \land C) = A \land (B \lor C)$ ([ansehen](?mode=umform&um=regel&rl=factor))
- **Kontraposition:** $A \to B = \lnot B \to \lnot A$ ([ansehen](?mode=umform&um=regel&rl=contra))

Ein häufiger Fehler ist, die Verneinung einfach vor beide Teile zu schreiben: [$\lnot(A \land B)$ ist **nicht** $\lnot A \land \lnot B$](?mode=umform&um=regel&rl=wrong). Ebenso ist die [Umkehrung](?mode=umform&um=regel&rl=converse) ein anderer Satz als das Original.

Bei [Vereinfachen](?mode=umform&um=schritte&us=not%20%28not%20A%20or%20B%29%20or%20%28A%20and%20B%29) sieht man jeden Schritt mit dem benutzten Gesetz. Zwei [eigene Ausdrücke](?mode=umform&um=vergleich&l1=A%20or%20%28A%20and%20B%29&l2=A) lassen sich direkt vergleichen.

### Normalform und KV-Diagramm (Vertiefung)

Aus jeder Tafel lässt sich ein Ausdruck ablesen: Für jede Zeile mit 1 bildet man ein **und** aller Variablen (mit „nicht“, wo eine 0 steht) und verbindet diese Terme mit **oder**. Das ist die **disjunktive Normalform**. Sie ist richtig, aber oft lang.

Im **KV-Diagramm** unterscheiden sich benachbarte Felder in genau einer Variablen, auch über den Rand hinweg. Fasst man 2, 4, 8 oder 16 benachbarte Einsen zu einem Block zusammen, fallen Variablen weg. Gesucht sind möglichst wenige, möglichst große Blöcke. [Bilde sie selbst](?mode=kv&nv=3&tt=01110111) oder sieh dir an, wie [die vier Ecken](?mode=kv&nv=4&tt=1010000010100000&lo=1) einen einzigen Block $\lnot B \land \lnot D$ bilden.

Wie man solche Ausdrücke mit Gattern baut, zeigt die Simulation „Logikgatter und Schaltnetze“.

## Aufgaben

**1.** Eine Sirene soll heulen, wenn das Fenster oder die Tür offen ist. Das Fenster ist zu, die Tür offen. Heult sie? [Szene laden](?mode=verkn&sc=alarm&op=oder&a=0&b=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ja. Bei „oder“ genügt eine wahre Aussage.

</details>

**2.** In wie vielen Zeilen ist $A \land (B \lor \lnot C)$ wahr? [Tafel laden](?mode=tafel&ex=A%20and%20%28B%20or%20not%20C%29&_hide=1)

<details><summary>Lösung anzeigen</summary>

In 3 von 8 Zeilen: $(A,B,C) = (1,0,0)$, $(1,1,0)$ und $(1,1,1)$.

</details>

**3.** `age = 11`, `height = 150`. Läuft der `if`-Block bei `age >= 12 and height >= 140`? [Programm laden](?mode=bed&cs=bahn&vv=11%2C150&_hide=1)

<details><summary>Lösung anzeigen</summary>

Nein. `11 >= 12` ist `False`, damit steht das Ergebnis fest. Der zweite Vergleich wird nicht mehr ausgewertet.

</details>

**4.** Was ergibt `temp < 19 and not window_open` für `temp = 17` und offenes Fenster? [Programm laden](?mode=bed&cs=heizung&vv=17%2C1&_hide=1)

<details><summary>Lösung anzeigen</summary>

`False`: `17 < 19` ist `True`, `not True` ist `False`, und `True and False` ist `False`.

</details>

**5.** Schreibe ohne Klammer: „Ich bin nicht (hungrig und müde).“

<details><summary>Lösung anzeigen</summary>

„Ich bin nicht hungrig **oder** nicht müde.“ (De Morgan)

</details>

**6.** Vereinfache $(A \land B) \lor (A \land \lnot B)$. [Prüfen](?mode=umform&um=schritte&us=%28A%20and%20B%29%20or%20%28A%20and%20not%20B%29&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ausklammern: $A \land (B \lor \lnot B) = A \land 1 = A$.

</details>

**7.** (Vertiefung) Gib die kürzeste Form der Funktion mit der Ergebnisspalte 01110111 (A, B, C) an. [KV-Diagramm](?mode=kv&nv=3&tt=01110111&_hide=1)

<details><summary>Lösung anzeigen</summary>

$B \lor C$: ein Block aus den vier Feldern mit $B = 1$ und einer aus den vier Feldern mit $C = 1$.

</details>

## Ideen für den Unterricht

- **Einstieg ohne Zeichen:** Die Klasse bewertet Sätze wie „Alle mit Brille **und** Turnschuhen stehen auf“ und wiederholt das mit „oder“. Danach dieselben Fälle in der Ansicht „Verknüpfungen“.
- **Sprache gegen Logik:** Beispiele sammeln, in denen „oder“ in der Umgangssprache „entweder-oder“ meint.
- **Vorhersagen:** Vor jedem Schritt in „Bedingungen“ raten lassen, welcher Teil als Nächstes ausgewertet wird und welcher gar nicht.
- **Unplugged:** Vier Lernende halten die Ergebniskarten einer Wahrheitstafel, die anderen nennen die Belegung.
- **Verbindung zur Technik:** Die Alarmanlage als Ausdruck formulieren und in „Logikgatter und Schaltnetze“ bauen.

## Für Lehrkräfte

Typische Fehlvorstellungen, die sich hier widerlegen lassen:

- „Oder heißt immer entweder-oder.“
- „nicht (A und B) ist dasselbe wie nicht A und nicht B.“
- „Aus ‚wenn A, dann B‘ folgt ‚wenn B, dann A‘.“
- „`x > 3 or 5` funktioniert so, wie man es spricht.“
- „Ein Programm wertet immer die ganze Bedingung aus.“

Begriffe wie Wahrheitstafel/Wahrheitstabelle, Verknüpfung/Junktor und Implikation/Subjunktion werden unterschiedlich verwendet. Der Rang von `xor` zwischen `and` und `or` ist eine Festlegung dieser Simulation; im Zweifel Klammern setzen.
