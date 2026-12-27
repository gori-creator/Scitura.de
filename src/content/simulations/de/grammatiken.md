---
description: "Formale Sprachen und Grammatiken: Wörter Schritt für Schritt ableiten, Ableitungsbaum und Mehrdeutigkeit, Syntaxdiagramm und EBNF, reguläre Grammatik und endlicher Automat, reguläre Ausdrücke, Chomsky-Hierarchie, Übungsaufgaben."
---

## Worum geht es?

Aus Wortkarten kannst du Sätze legen: erst ein Artikel, dann ein Nomen, dann ein Verb. „Der Fuchs läuft“ ist richtig gebaut, „Läuft Fuchs der“ nicht. Eine **Grammatik** ist eine kleine Sammlung von Bauregeln, mit der man alle richtig gebauten Wörter oder Sätze herstellen kann, und nur diese.

In der Informatik geht es um **formale Sprachen**. Die wichtigsten Begriffe:

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Alphabet** (Terminalsymbole) | die Zeichen, aus denen die fertigen Wörter bestehen | a, b |
| **Wort** | eine endliche Folge von Zeichen | aabb |
| **leeres Wort ε** | das Wort ohne Zeichen | ε |
| **Sprache** | eine Menge von Wörtern, auch unendlich groß | {ε, ab, aabb, …} |
| **Nichtterminal** | Platzhalter, der noch ersetzt werden muss | S |
| **Regel** (Produktion) | „ersetze die linke Seite durch die rechte“ | S → aSb |
| **Startsymbol** | damit beginnt jede Ableitung | S |

Eine Grammatik besteht aus den Nichtterminalen **N**, den Terminalsymbolen **T**, den Regeln **P** und dem Startsymbol **S**. Der senkrechte Strich trennt Alternativen: S → aSb | ε sind zwei Regeln.

Die Sprache einer Grammatik sind **alle** Wörter, die sich aus dem Startsymbol ableiten lassen und nur noch aus Terminalsymbolen bestehen.

## Ableiten

So entsteht aaabbb mit der Grammatik S → aSb | ε:

S ⇒ aSb ⇒ aaSbb ⇒ aaaSbbb ⇒ aaabbb

Jeder Doppelpfeil ⇒ ist **ein Ableitungsschritt**: Ein Vorkommen der linken Regelseite wird ersetzt. In der Ansicht „Ableiten“ tippst du zuerst auf ein Zeichen und dann auf eine passende Regel. Hast du dich verrannt, sagt die Simulation Bescheid: Aus der Satzform entsteht das Zielwort dann nicht mehr.

Drei Dinge werden oft falsch verstanden:

- **Eine Grammatik erzeugt nicht nur ein Wort.** S → aSb | ε erzeugt ε, ab, aabb, aaabbb und so weiter, unendlich viele.
- **Eine Regel darf beliebig oft benutzt werden.** S → aSb steht einmal da und wird für aaabbb dreimal angewendet. Auf diese Weise erzeugen wenige Regeln unendlich viele Wörter.
- **Du wählst die Regel.** Die Grammatik schreibt keine Reihenfolge vor. Sie sagt, was erlaubt ist.

Grammatiken in der Ansicht: aⁿbⁿ, Klammerpaare, Palindrome, a\*b\*, Bezeichner, Rechenterme (eindeutig und mehrdeutig), ein kleiner Satzbau, aⁿbⁿcⁿ und deine **eigene Grammatik**. Die eigene Grammatik steht im Link. Du kannst sie also weitergeben. Schreibweise: Regeln mit Semikolon trennen, zum Beispiel `S>aS|aSb|a`. Großbuchstaben sind Nichtterminale.

## Ableitungsbaum

Der **Ableitungsbaum** zeigt, woraus jedes Zeichen entstanden ist. Oben steht das Startsymbol, unter jedem ersetzten Nichtterminal stehen die Zeichen der rechten Regelseite. Die **Blätter** von links nach rechts ergeben das Wort.

Die Reihenfolge der Ersetzungen sieht man dem Baum nicht mehr an. Zwei Ableitungen, die nur die Reihenfolge vertauschen, haben denselben Baum.

### Mehrdeutigkeit

Die Grammatik E → E+E | E\*E | (E) | a erzeugt a+a\*a auf **zwei** Arten:

