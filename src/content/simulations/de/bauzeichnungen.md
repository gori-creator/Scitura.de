## Worum geht es?

Ein Haus ist dreidimensional, ein Bauplan ist flach. Damit man trotzdem alle Maße ablesen kann, zeichnet man das Gebäude mehrmals, jedes Mal aus einer anderen Richtung. Jede Zeichnung ist eine **Parallelprojektion**: Alle Punkte werden entlang paralleler Strahlen auf die Zeichenebene übertragen.

### Drei Ansichten

Blickt man genau senkrecht auf die Zeichenebene, entstehen die drei Ansichten der Dreitafelprojektion. Für jede gibt es zwei gebräuchliche Namen:

- **Aufriss** oder **Vorderansicht**: Blick von vorn. Man sieht Länge und Höhe.
- **Grundriss** oder **Draufsicht**: Blick von oben. Man sieht Länge und Breite.
- **Seitenriss** oder **Seitenansicht**: Blick von links. Man sieht Breite und Höhe.

In Deutschland ist die **Projektionsmethode 1** üblich. Der Grundriss steht **unter** dem Aufriss, die Ansicht von links steht **rechts** neben dem Aufriss. Im Grundriss liegt die Vorderseite unten, im Seitenriss liegt sie rechts. Zusammengehörige Punkte verbindet man durch **Ordnungslinien**. Den Weg vom Grundriss in den Seitenriss lenkt eine Hilfslinie unter 45° um.

Kanten, die in einer Blickrichtung hinter einer Fläche liegen, zeichnet man **gestrichelt**.

### Der Grundriss beim Architekten

Ein Wohnungsgrundriss ist keine Draufsicht auf das Dach. Man denkt sich das Haus etwa 1 m über dem Fußboden waagerecht aufgeschnitten, nimmt den oberen Teil ab und schaut von oben hinein. So sieht man Wände, Türen und Fenster. Ein **senkrechter Schnitt** zeigt dagegen Geschosse, Decken und Treppen.

### Maßstab

Im Maßstab 1 : 100 entspricht 1 cm im Plan 100 cm, also 1 m in Wirklichkeit. Im Maßstab 1 : 50 sind es 0,5 m. Wer eine Fläche bestimmt, rechnet **zuerst die Längen um** und multipliziert dann. Mehr dazu in der Simulation [Maßstab](../massstab-karte-wirklichkeit/).

### Schrägbild

Das **Schrägbild** zeigt einen Körper räumlich in einer Zeichnung. Die Vorderfläche bleibt unverzerrt. Kanten, die nach hinten laufen, zeichnet man unter einem Winkel $\alpha$ und verkürzt sie mit einem Faktor $k$.

Üblich ist in der Schule $\alpha = 45°$ und $k = \tfrac12$. Das ist eine Konvention, kein Naturgesetz. Schulbücher benutzen die Namen **Kavalierprojektion** und **Kabinettprojektion** dafür nicht einheitlich. In der **Isometrie** dagegen bleiben alle drei Kantenrichtungen unverkürzt, die waagerechten Kanten laufen unter 30°.

### Wahre Größe

Eine Strecke oder Fläche erscheint in einer Ansicht nur dann in **wahrer Größe**, wenn sie **parallel** zur Zeichenebene liegt. Eine schräge Dachfläche liegt in keiner der drei Tafeln parallel:

- Im Grundriss erscheint sie **verkürzt**.
- Die Dachschräge $s$ sieht man beim Satteldach aber im Giebel in wahrer Länge. Mit dem [Satz des Pythagoras](../../geometrie/satz-des-pythagoras/) gilt $s = \sqrt{h_1^2 + h_2^2}$, wobei $h_1$ die halbe Hausbreite und $h_2$ die Höhe des Firsts über der Traufe ist.
- Die ganze Fläche sieht man erst, wenn man sie **umklappt**, bis sie flach liegt.

Die Dachneigung gibt man in Grad oder in Prozent an. Prozent bedeutet: Höhe geteilt durch waagerechte Länge, mal 100. Deshalb sind $100\,\%$ genau $45°$ und nicht $90°$.

