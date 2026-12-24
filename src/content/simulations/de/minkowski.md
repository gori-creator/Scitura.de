## Worum geht es?

In der speziellen Relativitätstheorie gehören Raum und Zeit zusammen. Ein **Minkowski-Diagramm** zeigt beides in einem Bild: waagerecht den Ort $x$, senkrecht die Zeit als Strecke $ct$, die das Licht in dieser Zeit zurücklegt. Weil $x$ und $ct$ denselben Maßstab haben, läuft Licht immer unter **45°**.

Die Simulation arbeitet mit einer Raumrichtung und ohne Gravitation. Uhren und Maßstäbe gelten als ideal. Als Einheit dient die **Lichtsekunde** (Ls), der Weg des Lichts in einer Sekunde, rund $300\,000$ km. In der Ansicht „Gleichzeitigkeit“ steht 1 Einheit für 300 m, also den Lichtweg in 1 µs, bei den Zwillingen für 1 Lichtjahr.

### Ereignis und Weltlinie

Ein **Ereignis** ist etwas, das an einem Ort zu einer Zeit passiert: ein Punkt im Diagramm. Die Folge aller Ereignisse eines Objekts ist seine **Weltlinie**. Sie ist nicht die Bahn durch den Raum: Auch ein Auto, das nur geradeaus fährt, zeichnet eine Linie, die nach oben läuft.

- Ein ruhendes Objekt hat eine senkrechte Weltlinie.
- Die Neigung ist $\Delta x / \Delta(ct) = v/c = \beta$. **Steil heißt langsam, flach heißt schnell.**
- Die Weltlinie eines Körpers bleibt überall steiler als die Lichtlinie.

Der **Lichtkegel** eines Ereignisses besteht aus den Lichtlinien durch diesen Punkt. Er trennt Zukunft, Vergangenheit und alles, was weder das eine noch das andere ist.

### Das zweite Bezugssystem

Bewegt sich ein System $S'$ mit $\beta = v/c$ gegen $S$, sind seine Achsen im Diagramm von $S$ **gekippt**, beide zur Lichtlinie hin:

- die $ct'$-Achse ist die Weltlinie des Ursprungs von $S'$: $x = \beta \cdot ct$,
- die $x'$-Achse enthält alle Ereignisse mit $ct' = 0$: $ct = \beta \cdot x$.

Der Kippwinkel $\alpha$ erfüllt $\tan\alpha = \beta$. Koordinaten liest man **parallel zu den Achsen** ab, nicht mit dem Lot: parallel zur $ct'$-Achse bis zur $x'$-Achse ergibt $x'$, parallel zur $x'$-Achse bis zur $ct'$-Achse ergibt $ct'$. Rechnerisch gilt die **Lorentz-Transformation**

$$x' = \gamma\,(x - \beta\,ct), \qquad ct' = \gamma\,(ct - \beta\,x), \qquad \gamma = \frac{1}{\sqrt{1-\beta^2}}.$$

Die Einheiten auf den gekippten Achsen sind im Papier länger. Die Hyperbeln $x^2 - (ct)^2 = \pm 1$ treffen jede Achse genau bei ihrer 1. Die Papierlänge einer Einheit von $S'$ ist das $\sqrt{(1+\beta^2)/(1-\beta^2)}$-Fache einer Einheit von $S$.

### Gleichzeitigkeit, Dilatation, Kontraktion

Gleichzeitig ist in $S$, was auf einer Parallele zur $x$-Achse liegt, in $S'$, was auf einer Parallele zur $x'$-Achse liegt. Daraus folgt:

- Zwei Blitze, die am Bahnsteig gleichzeitig einschlagen, sind für die Zugleute nacheinander.
- Eine bewegte Uhr zeigt weniger an: $t = \gamma\,\tau$.
- Ein bewegter Stab wird in Bewegungsrichtung kürzer gemessen: $L = L_0 / \gamma$. Das ist eine Messung (Anfang und Ende zur selben Zeit), kein Foto.

Beides ist **symmetrisch**: $S$ misst die Uhren und Stäbe von $S'$ verändert und umgekehrt.

### Kausalität und Intervall

