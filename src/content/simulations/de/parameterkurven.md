## Worum geht es?

Ein Funktionsgraph $y = f(x)$ gehört zu jedem $x$-Wert höchstens einen Punkt. Ein Kreis, eine Schleife oder die Bahn eines Punktes auf einem rollenden Rad lassen sich so nicht am Stück beschreiben. Dafür gibt es zwei Werkzeuge: die **Parameterdarstellung** und die **Polarkoordinaten**.

Die Simulation hat sieben Ansichten: **Punkt und Zeit**, **Wurf und Elimination**, **Rollkurven**, **Polarkoordinaten**, **Kurven r(φ)**, **Tangente** und **Üben**. In allen Koordinatensystemen sind beide Achsen gleich skaliert, damit Kreise auch wie Kreise aussehen.

## Der Parameter

Bei einer Parameterdarstellung gibt man zu jedem Wert eines Parameters $t$ **beide** Koordinaten an:

$$P(t) = \big(x(t) \mid y(t)\big)$$

Läuft $t$, wandert der Punkt und zeichnet die Kurve. Oft ist $t$ die Zeit, es muss aber keine sein: $t$ kann auch ein Winkel oder einfach eine Laufvariable sein.

### Bahn und Parameterdarstellung sind nicht dasselbe

Die **Bahn** ist die Menge der Punkte. Die **Parameterdarstellung** sagt zusätzlich, in welcher Reihenfolge, in welche Richtung und wie schnell sie durchlaufen wird. Derselbe Kreis mit Radius $3$ entsteht durch

$$x = 3\cos t,\quad y = 3\sin t \qquad\text{und durch}\qquad x = 3\cos(2\pi - t),\quad y = 3\sin(2\pi - t).$$

Im ersten Fall läuft der Punkt gegen den Uhrzeigersinn, im zweiten mit ihm. In der Ansicht **Punkt und Zeit** zeigen die Marken auf der Bahn gleiche Zeitschritte: Liegen sie dicht, ist der Punkt langsam, liegen sie weit auseinander, ist er schnell.

### Kreis, Ellipse, Lissajous-Figur

- **Kreis** um den Ursprung: $x = r\cos t$, $y = r\sin t$.
- **Ellipse:** $x = a\cos t$, $y = b\sin t$.
- **Lissajous-Figur:** $x = a\sin(m t + \delta)$, $y = b\sin(n t)$ überlagert zwei Schwingungen.

Bei der Ellipse ist $t$ **nicht** der Winkel, unter dem man den Punkt vom Ursprung aus sieht. Für $a = 4$, $b = 2$ und $t = 144^\circ$ liegt der Punkt bei etwa $(-3{,}24 \mid 1{,}18)$. Sein Polarwinkel ist rund $160^\circ$, nicht $144^\circ$. Nur beim Kreis stimmen beide Winkel überein.

## Den Parameter eliminieren

Wer $t$ aus beiden Gleichungen entfernt, erhält eine Gleichung zwischen $x$ und $y$. Dabei geht Information verloren: die Richtung, das Tempo und manchmal auch ein Teil der Einschränkung. Darum gehört der **Definitionsbereich** immer dazu.

| Parameterdarstellung | Gleichung | Einschränkung |
| --- | --- | --- |
| $x = 4\cos t$, $y = 2\sin t$ | $\tfrac{x^2}{16} + \tfrac{y^2}{4} = 1$ | keine, die ganze Ellipse |
| $x = t^2$, $y = t^2 + 1$ | $y = x + 1$ | $x \ge 0$, nur eine Halbgerade |
| $x = 1 + 3\cos t$, $y = -1 + 3\sin t$, $0 \le t \le \pi$ | $(x-1)^2 + (y+1)^2 = 9$ | $y \ge -1$, nur der obere Halbkreis |

Für Kreis und Ellipse hilft die Beziehung $\cos^2 t + \sin^2 t = 1$.

### Die Wurfparabel

Ein Ball wird mit der Geschwindigkeit $v_0$ unter dem Winkel $\alpha$ aus der Höhe $h$ geworfen. Ohne Luftwiderstand ist mit $g = 9{,}81\,\tfrac{\text{m}}{\text{s}^2}$

