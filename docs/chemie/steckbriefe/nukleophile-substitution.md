# Nukleophile Substitution (nukleophile-substitution) – Schwerpunkt

Klassenstufen: 11–13 (typischer Jahrgang 12) · Länder: 13 (alle außer BW, MV, ST; Thema `mech-sn` in `docs/lehrplaene/CHEMIE-UEBERSICHT.md`) · Niveau: überwiegend eA/LK (10 Länder), verbindlich in HE (GK: Reaktionstyp mit Gleichungen) und SH (Mechanismen allgemein), Wahl in RP

Lehrplanbezug (Auszug, Fundstellen aus der Übersicht):
- BY C12 5 (nur erhöht): nukleophile Substitution an Halogenalkanen
- BE/BB 3.2.2 (LK): Alkohole aus Halogenalkanen – Mechanismus SN
- HE Q1.2: Reaktionstyp mit Gleichungen (GK); LK: SN1/SN2 mit induktiven und sterischen Effekten
- NI Q.5.1 (eA), NW Q.3.5 (SN erster und zweiter Ordnung), HB Q 1.3 (SN1 und SN2)
- SL G.4 (SN1 oder SN2 exemplarisch), SN LK LB 2 (SN1), TH 4.1.6.3 (eA, SN1)
- HH Q 1.2 (nur Fachbegriffe Carbokation, Nucleophil), RP 8.6 (LK Wahl), SH QP6.1 (allgemein)

## Lernziele

1. Den SN2-Mechanismus (Brommethan bzw. Bromethan mit Hydroxid-Ionen) als Ein-Schritt-Reaktion mit Rückseitenangriff, Übergangszustand und Umklappen des „Regenschirms“ formulieren.
2. Den SN1-Mechanismus (2-Brom-2-methylpropan mit Wasser) in Teilschritten formulieren: langsame Heterolyse zum Carbokation, Angriff des Nucleophils, Deprotonierung.
3. Nucleophil, Elektrophil (δ+-C-Atom) und Abgangsgruppe benennen und begründen.
4. Aus Messreihen das Geschwindigkeitsgesetz ableiten: SN2 zweiter Ordnung v = k · c(RX) · c(Nu⁻), SN1 erster Ordnung v = k · c(RX); den geschwindigkeitsbestimmenden Schritt erkennen.
5. (eA) Begründen, welcher Weg bevorzugt ist: sterische Hinderung (SN2) gegen Stabilität des Carbokations durch +I-Effekte (SN1); Einfluss von Abgangsgruppe, Nucleophil und Lösemittel.
6. (eA) Stereochemie: Walden-Umkehr bei SN2 ((R) → (S)), Racemat bei SN1.
7. Die Silbernitrat-Probe deuten: Fällung von Silberhalogenid zeigt freigesetzte Halogenid-Ionen; Reihenfolge der Fällung aus Abgangsgruppe und Substrat erklären.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Das Nucleophil greift dort an, wo das Brom sitzt (Vorderseite).“** In der Mechanismus-Ansicht nähert sich das Hydroxid-Ion von der Rückseite; die Ansicht „Stereochemie“ zeigt, dass nur so die Konfiguration umklappt. Wählt man den Angriff von vorn, kommt die Rückmeldung, warum er nicht geht (Abstoßung durch die freien Elektronenpaare des Broms, kein freies σ*-Orbital auf dieser Seite).
2. **„Der Übergangszustand ist ein Zwischenprodukt, das man fassen könnte.“** Bei SN2 zeigt das Energieprofil nur ein Maximum und kein Minimum; in Schritt 2 steht statt einer Gleichung der Hinweis, dass es keine Zwischenstufe gibt. Bei SN1 ist das Carbokation ein Minimum.
3. **„Wenn das Nucleophil mitreagiert, steht es immer im Geschwindigkeitsgesetz.“** In der Ansicht „Kinetik“ ändert die Verdopplung von c(OH⁻) bei SN1 die Anfangsgeschwindigkeit nicht, obwohl OH⁻ verbraucht wird: Es reagiert erst nach dem langsamen Schritt.
4. **„Tertiäre Halogenalkane reagieren langsamer, weil sie größer sind.“** Das gilt nur für SN2. Die Ansicht „Einflüsse“ zeigt beide Wege getrennt: Bei SN1 reagieren tertiäre Halogenalkane am schnellsten, bei SN2 am langsamsten.
5. **„Der Niederschlag mit Silbernitrat zeigt das Halogenalkan an.“** Halogenalkane sind kovalent gebaut und fällen nichts; erst die bei der Substitution frei werdenden Halogenid-Ionen bilden mit Ag⁺ den Niederschlag (Zoom auf die Teilchen).
6. **„Aus (R) wird bei SN2 (S), weil das Nucleophil eine andere Priorität hat.“** Die Umkehr ist räumlich (Regenschirm); im Beispiel bleibt die Reihenfolge der Prioritäten gleich, deshalb ändert sich hier auch der Buchstabe. Die Simulation bestimmt R/S aus den Koordinaten und zeigt den Weg.

