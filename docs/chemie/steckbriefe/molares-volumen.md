# Molares Volumen (molares-volumen) – Standard

Klassenstufen: 8–10 · Thema `stoffmengen` · Niveau: Sek. I, V_m = R · T / p als erhöhtes Niveau

Abgrenzung: Stoffmenge und molare Masse (`stoffmenge`) sind Voraussetzung. Gasgesetze mit Druck–Volumen–Diagrammen gehören zur Physik.

## Lernziele
1. Den Satz von Avogadro nennen und mit dem großen Teilchenabstand in Gasen begründen.
2. Mit V_m (22,4 L/mol bei 0 °C, 24 L/mol bei 20 °C) zwischen V, n und m umrechnen.
3. Die Dichte eines Gases aus M und V_m berechnen und vorhersagen, ob ein Ballon steigt oder sinkt.
4. Volumenverhältnisse bei Gasreaktionen aus der Reaktionsgleichung ablesen (erhöhtes Niveau).
5. V_m = R · T / p anwenden (erhöhtes Niveau).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Größere Teilchen brauchen mehr Platz, also enthält ein Liter CO₂ weniger Teilchen.“** → Avogadro-Ansicht: gleich viele Teilchen, Aufgabe „sameV“.
2. **„Gleiches Volumen = gleiche Masse.“** → Ballons: gleich groß, Massen von 2 g bis 71 g.
3. **„Gase wiegen nichts.“** → Gas wiegen: 100 mL CO₂ = 183 mg.
4. **„Alle Ballons steigen.“** → Ballons mit O₂, CO₂, Cl₂ sinken.
5. **„22,4 L/mol gilt immer.“** → Regler Temperatur und Druck ändern V_m.

## Ebenen
- **Stoff:** Ballons, Kolbenprober, Gaswägekugel auf der Waage.
- **Teilchen:** Kugelmodelle der Gasteilchen im Kolbenprober, in der Kugel und in den Avogadro-Kästen (Geschwindigkeit ∝ √(T/M)).
- **Symbol:** Rechenkarte V_m → n → N → m → ρ; Beschriftungen M und ρ.

## Ansichten (mode)
1. **1 mol Gas im Ballon** (`ballons`) – 8 Gase, Temperatur `t`, Druck `p`; Ballongröße ∝ V_m^(1/3).
2. **Gas wiegen** (`wiegen`) – Gas `gas`, Volumen `V` (10–100 mL), `t`, `p`.
3. **Satz von Avogadro** (`avogadro`, animiert) – `gas`, `gas2`, `t`; je 16 Teilchen.
4. **Üben** (`ueben`) – 12 Aufgabenarten.

## Prüfwerte (tests/molares-volumen.test.ts)
| Größe | Wert |
|---|---|
| V_m (0 °C, 1013,25 hPa) | 22,41 L/mol |
| V_m (20 °C) | 24,05 L/mol |
| Dichte bei 0 °C | CO₂ 1,96; Luft 1,29; H₂ 0,09 g/L |
| Ballons | steigen: H₂, He, CH₄; etwa gleich: N₂, Luft; sinken: O₂, CO₂, Cl₂ |
| 1 L H₂ und 1 L CO₂ | gleiche Stoffmenge, Massen 2,016 : 44,01 |

## Quellen und Konventionen
- Konstanten aus dem Chemie-Kern (R, N_A); ideales Gas.
- Luft: mittlere molare Masse 28,96 g/mol (78 % N₂, 21 % O₂, 1 % Ar).
- „Etwa gleich schwer wie Luft“: M zwischen 0,9 und 1,08 · M(Luft).
- Aufgaben mit V_m = 24 L/mol (20 °C) bzw. R = 8,314 J/(mol·K).

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `balance` | `digitalwaage.webp` | 512 × 256 | transparent | Anzeige (gleiches Bild wie `stoffeigenschaften`) |

## Offene Punkte für die Leitung
- keine
