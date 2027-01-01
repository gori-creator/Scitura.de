## Worum geht es?

Die drei **binomischen Formeln** sind Abkürzungen beim Ausmultiplizieren:

$$
\begin{aligned}
(a + b)^2 &= a^2 + 2ab + b^2 \\
(a - b)^2 &= a^2 - 2ab + b^2 \\
(a + b)(a - b) &= a^2 - b^2
\end{aligned}
$$

Man kann sie als **Flächen** sehen: Ein Quadrat mit der Seitenlänge $a + b$ besteht aus dem Quadrat $a^2$, dem Quadrat $b^2$ und **zwei** Rechtecken mit dem Flächeninhalt $a \cdot b$. Genau diese zwei Rechtecke vergisst man, wenn man fälschlich $(a + b)^2 = a^2 + b^2$ rechnet.

Die Formeln gelten für alle Zahlen – die Flächen sind nur eine Veranschaulichung für positive Längen (bei der 2. und 3. Formel mit $a > b$).

### Das Malkreuz

Woher kommen die Formeln? Beim Ausmultiplizieren wird jeder Summand der ersten Klammer mit jedem der zweiten malgenommen. Das **Malkreuz** ordnet die vier Produkte. Sind beide Klammern gleich, stehen in den beiden gemischten Feldern gleiche Terme – daher $2ab$. Unterscheiden sie sich nur im Vorzeichen, heben sich die gemischten Felder auf.

$$
(x + 4)(x - 4) = x^2 - 4x + 4x - 16 = x^2 - 16
$$

Das Malkreuz hilft auch, wenn gar keine binomische Formel passt, zum Beispiel bei $(2x + 1)(x + 4) = 2x^2 + 9x + 4$.

### Quadratische Ergänzung

Die erste und zweite Formel lassen sich auch **rückwärts** nutzen. Bei $x^2 + 6x$ fehlt zum vollständigen Quadrat $(x + 3)^2 = x^2 + 6x + 9$ nur noch das Eckquadrat $3^2 = 9$. Man ergänzt es und zieht es gleich wieder ab:

$$
x^2 + 6x + 5 = x^2 + 6x + 9 - 9 + 5 = (x + 3)^2 - 4
$$

So erhält man die **Scheitelpunktform** einer Parabel, hier mit dem Scheitel $S(-3 \mid -4)$. Allgemein: $x^2 + px + q = \left(x + \frac{p}{2}\right)^2 - \left(\frac{p}{2}\right)^2 + q$.

### Dritte Potenz

Ein Würfel mit der Kante $a + b$ zerfällt in acht Quader. Je drei davon sind gleich groß, weil die Kante $b$ in drei Richtungen liegen kann:

$$
(a + b)^3 = a^3 + 3a^2b + 3ab^2 + b^3
$$

## Ausprobieren

1. Drücke **Zerlegen** und beobachte, in welche Teile das große Quadrat zerfällt. Wie viele Rechtecke $a \cdot b$ gibt es?
2. Wähle die zweite Formel. Warum muss man $b^2$ wieder **addieren**, obwohl doch etwas abgezogen wird? [2. Formel](?formula=2&a=6&b=2)
3. Wähle die dritte Formel und lass den Streifen umlegen. Welches Rechteck entsteht? [3. Formel](?formula=3&a=6&b=2)
4. Verändere $a$ und $b$ und prüfe die Rechnung mit Zahlen unter **Ergebnisse**.
5. **Kopfrechnen:** Wie rechnet man $49^2$ oder $52 \cdot 48$ ohne Taschenrechner? Die Skizze zeigt die Teilflächen. [49²](?mode=mental&mk=sq&n=49) · [72²](?mode=mental&mk=sq&n=72) · [52 · 48](?mode=mental&mk=prod&r=50&dd=2)
6. **Quadratische Ergänzung:** Drücke „Ergänzen“. Ein Streifen wandert nach oben, und es fehlt nur noch ein Eckquadrat. Wie groß ist es? [x² + 6x + 5](?mode=complete&pc=6&qc=5) · [x² − 4x + 1](?mode=complete&pc=-4&qc=1)
7. **Üben:** Welcher Term passt? Die falschen Antworten sind typische Fehler – nach dem Antippen steht dabei, welcher. [Üben](?mode=quiz&q=1)
8. **Malkreuz:** Geh Schritt für Schritt vor. Bei welchen Klammern verschwindet das Glied mit $x$? [(x + 3)²](?mode=cross) · [(2x − 5)²](?mode=cross&k1=2&l1=-5&k2=2&l2=-5) · [(x + 4)(x − 4)](?mode=cross&l1=4&l2=-4) · [(2x + 1)(x + 4)](?mode=cross&k1=2&l1=1&l2=4)
9. **Terrasse vergrößern:** Schätze zuerst, wie viele Platten fehlen. Drücke dann „Platten legen“. Warum reichen zwei Streifen nicht? [6 × 6 wird 7 × 7](?mode=patio) · [drei Reihen mehr](?mode=patio&tn=8&tk=3)
10. **Puzzle:** Lassen sich die Teile zu einem Quadrat zusammenlegen? Ändere die Zahl der Plättchen, bis es passt. [x² + 6x + 9](?mode=tiles) · [x² + 8x + 12](?mode=tiles&pp=8&pq=12) · [x² + 5x + 6](?mode=tiles&pp=5&pq=6)
11. **Würfel:** Zerlege den Würfel und dreh ihn. Welche Quader sind gleich groß? [(3 + 2)³](?mode=cube)
12. **Aufgaben:** Hier gibt es zwei Niveaus. Die Skizze passt zu den Zahlen. [Grundniveau](?mode=train&an=1) · [erhöhtes Niveau](?mode=train&nv=2&an=1)

