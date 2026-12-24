---
description: "Ein Elektron kommt durch eine Barriere, die es klassisch nie überwinden könnte: Wellenfunktion, Durchlass, Rastertunnelmikroskop, Alphazerfall und Technik."
---

## Worum geht es?

Ein Ball, der zu wenig Schwung hat, kommt nicht über einen Hügel. Er rollt zurück, jedes Mal. Für Elektronen, Protonen oder Alphateilchen gilt das nicht ganz: Sie haben eine Chance, hinter einer Barriere nachgewiesen zu werden, obwohl ihre Energie $E$ kleiner ist als die Barrierenhöhe $V$. Das ist der **Tunneleffekt**.

Dabei **borgt sich das Teilchen keine Energie**. Seine Energie bleibt die ganze Zeit dieselbe. Ist das Potential links und rechts gleich, hat die Welle dahinter dieselbe Wellenlänge wie davor, nur eine kleinere Amplitude.

## Die Welle in der Barriere

Ein Teilchen wird durch eine **Wellenfunktion** $\psi$ beschrieben. Sie ist keine Bahn. Ihr Betragsquadrat $|\psi|^2$ gibt an, wie häufig man das Teilchen an einer Stelle findet, bei einer einlaufenden Welle allerdings nur im Vergleich zum Eingang.

- **Links** läuft die Welle ein, ein Teil wird zurückgeworfen. Ein- und rücklaufende Anteile bilden eine teilweise stehende Welle.
- **In der Barriere** schwingt $\psi$ nicht mehr, sondern klingt exponentiell ab: $\psi \sim e^{-\kappa x}$. (Am rechten Rand kommt ein kleiner ansteigender Anteil dazu.)
- **Rechts** läuft eine kleinere Welle weiter.

An beiden Rändern sind $\psi$ und ihre Ableitung stetig. Die **Abklingkonstante** ist

$$
\kappa = \frac{\sqrt{2m\,(V-E)}}{\hbar}
$$

$$
\frac{\hbar^2}{2m_e} \approx 0{,}0381\ \text{eV nm}^2
$$

## Wie viel kommt durch?

Die **Durchlasswahrscheinlichkeit** $T$ ist der Anteil der Teilchen, die durchkommen. Der Rest $R = 1 - T$ wird reflektiert. Für die Rechteckbarriere mit Breite $d$ lässt sich $T$ genau berechnen ($E<V$):

$$
T = \frac{1}{1+\dfrac{V^2\,\sinh^2(\kappa d)}{4E\,(V-E)}}
$$

Für dicke Barrieren ($\kappa d \gg 1$) wird daraus näherungsweise

$$
T \approx \frac{16\,E\,(V-E)}{V^2}\; e^{-2\kappa d}
$$

Oft schreibt man nur $T \approx e^{-2\kappa d}$. Das ist eine **Näherung ohne Vorfaktor**: Sie trifft die Abhängigkeit von $d$ gut, die Zahl selbst kann aber um den Faktor 4 und bei Energien nahe $0$ oder $V$ auch um mehr abweichen. Die Simulation zeigt beide Näherungen neben dem genauen Wert.

Bei $E > V$ schwingt die Welle auch in der Barriere. Dann ist $\sinh$ durch $\sin$ zu ersetzen, und es gibt **Resonanzen** mit $T = 1$ (wenn ein Vielfaches der halben Wellenlänge in die Barriere passt). Sonst wird trotz genügender Energie ein Teil zurückgeworfen.

## Das Rastertunnelmikroskop

Eine sehr feine Spitze wird bis auf etwa einen halben Nanometer an eine leitende Oberfläche gebracht. Das Vakuum dazwischen ist eine Barriere von einigen Elektronenvolt (Austrittsarbeit $\varphi$). Mit einer kleinen Spannung fließt ein **Tunnelstrom** von etwa einem Nanoampere, und er hängt exponentiell vom Abstand $s$ ab:

$$
I \sim e^{-2\kappa s}
$$

$$
\kappa = \frac{\sqrt{2m_e\,\varphi}}{\hbar}
$$

Bei $\varphi$ zwischen 4 und 5 eV ändert sich der Strom je $0{,}1$ nm etwa um das **8- bis 10-Fache** (bei $4{,}5$ eV: rund $8{,}8$-fach). Deshalb lassen sich winzige Höhenunterschiede messen.

- **Konstante Höhe:** Die Spitze fährt in fester Höhe, aufgezeichnet wird der Strom. Schnell, aber nur für sehr flache Proben.
- **Konstanter Strom:** Eine Regelung verschiebt die Spitze mit einem Piezokristall so, dass der Strom gleich bleibt. Aufgezeichnet wird die Höhe.

Das Bild zeigt vor allem die **Elektronendichte** an der Oberfläche, nicht direkt die Atomkerne. Eine fremde Atomsorte kann heller oder dunkler erscheinen, obwohl sie gleich hoch sitzt. Gerd Binnig und Heinrich Rohrer erhielten 1986 den Nobelpreis für das Mikroskop.

