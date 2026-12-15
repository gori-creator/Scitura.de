# Nachhaltigkeit und Energiebilanz (nachhaltigkeit) – Standard, schlank (Welle 6)

Klassenstufen: 11–13 (Einführungsphase, Wiederholung in der Qualifikationsphase).
Länder: schließt die Lücke SH EP3.2 „Nachhaltigkeit und Energiebilanzen“ (`docs/CHEMIE-PLAN.md`, Welle 6, Nr. 94). Passt zu SH EP3.1 (Polymere) und zu allen Ländern, die „Bewerten“ und „grüne Chemie“ in der Oberstufe nennen.
Niveau: gA mit Schalter „vertieft“ (eA): Formeln für Atomökonomie und E-Faktor, Mindestbedarf aus Reaktionsenthalpien, Abwärmenutzung.

Bewusst schlank: drei Ansichten und Üben. Alle Werte sind Modellwerte in der Größenordnung veröffentlichter Ökobilanzen; die Simulation sagt das deutlich.

Abgrenzung:
- Ammoniaksynthese mit Gleichgewicht und Kreislaufschema: `haber-bosch`. Kunststoffe und Recyclingarten: `kunststoffe`. Metallgewinnung und Metallrecycling: `metallgewinnung`.
- Reaktionsenthalpie aus Bildungsenthalpien: `hess`; Energieversorgung und Strommix: `energieversorgung-kraftwerke-strommix` (Physik).

## Lernziele

1. Zwei Herstellungswege desselben Produkts nach Energiebedarf und Kohlenstoffdioxid-Ausstoß je Kilogramm vergleichen und das Ergebnis begründen.
2. Erkennen, dass das Ergebnis von Bedingungen abhängt: Recyclinganteil, Strommix (grüner Ammoniak ist mit Kohlestrom schlechter als grauer).
3. Atomökonomie und E-Faktor berechnen und deuten; erkennen, dass eine hohe Atomökonomie allein noch kein nachhaltiges Verfahren macht (Ausbeute, Hilfsstoffe, Art der Nebenprodukte).
4. Eine Energiebilanz lesen: Mindestbedarf aus der Reaktionsenthalpie, tatsächlicher Aufwand, Verluste als Abwärme, Grenzen der Abwärmenutzung.
5. Ein Verfahren begründet bewerten und die Grenzen einer einfachen Ökobilanz nennen.

## Ebenen (drei, gekoppelt)

- **Stoff:** Produkt als Kachel (PET-Flasche, Getränkedose, Düngersack), Rohstoffe der Wege (Erdöl, Altflaschen, Bauxit, Altmetall, Erdgas, Wasser und Strom).
- **Symbol:** Reaktionsgleichungen der Wege, Formeln für Atomökonomie und E-Faktor, Balken und Energieflussbild (Sankey-Pfeil) mit Zahlen.
- **Teilchen (vertieft, knapp):** Atome der Edukte, die im Produkt landen bzw. im Nebenprodukt, als farbige Kugelzählung in der Ansicht Atomökonomie.

## Ansichten (mode)

- **Wege vergleichen** (`wege`, Standardansicht): Produkt wählen (PET-Granulat für Flaschen, Aluminium, Ammoniak). Zwei Wege nebeneinander (neu gegen recycelt bzw. grau gegen grün), Balken für Energie (MJ/kg) und CO₂ (kg/kg). Regler: Recyclinganteil (Mischung, PET und Aluminium) bzw. CO₂ je kWh Strom (grüner Ammoniak, 0–800 g/kWh, mit Markierungen Wind, Strommix, Kohle). Erst vermuten, welcher Weg weniger CO₂ verursacht. Umrechnung auf ein Stück (Flasche 25 g, Dose 13 g, Ammoniak für 1 kg Stickstoffdünger).
- **Atomökonomie und E-Faktor** (`atom`): Reaktionspaar wählen (Ethylenoxid: Chlorhydrinverfahren gegen Direktoxidation; Ethanol: Gärung gegen Hydratisierung von Ethen; Wasserstoff: Dampfreformierung gegen Elektrolyse; zusätzlich Einzelreaktionen Ammoniaksynthese, Acetylsalicylsäure aus Salicylsäure). Gleichung, Massenbalken „im Produkt / im Nebenprodukt“, Atomökonomie in %. Regler Ausbeute und Hilfsstoffe (kg je kg Produkt) → E-Faktor. Hinweis: Wasserstoff aus Elektrolyse hat die kleinere Atomökonomie, das Nebenprodukt Sauerstoff ist aber harmlos.
- **Energiebilanz** (`energie`): Aluminium (primär, recycelt) und Ammoniak (grau, grün). Energieflussbild: Aufwand je kg → Mindestbedarf (aus Reaktionsenthalpie bzw. Erwärmen und Schmelzen) + Verluste. Regler „Abwärme genutzt“ (0–60 % der Verluste). Wirkungsgrad = Mindestbedarf / Aufwand.
- **Üben** (`ueben`): 12 Aufgaben, 6 Grundniveau, 6 erhöht.

