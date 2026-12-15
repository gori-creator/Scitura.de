# Gefahrstoffe und Kennzeichnung (gefahrstoffe) – Standard (Stufe N, schlank)

Klassenstufen: 7–10 · Länder: Rheinland-Pfalz Themenfeld 10 „Gefährliche Stoffe“ (Klasse 10); Piktogramme und Signalwörter kommen in fast allen Ländern schon in Klasse 7 bis 8 vor (Sicherheit im Fachraum) · Niveau: Sek I (gA)

Abgrenzung: Säuren und Laugen als Stoffe: `saeuren-laugen`; Verbrennung und Brandschutz: `verbrennung`; Reaktionsgleichungen: `reaktionsgleichungen`.

**Sicherheit und Jugendschutz (Vorgabe):** Die Simulation erklärt nur, **woran man Gefahren erkennt** und **warum sie bestehen**. Sie enthält keine Herstellung, keine Mengen- oder Mischungsangaben für Sprengstoffe, keine Anleitung zu Giften. Die Explosions-Ansicht rechnet an einem Treibsatz aus dem Alltag (Airbag) und an Energie- und Oberflächen-Überlegungen, nicht an Sprengstoffen. Die LD50-Ansicht rechnet nur Mengen hoch, die in Sicherheitsdatenblättern stehen, und weist ausdrücklich darauf hin, dass der Tierversuchswert nicht auf Menschen übertragbar ist.

## Lernziele
1. Die neun GHS-Piktogramme erkennen und ihre Bedeutung nennen; das Signalwort „Gefahr“ (schwerer) gegen „Achtung“ (leichter) unterscheiden.
2. Haushalts- und Laborstoffe den Piktogrammen zuordnen; erkennen, dass die Konzentration die Kennzeichnung ändert (Wasserstoffperoxid 3 % gegen 30 %) und dass Kochsalz und Speiseessig nicht gekennzeichnet sind.
3. Giftigkeit als LD50 (Menge je kg Körpermasse, bei der die Hälfte der Versuchstiere stirbt) lesen, auf eine Körpermasse hochrechnen und auf einer logarithmischen Skala vergleichen; „Die Dosis macht das Gift“.
4. Verstehen, warum eine Explosion gefährlich ist: aus wenig Feststoff entsteht sehr schnell sehr viel heißes Gas; Verbrennen und Explodieren unterscheiden sich in der **Zeit** (Leistung = Energie : Zeit) und in der **Oberfläche** (Staubexplosion).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Was frei im Haushalt zu kaufen ist, ist harmlos.“** → Benzin, Aceton, Propan und Spiritus tragen Piktogramme; Abflussreiniger (Natriumhydroxid) ist ätzend.
2. **„Je mehr Piktogramme, desto gefährlicher.“ / „Ein Stoff ohne Piktogramm ist ungefährlich.“** → Wasserstoffperoxid 3 % ohne, 30 % mit Kennzeichnung: nicht der Stoff allein, sondern Stoff **und** Konzentration zählen; Kochsalz ist nicht gekennzeichnet und in großen Mengen trotzdem schädlich (LD50-Ansicht: rund 3 000 mg/kg).
3. **„Ein großer LD50 heißt giftig.“ / „Ein Stoff ist giftig oder ungiftig.“** → Je **kleiner** der LD50, desto giftiger; der Balken auf der Log-Skala zeigt Nikotin und Koffein weit links von Salz und Zucker. Auch Kochsalz hat einen LD50: Die Dosis macht das Gift.
4. **„Der Tierwert gilt auch für mich.“** → Hinweis in der Ansicht und Aufgabe: Menschen reagieren oft empfindlicher oder anders; der Wert dient nur dem Vergleich der Größenordnung.
5. **„Explosiv ist, was viel Energie enthält.“** → Benzin enthält je kg etwa zehnmal so viel Energie wie TNT; entscheidend ist, wie schnell sie frei wird (Leistung).
6. **„Feste Stoffe explodieren nicht.“** → Mehlstaub in der Luft: gleiche Masse, 1 000-fache Oberfläche (Zerteilungsgrad).

