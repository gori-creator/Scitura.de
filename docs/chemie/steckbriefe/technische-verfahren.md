# Technische Verfahren (technische-verfahren) – Standard (schlank, Stufe N)

Klassenstufen: 7–9 (Sek. I; Themenfeld „Vom Reagenzglas zum Reaktor“) · Länder: schließt die Lücke RP TF8.1 (`docs/CHEMIE-PLAN.md`, Welle 6, Nr. 99; Lernbereich „Technische Verfahren: Ausbeute, Energiebilanz, Gegenstromprinzip“) · Niveau: Sek I
Ideenquelle: Ansicht „technisches Verfahren“ in `haber-bosch` (Oberstufe, mit Gleichgewicht). Hier bewusst einfacher: **ohne Gleichgewicht**, nur Massenverhältnisse, Prozentwerte und ein lineares Wärmemodell.

Abgrenzung:
- Gleichgewicht, Druck- und Temperaturlage, Katalysator im Kreislauf: `haber-bosch`, `le-chatelier`. Hier nicht.
- Katalysator und Aktivierungsenergie (RP TF8.2): `katalyse`, `aktivierungsenergie`.
- Hochofen im Detail (Zonen, Reaktionen): `metallgewinnung`. Hier nur als Beispiel für Gegenstrom und Ausbeute.
- Kalkbrennen als Kreislauf: `kalk`. Hier nur die Rechnung zur Ausbeute und der Ofen als Energiebilanz.

## Lernziele

1. Aus einer Reaktionsgleichung die **theoretisch mögliche** Masse eines Produkts aus den molaren Massen berechnen und mit der **tatsächlich erhaltenen** Masse zur **Ausbeute in Prozent** vergleichen.
2. Drei typische Gründe für Verluste unterscheiden: Einsatzstoff reagiert nicht vollständig, Nebenreaktionen, Verlust beim Abtrennen und Reinigen.
3. An einem Ofen **zugeführte Energie, Nutzenergie und Abwärme** unterscheiden (Energieerhaltung: nichts geht verloren, es wird nur nicht genutzt) und erklären, warum Dämmung und Wärmerückgewinnung Brennstoff sparen.
4. Das **Gegenstromprinzip** am Wärmetauscher erklären: Im Gegenstrom bleibt über die ganze Länge ein Temperaturunterschied, deshalb wird mehr Wärme übertragen als im Gleichstrom.
5. Beispiele aus der Technik zuordnen (Kalkschachtofen, Hochofen, Heizungs-Wärmetauscher) und kontinuierliche gegen Batch-Verfahren knapp vergleichen (Lernmaterial).

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Die Ausbeute ist 100 %, wenn man alles einsetzt.“** Die Ansicht „Ausbeute“ zeigt Teilchenreihe und Balken: Auch bei sauberem Einsatzstoff bleibt Rest (nicht umgesetzt), geht in Nebenprodukte oder beim Abtrennen verloren. Stellt man alle drei Verlustregler auf 0 %, ist die Ausbeute 100 %.
2. **„Wärme, die nicht genutzt wird, ist weg (verbraucht).“** Die Sankey-Darstellung zeigt: Zugeführte Energie = Nutzenergie + Wandverlust + Abgaswärme (Summe stimmt immer). Die Abwärme ist Energie, die nutzbar bleibt, wenn man sie zurückholt.
3. **„Gleichstrom und Gegenstrom übertragen gleich viel Wärme.“** Das Diagramm zeigt: Im Gleichstrom nähern sich beide Temperaturen einander an und enden bei höchstens der Mischtemperatur; im Gegenstrom erreicht das kalte Gut fast die Eintrittstemperatur des heißen. Umschalten ändert die Zahlen sofort.
4. **„Je länger der Wärmetauscher, desto besser, ohne Grenze.“** Die Kurve zeigt abnehmenden Gewinn (Länge verdoppeln bringt immer weniger); im Gleichstrom bleibt eine Grenze bei 50 % (bei gleichen Wärmekapazitätsströmen).

## Ebenen

- **Stoff:** Waage mit Einsatzstoff und Produkt, Ofen mit Abgas, zwei farbige Rohre (blau kalt, rot heiß).
- **Teilchen (vereinfacht):** 20 Portionen des Einsatzstoffs als Punktreihe; jeder Punkt wird Produkt, bleibt unverändert, wird Nebenprodukt oder geht verloren.
- **Symbol:** Reaktionsgleichung mit molaren Massen, Rechenweg n → m(theor.) → Ausbeute, Sankey-Pfeile mit Prozent, Temperaturdiagramm T(x).

