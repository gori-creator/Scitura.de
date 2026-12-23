## Worum geht es?

Kraftwerke, Automotoren und Dampfmaschinen machen aus Wärme Arbeit. Wärmepumpen und Kühlschränke laufen umgekehrt: Sie befördern mit Arbeit Wärme von kalt nach warm. Hinter allem stehen zwei Sätze der Wärmelehre. Der **erste Hauptsatz** sagt: Energie geht nicht verloren. Der **zweite Hauptsatz** sagt: Nicht jeder Vorgang ist möglich, der die Energie erhält.

### Der Energiefluss

Eine **Wärmekraftmaschine** nimmt von einer heißen Stelle (dem heißen Reservoir) die Wärme $Q_h$ auf, gibt einen Teil als Arbeit $W$ ab und den Rest $Q_k$ als **Abwärme** an eine kältere Stelle. Es gilt

$$
Q_h = W + Q_k, \qquad \eta = \frac{W}{Q_h}
$$

$\eta$ heißt **Wirkungsgrad**. Selbst die beste denkbare Maschine zwischen den Temperaturen $T_h$ und $T_k$ erreicht nur den **Carnot-Wirkungsgrad**

$$
\eta_C = 1 - \frac{T_k}{T_h}
$$

Die Temperaturen stehen hier **in Kelvin** ($T = \vartheta + 273{,}15$). Mit Grad Celsius kommt etwas Falsches heraus: Bei $540\,°\text{C}$ und $30\,°\text{C}$ ergäbe $1 - 30/540 = 94\,\%$, richtig sind $1 - 303{,}15/813{,}15 = 62{,}7\,\%$.

### Der Viertaktmotor (Ottomotor)

| Takt | Ventile | Kolben | Was passiert |
| --- | --- | --- | --- |
| 1 Ansaugen | Einlass offen | nach unten | Gemisch strömt ein |
| 2 Verdichten | beide zu | nach oben | Gas wird heiß, fast ohne Wärmeaustausch (**adiabatisch**) |
| 3 Arbeiten | beide zu | nach unten | Zündung, das heiße Gas drückt den Kolben |
| 4 Ausstoßen | Auslass offen | nach oben | Abgas verlässt den Zylinder |

Die Simulation rechnet den **idealisierten** Kreisprozess: Die Zündung geschieht bei stehendem Kolben (**isochor**, gleiches Volumen), das Abkühlen beim Öffnen des Auslassventils ebenfalls. Für ein ideales Gas mit $\kappa = 1{,}4$ folgt

$$
\eta = 1 - r^{\,1-\kappa}
$$

mit dem **Verdichtungsverhältnis** $r = V_\text{max}/V_\text{min}$. Für $r = 10$ sind das rund $60\,\%$. Wirkliche Ottomotoren erreichen im besten Betriebspunkt nur etwa $35\,\%$ (Richtwert): Reibung, Wärmeverluste an die Wände, die Zündung braucht Zeit, und der Ladungswechsel kostet Arbeit.

### Der Stirling-Prozess

Beim Stirlingmotor bleibt das Gas im Gerät und wird zwischen einem heißen und einem kalten Zylinder hin- und hergeschoben. Der Kreisprozess hat vier Abschnitte: **isotherm** ausdehnen (heiß), **isochor** abkühlen, isotherm verdichten (kalt), isochor erwärmen. Ein **Regenerator** dazwischen speichert beim Abkühlen Wärme und gibt sie beim Erwärmen zurück. Arbeitet er ideal, erreicht der Stirling-Prozess den Carnot-Wirkungsgrad. Ohne Regenerator muss das heiße Reservoir die Erwärmung mitliefern und $\eta$ sinkt deutlich.

Der **Carnot-Prozess** besteht aus zwei isothermen und zwei **adiabatischen** Abschnitten. Er braucht bei denselben Temperaturen viel größere Volumenänderungen.

### Wärmepumpe und Kühlschrank

Im Kältekreislauf verdampft ein Kältemittel im **Verdampfer** und nimmt Wärme $Q_k$ auf. Der **Verdichter** presst es zusammen (Arbeit $W$), dabei wird es heiß. Im **Verflüssiger** gibt es die Wärme $Q_h$ ab, in der **Drossel** fällt der Druck wieder, und es wird kalt.

$$
\varepsilon = \frac{Q_h}{W}, \qquad \varepsilon_\text{ideal} = \frac{T_h}{T_h - T_k}
$$

