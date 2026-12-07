# Lösen und Diffusion (loesen-diffusion) – Standard

Klassenstufen: 7–8 · Thema `teilchenmodell`, `wasser` · Niveau: Sek. I (Teilchenmodell ohne Atombau, ohne Ionen)

Abgrenzung zur Physik-Simulation `teilchenmodell` (Diffusion von Tinte in kaltem und warmem Wasser): Hier stehen das **Lösen** eines Feststoffs, der Vergleich **Vakuum – Luft – Wasser** (klassischer Bromversuch) und die **Löslichkeit** mit Sättigung, Bodensatz und Massenerhaltung im Mittelpunkt.

## Lernziele
1. Das Lösen eines Feststoffs im Teilchenmodell beschreiben.
2. Erklären, warum Temperatur, Zerkleinern und Rühren das Lösen beschleunigen.
3. Diffusion als Folge der ungeordneten Teilchenbewegung erklären und Vakuum, Gas und Flüssigkeit vergleichen.
4. Löslichkeit, gesättigte Lösung und Bodensatz an Löslichkeitskurven ablesen und berechnen.
5. Massenerhaltung beim Lösen und den Massenanteil anwenden.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Der Zucker verschwindet.“** → Teilchenbild: Zuckerteilchen zwischen den Wasserteilchen; Waage in „Löslichkeit“: Masse bleibt gleich.
2. **„Der Zucker schmilzt im Tee.“** → Karte und Aufgabe: Lösen braucht ein Lösemittel, Zucker schmilzt erst bei 186 °C.
3. **„Es löst sich beliebig viel.“** → Löslichkeit: Bodensatz oberhalb der Kurve.
4. **„Diffusion braucht Rühren oder Strömung.“** → Diffusion: niemand rührt, trotzdem Mischung.
5. **„Im Vakuum breitet sich ein Gas langsamer aus (nichts trägt es).“** → Vakuum am schnellsten.
6. **„Wenn alles verteilt ist, bleiben die Teilchen stehen.“** → Teilchen bewegen sich weiter, Kurve schwankt um 50 %.
7. **„Wärmer löst immer mehr.“** → Calciumhydroxid (Kurve und Karte), Kochsalz fast unabhängig von T.

## Ebenen
- **Stoff:** Becherglas mit Zuckerstück bzw. Pulver (schrumpft), Glasstab beim Rühren; zwei Gefäße übereinander mit Farbe aus der berechneten Verteilung; Becherglas mit Bodensatz und Waage.
- **Teilchen:** harte Scheiben mit elastischen Stößen, Thermostat; Kristall als Gitter, Randteilchen lösen sich bei Stößen (Wahrscheinlichkeit nach Arrhenius); Weg eines Teilchens als Zickzack.
- **Symbol:** Diagramm gelöster Anteil bzw. Anteil oben über der Zeit mit Vergleichskurve; Löslichkeitskurven in g je 100 g Wasser.

## Ansichten (mode)
1. **Zucker lösen** (`loesen`, animiert) – Körnung (`korn`), Umrühren (`ruehr`), Temperatur (`T`), Zeitraffer (`fast`).
2. **Diffusion** (`diffusion`, animiert) – Versuch (`med`: `vakuum`, `gas`, `fluessig`), Temperatur, Zeitraffer.
3. **Löslichkeit** (`loeslichkeit`) – Stoff (`st`), Temperatur, Masse (`m`, 0 … 500 g in 100 g Wasser).
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/loesen-diffusion.test.ts)
| Größe | Wert |
|---|---|
| Löslichkeit 20 °C | NaCl 35,9 g, Zucker 204 g, KNO₃ 31,6 g |
| 50 g NaCl in 100 g Wasser, 20 °C | 14,1 g Bodensatz, w = 26,4 % |
| KNO₃ 60 → 20 °C | 78,4 g kristallisieren |
| Lösen | warm, Pulver, Rühren jeweils schneller |
| Diffusion | Vakuum < Luft < Wasser (Zeit) |

## Quellen und Konventionen
- Löslichkeiten: gerundete Lehrbuchwerte nach CRC Handbook of Chemistry and Physics (Salze) und Lehrbuchtabellen (Saccharose), in g je 100 g Wasser, linear zwischen 10-°C-Stützstellen.
- Teilchen als gleich große Kugeln; Zeiten sind Modellzeiten (im Text genannt).
- Kochsalz löst sich eigentlich als Ionen – im Lernmaterial bei den Grenzen erwähnt.

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `cube` | `zuckerwuerfel.webp` | 400 × 400 | transparent | nichts (wird beim Lösen kleiner skaliert) |
| `powder` | `zuckerpulver.webp` | 600 × 200 | transparent | nichts (wird kleiner skaliert) |
| `rod` | `glasstab.webp` | 60 × 600 | transparent | nichts (bewegt sich beim Rühren) |

## Offene Punkte für die Leitung
- keine
