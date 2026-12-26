## Worum geht es?

**Weißes Licht** ist eine Mischung aus allen Farben. Ein **Prisma** zeigt das: Glas bricht blaues und violettes Licht etwas stärker als rotes. Dadurch fächert das Licht auf, und auf dem Schirm erscheint ein **Spektrum** – dieselbe Farbfolge wie im Regenbogen:

Rot – Orange – Gelb – Grün – Cyan – Blau – Violett

Diese Aufspaltung heißt **Dispersion**. Das Prisma färbt das Licht dabei nicht: Die Farben stecken schon im weißen Licht. Isaac Newton zeigte das, indem er nur eine Farbe durch ein zweites Prisma schickte. Sie blieb dieselbe.

| Farbe | Wellenlänge | Brechzahl (Kronglas, Modell) |
| --- | --- | --- |
| Rot | 660 nm | $n \approx 1{,}514$ |
| Grün | 530 nm | $n \approx 1{,}520$ |
| Violett | 410 nm | $n \approx 1{,}530$ |

Die Simulation rechnet mit der Cauchy-Näherung $n(\lambda) = 1{,}5046 + 4200\,\text{nm}^2/\lambda^2$. Rot wird am wenigsten, Violett am stärksten abgelenkt. Jenseits von Rot liegt unsichtbares **Infrarot** (Wärmestrahlung), jenseits von Violett unsichtbares **Ultraviolett**. Man kann sie mit einem Thermometer bzw. mit fluoreszierenden Stoffen nachweisen.

### Farbfilter: Absorption und Transmission

Ein **Farbfilter** lässt nur einen Teil des Lichts durch (**Transmission**) und verschluckt den Rest (**Absorption**). Ein Rotfilter lässt nur Rot durch, ein Gelbfilter Rot und Grün. Ein roter Pullover sieht rot aus, weil er alle anderen Farben verschluckt und nur Rot zurückwirft.

Ein Filter gibt dem Licht also keine Farbe dazu, er nimmt nur weg. Hinter zwei Filtern kommt höchstens so viel an wie hinter einem. Die Simulation rechnet mit **idealen Filtern** (jeder Farbbereich kommt ganz oder gar nicht durch). Echte Filter und Farben sind weicher.

### Additive Farbmischung – Licht plus Licht

Strahlen farbige Lampen auf dieselbe Stelle, **addiert** sich ihr Licht. Mit den drei **Grundfarben Rot, Grün und Blau (RGB)** kann man fast jede Farbe mischen:

- Rot + Grün = **Gelb**
- Grün + Blau = **Cyan**
- Rot + Blau = **Magenta**
- Rot + Grün + Blau = **Weiß**

So funktionieren Bildschirme: Jeder Bildpunkt besteht aus winzigen roten, grünen und blauen Leuchtpunkten. Von Weitem verschmelzen sie zu einer Farbe.

### Subtraktive Farbmischung – Filter hinter Filter

Bei Filtern, Tinte und Malfarbe wird von weißem Licht immer mehr **weggenommen**. Die Grundfarben sind hier **Cyan, Magenta und Gelb (CMY)**:

- Cyan schluckt Rot, Magenta schluckt Grün, Gelb schluckt Blau.
- Cyan + Gelb = **Grün**, Magenta + Gelb = **Rot**, Cyan + Magenta = **Blau**
- alle drei = **Schwarz**

„Alle Farben mischen“ ergibt also nicht immer Weiß und auch nicht immer Braun: Lampen werden zusammen heller, Filter und Farbstoffe zusammen dunkler. Weil echte Farbstoffe nicht ideal sind, entsteht beim Mischen im Malkasten oft ein dunkles Braun oder Grau statt Schwarz.

Drucker verwenden zusätzlich echtes Schwarz (K) – daher **CMYK**.

### Körperfarben: Warum ist der Apfel rot?

Ein Gegenstand leuchtet nicht selbst. Er wirft einen Teil des Lichts zurück und verschluckt den Rest. Ein roter Apfel wirft vor allem rotes Licht zurück. Im **weißen** Licht ist Rot enthalten – der Apfel sieht rot aus. Unter **grünem** Licht fehlt das Rot: Der Apfel kann nichts zurückwerfen und erscheint **schwarz**. Weißes Papier wirft alle Farben zurück und nimmt deshalb die Farbe der Lampe an. Unter einer gelben Natriumdampflampe (Straßenlampe) sehen viele Dinge grau oder gelblich aus.