Die **Leistungszahl** $\varepsilon$ kann größer als 1 sein. Das ist kein Widerspruch zum Energieerhaltungssatz: $Q_h = Q_k + W$, die zusätzliche Wärme stammt aus der Umgebung. Wirkliche Geräte erreichen nur einen Teil des Ideals, den **Gütegrad** (in der Simulation einstellbar). Beim Kühlschrank zählt die Wärme aus dem Inneren: $\varepsilon_K = Q_k/W$.

### Zweiter Hauptsatz und Entropie

Wärme fließt von selbst nur vom Warmen ins Kalte. Beschrieben wird das mit der **Entropie** $S$. Nimmt ein großes Reservoir bei der Temperatur $T$ die Wärme $Q$ auf, ändert sich seine Entropie um

$$
\Delta S = \frac{Q}{T}
$$

Zählt man beide Reservoire zusammen, ist stets $\Delta S \ge 0$. Bei einem **umkehrbaren** (reversiblen) Vorgang ist $\Delta S = 0$, bei einem **nicht umkehrbaren** $\Delta S > 0$. Ein Vorgang mit $\Delta S < 0$ kommt nicht vor. Darum kann keine Maschine die ganze Wärme in Arbeit verwandeln, und darum ist **Abwärme** nicht bloß schlechte Technik. Nur: Reibung und Temperatursprünge erzeugen zusätzliche Entropie, und die mindert die Arbeit um $T_k \cdot \Delta S$.

### Modellgrenzen

- Die Gase sind ideal, es gibt keine Reibung und keine Toträume.
- Zündung und Ventilöffnen geschehen im Modell sofort.
- Bei Wärmepumpe und Kühlschrank zählen die Temperaturen der Umgebung; die Temperaturen im Kältemittel stecken im Gütegrad.
- Die Werte für wirkliche Maschinen sind gerundete **Richtwerte**, keine Angaben zu einem bestimmten Gerät.
- Der Primärenergiefaktor ist eine **Annahme** und ändert sich mit dem Strommix.

## Ausprobieren

- [Dampfkraftwerk](?mode=fluss&bsp=kraftwerk&th=540&tk=30&eta=40&qh=2500): Wie nah kommt es an die Grenze?
- [Besser als Carnot?](?mode=fluss&bsp=eigen&th=327&tk=27&eta=60&qh=1000): Lies die Meldung.
- [Kühlwasser aus dem Fluss](?mode=fluss&bsp=fluss&th=300&tk=25&eta=34&qh=3000&fl=200): Wie warm wird das Wasser?
- [Arbeitstakt des Ottomotors](?mode=otto&r=10&os=3.5): Verfolge Kolben und Punkt im Diagramm.
- [Stirling ohne Regenerator](?mode=stirling&sh=327&sk=27&vr=2&rg=0&cv=1): Vergleiche mit Carnot.
- [Wärmepumpe im Frost](?mode=pumpe&dev=wp&tq=-15&tv=55&gg=40): Was passiert mit $\varepsilon$?
- [Offene Kühlschranktür](?mode=pumpe&dev=ks&ti=5&tr=22&gk=30&qk=60&op=1): Kühlt das die Küche?
- [Film rückwärts](?mode=hauptsatz&pr=leitung&ht=227&kt=-23&rv=1): Warum gibt es das nicht?
- [Haus heizen](?mode=heizen&hd=15000&jz=3.5&kw=90&pf=1.8&pg=1.1): Ändere die Annahmen.

## Aufgaben