$$x(t) = v_0 \cos\alpha \cdot t, \qquad y(t) = h + v_0 \sin\alpha \cdot t - \tfrac{g}{2}\, t^2.$$

Löst man die erste Gleichung nach $t$ auf und setzt sie in die zweite ein, entsteht eine Parabel:

$$y = h + \tan\alpha \cdot x - \frac{g}{2 v_0^2 \cos^2\alpha}\, x^2$$

Nur vom Boden aus ($h = 0$) liegt die größte Weite bei $45^\circ$, sie beträgt $\tfrac{v_0^2}{g}$. Aus einer Höhe ist ein etwas flacherer Winkel besser: Für $v_0 = 10\,\tfrac{\text{m}}{\text{s}}$ und $h = 3\,\text{m}$ sind es etwa $38{,}4^\circ$.

## Rollkurven

Rollt ein Kreis ohne zu rutschen, zeichnet ein fest mit ihm verbundener Punkt eine **Rollkurve**.

- **Zykloide** (Rad auf der Straße, Radius $r$): $x = r(t - \sin t)$, $y = r(1 - \cos t)$. Ein Bogen ist $8r$ lang. In der Spitze am Boden ist der Punkt einen Augenblick in Ruhe.
- Liegt der Punkt weiter außen als der Radrand, bildet die Kurve kleine Schleifen.
- **Hypozykloide** (Rad innen in einem Kreis): Ist der große Radius viermal so groß wie der kleine, entsteht die **Astroide** mit vier Spitzen.
- **Epizykloide** (Rad außen am Kreis): Sind beide Kreise gleich groß, entsteht die Herzkurve (Kardioide).

## Polarkoordinaten

Statt $(x \mid y)$ beschreibt man einen Punkt durch den **Abstand** $r$ vom Ursprung und den **Winkel** $\varphi$ zur positiven $x$-Achse, gegen den Uhrzeigersinn:

$$x = r\cos\varphi, \quad y = r\sin\varphi, \qquad r = \sqrt{x^2 + y^2}.$$

Beim Winkel reicht $\arctan\tfrac{y}{x}$ allein nicht, denn der Rechner liefert nur Werte zwischen $-90^\circ$ und $90^\circ$. Man muss den Quadranten beachten:

- 1. Quadrant: $\varphi = \arctan\tfrac{y}{x}$
- 2. und 3. Quadrant: $\varphi = \arctan\tfrac{y}{x} + 180^\circ$
- 4. Quadrant: $\varphi = \arctan\tfrac{y}{x} + 360^\circ$

Auf den Achsen liest man den Winkel direkt ab. Im Ursprung ist $r = 0$ und der Winkel nicht festgelegt. Ein negatives $r$ bedeutet, dass man in die Gegenrichtung geht: $r = -3$ bei $60^\circ$ ist derselbe Punkt wie $r = 3$ bei $240^\circ$.

In Formeln für Bogenlängen und Flächen steht der Winkel im **Bogenmaß**. Ein Ringsektor mit $r_1 \le r \le r_2$ und dem Öffnungswinkel $\Delta\varphi$ hat den Flächeninhalt $A = \tfrac{\Delta\varphi}{2}\,(r_2^2 - r_1^2)$.

## Kurven der Form r(φ)

| Kurve | Gleichung | Besonderheit |
| --- | --- | --- |
| Kreis um den Ursprung | $r = a$ | Abstand immer gleich |
| Kreis durch den Ursprung | $r = a\cos\varphi$ | Durchmesser $a$ |
| Archimedische Spirale | $r = c\,\varphi$ | je Umlauf kommt gleich viel dazu |
| Logarithmische Spirale | $r = c\cdot 2^{\varphi/(2\pi)}$ | je Umlauf verdoppelt sich $r$ |
| Rosette | $r = a\cos(k\varphi)$ | $k$ Blätter, falls $k$ ungerade, sonst $2k$ |
| Kardioide | $r = \tfrac{a}{2}(1 + \cos\varphi)$ | Länge $4a$ |
| Lemniskate | $r^2 = a^2\cos 2\varphi$ | kein Punkt, wo $\cos 2\varphi < 0$ ist |

