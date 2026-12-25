## Worum geht es?

Ein **elektromagnetischer Schwingkreis** besteht aus einem Kondensator (Kapazität $C$) und einer Spule (Induktivität $L$). Lädt man den Kondensator auf und verbindet ihn dann mit der Spule, beginnt eine Schwingung:

1. Der Kondensator entlädt sich über die Spule. Der Strom wächst nur langsam, weil die Spule ihn bremst (Selbstinduktion).
2. Ist der Kondensator leer, fließt der größte Strom. Jetzt steckt die ganze Energie im **Magnetfeld der Spule**.
3. Die Spule hält den Strom aufrecht und lädt den Kondensator andersherum auf.
4. Danach geht alles rückwärts – und immer so weiter.

Die Energie pendelt zwischen dem **elektrischen Feld** des Kondensators und dem **Magnetfeld** der Spule:

$$
E_\text{el} = \frac{Q^2}{2C} \qquad E_\text{mag} = \frac{1}{2} L I^2 \qquad E_\text{el} + E_\text{mag} = \text{konstant}
$$

Die Periodendauer gibt die **Thomson-Gleichung** an:

$$
T = 2\pi \sqrt{L \cdot C} \qquad f = \frac{1}{2\pi\sqrt{L \cdot C}}
$$

Größere Kapazität oder größere Induktivität machen die Schwingung langsamer. Vierfache Kapazität bedeutet doppelte Periodendauer.

### Dämpfung: drei Fälle

Jeder echte Schwingkreis hat einen Widerstand $R$. Dort wird Energie in **Wärme** umgewandelt, die Schwingung klingt ab. Die Abklingkonstante ist $\delta = \frac{R}{2L}$, der **Grenzwiderstand** $R_c = 2\sqrt{L/C}$.

| Fall | Bedingung | Verhalten |
|---|---|---|
| Schwingfall | $R < R_c$ | schwingt mit abnehmender Amplitude, $T_d = \frac{2\pi}{\sqrt{1/(LC) - \delta^2}}$ |
| aperiodischer Grenzfall | $R = R_c$ | kehrt am schnellsten ohne Überschwingen zurück |
| Kriechfall | $R > R_c$ | entlädt sich ohne Schwingung, und **langsamer**, je größer $R$ ist |

In der Simulation gilt $R$ auf 0,1 % genau bei $R_c$ als Grenzfall. Die Ansicht **Dämpfung** zeigt auch, wie lange es dauert, bis die Ladung dauerhaft unter 5 % bleibt. Diese Zeit ist etwas unterhalb von $R_c$ am kürzesten, weil dort ein kleines Überschwingen erlaubt ist. Die Stufen in der Kurve entstehen, wenn ein weiterer Ausschlag unter die 5-%-Grenze rutscht.

### Vergleich mit dem Federpendel

Schwingkreis und Federpendel gehorchen derselben Gleichung.

| Schwingkreis | Federpendel |
|---|---|
| Ladung $q$ | Auslenkung $s$ |
| Stromstärke $I$ | Geschwindigkeit $v$ |
| Induktivität $L$ | Masse $m$ (Trägheit) |
| $1/C$ | Federhärte $D$ |
| Widerstand $R$ | Reibung |
| Energie im elektrischen Feld | Spannenergie |
| Energie im Magnetfeld | Bewegungsenergie |

Mehr zur mechanischen Seite: [Federpendel](../../schwingungen-und-wellen/federpendel/).

### Selbstinduktion

Ändert sich der Strom in einer Spule, ändert sich ihr Magnetfeld, und in der Spule selbst wird eine Spannung induziert, die der Änderung entgegenwirkt (Lenzsche Regel): $u_\text{ind} = -L \cdot \frac{\Delta I}{\Delta t}$. Die Einheit der Induktivität ist das **Henry**, $1\,\text{H} = 1\,\frac{\text{V}\,\text{s}}{\text{A}}$. Die Simulation zeigt die Spannung **an** der Spule mit dem Vorzeichen $u_L = +L \cdot \frac{\Delta I}{\Delta t}$: positiv beim Ansteigen, negativ beim Abfallen des Stroms.

