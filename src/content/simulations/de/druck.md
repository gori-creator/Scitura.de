## Worum geht es?

**Druck** sagt, wie stark eine Kraft auf eine Fläche wirkt:

$$
p = \frac{F}{A} \qquad [p] = 1\,\frac{\text{N}}{\text{m}^2} = 1\,\text{Pa} \;(\text{Pascal})
$$

Gebräuchlich sind auch $1\,\text{hPa} = 100\,\text{Pa}$ und $1\,\text{bar} = 100\,000\,\text{Pa}$.

### Kraft auf großer oder kleiner Fläche

Dieselbe Gewichtskraft erzeugt auf kleiner Fläche einen großen Druck. Ein Stöckelschuhabsatz drückt stärker in den Boden als ein Elefantenfuß; Schneeschuhe und Ski verteilen das Gewicht, damit man nicht einsinkt. Umgekehrt nutzt man kleine Flächen, wenn man großen Druck will: Messerschneide, Nadelspitze, Reißzwecke.

**Kraft und Druck sind nicht dasselbe.** Die Kraft sagt, wie stark insgesamt gedrückt wird (in Newton). Der Druck sagt, wie viel davon auf jedes Stück Fläche entfällt (in Pascal). Ein Vergleich mit gerundeten Richtwerten:

| Körper | Kraft | Fläche | Druck |
|---|---|---|---|
| Mensch auf Absätzen | 700 N | 4 cm² | ≈ 1750 kPa |
| Elefant (5 t) auf vier Füßen | ≈ 49 kN | 0,48 m² | ≈ 102 kPa |
| Mensch in Turnschuhen | 700 N | 300 cm² | ≈ 23 kPa |
| Mensch auf Ski | 700 N | 3200 cm² | ≈ 2,2 kPa |

Der Elefant drückt mit der 70-fachen Kraft, der Absatz aber mit dem 17-fachen Druck.

### Mit oder ohne Luftdruck?

Die Luft drückt immer mit. Man muss deshalb sagen, welcher Druck gemeint ist:

- **Gesamtdruck** (absoluter Druck): mit Luftdruck, in 10 m Wassertiefe etwa 2 bar.
- **Überdruck** oder **Schweredruck**: ohne Luftdruck, also nur der Unterschied zur Luft, in 10 m Tiefe etwa 1 bar. So zeigen es der Reifendruckprüfer, der Wasserturm und das Blutdruckmessgerät.
- **Unterdruck**: Der Druck liegt unter dem Luftdruck, ist aber immer noch größer als null.

Ein Reifen mit „2,4 bar“ hat innen also einen Gesamtdruck von etwa 3,4 bar.

### Hydraulische Presse

In einer eingeschlossenen Flüssigkeit ist der Druck **überall gleich groß**. Drückt man mit der Kraft $F_1$ auf einen kleinen Kolben (Fläche $A_1$), wirkt auf den großen Kolben

$$
F_2 = p \cdot A_2 = F_1 \cdot \frac{A_2}{A_1}
$$

Die Kraft wird verstärkt – aber nichts ist umsonst: Der große Kolben bewegt sich nur um einen Bruchteil des Weges. So funktionieren Wagenheber, Bagger und Bremsen.

Beim **Pumpen** sieht man das genau: Jeder Hub drückt den kleinen Kolben um $s_1$ hinunter, der große steigt nur um $s_2 = s_1 \cdot \frac{A_1}{A_2}$. Die Arbeit ist auf beiden Seiten gleich: $F_1 \cdot s_1 = F_2 \cdot s_2$. Man braucht also viele Hübe, um ein Auto merklich anzuheben.

### Schweredruck im Wasser

Das Wasser über einem Tauchroboter (oder einem Taucher) drückt mit seinem Gewicht. Der **Schweredruck** wächst gleichmäßig mit der Tiefe:

$$
p = \rho \cdot g \cdot h
$$

