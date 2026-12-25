## Worum geht es?

Elektrischen Strom sieht man nicht. Man erkennt ihn an seinen **Wirkungen**. Und genau diese Wirkungen machen ihn nützlich und gefährlich.

### Die Wirkungen des Stroms

- **Wärmewirkung:** Ein Draht, durch den Strom fließt, wird warm. Toaster, Bügeleisen, Föhn und Tauchsieder nutzen das.
- **Lichtwirkung:** Wird der Draht sehr heiß, glüht er – so arbeitet die Glühlampe. LEDs erzeugen Licht auf andere Weise und werden dabei viel weniger warm.
- **Magnetische Wirkung:** Ein Draht mit Strom ist von einem Magnetfeld umgeben. Als Spule mit Eisenkern (**Elektromagnet**) hebt er Büroklammern, lässt eine Klingel läuten und dreht Motoren.
- **Chemische Wirkung:** Strom durch Salzwasser oder eine Salzlösung trennt Stoffe (**Elektrolyse**). So werden Metalle beschichtet und Akkus geladen.

Je größer die Stromstärke, desto stärker die Wirkung.

### Strom wird nicht verbraucht

In der Ansicht „Wirkungen“ stehen zwei Strommesser, einer vor und einer hinter dem Gerät. Beide zeigen **denselben Wert**: Die Ladungen gehen nirgends verloren. Das Gerät wandelt **elektrische Energie** in Wärme, Licht oder Bewegung um. Für das einfache Gerät gelten

$$I = \frac{U}{R} \qquad P = U \cdot I$$

mit der Spannung $U$, dem Widerstand $R$ und der Leistung $P$. Die Simulation rechnet mit einem festen Widerstand je Gerät. In Wirklichkeit ändert sich der Widerstand eines Glühdrahts stark mit seiner Temperatur – mehr dazu beim [Ohm’schen Gesetz](../ohmsches-gesetz/). Wie ein Stromkreis aufgebaut ist, zeigt der [einfache Stromkreis](../einfacher-stromkreis/).

### Sicherung und Kurzschluss

Berühren sich die beiden Zuleitungen direkt, fließt der Strom am Gerät vorbei durch einen Weg fast ohne Widerstand: ein **Kurzschluss**. Die Stromstärke wird sehr groß, die Kabel heizen sich auf – es kann brennen. Eine **Schmelzsicherung** enthält einen dünnen Draht, der bei zu großer Stromstärke durchschmilzt. Im Haus übernehmen das **Leitungsschutzschalter** (Sicherungsautomaten), die man wieder einschalten kann.

### Gefahr für den Menschen

Unser Körper leitet Strom, weil er viel Salzwasser enthält. Fließt Strom durch ihn hindurch, wirkt er auf Muskeln, Nerven und Herz.

| Körperstrom (Wechselstrom) | Wirkung (Richtwerte) |
|---|---|
| unter 1 mA | kaum spürbar |
| 1–10 mA | Kribbeln, Schreck |
| ab etwa 10 mA | Muskeln verkrampfen – man kann oft nicht mehr loslassen |
| über 50 mA | Herzkammerflimmern möglich – Lebensgefahr |

Entscheidend sind **Stromstärke, Dauer und Weg** durch den Körper. Die Spannung allein sagt nicht alles: Sie treibt den Strom, und wie viel fließt, hängt auch vom Widerstand ab. Nasse Haut leitet viel besser als trockene. Die Simulation rechnet mit etwa 3000 Ω (trocken) und 1000 Ω (nass). Bei kleinen Spannungen ist der wirkliche Widerstand höher, das Modell überschätzt dort den Strom. Sicher ist: **Die Steckdose (230 V) ist lebensgefährlich**, besonders im Bad.

### Im Haushalt: Ströme addieren sich

Jedes Gerät zieht den Strom $I = \frac{P}{U}$: ein Wasserkocher mit 2000 W bei 230 V etwa 8,7 A. An einer Mehrfachsteckdose addieren sich die Ströme in der Zuleitung. Ein Stromkreis ist meist mit **16 A** abgesichert: Kocher, Föhn und Heizlüfter zusammen (über 25 A) lösen den Leitungsschutzschalter aus. Die Simulation schaltet vereinfacht sofort über 16 A ab; ein echter Schalter braucht bei leichter Überlast einige Zeit. In der Leitung selbst entsteht Wärme,

