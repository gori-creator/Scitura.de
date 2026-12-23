## Worum geht es?

Die Planeten wandern langsam vor dem Sternhimmel entlang, meist von West nach Ost. Man nennt das **rechtläufig**. Manchmal bleibt ein Planet stehen, läuft einige Wochen **rückläufig** in die Gegenrichtung, bleibt wieder stehen und zieht dann weiter. Dabei entsteht vor den Sternen eine **Schleife** oder ein **S-förmiger Bogen**. Für die Astronomie war das jahrhundertelang ein Rätsel.

### Die Erklärung: Relativbewegung

Ein Planet kehrt **nie** wirklich um. Erde und Planet laufen im selben Sinn um die Sonne, der innere schneller als der äußere. Überholt die Erde einen äußeren Planeten, dreht die **Blickrichtung** von der Erde zu ihm für einige Wochen zurück, so wie ein überholtes Auto vor fernen Bergen scheinbar zurückfällt.

- **Äußere Planeten** (Mars, Jupiter, Saturn) sind um die **Opposition** rückläufig.
- **Innere Planeten** (Merkur, Venus) sind um die **untere Konjunktion** rückläufig, also wenn sie die Erde überholen.

### Warum eine Schleife und nicht nur hin und her?

Die Bahnen der Planeten sind gegen die Ebene der Erdbahn (**Ekliptik**) leicht geneigt. Während des Überholens ändert sich deshalb auch die ekliptikale **Breite** $\beta$. Liegt das Überholen weit weg von den **Knoten** (den Schnittpunkten der Bahn mit der Ekliptik), liegt der Rückweg neben dem Hinweg: Es entsteht eine Schleife. Liegt es nahe am Knoten, wechselt die Breite das Vorzeichen, und man sieht einen S- oder Z-förmigen Bogen. Ohne Neigung liefe der Planet auf einer Linie hin und zurück.

### Stellungen und Sichtbarkeit

Die **Elongation** ist der Winkel zwischen Sonne und Planet, von der Erde aus gesehen.

| Stellung | Lage | Sichtbarkeit |
|---|---|---|
| Opposition (nur äußere) | der Sonne gegenüber | die ganze Nacht, Planet am erdnächsten |
| Konjunktion | jenseits der Sonne | nicht zu sehen |
| Quadratur | Elongation $90^\circ$ | östlich: abends, westlich: morgens |
| untere Konjunktion (nur innere) | zwischen Erde und Sonne | nicht zu sehen |
| größte Elongation (nur innere) | am weitesten von der Sonne | beste Zeit am Abend- bzw. Morgenhimmel |

Bei Kreisbahnen gilt für die größte Elongation eines inneren Planeten $\sin e_{\max} = a/1\,\mathrm{AE}$, also $46{,}3^\circ$ für Venus und $22{,}8^\circ$ für Merkur. Am wirklichen Himmel schwanken diese Werte, bei Merkur besonders stark.

### Siderisch und synodisch

Die **siderische** Umlaufzeit $T$ ist die Zeit für einen Umlauf um die Sonne. Die **synodische** Umlaufzeit $S$ ist die Zeit, bis Sonne, Erde und Planet wieder gleich zueinander stehen:

$$\frac{1}{S} = \left|\frac{1}{T_\text{Erde}} - \frac{1}{T_\text{Planet}}\right|$$

| Planet | $T$ in d | $S$ in d | rückläufig in d | Bogen |
|---|---|---|---|---|
| Merkur | 87,969 | 115,9 | 23 | $13{,}8^\circ$ |
| Venus | 224,701 | 583,9 | 42 | $16{,}2^\circ$ |
| Mars | 686,98 | 779,9 | 73 | $16{,}0^\circ$ |
| Jupiter | 4332,59 | 398,9 | 121 | $10{,}0^\circ$ |
| Saturn | 10759,22 | 378,1 | 138 | $6{,}8^\circ$ |

