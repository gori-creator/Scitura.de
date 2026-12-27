# Zellen unter dem Mikroskop (zelle-mikroskop)

Klassenstufen: 5–11 (geschätzt, Lehrpläne folgen). Grundansicht für Klasse 5–8, Schalter „vertieft“ für die Oberstufe (ER, Golgi-Apparat, Ribosomen; Auflösungsgrenze).

## Lernziele
1. Ein Lichtmikroskop bedienen: kleinste Vergrößerung zuerst, scharf stellen, Blende einstellen.
2. Gesamtvergrößerung berechnen und aus dem Sehfeld die Größe einer Zelle abschätzen.
3. Tier-, Pflanzen- und Bakterienzelle vergleichen; Organellen erkennen und ihre Aufgabe nennen.
4. Größen von Molekül bis Eizelle ordnen; angeben, was Auge und Lichtmikroskop zeigen.

## Fehlvorstellungen
1. „Mehr Vergrößerung zeigt immer mehr.“ → Sehfeld wird kleiner und dunkler, die Schärfentiefe geringer; unter 0,2 µm hilft Vergrößern nicht.
2. „Pflanzenzellen haben keine Mitochondrien.“ → im Vergleich sichtbar.
3. „Jede Pflanzenzelle hat Chloroplasten.“ → Zwiebelhaut hat keine.
4. „Zellen sind flach und bunt.“ → Hinweis: Schnittbild, Modellfarben; Präparate sind oft gefärbt.
5. „Bakterien sind kleine Tierzellen.“ → kein Zellkern, keine Mitochondrien, Zellwand.

## Ansichten (`mode`)
1. **Mikroskop** (`mikro`): Rundes Sehfeld groß, daneben das Mikroskop. Präparat: Zwiebelhaut (gefärbt), Wasserpest-Blatt, Mundschleimhaut (gefärbt), Bakterien (gefärbt). Objektiv 4×/10×/40×, Okular 10×. Scharf stellen (Unschärfe wirklich sichtbar), Blende (Helligkeit und Kontrast), Präparat im Sehfeld verschieben. Bei Wasserpest bewegen sich die Chloroplasten (Plasmaströmung, Abspielen). Messstrich mit Länge und Anleitung „Zellen im Durchmesser zählen“.
2. **Zellen vergleichen** (`vergleich`): Tier-, Pflanzen- und Bakterienzelle groß nebeneinander (am Handy untereinander oder umschaltbar). Antippen eines Bestandteils hebt ihn in allen Zellen hervor und zeigt Name, Aufgabe und in welchen Zellen er vorkommt.
3. **Organellen** (`organellen`): Ein Organell groß mit Aufbau, Aufgabe und Vergleichsbild („Kraftwerk“ nur als Vergleich, mit Grenze des Vergleichs). Zoom von der Zelle hinein.
4. **Größen** (`groessen`): Logarithmischer Maßstab von 0,1 nm bis 1 mm mit ziehbarem Zeiger; Bereiche Auge, Lichtmikroskop, Elektronenmikroskop.
5. **Üben** (`ueben`): mindestens 8 Aufgabenarten, zwei Niveaus (Organell benennen, Aufgabe zuordnen, Zelltyp erkennen, Gesamtvergrößerung, Zellgröße aus dem Sehfeld, Abbildungsmaßstab, Größen ordnen, passendes Objektiv wählen).

## Prüfwerte (tests/zelle-mikroskop.test.ts)
| Größe | Wert |
|---|---|
| Gesamtvergrößerung | 10 × 4 = 40, 10 × 10 = 100, 10 × 40 = 400 |
| Sehfelddurchmesser (Sehfeldzahl 18 mm) | 4×: 4,5 mm; 10×: 1,8 mm; 40×: 0,45 mm |
| Zellgröße aus Sehfeld | 1,8 mm, 6 Zellen → 0,30 mm |
| Abbildungsmaßstab | Bild 60 mm, Zelle 30 µm → 2000 : 1 |
| Vorkommen | Zellkern: Tier, Pflanze; Ribosomen: alle drei; Zellwand: Pflanze (Zellulose), Bakterium (Murein); Chloroplasten: nur grüne Pflanzenzellen; Mitochondrien: Tier und Pflanze |

Richtwerte Größen: Glucose ≈ 1 nm, DNA-Doppelhelix 2 nm dick, Zellmembran ≈ 7–8 nm, Ribosom 20–30 nm, Viren ≈ 20–300 nm, Bakterium 1–5 µm, Mitochondrium 0,5–10 µm, Chloroplast 4–10 µm, rotes Blutkörperchen 7,5 µm, Mundschleimhautzelle ≈ 50–60 µm, Zwiebelzelle 0,2–0,4 mm lang, menschliche Eizelle ≈ 0,12 mm. Auflösung Auge ≈ 0,1 mm, Lichtmikroskop ≈ 0,2 µm.

Folgerung für die Darstellung: Im Sehfeld müssen die Größen stimmen. Bei 40× (0,45 mm) sind 1 bis 2 Zwiebelzellen in Längsrichtung zu sehen, Mundschleimhautzellen etwa 8 im Durchmesser, Bakterien nur als winzige Punkte und Stäbchen. Mitochondrien und ER sind im Lichtmikroskop nicht zu zeigen.

## Bilder (Wunsch, erst Ende Dezember; Ersatz ist gezeichnet)
Lichtmikroskop freigestellt (Seitenansicht), Zwiebelhaut gefärbt, Wasserpest-Blatt, Mundschleimhaut gefärbt, Bakterien gefärbt (je Sehfeld quadratisch, ohne Text), Küchenzwiebel, Wasserpest-Spross. Vorhandenes `wasserpest.webp` aus `zellatmung-fotosynthese` mitbenutzen.
