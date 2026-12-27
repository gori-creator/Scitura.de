---
description: "Heimnetz bauen, Adressfehler finden, Subnetzmasken rechnen, Switch, ARP, Ping, NAT und IPv6 verstehen. Mit Aufgaben."
---

## Worum geht es?

Zu Hause sind Laptop, Handy, Drucker und Fernseher verbunden. Jedes Gerät braucht eine **Adresse**, damit die richtigen Daten bei ihm ankommen. [Heimnetz ansehen](?mode=heim)

Es gibt zwei Arten von Adressen:

- Die **IP-Adresse** sagt, **wohin** im Netz etwas gehen soll. Sie hängt vom Netz ab. Meist vergibt sie der Router.
- Die **MAC-Adresse** gehört zur Netzwerkkarte. Sie zählt nur im eigenen Netz.

| Begriff | Bedeutung |
|---|---|
| **IPv4-Adresse** | 32 Bit, geschrieben als vier Zahlen von 0 bis 255 |
| **Subnetzmaske** | sagt, welche Bit zum **Netz** gehören und welche zum **Gerät** |
| **Präfix /n** | die Maske hat n Einsen am Anfang: /24 = 255.255.255.0 |
| **Netzadresse** | alle Gerätebit sind 0 |
| **Broadcast** | alle Gerätebit sind 1: „an alle“ |
| **Standardgateway** | der Router, an den alles für andere Netze geht |
| **DHCP** | vergibt Adresse, Maske und Gateway automatisch |
| **Switch** | verbindet Geräte in **einem** Netz |
| **Router** | verbindet **verschiedene** Netze |
| **ARP** | findet zu einer IP-Adresse die MAC-Adresse |
| **Ping** | eine Testnachricht mit Antwort |
| **NAT** | der Router übersetzt private in öffentliche Adressen |

**Switch und Router sind nicht dasselbe.** Ein Switch liest MAC-Adressen, ein Router liest IP-Adressen. Viele Heimrouter enthalten beides in einem Gehäuse.

Wie Nachrichten in Pakete verpackt werden, gehört zum Thema „Protokolle und Schichtenmodell“. Wie Router den Weg wählen, zeigt [Datenpakete und Routing](../datenpakete-und-routing/). Hier geht es um das eigene Netz.

## Ein Heimnetz aufbauen

Tippe ein Gerät an. Unten stellst du ein: **Kabel** oder **WLAN**, Adresse **automatisch** oder **von Hand**. Der Router hat 192.168.1.1 mit /24. Mit DHCP bekommen Laptop, Handy, Drucker und Fernseher die Adressen 192.168.1.100 bis .103.

Vier Fehler kommen oft vor:

| Fehler | Folge | Beispiel |
|---|---|---|
| **doppelte Adresse** | Daten landen beim falschen Gerät | [Beispiel](?mode=heim&q1=manual&a1=192.168.1.30&q3=manual&ge=1) |
| **falsches Netz** | der Router gehört nicht zum Netz des Geräts | [Beispiel](?mode=heim&q4=manual&a4=192.168.2.40&ge=4) |
| **falsches Gateway** | im Haus geht alles, ins Internet nichts | [Beispiel](?mode=heim&q1=manual&g1=192.168.1.2&ge=1) |
| **falsche Maske** | manche Ziele werden für „draußen“ gehalten | [Beispiel](?mode=heim&q1=manual&a1=192.168.1.200&n1=25&ge=1) |

Ist DHCP aus, bekommt kein Gerät eine Adresse. [DHCP ausgeschaltet](?mode=heim&dc=0) Viele Betriebssysteme geben sich dann selbst eine Notadresse. Damit kommt man aber nicht ins Internet.

**Die IP-Adresse ist nicht fest eingebaut.** Du kannst sie ändern. In einem anderen WLAN bekommst du eine andere. Die MAC-Adresse bleibt dagegen an der Netzwerkkarte.

