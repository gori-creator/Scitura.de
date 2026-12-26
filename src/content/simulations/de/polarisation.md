## Worum geht es?

Licht ist eine **elektromagnetische Welle**: Ein elektrisches Feld schwingt quer zur Laufrichtung. Die Ansichten zeigen, was daraus folgt: von der Filterkette über die Spiegelung auf dem See bis zum LCD und zum 3D-Kino. Eine weitere Ansicht erklärt die Brechung im Wellenmodell.

### Polarisation und Gesetz von Malus

Bei einer Glühlampe oder der Sonne schwingt das Feld in alle Querrichtungen durcheinander, das Licht ist **unpolarisiert**. Ein **Polarisationsfilter** lässt die Schwingung in einer Richtung durch, seiner **Durchlassrichtung**. Dahinter ist das Licht **linear polarisiert**. Ein ideales Filter lässt von unpolarisiertem Licht genau die Hälfte durch.

Ein zweites Filter, der **Analysator**, lässt nur den Anteil durch, der in seine Richtung zeigt. Ist er um den Winkel $\Delta\theta$ gedreht, gilt für die **Amplitude** des Feldes $E = E_1 \cdot |\cos \Delta\theta|$. Die **Intensität** ist zum Quadrat der Amplitude proportional. Daraus folgt das **Gesetz von Malus**:

$$I = I_1 \cdot \cos^2 \Delta\theta$$

Bei $45°$ bleibt die halbe Intensität, aber nicht die halbe Amplitude: $\cos 45° \approx 0{,}707$.

Bei $\Delta\theta = 90°$ (**gekreuzte Filter**) wird es dunkel. Stellt man ein drittes Filter schräg **dazwischen**, wird es wieder hell, obwohl ein Filter mehr im Weg steht. Das mittlere Filter dreht die Schwingungsrichtung schrittweise:

$$I = \tfrac12 I_0 \cdot \cos^2 \theta \cdot \cos^2 (90° - \theta) = \tfrac18 I_0 \cdot \sin^2 2\theta$$

Am meisten kommt bei $\theta = 45°$ durch, nämlich $\tfrac18 I_0 = 12{,}5\,\%$. Eine klare Glasplatte dazwischen ändert nichts, denn sie dreht die Richtung nicht.

### Ideale und reale Filter

Ideale Filter lassen in Durchlassrichtung alles und quer dazu nichts durch. Echte Folien schlucken auch in Durchlassrichtung etwas und sperren quer dazu nicht vollständig. Die Ansicht rechnet zum Vergleich mit den Beispielwerten $k_1 = 0{,}8$ (in Durchlassrichtung) und $k_2 = 0{,}002$ (quer dazu), also Anteilen der Intensität. Damit lässt eine Folie von unpolarisiertem Licht rund 40 % durch, zwei gekreuzte Folien rund 0,16 %. Das sind **Richtwerte zur Veranschaulichung**, keine Herstellerangaben.

### Nur Querwellen lassen sich polarisieren

Bei einer **Querwelle** (Seilwelle, Licht, Radiowellen) schwingt etwas quer zur Laufrichtung. Ein Spalt oder Filter lässt nur den Teil der Schwingung durch, der in seiner Richtung liegt. Bei einer **Längswelle** wie Schall schwingt die Luft in Laufrichtung. Jeder Spalt lässt sie gleich durch, sie lässt sich nicht polarisieren. Dass Licht sich polarisieren lässt, zeigt also: Licht ist eine Querwelle. Mehr zum Unterschied zeigt die Simulation [Transversal- und Longitudinalwellen](../../schwingungen-und-wellen/transversal-longitudinalwellen/). Radiowellen werden je nach Antenne senkrecht oder waagerecht abgestrahlt, mehr dazu im [elektromagnetischen Spektrum](../../schwingungen-und-wellen/elektromagnetisches-spektrum/).

### Polarisation durch Spiegelung

Die **Einfallsebene** enthält den einfallenden Strahl und das Lot. Man unterscheidet **s**-Licht (Feld senkrecht zur Einfallsebene, bei waagerechtem Wasser also waagerecht) und **p**-Licht (Feld in der Einfallsebene). Gespiegeltes Licht ist teilweise polarisiert, weil $R_s$ und $R_p$ verschieden groß sind (Fresnel-Formeln). Beim **Brewster-Winkel** $\tan \theta_B = n$ wird nur noch s-Licht gespiegelt, für Wasser bei etwa $53{,}1°$, für Glas bei etwa $56{,}3°$.

**Polarisationsbrillen** haben eine senkrechte Durchlassrichtung und sperren damit die Spiegelung auf Wasser oder nasser Straße stärker als das übrige Licht. Eine graue Brille ist dagegen nur dunkler: Sie schwächt Blendung und übriges Licht gleich, man sieht nicht besser in den See. Die Tabelle der Ansicht vergleicht beide Brillen. Als Modellannahme gilt das Licht vom Grund des Sees als unpolarisiert.