## Ansichten (mode)

1. **Ausbeute** (`ausbeute`): Beispielreaktion wählen (Kalkbrennen, Eisen aus Eisen(III)-oxid, Kupfer aus Kupferoxid), eingesetzte Masse einstellen, drei Verlustregler (Umsatz, Nebenreaktion, Verlust beim Abtrennen); Gleichung, Rechenweg, Balken eingesetzt / theoretisch / erhalten, Teilchenreihe, Ausbeute in Prozent und Gründe für Verluste.
2. **Energiebilanz** (`energie`): Kalkofen mit zugeführter Energie, Nutzenergie (Reaktionswärme), Wandverlust und Abgaswärme als Sankey-Pfeil; Regler Dämmung und Wärmerückgewinnung; Anzeige Wirkungsgrad und Brennstoff je Tonne Branntkalk.
3. **Gegenstrom** (`gegenstrom`): Wärmetauscher mit zwei Rohren; Umschalter Gleichstrom/Gegenstrom, Länge (Austauschfläche), Verhältnis der Wärmekapazitätsströme, Eintrittstemperaturen; Temperaturverlauf beider Ströme als Diagramm; Beispiele aus der Technik (Wärmetauscher, Kalkofen, Hochofen) als Beschriftung. Abspielen: Strömung bewegt sich.
4. **Üben** (`ueben`): Aufgaben zu allen drei Ansichten, zwei Niveaus.

## Interaktion

Regler und Auswahlfelder (kein Ziehen im Bild nötig); Abspielen bewegt in „Gegenstrom“ die Strömungspunkte (bei reduzierter Bewegung stehen sie still).

## Beispiele (presets)

Kalkbrennen mit 85 % Ausbeute; Eisen aus Erz mit Verlusten; Kupfer fast vollständig; Ofen schlecht gedämmt; Ofen mit Wärmerückgewinnung; Gleichstrom-Wärmetauscher; Gegenstrom-Wärmetauscher; Gegenstrom lang (Kalkofen); Üben.

## Aufgaben

- **Grundniveau:** Ausbeute aus erhaltener und theoretischer Masse berechnen; Verlustgrund zuordnen; Energiesumme prüfen (zugeführt = Nutzen + Abwärme); Gleich- oder Gegenstrom erreicht die höhere Endtemperatur des kalten Guts; Beispiel zuordnen.
- **Erhöhtes Niveau:** theoretische Masse aus der Gleichung berechnen (Stoffmengenverhältnis); erhaltene Masse aus Ausbeute; Wirkungsgrad mit Rückgewinnung; Brennstoffeinsparung in Prozent.

## Prüfwerte (von Hand gerechnet)

- CaCO₃ → CaO + CO₂: M(CaCO₃) = 100,09 g/mol, M(CaO) = 56,08 g/mol. Aus 1000 kg CaCO₃ theoretisch 560,3 kg CaO (n = 9,991 kmol). Quelle der molaren Massen: Elementtabelle im Kern (IUPAC-Atommassen).
- Fe₂O₃ + 3 CO → 2 Fe + 3 CO₂: M(Fe₂O₃) = 159,69 g/mol, M(Fe) = 55,845 g/mol. Aus 1000 kg Fe₂O₃ theoretisch 699,4 kg Fe (Massenanteil Fe in Fe₂O₃ = 69,9 %).
- 2 CuO + C → 2 Cu + CO₂: M(CuO) = 79,545 g/mol, M(Cu) = 63,546 g/mol. Aus 1000 kg CuO theoretisch 798,9 kg Cu.
- Ausbeute = Umsatz · (1 − Nebenreaktionsanteil) · (1 − Verlustanteil); 90 % · 95 % · 98 % = 83,8 %.
- Reaktionsenthalpie Kalkbrennen: Δ_rH° = −634,9 − 393,5 + 1207,6 = +179,2 kJ/mol (CRC-Tabelle im Kern), je kg CaO 179,2 / 56,077 = 3,20 MJ/kg.
- Ofenmodell: E_zu = (E_nutz + E_Abgas · (1 − r)) / (1 − w) mit w = Wandverlustanteil, r = Rückgewinnung. Beispiel w = 0,15, r = 0: (3,20 + 2,4)/0,85 = 6,58 MJ/kg (Wirkungsgrad 48,5 %); mit r = 0,7: (3,20 + 0,72)/0,85 = 4,61 MJ/kg (69,4 %).
- Wärmetauscher (Gleichstrom, gleiche Wärmekapazitätsströme, k = NTU): Tc,aus = Tc,ein + (Th,ein − Tc,ein)(1 − e^(−2k))/2; für k → ∞ die Mischtemperatur. Gegenstrom: ε = k/(1 + k), k = 4 → 80 %, k = 9 → 90 %.
- Brennstoff: Steinkohle Heizwert etwa 29 MJ/kg (Richtwert) → 6,58 MJ/kg CaO entsprechen etwa 227 kg Kohle je Tonne Branntkalk.

