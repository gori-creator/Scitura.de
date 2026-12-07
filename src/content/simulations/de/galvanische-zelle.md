---
description: Galvanische Zelle interaktiv – Daniell-Element und andere Halbzellen, Minuspol und Pluspol, Elektronen im Draht, Ionen in der Salzbrücke, Zellspannung, Betrieb bis zum Gleichgewicht und freie Enthalpie.
---

## Worum geht es?

Taucht man ein Zinkblech in Kupfersulfatlösung, überzieht es sich mit Kupfer: Zink gibt Elektronen ab, Kupfer-Ionen nehmen sie auf. Die Energie dieser Redoxreaktion geht dabei als Wärme verloren. In einer **galvanischen Zelle** laufen Oxidation und Reduktion **räumlich getrennt** ab. Die Elektronen müssen dann durch einen Draht fließen und können dort eine Lampe oder einen Motor antreiben.

Eine galvanische Zelle besteht aus

- zwei **Halbzellen**, je aus einem Elektrodenmaterial und einer Lösung (zum Beispiel Zinkblech in Zinksulfatlösung, Kupferblech in Kupfersulfatlösung),
- einem **Elektronenleiter** (Draht mit Messgerät oder Verbraucher) zwischen den Elektroden,
- einem **Ionenleiter** zwischen den Lösungen: Salzbrücke (U-Rohr mit Kaliumnitratlösung) oder poröse Wand (Diaphragma).

**Anode und Kathode** werden über den Vorgang festgelegt, nicht über die Seite:

- An der **Anode** wird oxidiert. Beim Daniell-Element: $\text{Zn(s)} \rightarrow \text{Zn}^{2+}\text{(aq)} + 2\,\text{e}^-$. Hier entstehen Elektronen, deshalb ist die Anode in der galvanischen Zelle der **Minuspol**.
- An der **Kathode** wird reduziert: $\text{Cu}^{2+}\text{(aq)} + 2\,\text{e}^- \rightarrow \text{Cu(s)}$. Hier werden Elektronen verbraucht, die Kathode ist der **Pluspol**.
- Gesamtreaktion: $\text{Zn(s)} + \text{Cu}^{2+}\text{(aq)} \rightarrow \text{Zn}^{2+}\text{(aq)} + \text{Cu(s)}$

Die Elektronen fließen im Draht von der Anode zur Kathode. In der Salzbrücke wandern **nur Ionen**: Nitrat-Ionen zur Anode, wo positive Zink-Ionen hinzukommen, und Kalium-Ionen zur Kathode, wo Kupfer-Ionen verschwinden. So bleibt jede Lösung elektrisch neutral, und der Stromkreis ist geschlossen.

Kurz schreibt man die Zelle als **Zelldiagramm** (Anode links, senkrechter Strich = Phasengrenze, Doppelstrich = Salzbrücke):

$$
\text{Zn} \mid \text{Zn}^{2+} \parallel \text{Cu}^{2+} \mid \text{Cu}
$$

**Warum entsteht eine Spannung?** An jeder Metalloberfläche stellt sich ein Gleichgewicht ein, zum Beispiel $\text{Zn} \rightleftharpoons \text{Zn}^{2+} + 2\,\text{e}^-$. Einige Ionen gehen in Lösung, die Elektronen bleiben im Metall: Es entsteht eine **elektrochemische Doppelschicht**. Unedle Metalle wie Zink geben leichter Ionen ab und laden sich stärker negativ auf als edle Metalle wie Kupfer. Messen lässt sich nur der **Unterschied** zweier Halbzellen, denn das Messgerät braucht zwei Anschlüsse. Als gemeinsamer Bezug dient die Standard-Wasserstoff-Halbzelle mit $E° = 0$.

**Zellspannung unter Standardbedingungen** (25 °C, 1 mol/L, 1 bar):

$$
\Delta E° = E°(\text{Kathode}) - E°(\text{Anode})
$$

