# Spielbäume: NIM und Tic-Tac-Toe (spielbaum) – Standard

Klassenstufen: 7–11 · Länder: SL 7.4.1; TH W7.3.3, W2.5.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 72; die dort zusätzlich genannte Kennung TH H9.2.1 gehört laut Anhang zu `roboter-programmieren`, sie wird nicht zugeordnet und der Leitung gemeldet) · Niveau: Sek I, Vertiefung GK

## Lernziele

1. Gewinn- und Verluststellungen beim NIM-Spiel rückwärts bestimmen und die Vielfachen-Regel begründen.
2. Einen Spielbaum mit Wurzel, Knoten und Blättern aufbauen und von unten nach oben bewerten.
3. Erklären, warum gleiche Stellungen zusammengefasst werden können und wie schnell Bäume wachsen.
4. Das Minimax-Verfahren an einem kleinen Baum ausführen; Alpha-Beta als Ausblick.
5. Sachlich beschreiben, was ein spielendes Programm tut und was der Turing-Test prüft.

## Fehlvorstellungen und Widerlegung

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Wer anfängt, gewinnt immer.“ | Gewinnstellungen: bei 12 Hölzern und höchstens 3 verliert die anfangende Seite gegen perfektes Spiel; Tic-Tac-Toe endet unentschieden. |
| „Der Rechner denkt wie ein Mensch / errät den Zug.“ | Er zählt alle Fortsetzungen durch; die Zahl der geprüften Stellungen steht neben dem Brett. |
| „Man muss jeden Baum ganz durchrechnen.“ | Zusammenfassen gleicher Stellungen und Alpha-Beta mit Zählung der gesparten Blätter. |
| „Ein Rechner kann jedes Spiel perfekt spielen.“ | Mensch oder Maschine: geschätzte Zahl der Schachstellungen und Rechenzeit mit sichtbarer Annahme. |
| „Unentschieden heißt schlecht gespielt.“ | Tic-Tac-Toe: die leere Stellung hat den Wert Unentschieden. |

## Verfahren, feste Regeln, Zählweise

- NIM mit einem Haufen: 1 bis m Hölzer nehmen; „gewinnt“ oder „verliert“ mit dem letzten Holz. Verluststellungen: n mod (m + 1) = 0 bzw. = 1.
- Spielbaum: ein Knoten je Spielverlauf; Wert aus Sicht der Seite am Zug (G oder V).
- Tic-Tac-Toe: vollständige Suche; gezählt werden Stellungen (5478 erreichbare) und Partien (255168).
- Minimax: Wurzel nimmt das Maximum, die Ebene darunter das Minimum; Kinder von links nach rechts. Gezählt: ausgewertete Blätter.
- Rechnerstufen: Zufall; vorausschauend (gewinnt sofort, verhindert einen sofortigen Sieg, sonst Zufall); perfekt.

## Ansichten (`mode`)

- `nim` – gegen den Rechner NIM spielen.
- `gewinn` – Zahlen 0 bis n rückwärts als Gewinn- oder Verluststellung markieren.
- `baum` – Spielbaum aufklappen, von unten bewerten, gleiche Stellungen zusammenfassen.
- `ttt` – Tic-Tac-Toe mit Bewertung jedes möglichen Zuges.
- `minimax` – Minimax Schritt für Schritt, Alpha-Beta als Ausblick.
- `mensch` – Zahl der Stellungen, große Spiele, Turing-Test.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion und Tastatur

Hölzer nehmen über Knöpfe, Felder und Knoten antippen; alle Tippflächen sind per Tab und Pfeiltasten erreichbar.

## Aufgaben

Grundniveau: richtiger Zug, Gewinn- oder Verluststellung, sofort gewinnen, abwehren, Knoten zählen, Wissensfragen. Erhöht: Höchstzahl m, umgekehrte Regel, Minimax, Alpha-Beta, Wert einer Tic-Tac-Toe-Stellung, vertiefte Fragen.

## Prüfwerte (von Hand)

- 10 Hölzer, höchstens 3: 2 nehmen (8 bleiben). Letztes Holz verliert: 1 nehmen (9 bleiben).
- Höchstens 3: Verluststellungen 0, 4, 8, 12; umgekehrt 1, 5, 9, 13.
- Baum 4 Hölzer, höchstens 2: 12 Knoten, 5 Blätter, 5 verschiedene Stellungen.
- Tic-Tac-Toe: 5478 Stellungen, 255168 Partien, 765 ohne Spiegelbilder und Drehungen.
- Minimax mit Blättern 3, 5, 2, 9: Wert 3; Alpha-Beta wertet 3 Blätter aus.

## Modellgrenzen

Ein NIM-Haufen statt mehrerer; kleine Bäume; Zahlen an den Blättern im Minimax-Baum sind vorgegeben (eine echte Bewertungsfunktion ist schwierig). Zahlen zu Schach sind Schätzungen.

## Daten und Datenschutz

Keine Daten von Personen. Spielstände stehen nur im Link.

## Bilder

Runde 127 in `docs/BILDER-WUNSCHLISTE.md`: Streichhölzer, Spielsteine, Schachbrett, Weggabelung, Pokal, Tic-Tac-Toe-Brett, Scheibenspiel, Namensschilder, Titelbild. Übernommen: Münzen, Spielwürfel, Notizblock, Lupe, Sanduhr. Hölzer, Bretter, Bäume und Tabellen sind immer gezeichnet.

## Offen

- Thüringen W2.5.2 und W7.3.3 stammen aus Archivfassungen; die Zuordnung ist ein Entwurf.
- TH H9.2.1 steht in Zeile 72 des Plans, gehört laut Anhang aber zu `roboter-programmieren` und ist hier nicht zugeordnet.
- Zahlen zu großen Spielen: Tic-Tac-Toe gerechnet und getestet; Vier in einer Reihe (4,5 · 10¹²), Dame (5 · 10²⁰, gelöst 2007) und Schach (Schätzung 10⁴⁴) aus Fachwissen, bitte fachlich gegenlesen.
