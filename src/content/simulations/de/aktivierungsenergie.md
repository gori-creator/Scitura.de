---
description: Aktivierungsenergie interaktiv – Eisen und Schwefel zünden, Kupfersulfat-Hydrat entwässern, Knallgasprobe, wirksame Stöße mit Energie und Ausrichtung, Energieverteilung bei zwei Temperaturen und Arrhenius-Auswertung echter Messreihen.
---

## Worum geht es?

Ein Gemisch aus Eisen- und Schwefelpulver liegt bei Raumtemperatur beliebig lange im Reagenzglas, ohne zu reagieren. Erhitzt man es kurz mit dem Brenner, glüht es auf – und glüht weiter, auch wenn der Brenner weg ist. Wasserstoff und Sauerstoff reagieren erst, wenn man eine Flamme an die Öffnung hält, dann aber mit einem Knall. Viele Reaktionen brauchen also einen **Anstoß**, obwohl bei ihnen Energie frei wird.

### Energiediagramm und Aktivierungsenergie

Auf dem Weg von den Edukten zu den Produkten müssen Bindungen gelockert und neu geknüpft werden. Dazwischen liegt ein energiereicher **Übergangszustand**. Im Energiediagramm ist das ein Berg zwischen Edukten und Produkten.

- Die **Aktivierungsenergie** $E_A$ ist die Höhe des Bergs, gemessen von den Edukten aus.
- Die **Reaktionsenthalpie** $\Delta_r H$ ist der Unterschied zwischen Produkten und Edukten: negativ bei exothermen, positiv bei endothermen Reaktionen.
- Für die Rückreaktion gilt $E_A(\text{rück}) = E_A - \Delta_r H$. Bei einer exothermen Reaktion ist der Berg von der Produktseite aus also höher.

Die Aktivierungsenergie sagt etwas darüber, **wie schnell** eine Reaktion abläuft. Ob Energie frei wird oder nötig ist, bestimmt $\Delta_r H$. Die beiden Größen sind voneinander unabhängig.

### Zünden: exotherm oder endotherm?

Beim **Eisen-Schwefel-Gemisch** ($\text{Fe} + \text{S} \rightarrow \text{FeS}$, $\Delta_r H \approx -100\,\tfrac{\text{kJ}}{\text{mol}}$) liefert der Brenner nur am Anfang die Aktivierungsenergie. Wenn die ersten Teilchen reagieren, wird mehr Energie frei, als zum Aktivieren nötig war. Sie heizt die Nachbarteilchen auf, die Reaktion läuft von selbst weiter. Nimmt man den Brenner zu früh weg, reicht die Temperatur noch nicht – das Gemisch kühlt wieder ab.

Beim **Entwässern von Kupfersulfat-Hydrat** ($\text{CuSO}_4 \cdot 5\,\text{H}_2\text{O} \rightarrow \text{CuSO}_4 + 5\,\text{H}_2\text{O}$) muss dagegen dauernd Energie zugeführt werden: Die Reaktion ist endotherm. Das blaue Salz wird nur so lange weiß, wie der Brenner heizt.

Bei der **Knallgasprobe** reicht die kurze Flamme an der Öffnung: Die Reaktion ist stark exotherm und läuft in Sekundenbruchteilen durch das ganze Gas.

### Stoßtheorie: Wann ist ein Stoß wirksam?

Teilchen können nur reagieren, wenn sie zusammenstoßen. Ein **wirksamer Stoß** braucht zwei Bedingungen:

1. Die **Stoßenergie** ist mindestens so groß wie die Aktivierungsenergie.
2. Die **Ausrichtung** passt: Die Atome, zwischen denen die neue Bindung entsteht, müssen aufeinandertreffen. Bei $\text{NO}_2 + \text{CO} \rightarrow \text{NO} + \text{CO}_2$ muss ein O-Atom des NO₂ auf das C-Atom des CO treffen.

