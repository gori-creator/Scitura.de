---
description: "Puffer: Wasser und Pufferlösung im Vergleich beim Zutropfen von Salzsäure oder Natronlauge, Teilchenbild, Pufferkurve mit Pufferbereich und Pufferkapazität, Henderson-Hasselbalch-Gleichung, Acetat-, Ammoniak-, Phosphat- und Blutpuffer, Übungsaufgaben."
---

## Worum geht es?

Gibt man zu 100 mL reinem Wasser nur 2 mL Salzsäure (c = 1 mol/L), fällt der pH-Wert von 7 auf 1,7. Gibt man dieselbe Menge in eine **Pufferlösung**, ändert sich der pH-Wert kaum: zum Beispiel von 4,75 auf 4,57.

Ein Puffer enthält eine **schwache Säure HA und ihre korrespondierende Base A⁻** in ähnlichen Mengen, zum Beispiel Essigsäure und Natriumacetat. Beide Teilchen fangen Zugaben ab:

- **Säure dazu:** Die Base fängt die H₃O⁺-Ionen ab: A⁻ + H₃O⁺ → HA + H₂O
- **Lauge dazu:** Die Säure fängt die OH⁻-Ionen ab: HA + OH⁻ → A⁻ + H₂O

Die zugetropften Ionen verschwinden also fast vollständig. Es ändert sich nur das **Verhältnis** von HA zu A⁻ – und davon hängt der pH-Wert nur logarithmisch ab.

### Versuch

Im Modus **Versuch** stehen zwei Bechergläser nebeneinander: links 100 mL Wasser, rechts 100 mL Puffer. Beide enthalten Universalindikator und ein pH-Meter. Wähle Salzsäure oder Natronlauge und die zugetropfte Stoffmenge (1 mmol = 1 mL der Lösung mit 1 mol/L). Unter den Gläsern steht, um wie viel sich der pH-Wert geändert hat.

Das **Teilchenbild** zeigt 20 Pufferteilchen im aktuellen Verhältnis. Tropfst du Säure zu, werden aus A⁻-Teilchen HA-Teilchen. Ist der Puffer erschöpft, tauchen freie H₃O⁺- oder OH⁻-Ionen auf.

| Puffer | Säure HA | Base A⁻ | pK_S | Pufferbereich |
|---|---|---|---|---|
| Acetatpuffer | CH₃COOH | CH₃COO⁻ | 4,75 | 3,75 bis 5,75 |
| Phosphatpuffer | H₂PO₄⁻ | HPO₄²⁻ | 7,21 | 6,2 bis 8,2 |
| Ammoniakpuffer | NH₄⁺ | NH₃ | 9,25 | 8,3 bis 10,3 |
| Blutpuffer (37 °C) | H₂CO₃ (CO₂) | HCO₃⁻ | 6,1 (scheinbar) | – |

### Henderson-Hasselbalch

Aus dem Massenwirkungsgesetz der Säure HA folgt die **Henderson-Hasselbalch-Gleichung**:

$$\text{pH} = \text{p}K_S + \lg \frac{c(\text{A}^-)}{c(\text{HA})}$$

Da beide Teilchen im selben Volumen gelöst sind, kann man statt der Konzentrationen auch die Stoffmengen einsetzen.

- **Bei gleichen Mengen** ist lg 1 = 0, also **pH = pK_S**.
- Zehnmal so viel Base: pH = pK_S + 1. Zehnmal so viel Säure: pH = pK_S − 1.
- Außerhalb von **pK_S ± 1 (Pufferbereich)** puffert die Lösung kaum noch, weil eine der beiden Komponenten fast fehlt.

**Beispiel:** 100 mL Acetatpuffer mit je 10 mmol CH₃COOH und CH₃COO⁻. Nach Zugabe von 2 mmol HCl sind es 12 mmol CH₃COOH und 8 mmol CH₃COO⁻:

$$\text{pH} = 4{,}75 + \lg \frac{8}{12} = 4{,}75 - 0{,}18 = 4{,}57$$

Der Modus **Henderson-Hasselbalch** zeigt die Anteile von HA und A⁻ über dem pH-Wert. Die Kurven kreuzen sich bei pH = pK_S. Mit den Reglern für c(HA) und c(A⁻) verschiebst du den Arbeitspunkt.

### Pufferkurve und Pufferkapazität

Der Modus **Pufferkurve** zeigt den pH-Wert über der zugegebenen Stoffmenge: links Salzsäure, rechts Natronlauge. Die Kurve des Wassers springt schon bei winzigen Zugaben. Die Kurve des Puffers verläuft im grünen Band flach.