## Aufgaben

### Aufgabe 1: Geschickt rechnen

Berechne im Kopf mit einer binomischen Formel: $53^2$, $49^2$ und $21 \cdot 19$.

<details>
<summary>Lösung anzeigen</summary>

- $53^2 = (50 + 3)^2 = 2500 + 300 + 9 = 2809$
- $49^2 = (50 - 1)^2 = 2500 - 100 + 1 = 2401$
- $21 \cdot 19 = (20 + 1)(20 - 1) = 400 - 1 = 399$

</details>

### Aufgabe 2: Ausmultiplizieren

Multipliziere aus: $(x + 4)^2$, $(2x - 3)^2$ und $(5 + y)(5 - y)$.

<details>
<summary>Lösung anzeigen</summary>

- $(x + 4)^2 = x^2 + 8x + 16$
- $(2x - 3)^2 = 4x^2 - 12x + 9$ – Achtung: $(2x)^2 = 4x^2$ und $2 \cdot 2x \cdot 3 = 12x$.
- $(5 + y)(5 - y) = 25 - y^2$

</details>

### Aufgabe 3: Den Fehler finden

Tom rechnet $(a + b)^2 = a^2 + b^2$. Überprüfe mit $a = 5$ und $b = 2$ und erkläre mit der Simulation, was Tom vergessen hat.

<details>
<summary>Lösung anzeigen</summary>

$(5 + 2)^2 = 49$, aber $5^2 + 2^2 = 29$. Es fehlen $20 = 2 \cdot 5 \cdot 2$, also die **zwei Rechtecke** $a \cdot b$. [In der Simulation zeigen](?formula=1&a=5&b=2)

</details>

### Aufgabe 4: Rückwärts – faktorisieren

Schreibe als Produkt: $x^2 + 10x + 25$, $49 - y^2$ und $9a^2 - 12ab + 4b^2$.

<details>
<summary>Lösung anzeigen</summary>

- $x^2 + 10x + 25 = (x + 5)^2$
- $49 - y^2 = (7 + y)(7 - y)$
- $9a^2 - 12ab + 4b^2 = (3a - 2b)^2$

</details>

### Aufgabe 5: Scheitelpunktform