Für das Daniell-Element: $\Delta E° = 0{,}34\,\text{V} - (-0{,}76\,\text{V}) = 1{,}10\,\text{V}$. Kathode ist immer die Halbzelle mit dem höheren Potenzial. Wird eine Teilgleichung mit einem Faktor multipliziert (Zn/Ag: $2\,\text{Ag}^+ + 2\,\text{e}^- \rightarrow 2\,\text{Ag}$), ändert sich ihr Potenzial **nicht**.

Die Standardpotenziale stammen aus Tabellen (hier: CRC Handbook, auf zwei Stellen gerundet). Verschiedene Schulbücher geben manchmal leicht andere Werte an, etwa $0{,}35\,\text{V}$ statt $0{,}34\,\text{V}$ für Kupfer. Unterschiede in der zweiten Nachkommastelle sind deshalb kein Rechenfehler.

### Vertieft: Konzentrationen, Betrieb und Energie

Weichen die Konzentrationen von 1 mol/L ab, gilt die **Nernst-Gleichung** für jede Halbzelle, bei 25 °C zum Beispiel

$$
E = E° + \frac{0{,}059\,\text{V}}{z} \cdot \lg c(\text{Me}^{z+}) .
$$

Liefert die Zelle Strom, nimmt $c(\text{Zn}^{2+})$ zu und $c(\text{Cu}^{2+})$ ab. Die Spannung sinkt deshalb, wegen des Logarithmus aber lange nur wenig. Erst wenn ein Reaktionspartner fast verbraucht ist, bricht sie ein. Am Ende ist $U = 0$: Die Zelle hat das **chemische Gleichgewicht** erreicht, auch wenn noch viel Zink übrig ist.

Wie viel Stoff umgesetzt wird, folgt aus der geflossenen Ladung (**Faraday**):

$$
n = \frac{Q}{z \cdot F}, \qquad Q = I \cdot t, \qquad F = 96\,485\,\tfrac{\text{C}}{\text{mol}} .
$$

Die Stromstärke hängt vom Verbraucher und vom **Innenwiderstand** $R_i$ der Zelle ab: $I = \frac{U}{R + R_i}$. Eine größere Elektrode senkt $R_i$ und erhöht die Stromstärke, die Leerlaufspannung bleibt gleich.

Die elektrische Arbeit je Formelumsatz ist die **freie Reaktionsenthalpie**

$$
\Delta_r G = -z \cdot F \cdot \Delta E, \qquad K = e^{\frac{z \cdot F \cdot \Delta E°}{R \cdot T}} .
$$

Daniell-Element: $\Delta_r G° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 1{,}10\,\text{V} \approx -212\,\tfrac{\text{kJ}}{\text{mol}}$ und $K \approx 1{,}5 \cdot 10^{37}$. Die Reaktion läuft praktisch vollständig ab. Anders als $\Delta E$ wächst $\Delta_r G$ mit $z$.

**Zur Darstellung:**

- **Aufbau:** Gläser, Salzbrücke, Messgerät oder Verbraucher; daneben Zelldiagramm, Teilgleichungen und Gesamtgleichung. Tippt man eine Elektrode an, wird ihre Teilgleichung oben eingeblendet. Mit „Erst vorhersagen“ bleiben die Pole verdeckt, bis man auf den vermuteten Minuspol getippt hat.
- **Teilchen:** Ausschnitt mit Metallgittern, Ionen, Elektronen im Draht und Ionen in der Salzbrücke. Die Zähler unten zeigen, welche Ladungsträger durch Draht und Salzbrücke gehen. Elektronen in der Lösung gibt es nie.
- **Doppelschicht:** zwei einzelne Halbzellen ohne Verbindung, als Modell (nicht maßstäblich).
- **Betrieb:** Entladung im Zeitraffer mit Diagrammen für Spannung, Stromstärke und Konzentrationen. Die Zeitachse ist echt, nur die Animation ist beschleunigt.
- **Energie:** Potenzialleiter mit $\Delta E$ und Rechenweg für $\Delta_r G$, $\Delta_r G°$, $K$ und $Q$.

