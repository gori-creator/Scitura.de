# Wie eine Webseite zu dir kommt (internet-weg) – Standard

Klassenstufen: 5–13 · Länder: BY NT7 2.1, Inf11 3; BW 7.3, 8.3, B10.1; BE/BB 3.2, in-Z1, in-3.1; HB 1.3; HH M2, S2.1; HE T2.1, E.1; MV 6.2, 9.3; NI S1.1, S1.2, 11 LF2.3; RP LT2, GF3, LF3; SL 7.2.3; SH N1, N3, BK3; TH 2.1.6, W7.1, W2.1, E3.1, Q4.4 (aus `docs/INFORMATIK-PLAN.md` Nr. 11) · Niveau: ab Klasse 5 („Die ganze Reise“, „Netz und Umwege“), Sek I („Adresse zerlegen“, „Namen auflösen“, „Anfrage und Antwort“), Oberstufe („Ladezeit“, „Absender und Ports“, erhöhte Aufgaben)

## Lernziele

1. Die Stationen vom Rechner bis zum Webserver nennen und ihre Aufgabe beschreiben.
2. Erklären, dass Daten über viele Router laufen und bei einem Ausfall einen anderen Weg nehmen können.
3. Eine Webadresse in ihre Teile zerlegen und erkennen, zu wem eine Adresse gehört.
4. Den Ablauf einer DNS-Auflösung mit und ohne Zwischenspeicher beschreiben.
5. Anfrage und Antwort (HTTP) mit Statuscodes lesen.
6. Private und öffentliche IP-Adresse sowie Ports unterscheiden.

## Vereinbarungen

- Anfragen blau, Antworten grün, Fehler und Ausfälle pink; immer auch beschriftet und mit Pfeilrichtung.
- Namen nur unter `.example` und `.test`, Adressen nur aus privaten Bereichen und den Dokumentationsbereichen.
- Der Weg ist der mit der kleinsten Summe der Laufzeiten (Zahlen an den Leitungen in ms, einfache Richtung).
- Ladezeit im Modell: Verbindungsaufbau 2 Umläufe, je Datei 1 Umlauf plus Datenmenge : Datenrate, eine Datei nach der anderen; kB = 1000 B.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Webseite ist schon auf meinem Rechner“ oder „im WLAN“. | „Die ganze Reise“: Der Browser bleibt leer, bis die Antwort des Servers da ist. |
| „Die Daten gehen direkt zum Server.“ | „Netz und Umwege“: mehrere Router; fällt einer aus, ändert sich der Weg. |
| „Das Internet hat eine Zentrale.“ | Jeder einzelne der Router R1, R2, R3 darf ausfallen, die Seite kommt trotzdem. |
| „Wo schule drinsteht, ist die Schule drin.“ | „Adresse zerlegen“: Der Bereich wird von rechts gelesen, `schule.example.gewinn.test` gehört zu `gewinn.test`. |
| „Eine IP-Adresse gehört zu einer Person.“ | „Absender und Ports“: Drei Geräte zu Hause haben nach außen dieselbe Adresse. |
| „Eine schnelle Leitung macht jede Seite schnell.“ | „Ladezeit“: Bei langer Laufzeit hilft mehr Datenrate kaum. |

## Ansichten (`mode`)

- `reise` – **Die ganze Reise:** 10 Schritte vom Eintippen bis zur fertigen Seite.
- `netz` – **Netz und Umwege:** Geräte antippen, ausfallen lassen, Weg neu suchen.
- `url` – **Adresse zerlegen:** Teile einer Webadresse, eigene Adresse, wem gehört sie?
- `dns` – **Namen auflösen:** vom Browser bis zum zuständigen Namensserver, mit und ohne Zwischenspeicher, Tippfehler.
- `http` – **Anfrage und Antwort:** Ablauf mit Nachrichtentext (200, 301, 304, 404) und Ladezeit.
- `adressen` – **Absender und Ports:** Adressumsetzung im Heimrouter mit drei Geräten.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- Alles in Betrieb: Rechner → Heimrouter → Provider → R1 → R3 → R4 → Server A, 2 + 5 + 4 + 5 + 5 + 2 = 23 ms.
- DNS ohne Zwischenspeicher: 8 Nachrichten; Antwort beim Helfer gespeichert: 2; im Browser gespeichert: 0.
- Ladezeit mit 40 ms Umlauf, 50 Mbit/s, HTML 20 kB, Gestaltung 10 kB, 2 Bilder zu 300 kB: 2 · 40 + 4 · 40 + 630 · 8 : 50 = 340,8 ms.

## Verwendete Kern-Bausteine

Neu: `src/sim-core/info/net` (Webadresse zerlegen, IPv4 prüfen, schnellster Weg im Netz, Gerätesymbole), gedacht auch für `routing`, `netzwerk-adressen`, `schichtenmodell`, `phishing`.

## Modellgrenzen, die genannt werden

- Echte Router kennen nicht den ganzen Weg, sondern entscheiden je nur über die nächste Station (Nr. 12 `routing`).
- Antworten bestehen in Wirklichkeit aus vielen Paketen, Browser laden Dateien gleichzeitig.
- Verschlüsselung (https) wird genannt, nicht gezeigt (Nr. 10, Nr. 75).

## Bilder

Runde 31 in `docs/BILDER-WUNSCHLISTE.md`: `laptop`, `heimrouter`, `netzrouter`, `server`, `telefonbuch`, `umschlag`, `briefkaesten`, `umleitung`, `stoppuhr`, `seekabel`, `strassenschild`. Netz, Nachrichten, Browserfenster und Tabellen bleiben gezeichnet.

Am Handy (unter 560 Einheiten Breite) hat der Netzplan eine eigene Anordnung: Weg nach draußen oben, Router in der Mitte, Server unten.
