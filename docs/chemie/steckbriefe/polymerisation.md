# Polymerisation (polymerisation) – Standard

Klassenstufen: 10–13. Qualitativ ab Klasse 10 (Monomer mit C=C-Doppelbindung → Polymer, Strukturausschnitt, Wiederholungseinheit), Mechanismus der radikalischen Polymerisation in der Oberstufe (überwiegend Leistungskurs).
Länder: `mech-radikalpoly` in 15 Ländern (V 4, LK 11; nicht in MV), `kunststoffe` in allen 16 Ländern (Synthese durch Polymerisation überall genannt); Übersicht `docs/lehrplaene/CHEMIE-UEBERSICHT.md`. Pflichtversuche zu Kunststoffen in BE, BB, SN, TH.
Niveau:
- Grundniveau bzw. Sek. I: Monomere mit Doppelbindung, Polymer als Kettenmolekül, Strukturausschnitt und Wiederholungseinheit, Beispiele PE, PP, PVC, PS
- Oberstufe: Mechanismus der radikalischen Polymerisation (Start, Kettenwachstum, Abbruch), Initiator, Polymerisationsgrad aus molarer Masse
- Erhöhtes Niveau bzw. LK: Kettenlängenverteilung, Einfluss von Initiatormenge und Temperatur auf Geschwindigkeit und Kettenlänge (kinetische Kettenlänge), Taktizität, Reaktionsenthalpie aus Bindungsenthalpien

Abgrenzung:
- Radikalische Substitution (Startreaktion, Radikale, Kettenreaktion bei Alkanen): Nr. 12 (`radikalische-substitution`).
- Elektrophile Addition an C=C: Nr. 13 (`elektrophile-addition`).
- Polykondensation und Polyaddition: Nr. 33 (`polykondensation`); hier nur der Vergleich „kein Nebenprodukt“.
- Eigenschaften (Thermoplast, Duroplast, Elastomer) und Recycling: Nr. 34 (`kunststoffe`).

## Lernziele

1. Aus einem Monomer mit C=C-Doppelbindung den Strukturausschnitt und die Wiederholungseinheit des Polymers ableiten und umgekehrt.
2. Den Mechanismus der radikalischen Polymerisation in Start, Kettenwachstum und Abbruch gliedern und mit Halbpfeilen formulieren.
3. Begründen, warum bei der Polymerisation kein Nebenprodukt entsteht (Atombilanz) und warum die Reaktion exotherm ist (eine π-Bindung wird zu einer σ-Bindung).
4. Den Polymerisationsgrad aus der molaren Masse berechnen und erklären, warum ein Kunststoff aus Ketten unterschiedlicher Länge besteht.
5. (eA) Vorhersagen, wie Initiatormenge und Temperatur Geschwindigkeit und mittlere Kettenlänge beeinflussen; Taktizität bei Polypropen unterscheiden.

## Fehlvorstellungen und wie die Simulation sie widerlegt

1. **„Die Doppelbindungen bleiben im Polymer erhalten; die Monomere werden nur aneinandergehängt.“** Im Mechanismus wird jede C=C-Bindung zu zwei C–C-Einfachbindungen; Strukturausschnitt und Wiederholungseinheit haben keine Doppelbindung mehr.
2. **„Der Initiator ist ein Katalysator.“** Der Initiator zerfällt und wird verbraucht; seine Bruchstücke sitzen als Endgruppen an den Kettenenden (im Mechanismus und im Teilchenbild markiert).
3. **„Alle Ketten sind gleich lang.“** Im Teilchenbild brechen Ketten zufällig ab; das Histogramm zeigt eine breite Verteilung, der Polymerisationsgrad ist ein Mittelwert.
4. **„Mehr Initiator ergibt längere Ketten.“** Mehr Radikale bedeuten mehr Abbrüche: Die Reaktion wird schneller, die Ketten werden kürzer (ν ∝ 1/√[I]).
5. **„Wie bei vielen Reaktionen entsteht ein Nebenprodukt (z. B. Wasser).“** Die Atombilanz zeigt: Masse des Polymers = Masse der umgesetzten Monomere; der Vergleich mit der Polykondensation (Nr. 33) wird genannt.
6. **„Polymerisation muss dauernd beheizt werden.“** Δ_rH ≈ −84 kJ/mol je Monomer aus Bindungsenthalpien; nach dem Start läuft die Kette von selbst, die Wärme muss sogar abgeführt werden.