**Modellgrenzen:** Gerechnet wird mit Konzentrationen statt Aktivitäten. Deshalb misst man im Versuch oft etwas andere Werte. Die Standardpotenziale gelten für 25 °C, die Temperatur geht nur über den Nernst-Faktor ein. Der Innenwiderstand ist ein fester Modellwert. Überspannungen und das Diffusionspotenzial der Salzbrücke fehlen.

## Ausprobieren

1. Wo ist der Minuspol? Erst tippen, dann auflösen. [Vorhersage](?ask=1)
2. Nimm die Salzbrücke heraus. Was zeigt das Messgerät, und was passiert mit den Teilchen? [Ohne Salzbrücke](?bridge=0&mode=teilchen&load=motor)
3. Vertausche die Halbzellen. Wandern Anode und Kathode mit? Schließe das Messgerät umgekehrt an. [Vertauscht](?l=cu&r=zn) · [Messgerät umgekehrt](?flip=1)
4. Ersetze Kupfer durch Silber. Warum steht in der Teilgleichung eine 2, das Potenzial bleibt aber 0,80 V? [Zink/Silber](?r=ag)
5. Beobachte die Teilchen: Welche Ionen wandern in der Salzbrücke wohin? [Teilchen](?mode=teilchen&load=motor)
6. Vergleiche eine kleine mit einer großen Elektrode. Was ändert sich, was bleibt gleich? [2 cm²](?mode=betrieb&load=motor&area=2) · [50 cm²](?mode=betrieb&load=motor&area=50)
7. Lass die Zelle bis zum Gleichgewicht laufen. Wann bricht die Spannung ein, und welcher Stoff ist dann verbraucht? [Betrieb](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000)
8. Wie hängen $\Delta E$, $\Delta_r G$ und $K$ zusammen? [Energie](?mode=energie&lvl=adv)

## Aufgaben

### Aufgabe 1: Minuspol und Elektronenfluss (Grundniveau)

