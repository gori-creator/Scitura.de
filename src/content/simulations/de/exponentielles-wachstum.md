## Worum geht es?

Beim **exponentiellen Wachstum** ändert sich eine Größe in gleichen Zeitabständen immer um **denselben Faktor** $b$:

$$
f(t) = a \cdot b^t \qquad b = 1 + \frac{p}{100}
$$

- $a$ ist der **Anfangswert**, $b$ der **Wachstumsfaktor**, $p$ die prozentuale Änderung pro Zeitschritt.
- Für $b > 1$ wächst $f$, für $0 < b < 1$ nimmt $f$ ab (**exponentielle Abnahme**, z. B. radioaktiver Zerfall).
- Bei einer Abnahme ist $p$ negativ: Eine Abnahme um $8\,\%$ heißt $p = -8$ und $b = 1 - 0{,}08 = 0{,}92$. Der Wachstumsfaktor ist also nicht $0{,}08$.

Beim **linearen Wachstum** kommt dagegen in jedem Zeitschritt **derselbe Summand** dazu. Am Anfang sehen beide ähnlich aus – auf lange Sicht wächst die Exponentialfunktion aber viel schneller.

Die **Verdopplungszeit** (bzw. **Halbwertszeit**) ist bei exponentiellem Wachstum immer gleich. Aus $b^{T_d} = 2$ bzw. $b^{T_{1/2}} = 0{,}5$ folgt mit dem Logarithmus:

$$
T_d = \log_b 2 = \frac{\lg 2}{\lg b} \qquad T_{1/2} = \log_b 0{,}5 = \frac{\lg 0{,}5}{\lg b}
$$

Statt $\lg$ darf man jeden Logarithmus nehmen, z. B. auch $\ln$. Die Simulation zeigt den Wert auf zwei Stellen gerundet („≈“). Nur wenn er exakt ist, steht „=“ (z. B. $T_d = 1$ Tag bei $p = 100$).

### Funktion aus Messwerten

Echte Messwerte liegen nie genau auf einer Kurve. Ein Hinweis auf exponentielles Wachstum: Die **Quotienten** aufeinanderfolgender Werte (bei gleichen Zeitabständen) sind ungefähr gleich – nicht die Differenzen. Aus zwei Messpunkten $(t_1 \mid v_1)$ und $(t_2 \mid v_2)$ erhält man eine passende Exponentialfunktion:

$$
b = \left(\frac{v_2}{v_1}\right)^{\frac{1}{t_2 - t_1}} \qquad a = \frac{v_1}{b^{t_1}}
$$

Nimmt man den ersten und den letzten Messpunkt, wirken sich kleine Messfehler am wenigsten aus.

## Bedienung

Oben wählst du unter „Beispiel“ die Ansicht.

- **Seerosen, Zinseszins, Zerfall, Frei:** Links die Szene, rechts der Graph. Ziehe den Punkt oder drücke „Abspielen“: Szene und Graph zeigen denselben Zeitpunkt $t$. Die violette Treppe zeigt die Verdopplungs- bzw. Halbwertszeit $T$.
- **Papier falten:** Jede Faltung verdoppelt die Dicke. Die Höhenskala ist logarithmisch: gleiche Abstände bedeuten gleiche Faktoren.
- **Prozent und Faktor:** zwei Änderungen nacheinander oder immer dieselbe Änderung, als Säulen.
- **Linear oder exponentiell?:** Tippe an, was zur Wertetabelle passt. Dann erscheinen Differenzen und Quotienten.
- **Wann ist es so weit?:** Löse $a \cdot b^t = z$ mit dem Logarithmus oder durch Probieren. Die Zielgerade kannst du ziehen.
- **Messwerte anpassen** und **Üben** (drei Aufgabenreihen: Start, Grundlagen, erweitert).

## Modellgrenzen