**1. Grenze eines Kraftwerks.** Dampf mit $540\,°\text{C}$, Kühlung mit $30\,°\text{C}$. Wie groß ist der Wirkungsgrad höchstens? [Aufgabe laden](?mode=fluss&bsp=kraftwerk&th=540&tk=30&eta=40&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\eta_C = 1 - \frac{303{,}15\,\text{K}}{813{,}15\,\text{K}} \approx 62{,}7\,\%$.

</details>

**2. Energiebilanz.** Eine Maschine nimmt $1000\,\text{J}$ auf und hat den Wirkungsgrad $30\,\%$. Wie groß sind $W$ und $Q_k$? [Aufgabe laden](?mode=fluss&bsp=eigen&th=327&tk=27&eta=30&qh=1000&_hide=1)

<details><summary>Lösung anzeigen</summary>

$W = 0{,}3 \cdot 1000\,\text{J} = 300\,\text{J}$, $Q_k = 1000\,\text{J} - 300\,\text{J} = 700\,\text{J}$.

</details>

**3. Ottomotor.** Wie groß ist der ideale Wirkungsgrad bei $r = 8$? [Aufgabe laden](?mode=otto&r=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\eta = 1 - 8^{-0{,}4} \approx 56{,}5\,\%$.

</details>

**4. Wärmepumpe im Winter.** Vorlauf $35\,°\text{C}$, Gütegrad $45\,\%$. Wie groß ist $\varepsilon$ bei $5\,°\text{C}$ und bei $-15\,°\text{C}$ Außenluft? [Aufgabe laden](?mode=pumpe&dev=wp&tq=5&tv=35&gg=45&qw=8&_hide=1)

<details><summary>Lösung anzeigen</summary>

Bei $5\,°\text{C}$: $\varepsilon = 0{,}45 \cdot \frac{308{,}15}{30} \approx 4{,}62$. Für $8\,\text{kW}$ braucht sie $W = 8/4{,}62 \approx 1{,}73\,\text{kW}$. Bei $-15\,°\text{C}$: $\varepsilon = 0{,}45 \cdot \frac{308{,}15}{50} \approx 2{,}77$.

</details>

**5. Entropie.** $1000\,\text{J}$ fließen direkt von $227\,°\text{C}$ nach $-23\,°\text{C}$. Wie groß ist $\Delta S$? [Aufgabe laden](?mode=hauptsatz&pr=leitung&ht=227&kt=-23&qs=1000&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta S = \frac{1000\,\text{J}}{250{,}15\,\text{K}} - \frac{1000\,\text{J}}{500{,}15\,\text{K}} \approx 2{,}00\,\tfrac{\text{J}}{\text{K}} > 0$. Der Vorgang ist nicht umkehrbar.

</details>

**6. Stirling ohne Regenerator.** $600\,\text{K}$ und $300\,\text{K}$, Volumenverhältnis 2, $n = 0{,}01\,\text{mol}$, Luft. Wie groß ist der Wirkungsgrad ohne Regenerator? [Aufgabe laden](?mode=stirling&sh=327&sk=27&vr=2&rg=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ausdehnung: $Q = nRT_h \ln 2 \approx 34{,}6\,\text{J}$, Arbeit netto $W = nR\,\Delta T \ln 2 \approx 17{,}3\,\text{J}$. Erwärmen bei gleichem Volumen: $Q = n c_V \Delta T \approx 62{,}4\,\text{J}$. Also $\eta = \frac{17{,}3}{34{,}6 + 62{,}4} \approx 17{,}8\,\%$. Mit idealem Regenerator sind es $50\,\%$.

</details>

**7. Heizen.** $15\,000\,\text{kWh}$ Nutzwärme, Gaskessel mit $90\,\%$, Wärmepumpe mit Arbeitszahl 3,5, Faktoren 1,8 (Strom) und 1,1 (Gas). Wie viel Primärenergie braucht jede der beiden? [Aufgabe laden](?mode=heizen&hd=15000&jz=3.5&kw=90&pf=1.8&pg=1.1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Gas: $\frac{15000}{0{,}9} \cdot 1{,}1 \approx 18\,333\,\text{kWh}$. Wärmepumpe: $\frac{15000}{3{,}5} \cdot 1{,}8 \approx 7714\,\text{kWh}$. Gleichstand läge bei der Arbeitszahl $1{,}8 \cdot 0{,}9 / 1{,}1 \approx 1{,}47$.

</details>

## Ideen für den Unterricht

- **Erst schätzen:** Wirkungsgrade verschiedener Maschinen schätzen, dann mit der Grenze nach Carnot vergleichen.
- **Celsius-Falle:** Beide Rechnungen nebenstehen lassen und begründen, warum nur die Kelvin-Rechnung stimmen kann.
- **Kreisprozess nachlegen:** Die vier Takte auf Karten ordnen und jeder Karte ihren Abschnitt im p-V-Diagramm zuordnen.
- **Bewerten:** Bei „Heizen im Vergleich“ die Annahmen verändern und diskutieren, wovon das Ergebnis abhängt. Kosten, Netz und Haustyp sind nicht Teil des Modells.
- **Alltag:** Warum ist die Rückseite des Kühlschranks warm? Warum passt eine Wärmepumpe gut zu Heizflächen mit niedriger Vorlauftemperatur?

## Weiterlesen

- Druck, Volumen und Temperatur eines Gases: [Gasgesetze](../gasgesetze/)
- Kraftwerke und Strommix: [Energieversorgung](../../elektrizitaetslehre/energieversorgung-kraftwerke-strommix/)
- Arbeit, Leistung und Wirkungsgrad: [Arbeit und Leistung](../../mechanik/arbeit-und-leistung-treppe/)