### LCD-Bildschirme

Jeder Bildpunkt liegt zwischen zwei gekreuzten Filtern. Dazwischen dreht ein **Flüssigkristall** die Schwingungsrichtung um 90°, das Licht passt durch das zweite Filter, der Punkt ist hell. Legt man Spannung an, richten sich die Moleküle aus und drehen nicht mehr: Der Punkt wird dunkel. Die Simulation lässt die Drehung vereinfacht linear mit der Spannung abnehmen. Echte Anzeigen reagieren erst ab einer **Schwellenspannung** und nicht linear.

### Blauer Himmel und Polfilter

Das Blau des Himmels ist Sonnenlicht, das an den Molekülen der Luft zur Seite gestreut wird. Licht, das quer zur Richtung des Sonnenlichts gestreut wird, ist weitgehend polarisiert, am stärksten 90° neben der Sonne. Ideal wäre der Polarisationsgrad $P = \sin^2\theta / (1 + \cos^2\theta)$. Die Simulation begrenzt ihn auf etwa 75 % (Richtwert: Dunst und Mehrfachstreuung verhindern vollständige Polarisation). Ein Polfilter vor der Kamera kann den polarisierten Anteil sperren: Der Himmel wird dunkelblau, die Wolken bleiben hell. Bienen nutzen das Polarisationsmuster des Himmels zur Orientierung.

### 3D-Kino

Im 3D-Kino mit linearer Polarisation laufen zwei Bilder gleichzeitig, senkrecht zueinander polarisiert. Jedes Brillenglas lässt nur sein Bild durch. Neigt man den Kopf um den Winkel $\varphi$, sieht jedes Auge den Anteil $\sin^2\varphi$ des falschen Bildes, bei $30°$ also ein Viertel. Zirkular polarisierte Systeme stören sich (ideal betrachtet) nicht am Kopfneigen.

### Brechung im Wellenmodell

Nach dem **Huygens-Prinzip** ist jeder Punkt einer Wellenfront Ausgangspunkt einer kleinen **Elementarwelle**. Die neue Wellenfront ist die gemeinsame Tangente aller Elementarwellen. Trifft eine Welle schräg auf eine Grenzfläche, erreicht sie deren Punkte nacheinander. Im langsameren zweiten Stoff bleiben die Kreise kleiner, die Front knickt ab:

$$\frac{\sin \alpha}{\sin \beta} = \frac{c_1}{c_2} = n$$

Die Frequenz bleibt gleich, deshalb ist die Wellenlänge im langsameren Stoff kürzer: $\lambda_2 = \lambda_1 / n$. Läuft die Welle in einen **schnelleren** Stoff ($n < 1$), gibt es ab dem **Grenzwinkel** mit $\sin \alpha_G = n$ keine gebrochene Welle mehr (**Totalreflexion**). Strahlengänge und Glasfasern behandelt die Simulation [Brechung und Totalreflexion](../brechung-totalreflexion/), die Überlagerung von Elementarwellen die [Interferenz](../../schwingungen-und-wellen/interferenz-kreiswellen/).

## Häufige Fehlvorstellungen

- **„Zwei gekreuzte Filter bleiben dunkel, egal was dazwischen steht.“** Ein drittes Filter unter 45° lässt wieder 12,5 % durch.
- **„Ein Polfilter ist wie eine Sonnenbrille, die nur abdunkelt.“** Es wählt eine Schwingungsrichtung aus und schwächt deshalb Spiegelungen gezielt.
- **„Bei 45° kommt die Hälfte der Amplitude durch.“** Es ist die halbe Intensität, die Amplitude sinkt nur auf 70,7 %.
- **„Schall lässt sich auch polarisieren.“** Schall in Luft ist eine Längswelle, ein Spalt ändert nichts.

## Ausprobieren

