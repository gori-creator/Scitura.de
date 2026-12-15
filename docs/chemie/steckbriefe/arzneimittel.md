# Arzneimittel (arzneimittel) – Standard, schlank (Welle 6)

Klassenstufen: 11–13 (Wahlthema).
Länder: schließt die Lücken RP RB2 „Arzneimittel (Wahl)“ und SH QP4.6 „Chemie und Medikamente (Wahl)“ (`docs/CHEMIE-PLAN.md`, Welle 6, Nr. 96).
Niveau: N (Einstieg mit Wörtern, Strukturformeln und Kurven), Schalter „vertieft“ mit Stoffmengen, Atomökonomie, pKs-Rechnung und Formel der Konzentrations-Zeit-Kurve.

Bewusst schlank: drei Ansichten und Üben. Leitbeispiel ist Acetylsalicylsäure (ASS): Herkunft aus der Weidenrinde, Synthese, Struktur, Wirkort, Aufnahme im Körper. Die Pharmakokinetik nutzt einen **Modellwirkstoff** mit runden Werten, damit die Simulation keine Dosierungsempfehlung für ein echtes Medikament gibt.

Abgrenzung:
- Veresterung allgemein (Gleichgewicht, Mechanismus): `veresterung`. Hier nur die Acetylierung von Salicylsäure.
- Aromaten und Mesomerie: `benzol-mesomerie`, `aromatische-substitution`. Hier nur das Erkennen des Benzolrings und der funktionellen Gruppen.
- Säurestärke und pKs: `saeurestaerke`, `puffer`. Hier nur der Anteil der nicht dissoziierten Säure bei Magen-, Darm- und Blut-pH.
- Exponentieller Abbau: Mathe `exponentielles-wachstum` (verlinken).
- Enzyme und Schlüssel-Schloss: `proteine` (verlinken), `katalyse`.

## Lernziele

1. Den Weg von der Weidenrinde (Salicin) über die Salicylsäure zur Acetylsalicylsäure beschreiben und begründen, warum der Wirkstoff chemisch verändert wurde.
2. Die Synthese von ASS aus Salicylsäure und Essigsäureanhydrid als Reaktionsgleichung angeben, Ausbeute und Atomökonomie berechnen (vertieft) und die Reinheit mit der Eisen(III)-chlorid-Probe prüfen.
3. In der Strukturformel Benzolring, Carboxygruppe, Estergruppe und (bei Salicylsäure) phenolische Hydroxygruppe erkennen.
4. Den Wirkort erklären: ASS blockiert das Enzym Cyclooxygenase; dadurch entstehen weniger Prostaglandine (Schmerz, Fieber, Entzündung) und weniger Thromboxan (Blutgerinnung).
5. Erklären, warum eine schwache Säure im sauren Magen überwiegend ungeladen vorliegt und durch Membranen gelangt (vertieft: Anteil aus pH und pKs).
6. Eine Konzentrations-Zeit-Kurve lesen: Aufnahme, Höchstwert, Abbau, Halbwertszeit, therapeutisches Fenster; begründen, warum Dosis und Abstand der Einnahme festgelegt sind.
7. Den Weg eines neuen Wirkstoffs von der Forschung bis zur Zulassung in Stufen beschreiben.

## Ebenen (drei, gekoppelt)

- **Stoff (Beobachtung):** Weidenrinde, Salicylsäure und ASS als weiße Kristalle, Tablette; Reagenzgläser mit Eisen(III)-chlorid-Lösung (violett oder gelb); Becherglas-Versuch mit Wasserbad.
- **Teilchen:** Strukturformeln (Skelett), Enzym mit Bindungstasche als Schlüssel-Schloss-Bild, ASS-Teilchen geladen/ungeladen an der Membran.
- **Symbol:** Reaktionsgleichung mit Summenformeln, Massenbilanz, Konzentrations-Zeit-Kurve mit Fenster, Formel c(t) (vertieft).

## Ansichten (mode)