## Ebenen
- **Stoffebene:** Etikett einer Flasche mit Piktogrammen und Signalwort, Haushaltsprodukte; Balken der Giftigkeit.
- **Teilchenebene:** Gas aus dem Feststoff (Teilchen füllen den Raum), Oberfläche eines zerteilten Würfels.
- **Symbolebene:** GHS-Piktogramme, H-Sätze, 2 NaN₃ → 2 Na + 3 N₂, LD50 in mg/kg, Rechnungen mit Einheiten.

## Ansichten (`mode`)
1. **Kennzeichnung** (`kenn`) – Stoff `st` (12 Stoffe); die neun Piktogramme zum Antippen (`g1` … `g9`, an oder aus), Signalwort `sw` (keines / Achtung / Gefahr); Schalter „Auflösung zeigen“ `ls` zeigt richtige und falsche Piktogramme, das richtige Signalwort, die H-Sätze in einfacher Sprache und die Quelle.
2. **Giftigkeit (LD50)** (`gift`) – Stoff `ds` (8 Stoffe), Körpermasse `kg` (20–100 kg): hochgerechnete Menge in mg, g oder kg; Balken auf logarithmischer Skala (10 bis 100 000 mg/kg) mit den Einstufungsgrenzen; deutlicher Hinweis „Tierversuchswert“; Vergleich mit Alltagsmengen (Teelöffel Salz, Zuckerwürfel, Tassen Kaffee) nur dort, wo das sinnvoll ist.
3. **Explosion** (`boom`) – drei Teile `ex`: **Gasbildung** (`gas`: Airbag-Treibsatz, Masse `m`, Gastemperatur `tg`; Rechnung Stoffmenge, Gasvolumen, Volumen-Faktor; Würfelvergleich Feststoff gegen Gas; Abspielen lässt das Gas in Zeitlupe entstehen), **Verbrennen oder Explodieren** (`zeit`: Stoff `se` Benzin / Zucker / Sprengstoff-Vergleichswert TNT, Zeit der Energiefreisetzung `te` als Zehnerpotenz; Leistung P = E : t auf Log-Skala gegen Glühlampe, Wasserkocher, Auto, Kraftwerk; Abspielen: zwei Zeitbalken laufen) und **Staub** (`staub`: Würfel teilen, Kante `ka`; Oberfläche wächst, Reaktionsfläche mit Sauerstoff).
4. **Üben** (`ueben`) – 12 Aufgabenarten (grundlegend: Piktogramme, Signalwort, Konzentration, LD50 lesen; erhöht: Hochrechnen, Mol und Gasvolumen, Zerteilungsgrad, Leistung).

## Interaktion
Piktogramme und Stoffe antippen, Regler Körpermasse, Masse, Temperatur, Zeit, Kantenlänge; Abspielen in `gas` und `zeit`; Tastatur: alles Antippbare über Tastaturziele.

## Beispiele (`presets`, mindestens 6)
Spiritus, Abflussreiniger, Benzin (vier Piktogramme), Wasserstoffperoxid 3 % gegen 30 %, Kochsalz (keine Kennzeichnung); LD50 Koffein 70 kg, Nikotin, Kochsalz; Airbag; Benzin gegen Sprengstoff-Vergleichswert; Mehlstaub; Üben.

## Aufgaben
Grundniveau (1–6): Bedeutung eines Piktogramms, schwereres Signalwort, Warum trägt H₂O₂ 30 % ein Piktogramm und 3 % keines, welcher Stoff ist am giftigsten (kleinster LD50), Flasche mit Flamme und Ausrufezeichen, Gasflasche.
Erhöhtes Niveau (7–12): Hochrechnung LD50 · Körpermasse, Umrechnung mg → g, Stoffmenge und Gasvolumen aus 2 NaN₃ → 2 Na + 3 N₂, Faktor Gas gegen Feststoff, Oberfläche nach dem Zerteilen, Leistung P = E : t.
Im Lernmaterial zusätzlich sieben Aufgaben mit Links (`_hide=1`).

## Prüfwerte (von Hand gerechnet)

### Kennzeichnung (Einstufung nach CLP-Verordnung (EG) Nr. 1272/2008)
Quelle: Anhang VI der CLP-Verordnung (harmonisierte Einstufung, mit Konzentrationsgrenzen), GESTIS-Stoffdatenbank (IFA); Handelsprodukte und Gemische können je nach Hersteller abweichend gekennzeichnet sein, die Simulation nennt typische Etiketten.

