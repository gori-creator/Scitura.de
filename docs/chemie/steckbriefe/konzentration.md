# Konzentration (konzentration) – Standard

Klassenstufen: 8–10 · Thema `stoffmengen` · Niveau: Sek. I (Grund- und erhöhtes Niveau)

Abgrenzung: Stoffmenge und molare Masse (`stoffmenge`) sind Voraussetzung; Konzentrationsbestimmung durch Titration ist eine eigene Simulation (`titration`).

## Lernziele
1. Massenkonzentration β = m / V und Stoffmengenkonzentration c = n / V berechnen und unterscheiden.
2. Beschreiben, wie man eine Lösung im Messkolben ansetzt (V = Volumen der Lösung).
3. Verdünnen mit c₁ · V₁ = c₂ · V₂ berechnen und begründen, warum n gleich bleibt.
4. Massenanteil w in Prozent berechnen.
5. Konzentrationen aus dem Alltag einordnen und zwischen g/L und mol/L umrechnen (erhöhtes Niveau).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„V ist das Volumen des zugegebenen Wassers.“** → Messkolben „bis zur Marke auffüllen“; Rechenkarte nennt das Volumen der Lösung.
2. **„Beim Verdünnen geht Stoff verloren.“** → Verdünnen: n wird zuerst berechnet und bleibt gleich; Lupen zeigen dieselben Teilchen auf mehr Raum.
3. **„Man kann beliebig viel lösen.“** → „Zu viel Salz“: Bodensatz und Hinweis auf die Löslichkeit.
4. **„Farblose Lösung = kein Stoff drin.“** → Kochsalz und Zucker farblos, aber Teilchen in der Lupe.
5. **„Gleiche g/L = gleiche mol/L.“** → Alltag: Cola hat mehr g/L als Meerwasser, aber weniger mol/L.

## Ebenen
- **Stoff:** Waage mit Körnern, Messkolben, Becherglas, Pipette; Lösungsfarbe nach c (Kupfersulfat, Kaliumpermanganat).
- **Teilchen:** Lupe mit Wasser (Punkte) und gelösten Ionen bzw. Molekülen; Anzahl proportional zu c (bis zur Obergrenze).
- **Symbol:** Rechenkarten (m → V → β → n → c; n → V₂ → c₂), Balkendiagramm mit logarithmischer Skala.

## Ansichten (mode)
1. **Lösung ansetzen** (`ansetzen`) – Stoff (`stoff`, 5), Masse (`m`, 0,1–200 g), Volumen (`V`, 50–1000 mL).
2. **Verdünnen** (`verduennen`) – Stoff, `c1` (0,01–2 mol/L), `v1` (1–100 mL), `v2` (10–1000 mL).
3. **Konzentrationen im Alltag** (`alltag`) – 6 Beispiele von Blutzucker bis Totes Meer.
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/konzentration.test.ts)
| Größe | Wert |
|---|---|
| 5,844 g NaCl in 100 mL | β = 58,44 g/L, n = 0,1 mol, c = 1 mol/L |
| M(CuSO₄ · 5 H₂O) | 249,7 g/mol |
| Löslichkeit | 40 g NaCl in 100 mL zu viel, 20 g nicht |
| 10 mL (1 mol/L) auf 100 mL | c₂ = 0,1 mol/L, Faktor 10, 90 mL Wasser |
| Infusion 9 g/L | 0,154 mol/L |
| Blutzucker 0,9 g/L | ≈ 5 mmol/L |

## Quellen und Konventionen
- Molare Massen aus dem Chemie-Kern; in Aufgaben auf eine Nachkommastelle gerundet, Toleranz 1–1,5 %.
- Löslichkeiten bei 20 °C als obere Grenze für β (gerundet): NaCl 310, Zucker 1300, CuSO₄ · 5 H₂O 300, KMnO₄ 60, NaOH 1000 g/L.
- Alltagswerte gerundet: Blut 0,9; Infusion 9; Meerwasser 35; Essig 50; Cola 106; Totes Meer 340 g/L.

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `balance` | `digitalwaage.webp` | 512 × 256 | transparent | Anzeige (gleiches Bild wie `stoffeigenschaften`) |

## Offene Punkte für die Leitung
- keine
