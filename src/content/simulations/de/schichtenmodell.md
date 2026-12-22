---
description: "Protokolle und Schichtenmodell: Nachrichten verpacken und auspacken, Protokolle zuordnen, TCP mit Bestätigung gegen UDP, Paketverlust und Overhead."
---

## Worum geht es?

Du schickst eine Nachricht über das Netz. Damit sie ankommt, braucht es viele Regeln. Eine Regel, an die sich beide Seiten halten, heißt **Protokoll**. Die Regeln sind in **Schichten** geordnet. Jede Schicht hat eine eigene Aufgabe und nutzt die Schicht darunter.

Vergleiche es mit einem Brief: Er kommt in einen Umschlag, der Umschlag in ein Paket, das Paket in den Lieferwagen. Jede Stufe liest nur ihre eigene Aufschrift.

Diese Simulation ergänzt zwei andere: [Wie eine Webseite zu dir kommt](../wie-eine-webseite-zu-dir-kommt/) zeigt den ganzen Weg einer Seite. [Datenpakete und Routing](../datenpakete-und-routing/) zeigt, wie Router den Weg wählen. Hier geht es um Schichten, Verpacken und zuverlässige Übertragung.

| Schicht | Aufgabe | Beispiele | Kopf |
|---|---|---|---|
| **Anwendung** | sagt, was die Nachricht bedeutet | HTTP, DNS, SMTP | keiner (das ist die Nachricht) |
| **Transport** | findet das richtige Programm, prüft die Reihenfolge | TCP, UDP | Ports, bei TCP Sequenznummer |
| **Internet** | findet den Zielrechner über viele Netze | IP | Quell- und Ziel-IP, TTL |
| **Netzzugang** | bringt die Daten zum nächsten Gerät im gleichen Netz | Ethernet, WLAN | MAC-Adressen, Prüfsumme |

Die vier Schichten bilden das **TCP/IP-Modell**.

## Verpacken und Auspacken

Beim Sender geht die Nachricht von oben nach unten durch die Schichten. Jede setzt einen **Kopf** davor. Die unterste hängt zusätzlich eine **Prüfsumme** an. So entsteht ein **Rahmen**. Dieses Einpacken heißt **Kapselung**. [Webseite anfordern](?mode=packen&an=web&ro=1&st=1)

Beim Empfänger geht es umgekehrt: Jede Schicht nimmt ihren Kopf wieder ab. Am Ende liegt genau die Nachricht da, die der Sender geschrieben hat.

Ein **Router** packt nur bis zur Internetschicht aus. Er liest die Ziel-IP, zählt die **TTL** um 1 herunter und baut einen neuen Rahmen für den nächsten Abschnitt. Die Nachricht braucht er nicht. Das heißt nicht, dass niemand mitlesen **könnte**: Dagegen hilft nur Verschlüsselung. [Zwei Router](?mode=packen&ro=2&st=8&kp=l)

Die **MAC-Adressen** gelten nur für einen Abschnitt und wechseln bei jedem Router. Die **IP-Adressen** von Sender und Empfänger bleiben gleich (ohne Adressumsetzung in Heimroutern, die in dieser Simulation nicht vorkommt).

Tippe einen Teil des Rahmens an. Dann siehst du seine Felder. Beim Teil **Zuordnen** sortierst du Felder selbst den Schichten zu. [Kopffelder zuordnen](?mode=packen&vt=zuordnen&rn=1)

## Aufgaben der Schichten und das OSI-Modell

Ordne [Protokolle und Fragen](?mode=schichten&sch=prot&rn=1) den Schichten zu. Fragen wie „Welches Programm bekommt die Nachricht?“ zeigen, wofür eine Schicht da ist.

Das **OSI-Modell** hat sieben Schichten. Es ist ein Ordnungsschema aus der Normung. Im Internet arbeitet man mit den vier Schichten von TCP/IP. [OSI auf TCP/IP](?mode=schichten&sch=osi)

| OSI | Name | TCP/IP |
|---|---|---|
| 7, 6, 5 | Anwendung, Darstellung, Sitzung | Anwendung |
| 4 | Transport | Transport |
| 3 | Vermittlung | Internet |
| 2, 1 | Sicherung, Bitübertragung | Netzzugang |

Die Zuordnung ist nicht überall scharf.

## TCP: zuverlässig, weil es wiederholt

Bevor TCP Daten schickt, baut es eine Verbindung auf: **SYN**, **SYN-ACK**, **ACK**. Dann schickt der Sender Datenpakete mit **Sequenznummern**. Der Empfänger bestätigt jede Ankunft. **ACK 3** heißt: „Als Nächstes erwarte ich Paket 3.“ [TCP ohne Verlust](?mode=tcp&np=3)