$$Q = R \cdot I^2 \cdot t,$$

und weil $I$ im Quadrat steht, heizt der doppelte Strom die Leitung viermal so stark. In 10 m Kabel (1,5 mm², Hin- und Rückleiter zusammen etwa 0,24 Ω) sind es bei 16 A rund 60 W.

### Viel Watt heißt nicht viel Verbrauch

Abgerechnet wird nicht die Leistung, sondern die **Energie** $E = P \cdot t$. Ein Wasserkocher mit 2000 W läuft nur wenige Minuten am Tag (5 Minuten: etwa 0,17 kWh). Ein Kühlschrank braucht im Mittel nur etwa 17 W, aber rund um die Uhr: etwa 0,41 kWh. Die Werte sind Beispiele; 1 kWh ist hier mit 0,35 € angesetzt. Mehr zu Energie und Leistung: [Arbeit und Leistung](../../mechanik/arbeit-und-leistung-treppe/), [Energieversorgung](../energieversorgung-kraftwerke-strommix/).

### Drei Schutzmaßnahmen, die man nicht verwechseln darf

| Schutz | Was er merkt | Wovor er schützt |
|---|---|---|
| Sicherung, Leitungsschutzschalter | zu großen Strom (über 16 A) | die Leitung vor Überhitzung und Brand |
| FI-Schalter (30 mA) | Unterschied zwischen Hin- und Rückstrom | Menschen bei Strom zur Erde |
| Schutzleiter (grün-gelb) | – er leitet einen Fehlerstrom zur Erde ab | Menschen vor einem Gehäuse unter Spannung |

- Die **Sicherung schützt nicht den Menschen**: Schon 0,05 A können tödlich sein, sie löst erst bei mehr als 16 A aus.
- Der **FI schützt nicht vor Überlast**: Bei Überlast fließt in beiden Leitern gleich viel, er merkt nichts.
- Der **FI schützt auch nicht immer**: Wer Außenleiter und Neutralleiter gleichzeitig berührt und dabei isoliert steht, wird durchströmt, ohne dass Strom zur Erde fließt.
- Bei einem Gehäuseschluss mit Schutzleiter fließt ein sehr großer Strom, die Sicherung löst sofort aus.

Manche Geräte brauchen keinen Schutzleiter, weil sie **schutzisoliert** sind (Zeichen: zwei Quadrate ineinander).

### Verhalten bei einem Stromunfall

1. **Zuerst den Strom abschalten:** Stecker ziehen oder Sicherung aus. Die verunglückte Person nicht anfassen, solange sie mit der Leitung verbunden ist.
2. **Notruf 112** wählen und Erste Hilfe leisten, Erwachsene holen.
3. Auch wenn es der Person gut geht: nach einem Stromschlag ärztlich untersuchen lassen.

Bei Hochspannung (Bahn, Freileitungen) großen Abstand halten und sofort 112 wählen; schon die Annäherung ist lebensgefährlich. **Niemals an Steckdosen, Leitungen oder am 230-V-Netz experimentieren.** Versuche macht man nur mit Batterien oder Netzgeräten mit Kleinspannung und unter Aufsicht.

### Warum dem Vogel nichts passiert

Ein Vogel ist **kein Isolator**. Er sitzt auf **einem** Seil und überbrückt nur wenige Zentimeter. Der kurze Drahtabschnitt hat fast keinen Widerstand, deshalb liegt zwischen den Füßen fast keine Spannung (bei 200 A und 5 cm etwa 1 mV). Durch den Vogel fließt praktisch nichts. Gefährlich wird es, wenn ein Körper zwei Stellen mit großem Spannungsunterschied verbindet: zwei Seile oder ein Seil und die Erde, etwa über eine nasse Drachenschnur.

### Verkupfern: die chemische Wirkung nutzen

