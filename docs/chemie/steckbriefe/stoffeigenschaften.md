# Stoffeigenschaften (stoffeigenschaften) – Standard

Klassenstufen: 7–8 · Thema `stoffe` · Niveau: Sek. I (ohne Atombau; Stoffgruppen nur nach Eigenschaften)

Abgrenzung: Die Physik-Simulation `dichte-auftrieb` behandelt Dichte und Schwimmen ausführlich. Hier ist die Dichte eine von sechs Untersuchungen. Im Mittelpunkt steht das **Bestimmen eines Stoffes aus seinem Steckbrief** (Ausschlussverfahren).

## Lernziele
1. Stoffeigenschaften nennen und die passende Untersuchung beschreiben.
2. Die Dichte aus Masse und Volumen (Verdrängung im Messzylinder) bestimmen.
3. Einen unbekannten Stoff durch Kombination mehrerer Eigenschaften bestimmen.
4. Reinstoff (Haltepunkt) und Gemisch (Schmelzbereich) an der Heizkurve unterscheiden.
5. Metalle, salzartige und molekulare Stoffe an typischen Eigenschaften erkennen.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Alle Metalle sind magnetisch.“** → Magnet: nur Eisen wird angezogen; Tabelle sortiert nach Magnetismus.
2. **„Nur Metalle leiten.“** → Graphit leitet; Aufgabe „graphite“.
3. **„Salz leitet den Strom.“** → Leitfähigkeit in zwei Schritten: fest nein, gelöst ja.
4. **„Große Stücke haben eine größere Dichte.“** → Lerntext und Aufgaben: ρ hängt nicht von der Größe ab.
5. **„Eine Eigenschaft reicht zum Bestimmen.“** → Kandidatenliste: nach einer Untersuchung bleiben meist mehrere Stoffe.
6. **„Zucker schmilzt einfach.“** → Erhitzen: wird braun, zersetzt sich.
7. **„Man kann Zucker und Salz durch Probieren unterscheiden.“** → Aufgabe „taste“: im Labor nie probieren.

## Ebenen
- **Stoff:** Probe (Foto oder gezeichnet) auf Waage, im Messzylinder, im Reagenzglas, am Magneten, auf dem Verbrennungslöffel; Lampe im Stromkreis.
- **Symbol:** ρ = m : V mit Zahlen, Heizkurve mit Haltepunkt, Steckbrief-Tabelle, Vergleichstabelle mit Balken.
- **Teilchen:** nicht gezeigt (folgt in `aggregatzustaende`, `loesen-diffusion`, Bindungsarten).

## Ansichten (mode)
1. **Probe untersuchen** (`labor`, animiert) – unbekannte Probe (`blind`, `nr` 1–13) oder bekannter Stoff (`probe`), Untersuchung (`test`); Knöpfe Untersuchen, Auflösen, Ergebnisse löschen. Kandidatenliste und Steckbrief.
2. **Stoffe vergleichen** (`vergleich`) – Tabelle der 13 Stoffe, sortiert nach `prop`; schmal: Name und gewählte Eigenschaft.
3. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/stoffeigenschaften.test.ts)
| Größe | Wert |
|---|---|
| Dichte gemessen (gerundetes Volumen) | Fehler < 3 % für alle festen Stoffe |
| alle 6 Untersuchungen | jeder Stoff eindeutig |
| Mindestzahl Untersuchungen | höchstens 3 für jeden Stoff |
| Magnet | trennt Eisen von allen anderen |
| Heizkurve | Haltepunkt bei Schmelztemperatur, Gemisch ohne Haltepunkt |
| Elementdaten | Dichte und Schmelztemperatur von Fe, Cu, Al, Au, S stimmen mit `sim-core/chem` überein |

## Quellen und Konventionen
- Dichten, Schmelz- und Siedetemperaturen: gerundete Lehrbuchwerte (CRC Handbook of Chemistry and Physics); Elemente gegen die Elementdaten im Chemie-Kern geprüft.
- Kerzenwachs (Paraffin) 50–60 °C und Polyethylen (PE-LD/HD) 125–135 °C als Schmelzbereiche; Zucker zersetzt sich ab 186 °C, Kalk ab etwa 825 °C.
- Graphit sublimiert bei etwa 3600 °C (Tabelle „> 3500“).
- Messgrenze im Schullabor 300 °C (Heizblock).

## Bilder (Abschnitt 4.1)
| Schlüssel | Datei | Größe | Hintergrund | gezeichnet darüber |
|---|---|---|---|---|
| `balance` | `digitalwaage.webp` | 512 × 256 | transparent | Anzeige (vorhanden, Kopie aus `faraday`) |
| `battery` | `batterie.webp` | 350 × 307 | transparent | Kabel (vorhanden, Kopie aus `einfacher-stromkreis`) |
| `magnet` | `stabmagnet.webp` | 1600 × 233 | transparent | nichts (vorhanden, Kopie aus `magnete`) |
| `burner` | `brenner.webp` | 256 × 512 | transparent | Flamme |
| `p_<id>` | `probe-<id>.webp` (11 feste Stoffe) | 400 × 300 | transparent | nichts (wird skaliert; geschmolzen oder zersetzt gezeichnet) |

## Offene Punkte für die Leitung
- keine
