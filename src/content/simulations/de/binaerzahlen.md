---
description: "Binärzahlen und Stellenwertsysteme: Bit-Lampen mit Stellenwerten, Dezimal, Binär (Dual) und Hexadezimal Schritt für Schritt umrechnen (Restverfahren, Horner-Schema, Stellenwertsumme), Vierergruppen und Hex-Ziffern, Basen 2 bis 16 vergleichen, Übungsaufgaben auf zwei Niveaus."
---

## Worum geht es?

Ein Computer kennt nur zwei Zustände: Strom an oder Strom aus. Das kleinste Stück Information ist deshalb das **Bit** mit den Werten 0 und 1. Aus Bits lassen sich beliebige Zahlen bauen, genauso wie wir mit zehn Ziffern beliebige Zahlen schreiben. Wir zählen im **Dezimalsystem**, der Rechner im **Binärsystem** (auch **Dualsystem** genannt). Eine Zahl in diesem System heißt **Binärzahl** oder **Dualzahl**.

Beide Systeme folgen derselben Idee, dem **Stellenwertsystem**: Der Wert einer Ziffer hängt davon ab, an welcher Stelle sie steht.

| System | Basis | Ziffern | Stellenwerte von rechts |
|---|---|---|---|
| Dezimal | 10 | 0 bis 9 | 1, 10, 100, 1000, … |
| Binär (dual) | 2 | 0 und 1 | 1, 2, 4, 8, 16, 32, 64, 128, … |
| Hexadezimal | 16 | 0 bis 9 und A bis F | 1, 16, 256, 4096, … |

In 45 steckt 4 · 10 + 5 · 1. Im Binärsystem ist 45 dasselbe wie 32 + 8 + 4 + 1, also **0010 1101₂**: Dort, wo eine Lampe leuchtet, zählt ihr Stellenwert mit.

### Bit, Byte und Nibble

- Ein **Bit** ist eine Stelle mit 0 oder 1.
- Ein **Nibble** sind vier Bit, ein **Byte** sind acht Bit.
- Mit n Bit lassen sich 2ⁿ verschiedene Zahlen darstellen, bei 8 Bit also 256 (von 0 bis 255).
- Das linke Bit ist das **höchstwertige Bit** (MSB), das rechte das **niedrigstwertige Bit** (LSB).

### Hexadezimal

Lange Bitfolgen sind schwer zu lesen. Deshalb fasst man je **vier Bit** zu einer **Hex-Ziffer** zusammen. Weil es 16 Möglichkeiten gibt, braucht man 16 Ziffern: 0 bis 9 und dann **A = 10, B = 11, C = 12, D = 13, E = 14, F = 15**. Das sind Ziffern mit einem Zahlenwert, keine Buchstaben im Sinn von Text.

| Hex | A | B | C | D | E | F |
|---|---|---|---|---|---|---|
| Wert | 10 | 11 | 12 | 13 | 14 | 15 |
| Bits | 1010 | 1011 | 1100 | 1101 | 1110 | 1111 |

Aus 0010 1101₂ wird so **2D₁₆**: 0010 ist 2, 1101 ist 13 und damit D.

### Schreibweise in der Simulation

- Bits stehen in **Vierergruppen**, das höchstwertige Bit links: 0010 1101.
- Die **Basis** steht tiefgestellt: 1011₂, 2F₁₆, 45₁₀.
- Hex-Ziffern werden großgeschrieben.
- Die Vorsilben `0b` und `0x` gibt es nur in Programmcode, zum Beispiel `0b0010_1101` und `0x2D`. Die Simulation zeigt sie in der Hex-Ansicht in einem kleinen Code-Feld.

### Umrechnen: drei Verfahren

**Dezimal nach Binär oder Hex: Restverfahren.** Teile die Zahl immer wieder durch die Basis und schreibe den Rest auf. Die Reste, **von unten nach oben** gelesen, sind die Ziffern.

45 : 2 = 22 Rest 1, 22 : 2 = 11 Rest 0, 11 : 2 = 5 Rest 1, 5 : 2 = 2 Rest 1, 2 : 2 = 1 Rest 0, 1 : 2 = 0 Rest 1. Von unten nach oben: 101101.

