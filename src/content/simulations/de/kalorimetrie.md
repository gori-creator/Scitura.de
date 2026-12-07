---
description: Kalorimetrie interaktiv – Neutralisation und Lösungsvorgänge im Kalorimeter messen, Wärme und molare Reaktionsenthalpie berechnen, Kalorimeterkonstante bestimmen, ΔT extrapolieren, Brennstoffe unter der Dose und im Bombenkalorimeter vergleichen.
---

## Worum geht es?

Gießt man Salzsäure und Natronlauge zusammen, wird die Lösung warm. Löst man Ammoniumnitrat in Wasser, wird sie kalt – so funktioniert eine Kältekompresse. Wie viel Energie bei einer Reaktion frei wird oder gebraucht wird, misst man mit einem **Kalorimeter**: einem gut isolierten Gefäß mit Thermometer und Rührer. Gemessen wird eine Temperaturänderung; berechnet wird daraus die **Reaktionsenthalpie**.

### System und Umgebung

Die reagierenden Stoffe sind das **System**, das Wasser im Kalorimeter ist die **Umgebung**. Bei einem **exothermen** Vorgang gibt das System Wärme an die Umgebung ab: Das Wasser wird warm, die Enthalpie des Systems sinkt, also ist $\Delta_r H < 0$. Bei einem **endothermen** Vorgang nimmt das System Wärme aus dem Wasser auf: Das Wasser kühlt ab, $\Delta_r H > 0$.

Das Vorzeichen bezieht sich immer auf das System. „Es wird warm“ heißt deshalb $\Delta_r H$ **negativ**.

### Die Wärme im Kalorimeter

Die vom Wasser aufgenommene Wärme hängt von seiner Masse, der spezifischen Wärmekapazität und der Temperaturänderung ab:

$$
Q = m \cdot c \cdot \Delta T, \qquad c(\text{Wasser}) = 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}}
$$

Verdünnte Lösungen rechnet man wie Wasser (Dichte 1 g/mL, gleiche Wärmekapazität). Auch das Gefäß, das Thermometer und der Rührer werden mit erwärmt. Diesen Anteil fasst die **Kalorimeterkonstante** $C_K$ (in J/K) zusammen:

$$
Q = (m \cdot c + C_K) \cdot \Delta T
$$

### Von der Wärme zur molaren Reaktionsenthalpie

Die Wärme gehört zu einer bestimmten Stoffmenge. Um Werte vergleichen zu können, bezieht man sie auf ein Mol Formelumsatz – die Stoffmenge des **begrenzenden** Stoffs:

$$
\Delta_r H = -\frac{Q}{n}
$$

Das Minuszeichen kommt vom Blickwinkel: Was das Wasser aufnimmt ($Q > 0$), hat das System abgegeben.

**Beispiel:** 50 mL Salzsäure und 50 mL Natronlauge (je 1 mol/L) werden im Styroporbecher gemischt; die Temperatur steigt um 6,7 K.

- $n = c \cdot V = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0{,}050\,\text{L} = 0{,}050\,\text{mol}$
- $Q = 100\,\text{g} \cdot 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 6{,}7\,\text{K} = 2{,}80\,\text{kJ}$
- $\Delta_r H = -2{,}80\,\text{kJ} / 0{,}050\,\text{mol} = -56{,}0\,\tfrac{\text{kJ}}{\text{mol}}$

Der Tabellenwert für $\text{H}^+(\text{aq}) + \text{OH}^-(\text{aq}) \rightarrow \text{H}_2\text{O}(\text{l})$ ist $-55{,}8\,\tfrac{\text{kJ}}{\text{mol}}$. Er gilt für jede starke Säure mit jeder starken Base, weil immer dieselbe Reaktion abläuft.

### Temperaturänderung ist nicht Reaktionsenthalpie

$\Delta T$ hängt davon ab, wie viel Stoff in wie viel Wasser reagiert. Nimmt man doppelt so viel von beiden Lösungen (gleiche Konzentration), verdoppeln sich $n$ und $m$: $\Delta T$ bleibt fast gleich, $Q$ verdoppelt sich, $\Delta_r H$ bleibt gleich. Löst man dagegen dieselbe Stoffmenge in doppelt so viel Wasser, halbiert sich $\Delta T$ ungefähr. Die Reaktionsenthalpie ist eine Stoffeigenschaft, die Temperaturänderung eine Eigenschaft des Versuchs.

