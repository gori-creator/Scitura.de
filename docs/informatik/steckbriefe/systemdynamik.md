# Systemdynamik: Bestände, Flüsse und Rückkopplung (systemdynamik) – normal

Klassenstufen: 9–13 · Länder: BW 9.P2; HH S3.4; SH D3 (3) (aus `docs/INFORMATIK-PLAN.md`) · Voraussetzung: Prozentrechnung, Diagramme lesen. Verwandt: Mathe `wachstumsmodelle`, `exponentielles-wachstum`.

## Lernziele

1. Bestand und Fluss unterscheiden und einen Bestand Schritt für Schritt fortschreiben.
2. Verstärkende und ausgleichende Rückkopplung erkennen und ihre Kurven vorhersagen.
3. Erklären, wie eine Simulation in Zeitschritten rechnet (Euler-Verfahren) und warum zu große Schritte falsche Ergebnisse liefern.
4. Lineares, exponentielles, beschränktes und logistisches Wachstum an der Formel des Flusses erkennen und Parameter vergleichen.
5. Ein Modell zu Messdaten bauen und beurteilen, wie gut es passt.

## Vereinbarungen

- **Bilanz:** Bestand neu = Bestand alt + (Zufluss − Abfluss) · Δt. Der Fluss wird immer mit dem Bestand am Anfang des Schritts berechnet (Euler-Verfahren).
- **Wasserbecken:** 0 bis 200 Liter, Schritt 1 Minute. Leerer als leer geht nicht, volles Becken läuft über.
- **Flüsse:** kein, fest, Anteil vom Bestand, Anteil vom Abstand zur Raumtemperatur, Anteil vom freien Platz, Enge (Anteil · Bestand² / Grenze).
- **Logistisch:** Geburten als Anteil vom Bestand minus Enge, also r · B − r · B² / G = r · B · (1 − B/G).
- **Genauer Wert** in der Ansicht Zeitschritt: Lösung der Differenzialgleichung (20 + 70 · e^(−0,15 t) und 100 · e^(0,05 t)).
- **Messwerte** in der Ansicht Modell bauen sind erfunden: Modellwerte mit kleinen Abweichungen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Wenn der Zufluss sinkt, sinkt auch der Bestand. | Solange mehr zufließt als abfließt, steigt der Bestand weiter. |
| Ein gleichbleibender Bestand heißt: Nichts fließt. | Zufluss gleich Abfluss: Wasser fließt, der Stand bleibt. |
| Positive Rückkopplung ist gut, negative schlecht. | Verstärkend und ausgleichend beschreiben nur die Wirkung; Tee und Gerücht zeigen beides. |
| Der Computer rechnet immer genau. | Mit Δt = 15 min wird der Tee heißer, als er am Anfang war. |
| Wachstum geht immer so weiter. | Mit einer Grenze flacht die Kurve ab. |

## Ansichten

1. **Bestand und Fluss** (`b0`, `zu`, `af`, `ab`, `n`): Wasserbecken mit Zufluss und Abfluss, Minute für Minute.
2. **Rückkopplung** (`sy`, `rt`, `rn`): Kaninchen, Tee, Gerücht; Kurve mit und ohne Rückkopplung.
3. **Zeitschritt** (`es`, `dt`): Euler-Verfahren gegen den genauen Wert.
4. **Wachstum** (`wm`, `w0`, `wr`, `wk`, `wv`): vier Wachstumsarten, ein Wert verdoppelt zum Vergleich.
5. **Modell bauen** (`bd`, `bz`, `bo`): zu Messdaten den passenden Zufluss und Abfluss wählen.
6. **Üben** (`qn`, `qa`): zwölf Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- 20 l, Zufluss 8, Abfluss 3: nach 5 Minuten 45 l. Zufluss 8 und Abfluss 10 % vom Bestand: Gleichgewicht bei 80 l.
- Tee nach 30 min: genau 20,8 °C; mit Δt = 10 min 11,3 °C (kälter als der Raum), mit Δt = 15 min 129,4 °C (heißer als am Anfang).
- Bakterien nach 30 min: genau 448; mit Δt = 15 min 306.
- 20 % Wachstum je Jahr: nach 4 Jahren mehr als verdoppelt (1,2⁴ = 2,07).

## Bilder

9 Fotos aus anderen Simulationen übernommen, 7 neue und das Titelbild bestellt: Runde 75 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