Alle 10 m Wassertiefe kommt etwa 1 bar dazu. Der Druck wirkt von **allen Seiten** gleich. Meerwasser ist etwas dichter (etwa 1025 statt 1000 kg/m³), darum ist der Schweredruck dort bei gleicher Tiefe etwas größer. Warum ein Körper im Wasser Auftrieb bekommt, zeigt [Dichte, Schwimmen und Auftrieb](../dichte-schwimmen-auftrieb/); was passiert, wenn Wasser strömt, zeigt [Strömung](../stroemung-bernoulli-tragfluegel/).

### Verbundene Gefäße und Wasserturm

Gießt man Wasser in Gefäße verschiedener Form, die gleich hoch gefüllt sind, ist der Druck am Boden **überall gleich** – egal, ob es eine schmale Röhre, ein Eimer oder eine weite Schüssel ist. Das überrascht, weil in der Schüssel viel mehr Wasser ist. Man nennt es das **hydrostatische Paradoxon**: Es zählt nur die Höhe $h$ der Wassersäule, $p = \rho \cdot g \cdot h$.

Darum steht ein **Wasserturm** auf einer Anhöhe. Sein Wasserspiegel bestimmt den Druck in allen Leitungen: Ein Hahn, der 30 m tiefer liegt, hat einen Überdruck von etwa 3 bar. Je höher ein Stockwerk, desto schwächer der Strahl – und über dem Wasserspiegel kommt gar nichts mehr. Hochhäuser brauchen deshalb eigene Pumpen.

### Luftdruck

Auch die Luft hat ein Gewicht. Auf Meereshöhe drückt sie mit etwa $1013\,\text{hPa}$. Je höher man steigt, desto weniger Luft liegt darüber; auf etwa 5,5 km Höhe ist der Druck nur noch halb so groß. Wie Druck, Volumen und Temperatur eines Gases zusammenhängen, zeigen die [Gasgesetze](../../waermelehre/gasgesetze/).

### Druck messen: Barometer und Magdeburger Halbkugeln

Evangelista Torricelli füllte 1643 ein Glasrohr mit Quecksilber und stellte es umgekehrt in eine Schale. Die Säule sank auf etwa **760 mm** – darüber blieb fast ein Vakuum. Der Luftdruck auf die Schale hält die Säule: $p = \rho \cdot g \cdot h$. Mit Wasser bräuchte man ein über **10 m** langes Rohr.

Otto von Guericke pumpte 1656 die Luft aus zwei aufeinandergelegten Halbkugeln. Zwei Pferdegespanne bekamen sie nicht auseinander: Der Luftdruck drückt mit $F = \Delta p \cdot \pi \cdot r^2$ – bei $r = 25\,\text{cm}$ rund **20 000 N**, so viel wie die Gewichtskraft von zwei Tonnen. Maßgeblich ist die Kreisfläche, nicht die Kugeloberfläche.

### Wind als Druckausgleich

Unterschiedlich warme Flächen erwärmen die Luft verschieden stark. Über dem wärmeren Gebiet steigt Luft auf, am Boden entsteht ein **Tiefdruckgebiet**. Aus dem **Hoch** strömt Luft nach: Wind ist ein Ausgleich von Druckunterschieden. An der Küste weht deshalb tagsüber Seewind, nachts Landwind.

### Alltag: Trinken mit dem Strohhalm

Wer am Strohhalm „saugt“, zieht das Getränk nicht hoch. Er vergrößert den Mundraum und senkt so den Druck im Mund. Der äußere Luftdruck drückt dann die Flüssigkeit im Halm nach oben – so hoch, bis der Schweredruck der Säule den Unterdruck ausgleicht: h = Δp / (ρ · g). Mit etwa 100 hPa Unterdruck schafft man rund einen Meter Wasser. Selbst eine perfekte Pumpe hebt Wasser durch Saugen höchstens etwa 10 m.

### Alltag: Blutdruck im Körper

Auch das Blut in den Adern bildet eine Flüssigkeitssäule. Beim Stehen ist der Blutdruck an den Füßen um rund 100 mmHg höher als am Herzen, im Kopf etwas niedriger. Darum misst man den Blutdruck am Oberarm, etwa auf Herzhöhe. Die Einheit mmHg stammt vom Quecksilber-Barometer: 1 mmHg ≈ 133 Pa.