Die Stoßenergie hängt mit der Geschwindigkeit zusammen, mit der sich die Teilchen aufeinander zu bewegen: $E = \tfrac{1}{2} \mu v^2$ mit der reduzierten Masse $\mu = \tfrac{m_1 m_2}{m_1 + m_2}$. Für NO₂ und CO ($\mu = 17{,}41\,\tfrac{\text{g}}{\text{mol}}$) braucht man für $134\,\tfrac{\text{kJ}}{\text{mol}}$ rund $3900\,\tfrac{\text{m}}{\text{s}}$; im Mittel bewegen sich die Teilchen bei 25 °C nur mit etwa $600\,\tfrac{\text{m}}{\text{s}}$ aufeinander zu. Nur ein winziger Teil der Stöße ist wirksam.

### Energieverteilung und Temperatur

In einer Stoffportion haben die Teilchen nicht alle dieselbe Energie. Die **Maxwell-Boltzmann-Verteilung** beschreibt, welcher Anteil der Teilchen welche Energie hat: Die meisten haben wenig, einige viel. Der Mittelwert ist $\tfrac{3}{2} RT$, bei 25 °C nur etwa $3{,}7\,\tfrac{\text{kJ}}{\text{mol}}$.

Bei höherer Temperatur wird die Kurve flacher und breiter. Der Anteil der Teilchen mit mindestens $E_A$ (die Fläche rechts von $E_A$) ist klein, **wächst aber stark**. Für $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$ steigt er von 25 °C auf 35 °C von $9{,}0 \cdot 10^{-9}$ auf $1{,}7 \cdot 10^{-8}$, also fast auf das Doppelte. Das ist die Erklärung für die **RGT-Regel**: 10 K mehr verdoppeln bis vervierfachen die Geschwindigkeit.

### Vertieft: Arrhenius-Gleichung

Svante Arrhenius fand für die Geschwindigkeitskonstante:

$$
k = A \cdot e^{-\frac{E_A}{R \cdot T}}
$$

$A$ ist der **Vorfaktor** (er enthält Stoßzahl und Ausrichtung), $e^{-E_A/(RT)}$ der Anteil der Stöße mit genug Energie. Logarithmiert ergibt sich eine Gerade:

$$
\ln k = \ln A - \frac{E_A}{R} \cdot \frac{1}{T}
$$

Trägt man $\ln k$ gegen $1/T$ auf (**Arrhenius-Auftragung**), ist die Steigung $m = -E_A/R$, also $E_A = -m \cdot R$. Aus zwei Messwerten folgt:

$$
E_A = \frac{R \cdot \ln(k_2/k_1)}{\dfrac{1}{T_1} - \dfrac{1}{T_2}}
$$

Umgekehrt lässt sich ausrechnen, welche Aktivierungsenergie zu einem RGT-Faktor gehört: Faktor 2 zwischen 20 °C und 30 °C entspricht $E_A \approx 51\,\tfrac{\text{kJ}}{\text{mol}}$, Faktor 3 etwa $81\,\tfrac{\text{kJ}}{\text{mol}}$.

## Bedienung

- **Zünden:** Wähle den Versuch und ob der Brenner nach einer bestimmten Zeit weggenommen wird. Mit „Start“ läuft der Versuch (90 s in 15 s); der Regler „Zeit seit dem Start“ springt zu jedem Zeitpunkt. Links das Reagenzglas mit Temperaturanzeige und Teilchenausschnitt, rechts Temperatur und Umsatz sowie das Energiediagramm mit Zustand.
- **Stoß:** Stelle Stoßenergie und Ausrichtung ein und löse einen Stoß aus. Die Kugel im Energiediagramm rollt so weit den Berg hinauf, wie die Energie reicht. „100 Zufallsstöße“ würfelt Energie und Ausrichtung bei der eingestellten Temperatur aus und zählt die wirksamen Stöße.
- **Energieverteilung:** Eine oder zwei Temperaturen und die Aktivierungsenergie einstellen. Die Fläche rechts von $E_A$ ist eingefärbt; ein Ausschnitt vergrößert den Ausläufer um eine Zehnerpotenz. Rechts je 100 Teilchen, gefärbt nach ihrer Energie.
- **Arrhenius:** Messreihe wählen, zwei Zeilen für die Zwei-Punkte-Rechnung markieren, Ausgleichsgerade ein- oder ausblenden.
- **Einstieg** zeigt weniger Zahlen; **vertieft** zeigt alle Rechnungen.
- **Üben:** 12 Aufgaben, die ersten sechs auf grundlegendem, die anderen auf erhöhtem Niveau.

