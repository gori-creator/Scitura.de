---
description: "Poisson-, hypergeometrische, geometrische und Exponentialverteilung: zählen, ziehen, warten und entscheiden, welche Verteilung passt. Mit Grenzfall der Binomialverteilung und Übungen."
---

## Worum geht es?

Die [Binomialverteilung](../binomialverteilung/) passt, wenn ein Versuch eine **feste Zahl** $n$ von Malen unabhängig und mit gleicher Trefferwahrscheinlichkeit $p$ wiederholt wird. Viele Fragen sehen anders aus: Man zählt Ereignisse in einem Zeitraum, man zieht ohne Zurücklegen, man wartet auf den ersten Treffer oder man misst eine Zeit. Dafür gibt es eigene Verteilungen. (Zur Näherung mit der Glockenkurve siehe [Normalverteilung](../normalverteilung/).)

| Verteilung | Frage | Werte | Erwartungswert | Varianz |
|---|---|---|---|---|
| Binomial | Wie viele Treffer bei $n$ Versuchen? | $0, \dots, n$ | $np$ | $np(1-p)$ |
| Poisson | Wie viele Ereignisse im Zeitraum? | $0, 1, 2, \dots$ | $\lambda$ | $\lambda$ |
| Hypergeometrisch | Wie viele Treffer ohne Zurücklegen? | $0, \dots, n$ | $n\frac{M}{N}$ | $n\frac{M}{N}\left(1-\frac{M}{N}\right)\frac{N-n}{N-1}$ |
| Geometrisch | Beim wievielten Versuch der erste Treffer? | $1, 2, 3, \dots$ | $\frac1p$ | $\frac{1-p}{p^2}$ |
| Exponential | Wie lange bis zum nächsten Ereignis? | $t \ge 0$ (stetig) | $\frac1\lambda$ | $\frac1{\lambda^2}$ |

## Poisson-Verteilung: Ereignisse zählen

Anrufe in einer Minute, Tippfehler auf einer Seite, Zerfälle in einer Sekunde: Es gibt keine feste Zahl von Versuchen, aber eine mittlere Anzahl $\lambda$ je Abschnitt. Dann gilt

$$P(X = k) = \frac{\lambda^k}{k!}\, e^{-\lambda}, \qquad k = 0, 1, 2, \dots$$

**Voraussetzungen:** Die Ereignisse treten unabhängig voneinander auf, die mittlere Rate ist konstant, und zwei Ereignisse fallen nie genau zusammen. Verletzt ist das etwa, wenn Autos hinter einer Ampel in Gruppen kommen oder wenn die Anrufe mittags häufiger sind als nachts.

$\lambda$ ist ein **Mittelwert**, keine Vorschrift: Bei $\lambda = 3$ kommen in manchen Minuten 0 Anrufe und in anderen 7. $\lambda$ gehört außerdem zu einem bestimmten Zeitraum: Bei 3 Ereignissen pro Minute ist für 30 Sekunden $\lambda = 1{,}5$.

## Der Grenzfall der Binomialverteilung

Hält man $\lambda = n \cdot p$ fest und lässt $n$ wachsen, nähert sich $B(n;p)$ der Poisson-Verteilung:

$$\binom{n}{k} p^k (1-p)^{n-k} = \frac{\lambda^k}{k!} \cdot \frac{n (n-1) \cdots (n-k+1)}{n^k} \cdot \left(1 - \frac{\lambda}{n}\right)^{n} \cdot \left(1 - \frac{\lambda}{n}\right)^{-k} .$$

Für $n \to \infty$ geht der zweite Faktor gegen 1 (jeder der $k$ Brüche $\frac{n-i}{n}$ geht gegen 1), der dritte gegen $e^{-\lambda}$ und der vierte gegen 1. Übrig bleibt $\frac{\lambda^k}{k!} e^{-\lambda}$.

