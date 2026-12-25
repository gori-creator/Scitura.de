# Steckbrief: Wirkungen und Gefahren des Stroms (`stromwirkungen`)

Physik, Elektrizitätslehre, Klasse 5–9. Ausbau, Stand 25.12.2026.

## Mängel vor dem Ausbau

- Kaum Diagramme und Wertetabellen; nur bei Kran und Galvanik kleine Darstellungen.
- „Wirkungen“: nur der Stromkreis; durch den Innenwiderstand passte P nicht zu U · I.
- „Gefahr“: viel leere Fläche, keine Einordnung im Diagramm.
- „Schutz“: unklare Plakette „…“, Sicherung, FI und Schutzleiter nicht nebeneinander vergleichbar.
- „Üben“: acht Aufgabenarten, meist nur Text mit großer Leerfläche, ohne Skizze und Foto.
- Gezeichneter Ersatz für Personen als Strichfigur.

## Was geändert wurde

- Code in Module geteilt (Szenen je Ansicht, Aufgaben, Skizzen, Kacheln, Texte, Beispiele).
- Jede Ansicht: Szene, Diagramm, Vergleichstabelle, Fotos. Alle Werte von `mode` und die alten Parameter bleiben gültig.
- Neu: `hsicht` (Leiste / Energie an einem Tag), `kmin`, `lh`, `fall` (Körperschluss / Überlast / beide Leiter), `vd`, `vi`.
- Zwölf Aufgabenarten auf zwei Niveaus, je mit Skizze oder Foto.
- Rechnung: I = U / R ohne Innenwiderstand (6-V-Lampe 0,5 A, Kurzschluss 15 A), P = U · I, Q = R · I² · t, E = P · t, Faraday.

## Widerlegte Fehlvorstellungen

| Fehlvorstellung | Wo |
|---|---|
| Strom wird verbraucht | „Wirkungen“: zwei Strommesser vor und hinter dem Gerät |
| Nur die Spannung zählt | „Gefahr“: Körperstrom, trockene und nasse Haut |
| Vogel ist isoliert | „Vogel“: Spannung zwischen den Füßen |
| FI schützt vor Überlast | „Schutz“, Fall Überlast |
| Sicherung schützt vor Stromschlag | „Schutz“, Fall beide Leiter; Aufgabe „Fehlvorstellung“ |
| Viel Watt heißt viel Verbrauch | „Haushalt“, Energie an einem Tag |

## Modellannahmen und Richtwerte (Entwurf, fachlich zu prüfen)

- Geräte mit festem Widerstand (12 / 4 / 6 / 20 Ω); ein Glühdraht verhält sich in Wirklichkeit anders.
- Körperwiderstand 3000 Ω trocken, 1000 Ω nass, auch bei Kleinspannung. Dort überschätzt das Modell den Strom (Autobatterie nass 12 mA).
- Stromweg Person zur Erde 2000 Ω, Schleifenwiderstand bei Körperschluss 1 Ω.
- FI 30 mA; Loslassschwelle etwa 10 mA; Kammerflimmern ab etwa 50 mA.
- Vogel: 10 kΩ (Annahme), Leitung 10⁻⁴ Ω je Meter.
- Kabel 10 m, 1,5 mm² Kupfer; Kühlschrank im Mittel 17 W; Nutzungsdauern am Tag sind Beispiele; 0,35 € je kWh.
- Haltekraft des Lasthebemagneten: vereinfachte Sättigungskurve.

## Offen

- Zehn neue Fotos: `docs/BILDER-WUNSCHLISTE.md`, Runde 179. Bis dahin Ersatzzeichnungen.

## Prüfung (25.12.2026)
- Formeln, alle Aufgabenarten, Polungen, Schutzmaßnahmen und deutsches Lernmaterial nachgerechnet; Ansichten am Computer und Handy angesehen.
- Hinweis bei kleinen Spannungen direkt in der Ansicht (Modell überschätzt den Körperstrom), Wechselspannungszeichen statt Batterie bei 230 V, Gerätefoto bei Kurzschluss abgeblendet, vereinfachtes Auslösen der Sicherung im Lernmaterial genannt.
- Offen: Körper- und Vogelwiderstand, Loslassschwelle und Schleifenwiderstand sind Richtwerte ohne nachgeschlagene Quelle; Tastaturbedienung und Screenreader.
