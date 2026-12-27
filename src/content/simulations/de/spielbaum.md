---
description: "NIM und Tic-Tac-Toe gegen den Rechner spielen, Gewinnstellungen finden, Spielbäume aufklappen, Minimax und Alpha-Beta verstehen und den Turing-Test einordnen."
---

## Worum geht es?

Bei **Zwei-Spieler-Spielen** wie NIM oder Tic-Tac-Toe wird abwechselnd gezogen, beide sehen alles, und der Zufall spielt keine Rolle. Ein Würfel passt deshalb nicht dazu. Solche Spiele lassen sich als **Spielbaum** darstellen:

- Die **Wurzel** ist die Anfangsstellung.
- Jeder **Knoten** ist eine Stellung, jede **Kante** ein Zug.
- Die **Blätter** sind die Stellungen, in denen das Spiel zu Ende ist.

Wer den Baum von unten nach oben bewertet, kennt für jede Stellung den besten Zug. Genau das tut ein Programm: Es rechnet, es rät nicht und denkt nicht wie ein Mensch.

## NIM spielen

Auf dem Tisch liegen Hölzer. Abwechselnd nimmt jede Seite 1, 2 oder 3 Hölzer. Wer das **letzte** nimmt, gewinnt. Du kannst die Höchstzahl ändern und umschalten, sodass das letzte Holz **verliert**.

Der Rechner hat drei Stufen:

| Stufe | So zieht er |
| --- | --- |
| Zufall | irgendeine erlaubte Zahl |
| denkt begrenzt voraus | gewinnt sofort, wenn er kann, und vermeidet, wenn es geht, dass du sofort gewinnen kannst |
| perfekt | immer in eine Verluststellung für dich, wenn es eine gibt |

[15 Hölzer spielen](?mode=nim&n=15) · [gegen den perfekten Rechner mit Tipp](?mode=nim&n=12&st=p&hi=1) · [das letzte Holz verliert](?mode=nim&n=13&rv=l) · [der Rechner fängt an](?mode=nim&n=10&fs=c)

## Gewinnstellungen

Man denkt rückwärts, beginnend bei 0 Hölzern:

1. **0 Hölzer:** Die Gegenseite hat das letzte genommen. Wer jetzt am Zug ist, hat verloren: eine **Verluststellung** (V).
2. **1, 2, 3 Hölzer:** Man nimmt alles und gewinnt: **Gewinnstellungen** (G).
3. **4 Hölzer:** Jeder Zug führt zu 3, 2 oder 1, also zu einer Gewinnstellung der Gegenseite: V.
4. So geht es weiter.

Die Regel: Eine Stellung ist **V**, wenn man von ihr nur zu G-Stellungen kommt. Sie ist **G**, wenn man mindestens eine V-Stellung erreichen kann. Bei höchstens 3 Hölzern sind genau die **Vielfachen von 4** Verluststellungen. Begründung: Nimmt die Gegenseite k Hölzer, nimmst du 4 − k. Dann bleibt wieder ein Vielfaches von 4, am Ende die 0.

[Zahlen einordnen](?mode=gewinn&gs=0) · [die Regel sehen](?mode=gewinn&gs=99&gx=8) · [höchstens 4 Hölzer: Vielfache von 5](?mode=gewinn&m=4&gs=99) · [das letzte verliert](?mode=gewinn&rv=l&gs=99)

**Wer anfängt, gewinnt nicht immer:** Bei 12 Hölzern verliert die anfangende Seite, wenn die Gegenseite richtig antwortet.

## Spielbaum

Für kleine Haufen lässt sich der ganze Baum zeigen. Tippe Knoten an, um sie auf- oder zuzuklappen, und bewerte dann Stufe für Stufe von unten.

| Hölzer (je 1 oder 2) | Knoten | Blätter | verschiedene Stellungen |
| --- | --- | --- | --- |
| 2 | 4 | 2 | 3 |
| 4 | 12 | 5 | 5 |
| 6 | 33 | 13 | 7 |

Der Baum wächst viel schneller als die Zahl der Stellungen, weil dieselbe Stellung auf verschiedenen Wegen erreicht wird. Fasst man gleiche Stellungen **zusammen**, muss jede nur einmal bewertet werden.

[Baum für 4 Hölzer](?mode=baum&tn=4) · [fertig bewertet](?mode=baum&tn=5&tl=6&bw=7) · [zusammengefasst](?mode=baum&tn=6&tm=3&bw=7&zu=1)

## Tic-Tac-Toe

Zu jedem freien Feld steht, wie das Spiel nach diesem Zug endet, wenn danach beide Seiten perfekt spielen: **gewinnt**, **remis** (unentschieden) oder **verliert**. Die leere Stellung hat den Wert remis. **Unentschieden heißt also nicht schlecht gespielt.**

[Von vorn](?mode=ttt) · [O am Zug: welche Züge verlieren?](?mode=ttt&tb=x...o...x&ts=o) · [gegen Zufall](?mode=ttt&lv=z)

## Minimax (Vertiefung)

An den Blättern stehen Zahlen, je größer, desto besser für die erste Seite (**MAX**). Die andere Seite (**MIN**) will kleine Zahlen. Von unten nach oben nimmt man abwechselnd Minimum und Maximum.

Beispiel mit den Blättern 3, 5, 2, 9: MIN wählt links 3 und rechts 2, MAX wählt darüber 3.