Wie gut ist das bei endlichem $n$? Für $\lambda = 3$ beträgt der größte Unterschied bei $n = 10$ etwa 4,3 Prozentpunkte, bei $n = 50$ etwa 0,7 und bei $n = 500$ weniger als 0,1. Als **Faustregel** (keine bewiesene Grenze) gilt oft $n \ge 50$ und $p \le 0{,}05$. Bewiesen ist dagegen die Schranke von Le Cam: Alle Abweichungen zusammen sind höchstens $2 n p^2$.

## Hypergeometrische Verteilung: ohne Zurücklegen

In einer Urne liegen $N$ Kugeln, davon $M$ Treffer. Man zieht $n$ Kugeln **ohne Zurücklegen**. Dann ist

$$P(X = k) = \frac{\binom{M}{k} \binom{N-M}{n-k}}{\binom{N}{n}} .$$

**Voraussetzung:** Jede Auswahl von $n$ Kugeln ist gleich wahrscheinlich. Die Züge sind **nicht** unabhängig, weil sich der Inhalt nach jedem Zug ändert. Ist die Urne groß gegenüber der Stichprobe (Faustregel $n \le 0{,}05 \cdot N$), ist die Binomialverteilung mit $p = \frac{M}{N}$ eine gute Näherung. Beim Lotto oder bei kleinen Prüfmengen ist sie das nicht.

## Geometrische Verteilung: auf den ersten Treffer warten

Man wiederholt einen Versuch mit Trefferwahrscheinlichkeit $p$, bis zum ersten Mal ein Treffer kommt. Hier ist $X$ die **Nummer des Versuchs** mit dem ersten Treffer (ab 1):

$$P(X = k) = (1-p)^{k-1}\, p, \qquad P(X \le k) = 1 - (1-p)^k .$$

Manche Bücher zählen stattdessen die **Fehlversuche** $Y = X - 1$ (ab 0): $P(Y = k) = (1-p)^k p$. Vor dem Rechnen klärt man deshalb, was gezählt wird.

**Gedächtnislosigkeit:** Nach $m$ Fehlversuchen ist die Wahrscheinlichkeit, noch $k$ weitere Fehlversuche zu erleben, genauso groß wie zu Beginn:

$$P(X > m + k \mid X > m) = P(X > k) = (1-p)^k .$$

Der Irrtum „jetzt muss die Sechs doch bald kommen“ ist damit widerlegt. Der Würfel merkt sich nichts.

## Exponentialverteilung: Wartezeiten

Treten Ereignisse unabhängig mit konstanter Rate $\lambda$ auf, so ist die Zeit $T$ bis zum nächsten Ereignis exponentialverteilt, mit der Dichte $f(t) = \lambda e^{-\lambda t}$ für $t \ge 0$:

$$P(T \le t) = 1 - e^{-\lambda t}, \qquad E(T) = \frac1\lambda .$$

- $T$ ist **stetig**. Eine Wahrscheinlichkeit ist eine **Fläche** unter der Dichte. Für einen einzelnen Zeitpunkt ist $P(T = t) = 0$.
- Die Dichte ist **keine** Wahrscheinlichkeit. Sie hat die Einheit „je Stunde“ und darf größer als 1 sein: bei $\lambda = 2$ je Stunde ist $f(0) = 2$.
- Für einen schmalen Streifen gilt näherungsweise $P(t \le T \le t + d) \approx f(t) \cdot d$.
- Auch $T$ ist gedächtnislos: $P(T > s + t \mid T > s) = P(T > t)$.
- Die **Halbwertszeit** ist der Median $\frac{\ln 2}{\lambda}$, nicht der Mittelwert $\frac1\lambda$. Nach der mittleren Wartezeit sind bereits $1 - e^{-1} \approx 63{,}2\,\%$ der Fälle eingetreten.

**Grenzen:** Bauteile, die verschleißen, altern; ihre Ausfallrate ist nicht konstant. Ein Bus mit Fahrplan kommt nicht zufällig.