- **Vom Weidenbaum zur Tablette** (`synthese`, Standardansicht): Zeitleiste oben mit drei Kacheln: Weidenrinde (Salicin, seit der Antike gegen Schmerzen) → Salicylsäure (wirksam, aber stark bitter und magenreizend) → Acetylsalicylsäure (1897 in reiner Form hergestellt, verträglicher). Antippen zeigt die Strukturformel mit farbig markierten Gruppen.
  - Versuch: Salicylsäure (Regler 1,0–5,0 g) + Essigsäureanhydrid im Überschuss, Wasserbad, Phosphorsäure als Katalysator; „Reaktion starten“ (primär) lässt die Kristalle ausfallen. Regler „Umsatz“ (50–100 %) steht für unvollständige Reaktion.
  - Gleichung: C₇H₆O₃ + C₄H₆O₃ → C₉H₈O₄ + C₂H₄O₂ mit Molmassen (vertieft) und Massenbilanz; theoretische Masse ASS, eingestellte Ausbeute, Atomökonomie 75,0 %.
  - Reinheitsprobe: drei Reagenzgläser mit Eisen(III)-chlorid: Salicylsäure (violett), Produkt (Farbe aus Rest-Salicylsäure berechnet), reine ASS (gelblich, keine Violettfärbung). Erst vermuten: „Färbt sich das Produkt violett?“
  - Auswahl „alte Tablette“: ASS hat sich mit Feuchtigkeit teilweise zersetzt (Essiggeruch); Probe violett.
- **Wirkort und Aufnahme** (`wirkort`):
  - Teil „Enzym“: Cyclooxygenase als Form mit Tasche; Arachidonsäure passt hinein → Prostaglandin (Schmerz, Fieber, Entzündung) und Thromboxan (Blutplättchen verkleben). „ASS geben“ (primär): ASS überträgt die Acetylgruppe auf das Enzym, die Tasche ist dauerhaft verschlossen; Zähler „Prostaglandin gebildet“ sinkt. Hinweis: Neue Enzyme bildet der Körper nach; Blutplättchen können das nicht (Wirkung auf die Gerinnung hält Tage).
  - Teil „Aufnahme“: Weg Magen (pH 1,5) → Dünndarm (pH 6,5) → Blut (pH 7,4). Für jeden Ort Anteil ungeladener ASS-Teilchen (Teilchenbild aus 100 Teilchen, berechnet aus pKs 3,5). Ungeladene Teilchen gehen durch die Membran, geladene nicht. Vertieft: Formel Anteil = 1 / (1 + 10^(pH − pKs)).
  - Karte „Vom Wirkstoff zum Medikament“ (Zeitleiste): Wirkstoffsuche (viele tausend Stoffe) → Labor- und Tierversuche → klinische Studien Phase I (Gesunde, Verträglichkeit), Phase II (wenige Kranke, Dosis), Phase III (viele Kranke, Vergleich) → Zulassung → Beobachtung nach der Zulassung. Dauer etwa 10–15 Jahre; aus etwa 5000–10 000 untersuchten Stoffen wird im Mittel ein Medikament (Größenordnung, vfa).
- **Dosis und Zeit** (`kinetik`): Modellwirkstoff, Tablette zum Einnehmen. Kurve Blutkonzentration (mg/L) gegen Zeit (0–24 h) mit grünem therapeutischem Fenster (wirksam ab 4 mg/L, giftig ab 15 mg/L, Modellwerte).
  - Regler: Dosis je Tablette (250–1500 mg, Schritt 250), Abstand der Einnahme (2–12 h), Zahl der Tabletten (1–6), Halbwertszeit (1–8 h; „Leber und Niere arbeiten langsamer“ verlängert sie), Freisetzung „schnell“ / „verzögert (Retard)“.
  - Erst vermuten (bei Presets „doppelte Dosis“ und „zu früh nachgenommen“): „Wo liegt die Kurve gleich?“ (im Fenster / über der Giftgrenze / unter dem Fenster; eindeutig auswertbar), dann „Einnehmen“ (primär) zeichnet die Kurve. Parameter-Schlüssel der Vermutungen und Zustände: `vk` (Kinetik-Vermutung), `vg` (Synthese-Vermutung), `pt` (Probe), `hr` (Stunden nach der Gabe), `gv` (ASS gegeben).
  - Anzeige: Zeit im Fenster, Höchstwert, Zeit bis zum Höchstwert, Warnung bei Überschreiten der Giftgrenze.
  - Vertieft: c(t) = (F · D / V) · kₐ / (kₐ − kₑ) · (e^(−kₑ·t) − e^(−kₐ·t)), kₑ = ln 2 / t½, Summe über alle Tabletten; Anreicherungsfaktor 1 / (1 − e^(−kₑ·τ)).
- **Üben** (`ueben`): 12 Aufgaben, 6 auf Grundniveau, 6 erhöht.

Schalter „Niveau“ (Einstieg / vertieft) in allen Ansichten außer Üben.

## Interaktion

- Synthese: Kachel der Zeitleiste antippen; Regler Masse Salicylsäure und Umsatz; „Reaktion starten“ (primär), „Neu“; Auswahl Probe (frisches Produkt / alte Tablette); Vermutungsknöpfe violett / nicht violett.
- Wirkort: Teil (Enzym / Aufnahme); „ASS geben“ (primär), „Neu“; Ort im Körper als drei Kacheln.
- Kinetik: Regler wie oben; „Einnehmen“ (primär), „Neu“; Vermutungsknöpfe.
- Alle Zahlen gerundet über `ctx.fmt`; Zeit in h, Konzentration in mg/L.