### Farbensehen: drei Zapfenarten

In der Netzhaut sitzen drei Arten von Zapfen. Die **L-Zapfen** sprechen am stärksten auf langwelliges (rötliches) Licht an, die **M-Zapfen** auf mittleres (grünes), die **S-Zapfen** auf kurzwelliges (blaues). Das Gehirn vergleicht die drei Reize. Gelbes Licht mit 580 nm reizt L stark und M etwas weniger – genau wie eine Mischung aus rotem und grünem Licht. Deshalb kann ein Bildschirm mit nur roten, grünen und blauen Leuchtpunkten Gelb zeigen: Das Auge merkt den Unterschied nicht.

### Der Regenbogen

Jeder Regentropfen wirkt wie ein kleines Prisma mit Spiegel: Das Sonnenlicht wird beim Eintritt gebrochen, an der Rückseite gespiegelt und beim Austritt noch einmal gebrochen. Rotes Licht wird etwas schwächer gebrochen als blaues. Besonders viele Strahlen kommen unter etwa 42° (Rot) bzw. 41° (Blau) zur Sonne zurück. Darum sieht man den Bogen immer mit der Sonne im Rücken, als Kreis um den Punkt gegenüber der Sonne – Rot außen, Blau innen.

### Himmelsblau und Abendrot

Der Himmel ist nicht blau, weil sich das Meer in ihm spiegelt: Er ist auch mitten auf dem Festland blau. Das Meer dagegen sieht vor allem deshalb blau aus, weil Wasser rotes Licht stärker schluckt, und zusätzlich spiegelt seine Oberfläche den Himmel.

Die Luftmoleküle streuen kurzwelliges Licht viel stärker als langwelliges (etwa mit $1/\lambda^4$). Das gestreute Blau kommt von überall am Himmel, darum ist er blau. Ohne Lufthülle, wie auf dem Mond, wird nichts gestreut, der Himmel bleibt schwarz. Steht die Sonne tief, legt ihr Licht einen viel längeren Weg durch die Luft zurück: Das Blau ist unterwegs herausgestreut, übrig bleiben Gelb, Orange und Rot – das Abendrot.

## Modell und Grenzen

Die Simulation vereinfacht: ideale Filter, Lampen und Bildschirmfarben als schmale Bänder, Zapfenkurven als Glockenkurven, Rückstrahlung der Gegenstände mit nur drei Zahlen (Rot, Grün, Blau) und Streuung der Luft mit $1/\lambda^4$ ohne Staub und Wassertropfen. Der Farbfächer am Prisma und die Farbaufspaltung im Regentropfen sind vergrößert gezeichnet. Die Grenzen zwischen den Farbnamen sind fließend.

Zum Weiterlesen: [Brechung und Totalreflexion](../brechung-totalreflexion/) erklärt das Brechungsgesetz, das [elektromagnetische Spektrum](../../schwingungen-und-wellen/elektromagnetisches-spektrum/) die unsichtbaren Bereiche und [Polarisation](../polarisation-huygens-brechung/) das Streulicht des Himmels.

## Ausprobieren

- [Prisma](?mode=prisma): Welche Farbe wird am stärksten abgelenkt?
- [Gelbfilter](?mode=prisma&filter=yellow): Welche Farben kommen durch?
- [Newtons Versuch](?mode=prisma&zp=red): Was passiert mit rotem Licht am zweiten Prisma?
- [Rot + Grün](?mode=add&r=100&g=100&b=0): Gelb aus Licht – obwohl gar kein gelbes Licht dabei ist.
- [Cyan + Gelb](?mode=sub&c=100&m=0&y=100): Grün aus Filtern.
- [Bildschirm](?mode=pixel&r=100&g=50&b=0): Wie entsteht Orange auf dem Handy?
- [Obstteller im roten Licht](?mode=koerper&light=red) und [im grünen Licht](?mode=koerper&light=green): Welche Gegenstände werden schwarz?
- [Blatt im blauen Licht](?mode=koerper&light=blue&obj=leaf): Lies die Tabelle: Wie viel kommt an?
- [Natriumlampe](?mode=koerper&light=sodium): Warum sehen Autos unter manchen Straßenlampen alle gleich aus?
- [Auge: Gelb 580 nm](?mode=auge&lam=580&mixe=1): Vergleiche die Zapfenreize von Spektralfarbe und Bildschirm-Mischung.
- [Regenbogen](?mode=regen&rb=86): Verschiebe den Einfallspunkt. Wann kommt das Licht unter dem größten Winkel zurück?
- [Mittags](?mode=himmel&el=60) und [abends](?mode=himmel&el=2): Drücke „Sonnenuntergang“ und beobachte die Kurve.
- [Ohne Lufthülle](?mode=himmel&el=40&air=0): Wie sieht der Himmel auf dem Mond aus?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf zwei Niveaus, mit Skizze und Fotos.

