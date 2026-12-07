---
description: Brennstoffzelle interaktiv – PEM-, alkalische, Festoxid- und Direkt-Methanol-Zelle im Schnitt mit Teilchen, Kennlinie mit Verlusten, Energiebilanz mit ΔH, ΔG und T·ΔS, Carnot-Vergleich, Stapel im Auto und Kreislauf aus Elektrolyse und Brennstoffzelle.
---

## Worum geht es?

Wasserstoff und Sauerstoff reagieren heftig miteinander: Ein Gemisch der beiden Gase heißt **Knallgas**. In einer **Brennstoffzelle** reagieren dieselben Stoffe zu Wasser, aber ohne Flamme und ohne Knall. Die Zelle trennt die Reaktion in zwei Hälften und schickt die Elektronen dazwischen durch einen Draht. So entsteht direkt elektrischer Strom.

Eine Brennstoffzelle mit Polymermembran (**PEM-Zelle**, wie im Auto oder im Schulversuch) besteht aus

- zwei **Gaskanälen**: links strömt Wasserstoff zu, rechts Luft,
- zwei **Gasdiffusionslagen** aus porösem Kohlenstoffpapier, die das Gas verteilen und Elektronen leiten,
- zwei dünnen **Katalysatorschichten** mit feinen Platinkörnern,
- einer **Membran** in der Mitte, die nur H⁺-Ionen durchlässt, kein Gas und keine Elektronen,
- dem **äußeren Stromkreis** mit einem Verbraucher, zum Beispiel einem Motor.

An den Katalysatoren laufen die beiden Halbreaktionen ab:

- **Minuspol (Anode, Oxidation):** $\text{H}_2 \rightarrow 2\,\text{H}^+ + 2\,\text{e}^-$. Wasserstoff gibt Elektronen ab; die Oxidationszahl von H steigt von 0 auf +I.
- **Pluspol (Kathode, Reduktion):** $\text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^- \rightarrow 2\,\text{H}_2\text{O}$. Sauerstoff nimmt Elektronen auf; die Oxidationszahl von O sinkt von 0 auf −II.
- **Gesamtreaktion:** $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$

Die Elektronen fließen außen durch den Draht vom Minuspol zum Pluspol und treiben dabei den Motor an. Innen schließen die H⁺-Ionen den Stromkreis: Sie wandern durch die Membran zum Pluspol. Wasserstoff und Sauerstoff treffen nie direkt aufeinander. Deshalb spricht man manchmal von „kalter Verbrennung“, obwohl nichts brennt.

**Eine Brennstoffzelle ist kein Akku.** Sie speichert selbst keine Stoffe. Sie liefert nur Strom, solange Wasserstoff und Sauerstoff nachströmen. Dreht man das Gas ab, hört der Strom nach wenigen Augenblicken auf.

### Andere Zelltypen

Die Gesamtreaktion ist bei den Wasserstoff-Zellen immer dieselbe. Je nach Elektrolyt wandert aber ein anderes Ion, und Wasser entsteht an einer anderen Stelle:

| Zelltyp | Elektrolyt | wanderndes Ion | Temperatur | Wasser entsteht |
| --- | --- | --- | --- | --- |
| PEM-Zelle | Polymermembran (sauer) | H⁺ zum Pluspol | 60–90 °C | am Pluspol |
| alkalische Zelle (AFC) | Kalilauge | OH⁻ zum Minuspol | 60–90 °C | am Minuspol |
| Festoxid-Zelle (SOFC) | Keramik | O²⁻ zum Minuspol | 600–1000 °C | am Minuspol (als Dampf) |
| Direkt-Methanol-Zelle (DMFC) | Polymermembran | H⁺ zum Pluspol | 60–90 °C | am Pluspol; am Minuspol entsteht CO₂ |

In der alkalischen Zelle lauten die Halbgleichungen $\text{H}_2 + 2\,\text{OH}^- \rightarrow 2\,\text{H}_2\text{O} + 2\,\text{e}^-$ und $\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-$.

