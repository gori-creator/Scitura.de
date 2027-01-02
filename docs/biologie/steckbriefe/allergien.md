# Allergien (allergien) – Biologie Nr. 64, Entwurf

Klassenstufen: 8–9 · Voraussetzung: `immunsystem`. Verweise: `erste-hilfe` (Notruf), `bluetenpflanzen` (Pollen), `atmung`.

**Abgrenzung:** Antikörper allgemein, Impfung und die Kurve von Erst- und Zweitkontakt bleiben in `immunsystem`. Hier: IgE, Mastzelle, Alltag.

## Lernziele

1. Allergie als Abwehr gegen einen harmlosen Stoff erklären.
2. Ersten und weiteren Kontakt unterscheiden.
3. Die Rolle von IgE, Mastzelle und Histamin beschreiben.
4. Einen Pollenkalender lesen.
5. Im Notfall wissen, dass schnelle Hilfe über 112 nötig ist.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Eine Allergie ist Einbildung oder Schwäche. | „Kontakt“: Vorgänge an Zellen sind messbar. |
| Beim ersten Kontakt niest man schon. | „Kontakt“: Erst werden Mastzellen mit IgE beladen. |
| Wer IgE im Blut hat, ist krank. | „Testfelder“: Sensibilisierung ohne Beschwerden ist häufig. |
| Unverträglichkeit und Allergie sind dasselbe. | Aufgabenart „Zuordnen“: Beim Milchzucker fehlt ein Enzym, kein IgE beteiligt. |

## Ansichten (`mode`)

1. **Erster und zweiter Kontakt** (`kontakt`; `k` Kontakt 1–3, `s` Schritt): Pollen auf die Schleimhaut ziehen; IgE entsteht und heftet sich an Mastzellen, erst später folgt die Reaktion.
2. **An der Mastzelle** (`mast`; `b` Allergenmenge, `e` IgE-Beladung, `block` 0/1): Allergen verbindet zwei Antikörper, Histamin wird frei; ein Blocker besetzt die Histamin-Andockstelle, nicht das Allergen.
3. **Pollenkalender** (`pollen`; `m` Monat, `wetter` trocken/Regen): Monat drehen, Balken lesen, aus einem Beschwerdetagebuch den Auslöser finden.
4. **Testfelder** (`test`; `person` 1–4): Tropfen auf gezeichnete Hautfelder setzen, mit Kontrollfeldern vergleichen, Befund und Beschwerden getrennt beurteilen.
5. **Notfall erkennen** (`notfall`; `s` Schritt): Geschichte in Bildern, Schritte ordnen.
6. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 02.01.2027):

- Heuschnupfen bei Kindern und Jugendlichen: 8,8 % in zwölf Monaten (RKI, KiGGS Welle 2). Sensibilisierung bei Erwachsenen gegen mindestens ein Inhalationsallergen: fast die Hälfte (RKI, DEGS1).
- Pollen: Hasel und Erle ab Januar, teils Dezember; Birke mit Höhepunkt im Frühjahr; Gräser vor allem Ende Mai bis Juli; Beifuß und Ambrosia im Spätsommer (onmeda, Umweltministerium, Altmeyers). Monate schwanken nach Ort und Jahr. Vor dem Bau mit dem Kalender des Polleninformationsdienstes abgleichen.
- Notfall: ERC-Leitlinie Erste Hilfe 2025: Adrenalin-Autoinjektor in die Außenseite des Oberschenkels, so früh wie möglich; zweite Gabe, wenn die Zeichen nach 5 Minuten bleiben. Notruf 112. Lagerung: Quellen uneinig, daher weglassen. Die deutsche S2k-Leitlinie Anaphylaxie (AWMF 061-025, 2021) war bis 31.01.2026 gültig, eine Nachfolgerin wurde **nicht gefunden: vor dem Bau prüfen**.

**Modell Reaktion:** R = b·e / (1 + b·e), ohne Einheit. Probe b = 1, e = 1: 0,50; b = 3, e = 1: 0,75; e = 0: 0, also keine Reaktion ohne IgE. Kein Maß für echte Beschwerden.

## Grenzen und Ton

Keine Diagnose, keine Arzneimittelnamen, keine Empfehlung zu Ernährung oder Behandlung, kein Selbsttest. Eigener Notfallplan geht immer vor. Betroffene nicht bloßstellen, niemals Allergene im Unterricht ausprobieren. Nur Soforttyp; Kontaktallergie verläuft anders. Vor Veröffentlichung fachlich gegenlesen lassen.

## Bilder

Geliefert (`incoming/allergien`): birkenkaetzchen in 3, pollen-rem in 1 und 3, hausstaubmilbe-rem und erdnuesse in 4, nasenspray in 2 (ohne Empfehlung), notfall-pen in 5. Vorhanden: haselkaetzchen (`bluetenpflanzen`) in 3, nuesse (`naehrstoffe`) und katze (`haustiere`) in 4. pollen-rem zeigt gemischte Formen: nicht mit Birke beschriften. Mastzelle zeichnen. Titelbild geliefert (P62).
