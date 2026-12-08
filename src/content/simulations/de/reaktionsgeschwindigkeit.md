---
description: Reaktionsgeschwindigkeit interaktiv – Gasvolumen, Massenabnahme und Kreuz-Versuch messen, mittlere und momentane Geschwindigkeit bestimmen, Konzentration, Temperatur und Zerteilungsgrad vergleichen, Stöße im Teilchenkasten zählen und Geschwindigkeitsgesetze aufstellen.
---

## Worum geht es?

Eine Brausetablette sprudelt in warmem Wasser schneller als in kaltem, Mehlstaub kann explodieren, ein Holzklotz brennt dagegen ruhig. Chemische Reaktionen laufen unterschiedlich schnell ab. Die **Reaktionsgeschwindigkeit** gibt an, wie schnell sich die Konzentration eines Stoffes ändert.

### Mittlere Reaktionsgeschwindigkeit

Man misst, wie sich die Konzentration eines Edukts oder Produkts in einem Zeitabschnitt $\Delta t$ ändert:

$$
\bar v = -\frac{\Delta c(\text{Edukt})}{\Delta t} = \frac{\Delta c(\text{Produkt})}{\Delta t}
$$

Das Minuszeichen sorgt dafür, dass die Geschwindigkeit positiv ist, obwohl die Konzentration der Edukte abnimmt. Die Einheit ist meist $\tfrac{\text{mol}}{\text{L} \cdot \text{s}}$ oder $\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$.

Im Diagramm ist $\bar v$ die Steigung der **Sekante** zwischen zwei Messpunkten.

### Bezogen auf welchen Stoff?

Bei $2\,\text{N}_2\text{O}_5 \rightarrow 4\,\text{NO}_2 + \text{O}_2$ entstehen aus zwei Teilchen N₂O₅ vier Teilchen NO₂. Die Konzentration von NO₂ steigt also doppelt so schnell, wie die von N₂O₅ sinkt. Damit man für die Reaktion einen einzigen Wert erhält, teilt man durch den Koeffizienten:

$$
v = -\frac{1}{2} \cdot \frac{\Delta c(\text{N}_2\text{O}_5)}{\Delta t} = \frac{1}{4} \cdot \frac{\Delta c(\text{NO}_2)}{\Delta t} = \frac{\Delta c(\text{O}_2)}{\Delta t}
$$

In der Schule gibt man die Geschwindigkeit oft einfach bezogen auf einen Stoff an. Dann muss dieser Stoff genannt werden.

### Momentane Reaktionsgeschwindigkeit

Die Geschwindigkeit ist nicht während der ganzen Reaktion gleich. Am Anfang sind viele Edukt-Teilchen da, später immer weniger – die Kurve wird flacher. Die Geschwindigkeit zu einem Zeitpunkt ist die Steigung der **Tangente** an die Kurve, mathematisch die Ableitung $v = -\tfrac{dc}{dt}$. Die Geschwindigkeit ganz am Anfang heißt **Anfangsgeschwindigkeit** $v_0$.

### Wie misst man die Geschwindigkeit?

Konzentrationen lassen sich im Schulversuch selten direkt messen. Man misst eine Größe, die sich mit dem Umsatz ändert:

- **Gasvolumen** (Magnesium in Salzsäure, Kolbenprober): $\text{Mg} + 2\,\text{HCl} \rightarrow \text{MgCl}_2 + \text{H}_2$
- **Massenabnahme** (Marmor in Salzsäure auf der Waage): Kohlenstoffdioxid entweicht, $\text{CaCO}_3 + 2\,\text{HCl} \rightarrow \text{CaCl}_2 + \text{H}_2\text{O} + \text{CO}_2$
- **Zeit bis zur Trübung** (Natriumthiosulfat und Salzsäure über einem Kreuz): Schwefel fällt aus, bis man das Kreuz nicht mehr sieht. Je kürzer die Zeit $t$, desto schneller die Reaktion; $1/t$ ist ein Maß für die Geschwindigkeit.

