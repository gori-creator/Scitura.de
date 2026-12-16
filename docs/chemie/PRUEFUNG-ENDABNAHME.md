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
| `nanomaterialien` | Mängel | Würfel „Erst vermuten“: Platzhalterbalken vor der Vermutung gleich hoch, Überschrift ohne „× 10“ (behoben). Schrift in der Würfelansicht auf mindestens 11 px. | Feste Farben ohne Theme (35 Stellen) und 10-px-Schrift in Gold, Kohlenstoff, Lotus nicht angefasst. Länder prüfen: Sachsen-Anhalt K1.1, Sachsen, Baden-Württemberg ohne Zuordnung (fachlich unsicher). |
| `orbitalmodell` | Mängel | Titel „2p_z“ überlappt nicht mehr den Untertitel (Untertitel tiefer). | MO-Erklärtext bei 390 px abgeschnitten nicht behoben; Schrift 10 px; feste Farbe draw.ts:71. Länder prüfen: MV Kl. 11. |
| `periodensystem` | fertig | Edelgasröhren: Kasten reicht bis unter die Symbole, Röhre bei niedriger Szene verkürzt; Beschriftung bei 1280 hell/dunkel und 390 sichtbar. | Legende „Kategorien“ bei 390 px gekürzt (SOLLTE) nicht behoben. Länder prüfen: Sachsen-Anhalt K2, MV Kl. 8, RP Kl. 11. |
| `polaritaet` | Mängel | Tabelle 390 px: Markierung A/B bei kleinen Zellen klein in die Ecke, überdeckt das Symbol nicht mehr. | Dipolpfeile im Molekül, Strahl-Beschriftung, feste Farben (KANN). |
| `radioaktivitaet` | fertig | Erst vermuten: Sprungkarte ohne Pfeil, Zielkästchen und (N±1, Z±1) bis zur Vermutung; Knöpfe ohne Z bis zur Vermutung; Auswahl fest gemischt (Test ergänzt). I-131: 12,6 % (eine Nachkommastelle), Halbwertszeit und Formel mit 8,02. Positron als ⁰₊₁e. Lernmaterial DE/EN stimmt schon (12,6 %). | Feste Farben in devices.ts/common.ts ohne Kommentar. Länder prüfen: Lehrplanbezug nennt kein Land, nur Saarland ordnet zu. |
| `schalenmodell` | fertig | ohne Änderung nötig (nur kleine Punkte im Befund). | Länder prüfen: Sachsen-Anhalt K2 fehlt. KANN: Etikett Natriumdampflampe, Karte Edelgas Neon bei 390 px, feste Farbe atom.ts:131. |
| `wasser` | Mängel | – | Teilchenstil (flache Kreise, eigener Wasserbaustein statt drawWaterMolecule) nicht umgestellt. Länder prüfen: Niedersachsen, Schleswig-Holstein. |
| `zwischenmolekulare-kraefte` | Mängel | – | Teilchenstil Verdampfen (flache Punkte), Teilladungen bei 390 px, Thermometerzahlen bei 390 px nicht behoben. |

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