- a+(a\*a): erst mal, dann plus. Für a = 2 ergibt das **6**.
- (a+a)\*a: erst plus, dann mal. Für a = 2 ergibt das **8**.

Gleiches Wort, zwei Bäume, zwei Ergebnisse: Die Grammatik ist **mehrdeutig**. Ein Übersetzer könnte damit nicht entscheiden, was gemeint ist. Die Grammatik mit drei Stufen löst das Problem, weil jedes Wort nur noch einen Baum hat:

E → E+T | T, T → T\*F | F, F → (E) | a

„Punkt vor Strich“ steckt hier im Aufbau der Regeln: Ein Produkt (T) sitzt im Baum tiefer als eine Summe (E).

## Syntaxdiagramm und EBNF

Ein **Syntaxdiagramm** ist eine Art Gleisplan. Du fährst links hinein und rechts hinaus. Jedes Kästchen oder runde Feld auf dem Weg liest ein Zeichen. Bei einer Weiche wählst du einen Weg, bei einer Schleife darfst du zurückfahren.

Die **EBNF** (erweiterte Backus-Naur-Form) schreibt dasselbe als Text:

| EBNF | Bedeutung | im Diagramm |
|---|---|---|
| `A B` | erst A, dann B | hintereinander |
| `A \| B` | A oder B | Weiche |
| `[A]` | A oder nichts | Umgehung |
| `{A}` | A beliebig oft, auch keinmal | Schleife mit Umgehung |

Beispiel: `Bezeichner = Buchstabe {Buchstabe | Ziffer | "_"} .` Ein Bezeichner beginnt also mit einem Buchstaben. Danach folgen beliebig viele Buchstaben, Ziffern oder Unterstriche. `max_wert` ist gültig, `2x` nicht.

In der Ansicht prüfst du ein Wort Zeichen für Zeichen: Bezeichner, Dezimalzahl mit Komma, ein kennzeichenähnliches Muster und eine Uhrzeit. Bleibst du stecken, siehst du, an welcher Stelle es nicht weitergeht.

## Reguläre Grammatik und endlicher Automat

Eine Grammatik heißt **rechtsregulär**, wenn jede Regel die Form A → aB, A → a oder A → ε hat. Solche Grammatiken passen genau zu endlichen Automaten:

| Grammatik | Automat |
|---|---|
| Nichtterminal A | Zustand A |
| Startsymbol S | Startzustand |
| Regel A → aB | Pfeil von A nach B mit der Beschriftung a |
| Regel A → ε | A ist Endzustand |
| Regel A → a | Pfeil von A in einen zusätzlichen Endzustand |

Tippe auf eine Regel oder auf einen Pfeil: Das Gegenstück leuchtet auf. Gibt es zu einem Zustand und einem Zeichen nur einen Pfeil, ist der Automat deterministisch.

## Reguläre Ausdrücke

Ein **regulärer Ausdruck** beschreibt eine Sprache in einer Zeile:

| Zeichen | Bedeutung | Beispiel |
|---|---|---|
| `ab` | hintereinander | genau ab |
| `a\|b` | oder | a oder b |
| `a*` | beliebig oft, auch keinmal | ε, a, aa, … |
| `a+` | mindestens einmal | a, aa, … |
| `a?` | höchstens einmal | ε, a |
| `( )` | Gruppe | `(ab)*`: ε, ab, abab, … |
| `[a-z]` | ein Zeichen aus der Klasse | ein Kleinbuchstabe |
| `.` | ein beliebiges Zeichen | |

Die Simulation liest das Wort, ohne zurückzuspringen: Sie merkt sich nach jedem Zeichen **alle** Stellen im Ausdruck, an denen sie sein könnte. So arbeitet ein nichtdeterministischer Automat. Die Schreibweisen in Programmiersprachen haben oft mehr Zeichen und manche Erweiterungen, die über reguläre Sprachen hinausgehen. Hier gibt es nur die oben genannten.

**Mit regulären Ausdrücken geht nicht alles.** Einen Ausdruck für „erst a, dann gleich viele b“ gibt es nicht. `a*b*` passt auch auf aab. `(ab)*` passt auf abab. Ein regulärer Ausdruck, wie ein endlicher Automat, kann nicht beliebig weit zählen. Wähle in der Ansicht das Ziel aⁿbⁿ: Zu jedem deiner Versuche zeigt die Simulation ein Gegenbeispiel.