## Modellgrenzen

- Aktivierungsenergien, Vorfaktoren, Wärmekapazitäten und Wärmeverluste der Zündversuche sind Modellwerte. Sie zeigen den typischen Verlauf, nicht genaue Zeiten oder Temperaturen. Die Probe wird als gleichmäßig warm gerechnet; in Wirklichkeit wandert eine Glühzone durch das Gemisch.
- $\Delta_r H$ für FeS ist ein gerundeter Literaturwert; die anderen Werte stammen aus Standard-Bildungsenthalpien. Kupfersulfat-Hydrat gibt das Wasser in Stufen ab; das Modell rechnet je mol Wasser ($+299{,}3 / 5 \approx +59{,}9\,\tfrac{\text{kJ}}{\text{mol}}$).
- Stoßtheorie: Die Moleküle sind starre Kugelmodelle, die Ausrichtung ist auf drei Fälle vereinfacht. Bei den Zufallsstößen passt die Ausrichtung in einem Drittel der Fälle; der Energieanteil folgt $e^{-E_A/(RT)}$.
- Energieverteilung: Maxwell-Boltzmann-Verteilung der kinetischen Energie eines idealen Gases.
- Die Messreihen zu N₂O₅ und HI sind gerundete Literaturwerte; die Modellreaktion folgt genau der Arrhenius-Gleichung.

## Aufgaben

### Aufgabe 1: Energiediagramm lesen

In einem Energiediagramm liegt der Gipfel $134\,\tfrac{\text{kJ}}{\text{mol}}$ über den Edukten, die Produkte liegen $224{,}9\,\tfrac{\text{kJ}}{\text{mol}}$ unter den Edukten. Gib $E_A$, $\Delta_r H$ und die Aktivierungsenergie der Rückreaktion an. Ist die Reaktion exotherm oder endotherm? [Aufgabe laden](?mode=stoss&lvl=vertieft&rxc=no2co&e=0&ori=gut&nums=0)

<details>
<summary>Lösung anzeigen</summary>

$E_A = 134\,\tfrac{\text{kJ}}{\text{mol}}$, $\Delta_r H = -224{,}9\,\tfrac{\text{kJ}}{\text{mol}}$ (exotherm). Rückreaktion: $E_A(\text{rück}) = 134 + 224{,}9 = 358{,}9\,\tfrac{\text{kJ}}{\text{mol}}$. [In der Simulation zeigen](?mode=stoss&lvl=vertieft&rxc=no2co&e=150&ori=gut&nums=1)

</details>

### Aufgabe 2: Brenner zu früh weggenommen

Das Eisen-Schwefel-Gemisch wird einmal 10 s und einmal 20 s erhitzt. Vergleiche die Temperaturkurven. Warum glüht das Gemisch nur im zweiten Fall weiter? [Aufgabe laden](?mode=zuendung&mix=fes&heat=kurz&toff=10&vt=90)

<details>
<summary>Lösung anzeigen</summary>

Nach 10 s ist das Gemisch noch zu kalt: Nur sehr wenige Teilchen haben genug Energie, es wird weniger Wärme frei, als an die Umgebung verloren geht – es kühlt ab. Nach 20 s reagieren so viele Teilchen, dass die frei werdende Energie das Gemisch weiter aufheizt; die Reaktion beschleunigt sich selbst und läuft vollständig ab. [In der Simulation zeigen](?mode=zuendung&mix=fes&heat=kurz&toff=20&vt=90)