Fließt Strom durch eine Kupfersalz-Lösung, wandern die positiven Kupfer-Ionen zum **Minuspol (Kathode)** und werden dort zu Kupfer. Die Platte am Pluspol besteht aus demselben Metall und löst sich auf. Nach Faraday gilt

$$m = \frac{I \cdot t \cdot M}{z \cdot F}$$

mit der molaren Masse $M$, der Ladungszahl $z$ (Kupfer 2, Silber 1, Nickel 2) und $F \approx 96\,485\,\text{C/mol}$. Pro Amperestunde sind das etwa 1,19 g Kupfer, 4,02 g Silber oder 1,09 g Nickel (bei 100 % Stromausbeute). Mehr in der Chemie: [Elektrolyse](../../../chemie/redox-und-elektrochemie/elektrolyse/) und [Faraday-Gesetze](../../../chemie/redox-und-elektrochemie/faraday-gesetze/).

### Schrottkran: die magnetische Wirkung nutzen

Ein Lasthebemagnet ist eine große Spule mit Eisenkern. Mehr Windungen und mehr Strom machen ihn stärker – doppelt so viele Windungen wirken wie doppelt so viel Strom. Irgendwann ist das Eisen **gesättigt** und wird kaum noch stärker. Schaltet man den Strom ab, fällt der Schrott herunter. Die Haltekraft in der Simulation folgt einem vereinfachten Modell. Das Feld der Spule selbst untersuchst du bei [Magnetfeld von Leiter und Spule](../magnetfeld-leiter-spule/).

## Ausprobieren

- [Glühlampe](?mode=wirkungen&geraet=lampe&U=6&sich=2&kurz=0): Erhöhe die Spannung. Wie ändern sich Strom, Leistung und Helligkeit?
- [Heizdraht](?mode=wirkungen&geraet=heiz&U=12&sich=5&kurz=0): Was passiert mit einer 2-A-Sicherung?
- [Kurzschluss](?mode=wirkungen&geraet=lampe&U=6&sich=2&kurz=1): Warum brennt die Sicherung durch?
- [Steckdose](?mode=gefahr&quelle=netz&nass=1&fi=0): Schalte den FI-Schalter ein und vergleiche trockene und nasse Haut.
- [Frühstück](?mode=haushalt&kocher=1&toaster=1&foehn=0&heizer=0&lampe=1&laden=1) und [Überlast](?mode=haushalt&kocher=1&foehn=1&heizer=1&toaster=0&lampe=1&laden=1): Wie viele Geräte verträgt der Stromkreis? Tippe die Geräte an.
- [Energie an einem Tag](?mode=haushalt&hsicht=energie&kmin=5&lh=5): Ab wie vielen Kocher-Minuten braucht der Kocher mehr als der Kühlschrank?
- [Defekt mit Schutzleiter](?mode=schutz&pe=1&fi=0&fehl=1), [ohne Schutzleiter](?mode=schutz&pe=0&fi=0&fehl=1) und [mit FI](?mode=schutz&pe=0&fi=1&fehl=1): Drücke „Gehäuse berühren“.
- [Überlast mit FI](?mode=schutz&fall=ueberlast&fi=1) und [zwei Leiter berührt](?mode=schutz&fall=beide&fi=1): Was merkt der FI?
- [Vogel auf einem Seil](?mode=vogel&kon=eins), [Storch an zwei Seilen](?mode=vogel&kon=zwei) und [Drachenschnur](?mode=vogel&kon=boden).
- [Schlüssel verkupfern](?mode=galvanik&gmet=cu&gi=1&gt=30) und [Löffel versilbern](?mode=galvanik&gmet=ag&gi=0.5&gt=60): Wie viel Metall scheidet sich ab?
- [Schrottkran](?mode=kran&kn=500&ki=3&kl=600) und [zu wenig Strom](?mode=kran&kn=300&ki=2&kl=1000): Wie viele Windungen oder wie viel Strom braucht der Kran für 1000 kg?
- [Üben](?mode=ueben&qn=1): zwölf Aufgabenarten auf zwei Niveaus.

## Aufgaben

**1. Elektromagnet.** Wie kannst du erreichen, dass der Elektromagnet mehr Büroklammern hält? [Aufgabe laden](?mode=wirkungen&geraet=spule&U=4&sich=5&kurz=0)

