## Worum geht es?

Man kann die Kreiszahl $\pi$ mit **Zufall** bestimmen. Dazu fallen zufällige Punkte auf ein Quadrat mit Seitenlänge 1, in dem ein **Viertelkreis** mit Radius 1 liegt. Die Flächen verhalten sich so:

$$
\frac{A_\text{Viertelkreis}}{A_\text{Quadrat}} = \frac{\frac{1}{4} \pi \cdot 1^2}{1^2} = \frac{\pi}{4}
$$

Fallen die Punkte überall gleich wahrscheinlich, landet ungefähr der Anteil $\frac{\pi}{4} \approx 78{,}5\,\%$ im Viertelkreis. Liegen von $n$ Punkten $k$ im Kreis, gilt also

$$
\frac{k}{n} \approx \frac{\pi}{4} \quad\Rightarrow\quad \pi \approx 4 \cdot \frac{k}{n}.
$$

Ein Punkt $(x \mid y)$ liegt im Viertelkreis, wenn $x^2 + y^2 \le 1$ ist (Satz des Pythagoras).

Der Schätzwert ist selbst zufällig: Zwei Durchgänge liefern fast immer verschiedene Werte. Mit mehr Punkten schwankt er weniger, aber nur langsam. **Für ungefähr 10-mal weniger Schwankung braucht man 100-mal so viele Punkte** (für Ältere: Die typische Abweichung ist proportional zu $\frac{1}{\sqrt{n}}$).

Verfahren, die etwas mit vielen Zufallsversuchen berechnen, heißen **Monte-Carlo-Methoden**. Der Name kommt vom Spielcasino in Monte Carlo und entstand in den 1940er-Jahren.

Mehr zur Zahl $\pi$ selbst (Umfang, Kreisfläche, Archimedes) zeigt [Kreisumfang, Kreisfläche und die Zahl π](../../flaechen-und-koerper/kreiszahl-pi/), mehr zur Trefferquote bei vielen Versuchen [Gesetz der großen Zahlen](../gesetz-der-grossen-zahlen/). Flächen mit Rechtecken statt mit Zufall bestimmt man bei [Rechtecksummen](../../analysis/ober-und-untersummen/).

### Buffonsches Nadelproblem

Im 18. Jahrhundert stellte Buffon eine überraschende Frage: Man lässt eine Nadel der Länge $l$ auf einen Boden mit Linien im Abstand $d$ fallen ($l \le d$). Wie wahrscheinlich kreuzt sie eine Linie? Die Antwort enthält $\pi$:

$$
P(\text{Nadel kreuzt}) = \frac{2l}{\pi d} \qquad\Rightarrow\qquad \pi \approx \frac{2l}{d} \cdot \frac{n}{k}
$$

Dabei ist $n$ die Zahl der Würfe und $k$ die Zahl der Nadeln, die eine Linie kreuzen. Die Herleitung braucht die Integralrechnung.

## Die Ansichten

- **Punkte im Kreis:** Punkte fallen als Tropfen. Treffer sind rund, die anderen eckig. Unten steht die Rechnung mit den aktuellen Zahlen, daneben der Verlauf des Schätzwerts. Figur: Viertelkreis oder ganzer Kreis.
- **Nadeln werfen:** Streichhölzer auf Dielen oder Nadeln auf liniertem Papier. Die, die eine Linie kreuzen, sind blau hervorgehoben. Die Nadellänge ist einstellbar.
- **Fläche unter einer Parabel:** Anteil unter $y = x^2$; die genaue Fläche ist $\frac13$.
- **Teich ausmessen:** Eine Wiese von 100 m × 80 m mit einem Teich. Aus dem Anteil der Punkte im Wasser ergibt sich die Teichfläche. Drei Teichformen; die wahre Fläche erscheint erst auf Wunsch.
- **Wie genau?:** 200 Schätzungen mit je $n$ Punkten, für $n = 10$, 100, 1000 und 10 000 auf derselben Achse.
- **Raster oder Zufall?:** Gleich viele Punkte als Gitter, als Zufall und als „schiefer“ Zufall, der eine Ecke bevorzugt.
- **Kugel im Würfel:** Die Kugel füllt $\frac{\pi}{6}$ des Würfels, also $\pi \approx 6 \cdot \frac{k}{n}$. Die Ansicht lässt sich drehen.
- **Üben:** Aufgaben in zwei Stufen, jeweils mit Skizze und Rechenweg.

