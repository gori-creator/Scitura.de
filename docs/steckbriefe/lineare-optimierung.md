# Steckbrief: Lineare Optimierung (`lineare-optimierung`)

Mathematik, Klasse 8–10 (in Lehrplänen meist Wahlbereich). Ausbau der kleinen Fassung (Zweig `mathe/lineare-optimierung`).

## Lernziele
- Aus einem Text lineare Ungleichungen und eine Zielfunktion aufstellen.
- Halbebenen und Planungsvieleck zeichnen, Ecken berechnen.
- Die Zielgerade parallel verschieben und das Optimum finden, auch mit Eckenvergleich.
- Ganzzahlige Lösungen und Sonderfälle richtig beurteilen.

## Ansichten
1. **Vom Text zur Ungleichung**: vier Geschichten (Werkstatt, Bäckerei, Klassenfest, Futtermischung), Satz für Satz.
2. **Halbebenen**: eine Bedingung nach der anderen, Probepunkt antippen.
3. **Vieleck**: Ecken antippen, Schnittpunkt berechnen.
4. **Zielgerade**: parallel verschieben bis zum Optimum.
5. **Ecken vergleichen**: Tabelle; andere Gewinne, andere beste Ecke.
6. **Ganze Zahlen**: Ecke, Runden, bestes Paar ganzer Zahlen.
7. **Sonderfälle**: leer, kein Maximum, Minimum trotz offenem Gebiet, ganze Kante, überflüssige Bedingung.
8. **Mischen**: Mengen selbst wählen, Kosten minimieren.
9. **Üben**: 12 Aufgabenarten in zwei Niveaus.

## Fehlvorstellungen, die sichtbar widerlegt werden
- „Das Optimum liegt da, wo man von jedem möglichst viel nimmt.“ (Ansichten 4, 5)
- „Die gerundete Ecke ist die beste ganzzahlige Lösung.“ Klassenfest: (4|6) bringt 72 €, (3|8) bringt 75 € (Ansicht 6).
- „Ein offenes Gebiet hat nie ein Optimum.“ (Ansicht 7)
- „Jede Bedingung begrenzt das Vieleck.“ (überflüssige Bedingung)
- „Es gibt immer genau eine beste Lösung.“ (ganze Kante optimal)

## Prüfwerte (von Hand)
- Werkstatt: 2x + y ≤ 16, x + 2y ≤ 14, y ≤ 6, z = 30x + 20y: Optimum (6|4), z = 260.
- Bäckerei: 2x + 3y ≤ 24, x + y ≤ 10, 3x + y ≤ 24, z = 8x + 10y: Ecke (6|4), z = 88.
- Klassenfest: 4x + y ≤ 24, 4x + 3y ≤ 36, y ≤ 10, z = 9x + 6y: Ecke (4,5|6), z = 76,5; ganzzahlig (3|8), z = 75.
- Futter: x + y ≥ 6, 2x + y ≥ 8, x + 3y ≥ 9, z = 3x + 2y: Minimum (2|4), z = 14.

## Modellgrenzen
Lineare Zusammenhänge sind eine Vereinfachung (feste Gewinne je Stück, kein Mengenrabatt). Alle Geschichten, Mengen und Preise sind erfunden; die Mischung ist keine Fütterungsempfehlung. Nur zwei Variablen (bei mehr braucht man Verfahren wie den Simplex-Algorithmus).

## Verlinkt statt wiederholt
`lineare-ungleichungen`, `lineare-funktion`, `lgs-grafisch`, `extremwertprobleme`.

## Bilder
Vorhandene Fotos aus `src/assets/sims/` übernommen, neue als Runde 164 in `docs/BILDER-WUNSCHLISTE.md`; jedes mit gezeichneter Ersatzgrafik.
