---
description: Röntgenstrahlung interaktiv – Röhre und Energiebilanz, Bremsspektrum mit kurzwelliger Grenze, Linien und Moseley-Gesetz, Bragg-Reflexion, Durchleuchten und Compton-Effekt; mit Aufgaben.
---

## Worum geht es?

1895 entdeckte Wilhelm Conrad Röntgen eine unsichtbare Strahlung, die Papier, Holz und sogar eine Hand durchdringt. Heute weiß man: **Röntgenstrahlung** ist elektromagnetische Strahlung mit sehr kurzer Wellenlänge, ungefähr zwischen $0{,}01$ und $10\,\mathrm{nm}$ (10 bis 10 000 pm). Ihre Photonen haben Energien von etwa $0{,}1$ bis über $100\,\mathrm{keV}$. Sie ist **ionisierend** und deshalb nicht harmlos. Mehr zum Schutz steht bei [Ionisierende Strahlung und Strahlenschutz](../ionisierende-strahlung-strahlenschutz/).

### Die Röntgenröhre

In einer luftleeren Röhre treten aus einer geheizten **Kathode** Elektronen aus. Die **Beschleunigungsspannung** $U$ zieht sie zur **Anode**. Beim Aufprall hat jedes Elektron die Energie

$$E = e \cdot U$$

Bei $40\,\mathrm{kV}$ sind das $40\,\mathrm{keV}$. Die **Heizung** bestimmt, *wie viele* Elektronen ankommen (den Anodenstrom $I$), die **Spannung**, *wie schnell* sie sind. Bei hohen Spannungen muss man relativistisch rechnen: Bei $100\,\mathrm{kV}$ erreicht ein Elektron etwa $0{,}548\,c$; die klassische Formel $\tfrac12 m v^2 = eU$ ergäbe $0{,}626\,c$.

### Wo die Energie bleibt

Die Röhre nimmt die Leistung $P = U \cdot I$ auf. Nur ein winziger Teil wird Röntgenstrahlung. Als Faustformel für den Wirkungsgrad gilt

$$\eta \approx 1{,}1 \cdot 10^{-9}\,\mathrm{V^{-1}} \cdot Z \cdot U$$

mit der Ordnungszahl $Z$ der Anode. Bei Wolfram ($Z = 74$) und $100\,\mathrm{kV}$ sind das etwa $0{,}8\,\%$. Der Rest wird Wärme. Deshalb nimmt man hochschmelzende Anoden, dreht sie oder kühlt sie mit Kupfer. (Diese Faustformel ist eine Näherung und hier als Entwurf zu verstehen.)

### Das Bremsspektrum

Ein Elektron wird im Feld der Atomkerne abgebremst und gibt dabei Photonen ab, einmal viel, einmal wenig Energie. Es entsteht ein **kontinuierliches Spektrum**. Ein Photon kann höchstens die ganze Energie $e \cdot U$ bekommen. Daraus folgt eine **kurzwellige Grenze** (Gesetz von Duane und Hunt):

$$\lambda_\text{min} = \frac{h \cdot c}{e \cdot U} \approx \frac{1239{,}84\,\mathrm{keV \cdot pm}}{e \cdot U}$$

Nach Kramers ist das Spektrum über der Wellenlänge $I_\lambda \propto Z \cdot (1/\lambda_\text{min} - 1/\lambda)/\lambda^2$ mit dem Maximum bei $1{,}5 \cdot \lambda_\text{min}$. Über der **Energie** aufgetragen ist es eine fallende Gerade bis $E_\text{max} = e \cdot U$. Wirkliche Röhren filtern die langen Wellen im Fenster heraus; das zeigt das Modell nicht. Aus $\lambda_\text{min}$ und $U$ lässt sich die Planck-Konstante $h$ bestimmen.

### Die charakteristische Strahlung

Schlägt ein Elektron ein anderes aus der innersten Schale (**K-Schale**) eines Anodenatoms, fällt ein Elektron aus einer höheren Schale nach und sendet ein Photon fester Energie aus. So entstehen die Linien $K_\alpha$ (aus der L-Schale) und $K_\beta$ (aus der M-Schale). Das geht nur, wenn $e \cdot U$ größer ist als die Bindungsenergie der K-Schale: bei Kupfer etwa $9\,\mathrm{keV}$, bei Molybdän $20\,\mathrm{keV}$, bei Silber $25{,}5\,\mathrm{keV}$, bei Wolfram $69{,}5\,\mathrm{keV}$.

### Das Moseley-Gesetz

Henry Moseley fand 1913: Die Frequenz der $K_\alpha$-Linie wächst wie $(Z-1)^2$. Eine Näherung ist

$$E_{K\alpha} \approx 13{,}6\,\mathrm{eV} \cdot \left(1 - \tfrac14\right) \cdot (Z-1)^2$$

