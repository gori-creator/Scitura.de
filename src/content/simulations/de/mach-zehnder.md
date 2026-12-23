## Worum geht es?

Im **Mach-Zehnder-Interferometer** teilt ein halbdurchlässiger Spiegel (**Strahlteiler**) das Licht in zwei Wege. Zwei Spiegel lenken beide Anteile zu einem zweiten Strahlteiler, wo sie sich wieder überlagern. Dahinter stehen die Detektoren D1 (rechts) und D2 (oben).

Die Simulation zeigt den Versuch mit viel Licht und mit einzelnen Photonen, die Frage nach dem Weg, die verzögerte Wahl und drei Anwendungen.

### Die Regeln in Kürze

Der zusätzliche optische Weg des oberen Arms ist $\Delta = \Delta s + (n-1)\,d$. Daraus folgt die Phasenverschiebung

$$
\Delta\varphi = 2\pi\,\frac{\Delta}{\lambda}
$$

An den beiden Ausgängen kommen die Anteile

$$
I_1 = I_0\cos^2\left(\frac{\Delta\varphi}{2}\right) \qquad I_2 = I_0\sin^2\left(\frac{\Delta\varphi}{2}\right)
$$

an. Zusammen ist $I_1 + I_2 = I_0$: Interferenz vernichtet keine Energie, sie verteilt sie nur um.

### Warum am zweiten Ausgang ein Phasensprung nötig ist

Die Simulation rechnet mit einem verlustfreien, symmetrischen Strahlteiler. Bei ihm bekommt der gespiegelte Anteil gegenüber dem durchgelassenen eine Viertelwelle zusätzlich (Faktor $i$). Ohne einen solchen Unterschied könnte bei gleichen Wegen an beiden Ausgängen Verstärkung auftreten, und es entstünde Energie aus dem Nichts.

- Zum Ausgang D1 führen zwei Wege, die beide genau **einmal** an einem Strahlteiler gespiegelt wurden. Bei $\Delta\varphi = 0$ sind sie in Phase.
- Zum Ausgang D2 führen ein Weg **ohne** und ein Weg mit **zwei** Spiegelungen an Strahlteilern. Sie sind um $180^\circ$ verschoben und löschen sich aus.

Die beiden Umlenkspiegel wirken auf beide Wege gleich und können deshalb weggelassen werden. Manche Bücher schreiben den Strahlteiler anders (zum Beispiel mit einem Vorzeichen $-1$). Die messbaren Anteile bleiben gleich, nur welcher Ausgang „D1“ heißt, kann sich vertauschen.

### Mit Zeigern und Matrizen

Jeder Weg liefert am Ausgang einen **Zeiger** der Länge $\tfrac12$. Man setzt beide aneinander, das Quadrat der Länge der Summe ist der Anteil $I/I_0$. Für die Oberstufe geht dasselbe mit der Matrix

$$
B = \frac{1}{\sqrt2}\begin{pmatrix}1 & i\\ i & 1\end{pmatrix}, \qquad P = \begin{pmatrix}1 & 0\\ 0 & e^{i\Delta\varphi}\end{pmatrix}
$$

und dem Endzustand $B\,P\,B\,(1,0)^{\mathsf T}$.

### Einzelne Photonen

Schickt man die Photonen **einzeln** hinein, löst jedes Photon **genau an einem** Detektor einen Klick aus. Es wird nie ein halbes Photon nachgewiesen, und beide Detektoren klicken nie zugleich. Welcher klickt, ist zufällig. Nach vielen Photonen stimmen die Häufigkeiten mit den Anteilen $\cos^2$ und $\sin^2$ überein, die man auch mit viel Licht misst. Bei $\Delta\varphi = 0$ klickt nur D1.

Die typische Schwankung des Anteils bei $N$ Photonen ist etwa $\sqrt{p(1-p)/N}$.

**Antikoinzidenz:** Die Größe $\alpha = P_{\text{beide}} / (P_1\cdot P_2)$ ist bei einer idealen Einzelphotonenquelle null. Bei einem stark abgeschwächten Laser ist sie dagegen 1: Seine Photonenzahl schwankt, und deshalb gibt es gelegentlich zwei Klicks. Schwaches Laserlicht ist **keine** Einzelphotonenquelle. Grangier, Roger und Aspect haben 1986 mit angekündigten Einzelphotonen $\alpha = 0{,}18 \pm 0{,}06$ gemessen.

### Welcher Weg?

Im oberen Weg dreht ein Polarisationsdreher (Halbwellenplättchen) die Polarisation um den Winkel $\theta$. Damit trägt das Licht eine Markierung. Der Kontrast der Streifen und die Unterscheidbarkeit der Wege sind

$$
V = |\cos\theta| \qquad D = \sin\theta \qquad V^2 + D^2 = 1
$$

