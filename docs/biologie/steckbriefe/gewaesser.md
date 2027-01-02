# Bach und See (gewaesser) – Biologie Nr. 56, gebaut (02.01.2027)

Klassenstufen: 6–9 (ein Land behandelt das Ökosystem Gewässer schon in Klasse 6) · Voraussetzung: `nahrungsnetz`. Verweise: `oekologische-nische` (Vögel am See, Forelle und Karpfen), `boden` (woher Nitrat kommt), `stickstoffkreislauf`, `osmose`.

## Lernziele

1. Zeigertiere bestimmen und daraus die Gewässergüte berechnen.
2. Schichtung und Durchmischung des Sees im Jahreslauf mit der Dichte des Wassers erklären.
3. Die Kette von Nährstoffen über Algen bis zum Sauerstoffmangel in der Tiefe beschreiben.
4. Selbstreinigung im Bach am Verlauf des Sauerstoffs deuten.
5. Süßwasser und Meer vergleichen: Salz, Dichte, Licht.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Klares Wasser ist sauberes Wasser. | „Kescherprobe“: Die Tiere zeigen Belastung, die man nicht sieht. |
| Der See friert von unten zu. | „See im Jahr“: Wasser mit 4 °C ist am dichtesten und liegt unten. |
| Algen sind gut, sie machen ja Sauerstoff. | „Nährstoffe“: Beim Abbau toter Algen wird mehr verbraucht, als unten ankommt. |
| Ein Bach reinigt sich immer selbst. | „Selbstreinigung“: Bei zu viel Abwasser fällt der Sauerstoff zu tief. |

## Ansichten (`mode`)

1. **Kescherprobe** (`guete`; `ort` 1–3, `fang`): an drei Stellen die Tiere in der Schale antippen; Zeigerwert mal Anzahl, Summe und Güteindex rechnen sichtbar mit. Jedes Tier zählt als eine Häufigkeitsstufe.
2. **See im Jahr** (`see`; `mon` 1–12, `wind` 0–10, `z` Messtiefe): Fühler am Seil, Temperatur und Sauerstoff über der Tiefe; der Wind zeigt, wie tief er mischt.
3. **Nährstoffe und Sicht** (`naehr`; `p` Phosphor, `zs` Tiefe der Scheibe): Scheibe hinablassen, bis sie verschwindet; Algen, Sauerstoff und Lebewesen am Grund.
4. **Selbstreinigung** (`fluss`; `l` Abwasser, `x` Fließzeit in Tagen, `weit` gemessen bis): Messboot ziehen, Sauerstoffkurve entsteht, darunter Forelle, Karpfen oder Schlammröhrenwurm.
5. **Süß oder salzig** (`meer`; `s` Salz 0–40 g/kg, `t2` Tiefe): Messspindel in zwei Becken, Licht in der Tiefe für trüben See, Küste und klaren Ozean.
6. **Bach, See oder Meer** (`ort`; `i`, `zu`): neun Lebewesen zuordnen.
7. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Saprobiewerte: Steinfliegenlarve *Perla* 1,2, Eintagsfliegenlarve *Epeorus* 1,3, Köcherfliegenlarve *Brachycentrus* 2,0, Bachflohkrebs *Gammarus pulex* 2,0, rote Zuckmückenlarve 3,4, Schlammröhrenwurm 3,6 (HLNUG, Wikipedia, Planet Schule). Sie gelten für diese Arten, nicht für die ganze Gruppe.
- Güteklassen: I unter 1,5; I–II unter 1,8; II unter 2,3; II–III unter 2,7; III unter 3,2; III–IV unter 3,5; sonst IV. Je nach Blatt leicht verschoben. Amtlich gilt heute der „ökologische Zustand“ mit mehr Messgrößen.
- Sauerstoffsättigung: 14,6 mg/L bei 0 °C, 9,1 bei 20 °C (WTW); 7,5 bis 7,6 bei 30 °C.
- Nährstoffarmer See über 6 m Sichttiefe, nährstoffreicher um 2 m (LfU Bayern). Meerwasser etwa 35 g Salz je kg, Dichte 1,02 bis 1,03 kg/L (Chemie.de).

**Rechnung Index:** S = Σ(s · h)/Σh, h Häufigkeitsstufe 1 bis 7, ohne Gewichtung (Vereinfachung). Probe 3-mal 1,2 und 4-mal 2,0: 1,66 (I–II); 2-mal 2,0, 4-mal 3,4, 5-mal 3,6: 3,24 (III–IV).

**Modell Dichte:** ρ = 1000 · (1 − 6,8 · 10⁻⁶ · (T − 4)²) kg/m³. Probe 4 °C: 1000,0; 20 °C: 998,3; 0 °C: 999,9.

**Modell Sichttiefe:** 12 m/(1 + P/10), P in µg/L. Probe 5: 8 m; 50: 2 m.

**Modell Selbstreinigung** (Streeter und Phelps): Defizit = 0,3 · L/0,5 · (e^(−0,3t) − e^(−0,8t)), Sättigung 9,1 mg/L. Tiefster Punkt nach 1,96 Tagen; L = 10 mg/L: 7,0 mg/L Sauerstoff; L = 30: 2,9.

**Nachgeschlagen am 02.01.2027 (Suchergebnisse):** Seen hier mischen meist im Frühling und Herbst, oben über 20 °C, in der Tiefe etwa 4 bis 5 °C (lehrerfortbildung-bw.de, LfU Bayern). Sauerstoff am Grund ist nach der Frühjahrsmischung am höchsten und am Ende des Sommers am niedrigsten. Forellen sind unter etwa 4 mg/L gefährdet, Karpfen unter etwa 2 mg/L (LfL Bayern). Im klaren Ozean kommt bis etwa 200 m noch 1 % des Lichts an. Ostsee 0,3 bis 1,8 % Salz (ostsee.de).

**Noch zu prüfen (Annahmen im Modell):** Monatswerte von Temperatur und Sauerstoff eines 20 m tiefen Sees; Mischtiefe 1,5 m + 1,6 · Wind/√(Dichteunterschied); Sauerstoff am Grund 10 − 0,11 · P; Lichtabnahme 0,6 je m (trüber See) und 0,15 je m (Küste); Dichte 1000 + 0,77 · Salz; Zusammensetzung der drei Fänge.

## Grenzen und Ton

Gefangene Tiere kurz in Wasser halten und zurücksetzen. Bei Algenteppichen nicht baden, mehr nicht dazu.

## Bilder

Eingebaut: 20 Fotos in `src/assets/sims/gewaesser` (Liste in `docs/BILDER.md`). Nicht eingebaut: `wasserlaeufer`, dort fehlt das kurze vordere Beinpaar; neu bestellt in Runde 242. Titelbild bestellt (P61).
