## Worum geht es?

Laserlicht ist besonders: Es kommt fast aus einer einzigen Wellenlänge, ist eng gebündelt und **kohärent**, die Wellen schwingen über lange Strecken im Takt. Das Wort LASER beschreibt, wie es entsteht: *Light Amplification by Stimulated Emission of Radiation*, Lichtverstärkung durch stimulierte Emission.

## Drei Wege, wie Licht und Atom zusammenwirken

- **Absorption:** Ein Atom im unteren Niveau nimmt ein Photon passender Energie auf und ist angeregt.
- **Spontane Emission:** Ein angeregtes Atom sendet nach zufälliger Zeit ein Photon in eine zufällige Richtung aus. So leuchten Leuchtröhren und die Sonne.
- **Stimulierte Emission:** Ein Photon trifft ein **angeregtes** Atom und löst ein zweites aus, mit gleicher Energie, Richtung, Polarisation und Phase.

Ein Photon passt, wenn seine Energie dem Abstand der Niveaus entspricht:

$$ \Delta E = h \cdot f = \frac{h \cdot c}{\lambda} \approx \frac{1239{,}84\ \text{eV}\cdot\text{nm}}{\lambda} $$

Die Energie ist dabei erhalten: Vorher gibt es ein angeregtes Atom und ein Photon, nachher ein Atom im Grundzustand und zwei Photonen. Das zweite Photon bezahlt das Atom.

## Besetzung und Inversion

Normalerweise sitzen fast alle Atome unten. Im Wärmegleichgewicht gilt die **Boltzmann-Verteilung**

$$ \frac{N_2}{N_1} = e^{-\Delta E/(k T)} < 1 $$

Heizen allein liefert also nie mehr Atome oben als unten. Licht wird erst dann häufiger verstärkt als verschluckt, wenn $N_2 > N_1$ ist: **Besetzungsinversion**. Dafür wird **gepumpt**.

| System | Weg der Atome | Anteil oben bei Pumprate $r$ (in spontanen Raten) |
| --- | --- | --- |
| 2 Niveaus | derselbe Übergang pumpt und leert | $r/(1+2r)$, höchstens 50 % |
| 3 Niveaus (Rubin) | Pumpniveau, dann schnell nach E₂, Laser zum Grundzustand | $r/(1+r)$, Inversion erst für $r > 1$ |
| 4 Niveaus (Nd:YAG, He-Ne) | Laser endet in E₁, das sich rasch leert | Inversion schon bei kleiner Pumprate |

Die Werte sind vereinfachte Ratengleichungen: Das Pumpniveau leert sich sofort, die Niveaus sind gleich entartet, und Laserlicht gibt es in diesem Teil noch nicht.

## Der Resonator

Zwei Spiegel schicken das Licht immer wieder durch das Medium. Ein Spiegel lässt einen kleinen Teil hinaus, das ist der Strahl. Je Umlauf wächst das Licht um den Faktor

$$ F = R \cdot (1-V) \cdot (1+g)^2 $$

($R$ Reflexion des Auskoppelspiegels, $V$ sonstige Verluste, hier 0,5 %, $g$ Verstärkung je Durchgang). Erst wenn $F > 1$ ist, **schwingt der Laser an**. Die Schwelle ist

$$ g_\text{th} = \frac{1}{\sqrt{R\,(1-V)}} - 1 $$

Wächst das Licht, verbraucht es angeregte Atome, und die Verstärkung sinkt, bis sie genau der Schwelle entspricht (**Sättigung**). Mehr Spiegelung ist nicht immer besser: Bei $R$ nahe 100 % bleibt zwar viel Licht im Resonator, aber nur wenig kommt heraus.

Zwischen den Spiegeln passen nur stehende Wellen (siehe [Stehende Wellen](../../schwingungen-und-wellen/stehende-wellen/)). Ihre Frequenzen haben den Abstand $\Delta\nu = c/(2L)$. In einer Röhre können mehrere solche **Moden** gleichzeitig laufen.