**Binär oder Hex nach Dezimal, Variante 1: Stellenwertsumme.** Jede Ziffer mal ihren Stellenwert, dann addieren: 101101₂ = 1 · 32 + 0 · 16 + 1 · 8 + 1 · 4 + 0 · 2 + 1 · 1 = 45.

**Variante 2: Horner-Schema.** Von links nach rechts: Zwischenwert mal Basis plus nächste Ziffer. Für 101101₂ rechnet man: 0 · 2 + 1 = 1, dann 1 · 2 + 0 = 2, 2 · 2 + 1 = 5, 5 · 2 + 1 = 11, 11 · 2 + 0 = 22 und 22 · 2 + 1 = 45. Das spart das Aufschreiben der Stellenwerte.

**Zwischen Binär und Hexadezimal** braucht man keinen Umweg: Je vier Bit sind eine Hex-Ziffer.

### Grenzen der Simulation

- Es geht um **natürliche Zahlen** von 0 bis 65 535 (16 Bit, ohne Vorzeichen). Negative Zahlen und Kommazahlen sind hier kein Thema.
- Die Lampen sind ein Modell: Im Rechner sind es Spannungen oder Ladungen in sehr vielen winzigen Schaltern.
- **Überlauf** wird nicht verschwiegen: Bei 255 + 1 in 8 Bit meldet die Simulation den Überlauf, und die Lampen springen auf 0.
- Im Umrechner gibt es die Systeme 2, 10 und 16. Im Vergleich lassen sich alle Basen von 2 bis 16 einstellen.
- Hex-Ziffern darfst du groß oder klein eintippen; angezeigt werden sie immer groß.

## Ausprobieren

- [45 mit acht Lampen](?mode=lampen&w=8&n=45): Welche Lampen leuchten, und welche Stellenwerte stehen darunter? Stimmt die Rechnung unter den Lampen?
- [Alle Lampen an](?mode=lampen&w=8&n=255): Das ist die größte Zahl mit 8 Bit. Drücke „+ 1“ und beobachte, was passiert.
- [Nur das linke Bit](?mode=lampen&w=8&n=128): Welche Lampe hat den größten Stellenwert, die linke oder die rechte?
- [16 Bit](?mode=lampen&w=16&n=1000): Zwei Byte nebeneinander. Wie viele Lampen leuchten?
- [45 ins Dualsystem](?mode=umrechnen&from=10&to=2&v=45): Gehe die Schritte des Restverfahrens vor und zurück oder spiele sie ab.
- [255 ins Hexadezimalsystem](?mode=umrechnen&from=10&to=16&v=255): Nur zwei Divisionen, aber beide Reste sind 15. Welche Ziffer ist das?
- [Horner-Schema](?mode=umrechnen&from=2&to=10&v=101101&meth=horner): Von links nach rechts immer „mal 2 plus nächste Ziffer“.
- [Stellenwertsumme für 2D₁₆](?mode=umrechnen&from=16&to=10&v=2D&meth=stellen): Die Ziffer D hat den Wert 13.
- [Binär nach Hex ohne Umweg](?mode=umrechnen&from=2&to=16&v=10101111): Zwei Vierergruppen, zwei Ziffern.
- [2D₁₆ in Vierergruppen](?mode=hex&w=8&n=45): Tippe auf Bits und beobachte die Hex-Ziffern.
- [CAFE₁₆ mit 16 Bit](?mode=hex&w=16&n=51966): Vier Hex-Ziffern, vier Vierergruppen.
- [„10“ ist nicht immer zehn](?mode=basen&n=2&b=2): Im Zweiersystem bedeutet „10“ die Zahl zwei.
- [45 in allen Basen](?mode=basen&n=45&b=16): Je größer die Basis, desto weniger Stellen braucht die Zahl.
- [Üben, Grundniveau](?mode=ueben&lv=1&qn=1) und [Üben, erhöhtes Niveau](?mode=ueben&lv=2&qn=1): Aufgaben mit Rückmeldung und Rechenweg.

## Aufgaben

**1. Lampen ablesen.** Die Lampen zeigen eine Zahl. Welche ist es? [Aufgabe laden](?mode=lampen&w=8&n=77&_hide=1)

<details>
<summary>Lösung</summary>

Es leuchten die Lampen mit den Stellenwerten 64, 8, 4 und 1: 64 + 8 + 4 + 1 = 77. Binär: 0100 1101₂.

