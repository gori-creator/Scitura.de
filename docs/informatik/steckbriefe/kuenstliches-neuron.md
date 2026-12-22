# Künstliches Neuron und Perzeptron (kuenstliches-neuron) – Schwerpunkt

Klassenstufen: 5–13 · Länder: BY Inf11 4; HH M5, S3.3; NW IF3.3, WP4, Q4; RP AL.2, ISN.3 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `neuron-perzeptron`

## Lernziele

1. Die Ausgabe eines künstlichen Neurons berechnen: Eingaben mal Gewichte, Summe, Vergleich mit dem Schwellenwert.
2. Gewichte und Schwellenwert so wählen, dass das Neuron sich wie gewünscht verhält.
3. Beschreiben, wie das Neuron aus Fehlern lernt (Perceptron Learning Rule): Nur bei einem Fehler ändern sich Gewichte und Schwellenwert.
4. Die Trenngerade im Diagramm deuten und mit Gewichten und Schwellenwert verbinden.
5. Erklären, warum ein einzelnes Neuron XOR nicht lernen kann und drei Neuronen es schaffen.
6. (Oberstufe) Stufenfunktion, Sigmoid und ReLU vergleichen; die Geradengleichung aus w₁, w₂ und S aufstellen.

## Vereinbarungen

- Summe = w₁ · x₁ + w₂ · x₂ (+ w₃ · x₃). Ausgabe 1, wenn Summe ≥ Schwellenwert S, sonst 0.
- Lernregel: Fehler = Soll − Ausgabe (−1, 0 oder 1). Neues Gewicht = altes Gewicht + Lernrate · Fehler · Eingabe. Neuer Schwellenwert = alter Schwellenwert − Lernrate · Fehler.
- Im Lernmaterial steht dazu: Oft schreibt man statt des Schwellenwerts einen Bias b = −S.
- Eine Runde (Epoche) geht einmal durch alle Beispiele, immer in derselben Reihenfolge. Fertig ist das Lernen nach einer Runde ohne Fehler, spätestens nach 20 Runden.
- Startwerte sind fest (alles 0 oder ein ungünstiger Start). Kein Zufall.
- „Neuron“ meint hier immer das Rechenmodell. Mit einer Nervenzelle hat es nur die Grundidee gemeinsam.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ein künstliches Neuron ist eine kleine Nervenzelle und denkt.“ | „Ein Neuron“: Jeder Schritt ist Malnehmen, Zusammenzählen, Vergleichen. |
| „Mehr Eingaben auf 1 machen die Ausgabe 1 immer wahrscheinlicher.“ | „Ein Neuron“: Ein negatives Gewicht bremst (Schalter auf „aus“). |
| „Beim Lernen ändert sich bei jedem Beispiel etwas.“ | „Lernregel“: Bei richtiger Ausgabe bleiben alle Werte gleich. |
| „Ein gelerntes Beispiel bleibt gelernt.“ | „Lernregel“ mit UND: Die Fehler je Runde steigen von 2 auf 3, bevor sie auf 0 sinken. |
| „Mit genug Runden lernt ein Neuron alles.“ | „Lernregel“ mit XOR: Die Werte drehen sich im Kreis, keine Runde ist fehlerfrei. |
| „Eine größere Lernrate ist immer besser.“ | „Lernregel“, NICHT-UND, ungünstiger Start: Lernrate 0,5 braucht 6 Runden, Lernrate 1 braucht 7. |

## Ansichten (`mode`)

- `neuron` – **Ein Neuron:** drei Eingaben zum Antippen, Gewichte und Schwellenwert einstellen, alle acht Fälle prüfen; vier Alltagsbeispiele.
- `gerade` – **Trenngerade:** Punkte in zwei Farben, Gerade und Flächen folgen den Reglern.
- `lernen` – **Lernregel:** Beispiel für Beispiel rechnen, vergleichen, ändern; Fehler je Runde.
- `netz` – **Drei Neuronen:** XOR mit zwei Neuronen in der Mitte und einem dahinter.
- `kurve` – **Aktivierung:** Stufenfunktion, Sigmoid und ReLU im Vergleich.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- UND mit w₁ = w₂ = 1, S = 1,5; ODER mit S = 0,5; XOR: höchstens 3 von 4 Fällen richtig.
- Lernregel UND, Start 0, Lernrate 0,5: Fehler je Runde 2, 3, 3, 2, 1, 0; Ende w₁ = 1, w₂ = 0,5, S = 1,5.
- ODER, Start 0, Lernrate 0,5: 2, 2, 1, 0; Ende w₁ = w₂ = S = 0,5.
- σ(0) = 0,5; σ(2) ≈ 0,881; σ(−2) ≈ 0,119.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/learn/neuron.ts` (Summe, Aktivierung, Lernregel mit Zwischenschritten, Trenngerade, Trennbarkeit), auch für `neuronales-netz` gedacht.

## Modellgrenzen, die genannt werden

- Große Netze haben Millionen Gewichte und lernen mit Gradientenabstieg statt mit dieser Regel.
- Dort benutzt man Aktivierungen mit brauchbarer Steigung; bei der Stufenfunktion ist die Steigung überall 0.
- Nervenzellen arbeiten mit zeitlichen Impulsen und Botenstoffen; das Modell bildet das nicht ab.

## Bilder

Drei Fotos aus anderen Simulationen übernommen (leuchtende Glühlampe, Haustür, Balkenwaage), 16 neue und das Titelbild bestellt: Runde 36 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
