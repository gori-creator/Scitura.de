---
description: Galtonbrett – Kugeln fallen durch Nagelreihen. Ein Weg, das Pascal'sche Dreieck, Bereiche, Versuch gegen Theorie, Alltagsbeispiele und Übungen.
---

## Worum geht es?

Auf einem **Galtonbrett** fallen Kugeln durch $n$ Reihen von Nägeln. An jedem Nagel springt eine Kugel mit der Wahrscheinlichkeit $p$ nach **rechts** und mit $1 - p$ nach **links**. Am Ende landet sie in einem der Fächer $0, 1, \ldots, n$. Die Fachnummer $k$ ist genau die **Anzahl der Rechts-Sprünge**.

Jeder Nagel ist ein **Bernoulli-Versuch**, der ganze Weg eine **Bernoulli-Kette** der Länge $n$. Die Anzahl $X$ der Rechts-Sprünge ist **binomialverteilt**:

$$
P(X = k) = \binom{n}{k} \cdot p^k \cdot (1 - p)^{n - k}
$$

- $\binom{n}{k}$ („$n$ über $k$“) zählt die **Wege** zum Fach $k$. Diese Zahlen bilden das **Pascal'sche Dreieck**: Die Anzahl der Wege zu einem Nagel ist die Summe der Wege zu den beiden Nägeln darüber.
- $p^k \cdot (1 - p)^{n - k}$ ist die Wahrscheinlichkeit für **einen** solchen Weg.

**Erwartungswert und Standardabweichung:**

$$
\mu = n \cdot p \qquad \sigma = \sqrt{n \cdot p \cdot (1 - p)}
$$

Bei vielen Reihen nähert sich die Form der Verteilung einer **Glockenkurve**. Als Faustregel gilt die Näherung als gut, wenn $\sigma > 3$ ist (Laplace-Bedingung).

## Die Ansichten

Unter „Thema“ wählst du, was du sehen willst.

- **Kugeln fallen lassen:** Eine, 10, 100 oder 1000 Kugeln. Wahlweise mit erwarteter Anzahl je Fach, Glockenkurve und der Zahl der Wege an den Nägeln.
- **Ein Weg:** Eine Kugel Nagel für Nagel („Schritt zurück“, „Nächster Nagel“, „Abspielen“). Die Wahrscheinlichkeit des Weges wird Schritt für Schritt multipliziert. Du kannst alle Wege ins selbe Fach nacheinander oder gleichzeitig ansehen.
- **Pascal'sches Dreieck bauen:** Zeile für Zeile. Tippe eine Zahl an, um ihre Wege und die Rechnung zu sehen.
- **Bereich:** Wahrscheinlichkeit für „höchstens“, „mindestens“ oder „von … bis“. Auch die Umgebungen $\mu \pm \sigma$ und $\mu \pm 2\sigma$ gibt es mit den genauen Werten. Tippe auf eine Säule, um die Grenze zu setzen.
- **Versuch gegen Theorie:** 50 bis 5000 Kugeln. Gemessene Anteile stehen neben der Theorie, darunter sieht man die größte Abweichung.
- **Im Alltag:** Münzwürfe, geratene Testfragen und Freiwürfe. Jeder Versuch entspricht einem Nagel, ein Treffer heißt „rechts“.
- **Üben:** drei Reihen von Aufgaben (Wege und Fächer, Grundlagen, Erweitert) mit Lösungsweg.

## Modellgrenzen

- Die Kugeln beeinflussen sich nicht und springen an jedem Nagel unabhängig vom bisherigen Weg.
- Ein echtes Brett trifft $p = 0{,}5$ nur ungefähr, und Kugeln prallen manchmal über Nägel hinweg.
- Beim Freiwurf nimmt das Modell an, dass jeder Wurf gleich gut gelingt. In Wirklichkeit ändern Übung, Nervosität und Ermüdung die Trefferquote.
- Die Faustregeln 68 % und 95 % gelten für die Glockenkurve. Beim Brett zählen nur ganze Fächer, deshalb kann der genaue Wert deutlich abweichen.

## Ausprobieren

1. Lass einzelne Kugeln fallen und verfolge ihren Weg. Wie hängt das Fach mit der Folge aus L und R zusammen? [Ein Weg](?mode=way&st=0)
2. Blende das Pascal'sche Dreieck ein. Warum landen in der Mitte mehr Kugeln? [Pascal'sches Dreieck](?n=6&pascal=1&binomial=1)
3. Zeige alle Wege in Fach 3. Welche Kanten werden am häufigsten benutzt? [Alle Wege](?mode=way&n=6&lr=RLRLRL&wa=1)
4. Stelle $p = 0{,}7$ ein. Wohin verschiebt sich die Verteilung? [Schief](?p=0.7&binomial=1)
5. Vergleiche 50 und 5000 Kugeln. Wird die Abweichung immer kleiner? [Versuch gegen Theorie](?mode=test&tn=5000)
6. **Üben:** Rechne, trag dein Ergebnis ein und lass es prüfen. [Grundlagen](?mode=quiz&nv=1&q=1)

## Aufgaben

### Aufgabe 1: Wahrscheinlichkeit für ein Fach