Bei $\theta = 90^\circ$ verschwindet die Interferenz vollständig, **obwohl niemand die Polarisation misst**. Es genügt, dass die Information grundsätzlich vorhanden ist. Die Schulversion mit zwei gekreuzten Polarisationsfiltern wirkt genauso, lässt aber zusätzlich nur die Hälfte durch.

#### Der Quantenradierer

Ein Polarisationsfilter unter $45^\circ$ hinter dem zweiten Strahlteiler lässt nur Photonen durch, bei denen die Markierung nicht mehr ausgelesen werden kann. Unter diesen erscheinen die Streifen wieder. Drei Dinge sind wichtig:

1. Das Filter hält einen Teil der Photonen zurück, bei $\theta = 90^\circ$ genau die Hälfte.
2. Ein Filter unter $135^\circ$ zeigt das umgekehrte Muster.
3. Beide Teilmengen zusammen ergeben wieder eine flache Verteilung. Nichts wird nachträglich verändert.

### Verzögerte Wahl

Man kann den zweiten Strahlteiler einsetzen oder weglassen, erst **nachdem** das Photon den ersten passiert hat. Die Ergebnisse folgen immer der Anordnung, die bei der Messung steht. Für den Zeitpunkt der Wahl gibt die Quantentheorie keine andere Vorhersage.

Gesichert sind diese Vorhersagen und die Messungen dazu. Wie man sie deutet („hatte das Photon vorher schon einen Weg?“), ist offen und wird je nach Deutung verschieden beantwortet. Eine Wirkung in die Vergangenheit folgt daraus nicht.

### Anwendungen

- **Gaszelle:** Strömt Gas in eine von zwei Zellen, wächst der optische Weg um $(n-1)\,\ell$. Zählt man $N$ volle Perioden, ist $n - 1 = N\lambda/\ell$. Für Luft bei $20\,^\circ\mathrm{C}$ und $1013\,\mathrm{hPa}$ ist $n - 1 \approx 2{,}7 \cdot 10^{-4}$.
- **Lichtmodulator:** In Glasfasernetzen verschiebt eine Spannung die Phase in einem Arm. Bei der Halbwellenspannung $U_\pi$ wird der Ausgang dunkel. So werden Bits auf einen Lichtstrahl geschrieben. Die Simulation verwendet als Beispiel $U_\pi = 4\,\mathrm{V}$.
- **Hindernis ohne Berührung finden:** Steht ein Hindernis in einem Arm, wird in 50 % der Fälle das Photon dort aufgenommen, in je 25 % klickt D1 oder D2. Ein Klick an D2 zeigt: Dort steht etwas, und dieses Photon hat es nicht getroffen. Die Idee stammt von Elitzur und Vaidman (1993).

### Modell und Grenzen

Die Simulation nimmt ideale, verlustfreie Bauteile, streng einfarbiges Licht, perfekt justierte Spiegel und Detektoren an, die jedes Photon nachweisen. In echten Versuchen ist der Kontrast kleiner als 1, weil Strahlen nicht genau übereinanderliegen oder die Wege länger sind als die Kohärenzlänge. Modulator und Gaszelle sind vereinfacht.

**Lasersicherheit:** In echten Versuchen nur Laser der Klasse 1 oder 2 verwenden, nie in den Strahl oder auf Spiegelungen schauen, Schmuck und Uhren ablegen und den Strahl unterhalb oder oberhalb der Augenhöhe führen.

## Ausprobieren

- [Aufbau bei gleichen Wegen](?mode=aufbau&ph=0&bt=d1): Warum ist D2 dunkel?
- [Halbe Wellenlänge Umweg](?mode=wellen&dar=welle&ds=316.5&gd=0&lam=633): Wohin geht das Licht?
- [Ein Glasplättchen](?mode=wellen&dar=welle&ds=0&gd=0.633&lam=633) von 0,633 µm mit $n = 1{,}5$
- [1000 einzelne Photonen bei 60°](?mode=photonen&src=one&ph=60&np=1000&sn=1)
- [Schwacher Laser](?mode=photonen&src=weak&mu=0.5&ph=90&np=10000&sn=2): Wie oft klicken beide?
- [Weg markiert](?mode=weg&th=90&flt=0&ph=0)
- [Quantenradierer](?mode=weg&th=90&flt=1&be=45&ph=0)
- [Zufällige späte Wahl](?mode=wahl&wm=random&tz=late&ph=0&np=1000&sn=3)

## Aufgaben

### 1. Anteile

