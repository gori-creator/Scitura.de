---
description: "pH-Wert: Lösungen starker und schwacher Säuren und Basen sowie Salzlösungen messen und berechnen, Universalindikator, pH-Meter, Teilchenbild, Verdünnungsreihe, Autoprotolyse des Wassers bei verschiedenen Temperaturen, Übungsaufgaben."
---

## Worum geht es?

Ob eine Lösung sauer, neutral oder basisch ist, hängt davon ab, wie viele **Oxoniumionen** H₃O⁺ (auch Hydroniumionen genannt) und **Hydroxidionen** OH⁻ sie enthält. Die Konzentrationen sind oft sehr klein und reichen über viele Zehnerpotenzen: von etwa 1 mol/L in konzentrierter Säure bis 10⁻¹⁴ mol/L in starker Lauge. Deshalb gibt man nicht die Konzentration selbst an, sondern ihren negativen Logarithmus:

$$\text{pH} = -\lg \frac{c(\text{H}_3\text{O}^+)}{\text{mol/L}} \qquad c(\text{H}_3\text{O}^+) = 10^{-\text{pH}}\ \text{mol/L}$$

**Ein Schritt auf der pH-Skala ist ein Faktor 10.** Eine Lösung mit pH 3 enthält zehnmal so viele H₃O⁺-Ionen wie eine mit pH 4 und hundertmal so viele wie eine mit pH 5.

### Lösung messen

Im Modus **Lösung messen** wählst du einen Stoff und seine Konzentration. Der Regler zeigt lg(c₀): −1 bedeutet 0,1 mol/L, −2 bedeutet 0,01 mol/L. Du siehst

- ein **Becherglas mit Universalindikator** und ein **pH-Meter** (Stoffebene),
- die **pH-Skala** mit dem Messwert und einigen Alltagsstoffen zum Vergleich,
- in der Karte die Konzentrationen, den pH-Wert und die Schulformel,
- ein **Teilchenbild** mit 12 Teilchen des gelösten Stoffs (Teilchenebene).

| Stoff | Art | Reaktion mit Wasser |
|---|---|---|
| Salzsäure HCl | starke Säure | HCl + H₂O → H₃O⁺ + Cl⁻ (vollständig) |
| Essigsäure CH₃COOH | schwache Säure | CH₃COOH + H₂O ⇌ H₃O⁺ + CH₃COO⁻ |
| Ammoniumchlorid NH₄Cl | Salz, schwach sauer | NH₄⁺ + H₂O ⇌ H₃O⁺ + NH₃ |
| Natriumacetat CH₃COONa | Salz, schwach basisch | CH₃COO⁻ + H₂O ⇌ CH₃COOH + OH⁻ |
| Ammoniak NH₃ | schwache Base | NH₃ + H₂O ⇌ NH₄⁺ + OH⁻ |
| Natronlauge NaOH | starke Base | NaOH → Na⁺ + OH⁻ (vollständig) |

**Starke Säuren** geben ihr Proton vollständig an Wasser ab. Dann ist c(H₃O⁺) = c₀ und

$$\text{pH} = -\lg c_0$$

Salzsäure mit 0,1 mol/L hat pH 1, mit 0,01 mol/L pH 2.

**Schwache Säuren** reagieren nur zu einem kleinen Teil. Essigsäure mit 0,1 mol/L hat pH 2,88, nicht 1. Nur etwa 1,3 % der Moleküle haben ein Proton abgegeben – das zeigt das Teilchenbild. Mit dem Massenwirkungsgesetz erhält man näherungsweise

$$\text{pH} = \tfrac{1}{2} \cdot (\text{p}K_S - \lg c_0)$$

Für Essigsäure (pK_S = 4,75) mit c₀ = 0,1 mol/L: pH = ½ · (4,75 + 1) = 2,875 ≈ 2,88.

**Basen** rechnet man über den pOH-Wert. Wegen der Autoprotolyse des Wassers gilt bei 25 °C

$$\text{pH} + \text{pOH} = 14$$

Natronlauge mit 0,01 mol/L: pOH = 2, pH = 12. Ammoniak (pK_B = 14 − 9,25 = 4,75) mit 0,1 mol/L: pOH = ½ · (4,75 + 1) = 2,88, pH = 11,12.

**Salzlösungen** sind nicht immer neutral. Im Ammoniumchlorid ist NH₄⁺ eine schwache Säure, die Lösung ist schwach sauer (pH 5,13 bei 0,1 mol/L). Im Natriumacetat ist das Acetat-Ion eine schwache Base (pH 8,87).

Die Simulation rechnet den pH-Wert **genau** (über die Ladungsbilanz, mit den Ionen aus dem Wasser). Die Schulformel steht darunter. Bei kleinen Konzentrationen zeigt die Karte an, wie weit die Formel danebenliegt.

