# Endabnahme Chemie vor der Freischaltung

Stand: 15.12.2026, Sitzung D. Geprüft wird jede Chemie-Simulation in `src/simulations/chemie/` (99 Stück) in 15 Paketen, je Paket ein PR nach `main`.

Prüfpunkte je Simulation:

- **Fach:** Zahlen, Gleichungen (Atom- und Ladungsbilanz), Aussagen, Lernmaterial DE/EN, Aufgaben und Lösungen.
- **Darstellung:** jede Ansicht bei 1280 px hell, 1280 px dunkel und 390 px hell. Nichts überlappt, nichts ist abgeschnitten, Teilchen im Kern-Stil (Stil A, `drawAtom`/`drawIon`).
- **Länder-Zuordnungen** (`src/curriculum/lehrplaene/`) und Regeln aus `CLAUDE.md` (Farben über Theme, Texte zweisprachig, Dezimalkomma, `−`).

Stand: **fertig** = ohne Mängel bzw. alle Mängel im PR des Pakets behoben; **Mängel** = offene Punkte, die vor der Freischaltung noch behoben werden sollten (in der Spalte genannt).


## P01 · atombau-und-bindung

<!-- Block P01: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `atombau` | offen | – | – |
| `atomspektren` | offen | – | – |
| `elektronenpaarbindung` | offen | – | – |
| `ionenbindung` | offen | – | – |
| `komplexe` | offen | – | – |
| `massenspektrometrie` | offen | – | – |
| `metallbindung` | offen | – | – |
| `molekuelgeometrie` | offen | – | – |

PR: –


## P02 · atombau-und-bindung

<!-- Block P02: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `nanomaterialien` | offen | – | – |
| `orbitalmodell` | offen | – | – |
| `periodensystem` | offen | – | – |
| `polaritaet` | offen | – | – |
| `radioaktivitaet` | offen | – | – |
| `schalenmodell` | offen | – | – |
| `wasser` | offen | – | – |
| `zwischenmolekulare-kraefte` | offen | – | – |

PR: –


## P03 · chemische-reaktion

<!-- Block P03: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `chemische-reaktion` | offen | – | – |
| `konzentration` | offen | – | – |
| `massenerhaltung` | offen | – | – |
| `molares-volumen` | offen | – | – |
| `nachweise` | offen | – | – |
| `reaktionsgleichung` | offen | – | – |

PR: –


## P04 · chemische-reaktion

<!-- Block P04: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `stoffmenge` | offen | – | – |
| `stoffumwandlung` | offen | – | – |
| `technische-verfahren` | offen | – | – |
| `verbrennung` | offen | – | – |
| `zellatmung-fotosynthese` | offen | – | – |

PR: –


## P05 · kinetik-und-gleichgewicht

<!-- Block P05: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `aktivierungsenergie` | offen | – | – |
| `gleichgewicht` | offen | – | – |
| `haber-bosch` | offen | – | – |
| `katalyse` | offen | – | – |
| `le-chatelier` | offen | – | – |
| `loeslichkeitsprodukt` | offen | – | – |
| `reaktionsgeschwindigkeit` | offen | – | – |

PR: –


## P06 · licht-und-umwelt

<!-- Block P06: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `boden` | fertig | **Bekannter Fehler:** eigenes Sulfat-Ion (Kern-`drawIon`): saurer Regen bringt je Klick 6 H₃O⁺, 2 NO₃⁻ und 2 SO₄²⁻ (Modell, Zähler, Tests, Lernmaterial DE/EN). „Erst vermuten“ bei der Düngung: Ertragskurve und N-Überschuss erst nach der Vermutung. „24 negative Ladungen“ im Dunkelmodus lesbar. Absätze ohne Kürzung. | Länder prüfen: keine Änderung (unsicher). |
| `farbstoffe` | fertig | „Licht der Farbe Orange“ statt „orangees Licht“; typografisches Minus in Lösungen; absorbierte/gesehene Farbe je Farbstoff fest hinterlegt; Erklärung zu Methylorange und Phenolphthalein präzisiert. | – |
| `fotometrie` | fertig | Lambert-Beer-Warnung nur noch bei E > 1,5. λmax-Beschriftung und Farbvergleich am Handy vollständig, nichts überlappt. | KANN: „10^(−E)“ als Text statt Hochzahl. |
| `halbleiter-solarzelle` | fertig | **Bekannter Fehler:** gekürzte Texte am Handy behoben (Absätze schrumpfen bis 11 px, kein „…“, kein stilles Weglassen; Test `chemie-absatz`). Lernmaterial DE/EN: Grenze für Silicium etwa 29–33 %, Laborrekord über 26 %. Kennlinie bei „Licht aus“: „größte Leistung“ liegt nicht mehr unter dem Hinweis. | – |
| `kohlenstoffkreislauf` | fertig | Rückfluss Tiefsee → Oberfläche ergänzt (37 Gt C/a, Netto-Aufnahme 3), Kreislauf damit fast ausgeglichen. pH-Text aus dem Modell (8,02; × 1,46). CO₂-Moleküle im Kern-Stil (`drawAtom`). Gleichungen mit H₃O⁺. Tests und Lernmaterial DE/EN angepasst. | SOLLTE: Pfeile und Zahlen zwischen Pflanzen, Böden und Atmosphäre eng, Pfeil Böden → Atmosphäre kreuzt Kästen. |
| `leuchtmittel` | fertig | **Bekannter Fehler:** gekürzte Texte am Handy behoben (gleiche Absatzregel wie halbleiter-solarzelle). | KANN: Achsenzahlen „800 1000“ eng. |
| `nachhaltigkeit` | fertig | Atomökonomie und E-Faktor am Handy ohne Überlappung, Formel und Rechnung Alu-Recycling vollständig. | – |

