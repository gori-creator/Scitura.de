---
description: "Nichtdeterministische Automaten: alle Wege gleichzeitig verfolgen, Powerset Construction vom NEA zum DEA, Zustandszahlen vergleichen, ε-Übergänge, eigene Automaten, Aufgaben."
---

## Worum geht es?

Stell dir ein **Heckenlabyrinth** vor. An jeder Gabelung kannst du nur einen Weg nehmen. Eine ganze Gruppe kann sich dagegen **aufteilen** und alle Wege zugleich absuchen. Findet **eine** Person den Ausgang, gilt er als gefunden.

So arbeitet ein **nichtdeterministischer endlicher Automat (NEA)**. Bei einem deterministischen Automaten (**DEA**) führt aus jedem Zustand zu jedem Zeichen genau ein Pfeil. Beim NEA dürfen es

- **mehrere** Pfeile sein,
- **genau einer** oder
- **gar keiner**.

Deshalb kann ein NEA beim Lesen eines Wortes in **mehreren Zuständen gleichzeitig** sein.

**Die wichtigste Regel:** Ein NEA **akzeptiert** ein Wort, wenn **mindestens ein Weg** das ganze Wort liest und in einem Endzustand endet. Andere Wege dürfen scheitern.

Ein NEA **würfelt nicht**. „Nichtdeterministisch“ heißt nicht „zufällig“: Dasselbe Wort bekommt immer dieselbe Antwort.

## Die Beschreibung als Tupel

Ein NEA wird durch fünf Dinge beschrieben: $(Z, E, \delta, z_0, F)$.

| Teil | Bedeutung | Bei „endet auf ab“ |
| --- | --- | --- |
| $Z$ | Menge der Zustände | {q0, q1, q2} |
| $E$ | Eingabealphabet | {a, b} |
| $\delta$ | Überführungsfunktion: Zustand und Zeichen → **Menge** von Zuständen | $\delta(q0, a) = \{q0, q1\}$ |
| $z_0$ | Startzustand | q0 |
| $F$ | Menge der Endzustände | {q2} |

Der Unterschied zum DEA steckt nur in $\delta$: Der Wert ist eine Menge. Sie darf leer sein.

## Durchlaufen: alle Wege auf einmal

In der Ansicht [Endet auf ab](?mode=lauf&bm=ab&w=aab&k=3) liest der NEA das Wort `aab`. Die aktiven Zustände sind nacheinander

$$\{q0\} \to \{q0, q1\} \to \{q0, q1\} \to \{q0, q2\}$$

Am Ende ist q2 dabei, also wird `aab` akzeptiert.

Der **Baum aller Wege** zeigt dasselbe ausführlich. Jede Ebene gehört zu einem Zeichen. Ein Ast, der nicht weitergeht, ist eine **Sackgasse**.

Unter [Selbst raten](?mode=lauf&bm=ab&w=aab&gs=1&gp=0000) siehst du einen Weg, der immer in q0 bleibt. Er endet nicht im Ziel. Trotzdem gehört `aab` zur Sprache: Ein anderer Weg führt nach q2.

## Vom NEA zum DEA: die Powerset Construction

Kann ein NEA mehr als ein DEA? Nein. Die **Powerset Construction** (Teilmengenkonstruktion) baut zu jedem NEA einen DEA für dieselbe Sprache.

Die Idee: Der DEA merkt sich, **welche Menge** von NEA-Zuständen gerade aktiv ist. Jede erreichbare Menge wird ein Zustand des DEA.

1. **Start:** die Menge mit dem Startzustand (bei ε-Pfeilen mit allen, die man so erreicht).
2. **Zelle ausfüllen:** Von jedem Zustand der Menge allen Pfeilen mit dem Zeichen folgen. Die Ziele zusammen bilden die neue Menge.
3. **Neu?** Ist die Menge noch unbekannt, kommt eine neue Zeile dazu.
4. **Fertig**, wenn keine Zelle mehr leer ist.
5. **Endzustände** sind alle Mengen, die mindestens einen Endzustand des NEA enthalten.

Für „endet auf ab“ entsteht diese Tabelle:

| DEA | Menge | a | b |
| --- | --- | --- | --- |
| A (Start) | {q0} | {q0, q1} | {q0} |
| B | {q0, q1} | {q0, q1} | {q0, q2} |
| C (Ende) | {q0, q2} | {q0, q1} | {q0} |

Schritt für Schritt geht das in der Ansicht [Teilmengen](?mode=menge&bm=ab&k=3).

### Die leere Menge

Manchmal gibt es von keinem aktiven Zustand aus einen Pfeil. Dann entsteht die **leere Menge** ∅. Sie ist ein ganz normaler Zustand des DEA: ein **Fangzustand**. Von ∅ aus führt jedes Zeichen wieder nach ∅, und ∅ ist nie ein Endzustand. Zu sehen ist das bei [Anfang und Ende a](?mode=menge&bm=rand&k=2).

## Wie viele Zustände braucht der DEA?

Ein NEA mit $n$ Zuständen hat $2^n$ Teilmengen. Mehr Zustände kann der DEA der Konstruktion nicht bekommen. Oft sind es viel weniger:

| Sprache | NEA | DEA der Konstruktion | kleinster DEA |
| --- | --- | --- | --- |
| endet auf ab | 3 | 3 | 3 |
| enthält aba | 4 | 6 | 4 |
| zwei gleiche Zeichen nacheinander | 4 | 5 | 4 |
| das 3. Zeichen von hinten ist a | 4 | 8 | 8 |
| das 4. Zeichen von hinten ist a | 5 | 16 | 16 |