Ein Galtonbrett hat $n = 4$ Reihen, $p = 0{,}5$. Mit welcher Wahrscheinlichkeit landet eine Kugel in Fach 2? [Brett ansehen](?mode=range&n=4&rt=between&a=2&b=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$P(X = 2) = \binom{4}{2} \cdot 0{,}5^2 \cdot 0{,}5^2 = \frac{6}{16} = 37{,}5\,\%$$

Es gibt 6 Wege mit genau zwei Rechts-Sprüngen (z. B. RRLL, RLRL, …).

</details>

### Aufgabe 2: Wege zählen

Wie viele Wege führen bei $n = 6$ Reihen in Fach 3? Rechne und prüfe im Pascal'schen Dreieck. [Dreieck ansehen](?mode=tri&zn=6&zz=6&zk=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$\binom{6}{3} = \frac{6 \cdot 5 \cdot 4}{3 \cdot 2 \cdot 1} = 20$$

Im Dreieck steht in Zeile 6 die 20 als Summe der beiden Zahlen darüber: $10 + 10 = 20$.

</details>

### Aufgabe 3: Ein bestimmter Weg

Bei $p = 0{,}7$ springt eine Kugel nacheinander R, L, R. Wie wahrscheinlich ist genau dieser Weg? [Weg ansehen](?mode=way&n=3&p=0.7&lr=RLR&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$0{,}7 \cdot 0{,}3 \cdot 0{,}7 = 0{,}147 = 14{,}7\,\%$$

Es gibt 3 Wege in Fach 2, also $P(X = 2) = 3 \cdot 0{,}147 = 44{,}1\,\%$.

</details>

### Aufgabe 4: Höchstens drei

$n = 8$, $p = 0{,}5$. Wie wahrscheinlich landet eine Kugel höchstens in Fach 3? [Säulen ansehen](?mode=range&n=8&rt=le&a=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$P(X \le 3) = \frac{1 + 8 + 28 + 56}{256} = \frac{93}{256} \approx 36{,}3\,\%$$

</details>

### Aufgabe 5: Erwartungswert und Streuung

Berechne $\mu$ und $\sigma$ für $n = 10$ und $p = 0{,}7$. Prüfe danach mit 1000 Kugeln. [Versuch](?mode=test&n=10&p=0.7&tn=1000&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\mu = 10 \cdot 0{,}7 = 7$ und $\sigma = \sqrt{10 \cdot 0{,}7 \cdot 0{,}3} = \sqrt{2{,}1} \approx 1{,}45$. Der Mittelwert der 1000 Kugeln liegt meist sehr nahe bei 7.

</details>

### Aufgabe 6: Test raten

Ein Test hat 8 Fragen mit je 4 Antworten, eine ist richtig. Du rätst alle. Wie wahrscheinlich sind genau 4 richtig? [Beispiel](?mode=life&sc=test&lk=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$$P(X = 4) = \binom{8}{4} \cdot 0{,}25^4 \cdot 0{,}75^4 = 70 \cdot 0{,}25^4 \cdot 0{,}75^4 \approx 8{,}7\,\%$$

</details>

### Aufgabe 7: Spiegelbild

Wie hängen die Verteilungen für $p = 0{,}3$ und $p = 0{,}7$ zusammen? [Vergleiche](?mode=range&n=8&p=0.3&rt=le&a=2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Vertauscht man links und rechts, wird aus Fach $k$ das Fach $n - k$: $P_{0{,}3}(X = k) = P_{0{,}7}(X = n - k)$.

</details>

## Weiterführend

- [Baumdiagramm und Pfadregeln](../baumdiagramm-pfadregeln/): die Pfadregeln an der Urne.
- [Binomialverteilung](../binomialverteilung/): Histogramm, Treppenfunktion und Bernoulli-Ketten im Detail.
- [Normalverteilung](../normalverteilung/): die Glockenkurve und ihre Flächen.

## Ideen für den Unterricht

- **Einsatz:** Oberstufe (Bernoulli-Ketten, Binomialverteilung). Wege, Pascal'sches Dreieck und Alltagsbeispiele gehen schon früher bei mehrstufigen Zufallsexperimenten.
- **Erst vermuten:** Vor dem ersten Wurf skizzieren alle die erwartete Form der Fächer und vergleichen dann.
- **Gruppen vergleichen:** Mehrere Gruppen werfen je 100 Kugeln. Jede erhält eine etwas andere Verteilung. Zusammengelegt kommen die Häufigkeiten der Theorie näher.
- **Darstellung:** Solange es passt, werden die Kugeln einzeln gestapelt. Die waagerechten Striche (Legende „B(n; p)“) zeigen die erwartete Anzahl $N \cdot P(X = k)$ bei $N$ Kugeln.
- **Üben:** Die Aufgaben sind nummeriert, gleiche Nummer bedeutet gleiche Aufgabe. In der Reihe „Wege und Fächer“ fragen ungerade Nummern die Anzahl der Wege, gerade die Wahrscheinlichkeit in Prozent.
- **Häufige Fehlvorstellungen:**
  - „Die Kugel wird zur Mitte gelenkt.“ Es gibt nur mehr Wege dorthin.
  - „Nach dreimal links muss jetzt rechts kommen.“ Die Nägel haben kein Gedächtnis.
  - „Jedes Fach ist gleich wahrscheinlich, weil jeder Weg gleich wahrscheinlich ist.“ Die Fächer haben unterschiedlich viele Wege.
  - Die Glockenkurve ist eine Näherung. Für kleine $n$ oder $p$ nahe 0 oder 1 passt sie schlecht.
