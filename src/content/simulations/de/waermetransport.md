## Worum geht es?

Wärme fließt von selbst immer vom **wärmeren** zum **kälteren** Körper – so lange, bis beide gleich warm sind. Dafür gibt es drei Wege.

### Temperatur, Wärme und Wärmestrom

Diese drei Wörter meinen Verschiedenes:

- Die **Temperatur** ($\vartheta$ in °C, $T$ in K) sagt, wie heftig sich die Teilchen im Mittel bewegen.
- Die **Wärme** $Q$ (in Joule) ist Energie, die wegen eines Temperaturunterschieds von einem Körper auf den anderen übergeht. Ein Körper „hat“ keine Wärme, er hat innere Energie.
- Der **Wärmestrom** $P = Q / t$ (in Watt) sagt, wie viel Wärme je Sekunde fließt.

Kälte ist keine eigene Größe: Es strömt nie „Kälte“ herein, sondern Wärme hinaus.

### Wärmeleitung

Im Stab schwingen die Teilchen am heißen Ende stark und stoßen ihre Nachbarn an. So wandert die Energie durch den Stoff, **ohne dass der Stoff selbst sich bewegt**. Metalle leiten Wärme sehr gut (Kupfer, Aluminium), Holz, Glas, Styropor und vor allem Luft schlecht – sie sind **Wärmedämmstoffe**. Ein Maß dafür ist die **Wärmeleitfähigkeit** $\lambda$. Fließt Wärme durch eine Schicht der Dicke $l$ mit der Fläche $A$, gilt im Gleichgewicht

$$
P = \lambda \cdot A \cdot \frac{\Delta T}{l}
$$

### Warum fühlt sich Metall kälter an als Holz?

Liegen beide lange im selben Raum, haben sie **dieselbe Temperatur**. Unsere Haut misst aber nicht die Temperatur des Gegenstands, sondern wie warm sie selbst an der Berührstelle wird. Metall leitet die Wärme schnell weg, Holz kaum. Ein grobes Maß ist der Wärmeeindringkoeffizient $b = \sqrt{\lambda \rho c}$; für den ersten Augenblick gilt näherungsweise

$$
\vartheta_\text{Kontakt} = \frac{b_\text{Haut}\,\vartheta_\text{Haut} + b\,\vartheta}{b_\text{Haut} + b}
$$

In der heißen Sauna ist es umgekehrt: Metall liefert Wärme schnell nach und fühlt sich heißer an. Wie viel Wärme ein Stoff speichert, zeigt die Simulation zur [Kalorimetrie](../../../chemie/energetik/kalorimetrie/); die Teilchenbewegung das [Teilchenmodell der Temperatur](../teilchenmodell-temperatur/).

### Wärmeströmung (Konvektion)

In Flüssigkeiten und Gasen kann sich der Stoff selbst bewegen. Wasser, das unten erwärmt wird, dehnt sich aus, wird leichter und **steigt auf**; kaltes Wasser sinkt an den Seiten ab. Die Strömung **trägt die Wärme mit**. So funktionieren Heizkörper, Föhn, Wind und Meeresströmungen.

Nicht „die Wärme“ steigt, sondern das **warme Wasser** oder die **warme Luft**, weil ihre Dichte kleiner ist als die der Umgebung. Heizt man von oben, bleibt das warme Wasser oben liegen; ohne Schwerkraft gibt es keinen Auftrieb. An der Küste erwärmt sich das Land am Tag schneller als das Meer: Über dem Land steigt Luft auf, unten weht **Seewind**. Nachts kehrt sich die Strömung um (**Landwind**). Zur Ausdehnung von Wasser siehe [Wärmeausdehnung und Anomalie](../waermeausdehnung-anomalie-wasser/), zu Gasen die [Gasgesetze](../gasgesetze/).

### Wärmestrahlung

Jeder Körper sendet unsichtbare Infrarotstrahlung aus – je heißer, desto **viel** mehr. Strahlung braucht keinen Stoff, sie kommt auch durch das Vakuum: So wärmt uns die Sonne. Nach dem **Stefan-Boltzmann-Gesetz** wächst die abgestrahlte Leistung mit der vierten Potenz der absoluten Temperatur:

$$
P = \varepsilon \cdot \sigma \cdot A \cdot T^4 \qquad \sigma \approx 5{,}67 \cdot 10^{-8}\,\tfrac{\text{W}}{\text{m}^2\,\text{K}^4}
$$

Matt schwarze Flächen strahlen viel ab (und nehmen viel auf, Emissionsgrad $\varepsilon \approx 1$), blanke Metallflächen kaum ($\varepsilon \approx 0{,}05$). Darum ist eine Rettungsdecke silbern und eine Thermoskanne innen verspiegelt.

