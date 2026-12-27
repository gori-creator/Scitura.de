---
description: Prisma und Zylinder interaktiv – Volumen und Oberfläche, Netze zum Klappen, besondere Grundflächen, Rohr, Dose, Füllmengen und Üben.
---

## Worum geht es?

Ein (gerades) **Prisma** hat zwei deckungsgleiche, parallele Flächen: die **Grundfläche** und die **Deckfläche**. Die Seitenflächen sind Rechtecke. Beim **Zylinder** ist die Grundfläche ein Kreis. Die Seitenflächen zusammen heißen **Mantel**.

**Volumen.** Man denkt sich den Körper in Schichten von $1\,\text{cm}$ Dicke zerlegt. Jede Schicht hat das Volumen $G \cdot 1\,\text{cm}$. Ist der Körper $h = 4\,\text{cm}$ hoch, gibt es 4 solche Schichten, bei $h = 4{,}5\,\text{cm}$ viereinhalb. Also

$$
V = G \cdot h \qquad \text{Zylinder: } V = \pi r^2 \cdot h
$$

**Oberfläche.** Rollt man den Körper einmal über den Boden, hinterlässt jede Seitenfläche ihren Abdruck. Zusammen ergeben die Abdrücke ein Rechteck: Seine Länge ist der **Umfang** $u$ der Grundfläche, seine Breite die Höhe $h$. Mit Grund- und Deckfläche entsteht das Netz:

$$
M = u \cdot h, \qquad O = 2 \cdot G + M \qquad \text{Zylinder: } O = 2\pi r^2 + 2\pi r \cdot h
$$

**Der Zylinder als Grenzfall.** Ein regelmäßiges $n$-Eck mit Umkreisradius $r$ besteht aus $n$ gleichschenkligen Dreiecken. Je mehr Ecken es hat, desto mehr gleicht es dem Kreis: $G$ nähert sich $\pi r^2$ und $u$ nähert sich $2\pi r$. Das Prisma wird dabei immer mehr zum Zylinder.

## So bedienst du die Simulation

Unter **Thema** wählst du die Ansicht:

- **Volumen: Schichten** und **Oberfläche: abrollen** zeigen Prisma und Zylinder in 3D. Zum Drehen ziehen.
- **Netz: aufklappen** – Prisma, Quader, Trapezprisma, n-Eck oder Zylinder klappen mit **Aufklappen** auf und zu.
- **Besondere Grundflächen** – Trapez, rechtwinkliges Dreieck, L-Profil und Parallelogramm liegen als Prisma auf der Seite. Daneben steht die Grundfläche, in Teilflächen zerlegt.
- **Rohr** – Außen- und Innenradius, Länge, Material: Volumen und Masse.
- **Die günstigste Dose** – gleiches Volumen, anderer Radius. Tippe in das Diagramm.
- **Füllen: Liter** – Regentonne, Aquarium oder Futterrinne.
- **r und h verändern** – zwei Zylinder im gleichen Maßstab mit ihren Faktoren.
- **Üben** – drei Reihen: Klassiker, Grundlagen, erweitert.

Die Rechnung im Bild lässt sich unter **Anzeige** ausschalten.

## Modellgrenzen

- Alle Körper sind **gerade** Prismen und Zylinder. Wandstärken, Deckelfalz, Verschnitt und Fugen sind nicht berücksichtigt (außer beim Rohr).
- Die Dose ist ein idealer Zylinder. Echte Getränkedosen sind schlanker als die rechnerisch günstigste: Sie lassen sich besser greifen und stapeln, und der Deckel ist dicker als die Wand. Deshalb ist die Kurve $O(r)$ nur ein Modell.
- Die Dichten sind gerundete Richtwerte: Stahl $7{,}9$, Kupfer $8{,}9$, Beton $2{,}4$, Kunststoff $1{,}4\,\text{g/cm}^3$ (Kunststoffe unterscheiden sich stark).
- Bei langen Rohren ist die Länge verkürzt gezeichnet.
- Die Liter beziehen sich auf den Innenraum: $1\,\text{dm}^3 = 1\,\text{l}$.

