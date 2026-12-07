# Teilchenmodell und Aggregatzustände (aggregatzustaende) – Standard

Klassenstufen: 7–8 (in einigen Ländern schon 5/6 in NaWi) · Länder: Teilchenmodell und Aggregatzustände in 15 Ländern verbindlich (`docs/lehrplaene/CHEMIE-UEBERSICHT.md`, Thema `teilchenmodell`; nicht gefunden in RP) · Niveau: Sek. I (Teilchenmodell ohne Atombau)

Abgrenzung zur Physik-Simulation `teilchenmodell` (Temperatur, Schmelz- und Verdampfungswärme, Diffusion mit Wasser): Hier steht der **Stoff** im Mittelpunkt – Schmelz- und Siedetemperatur als Stoffeigenschaft, viele Stoffe im Vergleich, alle sechs Übergänge einschließlich Sublimieren und Resublimieren.

## Lernziele
1. Die drei Aggregatzustände im Teilchenmodell beschreiben (Anordnung, Abstand, Bewegung).
2. Den Aggregatzustand eines Stoffes bei einer Temperatur aus Schmelz- und Siedetemperatur bestimmen.
3. Die sechs Übergänge benennen und angeben, ob Energie zugeführt oder abgegeben wird.
4. Schmelz- und Siedetemperatur als Stoffeigenschaften nutzen, um Stoffe zu erkennen.
5. Alltagsbeobachtungen (Raureif, Beschlagen, Trockeneis) einem Übergang zuordnen.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Beim Erwärmen werden die Teilchen größer.“** → Teilchen behalten ihre Größe; nur Bewegung und Abstand ändern sich (Karte).
2. **„Beim Verdampfen entsteht ein neuer Stoff.“** → Übergänge: dieselben Teilchen, nur anders angeordnet.
3. **„Alle Stoffe schmelzen bei 0 °C und sieden bei 100 °C.“** → Vergleich: 13 Stoffe mit eigenen Werten.
4. **„Metalle sind immer fest, Gase sind immer gasförmig.“** → Quecksilber flüssig, Eisen bei 1600 °C flüssig, Stickstoff bei −200 °C flüssig.
5. **„Jeder Feststoff schmilzt zuerst.“** → Trockeneis sublimiert.
6. **„In Flüssigkeiten sind die Teilchen etwa so weit voneinander entfernt wie im Gas.“** → Flüssigkeit dicht, nur ungeordnet; Gas weit.

## Ebenen
- **Stoff:** Gefäß mit Stoff, Name, Temperatur, Zustand.
- **Teilchen:** 36 Teilchen: Gitter mit Schwingung (fest), dicht und verschiebbar (flüssig), frei fliegend (gasförmig); beim Zustandswechsel gleitende Umordnung.
- **Symbol:** Temperaturskala mit Bereichen und Smp./Sdp., Balkendiagramm aller Stoffe, Schema der sechs Übergänge.

Gekoppelt: Temperatur ↔ Teilchenbild ↔ Skala ↔ Zustand ↔ Karte; Temperatur ↔ Linie im Vergleich; Übergang ↔ Pfeil ↔ Zeitlupe ↔ Beispiel.

## Ansichten (mode)
1. **Stoff erwärmen** (`stoff`, animiert) – Stoff (`sub`), Temperatur (`T`, −273 … 3000 °C).
2. **Stoffe vergleichen** (`vergleich`) – Temperatur (`T`), Bereich (`zoom`: `klein` −250 … 500 °C, `gross` −273 … 3000 °C).
3. **Übergänge** (`uebergaenge`, animiert) – Übergang (`tr`).
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/aggregatzustaende.test.ts)
| Größe | Wert |
|---|---|
| Wasser −10 / 20 / 120 °C | fest / flüssig / gasförmig |
| bei 20 °C flüssig | Wasser, Ethanol, Brom, Quecksilber |
| Kohlenstoffdioxid | sublimiert bei −78 °C, nie flüssig |
| Wasser von 120 °C auf −20 °C | Kondensieren, dann Erstarren |
| Elemente (O, N, Br, Hg, I, S, Au, Fe) | wie Chemie-Kern ± 1 °C |

## Quellen und Konventionen
- Schmelz- und Siedetemperaturen bei Normaldruck (1013 hPa), CRC Handbook, auf ganze Grad gerundet; Elemente aus `sim-core/chem` (Elementeigenschaften).
- An der Grenztemperatur zeigt die Simulation den wärmeren Zustand und den Hinweis „fest und flüssig nebeneinander“.
- Teilchen als gleich große Kugeln (Teilchenmodell der Sek. I, keine Atome oder Ionen). Kochsalz besteht eigentlich aus Ionen – im Lernmaterial genannt.
- Begriffe: Schmelzen, Erstarren, Verdampfen (Sieden/Verdunsten), Kondensieren, Sublimieren, Resublimieren (auch Desublimieren).

## Offene Punkte für die Leitung
- keine
