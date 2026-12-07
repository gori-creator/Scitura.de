# Puffer und Henderson-Hasselbalch (puffer) – Standard

Klassenstufen: 11–13 · Länder: Puffersysteme und Henderson-Hasselbalch in 15 Ländern (`docs/lehrplaene/CHEMIE-UEBERSICHT.md`, Thema `puffer`; meist Leistungskurs/eA, in 3 Ländern verbindlich für alle); Pflichtversuche in BE, BB, SN, ST, TH · Niveau: gA (Wirkungsweise mit Reaktionsgleichungen, pH = pK_S bei 1 : 1), eA (Henderson-Hasselbalch mit Zugabe, Pufferkapazität, Blutpuffer)

## Lernziele
1. Die Wirkung eines Puffers mit den Reaktionsgleichungen für Säure- und Basenzugabe erklären.
2. Den pH-Wert eines Puffers mit Henderson-Hasselbalch berechnen, auch nach Zugabe starker Säure oder Base (eA).
3. Für einen Ziel-pH ein geeignetes Säure-Base-Paar wählen und das Verhältnis berechnen.
4. Pufferbereich (pK_S ± 1) und Pufferkapazität unterscheiden; begründen, warum Verdünnen den pH nicht, die Kapazität aber schon ändert (eA).
5. Den Blutpuffer mit pK_S’ = 6,1 beschreiben und die Rolle der Lunge erklären (eA).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Ein Puffer hält den pH immer konstant.“** → Pufferkurve: erschöpfter Puffer, steiler Sprung bei 10 mmol.
2. **„Ein Puffer ist eine neutrale Lösung.“** → Acetatpuffer pH 4,76, Ammoniakpuffer pH 9,25.
3. **„Verdünnen ändert den pH eines Puffers.“** → Preset „Verdünnter Puffer“: gleicher pH, kleinere Kapazität.
4. **„Die zugegebenen H₃O⁺-Ionen bleiben in der Lösung.“** → Teilchenbild: aus A⁻ wird HA; freie H₃O⁺ erst bei Erschöpfung.
5. **„Mehr Säure im Puffer = besser gegen Säure.“** → Säure wird von der Base abgefangen; Grenze = n(A⁻).
6. **„Das Blut ist ein idealer 1 : 1-Puffer.“** → Blutpuffer 20 : 1, im geschlossenen Glas schwach.

## Ebenen
- **Stoff:** zwei Bechergläser (Wasser, Puffer) mit Universalindikator, pH-Meter, Tropfpipette.
- **Teilchen:** 20 Pufferteilchen HA/A⁻ im aktuellen Verhältnis, freie H₃O⁺/OH⁻ nach Erschöpfung.
- **Symbol:** Reaktionsgleichungen, Henderson-Hasselbalch eingesetzt, Pufferkurve pH(n), Anteile über pH, β.

Gekoppelt: Zugabe ↔ Farbe ↔ pH-Meter ↔ ΔpH ↔ Teilchenbild ↔ Karte; Konzentrationen ↔ Kurve ↔ Grenzlinien ↔ β; Verhältnis ↔ Arbeitspunkt auf den Anteilskurven.

## Ansichten (mode)
1. **Versuch** (`versuch`) – Puffersystem (`buf`), c(HA) (`ca`), c(A⁻) (`cb`), Salzsäure/Natronlauge (`add`), Zugabe 0–20 mmol (`n`).
2. **Pufferkurve** (`kurve`) – pH über der Zugabe von HCl (links) und NaOH (rechts), Wasser zum Vergleich, Pufferbereich, Erschöpfungsgrenzen.
3. **Henderson-Hasselbalch** (`verhaeltnis`) – Anteile HA/A⁻ über pH, Arbeitspunkt.
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/puffer.test.ts)
| Größe | Wert |
|---|---|
| Acetatpuffer 0,1/0,1 mol/L | pH 4,76 |
| + 2 mmol HCl (100 mL) | pH 4,58 (HH 4,584); Wasser 1,71 |
| + 5 mmol HCl / NaOH | 4,28 / 5,24; Wasser 1,32 / 12,67 |
| Ammoniakpuffer 0,1/0,1 + 3 mmol NaOH | pH 9,52; Wasser 12,46 |
| Phosphatpuffer 0,05/0,1 | pH 7,50 |
| Blut 1,2/24 mmol/L, pK_S’ 6,1, 37 °C | HH 7,40, exakt 7,39 |
| β Acetat 0,1/0,1 bzw. 0,01/0,01 | ≈ 115 bzw. 12 mmol/(L · pH) |
| Grenzen Acetat 0,1/0,1 in 100 mL | 10 mmol HCl, 10 mmol NaOH |

## Quellen und Konventionen
- pK_S-Werte aus dem Chemie-Kern (`sim-core/chem`, Säuretabelle). Blut: scheinbarer Wert pK_S’ = 6,1 (37 °C, gelöstes CO₂ als „Säure“, Standardwert der Physiologie), K_W bei 37 °C.
- Exakte Rechnung über die Ladungsbilanz mit allen Protolysestufen; Gegenionen so, dass die Ausgangslösung neutral angesetzt ist (Na⁺ bei Acetat und Phosphat, Cl⁻ bei NH₄Cl).
- Zugetropfte Lösungen immer 1 mol/L, Ausgangsvolumen 100 mL.
- Pufferbereich pK_S ± 1 als Faustregel.

## Offene Punkte für die Leitung
- keine
