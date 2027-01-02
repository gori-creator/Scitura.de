# Blut und Blutgruppen (blut) – Biologie Nr. 60, gebaut 02.01.2027

Klassenstufen: 7–10 · Voraussetzung: `herz-kreislauf`. Verweise: `atmung` (Gasaustausch), `immunsystem` (Abwehr, Antikörper), `osmose` (Blutkörperchen in Salzlösung), `humangenetik`.

## Lernziele

1. Plasma, rote und weiße Blutkörperchen und Blutplättchen mit ihren Aufgaben nennen.
2. Einen Blutausstrich lesen und die Zelltypen unterscheiden.
3. Den Wundverschluss in Schritten ordnen: Gefäß verengt sich, Pfropf, Fibrinnetz.
4. AB0- und Rhesus-Gruppe aus einem Testkärtchen bestimmen.
5. Begründen, welche Blutkonserven verträglich sind, für Blutzellen und für Plasma.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Blut ist eine rote Flüssigkeit. | „Zentrifuge“: Die Flüssigkeit ist gelblich, rot sind nur die Zellen. |
| Blut ohne Sauerstoff ist blau. | Aufgabenart „Stimmt das?“: dunkelrot; Blau ist nur eine Zeichenfarbe. |
| Gruppe 0 kann alles spenden und alles bekommen. | „Spenden“: Empfangen kann 0 nur Zellen von 0. |
| Gerinnen heißt eintrocknen. | „Wunde“: Ein Netz aus Eiweiß entsteht, auch unter Flüssigkeit. |

## Ansichten (`mode`)

1. **Zentrifuge** (`trenn`; `t` 0–10 min, `hk` Zellanteil 30–55 %, `teil` Schicht, `an` läuft): Schichten entstehen im Foto des Röhrchens; Schicht antippen für Inhalt und Aufgabe.
2. **Blut unter dem Mikroskop** (`ausstrich`; `x`, `y` Lage, `fund` gefundene weiße Zellen, `zelle`): Sehfeld ziehen, Zellen antippen, alle fünf Arten weißer Zellen finden. Gezählt wird nicht, weil im Modell zu viele weiße Zellen liegen.
3. **Wunde schließt sich** (`wunde`; `s` Schritt, `plaett`, `ca`): vier Schritte; ohne Plättchen endet der Vorgang nach Schritt 1, ohne Calcium nach Schritt 2.
4. **Blutgruppe bestimmen** (`test`; `probe` 1–8, `tropf`, `tipp`): drei Felder betropfen, Gruppe wählen; erst danach zeigt die Lupe Merkmale und Antikörper.
5. **Spenden und empfangen** (`spende`; `e`, `k`, `art` zellen/plasma): Beutel und Blut des Empfängers, Anteil passender Spender.
6. **Üben** (`ueben`): zwölf Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Etwa 55 % Plasma, 45 % Zellen. Rote Blutkörperchen 4 bis 6 Millionen je µl, Lebensdauer etwa 120 Tage; Plättchen 150 000 bis 400 000 je µl, 5 bis 12 Tage (Amboss, Apotheken.de). Weiße: Quelle nennt 6000 bis 8000 je µl; Lehrbuchspanne 4000 bis 10 000 noch prüfen.
- Thrombin wandelt Fibrinogen in Fibrin um, Calcium ist nötig (Pharmazeutische Zeitung). Keine Zeiten in Minuten nennen, die Messverfahren unterscheiden sich.
- Häufigkeit, Beispiel Mitteleuropa: A 43, 0 41, B 11, AB 5 %; Rhesus-positiv 85 % (Apotheken Umschau); A positiv 37, 0 positiv 35 % (DRK-Blutspendedienst). Weltweit anders verteilt.
- Zellen: 0 negativ passt für alle, AB positiv verträgt alle; Plasma umgekehrt, AB passt für alle (DocCheck, Amboss).

**Regel für Tests:** Zellen verträglich, wenn die Konserve kein Merkmal (A, B, D) trägt, das dem Empfänger fehlt. Plasma verträglich, wenn es keinen Antikörper gegen A oder B des Empfängers enthält. Probe Empfänger B negativ: nur B negativ und 0 negativ, Anteil passender Spender 0,15 · (0,11 + 0,41) = 7,8 %.

**Rechnung:** 5 L mit 5 Millionen Zellen je µl sind 25 Billionen rote Blutkörperchen; bei 120 Tagen Lebensdauer entstehen rund 2,4 Millionen je Sekunde.

**Noch zu prüfen:** Weiße Blutkörperchen: Simulation nennt 6000 bis 8000 je µl (Quelle oben), die Lehrbuchspanne ist breiter. Annahmen im Modell: Tempo der Trennung, Blutaustritt je Schritt (100, 55, 15, 2, 0 %), „eine weiße auf 700 rote“ aus den Mittelwerten gerechnet. Kurzbeschreibungen der fünf weißen Zellen sind Lehrbuchwissen. Vor der Veröffentlichung sollte eine Lehrkraft die Ansicht „Spenden und empfangen“ lesen.

## Grenzen und Ton

Sachlich, kein Spendenaufruf, keine Deutung eigener Werte. Echte Kliniken geben möglichst gleiche Gruppen und testen vorher; weitere Merkmale fehlen hier. Keine Blutentnahme im Unterricht. Kein Zusammenhang von Blutgruppe und Charakter. Kein Vaterschafts-Beispiel mit Familien.

## Bilder

Eingebaut: 6 Fotos in `src/assets/sims/blut` (Liste in `docs/BILDER.md`). Sehfeld, Gefäß, Rotor, Testkarte, Merkmale und Antikörper sind gezeichnet. Den Plasmabeutel färbt die Simulation aus dem Blutbeutel um. Nachbestellt in Runde 246. Titelbild bestellt (P61).