### Einflussfaktoren

- **Konzentration:** Höhere Konzentration – schnellere Reaktion. Die Teilchen stoßen öfter zusammen.
- **Temperatur:** Die **RGT-Regel** (Reaktionsgeschwindigkeit-Temperatur-Regel) sagt: 10 K mehr verdoppeln bis vervierfachen die Geschwindigkeit ungefähr. Die Teilchen stoßen etwas öfter zusammen, vor allem aber haben viel mehr Stöße genug Energie.
- **Zerteilungsgrad:** Bei Reaktionen mit Feststoffen reagieren nur Teilchen an der Oberfläche. Pulver hat eine viel größere Oberfläche als ein Stück.
- **Katalysator:** Er senkt die Aktivierungsenergie (eigene Simulation).

Wichtig beim Vergleichen: **Immer nur einen Faktor ändern** und alle anderen gleich lassen. Sonst weiß man nicht, welcher Faktor die Änderung bewirkt hat.

### Schneller heißt nicht mehr

Ob die Reaktion schnell oder langsam abläuft, ändert nichts daran, wie viel Produkt am Ende entsteht. Das bestimmt der begrenzende Stoff. 0,05 g Magnesium geben bei 20 °C immer etwa 49,5 mL Wasserstoff – bei hoher Konzentration nur schneller.

### Deutung mit der Stoßtheorie

Teilchen reagieren nur, wenn sie zusammenstoßen. Nicht jeder Stoß führt zur Reaktion: Ein **wirksamer Stoß** braucht mindestens die **Aktivierungsenergie** (und die passende Ausrichtung). In der Ansicht „Teilchen“ werden alle Stöße und die wirksamen Stöße getrennt gezählt.

### Vertieft: Geschwindigkeitsgesetz und Reaktionsordnung

Oft hängt die Geschwindigkeit nach einem **Geschwindigkeitsgesetz** von den Konzentrationen ab:

$$
v = k \cdot c(\text{A})^a \cdot c(\text{B})^b
$$

$k$ ist die **Geschwindigkeitskonstante** (sie hängt von der Temperatur ab), $a$ und $b$ sind die **Reaktionsordnungen** bezüglich A und B, $a + b$ ist die Gesamtordnung. Die Ordnungen werden **gemessen**; aus den Koeffizienten der Gleichung kann man sie nicht ablesen.

Mit der **Anfangsgeschwindigkeitsmethode** ändert man die Startkonzentration eines Stoffes und lässt die anderen gleich. Verdoppelt sich $v_0$, wenn $c(\text{A})$ verdoppelt wird, ist die Ordnung bezüglich A gleich 1. Vervierfacht sie sich, ist sie 2; bleibt sie gleich, ist sie 0.

Auch am Verlauf erkennt man die Ordnung:

| Ordnung | Gesetz | Gerade bei | Halbwertszeit |
|---|---|---|---|
| 0 | $v = k$ | $c$ gegen $t$ | $t_{1/2} = c_0 / (2k)$, wird kürzer |
| 1 | $v = k \cdot c$ | $\ln c$ gegen $t$ | $t_{1/2} = \ln 2 / k$, immer gleich |
| 2 | $v = k \cdot c^2$ | $1/c$ gegen $t$ | $t_{1/2} = 1/(k \cdot c_0)$, verdoppelt sich |

## Bedienung