## Laserlicht im Vergleich

- Die **Linienbreite** ist schmal, aber nicht null. Beim He-Ne-Laser etwa 1,5 GHz, also rund 0,002 nm. Die **Kohärenzlänge** ist ungefähr $\lambda^2/\Delta\lambda \approx c/\Delta\nu$, hier etwa 0,2 m. Stabilisierte Laser erreichen viel mehr.
- Der Strahl ist eng, aber **nicht völlig parallel**: Beugung öffnet ihn. Für einen idealen Strahl vom Durchmesser $d_0$ gilt ungefähr $\theta = 4\lambda/(\pi d_0)$.
- Kohärentes Licht zeigt Interferenz besonders gut ([Doppelspalt und Gitter](../../optik/doppelspalt-gitter/), [Mach-Zehnder-Interferometer](../mach-zehnder-interferometer/)).

## Sicherheit (Entwurf, maßgeblich sind Norm und Geräteschild)

Gefährlich ist nicht die Gesamtleistung, sondern die **Leistung pro Fläche**: Das Auge bündelt einen Strahl auf einen winzigen Fleck der Netzhaut. Grob nach DIN EN 60825-1 für sichtbares Dauerlicht:

| Klasse | Merkmal |
| --- | --- |
| 1 | bei normaler Benutzung ungefährlich (sehr schwach oder gekapselt) |
| 2 | bis 1 mW, nicht hineinsehen, Augen schließen |
| 3R | bis 5 mW, Blick in den Strahl kann schaden |
| 3B | bis 500 mW, gefährlich für die Augen, Schutzbrille |
| 4 | darüber, auch Haut, Brandgefahr, Streulicht gefährlich |

Die Klassen 1M und 2M (bei Blick durch Optik) sind hier weggelassen. Sich auf den Lidschlussreflex zu verlassen, ist nicht sicher. **Nie in einen Strahl schauen**, ihn nie auf Menschen, Tiere, Fahrzeuge oder Flugzeuge richten, und an keinem Gerät etwas öffnen oder umbauen. An Schulen gelten die Richtlinien zur Sicherheit im Unterricht.

## Ausprobieren

- [Stimulierte Emission](?mode=atom&pr=stim&tr=hene&ph=match): Zähle Photonen und Energie vorher und nachher.
- [Falsche Energie](?mode=atom&pr=stim&tr=rubin&ph=high): Was geschieht mit dem Photon?
- [Spontane Emission](?mode=atom&pr=spon&tn=12): Tippe mehrmals auf „Noch einmal“. Gibt es eine Vorzugsrichtung?
- [Zwei Niveaus, sehr stark gepumpt](?mode=besetzung&sys=2&w=10): Reicht das für eine Inversion?
- [Vier Niveaus, schwach gepumpt](?mode=besetzung&sys=4&w=0.3&g1=10): Vergleiche mit drei Niveaus.
- [Unteres Niveau leert zu langsam](?mode=besetzung&sys=4&w=3&g1=0.5): Warum gibt es dann keine Inversion?
- [Laser schwingt an](?mode=resonator&g=2&R=99&len=30&gr=zeit): Drücke „Laser einschalten“.
- [Bester Spiegel?](?mode=resonator&g=3&R=99.9&len=30&gr=spiegel): Wo liegt die größte Ausgangsleistung?
- [Moden](?mode=resonator&g=4&R=99&len=80&gr=moden): Was passiert, wenn du den Resonator kürzer machst?
- [Lampe gegen Laser](?mode=licht&src=lamp&D=10): Schalte auf LED und Laser um und vergleiche.
- [Entfernung messen](?mode=anwendung&use=dist&dm=18): Wie lange ist der Puls unterwegs?

## Aufgaben

**1. Energie und Frequenz.** Ein He-Ne-Laser strahlt bei 632,8 nm. Wie groß ist die Energie eines Photons in eV? [Aufgabe laden](?mode=atom&pr=stim&tr=hene&_hide=1)

