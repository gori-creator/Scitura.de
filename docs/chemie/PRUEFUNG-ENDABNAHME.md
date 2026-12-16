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
| `boden` | offen | – | – |
| `farbstoffe` | offen | – | – |
| `fotometrie` | offen | – | – |
| `halbleiter-solarzelle` | offen | – | – |
| `kohlenstoffkreislauf` | offen | – | – |
| `leuchtmittel` | offen | – | – |
| `nachhaltigkeit` | offen | – | – |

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
| `alkane` | fertig | Molekül überdeckt am Handy das Foto der Propangasflasche nicht mehr. | KANN: leere untere Bühne in „Isomere“ (1280). |
| `alkene-alkine` | fertig | Isomeren-Aufgabe fragt jetzt nach offenkettigen Alkinen bzw. Alkenen (Diene waren nicht gezählt). Bindungsenthalpien aus der Kern-Tabelle (C=C 612, C≡C 837 kJ/mol); Aufgaben, Tests, Lernmaterial DE/EN angepasst. | SOLLTE: Bromwasser-Farbe fest (Stofffarbe). |
| `alkohole` | fertig | Molekül überdeckt am Handy Foto und „hydrophil“ nicht mehr. | SOLLTE: feste Farben für Wasser/Heptan im Reagenzglas. |
| `aromatische-substitution` | fertig | **Bekannter Fehler:** Grenzformeln des σ-Komplexes am Handy in einer Zeile, Schrift ≥ 11 px, keine Überlappung. Gekürzte Texte (Mechanismus, Sicherheitshinweis, Modellgrenze) vollständig. Eigene Enthalpie-Tabelle entfernt, Kern-Tabelle: Bromierung −37 kJ/mol (Lernmaterial DE/EN, Steckbrief, Tests). | SOLLTE: Beschriftungen in „Energie“ von der Kurve gekreuzt; Kontrast im Versuch dunkel; feste Stofffarben. |
| `benzol-mesomerie` | fertig | **Bekannter Fehler:** Nummer „4“ im Versuch auf gleicher Höhe wie 1–3, Einleitung am Handy vollständig (Satz zu Glas 4). Gemittelte Formel am Handy groß und lesbar. Br₂ und Wasser im Teilchenbild im Kern-Stil. Handy-Bühne höher. | SOLLTE: Zahlen im Energiediagramm am Handy eng an den Pfeilen; Wärme-Wellen bei Glas 4 schon zu Beginn. |
| `carbonsaeuren` | fertig | pK_S-Schreibweise; Pentansäure „begrenzt löslich“; Lernmaterial abgeglichen. | SOLLTE: Strukturformeln in „Säurestärke“ am Handy klein. |
| `chiralitaet` | fertig | Spiegelbild ist jetzt eine echte Spiegelung. „C*“ nicht mehr von Stäben verdeckt, Schrift ≥ 11 px. Kugeln im Kern-Stil (drawSphere), Beschriftungsfarbe über labelColorOn. | – |
| `elektrophile-addition` | fertig | „Erst vermuten“ (Markownikow) zeigt Energieprofil und Auflösung erst nach der Wahl. Gekürzte Texte (Üben, Konkurrenz-Titel, Versuch, Energie, Stereo) vollständig; Handy-Bühne höher. Lernmaterial DE/EN: Kokosfett ist bei Raumtemperatur fest (im Versuch als flüssig gedacht). | SOLLTE: Ionen in „Konkurrenz“ ohne Ladungsabzeichen; „Ebene des Alkens“ teils verdeckt; Länder prüfen: Baden-Württemberg (unsicher). |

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
| `batterien-akkus` | offen | – | – |
| `brennstoffzelle` | offen | – | – |
| `elektrolyse` | offen | – | – |
| `faraday` | offen | – | – |
| `galvanische-zelle` | offen | – | – |
| `korrosion` | offen | – | – |
| `metallgewinnung` | offen | – | – |

PR: –


## P11 · redox-und-elektrochemie

<!-- Block P11: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `nernst` | offen | – | – |
| `oxidationszahlen` | offen | – | – |
| `redox-elektronen` | offen | – | – |
| `redoxreihe` | offen | – | – |
| `redoxtitration` | offen | – | – |
| `spannungsreihe` | offen | – | – |

PR: –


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