- **Versuch:** Wähle den Versuch, die Konzentration, die Temperatur und (bei Feststoffen) den Zerteilungsgrad. Mit „Start“ läuft die Messung; Messkurve und Tabelle füllen sich. Unter „Vergleichen“ wird ein zweiter Versuch B gestartet, der sich in genau einem Faktor unterscheidet. Beim Kreuz-Versuch entsteht eine Messreihe mit fünf Bechergläsern.
- **Mittlere und momentane Geschwindigkeit:** Ziehe die Punkte $t_1$ und $t_2$ auf der Kurve oder stelle sie mit den Reglern ein. Rechts steht die Rechnung, die Geschwindigkeit bezogen auf jeden Stoff und eine Tabelle für gleich lange Abschnitte.
- **Teilchen:** Zwei Teilchenkästen laufen gleichzeitig. Gezählt werden alle Stöße zwischen A und B und die wirksamen Stöße.
- **Geschwindigkeitsgesetz:** Links die Versuchstabelle der Anfangsgeschwindigkeitsmethode, rechts die Auftragung $c$, $\ln c$ oder $1/c$ gegen $t$ mit Ausgleichsgerade und Bestimmtheitsmaß $R^2$.
- **Einstieg** zeigt weniger Zahlen und Rechnungen; **vertieft** zeigt alle Rechnungen und das Geschwindigkeitsgesetz.
- **Üben:** 14 Aufgaben, die ersten sieben auf grundlegendem, die anderen auf erhöhtem Niveau.

## Modellgrenzen

- Die Geschwindigkeitskonstanten der Schulversuche, die Faktoren für den Zerteilungsgrad (1 : 3 : 12) und die Aktivierungsenergien (45–55 kJ/mol) sind Modellwerte. Sie zeigen, wie sich die Kurven unterscheiden, nicht, wie lange ein echter Versuch dauert.
- Die Temperatur bleibt im Modell konstant; die Reaktionswärme wird nicht berücksichtigt. Das Gasvolumen ist auf 20 °C umgerechnet; die Oxidschicht des Magnesiums fehlt.
- Marmor: Etwas CO₂ bleibt gelöst, und Wasser verdunstet; die echte Massenabnahme ist etwas anders.
- Kreuz-Versuch: Das Kreuz verschwindet im Modell bei einer festen Schwefelkonzentration (0,005 mol/L).
- Teilchenkasten: zweidimensional, wenige Teilchen, ein Wärmebad hält die Temperatur. Ein Stoß ist wirksam, wenn die Energie längs der Stoßrichtung eine Schwelle überschreitet; die Ausrichtung der Teilchen fehlt. Damit es genug wirksame Stöße gibt, liegen die Temperaturen weit auseinander (300 K und 450 K im Modell).
- Die Werte für N₂O₅, die Esterverseifung und NO₂ sind gerundete Literaturwerte; tert-Butylchlorid und NH₃ an Wolfram sind Modellwerte.

## Aufgaben

### Aufgabe 1: Mittlere Geschwindigkeit aus einer Messkurve