Ist jede Dachfläche gleich stark geneigt und gibt es keinen Überstand, dann gilt: Dachfläche = Grundrissfläche : $\cos \beta$. Bei unterschiedlichen Neigungen muss man die Flächen einzeln berechnen.

### Treppen

Die **Steigung** $s$ ist die Höhe einer Stufe, der **Auftritt** $a$ ihre Tiefe. Bequem geht sich eine Treppe meist, wenn $2s + a$ ungefähr 63 cm ergibt. Das ist eine **Faustregel** für die Schrittlänge und keine Bauvorschrift.

### Körper aus Würfeln

Im **Bauplan** steht in jedem Feld, wie viele Würfel dort übereinanderliegen. Daraus folgen Aufriss, Seitenriss und Grundriss eindeutig. Umgekehrt gilt das nicht: Zu drei Ansichten können mehrere verschiedene Körper passen, sogar mit verschieden vielen Würfeln.

Verwandt: [Körpernetze](../koerpernetze/), [Prisma und Zylinder](../prisma-und-zylinder/), [Quadervolumen](../quader-volumen/).

## Ausprobieren

- [Haus in drei Ansichten](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3): Verfolge die Ordnungslinien. Wo erscheint der First im Seitenriss?
- [Punkt am First](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3&pt=9): Lies ab, welche beiden Maße jede Ansicht von P zeigt.
- [Quader mit Rinne](?mode=tafeln&body=nut&a=10&b=6&h=4&d=3): Warum ist nur in einer Ansicht eine Linie gestrichelt?
- [Schrägbild neben Isometrie](?mode=schraeg&body=quader&a=6&b=6&h=6&al=45&k=0.5&iso=1): Welches Bild sieht eher wie ein Würfel aus?
- [Doppelbett im Schlafzimmer](?mode=grundriss&ms=50&rm=schlafen&mo=doppelbett&mx=62&my=2): Verschiebe das Bett. Wo passt es nicht?
- [Satteldach umklappen](?mode=dach&rt=sattel&ra=10&rb=6&beta=45&kl=0): Schiebe den Regler „Umklappen“ und beobachte die Fläche.
- [Walmdach](?mode=dach&rt=walm&ra=12&rb=8&beta=35): Vergleiche die Gesamtfläche mit der eines Satteldachs bei gleichen Maßen.
- [So entsteht der Grundriss](?mode=schnitt&cut=waag): Vergleiche Draufsicht und Grundriss.
- [Gleiche Ansichten, anderer Körper](?mode=wuerfel&wb=221/231/122&gleich=1): Baue selbst einen dritten Körper mit denselben Ansichten.

## Aufgaben

**1. Wand im Plan.** Eine Wand ist im Plan 1 : 50 genau 7 cm lang. Wie lang ist sie in Wirklichkeit? [Aufgabe laden](?mode=grundriss&ms=50&_hide=1)

<details><summary>Lösung anzeigen</summary>

1 cm im Plan sind 0,5 m. Also $7 \cdot 0{,}5\,\text{m} = 3{,}5\,\text{m}$.

</details>

**2. Zimmerfläche.** Das Wohnzimmer ist 5 m lang und 4 m breit. Wie groß ist es im Plan 1 : 100, wie groß in Wirklichkeit? [Aufgabe laden](?mode=grundriss&ms=100&rm=wohnen&_hide=1)

<details><summary>Lösung anzeigen</summary>

Im Plan 5 cm mal 4 cm, also 20 cm². In Wirklichkeit 20 m². Die Fläche wächst beim Umrechnen mit dem Faktor $100^2 = 10\,000$.

</details>