## Ebenen (alle drei, gekoppelt)

- **Stoff:**
  - Reagenzglas mit Styrol und Initiator im Wasserbad; die Flüssigkeit wird zähflüssig und schließlich fest (Kugelfallprobe: eine Stahlkugel sinkt immer langsamer), Temperatur und Zeit.
  - Kunststoffproben der Monomere (PE-Folie, PP-Deckel, PVC-Rohr, PS-Becher, PTFE-Band, PMMA-Platte) als gezeichnete Symbole.
- **Teilchen:**
  - Kettenwachstum im Teilchenbild: Monomere als Kugeln, Radikal-Kettenenden leuchten, Ketten wachsen und brechen ab (Rekombination), Initiatorbruchstücke als Endgruppen.
  - Molekülausschnitt mit Kugel-Stab-Darstellung im Mechanismus.
- **Symbol:**
  - Mechanismus mit Halbpfeilen (Kern `drawElectronArrow`), Strukturformeln von Monomer und Wiederholungseinheit mit Klammern und n
  - Umsatz-Zeit-Kurve, Kettenlängen-Histogramm, Polymerisationsgrad, Δ_rH aus Bindungsenthalpien

## Ansichten (mode)

- **Monomer und Polymer** (`monomer`):
  - Monomer wählen (Ethen, Propen, Vinylchlorid, Styrol, Tetrafluorethen, Methylmethacrylat): Strukturformel, Strukturausschnitt aus 3 oder 4 Einheiten, Wiederholungseinheit mit [ ]ₙ, Name und Kurzzeichen, Verwendung.
  - Polymerisationsgrad n aus gewählter molarer Masse, Masse- und Atombilanz, Δ_rH aus Bindungsenthalpien.
  - eA: Taktizität bei Polypropen (isotaktisch, syndiotaktisch, ataktisch).
- **Mechanismus** (`mech`):
  - Schritt für Schritt: Zerfall des Initiators (Dibenzoylperoxid → 2 Benzoyloxy-Radikale, vereinfacht R–O–O–R → 2 R–O•), Kettenstart, zwei Wachstumsschritte, Abbruch durch Rekombination oder Disproportionierung.
  - Halbpfeile, Radikalpunkte, gebildete und gebrochene Bindungen hervorgehoben; Monomer wählbar.
- **Kettenwachstum** (`kette`):
  - Teilchenbild mit etwa 300 Monomeren, Initiatormenge wählbar; Start lässt Radikale entstehen, Ketten wachsen und brechen ab.
  - Histogramm der Kettenlängen, Zahl der Ketten, mittlerer Polymerisationsgrad, Umsatz.
- **Versuch** (`versuch`):
  - Styrol mit Dibenzoylperoxid im Reagenzglas im Wasserbad: Temperatur und Initiatormenge wählbar, Umsatz-Zeit-Kurve, Kugelfallprobe, mittlere molare Masse.
  - eA: Geschwindigkeit R_p = k_p · [M] · √(f · k_d · [I] / k_t), kinetische Kettenlänge ν = k_p · [M] / (2 · √(f · k_d · k_t · [I])), Vergleichskurve.
- **Üben** (`ueben`): 12 Aufgaben in zwei Niveaus.

## Interaktion

- Monomer und Polymer: Monomer, molare Masse des Polymers, Kettenausschnitt (3 oder 4 Einheiten), Taktizität (eA).
- Mechanismus: Monomer, Schritt vor und zurück, Abbruchart.
- Kettenwachstum: Initiatormenge, Start, Zurücksetzen, Tempo.
- Versuch: Temperatur, Initiatormenge, Zeit; Start, Vergleich mit anderer Initiatormenge.
- Einstieg (ohne eA-Teile) und vertieft.

## Beispiele (presets)

1. Ethen wird zu Polyethen
2. Vinylchlorid wird zu PVC
3. Styrol: Strukturausschnitt und Polymerisationsgrad
4. Taktizität von Polypropen
5. Mechanismus: Start mit dem Initiator
6. Mechanismus: Kettenabbruch durch Rekombination
7. Wenig Initiator: lange Ketten
8. Viel Initiator: viele kurze Ketten
9. Versuch: Styrol im Wasserbad
10. Wärmer: schneller, aber kürzere Ketten