## IP-Adresse und Subnetzmaske

Eine Adresse wie 192.168.1.77 besteht aus **32 Bit**. Die Maske teilt sie in zwei Teile:

- **Netzteil:** die ersten n Bit. Er sagt, zu welchem Netz die Adresse gehört.
- **Hostteil:** der Rest. Er sagt, welches Gerät gemeint ist.

Die Netzadresse erhält man mit **UND**, Bit für Bit: 1 UND 1 = 1, alles andere ergibt 0.

**Beispiel 192.168.1.77 mit /26.** Die letzte Zahl 77 ist `0100 1101`, die Maske hat dort `1100 0000`. UND ergibt `0100 0000` = 64. Also ist die Netzadresse **192.168.1.64**. Setzt man alle Gerätebit auf 1, entsteht der Broadcast **192.168.1.127**. Zwischen beiden liegen **62 Geräte**. [Ansehen](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=26)

**Zahl der Geräte:** 2 hoch (32 − n), minus 2 (Netzadresse und Broadcast).

| Präfix | Maske | Geräte |
|---|---|---|
| /24 | 255.255.255.0 | 254 |
| /26 | 255.255.255.192 | 62 |
| /30 | 255.255.255.252 | 2 |
| /16 | 255.255.0.0 | 65 534 |
| /8 | 255.0.0.0 | 16 777 214 |

### Gleiches Netz oder über den Router?

Ein Gerät vergleicht die Netzadresse des Ziels mit der eigenen. Sind sie gleich, schickt es **direkt**. Sind sie verschieden, schickt es an das **Standardgateway**.

**/24 ist nicht immer richtig.** Die Adressen 172.16.5.9 und 172.16.9.5 liegen mit /16 im selben Netz, mit /24 nicht. [Mit /16](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=16) · [Mit /24](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=24)

## MAC-Adresse und Switch

Jeder Rahmen trägt eine Absender- und eine Ziel-MAC-Adresse. Der Switch lernt aus dem **Absender**:

1. Er merkt sich: Diese MAC-Adresse hängt an diesem Anschluss.
2. Kennt er das Ziel, schickt er den Rahmen **nur an diesen Anschluss**.
3. Kennt er das Ziel nicht, schickt er ihn **an alle anderen Anschlüsse**.

**Ein Switch schickt also nicht alles an alle.** [Switch lernen lassen](?mode=mac&ma=switch&fr=ACCABA&st=1)

Im Beispiel gehen die Rahmen A → C, C → A, B → A. Der erste geht an die Anschlüsse 2, 3 und 4. Die beiden anderen gehen nur an Anschluss 1.

### ARP: Wer hat diese IP-Adresse?

A kennt die IP-Adresse von C, aber nicht die MAC-Adresse. Dann fragt A **alle**: „Wer hat 192.168.1.30?“ Nur C antwortet, und zwar direkt an A. A merkt sich die Zuordnung. [ARP ansehen](?mode=mac&ma=arp&an=C&st=1)

## Ping: Fehler eingrenzen

Ping schickt eine Anfrage (**Echo Request**). Das Ziel antwortet (**Echo Reply**). Die Antwort braucht den **Rückweg**, also auch die richtigen Einstellungen am Ziel. [Ping an den Drucker](?mode=ping&pz=ok)

Gehe in dieser Reihenfolge vor:

1. **Ping an sich selbst:** Stimmt die eigene Netzwerkkarte?
2. **Ping an den Router:** Stimmt die Verbindung im Haus?
3. **Ping nach außen:** Stimmt das Gateway?

| Ergebnis | wahrscheinliche Ursache | Beispiel |
|---|---|---|
| nur sich selbst | Adresse oder Maske falsch | [PC im falschen Netz](?mode=ping&pz=net) |
| Router ja, außen nein | Gateway falsch oder Internet gestört | [falsches Gateway](?mode=ping&pz=gateway) |
| ein Gerät ohne ARP-Antwort | Gerät aus oder nicht verbunden | [Drucker aus](?mode=ping&pz=off) |
| ARP-Antwort, aber kein Ping | Gerät läuft, blockiert Ping | [Firewall](?mode=ping&pz=firewall) |

