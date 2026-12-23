## Worum geht es?

Die Erde bekommt ihre Energie fast nur von der **Sonne**. Bleibt ihre Temperatur gleich, muss sie im Mittel genauso viel Energie wieder abgeben, wie sie aufnimmt. Ins Weltall geht das nur durch **Strahlung**. Diese Seite verfolgt die Energie Schritt für Schritt: erst ohne Lufthülle, dann mit einer Luftschicht, dann mit den einzelnen Gasen.

Alle Energieströme sind Mittelwerte in Watt pro Quadratmeter Erdoberfläche, über Tag und Nacht und alle Breiten gemittelt.

### Sonne ein: Warum geteilt durch 4?

Senkrecht zu den Sonnenstrahlen kommen oberhalb der Lufthülle etwa $S = 1361\,\tfrac{\text{W}}{\text{m}^2}$ an (**Solarkonstante**). Die Erde fängt davon nur so viel auf wie eine Kreisscheibe mit der Fläche $\pi R^2$. Verteilt wird die Energie aber auf die ganze Kugeloberfläche $4\pi R^2$. Im Mittel bleibt also

$$
\frac{S}{4} = \frac{1361}{4} \approx 340\,\tfrac{\text{W}}{\text{m}^2}
$$

### Reflexion: die Albedo

Wolken, Eis, Schnee und helle Böden werfen einen Teil des Sonnenlichts sofort zurück. Dieser Anteil heißt **Albedo** $a$. Für die ganze Erde ist $a \approx 0{,}30$. Aufgenommen werden $(1-a)\cdot\frac{S}{4} \approx 238\,\tfrac{\text{W}}{\text{m}^2}$. Ozean und Wald sind dunkel und nehmen viel auf, frischer Schnee wirft den größten Teil zurück.

### Wärmestrahlung aus: das Gleichgewicht

Ein warmer Körper strahlt umso stärker, je heißer er ist. Für einen idealen Strahler gilt das **Stefan-Boltzmann-Gesetz** $P/A = \sigma T^4$ mit $\sigma \approx 5{,}67\cdot10^{-8}\,\tfrac{\text{W}}{\text{m}^2\,\text{K}^4}$. Im Gleichgewicht ist aufgenommen gleich abgestrahlt:

$$
(1-a)\cdot\frac{S}{4} = \sigma T^4 \quad\Rightarrow\quad T \approx 255\,\text{K} \approx -19\,°\text{C}
$$

Gemessen wird für die Erde aber eine Mitteltemperatur von rund 15 °C. Der Unterschied von gut 30 Grad ist der **natürliche Treibhauseffekt**.

### Die Luft als Schicht

Sonnenlicht kommt fast ungehindert durch die Luft. Die Wärmestrahlung des Bodens wird dagegen zu einem großen Teil von **Treibhausgasen** aufgenommen. Das Modell fasst die Lufthülle in einer einzigen Schicht zusammen, die den Anteil $\varepsilon$ der Bodenstrahlung aufnimmt. Die Schicht wird dadurch warm und strahlt selbst, **nach oben und nach unten gleich viel**. Die Strahlung nach unten heißt **Gegenstrahlung**. Aus der Bilanz an jeder Grenze folgt

$$
T_\text{Boden} = T_\text{eff}\cdot\left(\frac{2}{2-\varepsilon}\right)^{1/4}
$$

| Anteil $\varepsilon$ | Temperatur am Boden | Bedeutung |
| --- | --- | --- |
| 0 | 255 K (−19 °C) | keine Treibhausgase |
| 0,78 | 288 K (15 °C) | passt zur heutigen Mitteltemperatur |
| 1 | 303 K (30 °C) | die Schicht nimmt alles auf |