Zwei Zweige liegen nebeneinander: Spule mit Lampe 1 und Widerstand mit Lampe 2, jeder Zweig mit dem Widerstand $R$.

- **Einschalten:** $I(t) = I_0 \cdot (1 - e^{-t/\tau})$ mit $\tau = \frac{L}{R}$ und $I_0 = U_0/R$. Lampe 1 leuchtet später auf als Lampe 2.
- **Ausschalten:** Die Quelle ist abgetrennt, der Spulenstrom läuft durch **beide** Zweige weiter: $I(t) = I_0 \cdot e^{-t/\tau}$ mit $\tau = \frac{L}{2R}$. Lampe 2 wird rückwärts durchflossen, an der Spule liegen anfangs $2 U_0$. Ohne zweiten Zweig entsteht eine viel größere Spannung und ein Funke am Schalter.

Im Magnetfeld steckt die Energie $W = \frac{1}{2} L I^2$. Die Grundlagen dazu zeigt die [elektromagnetische Induktion](../../elektrizitaetslehre/elektromagnetische-induktion/).

### Anregung und Resonanz: So wählt ein Radio den Sender

In der Antenne erzeugen alle Sender gleichzeitig winzige Wechselspannungen. Der Schwingkreis schwingt aber nur nahe seiner **Eigenfrequenz** $f_0 = \frac{1}{2\pi\sqrt{LC}}$ kräftig mit. Mit einem Drehkondensator verändert man $C$ und damit $f_0$: Kleineres $C$ ergibt eine höhere Frequenz. Die **Güte** $Q = \frac{\sqrt{L/C}}{R}$ sagt, wie scharf die Auswahl ist; die Breite der Kurve zwischen den Stellen mit $I = I_\text{max}/\sqrt{2}$ ist $\Delta f = \frac{R}{2\pi L}$. Wie ein Erreger ein System antreibt, zeigt die [erzwungene Schwingung](../../schwingungen-und-wellen/erzwungene-schwingung-resonanz/), Zeigerdiagramme zum Reihenschwingkreis zeigt [Wechselstrom](../../elektrizitaetslehre/wechselstromkreise-zeigerdiagramm/). Wohin die Radiowellen gehören, zeigt das [elektromagnetische Spektrum](../../schwingungen-und-wellen/elektromagnetisches-spektrum/).

### Rückkopplung: ungedämpfte Schwingungen

In der **Meißner-Schaltung** steuert die Schwingung selbst einen Verstärker (Transistor), der im richtigen Takt Energie aus der Batterie nachliefert, bis Zufuhr und Verlust gleich groß sind. So erzeugen Sender, Quarzuhren und Funkchips gleichmäßige Schwingungen. Der Verlauf des Aufschaukelns in der Simulation ist eine **vereinfachte Darstellung** (kein Schaltungsmodell).

### Grenzen des Modells

- Kondensator, Spule und Widerstand sind ideal: keine Verluste außer in $R$, keine Abstrahlung, kein Sättigen des Eisenkerns.
- $L = 500\,\text{H}$ ist eine sehr große, idealisierte Spule, damit man den Verlauf verfolgen kann.
- Die Lampen werden als feste Widerstände gerechnet; echte Glühlampen ändern ihren Widerstand beim Aufheizen.
- Die Sender sind ausgedacht; das Radio besteht nur aus einem Reihenschwingkreis.

## Ausprobieren