### Spannung und Wirkungsgrad

Die größte Spannung, die eine Zelle liefern kann, folgt aus der freien Reaktionsenthalpie $\Delta G$:

$$
E = \frac{-\Delta G}{z \cdot F} = \frac{237{,}1\,\text{kJ/mol}}{2 \cdot 96\,485\,\text{C/mol}} \approx 1{,}23\,\text{V}
$$

Die Standardspannung beträgt also 1,23 V. Würde die gesamte Reaktionsenthalpie $\Delta H$ zu Strom, wären es 1,48 V (**thermoneutrale Spannung**). Der Unterschied $T \cdot \Delta S$ wird auch im Idealfall als Wärme frei. Deshalb ist der größte Wirkungsgrad $\Delta G / \Delta H = 237{,}1 / 285{,}8 \approx 83\,\%$ (bezogen auf flüssiges Wasser, den **Brennwert**). Höchstens 83 % der Reaktionsenthalpie werden also zu Strom. Rechnet man mit gasförmigem Wasser (**Heizwert**, 241,8 kJ/mol), sind es 94,5 %.

Unter Last ist die Spannung kleiner: Ein Teil geht verloren, damit die Reaktion schnell genug läuft (**Aktivierung**), am Widerstand der Membran (**ohmscher Verlust**) und wenn nicht genug Gas nachkommt (**Konzentrationsverlust**). Eine PEM-Zelle arbeitet meist bei etwa 0,7 V. Ihr Wirkungsgrad ist dann ungefähr $0{,}7\,\text{V} / 1{,}48\,\text{V} \approx 47\,\%$; der Rest wird Wärme.

### Faraday: Wie viel Wasserstoff?

Je Mol Wasserstoff fließen 2 Mol Elektronen. Ein Strom von 1 A verbraucht in einer Zelle

$$
n = \frac{I \cdot t}{z \cdot F} = \frac{1\,\text{A} \cdot 3600\,\text{s}}{2 \cdot 96\,485\,\text{C/mol}} = 18{,}7\,\text{mmol} = 37{,}6\,\text{mg Wasserstoff je Stunde}.
$$

Merkwert: 37,6 mg Wasserstoff je Ampere und Stunde in jeder Zelle. Viele Zellen hintereinander (ein **Stapel**) addieren ihre Spannungen; durch jede Zelle fließt derselbe Strom, jede verbraucht ihren Anteil. Bei 25 °C nimmt ein Mol Gas 24,47 L ein. Die Schul-Brennstoffzelle braucht bei 0,3 A in 10 Minuten also 22,8 mL Wasserstoff und 11,4 mL Sauerstoff.

## Ausprobieren

1. [PEM mit Motor](?mode=aufbau&fc=pem&load=motor&gas=1) – Abspielen: Wo zerfällt das H₂-Molekül, und welchen Weg nehmen H⁺ und Elektronen?
2. [Gas zu](?mode=aufbau&fc=pem&gas=0&load=lamp) – Wie schnell geht die Lampe aus? Was sagt das über den Unterschied zu einem Akku?
3. [Alkalische Zelle](?mode=aufbau&fc=afc&roles=1) – In welche Richtung wandert OH⁻? Wo entsteht hier das Wasser?
4. [Oxidationszahlen](?mode=aufbau&fc=pem&ox=1) – Welches Element wird oxidiert, welches reduziert?
5. [Kennlinie](?mode=kennlinie&fc=pem&T=80&j=0.85) – Ziehe den Arbeitspunkt: Wann ist die Spannung 0,7 V? Wie groß ist dann der Wirkungsgrad?
6. [Verluste](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15) – Welcher Verlust ist bei kleinem Strom am größten, welcher wächst mit dem Strom am stärksten?
7. [Luft oder Sauerstoff](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=0.85&air=0&p=2) – Schalte zwischen Luft und reinem Sauerstoff um. Was ändert sich?
8. [Energie](?mode=energie&fc=pem&T=25&basis=hhv&j=0.3) – Welcher Teil von ΔH wird auch im Idealfall zu Wärme?
9. [Carnot](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv) – Bei welcher Temperatur wäre eine Wärmekraftmaschine theoretisch genauso gut?
10. [Stapel im Auto](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6) – Abspielen: Wie lange reicht der Tank? Wie viel Wasser entsteht pro Stunde?
11. [Speichern](?mode=kreislauf&ph=store&sun=1) – Abspielen: In welchem Verhältnis füllen sich die Speicher für H₂ und O₂?
12. [Nutzen](?mode=kreislauf&ph=use&lvl=adv) – Wie viel der hineingesteckten Energie kommt wieder heraus?