Im Daniell-Element steht links die Zink-, rechts die Kupfer-Halbzelle. Welche Elektrode ist der Minuspol? In welche Richtung fließen die Elektronen im Draht? [Aufgabe laden](?ask=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zink ist unedler ($E° = -0{,}76\,\text{V}$) und wird oxidiert: $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. Die Zinkelektrode ist also Anode und Minuspol. Die Elektronen fließen im Draht von links (Zink) nach rechts (Kupfer). [In der Simulation zeigen](?mode=aufbau)

</details>

### Aufgabe 2: Zink-Silber-Zelle (Grundniveau)

Stelle für die Zelle aus Zink und Silber die Teilgleichungen und die Gesamtgleichung auf. Berechne die Zellspannung unter Standardbedingungen. [Aufgabe laden](?r=ag&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Oxidation (Anode): $\text{Zn} \rightarrow \text{Zn}^{2+} + 2\,\text{e}^-$. Reduktion (Kathode): $2\,\text{Ag}^+ + 2\,\text{e}^- \rightarrow 2\,\text{Ag}$. Gesamt: $\text{Zn} + 2\,\text{Ag}^+ \rightarrow \text{Zn}^{2+} + 2\,\text{Ag}$. $\Delta E° = 0{,}80\,\text{V} - (-0{,}76\,\text{V}) = 1{,}56\,\text{V}$. Der Faktor 2 ändert das Potenzial nicht. [In der Simulation zeigen](?r=ag)

</details>

### Aufgabe 3: Blei und Kupfer (Grundniveau)

Berechne die Zellspannung der Zelle Blei/Kupfer. Welches Metall ist die Anode? [Aufgabe laden](?l=pb&r=cu&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E°(\text{Pb}^{2+}/\text{Pb}) = -0{,}13\,\text{V}$ ist kleiner als $E°(\text{Cu}^{2+}/\text{Cu}) = +0{,}34\,\text{V}$, also ist Blei die Anode. $\Delta E° = 0{,}34\,\text{V} - (-0{,}13\,\text{V}) = 0{,}47\,\text{V}$. Mit $0{,}35\,\text{V}$ für Kupfer, wie in manchen Tabellen, ergibt sich $0{,}48\,\text{V}$. [In der Simulation zeigen](?l=pb&r=cu)

</details>

### Aufgabe 4: Zelldiagramm (Grundniveau)

Schreibe das Zelldiagramm der Zelle aus Nickel und Chlor. Gib die Zellspannung an. [Aufgabe laden](?lvl=adv&l=ni&r=cl2&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\text{Ni} \mid \text{Ni}^{2+} \parallel \text{Cl}^- \mid \text{Cl}_2 \mid \text{Pt}$. Das Chlor braucht eine Platinelektrode, die nur die Elektronen leitet. $\Delta E° = 1{,}36\,\text{V} - (-0{,}26\,\text{V}) = 1{,}62\,\text{V}$. Chlor ist giftig: Diese Halbzelle ist ein Rechenbeispiel, kein Schülerversuch. [In der Simulation zeigen](?lvl=adv&l=ni&r=cl2)

</details>

### Aufgabe 5: Ohne Salzbrücke (Grundniveau)

Erkläre, warum ohne Salzbrücke kein Strom fließt, obwohl beide Halbzellen und der Draht vorhanden sind. [Aufgabe laden](?bridge=0&mode=teilchen&load=motor&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Stromkreis ist offen: Ionen können nicht von einer Lösung in die andere gelangen. Würde Zink trotzdem oxidiert, bekäme die linke Lösung einen Überschuss an positiver Ladung und die rechte einen Mangel. Schon weniger als $10^{-16}$ mol Elektronen würden eine Gegenspannung in Höhe der Zellspannung aufbauen. Die Reaktion kommt also gar nicht erst in Gang. [In der Simulation zeigen](?bridge=0&mode=teilchen&load=motor)

</details>

### Aufgabe 6: Ionen in der Salzbrücke (Grundniveau)

Die Salzbrücke enthält Kaliumnitratlösung. Welche Ionen wandern beim Daniell-Element wohin, und warum? [Aufgabe laden](?mode=teilchen&load=motor&roles=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\text{NO}_3^-$ wandert zur Zink-Halbzelle (Anode), weil dort $\text{Zn}^{2+}$ entsteht. $\text{K}^+$ wandert zur Kupfer-Halbzelle (Kathode), weil dort $\text{Cu}^{2+}$ verschwindet. Beide Lösungen bleiben so neutral. [In der Simulation zeigen](?mode=teilchen&load=motor)

</details>

### Aufgabe 7: Freie Reaktionsenthalpie (erhöhtes Niveau)

Berechne $\Delta_r G°$ für das Daniell-Element. Was bedeutet das Vorzeichen? [Aufgabe laden](?mode=energie&lvl=adv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta_r G° = -z \cdot F \cdot \Delta E° = -2 \cdot 96\,485\,\tfrac{\text{C}}{\text{mol}} \cdot 1{,}10\,\text{V} = -212\,300\,\tfrac{\text{J}}{\text{mol}} \approx -212{,}3\,\tfrac{\text{kJ}}{\text{mol}}$ (1 C · 1 V = 1 J). Das negative Vorzeichen zeigt: Die Reaktion läuft freiwillig ab und kann Arbeit verrichten. [In der Simulation zeigen](?mode=energie&lvl=adv)

</details>

### Aufgabe 8: Andere Konzentrationen (erhöhtes Niveau)

Berechne die Spannung des Daniell-Elements für (a) $c(\text{Zn}^{2+}) = 0{,}1\,\tfrac{\text{mol}}{\text{L}}$, $c(\text{Cu}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$ und (b) $c(\text{Zn}^{2+}) = 1\,\tfrac{\text{mol}}{\text{L}}$, $c(\text{Cu}^{2+}) = 0{,}01\,\tfrac{\text{mol}}{\text{L}}$. [Aufgabe laden](?lvl=adv&cl=-1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$U = \Delta E° - \frac{0{,}059\,\text{V}}{2} \cdot \lg \frac{c(\text{Zn}^{2+})}{c(\text{Cu}^{2+})}$. (a) $U = 1{,}10\,\text{V} - 0{,}0296\,\text{V} \cdot (-1) \approx 1{,}13\,\text{V}$. (b) $U = 1{,}10\,\text{V} - 0{,}0296\,\text{V} \cdot 2 \approx 1{,}04\,\text{V}$. [Zeigen (a)](?lvl=adv&cl=-1) · [Zeigen (b)](?lvl=adv&cr=-2)

</details>

### Aufgabe 9: Massenänderung (erhöhtes Niveau)

Ein Daniell-Element liefert eine Stunde lang 1 A. Um wie viel nehmen die Zink- und die Kupferelektrode ab bzw. zu?

<details>
<summary>Lösung anzeigen</summary>

$Q = 1\,\text{A} \cdot 3600\,\text{s} = 3600\,\text{C}$, $n(\text{e}^-) = \frac{3600\,\text{C}}{96\,485\,\text{C/mol}} \approx 0{,}0373\,\text{mol}$, also $n = 0{,}0187\,\text{mol}$ Zink bzw. Kupfer. $\Delta m(\text{Zn}) = -0{,}0187\,\text{mol} \cdot 65{,}38\,\tfrac{\text{g}}{\text{mol}} \approx -1{,}22\,\text{g}$, $\Delta m(\text{Cu}) = +0{,}0187\,\text{mol} \cdot 63{,}55\,\tfrac{\text{g}}{\text{mol}} \approx +1{,}19\,\text{g}$. In der Simulation fließt weniger Strom; die Anzeige „Betrieb“ nennt die Ladung $Q$, mit der man genauso rechnen kann. [In der Simulation zeigen](?mode=betrieb&lvl=adv&load=resistor&R=1&speed=36000)

</details>

### Aufgabe 10: Spannung im Betrieb (erhöhtes Niveau)

Warum bleibt die Spannung beim Entladen lange fast gleich und bricht dann plötzlich ein? Ist die Zelle am Ende „leer“? [Aufgabe laden](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Spannung hängt nur logarithmisch vom Konzentrationsverhältnis ab. Erst wenn sich das Verhältnis um mehrere Zehnerpotenzen ändert, also wenn $\text{Cu}^{2+}$ fast verbraucht ist, sinkt sie stark. Am Ende ist $U = 0$: Die Zelle ist im Gleichgewicht ($Q = K$), es ist aber noch viel Zink da. [In der Simulation zeigen](?mode=betrieb&lvl=adv&load=resistor&R=10&speed=36000)

</details>

### Aufgabe 11: Gleichgewichtskonstante (erhöhtes Niveau)

Berechne $K$ für das Daniell-Element bei 25 °C und deute das Ergebnis. [Aufgabe laden](?mode=energie&lvl=adv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$K = e^{\frac{2 \cdot 96\,485 \cdot 1{,}10}{8{,}314 \cdot 298{,}15}} = e^{85{,}6} \approx 1{,}5 \cdot 10^{37}$. Im Gleichgewicht ist $c(\text{Zn}^{2+})$ also rund $10^{37}$-mal so groß wie $c(\text{Cu}^{2+})$: Die Reaktion läuft praktisch vollständig ab. [In der Simulation zeigen](?mode=energie&lvl=adv)

</details>

### Aufgabe 12: Größte Spannung (erhöhtes Niveau)

Welche Kombination aus den wählbaren Halbzellen liefert die größte Zellspannung? Begründe. [Aufgabe laden](?lvl=adv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die größte Spannung ergibt sich aus dem kleinsten und dem größten Standardpotenzial: Magnesium ($-2{,}37\,\text{V}$) als Anode und Chlor ($+1{,}36\,\text{V}$) als Kathode, $\Delta E° = 3{,}73\,\text{V}$. Mit Metallen allein ist es Magnesium/Silber mit $3{,}17\,\text{V}$. [In der Simulation zeigen](?lvl=adv&l=mg&r=cl2)

</details>

## Lehrplanbezug

Die galvanische Zelle steht in fast allen Ländern verbindlich im Lehrplan der Oberstufe. Ein qualitativer Einstieg mit dem Daniell-Element kommt teilweise schon in Klasse 9 oder 10. Je nach Lehrplan gehören dazu:

- Aufbau und Funktion: Halbzellen, Salzbrücke oder Diaphragma, Zelldiagramm
- Anode und Kathode, Minus- und Pluspol, Elektronen- und Ionenwanderung
- Modell der elektrochemischen Doppelschicht
- Zellspannung als Potenzialdifferenz, Berechnung aus Standardpotenzialen
- in mehreren Ländern als Pflichtversuch: ein galvanisches Element bauen und die Spannung messen

Konzentrationsabhängigkeit (Nernst), $\Delta_r G = -z \cdot F \cdot \Delta E$ und $K$ gehören meist zum erhöhten Anforderungsniveau.

## Ideen für den Unterricht

- **Realversuch zuerst oder parallel:** Das Daniell-Element lässt sich mit Zink- und Kupferblech, Zinksulfat- und Kupfersulfatlösung (je 1 mol/L) und einem mit Kaliumnitratlösung getränkten Filterpapierstreifen als Salzbrücke schnell aufbauen. Die gemessene Spannung (meist etwas unter oder um 1,1 V) mit der Simulation vergleichen und die Abweichung besprechen (Aktivitäten, Oberflächen, Messgerät).
- **Sicherheit:** Schutzbrille. Kupfersulfat ist gesundheitsschädlich und umweltgefährlich (GHS07, GHS09), Zinksulfat schädigt die Augen schwer, ist gesundheitsschädlich und umweltgefährlich (GHS05, GHS07, GHS09). Reste in den Schwermetallabfall. Halbzellen mit Chlor nur als Rechenbeispiel.
- **Vorhersage nutzen:** Mit „Erst vorhersagen“ und ausgeblendeten Beschriftungen tippen alle auf den vermuteten Minuspol, bevor aufgelöst wird.
- **Typische Fehlvorstellungen:**
  - „Die Elektronen fließen durch die Salzbrücke zurück.“ – Die Teilchenansicht und ihre Zähler zeigen: Elektronen nur im Draht, in Salzbrücke und Lösung nur Ionen.
  - „Die Anode ist immer der Pluspol.“ – In der galvanischen Zelle ist die Anode (Oxidation) der Minuspol. Beim Vertauschen der Halbzellen wandern die Rollen mit. Bei der Elektrolyse ist die Anode dagegen der Pluspol.
  - „Größere Elektroden oder mehr Lösung geben mehr Spannung.“ – Fläche und Volumen ändern Strom und Laufzeit, die Leerlaufspannung bleibt 1,10 V.
  - „Die Spannung sinkt gleichmäßig“ und „Die Zelle ist leer, wenn das Zink weg ist.“ – Die Ansicht „Betrieb“ zeigt den späten Einbruch und das Gleichgewicht mit Zinkrest.
  - „Man kann das Potenzial einer Halbzelle direkt messen.“ – Das Messgerät hat zwei Anschlüsse. Gemessen wird immer eine Differenz, Bezug ist die Standard-Wasserstoff-Halbzelle.
  - „Mit dem Faktor 2 verdoppelt sich das Potenzial.“ – $E°$ ist eine intensive Größe. Nur $\Delta_r G$ wächst mit $z$.
  - „Die Lösungen laden sich auf.“ – Ohne Salzbrücke stoppt die Reaktion schon nach winzigen Stoffmengen. Mit Salzbrücke bleiben die Lösungen neutral.
- **Weiterführend:** Viele Redoxpaare ordnen und Reaktionen vorhersagen in der Spannungsreihe. Konzentrationszellen und pH-Abhängigkeit bei der Nernst-Gleichung. Umkehrung mit äußerer Spannung bei der Elektrolyse.