**Kein Ping heißt nicht, dass das Gerät aus ist.** Viele Geräte antworten absichtlich nicht.

## Private und öffentliche Adressen, NAT

Drei Bereiche sind für private Netze reserviert: **10.x.x.x**, **172.16.x.x bis 172.31.x.x** und **192.168.x.x**. Millionen Wohnungen benutzen dieselben Adressen. Deshalb gilt:

**Nicht jedes Gerät hat im Internet eine eindeutige IP-Adresse.** [Zwei Wohnungen](?mode=nat&na=home)

Der Heimrouter hat eine **öffentliche** Adresse. Er ersetzt beim Absenden die private Adresse durch seine öffentliche und merkt sich den Eintrag. Kommt die Antwort, weiß er, wohin sie gehört. Das heißt **NAT**. [NAT verfolgen](?mode=nat&na=nat&st=1)

Die Beispieladressen 192.0.2.x, 198.51.100.x und 203.0.113.x sind nur für Lehrbücher reserviert.

### IPv6

IPv4 hat rund 4,3 Milliarden Adressen. Das reicht nicht. **IPv6** hat 128 Bit, also 3,4 · 10³⁸ Adressen. Geschrieben wird in Hexziffern. [Kurzschreibweise ansehen](?mode=nat&na=v6)

`2001:0db8:0000:0000:0000:ff00:0042:8329` wird zu `2001:db8::ff00:42:8329`.

## Alltag zum Vergleich

- **Hausnummer und Straße:** Die Straße ist der Netzteil, die Hausnummer der Hostteil.
- **Klingelschild:** Zwei gleiche Namen im Haus sind ein Problem, so wie eine doppelte Adresse.
- **Seriennummer:** Sie bleibt beim Gerät, so wie die MAC-Adresse.
- **Telefonvorwahl:** Ein anderes Netz erreicht man nur über eine Vermittlung, so wie über den Router.
- **Mehrfachsteckdose:** Sie gibt Strom an alle. Ein Switch gibt Daten gezielt weiter.

Alle Vergleiche stimmen nur zum Teil. Ein Vergleich erklärt, er beweist nichts.

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „Jedes Gerät hat im Internet eine eigene IP-Adresse.“ | Private Adressen wiederholen sich. | [Zwei Wohnungen](?mode=nat&na=home) |
| „Die IP-Adresse ist fest eingebaut.“ | Sie wird vergeben und kann wechseln. | [Heimnetz](?mode=heim) |
| „/24 ist immer richtig.“ | Die Maske gehört zum Netz. | [Mit /16](?mode=subnetz&ip=172.16.5.9&ib=172.16.9.5&pf=16) |
| „Ein Switch schickt alles an alle.“ | Nur bei unbekanntem Ziel. | [Switch](?mode=mac&fr=ACCABA&st=1) |
| „Kein Ping heißt, das Gerät ist aus.“ | Es kann blockieren. | [Firewall](?mode=ping&pz=firewall) |

## So benutzt du die Simulation

Oben wählst du die **Ansicht**. In den Abläufen gehst du mit „Nächster Schritt“, „Zurück“, „Anfang“ und „Ende“ weiter oder spielst sie ab.

- **Heimnetz bauen:** Gerät antippen, Verbindung und Adresse einstellen. „Alles auf DHCP“ setzt zurück.
- **IP und Subnetz:** Adressen eingeben, Präfix verschieben oder ein Masken-Bit antippen.
- **MAC und Switch:** Rahmen wählen und „Rahmen senden“, oder ARP ansehen.
- **Ping:** Fall wählen und verfolgen.
- **Privat und öffentlich:** NAT, zwei Wohnungen oder IPv6.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus.