Kommt die Bestätigung nicht, wiederholt der Sender nach einer Wartezeit das älteste unbestätigte Paket. [Daten 2 geht verloren](?mode=tcp&np=4&vl=d2.1)

Im Beispiel kommen Paket 3 und 4 vor Paket 2 an. Sie warten beim Empfänger im **Puffer**, denn die Anwendung bekommt die Daten **in Reihenfolge**. Der Server antwortet dreimal mit ACK 2.

**TCP verhindert keinen Verlust.** Es bemerkt ihn und gleicht ihn durch Wiederholen aus. Auch eine Bestätigung kann verloren gehen. Weil jede Bestätigung alles davor mit bestätigt, reicht oft die nächste. [Bestätigung geht verloren](?mode=tcp&np=3&vl=a2.1)

Auch das SYN kann verloren gehen. [SYN verloren](?mode=tcp&np=2&vl=s0.1)

Beim Feld **Ohne Bestätigung unterwegs** stellst du ein, wie viele Pakete auf einmal losgehen. Bei 1 wartet der Sender nach jedem Paket. [Ein Paket, dann warten](?mode=tcp&np=3&fn=1)

**Vereinfacht:** Echtes TCP nummeriert **Bytes**, nicht Pakete. Es wiederholt auch schon nach drei gleichen Bestätigungen, passt Fenstergröße und Wartezeit an und baut die Verbindung am Ende wieder ab.

## TCP gegen UDP

**UDP** schickt jedes Paket genau einmal: ohne Verbindungsaufbau, ohne Bestätigung, ohne Reihenfolge. In der Simulation verlieren beide beim ersten Versuch **dieselben** Pakete. Die Verluste entstehen aus einem festen **Startwert**, damit der Vergleich fair ist. [Videoanruf](?mode=vergleich&au=anruf&sw=8&pv=20)

| Anwendung | gute Wahl | Grund |
|---|---|---|
| Datei herunterladen | TCP | nur vollständig brauchbar |
| Videoanruf, schnelles Spiel | UDP | zu spät ist so schlimm wie verloren |
| Namensfrage (DNS) | meist UDP | kurze Frage, bei Bedarf neu fragen |

**UDP ist nicht einfach schlechter.** Es ist ein anderes Werkzeug. Beim Anruf hält eine Wiederholung alle folgenden Pakete auf. [Datei mit denselben Verlusten](?mode=vergleich&au=datei&sw=8&pv=20)

Das Protokoll HTTP/3 überträgt Webseiten übrigens über QUIC, das auf UDP aufbaut und selbst für Zuverlässigkeit sorgt. „Web nutzt TCP“ ist also eine Faustregel.

## Overhead: Was Köpfe kosten

Köpfe und Prüfsumme brauchen Platz. Typisch sind: Ethernet 14 B Kopf und 4 B Prüfsumme, IPv4 20 B, TCP 20 B, UDP 8 B. In einen Rahmen passen höchstens 1500 B ab dem IP-Kopf, also 1460 B Nutzdaten mit TCP und 1472 B mit UDP.

| Nutzdaten | Transport | übertragen | Anteil Köpfe und Füllung |
|---|---|---|---|
| 1 B | UDP | 64 B | 98,4 % |
| 100 B | TCP | 158 B | 36,7 % |
| 4000 B | TCP | 4174 B | 4,2 % |

Sehr kleine Rahmen werden auf 64 B **aufgefüllt**. [1 Byte](?mode=overhead&nl=1&tr=udp), [100 Byte](?mode=overhead&nl=100&tr=tcp), [50 000 Byte](?mode=overhead&nl=50000&tr=tcp)

Nicht gezählt sind hier die Präambel und die Pause zwischen Rahmen sowie die Rahmen der Bestätigungen.

**Eine Nachricht geht nicht am Stück durchs Netz.** 50 000 Byte werden auf 35 Rahmen verteilt.

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „Die Nachricht geht am Stück durchs Netz.“ | Sie wird verpackt und bei großen Datenmengen auf viele Rahmen verteilt. | [Overhead](?mode=overhead&nl=50000&tr=tcp) |
| „Der Router liest die Nachricht.“ | Er braucht nur den Rahmenkopf und den IP-Kopf. | [Verpacken](?mode=packen&ro=2&st=8) |
| „Die MAC-Adresse bleibt unterwegs gleich.“ | Sie wechselt auf jedem Abschnitt, die IP bleibt. | [Zwei Router](?mode=packen&ro=2&st=8&kp=l) |
| „TCP verhindert Paketverlust.“ | Es wiederholt verlorene Pakete. | [Verlust](?mode=tcp&np=4&vl=d2.1) |
| „UDP ist einfach schlechter.“ | Bei Anruf und Spiel passt es besser. | [Vergleich](?mode=vergleich&au=anruf&sw=8&pv=20) |