Schalter „Niveau“ (Grundlagen / vertieft) in allen Ansichten außer Üben.

## Interaktion

- Produkt- und Reaktionswahl als Kacheln bzw. Auswahlliste; Regler für Recyclinganteil, Strom-CO₂, Ausbeute, Hilfsstoffe, Abwärme.
- Vermutung (Weg A, Weg B, gleich) vor dem Aufdecken der CO₂-Balken (abschaltbar).
- Alles teilbar über Links.

## Beispiele (presets)

1. PET: neu gegen recycelt
2. PET-Flasche mit 50 % Recyclinganteil
3. Aluminium: primär gegen recycelt
4. Grüner Ammoniak mit Windstrom (10 g/kWh)
5. Grüner Ammoniak mit dem Strommix (380 g/kWh)
6. Ethylenoxid: zwei Wege
7. Ethanol: Gärung gegen Hydratisierung
8. Wasserstoff: Dampfreformierung gegen Elektrolyse
9. E-Faktor mit 80 % Ausbeute und 5 kg Lösungsmittel
10. Energiebilanz Aluminium primär
11. Ammoniak: Abwärme nutzen

## Aufgaben

Grundniveau:
1. Wie viel Prozent Energie spart recyceltes Aluminium gegenüber primärem? (≈ 94 %)
2. Welcher Weg verursacht mit Kohlestrom (800 g/kWh) weniger CO₂ für Ammoniak? (grau)
3. Atomökonomie der Ammoniaksynthese? (100 %)
4. Welches Ethylenoxid-Verfahren ist atomökonomischer? (Direktoxidation)
5. Ab welchem Strom-CO₂ ist grüner Ammoniak besser als grauer? (unter ≈ 170 g/kWh)
6. Ein Verfahren hat E-Faktor 0. Was heißt das? (kein Abfall)

Erhöhtes Niveau:
7. Atomökonomie der Gärung C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂ (51,1 %)
8. E-Faktor der Direktoxidation bei 80 % Ausbeute (0,25)
9. Atomökonomie Chlorhydrinverfahren (25,5 %)
10. Mindestenergie für 1 kg Aluminium aus Al₂O₃ (31,1 MJ)
11. CO₂ für 1 kg grünen Ammoniak bei 380 g/kWh (4,0 kg)
12. Wirkungsgrad grauer Ammoniak (18,6 / 32 = 58 %)

## Prüfwerte (von Hand gerechnet)

Molare Massen aus dem Chemie-Kern (IUPAC, gerundet): C 12,011; H 1,008; O 15,999; N 14,007; Cl 35,45; Ca 40,078; Al 26,982.

1. Ammoniaksynthese N₂ + 3 H₂ → 2 NH₃: Atomökonomie 100 %.
2. Chlorhydrinverfahren C₂H₄ + Cl₂ + Ca(OH)₂ → C₂H₄O + CaCl₂ + H₂O: 44,05 / (28,05 + 70,90 + 74,09) = 25,5 %.
3. Gärung C₆H₁₂O₆ → 2 C₂H₅OH + 2 CO₂: 2 · 46,07 / 180,16 = 51,1 %.
4. Dampfreformierung CH₄ + 2 H₂O → CO₂ + 4 H₂: 8,06 / (16,04 + 36,03) = 15,5 %; Elektrolyse 2 H₂O → 2 H₂ + O₂: 4,03 / 36,03 = 11,2 %.
5. Acetylsalicylsäure: C₇H₆O₃ + C₄H₆O₃ → C₉H₈O₄ + C₂H₄O₂: 180,16 / (138,12 + 102,09) = 75,0 %.
6. E-Faktor = 1 / (AE · η) − 1 + Hilfsstoffe: Direktoxidation, η = 80 %: 1/0,8 − 1 = 0,25.
7. Aluminium: Mindestbedarf aus Δ_fH°(Al₂O₃) = −1675,7 kJ/mol: 1675,7 kJ / (2 · 26,98 g) = 31,05 kJ/g ≈ 31,1 MJ/kg. Recycelt: Erwärmen 25 → 660 °C mit c = 0,90 J/(g·K): 0,57 kJ/g, Schmelzen 10,71 kJ/mol / 26,98 g/mol = 0,40 kJ/g → 0,97 MJ/kg.
8. Ammoniak: Mindestbedarf = Heizwert (unterer) 316,8 kJ/mol / 17,03 g/mol = 18,6 MJ/kg (aus 1,5 · 241,8 − 45,9 kJ/mol; grau wie grün gleich, weil beide aus N₂ und Wasser bzw. Erdgas zum selben Produkt führen).
9. Grüner Ammoniak: 10,5 kWh/kg = 37,8 MJ/kg; bei 380 g/kWh: 3,99 kg CO₂/kg; Gleichstand mit grau (1,8 kg) bei 171 g/kWh.

