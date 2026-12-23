# Gefahren erkennen: Phishing und Schutzziele (phishing) – Standard

Klassenstufen: 7–13 · Länder: BY NT7 2.2, Inf12 6; BW 7.4, 9.3, LF8; BE/BB 3.3; HB Q1; HH S2.1; HE Q2.4; NW WP6, EF4, Q5; RP GF3, LF9; SL 7.2.4, 8.1.1; SH I3, N2, BK3; SN GK4; ST 10.2.2; TH Q4.4 (aus `docs/INFORMATIK-PLAN.md` Nr. 66) · Niveau: Sek I / GK

## Lernziele

1. Eine Webadresse in Protokoll, Unterdomain, Domain, Endung und Pfad zerlegen und sagen, wem die Seite gehört.
2. In erfundenen Nachrichten Warnzeichen erkennen und zwischen Betrug und echter Nachricht unterscheiden.
3. Nach einem Fehler in sinnvoller Reihenfolge handeln (nicht klicken, selbst prüfen, melden, Zugang sichern).
4. Vorfälle den Schutzzielen Vertraulichkeit, Integrität, Verfügbarkeit und Authentizität zuordnen und begründen.
5. Schadprogramme grob einordnen und eine Datensicherung nach der 3-2-1-Regel beurteilen.

## Fehlvorstellungen (Ansicht „Irrtümer“ und im Ablauf)

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Betrug erkennt man an Rechtschreibfehlern.“ | Fehlerfreie Betrugsnachricht neben echter Nachricht mit Tippfehler. |
| „Schloss im Browser heißt sichere Seite.“ | Zwei Adressen mit Schloss, eine fremde Domain. |
| „Der Absendername beweist, wer schreibt.“ | Gleicher Anzeigename, andere Adresse. |
| „Mir passiert das nicht.“ | Zeitdruck und Müdigkeit: Jede Person kann hereinfallen; wichtig ist schnelles Handeln. |
| „Ein Backup auf der angeschlossenen Festplatte reicht.“ | Kalender: Erpressungsprogramm verschlüsselt Rechner und Festplatte. |
| „Antivirus hält alles auf.“ | Antivirus kennt nicht jedes Programm und keine gefälschte Nachricht. |

## Modelle und Regeln

- Adresse: `Protokoll://[Benutzerangabe@]Rechnername[:Port]/Pfad`. Die Benutzerangabe steht vor dem `@`; der Rechnername endet am ersten `/`, `?` oder `#`. Lernmodell: Domain = die letzten zwei Teile des Rechnernamens (echte Endungen wie zweiteilige Länderendungen brauchen eine Liste, das Modell nennt das).
- Warnzeichen: Zeitdruck, Drohung, Gewinn, Geldforderung, Geheimhaltung, Absender passt nicht, Link passt nicht, Anhang, Frage nach Code oder Passwort. Eine Nachricht gilt als Betrug, wenn sie mindestens ein Zeichen hat (nur in diesem Modell, echte Fälle können unklar sein).
- Backup: Tag k (1–14) erzeugt eine neue Datei, gesichert wird am Tagesende, der Vorfall tritt am Morgen von Tag d ein. Vier Strategien (keine; Festplatte dauerhaft angeschlossen; Festplatte sonntags; 3-2-1) und vier Vorfälle (Festplatte defekt, Erpressungsprogramm, Diebstahl, Brand).
- Kein Schadprogramm wird nachgebaut oder technisch erklärt, wie man es baut.

## Ansichten (`mode`)

- `adressen` – Webadressen zerlegen (Schritt für Schritt) und E-Mail-Absender prüfen.
- `nachricht` – erfundene Mail, SMS, Messenger-Nachricht, QR-Aushang: Stellen antippen, Warnzeichen finden, Betrug oder echt entscheiden.
- `tun` – Entscheidungsweg „Was tun?“ für sechs Lagen.
- `ziele` – Vorfälle den vier Schutzzielen zuordnen.
- `backup` – Schadprogramme einordnen; 3-2-1-Kalender.
- `irrtum` – sechs Irrtümer mit Gegenbeispiel.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

Grundniveau: Domain lesen, echte Adresse finden, Warnsatz finden, Warnzeichen benennen, Schutzziel zu Vorfall, Schadprogramm einordnen. Erhöhtes Niveau: schwierige Adresse, Warnzeichen zählen, alle Schutzziele eines Vorfalls, gerettete Dateien zählen, passende Sicherung wählen, richtige Reihenfolge nach einem Fehler.

## Prüfwerte (von Hand)

- `https://musterbank.example.konto-pruefen.test/login`: Domain `konto-pruefen.test`, Unterdomain `musterbank.example`, Pfad `/login`.
- `https://musterbank.example@konto-hilfe.test/`: Rechnername `konto-hilfe.test`, „musterbank.example“ ist nur eine Benutzerangabe.
- Erpressungsprogramm am Tag 10, Festplatte dauerhaft angeschlossen: 0 von 9 Dateien übrig; Festplatte sonntags: 7 von 9; 3-2-1: 9 von 9.
- Festplattendefekt am Tag 10, sonntags: 7 von 9; dauerhaft angeschlossen: 9 von 9.

## Modellgrenzen

Alle Nachrichten, Adressen und Anbieter sind erfunden (`.example`, `.test`). Ein gültiger Absender beweist nichts, Absender lassen sich fälschen. Die Zuordnung zu Schutzzielen folgt den gegebenen Angaben; manche Pläne zählen Authentizität zur Integrität.

## Datenschutz und Daten

Keine Eingabefelder für Daten, keine klickbaren Links, keine echten Marken, Banken, Behörden oder Personen; Personen nur als Namen auf Geräten oder Namensschildern. Nichts wird gespeichert.

## Bilder

Runde 121 in `docs/BILDER-WUNSCHLISTE.md`. Vorhandene Fotos (Briefkasten, Briefumschlag, Paket, Handy, Laptop, Server, Siegelstempel, Brief mit Siegel, Schlüsselbund, Lupe, Ausweis, Haustür, Warnlampe, Zahlenschloss) werden wiederverwendet; neu: Angelhaken, externe Festplatte, Tresor, Rauchmelder, Notfallkoffer, Pinnwand mit Zettel.