## Verwendete Kern-Bausteine und Tabellenwerte

`molarMass`, `parseEquation`, `checkBalance`, `reactionEnergetics`, `THERMO` (Δ_fH° nach CRC Handbook, wie im Kern) aus `sim-core/chem`. Keine neuen Kern-Bausteine. Modellwerte des Ofens (Abgaswärme 2,4 MJ/kg Branntkalk, Dämmung 5–30 % Wandverlust) sind **Richtwerte in der Größenordnung moderner Schachtöfen (etwa 3,5–4,5 MJ/kg Branntkalk bei guter Rückgewinnung, Drehrohröfen deutlich mehr)**, keine Messwerte; im Lernmaterial als Modell bezeichnet.

## Modellgrenzen, die genannt werden

- Ausbeute: Drei unabhängige Verlustarten als einfache Faktoren; in der Technik überlagern sich die Ursachen und hängen von Temperatur, Zeit und Gleichgewicht ab (dafür `haber-bosch`).
- Energie: ein einziger Ofen mit festen Richtwerten; keine Wärmeleitungsrechnung; Energie in MJ je kg Branntkalk.
- Wärmetauscher: Modell mit konstanten Wärmekapazitäten und gleichmäßigem Wärmeübergang (Temperaturunterschied bestimmt den Wärmestrom), keine Rohrgeometrie, keine Strömungsrechnung.
- Kontinuierlich gegen Batch nur als Tabelle im Lernmaterial.

## Bilder (Abschnitt 4.1)

Alles Veränderliche ist gezeichnet (Anzeigen, Diagramme, Rohre, Sankey). Eingebaut sind (Runde 20 Nr. 84–86, `images` `kalkofen`, `tauscher`, `hochofen`) drei Fotos in der Textkarte der Ansichten „Energiebilanz“ und „Gegenstrom“ sowie das Titelbild; ohne Foto fehlt nur der Bildstreifen:

| Schlüssel | Datei | Größe | Hintergrund | Stelle | Prompt (englisch) |
|---|---|---|---|---|---|
| (Titelbild) | `src/assets/vorschau/technische-verfahren.webp` (eingebaut, Runde 17 Nr. 50) | 1280 × 720 | deckend | Karte | siehe unten |
| `hochofen` | `src/assets/sims/technische-verfahren/hochofen.webp` | 384 × 512 | transparent | Ansicht „Gegenstrom“ (Beispiel Hochofen) | A tall steel blast furnace with a conical top, a ring of large slanted gas pipes and a row of tapping platforms around the lower part, no flames, no smoke, seen from the side, portrait format 3 : 4 |
| `kalkofen` | `src/assets/sims/technische-verfahren/kalkschachtofen.webp` | 512 × 512 | transparent | Ansichten „Energiebilanz“ und „Gegenstrom“ (Kalkofen) | A vertical lime shaft kiln, a tall cylindrical brick and steel tower with a charging hopper on top and a discharge cone at the bottom, side view, no text, no people, soft studio light, isolated on a transparent background |
| `tauscher` | `src/assets/sims/technische-verfahren/rohrbuendel-waermetauscher.webp` | 640 × 320 | transparent | Ansicht „Gegenstrom“ | An industrial shell and tube heat exchanger lying horizontally, steel shell with flanges and four pipe connections, side view, no text, no people, soft studio light, isolated on a transparent background |

Titelbild-Motiv (`<MOTIV>` für `docs/VORSCHAUBILDER.md`): a shell and tube heat exchanger in a chemical plant next to a brick lime shaft kiln, a thick red and a thick blue pipe entering from opposite ends, calm daylight.