Bringe $f(x) = x^2 + 8x - 3$ mit quadratischer Ergänzung in die Scheitelpunktform und gib den Scheitel an. [Aufgabe laden](?mode=complete&pc=8&qc=-3&numbers=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Hälfte von $8$ ist $4$, und $4^2 = 16$:

$$
x^2 + 8x - 3 = x^2 + 8x + 16 - 16 - 3 = (x + 4)^2 - 19
$$

Scheitel $S(-4 \mid -19)$. [In der Simulation zeigen](?mode=complete&pc=8&qc=-3)

</details>

### Aufgabe 6: Die Terrasse

Eine quadratische Terrasse wächst an zwei Seiten um je eine Reihe und bleibt quadratisch. Dafür braucht man $21$ neue Platten. Wie groß war sie vorher?

<details>
<summary>Lösung anzeigen</summary>

Aus $n \times n$ wird $(n + 1) \times (n + 1)$. Neu sind $(n + 1)^2 - n^2 = 2n + 1$ Platten. Aus $2n + 1 = 21$ folgt $n = 10$. Vorher lagen also $10 \times 10 = 100$ Platten. [In der Simulation zeigen](?mode=patio&tn=10&lg=1)

</details>

### Aufgabe 7: Quadrat oder nicht?

Welche Terme sind vollständige Quadrate: $x^2 + 10x + 25$, $x^2 + 8x + 12$ und $x^2 + 5x + 6{,}25$?

<details>
<summary>Lösung anzeigen</summary>

- $x^2 + 10x + 25 = (x + 5)^2$, denn $5^2 = 25$. [Zeigen](?mode=tiles&pp=10&pq=25&jo=1)
- $x^2 + 8x + 12$ ist keines: Nötig wäre $4^2 = 16$, es fehlen $4$. [Zeigen](?mode=tiles&pp=8&pq=12&jo=1)
- $x^2 + 5x + 6{,}25 = (x + 2{,}5)^2$. Mit ganzen Streifen lässt es sich nicht legen, rechnen kann man es trotzdem.

</details>

### Aufgabe 8: Hoch drei

Berechne $11^3$ mit der Formel für $(a + b)^3$.

<details>
<summary>Lösung anzeigen</summary>

$11^3 = (10 + 1)^3 = 1000 + 3 \cdot 100 + 3 \cdot 10 + 1 = 1331$

</details>

## Ideen für den Unterricht

- **Einsatz:** Etwa Klasse 7/8 (Terme mit Klammern, binomische Formeln). Das Flächenmodell eignet sich als Einstieg und als Begründung, warum der Mischterm $2ab$ entsteht.
- **Animation:** Der Knopf unter der Zeichenfläche zerlegt die Figur bzw. setzt sie wieder zusammen. Bei der dritten Formel wird ein Streifen gedreht und umgelegt – eine anschauliche Begründung für $a^2 - b^2$.
- **Kopfrechnen als Einstieg:** „Wer rechnet $49^2$ schneller – mit Taschenrechner oder im Kopf?“ Die Ansicht „Kopfrechnen mit Formeln“ zeigt danach, warum der Trick funktioniert.
- **Üben:** Die Aufgaben sind nummeriert, gleiche Nummer heißt gleiche Aufgabe. Ungerade Nummern verlangen Ausmultiplizieren, gerade Faktorisieren. Jede falsche Antwort steht für einen typischen Fehler, etwa einen vergessenen Mischterm oder ein falsches Vorzeichen.
- **Malkreuz vor der Formel:** Wer zuerst einige Malkreuze ausfüllt, entdeckt die drei Formeln selbst. Regler ändern, Ergebnisse vergleichen, Regel formulieren lassen.
- **Terrasse als Sachaufgabe:** „Aus 6 × 6 soll 7 × 7 werden. Wie viele Platten kaufen wir?“ Die häufige Antwort 12 führt direkt zur Ecke $b^2$.
- **Aufgaben mit Nummern:** Gleiche Nummer heißt gleiche Aufgabe, auch im geteilten Link. So kann eine Gruppe zum Beispiel die Nummern 1 bis 9 bearbeiten und vergleichen. Das erhöhte Niveau enthält quadratische Ergänzung, Kürzen und $(a + b)^3$.
- **Häufige Stolpersteine:**
  - $(a + b)^2 = a^2 + b^2$ („Quadrat wird auf die Summanden verteilt“).
  - Bei $(a - b)^2$ wird $+b^2$ als Fehler empfunden. Die Simulation zeigt, dass $b^2$ beim Abziehen der beiden Streifen doppelt abgezogen wird.
  - $(2x)^2 = 2x^2$ statt $4x^2$.
- **Grenzen des Modells:** Flächen setzen positive Längen voraus, bei der 2. und 3. Formel außerdem $a > b$. Ist $a \le b$, zeigt die Simulation dort kein Flächenmodell, die Rechnung mit Zahlen unter **Ergebnisse** stimmt aber weiter, z. B. $(3 - 5)^2 = 4 = 9 - 30 + 25$. Auch für negative Zahlen gelten die Formeln – das können Sie mit Zahlenbeispielen prüfen lassen.