## Ausprobieren

- [Hotline, 100 Minuten](?mode=beob&sit=anruf&lam=3&st=7&bk=5&sd=1): Wie oft kamen höchstens 5 Anrufe? Vergleiche mit $P(X \le 5)$. Spiele dann von wenigen Minuten aus ab.
- [Rosinen im Kuchen](?mode=beob&sit=rosinen&lam=4&st=6&bk=0&sd=2): Wie wahrscheinlich ist ein Stück ohne Rosinen?
- [Näherung bei n = 10](?mode=grenz&gl=3&gn=0&gk=3): Erhöhe die Stufe von $n$ und beobachte die Differenzen.
- [Lotto 6 aus 49](?mode=urne&un=49&um=6&uz=6&uk=3&uv=1&ud=30&sd=4): Wie groß ist der Unterschied zum Ziehen mit Zurücklegen?
- [Große Urne](?mode=urne&un=100&um=30&uz=5&uk=2&uv=1&ud=30&sd=2): Hier liegen beide Verteilungen nah beieinander.
- [Versuch für Versuch](?mode=treffer&tp=0.17&tk=3&tm=10&tz=versuch&tr=0&sd=6): Spiele ab. Ändert sich nach vielen Fehlversuchen etwas?
- [Wartezeit](?mode=warte&wa=flaeche&rt=0.5&wt=2): Ab welcher Zeit $t$ ist $P(T \le t)$ größer als 90 %?
- [Genau 2 Stunden?](?mode=warte&wa=punkt&rt=0.5&wt=2&wd=0.5): Mach den Streifen schmaler.
- [100 Geräte](?mode=warte&wa=halb&rt=0.5&wt=1.5&sd=3): Vergleiche die Halbwertszeit mit der mittleren Lebensdauer.
- [Welche passt?](?mode=wahl&wf=3&wg=0&wr=0): Entscheide, bevor du den Weg anzeigen lässt.

## Aufgaben