## Beispiele (presets)

1. Von der Weidenrinde zur ASS (`synthese`)
2. ASS herstellen: 2,0 g Salicylsäure (`synthese`, vertieft)
3. Ist das Produkt rein? Eisen(III)-chlorid-Probe (`synthese`, Umsatz 80 %)
4. Alte Tablette riecht nach Essig (`synthese`, alte Tablette)
5. ASS blockiert das Enzym (`wirkort`, Enzym)
6. Aufnahme im Magen (`wirkort`, Aufnahme, Magen, vertieft)
7. Vom Wirkstoff zum Medikament (`wirkort`, Zeitleiste)
8. Eine Tablette: Kurve und Fenster (`kinetik`, 500 mg)
9. Doppelte Dosis (`kinetik`, 1000 mg, erst vermuten)
10. Zu früh nachgenommen (`kinetik`, 500 mg alle 2 h, 4 Tabletten)
11. Richtig dosiert: 500 mg alle 6 h (`kinetik`, 4 Tabletten)
12. Retardtablette (`kinetik`, verzögert)
13. Niere arbeitet langsamer: Halbwertszeit 6 h (`kinetik`, 500 mg alle 6 h)

## Aufgaben

Grundniveau:
1. Welche funktionellen Gruppen hat ASS, welche zusätzlich Salicylsäure? (Antwortauswahl)
2. Warum wurde Salicylsäure zu ASS verändert? (Auswahl: besser verträglich für den Magen)
3. Ein Produkt färbt Eisen(III)-chlorid-Lösung violett. Was folgt? (Auswahl: es enthält noch Salicylsäure)
4. Kurve lesen: Wann ist der Höchstwert erreicht, wie lange liegt die Konzentration im Fenster? (Zahl, Toleranz)
5. Nach einer Halbwertszeit ist die Hälfte abgebaut. Wie viel Prozent sind nach drei Halbwertszeiten noch da? (12,5 %)
6. Ordne die Stufen der Medikamentenentwicklung. (Auswahl der richtigen Reihenfolge)

Erhöht:
7. Theoretische Masse ASS aus m g Salicylsäure (Zahl, Werte wechseln).
8. Ausbeute in Prozent aus erhaltener Masse (Zahl).
9. Atomökonomie der Synthese (75,0 %).
10. Anteil ungeladener ASS bei pH x (pKs 3,5) in Prozent (Zahl).
11. Anreicherungsfaktor bei Halbwertszeit t½ und Abstand τ (Zahl).
12. Warum führt Verdoppeln der Dosis nicht zu doppelt so langer Wirkung? (Auswahl: Abbau exponentiell, Wirkdauer wächst nur um eine Halbwertszeit; Höchstwert verdoppelt sich und kann die Giftgrenze überschreiten)

## Prüfwerte (von Hand gerechnet)

- Molmassen (C 12,011; H 1,008; O 15,999): Salicylsäure C₇H₆O₃ 138,12 g/mol; Essigsäureanhydrid C₄H₆O₃ 102,09 g/mol; ASS C₉H₈O₄ 180,16 g/mol; Essigsäure C₂H₄O₂ 60,05 g/mol. Gleichung ausgeglichen (C 11, H 12, O 6 je Seite).
- Atomökonomie: 180,16 / (138,12 + 102,09) = 75,0 %.
- 2,00 g Salicylsäure: n = 0,01448 mol → m(ASS, theoretisch) = 2,609 g; erhalten 2,10 g → Ausbeute 80,5 %.
- Anteil ungeladene ASS (pKs 3,5): Magen pH 1,5 → 99,0 %; Dünndarm pH 6,5 → 0,10 %; Blut pH 7,4 → 0,013 %.
- Modellwirkstoff: V = 40 L, F = 1, kₐ = 1,5 h⁻¹ (schnell) bzw. 0,4 h⁻¹ (Retard), t½ = 2 h (kₑ = 0,347 h⁻¹).
  - 500 mg einmal: Höchstwert 8,05 mg/L nach 1,27 h; im Fenster (≥ 4 mg/L) von 0,27 h bis 4,02 h, also 3,7 h.
  - 1000 mg einmal: Höchstwert 16,1 mg/L, über der Giftgrenze 15 mg/L.
  - Anreicherungsfaktor: t½ 2 h, τ 4 h → 1,33; t½ 2 h, τ 2 h → 2,0.
- Nach drei Halbwertszeiten 12,5 %.