Der Wert 0,78 ist nicht gemessen, sondern so gewählt, dass das Modell die heutige Temperatur trifft. Bei ihm strahlt der Boden $390\,\tfrac{\text{W}}{\text{m}^2}$ ab: 238 von der Sonne und 152 aus der Gegenstrahlung. Nach oben gehen $86 + 152 = 238\,\tfrac{\text{W}}{\text{m}^2}$ ins All, die Bilanz stimmt also oben wie unten.

**Kein Spiegel:** Treibhausgase werfen die Strahlung nicht einfach zurück. Sie nehmen sie auf, erwärmen sich und strahlen neu ab. Die Simulation zeigt zum Vergleich die falsche Spiegel-Vorstellung: Sie ergäbe bei $\varepsilon = 0{,}78$ fast 100 °C am Boden.

### Welches Gas nimmt was auf?

Die Sonne (rund 5772 K) strahlt am stärksten bei etwa 0,5 µm, die Erde (rund 288 K) bei etwa 10 µm. Das beschreibt das **Wiensche Verschiebungsgesetz** $\lambda_\text{max} = b/T$ mit $b \approx 2898\,\mu\text{m K}$. Weil beide Bereiche kaum überlappen, kann die Luft für das eine durchsichtig und für das andere undurchsichtig sein.

- **Wasserdampf** (H₂O) nimmt in breiten Bereichen auf.
- **Kohlenstoffdioxid** (CO₂) wirkt vor allem um 15 µm.
- **Methan** (CH₄) um 7,7 µm, **Ozon** (O₃) um 9,6 µm und im Ultravioletten.
- **Stickstoff und Sauerstoff**, zusammen rund 99 % der trockenen Luft, nehmen Wärmestrahlung praktisch nicht auf.
- Zwischen etwa 8 und 13 µm liegt das **atmosphärische Fenster**: Dort gelangt viel Strahlung direkt ins All.

Die Balken in der Simulation sind ein vereinfachtes Schema. Echte Spektren bestehen aus sehr vielen feinen Linien.

### Mehr CO₂

Der CO₂-Anteil lag vor der Industrialisierung bei etwa 280 ppm (Millionstel), Anfang der 2020er Jahre bei rund 420 ppm. Die zusätzliche Störung der Strahlungsbilanz, der **Strahlungsantrieb**, lässt sich näherungsweise berechnen:

$$
\Delta F \approx 5{,}35 \cdot \ln\frac{c}{c_0}\;\tfrac{\text{W}}{\text{m}^2}
$$

Der Zusammenhang ist **logarithmisch**: Jede Verdopplung bringt dieselbe zusätzliche Stufe. Wie viel wärmer es bei einer Verdopplung langfristig wird, heißt **Klimaempfindlichkeit**. Der Weltklimarat (IPCC, 6. Sachstandsbericht) nennt als wahrscheinlichen Bereich 2,5 bis 4 °C, als beste Schätzung 3 °C. Die Simulation zeigt nur den Zustand, der sich nach sehr langer Zeit einstellt. Sie ist keine Vorhersage für ein bestimmtes Jahr.

Man muss zwei Dinge auseinanderhalten: Der **natürliche** Treibhauseffekt (rund 33 Grad) macht die Erde bewohnbar. Der **zusätzliche** Effekt entsteht durch Gase, die der Mensch dazubringt, vor allem beim Verbrennen von Kohle, Öl und Gas.

### Rückkopplungen

Eine Erwärmung verändert die Erde, und das wirkt wieder auf die Temperatur.

- **Wasserdampf:** Warme Luft kann mehr davon aufnehmen. Das verstärkt die Erwärmung.
- **Eis und Albedo:** Schmilzt Eis, wird die Oberfläche dunkler. Das verstärkt ebenfalls.
- **Wolken:** Sie können in beide Richtungen wirken. Ihr Beitrag ist am unsichersten.
- **Stärkere Abstrahlung:** Eine wärmere Erde strahlt mehr ab. Diese dämpfende Wirkung begrenzt alles.

Bringt jede Runde das $f$-Fache der vorigen dazu, so ist die Summe für $f<1$ endlich:

