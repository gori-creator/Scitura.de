---
description: Natürliche Selektion ausprobieren. Als Vogel Birkenspanner jagen, Anteile über 40 Generationen verfolgen, Antibiotikaresistenz, stabilisierende, gerichtete und aufspaltende Selektion, Gendrift und Aufgaben.
---

## Worum geht es?

**Natürliche Selektion** bedeutet: Manche Lebewesen haben häufiger Nachkommen als andere, weil sie sich in erblichen Merkmalen unterscheiden. Dadurch ändern sich die Anteile der Varianten in einer **Population** von Generation zu Generation.

Drei Bedingungen gehören dazu:

1. **Variation:** Die Lebewesen unterscheiden sich.
2. **Vererbung:** Der Unterschied wird an Nachkommen weitergegeben.
3. **Unterschiedlicher Fortpflanzungserfolg:** Eine Variante überlebt in dieser Umwelt häufiger oder hat mehr Nachkommen.

Neue Varianten entstehen durch zufällige **Mutationen**, nicht auf Bedarf. Selektion wählt nur unter dem aus, was schon da ist. Kein einzelnes Tier passt sich dabei an, und Selektion hat kein Ziel.

### Der Birkenspanner

Der Birkenspanner ist ein Nachtfalter mit einer hellen und einer dunklen Form. Die dunkle Farbe beruht auf einem **dominanten** Allel. In der Zeit der Kohleheizungen und Fabriken wurden in England viele Baumstämme rußig, und dunkle Falter wurden dort häufig. Seit die Luft sauberer ist, sind helle Falter wieder in der Mehrheit. Versuche mit freigelassenen Faltern zeigten, dass Vögel auffällige Falter häufiger fressen.

### Rechnen mit Allelen

Ist $p$ die Häufigkeit des dunklen Allels und $q = 1 - p$ die des hellen, dann sind nach **Hardy-Weinberg** $q^2$ der Falter hell und $1 - q^2$ dunkel. Überleben helle Falter mit der Wahrscheinlichkeit $w_h$ und dunkle mit $w_d$, gilt für die nächste Generation:

$$p' = \frac{w_d \cdot p}{w_d \cdot (1 - q^2) + w_h \cdot q^2}$$

Wie Allele vererbt werden, zeigt die Simulation [Mendelsche Regeln](../../genetik/mendelsche-regeln/).

### Antibiotikum und Resistenz

Unter sehr vielen Bakterien sind manchmal einige durch eine zufällige Veränderung **resistent**, schon bevor sie mit dem Mittel in Kontakt kommen. Ein Antibiotikum tötet die empfindlichen Bakterien. Die resistenten bleiben übrig und vermehren sich.

### Formen der Selektion

| Form | im Vorteil | Folge |
|---|---|---|
| stabilisierend | mittlere Werte | Verteilung wird schmaler |
| gerichtet | ein Ende | Mittelwert verschiebt sich |
| aufspaltend | beide Enden | zwei Gipfel entstehen |

Ein bekanntes Beispiel sind Grundfinken auf den Galápagos-Inseln: Nach einer Dürre 1977 gab es vor allem große, harte Samen. Tiere mit hohem Schnabel überlebten häufiger, und auch ihre Nachkommen hatten im Mittel höhere Schnäbel.

### Zufall: Gendrift

Häufigkeiten ändern sich auch ohne Vorteil, allein durch Zufall. Das heißt **Gendrift**. Sie wirkt in kleinen Populationen stark und in großen kaum.

## Bedienung

- **Räuber spielen:** 15 Falter antippen, die dir zuerst auffallen, dann folgt die nächste Generation. „Vogel jagt für dich“ übernimmt das.
- **Generationen:** Überleben beider Farben mit den Reglern einstellen, im Diagramm ziehen oder den Verlauf starten. Die Umwelt kann mittendrin wechseln, dann tauschen beide Werte.
- **Antibiotikum:** die drei Phasen antippen und mit und ohne Mittel vergleichen. Die Zahl resistenter Zellen am Start ist einstellbar.
- **Formen der Selektion:** eine Form wählen und die Generationen laufen lassen.
- **Zufall:** 10, 50 oder 500 Tiere je Insel wählen, mit „Neu würfeln“ wiederholen.
- **Üben:** zwölf Arten von Aufgaben auf zwei Niveaus.

## Modellgrenzen