Das $Z - 1$ steht für die **Abschirmung**: Das verbleibende K-Elektron verringert die wirksame Kernladung. Die Formel ist **nicht exakt**. Bei Kupfer liegt sie nur wenig daneben, bei Wolfram rund $8\,\%$ (vor allem, weil schwere Atome relativistisch beschrieben werden müssen). Trotzdem lassen sich leichte und mittlere Elemente sicher an ihrer Linie erkennen. So arbeitet die Röntgenfluoreszenzanalyse: Sie untersucht Materialien, ohne sie zu zerstören.

### Bragg-Reflexion

Röntgenstrahlung wird an den Gitterebenen eines Kristalls gestreut. Die an zwei Nachbarebenen mit Abstand $d$ reflektierten Wellen haben den **Gangunterschied** $2d \cdot \sin\theta$; $\theta$ ist der **Glanzwinkel** zur Ebene, nicht zum Lot. Ein Maximum entsteht, wenn

$$2d \cdot \sin\theta = n \cdot \lambda$$

mit $n = 1, 2, 3, \dots$ Bei anderen Winkeln löschen sich die Wellen weitgehend aus. Deshalb ist ein Kristall kein gewöhnlicher Spiegel. Beim **Drehkristallverfahren** dreht man den Kristall um $\theta$ und das Zählrohr um $2\theta$ und erhält so das Spektrum.

### Durchleuchten

Im Material nimmt die Intensität nach dem **Schwächungsgesetz** ab:

$$I = I_0 \cdot e^{-\mu d}$$

Der Schwächungskoeffizient $\mu$ hängt vom Stoff und von der Energie ab. Die **Halbwertsdicke** ist $d_{1/2} = \ln 2 / \mu$. Knochen (mehr Calcium, größere Dichte) schwächen stärker als Weichteile und erscheinen im Röntgenbild hell. Je härter (energiereicher) die Strahlung ist, desto mehr kommt durch und desto kleiner wird der Kontrast. Blei schwächt besonders stark; knapp oberhalb seiner K-Kante bei $88\,\mathrm{keV}$ schluckt es wieder mehr als knapp darunter. Medizinisch wird stets so wenig Dosis wie möglich eingesetzt, und jede Aufnahme braucht einen Grund.

### Der Compton-Effekt

Trifft ein Röntgenphoton ein (fast) freies Elektron, verliert es Energie und hat danach eine größere Wellenlänge:

$$\Delta\lambda = \lambda' - \lambda = \lambda_C \cdot (1 - \cos\varphi), \qquad \lambda_C = \frac{h}{m_e c} \approx 2{,}43\,\mathrm{pm}$$

Die Verschiebung hängt nur vom Streuwinkel $\varphi$ ab. Arthur Compton zeigte damit 1923, dass Photonen einen **Impuls** $p = h/\lambda$ tragen.

## Ausprobieren

- [Molybdän bei 40 kV](?mode=roehre&an=mo&U=40&hz=mid): Ändere erst nur die Heizung, dann nur die Spannung.
- [Wolfram bei 100 kV](?mode=roehre&an=w&U=100&hz=high): Wie viel Leistung wird Wärme?
- [Spektrum unter der Schwelle](?mode=spektrum&an=mo&U=18&ax=l): Erhöhe die Spannung. Ab wann erscheinen die Linien?
- [Zwei Spannungen](?mode=spektrum&an=mo&U=30&u2=45&hz=high): Was ändert sich, was bleibt gleich?
- [Über der Energie](?mode=spektrum&an=ag&U=50&ax=e): Wo liegt die größte Energie?
- [Unbekannte Probe](?mode=moseley&pr=1&pn=4&el=26): Bestimme das Element.
- [Bragg am LiF-Kristall](?mode=bragg&an=mo&U=35&cr=lif&th=10.1): Drücke „Spektrum aufnehmen“ und suche die Ordnungen.
- [Unterarm bei 40 keV](?mode=durchleuchten&en=40&dk=8&bo=2): Vergleiche mit [150 keV](?mode=durchleuchten&en=150&dk=8&bo=2).
- [Compton bei 90°](?mode=compton&l0=20&phi=90): Wann ist die Verschiebung am größten?

## Aufgaben

### Aufgabe 1: Grenzwellenlänge