1. Drücke **Laden und loslassen** und schalte auf das Diagramm **Energie**. Wann steckt die ganze Energie in der Spule? [Energie](?bild=energie)
2. Sage voraus, was vierfache Kapazität bewirkt. [Thomson-Diagramm](?bild=thomson)
3. Vergleiche die drei Fälle der Dämpfung. Wird das Entladen mit mehr Widerstand immer schneller? [Dämpfung](?mode=daempf&R=1000) · [Deutlicher Kriechfall](?mode=daempf&C=200&Lh=100&R=8000)
4. Ordne beim Federpendel zu: Welche Größe entspricht dem Strom? [Federpendel](?mode=pendel)
5. **Selbstinduktion:** Schalte ein, dann aus, und beobachte beide Lampen. [Einschalten](?mode=spule) · [Ausschalten](?mode=spule&sw=aus&tz=0)
6. **Radio:** Stelle den Drehkondensator so ein, dass du „Klassik“ hörst. Was passiert bei großem Widerstand? [Radio](?mode=radio&dc=127&rr=20) · [Schlechte Trennschärfe](?mode=radio&dc=127&rr=200)
7. **Rückkopplung:** Vergleiche die Schwingung [ohne](?mode=rueck&R=400&rk=0) und [mit](?mode=rueck&R=400&rk=1) Verstärker.
8. **Üben:** [Zwölf Aufgabenarten](?mode=ueben&qn=1) auf zwei Niveaus.

## Aufgaben

### Aufgabe 1: Thomson-Gleichung

Ein Schwingkreis besteht aus einer Spule mit $L = 500\,\text{H}$ (mit Eisenkern) und einem Kondensator mit $C = 40\,\mu\text{F}$. Berechne Periodendauer und Frequenz. [Nachprüfen](?C=40&Lh=500)

<details>
<summary>Lösung anzeigen</summary>

$T = 2\pi\sqrt{500\,\text{H} \cdot 40 \cdot 10^{-6}\,\text{F}} = 2\pi\sqrt{0{,}02\,\text{s}^2} \approx 0{,}889\,\text{s}$, $f = \frac{1}{T} \approx 1{,}13\,\text{Hz}$.

</details>

### Aufgabe 2: Energie im Schwingkreis

Der Kondensator aus Aufgabe 1 wird auf $U_0 = 10\,\text{V}$ geladen. Wie viel Energie enthält der Schwingkreis? Wie groß ist die größte Stromstärke?

<details>
<summary>Lösung anzeigen</summary>

$E = \frac{1}{2} C U_0^2 = \frac{1}{2} \cdot 40 \cdot 10^{-6}\,\text{F} \cdot (10\,\text{V})^2 = 0{,}002\,\text{J}$. Wenn der Kondensator leer ist, steckt alles in der Spule: $\frac{1}{2} L I_\text{max}^2 = E$, also $I_\text{max} = \sqrt{\frac{2E}{L}} = \sqrt{\frac{0{,}004}{500}}\,\text{A} \approx 2{,}83\,\text{mA}$.

</details>

### Aufgabe 3: Radiofrequenz

Ein Schwingkreis in einem Radio hat $L = 10\,\text{mH}$ und $C = 1\,\text{nF}$. Welche Frequenz hat er? Warum kann man das nicht mehr mit bloßem Auge verfolgen?

<details>
<summary>Lösung anzeigen</summary>

$f = \frac{1}{2\pi\sqrt{10^{-2} \cdot 10^{-9}}}\,\text{Hz} \approx 50\,\text{kHz}$. Der Kreis schwingt 50 000-mal pro Sekunde – viel zu schnell zum Zusehen. Deshalb arbeitet die Simulation mit sehr großen Werten für $L$ und $C$, wie bei Schulversuchen mit Eisenkernspule.

</details>

### Aufgabe 4: Einschalten einer Spule

Eine Spule ($L = 500\,\text{H}$) und eine Lampe bilden zusammen den Widerstand $R = 100\,\Omega$; die Spannung ist $10\,\text{V}$. Nach welcher Zeit hat der Strom etwa 63 % seines Endwerts erreicht? Wie groß ist der Endwert? [Selbstinduktion](?mode=spule&Lh=500&Rz=100&U0=10)

<details>
<summary>Lösung anzeigen</summary>