## Alphazerfall

Im Kern stößt ein Alphateilchen ständig gegen den **Coulombwall**. Klassisch käme es nicht heraus, denn die Wallhöhe (rund 26 MeV bei Po-212) liegt weit über seiner Energie (rund 9 MeV). Durch den Tunneleffekt hat es bei jedem Stoß eine winzige Chance. George Gamow erklärte 1928 so die Regel von **Geiger und Nuttall**: Schon etwas mehr Zerfallsenergie verkürzt die Halbwertszeit um viele Größenordnungen.

Die Simulation rechnet mit einem sehr einfachen Modell (kugelförmiger Kern, Anklopffrequenz $v/(2R)$, das Alphateilchen ist schon vorgeformt). Die berechneten Halbwertszeiten liegen bei den gezeigten Kernen um bis zu etwa das 40-Fache daneben. Den Verlauf über rund 24 Zehnerpotenzen trifft das Modell trotzdem gut. **Entwurf:** Die Messwerte sind gerundete Literaturwerte; für Prüfungen in einer Nuklidkarte nachsehen.

## Technik und Natur

- **Flash-Speicher:** Elektronen sitzen auf einem isolierten „schwebenden Gate“. Ohne Spannung ist die Oxidschicht (einige Nanometer) praktisch undurchlässig, mit hoher Spannung wird sie durch das Feld schräg und dünner, und Elektronen tunneln zum Schreiben oder Löschen.
- **Tunneldiode:** In einem Spannungsbereich sinkt der Strom, wenn die Spannung steigt (negativer differentieller Widerstand). Die Kurve in der Simulation ist eine Modellkurve.
- **Sonne:** Bei $15{,}7$ Millionen Kelvin ist $kT \approx 1{,}35$ keV, der Coulombwall zweier Protonen aber rund 1000 keV. Ohne Tunneln gäbe es keine Kernfusion. Die günstigsten Stöße liegen um 6 keV (Gamow-Fenster).

## Grenzen des Modells

Die Barriere ist ein idealisiertes Rechteck, das Teilchen eindimensional und allein. Die Simulation sagt **nichts über eine „Tunnelzeit“** oder über Geschwindigkeiten in der Barriere. Zählversuche zeigen zufällige Einzelergebnisse; nur die Häufigkeiten folgen aus der Wellenfunktion.

## Ausprobieren

1. [Dünne Barriere](?mode=vergleich&E=3&V=5&d=0.3): Wie viele von 200 Elektronen kommen durch? Schicke neue Elektronen. Warum schwankt die Zahl?
2. [Über dem Hügel](?mode=vergleich&E=6&V=5&d=0.4): Der Ball kommt immer darüber. Und die Elektronen?
3. [Welle in der Barriere](?mode=welle&E=3&V=5&d=0.4&z=re): Vergleiche Wellenlänge und Amplitude links und rechts.
4. [Breite ändern](?mode=durchlass&xv=d&E=3&V=5&d=0.4): Was passiert mit $T$ bei doppelter Breite?
5. [Energie durchfahren](?mode=durchlass&xv=E&E=4&V=5&d=0.6&na=0): Suche die Resonanzen oberhalb von $V$.
6. [Masse](?mode=durchlass&xv=m&E=3&V=5&d=0.1): Warum tunnelt das Proton so viel schlechter?
7. [Rastertunnelmikroskop](?mode=stm&sm=i&s=0.5&phi=4.5): Wo sitzt das Fremdatom, und wie hoch erscheint es?
8. [U-238 und Po-212](?mode=alpha&nu=u238): Vergleiche beide Kerne und verändere die Zerfallsenergie ein wenig.
9. [Sonne](?mode=technik&tk=sonne&tm=15.7): Verändere die Temperatur. Wie verschiebt sich das Gamow-Fenster?

## Aufgaben

### Aufgabe 1: Abklingen