$$
\Delta T = \Delta T_0\,(1 + f + f^2 + \dots) = \frac{\Delta T_0}{1-f}
$$

Die Zahlen für $f$ in der Simulation sind grobe Richtwerte (Entwurf), keine Messwerte. Sie sind so gewählt, dass aus etwa 1,15 °C ohne Rückkopplung rund 3 °C je Verdopplung werden.

### Gewächshaus und Planeten

Ein **Gewächshaus** wird vor allem warm, weil das Dach die erwärmte Luft festhält. In der Atmosphäre gibt es kein Dach. Der Name „Treibhauseffekt“ ist also nur ein Bild, die Ursache ist eine andere. Beim Vergleich der Himmelskörper zeigt sich: Die **Venus** ist mit ihrer dichten CO₂-Hülle am Boden viel heißer, als ihre Sonneneinstrahlung erwarten lässt. Der **Mars** hat zwar fast nur CO₂, aber so wenig Luft, dass der Effekt klein bleibt. Der **Mond** hat keine Luft; die Temperatur schwankt extrem.

Mehr zur Übertragung von Wärme steht bei [Wärmeleitung, Wärmeströmung, Wärmestrahlung](../../../physik/waermelehre/waermeleitung-stroemung-strahlung/), zum Spektrum bei [Elektromagnetisches Spektrum](../../../physik/schwingungen-und-wellen/elektromagnetisches-spektrum/), zur Stromerzeugung bei [Energieversorgung](../../../physik/elektrizitaetslehre/energieversorgung-kraftwerke-strommix/).

## Grenzen der Modelle

- Die Lufthülle ist in Wirklichkeit keine dünne Schicht: Temperatur und Druck ändern sich mit der Höhe.
- Wärme wird auch durch aufsteigende Luft und Verdunstung nach oben getragen. Das fehlt im Schichtmodell.
- Die Albedo ist für die ganze Erde gleich, Wolken und Jahreszeiten fehlen.
- Die Ozeane speichern viel Wärme. Darum folgt die Temperatur einer Änderung erst mit großer Verzögerung.
- Die Werte für Planeten und Mond sind gerundet; beim Mond ist der Vergleichswert ein Mittel am Äquator.

## Ausprobieren

- [Erde ohne Atmosphäre](?mode=bilanz&alb=0.3): Verfolge die Zahlen von der Solarkonstante bis zur Temperatur.
- [Schneeball](?mode=bilanz&alb=0.6): Wie stark kühlt eine helle Erde ab?
- [Heutige Schicht](?mode=schicht&eps=0.78): Prüfe an jeder Grenze, ob hinein gleich hinaus ist.
- [Spiegel-Vorstellung](?mode=schicht&eps=0.78&mir=1): Warum passt sie nicht zur Messung?
- [Atmosphärisches Fenster](?mode=gase&lam=11): Welches Gas wirkt dort?
- [Gewächshaus mit offenem Fenster](?mode=vergleich&vt=haus&dach=1): Was passiert mit der Luft?
- [Aufgaben üben](?mode=ueben&qn=1): Zwölf Arten auf zwei Niveaus.

## Aufgaben