Das **Raumzeit-Intervall** $s^2 = (\Delta ct)^2 - (\Delta x)^2$ ist in allen Inertialsystemen gleich.

| Art | Bedingung | Bedeutung |
| --- | --- | --- |
| zeitartig | $s^2 > 0$ | Ursache und Wirkung möglich, Reihenfolge fest |
| lichtartig | $s^2 = 0$ | nur Licht verbindet die Ereignisse |
| raumartig | $s^2 < 0$ | keine Wirkung möglich, Reihenfolge systemabhängig |

### Zwillinge

Eine Uhr zeigt die **Eigenzeit** ihrer Weltlinie: je Abschnitt $c\,\tau = \sqrt{(\Delta ct)^2 - (\Delta x)^2}$. Die reisende Schwester hat eine geknickte Weltlinie mit kürzerer Eigenzeit, obwohl sie im Bild **länger** aussieht. Die Lage ist nicht symmetrisch: Nur sie wechselt beim Umkehren das Inertialsystem. Die kurze Beschleunigung ist in diesem Modell vernachlässigt; sie ist nicht die Ursache des Unterschieds.

Zeitdilatation an der Lichtuhr, Zug und Tunnel, Myonen und $E = mc^2$ zeigt die Simulation [Zeitdilatation und Längenkontraktion](../zeitdilatation-laengenkontraktion/).

## Ausprobieren

- [Ein Auto mit halber Lichtgeschwindigkeit](?mode=lesen&ob=gleich&vb=0.5&x0=-1&tn=3): Lass die Zeit laufen und vergleiche Diagramm und Straße.
- [Lichtkegel](?mode=lesen&ob=anfahr&vb=0.5&x0=-2&tn=3&lk=1): Die beschleunigte Linie nähert sich 45°, erreicht es nie.
- [Ein Ereignis in zwei Systemen](?mode=system&th=ereignis&b=0.6&ex=2&et=3): Lies $x'$ und $ct'$ parallel ab.
- [Falsches Ablesen mit dem Lot](?mode=system&th=ereignis&b=0.5&ex=3&et=2&lot=1): Wo liegt der Unterschied?
- [Einheiten über Hyperbeln](?mode=system&th=einheiten&b=0.6&hy=1): Ändere $\beta$ und beobachte die 1 auf den gekippten Achsen.
- [0,6 c plus 0,6 c](?mode=system&th=addition&b=0.6&u=0.6): Vergleiche mit der klassischen Rechnung.
- [Zwei Blitze](?mode=gleich&gb=0.6&gl=4&gw=bahn&gt=2): Wer sieht welches Licht zuerst?
- [Bewegte Uhr](?mode=masse&mw=uhr&mr=sp&mb=0.6&ml=2) und [umgekehrt](?mode=masse&mw=uhr&mr=s&mb=0.6&ml=2)
- [Raumartig](?mode=kausal&kx=4&kt=2&kb=0.8): Bei welchem $\beta$ sind A und B gleichzeitig?
- [Zwillinge](?mode=zwillinge&zb=0.8&zd=4&zt=5&zl=gleich): Warum springt das „Jetzt auf der Erde“?

## Aufgaben

**1. Geschwindigkeit ablesen.** Eine Weltlinie geht durch den Ursprung und durch $x = 3$ Ls, $ct = 5$ Ls. Wie schnell ist das Objekt?

<details><summary>Lösung anzeigen</summary>

$\beta = x/ct = 3/5 = 0{,}6$, also $v = 0{,}6\,c$.

</details>

