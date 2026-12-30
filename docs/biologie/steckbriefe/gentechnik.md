# PCR und Gelelektrophorese (gentechnik) – Biologie Nr. 24, Entwurf

Klassenstufen: 10–13 (geschätzt) · Voraussetzung: Aufbau der DNA. Verweise: `dna-replikation` (Replikation), `proteinbiosynthese`, `verwandtschaft` falls vorhanden.

## Lernziele

1. Die drei Schritte eines PCR-Zyklus mit Temperatur und Vorgang erklären.
2. Aufgaben von Primern, hitzestabiler DNA-Polymerase, Nukleotiden und Puffer nennen.
3. Verdopplung je Zyklus berechnen und die Sättigung erklären.
4. Schneiden mit Restriktionsenzymen an einer Erkennungssequenz nachvollziehen.
5. Trennung im Gel begründen und Bandenmuster mit einem Größenmarker auswerten.
6. Einen genetischen Fingerabdruck (Wiederholungen, STR) vergleichen und seine Aussagekraft einschätzen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| PCR vervielfältigt die ganze DNA. | Nur der Abschnitt zwischen den beiden Primern wird vervielfältigt. |
| Die Polymerase trennt die Stränge. | Das macht die Hitze. |
| Große Stücke laufen weiter, weil sie mehr Ladung haben. | Ladung je Länge ist gleich; kleine Stücke kommen leichter durch das Gel. |
| Eine Bande ist ein einzelnes Molekül. | Eine Bande enthält sehr viele gleich lange Stücke. |
| Der Fingerabdruck zeigt Aussehen oder Eigenschaften. | Verglichen werden nur Längen von Wiederholungen. |

## Ansichten (`mode`)

1. **Ein PCR-Zyklus** (`pcr`; `t` 0–100): Thermocycler mit Temperaturkurve, daneben DNA-Abschnitt mit lesbaren Basen. Trennen, Primer anlagern, Verlängern. Verlängerung immer vom 3'-Ende des Primers in Richtung 5' nach 3'.
2. **Zyklus für Zyklus** (`zyklen`; `n` 0–35, `start`): DNA-Baum für die ersten 3 bis 4 Zyklen mit Originalsträngen, Strängen mit unbestimmtem Ende und Zielstücken in verschiedenen Farben; Diagramm der Anzahl (umschaltbar linear/logarithmisch), wirkliche Kurve mit Sättigung.
3. **Was fehlt im Gefäß?** (`mix`; Schalter für Vorlage, Primer, Polymerase, Nukleotide): Zutaten ins Reaktionsgefäß geben oder weglassen, Ergebnis nach 30 Zyklen als Gelbande.
4. **DNA schneiden** (`schnitt`; `enzym` = ecori/hindiii/smai): Sequenz mit Erkennungsstellen, Enzym setzt an, klebrige oder glatte Enden, Längen der Stücke eines linearen Stücks von 5000 bp.
5. **Gel laufen lassen** (`gel`; `spann`, `z` Zeit, `agarose`): Gelkammer mit Taschen, Minus- und Pluspol, Proben laufen, Farbstoffe, Marker. Danach UV-freier blauer Leuchttisch mit Banden.
6. **Banden auswerten** (`banden`; `probe`): Größe einer unbekannten Bande über die Markergerade (Strecke gegen lg der Länge) ablesen, Hilfslinie ziehen.
7. **Genetischer Fingerabdruck** (`finger`; `fall` = spur/eltern): Muster vergleichen: Spur mit drei Personen oder Hundewelpe mit möglichen Vätern. Nur ausgedachte, neutrale Fälle ohne Gewalt (zum Beispiel: Wem gehört das Haar am Fundstück?).
8. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

- Temperaturen: Trennen 95 °C, Anlagern 55 °C (Richtwert 50 bis 65), Verlängern 72 °C. Zeiten: 30 s, 30 s, 60 s (Beispiel, etwa 1000 Basenpaare je Minute).
- Aus einem Doppelstrang werden nach n Zyklen 2^n Doppelstränge. n = 10: 1024. n = 20: 1 048 576. n = 30: 1 073 741 824 (ideal).
- Zielstücke, bei denen beide Stränge genau die Ziellänge haben: 2^n − 2n. n = 1: 0, n = 2: 0, n = 3: 2, n = 4: 8.
- Sättigung im Modell ab etwa Zyklus 25 bis 30, weil Primer und Nukleotide knapp werden und das Enzym nachlässt.
- EcoRI: G^AATTC (5'-Überhang AATT). HindIII: A^AGCTT (Überhang AGCT). SmaI: CCC^GGG (glatt). Alle Erkennungssequenzen sind palindromisch. Summe der Stücke immer gleich der Ausgangslänge.
- Gel: DNA ist negativ geladen und wandert zum Pluspol. Strecke im Modell linear fallend mit lg(Länge): s = a − b · lg(L). Marker 10 000, 5000, 3000, 2000, 1000, 500, 250 bp. Höherer Anteil Agarose trennt kleine Stücke besser.
- Ohne Vorlage, Primer, Polymerase oder Nukleotide: keine Bande. Mit nur einem Primer: nur lineare Zunahme, keine sichtbare Bande.
- STR: je Ort zwei Längen, eine von der Mutter, eine vom Vater; bei gleicher Länge nur eine Bande. Zufällige Übereinstimmung bei k unabhängigen Orten mit je Anteil p: p^k (Beispiel p = 0,1, k = 6: eins zu einer Million).

## Grenzen

Basen, Primer (in Wirklichkeit etwa 18 bis 25 Basen) und Abschnitte sind verkürzt. Banden sind schematisch. Das Modell rechnet ohne Fehler der Polymerase. Der Fingerabdruck ist ein Beispiel, echte Gutachten nutzen mehr Orte und Statistik; ein Treffer beweist nur, dass die Spur passen kann, nicht, was geschehen ist. Keine Anleitung für Labor zu Hause. Gentechnik sachlich, ohne Wertung.

## Bilder

Runde 218: Thermocycler, Reaktionsgefäße, Mikropipette, Gelkammer mit Netzgerät, Agarosegel auf blauem Leuchttisch, Titelbild. Zuerst vorhandene Motive prüfen (Mikropipette, Reaktionsgefäß, Netzgerät). Bandenmuster immer zeichnen, nie als Foto. Für jedes Motiv eine erkennbare gezeichnete Ersatzgrafik.