## Bedienung

- **Ansicht:** Aufbau (Schnitt mit Teilchen), Kennlinie (Spannung und Leistung gegen die Stromdichte), Energie (Energiebilanz je Mol), Stapel (viele Zellen, Anwendung, Tank), Kreislauf (Schulversuch mit Solarmodul, Elektrolyseur, Gasspeichern und Brennstoffzelle).
- **Niveau „Vertieft“:** Zustände in den Gleichungen, Aufteilung der Verluste, Leistungsmaximum, Gasdruck und Luft, Wirkungsgrad gegen die Temperatur mit Carnot-Kurve.
- **Zelltyp:** PEM, alkalisch, Festoxid oder Direkt-Methanol. Beim Wechsel springt die Temperatur auf den üblichen Wert des Typs.
- **Aufbau:** „Abspielen“ startet die Teilchen; ein Bauteil antippen zeigt Namen und Aufgabe. Mit „Gaszufuhr offen“ dreht man den Brennstoff ab und wieder auf.
- **Kennlinie:** Den Punkt auf der Kurve ziehen oder die Stromdichte einstellen. „Kennlinie merken“ hält die Kurve fest, zum Vergleich mit anderer Temperatur, anderem Druck oder anderem Zelltyp.
- **Stapel:** Eine Anwendung wählen setzt Zellenzahl, Fläche, Strom und Tank auf typische Werte (**Richtwerte**); danach lässt sich alles einzeln ändern. „Abspielen“ leert den Tank im Zeitraffer.
- **Kreislauf:** Speichern oder Nutzen wählen oder auf Solarmodul bzw. Ventilator tippen; die Sonne regelt den Strom des Elektrolyseurs.
- **Anzeige:** Anode und Kathode beschriften, Oxidationszahlen, Zahlenwerte. Für Aufgaben lassen sich Werte verdecken.

## Modellgrenzen

- Die Kennlinie ist ein einfaches Verlustmodell (Aktivierung, Ohm, Konzentration, Gasübertritt durch die Membran) mit **Richtwerten** typischer Zellen. Sie zeigt den Verlauf, aber nicht die Messwerte eines bestimmten Geräts.
- ΔH und ΔS werden als unabhängig von der Temperatur behandelt (**Modellannahme**). Über 100 °C rechnet die Simulation mit gasförmigem Wasser.
- Gase werden als ideal gerechnet (24,47 L/mol bei 25 °C und 1,013 bar). Jedes Elektron wird genutzt (Faraday-Wirkungsgrad 100 %).
- Die Wirkungsgrade von Elektrolyseur, Brennstoffzelle und Akku in der großen Kette (70 %, 50 %, 90 %) sind gerundete **Richtwerte**. Verdichten, Verflüssigen und Transport des Wasserstoffs kosten zusätzlich Energie und fehlen.
- Die Teilchen im Schnitt sind stark vergrößert. Die Zahlenverhältnisse stimmen, Abstände und Geschwindigkeiten nicht. Wasser liegt in der PEM-Zelle als Flüssigkeit und Dampf vor; gezeichnet sind Moleküle.
- Die Werte der Anwendungen (Zellenzahl, Fläche, Tank) sind **Richtwerte**, keine Angaben eines bestimmten Herstellers.

