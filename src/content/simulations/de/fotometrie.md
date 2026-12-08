---
description: "Fotometrie: Absorptionsspektrum und Komplementärfarbe, Aufbau eines Fotometers, Extinktion und Transmission, Lambert-Beer-Gesetz, Kalibriergerade und Bestimmung einer unbekannten Konzentration; Übungsaufgaben."
---

## Worum geht es?

Wie viel Kupfer steckt im Abwasser, wie viel Nitrat im Brunnenwasser, wie viel Farbstoff im Getränk? Bei farbigen Lösungen gilt: **Je kräftiger die Farbe, desto größer die Konzentration.** Ein **Fotometer** macht daraus eine genaue Messung.

### Farbe und Komplementärfarbe

Weißes Licht enthält alle Wellenlängen von etwa 380 nm (violett) bis 750 nm (rot). Eine farbige Lösung **absorbiert** einen Teil davon. Wir sehen das übrige Licht – die **Komplementärfarbe** der absorbierten Farbe.

| absorbiert | Wellenlänge | man sieht |
|---|---|---|
| Blau | 430–480 nm | Gelb, Orange |
| Grün | 500–560 nm | Violett, Purpur |
| Orange | 590–620 nm | Blau |
| Rot | 620–700 nm | Blaugrün, Blau |

Das **Absorptionsspektrum** zeigt, wie stark eine Lösung bei jeder Wellenlänge absorbiert. Die Wellenlänge der stärksten Absorption heißt **λmax**. Kaliumpermanganat-Lösung hat λmax ≈ 525 nm: Sie schluckt Grün und sieht violett aus.

### Das Fotometer

Eine **Lampe** liefert weißes Licht. Ein **Monochromator** (Prisma oder Gitter) lässt nur eine Wellenlänge durch. Dieses Licht mit der Intensität **I₀** fällt durch die **Küvette** mit der Lösung. Hinter der Küvette misst ein **Detektor** die Intensität **I**.

- **Transmission:** T = I / I₀ (oft in Prozent)
- **Extinktion** (Absorbanz): E = lg(I₀ / I) = −lg T

Die Extinktion hat keine Einheit. E = 1 bedeutet: 10 % des Lichts kommen durch; E = 2: nur noch 1 %.

Vor der Messung stellt man eine **Blindprobe** (Küvette mit reinem Lösungsmittel) ein. Das Gerät setzt deren Intensität als I₀. So wird nur gemessen, was der gelöste Stoff absorbiert.

### Das Lambert-Beer-Gesetz

**E = ε · c · d**

- c: Stoffmengenkonzentration in mol/L
- d: Schichtdicke der Küvette in cm (meist 1 cm)
- ε: molarer Extinktionskoeffizient in L/(mol·cm) – ein Stoffwert, der von der Wellenlänge abhängt

Die Extinktion ist **proportional** zur Konzentration und zur Schichtdicke. Die Transmission ist es nicht: Sie fällt **exponentiell** (T = 10^(−ε·c·d)). Doppelte Konzentration heißt doppelte Extinktion, aber quadrierte Transmission (50 % → 25 %).

### Kalibriergerade

In der Praxis rechnet man selten mit ε aus Tabellen. Man misst **Standardlösungen** bekannter Konzentration und trägt E gegen c auf. Die Messpunkte liegen auf einer Geraden durch den Ursprung, der **Kalibriergeraden**. Dann misst man die Probe und liest ihre Konzentration ab – oder rechnet mit der Geradengleichung: c = E / Steigung.

Gemessen wird am besten bei **λmax**: Dort ist ε am größten, die Messung am empfindlichsten, und kleine Abweichungen der Wellenlänge stören kaum.

### Grenzen

Lambert-Beer gilt nur für **verdünnte** Lösungen. Bei großen Extinktionen (ab etwa E = 1,5) kommt so wenig Licht am Detektor an, dass schon wenig Streulicht den Messwert verfälscht – die Kurve flacht ab. Zu konzentrierte Proben verdünnt man deshalb und rechnet die Verdünnung zurück.

## So benutzt du die Simulation