## Ebenen (alle drei, gekoppelt)

- **Stoff:** Reagenzgläser mit Halogenalkanen in ethanolischer Silbernitrat-Lösung; Trübung (AgCl weiß, AgBr gelblich, AgI gelb), Stoppuhr, Wasserbad. Polarimeter in der Stereo-Ansicht (Drehsinn vorher und nachher).
- **Teilchen:** räumliches Modell des Substrats mit Nucleophil und Abgangsgruppe; Regenschirm-Umklappen; planares Carbokation mit Angriff von beiden Seiten; Zoom auf Ag⁺ und X⁻ im Versuch.
- **Symbol:** Valenzstriche, Elektronenpaar-Pfeile, Partialladungen, Teilgleichungen mit Bilanz, Energieprofile (ein bzw. zwei Maxima), Geschwindigkeitsgesetze und Konzentrations-Zeit-Diagramme.

## Ansichten (mode)

1. **Mechanismus** – Reaktion wählbar: Brommethan + OH⁻ (SN2), Bromethan + OH⁻ (SN2, Alkohol aus Halogenalkan, BE/BB), 2-Brom-2-methylpropan + H₂O (SN1). Je vier Schritte mit Pfeilen, δ+/δ−, Bilanz und Energieprofil, in dem der aktuelle Schritt markiert ist; das räumliche Modell bewegt sich mit.
2. **Kinetik** – Weg SN1/SN2 (über das Substrat), Regler c₀(RX) und c₀(OH⁻); c(RX)-t-Diagramm (Kern `integrate`), Anfangsgeschwindigkeit gegen c(OH⁻) und gegen c(RX) mit Messpunkt, Verdopplungs-Tabelle, Halbwertszeit.
3. **Einflüsse (eA)** – Substrat (Methyl, primär, sekundär, tertiär), Abgangsgruppe (Cl, Br, I), Nucleophil (OH⁻, CN⁻, H₂O), Lösemittel (protisch, aprotisch): Ansicht von der Rückseite (sterische Hinderung), Carbokation mit +I-Pfeilen, Balken für die relative Geschwindigkeit beider Wege (logarithmisch), Anteil SN1/SN2 im Modell und Produkt.
4. **Stereochemie (eA)** – (R)-2-Brombutan mit OH⁻: SN2 mit Walden-Umkehr → (S)-Butan-2-ol; SN1 über das planare Kation → Racemat. Angriff von hinten oder vorn wählbar (SN2), R/S aus den Koordinaten, Polarimeter mit Drehsinn.
5. **Versuch** – Silbernitrat-Probe: Reihe „Abgangsgruppe“ (1-Chlor-, 1-Brom-, 1-Iodbutan, 2-Brom-2-methylpropan) oder Reihe „Substrat“ (1-Brombutan, 2-Brombutan, 2-Brom-2-methylpropan); Stoppuhr, Wasserbad an/aus, Zeit bis zur Trübung, Zoom auf die Teilchen.
6. **Üben** – 14 Aufgaben auf zwei Niveaus.