PR: –


## P07 · naturstoffe-und-kunststoffe

<!-- Block P07: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `arzneimittel` | offen | – | – |
| `fette` | offen | – | – |
| `kohlenhydrate` | offen | – | – |
| `kunststoffe` | offen | – | – |
| `polykondensation` | offen | – | – |
| `polymerisation` | offen | – | – |
| `proteine` | offen | – | – |
| `tenside` | offen | – | – |

PR: –


## P08 · organische-chemie

<!-- Block P08: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `alkane` | offen | – | – |
| `alkene-alkine` | offen | – | – |
| `alkohole` | offen | – | – |
| `aromatische-substitution` | offen | – | – |
| `benzol-mesomerie` | offen | – | – |
| `carbonsaeuren` | offen | – | – |
| `chiralitaet` | offen | – | – |
| `elektrophile-addition` | offen | – | – |

PR: –


## P09 · organische-chemie

<!-- Block P09: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `eliminierung` | offen | – | – |
| `erdoel` | offen | – | – |
| `isomerie` | offen | – | – |
| `nukleophile-substitution` | offen | – | – |
| `oxidation-alkohole` | offen | – | – |
| `radikalische-substitution` | offen | – | – |
| `veresterung` | offen | – | – |

PR: –


## P10 · redox-und-elektrochemie