### Lösungsenthalpien

Auch das Lösen eines Salzes hat eine Enthalpie. Das Ionengitter wird aufgebrochen (kostet Energie), die Ionen werden von Wassermolekülen umhüllt (setzt Energie frei). Welcher Anteil überwiegt, entscheidet über das Vorzeichen:

| Salz | $\Delta_r H$ in kJ/mol | Anwendung |
| --- | --- | --- |
| NaOH | −44,3 | – |
| CaCl₂ | −81,8 | Wärmekissen, selbstheizende Dosen |
| NH₄NO₃ | +25,7 | Kältekompresse |
| KNO₃ | +34,8 | – |
| NH₄Cl | +14,7 | – |

Die Tabellenwerte gelten für sehr verdünnte Lösungen; bei höheren Konzentrationen misst man etwas andere Werte.

### Die Kalorimeterkonstante bestimmen

Man gießt warmes Wasser ($m_1$, $\vartheta_1$) in kaltes Wasser ($m_2$, $\vartheta_2$), das schon im Kalorimeter steht, und misst die Mischtemperatur $\vartheta_M$. Die Wärme, die das warme Wasser abgibt, nehmen kaltes Wasser und Kalorimeter auf:

$$
m_1 c (\vartheta_1 - \vartheta_M) = (m_2 c + C_K)(\vartheta_M - \vartheta_2)
\quad\Rightarrow\quad
C_K = \frac{m_1 c (\vartheta_1 - \vartheta_M)}{\vartheta_M - \vartheta_2} - m_2 c
$$

Ohne Kalorimeter läge die Mischtemperatur von 100 g bei 50 °C und 100 g bei 20 °C genau bei 35 °C. Gemessen werden etwa 34,6 °C; daraus folgt $C_K \approx 23\,\text{J/K}$. Der Styroporbecher verhält sich also wie zusätzliche 5,5 g Wasser.

### Vertieft: Wärmeverlust und Extrapolation

Kein Kalorimeter ist vollkommen isoliert. Ist das Wasser wärmer als der Raum, kühlt es ab – schon während die Reaktion noch läuft. Die höchste abgelesene Temperatur ist deshalb zu niedrig. Man misst daher eine **Vorperiode** (einige Minuten vor der Zugabe) und eine **Nachperiode** (nach dem Ende der Reaktion), legt durch beide Ausgleichsgeraden und rechnet die Nachperiode auf den **Zeitpunkt der Zugabe** zurück. Der Abstand der beiden Geraden dort ist das extrapolierte $\Delta T$ – so, als wäre die Reaktion sofort und ohne Verlust abgelaufen.

Je schlechter die Isolierung und je langsamer die Reaktion, desto größer der Unterschied: Im Becherglas ohne Deckel kann er über 10 % betragen, im Dewar-Gefäß ist er kaum zu sehen.

### Vertieft: Verbrennungsenthalpie und Brennwert

Brennstoffe gibt man meist als **Brennwert** in kJ/g an. Im einfachen Schulversuch brennt ein Spiritusbrenner unter einer Getränkedose mit Wasser. Man wiegt den Brenner vorher und nachher und misst die Temperatur des Wassers. Dabei erwärmt die Flamme aber auch die Luft, die Dose und das Stativ: Nur etwa 30 bis 50 % der Wärme kommen im Wasser an (**Wirkungsgrad**, Richtwert).

$$
\eta = \frac{Q_\text{Wasser}}{|\Delta_c H^\circ| \cdot n}
$$

Genaue Werte liefert das **Bombenkalorimeter**: Die Probe verbrennt in reinem Sauerstoff in einem verschlossenen Stahlgefäß, das in einem Wasserbad steht. Fast die ganze Wärme geht an Bombe und Wasser; deren Wärmekapazität $C$ ist vorher bestimmt. So misst man auch die Brennwerte von Lebensmitteln.

## Bedienung

