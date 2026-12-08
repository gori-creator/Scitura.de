# Reaktionsgleichungen aufstellen (reaktionsgleichung) – Standard

Klassenstufen: 7–9 (Formelsprache, Ausgleichen; in allen Ländern im Anfangsunterricht) · Niveau: Sek. I

Abgrenzung: Merkmale der Reaktion in `chemische-reaktion` (Nr. 42), Massenerhaltung und Dalton in `massenerhaltung` (Nr. 43), Stoffmenge und Rechnen mit Gleichungen in `stoffmenge` (Nr. 55), Redoxgleichungen mit Oxidationszahlen in `oxidationszahlen`. Hier: von der Wortgleichung zur ausgeglichenen Formelgleichung, Koeffizient gegen Index, Atombilanz.

## Lernziele
1. Eine Wortgleichung in eine Formelgleichung übersetzen; elementare Gase als zweiatomige Moleküle schreiben (H₂, N₂, O₂, F₂, Cl₂, Br₂, I₂).
2. Atome auf beiden Seiten zählen: Koeffizient × Index, für jedes Element.
3. Eine Gleichung durch Koeffizienten ausgleichen (kleinste ganze Zahlen) – ohne Indizes zu verändern.
4. Erklären, warum die Zahl der Atome, aber nicht die Zahl der Moleküle gleich bleiben muss (Massenerhaltung).

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Zum Ausgleichen darf man die kleinen Zahlen ändern.“** (H₂ + O₂ → H₂O₂) → Ansicht Index: Aus H₂O wird H₂O₂ – ein anderer Stoff (Wasserstoffperoxid) mit anderen Eigenschaften; ebenso O₂/O₃, CO₂/CO.
2. **„Der Koeffizient gilt nur für das erste Atom.“** (2 H₂O = 2 H … ) → Atomzähler: 2 H₂O sind 4 H und 2 O; im Teilchenbild zwei ganze Moleküle.
3. **„Links und rechts müssen gleich viele Moleküle stehen.“** (Vorhersage) → Zähler „Teilchen“ links 3, rechts 2 bei 2 H₂ + O₂ → 2 H₂O, aber Atome gleich.
4. **„Sauerstoff schreibt man als O.“** → Schritt 2 „Formeln“: elementare Gase kommen als Moleküle vor; die Simulation kennt nur O₂.
5. **„Der Pfeil ist ein Gleichheitszeichen, man kann die Seiten vertauschen.“** → Teilchenbild: Atome wandern von links nach rechts und bilden neue Teilchen; „reagiert zu“.

## Ebenen
- **Teilchen:** Kugelmodelle der Moleküle bzw. Formeleinheiten links und rechts, Atome wandern beim Abspielen.
- **Symbol:** Wortgleichung, Formelgleichung mit Koeffizienten, Atombilanz als Tabelle und als Säulen je Element.
- **Stoff:** Namen der Stoffe, Hinweise wie „anderer Stoff“ bei geändertem Index (Wasserstoffperoxid, Ozon, Kohlenstoffmonooxid).

## Ansichten (mode)
1. **Ausgleichen** (`ausgleichen`, animiert) – 15 Reaktionen; Koeffizienten mit Reglern (1–12); Teilchenbild links/rechts, Atombilanz je Element (Säulenpaare, grün/rot); Knöpfe „Reaktion abspielen“ (nur ausgeglichen), „Alle auf 1“, „Lösung zeigen“.
2. **Schritt für Schritt** (`schritte`) – Wortgleichung → Formeln → Atome zählen → Ausgleichen (Weg mit Begründung je Schritt, „kleinstes gemeinsames Vielfaches“).
3. **Koeffizient oder Index?** (`index`) – fünf Paare (H₂O/H₂O₂, O₂/O₃, CO₂/CO, SO₂/SO₃, FeCl₃/FeCl₂); Anzahl n; links n ganze Teilchen, rechts der Stoff mit geändertem Index.
4. **Eigene Gleichung prüfen** (`pruefen`) – Gleichung als Text eingeben; Atombilanz, Hinweis auf Fehler, auf Wunsch ausgeglichene Lösung (Kern `balance`).
5. **Üben** (`ueben`) – 12 Aufgaben, 6 Grund-, 6 erhöhtes Niveau, davon zwei Vorhersage-Aufgaben.

## Interaktion
Auswahl Reaktion, Koeffizienten-Regler, Knöpfe; Schritt-Knöpfe „Weiter“/„Zurück“; Auswahl Paar und Anzahl; Texteingabe der Gleichung, Schalter „Lösung zeigen“.

## Beispiele (presets, ≥ 6)
Knallgas noch nicht ausgeglichen · Knallgas ausgeglichen · Methan verbrennt · Propan · Thermit · Schritte: Aluminiumoxid · Index: Wasser/Wasserstoffperoxid · Index: Sauerstoff/Ozon · Prüfen: eigene Gleichung · Prüfen: Fotosynthese · Üben.

## Aufgaben
- **Grundniveau:** Atome in n Molekülen zählen; fehlender Koeffizient (zwei Edukte, ein Produkt); ausgeglichen ja/nein; richtige Formel für Sauerstoff; Vorhersage Molekülzahl; Index oder Koeffizient (richtige Gleichung wählen).
- **Erhöhtes Niveau:** Koeffizient in Verbrennungsgleichungen (Methan, Propan); Koeffizient bei Oxiden (Fe₂O₃, Al₂O₃); Summe der Koeffizienten; Atome eines Elements auf einer Seite; Vorhersage „Index ändern“; Zersetzungsgleichung.

## Prüfwerte (von Hand gerechnet)
| Gleichung | Koeffizienten |
|---|---|
| H₂ + O₂ → H₂O | 2, 1, 2 |
| CH₄ + O₂ → CO₂ + H₂O | 1, 2, 1, 2 |
| C₃H₈ + O₂ → CO₂ + H₂O | 1, 5, 3, 4 (je Seite 10 O) |
| Al + O₂ → Al₂O₃ | 4, 3, 2 |
| Fe₂O₃ + Al → Fe + Al₂O₃ | 1, 2, 2, 1 |
| N₂ + H₂ → NH₃ | 1, 3, 2 |
| Ag₂O → Ag + O₂ | 2, 4, 1 |
| H₂O₂ → H₂O + O₂ | 2, 2, 1 |
| 6 CO₂ + 6 H₂O → C₆H₁₂O₆ + 6 O₂ | 6, 6, 1, 6 |

## Verwendete Kern-Bausteine
`parseEquation`, `checkBalance`, `balance`, `equationText`, `parseFormula` (formula.ts); `drawAtom`/`readAtomColors`; `subText` für Indizes.

## Modellgrenzen, die genannt werden
- Ionenverbindungen (MgO, NaCl, Al₂O₃) sind als eine Formeleinheit gezeichnet, nicht als Gitter.
- Die Teilchenbilder sind flach; Bindungswinkel nur angedeutet.
- Zustandsangaben (s, l, g, aq) werden beim Ausgleichen nicht gebraucht und nur im Prüfen-Feld gelesen.

## Bilder (Abschnitt 4.1)
Keine Fotos nötig: alles ist Symbol- und Teilchenebene. Titelbild: Wunschliste Runde 16, fortlaufende Nummer (beim letzten Commit).

## Offene Punkte für die Leitung
- Keine.