Ein Elektron mit $3$ eV trifft auf eine $5$ eV hohe Barriere. Berechne $\kappa$ und die Strecke, nach der $\psi$ auf den $e$-ten Teil gefallen ist. [Aufgabe laden](?mode=welle&E=3&V=5&d=0.4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\kappa = \sqrt{2 / 0{,}0381}\ \text{nm}^{-1} \approx 7{,}25\ \text{nm}^{-1}$, also $1/\kappa \approx 0{,}14$ nm. [In der Simulation zeigen](?mode=welle&E=3&V=5&d=0.4)

</details>

### Aufgabe 2: Durchlass abschätzen

Wie groß ist $T$ für diese Barriere bei $d = 0{,}4$ nm? Vergleiche die Näherung ohne Vorfaktor mit der genauen Formel. [Aufgabe laden](?mode=durchlass&xv=d&E=3&V=5&d=0.4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$e^{-2\kappa d} = e^{-5{,}80} \approx 0{,}0030$. Mit dem Vorfaktor $16 \cdot 3 \cdot 2/25 = 3{,}84$ erhält man $0{,}012$. Die genaue Formel liefert $T \approx 0{,}0116$, also $1{,}16\,\%$. [In der Simulation zeigen](?mode=durchlass&xv=d&E=3&V=5&d=0.4)

</details>

### Aufgabe 3: Doppelte Breite

Wie ändert sich $T$, wenn die Barriere von $0{,}4$ nm auf $0{,}8$ nm verbreitert wird? [Aufgabe laden](?mode=durchlass&xv=d&E=3&V=5&d=0.8&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$T$ fällt von $0{,}0116$ auf etwa $3{,}5 \cdot 10^{-5}$, also rund 330-mal kleiner. Die Näherung $e^{2\kappa \cdot 0{,}4\,\text{nm}} = e^{5{,}8} \approx 330$ passt dazu. Halb so groß wäre falsch. [In der Simulation zeigen](?mode=durchlass&xv=d&E=3&V=5&d=0.8)

</details>

### Aufgabe 4: Mikroskop

Beim Rastertunnelmikroskop ist $\varphi = 4{,}5$ eV. Um welchen Faktor steigt der Strom, wenn die Spitze $0{,}1$ nm näher kommt? [Aufgabe laden](?mode=stm&sm=h&s=0.5&phi=4.5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\kappa = \sqrt{4{,}5 / 0{,}0381}\ \text{nm}^{-1} \approx 10{,}87\ \text{nm}^{-1}$, Faktor $e^{2 \cdot 10{,}87 \cdot 0{,}1} \approx 8{,}8$. [In der Simulation zeigen](?mode=stm&sm=h&s=0.5&phi=4.5)

</details>

### Aufgabe 5: Alphazerfall

Po-212 sendet Alphateilchen mit $Q = 8{,}95$ MeV aus, der Tochterkern hat $Z = 82$. In welchem Abstand wäre ein klassisches Teilchen am Coulombwall gestoppt? [Aufgabe laden](?mode=alpha&nu=po212&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$r_c = \dfrac{2 Z e^2}{4\pi\varepsilon_0 Q} = \dfrac{2 \cdot 82 \cdot 1{,}44\ \text{MeV fm}}{8{,}95\ \text{MeV}} \approx 26{,}4$ fm. Der Kern selbst ist nur rund 9 fm groß. [In der Simulation zeigen](?mode=alpha&nu=po212)

</details>

### Aufgabe 6: Sonne

Schätze die Temperatur, bei der $kT$ die Höhe des Coulombwalls zweier Protonen (rund 1030 keV) erreichen würde. [Aufgabe laden](?mode=technik&tk=sonne&tm=15.7&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$T = E/k = 1{,}03 \cdot 10^{6}\ \text{eV} / (8{,}617 \cdot 10^{-5}\ \text{eV/K}) \approx 1{,}2 \cdot 10^{10}$ K, also rund 12 Milliarden Kelvin, weit mehr als im Sonneninneren. [In der Simulation zeigen](?mode=technik&tk=sonne&tm=15.7)

</details>

Weitere Aufgaben mit zufälligen Zahlen gibt es in der Ansicht [Üben](?mode=ueben&qn=1).

## Für Lehrkräfte

- **Einsatz:** Oberstufe, Quantenphysik; das Rastertunnelmikroskop als Anwendung, der Alphazerfall in der Kernphysik.
- **Modell und Vereinfachungen:** stationäre Lösung für eine Rechteckbarriere; Näherungen als solche beschriftet; Gamow-Modell und Flash-Werte sind Richtwerte (Entwurf).
- **Passend dazu:** [Potentialtopf](../potentialtopf/), [Photoeffekt](../photoeffekt-gegenfeldmethode/), [Radioaktivität](../radioaktiver-zerfall/), [Kernspaltung und Kernfusion](../kernspaltung-kernfusion/).
- **Typische Fehlvorstellungen:**
  - „Das Teilchen borgt sich Energie.“ Die Energie ist links, innen und rechts dieselbe (Tabelle in der Ansicht Welle).
  - „Doppelte Breite, halber Durchlass.“ Der Durchlass fällt exponentiell (Diagramm mit logarithmischer Achse).
  - „Über der Barriere kommt alles durch.“ Reflexion und Resonanzen bei $E > V$.
  - „Das Mikroskop fotografiert Atome.“ Es misst die Elektronendichte; das Fremdatom erscheint tiefer.
  - „$\psi$ ist die Bahn des Elektrons.“ Jedes Elektron wird als Ganzes links oder rechts nachgewiesen.
  - „Die Sonne ist heiß genug.“ $kT$ liegt drei Größenordnungen unter dem Coulombwall.
