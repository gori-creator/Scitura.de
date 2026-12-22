# Speichern mit Flipflops (flipflop) – Standard

Klassenstufen: 9–13 · Länder: BW 10.2, LF7; HB Q7; HE Q4.1; MV Q4; RP ISN.2, GF2; SN LK1; ST 9.2.2; TH Q4.2 (aus `docs/INFORMATIK-PLAN.md` Nr. 39) · Niveau: Sek I (speichern, setzen, zurücksetzen) und Sek II bzw. erhöhtes Niveau (Taktsteuerung, Register, Zähler).

## Lernziele

1. Am **RS-Flipflop** aus zwei NOR- oder NAND-Gattern erklären, wie die **Rückkopplung** ein Bit speichert.
2. Setzen, Zurücksetzen, Speichern und den **verbotenen Zustand** unterscheiden und begründen.
3. **Taktzustandsgesteuertes D-Latch** und **taktflankengesteuertes D-Flipflop** im Zeitdiagramm unterscheiden.
4. Aus D-Flipflops ein **Register** (paralleles Laden, Schieberegister) und einen **Frequenzteiler bzw. Zähler** aufbauen.
5. Angeben, dass n Flipflops n Bit speichern, also 2ⁿ verschiedene Werte.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Gleiche Eingänge ergeben immer gleiche Ausgänge.“ | RS-Ansicht: S = 0, R = 0 mit Q = 0 und mit Q = 1 stehen nebeneinander. |
| „Zum Speichern muss S ständig 1 sein.“ | S wird wieder 0, Q bleibt 1; die Ansicht sagt „gespeichert“. |
| „D wird jederzeit übernommen.“ | Zeitdiagramm: das D-Flipflop ändert Q nur an steigenden Flanken, das Latch nur bei C = 1. |
| „Ohne Strom bleibt der Wert.“ | Schalter „Strom“: aus löscht den Inhalt, nach dem Einschalten ist er unbestimmt. |
| „S = R = 1 ergibt einfach wieder einen gespeicherten Wert.“ | Eigene Ansicht: beide Ausgänge gleich; was danach bleibt, hängt von Reihenfolge und Gattertempo ab. |

## Modell

Reine Funktionen in `model.ts`.

- **Gatternetz mit Zeit:** zwei Gatter, jedes mit den Werten am Eingang und am anderen Ausgang. Ein Gatter braucht **1 Zeiteinheit**; in der Ansicht „Verboten“ kann eines 2 Einheiten brauchen. Eine Änderung, die vor Ablauf der Zeit wieder hinfällig wird, findet nicht statt (träge Verzögerung).
- NOR: Q = ¬(R ∨ Q̄), Q̄ = ¬(S ∨ Q), aktiv bei 1. NAND: Q = ¬(S̄ ∧ Q̄), Q̄ = ¬(R̄ ∧ Q), aktiv bei 0.
- **Takt:** 16 Zeitabschnitte, Takt mit Periode 4, Flanken mitten in einem Abschnitt von D, damit „D an der Flanke“ eindeutig ist.
- **Register:** `loadRegister`, `shiftRegister`. **Zähler:** Kette von D-Flipflops mit D = Q̄, jede Stufe vom Q̄ der vorigen getaktet (asynchroner Vorwärtszähler).

## Ansichten (`mode`)

- **RS-Flipflop** (`rs`): NOR oder NAND, Rückkopplung sichtbar, Umschalten Gatter für Gatter, Wahrheitstafel mit „speichert“. Standard.
- **Verboten** (`verb`): beide Eingänge aktiv und dann loslassen; Zeitverlauf; welches Gatter ist schneller?
- **Takt** (`takt`): D-Latch gegen D-Flipflop oder getaktetes RS-Flipflop im Zeitdiagramm.
- **Register** (`reg`): 4 oder 8 D-Flipflops, paralleles Laden oder Schieben, Taktimpuls, Wert und 2ⁿ.
- **Zähler** (`zahl`): Frequenzteiler und Zähler mit 1 bis 4 Stufen.
- **Üben** (`ueben`): 12 Aufgabenarten auf zwei Niveaus mit Lösungsweg.

## Interaktion

Eingänge antippen (Tastatur: Pfeile und Enter), Zeilen der Tafel antippen, Zellen im Zeitdiagramm antippen, Abspielen, Schritt vor und zurück, Taktimpuls. Zustand steht vollständig im Link; mit `_hide=1` werden keine Ergebnisse gezeigt, auch nicht über Farben.

## Beispiele (`presets`)

Speichert 1, speichert 0 (gleiche Eingänge), Setzen, Zurücksetzen, NAND-Fassung, verboten und gleichzeitig loslassen, oberes Gatter schneller, S zuerst loslassen, Latch gegen Flipflop, getaktetes RS, Register laden, Schieberegister, 8 Bit, Frequenzteiler, Zähler, Strom aus, Üben.

## Aufgaben

- **Grundniveau:** Q nach Eingängen am NOR-Flipflop; speichernde Eingänge; NAND-Fassung; Folge von Impulsen; Zahl der Werte; Zahl der Flipflops.
- **Erhöhtes Niveau:** Q des Latch; Q des D-Flipflops; Inhalt eines Schieberegisters; Frequenz hinter dem Teiler; Zählerstand; schnelleres Gatter beim Loslassen.

## Prüfwerte (von Hand gerechnet)

- NOR aus Q = 0, S = 1: nach 1 Einheit Q̄ = 0, nach 2 Einheiten Q = 1.
- S = R = 1: Q = Q̄ = 0. Gleichzeitig loslassen bei gleich schnellen Gattern: (1,1), (0,0), (1,1) …; oberes Gatter schneller: Q = 1, Q̄ = 0.
- Schieberegister 4 Bit, Start 0000, seriell 1, 0, 1, 1: 0001, 0010, 0101, 1011 = 11.
- Zähler 4 Stufen: nach 13 Impulsen 1101, nach 16 Impulsen 0000.
- 32 768 Hz nach 15 Teilerstufen: 1 Hz. 8 Flipflops: 256 Werte.

## Verwendete Kern-Bausteine

`sim-core/info`: `circuit` (Gattersymbole, Leitungen, Signalfarben), `bits` (Schreibweise), `style` (Festbreitenschrift). Der Kern bleibt unverändert; die Rückkopplung rechnet `model.ts` selbst, weil die Schaltnetze des Kerns bewusst keine Kreise kennen.

## Modellgrenzen, die genannt werden

Gatter brauchen genau 1 (bzw. 2) Einheiten, Leitungen keine; echte Flipflops können beim gleichzeitigen Loslassen kurz unentschieden bleiben (metastabil) und dann zufällig kippen; Setup- und Haltezeiten sind nicht dargestellt; der gezeigte Zähler ist asynchron, Prozessoren zählen meist synchron.

## Datenschutz und Daten

Keine Daten, alles wird aus den Schalterstellungen berechnet.

## Bilder

Runde 104 in `docs/BILDER-WUNSCHLISTE.md`; Ablage `src/assets/sims/flipflop/`. Kacheln mit Alltagsbezug (Wippschalter, Ruftaster, Klingel, Drehkreuz, Wippe, Speicherriegel, USB-Stick, Netzstecker, Quarz, Armbanduhr, Laufschrift, Schalterreihe, Ampeltaster, Kugelschreiber), jede mit gezeichneter Ersatzgrafik. Gatter, Leitungen, Tafeln, Diagramme und Register bleiben gezeichnet.