## Chomsky-Hierarchie

Noam Chomsky hat Grammatiken nach der Form ihrer Regeln in vier Typen eingeteilt:

| Typ | Name | Form der Regeln | erkennende Maschine |
|---|---|---|---|
| 0 | allgemein | beliebig (links mindestens ein Nichtterminal) | Turingmaschine |
| 1 | kontextsensitiv | rechte Seite nie kürzer als die linke (Ausnahme S → ε) | linear beschränkte Turingmaschine |
| 2 | kontextfrei | links genau ein Nichtterminal | Kellerautomat |
| 3 | regulär | rechtsregulär (oder linksregulär) | endlicher Automat |

Jeder Typ 3 ist auch Typ 2 und so weiter, aber nicht umgekehrt. Bei Typ 1 gilt die übliche Vereinbarung: S → ε ist erlaubt, wenn S auf keiner rechten Seite steht. Bei Typ 2 und Typ 3 lassen viele Bücher ε-Regeln für jedes Nichtterminal zu; an der Sprachklasse ändert das nichts.

**Der Typ der Grammatik ist nicht der Typ der Sprache.** Der Sprachtyp ist der höchste Typ, für den es **irgendeine** Grammatik gibt. Für a\*b\* gibt es die Grammatik S → AB, A → aA | ε, B → bB | ε. Sie ist vom Typ 2. Trotzdem ist a\*b\* eine reguläre Sprache, denn es gibt auch eine Grammatik vom Typ 3 und einen endlichen Automaten.

| Sprache | engster Typ | Warum |
|---|---|---|
| a\*b\* | 3 | Nur die Reihenfolge zählt. |
| gerade viele a | 3 | Zwei Zustände genügen. |
| aⁿbⁿ | 2 | Zählen mit einem Stapel. |
| Klammerpaare | 2 | Jede Klammer auf den Stapel. |
| Palindrome | 2 | Stapel: erst hinein, dann rückwärts vergleichen. |
| aⁿbⁿcⁿ (n ≥ 1) | 1 | Ein Stapel reicht nicht für drei gleiche Anzahlen. |
| ww (ein Wort zweimal) | 1 | Der Stapel gibt die Zeichen rückwärts zurück. |
| Halteproblem | 0 | Es gibt eine Grammatik, aber kein Verfahren, das immer endet. |

## Ausprobieren

1. [Leite aaabbb ab](?mode=ableiten&gr=anbn). Wie viele Schritte brauchst du? Warum geht es nicht schneller?
2. [Klammern ableiten](?mode=ableiten&gr=klammern): Erzeuge (()()). Wie oft brauchst du jede der beiden Regeln?
3. [Sackgasse ansehen](?mode=ableiten&gr=anbn&d=0011): Aus ab wird nie mehr aaabbb. Geh zurück und wähle anders.
4. [Sätze bauen](?mode=ableiten&gr=satz): Bilde andere Sätze. Wie viele verschiedene erlaubt die Grammatik?
5. [Zwei Bäume vergleichen](?mode=baum&tv=zwei&ex=a%2Ba%2Aa&va=2): Wo genau unterscheiden sich die Bäume?
6. [Bezeichner prüfen](?mode=diagramm&dg=name&w=max_wert): Probiere auch `2x` und `_x`.
7. [Grammatik und Automat](?mode=regulaer&rg=endet-ab&w=baab): Zu welcher Regel gehört der Pfeil zurück zum Start?
8. [Reicht a\*b\* für aⁿbⁿ?](?mode=regex&rx=a%2Ab%2A&zl=anbn&w=aab): Suche einen besseren Ausdruck und sieh dir die Gegenbeispiele an.
9. [Grammatiktyp und Sprachtyp](?mode=chomsky&cl=astarbstar&gv=2&w=aabbb): Wechsle zwischen den beiden Grammatiken.
10. [Eigene Grammatik](?mode=ableiten&gr=eigen&eg=S%3EaS%7CaSb%7Ca&z=aaab): erst a, dann weniger b. Finde eine Ableitung für aaab.

## Aufgaben

Die Aufgaben öffnen sich in der Ansicht „Üben“; dort kannst du die Lösung prüfen. Es gibt 15 Aufgabenarten auf zwei Niveaus, jede mit wechselnden Zahlen.

