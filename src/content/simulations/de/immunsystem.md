---
description: Immunsystem und Impfung zum Ansehen und Ausprobieren. Abwehr Schritt für Schritt, Antigen und Antikörper, Gedächtniszellen, aktive und passive Immunisierung, Herdenschutz und Aufgaben.
---

## Worum geht es?

Der Körper wehrt Krankheitserreger in drei Stufen ab.

1. **Schutzbarrieren** wie Haut, Schleimhäute und Magensäure halten viele Erreger fern.
2. Die **angeborene Abwehr** ist von Geburt an da. Dazu gehören die **Fresszellen**. Sie nehmen viele verschiedene Erreger auf.
3. Die **erworbene Abwehr** richtet sich gegen ein bestimmtes Merkmal des Erregers, das **Antigen**. Dazu gehören T-Zellen, B-Zellen und Antikörper.

### Die Abwehr Schritt für Schritt

Das Beispiel ist ein erfundenes Virus, der Erreger A.

0. Erreger dringen durch eine Wunde ein und befallen Körperzellen.
1. Eine Fresszelle nimmt Erreger auf.
2. Sie zeigt Stücke davon als Antigene auf ihrer Oberfläche.
3. Eine **T-Helferzelle** erkennt das Antigen und wird aktiviert.
4. Sie aktiviert die **B-Zelle**, deren Rezeptor passt. Diese teilt sich. Auch **T-Killerzellen** werden aktiviert.
5. Aus B-Zellen werden **Plasmazellen**. Ihre **Antikörper** binden an die Erreger.
6. T-Killerzellen zerstören befallene Körperzellen.
7. **Gedächtniszellen** bleiben zurück.

In Wirklichkeit laufen viele dieser Vorgänge gleichzeitig ab.

### Antigen und Antikörper

Ein **Antikörper** ist ein Eiweiß in Y-Form mit zwei gleichen Bindungsstellen. Er bindet nur an ein Antigen, dessen Form dazu passt (**Schlüssel-Schloss-Prinzip**). Antikörper töten die Erreger nicht selbst. Sie verklumpen und markieren sie, und Fresszellen räumen die Klumpen ab.

Der Körper baut den Antikörper nicht nach dem Vorbild des Erregers. Es gibt schon vorher sehr viele B-Zellen mit verschiedenen Rezeptoren. Die passende wird ausgewählt und vermehrt sich (**Klonselektion**).

### Erster und zweiter Kontakt

| | Erstreaktion | Zweitreaktion |
|---|---|---|
| Antikörper messbar | nach etwa 5 bis 10 Tagen | nach etwa 1 bis 3 Tagen |
| Höchstwert | nach etwa 14 Tagen | nach etwa 7 Tagen |
| Menge (Modell) | 1 | 100 |

Das sind Richtwerte. Die schnellere und stärkere Zweitreaktion beruht auf Gedächtniszellen. Gegen einen anderen Erreger helfen sie nicht.

### Impfung

- **Aktive Immunisierung:** Gegeben werden zum Beispiel abgeschwächte oder tote Erreger oder Teile davon. Der Körper bildet selbst Antikörper und Gedächtniszellen. Der Schutz beginnt erst nach Tagen bis Wochen und hält oft lange. Sie wirkt vorbeugend und heilt keine Krankheit.
- **Passive Immunisierung:** Gegeben werden fertige Antikörper, zum Beispiel gegen das Gift der Tetanus-Bakterien. Der Schutz ist sofort da, hält aber nur Wochen.

### Schutz in der Gruppe

Die Zahl **R₀** sagt, wie viele Menschen eine erkrankte Person ansteckt, wenn niemand immun ist. Ist der Anteil q immun, sind es im Mittel nur noch R = R₀ · (1 − q). Bei R unter 1 reißen die Ketten ab. Die Schwelle ist also 1 − 1/R₀.

| R₀ | 2 | 4 | 5 | 15 |
|---|---|---|---|---|
| Schwelle | 50 % | 75 % | 80 % | 93,3 % |

Masern sind ein Lehrbuchbeispiel für ein hohes R₀ von etwa 12 bis 18.

## Modellgrenzen

- **Farben, Formen und Größen sind Modell.** Ein Antikörper ist viel kleiner als eine Zelle. Antigene haben in Wirklichkeit keine einfachen geometrischen Formen.
- Die Teilung alle 12 Stunden, die Halbwertszeit von 21 Tagen und die Mengen 1 und 100 sind Modellwerte.
- Nach einer aktiven Impfung sinkt die Menge der Antikörper im Modell so schnell wie nach einer passiven. In Wirklichkeit bilden langlebige Plasmazellen oft noch lange Antikörper nach.
- Beim Schutz in der Gruppe wird angenommen, dass die Impfung vollständig vor Ansteckung schützt und alle sich gleich oft treffen. Beides stimmt in Wirklichkeit nur ungefähr.
- Die Simulation gibt **keinen medizinischen Rat** und keine Impfempfehlung.