Auch die **Umgebung** strahlt und der Körper nimmt davon auf. Netto zählt der Unterschied, mit beiden Temperaturen in Kelvin:

$$
P_\text{netto} = \varepsilon \cdot \sigma \cdot A \cdot (T^4 - T_U^4)
$$

Ist der Körper kälter als die Umgebung, wird $P_\text{netto}$ negativ: Er erwärmt sich. Dunkle Flächen strahlen nicht weniger, sondern mehr ab. Mehr zu den Strahlungsarten im [elektromagnetischen Spektrum](../../schwingungen-und-wellen/elektromagnetisches-spektrum/), zur Erde im [Treibhauseffekt](../treibhauseffekt-strahlungshaushalt/).

### Wärmedämmung

Durch eine Hauswand geht Wärme verloren. Wie gut sie dämmt, sagt der **U-Wert** (Wärmedurchgangskoeffizient): Er gibt an, wie viele Watt pro Quadratmeter und pro Kelvin Temperaturunterschied hindurchgehen.

$$
P = U \cdot A \cdot \Delta T
$$

Je kleiner $U$, desto besser. Eine Dämmschicht aus Styropor enthält viel eingeschlossene Luft und senkt den U-Wert stark.

**Fenster** sind die Schwachstellen eines Hauses. Einfachglas hat $U \approx 5{,}8\,\frac{\text{W}}{\text{m}^2 \cdot \text{K}}$, modernes Dreifachglas nur etwa $0{,}7$. Zwischen den Scheiben steckt Luft oder ein Edelgas, das schlecht leitet, und eine hauchdünne Metallschicht spiegelt die Wärmestrahlung ins Zimmer zurück.

### Alltag: Warum bleibt Tee in der Thermoskanne heiß?

Heißer Tee verliert Wärme auf allen drei Wegen: durch die Wand des Bechers (**Leitung**), mit der warmen Luft und dem Dampf über der offenen Oberfläche (**Strömung** und Verdunstung) und als **Strahlung**. Je größer der Temperaturunterschied zur Umgebung, desto schneller kühlt er ab. Darum fällt die Temperatur erst schnell, dann immer langsamer (Newton’sches Abkühlungsgesetz):

$$
T(t) = T_U + (T_0 - T_U) \cdot e^{-k t}
$$

- Ein **Deckel** hält die warme Luft und den Dampf zurück.
- Ein **doppelwandiger** Becher hat eine Luftschicht, die schlecht leitet.
- Die **Thermoskanne** hat zwischen ihren zwei Wänden ein **Vakuum**: Ohne Teilchen gibt es weder Leitung noch Strömung. Die Wände sind innen **verspiegelt** und werfen die Strahlung zurück. Übrig bleibt vor allem die Leitung über den Hals und den Verschluss.

### Alltag: Kleidung und Wind

Der Körper erzeugt in Ruhe etwa 100 W Wärme, beim zügigen Gehen deutlich mehr. Abgegeben wird sie über die Haut: durch Leitung, Strömung und Strahlung. Kleidung dämmt, weil sie Luft zwischen den Fasern festhält – wie eine Hauswand mit Dämmung. Wind bläst die warme Luftschicht an der Oberfläche weg, darum fühlt sich ein windiger Tag kälter an als ein windstiller bei gleicher Temperatur. Die Simulation rechnet ohne Schwitzen mit P = A · ΔT / (R_Kleidung + R_Luft).

**Macht ein Pullover warm?** Nein. Er erzeugt keine Wärme, er bremst nur den Wärmestrom. Dasselbe Wolltuch, das uns warm hält, lässt einen Eiswürfel **langsamer** schmelzen. Die Simulation rechnet dafür vereinfacht mit einem Würfel von 20 g, gleich bleibender Oberfläche und trockener Wolle.

### Sonnenkollektor

Ein Flachkollektor auf dem Dach nutzt alle drei Arten des Wärmetransports: Ein schwarzer Absorber schluckt die Sonnenstrahlung, über Wärmeleitung gelangt die Wärme ins Wasser, und eine Glasscheibe bremst die Verluste durch Strömung und Wärmestrahlung. Je heißer das Wasser im Vergleich zur Luft, desto mehr geht wieder verloren – der Wirkungsgrad sinkt.

### Grenzen des Modells

Alle Zahlen sind **Richtwerte**. Die Wärmeleitfähigkeiten sind gerundete Tabellenwerte; je nach Sorte, Legierung oder Feuchte weichen sie deutlich ab (Aluminiumlegierungen leiten zum Beispiel schlechter als reines Aluminium). Emissionsgrade hängen von der Oberfläche ab. Der Stab verliert zur Seite keine Wärme. Die Kontakttemperatur gilt nur für den ersten Augenblick und ohne Durchblutung. Die Strömungsbilder sind schematisch und nicht berechnet. Der Tee kühlt nach einem festen Newtonschen Gesetz ab, die Anteile der drei Wege sind grob geschätzt. Beim Kollektor wird ein Wärmegewinn aus wärmerer Luft nicht mitgezählt. Die Wand rechnet ohne Wärmebrücken und Feuchte.