**1. Erde ohne Lufthülle.** Berechne die Gleichgewichtstemperatur für $a = 0{,}30$ und $S = 1361\,\tfrac{\text{W}}{\text{m}^2}$. [Aufgabe laden](?mode=bilanz&alb=0.3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Aufgenommen werden $0{,}7 \cdot 340{,}25 \approx 238\,\tfrac{\text{W}}{\text{m}^2}$. Aus $\sigma T^4 = 238$ folgt $T = \sqrt[4]{238 / (5{,}67\cdot10^{-8})}\,\text{K} \approx 255\,\text{K}$, also rund −19 °C.

</details>

**2. Mehr Strahlung vom Boden als von der Sonne?** Im Modell mit $\varepsilon = 0{,}78$ strahlt der Boden $390\,\tfrac{\text{W}}{\text{m}^2}$ ab, nimmt aber nur $238\,\tfrac{\text{W}}{\text{m}^2}$ Sonnenlicht auf. Woher kommt der Rest? [Aufgabe laden](?mode=schicht&eps=0.78&_hide=1)

<details><summary>Lösung anzeigen</summary>

Aus der Gegenstrahlung: $238 + 152 = 390$. Dabei entsteht keine Energie. Sie geht mehrmals zwischen Boden und Luft hin und her, bevor sie das All erreicht. Oben verlassen genau 238 W/m² die Erde.

</details>

**3. Etwas mehr Aufnahme.** Um wie viel Grad wird der Boden wärmer, wenn $\varepsilon$ von 0,78 auf 0,82 steigt? [Aufgabe laden](?mode=schicht&eps=0.82&_hide=1)

<details><summary>Lösung anzeigen</summary>

Von 14,9 °C auf 17,3 °C, also um rund 2,4 Grad.

</details>

**4. Verdopplung von CO₂.** Berechne den Strahlungsantrieb für 560 ppm statt 280 ppm. [Aufgabe laden](?mode=co2&c=560&ecs=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta F = 5{,}35 \cdot \ln 2 \approx 3{,}7\,\tfrac{\text{W}}{\text{m}^2}$. Bei einer Klimaempfindlichkeit von 3 °C wird es im Endzustand 3 °C wärmer. Bei 1120 ppm (zweite Verdopplung) kommen noch einmal 3,7 W/m² dazu.

</details>

**5. Verstärkung.** Ohne Rückkopplung wären es 1,15 °C, jede Runde bringt das 0,64-Fache der vorigen dazu. Wie groß ist die Summe? [Aufgabe laden](?mode=rueck&fw=0.4&fi=0.11&fc=0.13&it=12&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta T = 1{,}15\,°\text{C} / (1 - 0{,}64) \approx 3{,}2\,°\text{C}$. Die Zuwächse werden immer kleiner, die Summe bleibt endlich.

</details>

**6. Venus.** Die Venus erhält etwa 2601 W/m² und hat die Albedo 0,77. Berechne ihre Gleichgewichtstemperatur und vergleiche mit den gemessenen 737 K. [Aufgabe laden](?mode=vergleich&vt=planeten&ort=venus&_hide=1)

<details><summary>Lösung anzeigen</summary>

Aufgenommen: $0{,}23 \cdot 2601 / 4 \approx 150\,\tfrac{\text{W}}{\text{m}^2}$, das ergibt etwa 227 K. Gemessen sind 737 K, rund 510 K mehr. Verantwortlich ist vor allem die sehr dichte CO₂-Atmosphäre zusammen mit den Wolken.

</details>

## Ideen für den Unterricht

- **„Der Treibhauseffekt ist nur schlecht.“** Erst die Erde ohne Lufthülle berechnen lassen, dann natürlichen und zusätzlichen Effekt an der Skala vergleichen.
- **„Das Ozonloch ist die Ursache.“** Bei den Gasen zeigen, wo Ozon wirkt: vor allem im Ultravioletten, das nur wenig Energie zur Bilanz beiträgt. Ozonloch und Erwärmung sind zwei verschiedene Probleme.
- **„CO₂ reflektiert wie ein Spiegel.“** Zwischen den beiden Vorstellungen umschalten und die Ergebnisse mit der Messung vergleichen.
- **„Wie im Gewächshaus.“** Offenes und geschlossenes Dach vergleichen und die Tabelle besprechen.
- **„So wenig CO₂ kann nichts bewirken.“** Das Punktefeld zeigt den kleinen Anteil. Trotzdem stehen über jedem Quadratmeter mehrere Kilogramm CO₂, und die übrigen 99 % nehmen Wärmestrahlung kaum auf.
- **Modellkritik:** Sammeln, was dem Schichtmodell fehlt, und begründen, warum es trotzdem die Grundidee zeigt.
