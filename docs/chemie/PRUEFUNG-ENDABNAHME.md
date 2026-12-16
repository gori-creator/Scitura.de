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
| `atombau` | fertig | Ohne MUSS-Befund. SOLLTE/KANN (Kernschild in „Größe“, Massenangabe ¹²C im Grundniveau, Knopfpaare in „Bauen“) nicht angefasst. | Schild „Kern“ in „Größe“ unter den Elektronenpunkten; „m ≈ 12,1 u“ ohne Hinweis „Summe der Teilchen“ im Grundniveau; Knopfpaare in „Bauen“ eng zusammenrücken; Länder: Sachsen-Anhalt K2 prüfen (`atombau`?). |
| `atomspektren` | fertig | Ohne MUSS-Befund. | Länder prüfen: Flammenfärbung in Hamburg 4.2, Bremen E1, Niedersachsen ST.6 nur mit `nachweise` zugeordnet. KANN: Energieschema in „Flamme“ fehlt schmal; Pfeil 4d → 3p läuft über „3d“. |
| `elektronenpaarbindung` | fertig | Behoben: feste Atomfarben `ATOM_COLOR` entfernt; Atome in „Mehrfachbindungen“ und „Stoffe“ jetzt mit `drawAtom` (Theme-Farben, Radius über `ballRadius`), Wasser mit `drawWaterMolecule`. „Stoffe“ 390 px: Kopfzeilen der Vergleichskarten brechen um, Schrift mindestens 11 px, Karten höher. Aufgabe „wasserstoff“: Molekül wird einmal gewählt (DE und EN nennen dasselbe). „Stoffe“ flüssig: Mindestabstand zwischen den Molekülen. | SOLLTE: leere untere Bühnenhälfte in „Bildung“ und „Üben“ bei 1280 px nicht gefüllt (größeres Schalenbild bzw. Formel zur Aufgabe wäre eigene Erweiterung); KANN: Erklärung zu „2 · 4 + 2 · 4 = 16“ in Schritt 5, Abstand „Formel stimmt“ in 390 px. |
| `ionenbindung` | fertig | Behoben: „Formel“ 390 px: Ladungsleiste so hoch, dass die Hinweiszeile nicht mehr über „minus 1“ liegt (`formel.ts`). „Eigenschaften“: Werte der Schmelztemperaturen mit `labelColorOn` statt festem Weiß, gut lesbar auf hellen Balken. | KANN: „+“/„−“ auf Ionen mit festem `#fff` (`atom.ts`, `eigenschaften.ts`, `formel.ts`, `gitter.ts`), nicht über das Theme gelöst. |
| `komplexe` | fertig | Behoben: [CoCl₄]²⁻ ohne Cl-Überlappung: Kugelradien einheitlich 0,75 · `ballRadius` (Cl 0,23), Metall 0,30, Abstand M–Cl 1,1 (Co–Cl 2,28 Å : Co–OH₂ 2,09 Å), Startneigung 25° (`PITCH0` 0,44) für alle Komplexe, neuer Test `komplexe-kugeln` prüft die ganze Drehung. „Aufbau“ 390 px: Modell zwischen Legende und Drehknöpfen, „Gut zu wissen“ vollständig (Bühne höher, `aspectPhone` 0,5). „Ligandenaustausch“ 390 px: Legende einspaltig, Schrift 11,5 px, nichts verdeckt. Aufgabe „Gestalt von [CoCl₄]²⁻“: Begründung über den Platzbedarf der vier großen Chlorid-Liganden (DE, EN). SOLLTE: „+II“ am Zentralion wählt die freieste Ecke; Karte „Sicherheit“ in „Nachweise“ schmal nur, wenn sie ganz passt. | Länder prüfen: Komplexe/koordinative Bindung in NRW Q.3.5, Niedersachsen Q.4.4, Hamburg Q 1.3, Bremen Q 1.2, Sachsen-Anhalt eA3, Berlin/Brandenburg 3.2.6 nicht zugeordnet. KANN: halb verdeckte Kugeln zeigen ein halbes Elementsymbol (hinteres Cl hinter Co, Tiefenhinweis). |
| `massenspektrometrie` | fertig | Behoben: „Fast alle Atome sind ³⁵Cl“ nur noch ab 90 % Hauptisotop; Cl und Mg: „Überwiegend ³⁵Cl (etwa 76 %) …“, „Überwiegend ²⁴Mg (etwa 79 %) …“ (DE, EN). „Isotope“ 390 px: Ergebnis „= 35,453 u“ vor den Summanden, Spektrum und Atomraster niedriger, Bühne höher (`aspectPhone` 0,5), Karte vollständig. „Spektrum lesen“ 390 px: Beschriftung des Basispeaks nicht mehr auf dem Titel. | KANN: „Periodensystem: 35,450 u“ mit dritter Nachkommastelle (`fmt(pse, 3)`). |
| `metallbindung` | fertig | Behoben: spezifischer Widerstand im Kern (`sim-core/chem/data/metals.ts`) für Ag 16, Cu 17,2, Au 22, Al 28, W 55, Fe 100, Pb 210 nΩ·m auf IQB-Werte (Ω·mm²/m × 1000) umgestellt, eigener Commit „Kern: …“. Nachgerechnet: Cu σ = 58,1 MS/m, Ag 62,5, Al 35,7, Fe 10,0; Cu bei 100 °C 22,8 nΩ·m, bei 220 °C 31,1 nΩ·m (Aufgabe 6). Tests (`chem-metalle`, `metallbindung`), Lernmaterial DE/EN und Steckbrief angepasst. Die Tabelle wird nur von `metallbindung` (Widerstand/Leitfähigkeit) benutzt, andere Nutzer rechnen nicht damit. | Die IQB-Werte stammen aus dem Befund (PDF liegt nicht im Repo): bitte stichprobenartig gegenprüfen. Lorenz-Obergrenze im Test `chem-metalle` von 3,1 auf 3,3 · 10⁻⁸ angehoben (Wolfram mit 55 nΩ·m: 3,2 · 10⁻⁸). Länder prüfen: Sachsen LB2 und Hessen E.1 ohne `metallbindung`. SOLLTE: Dichten Fe 7,87 / Ag 10,49 (CRC) statt IQB 7,86 / 10,50 in „Eigenschaften“ und Aufgabe 4. |
| `molekuelgeometrie` | fertig | Ohne MUSS-Befund. | SOLLTE: „Abstoßung“ startet mit leerer Energiekarte bis „Abspielen“; Keilstrichformel im Startzustand mit zwei gestrichelten Bindungen statt der Lehrbuchform. KANN: Beschriftung „NH₃“ im Vergleich liegt auf der gestrichelten Linie. |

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
