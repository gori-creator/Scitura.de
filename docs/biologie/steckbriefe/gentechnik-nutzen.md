# Gentechnik: Anwendungen (gentechnik-nutzen) – Biologie Nr. 53, Entwurf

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

1. **Insulin aus Bakterien** (`insulin`; `s` Schritt 0–6, `teil`): Gen ohne Introns, Schalter und Resistenzgen in den Plasmidring legen; falscher Aufbau gibt kein Insulin, mit Grund.
2. **Genschere** (`cas`; `pos`, `rep` fehler/vorlage, `seed`): Leit-RNA an der DNA entlangschieben, sie hält nur an passender Stelle neben NGG; Schnitt; Reparatur mit Lücke oder nach Vorlage, darunter die Aminosäuren.
3. **Bt-Mais und Resistenz** (`bt`; `z` Anteil Ausweichfläche, `g` Generation): Feld mit Schädlingen, Häufigkeit des Resistenz-Allels.
4. **Goldener Reis** (`reis`; `e1`, `e2` Enzym 0/1): Kette im Reiskorn mit zwei fehlenden Enzymen; erst beide zusammen färben das Korn.
5. **Abwägen** (`abw`; `fall`, `k` Karten): Karten auf ein Feld „spricht dafür / dagegen / noch offen“ legen, jede ist als Beleg oder Wertung gekennzeichnet. Keine Punktzahl, kein Ergebnis.
6. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Humaninsulin aus *E. coli*: erste Zulassung Oktober 1982 (FDA); vorher Insulin aus Bauchspeicheldrüsen von Schwein und Rind.
- Cas9 schneidet etwa 3 Basenpaare vor dem PAM NGG (mehrere Fachartikel; einzelne Arbeiten finden leicht versetzte Schnitte). Erste Therapie mit CRISPR/Cas9 seit 2023 zugelassen, bei Sichelzellkrankheit (FDA).
- 147 Studien zu veränderten Nutzpflanzen: im Mittel 37 % weniger Pflanzenschutzmittel, 22 % mehr Ertrag; bei Insektenresistenz mehr, je Region sehr verschieden (Klümper und Qaim 2014). Andere Feldversuche fanden keinen gesicherten Mehrertrag (Sachsen 2006–2009).
- Goldener Reis 2: höchstens 37 µg Carotinoide je g, davon bis 31 µg Beta-Carotin (Paine 2005, Wikipedia). Zulassung und Nutzen umstritten.

**Lehrbuchwissen, noch zu prüfen:** Insulin mit 21 und 30 Aminosäuren (51 · 3 = 153 Basen); Leit-RNA 20 Basen; heute meist Herstellung über Proinsulin.

**Probe Genschere:** Ziel GATTACAGCTTGACCTAAGC, dahinter TGG: Schnitt nach Base 17 (…CCTA|AGC). Verlust von 1 oder 2 Basen verschiebt das Raster, von 3 nicht.

**Modell Resistenz:** Allel q, Startwert 0,01; Fitness auf Bt-Mais: resistent 1, mischerbig 0,02, empfindlich 0; auf der Ausweichfläche alle 1. Generationen bis q ≥ 0,5: z = 5 %: 6; 20 %: 18; 50 %: 62.

## Grenzen und Ton

Ohne Wertung durch die Simulation. Argumente beider Seiten in gleicher Zahl und Länge. Keine Firmen- und Ländernamen in den Lerntexten, keine Aussage zur Behandlung Einzelner.

## Bilder

Geliefert (`incoming/gentechnik-nutzen`): insulin, bioreaktor in 1; maispflanze, maiszuensler in 3; reis-weiss, reis-golden in 4; sojabohnen in 5. Vorhanden: mikropipette (`gentechnik`) in 2, reagenzglasstaender (`spannungsreihe`) in 1. Titelbild bestellt (P61).