## Bedienung

Mit den Knöpfen setzt du 1, 10, 100 oder 1000 Punkte, mit **Abspielen** läuft der Versuch von selbst. „Neu beginnen“ startet einen neuen Durchgang mit anderen Zufallszahlen. In den anderen Ansichten wählst du Anzahl und Form; **Neu würfeln** zieht neue Punkte. Die Nummer des Durchgangs steht im Link, so sehen alle dieselben Punkte.

## Modellgrenzen

- Der Computer erzeugt Pseudozufallszahlen. Für diesen Zweck sind sie gut genug.
- Der Trichter zeigt, wo etwa 95 % der Schätzwerte liegen. Er beruht auf einer Näherung und ist für kleine $n$ grob.
- Gezeichnet werden höchstens die ersten 120 000 Punkte bzw. 1200 Nadeln; gezählt wird weiter.
- In „Wie genau?“ wird die Trefferzahl direkt aus der passenden Zufallsverteilung (Binomialverteilung) gezogen, nicht Punkt für Punkt.
- Die Teiche sind gezeichnete Modelle. Die wahre Fläche wird aus genau dieser Form berechnet.

## Ausprobieren

1. Setze einzelne Punkte. Wie stark ändert sich der Schätzwert am Anfang?
2. Setze 1000 Punkte. Vergleicht eure Werte in der Klasse: Fast alle erhalten etwas anderes.
3. Wechsle zum ganzen Kreis. Warum steht dort derselbe Faktor 4? [Ganzer Kreis](?shape=full)
4. Stelle 1000 Punkte pro Sekunde ein und drücke **Abspielen**. Verlässt die Kurve manchmal den Trichter? [Schnell](?speed=1000)
5. Wirf Streichhölzer und Nadeln. [Dielenboden](?mode=needle) · [Liniertes Papier](?mode=needle&bg=paper&len=0.5)
6. Miss einen Teich aus und decke dann die wahre Fläche auf. [Teich](?mode=pond)
7. Vergleiche die vier Zeilen. [Wie genau?](?mode=spread)
8. Vergrößere die Punktzahl beim Gitter. Welcher Wert bleibt falsch? [Raster oder Zufall?](?mode=grid)
9. Drehe den Würfel. [Kugel](?mode=ball)

## Aufgaben

### Aufgabe 1: Woher kommt die 4?

[Ansicht öffnen](?_hide=1) Erkläre, warum man den Anteil der Punkte im Viertelkreis mit 4 multipliziert.

<details>
<summary>Lösung anzeigen</summary>

Der Anteil schätzt das Flächenverhältnis $\frac{\pi}{4}$ (Viertelkreis zu Quadrat). Mal 4 ergibt einen Schätzwert für $\pi$.

</details>

### Aufgabe 2: Teich ausmessen

[Teich öffnen](?mode=pond&pd=2&pn=500&_hide=1) Die Wiese ist 100 m lang und 80 m breit. Von 500 Punkten liegen 105 im Wasser. Wie groß ist der Teich ungefähr?

<details>
<summary>Lösung anzeigen</summary>

$$A \approx \frac{105}{500} \cdot 8000\,\text{m}^2 = 1680\,\text{m}^2$$

Die wahre Fläche dieses Teichs ist etwa $1749\,\text{m}^2$. Die Schätzung liegt nah daran, aber nicht genau.

</details>

### Aufgabe 3: Wie genau wird es?

[Wie genau?](?mode=spread&sn=100&_hide=1) Die Schätzungen mit $n = 100$ sind ungefähr $\pm 0{,}32$ um $\pi$ verteilt. Wie breit ist die Verteilung ungefähr bei $n = 10\,000$?

<details>
<summary>Lösung anzeigen</summary>

Bei 100-mal so vielen Punkten wird sie etwa 10-mal so schmal, also ungefähr $\pm 0{,}032$. Man gewinnt etwa eine Nachkommastelle.

</details>

### Aufgabe 4: Raster oder Zufall?

[Vergleich öffnen](?mode=grid&_hide=1) Von je 400 Punkten liegen beim Gitter 316, beim Zufall 323 und beim schiefen Zufall 362 im Viertelkreis. Berechne die drei Schätzwerte. Warum ist der dritte so falsch?

