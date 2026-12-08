# Stoßtheorie und Aktivierungsenergie (aktivierungsenergie) – Standard

Klassenstufen: 9–13. Qualitativ ab Klasse 8/9 (Aktivierungsenergie, Energiediagramm), quantitativ in der Oberstufe (Energieverteilung, Arrhenius).
Länder: 14 für `aktivierungsenergie` (alle außer MV, ST, meist Jahrgang 7–9). Dazu `kinetik` in der Oberstufe: Stoßtheorie in BY, HB, RP, SL, BE/BB; Maxwell-Boltzmann-Verteilung in BY, HB, RP (LK), SL (LK); Arrhenius bei `geschwindigkeitsgesetz` (Übersicht `docs/lehrplaene/CHEMIE-UEBERSICHT.md`).
Niveau:
- Grundniveau bzw. Sek I: Aktivierungsenergie, Energiediagramm, exotherm und endotherm, Zündung
- Oberstufe: Stoßtheorie (Energie und Ausrichtung), Energieverteilung, RGT-Regel
- Erhöhtes Niveau bzw. LK: Arrhenius-Gleichung, Aktivierungsenergie aus Messwerten

Abgrenzung:
- Reaktionsgeschwindigkeit messen, Einflussfaktoren und Geschwindigkeitsgesetz: Nr. 22 (`reaktionsgeschwindigkeit`).
- Katalysatoren: Nr. 24 (`katalyse`). Hier nur der Hinweis, dass ein Katalysator die Aktivierungsenergie senkt.

## Lernziele

1. Erklären, warum viele exotherme Reaktionen erst nach Zufuhr von Energie (Zünden, Erhitzen) ablaufen, und das am Energiediagramm zeigen: Aktivierungsenergie E_A und Reaktionsenthalpie Δ_rH.
2. Begründen, warum eine exotherme Reaktion nach dem Zünden von selbst weiterläuft, eine endotherme aber nur, solange Energie zugeführt wird.
3. Mit der Stoßtheorie erklären, wann ein Stoß wirksam ist: genug Energie (mindestens E_A) und passende Ausrichtung.
4. Die Energieverteilung der Teilchen beschreiben und daraus die RGT-Regel begründen: Bei höherer Temperatur steigt vor allem der Anteil der Teilchen mit E ≥ E_A.
5. (eA) Mit der Arrhenius-Gleichung k = A · e^(−E_A/(RT)) rechnen; E_A aus zwei Messwerten oder aus der Steigung der Auftragung ln k gegen 1/T bestimmen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Eine exotherme Reaktion läuft von selbst los, sie gibt ja Energie ab.“** Das Eisen-Schwefel-Gemisch und das Knallgas bleiben bei Raumtemperatur unverändert, bis man zündet. Das Energiediagramm zeigt den Berg vor dem Tal.
2. **„Die Aktivierungsenergie wird bei der Reaktion verbraucht.“** Im Energiediagramm wird E_A beim Abstieg zurückgegeben; die Bilanz ist Δ_rH. Beim Eisen-Schwefel-Gemisch reicht die frei werdende Energie, um die Nachbarteilchen zu aktivieren: Die Glut wandert weiter.
3. **„Jeder Zusammenstoß mit genug Energie führt zur Reaktion.“** In der Stoß-Ansicht prallen Teilchen mit genug Energie, aber falscher Ausrichtung ab.
4. **„Bei höherer Temperatur sind alle Teilchen schneller und reagieren deshalb.“** Die Energieverteilung zeigt: Die meisten Teilchen haben auch bei höherer Temperatur viel weniger als E_A. Es steigt nur der kleine Anteil oberhalb von E_A – dieser aber stark.
5. **„Eine größere Aktivierungsenergie bedeutet eine heftigere Reaktion.“** Je größer E_A, desto langsamer die Reaktion bei gleicher Temperatur; über die Heftigkeit sagt Δ_rH mehr.
6. **„Endotherme Reaktionen haben keine Aktivierungsenergie.“** Im Energiediagramm ist E_A bei endothermen Reaktionen mindestens so groß wie Δ_rH.

## Ebenen (alle drei, gekoppelt)

- **Stoff:**
  - Reagenzglas über dem Brenner: Eisen und Schwefel (exotherm, glüht nach dem Zünden weiter), Kupfersulfat-Hydrat (endotherm, blau → weiß, nur solange geheizt wird), Knallgasprobe (exotherm, Zündung an der Öffnung).
  - Thermometer bzw. Temperaturanzeige, Farbe und Glut ändern sich mit dem Umsatz.
- **Teilchen:**
  - Teilchen-Zoom im Reagenzglas: Teilchen mit E ≥ E_A leuchten auf; ihr Anteil folgt der Energieverteilung bei der aktuellen Temperatur.
  - Stoß-Ansicht: zwei Moleküle stoßen mit wählbarer Energie und Ausrichtung zusammen.
  - Energieverteilung als Teilchenbild (jeder Punkt ein Teilchen, Teilchen über E_A hervorgehoben).
