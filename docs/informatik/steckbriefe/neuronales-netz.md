# Neuronales Netz trainieren (neuronales-netz) – Schwerpunkt

Klassenstufen: 7–13 · Länder: BY Inf11 4, Inf13 4; BE/BB in-3.3; HH M5, S3.3; NW IF3.3, WP4, Q4; SH AD2; SN LK10 (aus `docs/INFORMATIK-PLAN.md`) · Themen: `neuronale-netze`, `klassifikation-daten`

## Lernziele

1. Den Aufbau eines Netzes aus Eingabe, versteckten Schichten und Ausgabe beschreiben und Gewichte zählen.
2. Eine Eingabe Neuron für Neuron vorwärts durchrechnen.
3. Beschreiben, wie Training den Fehler in kleinen Schritten senkt (Gradient Descent).
4. Den Einfluss von Hyperparametern (Neuronen, Schichten, Lernrate, Epochen, Startwerte) an Versuchen untersuchen.
5. Trainings- und Testfehler vergleichen und Überanpassung erkennen.
6. (Oberstufe) Mittleren quadratischen Fehler, Steigung und Gewichtsschritt berechnen; die Idee der Backpropagation mit der Kettenregel erklären.

## Vereinbarungen

- Zwei Eingaben x₁, x₂ von 0 bis 1. Vor dem Netz werden sie umgerechnet: 4 · x − 2, damit sie um 0 herum liegen.
- Summe z = Gewichte · Eingaben + Bias b (Bias statt Schwellenwert: b = −S aus `kuenstliches-neuron`).
- Versteckte Schichten: tanh (Standard), ReLU oder Sigmoid. Ausgabe: immer Sigmoid, also eine Zahl zwischen 0 und 1. Ab 0,5 zählt sie als 1.
- Fehler = mittlerer quadratischer Fehler (Ausgabe − Soll)².
- Eine Epoche geht einmal durch alle Trainingspunkte. Geändert wird nach je fünf Punkten (Mini-Batch).
- Startgewichte kommen aus einer Startnummer 1 bis 5. Gleiche Einstellungen ergeben immer dasselbe Ergebnis.
- Alle Punkte sind erfunden: 40 Trainings- und 40 Testpunkte je Beispiel. In „Überanpassung“ sind es 30 Trainingspunkte, 4 davon absichtlich falsch beschriftet.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Jemand programmiert, was jedes Neuron tun soll.“ | „Training“: Anfangs sind die Gewichte zufällig; die Aufteilung entsteht durch Rechenschritte. |
| „Mehr Neuronen sind immer besser.“ | „Überanpassung“: Das große Netz macht im Training keinen Fehler mehr, im Test mehr als das kleine. |
| „Länger trainieren ist immer besser.“ | „Überanpassung“: Der Testfehler sinkt erst und steigt dann wieder. |
| „Große Schritte führen schneller ans Ziel.“ | „Versuche“ mit der Lernrate: Bei 30 bleibt der Fehler groß. |
| „Das Training findet immer die beste Lösung.“ | „Ein Gewicht“ und „Versuche“ mit Startnummern: Das Ergebnis hängt vom Start ab. |

## Ansichten (`mode`)

- `vor` – **Vorwärtsrechnen:** Punkt wählen, jedes Neuron antippen und seine Rechnung sehen.
- `training` – **Training:** Aufteilung der Fläche und Fehlerkurve, Epoche für Epoche.
- `gewicht` – **Ein Gewicht:** Fehler als Kurve über einem Gewicht, Schritte bergab.
- `versuch` – **Versuche:** sechs Netze im Vergleich, nur eine Einstellung ist verschieden.
- `ueber` – **Überanpassung:** kleines und großes Netz, Trainings- und Testfehler.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Gewichte und Bias: 2-3-1 hat 9 + 4 = 13 Zahlen, 2-4-4-1 hat 28 + 9 = 37.
- Backpropagation stimmt mit dem Differenzenquotienten überein.
- Ohne versteckte Schicht bleibt die Grenze eine Gerade; „Tomaten“ gelingt damit, die anderen Beispiele nicht.
- Überanpassung, großes Netz: Trainingsfehler geht gegen 0, der Testfehler steigt nach dem Tiefpunkt deutlich.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/learn/network.ts` (Vorwärtsrechnen, Fehler, Backpropagation, Schritt). Aus Nr. 16: `NeuronExample`, Farben und Zeichen der beiden Gruppen.

## Modellgrenzen, die genannt werden

- Große Netze haben Millionen bis Milliarden Gewichte; hier sind es höchstens einige Dutzend bis gut hundert.
- Bilder und Texte brauchen andere Bauformen; das Grundprinzip (Fehler messen, Gewichte ein wenig ändern) bleibt.
- In der Praxis wählt man Einstellungen mit eigenen Validierungsdaten, nicht mit den Testdaten.

## Bilder

Ein Foto aus einer anderen Simulation übernommen (Stoppuhr), 13 neue (davon zwei Tomaten aus Runde 36) und das Titelbild bestellt: Runde 37 in `docs/BILDER-WUNSCHLISTE.md`. Bis dahin gezeichnete Ersatzgrafiken.