<details><summary>Lösung anzeigen</summary>

Die Spannung erhöhen: Dann fließt mehr Strom, und die magnetische Wirkung wird stärker. (Auch mehr Windungen würden helfen.)

</details>

**2. Kurzschluss.** Bei 6 V und einem Kurzschluss fließen etwa 15 A. Was würde ohne Sicherung passieren? [Aufgabe laden](?mode=wirkungen&geraet=lampe&U=6&sich=5&kurz=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Die Leitungen würden sehr heiß, die Isolierung könnte schmelzen und einen Brand auslösen. Die Sicherung unterbricht den Strom vorher.

</details>

**3. Nasse Hände.** Berechne den Körperstrom bei 230 V für trockene (3000 Ω) und nasse Haut (1000 Ω). [Aufgabe laden](?mode=gefahr&quelle=netz&nass=1&fi=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Trocken: $I = \dfrac{230\,\text{V}}{3000\,\Omega} \approx 77$ mA. Nass: $I = \dfrac{230\,\text{V}}{1000\,\Omega} = 230$ mA. Beides ist lebensgefährlich.

</details>

**4. Mehrfachsteckdose.** Wasserkocher (2000 W), Toaster (900 W) und Föhn (1800 W) laufen an einer Steckdosenleiste, der Stromkreis hat 16 A. Löst die Sicherung aus? [Aufgabe laden](?mode=haushalt&kocher=1&toaster=1&foehn=1&heizer=0&lampe=0&laden=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

$I = \dfrac{4700\,\text{W}}{230\,\text{V}} \approx 20{,}4$ A – mehr als 16 A, die Sicherung löst aus.

</details>

**5. Energie vergleichen.** Ein Wasserkocher (2000 W) läuft 6 Minuten, ein Fernseher mit 100 W läuft 3 Stunden. Welches Gerät braucht mehr Energie?

<details><summary>Lösung anzeigen</summary>

Kocher: $E = 2\,\text{kW} \cdot 0{,}1\,\text{h} = 0{,}2$ kWh. Fernseher: $E = 0{,}1\,\text{kW} \cdot 3\,\text{h} = 0{,}3$ kWh. Der Fernseher braucht mehr, obwohl er viel weniger Watt hat.

</details>

**6. Wärme im Kabel.** Eine Zuleitung hat 0,3 Ω Widerstand. Wie viel Wärme entsteht in 10 Minuten bei 10 A, wie viel bei 20 A?

<details><summary>Lösung anzeigen</summary>

$Q = R \cdot I^2 \cdot t$: Bei 10 A sind es $0{,}3 \cdot 100 \cdot 600\,\text{J} = 18$ kJ, bei 20 A sind es 72 kJ, also viermal so viel.

</details>

**7. Versilbern.** Ein Löffel wird 1 Stunde lang mit 0,5 A versilbert. Wie viel Silber scheidet sich ab ($M \approx 107{,}87$ g/mol, $z = 1$)? [Aufgabe laden](?mode=galvanik&gmet=ag&gi=0.5&gt=60&_hide=1)

<details><summary>Lösung anzeigen</summary>

$m = \dfrac{0{,}5 \cdot 3600 \cdot 107{,}87}{1 \cdot 96485}\,\text{g} \approx 2{,}01$ g.

</details>

## Ideen für den Unterricht

- **Typenschilder lesen:** Leistungen von Geräten notieren (nur ablesen, nichts öffnen), Strom $I = P : U$ und Energie $E = P \cdot t$ für einen Tag berechnen.
- **Fehlvorstellungen sammeln:** „Strom wird verbraucht“, „Nur hohe Spannung ist gefährlich“, „Der Vogel ist isoliert“, „Der FI schützt vor Überlast“, „Die Sicherung schützt Menschen“, „Viel Watt heißt viel Verbrauch“. Zu jeder gibt es eine passende Ansicht.
- **Schutzmaßnahmen ordnen:** Die Tabelle oben als Kartenspiel mit Auslöser und Schutzziel.
- **Versuche** nur mit Batterien oder Netzgeräten bis 24 V und unter Aufsicht.