## Ausprobieren

- [Winterspaziergang mit Wind](?mode=koerper&kclo=2&kta=-5&kv=6&kakt=gehen) und [T-Shirt bei 5 °C](?mode=koerper&kclo=0.5&kta=5&kv=0&kakt=ruhe): Wie viel Kleidung brauchst du, damit dir nicht kalt wird?
- [Kollektor im Sommer](?mode=kollektor&sg=800&stc=50&sta=20&sglas=1&sschw=1) und [ohne Glas, blankes Blech](?mode=kollektor&sg=800&stc=50&sta=20&sglas=0&sschw=0): Was bringen Glas und schwarze Farbe?
- [Kupfer](?mode=leitung&mat=copper) und [Holz](?mode=leitung&mat=wood&raffer=10000): Wie lange dauert es, bis das rechte Ende warm wird?
- [Wassertopf](?mode=stroemung): Wo steigt das Wasser auf, wo sinkt es ab?
- [Herdplatte](?mode=strahlung&tk=500): Vergleiche die Oberflächen.
- [Altbau](?mode=daemmung&di=0) und [gedämmt](?mode=daemmung&di=16): Achte auf den Temperaturverlauf in der Wand.
- [Einfachglas](?mode=daemmung&bau=fenster&fen=einfach&fa=4&ta=-5) und [Dreifachglas](?mode=daemmung&bau=fenster&fen=dreifach&fa=4&ta=-5): Wie viele kWh spart das Fenster an einem Wintertag?
- [Blanke Oberfläche](?mode=strahlung&tk=200&surf=0.05) und [Mensch](?mode=strahlung&tk=34&surf=0.95): Wie viel strahlt unsere Haut ab?
- [Tee im Becher](?mode=abkuehlen&gef=becher&t0=85&dauer=60): Drücke „Start“. Wann ist der Tee auf 50 °C abgekühlt?
- [Thermoskanne über 6 Stunden](?mode=abkuehlen&gef=thermos&t0=85&dauer=360): Wie warm ist der Tee am Nachmittag noch?
- [Fünf Stäbe im Wettlauf](?mode=leitung&vers=alle&th=100&raffer=1000): In welchem Stab wandert die Wärme am schnellsten?
- [Anfassen bei 20 °C](?mode=leitung&vers=anfassen&rt=20) und [in der Sauna](?mode=leitung&vers=anfassen&rt=80): Sage zuerst voraus, was sich kälter oder heißer anfühlt.
- [Von oben geheizt](?mode=stroemung&sz=topf&ho=oben&heiz=80) und [ohne Schwerkraft](?mode=stroemung&sz=topf&ho=unten&gr=0&heiz=80): Warum bleibt die Strömung aus?
- [Seewind](?mode=stroemung&sz=see&nacht=0) und [Landwind](?mode=stroemung&sz=see&nacht=1): Wo steigt die Luft auf?
- [Kalter Körper in warmer Umgebung](?mode=strahlung&tk=20&tu=100): Was zeigt die Nettoleistung?
- [Eiswürfel im Wolltuch](?mode=koerper&kw=eis&wd=1): Welcher Würfel ist zuerst weg?
- [Üben](?mode=ueben&qn=1): zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1. Kupfer oder Holz?** Ein 20 cm langer Stab mit 1 cm² Querschnitt verbindet 100 °C mit 20 °C. Berechne den Wärmestrom für Kupfer ($\lambda = 390\,\tfrac{\text{W}}{\text{m K}}$) und Holz ($\lambda = 0{,}13\,\tfrac{\text{W}}{\text{m K}}$). [Aufgabe laden](?mode=leitung&mat=copper&th=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

Kupfer: $P = 390 \cdot 10^{-4} \cdot \frac{80}{0{,}2}\,\text{W} = 15{,}6\,\text{W}$. Holz: $P = 0{,}13 \cdot 10^{-4} \cdot \frac{80}{0{,}2}\,\text{W} \approx 0{,}005\,\text{W}$ – 3000-mal weniger. Darum haben Kochlöffel einen Holzstiel.

</details>

**2. Doppelte Temperatur?** Eine matt schwarze Fläche ($\varepsilon = 0{,}95$) hat 200 °C. Wie viel strahlt 1 m² ab? Wie viel bei 500 °C? [Aufgabe laden](?mode=strahlung&tk=200&_hide=1)

<details><summary>Lösung anzeigen</summary>

$T = 473\,\text{K}$: $P = 0{,}95 \cdot 5{,}67 \cdot 10^{-8} \cdot 473^4\,\text{W} \approx 2{,}7\,\text{kW}$. Bei $773\,\text{K}$: etwa $19\,\text{kW}$ – siebenmal so viel, weil $\left(\frac{773}{473}\right)^4 \approx 7{,}1$. Man muss in Kelvin rechnen!

</details>

**3. Lohnt sich die Dämmung?** 10 m² Ziegelwand (24 cm, $\lambda = 0{,}8$) trennt 20 °C innen von −5 °C außen. Berechne den Wärmeverlust ohne und mit 16 cm Styropor ($\lambda = 0{,}035$). Die Übergangswiderstände sind $R_\text{si} = 0{,}13$ und $R_\text{se} = 0{,}04\,\tfrac{\text{m}^2\text{K}}{\text{W}}$. [Aufgabe laden](?mode=daemmung&dw=24&di=0&ta=-5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ohne: $U = \frac{1}{0{,}13 + 0{,}30 + 0{,}04} \approx 2{,}13\,\tfrac{\text{W}}{\text{m}^2\text{K}}$, $P = 2{,}13 \cdot 10 \cdot 25\,\text{W} \approx 532\,\text{W}$ (etwa 12,8 kWh pro Tag).
Mit Dämmung: $U = \frac{1}{0{,}13 + 0{,}30 + 4{,}57 + 0{,}04} \approx 0{,}20$, $P \approx 50\,\text{W}$ – rund ein Zehntel.

</details>

**4. Welcher Transport?** Ordne zu: Heizkörper unter dem Fenster – Sonnenbrand – heißer Topfgriff – Thermoskanne mit Spiegelschicht.

<details><summary>Lösung anzeigen</summary>

Heizkörper: vor allem **Strömung** (warme Luft steigt auf). Sonnenbrand: **Strahlung**. Topfgriff: **Leitung**. Thermoskanne: Die Spiegelschicht verhindert **Strahlung**, das Vakuum dazwischen **Leitung** und **Strömung**.

</details>

**5. Fenster tauschen.** Ein 4 m² großes Fenster mit Einfachglas ($U = 5{,}8$) wird durch Dreifachglas ($U = 0{,}7$) ersetzt. Draußen sind −5 °C, drinnen 20 °C. Wie viele kWh spart man an einem Tag? [Aufgabe laden](?mode=daemmung&bau=fenster&fen=dreifach&fa=4&ta=-5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Vorher: $5{,}8 \cdot 4 \cdot 25\,\text{W} = 580\,\text{W}$, nachher $0{,}7 \cdot 4 \cdot 25\,\text{W} = 70\,\text{W}$. Ersparnis $510\,\text{W} \cdot 24\,\text{h} \approx 12{,}2\,\text{kWh}$ pro Tag.

</details>

**6. Tee abkühlen lassen.** Tee mit 85 °C kühlt im offenen Becher mit $k = 0{,}024\,\frac{1}{\text{min}}$ ab, der Raum hat 20 °C. Wie warm ist er nach 30 Minuten? [Aufgabe laden](?mode=abkuehlen&gef=becher&t0=85&dauer=60&_hide=1)

<details><summary>Lösung anzeigen</summary>

$T = 20\,°\text{C} + 65\,\text{K} \cdot e^{-0{,}024 \cdot 30} = 20\,°\text{C} + 65\,\text{K} \cdot e^{-0{,}72} \approx 51{,}6\,°\text{C}$.

</details>

## Ideen für den Unterricht

- **Vorhersagen:** Vor dem [Anfassen-Versuch](?mode=leitung&vers=anfassen&rt=20) abstimmen lassen, welcher Würfel „kälter ist“, danach mit Thermometern nachmessen.
- **Wolle und Eis:** Zwei Eiswürfel, einen davon einwickeln, und die Vermutung der Klasse vorher notieren.

- **Versuch:** Stäbe aus verschiedenen Metallen mit Wachs bestreichen und an einem Ende erwärmen – wo schmilzt das Wachs zuerst?
- **Konvektion sichtbar machen:** Einen Tropfen Tinte oder ein paar Tee-Krümel in einem von unten erwärmten Becherglas beobachten.
- **Energiesparen:** Mit der Wand-Ansicht ausrechnen, wie viel Heizenergie ein Winter spart, und mit einer echten Heizkostenabrechnung vergleichen.
- **Klima:** Die Erde gibt Wärme nur durch Strahlung ans All ab – das führt zum Treibhauseffekt.
- **Versuch:** Zwei gleiche Becher mit heißem Wasser – einer mit Deckel, einer offen – alle 5 Minuten messen und die Kurven mit der Simulation vergleichen.
- **Häufiger Fehler:** Kälte „kriecht“ nicht herein – es ist immer die Wärme, die von warm nach kalt fließt.