## Ausprobieren

1. Verfolge, was die Antikörper mit den Erregern tun. [Beispiel laden](?mode=ablauf&schritt=5)
2. Dieser Antikörper bindet nicht. Woran liegt das? [Beispiel laden](?mode=passt&ag=2&ak=3)
3. Wie viele Zellen entstehen in fünf Tagen aus einer B-Zelle? [Beispiel laden](?mode=klon&tag=5)
4. Vergleiche den zweiten Kontakt mit demselben und mit einem anderen Erreger. [Beispiel laden](?mode=kurve&t2=40&neu=1)
5. Ändere den Anteil der Immunen und beobachte die Ketten. [Beispiel laden](?mode=herde&quote=85&r0=4)

## Aufgaben

### Aufgabe 1: Welche Zellen?

Welche zwei Zellen berühren sich hier, und was geschieht? [Aufgabe laden](?mode=ablauf&schritt=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Eine T-Helferzelle erkennt das Antigen, das eine Fresszelle auf ihrer Oberfläche zeigt. Die Helferzelle wird dadurch aktiviert.

</details>

### Aufgabe 2: Schlüssel und Schloss

Welcher Antikörper passt zum Erreger? [Aufgabe laden](?mode=passt&ag=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Antikörper 3. Seine Bindungsstellen haben eine eckige Kerbe, die zu den eckigen Antigenen passt.

</details>

### Aufgabe 3: Vermehrung

Eine B-Zelle teilt sich alle 12 Stunden. Wie viele Zellen sind es nach 3 Tagen? [Aufgabe laden](?mode=klon&tag=3&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

3 Tage sind 6 Teilungen: $2^6 = 64$ Zellen.

</details>

### Aufgabe 4: Zweiter Kontakt

Am Tag 40 kommt derselbe Erreger noch einmal. Skizziere den weiteren Verlauf. [Aufgabe laden](?mode=kurve&t2=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nach etwa 2 Tagen steigt die Menge wieder, schon am Tag 47 ist der Höchstwert erreicht. Er ist im Modell 100-mal so hoch wie beim ersten Mal. Danach sinkt die Menge langsam.

</details>

### Aufgabe 5: Passive Immunisierung

Gegebene Antikörper haben im Modell eine Halbwertszeit von 21 Tagen. Wie viel Prozent sind nach 63 Tagen noch da? [Aufgabe laden](?mode=impf&art=passiv&itag=63&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

63 Tage sind drei Halbwertszeiten: 100 % → 50 % → 25 % → 12,5 %.

</details>

### Aufgabe 6: Schwelle (vertieft)

Ein Erreger hat R₀ = 5. 60 % sind immun. Wie groß ist R, und reicht die Quote? [Aufgabe laden](?mode=herde&quote=60&r0=5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$R = 5 \cdot (1 - 0{,}6) = 2$. Die Schwelle liegt bei $1 - 1/5 = 80\,\%$. 60 % reichen nicht.

</details>

### Aufgabe 7: Antibiotika

Warum helfen Antibiotika nicht gegen Viren? [Aufgabe laden](?mode=ueben&teil=fragen&niv=grund&nr=14)

<details>
<summary>Lösung anzeigen</summary>

Antibiotika greifen Teile an, die nur Bakterien haben, zum Beispiel den Bau der Zellwand. Viren haben keine Zellwand und keinen eigenen Stoffwechsel.

</details>

### Aufgabe 8: Reihenfolge

Bringe die sieben Schritte in die richtige Reihenfolge. [Aufgabe laden](?mode=ueben&teil=ordnen&o=5)

<details>
<summary>Lösung anzeigen</summary>

Erreger dringen ein, Fresszelle nimmt sie auf, Fresszelle zeigt Antigen-Stücke, T-Helferzelle erkennt das Antigen, B-Zelle teilt sich, Plasmazellen geben Antikörper ab, Gedächtniszellen bleiben.

</details>

## Ideen für den Unterricht

- Die Schritte mit Karten nachlegen und jeder Zelle eine Aufgabe zuordnen.
- Die Kurven zum ersten und zweiten Kontakt beschreiben lassen, ohne die Begriffe vorzugeben. Danach die Gedächtniszellen einführen.
- Beim Schutz in der Gruppe zuerst schätzen, dann mit „Neuer Versuch“ mehrmals prüfen, wie stark der Zufall wirkt.
