# Endliche Automaten (endliche-automaten) – Standard

Klassenstufen: 5–13 · Länder: BY Inf13 1; BW BF9, LF9; BE/BB in-3.2; HB Q6; HH W8, S3.2; HE Q3.2; MV Q6.1; NI S4.2, 12–13 LF3.1; NW IF3.1, WP3, Q3; RP GF5, LF1, LF6; SL E5, H8; SH I2; SN GK6, LK6; ST 10.2.1; TH H9.1, W2.3, E3.2, Q4.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 8) · Niveau: ab Klasse 5 („Alltagsautomat“), Sek I („Wort prüfen“, „Tabelle und Diagramm“), GK/LK („Entwerfen und prüfen“, erhöhte Aufgaben)

## Lernziele

1. Ein Gerät mit **Zuständen und Übergängen** beschreiben und das Zustandsdiagramm lesen.
2. Ein Wort Zeichen für Zeichen durch einen Automaten führen und entscheiden, ob es akzeptiert wird.
3. Zwischen **Übergangstabelle** und **Zustandsdiagramm** wechseln.
4. Zu einer Sprache einen Automaten entwerfen: Was muss sich der Automat merken?
5. Begründen, wie viele Zustände mindestens nötig sind und was endliche Automaten nicht können.

## Begriffe und Vereinbarungen

- Akzeptor = erkennender Automat; Endzustand = akzeptierender Zustand (beide Begriffe stehen im Lernmaterial).
- Startzustand: Pfeil ohne Anfang. Endzustand: Doppelkreis.
- **Fehlende Pfeile** führen in einen unsichtbaren Fehlerzustand; das Wort ist dann abgelehnt. „Fehlerzustand ergänzen“ macht daraus einen vollständigen DEA. Die kleinste Zahl von Zuständen zählt den Fehlerzustand nur mit, wenn der eigene Automat vollständig ist.
- Zustände heißen q0, q1, …; ein Automat hat höchstens 8 Zustände.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Einmal im Endzustand, schon akzeptiert.“ | Wort prüfen, „endet auf a“ mit `ab`: Der Endzustand wird erreicht und wieder verlassen; erst am Wortende fällt das Urteil. |
| „Es gibt genau einen Endzustand.“ | „höchstens zwei a“: drei Endzustände, darunter der Startzustand. |
| „Der Automat merkt sich das ganze Wort.“ | Nur der aktuelle Zustand ist markiert; bei „gerade Anzahl von a“ enden `aa` und `bbbb` im selben Zustand. |
| „Dieselbe Taste tut immer dasselbe.“ | Lampe mit einem Taster: aus, schwach, hell. |
| „Meine Beispielwörter stimmen, also ist der Automat richtig.“ | Entwerfen: Vergleich für alle Wörter mit kürzestem Gegenbeispiel. |

## Verfahren

- Vergleich zweier Automaten: Breitensuche über Zustandspaare (Produktautomat). Das erste Paar mit verschiedenem Urteil liefert das kürzeste Gegenbeispiel; gibt es keines, sind die Sprachen gleich. Das gilt für **alle** Wörter, nicht für eine Stichprobe.
- Kleinste Zahl von Zuständen: unerreichbare Zustände weglassen, dann Klassen verfeinern (Verfahren von Moore).

## Ansichten (`mode`)

- `alltag` – **Alltagsautomat:** sechs Geräte; Ereignisse antippen, Gerät und Diagramm wechseln gemeinsam den Zustand.
- `wort` – **Wort prüfen:** zwölf Sprachen oder der eigene Automat; Eingabeband, Einzelschritt, Abspielen, Rätsel mit verdeckter Regel.
- `tabelle` – **Tabelle und Diagramm:** Tabelle ausfüllen oder Pfeile zeichnen, 99 Beispiele.
- `bauen` – **Entwerfen und prüfen:** Editor, Vergleich mit dem Auftrag, Gegenbeispiel abspielen, Fehlerzustand ergänzen.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Zustand antippen, Zeichen antippen, Ziel antippen: So entsteht ein Pfeil. Zustände lassen sich ziehen. Alles geht auch mit Tab, Pfeiltasten und Enter, auch das Verschieben (eigene Tastenziele). Jeder Schritt wird vorgelesen.

## Beispiele (`presets`)

Drehkreuz; Fußgängerampel; Türcode mit Fehlversuch; Getränkeautomat; enthält ab; Binärzahl durch 3 teilbar; Kommazahl prüfen; Fehlerzustand; Rätsel; Diagramm → Tabelle; Tabelle → Diagramm; gerade Anzahl von a entwerfen; Fehler suchen; zu viele Zustände; Üben.

## Aufgaben

Grundniveau: Zustand nach Ereignissen; Zustand nach einem Wort; Eintrag der Übergangstabelle; akzeptiertes oder abgelehntes Wort; Zahl der Übergänge; Sprache erkennen. Erhöht: Länge des kürzesten Worts; Zahl der Wörter mit 3 Zeichen; kleinste Zahl von Zuständen; Fehler finden; nicht erkennbare Sprache; Fehlerzustand.

## Prüfwerte (von Hand gerechnet)

- „enthält ab“, Wort `baab`: q0, q0, q1, q1, q2, akzeptiert.
- „Binärzahl durch 3 teilbar“, 1100 (= 12): q0, q1, q0, q0, q0, akzeptiert; 101 (= 5): q1, q2, q2, abgelehnt.
- „beginnt mit ab“, Wort `bab`: Pfeil fehlt beim 1. Zeichen.
- Kleinste Zahl von Zuständen (vollständig): endet auf a 2, enthält ab 3, endet auf ab 3, beginnt mit ab 4, höchstens zwei a 4, gerade a und ungerade b 4.
- Alle Werte prüfen `tests/endliche-automaten.test.ts` und `tests/automaten-kern.test.ts`.
- Beispiel „Fehler suchen“ (nach `ab` immer zurück zu q0): kürzestes Gegenbeispiel `abab`.
- Türcode, Tasten 1 2 1 3 2: nichts, 1, nichts, 1, 1 3, offen.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/automaton` (`Dfa`, `run`, `difference`, `minimalStates`, `complete`, `encodeDfa`, `layoutDfa`, `drawDfa`, `DfaEditor`), gedacht auch für Nr. 31 bis 35 (Automaten mit Ausgabe, NEA, Grammatiken, Kellerautomat, Turingmaschine). Dazu `monoFont`, `txt` aus `src/sim-core/info`; `Surface`, `TapTarget`, `seededRandom` aus `src/sim-core`.

## Modellgrenzen, die genannt werden

- Echte Geräte haben mehr Zustände (Räumzeit der Ampel, Fehlversuche am Schloss, Rückgeld, Türen am Aufzug); je Gerät steht ein Satz dazu unter dem Zustand.
- Endliche Automaten können nicht unbegrenzt zählen.
- Automaten mit Ausgabe, nichtdeterministische Automaten und Kellerautomaten sind eigene Simulationen.

## Datenschutz und Daten

Wörter und Automaten entstehen im Browser oder aus einem festen Zufallsgenerator; der eigene Automat steht nur im Link. Keine Personendaten.

## Bilder

Runde 28 in `docs/BILDER-WUNSCHLISTE.md`: `kreuz`, `licht`, `ampel`, `tuer`, `trank`, `lift`, `streifen`, `stempel`, `baukasten`, `setzkasten`. Zustandsdiagramme, Band, Tabellen und Geräte mit Zustand bleiben gezeichnet.