**Ausblick Alpha-Beta:** Man muss nicht jeden Baum ganz durchrechnen. Im Beispiel steht nach der 2 rechts schon fest: Dort bekommt MAX höchstens 2, also weniger als die 3 links. Das Blatt 9 wird nicht mehr gebraucht. Der Wert der Wurzel bleibt derselbe.

[Vier Blätter](?mode=minimax&md=2&lb=3%2C5%2C2%2C9) · [dasselbe mit Alpha-Beta](?mode=minimax&md=2&lb=3%2C5%2C2%2C9&ab=1) · [Baum mit 16 Blättern](?mode=minimax&md=4&ms=7&ab=1)

## Mensch oder Maschine

**Zählen:** Neun Felder mit drei Möglichkeiten ergeben 3⁹ = 19 683 Füllungen. In einer Partie erreichbar sind 5478 Stellungen, ohne Drehungen und Spiegelbilder 765. Verschiedene Partien gibt es 255 168.

**Große Spiele:** Bei Dame und Schach ist die Zahl der Stellungen riesig. Dame wurde 2007 mit sehr großem Aufwand gelöst. Schach ist nicht gelöst; die Zahl der Stellungen wird auf etwa 10⁴⁴ geschätzt. Programme spielen trotzdem sehr stark, weil sie nur einen Teil des Baums durchsuchen und Stellungen schätzen. **Perfekt** ist das nicht.

**Turing-Test:** Alan Turing schlug 1950 vor, ein Programm danach zu beurteilen, ob man es in einem schriftlichen Gespräch von einem Menschen unterscheiden kann. Gutes Spielen allein beantwortet diese Frage nicht.

[Zählen](?mode=mensch) · [Große Spiele](?mode=mensch&th=gross) · [Turing-Test](?mode=mensch&th=turing)

## Ausprobieren

- Spiele fünfmal NIM gegen die Stufe „perfekt“. Mit welcher Zahl von Hölzern kannst du gewinnen?
- Stelle die Höchstzahl auf 5. Wo liegen jetzt die Verluststellungen?
- Versuche, beim Tic-Tac-Toe gegen „perfekt“ zu gewinnen. Gelingt es?
- Sage beim Alpha-Beta vorher, welche Blätter abgeschnitten werden.

## Aufgaben

Im Modus „Üben“ gibt es zwölf Arten von Aufgaben, sechs auf dem Grundniveau und sechs auf erhöhtem Niveau. [Aufgaben starten](?mode=ueben&qn=1)

1. Es liegen 22 Hölzer, höchstens 3 je Zug, das letzte gewinnt. Wie viele nimmst du?

<details><summary>Lösung anzeigen</summary>

22 geteilt durch 4 lässt den Rest 2. Du nimmst 2 und lässt 20 liegen.

</details>

2. Dieselben Regeln, aber das letzte Holz verliert. Es liegen 11 Hölzer. [Aufgabe laden](?mode=nim&n=11&rv=l&_hide=1)

<details><summary>Lösung anzeigen</summary>

Verluststellungen sind 1, 5, 9, 13. Von 11 nimmt man 2 und lässt 9 liegen.

</details>

3. Zeichne den Spielbaum für 3 Hölzer (je 1 oder 2) und bewerte ihn. Klappe danach zum Vergleich die Knoten auf. [Aufgabe laden](?mode=baum&tn=3&tl=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Baum hat 7 Knoten und 3 Blätter. Die Wurzel 3 ist eine Verluststellung: Beide Kinder (2 und 1) sind Gewinnstellungen.

</details>

4. Ein Baum mit zwei Zügen je Stellung hat die Blätter 4, 7, 1, 8. MAX beginnt. Welchen Wert hat die Wurzel? [Aufgabe laden](?mode=minimax&md=2&lb=4%2C7%2C1%2C8&_hide=1)

<details><summary>Lösung anzeigen</summary>

MIN wählt 4 und 1, MAX wählt 4. Mit Alpha-Beta braucht man das Blatt 8 nicht.

</details>

## Ideen für den Unterricht

- **Ohne Rechner:** NIM mit Streichhölzern, Münzen oder Spielsteinen in Partnerarbeit. Erst spielen, dann eine Tabelle „Gewinn oder Verlust?“ anlegen.
- Die Klasse gegen den Rechner: Wer findet zuerst die Regel?
- Den Spielbaum für 4 Hölzer auf Papier zeichnen und gleiche Stellungen farbig markieren.
- Turing-Test nachspielen: Fragen auf Zetteln, Antworten über eine Trennwand.

### Typische Fehlvorstellungen

| Behauptung | Richtigstellung in der Simulation |
| --- | --- |
| „Wer anfängt, gewinnt immer.“ | Gewinnstellungen: bei Vielfachen von 4 verliert die anfangende Seite. |
| „Der Rechner denkt wie ein Mensch.“ | Tic-Tac-Toe nennt die Zahl der geprüften Stellungen. |
| „Der Rechner errät den Zug.“ | Er prüft alle Antworten; er muss nicht raten. |
| „Man muss jeden Baum ganz durchrechnen.“ | Zusammenfassen und Alpha-Beta sparen Arbeit. |
| „Ein Rechner kann jedes Spiel perfekt spielen.“ | Große Spiele: Schach ist nicht gelöst. |
| „Unentschieden heißt schlecht gespielt.“ | Die leere Tic-Tac-Toe-Stellung hat den Wert remis. |