- **Symbol:**
  - Reaktionsgleichungen mit Bilanz und Δ_rH aus Tabellenwerten
  - Energiediagramm mit E_A und Δ_rH, Markierung des aktuellen Zustands
  - Energieverteilung mit Fläche über E_A, Temperatur-Zeit-Diagramm, Arrhenius-Auftragung

## Ansichten (mode)

- **Zünden** (`zuendung`):
  - Reagenzglas mit Gemisch über einem Brenner; Brenner an und aus, Zündquelle für das Knallgas.
  - Temperatur-Zeit- und Umsatz-Zeit-Diagramm, Energiediagramm, Teilchen-Zoom.
  - Modell: Wärmebilanz des Gemischs mit Heizleistung, Wärmeabgabe an die Umgebung und Reaktionswärme; Geschwindigkeit nach Arrhenius.
- **Stoß** (`stoss`):
  - Zwei Moleküle (NO₂ + CO, O₃ + NO, H₂ + I₂) fliegen aufeinander zu; Stoßenergie und Ausrichtung wählbar.
  - Wirksam, wenn die Ausrichtung passt und die Energie mindestens E_A ist; sonst prallen sie ab.
  - Energiediagramm mit einer Kugel, die so weit den Berg hinaufrollt, wie die Energie reicht.
  - Zähler: Versuche, wirksame Stöße.
- **Energieverteilung** (`verteilung`):
  - Verteilung der Teilchenenergien bei zwei Temperaturen, E_A als senkrechte Linie, Fläche darüber eingefärbt.
  - Anteil über E_A und Verhältnis der Anteile (Begründung der RGT-Regel), Teilchenbild aus 200 Teilchen.
- **Arrhenius** (`arrhenius`, eA):
  - Messreihe k(T) (Zerfall von N₂O₅, Zerfall von HI, eigene Modellreaktion mit E_A-Regler).
  - Auftragung ln k gegen 1/T mit Ausgleichsgerade, E_A aus der Steigung; Zwei-Punkte-Rechnung zum Vergleich.
  - RGT-Faktor für 10 K in Abhängigkeit von E_A.
- **Üben** (`ueben`): 12 Aufgaben in zwei Niveaus, Rechenaufgaben mit wechselnden Zahlen.

## Interaktion

- Zünden: Versuch wählen, Brenner an/aus, Heizleistung, Zündquelle; Ablauf starten, anhalten, neu.
- Stoß: Reaktion, Stoßenergie (0–200 kJ/mol), Ausrichtung (passend, falsches Ende, seitlich); „Stoß auslösen“, „Zufallsstoß“ (Energie aus der Verteilung bei T).
- Verteilung: Temperatur T₁ und T₂, Aktivierungsenergie; zweite Temperatur ein/aus.
- Arrhenius: Datensatz, E_A der Modellreaktion, zwei Messpunkte für die Zwei-Punkte-Rechnung.
- Zahlen ein/aus und Einstieg (ohne eA-Teile).

## Beispiele (presets)

1. Eisen und Schwefel: Zünden, dann glüht es weiter
2. Kupfersulfat-Hydrat: nur solange geheizt wird
3. Knallgasprobe
4. Stoß mit zu wenig Energie
5. Stoß mit genug Energie, aber falscher Ausrichtung
6. Wirksamer Stoß (NO₂ + CO)
7. Kleine Aktivierungsenergie: O₃ + NO
8. Energieverteilung bei 25 °C und 35 °C
9. Hohe Aktivierungsenergie: kaum Teilchen über E_A
10. Arrhenius-Auftragung: Zerfall von N₂O₅
11. RGT-Regel und Aktivierungsenergie

## Aufgaben

**Grundniveau (6):**
1. Energiediagramm lesen: E_A und Δ_rH ablesen, exotherm oder endotherm
2. Warum glüht das Eisen-Schwefel-Gemisch weiter?
3. Welche Stöße sind wirksam? (Energie und Ausrichtung)
4. Was ändert die Temperatur an der Energieverteilung?
5. Δ_rH aus Bildungsenthalpien (NO₂ + CO)
6. E_A der Rückreaktion aus E_A und Δ_rH

**Erhöhtes Niveau (6):**
7. Faktor der Geschwindigkeit bei ΔT nach Arrhenius
8. E_A aus zwei Geschwindigkeitskonstanten
9. E_A aus der Steigung der Arrhenius-Auftragung
10. Welche E_A gehört zum RGT-Faktor 2 (20 → 30 °C)?
11. Anteil der Teilchen über E_A: Verhältnis bei zwei Temperaturen
12. Temperatur, bei der k einen bestimmten Wert erreicht

## Prüfwerte (von Hand gerechnet)

1. **Δ_rH aus Bildungsenthalpien (Kern-Tabelle):**
   - NO₂ + CO → NO + CO₂: 91,3 − 393,5 − 33,2 + 110,5 = **−224,9 kJ/mol**
   - O₃ + NO → NO₂ + O₂: 33,2 − 142,7 − 91,3 = **−200,8 kJ/mol**
   - H₂ + I₂(g) → 2 HI: 2 · 26,5 − 62,4 = **−9,4 kJ/mol**
   - 2 H₂ + O₂ → 2 H₂O(g): **−483,6 kJ/mol**