### Was das Modell vereinfacht

- Die Auflageflächen und die Werte zum Elefanten sind gerundete Richtwerte; in Wirklichkeit verteilt sich die Kraft ungleich.
- Die hydraulische Presse rechnet ohne Reibung, ohne Gewicht der Kolben und mit einer Flüssigkeit, die sich nicht zusammendrücken lässt. Wie beim [Hebelgesetz](../hebelgesetz/) gewinnt man Kraft und verliert Weg; die Energie bleibt erhalten (siehe [Energieerhaltung](../energieerhaltung-achterbahn/)).
- Im Wasser ist die Dichte in jeder Tiefe gleich.
- Die Höhenformel rechnet mit gleicher Temperatur in allen Höhen. Auf hohen Bergen weichen die Werte um einige Prozent ab; die Siedetemperatur ist eine Näherung.
- Land- und Seewind sind stark vereinfacht; die Temperaturen sind Beispielwerte.
- Der Blutdruck wird wie in einer ruhenden Flüssigkeit gerechnet, ohne Strömung und ohne die Muskeln der Gefäße.

## Ausprobieren

- [Strohhalm 25 cm](?mode=halm&hdp=40&hl=25&hfl=wasser) und [Strohhalm 2 m](?mode=halm&hdp=100&hl=200&hfl=wasser): Wie lang darf ein Strohhalm höchstens sein?
- [Blutdruck an den Füßen](?mode=blut&bsys=120&bmh=-120&bliegt=0) und [Arm hochgestreckt](?mode=blut&bsys=120&bmh=50&bliegt=0): Wo ist der Druck am größten?
- [Stöckelschuh](?mode=auflage&flaeche=absatz), [Schneeschuh](?mode=auflage&flaeche=schneeschuh) und [Ski](?mode=auflage&flaeche=ski): Vergleiche die Drücke mit dem Elefanten.
- [Tauchen im Meer](?mode=wasser&h=20&salz=1): Wie viel mehr ist es als im Süßwasser?
- [Auto heben](?mode=hydraulik&F1=100&d1=2&d2=20): Wie ändert sich $F_2$, wenn du den großen Durchmesser verdoppelst?
- [Tauchen](?mode=wasser&h=10): Wie groß ist der Druck in 10 m Tiefe?
- [Zugspitze](?mode=luft&hoehe=2962) und [Mount Everest](?mode=luft&hoehe=8849).
- [Seewind](?mode=wind&tag=1) und [Landwind](?mode=wind&tag=0).
- [Pumpen](?mode=hydraulik&F1=100&d1=2&d2=20): Drücke „10 Hübe“. Wie hoch steigt das Auto? Vergleiche mit [gleich großen Kolben](?mode=hydraulik&F1=100&d1=10&d2=10).
- [Hydrostatisches Paradoxon](?mode=gefaesse&gv=form&fh=30): Ändere die Füllhöhe. In welchem Gefäß ist der Druck am Boden am größten?
- [Wasserturm](?mode=gefaesse&gv=turm&th=40) und [zu niedriger Turm](?mode=gefaesse&gv=turm&th=20): In welchem Stock kommt noch Wasser?
- [Barometer](?mode=messen&mv=baro&pa=1013) und [Sturmtief](?mode=messen&mv=baro&pa=960): Wie weit sinkt die Quecksilbersäule?
- [Magdeburger Halbkugeln](?mode=messen&mv=magde&r=25&pin=50): Wie ändert sich die Kraft, wenn du mehr Luft hineinlässt?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf zwei Niveaus, zum Rechnen und zum Überlegen.

## Aufgaben

**1. Stöckelschuh.** Eine Person (700 N) steht nur auf zwei Absätzen mit zusammen 4 cm². Wie groß ist der Druck? Vergleiche mit Turnschuhen (300 cm²). [Aufgabe laden](?mode=auflage&F=700&flaeche=absatz&_hide=1)

<details><summary>Lösung anzeigen</summary>

