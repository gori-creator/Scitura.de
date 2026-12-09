# pH-Wert (ph-wert) – Standard

Klassenstufen: 10–13 · Länder: pH-Wert, Autoprotolyse und pH-Berechnung in 15 Ländern in der Oberstufe, verbindlich (`CHEMIE-UEBERSICHT.md`, Thema `ph-berechnung`); einfacher pH-Begriff schon in der Sek. I · Niveau: gA (pH-Skala, starke Säuren und Basen, pH + pOH = 14, Verdünnen), eA (schwache Säuren und Basen, Salzlösungen, Protolysegrad, K_W(T))

## Lernziele
1. pH = −lg c(H₃O⁺) anwenden und erklären, dass eine pH-Stufe einen Faktor 10 bedeutet.
2. pH-Werte starker Säuren und Basen berechnen; pH + pOH = 14 bei 25 °C nutzen.
3. pH-Werte schwacher Säuren und Basen mit ½(pK − lg c₀) berechnen und den Protolysegrad deuten (eA).
4. Erklären, warum Salzlösungen sauer oder basisch sein können (eA).
5. Begründen, warum Verdünnen den pH-Wert einer Säure an 7 annähert, aber nie darüber hinaus.
6. Die Autoprotolyse und K_W beschreiben; „neutral“ als c(H₃O⁺) = c(OH⁻) definieren, auch bei pH ≠ 7.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„pH 7 heißt immer neutral.“** → Wasser und Temperatur: heißes Wasser hat pH 6,5 und ist neutral.
2. **„Verdünnen macht eine Säure irgendwann basisch.“** → Verdünnungsreihe: Kurve läuft auf 7, gestrichelte Schulformel überschreitet 7.
3. **„Gleiche Konzentration, gleicher pH.“** → Salzsäure und Essigsäure 0,1 mol/L: pH 1 und 2,88; Teilchenbild zeigt 100 % gegen 1,3 %.
4. **„Salzlösungen sind neutral.“** → Ammoniumchlorid pH 5,13, Natriumacetat pH 8,87.
5. **„In einer Säure gibt es keine OH⁻-Ionen.“** → Karte zeigt immer c(OH⁻), z. B. 10⁻¹³ mol/L bei pH 1.
6. **„pH 2 ist doppelt so sauer wie pH 4.“** → Skala und Aufgaben: Faktor 100.

## Ebenen
- **Stoff:** Becherglas mit Universalindikator, pH-Meter mit Elektrode, Reagenzglasreihe der Verdünnung.
- **Teilchen:** 12 Teilchen des gelösten Stoffs, protolysierter Anteil nach α (HCl: Cl⁻ und H₃O⁺; Essigsäure: fast nur CH₃COOH).
- **Symbol:** pH-Skala mit Zeiger und Alltagsstoffen, c(H₃O⁺), c(OH⁻), pH, pOH, Schulformel; pH über Verdünnungsschritten; pH reinen Wassers über ϑ.

Gekoppelt: Regler ↔ Farbe im Becherglas ↔ pH-Meter ↔ Zeiger auf der Skala ↔ Teilchenbild; Schritte ↔ Reagenzglas ↔ Punkt im Diagramm; Temperatur ↔ Punkt ↔ K_W.

## Ansichten (mode)
1. **Lösung messen** (`loesung`) – sechs Stoffe, lg c₀ von −7 bis 0.
2. **Verdünnungsreihe** (`verduennen`) – bis 8 Schritte 1 : 10, genaue Kurve und Schulformel.
3. **Wasser und Temperatur** (`wasser`) – 0–100 °C.
4. **Üben** (`ueben`) – zwölf Aufgabenarten auf zwei Niveaus.

## Beispiele (presets)
Salzsäure 0,1 mol/L (Start), Essigsäure, Ammoniak, Ammoniumchlorid, Natronlauge 0,01 mol/L, Salzsäure verdünnen, Essigsäure verdünnen, heißes Wasser, Üben.

## Aufgaben
- **Grundniveau:** pH starker Säure; c(H₃O⁺) aus pH; Verdünnen 1 : 10/1 : 100; pH von Natronlauge; Faktor zwischen zwei pH-Werten; Aussage über pH 7 (Auswahl).
- **Erhöhtes Niveau:** pH Essigsäure (Näherung); pH Ammoniak; pH bei c = 2 · 10⁻³ usw.; pH reinen Wassers aus K_W; Protolysegrad; sehr verdünnte Salzsäure (Auswahl).

## Prüfwerte
| Größe | Wert | Rechnung |
|---|---|---|
| HCl 0,1 / 0,01 mol/L | pH 1,00 / 2,00 | −lg c₀ |
| HCl 10⁻⁸ mol/L | pH 6,98 | Ladungsbilanz mit K_W |
| Essigsäure 0,1 mol/L | pH 2,88, α = 1,3 % | pK_S 4,75 (IQB) |
| NH₄Cl 0,1 mol/L | pH 5,13 | pK_S 9,25 |
| CH₃COONa 0,1 mol/L | pH 8,87 | |
| NH₃ 0,1 / 0,01 mol/L | pH 11,12 / 10,61 | pK_B 4,75 |
| NaOH 0,01 mol/L | pH 12,0 | |
| reines Wasser 0 / 25 / 60 / 100 °C | pH 7,47 / 7,00 / 6,51 / 6,13 | pK_W-Tabelle (CRC) |

## Grenzen
Konzentrationen statt Aktivitäten; Lösungen bei 25 °C; Indikatorfarben und Alltagswerte als Richtwerte; Teilchenbild zeigt Anteile. Codeumfang unter der Standardmarke (siehe PR).
