---
description: "Quantenbits: ein Qubit als Pfeil auf dem Kreis, Messung, die Gatter X, Z und H, zwei verschränkte Qubits und die Grenzen der Quantencomputer. Mit Aufgaben."
---

**Entwurf:** Dieses Material vereinfacht stark und ist fachlich noch nicht geprüft. Bitte vor dem Einsatz mit dem Physikunterricht abstimmen.

## Worum geht es?

Ein **Bit** ist wie ein Schalter: Es steht auf 0 oder auf 1. Man kann nachsehen, so oft man will, und nichts ändert sich.

Ein **Quantenbit** (kurz **Qubit**) ist anders. Vor der Messung wird es durch **zwei Zahlen** beschrieben, die **Amplituden** a und b. Man schreibt

$$\psi = a\,|0\rangle + b\,|1\rangle \qquad\text{mit}\qquad a^2 + b^2 = 1$$

Misst man, erhält man **genau eines** der Ergebnisse 0 oder 1: die 0 mit der Wahrscheinlichkeit $a^2$, die 1 mit $b^2$. Danach ist das Qubit im gemessenen Zustand.

Man kann sich die beiden Zahlen als **Pfeil auf dem Einheitskreis** vorstellen: nach rechts zeigt $|0\rangle$, nach oben $|1\rangle$. Der Pfeil mit dem Winkel $\theta$ hat $a = \cos\theta$ und $b = \sin\theta$.

[Pfeil bei 30°](?mode=bit&w=30) · [Gleiche Chancen](?mode=bit&w=45)

### Grenze dieses Bildes

Das ist ein **Lernmodell** mit reellen Zahlen. In der vollen Quantenmechanik sind die Amplituden **komplexe Zahlen**; man zeichnet ein Qubit dann als Punkt auf der **Bloch-Kugel**. Der Winkel in unserem Bild ist **nicht** der Winkel auf der Bloch-Kugel. Außerdem sind Zustände, die sich nur im Vorzeichen beider Zahlen unterscheiden, physikalisch gleich.

## Messen

- Eine **einzelne** Messung liefert immer nur 0 oder 1. Das Ergebnis ist Zufall.
- Danach ist der Zustand der gemessene. Misst man sofort noch einmal, kommt **dasselbe** heraus.
- Wahrscheinlichkeiten sieht man erst, wenn man **viele gleich vorbereitete** Qubits misst. Die relative Häufigkeit nähert sich dann meist $a^2$ und $b^2$.

[Einmal messen](?mode=messen&w=45&mk=1&sn=3) · [10 000 Messungen bei 25 %](?mode=messen&w=30&n=10000)

## Gatter

Rechnungen an Qubits heißen **Gatter**. Jedes ist umkehrbar. Im Bild sind alle drei Spiegelungen:

| Gatter | Wirkung auf (a, b) | Im Bild |
| --- | --- | --- |
| X | (b, a) | Spiegelung an der 45°-Achse, „NOT“ |
| Z | (a, −b) | Spiegelung an der Achse von $\vert 0\rangle$ |
| H (Hadamard) | $\left(\tfrac{a+b}{\sqrt2}, \tfrac{a-b}{\sqrt2}\right)$ | Spiegelung an der 22,5°-Achse |

**Interferenz:** Zweimal H führt zum Anfang zurück. Beim zweiten H heben sich Amplituden auf. Zwei Münzwürfe hintereinander können das nicht.

[H zweimal](?mode=gatter&gc=HH) · [Z ändert keine Wahrscheinlichkeit](?mode=gatter&gc=HZ) · [H Z H wirkt wie X](?mode=gatter&gc=HZH)

## Zwei Qubits

Zwei Qubits brauchen **vier** Amplituden: für 00, 01, 10 und 11. Das erste Bit gehört zu Alice, das zweite zu Bob.

Mit H auf Alices Qubit und dann **CNOT** (Bobs Qubit wird umgedreht, wenn Alices 1 ist) entsteht

$$\tfrac{1}{\sqrt2}\,\bigl(|00\rangle + |11\rangle\bigr)$$

Dieser Zustand ist **verschränkt**: Er lässt sich nicht aus zwei einzelnen Pfeilen zusammensetzen. Man erkennt das an $ad - bc \neq 0$ (hier a, b, c, d für die Amplituden von 00, 01, 10, 11). Misst man beide, sind die Ergebnisse immer gleich. Jedes für sich ist aber zu 50 % eine 1, **egal was die andere Person tut**. Deshalb lässt sich damit **keine Nachricht** übertragen.

[Verschränkung](?mode=zwei&zs=HC&zc=1) · [Zum Vergleich: ohne CNOT](?mode=zwei&zs=Hh&zc=1)

## Was Quantencomputer können und was nicht

- Um $n$ Qubits zu beschreiben, braucht man $2^n$ Amplituden. Eine Messung liefert aber nur $n$ Bits. Ein Quantencomputer liest also **nicht** alle Möglichkeiten ab.
- Schnellere Verfahren kennt man nur für **besondere Aufgaben**. Das Suchen in ungeordneten Daten braucht mit dem Grover-Verfahren etwa $\sqrt N$ statt etwa $N$ Aufrufe. Das Zerlegen großer Zahlen in Primfaktoren ginge auf einem idealen Gerät sehr viel schneller.
- **Störungen** (Wärme, Strahlung, Erschütterungen) verfälschen Qubits. Fehlerkorrektur braucht viele zusätzliche Qubits.
- Heute ersetzen Quantencomputer **keinen** normalen Rechner.