Zwei Dinge fallen auf. Erstens ist der gebaute DEA **nicht immer der kleinste**. Zweitens gibt es Sprachen, bei denen der DEA wirklich riesig wird.

**Warum?** Bei „das n-te Zeichen von hinten ist a“ weiß der DEA nie, wann das Wort endet. Er muss sich die letzten $n$ Zeichen merken. Dafür gibt es $2^n$ Möglichkeiten. Der NEA „rät“ dagegen einfach, welches a das richtige ist, und braucht nur $n + 1$ Zustände. Vergleiche [das drittletzte Zeichen](?mode=vergleich&bm=hinten&n=3&w=abbaa&k=5).

## ε-Übergänge (Vertiefung)

Ein **ε-Pfeil** darf benutzt werden, **ohne ein Zeichen zu lesen**. Die **ε-Hülle** eines Zustands enthält ihn selbst und alles, was man nur über ε-Pfeile erreicht. Nach jedem Zeichen nimmt man die ε-Hülle der erreichten Menge.

Damit kann man zwei Automaten einfach verbinden: Ein neuer Startzustand führt mit ε in beide. So ist [gerade viele a oder gerade viele b](?mode=menge&bm=oder&k=2) aufgebaut.

## Ausprobieren

1. Öffne [Enthält aba](?mode=lauf&bm=aba&w=babab&k=5). Wie viele Zustände sind höchstens gleichzeitig aktiv?
2. Öffne [die zwei Suchhunde](?mode=lauf&bm=paar&w=abba&k=0) und gehe Zeichen für Zeichen weiter. Wann läuft der erste Weg ins Ziel?
3. Stelle bei den [Teilmengen](?mode=menge&bm=paar&sm=1&k=0) „Zielmengen selbst bestimmen“ ein und fülle die Tabelle allein.
4. Baue unter [Eigener NEA](?mode=eigen&cb=34130440000&w=abba&k=4) einen Automaten, dessen DEA mindestens 6 Zustände hat.
5. Übe mit den [Aufgaben](?mode=ueben&qn=1). Es gibt 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1.** [Der NEA „endet auf ab“](?mode=lauf&bm=ab&w=abab&_hide=1) liest `abab`. Gib nach jedem Zeichen die aktive Menge an.

<details>
<summary>Lösung</summary>

{q0}, {q0, q1}, {q0, q2}, {q0, q1}, {q0, q2}. Am Ende ist q2 dabei: Das Wort wird akzeptiert.

</details>

**2.** [Führe die Powerset Construction aus](?mode=menge&bm=rand&_hide=1) (Wörter, die mit a anfangen und mit a enden). Welche Zustände hat der DEA?

<details>
<summary>Lösung</summary>

A = {q0}, B = {q1, q2}, C = ∅ und D = {q1}. Endzustand ist nur B. C ist ein Fangzustand: Fängt das Wort mit b an, ist nichts mehr zu retten.

</details>

**3.** [Erst a, dann b](?mode=lauf&bm=folge&w=ba&_hide=1): Welche Mengen sind beim Wort `ba` aktiv?

<details>
<summary>Lösung</summary>

Zuerst {q0, q1} (ε-Hülle des Starts), nach b {q1}, nach a ∅. Das Wort wird nicht akzeptiert.

</details>

**4.** [Das vorletzte Zeichen ist a](?mode=menge&bm=hinten&n=2&_hide=1): Wie viele Zustände hat der DEA, und was merkt er sich?

<details>
<summary>Lösung</summary>

4 Zustände: {q0}, {q0, q1}, {q0, q1, q2} und {q0, q2}. Sie stehen für die letzten beiden Zeichen bb, ba, aa und ab (am Wortanfang zählt ein fehlendes Zeichen wie b).

</details>

**5.** Jemand sagt: „Mein Weg durch den NEA ist in einer Sackgasse gelandet, also gehört das Wort nicht zur Sprache.“ Was entgegnest du?

<details>
<summary>Lösung</summary>

Ein gescheiterter Weg beweist nichts. Erst wenn **alle** Wege scheitern oder außerhalb der Endzustände enden, wird das Wort abgelehnt.

</details>

**6.** Ein NEA hat 5 Zustände. Wie viele Zustände kann der DEA der Konstruktion höchstens haben? Muss er so viele haben?

<details>
<summary>Lösung</summary>

Höchstens $2^5 = 32$. Er muss nicht: Gezählt werden nur die erreichbaren Mengen.

</details>

## Ideen für den Unterricht

- **Lebender Automat:** Jeder Zustand ist ein Stuhl. Wer sitzt, ist aktiv. Bei jedem Zeichen stehen alle auf und besetzen die Zielstühle. So wird „gleichzeitig aktiv“ greifbar.
- **Erst entwerfen, dann umwandeln:** Gruppen entwerfen einen NEA für „enthält bab“ und vergleichen ihn mit ihrem DEA für dieselbe Sprache.
- **Vermutung prüfen:** Vor dem Öffnen schätzen lassen, wie viele Zustände der DEA bekommt.
- **Gesprächsanlass:** Warum ist „raten dürfen“ bequem für den Entwurf, obwohl keine Maschine wirklich rät?

## Grenzen des Modells

„Gleichzeitig“ ist eine Sprechweise. Ein NEA ist ein mathematisches Modell, keine Maschine, die sich vervielfältigt. Ein Rechner verfolgt die aktiven Mengen nacheinander, so wie die Powerset Construction. Die Simulation erlaubt höchstens 5 NEA-Zustände, die Zeichen a und b und Wörter bis 8 Zeichen.