| Stoff | Piktogramme | Signalwort | H-Sätze (Auswahl) |
|---|---|---|---|
| Kochsalz (Natriumchlorid) | keine | keines | – |
| Speiseessig (5 % Essigsäure) | keine | keines | – (unter 10 % Essigsäure nicht eingestuft) |
| Brennspiritus (vergällter Ethanol) | GHS02, GHS07 | Gefahr | H225, H319 |
| Aceton (Nagellackentferner) | GHS02, GHS07 | Gefahr | H225, H319, H336 |
| Benzin (Ottokraftstoff) | GHS02, GHS07, GHS08, GHS09 | Gefahr | H224, H304, H315, H336, H340, H350, H411 (GHS07 wegen H315/H336) |
| Propan (Campinggas) | GHS02, GHS04 | Gefahr | H220, H280 |
| Abflussreiniger (Natriumhydroxid) | GHS05 | Gefahr | H290, H314 |
| Salzsäure 37 % (konzentriert) | GHS05, GHS07 | Gefahr | H314, H335 |
| Wasserstoffperoxid 3 % (Haushalt) | keine | keines | – (unter 5 % nicht eingestuft) |
| Wasserstoffperoxid 30 % (Labor) | GHS05, GHS07 | Gefahr | H302, H318 (GHS05 wegen Augenschäden; hautätzend H314 und brandfördernd erst ab 50 %, Anhang VI) |
| Methanol (Labor) | GHS02, GHS06, GHS08 | Gefahr | H225, H301+H311+H331, H370 |
| Kaliumnitrat (Salpeter) | GHS03 | Achtung | H272 |

GHS01 (explodierende Bombe) steht in der Übersicht, aber bei keinem Stoff der Auswahl: Das sind Sprengstoffe, Munition und pyrotechnische Sätze, die man nicht frei kauft.

Nicht aufgenommen, weil die Kennzeichnung von der Herstellerangabe abhängt: Spülmaschinentabs (je nach Rezeptur GHS05, GHS07 oder GHS08, Achtung oder Gefahr) und Salzsäure 10 % (Reizwirkung nach den Grenzwerten, GHS05 je nach Hersteller wegen H290). Die Simulation erklärt dieses Prinzip im Lernmaterial.

### Giftigkeit: LD50 oral, Ratte (mg/kg Körpermasse)
Quelle: Sicherheitsdatenblätter (Sigma-Aldrich/Merck) und GESTIS; Werte schwanken je nach Quelle um den Faktor 2; als Richtwerte bezeichnet.

| Stoff | LD50 | Hochrechnung 70 kg |
|---|---|---|
| Saccharose (Haushaltszucker) | 29 700 | 2 079 g |
| Kochsalz (Natriumchlorid) | 3 000 | 210 g |
| Ethanol | 7 060 | 494,2 g |
| Paracetamol | 1 944 | 136,1 g |
| Acetylsalicylsäure | 200 | 14 g |
| Koffein | 192 | 13,44 g |
| Nikotin | 55 (Spanne 50–65) | 3,85 g |
| Ascorbinsäure (Vitamin C) | 11 900 | 833 g |

Einstufungsgrenzen akute orale Toxizität (CLP): Kategorie 1 ≤ 5, 2 ≤ 50, 3 ≤ 300, 4 ≤ 2 000 mg/kg; darüber keine Einstufung als akut giftig.
Die amtliche Einstufung eines Stoffs beruht auf mehreren Studien und kann vom gezeigten Einzelwert abweichen (Koffein ist amtlich Kategorie 4, Acetylsalicylsäure in Sicherheitsdatenblättern ebenfalls Kategorie 4 trotz 200 mg/kg); die Simulation nennt bei beiden die Kategorie auf dem Etikett zusätzlich.
Alltagsmengen: Teelöffel Kochsalz ≈ 6 g, Zuckerwürfel ≈ 3 g, Tasse Kaffee ≈ 80 mg Koffein (Richtwerte).
Rechenbeispiel: Koffein 192 mg/kg · 60 kg = 11 520 mg = 11,52 g.

