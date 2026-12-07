---
description: Nernst-Gleichung interaktiv – Elektrodenpotenzial bei beliebiger Konzentration, Konzentrationszellen, Zellen bis zum Gleichgewicht, pH-Abhängigkeit und Löslichkeitsprodukt aus einer Spannung.
---

## Worum geht es?

Die Spannungsreihe gilt für Standardbedingungen: 25 °C, 1 bar und Konzentrationen von 1 mol/L. In echten Lösungen sind die Konzentrationen fast nie genau 1 mol/L. Dann ändert sich das Potenzial einer Halbzelle. Wie stark, beschreibt die **Nernst-Gleichung**.

Für ein Redoxpaar $\text{Ox} + z\,\text{e}^- \rightleftharpoons \text{Red}$ gilt bei 25 °C

$$
E = E° + \frac{0{,}059\,\text{V}}{z} \cdot \lg \frac{c(\text{Ox})}{c(\text{Red})} .
$$

Bei einem Metall/Metallion-Paar ist die reduzierte Form das feste Metall. Ein Feststoff hat keine Konzentration, er zählt mit 1. Übrig bleibt

$$
E = E° + \frac{0{,}059\,\text{V}}{z} \cdot \lg c(\text{M}^{z+}) .
$$

Beispiel Kupfer bei $c(\text{Cu}^{2+}) = 0{,}01\,\tfrac{\text{mol}}{\text{L}}$:

$$
E = 0{,}34\,\text{V} + \frac{0{,}059\,\text{V}}{2} \cdot \lg 0{,}01 = 0{,}34\,\text{V} - 0{,}059\,\text{V} = 0{,}28\,\text{V} .
$$

**Die Regel dahinter.** Wird die Lösung zehnmal verdünnter, sinkt das Potenzial um $0{,}059\,\text{V}/z$: bei Silber ($z = 1$) um 59 mV, bei Kupfer und Zink ($z = 2$) um 30 mV. Trägt man $E$ gegen $\lg c$ auf, entsteht eine **Gerade**. Sie geht bei $c = 1\,\tfrac{\text{mol}}{\text{L}}$ durch $E°$, ihre Steigung verrät $z$.

**Warum ist das so? Ein Teilchenbild.** An einer Metallelektrode laufen zwei Vorgänge gleichzeitig ab: Metallatome gehen als Ionen in Lösung und lassen Elektronen im Metall zurück, und Ionen aus der Lösung scheiden sich als Atome ab. Wie oft sich Ionen abscheiden, hängt davon ab, wie viele Ionen in der Nähe sind. In einer verdünnten Lösung scheiden sich also seltener Ionen ab. Bis sich beide Vorgänge die Waage halten, bleiben mehr Elektronen im Metall zurück. Die Elektrode lädt sich negativer auf, ihr Potenzial sinkt. Die Teilchen-Lupe der Simulation zeigt dieses Modell (nicht maßstäblich).

**Woher kommt 0,059 V?** Der Faktor ist $\frac{R \cdot T \cdot \ln 10}{F}$ mit der Gaskonstante $R = 8{,}314\,\tfrac{\text{J}}{\text{mol·K}}$, der Faraday-Konstante $F = 96\,485\,\tfrac{\text{C}}{\text{mol}}$ und $T = 298{,}15\,\text{K}$. Er hängt also von der Temperatur ab: Bei 60 °C beträgt er 0,066 V.

### Konzentrationszellen

Zwei Halbzellen aus **demselben Metall**, aber mit verschiedenen Konzentrationen, geben eine Spannung. Beide haben dasselbe $E°$; es bleibt nur der Unterschied der Konzentrationen:

$$
U = \frac{0{,}059\,\text{V}}{z} \cdot \lg \frac{c(\text{konzentriert})}{c(\text{verdünnt})} .
$$

Die **verdünnte** Halbzelle hat das niedrigere Potenzial. Sie ist der **Minuspol (Anode)**: Dort geht Metall in Lösung, die Lösung wird konzentrierter. In der konzentrierten Halbzelle (Pluspol, Kathode) scheidet sich Metall ab, die Lösung wird verdünnter. Fließt Strom, gleichen sich die Konzentrationen an, bis die Spannung null ist. Eine Kupfer-Konzentrationszelle mit 1 mol/L und 0,001 mol/L liefert nur 0,089 V und entlädt sich über Wochen.