Magnesiumband (0,05 g) reagiert mit Salzsäure (1 mol/L, 20 °C). Nach 20 s sind 20,8 mL Wasserstoff entstanden, nach 60 s 39,4 mL und nach 100 s 45,9 mL. Berechne die mittlere Geschwindigkeit (in mL/s) von 0 bis 20 s und von 60 bis 100 s. Was fällt auf? [Aufgabe laden](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=none&vt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Von 0 bis 20 s: $20{,}8\,\text{mL} / 20\,\text{s} = 1{,}04\,\tfrac{\text{mL}}{\text{s}}$. Von 60 bis 100 s: $(45{,}9 - 39{,}4)\,\text{mL} / 40\,\text{s} = 0{,}16\,\tfrac{\text{mL}}{\text{s}}$. Die Geschwindigkeit nimmt stark ab, weil immer weniger Magnesium übrig ist. [In der Simulation zeigen](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=none&vt=100)

</details>

### Aufgabe 2: Mehr Säure – mehr Gas?

Der Versuch aus Aufgabe 1 wird mit Salzsäure der Konzentration 2 mol/L wiederholt. Sage voraus, wie sich die Kurve ändert, und prüfe mit dem Vergleichsversuch. [Aufgabe laden](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=c&c2=2&vt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Kurve steigt am Anfang doppelt so steil (2,74 statt 1,37 mL/s im Modell), endet aber beim selben Volumen von 49,5 mL. Die Menge an Wasserstoff legt das Magnesium fest, der begrenzende Stoff; die Salzsäure liegt in beiden Versuchen im Überschuss vor. [In der Simulation zeigen](?mode=versuch&rx=mg&c=1&T=20&zer=grob&m=0.05&vary=c&c2=2&vt=3600)

</details>

### Aufgabe 3: Marmor auf der Waage

50 mL Salzsäure (1 mol/L) reagieren mit Marmorstücken im Überschuss. Berechne die Massenabnahme bei vollständigem Umsatz. [Aufgabe laden](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=none&vt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$n(\text{HCl}) = 1\,\tfrac{\text{mol}}{\text{L}} \cdot 0{,}050\,\text{L} = 0{,}050\,\text{mol}$, also $n(\text{CO}_2) = 0{,}025\,\text{mol}$ und $m(\text{CO}_2) = 0{,}025\,\text{mol} \cdot 44{,}01\,\tfrac{\text{g}}{\text{mol}} = 1{,}10\,\text{g}$. Um diese Masse wird die Anzeige der Waage kleiner, weil das Gas entweicht. [In der Simulation zeigen](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=none&vt=3600)

</details>

### Aufgabe 4: Stücke oder Pulver?

Vergleiche Marmorstücke und Marmorpulver bei sonst gleichen Bedingungen. Welche Größen müssen gleich bleiben? Erkläre den Unterschied auf Teilchenebene. [Aufgabe laden](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=grain&zer2=fein&vt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Gleich bleiben müssen Konzentration und Volumen der Säure, die Temperatur und die Masse des Marmors. Das Pulver reagiert viel schneller (im Modell nach 12,5 s statt 150 s zur Hälfte), die Massenabnahme am Ende ist gleich. Nur Teilchen an der Oberfläche des Feststoffs können von Säureteilchen getroffen werden; Pulver hat eine viel größere Oberfläche. [In der Simulation zeigen](?mode=versuch&rx=marmor&c=1&T=20&zer=grob&vary=grain&zer2=fein&vt=3600)

</details>

### Aufgabe 5: Kreuz-Versuch und RGT-Regel

Beim Kreuz-Versuch (c = 0,15 mol/L) verschwindet das Kreuz bei 20 °C nach 19,9 s und bei 30 °C nach 9,5 s. Um welchen Faktor ist die Reaktion schneller? Passt das zur RGT-Regel? [Aufgabe laden](?mode=versuch&rx=thio&ser=T&ct=0.15&vt=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Geschwindigkeit ist proportional zu $1/t$: Faktor $19{,}9\,\text{s} / 9{,}5\,\text{s} \approx 2{,}1$. Das passt zur RGT-Regel (Faktor 2 bis 4 je 10 K). Die ganze Messreihe zeigt: Mit jeden 10 K halbiert sich die Zeit ungefähr (44 s, 20 s, 9,5 s, 4,7 s, 2,5 s). [In der Simulation zeigen](?mode=versuch&rx=thio&ser=T&ct=0.15&vt=3600)

</details>

### Aufgabe 6: Warum wirkt die Temperatur so stark?

Vergleiche in der Teilchenansicht die beiden Kästen bei niedriger und hoher Temperatur. Wie stark steigt die Zahl der Stöße, wie stark die Zahl der wirksamen Stöße? [Aufgabe laden](?mode=teilchen&sc=temp&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Zahl der Stöße steigt nur mäßig (im Modell etwa um den Faktor 1,2), weil die Teilchen etwas schneller sind. Der Anteil der wirksamen Stöße steigt dagegen deutlich (von etwa 5 % auf etwa 13,5 %), weil viel mehr Stöße die Aktivierungsenergie erreichen. Die Geschwindigkeit wächst deshalb etwa um den Faktor 3. [In der Simulation zeigen](?mode=teilchen&sc=temp)

</details>

### Aufgabe 7: Geschwindigkeit bezogen auf verschiedene Stoffe (erhöhtes Niveau)

Beim Zerfall $2\,\text{N}_2\text{O}_5 \rightarrow 4\,\text{NO}_2 + \text{O}_2$ sinkt $c(\text{N}_2\text{O}_5)$ in den ersten 10 Minuten von 1,00 auf 0,689 mol/L. Berechne die mittlere Geschwindigkeit bezogen auf N₂O₅, NO₂ und O₂ und die Reaktionsgeschwindigkeit. [Aufgabe laden](?mode=rate&lvl=vertieft&rr=n2o5&how=mittel&t1=0&t2=10&bez=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$\Delta c(\text{N}_2\text{O}_5)/\Delta t = -0{,}311\,\text{mol/L} / 10\,\text{min} = -0{,}0311\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. Für NO₂ doppelt so viel und positiv: $0{,}0622$; für O₂ ein Viertel davon: $0{,}0156\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. Teilt man durch die Koeffizienten (−2, 4, 1), erhält man für alle Stoffe dieselbe Reaktionsgeschwindigkeit $v = 0{,}0156\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$. [In der Simulation zeigen](?mode=rate&lvl=vertieft&rr=n2o5&how=mittel&t1=0&t2=10&bez=1)

</details>

### Aufgabe 8: Anfangsgeschwindigkeitsmethode (erhöhtes Niveau)

Bei der Verseifung von Ethylethanoat mit Natronlauge (25 °C) wird gemessen: $c(\text{Ester}) = c(\text{OH}^-) = 0{,}02\,\text{mol/L}$: $v_0 = 2{,}64 \cdot 10^{-3}\,\tfrac{\text{mol}}{\text{L} \cdot \text{min}}$; Ester verdoppelt: $5{,}28 \cdot 10^{-3}$; Hydroxid-Ionen verdoppelt: $5{,}28 \cdot 10^{-3}$. Stelle das Geschwindigkeitsgesetz auf und berechne $k$. [Aufgabe laden](?mode=gesetz&lvl=vertieft&gr=ester&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Beide Verdopplungen verdoppeln $v_0$: Ordnung 1 bezüglich Ester und Ordnung 1 bezüglich OH⁻, Gesamtordnung 2. $v = k \cdot c(\text{Ester}) \cdot c(\text{OH}^-)$, $k = 2{,}64 \cdot 10^{-3} / (0{,}02 \cdot 0{,}02) = 6{,}6\,\tfrac{\text{L}}{\text{mol} \cdot \text{min}}$. [In der Simulation zeigen](?mode=gesetz&lvl=vertieft&gr=ester&gs=1&dT=0&plot=inv&show=1)

</details>

### Aufgabe 9: Ordnung ist nicht Koeffizient (erhöhtes Niveau)

Bei der Hydrolyse von tert-Butylchlorid, $(\text{CH}_3)_3\text{CCl} + \text{OH}^- \rightarrow (\text{CH}_3)_3\text{COH} + \text{Cl}^-$, ändert eine Verdopplung von $c(\text{OH}^-)$ die Anfangsgeschwindigkeit nicht. Was folgt daraus? Begründe mit dem Mechanismus. [Aufgabe laden](?mode=gesetz&lvl=vertieft&gr=tbucl&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Ordnung bezüglich OH⁻ ist 0: $v = k \cdot c((\text{CH}_3)_3\text{CCl})$, obwohl OH⁻ in der Gleichung vorkommt. Im ersten, langsamen Schritt spaltet sich das Chlorid-Ion ab (SN1); erst danach reagiert das Carbokation schnell mit OH⁻. Der langsamste Schritt bestimmt die Geschwindigkeit. [In der Simulation zeigen](?mode=gesetz&lvl=vertieft&gr=tbucl&gs=1&dT=0&plot=ln&show=1)

</details>

### Aufgabe 10: Ordnung aus der Auftragung (erhöhtes Niveau)

Für den Zerfall von N₂O₅ ergibt die Auftragung von $\ln c$ gegen $t$ eine Gerade mit der Steigung $-0{,}0372\,\text{min}^{-1}$. Welche Ordnung liegt vor? Berechne $k$ und die Halbwertszeit. [Aufgabe laden](?mode=gesetz&lvl=vertieft&gr=n2o5&gs=1&dT=0&plot=c&show=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Eine Gerade bei $\ln c$ gegen $t$ bedeutet 1. Ordnung: $\ln c = \ln c_0 - k \cdot t$. Also $k = 0{,}0372\,\text{min}^{-1}$ und $t_{1/2} = \ln 2 / k = 18{,}6\,\text{min}$, unabhängig von der Startkonzentration. [In der Simulation zeigen](?mode=gesetz&lvl=vertieft&gr=n2o5&gs=1&dT=0&plot=ln&show=1&hl=1)

</details>

## Lehrplanbezug

Die Reaktionsgeschwindigkeit gehört in fast allen Ländern zur Kinetik in der Oberstufe, oft mit einem Pflichtexperiment. Je nach Lehrplan gehören dazu:

- mittlere und momentane Reaktionsgeschwindigkeit aus Messwerten (Sekante, Tangente)
- Einfluss von Konzentration, Temperatur (RGT-Regel), Zerteilungsgrad und Katalysator; Variablenkontrolle
- Deutung mit der Stoßtheorie: Stoßhäufigkeit, wirksame Stöße, Aktivierungsenergie
- auf erhöhtem Niveau: Geschwindigkeitsgesetz, Reaktionsordnung, Geschwindigkeitskonstante, Halbwertszeit

## Ideen für den Unterricht

- **Realversuch und Simulation zusammen:** Der Kreuz-Versuch ist ein schneller Schülerversuch (Becherglas, Papier mit Kreuz, Stoppuhr). Gruppen messen verschiedene Konzentrationen und tragen $1/t$ gegen $c$ auf; die Simulation liefert eine Vergleichsreihe.
- **Sicherheit:** Schutzbrille. Salzsäure ab 1 mol/L reizend; beim Kreuz-Versuch entsteht Schwefeldioxid (stechender Geruch) – gut lüften, kleine Mengen, Lösungen danach neutralisieren. Wasserstoff aus dem Magnesium-Versuch ist brennbar. Gefährdungsbeurteilung nach den aktuellen Vorgaben der Schule.
- **Vorhersage:** Vor jedem Vergleichsversuch die Kurve von B in das Diagramm skizzieren lassen; danach starten.
- **Alltag:** Lebensmittel im Kühlschrank, Mehlstaubexplosion, Holzspäne zum Anzünden, Brausetablette in warmem und kaltem Wasser.
- **Typische Fehlvorstellungen:**
  - „Die Geschwindigkeit ist während der ganzen Reaktion gleich.“ – Die Kurve wird flacher; die mittleren Geschwindigkeiten in gleichen Abschnitten nehmen ab.
  - „Mit höherer Konzentration oder Temperatur entsteht mehr Produkt.“ – Das Endvolumen bleibt gleich; nur die Zeit ändert sich.
  - „Jeder Zusammenstoß führt zur Reaktion.“ – Nur ein kleiner Teil der Stöße ist wirksam.
  - „Die Temperatur wirkt nur, weil die Teilchen öfter zusammenstoßen.“ – Vor allem steigt der Anteil der wirksamen Stöße.
  - „Die Reaktionsordnung ist der Koeffizient in der Gleichung.“ – N₂O₅ zerfällt nach 1. Ordnung; tert-Butylchlorid hat Ordnung 0 bezüglich OH⁻.
  - „Beim Vergleich darf man mehrere Dinge gleichzeitig ändern.“ – Variablenkontrolle.
- **Weiterführend:** Aktivierungsenergie und Arrhenius-Gleichung, Katalyse, chemisches Gleichgewicht als Gleichheit von Hin- und Rückreaktionsgeschwindigkeit.