### Verdünnungsreihe

Im Modus **Verdünnungsreihe** wird die Lösung achtmal hintereinander 1 : 10 verdünnt. Die Reagenzgläser zeigen die Farbe des Universalindikators, das Diagramm den pH-Wert.

- **Starke Säure:** Jeder Schritt erhöht den pH-Wert um 1 – c(H₃O⁺) wird ja zehnmal kleiner.
- **Schwache Säure:** Jeder Schritt erhöht den pH-Wert nur um etwa ½. Beim Verdünnen reagiert ein größerer Anteil der Säure mit Wasser.
- **Nahe pH 7:** Das Wasser liefert selbst 10⁻⁷ mol/L H₃O⁺. Die Kurve flacht ab und läuft auf 7 zu. Salzsäure mit 10⁻⁸ mol/L hat pH 6,98, nicht 8. **Eine Säure wird durch Verdünnen nie basisch.**

Die gestrichelte Linie zeigt, was die Schulformel vorhersagen würde. Sie überschreitet die 7 – ein Zeichen, dass die Formel dort nicht mehr gilt.

### Wasser und Temperatur

Auch reines Wasser leitet ein wenig den Strom. Es enthält Ionen aus der **Autoprotolyse**:

$$2\ \text{H}_2\text{O} \rightleftharpoons \text{H}_3\text{O}^+ + \text{OH}^- \qquad K_W = c(\text{H}_3\text{O}^+) \cdot c(\text{OH}^-)$$

Bei 25 °C ist K_W ≈ 10⁻¹⁴ mol²/L², also c(H₃O⁺) = c(OH⁻) = 10⁻⁷ mol/L und pH = 7. Auf ein H₃O⁺-Ion kommen etwa 550 Millionen Wassermoleküle.

Die Autoprotolyse ist **endotherm**. Beim Erwärmen wird K_W größer, der pH-Wert reinen Wassers sinkt:

| ϑ | K_W in mol²/L² | pH (reines Wasser) |
|---|---|---|
| 0 °C | 1,1 · 10⁻¹⁵ | 7,47 |
| 25 °C | 1,0 · 10⁻¹⁴ | 7,00 |
| 60 °C | 9,6 · 10⁻¹⁴ | 6,51 |
| 100 °C | 5,4 · 10⁻¹³ | 6,13 |

Heißes Wasser mit pH 6,5 ist trotzdem **neutral**, weil c(H₃O⁺) = c(OH⁻). „Neutral“ heißt: gleich viele H₃O⁺- und OH⁻-Ionen. Nur bei 25 °C fällt das mit pH 7 zusammen.

### Grenzen der Simulation

- Gerechnet wird mit Konzentrationen statt Aktivitäten. Bei Konzentrationen über etwa 0,1 mol/L weicht der gemessene pH-Wert deshalb etwas ab.
- Die Lösungen werden bei 25 °C gerechnet; nur der Modus „Wasser und Temperatur“ ändert die Temperatur.
- Die Farben des Universalindikators sind Richtwerte; jeder Hersteller hat eine etwas andere Farbskala.
- Die pH-Werte der Alltagsstoffe sind typische Werte; echte Proben schwanken.
- Das Teilchenbild zeigt nur den gelösten Stoff, nicht das Wasser. Es zeigt Anteile, keine echten Anzahlen.

## Ausprobieren

- [Salzsäure](?mode=loesung&sub=hcl&lc=-1): Verändere die Konzentration in Schritten von 1. Um wie viel ändert sich der pH-Wert?
- [Essigsäure](?mode=loesung&sub=acetic&lc=-1): Vergleiche mit Salzsäure gleicher Konzentration. Wie viele Teilchen haben reagiert?
- [Ammoniak](?mode=loesung&sub=nh3&lc=-1): Berechne den pH-Wert mit pOH und prüfe.
- [Ammoniumchlorid](?mode=loesung&sub=nh4cl&lc=-1): Warum ist die Lösung eines Salzes sauer?
- [Natriumacetat](?mode=loesung&sub=naac&lc=-1): Und warum ist diese basisch?
- [Sehr verdünnte Säure](?mode=loesung&sub=hcl&lc=-7): Vergleiche den genauen Wert mit der Schulformel.
- [Salzsäure verdünnen](?mode=verduennen&sub=hcl&lc=-1&n=0): Erhöhe die Zahl der Schritte bis 8.
- [Essigsäure verdünnen](?mode=verduennen&sub=acetic&lc=-1&n=3): Wie groß ist ΔpH je Schritt?
- [Kaltes Wasser](?mode=wasser&tc=0): Erwärme bis 100 °C. Ist heißes Wasser sauer?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf Grund- und erhöhtem Niveau.

## Aufgaben