[30 Qubits](?mode=kann&kt=amp&nq=30) · [Suche unter 1 000 000](?mode=kann&kt=such&ne=6) · [Störungen](?mode=kann&kt=stoer&sp=1&sm=100) · [Wofür?](?mode=kann&kt=eignung)

## Ausprobieren

1. Stelle im Pfeilbild $\theta = 60°$ ein. Schätze $a^2$ und $b^2$, bevor du sie abliest.
2. Miss dasselbe Qubit mehrmals. Vergleiche mit 100 frisch vorbereiteten Qubits.
3. Sag voraus, was nach den Gattern H, H, X auf $|0\rangle$ passiert. Prüfe in der Gatter-Ansicht.
4. Baue bei zwei Qubits H bei Alice und CNOT. Miss 1000 Paare.

[Aufgaben üben](?mode=ueben&qn=1)

## Aufgaben

**1.** Ein Qubit hat den Zustand $0{,}6\,|0\rangle - 0{,}8\,|1\rangle$. Wie groß sind die Wahrscheinlichkeiten für 0 und 1?

<details><summary>Lösung anzeigen</summary>

$0{,}6^2 = 0{,}36$ und $(-0{,}8)^2 = 0{,}64$, also 36 % für 0 und 64 % für 1. Das Minuszeichen spielt für die Wahrscheinlichkeit keine Rolle.

</details>

**2.** Was liefern die Gatter H, Z, H nacheinander auf $|0\rangle$? [Zum Laden](?mode=gatter&gw=0&gc=HZH&_hide=1)

<details><summary>Lösung anzeigen</summary>

H: $(0{,}707 \mid 0{,}707)$. Z: $(0{,}707 \mid -0{,}707)$. H: $(0 \mid 1)$. Ergebnis $|1\rangle$, wie ein einzelnes X. [In der Simulation ansehen](?mode=gatter&gc=HZH)

</details>

**3.** Ein Qubit wird nach H auf $|0\rangle$ gemessen und ergibt 1. Danach folgt wieder H und eine Messung. Wie wahrscheinlich ist 0?

<details><summary>Lösung anzeigen</summary>

Nach der ersten Messung ist der Zustand $|1\rangle$. H macht daraus $(0{,}707 \mid -0{,}707)$, also 50 % für 0. Ohne die Messung dazwischen wäre das Ergebnis sicher 0.

</details>

**4.** Ist $\tfrac{1}{\sqrt2}(|00\rangle + |01\rangle)$ verschränkt?

<details><summary>Lösung anzeigen</summary>

Nein. $ad - bc = 0{,}707 \cdot 0 - 0{,}707 \cdot 0 = 0$. Alices Qubit ist sicher 0, Bobs ist $(0{,}707 \mid 0{,}707)$: ein Produktzustand.

</details>

**5.** Wie viele Amplituden beschreiben 20 Qubits, und wie viele Bits liefert eine Messung? [Zum Laden](?mode=kann&kt=amp&nq=20&_hide=1)

<details><summary>Lösung anzeigen</summary>

$2^{20} = 1\,048\,576$ Amplituden, aber nur 20 Bits.

</details>

**6.** Alice und Bob teilen den verschränkten Zustand $\tfrac{1}{\sqrt2}(|00\rangle + |11\rangle)$. Alice wendet H auf ihr Qubit an. Mit welcher Wahrscheinlichkeit misst Bob danach die 1? [Zum Laden](?mode=zwei&zs=HCH&zc=1&_hide=1)

<details><summary>Lösung anzeigen</summary>

Unverändert 50 %. Bobs Wahrscheinlichkeit hängt nicht davon ab, was Alice tut.

</details>

## Ideen für den Unterricht

- **Typische Fehlvorstellungen** sind in der Ansicht „Irrtümer“ aufgegriffen: „gleichzeitig 0 und 1“, „nur unbekannt“, „probiert alles gleichzeitig aus“, „verschränkte Qubits senden Nachrichten“, „bei allem schneller“, „Messen ändert nichts“. Lass die Klasse vor dem Aufklappen abstimmen. [Irrtümer](?mode=irrtum&ir=2)
- **Ohne Gerät:** Pfeil aus Pappe auf einen Kreis legen; H als „Spiegeln an der 22,5°-Linie“ mit einem Spiegel ausführen. Die Wahrscheinlichkeiten mit dem Lineal als Quadrate der Seitenlängen bestimmen.
- **Verbindungen:** Polarisation von Licht und Interferenz am Doppelspalt liefern physikalische Beispiele. Dazu passen die Simulationen [Polarisation und Brechung im Wellenmodell](../../../physik/optik/polarisation-huygens-brechung/) und [Doppelspalt und Gitter](../../../physik/optik/doppelspalt-gitter/). Klassische Gatter stehen in [Logikgatter und Schaltnetze](../../technische-informatik/logikgatter-schaltnetze/).
- **Diskussion:** Warum ist „schneller bei besonderen Aufgaben“ etwas anderes als „schneller“?
