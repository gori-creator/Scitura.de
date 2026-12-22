# Automaten mit Ausgabe (automat-mit-ausgabe) – Standard

Klassenstufen: 9–13 · Länder: BW BF9; HH W8; HE Q3.2; MV Q6.1; NI S4.1, S4.2, 12–13 LF3.1; NW WP3; RP GF5; SL H8; ST 9.1.2, K1.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 31) · Niveau: Sek I („Getränkeautomat“, „Ampel“), GK/LK („Tafel und Diagramm“, „Entwerfen“, erhöhte Aufgaben)

## Lernziele

1. Einen **Mealy-Automaten** lesen: Jeder Übergang trägt „Eingabe / Ausgabe“.
2. Ihn als Tupel (Z, E, A, δ, λ, z₀) beschreiben und zwischen **Automatentafel** und **Zustandsdiagramm** wechseln.
3. Zu einem Eingabewort Zeichen für Zeichen das **Ausgabewort** bestimmen.
4. Entscheiden, was sich ein Automat in seinen Zuständen merken muss, und ihn selbst entwerfen.
5. Mealy- und Moore-Automat unterscheiden (Ausgabe am Übergang oder am Zustand).

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Ausgabe gehört zum Zustand.“ | Getränkeautomat: Die Karte „So kam man nach z0“ zeigt Pfeile in denselben Zustand mit verschiedenen Ausgaben. |
| „Der Automat merkt sich alle Eingaben.“ | Getränkeautomat: Verschiedene Münzfolgen führen in denselben Zustand; die Karte nennt sie. |
| „Jeder Automat hat einen Endzustand.“ | Kein Doppelkreis, das Tupel hat keine Menge F; nach dem Getränk läuft der Automat in z0 weiter. |
| „Auf jede Eingabe kommt eine sichtbare Ausgabe.“ | Leere Ausgabe steht als ε am Pfeil und in der Tafel; „jedes zweite Zeichen“ und die Ampeltaste zeigen sie. |

## Verfahren und Modelle

- Mealy-Automat mit vollständigen Funktionen δ: Z × E → Z und λ: Z × E → A ∪ {ε}.
- Moore-Darstellung nur bei der Ampel: λ(z) ist das Lampenbild des Zustands.
- Vergleich eines eigenen Automaten mit der Aufgabe: Breitensuche über Zustandspaare; das erste Zeichen mit verschiedener Ausgabe liefert das kürzeste Gegenbeispiel. Gilt für alle Wörter. Verlangt ist Zeichen für Zeichen dieselbe Ausgabe.
- Kleinste Zahl von Zuständen: unerreichbare Zustände weglassen, dann Klassen nach Ausgaben und Folgeklassen verfeinern (Verfahren von Moore).
- Getränkeautomat: Preis 1,00 €, 1,50 € oder 2,00 €; Münzen 50 ct, 1 €, 2 €; Abbruch gibt das Guthaben zurück. Immer gilt: eingeworfen = Getränke × Preis + Rückgeld + Guthaben.

## Ansichten (`mode`)

- `getraenk` – **Getränkeautomat:** Münzen einwerfen, Getränk und Rückgeld erhalten, Kassenbuch und Diagramm.
- `ampel` – **Ampel:** Fußgängerampel mit Taster und Takt, umschaltbar als Moore-Automat.
- `tafel` – **Tafel und Diagramm:** acht Automaten, Tafelzelle und Pfeil heben sich gegenseitig hervor, Eingabewort schrittweise lesen.
- `bauen` – **Entwerfen:** eigener Automat, Vergleich mit der Aufgabe, Gegenbeispiel, Link.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Münze oder Taster antippen; Tafelzelle, Pfeilschild oder Zustand antippen; im Editor Zustand, Zeichen, Ziel und Ausgabe antippen, Zustände ziehen. Alles auch mit Tab, Pfeiltasten und Enter.

## Beispiele (`presets`)

Getränk mit zwei Münzen; Rückgeld bei 2 €; Abbruch; gleicher Zustand, andere Münzen; Ampel Taster und Takt; Ampel als Moore-Automat; Paritätsbit; Bit-Invertierer; jedes zweite Zeichen; Verzögerer; Serienaddierer; Entwerfen Paritätsbit; Fehler suchen; frei bauen; Üben.

## Aufgaben

Grundniveau: Ausgabe nach Münzen; Rückgeld; Ausgabewort; Zustand nach einem Wort; Eintrag der Tafel; Ausgabe der Ampel. Erhöht: passende Beschreibung; kleinste Zahl von Zuständen; Länge des Ausgabeworts; Mealy oder Moore; Eingabewort zu einer Ausgabe; fehlerhaften Übergang finden.

## Prüfwerte (von Hand gerechnet)

- Preis 1,50 €, Münzen 1 €, 1 €: erst ε (z2), dann Getränk und 50 ct zurück (z0). Eingeworfen 2,00 € = 1 × 1,50 € + 0,50 €.
- Preis 2,00 €, 50 ct, Abbruch: 50 ct zurück, z0.
- Paritätsbit, `1101`: Ausgabe `1001`.
- Jedes zweite Zeichen, `abba`: ε b ε a, Ausgabewort `ba`.
- Serienaddierer, 3 + 1 (niedrigstes Bit zuerst: 11, 10, 00): Ausgabe `001` (= 4).
- Verzögerer, `1101`: `0110`.
- Ampel, T Z Z Z: Warten an, Autos Gelb, Autos Rot, Fuß Grün.

## Verwendete Kern-Bausteine

`src/sim-core/info/automaton` (`layoutDfa`, `drawDfa`, `DfaEditor`), behutsam erweitert um eigene Pfeilbeschriftungen (auch mehrzeilig), eigene Zustandsnamen und eine Ausgabezeile im Editor; ohne diese Angaben verhält sich alles wie bisher. Die Rechenlogik der Mealy-Automaten steht in `model.ts`. Dazu `monoFont`, `txt`, `words`; `Surface`, `TapTarget`, `Tween`, `seededRandom`.

## Modellgrenzen, die genannt werden

- Echte Getränkeautomaten haben Sorten, Wechselgeldvorrat und mehr Münzen.
- Die Ampel nimmt den Taster nur im Grundzustand an; echte Anlagen merken sich ihn länger und haben weitere Zeiten.
- Endliche Automaten können nicht unbegrenzt zählen.

## Datenschutz und Daten

Alle Daten sind erfunden oder entstehen im Browser; der eigene Automat steht nur im Link.

## Bilder

Runde 103 in `docs/BILDER-WUNSCHLISTE.md`. Zustandsdiagramme, Tafeln, Bänder, Münzwerte, Lampen und Zahlen bleiben gezeichnet.