2. **Rückreaktion:** E_A(rück) = E_A(hin) − Δ_rH = 134 + 224,9 = **358,9 kJ/mol** (NO₂ + CO).
3. **Mindestgeschwindigkeit beim Stoß (NO₂ + CO):**
   - reduzierte Masse μ = 46,01 · 28,01 / 74,02 = 17,41 g/mol
   - ½ μ v² = 134 kJ/mol → v = √(2 · 134 000 / 0,01741) = **3923 m/s**
   - mittlere Relativgeschwindigkeit bei 25 °C √(8RT/(πμ)) = **602 m/s**
4. **Anteil über E_A (Maxwell-Boltzmann, 3D):**
   - E_A = 50 kJ/mol: 9,03 · 10⁻⁹ bei 25 °C, 1,71 · 10⁻⁸ bei 35 °C, Verhältnis **1,89**
   - nur mit dem Boltzmann-Faktor (Arrhenius): **1,92**
   - E_A = 20 kJ/mol, 25 °C: **1,06 · 10⁻³**
5. **RGT-Regel:** Faktor 2 zwischen 20 und 30 °C entspricht E_A = R · ln 2 / (1/293,15 − 1/303,15) = **51,2 kJ/mol**; Faktor 3: **81,2 kJ/mol**.
6. **Arrhenius, N₂O₅:** k(25 °C) = 3,46 · 10⁻⁵ s⁻¹, k(65 °C) = 4,87 · 10⁻³ s⁻¹ → E_A = R · ln(140,8) / (1/298,15 − 1/338,15) = **103,7 kJ/mol**; RGT-Faktor 20 → 30 °C: e^(103 700 · 1,125 · 10⁻⁴ / 8,314) = **4,07**.
7. **Kupfersulfat-Hydrat:** Δ_rH = −771,4 + 5 · (−241,8) − (−2279,7) = +299,3 kJ/mol für die ganze Gleichung, je mol Wasser **+59,9 kJ/mol**. Das Modell rechnet je mol Wasser mit E_A = 80 kJ/mol, damit der Übergangszustand über den Produkten liegt (E_A > Δ_rH); für die ganze Gleichung wäre kein sinnvolles einstufiges Energiediagramm möglich, weil das Wasser in Stufen abgegeben wird.

## Verwendete Kern-Bausteine und Tabellenwerte

- Kinetik: `arrhenius`, `arrheniusFactor`, `activationEnergy`, `fractionAbove`
- Energie: `reactionEnergetics` (Δ_rH aus der Tabelle), `profileEnergy` und `validProfile`; das Diagramm selbst zeichnet `scene-energy.ts` (Kugel, Energielinie, Pfeil der Rückreaktion), weil `drawEnergyDiagram` diese Zusätze nicht hat
- Zeichnen: `drawTestTube`, `drawSphere`, `drawArrowHead`, `atomColor`, `mixColor`, `readAtomColors`
- Rechnen: `parseEquation`/`checkBalance`, `molarMass`, `GAS_CONSTANT`
- Wiederverwendet aus Nr. 22 (eigener Ordner, kopiert): Hilfen (`common.ts`), Übungsansicht (`scene-quiz.ts`).
- FeS fehlt in der Kern-Tabelle; Δ_fH(FeS) = −100 kJ/mol steht als gerundeter Literaturwert im eigenen Modell.
- Keine Kern-Erweiterung geplant.

## Modellgrenzen, die genannt werden

- Zünden: Das Gemisch hat eine einzige Temperatur (keine wandernde Glut im Rechenmodell; die wandernde Glut ist nur gezeichnet). Wärmekapazität, Heizleistung, Wärmeabgabe und der Vorfaktor A sind Modellwerte.
- Stoß: Moleküle als starre Kugelgruppen; die Ausrichtung ist auf drei Fälle vereinfacht. Wirksam wird ein Stoß, wenn die Stoßenergie längs der Verbindungslinie mindestens E_A ist.
- Energieverteilung: ideales Gas (Maxwell-Boltzmann im Dreidimensionalen); in Lösung gilt sie nur näherungsweise.
- Aktivierungsenergien und Messreihen sind gerundete Literaturwerte (NO₂ + CO, O₃ + NO, H₂ + I₂, N₂O₅, HI); die Modellreaktion ist erfunden.

## Bilder

| Schlüssel | Datei | Größe | deckend/transparent | Herkunft | was gezeichnet darüberliegt |
|---|---|---|---|---|---|
| `burner` | `src/assets/sims/aktivierungsenergie/brenner.webp` | 256 × 512 | transparent | gleiches Bild wie `stoffeigenschaften/brenner.webp`; hierher kopiert (vorhanden) | Flamme, Reagenzglas mit Klemme |
| Titelbild | `src/assets/sims/aktivierungsenergie/titelbild.webp` | 1200 × 630 | deckend | neu | – |

Ohne Fotos zeichnet die Simulation alle Geräte selbst (Ersatzgrafik). Gezeichnet bleiben immer: Reagenzglas und Inhalt, Glut, Flamme, Funken, Teilchen, Diagramme.
