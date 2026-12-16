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
| `aggregatzustaende` | offen | – | – |
| `chromatografie` | offen | – | – |
| `gefahrstoffe` | offen | – | – |
| `kristalle` | offen | – | – |
| `loesen-diffusion` | offen | – | – |

PR: –


## P15 · stoffe-und-teilchen

<!-- Block P15: nur der PR dieses Pakets ändert die Zeilen bis zum nächsten Abschnitt. -->

| Simulation | Stand | Befund / behoben | Offen |
|---|---|---|---|
| `luft` | offen | – | – |
| `naehrstoffe` | offen | – | – |
| `stoffeigenschaften` | offen | – | – |
| `trennverfahren` | offen | – | – |

PR: –


## Zusammenfassung

<!-- wird am Ende ausgefüllt -->