## Aufgaben

**1. Lichtmischung.** Ein roter und ein blauer Scheinwerfer beleuchten dieselbe Stelle einer weißen Wand. Welche Farbe entsteht? [Aufgabe laden](?mode=add&r=100&g=0&b=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

**Magenta** (Purpur). Rot und Blau addieren sich; Grün fehlt.

</details>

**2. Filter hintereinander.** Weißes Licht fällt durch einen Gelbfilter und danach durch einen Cyanfilter. Was kommt heraus? [Aufgabe laden](?mode=sub&c=100&m=0&y=100&_hide=1)

<details><summary>Lösung anzeigen</summary>

Der Gelbfilter verschluckt Blau, übrig bleiben Rot und Grün. Der Cyanfilter verschluckt davon Rot. Es bleibt **Grün**.

</details>

**3. Rote Schrift unter grünem Licht.** Ein Plakat mit roter Schrift auf weißem Grund wird nur mit grünem Licht beleuchtet. Wie sieht es aus?

<details><summary>Lösung anzeigen</summary>

Der weiße Hintergrund wirft das grüne Licht zurück und erscheint **grün**. Die rote Schrift verschluckt Grün und wirft nur Rot zurück – das fehlt aber. Sie erscheint **schwarz**.

</details>

**4. Bildschirm.** Welche Leuchtpunkte eines Bildschirms leuchten, wenn er Weiß, Gelb bzw. Schwarz zeigt? [Aufgabe laden](?mode=pixel&r=100&g=100&b=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Weiß: alle drei (Rot, Grün, Blau) voll. Gelb: Rot und Grün. Schwarz: keiner.

</details>

**5. Obst im roten Licht.** Wie sehen ein roter Apfel, ein grünes Blatt und weißes Papier im roten Licht aus? [Aufgabe laden](?mode=koerper&light=red&_hide=1)

<details><summary>Lösung anzeigen</summary>

Apfel rot, Blatt schwarz (es wirft kaum Rot zurück), Papier rot (es wirft alles zurück, was ankommt – hier nur Rot).

</details>

**6. Regenbogen.** Am Nachmittag steht die Sonne im Westen. In welche Richtung musst du schauen, um einen Regenbogen zu sehen, und ist Rot innen oder außen? [Aufgabe laden](?mode=regen&rb=86&_hide=1)

<details><summary>Lösung anzeigen</summary>

Nach Osten, mit der Sonne im Rücken. Rot liegt außen (etwa 42°), Blau innen (etwa 41°).

</details>

**7. Streuung.** Wie viel Mal so stark wird Licht von 450 nm an Luftmolekülen gestreut wie Licht von 650 nm? [Aufgabe laden](?mode=himmel&el=40&_hide=1)

<details><summary>Lösung anzeigen</summary>

$(650 / 450)^4 \approx 4{,}4$. Blaues Licht wird also gut viermal so stark gestreut wie rotes.

</details>

## Ideen für den Unterricht

- **Versuch:** Mit Taschenlampen und Farbfolien die additive Mischung an der Wand zeigen; mit übereinandergelegten Folien die subtraktive.
- **Lupe auf den Bildschirm:** Mit einer Handy-Lupe die RGB-Leuchtpunkte eines Bildschirms betrachten und mit der Simulation vergleichen.
- **Infrarot nachweisen:** Mit einer Handykamera die Fernbedienung ansehen – die Kamera „sieht“ Infrarot.
- **Vernetzung:** Warum ist der Himmel blau und der Sonnenuntergang rot? Blaues Licht wird stärker gestreut. Im Prisma wird es auch stärker abgelenkt, allerdings aus einem anderen Grund: Dort geht es um die Brechzahl des Glases.