<details><summary>Lösung anzeigen</summary>

$E = 1239{,}84\ \text{eV·nm} / 632{,}8\ \text{nm} \approx 1{,}96\ \text{eV}$.

</details>

**2. Inversion beim Drei-Niveau-System.** Die Pumprate ist dreimal so groß wie die spontane Rate. Wie viel Prozent der Atome sind oben mehr als unten? [Aufgabe laden](?mode=besetzung&sys=3&w=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

Oben $3/4 = 75\,\%$, unten $1/4 = 25\,\%$, Differenz 50 Prozentpunkte.

</details>

**3. Schwelle.** Der Auskoppelspiegel hat $R = 99\,\%$, sonstige Verluste 0,5 %. Wie groß muss die Verstärkung je Durchgang mindestens sein? [Aufgabe laden](?mode=resonator&g=2&R=99&_hide=1)

<details><summary>Lösung anzeigen</summary>

$g_\text{th} = 1/\sqrt{0{,}99 \cdot 0{,}995} - 1 \approx 0{,}0076 = 0{,}76\,\%$.

</details>

**4. Modenabstand.** Ein Resonator ist 30 cm lang. Welchen Frequenzabstand haben die Moden? [Aufgabe laden](?mode=resonator&len=30&gr=moden&_hide=1)

<details><summary>Lösung anzeigen</summary>

$\Delta\nu = c/(2L) = 2{,}998\cdot 10^8 / 0{,}6\ \text{Hz} \approx 500\ \text{MHz}$.

</details>

**5. Laufzeit.** Ein Ziel ist 18 m entfernt. Wie lange ist ein Laserpuls bis dorthin und zurück unterwegs? [Aufgabe laden](?mode=anwendung&use=dist&dm=18&_hide=1)

<details><summary>Lösung anzeigen</summary>

$t = 2d/c = 36\ \text{m} / (2{,}998\cdot10^8\ \text{m/s}) \approx 120{,}1\ \text{ns}$. Der Puls läuft hin und zurück.

</details>

**6. Pointer und Netzhaut.** Warum kann ein 1-mW-Strahl das Auge gefährden, obwohl 1 mW wenig ist? [Aufgabe laden](?mode=sicherheit&pw=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Das Auge bündelt das parallele Licht auf einen Fleck von Größenordnung 20 µm (Annahme). Dort beträgt die Leistung pro Fläche etwa $3\cdot10^6\ \text{W/m}^2$, mehr als beim Blick in die Sonne (bei 3 mm Pupille etwa $4\cdot10^5\ \text{W/m}^2$).

</details>

## Ideen für den Unterricht

- Die Energiebilanz beim Atom als Tabelle anlegen lassen, bevor das Ergebnis sichtbar wird (Link mit `_hide=1`).
- Vor dem Diagramm schätzen lassen: Kann ein Zwei-Niveau-System durch Pumpen invertiert werden?
- Die Laserschwelle mit dem Wasserfass-Bild vergleichen: Ein Loch (Verlust) und ein Zufluss (Verstärkung), erst bei genügend Zufluss läuft es über.
- Sicherheitsregeln vor jedem Demonstrationsversuch gemeinsam lesen; die Laserklasse auf dem Geräteschild suchen lassen.
- Zur Vertiefung: [Linienspektren](../linienspektren-energieniveaus/), [stehende Wellen](../../schwingungen-und-wellen/stehende-wellen/), [Doppelspalt](../../optik/doppelspalt-gitter/) und [Potentialtopf](../potentialtopf/).

Modellgrenzen: Ein Atom mit scharfen Niveaus, Ratengleichungen ohne Zeitverlauf der Atome, ein vereinfachter Resonator mit einem 100-%-Spiegel und Richtwerte für die Lichtquellen. Zahlen zur Sicherheit sind Entwurf.
