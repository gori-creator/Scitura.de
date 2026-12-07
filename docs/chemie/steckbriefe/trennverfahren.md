# Trennverfahren (trennverfahren) – Standard

Klassenstufen: 7–8 (in einigen Ländern schon 5/6 in NaWi) · Thema `stoffe` · Niveau: Sek. I (ohne Teilchenmodell der Lösung)

Abgrenzung: Papierchromatografie ist eine eigene Simulation (`chromatografie`). Hier stehen die klassischen Verfahren und **Trennpläne in mehreren Schritten** im Mittelpunkt.

## Lernziele
1. Gemischarten (Gemenge, Suspension, Emulsion, Lösung) erkennen.
2. Für ein Gemisch ein passendes Trennverfahren wählen und die genutzte Stoffeigenschaft nennen.
3. Filtrat, Rückstand, Destillat benennen.
4. Einen Trennplan mit mehreren Schritten in der richtigen Reihenfolge aufstellen.
5. Eindampfen und Destillieren unterscheiden.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Ein Filter hält das Salz zurück.“** → Salzwasser filtrieren: klappt nicht, Begründung im Text.
2. **„Beim Eindampfen bekommt man auch das Wasser.“** → Eindampfen: Wasser „verdampft“ und erscheint nicht als Gefäß; Destillieren fängt es auf.
3. **„Alle Metalle kann man mit dem Magneten herausholen.“** → nur Eisen (Aufgabe „magnet“).
4. **„Man kann auch trockene Gemenge filtrieren.“** → Hinweis „Erst in Wasser lösen?“.
5. **„Destillieren trennt Alkohol vollständig.“** → Hinweis „nicht ganz sauber“.

## Ebenen
- **Stoff:** Geräte (Sieb, Magnet, Spritzflasche, gekipptes Becherglas, Trichter mit Filterpapier, Scheidetrichter, Abdampfschale mit Brenner, Destillationsapparatur mit Thermometer und Kühler), Körner als Haufen, Flüssigkeiten und Schichten.
- **Symbol:** Gefäße mit Namen und Haken für Reinstoffe, Liste der Schritte, kürzester Weg.
- **Teilchen:** nicht gezeigt (folgt in `loesen-diffusion`).

## Ansichten (mode)
1. **Gemisch trennen** (`labor`, animiert) – Gemisch (`gemisch`, 9 Stück), Trennschritt (`verfahren`, 8 Stück); Knöpfe Ausführen, Neu beginnen.
2. **Verfahren im Überblick** (`uebersicht`) – 8 Karten: Verfahren, genutzte Eigenschaft, Beispiel.
3. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/trennverfahren.test.ts)
| Größe | Wert |
|---|---|
| kürzester Weg | Zweistoffgemische 1 Schritt; Sand–Salz 3; schmutziges Meerwasser 2; Eisen–Sand–Salz 4 |
| Filtrieren | Salzwasser nein; Meerwasser mit Sand: Rückstand Sand, Filtrat Salz und Wasser |
| Eindampfen / Destillieren | Wasser verloren / aufgefangen |
| Gemischarten | Gemenge, Suspension, Emulsion, Lösung |

## Quellen und Konventionen
- Dichten und Siedetemperaturen: gerundete Lehrbuchwerte; Eisen und Schwefel gegen den Chemie-Kern geprüft.
- Speiseöl: Dichte 0,92 g/cm³, siedet im Labor nicht.
- Dekantieren und Destillieren eines Alkohol-Wasser-Gemischs werden als „nicht ganz sauber“ gekennzeichnet.

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `burner` | `spiritusbrenner.webp` | 384 × 448 | transparent | Flamme (gleiches Bild wie `kalorimetrie`) |

Alle Glasgeräte bleiben gezeichnet, weil sich Füllstände, Schichten und Körner ändern.

## Offene Punkte für die Leitung
- keine
