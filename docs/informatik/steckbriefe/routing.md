# Datenpakete und Routing (routing) – Standard

Klassenstufen: 7–13 · Länder: BY Inf11 3; BW 10.2, B10.1, LF7; BE/BB in-3.3; HH M2, S2.1; MV 9.3, Q5.1; RP LF3; SL 7.2.3; SH N1, BK3; SN 9.3, GK3, LK7; ST 10.2.2; TH Q4.4 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `routing-pakete` · Baut auf `internet-weg` (Nr. 11) auf.

## Lernziele

1. Erklären, warum Nachrichten in nummerierte Pakete zerlegt werden, und sie wieder zusammensetzen.
2. Beschreiben, was bei falscher Reihenfolge und bei einem verlorenen Paket passiert.
3. Eine Routingtabelle lesen: Ziel → nächste Station. Ein Paket damit durch das Netz führen.
4. Tabellen selbst ausfüllen und Schleifen erkennen.
5. Folgen einer gekappten Leitung bestimmen: neuer Weg, geänderte Tabellen.
6. (Leistungskurs) Erklären, wie Router ihre Tabellen durch Austausch mit den Nachbarn aufbauen, und die Grenze „Zählen bis unendlich“ beschreiben.
7. (Oberstufe) Zu einer IP-Adresse die passende Tabellenzeile mit dem längsten Präfix finden.

## Vereinbarungen

- Sechs Router R1 bis R6, drei Rechner A (an R1), B (an R6), C (an R5). Zahlen an den Leitungen = Laufzeit in ms, zugleich „Kosten“.
- Der Weg ist immer der mit der kleinsten Summe. Das Netz ist so gewählt, dass er bei jeder einzelnen gekappten Leitung eindeutig ist.
- Pakete werden im Abstand von 2 ms abgeschickt. Kopf 20 Byte, Inhalt 1 Byte je Zeichen.
- Austausch der Tabellen in Runden: Alle Router schicken gleichzeitig ihre Entfernungen an die Nachbarn.
- Adressen nur aus privaten Bereichen und den Dokumentationsbereichen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Eine Nachricht reist als Ganzes.“ | „Nachricht in Paketen“: Jedes Paket hat einen eigenen Kopf und reist für sich. |
| „Was zuerst losgeht, kommt zuerst an.“ | Mit verschiedenen Wegen überholt Paket 2 das Paket 1. |
| „Geht ein Paket verloren, ist alles verloren.“ | Nur das fehlende Paket wird noch einmal geschickt. |
| „Jeder Router kennt den ganzen Weg.“ | „Routingtabellen“: Jede Tabelle nennt nur die nächste Station. |
| „Der Weg mit den wenigsten Stationen ist der schnellste.“ | A nach B: vier Leitungen zwischen Routern (7 ms) schlagen zwei (10 ms). |
| „Eine Zentrale verteilt die Tabellen.“ | „Tabellen aufbauen“: Router fragen nur ihre Nachbarn. |

## Ansichten (`mode`)

- `pakete` – **Nachricht in Paketen:** zerlegen, unterwegs, Ankunft, Zusammensetzen; ein Weg oder verschiedene Wege; ein Paket geht verloren.
- `leitung` – **Leitung kappen:** Leitungen antippen, neuer Weg, welche Tabellen ändern sich?
- `tabelle` – **Routingtabellen:** Lesen (nächste Station antippen) und Ausfüllen (eigene Tabellen testen, Schleifen).
- `aufbau` – **Tabellen aufbauen:** Austausch in Runden, dazu „Zählen bis unendlich“.
- `praefix` – **Adresse und Tabelle:** längstes passendes Präfix, Bit für Bit.
- `ueben` – **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Prüfwerte

- A → R1 → R2 → R4 → R5 → R6 → B: 1 + 1 + 3 + 1 + 2 + 1 = 9 ms. Über R3: 1 + 6 + 4 + 1 = 12 ms.
- Leitung R4–R5 gekappt: A → R1 → R2 → R4 → R6 → B: 1 + 1 + 3 + 4 + 1 = 10 ms.
- Sechs Pakete auf drei Wegen kommen in der Reihenfolge 2, 1, 3, 5, 4, 6 an.
- Der Tabellenaustausch ändert in den Runden 16, 6 und 2 Einträge, danach keinen mehr.
- 192.168.5.7 passt zu 192.168.4.0/22, nicht zu 192.168.4.0/24.

## Verwendete Kern-Bausteine

`src/sim-core/info/net`: schnellster Weg, IPv4, Gerätesymbole. Neu dort: Routingtabellen und Austausch mit den Nachbarn (`tables.ts`), Präfixe (`prefix.ts`), gedacht auch für `netzwerk-adressen` und `dijkstra`.

## Modellgrenzen, die genannt werden

- Echte Router schicken Pakete derselben Verbindung meist über denselben Weg; Überholen ist dort selten.
- Verlorene Pakete erkennt der Absender an fehlenden Bestätigungen und Wartezeiten (TCP); hier fragt der Empfänger nach.
- Zwischen großen Netzen entscheiden auch Verträge und Regeln, nicht nur die Laufzeit.
- IPv4-Kopf mindestens 20 Byte; echte Pakete tragen meist bis zu etwa 1500 Byte.

## Bilder

Runde 32 in `docs/BILDER-WUNSCHLISTE.md`: `paket`, `puzzle`, `wegweiser`, `sperre`, `seekabel`, `sortierfach`, `dosentelefon`, `kreisel`, `navi`, `hausnummern`. Netz, Pakete und Tabellen bleiben gezeichnet.