## So benutzt du die Simulation

- **Verpacken:** Mit „Nächster Schritt“ weitergehen oder abspielen. Teile des Rahmens antippen.
- **Aufgaben der Schichten:** Karte antippen, dann die Schicht, dann „Prüfen“.
- **TCP:** Zeile antippen, um eine Sendung verloren gehen zu lassen. „Alles kommt an“ setzt zurück.
- **TCP gegen UDP:** Anwendung und Verlust wählen. „Neue Verlustfolge“ ändert den Startwert.
- **Overhead:** Nutzdaten und Transport einstellen.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Aufgaben

Überlege oder rechne zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Reihenfolge.** In welcher Reihenfolge setzt der Sender die Köpfe davor? In welcher Reihenfolge nimmt der Empfänger sie ab? [Ansehen](?mode=packen&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Beim Sender: Transportkopf, IP-Kopf, Rahmenkopf mit Prüfsumme. Beim Empfänger umgekehrt: Rahmen, IP-Kopf, Transportkopf.
</details>

**2. Passende Wahl.** Welches Verfahren würdest du für einen Videoanruf nehmen, welches für das Herunterladen eines Programms? Begründe. [Vergleich](?mode=vergleich&au=anruf&sw=8&pv=20&_hide=1)

<details>
<summary>Lösung</summary>

Anruf: **UDP**, denn zu spät angekommene Stücke nützen nichts. Programm: **TCP**, denn jedes Byte muss stimmen.
</details>

**3. Welche Bestätigung?** Vier Pakete gehen sofort hintereinander los, nur Paket 2 geht verloren. Welche Nummer tragen die Bestätigungen nach Paket 3 und 4? [Zur Kontrolle](?mode=tcp&np=4&vl=d2.1&_hide=1)

<details>
<summary>Lösung</summary>

Beide Male **ACK 2**, denn Paket 2 fehlt noch. Nach der Wiederholung folgt ACK 5.
</details>

**Erhöhtes Niveau**

**4. Kleines Paket.** Wie groß ist der Rahmen, wenn 100 B Nutzdaten über TCP verschickt werden? Wie groß ist der Anteil der Köpfe? [Kontrolle](?mode=overhead&nl=100&tr=tcp&_hide=1)

<details>
<summary>Lösung</summary>

100 + 20 + 20 + 14 + 4 = **158 B**. Anteil: 58 : 158 ≈ **36,7 %**.
</details>

**5. Große Datei.** 4000 B werden über TCP geschickt. Wie viele Rahmen sind nötig, wie viele Byte gehen insgesamt über das Kabel? [Kontrolle](?mode=overhead&nl=4000&tr=tcp&_hide=1)

<details>
<summary>Lösung</summary>

1460 + 1460 + 1080, also **3 Rahmen**. 4000 + 3 · 58 = **4174 B**.
</details>

**6. Adressen.** Auf dem Weg A, R1, R2, B: Welche Adressen ändern sich auf dem Abschnitt von R1 nach R2 gegenüber dem ersten Abschnitt, welche bleiben? [Kontrolle](?mode=packen&ro=2&st=8&_hide=1)

<details>
<summary>Lösung</summary>

Die **MAC-Adressen** ändern sich (jetzt Absender R1, Ziel R2). Die **IP-Adressen** bleiben. Die TTL ist um 1 kleiner.
</details>

## Ideen für den Unterricht

- **Ohne Rechner:** Vier Gruppen spielen die Schichten. Die Nachricht wandert in Umschlägen: jede Gruppe steckt sie in einen weiteren Umschlag und beschriftet ihn mit ihren Angaben. Beim Empfänger wird in umgekehrter Reihenfolge geöffnet.
- **TCP im Klassenraum:** Zettel mit Nummern werden gereicht, eine Lehrperson „verliert“ einen. Wer merkt es, und wann?
- **Diskussion:** Warum wäre ein Telefonat mit Wiederholungen unangenehm? Was bedeutet das Einschreiben mit Rückschein für die Bestätigung?
- **Für Lehrkräfte:** Typische Fehlvorstellungen stehen in der Tabelle oben. Die Modellgrenzen (vereinfachte Sequenznummern, fester Zeitablauf, keine Fenstersteuerung) sollten ausgesprochen werden. Adressen stammen aus Dokumentationsbereichen.