## Aufgaben

### Aufgabe 1: Reaktionen der PEM-Zelle (Grundniveau)

Stelle die Halbgleichungen an Minuspol und Pluspol und die Gesamtgleichung auf. Wo findet die Oxidation statt, wo die Reduktion? [Aufgabe laden](?mode=aufbau&fc=pem&roles=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol (Anode, Oxidation): $\text{H}_2 \rightarrow 2\,\text{H}^+ + 2\,\text{e}^-$. Pluspol (Kathode, Reduktion): $\text{O}_2 + 4\,\text{H}^+ + 4\,\text{e}^- \rightarrow 2\,\text{H}_2\text{O}$. Die erste Gleichung wird verdoppelt, damit gleich viele Elektronen abgegeben und aufgenommen werden: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. [In der Simulation zeigen](?mode=aufbau&fc=pem&roles=1&ox=1)

</details>

### Aufgabe 2: Keine Verbrennung (Grundniveau)

Die Gesamtreaktion ist dieselbe wie bei der Knallgasreaktion. Begründe am Aufbau, warum es in der Brennstoffzelle trotzdem keine Flamme gibt. [Aufgabe laden](?mode=aufbau&fc=pem&gas=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Membran trennt Wasserstoff und Sauerstoff; die beiden Gase kommen nie zusammen. Wasserstoff gibt seine Elektronen an der Anode ab, Sauerstoff nimmt sie an der Kathode auf. Die Elektronen gehen außen über den Draht, die H⁺-Ionen innen durch die Membran. Die Energie wird so zum großen Teil als elektrische Energie frei und nicht als Wärme und Licht einer Flamme. [In der Simulation zeigen](?mode=aufbau&fc=pem&gas=1&roles=1)

</details>

### Aufgabe 3: Elektrolyse als Umkehrung (Grundniveau)

Vergleiche die Gesamtgleichungen von Elektrolyse und Brennstoffzelle. Warum füllt sich beim Speichern der Wasserstoff-Speicher doppelt so schnell wie der Sauerstoff-Speicher? [Aufgabe laden](?mode=kreislauf&ph=store&sun=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Elektrolyse: $2\,\text{H}_2\text{O} \rightarrow 2\,\text{H}_2 + \text{O}_2$; Brennstoffzelle: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. Die Reaktionen sind genau umgekehrt. Für 1 Molekül H₂ braucht man 2 Elektronen, für 1 Molekül O₂ aber 4. Bei gleicher Ladung entstehen daher doppelt so viele Mol Wasserstoff wie Sauerstoff, und gleich viele Mol Gas nehmen das gleiche Volumen ein: Das Verhältnis ist 2 : 1. [In der Simulation zeigen](?mode=kreislauf&ph=store&sun=1)

</details>

### Aufgabe 4: Gasverbrauch der Schulzelle (Grundniveau)

Die Schul-Brennstoffzelle treibt einen Ventilator mit 0,3 A an. Wie viel Wasserstoff verbraucht sie in 10 Minuten? Rechne mit 24,47 L/mol bei 25 °C. [Aufgabe laden](?mode=kreislauf&ph=use&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$Q = I \cdot t = 0{,}3\,\text{A} \cdot 600\,\text{s} = 180\,\text{C}$. $n(\text{H}_2) = Q / (2 \cdot F) = 180 / 192\,970\,\text{mol} = 0{,}933\,\text{mmol}$. $V = n \cdot V_m = 0{,}933\,\text{mmol} \cdot 24{,}47\,\text{L/mol} \approx 22{,}8\,\text{mL}$. Ein Speicher mit 30 mL reicht also gut 13 Minuten. [In der Simulation zeigen](?mode=kreislauf&ph=use&num=1)

</details>

### Aufgabe 5: Stapel für 230 V (Grundniveau)

Eine Zelle liefert unter Last etwa 0,7 V. Wie viele Zellen braucht man in Reihe für 230 V? Welche Leistung gibt der Stapel bei 100 A ab? [Aufgabe laden](?mode=stapel&app=car&n=330&A=300&I=100&tank=5.6&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$230\,\text{V} / 0{,}7\,\text{V} = 328{,}6$, also 329 Zellen. $P = U \cdot I = 230\,\text{V} \cdot 100\,\text{A} = 23\,\text{kW}$. Im Stapel des Autos (330 Zellen) ist die Zellspannung bei 100 A etwas höher als 0,7 V; die Simulation zeigt rund 276 V und 28 kW. [In der Simulation zeigen](?mode=stapel&app=car&n=330&A=300&I=100&tank=5.6)

</details>

### Aufgabe 6: Wasserstoff als Speicher (Grundniveau)

Überschüssiger Solarstrom wird mit einem Elektrolyseur (Wirkungsgrad 70 %) in Wasserstoff umgewandelt und später in einer Brennstoffzelle (50 %) wieder verstromt. Wie viel Prozent kommen zurück? Vergleiche mit einem Akku (etwa 90 %). Ist Wasserstoff eine Energiequelle? [Aufgabe laden](?mode=kreislauf&ph=use&lvl=adv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$0{,}70 \cdot 0{,}50 = 0{,}35$, also etwa 35 %. Ein Akku gibt rund 90 % zurück. Wasserstoff ist keine Energiequelle, sondern ein Energieträger: Er muss erst mit Energie hergestellt werden. Sein Vorteil ist, dass er sich in großen Mengen und lange speichern lässt, zum Beispiel vom Sommer in den Winter. Im Schulversuch kommt etwa die Hälfte zurück (0,91 V / 1,8 V). [In der Simulation zeigen](?mode=kreislauf&ph=use&lvl=adv)

</details>

### Aufgabe 7: Spannung aus ΔG (erhöhtes Niveau)

Berechne aus $\Delta_R G° = -237{,}1\,\text{kJ/mol}$ und $\Delta_R H° = -285{,}8\,\text{kJ/mol}$ (je Mol H₂, Wasser flüssig) die Standardspannung, die thermoneutrale Spannung und den größten Wirkungsgrad. Woher kommt der Rest? [Aufgabe laden](?mode=energie&lvl=adv&fc=pem&T=25&basis=hhv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$E° = 237\,100 / (2 \cdot 96\,485)\,\text{V} = 1{,}23\,\text{V}$; $U_{th} = 285\,800 / (2 \cdot 96\,485)\,\text{V} = 1{,}48\,\text{V}$; $\eta_{max} = 237{,}1 / 285{,}8 = 83\,\%$. Der Rest $T \cdot \Delta S = 48{,}7\,\text{kJ/mol}$ wird auch im Idealfall als Wärme frei, weil die Entropie beim Übergang von 1,5 Mol Gas zu 1 Mol Flüssigkeit sinkt. [In der Simulation zeigen](?mode=energie&lvl=adv&fc=pem&T=25&basis=hhv)

</details>

### Aufgabe 8: Alkalische Zelle (erhöhtes Niveau)

Stelle die Halbgleichungen der alkalischen Zelle auf. Welches Ion wandert in welche Richtung? Warum ist die Gesamtreaktion dieselbe wie bei der PEM-Zelle? [Aufgabe laden](?mode=aufbau&lvl=adv&fc=afc&roles=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Minuspol: $\text{H}_2 + 2\,\text{OH}^- \rightarrow 2\,\text{H}_2\text{O} + 2\,\text{e}^-$; Pluspol: $\text{O}_2 + 2\,\text{H}_2\text{O} + 4\,\text{e}^- \rightarrow 4\,\text{OH}^-$. OH⁻ entsteht am Pluspol und wandert durch die Kalilauge zum Minuspol. Addiert man die doppelte Anodengleichung und die Kathodengleichung, heben sich 4 OH⁻ und 2 H₂O heraus: $2\,\text{H}_2 + \text{O}_2 \rightarrow 2\,\text{H}_2\text{O}$. Die Ionen sind nur Überträger; sie werden nicht verbraucht. [In der Simulation zeigen](?mode=aufbau&lvl=adv&fc=afc&roles=1&ox=1)

</details>

### Aufgabe 9: Verluste am Arbeitspunkt (erhöhtes Niveau)

Die PEM-Zelle arbeitet bei 80 °C mit 1,15 A/cm². Lies die Verluste ab. Berechne den Wirkungsgrad (Brennwert) und die Wärme je Quadratzentimeter. [Aufgabe laden](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15&air=1&p=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Von $E \approx 1{,}17\,\text{V}$ (Luft, 80 °C) gehen etwa 0,31 V für die Aktivierung, 0,17 V als ohmscher Verlust und 0,09 V als Konzentrationsverlust ab: $U \approx 0{,}60\,\text{V}$. $\eta = 0{,}60\,\text{V} / 1{,}48\,\text{V} \approx 41\,\%$. Wärme: $(1{,}48\,\text{V} - 0{,}60\,\text{V}) \cdot 1{,}15\,\text{A/cm}^2 \approx 1{,}0\,\text{W/cm}^2$, also mehr als die elektrische Leistung von 0,69 W/cm². Der Punkt liegt kurz vor dem Leistungsmaximum. [In der Simulation zeigen](?mode=kennlinie&lvl=adv&fc=pem&T=80&j=1.15&air=1&p=1)

</details>

### Aufgabe 10: Brennstoffzelle und Carnot (erhöhtes Niveau)

Eine Festoxid-Zelle arbeitet bei 800 °C (Wasser gasförmig, $\Delta H = -241{,}8\,\text{kJ/mol}$, $\Delta S = -44{,}5\,\text{J/(mol·K)}$). Berechne ihren größten Wirkungsgrad und vergleiche mit dem Carnot-Wirkungsgrad einer Wärmekraftmaschine zwischen 800 °C und 25 °C. [Aufgabe laden](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta G = -241{,}8 + 1073{,}15 \cdot 0{,}0445 = -194{,}0\,\text{kJ/mol}$; $\eta_{max} = 194{,}0 / 241{,}8 = 80{,}3\,\%$, $E = 1{,}006\,\text{V}$. Carnot: $1 - 298{,}15 / 1073{,}15 = 72{,}2\,\%$. Die Brennstoffzelle ist keine Wärmekraftmaschine; für sie gilt die Carnot-Grenze nicht. Mit steigender Temperatur sinkt ihr Höchstwert, der Carnot-Wert steigt. Gleich groß werden beide bei etwa 1000 °C. Reale Wärmekraftmaschinen erreichen nur einen Teil des Carnot-Werts. [In der Simulation zeigen](?mode=energie&lvl=adv&fc=sofc&T=800&basis=lhv)

</details>

### Aufgabe 11: Reichweite eines Autos (erhöhtes Niveau)

Ein Stapel mit 330 Zellen liefert 300 A. Wie viel Wasserstoff verbraucht er pro Stunde? Wie lange reichen 5,6 kg? [Aufgabe laden](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Jede Zelle verbraucht $n = I / (2F) = 300 / 192\,970\,\text{mol/s} = 1{,}555\,\text{mmol/s}$; alle 330 zusammen $0{,}513\,\text{mol/s}$. Das sind $0{,}513 \cdot 2{,}016\,\text{g/mol} \cdot 3600\,\text{s/h} \approx 3{,}72\,\text{kg/h}$. 5,6 kg reichen $5{,}6 / 3{,}72 \approx 1{,}5\,\text{h}$ bei voller Leistung (etwa 65 kW). Bei gemütlicher Fahrt braucht das Auto viel weniger Leistung und kommt entsprechend weiter. [In der Simulation zeigen](?mode=stapel&app=car&n=330&A=300&I=300&tank=5.6)

</details>

### Aufgabe 12: Direkt-Methanol-Zelle (erhöhtes Niveau)

Methanol wird an der Anode mit Wasser zu CO₂ oxidiert. Stelle die Halbgleichung auf und bestimme die Änderung der Oxidationszahl des Kohlenstoffs. Berechne $E°$ aus $\Delta_R G° = -701{,}8\,\text{kJ/mol}$ (je Mol Methanol). [Aufgabe laden](?mode=aufbau&lvl=adv&fc=dmfc&ox=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\text{CH}_3\text{OH} + \text{H}_2\text{O} \rightarrow \text{CO}_2 + 6\,\text{H}^+ + 6\,\text{e}^-$. Kohlenstoff geht von −II auf +IV, gibt also 6 Elektronen ab. $E° = 701\,800 / (6 \cdot 96\,485)\,\text{V} \approx 1{,}21\,\text{V}$. Gesamtreaktion: $2\,\text{CH}_3\text{OH} + 3\,\text{O}_2 \rightarrow 2\,\text{CO}_2 + 4\,\text{H}_2\text{O}$. Im Betrieb liegt die Spannung viel tiefer, weil Methanol an der Anode langsam reagiert und ein Teil durch die Membran zur Kathode gelangt. [In der Simulation zeigen](?mode=aufbau&lvl=adv&fc=dmfc&ox=1)

</details>

## Lehrplanbezug

Die Brennstoffzelle gehört in vielen Lehrplänen der Oberstufe zur Elektrochemie, oft als Anwendung neben Batterien, Akkus und Elektrolyse; einfache Versuche mit Schul-Brennstoffzellen gibt es schon in Klasse 9 oder 10. Je nach Lehrplan gehören dazu:

- Aufbau und Funktion der Wasserstoff-Sauerstoff-Brennstoffzelle, Elektrodenreaktionen, Ionenwanderung
- Vergleich mit Batterie, Akku und Elektrolyse; Wasserstoff als Energieträger und Speicher
- Redoxreaktion und Oxidationszahlen, Anode und Kathode, Minus- und Pluspol
- Faraday-Gesetze, Stoffmenge und Gasvolumen aus Strom und Zeit
- auf erhöhtem Niveau: Zusammenhang $\Delta G = -z \cdot F \cdot E$, Wirkungsgrad, Energiebilanz, Kennlinie und Verluste, Zelltypen, Bewertung von Wasserstofftechnik

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Mit einem Schul-Brennstoffzellen-Set (Solarmodul, Elektrolyseur, Gasspeicher, Brennstoffzelle, Ventilator) zuerst Wasserstoff herstellen und die Volumina ablesen, dann den Ventilator betreiben und Strom und Spannung messen. Die Ansicht „Kreislauf“ macht die Rechnung nach Faraday sichtbar.
- **Kennlinie messen:** Mit einem Lastwiderstand in Stufen Strom und Spannung der Schul-Brennstoffzelle messen und mit der Kennlinie der Simulation vergleichen. Wo liegt das Leistungsmaximum?
- **Fehlvorstellungen klären:** „Die Brennstoffzelle verbrennt Wasserstoff“, „Elektronen wandern durch die Membran“, „Wasserstoff ist eine Energiequelle“: Jede Aussage mit einer Ansicht prüfen lassen.
- **Bewertung:** Wasserstoffauto, Batterieauto, Verbrenner – Wirkungsgrad der ganzen Kette, Tankdauer, Reichweite, Herkunft des Wasserstoffs. Die Ansichten „Stapel“ und „Kreislauf“ liefern Zahlen.
- **Sicherheit:** Wasserstoff bildet mit Luft explosive Gemische. Im Versuch nur die kleinen Mengen aus dem Elektrolyseur verwenden, keine offenen Flammen in der Nähe, Knallgasprobe nur nach Anleitung der Lehrkraft. Kalilauge (alkalische Zelle) ist ätzend: Schutzbrille. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