<!-- Block P10: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `batterien-akkus` | fertig | Nachgerechnet: 1 g Zn → 0,820 Ah (820 mAh/g). Keine Mängel. | – |
| `brennstoffzelle` | fertig | Nachgerechnet: 330 Zellen × 300 A → 3723 g H₂/h; Kennlinie η = 53 %. Keine Mängel. | – |
| `elektrolyse` | fertig | Ansicht Abscheidung, 390 px: Zeilen der Anodenleiter ragten in den Spaltenkopf „Anode (+): Oxidation“. Behoben: Beschriftungen beginnen unterhalb des Kopfes (`ladder.ts`). | Gleichung „Cu²⁺ + 2 e⁻ → Cu“ wird am Handy von der gestrichelten U_Z-Linie berührt (KANN). |
| `faraday` | fertig | Konsole: negativer Radius in `arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (Rohrkuppe, Abscheidung, Diagrammpunkte); Größenänderung 200–1280 px in allen Ansichten ohne Konsolenfehler. | – |
| `galvanische-zelle` | fertig | Nachgerechnet: ΔG = −212,3 kJ/mol, K ≈ 1,5·10³⁷. Keine Mängel. | – |
| `korrosion` | fertig | Ansicht Kontakt, 390 px: Ionen-Kugel „Fe²⁺“ lag auf dem Metallsymbol „Fe“. Behoben: Ionen steigen über dem Symbol auf (`contact.ts`). | – |
| `metallgewinnung` | fertig | Nachgerechnet: 300 kA, 24 h, 95 % → 2295 kg Al. Keine Mängel. | – |

PR: #734


## P11 · redox-und-elektrochemie

<!-- Block P11: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `nernst` | fertig | Konsole: negativer Radius in `Path2D.arc()` bei Größenänderung. Behoben: Radien mit `Math.max(0, …)` abgesichert (Teilchen-Lupe, Diagrammpunkte). Fachlich nachgerechnet: E(Cu, 0,1 mol/L) = 0,310 V; Konzentrationszelle 0,089 V; Zn/Cu außerhalb Standard 1,189 V. | – |
| `oxidationszahlen` | fertig | Keine Mängel. | – |
| `redox-elektronen` | fertig | Keine Mängel. | – |
| `redoxreihe` | fertig | Ansicht Säure, 1280 und 390 px: die Namen „Zn“ und „Fe“ am Ende der Kurven lagen übereinander. Behoben: dicht liegende Kurvenenden werden auseinandergerückt (`scene-saeure.ts`). | – |
| `redoxtitration` | fertig | Nachgerechnet: Äquivalenzpunkt-Potenzial 1,387 V; Aufgabe 13,19 mL × 0,02 mol/L × 5 × 55,85 = 73,7 mg. Keine Mängel. | – |
| `spannungsreihe` | fertig | Ansicht Reihe, 1280 px: die Plakette „ΔE° = 1,10 V“ verdeckte die Zeilen Sn/Ni/Pb. Behoben: Plakette steht rechts neben den Zeilen (auch vor den Rollen-Pfeilen), die Zeilen bleiben lesbar (`ladder.ts`). | – |

PR: #735


## P12 · saeuren-und-basen

<!-- Block P12: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `kalk` | offen | – | – |
| `leitfaehigkeitstitration` | offen | – | – |
| `neutralisation` | offen | – | – |
| `ph-wert` | offen | – | – |
| `puffer` | offen | – | – |

PR: –


## P13 · energetik / saeuren-und-basen

<!-- Block P13: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `entropie` | offen | – | – |
| `freie-enthalpie` | offen | – | – |
| `hess` | offen | – | – |
| `kalorimetrie` | offen | – | – |
| `rotkohl` | offen | – | – |
| `saeuren-laugen` | offen | – | – |
| `saeurestaerke` | offen | – | – |
| `titration` | offen | – | – |

PR: –


## P14 · stoffe-und-teilchen

<!-- Block P14: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `aggregatzustaende` | fertig | Keine Mängel gefunden; nichts geändert. | – |
| `chromatografie` | fertig | Handy: Link „Schwarzer Filzstift mit Vergleichsstoffen“ umbricht jetzt (`global.css`, Seite 390 px breit statt 404 px). Ansicht Teilchenmodell: Farbstoff-Teilchen als `drawSphere` (Stofffarben bleiben). `blob()` mit Mindestradius, damit `createRadialGradient` nie einen negativen Radius bekommt. Der „still weggefallen“-Fund kam von `gefahrstoffe` (gleiche Texte). | KANN: Legendenpunkte und Gaschromatograf-Punkte sind noch einfache Kreise. |
| `gefahrstoffe` | fertig | `paragraph()` lässt keine Sätze mehr weg: erst enger, dann Schrift bis 11 px, nie „…“. Kennzeichnung: Etikett nimmt nur den Rest der Karte (Text unter dem Etikett wird vorab gemessen), linke Karte breiter; „Wähle Piktogramme …“, H-Sätze und Piktogrammliste stehen jetzt vollständig (Benzin, Brennspiritus, H₂O₂ 30 %). Handy Explosion/Staub: obere Karte niedriger, Zeilen enger, Staub-Text vollständig. Nachgerechnet: NaN₃ 65 g → 37,2 L N₂ (Faktor 1060); Koffein 192 mg/kg · 70 kg = 13,4 g. | KANN: Handy Kennzeichnung zeigt die Kurztexte der H-Sätze (bewusst, ersetzt statt streicht). |
| `kristalle` | fertig | `paragraph()` ohne Weglassen (Lösen, Teilchenbild, Kochsalz abkühlen am Handy vollständig, Schrift ab 11 px). Teilchenbild: Kugeln im Kern-Stil; Kochsalz (vertieft) mit `drawIon` Na⁺ (klein) und Cl⁻ (groß), Legende Na⁺/Cl⁻ statt „Teilchen A/B“. | KANN: Alaun und Zucker sind einheitliche `drawSphere`-Kugeln (kein Molekülbild von KAl(SO₄)₂ bzw. Saccharose). |
| `loesen-diffusion` | fertig | Brom-, Zucker- und Farbstoffteilchen werden bereits mit `drawSphere` im Kern-Stil gezeichnet; keine Änderung nötig. | – |

PR: #730


## P15 · stoffe-und-teilchen

<!-- Block P15: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `luft` | fertig | `paragraph()` lässt keine Sätze mehr weg (erst enger, dann Schrift bis 11 px, nie „…“): Ergebnis-Texte von Kalkwasser (Ausatem-/Zimmerluft) und Kerze (16 % Sauerstoff, kleines/großes Glas) am Handy jetzt vollständig. | KANN: In der Sauerstoff-Anzeige der Kerze liegt die kleine Marke „16 %“ dicht über dem Bogen. |
| `naehrstoffe` | fertig | Handy Traubenzucker-Test: Lupenkreis wird nur so groß, wie neben der Farbskala Platz bleibt (keine Überlappung mehr mit „wenig“/„mittel“); „noch nicht eingetaucht“ steht zweizeilig im Kreis statt abgeschnitten. `paragraph()` ohne Weglassen. Brennwerte nach EU 1169/2011 stimmen (Schokolade 2198 kJ, Apfel 206 kJ). | – |
| `stoffeigenschaften` | fertig | Keine Mängel gefunden; nichts geändert. | – |
| `trennverfahren` | fertig | Keine Mängel gefunden; nichts geändert. | – |

PR: #731


## Zusammenfassung

<!-- wird am Ende ausgefüllt -->