**1. Callcenter.** Im Mittel kommen 3 Anrufe pro Minute. Wie wahrscheinlich kommt in einer Minute kein Anruf, wie wahrscheinlich mindestens einer? [Aufgabe laden](?mode=beob&sit=anruf&lam=3&st=7&bk=0&sd=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P(X = 0) = e^{-3} \approx 0{,}0498$, also rund 5,0 %. Gegenereignis: $P(X \ge 1) = 1 - e^{-3} \approx 95{,}0\,\%$.

</details>

**2. Glühlampen.** Von 400 Lampen ist jede unabhängig mit $p = 0{,}005$ defekt. Berechne näherungsweise die Wahrscheinlichkeit, dass keine defekt ist, und vergleiche mit dem genauen Wert.

<details><summary>Lösung anzeigen</summary>

$\lambda = 400 \cdot 0{,}005 = 2$. Poisson: $e^{-2} \approx 13{,}53\,\%$. Genau (binomial): $0{,}995^{400} \approx 13{,}47\,\%$. Die Näherung liegt um rund 0,07 Prozentpunkte daneben.

</details>

**3. Fahrräder.** Eine Messstelle passieren im Mittel 3 Fahrräder pro Minute. Wie wahrscheinlich sind genau 2 Fahrräder in 30 Sekunden?

<details><summary>Lösung anzeigen</summary>

Für 30 Sekunden ist $\lambda = 1{,}5$. $P(X = 2) = \frac{1{,}5^2}{2!} e^{-1{,}5} \approx 25{,}1\,\%$.

</details>

**4. Qualitätskontrolle.** In einer Lieferung von 20 Teilen sind 4 defekt. 5 Teile werden ohne Zurücklegen geprüft. Wie wahrscheinlich ist kein defektes dabei? Was ergäbe die Rechnung mit Zurücklegen? [Aufgabe laden](?mode=urne&un=20&um=4&uz=5&uk=0&uv=1&ud=0&sd=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P(X = 0) = \dfrac{\binom{4}{0}\binom{16}{5}}{\binom{20}{5}} = \dfrac{4368}{15504} \approx 28{,}2\,\%$. Mit Zurücklegen: $0{,}8^5 \approx 32{,}8\,\%$. Die Stichprobe ist ein Viertel der Lieferung, die Näherung taugt hier nicht.

</details>

**5. Lotto.** Berechne die Wahrscheinlichkeit für genau 3 Richtige bei „6 aus 49“.

<details><summary>Lösung anzeigen</summary>

$\dfrac{\binom{6}{3}\binom{43}{3}}{\binom{49}{6}} = \dfrac{20 \cdot 12341}{13983816} \approx 1{,}8\,\%$.

</details>

**6. Raten.** Eine Frage hat vier Antworten; es wird jedes Mal geraten ($p = 0{,}25$). Wie wahrscheinlich ist der erste Treffer genau beim 3. Versuch? Wie viele Versuche braucht man für eine Trefferchance von mindestens 90 %? [Aufgabe laden](?mode=treffer&tp=0.25&tk=3&tm=0&tz=versuch&tr=0&sd=9&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P(X = 3) = 0{,}75^2 \cdot 0{,}25 \approx 14{,}1\,\%$. Aus $1 - 0{,}75^n \ge 0{,}9$ folgt $n \ge \frac{\ln 0{,}1}{\ln 0{,}75} \approx 8{,}0039$, also $n = 9$. Bei $n = 8$ sind es erst 89,99 %.

</details>

**7. Wartezeit.** Ein Bauteil ohne Alterung fällt mit der Rate $\lambda = 0{,}5$ je Stunde aus. Wie wahrscheinlich fällt es in den ersten 2 Stunden aus? Nach welcher Zeit sind 90 % solcher Teile ausgefallen? [Aufgabe laden](?mode=warte&wa=flaeche&rt=0.5&wt=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P(T \le 2) = 1 - e^{-1} \approx 63{,}2\,\%$. Aus $1 - e^{-0{,}5 t} = 0{,}9$ folgt $t = 2 \ln 10 \approx 4{,}6$ Stunden.

</details>

**8. Schon gewartet.** Bei derselben Rate läuft ein Teil bereits 3 Stunden. Wie wahrscheinlich hält es noch mehr als 2 Stunden?

<details><summary>Lösung anzeigen</summary>

Wegen der Gedächtnislosigkeit: $P(T > 5 \mid T > 3) = P(T > 2) = e^{-1} \approx 36{,}8\,\%$.

</details>

## Ideen für den Unterricht

- **Daten selbst erheben:** In gleich langen Abschnitten etwas Zufälliges zählen (Fehler in Textseiten, Rosinen in Keksstücken) und mit der Poisson-Verteilung vergleichen. Dabei die Voraussetzungen kritisch prüfen.
- **Schätzen vor Rechnen:** Die Klasse tippt, wie wahrscheinlich nach zehn Fehlversuchen eine Sechs ist. Danach wird die Ansicht „Erster Treffer“ abgespielt.
- **Kontroverse Dichte:** Die Ansicht „Wartezeit“ mit $\lambda = 2$ zeigen und fragen, ob eine Wahrscheinlichkeit von 2 sein kann.
- **Modellkritik:** In „Welche passt?“ zu jeder Situation eine Abwandlung formulieren, bei der das Modell nicht mehr passt.
- **Zum Vertiefen:** Den Grenzübergang von der Binomial- zur Poisson-Verteilung Schritt für Schritt begründen (erhöhtes Niveau).

Die angezeigten Zufallsversuche sind simuliert und bei gleicher Laufnummer immer gleich. Berechnete Werte und simulierte Häufigkeiten sind getrennt beschriftet. Tabellenwerte sind so gerundet, dass sie sich zu den angezeigten Summen ergänzen; ein Einzelwert kann dadurch in der letzten Stelle um 0,01 abweichen.