## Modellwerte (Ökobilanzen, Größenordnung, je kg Produkt)

| Weg | Energie (MJ/kg) | CO₂ (kg/kg) | Hinweis |
|---|---|---|---|
| PET neu (Erdöl) | 80 | 2,2 | bis zum Granulat, ohne Entsorgung |
| PET recycelt | 25 | 0,6 | Sammeln, Sortieren, Waschen, Granulieren |
| Aluminium primär | 170 | 10 | stark abhängig vom Strom der Elektrolyse |
| Aluminium recycelt | 10 | 0,6 | Umschmelzen |
| Ammoniak grau (Erdgas) | 32 | 1,8 | moderne Anlage |
| Ammoniak grün (Elektrolyse) | 37,8 (10,5 kWh Strom) | 10,5 kWh · Strom-CO₂ | Anlage selbst ohne CO₂ gerechnet |

Quellen der Größenordnung: Ökoprofile von PlasticsEurope (PET), International Aluminium Institute, IEA „Ammonia Technology Roadmap“ (2021). Gerundet, ± 30 % je nach Studie.

## Verwendete Kern-Bausteine und Tabellenwerte

- `sim-core/chem`: `parseEquation`, `checkBalance`, `molarMass`, `formulaText`.
- Δ_fH° von Al₂O₃(s), NH₃(g), H₂O(g) aus `THERMO` im Kern. Wärmekapazität und Schmelzenthalpie von Aluminium mit Quelle im Modell.

## Modellgrenzen, die genannt werden

- Ökobilanz stark vereinfacht: nur Energie und CO₂, nur bis zum Werkstor; Wasser, Flächen, Giftigkeit und Transport fehlen.
- Werte schwanken je nach Studie, Land und Jahr; es kommt auf die Größenordnung und den Vergleich an.
- Atomökonomie zählt jedes Nebenprodukt als Abfall, auch wenn es genutzt wird (Sauerstoff, Essigsäure).
- E-Faktor im Modell: nicht umgesetzte Edukte gelten als Abfall (kein Rückführen).
- Mindestbedarf aus Enthalpien (unterer Heizwert), ohne Entropie und ohne Gewinnung der Rohstoffe.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. „Recycling lohnt sich immer gleich viel.“ → Aluminium spart etwa 94 % Energie, PET deutlich weniger; Balken nebeneinander.
2. „Grün ist immer besser.“ → Grüner Ammoniak mit Kohlestrom verursacht mehr CO₂ als grauer; Regler Strom-CO₂ zeigt den Wechsel bei ≈ 170 g/kWh.
3. „Hohe Atomökonomie heißt sauberes Verfahren.“ → Mit kleiner Ausbeute und viel Lösungsmittel steigt der E-Faktor trotz 100 % Atomökonomie.
4. „Energie geht in der Fabrik verloren.“ → Die Energiebilanz zeigt: Sie wird zu Abwärme; nur ein Teil lässt sich nutzen, der Mindestbedarf bleibt.

## Bilder (Abschnitt 4.1)

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
|---|---|---|---|---|
| `pet` | Kopie aus `src/assets/sims/kunststoffe/kunststoff-pet.webp` | wie dort | transparent | – |
| `dose` | Kopie aus `src/assets/sims/kalorimetrie/getraenkedose.webp` | wie dort | transparent | – |
| `duenger` | `duengersack.webp` (Runde 20, Codex) | 384 × 512 | transparent | – |
| `ballen` | `pet-ballen.webp` (Runde 20, Codex; gepresste Altflaschen) | 512 × 384 | transparent | – |
| `schrott` | `alu-schrott.webp` (Runde 20, Codex; gepresste Dosen) | 512 × 384 | transparent | – |
| `rohoel` | Kopie aus `src/assets/sims/erdoel/rohoel-probe.webp` (Runde 21) | 384 × 384 | transparent | – |
| `bauxit` | Kopie aus `src/assets/sims/metallgewinnung/bauxit.webp` (Runde 21) | 384 × 384 | transparent | – |
| `erdgas` | Kopie aus `src/assets/sims/hess/gasflamme.webp` (Runde 21) | 512 × 640 | transparent | – |
| `windrad` | Kopie aus `src/assets/sims/energieversorgung/windrad.webp` (Runde 21) | 512 × 768 | transparent | – |

Weg A zeigt den Rohstoff (Rohöl, Bauxit, Erdgas), Weg B ebenfalls (Altflaschen-Ballen, Schrott, Windrad); der Düngersack steht nur noch auf der Kachel „Ammoniak“. Dieselben Bilder stehen auf den Fall-Kacheln der Energiebilanz.

Alle mit gezeichneter Ersatzgrafik. Titelbild: Runde 17 Nr. 46 (Recyclinghof mit gepresstem PET-Ballen und zerdrückten Getränkedosen), eingebaut als `src/assets/vorschau/nachhaltigkeit.webp`.