Einfache Ansicht: Mechanismus SN2 und SN1 ohne Stereochemie, Kinetik ohne Halbwertszeit, Versuch. Vertiefte Ansicht schaltet Einflüsse, Stereochemie, Zahlenwerte und Halbwertszeit frei.

## Interaktion

- Schritt vor/zurück; Tippen auf einen Schritt springt dorthin; Tippen auf das Energieprofil erklärt Maximum bzw. Minimum.
- Kinetik: Regler c₀(RX), c₀(OH⁻); Tippen auf „Verdoppeln“ für RX oder OH⁻ zeigt den neuen Messpunkt.
- Einflüsse: vier Auswahlen, Tippen auf die Balken erklärt den Beitrag.
- Stereo: Abspielen, Angriffsseite, Weg SN1/SN2.
- Versuch: Start/Neu ansetzen, Wasserbad, Reihe, Tempo; Tippen auf ein Reagenzglas zoomt auf die Teilchen.

## Beispiele (presets, ≥ 8)

1. Brommethan + OH⁻: Rückseitenangriff
2. Übergangszustand im Blick
3. Bromethan → Ethanol
4. tert-Butylbromid in Wasser: SN1
5. Carbokation als Zwischenstufe
6. Kinetik: SN2 zweiter Ordnung
7. Kinetik: SN1 – OH⁻ ohne Einfluss
8. Sekundäres Substrat: Lösemittel entscheidet
9. Tertiär + Wasser: SN1
10. Walden-Umkehr
11. Racemat bei SN1
12. Silbernitrat: Abgangsgruppen
13. Silbernitrat: Substrate im Vergleich

## Aufgaben (≥ 10, zwei Niveaus)

Grundniveau:
1. Welches Teilchen ist das Nucleophil? (Auswahl)
2. Welches Teilchen ist die Abgangsgruppe? (Auswahl)
3. Produkt aus Bromethan und Natronlauge (Name).
4. In wie vielen Schritten verläuft SN2?
5. Welches Halogenalkan fällt mit Silbernitrat zuerst?
6. Welches Substrat reagiert bevorzugt nach SN1?

Erhöhtes Niveau:
7. Anfangsgeschwindigkeit nach v = k · c(RX) · c(OH⁻) berechnen.
8. SN1: Faktor, um den v steigt, wenn c(OH⁻) verdoppelt wird.
9. SN2: Faktor, wenn beide Konzentrationen verdoppelt werden.
10. Konfiguration des Produkts aus (R)-2-Brombutan bei SN2.
11. Drehwinkel des Produktgemischs bei SN1 an einem chiralen Substrat.
12. Halbwertszeit einer SN1-Reaktion aus k.
13. Warum ist Iodid die bessere Abgangsgruppe als Chlorid?
14. Konzentration des Halogenalkans nach einer Zeit t (erste Ordnung).

Jede Aufgabe mit Lösungsweg; Rechenaufgaben mit Toleranz.

## Prüfwerte (von Hand gerechnet)

Modellwerte der Kinetik (gekennzeichnet): k(SN2, Brommethan + OH⁻) = 0,05 L/(mol·s); k(SN1, 2-Brom-2-methylpropan) = 0,02 1/s.

1. SN2, c(RX) = 0,10 mol/L, c(OH⁻) = 0,20 mol/L: v₀ = 0,05 · 0,10 · 0,20 = **1,0 · 10⁻³ mol/(L·s)**
2. SN1: t½ = ln 2 / 0,02 = **34,7 s**
3. SN1: c(RX) nach 50 s bei c₀ = 0,10 mol/L: 0,10 · e⁻¹ = **0,0368 mol/L**
4. SN2 mit c₀(RX) = c₀(OH⁻) = 0,10 mol/L: t½ = 1 / (k · c₀) = 1 / (0,05 · 0,10) = **200 s**
5. Verdopplung: SN2 beide Konzentrationen → v × **4**; SN1 nur c(OH⁻) → v × **1**
6. Konfiguration: (R)-2-Brombutan + OH⁻ (SN2) → **(S)-Butan-2-ol**; aus den Koordinaten bestimmt (Test).
7. Silberhalogenide: AgCl weiß, AgBr gelblich-weiß, AgI gelb; Reihenfolge der Fällung tertiär-Br vor 1-Iod vor 1-Brom vor 1-Chlor (Modell-Zeiten, gekennzeichnet).
8. Alle Teilgleichungen in Atomen und Ladung ausgeglichen (Kern `checkBalance`), die Summe von SN1 gleich der Summe der Teilschritte.