- **Ansicht:** Versuch, Auswertung, Kalorimeterkonstante, Verbrennung und Energie. Auswertung (Nachperiode), begrenzender Stoff, Bombenkalorimeter und Windschutz gehören zum vertieften Niveau.
- **Versuch:** Vorgang, Mengen und Gefäß wählen, dann **Abspielen**. Die Stoppuhr läuft im Zeitraffer; nach 2 min Vorperiode wird zugegossen bzw. das Salz zugegeben. Thermometer und Diagramm zeigen die Temperatur, die Lupe die Teilchen (schneller bei Erwärmung, langsamer bei Abkühlung – übertrieben dargestellt). Nach der Messung trägt **Messwert eintragen** das Ergebnis in die Tabelle ein; bei mehreren Messungen derselben Reaktion erscheint der Mittelwert.
- **Erst vorhersagen:** Vor dem Versuch antippen, ob es wärmer oder kälter wird.
- **Rühren** aus: Die Wärme wird langsamer frei, der Wärmeverlust wird größer. **Ablesestreuung** an: Die Ablesungen streuen um einige Hundertstel Kelvin.
- **Kalorimeterkonstante einrechnen** aus: Die Rechnung lässt $C_K$ weg – die gemessene Enthalpie wird dann im Betrag zu klein.
- **Auswertung:** dieselbe Messung mit Ausgleichsgeraden; im vertieften Niveau lässt sich der Beginn der Nachperiode verschieben.
- **Kalorimeterkonstante:** Massen und Temperaturen des warmen und kalten Wassers wählen, **Abspielen** gießt zusammen. Die Wärmebilanz zeigt, wie viel das Kalorimeter aufnimmt.
- **Verbrennung:** Brennstoff, verbrannte Masse und Wassermenge wählen; die Waage zeigt die Masse des Brenners. Im vertieften Niveau gibt es Windschutz und das Bombenkalorimeter.
- **Energie:** Balken antippen, um einen Vorgang im Energiediagramm zu sehen; Balken je mol oder je Gramm.
- **Zahlenwerte** blendet Ergebnisse aus, damit man erst selbst rechnet.

## Modellgrenzen

- Lösungen werden wie Wasser gerechnet (1 g/mL, 4,18 J/(g·K)); die Masse eines gelösten Feststoffs zählt mit, die eines Metalls nicht.
- Kalorimeterkonstanten und Abkühlkonstanten der Gefäße sind **Modellannahmen** (geschätzte Größenordnungen), keine Messwerte bestimmter Geräte. Der Wärmeverlust folgt dem Newtonschen Abkühlungsgesetz; Verdunstung und Rührwärme fehlen.
- Die Reaktion setzt ihre Wärme im Modell mit einer festen Zeitkonstante frei (Neutralisation wenige Sekunden, Lösen etwa eine halbe Minute, Zink in Kupfersulfatlösung etwa eine Minute); ohne Rühren 2,5-mal langsamer.
- Tabellenwerte gelten für Standardbedingungen und unendliche Verdünnung.
- Der Wirkungsgrad unter der Dose (42 %, mit Windschutz 60 %) ist ein **Richtwert**. Die Wärmekapazität der Dose ist vernachlässigt.
- Im Bombenkalorimeter misst man bei konstantem Volumen die innere Energie. Für Glucose und Kohlenstoff ist sie gleich der Enthalpie, weil sich die Gasstoffmenge nicht ändert; bei anderen Stoffen ist der Unterschied klein.

## Aufgaben

### Aufgabe 1: Exotherm oder endotherm?