- **Spektrum und Farbe:** Wähle einen Stoff und fahre mit der Wellenlänge durch das Spektrum. Vergleiche absorbierte Farbe und Farbe der Lösung.
- **Fotometer:** Verändere Konzentration, Schichtdicke und Wellenlänge. Beobachte I, E und T und die beiden Kurven E(c) und T(c).
- **Kalibriergerade:** Sechs Standards ergeben eine Gerade. Wähle eine Probe und lies ihre Konzentration ab.
- **Üben:** Aufgaben zum Rechnen und Begründen.

## Aufgaben

**1. Komplementärfarbe.** Bei welcher Wellenlänge absorbiert Methylenblau am stärksten? Erkläre damit seine Farbe. [Aufgabe laden](?mode=spektrum&st=mblau&l=500&c=100&_hide=1)

<details>
<summary>Lösung</summary>

λmax ≈ 664 nm, also im roten Bereich (mit einer Schulter bei 612 nm im Orange). Die Lösung schluckt rotes und orangefarbenes Licht; das übrige Licht erscheint blau.

</details>

**2. Doppelt so dick.** Stelle eine Permanganat-Lösung mit E ≈ 0,3 ein (d = 1 cm). Sage voraus, was bei d = 2 cm mit E und T passiert, und überprüfe. [Aufgabe laden](?mode=photometer&st=kmno4&l=525&c=25&d=1&_hide=1)

<details>
<summary>Lösung</summary>

E = 2400 · 0,125 · 10⁻³ · 1 = 0,30, T = 50 %. Bei d = 2 cm wird E = 0,60 (doppelt), T = 10^(−0,6) = 25 % (nicht halbiert, sondern quadriert: 0,5² = 0,25).

</details>

**3. Konzentration berechnen.** Eine Kaliumpermanganat-Lösung hat bei 525 nm in einer 1-cm-Küvette E = 0,84. Berechne c (ε = 2400 L/(mol·cm)). [Aufgabe laden](?mode=photometer&st=kmno4&l=525&c=70&d=1&_hide=1)

<details>
<summary>Lösung</summary>

c = E / (ε · d) = 0,84 / (2400 · 1) mol/L = 3,5 · 10⁻⁴ mol/L = 0,35 mmol/L.

</details>

**4. Falsche Wellenlänge.** Stelle bei Kaliumpermanganat 680 nm ein. Wie verändert sich die Kalibriergerade? Warum misst man bei λmax? [Aufgabe laden](?mode=kalibrierung&st=kmno4&l=680&d=1&pr=1&_hide=1)

<details>
<summary>Lösung</summary>

Bei 680 nm absorbiert Permanganat kaum: ε ist sehr klein, die Gerade fast waagerecht. Kleine Messfehler ergeben dann große Fehler in c. Bei λmax ist die Steigung am größten und die Messung am empfindlichsten.

</details>

**5. Probe ablesen.** Bestimme mit der Kalibriergeraden die Konzentration von Probe 2 (Methylenblau). [Aufgabe laden](?mode=kalibrierung&st=mblau&l=664&d=1&pr=2&_hide=1)

<details>
<summary>Lösung</summary>

Die Probe hat E ≈ 0,91. Mit der Geraden (Steigung ≈ 0,072 je µmol/L) folgt c ≈ 12,4 µmol/L – das sind 62 % der Stammlösung.

</details>

**6. Zu konzentriert.** Stelle Methylenblau mit 200 % und d = 2 cm ein. Warum weicht der Messwert von ε · c · d ab, und was tut man im Labor? [Aufgabe laden](?mode=photometer&st=mblau&l=664&c=200&d=2&_hide=1)

<details>
<summary>Lösung</summary>

E = ε · c · d ≈ 5,9; dann kommt nur noch etwa ein Millionstel des Lichts durch. Streulicht, das an der Küvette vorbei zum Detektor gelangt, überwiegt; das Gerät zeigt nur etwa E = 2,5. Man verdünnt die Probe (oder nimmt eine dünnere Küvette), misst im Bereich der Standards und rechnet die Verdünnung zurück.

</details>

**7. Übungsaufgaben.** [Aufgabe laden](?mode=ueben&qn=1&_hide=1)