</details>

**2. Binär nach dezimal.** Wandle 1011 0110₂ in eine Dezimalzahl um.

<details>
<summary>Lösung</summary>

Gesetzte Stellenwerte: 128, 32, 16, 4 und 2. Summe: 128 + 32 + 16 + 4 + 2 = 182.

</details>

**3. Dezimal nach binär.** Schreibe 77 als Dualzahl. [Aufgabe laden](?mode=umrechnen&from=10&to=2&v=77&_hide=1)

<details>
<summary>Lösung</summary>

77 : 2 = 38 Rest 1; 38 : 2 = 19 Rest 0; 19 : 2 = 9 Rest 1; 9 : 2 = 4 Rest 1; 4 : 2 = 2 Rest 0; 2 : 2 = 1 Rest 0; 1 : 2 = 0 Rest 1. Von unten nach oben: 1001101, in Vierergruppen 0100 1101₂.

</details>

**4. Hexadezimal lesen.** Die Bits einer Zahl sind vorgegeben. Schreibe die Zahl hexadezimal. [Aufgabe laden](?mode=hex&w=8&n=178&_hide=1)

<details>
<summary>Lösung</summary>

Die Vierergruppen sind 1011 und 0010. 1011₂ = 8 + 2 + 1 = 11 = B, 0010₂ = 2. Also B2₁₆. Dezimal: 11 · 16 + 2 = 178.

</details>

**5. Wie viele Zahlen?** Wie viele verschiedene Zahlen kann man mit 10 Bit darstellen, und welche ist die größte?

<details>
<summary>Lösung</summary>

Jedes Bit verdoppelt die Möglichkeiten: 2¹⁰ = 1024 Zahlen, von 0 bis 1023. Die größte Zahl hat zehn Einsen: 2¹⁰ − 1 = 1023.

</details>

**6. Die Zahl „10“.** Welche Zahl bedeutet „10“ im Zweiersystem, im Achtersystem und im Hexadezimalsystem? [Beispiel ansehen](?mode=basen&n=8&b=8)

<details>
<summary>Lösung</summary>

„10“ heißt immer: eine Gruppe der Größe Basis und kein Einer. Im Zweiersystem ist 10₂ = 2, im Achtersystem 10₈ = 8 und im Hexadezimalsystem 10₁₆ = 16. Gesprochen wird „eins – null“, nicht „zehn“.

</details>

**7. Überlauf.** Mit 8 Lampen steht die Zahl 255. Du addierst 1. Was zeigen die Lampen, und warum? [Lampen laden](?mode=lampen&w=8&n=255)

<details>
<summary>Lösung</summary>

255 + 1 = 256 braucht neun Stellen (1 0000 0000₂). Es gibt aber nur acht Lampen, die neunte Stelle fällt weg: Die Lampen zeigen 0. Das nennt man Überlauf.

</details>

**8. Dezimal nach hexadezimal (erhöhtes Niveau).** Schreibe 200 im Hexadezimalsystem und danach als Dualzahl. [Aufgabe laden](?mode=umrechnen&from=10&to=16&v=200&_hide=1)

<details>
<summary>Lösung</summary>

200 : 16 = 12 Rest 8; 12 : 16 = 0 Rest 12 (Ziffer C). Von unten nach oben: C8₁₆. Jede Hex-Ziffer sind vier Bit: C = 1100, 8 = 1000. Also 1100 1000₂.

</details>

**9. Anderes System (erhöhtes Niveau).** Schreibe 45 im System zur Basis 5. [Beispiel ansehen](?mode=basen&n=45&b=5&_hide=1)

<details>
<summary>Lösung</summary>

45 : 5 = 9 Rest 0; 9 : 5 = 1 Rest 4; 1 : 5 = 0 Rest 1. Von unten nach oben: 140₅. Probe: 1 · 25 + 4 · 5 + 0 · 1 = 45.

</details>

**10. Horner-Schema (erhöhtes Niveau).** Berechne 1101 0111₂ mit dem Horner-Schema. [Aufgabe laden](?mode=umrechnen&from=2&to=10&v=11010111&meth=horner&_hide=1)

<details>
<summary>Lösung</summary>