## Aufgaben

**Grundniveau (6):**
1. Welches Monomer gehört zu diesem Strukturausschnitt?
2. Wiederholungseinheit eines Polymers erkennen
3. Polymerisationsgrad aus molarer Masse (z. B. PE mit 28 000 g/mol)
4. Welche Moleküle können polymerisieren? (Doppelbindung nötig)
5. Masse des Polymers aus Masse des Monomers (kein Nebenprodukt)
6. Schritte des Mechanismus ordnen

**Erhöhtes Niveau (6):**
7. Δ_rH aus Bindungsenthalpien
8. Initiator verdoppeln: Faktor für Geschwindigkeit und Kettenlänge
9. Molare Masse aus kinetischer Kettenlänge (Rekombination: P_n = 2ν)
10. Endgruppen: Wie viele Initiatorbruchstücke trägt eine Kette nach Rekombination bzw. Disproportionierung?
11. Taktizität erkennen
12. Umsatz nach einer Zeit (Geschwindigkeitsgesetz erster Ordnung in [M] bei konstantem [I])

## Prüfwerte (von Hand gerechnet)

1. **Δ_rH aus mittleren Bindungsenthalpien:** eine C=C (612) wird zu zwei C–C (je 348): 612 − 2 · 348 = **−84 kJ/mol** je Monomer.
2. **Polymerisationsgrad Polyethen:** M(C₂H₄) = 28,05 g/mol; 28 000 g/mol / 28,05 g/mol = **998**.
3. **Polystyrol:** M(C₈H₈) = 104,15 g/mol; 100 000 g/mol / 104,15 g/mol = **960**.
4. **PVC:** M(C₂H₃Cl) = 62,50 g/mol; Massenanteil Chlor 35,45 / 62,50 = **56,7 %** (gleich im Monomer und im Polymer).
5. **Initiator vervierfacht:** Geschwindigkeit · √4 = **· 2**, kinetische Kettenlänge · 1/√4 = **· ½**.
6. **Masse:** aus 10,0 g Styrol entstehen bei vollständigem Umsatz **10,0 g** Polystyrol.

## Verwendete Kern-Bausteine und Tabellenwerte

- `MEAN_BOND_ENTHALPY` (C=C, C–C), `molarMass`, `parseEquation`/`checkBalance`
- `drawElectronArrow`, `drawReactionArrow`, `drawRadicalDot`, `drawSphere`, `atomColor`
- `drawTestTube`, `drawBeaker`, `drawThermometer`, `arrhenius`, `rk4Step` (Vergleich mit der geschlossenen Lösung)
- Aus Nr. 24 kopiert (eigener Ordner): `common.ts`, `scene-quiz.ts`.
- Keine Kern-Erweiterung geplant.

## Modellgrenzen, die genannt werden

- Kinetik der Styrol-Polymerisation mit gerundeten Literaturgrößen (k_p, k_t, k_d von Dibenzoylperoxid, Ausbeutefaktor f); Gel-Effekt (Selbstbeschleunigung bei hoher Viskosität), Kettenübertragung und Wärmestau fehlen.
- Kugelfallprobe: Viskosität nur qualitativ aus Umsatz und Kettenlänge.
- Teilchenbild: kleine Zahl von Monomeren, Ereignisse zufällig nach den Verhältnissen der Geschwindigkeitskonstanten, nicht maßstäblich; Abbruch nur durch Rekombination.
- Δ_rH aus mittleren Bindungsenthalpien ist eine Schätzung (Literatur für Ethen etwa −93 bis −101, für Styrol etwa −70 kJ/mol).

## Bilder

| Schlüssel | Datei | Größe | deckend/transparent | Herkunft | was gezeichnet darüberliegt |
|---|---|---|---|---|---|
| Titelbild | `src/assets/sims/polymerisation/titelbild.webp` | 1200 × 630 | deckend | neu | – |

Ohne Fotos zeichnet die Simulation alles selbst. Reagenzglas, Wasserbad, Thermometer, Kugel, Kunststoffproben, Teilchen, Formeln und Diagramme sind gezeichnet, weil sie sich mit den Einstellungen ändern.
