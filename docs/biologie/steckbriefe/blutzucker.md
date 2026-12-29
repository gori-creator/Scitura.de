# Blutzucker und Hormone (blutzucker) – Biologie Nr. 18, Entwurf

Klassenstufen: 8–12 (geschätzt), Rezeptor und Regelkreis-Begriffe als Vertiefung · Voraussetzung: Blutkreislauf. Verweise: `kohlenhydrate`, `verdauung`, `synapse` (Rezeptor), `systemdynamik` (Rückkopplung).

## Lernziele

1. Hormone als Botenstoffe beschreiben, die über das Blut nur auf Zellen mit passendem Rezeptor wirken.
2. Die Wirkung von Insulin und Glucagon als Gegenspieler erklären.
3. Den Blutzucker als Regelkreis mit Sollwert, Messung, Stellgröße und negativer Rückkopplung beschreiben.
4. Verläufe nach Mahlzeit, Sport und Fasten deuten.
5. Diabetes Typ 1 und Typ 2 als verschiedene Störungen des Regelkreises unterscheiden.

## Fehlvorstellungen

| Fehlvorstellung | Wie die Simulation sie widerlegt |
|---|---|
| Insulin baut Zucker ab. | Es lässt Muskel- und Fettzellen Glucose aufnehmen und die Leber Glykogen aufbauen. |
| Glucagon ist dasselbe wie Glykogen. | Hormon und Speicherstoff getrennt gezeichnet und beschriftet. |
| Ohne Essen sinkt der Blutzucker auf null. | Die Leber gibt Glucose ab. |
| Diabetes kommt einfach vom Zuckeressen. | Typ 1: Immunsystem zerstört B-Zellen; Typ 2: mehrere Ursachen, auch Veranlagung. |
| Hormone wirken auf alle Zellen gleich. | Nur Zellen mit Rezeptor antworten. |

## Ansichten (`mode`)

1. **Regelkreis im Körper** (`kreis`; `zustand` = hoch/normal/niedrig): Bauchspeicheldrüse, Leber, Muskel, Fettgewebe, Gehirn; Hormone laufen im Blut, Pfeile folgen dem Zustand.
2. **An der Zelle** (`zelle`; `insulin` 0/1, `rezeptor` 0/1): Insulin bindet am Rezeptor, Glucosetransporter wandern in die Membran, Glucose strömt ein.
3. **Ein Tag** (`tag`; `essen`, `sport`): Kurve von Glucose, Insulin und Glucagon über 24 h, Mahlzeiten und Bewegung auf der Zeitleiste verschieben.
4. **Du regelst** (`hand`): selbst Insulin oder Glucagon freisetzen und den Wert im Bereich halten; danach Vergleich mit dem automatischen Regelkreis.
5. **Störungen** (`stoerung`; `typ` = ohne/typ1/typ2): Glucosekurve nach demselben Zuckergetränk im Vergleich, Ursache an Zelle und Drüse.
6. **Hormone im Überblick** (`hormone`; `h`): Insulin, Glucagon, Adrenalin, Thyroxin mit Drüse, Ziel und Wirkung; Vergleich Hormon und Nerv (langsam und breit gegen schnell und gezielt).
7. **Üben** (`ueben`): mindestens 12 Aufgabenarten, zwei Niveaus.

## Modell

Einfaches Minutenmodell, reiner Lerninhalt: Glucose G in mg/dL, Insulin I und Glucagon N relativ (Ruhe = 1). Zufluss aus Mahlzeit und Leber, Abfluss in Gehirn (vom Insulin unabhängig), Muskel und Fett (mit Insulin, bei Bewegung auch ohne). Parameter so wählen, dass die Prüfwerte gelten. Im Bild: „vereinfachtes Modell“.

## Prüfwerte (Richtwerte)

- Nüchtern 70 bis 99 mg/dL (3,9 bis 5,5 mmol/L); Umrechnung 18 mg/dL = 1 mmol/L (90 mg/dL = 5,0 mmol/L).
- Nach dem Essen ohne Störung: Höchstwert unter 140 mg/dL nach 30 bis 60 min, nach 2 bis 3 h wieder nahe am Ausgangswert.
- Blutmenge 5 L bei 90 mg/dL: 50 dL · 90 mg = 4,5 g Glucose im Blut (etwa 1,5 Stück Würfelzucker zu 3 g).
- Glykogen: Leber etwa 100 g, Muskeln etwa 400 g; Muskelglykogen gelangt nicht als Glucose ins Blut.
- Gehirn: etwa 120 g Glucose am Tag, also 5 g je Stunde.
- Störung im Modell: Typ 1 ohne Behandlung: Insulin nahe 0, Wert bleibt hoch. Typ 2: Insulin vorhanden (anfangs oft erhöht), Wirkung schwächer, Wert sinkt langsamer. Zwei Stunden nach dem Zuckergetränk (75 g Glucose) gilt ein Wert ab 200 mg/dL als Zeichen für Diabetes, unter 140 als unauffällig; nur ärztliche Untersuchung entscheidet.

## Grenzen

Kein medizinischer Rat, keine Dosierung (keine Einheiten Insulin), keine Diagnose, keine Eingabe eigener Werte. Keine Schuldzuweisung, keine Bewertung von Körpergewicht oder Essen. Hinweis im Lernmaterial: Wer Fragen zur eigenen Gesundheit hat, wendet sich an eine Ärztin oder einen Arzt. In „Du regelst“ steht: „Spielmodell, nicht für echte Behandlung“.

## Bilder

Runde 212: Blutzuckermessgerät ohne Marke, Glas Zuckergetränk, Frühstück, Titelbild. Zuerst vorhandene Motive prüfen (`koerper` aus `herz-kreislauf`, Brot, Zucker aus `kohlenhydrate`). Organe und Zellen zeichnet die Simulation.
