# Sichere Passwörter (passwoerter) – Standard

Klassenstufen: 5–13 · Länder: BY Inf12 6, Inf13 3; BE/BB 3.3; HB Q1; MV 7.2; NI S1.3; NW IF5.2, WP6, EF4, Q5; RP IMG.1, ISN.3; SL 7.2.4, 8.1.5; SH I1, A3, N2; SN 8.2, 9.3, GK4; TH 2.1.1 (aus `docs/INFORMATIK-PLAN.md` Nr. 65) · Niveau: Sek I und Sek II

## Lernziele

1. Die Zahl der möglichen Passwörter als Zeichenvorrat hoch Länge berechnen und deuten.
2. Die mittlere Dauer des Ausprobierens bei angenommener Rechenleistung abschätzen.
3. Erklären, warum bekannte Muster viel früher fallen als beim reinen Ausprobieren.
4. Sichere Gewohnheiten begründen: lange zufällige Passwörter oder Passwortsätze, für jedes Konto ein eigenes, Passwortmanager, Zwei-Faktor-Anmeldung.
5. Sagen, was ein zweiter Faktor verhindert und was nicht.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „P@ssw0rt ist sicher, weil Sonderzeichen drin sind.“ | Wörterbuchangriff: fällt in der Stufe „Buchstaben ersetzt“ nach wenigen Tausend Versuchen. |
| „Kurz und kompliziert schlägt lang.“ | Vergleich 8 Zeichen aus 94 gegen 12 Kleinbuchstaben. |
| „Doppelt so lang heißt doppelt so sicher.“ | Vergleich mit doppelter Länge zeigt den Faktor. |
| „Man muss Passwörter ständig wechseln.“ | Sommer2025 und Sommer2026 liegen einen Versuch auseinander; Empfehlung: wechseln bei Verdacht. |
| „Ein starkes Passwort reicht für alle Konten.“ | Konten: ein Leck beim Spieleforum, alle Konten fallen. |
| „Mein Konto interessiert niemanden.“ | Über das unwichtige Konto führt der Weg zum E-Mail-Postfach und damit zu allen anderen. |

## Verfahren und Modelle

- Möglichkeiten: `n = z ** L` (Python-nah), exakt mit BigInt.
- Ausprobieren: im Mittel die Hälfte aller Möglichkeiten; Zeit = `n / 2 / rate`.
- Wörterbuchangriff, feste Reihenfolge: (1) Liste häufiger Passwörter, (2) Wort plus Anhang, (3) Buchstaben ersetzt, (4) alle Zeichenfolgen nach Länge. Gezählt werden die Versuche; Doppelte werden nicht übersprungen. Listen und Regeln sind erfunden und klein (Lernmodell).
- Passwortsatz: `listenlänge ** wortzahl`.
- Konten und zweiter Faktor: feste Regeln als Modell.

## Ansichten (`mode`)

- `moeglich` – zwei Passwortarten nebeneinander als Zahlenschloss, dazu alle Zeichenvorräte.
- `dauer` – Dauer bei sichtbarer Annahme, logarithmischer Zeitstrahl.
- `woerter` – Wörterbuchangriff an festen Beispielen, Stufe für Stufe.
- `saetze` – Würfel und Wortliste, Merksatz, Passwortmanager.
- `konten` – Wiederverwenden: ein Dienst wird gestohlen.
- `faktor` – Zwei-Faktor-Anmeldung als Ablauf.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Regler und Auswahl, Ablaufknöpfe, Antworten antippen (auch per Tastatur). Es gibt **kein** Eingabefeld für Passwörter.

## Beispiele

Zahlenschloss; kurz gegen lang; doppelt so lang; Dauer an der Anmeldeseite; Dauer mit gestohlener Datenbank; P@ssw0rt; Sommer2025/2026; Würfelsatz; Merksatz; Manager; ein Passwort für alles; eigenes Passwort je Konto; Zwei-Faktor; Phishing in Echtzeit; Üben.

## Aufgaben

Grundniveau: Zahlenschloss; Formel Zeichenvorrat hoch Länge; welches Passwort fällt zuerst; welches ist am stärksten; betroffene Konten; welche Faktoren. Erhöht: Faktor je Zeichen; Dauer in Sekunden; Möglichkeiten eines Passwortsatzes; doppelte Länge; Phishing in Echtzeit; richtiges Verhalten beim Wechseln.

## Prüfwerte (von Hand gerechnet)

- 10^4 = 10 000; 26^4 = 456 976; 94^8 = 6 095 689 385 410 816.
- 26^12 = 95 428 956 661 682 176 ≈ 16 · 94^8.
- 10^4 bei 10 Versuchen pro Sekunde: 5000 / 10 = 500 s ≈ 8,3 min.
- 7776^4 = 3 656 158 440 062 976.

## Verwendete Kern-Bausteine

`src/sim-core` (Surface, TapTarget, Zeichnen), `src/sim-core/info` (`fill`, `monoFont`). Kein neuer Kern-Code.

## Modellgrenzen

Kleine erfundene Listen; echte Angreifer haben viel größere und schlauere Regeln, die Versuchsnummern sind nur für diese Reihenfolge gültig. Rechenleistungen sind Annahmen. Konten- und Faktorregeln sind vereinfacht.

## Datenschutz und Daten

Keine Eingabe von Passwörtern; alle Beispiele, Dienste und Wörter sind erfunden.

## Bilder

Runde 120 in `docs/BILDER-WUNSCHLISTE.md` (neu: Fahrradschloss, Tresor, Monitor mit Notizzettel, Hausschlüssel, Titelbild); übrige Fotos aus anderen Simulationen.
