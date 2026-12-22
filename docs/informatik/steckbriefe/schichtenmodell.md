# Protokolle und Schichtenmodell (schichtenmodell) – Standard

Klassenstufen: 9–13 · Länder: BY Inf11 3; BW 8.3, LF7; BE/BB in-Z1, in-3.1; HB Q7; HH M2, S2.1; HE T2.1, E.1; MV 6.2, Q5.1; NI S1.1, S1.2, 12–13 LF2.3; NW Q3; RP LT2, GF3, LF3; SH N1, BK3; SN 9.3, GK3, LK7; ST 10.2.2; TH 2.1.6, Q4.4 (aus `docs/INFORMATIK-PLAN.md`; BW 8.3, MV 6.2, RP LT2 und TH 2.1.6 liegen unter Klasse 9 und sind deshalb nicht zugeordnet) · Niveau: Sek I / GK / LK · Thema: `schichtenmodell`

Abgrenzung: `internet-weg` zeigt den Weg einer Webseite, `routing` die Wegewahl. Hier geht es um Schichten, Verpacken und zuverlässige Übertragung.

## Lernziele

1. Die vier Schichten des TCP/IP-Modells nennen und ihnen Aufgaben, Protokolle und Kopffelder zuordnen.
2. Beschreiben, wie eine Nachricht beim Sender schrittweise verpackt und beim Empfänger ausgepackt wird, und was ein Router davon öffnet.
3. Erklären, warum die MAC-Adressen je Abschnitt wechseln und die IP-Adressen gleich bleiben.
4. TCP-Verbindungsaufbau, Sequenznummern, Bestätigungen und Wiederholung bei Verlust am Zeitdiagramm nachvollziehen; TCP und UDP begründet wählen.
5. Den Anteil der Köpfe an der übertragenen Datenmenge berechnen.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung in der Simulation |
| --- | --- |
| „Die Nachricht geht am Stück und nackt durchs Netz.“ | „Verpacken“: Jede Schicht fügt einen Kopf dazu; „Overhead“: große Daten werden auf viele Rahmen verteilt. |
| „Der Router liest die Nachricht.“ | Der Router hat im Bild nur zwei Schichten: Er packt bis zur Internetschicht aus. |
| „Die MAC-Adresse bleibt unterwegs gleich.“ | Tabelle je Abschnitt: MAC wechselt, IP bleibt. |
| „TCP verhindert Paketverlust.“ | Zeitdiagramm: Das Paket geht trotzdem verloren, TCP schickt es noch einmal. |
| „UDP ist einfach schlechter.“ | Vergleich mit gleicher Verlustfolge: Beim Anruf kommt mit TCP mehr zu spät. |

## Modelle und was gezählt wird

- Verpacken: feste Schrittfolge je Gerät und Schicht (Funktion `buildWrap`), 1 oder 2 Router.
- TCP (`runTcp`): Sendefenster 1, 2 oder 4 Pakete, gemeinsame (kumulative) Bestätigung „ACK n = als Nächstes erwarte ich n“, eine Uhr für das älteste unbestätigte Paket (30 ms), Wiederholung nur dieses Pakets. Laufzeit 10 ms je Richtung, 2 ms Abstand zwischen zwei Sendungen. Nummeriert werden Pakete statt Bytes.
- UDP (`runUdp`): jedes Paket genau einmal.
- Overhead (`overhead`): Ethernet 14 + 4 B, IPv4 20 B, TCP 20 B, UDP 8 B, höchstens 1500 B IP-Paket je Rahmen, Ethernet-Nutzlast mindestens 46 B (Auffüllbytes).

## Ansichten (`mode`)

- `packen` – Verpacken und Auspacken Schritt für Schritt; jeder Kopf antippbar; Teil „Zuordnen“ (Kopffelder den Schichten zuordnen).
- `schichten` – Protokolle und Fragen den vier Schichten zuordnen; OSI (7) auf TCP/IP (4) abbilden.
- `tcp` – Zeitdiagramm; Antippen einer Zeile lässt genau diese Sendung verloren gehen.
- `vergleich` – TCP gegen UDP mit gleicher Verlustfolge (Startwert), Wahl begründen.
- `overhead` – Nutzdaten gegen Köpfe in Byte.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion und Tastatur

Antippen: Kopf, Zuordnungskarte und Schicht, Zeile im Zeitdiagramm, Antwort. Alle Tippflächen sind mit Tab erreichbar und mit Enter auslösbar; Schritte über Knöpfe.

## Prüfwerte (von Hand gerechnet)

- 100 B Nutzdaten über TCP: 100 + 20 + 20 + 18 = 158 B; Anteil der Köpfe 58 : 158 = 36,7 %.
- 1 B über UDP: 1 + 8 + 20 = 29 B, aufgefüllt auf 46 B; Rahmen 64 B.
- 4000 B über TCP: 1460 + 1460 + 1080, also 3 Rahmen, 4000 + 3 · 58 = 4174 B.
- TCP, Fenster 4, Daten 2 geht verloren: Der Server antwortet auf Daten 1, 3, 4 mit ACK 2, ACK 2, ACK 2; nach der Wiederholung mit ACK 5.

## Modellgrenzen, die genannt werden

Sequenznummern zählen in echt Bytes; echtes TCP wiederholt auch nach drei gleichen Bestätigungen und passt Fenster und Wartezeit an; Verbindungsabbau (FIN) fehlt; WLAN-Rahmen haben einen längeren Kopf; Präambel und Pause zwischen Rahmen sind nicht gezählt; HTTP/3 läuft über QUIC (auf UDP) und passt nicht in die Faustregel „Web nutzt TCP“.

## Daten

Alle Adressen aus Dokumentationsbereichen (192.0.2.x, 198.51.100.x, 203.0.113.x), MAC-Adressen lokal verwaltet (02:…), Namen mit `.example`.

## Bilder

Runde 111 in `docs/BILDER-WUNSCHLISTE.md`. Vorhandene Fotos aus `internet-weg`, `routing` und `kellerautomat` werden übernommen. Köpfe, Schichten, Pfeile und Zahlen bleiben gezeichnet.