Bei ungeradem $k$ durchlaufen die negativen Werte von $r$ nur Blätter, die schon da sind. Darum sind es dort nur $k$ Blätter.

In der Natur und in der Technik findet man solche Formen nur **näherungsweise**: Das Gehäuse eines Nautilus ähnelt einer logarithmischen Spirale, ein aufgerollter Schlauch eher einer archimedischen.

## Tangente und Geschwindigkeit

Die Ableitungen $x'(t)$ und $y'(t)$ bilden den **Geschwindigkeitsvektor**. Er zeigt in Richtung der Tangente, seine Länge ist das Tempo $|v| = \sqrt{x'^2 + y'^2}$. Die Steigung der Tangente ist

$$\frac{dy}{dx} = \frac{y'(t)}{x'(t)} \qquad (x'(t) \ne 0).$$

- Ist $x' = 0$ und $y' \ne 0$, ist die Tangente senkrecht.
- Sind beide null, ist der Quotient nicht definiert. In der Spitze der Zykloide zeigt erst der Grenzwert eine senkrechte Tangente.

Die zurückgelegte Weglänge ist das Integral über das Tempo: $s = \int_{t_0}^{t_1} |v(t)|\,dt$.

## Ausprobieren

- [Parabel als Bahn](?mode=punkt&pa=parabel&ru=normal&sp=65&vg=0&hk=0): Verfolge $x(t)$ und $y(t)$ getrennt.
- [Rückwärts im Kreis](?mode=punkt&pa=kreis&ru=rueck&ma=3&sp=35&vg=1&hk=0): Was ändert sich an der Bahn, was nicht?
- [Ellipse und Winkel](?mode=punkt&pa=ellipse&ru=normal&ma=4&mb=2&sp=13&vg=0&hk=1): Vergleiche Parameter und Polarwinkel.
- [Lissajous 3 : 2](?mode=punkt&pa=lissajous&ru=normal&fm=3&fn=2&fp=90&sp=100&vg=0&hk=0): Ändere Frequenzen und Phase.
- [Wurf aus der Höhe](?mode=elim&el=wurf&st=3&v0=10&al=45&h=3&sp=100&cw=1): Welcher Winkel trägt am weitesten?
- [Zykloide](?mode=roll&rk=zyk&rr=1&rd=1&sp=30): Wann ist der Punkt langsam?
- [Rosette mit k = 3](?mode=kurven&pk=rose&ka=3&kk=3&sp=100&wd=0): Wie viele Blätter entstehen bei $k = 2$?
- [Sekante wird Tangente](?mode=tangente&tk=parabel&sp=75&sk=1&dt=1): Mache $\Delta t$ kleiner.

## Aufgaben

**1. Parameter eliminieren.** Welche Gleichung in $x$ und $y$ gehört zu $x = 3\cos t$, $y = 2\sin t$?

<details><summary>Lösung anzeigen</summary>

$\cos t = \tfrac{x}{3}$ und $\sin t = \tfrac{y}{2}$, wegen $\cos^2 t + \sin^2 t = 1$ folgt $\tfrac{x^2}{9} + \tfrac{y^2}{4} = 1$.

</details>

**2. Nur ein Teil.** Was wird von $x = t^2$, $y = t^2 + 1$ für $-2 \le t \le 2$ durchlaufen?

<details><summary>Lösung anzeigen</summary>

Es gilt $y = x + 1$, aber nur für $0 \le x \le 4$. Die Strecke wird zweimal durchlaufen, hin und zurück.

</details>

**3. Wurf vom Boden.** Ein Ball wird mit $v_0 = 15\,\tfrac{\text{m}}{\text{s}}$ unter $45^\circ$ vom Boden geworfen. Wie weit fliegt er ohne Luftwiderstand? [Aufgabe laden](?mode=elim&el=wurf&st=1&v0=15&al=45&h=0&sp=50&cw=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$y(t) = 0$ ergibt $t = \tfrac{2 v_0 \sin 45^\circ}{g} \approx 2{,}16\,\text{s}$. Die Weite ist $\tfrac{v_0^2}{g} \approx 22{,}9\,\text{m}$.

</details>

**4. In kartesische Koordinaten.** Gib den Punkt mit $r = 2$ und $\varphi = 120^\circ$ an.

<details><summary>Lösung anzeigen</summary>

$x = 2\cos 120^\circ = -1$ und $y = 2\sin 120^\circ = \sqrt{3} \approx 1{,}73$.

</details>

**5. Winkel mit Quadrant.** Welche Polarkoordinaten hat $P(-3 \mid -2)$? [Aufgabe laden](?mode=polar&pm=k2p&px=-3&py=-2&nv=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$r = \sqrt{13} \approx 3{,}61$. $\arctan\tfrac{-2}{-3} \approx 33{,}7^\circ$, der Punkt liegt im 3. Quadranten, also $\varphi \approx 213{,}7^\circ$.

</details>

**6. Rosette.** Wie viele Blätter hat $r = 4\cos(2\varphi)$?

<details><summary>Lösung anzeigen</summary>

Vier, denn bei geradem $k$ sind es $2k$ Blätter.

</details>

**7. Steigung.** Für $x = t^2$, $y = t^3 + t$ ist die Tangentensteigung bei $t = 1$ gesucht.

<details><summary>Lösung anzeigen</summary>

$\tfrac{dy}{dx} = \tfrac{3t^2 + 1}{2t}$, bei $t = 1$ also $\tfrac{4}{2} = 2$.

</details>

In der Ansicht **Üben** gibt es zwölf Aufgabenarten auf zwei Niveaus; jede Aufgabennummer liefert immer dieselbe Aufgabe und lässt sich als Link weitergeben.

## Ideen für den Unterricht

- **Dieselbe Bahn, anderer Durchlauf:** Die Klasse beschreibt einen Kreis auf drei Arten und sagt voraus, wo der Punkt nach einem Viertel der Zeit ist.
- **Wann ist der Wurf zu Ende?** Erst den Definitionsbereich festlegen, dann eliminieren und prüfen, welche Information fehlt.
- **Der Taschenrechner irrt:** Vier Punkte, je einer pro Quadrant, mit $\arctan$ rechnen und die Ergebnisse mit der Zeichnung vergleichen.
- **Rollen messen:** Eine Markierung auf eine runde Dose kleben, sie an einer Tischkante abrollen und die Bahn punktweise aufzeichnen.
- **Blätter zählen:** Vor dem Öffnen der Ansicht für $k = 2$ bis $5$ raten, dann begründen, warum bei ungeradem $k$ nichts Neues dazukommt.

Passende Nachbarthemen: [Schiefer Wurf](../../../physik/mechanik/schiefer-wurf/), [Kreisbewegung](../../../physik/mechanik/kreisbewegung-zentripetalkraft/), [Einheitskreis](../../funktionen/einheitskreis/), [Sinusfunktion](../../funktionen/sinusfunktion/), [Komplexe Zahlen](../../zahlen-und-operationen/komplexe-zahlen/), [Kegelschnitte](../kegelschnitte-ortslinien/), [Kreisgleichung](../kreisgleichung-lage-tangenten/), [Sekante und Tangente](../../analysis/sekante-tangente/) und [Schleifenbahnen der Planeten](../../../physik/atom-kern-und-quantenphysik/schleifenbahn-planeten-himmel/).

## Modell und Grenzen

- Der Wurf rechnet ohne Luftwiderstand mit $g = 9{,}81\,\tfrac{\text{m}}{\text{s}^2}$ und einem punktförmigen Ball. Echte Bälle fliegen kürzer.
- Die Rollkurven setzen Rollen ohne Rutschen voraus.
- Weglängen werden numerisch berechnet und gerundet angezeigt.
- Der Parameter ist in den Formeln im Bogenmaß gemeint; Winkel in Grad sind eigens gekennzeichnet.
- Formen aus Natur und Technik stimmen mit den Kurven nur ungefähr überein.