Eine Röhre arbeitet mit $U = 30\,\mathrm{kV}$. Berechne $\lambda_\text{min}$. [Aufgabe laden](?mode=spektrum&an=mo&U=30&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\lambda_\text{min} = \dfrac{1239{,}84\,\mathrm{keV \cdot pm}}{30\,\mathrm{keV}} \approx 41{,}3\,\mathrm{pm}$.

</details>

### Aufgabe 2: Bragg-Winkel

Unter welchem Glanzwinkel erscheint die $K_\alpha$-Linie von Molybdän ($\lambda = 70{,}9\,\mathrm{pm}$) in erster Ordnung am LiF-Kristall ($d = 201{,}4\,\mathrm{pm}$)? [Aufgabe laden](?mode=bragg&an=mo&U=35&cr=lif&th=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\sin\theta = \dfrac{70{,}9}{2 \cdot 201{,}4} \approx 0{,}176$, also $\theta \approx 10{,}1^\circ$.

</details>

### Aufgabe 3: Moseley

Schätze die Energie der $K_\alpha$-Linie von Kupfer ($Z = 29$) und vergleiche mit dem Messwert $8{,}048\,\mathrm{keV}$. [Aufgabe laden](?mode=moseley&el=29&_hide=1)

<details><summary>Lösung anzeigen</summary>

$13{,}6\,\mathrm{eV} \cdot \tfrac34 \cdot 28^2 \approx 8{,}00\,\mathrm{keV}$. Das sind rund $0{,}6\,\%$ weniger als der Messwert.

</details>

### Aufgabe 4: Halbwertsdicke

Weichteile haben bei $60\,\mathrm{keV}$ etwa $\mu = 0{,}217\,\mathrm{cm^{-1}}$. Welcher Anteil kommt durch $8\,\mathrm{cm}$? [Aufgabe laden](?mode=durchleuchten&en=60&dk=8&bo=2&_hide=1)

<details><summary>Lösung anzeigen</summary>

$I/I_0 = e^{-0{,}217 \cdot 8} = e^{-1{,}74} \approx 0{,}176$, also rund $17{,}6\,\%$. Die Halbwertsdicke ist $\ln 2 / 0{,}217 \approx 3{,}19\,\mathrm{cm}$.

</details>

### Aufgabe 5: Compton

Ein Photon mit $20\,\mathrm{pm}$ wird um $90^\circ$ gestreut. Wie groß ist die neue Wellenlänge und welche Energie erhält das Elektron? [Aufgabe laden](?mode=compton&l0=20&phi=90&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\lambda' = 20 + 2{,}43 = 22{,}43\,\mathrm{pm}$. Die Photonenenergie sinkt von $61{,}99\,\mathrm{keV}$ auf $55{,}29\,\mathrm{keV}$; das Elektron erhält etwa $6{,}71\,\mathrm{keV}$.

</details>

### Aufgabe 6: Üben

Im Üben gibt es zwölf Aufgabenarten auf zwei Niveaus. [Aufgabe 1 starten](?mode=ueben&qn=1) und [Aufgabe 7 starten](?mode=ueben&qn=7).

## Für Lehrkräfte

### Sicherheit

Röntgenstrahlung ist ionisierend. Röntgengeräte dürfen nur von befugten Personen unter Einhaltung der gesetzlichen Vorschriften betrieben werden. Schulröntgengeräte sind bauartzugelassen; sie dürfen nur von Lehrkräften mit der erforderlichen Fachkunde eingesetzt werden, und die Vorgaben der Schule gelten. Diese Seite ist keine Anleitung zum Bau oder Betrieb einer Röntgenröhre.

### Typische Fehlvorstellungen

- **„Eine Röntgenröhre erzeugt vor allem Röntgenstrahlung.“** Ansicht Röntgenröhre: fast alles wird Wärme.
- **„Mehr Heizung macht die Strahlung härter.“** Ansicht Spektrum, Vergleich zweier Spannungen und Regler der Heizung: $\lambda_\text{min}$ hängt nur von $U$ ab.
- **„Kurze Wellenlänge heißt kleine Energie.“** Achse auf Energie umschalten.
- **„Ein Kristall spiegelt bei jedem Winkel.“** Ansicht Bragg, Summenwelle beobachten.
- **„Moseley ist exakt.“** Ansicht Moseley, Wolfram wählen.
- **„Mehr Energie gibt das bessere Bild.“** Ansicht Durchleuchten, Kontrast bei $40$ und $150\,\mathrm{keV}$ vergleichen.

### Modellgrenzen

Bremsspektrum nach Kramers ohne Filterung und Selbstabsorption; Linienhöhen und höhere Bragg-Ordnungen sind nur schematisch; die Schwächung gilt für einfarbige Strahlung, ein schmales Bündel und ohne Streuung; das Arm-Modell ist stark vereinfacht; beim Compton-Effekt ist das Elektron frei und in Ruhe. Die Messwerte (Linien, Kanten, Schwächungskoeffizienten, Gitterabstände) sind aus Tabellenwerken übernommen und als Entwurf zu verstehen; für genaue Rechnungen die Originaltabellen benutzen.

### Ideen für den Unterricht

- Vor dem Öffnen der Ansicht Röhre schätzen lassen, wie viel Prozent der Leistung Strahlung werden.
- $\lambda_\text{min}$ bei mehreren Spannungen ablesen, $U$ gegen $1/\lambda_\text{min}$ auftragen und $h$ bestimmen.
- Das Moseley-Diagramm mit Wurzelachse als Geradenprüfung verwenden.
- Nutzen und Risiko medizinischer Aufnahmen sachlich abwägen.