Natriumhydroxid und Ammoniumnitrat werden jeweils in Wasser gelöst. Sage voraus, was das Thermometer zeigt, und gib das Vorzeichen von $\Delta_r H$ an. Begründe mit System und Umgebung. [Aufgabe laden](?mode=versuch&rx=nh4no3&ms=8&mw=100&ves=foam&ask=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Natriumhydroxid: Die Lösung wird warm. Das System (NaOH und Wasser als Lösungsmittel für die Ionen) gibt Wärme an die Umgebung ab, seine Enthalpie sinkt: $\Delta_r H < 0$ (exotherm, −44,3 kJ/mol). Ammoniumnitrat: Die Lösung wird kalt. Das System nimmt Wärme aus der Umgebung auf: $\Delta_r H > 0$ (endotherm, +25,7 kJ/mol). [In der Simulation zeigen](?mode=energie&ex=nh4no3)

</details>

### Aufgabe 2: Wärme aus einer Temperaturänderung

100 g Wasser erwärmen sich um 6,7 K. Wie viel Wärme hat das Wasser aufgenommen? [Aufgabe laden](?mode=versuch&rx=neut&V=50&c=1&ves=foam&ck=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = m \cdot c \cdot \Delta T = 100\,\text{g} \cdot 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 6{,}7\,\text{K} = 2801\,\text{J} \approx 2{,}80\,\text{kJ}$. [In der Simulation zeigen](?mode=versuch&rx=neut&V=50&c=1&ves=foam&ck=0)

</details>

### Aufgabe 3: Neutralisationsenthalpie

50 mL Salzsäure und 50 mL Natronlauge (je 1 mol/L, beide 20,0 °C) werden gemischt. Die Temperatur steigt um 6,7 K. Berechne $\Delta_r H$ ohne Kalorimeterkonstante und vergleiche mit dem Tabellenwert. Führe den Versuch danach in der Simulation durch. [Aufgabe laden](?mode=versuch&rx=neut&V=50&c=1&ves=foam&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0{,}050\,\text{L} = 0{,}050\,\text{mol}$, $Q = 2{,}80\,\text{kJ}$ (Aufgabe 2), $\Delta_r H = -2{,}80\,\text{kJ} / 0{,}050\,\text{mol} = -56{,}0\,\tfrac{\text{kJ}}{\text{mol}}$. Tabellenwert $-55{,}8\,\tfrac{\text{kJ}}{\text{mol}}$, Abweichung unter 1 %. In der Simulation steigt die Temperatur im Styroporbecher nur um 6,3 K, weil auch der Becher Wärme aufnimmt; mit $C_K = 23\,\text{J/K}$ ergibt sich wieder etwa −55,6 kJ/mol. [In der Simulation zeigen](?mode=versuch&rx=neut&V=50&c=1&ves=foam)

</details>

### Aufgabe 4: Doppelte Menge

Statt je 50 mL werden je 100 mL derselben Lösungen gemischt. Was ändert sich an $\Delta T$, $Q$, $n$ und $\Delta_r H$? Sage voraus und miss dann beide Versuche (Messwert eintragen). [Aufgabe laden](?mode=versuch&rx=neut&V=100&c=1&ves=foam&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n$ und die Masse der Lösung verdoppeln sich, also verdoppelt sich auch $Q$. $\Delta T = Q/(m \cdot c)$ bleibt gleich, $\Delta_r H = -Q/n$ ebenfalls. In der Simulation ist $\Delta T$ mit 200 g sogar etwas größer (6,5 K statt 6,3 K), weil der Becher im Verhältnis zur Lösung weniger Wärme aufnimmt. Die Reaktionsenthalpie stimmt in beiden Messungen überein. [In der Simulation zeigen](?mode=versuch&rx=neut&V=100&c=1&ves=foam)

</details>

### Aufgabe 5: Lösungsenthalpie von Natriumhydroxid

2,00 g Natriumhydroxid werden in 100 g Wasser gelöst; die Temperatur steigt um 5,2 K. Berechne die molare Lösungsenthalpie. Rechne mit der Masse der Lösung. [Aufgabe laden](?mode=versuch&rx=naoh&ms=2&mw=100&ves=foam&ck=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n = 2{,}00\,\text{g} / 40{,}00\,\tfrac{\text{g}}{\text{mol}} = 0{,}0500\,\text{mol}$. $Q = 102\,\text{g} \cdot 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 5{,}2\,\text{K} = 2{,}22\,\text{kJ}$. $\Delta_r H = -2{,}22\,\text{kJ} / 0{,}0500\,\text{mol} = -44{,}3\,\tfrac{\text{kJ}}{\text{mol}}$, genau der Tabellenwert. Die Simulation misst im Styroporbecher nur 4,8 K: Der Becher nimmt Wärme auf, und das Lösen dauert, sodass schon etwas Wärme verloren geht. [In der Simulation zeigen](?mode=versuch&rx=naoh&ms=2&mw=100&ves=foam)

</details>

### Aufgabe 6: Kalorimeterkonstante

In einem Styroporbecher stehen 100 g Wasser bei 20 °C. Man gießt 100 g Wasser von 50 °C dazu und misst 34,6 °C. Berechne die Kalorimeterkonstante. [Aufgabe laden](?mode=konstante&ves=foam&m1=100&T1=50&m2=100&T2=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Abgegeben: $100\,\text{g} \cdot 4{,}18 \cdot (50 - 34{,}6)\,\text{J} = 6437\,\text{J}$. Vom kalten Wasser aufgenommen: $100\,\text{g} \cdot 4{,}18 \cdot (34{,}6 - 20)\,\text{J} = 6103\,\text{J}$. Den Rest, 334 J, hat der Becher aufgenommen: $C_K = 334\,\text{J} / 14{,}6\,\text{K} = 22{,}9\,\text{J/K}$. [In der Simulation zeigen](?mode=konstante&ves=foam&m1=100&T1=50&m2=100&T2=20)

</details>

### Aufgabe 7: Abgelesen oder extrapoliert? (erhöhtes Niveau)

4,00 g Natriumhydroxid werden in einem Becherglas ohne Deckel in 100 g Wasser gelöst. Werte die Temperatur-Zeit-Kurve aus: Bestimme $\Delta T$ einmal abgelesen ($\vartheta_\text{max} - \vartheta_0$) und einmal extrapoliert. Welcher Wert ist besser, und warum? [Aufgabe laden](?mode=auswertung&lvl=adv&rx=naoh&ms=4&mw=100&ves=beaker&stir=1&post=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Abgelesen etwa 8,4 K, extrapoliert etwa 9,1 K. Mit $C_K = 50\,\text{J/K}$ ergibt das −40,7 bzw. −43,9 kJ/mol (Tabelle −44,3). Während sich das Salz löst, gibt das warme Wasser schon Wärme an die Luft ab; die Kurve erreicht deshalb nie den Wert, der ohne Verlust erreicht würde. Die Gerade durch die Nachperiode, zurückgerechnet auf den Zeitpunkt der Zugabe, rechnet diesen Verlust heraus. [In der Simulation zeigen](?mode=auswertung&lvl=adv&rx=naoh&ms=4&mw=100&ves=beaker&stir=1&post=4)

</details>

### Aufgabe 8: Mit Kalorimeterkonstante (erhöhtes Niveau)

Die Neutralisation aus Aufgabe 3 wird im Styroporbecher ($C_K = 23\,\text{J/K}$) durchgeführt; gemessen werden 6,3 K. Berechne $\Delta_r H$ mit und ohne $C_K$. Wie groß ist der Fehler, wenn man den Becher vergisst? [Aufgabe laden](?mode=versuch&lvl=adv&rx=neut&V=50&c=1&ves=foam&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Mit $C_K$: $Q = (100 \cdot 4{,}18 + 23)\,\tfrac{\text{J}}{\text{K}} \cdot 6{,}3\,\text{K} = 2{,}78\,\text{kJ}$, $\Delta_r H = -55{,}6\,\tfrac{\text{kJ}}{\text{mol}}$. Ohne $C_K$: $Q = 2{,}63\,\text{kJ}$, $\Delta_r H = -52{,}7\,\tfrac{\text{kJ}}{\text{mol}}$ – im Betrag gut 5 % zu klein. Der Fehler ist umso größer, je kleiner die Wassermenge im Verhältnis zum Gefäß ist. [In der Simulation zeigen](?mode=versuch&lvl=adv&rx=neut&V=50&c=1&ves=foam&ck=0)

</details>

### Aufgabe 9: Kältekompresse (erhöhtes Niveau)

In einer Kältekompresse lösen sich 8,00 g Ammoniumnitrat in 100 g Wasser von 20 °C. Berechne die Temperatur nach dem Lösen (ohne Wärmeaustausch, ohne Kalorimeter). Warum läuft der Vorgang von selbst ab, obwohl er Wärme braucht? [Aufgabe laden](?mode=versuch&lvl=adv&rx=nh4no3&ms=8&mw=100&ves=dewar&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n = 8{,}00\,\text{g} / 80{,}04\,\tfrac{\text{g}}{\text{mol}} = 0{,}0999\,\text{mol}$, aufgenommene Wärme $Q = 0{,}0999\,\text{mol} \cdot 25{,}7\,\tfrac{\text{kJ}}{\text{mol}} = 2{,}57\,\text{kJ}$. Sie kommt aus 108 g Lösung: $\Delta T = -2570\,\text{J} / (108\,\text{g} \cdot 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}}) = -5{,}7\,\text{K}$, also etwa 14,3 °C. Der Vorgang läuft trotzdem freiwillig, weil die Unordnung (Entropie) beim Auflösen des Gitters stark zunimmt; das Vorzeichen von $\Delta_r H$ allein entscheidet nicht. [In der Simulation zeigen](?mode=versuch&lvl=adv&rx=nh4no3&ms=8&mw=100&ves=dewar)

</details>

### Aufgabe 10: Ethanol unter der Dose (erhöhtes Niveau)

Unter einer Dose mit 200 g Wasser verbrennt 1,00 g Ethanol; das Wasser erwärmt sich um 15,0 K. Berechne die gemessene Verbrennungsenthalpie und den Wirkungsgrad ($\Delta_c H^\circ = -1367\,\tfrac{\text{kJ}}{\text{mol}}$). Nenne Gründe für die Abweichung. [Aufgabe laden](?mode=verbrennung&lvl=adv&fu=ethanol&mb=1&mwc=200&setup=can&shield=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = 200\,\text{g} \cdot 4{,}18\,\tfrac{\text{J}}{\text{g} \cdot \text{K}} \cdot 15{,}0\,\text{K} = 12{,}5\,\text{kJ}$. $n = 1{,}00\,\text{g} / 46{,}07\,\tfrac{\text{g}}{\text{mol}} = 0{,}0217\,\text{mol}$. Gemessen: $\Delta_c H = -12{,}5\,\text{kJ} / 0{,}0217\,\text{mol} \approx -578\,\tfrac{\text{kJ}}{\text{mol}}$. Wirkungsgrad $578 / 1367 \approx 42\,\%$. Die Flamme erwärmt auch Luft, Dose und Stativ; heiße Abgase steigen an der Dose vorbei; die Verbrennung ist teilweise unvollständig (Ruß). Ein Windschutz verbessert das Ergebnis. [In der Simulation zeigen](?mode=verbrennung&lvl=adv&fu=ethanol&mb=1&mwc=200&setup=can&shield=1)

</details>

### Aufgabe 11: Glucose im Bombenkalorimeter (erhöhtes Niveau)

0,500 g Glucose verbrennen in einem Bombenkalorimeter mit $C = 10{,}0\,\text{kJ/K}$. Die Temperatur steigt um 0,778 K. Berechne den Brennwert in kJ/g und $\Delta_c H$. Vergleiche mit der Angabe „17 kJ je Gramm Kohlenhydrat“ auf Lebensmitteln. [Aufgabe laden](?mode=verbrennung&lvl=adv&fu=glucose&mb=0.5&setup=bomb&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = 10{,}0\,\tfrac{\text{kJ}}{\text{K}} \cdot 0{,}778\,\text{K} = 7{,}78\,\text{kJ}$, Brennwert $7{,}78\,\text{kJ} / 0{,}500\,\text{g} = 15{,}6\,\tfrac{\text{kJ}}{\text{g}}$. $n = 0{,}500\,\text{g} / 180{,}16\,\tfrac{\text{g}}{\text{mol}} = 2{,}78\,\text{mmol}$, $\Delta_c H = -2800\,\tfrac{\text{kJ}}{\text{mol}}$ (Tabelle −2802,5). Der Lebensmittelwert von 17 kJ/g ist ein gerundeter Mittelwert für alle verwertbaren Kohlenhydrate; Stärke liefert je Gramm etwas mehr als Glucose, weil beim Verknüpfen der Glucose-Bausteine Wasser abgespalten wird. [In der Simulation zeigen](?mode=verbrennung&lvl=adv&fu=glucose&mb=0.5&setup=bomb)

</details>

### Aufgabe 12: Zink in Kupfersulfatlösung (erhöhtes Niveau)

In ein Dewar-Gefäß mit 100 mL Kupfersulfatlösung ($c = 0{,}50\,\text{mol/L}$) gibt man 5 g Zinkpulver. Welcher Stoff begrenzt? Die Temperatur steigt um 23,8 K; $C_K = 35\,\text{J/K}$. Berechne $\Delta_r H$ je mol Zink und erkläre, warum man Zink im Überschuss nimmt. [Aufgabe laden](?mode=versuch&lvl=adv&rx=zncu&Vs=100&c=0.5&mm=5&ves=dewar&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{Cu}^{2+}) = 0{,}050\,\text{mol}$, $n(\text{Zn}) = 5\,\text{g} / 65{,}38\,\tfrac{\text{g}}{\text{mol}} = 0{,}076\,\text{mol}$: Die Kupfer-Ionen begrenzen, es reagieren 0,050 mol Zink. $Q = (100 \cdot 4{,}18 + 35)\,\tfrac{\text{J}}{\text{K}} \cdot 23{,}8\,\text{K} = 10{,}8\,\text{kJ}$, $\Delta_r H = -10{,}8\,\text{kJ} / 0{,}050\,\text{mol} = -216\,\tfrac{\text{kJ}}{\text{mol}}$ (Tabelle −218,7). Mit Zink im Überschuss reagieren sicher alle Kupfer-Ionen; ihre Stoffmenge ist aus Konzentration und Volumen genau bekannt, während Zinkpulver an der Oberfläche oxidiert sein kann. Die Lösung entfärbt sich, braunes Kupfer setzt sich ab. [In der Simulation zeigen](?mode=versuch&lvl=adv&rx=zncu&Vs=100&c=0.5&mm=5&ves=dewar)

</details>

## Lehrplanbezug

Kalorimetrie und Reaktionsenthalpie gehören fast überall zur Energetik in der Oberstufe; ein kalorimetrischer Versuch ist häufig als Schülerversuch vorgesehen. Je nach Lehrplan gehören dazu:

- exotherme und endotherme Reaktionen, System und Umgebung, Vorzeichen von $\Delta_r H$
- Bestimmung einer Reaktionsenthalpie im Kalorimeter: $Q = (m \cdot c + C_K) \cdot \Delta T$, $\Delta_r H = -Q/n$
- Neutralisations-, Lösungs- und Verbrennungsenthalpien, Brennwerte
- auf erhöhtem Niveau: Kalorimeterkonstante, Fehlerbetrachtung, Extrapolation, Bombenkalorimeter; Ausblick auf den Satz von Hess und die Entropie

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Die Neutralisation im Styroporbecher mit Deckel ist ein schneller Schülerversuch (Digitalthermometer, 50 mL + 50 mL). Die Simulation hilft bei der Auswertung und zeigt, was ein Becherglas ohne Deckel ändert.
- **Sicherheit:** Schutzbrille. Natronlauge und festes Natriumhydroxid sind ätzend, Salzsäure ab 1 mol/L reizend; Ammoniumnitrat ist brandfördernd, Kupfersulfat gesundheitsschädlich und umweltgefährlich. Brennbare Flüssigkeiten nur in kleinen Mengen, Brenner nie nachfüllen, solange er brennt; Methanol ist giftig und im Schulversuch zu meiden. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Vorhersage nutzen:** Vor jedem Versuch mit „Erst vorhersagen“ abstimmen lassen; danach das Vorzeichen von $\Delta_r H$ begründen.
- **Gruppenpuzzle Gefäße:** Gruppen messen denselben Vorgang im Becherglas, im Styroporbecher und im Dewar-Gefäß und vergleichen $\Delta T$ und Abweichung.
- **Typische Fehlvorstellungen:**
  - „Exotherm heißt $\Delta H$ positiv, weil es warm wird.“ – Das Vorzeichen gilt für das System, das Wärme abgibt.
  - „Die Temperaturänderung ist die Reaktionsenthalpie.“ – $\Delta T$ hängt von den Mengen ab, $\Delta_r H$ nicht.
  - „Mehr Stoff gibt mehr Temperaturerhöhung, egal in wie viel Wasser.“ – Die Wassermenge zählt mit.
  - „Das Gefäß nimmt keine Wärme auf.“ – Ohne $C_K$ wird $\Delta_r H$ zu klein.
  - „Die höchste gemessene Temperatur ist die richtige.“ – Wärmeverlust; Extrapolation.
  - „Endotherme Vorgänge laufen nicht von selbst ab.“ – Kältekompresse.
  - „Unter der Dose misst man die Verbrennungsenthalpie.“ – Nur einen Teil davon (Wirkungsgrad).
- **Weiterführend:** Satz von Hess (Reaktionsenthalpien berechnen statt messen), Entropie und freie Enthalpie, Energiegehalt von Lebensmitteln und Brennstoffen.