## Ausprobieren

1. [Selbst verbinden](?mode=heim&v1=none&v2=none&v3=none&v4=none): Verbinde alle Geräte. Welches kann kein Kabel benutzen?
2. [Grenze mitten im Oktett](?mode=subnetz&ip=10.20.30.40&ib=10.20.33.1&pf=20): Wie groß ist das Netz?
3. [Vier Geräte senden](?mode=mac&fr=ABBACDDCAD&st=1): Wann ist die Tabelle vollständig?
4. [Kein Ping](?mode=ping&pz=off): Wie unterscheidet sich der Fall vom Firewall-Fall?
5. [Üben](?mode=ueben&qn=1): sechs Aufgabenarten auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Überlege zuerst. Öffne dann den Link und prüfe. Bei verdeckten Ergebnissen tippst du unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Netz finden.** Ein Gerät hat 192.168.1.77 mit /24. Wie lautet die Netzadresse? [Zur Kontrolle](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=24&_hide=1)

<details>
<summary>Lösung</summary>

**192.168.1.0**. Bei /24 sind die ersten drei Zahlen der Netzteil.
</details>

**2. Gleiches Netz?** 192.168.1.77 will an 192.168.1.200 senden, beide mit /24. Geht es direkt? [Zur Kontrolle](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=24&_hide=1)

<details>
<summary>Lösung</summary>

**Ja**, beide haben die Netzadresse 192.168.1.0.
</details>

**3. Fehler suchen.** Laptop und Drucker haben beide 192.168.1.30. Was passiert? [Zur Kontrolle](?mode=heim&q1=manual&a1=192.168.1.30&q3=manual&ge=1&_hide=1)

<details>
<summary>Lösung</summary>

Die Adresse ist **doppelt**. Nicht klar ist, welches Gerät die Daten bekommt. Eines von beiden braucht eine andere Adresse.
</details>

**4. Der Switch.** Die Rahmen A → C, C → A, B → A werden gesendet. An welche Anschlüsse gehen sie? [Zur Kontrolle](?mode=mac&fr=ACCABA&st=1&_hide=1)

<details>
<summary>Lösung</summary>

A → C: an die Anschlüsse **2, 3, 4** (C ist unbekannt). C → A: nur an **1**. B → A: nur an **1**.
</details>