<details>
<summary>Lösung anzeigen</summary>

$\pi \approx 4 \cdot \frac{316}{400} = 3{,}16$, $4 \cdot \frac{323}{400} = 3{,}23$ und $4 \cdot \frac{362}{400} = 3{,}62$. Beim schiefen Zufall landen die Punkte besonders oft in der Ecke unten links, also im Kreis. Die Punkte sind nicht gleichmäßig verteilt. Mehr Punkte helfen dann nicht.

</details>

### Aufgabe 5: Kugel im Würfel

[Kugel öffnen](?mode=ball&_hide=1) Von 600 Punkten liegen 306 in der Kugel. Schätze $\pi$.

<details>
<summary>Lösung anzeigen</summary>

$\pi \approx 6 \cdot \frac{306}{600} = 3{,}06$, denn die Kugel mit Radius 1 hat das Volumen $\frac{4}{3}\pi$, der Würfel $8$, und das Verhältnis ist $\frac{\pi}{6}$.

</details>

### Aufgabe 6: Nadeln werfen

[Nadeln werfen](?mode=needle&_hide=1) Eine Klasse wirft $100$ Zahnstocher auf liniertes Papier. Sie sind so lang wie der Linienabstand, $64$ kreuzen eine Linie. Welcher Schätzwert für $\pi$ ergibt sich? Wie viele Treffer erwartet man bei genau $\pi$?

<details>
<summary>Lösung anzeigen</summary>

Mit $l = d$ ist $\pi \approx \frac{2n}{k} = \frac{200}{64} = 3{,}125$. Erwartet wären $100 \cdot \frac{2}{\pi} \approx 63{,}7$ Treffer, also etwa $64$.

</details>

### Aufgabe 7: Fläche unter der Parabel

[Parabel öffnen](?mode=area&_hide=1) Von $1000$ Zufallspunkten liegen $341$ unter der Parabel $y = x^2$. Schätze die Fläche. Wie groß ist sie genau?

<details>
<summary>Lösung anzeigen</summary>

$A \approx 0{,}341$. Genau ist $A = \frac{1}{3} \approx 0{,}333$. (Das liefert später die Integralrechnung.)

</details>

### Aufgabe 8: Klassenexperiment

[Punkte setzen](?_hide=1) Jede Person setzt 1000 Punkte. Wie kombiniert man alle Ergebnisse zu einem besseren Schätzwert?

<details>
<summary>Lösung anzeigen</summary>

Alle Treffer und alle Punkte addieren: $\pi \approx 4 \cdot \frac{k_1 + k_2 + \ldots}{n_1 + n_2 + \ldots}$. Bei 25 Personen sind es 25 000 Punkte, die Schwankung ist etwa 5-mal so klein. Einzelne können trotzdem näher an $\pi$ liegen als die ganze Klasse.

</details>

## Ideen für den Unterricht

- **Einsatz:** Klasse 7 bis 10. Verbindet Zufallsversuche, Flächeninhalt und den Satz des Pythagoras.
- **Teich:** Zuerst schätzen lassen („Wie groß ist der Teich?“), dann die Methode entwickeln.
- **Schätzwerte sammeln:** Jede Gruppe setzt 1000 Punkte, die Werte kommen an die Tafel. Sie streuen sichtbar um $\pi$. Danach „Wie genau?“ zeigen.
- **Typische Fehlvorstellungen:**
  - „Mit genug Punkten kommt genau $\pi$ heraus.“ Der Wert kommt nur näher und schwankt weiter.
  - „Doppelt so viele Punkte, doppelt so genau.“ Für halben Fehler braucht man etwa 4-mal so viele.
  - „Mehr Punkte sind in jedem Einzelfall näher dran.“ Das gilt nur im Mittel.
  - „Zufallspunkte müssen gleichmäßig aussehen.“ Zufall hat Lücken und Haufen.
  - „Der Kreis füllt drei Viertel, also ist $\pi = 3$.“ Er füllt etwa 78,5 %.
- **Buffon zum Anfassen:** Zahnstocher auf liniertes Papier werfen und zählen, dann in der Simulation mit vielen Würfen weitermachen.