### Zellen mit beliebigen Konzentrationen

Für jede galvanische Zelle berechnet man beide Elektrodenpotenziale mit der Nernst-Gleichung und bildet die Differenz:

$$
\Delta E = E(\text{Kathode}) - E(\text{Anode}) .
$$

Beim Daniell-Element mit $c(\text{Zn}^{2+}) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ und $c(\text{Cu}^{2+}) = 0{,}001\,\tfrac{\text{mol}}{\text{L}}$ sinkt die Spannung von 1,10 V auf 1,04 V.

**Im Betrieb sinkt die Spannung.** Während die Zelle arbeitet, werden Cu²⁺-Ionen verbraucht und Zn²⁺-Ionen gebildet. Dadurch sinkt $E(\text{Kathode})$, und $E(\text{Anode})$ steigt. Die Spannung wird kleiner, bis beide Potenziale gleich sind. Dann ist die Zelle im **Gleichgewicht**, obwohl noch reichlich Stoffe da sind.

**Umpolung.** Liegen die Konzentrationen sehr weit vom Standard entfernt, kann sich die Richtung umkehren. Kupfer (1 mol/L) gegen Silber bei $c(\text{Ag}^+) = 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$: $E(\text{Ag}^+/\text{Ag}) = 0{,}80\,\text{V} - 8 \cdot 0{,}059\,\text{V} = 0{,}33\,\text{V}$, also weniger als $E(\text{Cu}^{2+}/\text{Cu}) = 0{,}34\,\text{V}$. Jetzt ist Silber der Minuspol.

### Vertieft: Nernst für die ganze Zelle, Gleichgewicht

Fasst man beide Halbzellen zusammen, entsteht

$$
\Delta E = \Delta E° - \frac{0{,}059\,\text{V}}{z} \cdot \lg Q
$$

mit dem Reaktionsquotienten $Q$ der Gesamtreaktion (gebildet wie das Massenwirkungsgesetz, Feststoffe zählen 1). Für das Daniell-Element ist $Q = \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})}$. Im Gleichgewicht ist $\Delta E = 0$ und $Q = K$:

$$
\lg K = \frac{z \cdot \Delta E°}{0{,}059\,\text{V}} .
$$

Für das Daniell-Element ergibt sich $\lg K = 2 \cdot 1{,}10/0{,}059 \approx 37{,}2$. Die Reaktion läuft praktisch vollständig ab. Ist $Q > K$, wird $\Delta E$ negativ: Die Reaktion läuft rückwärts (Umpolung). Die freie Reaktionsenthalpie bei den gegebenen Konzentrationen ist $\Delta_r G = -z \cdot F \cdot \Delta E$.

### Vertieft: pH-Abhängigkeit

Steht $\text{H}^+$ in der Halbgleichung, hängt das Potenzial vom pH-Wert ab. Für die Wasserstoff-Halbzelle ($2\,\text{H}^+ + 2\,\text{e}^- \rightleftharpoons \text{H}_2$, 1 bar) gilt

$$
E = -0{,}059\,\text{V} \cdot \text{pH} .
$$

Schaltet man eine Wasserstoff-Halbzelle in der Probe gegen die Standard-Wasserstoff-Halbzelle, zeigt das Messgerät $0{,}059\,\text{V} \cdot \text{pH}$. Das ist das Prinzip der elektrochemischen pH-Messung; heutige pH-Elektroden aus Glas arbeiten nach demselben Gesetz.

Bei Permanganat stehen 8 H⁺ in der Gleichung, aber nur 5 Elektronen:

$$
\text{MnO}_4^- + 8\,\text{H}^+ + 5\,\text{e}^- \rightleftharpoons \text{Mn}^{2+} + 4\,\text{H}_2\text{O}, \qquad E = 1{,}51\,\text{V} - \frac{8}{5} \cdot 0{,}059\,\text{V} \cdot \text{pH} .
$$

