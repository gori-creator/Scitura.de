# Löslichkeitsgleichgewicht und Löslichkeitsprodukt (loeslichkeitsprodukt) – Standard

Klassenstufen: 11–13 · Länder: Löslichkeitsgleichgewicht und Löslichkeitsprodukt in 13 Ländern, überall Leistungskurs/eA (`docs/lehrplaene/CHEMIE-UEBERSICHT.md`, Thema `loeslichkeitsprodukt`; nicht gefunden in BW, MV, SH); Pflichtversuche in BE, BB, SN, ST, TH · Niveau: gA (Sättigung, Bodenkörper, dynamisches Gleichgewicht, K_L für Typ AB, Nachweisreaktionen als Fällung), eA (Typ AB₂/A₂B, gleichioniger Zusatz, Fällung über das Ionenprodukt, Mohr)

## Lernziele
1. Sättigung, Bodenkörper und das dynamische Löslichkeitsgleichgewicht beschreiben.
2. Den Ausdruck für K_L aus der Lösungsgleichung aufstellen (Koeffizienten als Exponenten, kein Feststoff).
3. Die Löslichkeit aus K_L berechnen und umgekehrt, für die Typen AB, AB₂ und A₂B (eA).
4. Den gleichionigen Zusatz mit Le Chatelier erklären und die verringerte Löslichkeit berechnen (eA).
5. Mit dem Ionenprodukt Q nach dem Mischen entscheiden, ob ein Niederschlag ausfällt.

## Fehlvorstellungen und wie die Simulation sie widerlegt
1. **„Schwer lösliche Salze lösen sich gar nicht.“** → AgCl: 0,19 mg in 100 mL gelöst, Ionen im Teilchenbild.
2. **„In der gesättigten Lösung passiert nichts mehr.“** → zwei Ionen pendeln ständig zwischen Kristall und Lösung.
3. **„Mehr Bodenkörper = höhere Konzentration.“** → Portion erhöhen: nur der Bodenkörper wächst, c bleibt.
4. **„Kleineres K_L = schlechter löslich“ (auch bei verschiedenen Salztypen).** → Ag₂CrO₄ vs. AgCl (Aufgabe Mohr).
5. **„Bei CaF₂ ist c(F⁻) = s.“** → Karte und Tabelle: c(F⁻) = 2s, K_L = 4s³.
6. **„Beim Mischen zählen die Ausgangskonzentrationen.“** → Aufgabe 6: Konzentrationen nach dem Mischen halbieren.

## Ebenen
- **Stoff:** Becherglas mit Bodenkörper in Stofffarbe, Reagenzglas mit Niederschlag.
- **Teilchen:** Kationen (+) und Anionen (−) im Verhältnis der Formel, 12 Formeleinheiten bei Sättigung, Austausch mit dem Kristall.
- **Symbol:** Lösungsgleichung, K_L-Ausdruck, s, Q, Diagramme lg s über lg c(Zusatz) und lg c(Anion) über lg c(Kation).

Gekoppelt: Portion ↔ Bodenkörper ↔ Balken ↔ Q; Zusatz ↔ Punkt auf der Kurve ↔ Faktor; Konzentrationen ↔ Punkt ↔ Weg zur Grenzlinie ↔ Reagenzglas ↔ ausgefallene Masse.

## Ansichten (mode)
1. **Lösen und Sättigung** (`loesen`, animiert) – Salz (`salt`), Portion lg(m/mg) in 100 mL (`lm`, −3 … 4).
2. **Gleichioniger Zusatz** (`fremdion`) – Anion/Kation (`ion`: `an`/`kat`), lg c(Zusatz) (`lc`, −7 … 0); genaue Kurve, Näherung, Linie „reines Wasser“.
3. **Fällung** (`faellung`) – lg c(Kation) (`la`), lg c(Anion) (`lb`), je −8 … 0; Grenzlinie Q = K_L, Niederschlagsgebiet.
4. **Üben** (`ueben`) – 12 Aufgabenarten, 6 Grund-, 6 erhöhtes Niveau.

## Prüfwerte (tests/loeslichkeitsprodukt.test.ts)
| Größe | Wert |
|---|---|
| s(AgCl) in Wasser | 1,33 · 10⁻⁵ mol/L = 0,191 mg je 100 mL |
| s(AgCl) in 0,01 mol/L Cl⁻ | 1,77 · 10⁻⁸ mol/L (Faktor ≈ 750) |
| s(CaF₂) mit 0,01 mol/L Ca²⁺ | 2,93 · 10⁻⁵ mol/L |
| s(Ag₂CrO₄) > s(AgCl) trotz kleinerem K_L | 6,54 · 10⁻⁵ > 1,33 · 10⁻⁵ mol/L |
| AgCl 10⁻³/10⁻³ mol/L | Q = 10⁻⁶, ausgefallen 14,1 mg in 100 mL |
| PbI₂ 0,01 / 0,0316 mol/L | Q = 10⁻⁵, Rest c(Pb²⁺) = 7,08 · 10⁻⁵ mol/L |

## Quellen und Konventionen
- K_L-Werte bei 25 °C aus dem Chemie-Kern (`sim-core/chem`, Tabelle `SOLUBILITY`), Molmassen aus den Elementdaten.
- Rechnung mit Konzentrationen statt Aktivitäten, ohne Protolyse und Komplexbildung (in Lernmaterial und Grenzen genannt).
- Volumen immer 100 mL; Konzentrationen in der Fällung gelten nach dem Mischen.
- Gleichioniger Zusatz exakt: (m·s + a)^m · (n·s + b)^n = K_L (Bisektion), Fällung über den Rest des begrenzenden Ions.

## Offene Punkte für die Leitung
- keine