Wie viel ein Puffer abfangen kann, hängt von seiner **Konzentration** ab: 100 mL Acetatpuffer mit je 0,1 mol/L fangen höchstens 10 mmol HCl ab, denn dann ist alles CH₃COO⁻ verbraucht. Danach fällt der pH steil – der Puffer ist **erschöpft** (gestrichelte Linien).

Ein Maß dafür ist die **Pufferkapazität** β: Wie viel starke Säure oder Base (in mol/L) braucht man, um den pH um 1 zu ändern? Sie ist bei pH = pK_S am größten. Für den Acetatpuffer mit je 0,1 mol/L ist β ≈ 115 mmol/(L · pH), mit je 0,01 mol/L nur 12 mmol/(L · pH).

**Verdünnen** ändert das Verhältnis nicht. Der pH-Wert bleibt also gleich, aber die Kapazität sinkt.

### Blutpuffer

Unser Blut hat einen pH-Wert von 7,35 bis 7,45. Der wichtigste Puffer ist das System **Kohlensäure/Hydrogencarbonat**. Für gelöstes CO₂ und HCO₃⁻ gilt im Blut der scheinbare Wert pK_S’ = 6,1. Mit c(HCO₃⁻) = 24 mmol/L und c(CO₂) = 1,2 mmol/L folgt

$$\text{pH} = 6{,}1 + \lg \frac{24}{1{,}2} = 6{,}1 + \lg 20 = 7{,}4$$

Das Verhältnis 20 : 1 liegt weit außerhalb des „idealen“ Bereichs. Im Becherglas puffert diese Lösung schlecht – probiere es aus. Im Körper funktioniert sie trotzdem, weil die **Lunge** CO₂ abatmet und die **Niere** HCO₃⁻ nachregelt. Dazu kommen der Phosphatpuffer und die Proteine.

### Grenzen der Simulation

- Gerechnet wird mit Konzentrationen statt Aktivitäten. In konzentrierten Pufferlösungen weicht der gemessene pH-Wert deshalb etwas ab (bei 0,1 mol/L um etwa 0,1).
- Die exakte Rechnung berücksichtigt alle Gleichgewichte (auch die Autoprotolyse und weitere Protolysestufen). Henderson-Hasselbalch ist eine Näherung, die bei sehr verdünnten Puffern und bei Verhältnissen über 10 : 1 ungenau wird.
- Für das Blut gilt der scheinbare Wert 6,1 bei 37 °C. Die Regelung durch Lunge und Niere ist nicht simuliert; das Becherglas ist ein geschlossenes System.
- Die zugetropfte Lösung hat immer 1 mol/L; das Volumen wächst entsprechend.
- Die Farben des Universalindikators sind Richtwerte.

## Ausprobieren

- [Acetatpuffer und Wasser](?mode=versuch&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=2): Erhöhe die Zugabe. Wann ändert sich der pH des Puffers deutlich?
- [Natronlauge in den Ammoniakpuffer](?mode=versuch&buf=ammonium&ca=0.1&cb=0.1&add=naoh&n=3): Welches Teilchen fängt die OH⁻-Ionen ab?
- [Blutpuffer](?mode=versuch&buf=blood&ca=0.0012&cb=0.024&add=hcl&n=0.5): Vergleiche Säure- und Laugenzugabe.
- [Puffer erschöpft](?mode=kurve&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=12): Wo liegt die Grenze? Warum gerade dort?
- [Verdünnter Puffer](?mode=kurve&buf=acetate&ca=0.01&cb=0.01&add=hcl&n=0.5): Vergleiche mit dem Puffer aus 0,1 mol/L.
- [Henderson-Hasselbalch 1 : 1](?mode=verhaeltnis&buf=acetate&ca=0.1&cb=0.1): Stelle ein Verhältnis von 10 : 1 ein.
- [Phosphatpuffer pH 7,5](?mode=verhaeltnis&buf=phosphate&ca=0.05&cb=0.1): Welches Verhältnis braucht man für pH 7,0?
- [Üben](?mode=ueben&qn=1): Zwölf Aufgabenarten auf Grund- und erhöhtem Niveau.

## Aufgaben

**1. Wie wirkt ein Puffer?** Erkläre mit Reaktionsgleichungen, warum sich der pH-Wert eines Acetatpuffers bei Zugabe von wenig Salzsäure kaum ändert. [Aufgabe laden](?mode=versuch&buf=acetate&ca=0.1&cb=0.1&add=hcl&n=2&_hide=1)

<details>
<summary>Lösung</summary>

Die Acetationen fangen die Oxoniumionen ab: CH₃COO⁻ + H₃O⁺ → CH₃COOH + H₂O. Es entstehen keine freien H₃O⁺-Ionen; nur das Verhältnis c(CH₃COO⁻)/c(CH₃COOH) wird etwas kleiner. Der pH sinkt nach Henderson-Hasselbalch nur um lg(12/8) ≈ 0,18.