Die letzten beiden Spalten sind Werte des Kreisbahnmodells. In Wirklichkeit sind die Bahnen Ellipsen, deshalb ändern sich Dauer und Bogen von Mal zu Mal, bei Mars deutlich.

## Die Weltbilder

Im **geozentrischen** Weltbild ruht die Erde. Ptolemäus erklärte die Rückläufigkeit mit Kreisen auf Kreisen: Der Planet läuft auf einem **Epizykel**, dessen Mittelpunkt auf dem **Deferenten** um die Erde wandert. Im **heliozentrischen** Weltbild (Kopernikus) ergibt sich die Rückläufigkeit ohne Zusatzkreise aus den Umläufen um die Sonne. Die Simulation zeigt: Mit passend gewählten Kreisen liefern beide Modelle **dieselben Richtungen**. Unterscheiden konnte man sie erst durch andere Beobachtungen, etwa Galileis **Venusphasen**.

Im einfachen ptolemäischen Modell bleibt die Venus stets zwischen Erde und Sonne. Dann könnte man sie höchstens als Sichel sehen. Galilei beobachtete ab 1610 aber alle Phasen bis zu einer fast vollen, kleinen Scheibe. Das passt zur Bewegung um die Sonne. (Es passte auch zum Mischmodell von Tycho Brahe, in dem die Planeten um die Sonne und diese um die Erde läuft. Die Phasen allein beweisen also nicht, dass sich die Erde bewegt.)

## Modell und Grenzen

- Kreisbahnen mit gleichförmiger Bewegung, keine Ellipsen, keine Störungen durch andere Planeten.
- Bahnradien, Umlaufzeiten und Neigungen sind gerundete Tabellenwerte.
- Die Zeit $t$ zählt in Tagen ab der Opposition bzw. unteren Konjunktion; die Simulation nennt **keine Kalenderdaten**.
- Die Lage zum Knoten ist frei einstellbar und gehört nicht zu einem bestimmten Jahr.
- Die Breite ist in der Himmelskarte gedehnt gezeichnet; der Faktor steht daneben.

## Ausprobieren

- [Mars kurz vor dem Überholen](?mode=sonne&pl=mars&t=-60): Schiebe die Zeit und beobachte die gestrichelte Sichtlinie. Die nummerierten Punkte rechts zeigen die Richtungen nacheinander.
- [Schleife](?mode=himmel&pl=mars&t=60&u=90&nf=1) und [S-Bogen](?mode=himmel&pl=mars&t=60&u=0&nf=1): Was ändert sich, was bleibt?
- [Ohne Neigung](?mode=himmel&pl=mars&t=60&u=90&nf=0): Gibt es die Rückläufigkeit noch?
- [Saturn](?mode=zeit&pl=saturn&t=0): Vergleiche Dauer und Bogen mit Mars.
- [Zwei Weltbilder](?mode=welt&pl=mars&t=40&wb=beide&bahn=1): Vergleiche die Zahlen in der Tabelle.
- [Östliche Quadratur](?mode=stell&pl=mars&t=106): Wann ist Mars jetzt zu sehen?
- [Venus als Sichel](?mode=venus&t=36&vm=kopernikus) und [Ptolemäus](?mode=venus&t=180&vm=ptolemaeus)

## Aufgaben

**1. Kein echtes Umkehren.** Ein Mitschüler sagt: „Mars fliegt im Herbst rückwärts.“ Was antwortest du? [Aufgabe laden](?mode=sonne&pl=mars&t=0)

<details><summary>Lösung anzeigen</summary>

Mars läuft immer im gleichen Sinn um die Sonne. Nur die Richtung von der Erde zu ihm dreht zurück, weil die schnellere Erde ihn überholt.

</details>

