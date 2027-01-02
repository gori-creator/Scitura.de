# Der Wald im Jahr (wald) – Biologie Nr. 55, gebaut 02.01.2027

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

1. **Stockwerke** (`stock`; `i` Lebewesen, `o` Zuordnung): gezeichneter Waldschnitt, zwölf Lebewesen hineinziehen oder Stockwerk antippen; mehrere Stockwerke können richtig sein.
2. **Licht am Boden** (`licht`; `mon` 1–12, `art` buche/fichte): durch das Jahr ziehen; Laubdach, Blüten, Helligkeit und Foto ändern sich, Kurve über das Jahr, zum Vergleich gestrichelt der andere Wald.
3. **Laub wird Erde** (`laub`; `laub` esche/buche/fichte, `jahr` 0–3): drei Netzbeutel nebeneinander (grob, fein, keimfrei) statt Schaltern für Tiere und Pilze.
4. **Baum und Pilz** (`pilz`; `pa`, `trocken`): Zucker, Wasser und Mineralstoffe wandern, Wurzelspitze in der Lupe; zwei junge Buchen im Vergleich.
5. **Forst oder Mischwald** (`forst`; `p` Anteil Fichte, `saat`, `start`, `t` Schritt): 100 Bäume, Käfer springt nur auf direkte Nachbarfichten.
6. **Üben** (`ueben`): 12 Aufgabenarten, zwei Niveaus.

## Prüfwerte

Nachgeschlagen (Suchergebnisse, 01.01.2027):

- Licht in der Krautschicht: vor dem Laubaustrieb etwa 50 %, im belaubten Wald etwa 2 % (NABU); ein Arbeitsblatt nennt 10 %. Angabe „wenige Prozent“.
- Eschenlaub wird schneller zersetzt als Buchenlaub, Fichtenstreu gilt als schwer abbaubar (Universität Göttingen). In zwölf Monaten verlor Streu im Buchenwald auf Kalk etwa 50 % (Streubeutel).
- Fichten außerhalb ihrer natürlichen Standorte sind anfällig für Borkenkäfer und Wind (Umweltbundesamt).

- Nachgetragen 02.01.2027: Stockwerke je nach Quelle Moos bis 10 oder 15 cm, Kraut bis 1 oder 1,5 m, Strauch bis 3 oder 5 m. Bäume geben etwa ein Zehntel bis ein Viertel ihrer Produktion an Pilzpartner ab (NABU). Feine Netzbeutel, die Bodentiere ausschließen, hemmen den Abbau deutlich (Verhandlungen der Gesellschaft für Ökologie; dort Mais- und Weizenstreu, Buche im Solling).

**Modell Licht:** Licht = 50 % · e^(−0,54 · B), B = Blattfläche je Bodenfläche, Buche 0 bis 6 im Jahreslauf. Probe B = 0: 50 %; 3: 9,9 %; 6: 2,0 %.

**Modell Laub:** Rest = 100 % · e^(−k · Jahre), k Esche 1,2, Buche 0,5, Fichte 0,3 (Modellwerte; belegt ist nur die Reihenfolge). Probe nach 2 Jahren: 9,1 %, 36,8 %, 54,9 %. Feines Netz: 0,45 · k (Annahme). Keimfrei: k = 0,03 (Annahme).

**Modell Forst:** 10 × 10 Bäume, befallen wird jede über direkte Nachbarn (nicht schräg) verbundene Fichte. Mittel aus vielen Läufen bei zufälliger Startfichte: p = 40 %: 7 Bäume; 60 %: 31; 80 %: 78; 100 %: 100.

**Modell Wachstum:** Höhe junger Buchen mit Pilz 1,0 (feucht) und 0,8 (trocken), ohne Pilz 0,65 und 0,35; nur Vergleichswerte, im Bild als Modellwerte benannt.

**Noch zu prüfen:** Faktor 0,45 für das feine Netz, Wachstumswerte der jungen Buchen, Monatswerte der Blattfläche.

## Grenzen und Ton

Das Raster zeigt nur die Ausbreitung, nicht Wetter oder Abwehr der Bäume. Forstwirtschaft nicht abwerten: Holz wird gebraucht. Pilze nur ansehen, kein Hinweis auf Essbarkeit.

## Bilder

Eingebaut: alle zwölf gelieferten Fotos; dazu reh, fuchs, waldkauz, pilze (aus `nahrungsnetz`), eichhoernchen (`angepasstheit`), farn (`dynamische-systeme`), regenwurm, kellerassel (`wirbellose`), buchenwald (`oekologische-nische`). Offen: Wald im Herbst und Winter, zersetztes Laub (Wunschliste Runde 241). Titelbild bestellt (P61).
