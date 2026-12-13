# Säurestärke und Protolyse (saeurestaerke) – Standard

Klassenstufen: 10–13 · Länder: Brønsted-Konzept in allen 16 Ländern verbindlich, teils schon Sek. I (`docs/lehrplaene/CHEMIE-UEBERSICHT.md`, Thema `bronsted`); Protolysegleichgewicht, K_S/pK_S in 15 Ländern in der Oberstufe (Thema `protolyse-ks`); Protolysegrad und Ostwald’sches Verdünnungsgesetz meist nur eA · Niveau: gA (Donator/Akzeptor, Paare, Ampholyte, pK_S/pK_B, Lage des Gleichgewichts), eA (lg K aus pK_S, Protolysegrad, Ostwald, Nivellierung)

## Lernziele
1. Säuren als Protonendonatoren und Basen als Protonenakzeptoren beschreiben und in Gleichungen erkennen.
2. In einer Protolyse die beiden korrespondierenden Säure-Base-Paare angeben; Ampholyte erkennen.
3. K_S und pK_S ineinander umrechnen, pK_B = 14 − pK_S anwenden.
4. Mit der pK_S-Leiter die Lage eines Protolysegleichgewichts vorhersagen (Seite der schwächeren Säure); lg K = pK_S(Säure 2) − pK_S(Säure 1) (eA).
5. Den Protolysegrad deuten und mit dem Ostwald’schen Verdünnungsgesetz berechnen; Grenzen der Näherung angeben (eA).
6. Den nivellierenden Effekt des Wassers erklären (eA).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Säuren brauchen Wasser.“** → Gasreaktion HCl + NH₃ im Modus Protonenübergang.
2. **„Wasser ist neutral, also weder Säure noch Base.“** → HCl-Reaktion (Wasser als Base), Ammoniak-Reaktion (Wasser als Säure), Autoprotolyse.
3. **„Eine starke Säure hat eine starke korrespondierende Base.“** → Leiter: Pfeile gegenläufig, pK_S + pK_B = 14.
4. **„Konzentriert heißt stark.“** → Gleichgewichtsmodus: Salzsäure verdünnt bleibt bei α = 100 %, Essigsäure konzentriert bei 1,3 %.
5. **„Verdünnen ändert am Protolysegrad nichts.“** → α-Kurve steigt beim Verdünnen.
6. **„HCl ist in Wasser stärker als HNO₃, also kleinerer pH.“** → Leiterkarte zum nivellierenden Effekt, Aufgabe „level“.

## Ebenen
- **Teilchen:** Plaketten der Teilchen, wanderndes Proton, Teilchenbild mit 10 Säureteilchen je Lösung.
- **Symbol:** Reaktionsgleichung mit Rollen und Klammern der Paare, pK_S-Leiter, α-lg c₀-Diagramm, Karten mit K_S, pK_B, lg K.
- **Stoff:** in den Karten (Salmiakrauch, Natron schwach basisch), Ideen für den Unterricht.

Gekoppelt: Reaktion ↔ Animation ↔ Gleichung ↔ lg K; Auswahl in der Leiter ↔ Karte; Konzentration ↔ Punkt auf beiden Kurven ↔ Teilchenbild ↔ Karte.

## Ansichten (mode)
1. **Protonenübergang** (`bronsted`, animiert) – sechs Reaktionen (`rx`): hcl, acetic, nh3, water, hco3, gas.
2. **pK_S-Leiter** (`leiter`) – 13 Paare (`ac`), Säurestärke und Basenstärke als Pfeile.
3. **Protolysegleichgewicht** (`gleichgewicht`) – zwei Säuren (`a1`, `a2`), lg c₀ von −6 bis 0 (`lc`).
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grundniveau, 6 erhöhtes Niveau.

## Prüfwerte (tests/saeurestaerke.test.ts)
| Größe | Wert |
|---|---|
| pK_S HCl, H₂SO₄, HNO₃, H₃O⁺ | −6, −3, −1,4, 0 |
| pK_S H₃PO₄, HF, HCOOH, CH₃COOH | 2,15, 3,17, 3,75, 4,75 |
| pK_S H₂CO₃, HCN, NH₄⁺, HCO₃⁻, H₂O | 6,35, 9,21, 9,25, 10,33, 14 |
| lg K: HCl/H₂O, CH₃COOH/H₂O, H₂O/NH₃, Autoprotolyse, H₂O/HCO₃⁻, HCl/NH₃ | 6, −4,75, −4,75, −14, −7,65, 15,25 |
| Essigsäure 0,1 mol/L | pH 2,88, α 1,32 % |
| Essigsäure 10⁻⁴ mol/L | α exakt 34,2 %, Näherung 42,2 % |
| Ameisensäure 0,1 mol/L | pH 2,38, α 4,1 % |
| Phosphorsäure 0,1 mol/L | α exakt 23 %, Näherung 27 % |

## Quellen und Konventionen
- pK_S-Werte aus dem Chemie-Kern (`sim-core/chem`, Tabelle der Säuren), dort mit Quellen; Werte sehr starker Säuren sind Schätzwerte.
- H₃O⁺/H₂O mit 0 und 14 (heute üblich, IUPAC-nah); ältere Schulbücher −1,74 und 15,74 – in der Karte erwähnt.
- Säurekonstante K_S mit Einheit mol/L (Schulkonvention).
- Einordnung „sehr stark / mittelstark bis stark / schwach / sehr schwach“ mit Grenzen 0, 4,5, 9,5 ist eine Faustregel (als solche beschriftet).

## Offene Punkte für die Leitung
- keine