## Verwendete Kern-Bausteine und Tabellenwerte

- `molarMass`, `parseEquation`, `checkBalance`, `formulaText`, `equationText` aus `src/sim-core/chem`.
- pKs ASS 3,5 (Literatur 3,5; Salicylsäure 3,0); Schmelztemperaturen ASS 136 °C, Salicylsäure 159 °C (nur Lernmaterial).
- Pharmakokinetik: Ein-Kompartiment-Modell mit Aufnahme erster Ordnung (Bateman-Funktion), Werte als Modell gekennzeichnet.

## Modellgrenzen, die genannt werden

- Der Modellwirkstoff ist erfunden; Fenstergrenzen, Volumen und Halbwertszeit sind runde Modellwerte. **Die Simulation ist keine Dosierungshilfe.** Dosierung immer nach Packungsbeilage oder ärztlicher Anweisung.
- Ein-Kompartiment-Modell: Der Körper wird als ein gut gemischter Raum betrachtet; Verteilung in Gewebe, Bindung an Bluteiweiß und Abbauprodukte fehlen.
- ASS selbst wird im Blut sehr schnell (Minuten) zu Salicylsäure abgebaut, die weiter wirkt; deshalb nutzt die Kurve einen Modellwirkstoff statt ASS.
- Aufnahme: Ungeladene Teilchen gehen leichter durch Membranen; tatsächlich wird wegen der großen Oberfläche der größte Teil im Dünndarm aufgenommen.
- Das Enzymbild ist ein Schlüssel-Schloss-Modell, keine echte Struktur.

## Sicherheit

- Synthese nur durch die Lehrkraft oder unter Aufsicht: Essigsäureanhydrid ist ätzend und reizt die Atemwege (Abzug, Schutzbrille, Handschuhe); Phosphorsäure ist ätzend. Eisen(III)-chlorid-Lösung reizt Haut und Augen.
- Selbst hergestellte ASS wird nie eingenommen.
- Medikamente nur nach Packungsbeilage oder ärztlicher Anweisung; ASS sollen Kinder und Jugendliche bei fieberhaften Erkrankungen nur auf ärztliche Anweisung nehmen (Reye-Syndrom).

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. „Doppelte Dosis wirkt doppelt so gut und doppelt so lange.“ → Der Höchstwert verdoppelt sich und überschreitet die Giftgrenze; die Wirkdauer wächst nur um etwa eine Halbwertszeit.
2. „Wenn es noch nicht wirkt, nehme ich gleich die nächste Tablette.“ → Bei zu kurzem Abstand steigt die Kurve von Gabe zu Gabe (Anreicherung) bis über die Giftgrenze.
3. „Ein Naturstoff ist immer verträglicher.“ → Salicylsäure aus der Weidenrinde reizt den Magen stark; ASS wurde gerade deshalb hergestellt (hat aber auch Nebenwirkungen).
4. „Der Wirkstoff wandert gezielt dorthin, wo es weh tut.“ → Der Wirkstoff verteilt sich mit dem Blut im ganzen Körper; er wirkt dort, wo das Enzym arbeitet.
5. „Alte Tabletten sind nur etwas schwächer, sonst gleich.“ → ASS zersetzt sich mit Feuchtigkeit zu Salicylsäure und Essigsäure: Essiggeruch, violette Eisen(III)-chlorid-Probe.

## Bilder (Abschnitt 4.1)

| Schlüssel | Datei | Größe | Hintergrund | Gezeichnet darüber |
|---|---|---|---|---|
| `weidenrinde` | `weidenrinde.webp` (neu) | 384 × 384 | transparent | – |
| `kristalle` | `ass-kristalle.webp` (neu) | 384 × 384 | transparent | – |
| `tablette` | Kopie aus `src/assets/sims/wachstumsmodelle/tablette.webp` | wie dort | transparent | – |

Prompts (Standard-Anhang „isolated on a fully transparent background (real alpha channel), soft even studio light, photorealistic, no text, no numbers, no logos, no brand marks, no labels“):
- `weidenrinde`: “a few curled strips of dried willow bark with grey-brown outer surface and light inner side, lying loosely together, seen slightly from above”
- `ass-kristalle`: “a small heap of fine white needle-shaped crystals on a clear glass watch glass, seen slightly from above”

Gezeichnet bleiben: Reagenzgläser mit berechneter Farbe, Becherglas mit Wasserbad, Strukturformeln, Enzymbild, Teilchen an der Membran, Kurven. Titelbild (Runde 17 Nr. 51, eingebaut als `src/assets/vorschau/arzneimittel.webp`): Weidenzweig mit Rinde neben weißen Tabletten und einem Reagenzglas mit violetter Lösung.