**1. pH berechnen.** Berechne den pH-Wert von Salzsäure mit c = 0,001 mol/L und von Natronlauge mit c = 0,001 mol/L. [Aufgabe laden](?mode=loesung&sub=hcl&lc=-3&_hide=1)

<details>
<summary>Lösung</summary>

Salzsäure: c(H₃O⁺) = 10⁻³ mol/L, pH = 3. Natronlauge: c(OH⁻) = 10⁻³ mol/L, pOH = 3, pH = 14 − 3 = 11.

</details>

**2. Faktor 10.** Magensaft hat etwa pH 1,5, Kaffee etwa pH 5. Wie viel Mal mehr H₃O⁺-Ionen enthält Magensaft? [Aufgabe laden](?mode=loesung&sub=hcl&lc=-1.5&_hide=1)

<details>
<summary>Lösung</summary>

Unterschied 3,5 pH-Stufen: 10^3,5 ≈ 3200-mal so viele H₃O⁺-Ionen.

</details>

**3. Starke und schwache Säure.** Salzsäure und Essigsäure haben beide c₀ = 0,1 mol/L. Erkläre, warum die pH-Werte (1 und 2,88) verschieden sind. [Aufgabe laden](?mode=loesung&sub=acetic&lc=-1&_hide=1)

<details>
<summary>Lösung</summary>

HCl gibt das Proton vollständig an Wasser ab, c(H₃O⁺) = 0,1 mol/L. Essigsäure reagiert nur zu etwa 1,3 % (Gleichgewicht liegt links, pK_S = 4,75): c(H₃O⁺) = 0,0013 mol/L, pH = 2,88.

</details>

**4. Verdünnen.** Salzsäure mit pH 2 wird auf das 1000-fache verdünnt. a) Welchen pH-Wert hat sie dann? b) Ein Schüler meint, nach weiteren 1000-fachen Verdünnungen habe sie pH 8. Nimm Stellung. [Aufgabe laden](?mode=verduennen&sub=hcl&lc=-2&n=3&_hide=1)

<details>
<summary>Lösung</summary>

a) pH 5. b) Falsch: Bei so kleinen Konzentrationen liefert das Wasser selbst mehr H₃O⁺ als die Säure. Der pH-Wert nähert sich 7, bleibt aber darunter (bei 10⁻⁸ mol/L: pH 6,98). Durch Verdünnen wird eine Säure nie basisch.

</details>

**5. Schwache Base (erhöhtes Niveau).** Berechne den pH-Wert einer Ammoniaklösung mit c₀ = 0,01 mol/L (pK_B = 4,75). Wie viel Prozent der NH₃-Moleküle haben reagiert? [Aufgabe laden](?mode=loesung&sub=nh3&lc=-2&_hide=1)

<details>
<summary>Lösung</summary>

pOH = ½ · (4,75 + 2) = 3,38, pH = 10,62. c(OH⁻) = 10⁻³·³⁸ = 4,2 · 10⁻⁴ mol/L; Anteil 4,2 · 10⁻⁴ / 0,01 = 4,2 %.

</details>

**6. Heißes Wasser (erhöhtes Niveau).** Bei 60 °C ist K_W = 9,6 · 10⁻¹⁴ mol²/L². Berechne den pH-Wert von reinem Wasser und entscheide, ob es sauer ist. [Aufgabe laden](?mode=wasser&tc=60&_hide=1)

<details>
<summary>Lösung</summary>

c(H₃O⁺) = √(9,6 · 10⁻¹⁴) mol/L = 3,1 · 10⁻⁷ mol/L, pH = 6,51. Das Wasser ist nicht sauer, sondern neutral: c(H₃O⁺) = c(OH⁻).

</details>

## Ideen für den Unterricht

- **Einstieg mit Haushaltsstoffen:** Zitronensaft, Essig, Mineralwasser, Seifenlösung und Reiniger mit Universalindikator testen und auf der Skala der Simulation einordnen.
- **Logarithmus begreifen:** Eine Verdünnungsreihe mit Salzsäure (je 1 mL auf 10 mL) im Reagenzglasständer ansetzen und mit dem Modus „Verdünnungsreihe“ vergleichen. Die Lernenden sehen: zehnmal verdünnt, pH + 1.
- **Stark gegen schwach:** Gleich konzentrierte Salzsäure und Essigsäure mit dem pH-Meter messen. Die Simulation zeigt mit dem Teilchenbild, warum sich die Werte unterscheiden.
- **Fehlvorstellung „neutral = pH 7“:** Im Modus „Wasser und Temperatur“ klären, dass neutral c(H₃O⁺) = c(OH⁻) bedeutet.
- **Fehlvorstellung „Verdünnen macht Säure basisch“:** Mit der Verdünnungsreihe bis 8 Schritte zeigen.
- **Weiter:** Säurestärke und Protolyse, Puffer, Säure-Base-Titration.