**5. ARP.** Wen erreicht die Frage „Wer hat 192.168.1.30?“ und wer antwortet? [Zur Kontrolle](?mode=mac&ma=arp&an=C&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Sie erreicht **alle** Geräte im Netz. Nur **C** antwortet, und nur an A.
</details>

**6. Ping nach außen.** Der Ping an den Router klappt, der Ping an 198.51.100.7 nicht. Was prüfst du zuerst? [Zur Kontrolle](?mode=ping&pz=gateway&_hide=1)

<details>
<summary>Lösung</summary>

Das **Standardgateway** des PCs (hier steht 192.168.1.254 statt 192.168.1.1).
</details>

**Erhöhtes Niveau**

**7. Netzadresse und Broadcast.** 192.168.1.77 mit /26: Netzadresse, Broadcast und Zahl der Geräte? [Zur Kontrolle](?mode=subnetz&ip=192.168.1.77&ib=192.168.1.200&pf=26&_hide=1)

<details>
<summary>Lösung</summary>

Netzadresse **192.168.1.64**, Broadcast **192.168.1.127**, **62 Geräte**.
</details>

**8. Grenze im Oktett.** 10.20.30.40 mit /20: Netzadresse und Broadcast? Liegt 10.20.33.1 im selben Netz? [Zur Kontrolle](?mode=subnetz&ip=10.20.30.40&ib=10.20.33.1&pf=20&_hide=1)

<details>
<summary>Lösung</summary>

Netzadresse **10.20.16.0**, Broadcast **10.20.31.255**, 4094 Geräte. 10.20.33.1 liegt **nicht** darin (sein Netz ist 10.20.32.0).
</details>

**9. Netz planen.** In einem Netz sollen 50 Geräte Platz haben. Welche Maske gehört zum kleinsten Netz, das ausreicht?

<details>
<summary>Lösung</summary>

**/26** bietet 62 Geräte. /27 hätte nur 30.
</details>

**10. Falsche Maske.** Der Laptop hat 192.168.1.200 mit /25, der Router 192.168.1.1. Was passiert? [Zur Kontrolle](?mode=heim&q1=manual&a1=192.168.1.200&n1=25&ge=1&_hide=1)

<details>
<summary>Lösung</summary>

Das Netz des Laptops ist 192.168.1.128 bis .255. Der Router .1 liegt **nicht** darin. Er erreicht das Gateway nicht und kommt nicht ins Internet.
</details>

**11. NAT.** Zwei Geräte fragen denselben Server an. Welche Absenderadresse sieht der Server? [Zur Kontrolle](?mode=nat&na=nat&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Beide Male die **öffentliche** Adresse des Routers, 203.0.113.5, aber mit verschiedenen Ports.
</details>

**12. IPv6 kürzen.** Kürze 2001:0db8:0000:0000:0000:ff00:0042:8329. [Zur Kontrolle](?mode=nat&na=v6&_hide=1)

<details>
<summary>Lösung</summary>

**2001:db8::ff00:42:8329**. Führende Nullen fallen weg, die lange Nullfolge wird zu „::“.
</details>

**13. Kein Ping.** Ein Drucker antwortet auf Ping nicht, aber die ARP-Antwort kommt. Ist er aus? [Zur Kontrolle](?mode=ping&pz=firewall&_hide=1)

<details>
<summary>Lösung</summary>

**Nein.** Er ist am Netz und blockiert nur den Ping.
</details>

## Unplugged: Netz aus Zetteln

Drei Personen sind Geräte, eine ist der Switch. Jede schreibt ihre „MAC-Adresse“ auf ein Namensschild. Der Switch führt eine Liste. Wer etwas senden will, schreibt Absender und Ziel auf einen Zettel. Der Switch liest ihn, trägt den Absender ein und entscheidet, wem er den Zettel gibt.

## Grenzen des Modells

- Echte Switches vergessen Einträge nach einiger Zeit.
- VLANs, mehrere Router und Funkstörungen fehlen.
- Der Router im Modell überspringt bei DHCP von Hand vergebene Adressen. Echte Router kennen sie oft nicht, dann entstehen doppelte Adressen.
- NAT ist vereinfacht: nur Verbindungen von innen nach außen.
- Ping zeigt keine Zeiten.
- Viele Handys benutzen je WLAN eine andere, zufällige MAC-Adresse.
- IPv4-Präfixe nur von /8 bis /30.

## Für Lehrkräfte

**Einsatz:** „Heimnetz bauen“, „MAC und Switch“ und „Ping“ ab Klasse 8. „IP und Subnetz“ ab Klasse 10. NAT und IPv6 in der Oberstufe.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Netze und ihre Komponenten beschreiben, Adressen berechnen, Fehler systematisch eingrenzen, Modelle beurteilen.

**Verlauf:** Einstieg mit der Frage „Woher weiß der Drucker, dass er gemeint ist?“ (Heimnetz, Aufgaben 1 bis 3). Dann Switch und ARP (4, 5). Danach Ping (6, 13). Zum Schluss Subnetze (7 bis 10) und NAT (11, 12).

**Fehlvorstellungen:** Die Tabelle „Häufige Irrtümer“ nennt fünf mit einem Link zur Widerlegung. Lassen Sie jede Aussage vor dem Klick bewerten.

**Differenzierung:** Aufgaben 1 bis 6 sind Grundniveau, 7 bis 13 erhöhtes Niveau.