### Explosion
- 2 NaN₃(s) → 2 Na(s) + 3 N₂(g): M(NaN₃) = 65,01 g/mol (22,990 + 3 · 14,007 = 65,011). 65,01 g = 1,000 mol NaN₃ → 1,500 mol N₂.
- Molares Volumen bei 25 °C, 1 bar: V_m = R·T/p = 8,3145 · 298,15 / 10⁵ = 24,79 L/mol → 37,18 L N₂.
- Volumen des Feststoffs: ρ(NaN₃) = 1,846 g/cm³ (CRC Handbook) → 35,2 cm³. Faktor Gas : Feststoff ≈ 1 056. Bei 300 °C (573,15 K): V ∝ T, Faktor ≈ 2 030.
- Treibsatz im Airbag: gebildetes Natrium wird durch weitere Stoffe im Treibsatz gebunden (Natrium ist selbst gefährlich); Füllzeit eines Airbags etwa 30 ms (Richtwert).
- Energie je kg: TNT-Äquivalent definiert als 4,184 MJ/kg; Benzin Heizwert rund 43 MJ/kg (Richtwert); Haushaltszucker Brennwert 17 kJ/g = 17 MJ/kg (Nährwertkennzeichnung). Benzin : TNT ≈ 10,3.
- Leistung P = E : t: 4,184 MJ in 10 µs = 4,184 · 10¹¹ W = 418 GW; 43 MJ in 100 s = 0,43 MW (Annahme: 1 kg Benzin brennt etwa 100 s in einer Wanne). Zeit für Detonation: Weg 0,1 m : Geschwindigkeit 6 900 m/s ≈ 14 µs (Größenordnung 10 µs).
- Zerteilungsgrad: Würfel 1 cm³, Kante 10 mm, Oberfläche 6 cm². Teilt man die Kante durch 10ᵏ, wächst die Oberfläche um 10ᵏ: bei k = 2 (0,1 mm) 600 cm², bei k = 3 (0,01 mm) 6 000 cm² = 0,6 m².

## Verwendete Kern-Bausteine und Tabellenwerte
`drawGhsPictogram`, `GHS_CODES`, `GHS_INFO` (Kern, unverändert), `molarMass`, `parseEquation`/`checkBalance` (Test der Gleichung), `T_STANDARD`, `P_STANDARD`, `GAS_CONSTANT`. Kern-Erweiterungen: keine.

## Modellgrenzen, die genannt werden
- LD50 ist ein Tierversuchswert für **eine** Tierart und einen Aufnahmeweg (oral); Menschen, Kinder, Vorerkrankte können deutlich empfindlicher sein; chronische Schäden und Wirkungen anderer Aufnahmewege zeigt der LD50 nicht.
- Idealgas-Näherung für das Gasvolumen; der Druck in einer Explosion ist viel höher als 1 bar, das Gas heißer (mehrere 1 000 °C).
- Energie- und Zeitangaben sind Größenordnungen, keine Messwerte einer bestimmten Anlage.
- Die Piktogramme sind eine eigene vereinfachte Zeichnung im Stil der CLP-Vorlagen, kein amtliches Etikett.

## Bilder (Abschnitt 4.1)
Zwei Fotos in der Ansicht „Giftigkeit (LD50)“ (Runde 20 Nr. 80 und 81, transparent, Ablage `src/assets/sims/gefahrstoffe/`): `vitamin-c.webp` (Schlüssel `vitc`) und `tabletten-weiss.webp` (Schlüssel `tabletten`, bei Paracetamol und Acetylsalicylsäure), kleines Stoffbild unter dem Warnkasten, nur wenn Platz ist. Keine Fotos von Gefahrstoffen oder Piktogrammen: Piktogramme, Etikett, Balken, Würfel und Gasteilchen sind gezeichnet (Symbole bleiben Code).
Titelbild (Karte, Runde 17 Nr. 48, eingebaut als `src/assets/vorschau/gefahrstoffe.webp`, 1280 × 720, deckend), Motiv für den Prompt-Rahmen aus `docs/VORSCHAUBILDER.md`: *three laboratory bottles standing in a row on a shelf, each with a plain blank label without any text or symbol, a small pair of safety goggles lying in front, nothing else*.

## Quellen
- Verordnung (EG) Nr. 1272/2008 (CLP), Anhang I und VI; Piktogramme und Signalwörter.
- GESTIS-Stoffdatenbank (IFA, DGUV) für Einstufungen und LD50.
- Sicherheitsdatenblätter (Merck/Sigma-Aldrich) für LD50-Werte.
- CRC Handbook of Chemistry and Physics (Dichte NaN₃).
- TNT-Äquivalent: Definition 1 g TNT = 4 184 J.