## Ausprobieren

1. Drücke **Schichten stapeln** und beobachte die Rechnung im Bild: Wie hängt das Volumen von der Anzahl der Schichten ab?
2. Wähle **Oberfläche: abrollen** und drücke **Abrollen**. [Sechseckprisma abrollen](?mode=oberflaeche&roll=45)
3. Erhöhe die Eckenzahl $n$ und schalte den Vergleichszylinder ein. [Fast ein Zylinder](?n=24&ghost=1)
4. Klappe ein Netz auf. Wo liegt die Grundfläche? [Zylindernetz klappt](?mode=netz&nb=kreis&r=1.5&kl=55)
5. Vergleiche beim L-Profil die zwei Teilflächen. [L-Profil](?mode=grund&gf=lform&ga=10&gh=8&gd=2&gl=50)
6. Wie viel Material spart ein Rohr gegenüber einem vollen Stab? [Betonrohr](?mode=rohr&ra=30&ri=25&rh=200&mat=beton)
7. Suche den günstigsten Radius der 850-ml-Dose. [Dose](?mode=dose&dv=850&dr=3.5)
8. Fülle die Rinne und vergleiche mit der Regentonne. [Rinne](?mode=fuellen&fk=rinne&fp=25)
9. Verdopple erst $r$, dann $h$. [r und h verändern](?mode=faktor)
10. **Üben:** [Grundlagen](?mode=quiz&nv=1&q=1) oder [erweitert](?mode=quiz&nv=2&q=1).

## Aufgaben

### Aufgabe 1: Dreiecksprisma

