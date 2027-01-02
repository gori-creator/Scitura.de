# Gentechnik: Anwendungen (gentechnik-nutzen) – Biologie Nr. 53, gebaut 02.01.2027

Klassenstufen: 9–13 · Voraussetzung: `proteinbiosynthese`. Verweise: `gentechnik` (PCR, Schneiden, Gel), `blutzucker`, `selektion`, `mutation`.

**Abgrenzung:** Restriktionsenzyme, PCR und Gelelektrophorese werden nur benutzt, nicht erklärt.

## Lernziele

1. Den Weg vom menschlichen Insulin-Gen zum Medikament aus Bakterien beschreiben.
2. Die Genschere CRISPR/Cas9 erklären: Leit-RNA, Erkennungsstelle, Schnitt, Reparatur.
3. Erklären, wie Bt-Mais wirkt und warum Schädlinge resistent werden können.
4. Am Goldenen Reis zeigen, wie ein Stoffwechselweg ergänzt wird.
5. Belege, Wertungen und offene Fragen trennen und eine eigene Abwägung begründen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Nur gentechnisch veränderte Pflanzen enthalten Gene. | Auch unveränderter Mais und Reis tragen viele Tausend Gene. |
| Die Genschere schreibt beliebige neue Gene. | Sie schneidet; was danach geschieht, macht die Reparatur der Zelle. |
| Insulin aus Bakterien enthält Bakterien. | Reinigung im Bioreaktor-Weg. |
| Gentechnik ist immer gut oder immer schlecht. | „Abwägen“: je Fall andere Argumente. |

## Ansichten (`mode`)

1. **Insulin aus Bakterien** (`insulin`; `prom` ohne/mensch/bakterium, `gen` ohne/introns/cdna, `res`, `s` 1–4): drei Bauteile für den Plasmidring wählen; falscher Aufbau gibt kein Insulin, der Grund steht beim passenden Schritt.
2. **Genschere** (`cas`; `pos` 0–40, `cut`, `rep` fehler/vorlage, `seed`): Cas9 mit Leit-RNA über die DNA schieben; Schnitt nur bei passender Stelle neben NGG; Reparatur, darunter die Aminosäuren vorher und nachher. Bei `pos` = 39 steht ein PAM ohne passende Stelle.
3. **Bt-Mais und Resistenz** (`bt`; `z` Anteil Ausweichfläche, `g` Generation): Feld mit Raupen, Häufigkeit des Resistenz-Allels, Vergleichskurve für 5 %.
4. **Goldener Reis** (`reis`; `e1`, `e2`): Kette im Reiskorn mit zwei fehlenden Enzymen; erst beide zusammen färben das Korn.
5. **Abwägen** (`abw`; `fall` soja/mais/reis/therapie, `c` Karte, `k` Einordnung): je Fall sechs Karten, vier Belege und zwei Wertungen; antippen statt ziehen. Keine Punktzahl, kein Ergebnis.
6. **Üben** (`ueben`): 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Humaninsulin aus *E. coli*: erste Zulassung Oktober 1982 (FDA); vorher Insulin aus Bauchspeicheldrüsen von Schwein und Rind.
- Cas9 schneidet etwa 3 Basenpaare vor dem PAM NGG (mehrere Fachartikel; einzelne Arbeiten finden leicht versetzte Schnitte). Erste Therapie mit CRISPR/Cas9 seit 2023 zugelassen, bei Sichelzellkrankheit (FDA).
- 147 Studien zu veränderten Nutzpflanzen: im Mittel 37 % weniger Pflanzenschutzmittel, 22 % mehr Ertrag; bei Insektenresistenz mehr, je Region sehr verschieden (Klümper und Qaim 2014). Andere Feldversuche fanden keinen gesicherten Mehrertrag (Sachsen 2006–2009).
- Goldener Reis 2: höchstens 37 µg Carotinoide je g, davon bis 31 µg Beta-Carotin (Paine 2005, Wikipedia). Zulassung und Nutzen umstritten.

Nachgeschlagen (Suchergebnisse, 02.01.2027):

- Insulin: A-Kette 21, B-Kette 30 Aminosäuren (51 · 3 = 153 Basen), Proinsulin 86.
- Leit-RNA 20 Basen, Schnitt 3 Basenpaare vor NGG, Reparatur ohne oder nach Vorlage (PMC3969860).
- Goldener Reis: Enzym 1 (Phytoen-Synthase) aus Mais, Enzym 2 (`crtI`) aus einem Bakterium, letzter Schritt durch reiseigene Enzyme (PubMed 15793573, PMC196593). Große Verluste an Beta-Carotin beim Lagern (PubMed 30583442).
- Bt-Mais: mit hoher Dosis und 5–20 % Ausweichfläche über 20 Jahre kaum Resistenz beim Maiszünsler (PMC6890797).
- Herbizidresistente Soja: Bericht der National Academies 2016 (Beitrag zum Ertrag, resistente Unkräuter, kein schlüssiger Beleg für Umweltschäden).
- Gentherapie bei Sichelzellkrankheit: 29 von 30 Behandelten mindestens ein Jahr ohne schwere Schmerzkrisen, vorher starke Chemotherapie, 15 Jahre Nachbeobachtung (fda.gov).

**Noch zu prüfen:** Die Karten zum Abwägen sind kurz gefasst; eine Lehrkraft sollte Auswahl und Ausgewogenheit lesen. Start 1 % und Überleben 2 % im Resistenzmodell sind Modellwerte.

**Probe Genschere:** Ziel GATTACAGCTTGACCTAAGC, dahinter TGG: Schnitt nach Base 17 (…CCTA|AGC). Verlust von 1 oder 2 Basen verschiebt das Raster, von 3 nicht.

**Modell Resistenz:** Allel q, Startwert 0,01; Fitness auf Bt-Mais: resistent 1, mischerbig 0,02, empfindlich 0; auf der Ausweichfläche alle 1. Generationen bis q ≥ 0,5: z = 5 %: 6; 20 %: 18; 50 %: 62.

## Grenzen und Ton

Ohne Wertung durch die Simulation. Argumente beider Seiten in jedem Fall. Keine Firmen- und Ländernamen in den Lerntexten, keine Aussage zur Behandlung Einzelner.

## Bilder

Eingebaut: insulin, bioreaktor in 1; maispflanze, maiszuensler in 3; reis-weiss, reis-golden in 4; sojabohnen, maispflanze, reis-golden, mikropipette (aus `gentechnik`) in 5; mehrere davon in den Aufgaben. Offen: `naehrboden-kolonien` (Wunschliste Runde 239), bis dahin gezeichnet. Titelbild bestellt (P61).
