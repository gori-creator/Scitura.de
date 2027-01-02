# Der Wald im Jahr (wald) – Biologie Nr. 55, Entwurf

Klassenstufen: 5–8 · Verweise: `nahrungsnetz` (Wer frisst wen), `oekologische-nische` (Bäume nach Feuchte und Säure), `fotosynthese-faktoren`, `klimawandel-lebewesen` (Borkenkäfer und Temperatur), `bestimmen` (Blätter).

## Lernziele

1. Die Stockwerke des Waldes nennen und Pflanzen und Tiere zuordnen.
2. Erklären, warum Frühblüher vor dem Laubaustrieb blühen.
3. Beschreiben, wie Laub zu Humus wird und wer daran beteiligt ist.
4. Die Partnerschaft von Baum und Pilz erklären (Mykorrhiza).
5. Monokultur und Mischwald bei Sturm und Käferbefall vergleichen.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Am Waldboden ist es im Sommer am hellsten. | „Licht am Boden“: Im Sommer kommen nur etwa 2 % an. |
| Totes Holz ist Abfall. | „Stockwerke“: Totholz ist Wohnung und Nahrung. |
| Laub löst sich von allein auf. | „Laub wird Erde“: Ohne Bodenlebewesen bleibt es fast liegen. |
| Pilze sind Pflanzen und schaden Bäumen. | „Baum und Pilz“: Viele tauschen Stoffe zum beiderseitigen Nutzen. |

## Ansichten (`mode`)

1. **Stockwerke** (`stock`; `o` Platz der Lebewesen, `wer`): Schnitt durch den Wald, zwölf Lebewesen an ihren Ort ziehen; manche gehören in mehrere Stockwerke.
2. **Licht am Boden** (`licht`; `mon` 1–12, `art` buche/fichte): Jahresrad drehen; Laubdach, Lichtmesser und Kräuter ändern sich, Kurve über das Jahr. Im Fichtenforst bleibt es gleich dunkel.
3. **Laub wird Erde** (`laub`; `art` esche/buche/fichte, `jahr` 0–3, `tiere` 0/1, `pilze` 0/1): zwei Netzbeutel, grob und fein; Bodenlebewesen ausschließen und wiegen.
4. **Baum und Pilz** (`pilz`; `pa` Partner 0/1, `trocken` 0/1): Wurzel in der Lupe; Zucker wandert zum Pilz, Wasser und Mineralstoffe zum Baum. Verbindung trennen und Wachstum vergleichen.
5. **Forst oder Mischwald** (`forst`; `p` Anteil Fichte, `seed`, `start`): Raster aus 100 Bäumen, Käfer an einer Fichte aussetzen; er springt nur auf Nachbarfichten.
6. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Licht in der Krautschicht: vor dem Laubaustrieb etwa 50 %, im belaubten Wald etwa 2 % (NABU); ein Arbeitsblatt nennt 10 %. Angabe „wenige Prozent“.
- Eschenlaub wird schneller zersetzt als Buchenlaub, Fichtenstreu gilt als schwer abbaubar (Universität Göttingen). In zwölf Monaten verlor Streu im Buchenwald auf Kalk etwa 50 % (Streubeutel).
- Fichten außerhalb ihrer natürlichen Standorte sind anfällig für Borkenkäfer und Wind (Umweltbundesamt).

**Modell Licht:** Licht = 50 % · e^(−0,54 · B), B = Blattfläche je Bodenfläche, Buche 0 bis 6 im Jahreslauf. Probe B = 0: 50 %; 3: 9,9 %; 6: 2,0 %.

**Modell Laub:** Rest = 100 % · e^(−k · Jahre), k Esche 1,2, Buche 0,5, Fichte 0,3 (Modellwerte; belegt ist nur die Reihenfolge). Probe nach 2 Jahren: 9,1 %, 36,8 %, 54,9 %. Ohne Tiere und Pilze k = 0,05.

**Modell Forst:** 10 × 10 Bäume, befallen wird jede über direkte Nachbarn (nicht schräg) verbundene Fichte. Mittel aus vielen Läufen bei zufälliger Startfichte: p = 40 %: 7 Bäume; 60 %: 31; 80 %: 78; 100 %: 100.

## Grenzen und Ton

Das Raster zeigt nur die Ausbreitung, nicht Wetter oder Abwehr der Bäume. Forstwirtschaft nicht abwerten: Holz wird gebraucht. Pilze nur ansehen, kein Hinweis auf Essbarkeit.

## Bilder

Geliefert (`incoming/wald`): wald-fruehling, wald-sommer, buschwindroeschen in 2; buntspecht, eichelhaeher, moospolster, totholz in 1; buchenblaetter in 3; steinpilz in 4; fichtenforst, borkenkaefer, fichten-tot in 5. Vorhanden: reh, fuchs, waldkauz, pilze (`nahrungsnetz`), eichhoernchen (`angepasstheit`), farn (`dynamische-systeme`) in 1; buchenwald, kiefernwald (`oekologische-nische`). Waldschnitt, Bodentiere und Wurzeln zeichnen. Titelbild bestellt (P61).