$\tau = \frac{L}{R} = \frac{500\,\text{H}}{100\,\Omega} = 5\,\text{s}$; nach $\tau$ ist $I = I_0(1 - e^{-1}) \approx 0{,}63 \cdot I_0$. Endwert $I_0 = \frac{U}{R} = 0{,}1\,\text{A}$. Im Magnetfeld stecken dann $W = \frac{1}{2} \cdot 500 \cdot 0{,}1^2\,\text{J} = 2{,}5\,\text{J}$.

</details>

### Aufgabe 5: Sender einstellen

Die Spule im Radio hat $L = 200\,\mu\text{H}$. Welche Kapazität braucht man für den Sender bei $800\,\text{kHz}$? [Radio](?mode=radio&dc=160&rr=20&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$C = \frac{1}{4\pi^2 f^2 L} = \frac{1}{4\pi^2 \cdot (8 \cdot 10^5)^2 \cdot 2 \cdot 10^{-4}}\,\text{F} \approx 198\,\text{pF}$.

</details>

### Aufgabe 6: Dämpfung

Ein Reihenschwingkreis hat $L = 400\,\text{H}$, $C = 100\,\mu\text{F}$ und $R = 400\,\Omega$. Berechne den Grenzwiderstand und die gedämpfte Periodendauer. [Nachprüfen](?mode=daempf&Lh=400&C=100&R=400&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$R_c = 2\sqrt{L/C} = 4000\,\Omega$, also schwingt der Kreis. $\delta = \frac{R}{2L} = 0{,}5\,\text{s}^{-1}$, $\omega_0^2 = \frac{1}{LC} = 25\,\text{s}^{-2}$, $T_d = \frac{2\pi}{\sqrt{25 - 0{,}25}}\,\text{s} \approx 1{,}263\,\text{s}$.

</details>

### Aufgabe 7: Ausschalten einer Spule

Im Aufbau mit zwei Zweigen ist $L = 400\,\text{H}$, $R = 100\,\Omega$ je Zweig und $U_0 = 10\,\text{V}$. Der Strom hat seinen Endwert erreicht, dann wird die Quelle abgetrennt. Welche Spannung liegt sofort an der Spule, und wie groß ist der Strom nach $2\,\text{s}$? [Nachprüfen](?mode=spule&sw=aus&Lh=400&Rz=100&U0=10&tz=0.5&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$I_0 = \frac{U_0}{R} = 100\,\text{mA}$. Beim Ausschalten ist der Widerstand im Kreis $2R$, die Spannung an der Spule also dem Betrag nach $2 R I_0 = 20\,\text{V}$. $\tau = \frac{L}{2R} = 2\,\text{s}$, also $I = I_0 \cdot e^{-1} \approx 36{,}8\,\text{mA}$.

</details>

## Ideen für den Unterricht

- **Einsatz:** Oberstufe (Induktion und elektromagnetische Schwingungen, oft Leistungskurs). Gut vorbereitet durch die Simulationen zum Kondensator und zur Induktion.
- **Analogie nutzen:** Erst das Federpendel wiederholen, dann die Größen paarweise zuordnen. Die Ansicht „Vergleich mit dem Federpendel“ zeigt die Paare mit ihren Werten.
- **Zeitlupe:** Die Werte sind so gewählt, dass der Kreis etwa eine Schwingung pro Sekunde macht (wie mit Eisenkernspule im Schulversuch). Mit „Zeitlupe ¼“ oder dem Regler „Zeitpunkt“ lassen sich die vier Phasen gut besprechen.
- **Häufige Stolpersteine:**
  - „Wenn der Kondensator leer ist, fließt kein Strom.“ – Genau dann ist der Strom am größten.
  - „Mehr Widerstand lässt die Schwingung immer schneller verschwinden.“ – Im Kriechfall ist es umgekehrt.
  - Die Energie geht im ungedämpften Kreis nicht verloren, sie wechselt nur den Ort.
  - Beim Ausschalten erwarten viele, dass der Strom sofort null ist. Die Spule treibt ihn weiter, der Strom in der zweiten Lampe kehrt dabei seine Richtung um.