**2. Koordinaten umrechnen.** Ein Ereignis hat $x = 2$ Ls, $ct = 3$ Ls. Berechne $x'$ und $ct'$ für $\beta = 0{,}6$. [Aufgabe laden](?mode=system&th=ereignis&b=0.6&ex=2&et=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\gamma = 1{,}25$, $x' = 1{,}25 \cdot (2 - 0{,}6 \cdot 3) = 0{,}25$ Ls, $ct' = 1{,}25 \cdot (3 - 0{,}6 \cdot 2) = 2{,}25$ Ls. Probe: $3^2 - 2^2 = 5 = 2{,}25^2 - 0{,}25^2$.

</details>

**3. Einheit auf der gekippten Achse.** Wie lang ist bei $\beta = 0{,}6$ eine Einheit von $S'$ auf dem Papier, gemessen in Einheiten von $S$? [Aufgabe laden](?mode=system&th=einheiten&b=0.6&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\sqrt{(1 + 0{,}36)/(1 - 0{,}36)} = \sqrt{2{,}125} \approx 1{,}46$.

</details>

**4. Blitze am Zug.** Ein Zug mit 1200 m Ruhelänge fährt mit $0{,}6\,c$. Am Bahnsteig schlagen zwei Blitze gleichzeitig an Spitze und Ende ein. Welcher Blitz ist für die Zugleute früher und um wie viel? [Aufgabe laden](?mode=gleich&gb=0.6&gl=4&gw=bahn&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der vordere, um $\Delta t' = \beta L_0 / c = 0{,}6 \cdot 1200\,\text{m} / (300\,\text{m/µs}) = 2{,}4$ µs. Am Bahnsteig liegen die Einschlagstellen 960 m auseinander (kontrahierte Zuglänge).

</details>

**5. Raumartig oder nicht?** Ereignis B liegt $\Delta x = 4$ Ls und $\Delta ct = 2$ Ls von A entfernt. Kann A die Ursache von B sein? Bei welchem $\beta$ sind beide gleichzeitig? [Aufgabe laden](?mode=kausal&kx=4&kt=2&kb=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$s^2 = 2^2 - 4^2 = -12 < 0$: raumartig, also keine Verursachung. Gleichzeitig bei $\beta = \Delta ct / \Delta x = 0{,}5$; bei größerem $\beta$ liegt B vor A.

</details>

**6. Zwillinge.** Eine Schwester fliegt mit $0{,}8\,c$ zu einem 4 Lj entfernten Stern und zurück. Um wie viel ist sie beim Wiedersehen jünger? [Aufgabe laden](?mode=zwillinge&zb=0.8&zd=4&zt=10&_hide=1)

<details><summary>Lösung anzeigen</summary>

Auf der Erde vergehen $2 \cdot 4 / 0{,}8 = 10$ Jahre, bei ihr $10 \cdot \sqrt{1 - 0{,}64} = 6$ Jahre. Sie ist 4 Jahre jünger.

</details>

**7. Funkgrüße.** Bei $\beta = 0{,}6$ und 3 Lj Entfernung sendet die Erde jedes Jahr ein Signal. Wie viele empfängt die Reisende auf dem Hinflug und wie viele auf dem Rückflug? [Aufgabe laden](?mode=zwillinge&zb=0.6&zd=3&zt=10&zl=erde&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Reise dauert auf der Erde 10 Jahre. Signal $k$ erreicht das Schiff auf dem Hinflug zur Zeit $k/(1 - 0{,}6) = 2{,}5k$. Bis zur Umkehr ($ct = 5$) kommen 2 an, die übrigen 8 auf dem Rückflug.

</details>

## Ideen für den Unterricht

Typische Fehlvorstellungen, die sich im Gespräch gut aufgreifen lassen:

- „Die steilere Linie ist die schnellere.“ Vergleiche zwei Autos in „Diagramm lesen“.
- „Die Weltlinie ist die Bahn.“ Die Spur darunter zeigt: Die Straße ist gerade.
- „Koordinaten liest man mit dem Lot ab.“ Das Lot liefert andere Werte als die Parallele.
- „Auf allen Achsen ist eine Einheit gleich lang.“ Der Kreis-Vergleich widerlegt das.
- „Gleichzeitig ist für alle gleichzeitig.“
- „Raumartige Ereignisse haben eine feste Reihenfolge.“
- „Die längere Linie im Bild bedeutet mehr Zeit“ und „die Beschleunigung macht jünger“.

Als Einstieg eignet sich ein Diagramm auf kariertem Papier: Lernende zeichnen ein Auto, eine Fußgängerin und ein Lichtsignal und lesen Geschwindigkeiten ab. Anschließend konstruieren sie die gekippten Achsen mit Geodreieck und prüfen ihre Ergebnisse mit der Simulation.