- $b$ ist in allen Ansichten fest. Echtes Wachstum ändert seine Rate oft, etwa wenn Platz oder Nahrung knapp werden. Beschränktes und logistisches Wachstum zeigt die Simulation [Wachstumsmodelle im Vergleich](../wachstumsmodelle/).
- Beim Zerfall gilt die Exponentialfunktion nur im Mittel: Bei wenigen Kernen schwankt die Anzahl stark.
- Die Dicke eines Blatts (0,1 mm) und die Vergleichshöhen sind gerundete Richtwerte. In Wirklichkeit lässt sich Papier nur wenige Male falten.
- Die Messreihen sind erfundene Beispieldaten.

## Ausprobieren

1. Starte die Seerosen mit „Abspielen“. Wann war der Teich halb voll? [Seerosen](?scenario=seerosen)
2. Vergleiche Zinseszins und lineares Wachstum. [5 % Zinsen](?scenario=zinsen&a=1000&p=5&span=40&linear=1)
3. Zerfallen die Kerne gleichmäßig? [Iod-131](?scenario=zerfall&a=1000&p=-8&span=40) Mit $p = -8$ ist $T_{1/2} \approx 8{,}31$ Tage, nahe an den echten gut 8 Tagen.
4. Auch 1 % Wachstum ist exponentiell. [Langsames Wachstum](?scenario=frei&a=100&p=1&span=60&linear=1)
5. Schalte die logarithmische y-Achse ein. [Logarithmisch](?scenario=zinsen&a=1000&p=5&span=60&log=1)
6. Schätze vor dem Abspielen: Wie oft muss man falten, bis der Stapel den Mond erreicht? [Papier falten](?scenario=falten&fn=0)
7. Stelle $+25\,\%$ und dann $-20\,\%$ ein. Was fällt auf? [Prozent und Faktor](?scenario=faktor&p1=25&p2=-20)
8. **Messwerte anpassen:** Stell $a$ und $p$ so ein, dass der Graph durch die Messpunkte geht. [Bakterien](?scenario=daten&ds=bakterien&a=100&p=10) · [Tee](?scenario=daten&ds=tee&a=100&p=10) · [Medikament](?scenario=daten&ds=medikament&a=100&p=10)
9. **Üben:** [Start](?scenario=ueben&q=1) · [Grundlagen](?scenario=ueben&nv=1&q=1) · [Erweitert](?scenario=ueben&nv=2&q=1)

Mehr zum Lösen von $b^t = c$: [Logarithmus](../logarithmus/). Zur Basis $e$: [Die natürliche Exponentialfunktion](../natuerliche-exponentialfunktion/).

## Aufgaben

### Aufgabe 1: Das Seerosen-Rätsel

Die Seerosen verdoppeln ihre Fläche jeden Tag. Nach 10 Tagen ist der Teich ganz bedeckt. Nach wie vielen Tagen war er halb bedeckt?