Zwischenwerte: 1, 3, 6, 13, 26, 53, 107, 215. Also 1101 0111₂ = 215.

</details>

**11. Schieben (erhöhtes Niveau).** In 8 Bit steht 0001 0110₂ = 22. Schiebe alle Bits einmal nach links. Welche Zahl entsteht, und was hat sich geändert? [Lampen laden](?mode=lampen&w=8&n=22)

<details>
<summary>Lösung</summary>

Nach dem Schieben steht 0010 1100₂ = 44. Jedes Bit hat jetzt den doppelten Stellenwert, die Zahl wurde mit 2 multipliziert. Beim Schieben nach rechts wird sie halbiert, und das rechte Bit fällt heraus.

</details>

**12. Wie viele Bit?** Wie viele Bit braucht man mindestens, um die Zahl 1000 darzustellen?

<details>
<summary>Lösung</summary>

2⁹ = 512 ist kleiner als 1000 und 2¹⁰ = 1024 ist größer. Mit 9 Bit kommt man nur bis 511, deshalb braucht man 10 Bit.

</details>

## Ideen für den Unterricht

### Typische Fehlvorstellungen

- **„Mehr Stellen heißen immer eine größere Zahl.“** Das stimmt nur im selben System: 1111₂ hat vier Stellen und ist 15, FF₁₆ hat zwei Stellen und ist 255. Im Vergleich der Basen sieht man, dass dieselbe Zahl in größeren Basen weniger Stellen braucht.
- **„10₂ ist zehn.“** Die Zeichenfolge „10“ bedeutet immer „eine Gruppe von Basis und kein Einer“. Im Zweiersystem ist das zwei. Hilfreich: „eins – null“ sprechen, nicht „zehn“.
- **„Die Hex-Ziffer A ist ein Buchstabe, keine Zahl.“** A bis F sind Ziffern mit den Werten 10 bis 15. Die Hex-Ansicht zeigt zu jeder Gruppe die Summe, zum Beispiel 8 + 2 = 10 = A.
- **„Das linke Bit ist das kleinste.“** Es ist das größte: Der Stellenwert wächst nach links. Die Lampen zeigen die Stellenwerte unter jeder Lampe.
- **„Die Reste liest man von oben nach unten.“** Beim Restverfahren liest man von unten nach oben. Die Übungen weisen darauf hin, wenn die Ziffern in umgekehrter Reihenfolge stehen.
- **„Binär ist Verschlüsselung.“** Binärzahlen sind eine Darstellung, kein Geheimcode. Wer die Regel kennt, rechnet jederzeit hin und zurück.

### Hinweise zu Begriffen

- **Binärzahl** und **Dualzahl** meinen dasselbe; je nach Schulbuch heißt das System Binärsystem oder Dualsystem.
- Die Simulation sagt **Stelle** für die Position einer Ziffer und **Stellenwert** für die Potenz der Basis an dieser Stelle.
- Ein **Byte** hat acht Bit. Wie man Datenmengen in kB und KiB angibt, ist ein eigenes Thema.

### Vorschläge

- **Ohne Rechner (Karten):** Fünf Karten mit 1, 2, 4, 8 und 16 Punkten liegen nebeneinander (größte links). Eine Karte mit Punkten nach oben bedeutet 1, umgedreht 0. Eine Person legt eine Zahl bis 31; die Klasse liest sie ab und legt eine andere Zahl. Wer schafft 21, wer 31? Danach: Wie viele Karten bräuchte man für 100?
- **Mit den Fingern:** Zehn Finger sind zehn Bit. Wie weit kann man damit zählen (bis 1023)?
- **Vorhersagen:** Erst schätzen („Wie viele Lampen leuchten bei 100?“), dann in der Lampen-Ansicht prüfen.
- **Zusammen rechnen:** In Paaren; eine Person löst per Restverfahren auf Papier, die andere schaut in der Umrechnen-Ansicht zu und gibt Rückmeldung zu jedem Schritt.
- **Vom Rechner zum Alltag:** Wo begegnen uns Hex-Zahlen? Farbcodes in Grafikprogrammen und Adressen von Geräten im Netz sind Beispiele.
- **Weiter:** Zeichen als Zahlen (ASCII und Unicode), Farben als Zahlen, Datenmengen und negative Zahlen im Zweierkomplement.