**3. Ansicht zuordnen.** In welcher Ansicht sieht man beim Haus mit Satteldach den dreieckigen Giebel? [Aufgabe laden](?mode=tafeln&body=haus&a=10&b=6&h=3&d=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Im Seitenriss. Der Giebel liegt an der Schmalseite und ist parallel zur Seitentafel.

</details>

**4. Schrägbild.** Ein Würfel mit 6 cm Kantenlänge wird mit $\alpha = 45°$ und $k = \tfrac12$ gezeichnet. Wie lang zeichnest du die nach hinten laufenden Kanten? [Aufgabe laden](?mode=schraeg&body=quader&a=6&b=6&h=6&al=45&k=0.5&_hide=1)

<details><summary>Lösung anzeigen</summary>

$6\,\text{cm} \cdot \tfrac12 = 3\,\text{cm}$. Die Kanten der Vorderfläche bleiben 6 cm lang.

</details>

**5. Dachschräge und Dachfläche.** Ein Haus ist 10 m lang und 8 m breit, das Satteldach ist $35°$ geneigt. Wie lang ist die Dachschräge, wie groß ist die Dachfläche? [Aufgabe laden](?mode=dach&rt=sattel&ra=10&rb=8&beta=35&_hide=1)

<details><summary>Lösung anzeigen</summary>

$s = 4\,\text{m} : \cos 35° \approx 4{,}88\,\text{m}$. Die Dachfläche ist $80\,\text{m}^2 : \cos 35° \approx 97{,}7\,\text{m}^2$.

</details>

**6. Neigung in Prozent.** Wie viel Prozent Neigung sind $45°$? Und was bedeutet $100\,\%$? [Aufgabe laden](?mode=dach&rt=pult&ra=10&rb=6&beta=45&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\tan 45° = 1$, also $100\,\%$. Auf 1 m waagerecht geht es 1 m hoch. $100\,\%$ ist also nicht senkrecht.

</details>

**7. Treppe.** Eine Treppe überwindet 2,80 m mit 16 gleich hohen Stufen. Der Auftritt ist 28 cm. Passt sie zur Faustregel? [Aufgabe laden](?mode=schnitt&cut=quer&ge=2&gh=2.8&st=16&au=28&_hide=1)

<details><summary>Lösung anzeigen</summary>

$s = 280\,\text{cm} : 16 = 17{,}5\,\text{cm}$. Dann ist $2s + a = 35 + 28 = 63\,\text{cm}$. Die Treppe passt zur Faustregel.

</details>

**8. Würfelkörper.** Die drei Ansichten eines Würfelkörpers sind bekannt. Kann es trotzdem mehrere Körper geben? [Aufgabe laden](?mode=wuerfel&wb=120/310/201&_hide=1)

<details><summary>Lösung anzeigen</summary>

Ja. Zu diesem Bauplan gibt es 5 verschiedene Körper mit denselben drei Ansichten, sie haben 10 bis 12 Würfel.

</details>

### Häufige Irrtümer

- „Die Draufsicht ist der Wohnungsgrundriss.“ Die Draufsicht auf ein Haus zeigt nur das Dach. Der Grundriss beim Architekten ist ein Schnitt.
- „Im Schrägbild ist jede Kante so lang wie in Wirklichkeit.“ Die nach hinten laufenden Kanten sind verkürzt.
- „Im Grundriss sieht man die Größe des Daches.“ Schräge Flächen erscheinen dort kleiner.
- „100 % Neigung heißt senkrecht.“ 100 % sind 45°.
- „Drei Ansichten legen einen Körper immer fest.“ Es kann mehrere passende Körper geben.

## Ideen für den Unterricht

- Körper aus Steckwürfeln bauen, die drei Ansichten zeichnen und die Zeichnung an eine andere Gruppe geben. Vergleicht danach: Ist derselbe Körper nachgebaut worden?
- Den eigenen Klassenraum ausmessen und im Maßstab 1 : 50 zeichnen. Danach Möbel als Papierschablonen verschieben.
- Vor dem Umklappen schätzen lassen, ob die Dachfläche größer oder kleiner als die Grundfläche ist.
- An einer Treppe im Schulhaus Steigung und Auftritt messen und die Faustregel prüfen.
- Schrägbild und Isometrie desselben Körpers zeichnen und begründen, welches Bild man wofür nimmt.