</details>

### Aufgabe 3: Kupfersulfat-Hydrat

Erhitze Kupfersulfat-Hydrat und nimm den Brenner nach 20 s weg. Beschreibe, was mit dem Umsatz passiert, und vergleiche mit Eisen und Schwefel. [Aufgabe laden](?mode=zuendung&mix=cuso4&heat=kurz&toff=20&vt=90)

<details>
<summary>Lösung anzeigen</summary>

Der Umsatz bleibt bei knapp 20 % stehen, sobald der Brenner weg ist. Die Reaktion ist endotherm: Sie braucht nicht nur die Aktivierungsenergie, sondern dauernd Energie von außen. Bei Eisen und Schwefel liefert die Reaktion selbst die Energie für die nächsten Teilchen. [In der Simulation zeigen](?mode=zuendung&mix=cuso4&heat=dauer&toff=20&vt=90)

</details>

### Aufgabe 4: Zu wenig Energie oder falsche Ausrichtung?

NO₂ und CO stoßen (a) mit $100\,\tfrac{\text{kJ}}{\text{mol}}$ in passender Ausrichtung, (b) mit $180\,\tfrac{\text{kJ}}{\text{mol}}$ mit dem N-Atom voran zusammen. Sage vorher, ob die Stöße wirksam sind, und prüfe in der Simulation. [Aufgabe laden](?mode=stoss&rxc=no2co&e=100&ori=gut&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

(a) Nicht wirksam: $100 < 134\,\tfrac{\text{kJ}}{\text{mol}}$; die Kugel rollt zurück, die Teilchen prallen ab. (b) Nicht wirksam, obwohl die Energie reicht: Die Ausrichtung passt nicht. [In der Simulation zeigen](?mode=stoss&rxc=no2co&e=180&ori=ende)

</details>

### Aufgabe 5: Wie schnell müssen die Teilchen sein?

Berechne die reduzierte Masse von NO₂ ($46{,}01\,\tfrac{\text{g}}{\text{mol}}$) und CO ($28{,}01\,\tfrac{\text{g}}{\text{mol}}$) und die Relativgeschwindigkeit für einen Stoß mit $E_A = 134\,\tfrac{\text{kJ}}{\text{mol}}$. Vergleiche mit dem Mittelwert $602\,\tfrac{\text{m}}{\text{s}}$ bei 25 °C. [Aufgabe laden](?mode=stoss&lvl=vertieft&rxc=no2co&e=135&ori=gut&Tc=25&nums=0)

<details>
<summary>Lösung anzeigen</summary>

$\mu = \tfrac{46{,}01 \cdot 28{,}01}{74{,}02} = 17{,}41\,\tfrac{\text{g}}{\text{mol}}$. $v = \sqrt{2E/\mu} = \sqrt{2 \cdot 134\,000 / 0{,}01741}\,\tfrac{\text{m}}{\text{s}} \approx 3923\,\tfrac{\text{m}}{\text{s}}$ – mehr als das Sechsfache des Mittelwerts. Deshalb ist nur ein winziger Teil der Stöße wirksam. [In der Simulation zeigen](?mode=stoss&lvl=vertieft&rxc=no2co&e=135&ori=gut&Tc=25&nums=1)

</details>

### Aufgabe 6: Energieverteilung bei 25 °C und 35 °C

Stelle $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$, 25 °C und 35 °C ein. Wie ändern sich die Kurve, die mittlere Energie und der Anteil über $E_A$? [Aufgabe laden](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Kurve wird etwas flacher und breiter, die mittlere Energie steigt nur von $3{,}72$ auf $3{,}84\,\tfrac{\text{kJ}}{\text{mol}}$ (+3 %). Der Anteil über $E_A$ steigt dagegen von $9{,}0 \cdot 10^{-9}$ auf $1{,}7 \cdot 10^{-8}$, also um den Faktor 1,89. [In der Simulation zeigen](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

</details>

### Aufgabe 7: Zwei-Punkte-Rechnung (erhöhtes Niveau)

N₂O₅ zerfällt in Lösung bei 25 °C mit $k_1 = 3{,}46 \cdot 10^{-5}\,\text{s}^{-1}$, bei 65 °C mit $k_2 = 4{,}87 \cdot 10^{-3}\,\text{s}^{-1}$. Berechne $E_A$. [Aufgabe laden](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=5&fit=0&nums=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\ln(k_2/k_1) = \ln 140{,}8 = 4{,}947$; $\tfrac{1}{298{,}15\,\text{K}} - \tfrac{1}{338{,}15\,\text{K}} = 3{,}967 \cdot 10^{-4}\,\text{K}^{-1}$. $E_A = \tfrac{8{,}314 \cdot 4{,}947}{3{,}967 \cdot 10^{-4}}\,\tfrac{\text{J}}{\text{mol}} \approx 103{,}7\,\tfrac{\text{kJ}}{\text{mol}}$. [In der Simulation zeigen](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=5&fit=0&nums=1)

</details>

### Aufgabe 8: Arrhenius-Gerade (erhöhtes Niveau)

Bestimme mit der Ausgleichsgeraden durch alle fünf Messwerte die Aktivierungsenergie für den Zerfall von Iodwasserstoff. [Aufgabe laden](?mode=arrhenius&lvl=vertieft&ds=hi&p1=1&p2=5&fit=1&nums=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Steigung ist etwa $m \approx -21\,900\,\text{K}$, also $E_A = -m \cdot R \approx 182\,\tfrac{\text{kJ}}{\text{mol}}$ (Literatur: rund 184 kJ/mol). Die Punkte liegen sehr gut auf einer Geraden ($R^2 > 0{,}999$). [In der Simulation zeigen](?mode=arrhenius&lvl=vertieft&ds=hi&p1=1&p2=5&fit=1&nums=1)

</details>

### Aufgabe 9: RGT-Regel und Aktivierungsenergie (erhöhtes Niveau)

Welche Aktivierungsenergie hat eine Reaktion, die von 20 °C auf 30 °C genau doppelt so schnell wird? Und um welchen Faktor beschleunigt sich der Zerfall von N₂O₅ ($E_A = 103{,}7\,\tfrac{\text{kJ}}{\text{mol}}$) im selben Bereich? [Aufgabe laden](?mode=arrhenius&lvl=vertieft&ds=modell&eam=50&p1=2&p2=3&fit=1&nums=0)

<details>
<summary>Lösung anzeigen</summary>

$E_A = \tfrac{R \cdot \ln 2}{1/293{,}15 - 1/303{,}15} = \tfrac{8{,}314 \cdot 0{,}693}{1{,}125 \cdot 10^{-4}}\,\tfrac{\text{J}}{\text{mol}} \approx 51{,}2\,\tfrac{\text{kJ}}{\text{mol}}$. Für N₂O₅: $e^{103\,700 \cdot 1{,}125 \cdot 10^{-4} / 8{,}314} = e^{1{,}40} \approx 4{,}07$ – mehr als die RGT-Regel sagt. Je größer $E_A$, desto stärker wirkt die Temperatur. [In der Simulation zeigen](?mode=arrhenius&lvl=vertieft&ds=n2o5&p1=1&p2=2&fit=1&nums=1)

</details>

### Aufgabe 10: Boltzmann-Faktor und Verteilung (erhöhtes Niveau)

Berechne für $E_A = 50\,\tfrac{\text{kJ}}{\text{mol}}$ das Verhältnis $e^{-E_A/(R T_2)} / e^{-E_A/(R T_1)}$ für 25 °C und 35 °C. Vergleiche mit dem Verhältnis der Flächen in der Ansicht „Energieverteilung“. [Aufgabe laden](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

<details>
<summary>Lösung anzeigen</summary>

$\tfrac{1}{298{,}15} - \tfrac{1}{308{,}15} = 1{,}088 \cdot 10^{-4}\,\text{K}^{-1}$; $e^{50\,000 \cdot 1{,}088 \cdot 10^{-4} / 8{,}314} = e^{0{,}655} \approx 1{,}92$. Das Flächenverhältnis ist 1,89 – fast gleich. Die Arrhenius-Gleichung erfasst also im Wesentlichen den Anteil der Teilchen mit genug Energie. [In der Simulation zeigen](?mode=verteilung&lvl=vertieft&T1=25&two=1&T2=35&ea=50&nums=1)

</details>

Weitere Aufgaben mit wechselnden Zahlen: [Üben](?mode=ueben&qn=1)

## Lehrplanbezug

Aktivierungsenergie und Stoßtheorie gehören in vielen Ländern schon in die Mittelstufe (Energiediagramm, Zünden, Katalysator) und werden in der Oberstufe bei der Reaktionskinetik vertieft. Je nach Lehrplan gehören dazu:

- Energiediagramm mit Aktivierungsenergie und Reaktionsenthalpie, exotherme und endotherme Reaktionen
- Zünden und Aktivieren im Experiment (Eisen und Schwefel, Knallgasprobe)
- Stoßtheorie: wirksame Stöße, Stoßenergie und Ausrichtung
- Energieverteilung der Teilchen und RGT-Regel
- auf erhöhtem Niveau: Arrhenius-Gleichung, Bestimmung von $E_A$ aus Messwerten

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Eisen und Schwefel im Reagenzglas zünden (Abzug), danach in der Simulation den Brenner zu früh wegnehmen lassen. Kupfersulfat-Hydrat im Reagenzglas erhitzen und Brenner wegnehmen – die Farbänderung bleibt stehen.
- **Sicherheit:** Schutzbrille. Eisen und Schwefel nur in kleinen Mengen und im Abzug (Schwefeldioxid möglich); Knallgasprobe nur mit kleinen Gasmengen im Reagenzglas. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Modell mit Kugel und Hügel:** Eine Kugel muss über einen Hügel gerollt werden, bevor sie ins tiefere Tal rollt. Was passiert mit zu wenig Schwung?
- **Vorhersage:** Vor dem Auslösen eines Stoßes vorhersagen lassen, ob er wirksam ist und warum.
- **Typische Fehlvorstellungen:**
  - „Eine exotherme Reaktion läuft von selbst ab.“ – Auch exotherme Reaktionen brauchen oft eine Aktivierungsenergie; das Eisen-Schwefel-Gemisch liegt ohne Zünden unverändert da.
  - „Die Aktivierungsenergie wird beim Reagieren verbraucht.“ – Sie wird beim Abstieg vom Berg wieder frei; die Gesamtbilanz ist $\Delta_r H$.
  - „Je größer die Aktivierungsenergie, desto mehr Energie wird frei.“ – $E_A$ und $\Delta_r H$ sind unabhängig voneinander.
  - „Jeder Stoß mit genug Energie führt zur Reaktion.“ – Auch die Ausrichtung muss passen.
  - „Bei höherer Temperatur haben alle Teilchen genug Energie.“ – Nur ein kleiner Anteil, der aber stark wächst.
  - „Die Temperatur senkt die Aktivierungsenergie.“ – $E_A$ bleibt gleich; mehr Teilchen erreichen sie. Erst ein Katalysator ändert den Weg.
- **Weiterführend:** Katalyse (anderer Reaktionsweg mit kleinerer Aktivierungsenergie), Reaktionsgeschwindigkeit und Geschwindigkeitsgesetz, chemisches Gleichgewicht.