$p = \frac{700\,\text{N}}{0{,}0004\,\text{m}^2} = 1\,750\,000\,\text{Pa} = 17{,}5\,\text{bar}$. Mit Turnschuhen: $p = \frac{700\,\text{N}}{0{,}03\,\text{m}^2} \approx 23\,\text{kPa}$ – 75-mal weniger.

</details>

**2. Wagenheber.** Am kleinen Kolben (Durchmesser 2 cm) drückt man mit 100 N. Der große Kolben hat 20 cm Durchmesser. Welche Kraft wirkt dort? [Aufgabe laden](?mode=hydraulik&F1=100&d1=2&d2=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Durchmesser ist 10-mal so groß, die Fläche also 100-mal. $F_2 = 100 \cdot 100\,\text{N} = 10\,000\,\text{N}$ – genug für ein Auto. Dafür muss man den kleinen Kolben 100-mal so weit bewegen.

</details>

**3. Tauchen.** Welcher Druck herrscht in 25 m Süßwassertiefe (Luftdruck 1,013 bar)? [Aufgabe laden](?mode=wasser&h=25&_hide=1)

<details><summary>Lösung anzeigen</summary>

$p = 1{,}013\,\text{bar} + \frac{1000 \cdot 9{,}81 \cdot 25}{100\,000}\,\text{bar} \approx 1{,}013\,\text{bar} + 2{,}45\,\text{bar} \approx 3{,}47\,\text{bar}$.

</details>

**4. Auf dem Berg.** Wie groß ist der Luftdruck auf der Zugspitze (2962 m)? Warum kocht Wasser dort schon bei etwa 90 °C? [Aufgabe laden](?mode=luft&hoehe=2962&_hide=1)

<details><summary>Lösung anzeigen</summary>

Etwa $712\,\text{hPa}$, also rund 70 % des Drucks auf Meereshöhe. Bei kleinerem Luftdruck können die Wasserteilchen leichter entweichen, die Siedetemperatur sinkt.

</details>

**5. Wasserturm.** Der Wasserspiegel eines Wasserturms liegt 40 m über dem Boden. Wie groß ist der Überdruck an einem Hahn im Erdgeschoss, wie groß im 3. Stock (10 m hoch)? [Aufgabe laden](?mode=gefaesse&gv=turm&th=40&_hide=1)

<details><summary>Lösung anzeigen</summary>

Erdgeschoss: $p = 1000 \cdot 9{,}81 \cdot 40\,\text{Pa} \approx 3{,}9\,\text{bar}$. Im 3. Stock fehlen 10 m: $p = 1000 \cdot 9{,}81 \cdot 30\,\text{Pa} \approx 2{,}9\,\text{bar}$.

</details>

**6. Magdeburger Halbkugeln.** Halbkugeln mit $r = 25\,\text{cm}$ werden luftleer gepumpt. Mit welcher Kraft drückt der Luftdruck ($1013\,\text{hPa}$) sie zusammen? [Aufgabe laden](?mode=messen&mv=magde&r=25&pin=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$A = \pi \cdot (0{,}25\,\text{m})^2 \approx 0{,}196\,\text{m}^2$, $F = 101\,300\,\text{Pa} \cdot 0{,}196\,\text{m}^2 \approx 19\,900\,\text{N}$.

</details>

## Ideen für den Unterricht

- **Versuch:** Zwei Spritzen verschiedener Größe mit einem Schlauch verbinden und die Kräfte vergleichen.
- **Versuch:** Mit Millimeterpapier die eigene Schuhfläche abschätzen, das Gewicht messen und den Auflagedruck berechnen.
- **Alltag:** Warum knacken die Ohren beim Tauchen oder im Flugzeug? Warum sind Staudämme unten dicker?
- **Versuch:** Ein Glas randvoll mit Wasser füllen, eine Postkarte darauflegen und umdrehen – der Luftdruck hält die Karte.
- **Häufiger Fehler:** Mehr Wasser bedeutet nicht mehr Druck am Boden – nur die Höhe zählt.
- **Wetter:** Eine Wetterkarte mit Hoch- und Tiefdruckgebieten deuten – wohin weht der Wind?
