# Potentialtopf (potentialtopf) – Ausbau auf Informatik-Niveau

Klassenstufen: 12–13 und Studienbeginn · Niveau: GK / LK

## Lernziele
1. Aus der Bedingung n · λ/2 = L und p = h/λ die Energien E_n = n² h²/(8 m L²) herleiten.
2. ψ_n und |ψ_n|² unterscheiden und Aufenthaltswahrscheinlichkeiten als Flächen deuten.
3. Übergänge mit ΔE = h f = h c/λ berechnen und dem Spektralbereich zuordnen.
4. Das Modell auf Farbstoffmoleküle anwenden und seine Grenzen benennen.
5. Unterschiede zwischen unendlich und endlich tiefem Topf beschreiben.

## Fehlvorstellungen und Widerlegung in der Simulation
- „Das Elektron fliegt auf der Wellenlinie hin und her.“ Ansicht „Energiestufen“: Schalter zeigt die falsche Bahn durchgestrichen; die Wellenfunktion schwingt am Ort, |ψ|² bleibt stehen.
- „Im niedrigsten Zustand ist die Energie null.“ Ansicht „Stehende Wellen“: n = 0 gibt ψ = 0 überall, also kein Teilchen; die Leiter zeigt E₁ über dem Boden.
- „Die Niveaus haben gleiche Abstände.“ Maßstäbliche Leiter mit den Abständen 3 E₁, 5 E₁, 7 E₁.
- „ψ ist die Wahrscheinlichkeit.“ ψ (mit negativen Teilen) und |ψ|² untereinander.
- „In der Mitte ist das Teilchen immer am wahrscheinlichsten.“ Ansicht „Aufenthaltsort“: n = 2 in der Mitte fast nie.

## Modelle
- Unendlich tiefer Topf: E_n = n² h²/(8 m L²), ψ_n = √(2/L) sin(nπx/L); Wahrscheinlichkeit exakt integriert.
- Messungen: unabhängige Ortsmessungen an je neu vorbereiteten Teilchen, seededRandom, Umkehrung der Verteilungsfunktion.
- Farbstoff (Kuhn): N π-Elektronen, L = N · 139 pm, je zwei pro Niveau, ΔE = (N+1) h²/(8 m L²).
- Endlich tiefer Topf: ξ tan ξ = η (gerade), −ξ cot ξ = η (ungerade), ξ² + η² = R²; Bisektion.

## Ansichten
welle, topf, ort, licht, farb, endlich, ueben.

## Aufgaben
12 Arten, Grundniveau (1–6) und erhöhtes Niveau (7–12).

## Prüfwerte (von Hand)
- Elektron, L = 1 nm: E₁ = 0,376 eV; E₃ = 3,38 eV.
- Proton, L = 10 fm: E₁ ≈ 2,05 MeV.
- n = 1, mittleres Fünftel: 0,2 + sin(0,2π)/π = 38,7 %.
- Cyanin mit 8 π-Elektronen: Modell etwa 453 nm (Literatur etwa 416 nm).
- Endlicher Topf: Zahl der gebundenen Zustände = ⌊2R/π⌋ + 1.

## Grenzen (in Simulation und Lernmaterial)
Eine Raumrichtung, ein Teilchen ohne Wechselwirkung, ideale Wände; Farbstoffmodell nur grob (Polyene wie Carotin passen nicht); Quantenpunkte nur qualitativ; Tunneleffekt nur als Ausblick.

## Bilder
Vorhandene Fotos aus anderen Simulationen übernommen, neue Fotos in Runde 138 (`docs/BILDER-WUNSCHLISTE.md`), Titelbild dort. Alle mit gezeichneter Ersatzgrafik.

## Datenschutz und Daten
Keine personenbezogenen Daten; Literaturwerte zur Absorption von Cyaninen und Carotin (gerundet, im Code gekennzeichnet).