**2. Synodische Umlaufzeit.** Berechne für Mars mit $T_\text{E} = 365{,}256$ d und $T = 686{,}98$ d, wie viel Zeit zwischen zwei Oppositionen liegt. [Aufgabe laden](?mode=stell&pl=mars&t=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\dfrac{1}{S} = \dfrac{1}{365{,}256\,\mathrm{d}} - \dfrac{1}{686{,}98\,\mathrm{d}}$, also $S \approx 779{,}9$ d, gut zwei Jahre.

</details>

**3. Ein innerer Planet.** Venus braucht 224,701 d für einen Umlauf. Wie lang ist ihre synodische Umlaufzeit? [Aufgabe laden](?mode=stell&pl=venus&t=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Als innerer Planet: $\dfrac{1}{S} = \dfrac{1}{224{,}701\,\mathrm{d}} - \dfrac{1}{365{,}256\,\mathrm{d}}$, also $S \approx 583{,}9$ d.

</details>

**4. Mitternacht.** Warum kann man Mars bei der Opposition um Mitternacht sehen, Venus aber nie? [Aufgabe laden](?mode=stell&pl=venus&t=71)

<details><summary>Lösung anzeigen</summary>

Um Mitternacht blickt man von der Sonne weg. Dort kann ein äußerer Planet stehen, ein innerer nicht: Venus entfernt sich im Modell höchstens rund $46^\circ$ von der Sonne.

</details>

**5. Größte Elongation.** Ein Planet läuft mit $a = 0{,}723$ AE innerhalb der Erdbahn. Wie groß kann seine Elongation höchstens werden? [Aufgabe laden](?mode=stell&pl=venus&t=-71&_hide=1)

<details><summary>Lösung anzeigen</summary>

Am größten ist der Winkel, wenn die Sichtlinie die Bahn berührt. Im rechtwinkligen Dreieck gilt $\sin e = 0{,}723$, also $e \approx 46{,}3^\circ$.

</details>

**6. Schleife oder Bogen?** Sage voraus, was bei $u_0 = 0^\circ$ und bei $u_0 = 90^\circ$ zu sehen ist, und begründe. [Aufgabe laden](?mode=himmel&pl=mars&t=60&u=0&nf=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Bei $u_0 = 0^\circ$ geschieht das Überholen am Knoten, die Breite wechselt das Vorzeichen: S-Bogen. Bei $u_0 = 90^\circ$ ist der Planet weit vom Knoten, die Breite bleibt auf einer Seite: Schleife.

</details>

**7. Venus im Fernrohr.** Venus steht einmal in 0,277 AE, einmal in 1,723 AE Entfernung. Wann erscheint sie größer, und um welchen Faktor? [Aufgabe laden](?mode=venus&t=0&vm=kopernikus&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der scheinbare Durchmesser ist umgekehrt proportional zur Entfernung: $1{,}723/0{,}277 \approx 6{,}2$. Nahe bei der Erde ist sie gut sechsmal so groß, dann aber nur als schmale Sichel oder gar nicht beleuchtet.

</details>

## Zum Weiterarbeiten

Wie Ellipsenbahnen und die Keplerschen Gesetze aussehen, zeigt die Simulation [Planetenbahnen](../../mechanik/planetenbahnen-keplersche-gesetze/). Um Sterne geht es bei [Sterne und Hertzsprung-Russell-Diagramm](../sterne-hertzsprung-russell-diagramm/), um das Weltall im Ganzen bei [Expandierendes Universum](../expandierendes-universum-hubble/).

## Ideen für den Unterricht

- **Schulhof-Modell:** Zwei Personen laufen auf Kreisen um eine „Sonne“, die innere schneller. Die innere zeigt jeweils auf die äußere und dahinter auf die Wand. Die Zeigerichtung wandert zeitweise zurück.
- **Vor der Simulation:** Die Klasse zeichnet, wie sie sich die Rückwärtsbewegung vorstellt, und prüft die Skizze danach an der Draufsicht.
- **Längerfristig beobachten:** Die Position eines hellen Planeten über mehrere Wochen in eine Sternkarte eintragen. Wann er gerade zu sehen ist, sollte vorher mit einem aktuellen Himmelskalender geprüft werden.
- **Weltbilder diskutieren:** Wenn beide Modelle dieselben Richtungen liefern, woran entscheidet man dann? Einfachheit, neue Beobachtungen und Physik als Kriterien sammeln.
