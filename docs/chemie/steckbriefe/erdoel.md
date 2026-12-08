# Erdöl und fraktionierte Destillation (erdoel) – Standard

Klassenstufen: 9–11 · Thema `erdoel-brennstoffe` · Niveau: Sek. I; Cracken-Gleichungen als erhöhtes Niveau

Abgrenzung: Alkane, Siedetemperatur und Van-der-Waals-Kräfte: `alkane`. Destillation als Trennverfahren allgemein: `trennverfahren`. Alkene und Bromwasser: `alkene-alkine`.

## Lernziele
1. Erdöl als Gemisch vor allem aus Alkanen verschiedener Kettenlänge beschreiben.
2. Die fraktionierte Destillation mit unterschiedlichen Siedetemperaturen und dem Temperaturverlauf in der Kolonne erklären.
3. Fraktionen mit C-Zahl, Siedebereich, Eigenschaften und Verwendung zuordnen.
4. Erklären, warum gecrackt wird; Crack-Gleichungen (Alkan → Alkan + Alken) aufstellen.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Die Fraktionen sind reine Stoffe.“** → Moleküle verschiedener Länge landen in derselben Entnahme.
2. **„Oben ist es am heißesten, weil Wärme aufsteigt.“** → Temperaturskala: unten 400 °C, oben 25 °C.
3. **„Die schweren Moleküle sinken nach unten.“** → Moleküle steigen alle auf; sie kondensieren je nach Siedetemperatur.
4. **„Beim Cracken entstehen nur kleinere Alkane.“** → Gleichung zeigt immer ein Alken.

## Ebenen
- **Stoff:** Ofen, Kolonne, Entnahmen mit Fraktionen, Eigenschaften.
- **Teilchen:** aufsteigende Moleküle als Zickzack-Ketten (Länge ~ C-Zahl).
- **Symbol:** Siedebereiche, Crack-Gleichung, Diagramm Angebot/Bedarf.

## Ansichten (mode)
1. **Destillationskolonne** (`kolonne`, animiert) – Ofentemperatur `tf` (250–450 °C), Fraktion `fr`.
2. **Cracken** (`cracken`) – Kettenlänge `cn` (10–20), Spaltstelle `ck`, gecrackter Rückstand `x` (0–38 %).
3. **Üben** (`ueben`) – 12 Aufgabenarten.

## Prüfwerte (tests/erdoel.test.ts)
| Größe | Wert |
|---|---|
| Anteile im Rohöl / Bedarf | je 100 % (Beispielwerte) |
| Siedetemperatur C₁₁ (interpoliert) | ≈ 195 °C |
| Zuordnung | C₃ Gas, C₈ Benzin, C₁₂ Kerosin, C₁₈ Diesel, C₂₅ Rückstand |
| C₁₈ bei Ofen 300 °C | Rückstand |
| Cracken 20 % Rückstand | Benzin 32 %, Rückstand 18 % |
