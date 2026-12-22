# Asymmetrische Verschlüsselung (asymmetrische-verschluesselung) – Standard

Klassenstufen: 9–13 · Länder: BY Inf11 2; BW 10.3, B10.2, BF8, LF8; BE/BB in-3.3; HB Q1; HH S2.2; HE T5; MV 9.3, Q5.2; NI S1.3, 12–13 LF2.1; NW Q1; RP ID.2, GF3, LF3; SH N2; SN 9.3, GK4; TH Q4.4 (aus `docs/INFORMATIK-PLAN.md` Nr. 10) · Niveau: ab Klasse 9 („Schlüsselaustausch“, „Schloss-Prinzip“, „Schlüssel zählen“), Oberstufe („Digitale Signatur“, „Wem gehört der Schlüssel?“, „Kleine Zahlen“, erhöhte Aufgaben)

## Lernziele

1. Das Problem des Schlüsselaustauschs bei symmetrischer Verschlüsselung erklären.
2. Öffentlichen und privaten Schlüssel unterscheiden und für eine Nachricht den richtigen wählen.
3. Den Schlüsselbedarf für n Personen vergleichen: n · (n − 1) : 2 gegen 2 · n.
4. Eine digitale Signatur prüfen und erklären, was sie zeigt und was nicht.
5. Erklären, warum ein öffentlicher Schlüssel geprüft werden muss (Zertifikat).
6. Mit kleinen Zahlen ver- und entschlüsseln und den Angriff durch Zerlegen von n beschreiben.

## Vereinbarungen

- Alice blau, Bob orange, Eve pink, geteilter Schlüssel grün, Zertifizierungsstelle (CA) violett; immer auch beschriftet.
- Offenes Schloss = öffentlicher Schlüssel, Schlüssel = privater Schlüssel, Kiste = Geheimtext.
- Eve liest auf der Leitung alles mit, was dort unterwegs ist. Was „für alle sichtbar“ ist, haben alle.
- „Wer kann lesen?“ wird aus dem Besitz berechnet: Klartext oder Kiste mit passendem Schlüssel.
- Verschlüsseln c = mᵉ mod n, Entschlüsseln m = cᵈ mod n; Unterschreiben s = hᵈ mod n, Prüfen h = sᵉ mod n.
- Lern-Prüfzahl: Buchstabennummern (A = 1) und Ziffern addieren, Rest beim Teilen durch 33.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Ich verschlüssele mit meinem eigenen öffentlichen Schlüssel.“ | „Ausprobieren“: Mit Alice: öffentlich verschlossen, kann nur Alice öffnen, nicht Bob. |
| „Was der öffentliche Schlüssel verschließt, öffnet er auch.“ | „Ausprobieren“: Derselbe Schlüssel öffnet nicht wieder; im Ablauf kommt nicht einmal Alice an die eigene Kiste. |
| „Der öffentliche Schlüssel muss geheim bleiben.“ | Schloss-Prinzip: Eve hat das offene Schloss und kann trotzdem nicht lesen. |
| „Eine Signatur macht die Nachricht geheim.“ | Signatur: Der Text steht lesbar auf dem Weg; mit privat verschlossen können alle öffnen. |
| „Asymmetrisch braucht immer weniger Schlüssel.“ | „Schlüssel zählen“ mit 2 bis 4 Personen: symmetrisch sind es weniger, bei 5 gleich viele. |
| „Wo Bob draufsteht, ist Bob drin.“ | „Wem gehört der Schlüssel?“: Eve schickt ihren Schlüssel unter Bobs Namen. |

## Ansichten (`mode`)

- `austausch` – **Schlüsselaustausch:** geteilter Schlüssel über die Leitung oder beim Treffen, Schritt für Schritt.
- `anzahl` – **Schlüssel zählen:** 2 bis 20 Personen, Verbindungen und Balken, Person antippen.
- `schloss` – **Schloss-Prinzip:** Ablauf in 6 Schritten; „Ausprobieren“ mit allen 4 · 4 Kombinationen.
- `signatur` – **Digitale Signatur:** Prüfzahl, Unterschreiben, Prüfen; Eve ändert den Text oder unterschreibt selbst.
- `echt` – **Wem gehört der Schlüssel?:** Man-in-the-Middle ohne und mit Zertifikat.
- `zahlen` – **Kleine Zahlen:** Rechnen auf der Uhr mit n = 22, 33, 55, 85; Angriff auf n.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

Grundniveau: Schlüssel zum Verschlüsseln wählen; Schlüssel zum Öffnen; Aussage beurteilen; symmetrische Schlüssel zählen; asymmetrische zählen; Schlüssel zum Unterschreiben. Erhöht: verschlüsseln mit Zahlen; entschlüsseln mit Zahlen; Signatur prüfen; ausgetauschter Schlüssel; n zerlegen; Unterschied der Schlüsselzahlen.

## Prüfwerte

- p = 3, q = 11, e = 3: n = 33, (p − 1) · (q − 1) = 20, d = 7. 4³ mod 33 = 31, 31⁷ mod 33 = 4.
- Private Exponenten zu e = 3: 7 (n = 22), 7 (33), 27 (55), 43 (85). Alle Nachrichten 0 bis n − 1 kommen zurück.
- 5 Personen: 10 und 10 Schlüssel; 20 Personen: 190 und 40.
- „Treffen um 3 Uhr“: Prüfzahl 26, Signatur 5.
- 10 403 = 101 · 103 nach 51 Versuchen; 2²⁰⁴⁸ hat 617 Stellen.
- Alle Werte prüfen `tests/asymmetrische-verschluesselung.test.ts` und `tests/krypto-modular.test.ts`.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/crypto/modular.ts` (`powMod`, `powerSteps`, `egcd`, `modInverse`, `smallKeyPair`, `smallestFactor`), gedacht auch für Nr. 63 (`rsa`). Dazu `monoFont` aus `src/sim-core/info`.

## Modellgrenzen, die genannt werden

- Das Schloss erklärt nur das Verschlüsseln; für die Signatur steht das Siegel.
- Kleine Zahlen sind in Sekunden geknackt; echte Schlüssel haben 2048 Bit und mehr.
- Echte Verfahren füllen Nachrichten vor dem Rechnen auf und arbeiten hybrid: Asymmetrisch wird meist nur ein Schlüssel vereinbart.
- Die Lern-Prüfzahl ist kein sicherer Hashwert.

## Datenschutz und Daten

Keine Eingabe von Texten. Alle Nachrichten sind feste, selbst geschriebene Sätze.

## Bilder

Runde 30 in `docs/BILDER-WUNSCHLISTE.md`: `kabel`, `treffen`, `schloesser`, `paket`, `briefkasten`, `bund`, `siegel`, `klingel`, `ausweis`, `uhr`, `chip`. Personen, Schlüssel, Kisten, Uhr und Rechnungen bleiben gezeichnet.