## Verwendete Kern-Bausteine

- Zeichnen: `drawAtom`/`drawSphere` (räumliches Modell), `drawElectronArrow`, `drawPartialBond`, `drawTransitionBrackets`, `drawReactionArrow`, `drawTestTube`, `drawBeaker`, `drawDelta`.
- Rechnen: `parseEquation`/`checkBalance`, `integrate`, `concentrationAt`, `halfLife`.
- Keine Kern-Erweiterung geplant. Falls doch nötig: als eigener `Kern:`-Commit, nur ergänzt.

## Modellgrenzen, die genannt werden

- Die Geschwindigkeitskonstanten und die Zeiten im Silbernitrat-Versuch sind Modellwerte in der richtigen Reihenfolge, keine Messwerte.
- Die relativen Geschwindigkeiten in „Einflüsse“ sind Größenordnungen aus Lehrbuchtabellen (logarithmisch dargestellt). Der Anteil SN1/SN2 ist ein Modell.
- Konkurrenz durch Eliminierung (E1/E2) wird nur genannt (eigene Simulation Nr. 15).
- Bei SN1 entsteht in Wirklichkeit oft ein leichter Überschuss des invertierten Produkts (Ionenpaar); die Simulation zeigt das ideale Racemat und nennt die Abweichung.

## Bilder (QUALITAET-CHEMIE 4.1)

Ablage `src/assets/sims/nukleophile-substitution/`, Prompts in `docs/BILDER.md` (Abschnitt Chemie). Jedes Bild hat eine gezeichnete Ersatzgrafik.

| Schlüssel | Datei | Größe | Hintergrund | Was gezeichnet darüberliegt |
|---|---|---|---|---|
| `abzug` | `abzug.webp` | 1600 × 1000 | deckend | gleiches Bild wie radikalische Substitution; darüber Ständer, Reagenzgläser, Trübung |
| `staender` | `staender.webp` | 1400 × 600 | transparent | gleiches Bild wie elektrophile Addition; die Reagenzgläser werden hineingezeichnet |
| `tropfflasche` | `tropfflasche.webp` | 400 × 800 | transparent | gleiches Bild wie elektrophile Addition (Silbernitrat-Lösung) |
| `wasserbad` | `wasserbad.webp` | 900 × 700 | transparent | Becherglas auf Heizplatte (aus); gezeichnet: Wasser, Dampf, Thermometeranzeige |
| `polarimeter` | `polarimeter.webp` | 1200 × 600 | transparent | Schulpolarimeter von der Seite; gezeichnet: Lichtstrahl, Drehpfeil, Skala |
| Titelbild | `titel.webp` | 1600 × 900 | deckend | Reagenzgläser mit unterschiedlich starker Trübung durch Silberhalogenide |

Gezeichnet bleiben: alle Moleküle, Pfeile, Partialladungen, Energieprofile, Diagramme, Balken, Trübung und Niederschlag, Stoppuhr, Drehwinkel.

## Sicherheit (Lernmaterial)

Halogenalkane sind gesundheitsschädlich, einige stehen im Verdacht, Krebs zu erzeugen; nur im Abzug, Schutzbrille und Handschuhe. Silbernitrat ist ätzend und färbt die Haut. Ethanol ist leicht entzündlich: Wasserbad, keine offene Flamme. Der Realversuch folgt der Gefährdungsbeurteilung der Schule.
