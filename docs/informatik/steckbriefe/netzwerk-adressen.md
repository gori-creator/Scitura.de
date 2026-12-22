# Adressen im Netz: IP, MAC und Subnetz (netzwerk-adressen) – Standard

Klassenstufen: 8–13 · Länder: BY Inf11 3; BW 8.3, 10.2, B10.1; HB 1.2, Q7; HH M2, S2.1; HE T2.1, E.1; MV 9.3, Q5.1; NI S1.1, 11 LF2.3; RP GF3; SH I2, N3, BK3; SN 8.2, 9.3, GK3, LK7; ST 10.2.2; TH W7.3.2, Q4.4 (aus `docs/INFORMATIK-PLAN.md`) · Thema: `adressen-dns` · Schichtenmodell und Verpacken: eigene Simulation `schichtenmodell`; Wegewahl zwischen Routern: `routing`.

## Lernziele

1. Ein Heimnetz aus Geräten, Switch, WLAN und Router aufbauen und Adressfehler finden.
2. IPv4-Adresse und Subnetzmaske in Netz- und Hostteil trennen; Netzadresse, Broadcast und Zahl der Geräte bestimmen.
3. Entscheiden, ob zwei Adressen im selben Netz liegen oder der Router nötig ist.
4. Erklären, wie ein Switch seine Tabelle lernt und wozu ARP dient.
5. Mit Ping den Ort eines Fehlers eingrenzen.
6. (Vertiefung) Private und öffentliche Adressen, NAT, kurz IPv6.

## Fehlvorstellungen und wie die Simulation sie widerlegt

| Fehlvorstellung | Widerlegung |
| --- | --- |
| „Jedes Gerät hat im ganzen Internet eine eindeutige IP-Adresse.“ | „Privat und öffentlich“: zwei Wohnungen mit denselben privaten Adressen, der Server sieht nur die öffentliche Adresse des Routers. |
| „Die IP-Adresse ist fest eingebaut.“ | „Heimnetz“: DHCP vergibt sie, von Hand lässt sie sich ändern; die MAC-Adresse bleibt gleich. |
| „Die Maske /24 ist immer richtig.“ | „IP und Subnetz“: Dieselben zwei Adressen liegen bei /16 im selben Netz, bei /24 nicht. |
| „Ein Switch schickt alles an alle.“ | „MAC und Switch“: Nur beim unbekannten Ziel; danach geht der Rahmen an einen Anschluss. |
| „Kein Ping heißt, das Gerät ist aus.“ | „Ping“: Das Gerät läuft, blockiert aber Ping oder das Gateway ist falsch. |

## Modelle

- IPv4: Netzadresse = Adresse UND Maske; Broadcast = Netzadresse ODER (NICHT Maske); Geräteadressen = 2^(32 − Präfix) − 2. Präfixe /8 bis /30.
- Heimnetz: Router 192.168.1.1/24, DHCP-Bereich ab 192.168.1.100. Je Gerät genau **eine** Ursache in fester Reihenfolge: nicht verbunden, keine Adresse, ungültig, Netz- oder Broadcastadresse, doppelt, falsches Netz, falsche Maske, falsches Gateway.
- Switch: lernt Absender-MAC → Anschluss; unbekanntes Ziel oder Broadcast an alle anderen Anschlüsse; bekanntes Ziel nur an einen; Ziel am Eingangsanschluss: verwerfen.
- ARP: Frage an alle, Antwort nur an den Fragenden.
- Ping: Echo Request und Echo Reply; der Rückweg nutzt die Einstellungen des Ziels.
- NAT: Der Router ersetzt private Adresse und Port durch die öffentliche Adresse und einen eigenen Port und merkt sich die Zuordnung.

## Ansichten (`mode`)

- `heim` – Heimnetz bauen und Fehler finden.
- `subnetz` – 32 Bit, Maske als Grenze, UND-Verknüpfung, zwei Adressen vergleichen.
- `mac` – Switch lernt seine Tabelle; ARP als Ablauf.
- `ping` – Ping verfolgen und Fehler eingrenzen.
- `nat` – Privat und öffentlich, NAT, IPv6-Schreibweise.
- `ueben` – 12 Aufgabenarten auf zwei Niveaus.

## Interaktion

Geräte, Maskenbits und Antworten antippen (auch per Tastatur); Adressen eingeben; Abläufe mit Schritten und Abspielen.

## Aufgaben

Grundniveau: private Adresse erkennen, Geräte zählen (/24 bis /30), Netzadresse bei /24, IP und MAC unterscheiden, Switch-Weiterleitung, Fehler im Heimnetz. Erhöht: Netzadresse, Broadcast, Zahl der Geräte, gleiches Netz, längstes gemeinsames Präfix, Fehlersuche mit Ping.

## Prüfwerte (von Hand)

- 192.168.1.77/26: Netz 192.168.1.64, Broadcast 192.168.1.127, 62 Geräte.
- 10.20.30.40/20: Netz 10.20.16.0, Broadcast 10.20.31.255, 4094 Geräte.
- 172.16.5.9 und 172.16.9.5: bei /16 gleiches Netz, bei /24 nicht.
- /30: 2 Geräte, /8: 16 777 214 Geräte.
- IPv6 2001:0db8:0000:0000:0000:ff00:0042:8329 → 2001:db8::ff00:42:8329.

## Modellgrenzen, die genannt werden

Kein VLAN, keine Tabellen-Alterung, IPv4-Präfixe nur /8 bis /30, ein Heimrouter mit eingebautem WLAN, NAT vereinfacht (nur ausgehende Verbindungen), Ping ohne Zeiten.

## Datenschutz und Daten

Alle Adressen aus privaten Netzen und Dokumentationsbereichen (192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24, 2001:db8::/32), MAC-Adressen lokal vergeben (02:…). Keine echten Geräte oder Personen.

## Bilder

Vorhanden übernommen: Laptop, Heimrouter, Switch (`netzrouter`), Server, Briefkästen, Hausnummern, Handy, Fernseher, Mehrfachsteckdose, Briefumschlag, Telefonbuch. Neu (Runde 112): Drucker, Klingelschild, Typenschild (Seriennummer), Telefon, Titelbild.