</details>

**2. pH eines Puffers.** Ein Ammoniakpuffer enthält c(NH₄⁺) = 0,2 mol/L und c(NH₃) = 0,1 mol/L (pK_S = 9,25). Berechne den pH-Wert. [Aufgabe laden](?mode=verhaeltnis&buf=ammonium&ca=0.2&cb=0.1&_hide=1)

<details>
<summary>Lösung</summary>

pH = 9,25 + lg(0,1/0,2) = 9,25 − 0,30 = 8,95.

</details>

**3. Lauge zugeben.** 100 mL Ammoniakpuffer enthalten je 10 mmol NH₄⁺ und NH₃. Man gibt 3 mmol NaOH zu. Berechne den pH-Wert und vergleiche mit Wasser. [Aufgabe laden](?mode=versuch&buf=ammonium&ca=0.1&cb=0.1&add=naoh&n=3&_hide=1)

<details>
<summary>Lösung</summary>

NH₄⁺ + OH⁻ → NH₃ + H₂O: 7 mmol NH₄⁺, 13 mmol NH₃. pH = 9,25 + lg(13/7) = 9,52. Wasser hätte danach pH 12,46.

</details>

**4. Puffer herstellen.** Du sollst einen Phosphatpuffer mit pH 7,5 herstellen (pK_S = 7,21). In welchem Verhältnis müssen HPO₄²⁻ und H₂PO₄⁻ stehen? [Aufgabe laden](?mode=verhaeltnis&buf=phosphate&ca=0.05&cb=0.1&_hide=1)

<details>
<summary>Lösung</summary>

lg(c(HPO₄²⁻)/c(H₂PO₄⁻)) = 7,5 − 7,21 = 0,29, also Verhältnis 10^0,29 ≈ 2 : 1.

</details>

**5. Kapazität (erhöhtes Niveau).** Zwei Acetatpuffer haben je 1 : 1, der eine mit 0,1 mol/L, der andere mit 0,01 mol/L. Vergleiche pH-Wert und Pufferwirkung bei Zugabe von 0,5 mmol HCl zu je 100 mL. [Aufgabe laden](?mode=kurve&buf=acetate&ca=0.01&cb=0.01&add=hcl&n=0.5&_hide=1)

<details>
<summary>Lösung</summary>

Beide haben zu Beginn pH 4,75. Konzentriert: 10,5 mmol HA und 9,5 mmol A⁻, pH = 4,75 + lg(9,5/10,5) = 4,71. Verdünnt: 1,5 mmol HA und 0,5 mmol A⁻, pH = 4,75 + lg(0,5/1,5) = 4,27. Der verdünnte Puffer hat die zehnmal kleinere Kapazität.

</details>

**6. Blutpuffer (erhöhtes Niveau).** Bei einer Azidose sinkt der Blut-pH auf 7,2. Berechne das Verhältnis c(HCO₃⁻) : c(CO₂) (pK_S’ = 6,1) und erkläre, wie die Lunge gegensteuern kann. [Aufgabe laden](?mode=verhaeltnis&buf=blood&ca=0.0012&cb=0.024&_hide=1)

<details>
<summary>Lösung</summary>

lg(c(HCO₃⁻)/c(CO₂)) = 7,2 − 6,1 = 1,1, Verhältnis ≈ 12,6 : 1 (statt 20 : 1). Durch schnelleres Atmen wird mehr CO₂ abgeatmet; c(CO₂) sinkt, das Verhältnis steigt, der pH steigt wieder.

</details>

## Ideen für den Unterricht

- **Einstiegsversuch:** Zwei Bechergläser mit Wasser und Acetatpuffer, beide mit Universalindikator. Tropfenweise Salzsäure zugeben: Das Wasser schlägt sofort um, der Puffer nicht. Danach die Simulation mit denselben Mengen.
- **Puffer selbst ansetzen:** Essigsäure und Natriumacetat abwiegen, pH messen und mit Henderson-Hasselbalch vergleichen. Die Abweichung um etwa 0,1 führt zur Grenze „Konzentration statt Aktivität“.
- **Pufferkurve aufnehmen:** Puffer mit Natronlauge titrieren und den Halbäquivalenzpunkt (pH = pK_S) bestimmen – Verbindung zur Säure-Base-Titration.
- **Biologie fächerübergreifend:** Blutpuffer, Atmung und Azidose. In der Simulation sieht man, wie schlecht der Blutpuffer im geschlossenen Glas wirkt – die Lunge ist entscheidend.
- **Alltag:** Puffer in Lebensmitteln (Citrat), Shampoos und Kalibrierlösungen für pH-Meter.
- **Weiter:** Säurestärke und Protolyse, pH-Wert, Säure-Base-Titration.