Das Potenzial fällt um 0,095 V je pH-Stufe. Bei pH 3 beträgt es nur noch 1,23 V, weniger als $E°(\text{Cl}_2/\text{Cl}^-) = 1{,}36\,\text{V}$. Permanganat oxidiert Chlorid deshalb nur in stark saurer Lösung.

### Vertieft: Löslichkeitsprodukt aus einer Spannung

In einer gesättigten Silberchloridlösung über festem AgCl mit $c(\text{Cl}^-) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ sind nur $1{,}8 \cdot 10^{-9}\,\tfrac{\text{mol}}{\text{L}}$ Silber-Ionen gelöst. So wenig kann man nicht titrieren. Eine Silber-Konzentrationszelle gegen $c(\text{Ag}^+) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ liefert aber deutlich messbare 0,46 V. Daraus folgen

$$
c(\text{Ag}^+) = 0{,}1\,\tfrac{\text{mol}}{\text{L}} \cdot 10^{-U/0{,}059\,\text{V}} \qquad \text{und} \qquad K_L = c(\text{Ag}^+) \cdot c(\text{Cl}^-) .
$$

**Grenzen.** Die Simulation rechnet mit Konzentrationen. Genau genommen gehören Aktivitäten in die Gleichung; ab etwa 0,1 mol/L weichen echte Messwerte merklich ab. Sehr kleine Konzentrationen stellen sich an echten Elektroden nur langsam ein. Die Standardpotenziale ändern sich selbst etwas mit der Temperatur; die Simulation ändert nur den Faktor 0,059 V.

## Ausprobieren

1. Verdünne die Kupferlösung Schritt für Schritt und trage jeden Messwert ein. Liegen die Punkte auf einer Geraden? [Halbzelle Kupfer](?mode=halb&pair=cu)
2. Vergleiche die Messreihen von Silber und Kupfer. Welche Gerade ist steiler, und warum? [Silber](?mode=halb&pair=ag&pts=1) · [Kupfer](?mode=halb&pair=cu&pts=1)
3. Schalte die Teilchen-Lupe ein und verdünne die Zinklösung. Was ändert sich an der Oberfläche? [Lupe Zink](?mode=halb&pair=zn&c=-5&lens=1)
4. Sage bei der Silber-Konzentrationszelle den Minuspol vorher und tippe auf die Elektrode. [Vorhersage](?mode=konz&metal=ag&cl=0&cr=-2&ask=1&lens=1)
5. Schließe den Widerstand an und spiele die Entladung der Kupfer-Konzentrationszelle ab. Wie lange dauert es ungefähr, bis die Spannung fast null ist? [Betrieb](?mode=konz&R=10)
6. Lass das Daniell-Element bis zum Gleichgewicht laufen. Wie groß sind die Konzentrationen am Ende? [Daniell vertieft](?mode=zelle&lvl=adv&cl=0&cr=0)
7. Suche die Silberkonzentration, bei der sich die Zelle Kupfer/Silber umpolt. [Umpolung](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-7)
8. Bewege den pH-Regler. Welche Linien bleiben waagerecht, welche fallen, und welche fällt am steilsten? [pH](?mode=ph&lvl=adv)
9. Bestimme das Löslichkeitsprodukt von Silberbromid aus der Spannung und vergleiche mit dem Tabellenwert. [Löslichkeit](?mode=loes&lvl=adv&salt=agbr)

## Aufgaben

### Aufgabe 1: Verdünnte Kupferlösung (Grundniveau)