Die Grundfläche eines Prismas ist ein gleichschenkliges Dreieck mit der Grundseite $g = 4\,\text{cm}$ und der Höhe $h_g = 3\,\text{cm}$; die Schenkel sind etwa $3{,}6\,\text{cm}$ lang. Das Prisma ist $h = 5\,\text{cm}$ hoch. Berechne Volumen und Oberfläche. [Aufgabe laden](?base=dreieck&g=4&hg=3&h=5&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$G = \tfrac{1}{2} \cdot 4\,\text{cm} \cdot 3\,\text{cm} = 6\,\text{cm}^2$, also $V = G \cdot h = 6\,\text{cm}^2 \cdot 5\,\text{cm} = 30\,\text{cm}^3$.

$u \approx 4\,\text{cm} + 2 \cdot 3{,}6\,\text{cm} \approx 11{,}2\,\text{cm}$, $M = u \cdot h \approx 56\,\text{cm}^2$ und $O = 2 \cdot G + M \approx 12\,\text{cm}^2 + 56\,\text{cm}^2 = 68\,\text{cm}^2$.

</details>

### Aufgabe 2: Zylinder

Ein Zylinder hat den Radius $r = 2\,\text{cm}$ und die Höhe $h = 4\,\text{cm}$. Berechne Volumen und Oberfläche. [Aufgabe laden](?base=kreis&r=2&h=4&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$V = \pi \cdot (2\,\text{cm})^2 \cdot 4\,\text{cm} = 16\pi\,\text{cm}^3 \approx 50{,}27\,\text{cm}^3$

$O = 2 \cdot \pi \cdot (2\,\text{cm})^2 + 2\pi \cdot 2\,\text{cm} \cdot 4\,\text{cm} = 8\pi\,\text{cm}^2 + 16\pi\,\text{cm}^2 = 24\pi\,\text{cm}^2 \approx 75{,}40\,\text{cm}^2$

</details>

### Aufgabe 3: Das Sechseck

Beim regelmäßigen Sechseck ist jede Seite genau so lang wie der Umkreisradius. Begründe das. Berechne damit den Mantel eines Sechseckprismas mit $r = 2\,\text{cm}$ und $h = 4\,\text{cm}$. [Aufgabe laden](?mode=oberflaeche&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Das Sechseck besteht aus sechs Dreiecken mit dem Winkel $360^\circ : 6 = 60^\circ$ an der Spitze. Zwei Seiten jedes Dreiecks sind Umkreisradien. Das Dreieck ist also gleichschenklig, und seine Basiswinkel sind gleich groß: $(180^\circ - 60^\circ) : 2 = 60^\circ$. Es ist gleichseitig, die Sechseckseite ist so lang wie der Radius.

$u = 6 \cdot 2\,\text{cm} = 12\,\text{cm}$, $M = u \cdot h = 12\,\text{cm} \cdot 4\,\text{cm} = 48\,\text{cm}^2$. [Abrollen zeigen](?mode=oberflaeche&roll=100)

</details>

### Aufgabe 4: Eine Getränkedose

Eine Dose hat den Durchmesser $7\,\text{cm}$ und die Höhe $11\,\text{cm}$. Wie viel Papier braucht man (ohne Überlappung) für das Etikett, das den Mantel bedeckt? Passt ein halber Liter hinein?

<details>
<summary>Lösung anzeigen</summary>

$M = 2\pi r \cdot h = \pi \cdot 7\,\text{cm} \cdot 11\,\text{cm} \approx 241{,}9\,\text{cm}^2$.

$V = \pi \cdot (3{,}5\,\text{cm})^2 \cdot 11\,\text{cm} \approx 423{,}3\,\text{cm}^3 \approx 0{,}42\,\text{l}$ – ein halber Liter ($500\,\text{cm}^3$) passt nicht hinein.

</details>

### Aufgabe 5: Wann ist das Prisma fast ein Zylinder?

Ein Prisma mit regelmäßigem $n$-Eck und ein Zylinder haben denselben Radius und dieselbe Höhe. Ab welcher Eckenzahl hat das Prisma mehr als $99\,\%$ des Zylindervolumens? Probiere mit der Simulation. [Aufgabe laden](?n=6&ghost=1&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

Bei $n = 6$ sind es etwa $82{,}7\,\%$, bei $n = 12$ etwa $95{,}5\,\%$. Ab $n = 26$ Ecken sind es mehr als $99\,\%$ (bei $n = 25$ erst $98{,}95\,\%$). [n = 26](?n=26&ghost=1)

</details>

### Aufgabe 6: Dose für 330 ml

Eine Getränkedose hat innen den Radius $3{,}3\,\text{cm}$ und soll $330\,\text{ml}$ fassen. Wie hoch muss sie innen sein? Wie viel Blech braucht man für die Dose (ohne Falz)?

<details>
<summary>Lösung anzeigen</summary>

$330\,\text{ml} = 330\,\text{cm}^3$. $h = \frac{V}{\pi r^2} = \frac{330}{\pi \cdot 3{,}3^2} \approx \frac{330}{34{,}21} \approx 9{,}6\,\text{cm}$. Blech: $O = 2\pi r^2 + 2\pi r h \approx 68{,}4 + 200{,}0 \approx 268\,\text{cm}^2$. [Üben](?mode=quiz&q=4)

</details>

### Aufgabe 7: Kanal

Ein Graben hat einen trapezförmigen Querschnitt: oben $5\,\text{m}$, unten $3\,\text{m}$ breit, $2\,\text{m}$ tief. Er ist $20\,\text{m}$ lang. Wie viel Erde wurde ausgehoben? [Passendes Prisma ansehen](?mode=grund&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$G = \tfrac{1}{2} \cdot (5\,\text{m} + 3\,\text{m}) \cdot 2\,\text{m} = 8\,\text{m}^2$, $V = G \cdot l = 8\,\text{m}^2 \cdot 20\,\text{m} = 160\,\text{m}^3$.

</details>

### Aufgabe 8: Stahlrohr

Ein Stahlrohr ($7{,}9\,\text{g/cm}^3$) ist $100\,\text{cm}$ lang, außen $R = 5\,\text{cm}$, innen $r = 4\,\text{cm}$. Wie schwer ist es? [Aufgabe laden](?mode=rohr&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$V = \pi \cdot (5^2 - 4^2) \cdot 100\,\text{cm}^3 = 900\pi\,\text{cm}^3 \approx 2827\,\text{cm}^3$, $m = V \cdot 7{,}9\,\text{g/cm}^3 \approx 22\,337\,\text{g} \approx 22{,}3\,\text{kg}$.

</details>

### Aufgabe 9: Wasser im Trog

Eine Futterrinne ist oben $60\,\text{cm}$ breit, $30\,\text{cm}$ tief und $150\,\text{cm}$ lang (Querschnitt: Dreieck). Wie viele Liter fasst sie? Wie hoch steht das Wasser, wenn ein Viertel davon drin ist? [Aufgabe laden](?mode=fuellen&fk=rinne&fp=25&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$V = \tfrac{1}{2} \cdot 60 \cdot 30 \cdot 150\,\text{cm}^3 = 135\,000\,\text{cm}^3 = 135\,\text{l}$. Das Wasser bildet ein ähnliches Dreieck: halbe Höhe und halbe Breite, also ein Viertel der Fläche. Bei einem Viertel des Volumens steht das Wasser $15\,\text{cm}$ hoch.

</details>

### Aufgabe 10: Doppelter Radius

Ein Zylinder hat $r = 2\,\text{cm}$ und $h = 4\,\text{cm}$. Der Radius wird verdoppelt. Um welchen Faktor wachsen Volumen und Oberfläche? [Aufgabe laden](?mode=faktor&calc=0&_hide=1)

<details>
<summary>Lösung anzeigen</summary>

$V$: $(2r)^2 = 4r^2$, also Faktor $4$. $O$ vorher $2\pi \cdot 4 + 2\pi \cdot 8 = 24\pi$, nachher $2\pi \cdot 16 + 2\pi \cdot 16 = 64\pi$: Faktor $\tfrac{8}{3} \approx 2{,}67$.

</details>

## Ideen für den Unterricht

- **Einsatz:** Etwa Klasse 8/9 (Kreis und Zylinder): Prismen und Zylinder mit Netz, Oberfläche und Volumen. Sinnvoll im Anschluss an die Kreisberechnung (siehe Simulation zur Kreiszahl π).
- **Zwei Zugänge:** „Schichten stapeln“ begründet $V = G \cdot h$, „Abrollen“ und „Netz“ begründen $M = u \cdot h$.
- **Liegende Körper:** Die Ansicht „Besondere Grundflächen“ zeigt, dass die Grundfläche nicht unten liegen muss. Erst die Grundfläche suchen, dann rechnen.
- **Aufgabe zum Forschen:** Bei der Dose die Kurve $O(r)$ ablesen lassen und mit echten Dosen vergleichen. Warum weichen sie ab?
- **Üben:** Gleiche Nummer bedeutet gleiche Aufgabe. „Klassiker“ wechselt zwischen Dreiecksprisma, Zylindervolumen, Zylinderoberfläche und Dosenhöhe.
- **Häufige Fehlvorstellungen:**
  - „Die Grundfläche liegt immer unten.“ Sie ist eine der beiden deckungsgleichen Flächen, egal wie der Körper liegt.
  - Mantel und Volumen werden verwechselt ($u \cdot h$ statt $G \cdot h$), auch bei $\text{cm}^2$ und $\text{cm}^3$.
  - Beim Zylinder wird mit dem Durchmesser statt mit dem Radius gerechnet.
  - Bei der Oberfläche wird nur eine Grundfläche gezählt.
  - „Doppelter Radius, doppeltes Volumen.“ Es ist viermal so groß.
  - „Halb voll“ heißt bei der Rinne nicht „halbe Höhe“: Bei halber Höhe ist nur ein Viertel drin.
  - Beim Rohr wird $(R - r)^2$ statt $R^2 - r^2$ gerechnet.
- **Zur Darstellung:** Beim Abrollen kippt das Prisma jeweils über eine Kante; der Zylinder rollt ohne zu rutschen. Das Dreieck ist gleichschenklig; die Schenkellänge wird gerundet angezeigt.