### Grundwissen

1. [Welches Wort kann man ableiten?](?mode=ueben&qn=1&_hide=1)
2. [Wie viele Schritte braucht abba?](?mode=ueben&qn=2&_hide=1)
3. [Eine Regel anwenden](?mode=ueben&qn=3&_hide=1)
4. [Ein Wort mit 4 Zeichen eingeben](?mode=ueben&qn=4&_hide=1)
5. [Welches Wort führt durch das Syntaxdiagramm?](?mode=ueben&qn=5&_hide=1)

<details>
<summary>Lösungen</summary>

1. ab, denn S ⇒ aSb ⇒ ab.
2. Drei Schritte: S ⇒ aSa ⇒ abSba ⇒ abba. Der letzte Schritt benutzt S → ε.
3. (T+T)\*F. Nur das linke passende E wird ersetzt.
4. aabb ist das einzige Wort mit vier Zeichen.
5. AB-C305: ein oder zwei Großbuchstaben, Strich, ein oder zwei Großbuchstaben, dann ein bis drei Ziffern.

</details>

### Weiterdenken

6. [Welchen Typ hat die Grammatik?](?mode=ueben&qn=8&_hide=1)
7. [Welchen Typ hat die Sprache aⁿbⁿcⁿ?](?mode=ueben&qn=9&_hide=1)
8. [Wie viele Ableitungsbäume?](?mode=ueben&qn=10&_hide=1)
9. [Welche Grammatik passt zum Automaten?](?mode=ueben&qn=11&_hide=1)
10. [Ein Wort finden, das a\*b\* nicht kennt](?mode=ueben&qn=13&_hide=1)
11. [Was rechnet dieser Baum aus?](?mode=ueben&qn=14&_hide=1)
12. [aⁿbⁿ widerlegen](?mode=ueben&qn=15&_hide=1)

<details>
<summary>Lösungen</summary>

6. Typ 2: Links steht immer genau ein Nichtterminal, rechts darf Beliebiges stehen.
7. Typ 1. Ein Stapel kann nicht zugleich a mit b und b mit c vergleichen.
8. Zwei: (a\*a)+a und a\*(a+a).
9. S → aA | bS | ε; A → aS | bA. Jeder Pfeil von A nach B mit x wird zur Regel A → xB, jeder Endzustand zur Regel A → ε.
10. Zum Beispiel ba. Es passt auf (a|b)\*, aber nicht auf a\*b\*.
11. Mit a = 5 rechnet der Baum a+(a\*a) = 30. Der andere Baum würde 50 ergeben.
12. Zum Beispiel abab. Es passt auf (ab)\*, gehört aber nicht zu aⁿbⁿ.

</details>

## Für Lehrkräfte

**Ideen für den Unterricht**

- Einstieg mit Satzbau: Die Klasse legt mit Wortkarten Sätze nach den Regeln und entdeckt, dass Grammatik etwas über die Form sagt, nicht über den Sinn.
- Mehrdeutigkeit zuerst an einem Satz („Ich sehe den Mann mit dem Fernglas“), dann am Rechenterm.
- Die Gegenbeispiele zu aⁿbⁿ machen deutlich, warum der Automat ein Gedächtnis braucht. Danach lässt sich der Kellerautomat motivieren.
- Lasst die Lernenden eine eigene Grammatik entwerfen, den Link tauschen und sich gegenseitig Wörter ableiten lassen.

**Unplugged**

Jede Gruppe erhält Karten mit den Regeln S → aSb und S → ε sowie Zettel für die Zeichen. Eine Person legt die Satzform, eine zweite wählt die Regel. Wer zuerst aaabbb gelegt hat, gewinnt; danach zeichnet die Gruppe den Ableitungsbaum mit Faden an der Tafel.

**Hinweise**

- Die Schreibweise ε für das leere Wort, Zeichen für Alternativen und die Form der EBNF unterscheiden sich von Buch zu Buch. Vergleicht die Schreibweise der Simulation mit der im Unterricht üblichen.
- Die Simulation beschränkt Länge und Zahl der Schritte. Das sind Grenzen der Darstellung, nicht der Sprachen.
- Alle Ansichten lassen sich mit Tastatur bedienen.
