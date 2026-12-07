# Stoffmenge und molare Masse (stoffmenge) – Standard

Klassenstufen: 8–10 · Thema `stoffmengen` · Niveau: Sek. I (Grund- und erhöhtes Niveau)

Abgrenzung: Konzentration (`konzentration`) und molares Volumen von Gasen (`molares-volumen`) sind eigene Simulationen. Hier geht es um m, M, n, N und N_A sowie die molare Masse aus der Summenformel.

## Lernziele
1. Erklären, warum man Teilchen wiegt statt zählt.
2. Die molare Masse aus dem Periodensystem bzw. aus der Summenformel bestimmen.
3. Mit n = m / M und N = n · N_A in beide Richtungen rechnen, mit Einheiten.
4. Erkennen: 1 mol verschiedener Stoffe hat gleich viele Teilchen, aber verschiedene Masse und verschiedenes Volumen.
5. Massenanteile eines Elements in einer Verbindung angeben (erhöhtes Niveau).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„1 mol ist eine Masse.“** → „1 mol im Vergleich“: gleiche Teilchenzahl, Massen von 12 g bis 342 g.
2. **„Gleiche Masse = gleich viele Teilchen.“** → Gold und Aluminium mit je 5 g vergleichen (Aufgabe „gleiche Masse“).
3. **„Bei 1 mol sind alle Portionen gleich groß.“** → maßstabsgetreue Würfel (Volumen V = M / ρ).
4. **„Kochsalz besteht aus NaCl-Molekülen.“** → Lupe zeigt ein Ionengitter, Text spricht von Formeleinheiten.
5. **„Die molare Masse von H₂O ist 1 + 16.“** → Formelansicht zählt jedes Atom einzeln (Tabelle und Kugelreihe).

## Ebenen
- **Stoff:** Waage mit Stoffprobe (Körnerhaufen bzw. Becherglas), Würfel aus je 1 mol.
- **Teilchen:** Lupe mit Atomgitter (Metalle, Kohlenstoff, Schwefel), Ionengitter (Kochsalz), Molekülen (Wasser, Ethanol, Zucker); Atome eines Teilchens als Kugelreihe.
- **Symbol:** Rechenkarte m → M → n → N, Tabelle der Atommassen, Balken der Massenanteile.

## Ansichten (mode)
1. **Wiegen statt Zählen** (`zaehlen`) – Stoff (`stoff`, 10 Stück), Masse (`m`, 0,1–500 g); Knopf „Genau 1 mol abwiegen“.
2. **1 mol im Vergleich** (`einmol`) – 10 Würfel, gewählter Stoff hervorgehoben, Maßstab 1 cm.
3. **Molare Masse aus der Formel** (`formel`) – Formel (`f`, Freitext), Fehlermeldung bei unlesbaren Formeln.
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/stoffmenge.test.ts)
| Größe | Wert |
|---|---|
| M(H₂O), M(Fe), M(NaCl), M(Zucker) | 18,02 · 55,85 · 58,44 · 342,3 g/mol |
| 18,02 g Wasser | 1 mol, 6,022 · 10²³ Moleküle, 18 cm³ |
| Masse eines Eisenatoms | 9,27 · 10⁻²³ g |
| 1 mol jedes Stoffes | Volumen zwischen 1 und 400 cm³ |
| 1 mol zählen (1 pro Sekunde) | ≈ 1,9 · 10¹⁶ Jahre |
| Formel-Zerlegung | H₂SO₄: H 2, S 1, O 4, M ≈ 98,1 g/mol; CuSO₄·5H₂O ≈ 249,7 g/mol; Ca(OH)₂: 1, 2, 2; Fehler bei „Xy2“ und „Ca(OH2“ |
| Aufgaben | jede Art lösbar mit der eigenen Lösung |

## Quellen und Konventionen
- Atommassen aus dem Chemie-Kern (IUPAC, gerundet); N_A = 6,022 · 10²³ /mol.
- Dichten bei 20 °C, gerundete Lehrbuchwerte (Graphit 2,26; Kochsalz 2,16; Zucker 1,59 g/cm³ als kompakte Kristalle).
- Aufgaben rechnen mit Atommassen auf eine Nachkommastelle; Toleranz 1 %.

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `balance` | `digitalwaage.webp` | 512 × 256 | transparent | Anzeige (gleiches Bild wie `stoffeigenschaften`) |

## Offene Punkte für die Leitung
- keine