- Die Falter sitzen hier offen und dicht am Stamm. In der Natur ruhen sie einzeln und oft weiter oben an Ästen.
- Die Überlebenswerte sind **Modellwerte**, keine Messwerte. Beim Birkenspanner spielen auch Zuwanderung und die Lebensdauer eine Rolle.
- Die Rechnung nimmt ein Gen, getrennte Generationen und zufällige Paarung an.
- Der Vogel im Modell findet auffällige Falter viermal so leicht wie getarnte. Auch diese Zahl ist gewählt.
- In der Schale steht eine gezeichnete Zelle für sehr viele. Der Anteil resistenter Zellen ist in Wirklichkeit meist viel kleiner, und nicht jede empfindliche Zelle stirbt sofort. Manche Bakterien geben Resistenzen auch untereinander weiter.
- Ohne Mittel haben resistente Bakterien hier weder Vorteil noch Nachteil.
- Bei den Schnäbeln wird die Höhe unverändert vererbt. In Wirklichkeit hängt sie von vielen Genen und auch von der Umwelt ab.
- Die Farben der Bakterien und Käfer sind Modellfarben.

## Ausprobieren

1. Jage am hellen Stamm und danach am dunklen. Welche Farbe wird jeweils häufiger? [Beispiel laden](?mode=jagd&stamm=hell)
2. Die Stämme werden in Generation 20 wieder hell. Was geschieht mit den dunklen Faltern? [Beispiel laden](?mode=verlauf&w=20)
3. Starte ohne dunkles Allel. Warum hilft den Faltern der Vorteil nicht? [Beispiel laden](?mode=verlauf&p=0)
4. Würfle mehrmals bei 10 Tieren je Insel. Auf wie vielen Inseln verschwindet eine Farbe? [Beispiel laden](?mode=drift&nd=10)

## Aufgaben

### Aufgabe 1: Richtig ausgedrückt

Jemand sagt: „Die Falter wurden dunkel, um sich zu tarnen.“ Verbessere den Satz. [Aufgabe laden](?mode=jagd&stamm=dunkel&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Zum Beispiel: „Dunkle Falter wurden seltener gefressen und hatten mehr Nachkommen. Deshalb stieg ihr Anteil.“ Kein Falter ändert seine Farbe, und es gibt keine Absicht.

</details>

### Aufgabe 2: Vorhersage

Helle Falter überleben zu 60 %, dunkle zu 100 %. Skizziere, wie sich der Anteil dunkler Falter entwickelt. [Aufgabe laden](?mode=verlauf&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Der Anteil steigt erst langsam, dann schnell, dann wieder langsam: etwa 10 % am Start, 42 % nach 4 Generationen und 85 % nach 10. Er erreicht 100 % nicht ganz, weil das helle Allel in mischerbigen Faltern verdeckt bleibt.

</details>

### Aufgabe 3: Woher kommt die Resistenz?

Vergleiche die Schale vor und nach der Behandlung. Hat das Mittel die Bakterien resistent gemacht? [Aufgabe laden](?mode=bakt&res=4&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein. Vier Zellen waren schon vorher resistent. Das Mittel tötet die empfindlichen, die resistenten vermehren sich. Ohne resistente Zellen am Start bleibt die Schale leer.

</details>

### Aufgabe 4: Welche Form?

Die orange Linie zeigt das Überleben. Welche Form der Selektion ist das, und wie verändert sich die Verteilung? [Aufgabe laden](?mode=form&f=auf&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Aufspaltende Selektion: Mittlere Schnäbel überleben schlechter. Aus einem Gipfel werden zwei.

</details>

### Aufgabe 5: Rechnen (vertieft)

Beide Allele haben die Häufigkeit 0,5. Dunkle Falter überleben alle, helle zur Hälfte. Wie häufig ist das helle Allel in der nächsten Generation? [Aufgabe laden](?mode=verlauf&p=50&wh=50&wd=100&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$p' = \frac{1 \cdot 0{,}5}{1 \cdot 0{,}75 + 0{,}5 \cdot 0{,}25} = \frac{0{,}5}{0{,}875} \approx 0{,}571$. Das helle Allel hat dann die Häufigkeit $1 - 0{,}571 \approx 0{,}43$.

</details>

### Aufgabe 6: Selektion oder Zufall? (vertieft)

Auf sechs Inseln überleben beide Farben gleich gut. Woran erkennst du, dass die Veränderungen zufällig sind? [Aufgabe laden](?mode=drift&nd=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Die Häufigkeit entwickelt sich auf jeder Insel in eine andere Richtung. Bei 500 Tieren bleiben alle Kurven nahe 50 %. Ein Vorteil würde dagegen auf allen Inseln dieselbe Farbe begünstigen.

</details>