- [Zwei Filter](?mode=pol&th1=0&th2=60&mitte=0): Drehe den Analysator. Wann ist es am hellsten, wann dunkel?
- [Gekreuzte Filter](?mode=pol&th1=0&th2=90&mitte=0): Kein Licht. Schalte jetzt das dritte Filter ein.
- [Drei Filter](?mode=pol&th1=0&th2=90&mitte=1&th3=45): Bei welchem Winkel des mittleren Filters kommt am meisten Licht durch? Das Diagramm hilft.
- [45° Analysator](?mode=pol&th1=0&th2=45&mitte=0): Vergleiche Amplitude und Intensität.
- [Reale Folien](?mode=pol&th1=0&th2=90&mitte=0&real=1): Wie viel bleibt bei gekreuzten Folien übrig?
- [Seilwelle](?mode=welle&wt=quer&wpol=0&wf=30) und [Schall](?mode=welle&wt=laengs&wf=0): Drehe den Spalt. Bei welcher Welle ändert sich etwas?
- [Polfilterbrille](?mode=spiegel&ra=53&stoff=wasser&brille=1&gl=pol) und [graue Brille](?mode=spiegel&ra=53&stoff=wasser&brille=1&gl=grau): Welche Brille nimmt nur die Blendung weg?
- [LCD ohne Spannung](?mode=lcd&u=0&ziffer=4): Erhöhe die Spannung langsam. Wann wird die Ziffer sichtbar?
- [Himmel 90° neben der Sonne](?mode=himmel&hs=90&hon=1&hf=90) und [nahe der Sonne](?mode=himmel&hs=20&hon=1&hf=90): Wo wirkt das Polfilter am stärksten?
- [3D-Kino](?mode=kino&kt=0&kb=1) und [Kopf schief](?mode=kino&kt=30&kb=1): Wie viel vom falschen Bild sieht jedes Auge?
- [Luft → Glas](?mode=huygens&alpha=40&n=1.5): Vergleiche die Abstände der Wellenfronten oben und unten.
- [Glas → Luft](?mode=huygens&alpha=50&n=0.65): Verkleinere den Einfallswinkel, bis wieder eine gebrochene Welle entsteht.
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf zwei Niveaus mit Punktestand.

## Aufgaben

**1. Malus.** Der Analysator ist um 60° gegen den Polarisator gedreht. Welcher Anteil des ursprünglichen, unpolarisierten Lichts kommt am Schirm an? [Aufgabe laden](?mode=pol&th1=0&th2=60&mitte=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Erstes Filter: $\tfrac12 I_0$. Zweites: $\cos^2 60° = \tfrac14$. Zusammen $I = \tfrac18 I_0 = 12{,}5\,\%$.

</details>

**2. Das dritte Filter.** Zwischen gekreuzte Filter (0° und 90°) wird ein drittes Filter mit 45° gestellt. Wie viel Licht kommt jetzt an? [Aufgabe laden](?mode=pol&th1=0&th2=90&mitte=1&th3=45&_hide=1)

<details><summary>Lösung anzeigen</summary>

$I = \tfrac12 I_0 \cdot \cos^2 45° \cdot \cos^2 45° = \tfrac18 I_0 = 12{,}5\,\%$. Vorher war es 0.

</details>

**3. Brechungswinkel.** Licht fällt unter 40° aus Luft auf Glas ($n = 1{,}5$). Berechne den Brechungswinkel und die Wellenlänge im Glas, wenn sie in Luft 600 nm beträgt. [Aufgabe laden](?mode=huygens&alpha=40&n=1.5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\sin \beta = \dfrac{\sin 40°}{1{,}5} \approx 0{,}429$, also $\beta \approx 25{,}4°$. $\lambda_2 = \dfrac{600\,\text{nm}}{1{,}5} = 400\,\text{nm}$.

</details>

**4. Grenzwinkel.** Licht läuft von Glas in Luft, $n = c_\text{Glas}/c_\text{Luft} \approx 0{,}65$. Ab welchem Einfallswinkel tritt Totalreflexion auf? [Aufgabe laden](?mode=huygens&alpha=50&n=0.65&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\sin \alpha_G = 0{,}65$, also $\alpha_G \approx 40{,}5°$.

</details>

**5. Sonnenbrille.** Unter welchem Einfallswinkel ist das am Wasser ($n = 1{,}33$) gespiegelte Licht vollständig polarisiert? [Aufgabe laden](?mode=spiegel&ra=30&stoff=wasser&brille=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\theta_B = \arctan 1{,}33 \approx 53{,}1^\circ$. Dort sperrt eine ideale Polarisationsbrille die Spiegelung vollständig.

</details>

## Ideen für den Unterricht

- **Handy und Sonnenbrille:** Durch eine Polarisationsbrille auf einen Handy- oder Laptopbildschirm schauen und den Kopf drehen. Je nach Gerät wird der Bildschirm dunkel, weil er polarisiertes Licht aussendet.
- **Querwelle mit Seil:** Ein Seil durch zwei Latten eines Zauns führen und quer schwingen lassen. Die Seilwelle zeigt Polarisation ganz direkt.
- **Spannungsoptik:** Durchsichtigen Kunststoff (etwa ein Lineal) zwischen gekreuzte Filter halten. Farbige Streifen zeigen Spannungen im Material.
- **Voraussagen lassen:** Vor dem Einschalten des dritten Filters abstimmen, ob es heller oder dunkler wird.
- **Häufiger Fehler:** „Das Filter färbt das Licht dunkler.“ Es wählt eine Schwingungsrichtung aus, deshalb macht ein drittes Filter gekreuzte Filter wieder hell.