Berechne das Potenzial einer Kupfer-Halbzelle mit $c(\text{Cu}^{2+}) = 0{,}01\,\tfrac{\text{mol}}{\text{L}}$ bei 25 °C. [Aufgabe laden](?mode=halb&pair=cu&c=-2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = 0{,}34\,\text{V} + \frac{0{,}059\,\text{V}}{2} \cdot \lg 0{,}01 = 0{,}34\,\text{V} + 0{,}0296\,\text{V} \cdot (-2) = 0{,}28\,\text{V}$.

Hundertfach verdünnt heißt zwei Zehnerpotenzen, also zweimal 30 mV weniger. [In der Simulation zeigen](?mode=halb&pair=cu&c=-2)

</details>

### Aufgabe 2: Silber reagiert empfindlicher (Grundniveau)

Berechne das Potenzial einer Silber-Halbzelle mit $c(\text{Ag}^+) = 0{,}001\,\tfrac{\text{mol}}{\text{L}}$. Warum ändert sich das Silberpotenzial beim Verdünnen stärker als das Kupferpotenzial? [Aufgabe laden](?mode=halb&pair=ag&c=-3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = 0{,}80\,\text{V} + 0{,}059\,\text{V} \cdot \lg 0{,}001 = 0{,}80\,\text{V} - 0{,}177\,\text{V} = 0{,}62\,\text{V}$.

Silber-Ionen tragen nur eine Ladung ($z = 1$). Der Faktor $0{,}059\,\text{V}/z$ ist deshalb doppelt so groß wie bei Cu²⁺ ($z = 2$). Die Nernst-Gerade ist doppelt so steil. [In der Simulation zeigen](?mode=halb&pair=ag&pts=1&c=-3)

</details>

### Aufgabe 3: Kupfer-Konzentrationszelle (Grundniveau)

Eine Kupfer-Halbzelle mit $c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$ wird mit einer zweiten mit $c(\text{Cu}^{2+}) = 0{,}001\,\tfrac{\text{mol}}{\text{L}}$ verbunden. Berechne die Spannung. Wo ist der Minuspol? Was geschieht an den Elektroden? [Aufgabe laden](?mode=konz&metal=cu&cl=-3&cr=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$U = \frac{0{,}059\,\text{V}}{2} \cdot \lg \frac{1}{0{,}001} = 0{,}0296\,\text{V} \cdot 3 = 0{,}089\,\text{V}$.

Minuspol (Anode) ist die verdünnte Halbzelle. Dort wird Kupfer oxidiert: $\text{Cu} \rightarrow \text{Cu}^{2+} + 2\,\text{e}^-$. In der konzentrierten Halbzelle (Pluspol, Kathode) werden Cu²⁺-Ionen reduziert: $\text{Cu}^{2+} + 2\,\text{e}^- \rightarrow \text{Cu}$. [In der Simulation zeigen](?mode=konz&metal=cu&cl=-3&cr=0&lens=1)

</details>

### Aufgabe 4: Die Konzentrationszelle im Betrieb (Grundniveau)

Die Kupfer-Konzentrationszelle aus Aufgabe 3 wird über einen Widerstand entladen. Beschreibe, wie sich die Konzentrationen und die Spannung ändern. Wann fließt kein Strom mehr? [Aufgabe laden](?mode=konz&metal=cu&cl=-3&cr=0&R=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die verdünnte Lösung wird konzentrierter, weil sich dort Kupfer auflöst. Die konzentrierte Lösung wird verdünnter, weil sich Kupfer abscheidet. Das Verhältnis der Konzentrationen nähert sich 1, die Spannung sinkt. Sind beide Konzentrationen gleich (hier je etwa 0,5 mol/L), ist $U = 0$ und es fließt kein Strom mehr. [In der Simulation zeigen](?mode=konz&metal=cu&cl=-3&cr=0&R=10)

</details>

### Aufgabe 5: Daniell-Element außerhalb des Standards (Grundniveau)

Berechne die Spannung eines Daniell-Elements mit $c(\text{Zn}^{2+}) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ und $c(\text{Cu}^{2+}) = 0{,}001\,\tfrac{\text{mol}}{\text{L}}$. [Aufgabe laden](?mode=zelle&l=zn&r=cu&cl=-1&cr=-3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E(\text{Zn}^{2+}/\text{Zn}) = -0{,}76\,\text{V} + 0{,}0296\,\text{V} \cdot (-1) = -0{,}79\,\text{V}$

$E(\text{Cu}^{2+}/\text{Cu}) = 0{,}34\,\text{V} + 0{,}0296\,\text{V} \cdot (-3) = 0{,}25\,\text{V}$

$\Delta E = 0{,}25\,\text{V} - (-0{,}79\,\text{V}) = 1{,}04\,\text{V}$. Kupfer bleibt Pluspol, die Spannung ist etwas kleiner als 1,10 V. [In der Simulation zeigen](?mode=zelle&l=zn&r=cu&cl=-1&cr=-3)

</details>

### Aufgabe 6: Wasserstoff-Halbzelle bei pH 7 (Grundniveau)

Welches Potenzial hat eine Wasserstoff-Halbzelle (1 bar) in neutraler Lösung? Warum kann man mit ihr pH-Werte messen? [Aufgabe laden](?mode=ph&pH=7&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = -0{,}059\,\text{V} \cdot 7 = -0{,}41\,\text{V}$.

Das Potenzial hängt nur vom pH-Wert ab und ändert sich um 59 mV je pH-Stufe. Gegen eine Bezugshalbzelle gemessen, ergibt die Spannung direkt den pH-Wert: $\text{pH} = U/0{,}059\,\text{V}$. [In der Simulation zeigen](?mode=ph&pH=7)

</details>

### Aufgabe 7: Eisen(III) und Eisen(II) (erhöhtes Niveau)

Eine Platinelektrode taucht in eine Lösung mit $c(\text{Fe}^{3+}) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ und $c(\text{Fe}^{2+}) = 0{,}01\,\tfrac{\text{mol}}{\text{L}}$. Berechne das Potenzial. [Aufgabe laden](?mode=halb&lvl=adv&pair=fe3&c=-1&cred=-2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Hier sind beide Formen gelöst:

$E = 0{,}77\,\text{V} + 0{,}059\,\text{V} \cdot \lg \frac{0{,}1}{0{,}01} = 0{,}77\,\text{V} + 0{,}059\,\text{V} = 0{,}83\,\text{V}$.

Platin nimmt nicht an der Reaktion teil. Es leitet nur die Elektronen. Es kommt auf das Verhältnis an, nicht auf die einzelnen Konzentrationen. [In der Simulation zeigen](?mode=halb&lvl=adv&pair=fe3&c=-1&cred=-2)

</details>

### Aufgabe 8: Wann polt sich die Zelle um? (erhöhtes Niveau)

Eine Zelle besteht aus einer Kupfer-Halbzelle ($c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$) und einer Silber-Halbzelle. Ab welcher Silberionen-Konzentration wird Silber zum Minuspol? Welche Spannung ergibt sich bei $c(\text{Ag}^+) = 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$? [Aufgabe laden](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Umpolung, wenn $E(\text{Ag}^+/\text{Ag}) < 0{,}34\,\text{V}$:

$0{,}80\,\text{V} + 0{,}059\,\text{V} \cdot \lg c(\text{Ag}^+) < 0{,}34\,\text{V} \;\Rightarrow\; \lg c(\text{Ag}^+) < -7{,}8 \;\Rightarrow\; c(\text{Ag}^+) < 1{,}7 \cdot 10^{-8}\,\tfrac{\text{mol}}{\text{L}}$.

Bei $10^{-8}\,\tfrac{\text{mol}}{\text{L}}$: $E(\text{Ag}^+/\text{Ag}) = 0{,}80\,\text{V} - 0{,}47\,\text{V} = 0{,}33\,\text{V}$, $\Delta E = 0{,}34\,\text{V} - 0{,}33\,\text{V} = 0{,}013\,\text{V}$. Jetzt löst sich Silber auf, und Kupfer scheidet sich ab. [In der Simulation zeigen](?mode=zelle&lvl=adv&l=cu&r=ag&cl=0&cr=-8)

</details>

### Aufgabe 9: Gleichgewichtskonstante des Daniell-Elements (erhöhtes Niveau)

Berechne $\lg K$ für $\text{Zn} + \text{Cu}^{2+} \rightarrow \text{Zn}^{2+} + \text{Cu}$. Wie groß ist $c(\text{Cu}^{2+})$ im Gleichgewicht, wenn am Ende $c(\text{Zn}^{2+}) = 2\,\tfrac{\text{mol}}{\text{L}}$ ist? [Aufgabe laden](?mode=zelle&lvl=adv&l=zn&r=cu&cl=0&cr=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\lg K = \frac{2 \cdot 1{,}10\,\text{V}}{0{,}059\,\text{V}} \approx 37{,}2$, also $K \approx 1{,}5 \cdot 10^{37}$.

Im Gleichgewicht gilt $Q = \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})} = K$, also $c(\text{Cu}^{2+}) = \frac{2}{1{,}5 \cdot 10^{37}} \approx 1{,}3 \cdot 10^{-37}\,\tfrac{\text{mol}}{\text{L}}$. Praktisch alle Cu²⁺-Ionen sind verbraucht, trotzdem endet die Reaktion im Gleichgewicht und nicht, weil ein Stoff völlig fehlt. [In der Simulation zeigen](?mode=zelle&lvl=adv&l=zn&r=cu&cl=0&cr=0)

</details>

### Aufgabe 10: Permanganat und Chlorid (erhöhtes Niveau)

Berechne das Potenzial des Paars MnO₄⁻/Mn²⁺ bei pH 3 (alle anderen Teilchen 1 mol/L). Kann Permanganat bei diesem pH-Wert Chlorid zu Chlor oxidieren? Ab welchem pH-Wert gelingt das nicht mehr? [Aufgabe laden](?mode=ph&lvl=adv&pH=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E = 1{,}51\,\text{V} - \frac{8}{5} \cdot 0{,}059\,\text{V} \cdot 3 = 1{,}51\,\text{V} - 0{,}28\,\text{V} = 1{,}23\,\text{V}$.

Das ist weniger als $E°(\text{Cl}_2/\text{Cl}^-) = 1{,}36\,\text{V}$: Chlorid wird nicht oxidiert. Grenze: $1{,}51\,\text{V} - 0{,}095\,\text{V} \cdot \text{pH} = 1{,}36\,\text{V}$ ergibt $\text{pH} \approx 1{,}6$. Nur in stärker saurer Lösung entsteht Chlor. [In der Simulation zeigen](?mode=ph&lvl=adv&pH=3)

</details>

### Aufgabe 11: Löslichkeitsprodukt von Silberchlorid (erhöhtes Niveau)

Links taucht ein Silberblech in Kaliumchloridlösung mit $c(\text{Cl}^-) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$ über festem Silberchlorid, rechts in Silbernitratlösung mit $c(\text{Ag}^+) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$. Gemessen werden 0,459 V. Bestimme $c(\text{Ag}^+)$ links und $K_L$. [Aufgabe laden](?mode=loes&lvl=adv&salt=agcl&ag=-1&x=-1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\lg \frac{0{,}1}{c(\text{Ag}^+)} = \frac{0{,}459\,\text{V}}{0{,}059\,\text{V}} = 7{,}76$, also $c(\text{Ag}^+) = 0{,}1 \cdot 10^{-7{,}76}\,\tfrac{\text{mol}}{\text{L}} \approx 1{,}7 \cdot 10^{-9}\,\tfrac{\text{mol}}{\text{L}}$.

$K_L = c(\text{Ag}^+) \cdot c(\text{Cl}^-) \approx 1{,}7 \cdot 10^{-9} \cdot 0{,}1 = 1{,}7 \cdot 10^{-10}\,\tfrac{\text{mol}^2}{\text{L}^2}$. Der Tabellenwert ist $1{,}8 \cdot 10^{-10}\,\tfrac{\text{mol}^2}{\text{L}^2}$. Die kleine Abweichung kommt vom Runden der Spannung auf ein Millivolt. [In der Simulation zeigen](?mode=loes&lvl=adv&salt=agcl&ag=-1&x=-1)

</details>

### Aufgabe 12: pH-Messung bei 60 °C (erhöhtes Niveau)

Berechne den Faktor $\frac{R \cdot T \cdot \ln 10}{F}$ bei 60 °C. Eine Wasserstoff-Messkette zeigt bei 60 °C eine Spannung von 0,463 V. Welchen pH-Wert liest man ab, wenn das Gerät mit 0,059 V je pH-Stufe rechnet? Welcher pH-Wert stimmt? [Aufgabe laden](?mode=halb&lvl=adv&pair=ag&pts=1&T=60&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\frac{8{,}314 \cdot 333{,}15 \cdot 2{,}303}{96\,485}\,\text{V} \approx 0{,}066\,\text{V}$.

Mit 0,059 V gerechnet: $\text{pH} = 0{,}463/0{,}059 \approx 7{,}8$. Richtig ist $\text{pH} = 0{,}463/0{,}066 \approx 7{,}0$. pH-Meter brauchen deshalb einen Temperaturausgleich. Die Messreihe bei 60 °C zeigt die steilere Gerade. [In der Simulation zeigen](?mode=halb&lvl=adv&pair=ag&pts=1&T=60)

</details>

## Lehrplanbezug

Die Nernst-Gleichung steht in der Oberstufe in fast allen Lehrplänen, meist auf erhöhtem Niveau oder im Leistungskurs. Je nach Lehrplan gehören dazu:

- Nernst-Gleichung in der Schulform $E = E° + \frac{0{,}059\,\text{V}}{z} \cdot \lg \frac{c(\text{Ox})}{c(\text{Red})}$
- Konzentrationsabhängigkeit von Elektrodenpotenzialen, Konzentrationszellen
- Zellspannungen bei Nicht-Standardbedingungen, Abnahme der Spannung beim Betrieb
- pH-Abhängigkeit von Redoxpotenzialen, Prinzip der pH-Messung
- auf erhöhtem Niveau: Zusammenhang mit $K$ und $\Delta_r G$, Bestimmung von Löslichkeitsprodukten, Temperaturabhängigkeit

## Ideen für den Unterricht

- **Realversuch:** Eine Kupfer-Konzentrationszelle (Kupfersulfatlösungen 1 mol/L, 0,1 mol/L, 0,01 mol/L, zwei Kupferbleche, Salzbrücke, hochohmiges Voltmeter) ist schnell aufgebaut. Die Messwerte liegen meist etwas unter der Rechnung, weil Aktivitäten kleiner als Konzentrationen sind. Gute Gelegenheit, über Modellgrenzen zu sprechen.
- **Erst vorhersagen:** In der Konzentrationszelle „Erst vorhersagen“ einschalten. Viele tippen auf die konzentrierte Seite als Minuspol („mehr Ionen“). Die Teilchen-Lupe klärt das.
- **Gerade statt Formel:** Die Messreihe in der Ansicht „Halbzelle“ aufnehmen, die Steigung ablesen und daraus $z$ bestimmen, bevor die Formel an der Tafel steht.
- **Brücke zur Spannungsreihe:** Die Umpolung Kupfer/Silber zeigt, dass die Spannungsreihe nur für Standardbedingungen gilt.
- **Sicherheit:** Schutzbrille. Kupfersulfat ist gesundheitsschädlich und umweltgefährlich (GHS07, GHS09), Silbernitrat ätzend und umweltgefährlich (GHS05, GHS09), Kaliumpermanganat brandfördernd und umweltgefährlich. Kaliumdichromat ist krebserzeugend und gehört nicht in den Schulversuch. Schwermetallreste getrennt sammeln.
- **Typische Fehlvorstellungen:**
  - „Das Potenzial einer Halbzelle ist eine feste Zahl.“ – Nur bei 1 mol/L gilt $E = E°$; der Regler verschiebt das Voltmeter.
  - „Zwei gleiche Halbzellen geben keine Spannung.“ – Bei verschiedenen Konzentrationen schon.
  - „Die konzentrierte Seite ist der Minuspol.“ – Die verdünnte Seite gibt Elektronen ab.
  - „Die Spannung bleibt konstant, bis ein Stoff verbraucht ist.“ – Sie sinkt stetig bis zum Gleichgewicht.
  - „Die Richtung steht durch die Spannungsreihe fest.“ – Bei extremen Konzentrationen kehrt sie sich um.
  - „0,059 V ist eine Naturkonstante.“ – Der Faktor gilt nur bei 25 °C.
- **Weiterführend:** Aufbau und Betrieb einer Zelle zeigt die galvanische Zelle, die Ordnung der Standardpotenziale die Spannungsreihe.