[Löse in der Simulation](?scenario=seerosen&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nach **9 Tagen** – am letzten Tag verdoppelt sich die Fläche von halb auf ganz. Viele schätzen spontan 5 Tage; genau das macht exponentielles Wachstum so schwer vorstellbar. [In der Simulation zeigen](?scenario=seerosen)

</details>

### Aufgabe 2: Zinseszins

$1000\,€$ werden zu $5\,\%$ Zinsen angelegt, die Zinsen jährlich mitverzinst. Wie hoch ist das Guthaben nach 10 Jahren? Wann hat es sich verdoppelt?

[Löse in der Simulation](?scenario=zinsen&a=1000&p=5&span=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$f(10) = 1000 \cdot 1{,}05^{10} \approx 1628{,}89\,€$. Verdopplungszeit: $T_d = \frac{\ln 2}{\ln 1{,}05} \approx 14{,}2$ Jahre. Ohne Zinseszins wären es nach 10 Jahren nur $1500\,€$. [In der Simulation zeigen](?scenario=zinsen&a=1000&p=5&span=40&linear=1)

</details>

### Aufgabe 3: Halbwertszeit

Iod-131 hat eine Halbwertszeit von etwa 8 Tagen. Welcher Anteil ist nach 24 Tagen noch vorhanden? Wie groß ist die tägliche Abnahme in Prozent?

[Löse in der Simulation](?scenario=zerfall&a=1000&p=-8&span=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

24 Tage sind 3 Halbwertszeiten: $\left(\frac{1}{2}\right)^3 = \frac{1}{8} = 12{,}5\,\%$. Täglicher Faktor: $b = 0{,}5^{1/8} \approx 0{,}917$, also etwa $8{,}3\,\%$ Abnahme pro Tag.

</details>

### Aufgabe 4: Faustregel

Für kleine Prozentsätze gilt die Faustregel: Verdopplungszeit $\approx \frac{70}{p}$. Prüfe sie für $p = 2$, $p = 5$ und $p = 10$.

[Löse in der Simulation](?scenario=zinsen&a=1000&p=2&span=40&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Exakt: $\frac{\ln 2}{\ln 1{,}02} \approx 35{,}0$, $\frac{\ln 2}{\ln 1{,}05} \approx 14{,}2$, $\frac{\ln 2}{\ln 1{,}1} \approx 7{,}3$. Die Faustregel liefert $35$, $14$ und $7$ – sehr gut für kleine $p$.

</details>

### Aufgabe 5: Medikament im Blut

Nach der Einnahme sind $400\,\text{mg}$ Wirkstoff im Blut, nach $10$ Stunden noch $79\,\text{mg}$. Bestimme eine Exponentialfunktion, die dazu passt. Wie viel Prozent werden pro Stunde abgebaut, und wie groß ist die Halbwertszeit? [Messwerte ansehen](?scenario=daten&ds=medikament&a=100&p=10)

[Messwerte ohne Lösung](?scenario=daten&ds=medikament&a=100&p=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$b = \left(\frac{79}{400}\right)^{\frac{1}{10}} \approx 0{,}850$, also $f(t) = 400 \cdot 0{,}85^t$. Pro Stunde werden etwa $15\,\%$ abgebaut. Halbwertszeit: $T_{1/2} = \frac{\lg 0{,}5}{\lg 0{,}85} \approx 4{,}27$ Stunden. [In der Simulation zeigen](?scenario=daten&ds=medikament&a=400&p=-15)

</details>

### Aufgabe 6: Linear oder exponentiell?

Beim abkühlenden Tee wurden alle 5 Minuten gemessen: $70$; $57{,}5$; $46{,}2$; $38{,}3$ (Grad über Zimmertemperatur). Prüfe mit Differenzen und Quotienten, welches Modell besser passt.

[Messwerte ohne Lösung](?scenario=daten&ds=tee&a=100&p=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Differenzen: $-12{,}5$; $-11{,}3$; $-7{,}9$ – nicht gleich. Quotienten: $0{,}82$; $0{,}80$; $0{,}83$ – ungefähr gleich. Exponentielle Abnahme passt besser, etwa $18\,\%$ pro 5 Minuten. [Messwerte ansehen](?scenario=daten&ds=tee&a=70&p=-4)

</details>

### Aufgabe 7: Papier bis zum Haus

Ein Blatt ist 0,1 mm dick. Wie oft muss man es (gedacht) falten, bis der Stapel mindestens 10 m hoch ist?

[Schätze zuerst](?scenario=falten&fn=10&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Gesucht ist $n$ mit $0{,}1\,\text{mm} \cdot 2^n \ge 10\,000\,\text{mm}$, also $2^n \ge 100\,000$. Mit $2^{16} = 65\,536$ und $2^{17} = 131\,072$ sind es **17 Faltungen** (etwa 13 m).

</details>

### Aufgabe 8: Erst rauf, dann runter

Ein Preis steigt um 20 % und sinkt danach um 20 %. Ist er wieder gleich?

[In der Simulation prüfen](?scenario=faktor&p1=20&p2=-20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Nein. $1{,}2 \cdot 0{,}8 = 0{,}96$: Er ist um **4 % niedriger**. Die zweite Änderung bezieht sich auf den höheren Preis.

</details>

### Aufgabe 9: Wann sind es 1000?

Ein Bestand von 500 wächst um 6 % pro Jahr. Wann erreicht er 1000?

[In der Simulation lösen](?scenario=zeit&a=500&p=6&z=1000&span=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$500 \cdot 1{,}06^t = 1000 \Rightarrow 1{,}06^t = 2 \Rightarrow t = \frac{\lg 2}{\lg 1{,}06} \approx 11{,}90$. Nach **12 ganzen Jahren** ist 1000 erreicht.

</details>

### Aufgabe 10: Langsam und trotzdem exponentiell

Eine Kleinstadt wächst um 1 % im Jahr. Linear, exponentiell oder keines von beidem?

[Tabelle ansehen](?scenario=art&sn=14&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

**Exponentiell:** Die Quotienten aufeinanderfolgender Werte sind immer $1{,}01$, die Differenzen (10; 10,1; 10,2 …) sind nicht gleich. „Exponentiell“ heißt nicht „schnell“.

</details>

## Ideen für den Unterricht

- **Einsatz:** Etwa Klasse 10 (Exponentialfunktionen, exponentielles Wachstum, Logarithmus).
- **Zerfall:** Jeder der 400 Kerne zerfällt zu einem zufälligen Zeitpunkt; im Mittel folgt die Anzahl der Exponentialfunktion. So wird sichtbar, dass Zerfall ein Zufallsprozess ist.
- **Logarithmische Achse:** Exponentielle Funktionen erscheinen als Geraden – eine gute Vorbereitung auf den Logarithmus.
- **Modellieren:** Die Messreihen sind erfundene Beispieldaten mit kleinen Schwankungen. Gut geeignet, um das Anpassen per Augenmaß mit der Rechnung aus zwei Punkten zu vergleichen.
- **Üben:** Die Aufgaben sind nummeriert. Gleiche Reihe und Nummer bedeuten gleiche Aufgabe. „Start“: Funktionswert, prozentuale Änderung, Verdopplungs- bzw. Halbwertszeit. „Grundlagen“ und „erweitert“ haben je sieben Arten (z. B. Faktor, Graph zuordnen, Funktionsterm aus zwei Punkten, Fehler finden).
- **Häufige Stolpersteine:**
  - Exponentielles Wachstum wird wie lineares extrapoliert (Seerosen-Rätsel).
  - „Nach zwei Halbwertszeiten ist alles zerfallen.“ Tatsächlich ist dann noch ein Viertel übrig.
  - Prozentsatz und Wachstumsfaktor werden verwechselt: Bei $8\,\%$ Abnahme ist $b = 0{,}92$, nicht $0{,}08$ oder $1{,}08$. Die Anzeige „Wachstumsfaktor“ zeigt beides nebeneinander.
- **Säulen:** Im Beispiel „Frei“ stehen Säulen und Werte nebeneinander. Lassen Sie den Faktor von Säule zu Säule mit dem festen Summanden beim linearen Wachstum vergleichen.
- **Vor dem Aufdecken schätzen:** Beim Papierfalten und bei „Wann ist es so weit?“ erst raten lassen, dann abspielen. Links mit verdeckten Ergebnissen eignen sich als Arbeitsauftrag.
- **Weitere Fehlvorstellungen:** „10 % pro Jahr sind nach 10 Jahren 100 %“ (es sind rund 159 %), „Der Teich ist nach der halben Zeit halb voll“, „+10 % und −10 % heben sich auf“, „Exponentiell heißt immer schnell“.