Die Phasenverschiebung ist $90^\circ$. Welche Anteile erwartest du an D1 und D2? Kann man für ein einzelnes Photon vorhersagen, wo es landet? [Aufgabe laden](?mode=aufbau&ph=90&bt=d1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$I_1 = I_0\cos^2 45^\circ = 0{,}5\,I_0$ und $I_2 = 0{,}5\,I_0$. Für ein einzelnes Photon ist nur die Wahrscheinlichkeit 50 % bekannt, nicht das Ergebnis.

</details>

### 2. Aus Wegunterschied

Bei $\lambda = 633\,\mathrm{nm}$ ist der obere Weg um $\Delta s = 158{,}25\,\mathrm{nm}$ länger. Berechne $\Delta\varphi$ und die Anteile. [Aufgabe laden](?mode=wellen&dar=welle&ds=158.25&gd=0&lam=633&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta\varphi = 360^\circ\cdot 158{,}25/633 = 90^\circ$, also je 50 %.

</details>

### 3. Glasplättchen

Ein Plättchen mit $n = 1{,}5$ soll D1 und D2 gerade vertauschen ($\lambda = 633\,\mathrm{nm}$). Wie dick muss es mindestens sein?

<details><summary>Lösung anzeigen</summary>

$(n-1)\,d = \lambda/2 \Rightarrow d = 633\,\mathrm{nm}$.

</details>

### 4. Teilt sich das Photon?

Bei gleichen Wegen klickt nur D1. Warum passt das nicht zu der Vorstellung, jedes Photon nehme vorab einen der beiden Wege? [Aufgabe laden](?mode=photonen&src=one&ph=0&np=1000&sn=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Liefe jedes Photon nur einen Weg, träfe es allein am zweiten Strahlteiler ein und würde dort 50 : 50 aufgeteilt. Gemessen wird aber 100 : 0. Die Vorhersage entsteht erst aus beiden Wegen zusammen. Wie man das deutet, ist offen.

</details>

### 5. Teilweise markiert

$\theta = 60^\circ$. Wie groß sind $V$ und $D$? [Aufgabe laden](?mode=weg&th=60&flt=0&ph=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$V = \cos 60^\circ = 0{,}5$, $D = \sin 60^\circ \approx 0{,}866$. Probe: $0{,}25 + 0{,}75 = 1$. Bei $\Delta\varphi = 0$ kommen 75 % an D1 und 25 % an D2 an.

</details>

### 6. Radierer

$\theta = 90^\circ$, Filter unter $45^\circ$, $\Delta\varphi = 0$. Welcher Anteil aller Photonen klickt an D1, an D2, und welcher wird aufgehalten? [Aufgabe laden](?mode=weg&th=90&flt=1&be=45&ph=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

D1: 50 %, D2: 0 %, aufgehalten: 50 %. Unter den durchgelassenen Photonen ist der Kontrast wieder 1.

</details>

### 7. Streifen zählen

Für Luft ist $n - 1 = 2{,}72 \cdot 10^{-4}$. Wie viele Perioden zählt man, wenn eine $10\,\mathrm{cm}$ lange Gaszelle gefüllt wird ($\lambda = 633\,\mathrm{nm}$)? [Gaszelle öffnen](?mode=anwendung&app=gas&pr=1013&cl=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

$N = (n-1)\,\ell/\lambda = 2{,}72 \cdot 10^{-4} \cdot 0{,}1\,\mathrm{m} / 633\,\mathrm{nm} \approx 43$.

</details>

### 8. Hindernis

Mit Hindernis wird nach jedem Klick an D1 ein weiteres Photon gesendet. Mit welcher Wahrscheinlichkeit endet der Versuch mit D2 und nicht mit der Aufnahme im Hindernis? [Versuch öffnen](?mode=anwendung&app=obst&ob=1&np=1000&sn=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$P = \dfrac{0{,}25}{0{,}25 + 0{,}5} = \dfrac13$.

</details>

## Ideen für den Unterricht

- **Vorhersagen vor dem Messen:** Zuerst die Anteile für $0^\circ$, $90^\circ$ und $180^\circ$ schätzen lassen, dann in der Ansicht „Wellen“ prüfen.
- **Fehlvorstellungen sammeln:** „Das Photon teilt sich“ und „Ein Beobachter zerstört die Interferenz“ mit den Ansichten „Einzelne Photonen“ und „Welcher Weg?“ diskutieren.
- **Weltbild:** Was bedeuten Realität und Kausalität, wenn das Ergebnis erst mit der Anordnung feststeht? Gesicherte Vorhersagen und Deutungen sauber trennen.
- **Vergleich:** Doppelspalt mit einzelnen Elektronen, dieselbe Logik aus Wahrscheinlichkeit und Weginformation.
- **Technik:** Interferometer messen winzige Längenänderungen, bis hin zu Gravitationswellen (dort als Michelson-Interferometer).

### Mehr zum Thema

Verwandte Simulationen: [Doppelspalt und Gitter](../../optik/doppelspalt-gitter/), [Interferenz zweier Kreiswellen](../../schwingungen-und-wellen/interferenz-kreiswellen/), [Polarisation](../../optik/polarisation-huygens-brechung/) und [Photoeffekt](../photoeffekt-gegenfeldmethode/).
