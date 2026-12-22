---
description: "Wie eine Webseite zu dir kommt: Stationen im Netz, Umwege, Webadressen, DNS, HTTP, Ladezeit, Ports und Aufgaben."
---

## Worum geht es?

Du tippst eine Adresse ein und drückst Enter. Kurz danach ist die Seite da. Aber die Seite war vorher nicht auf deinem Rechner. Sie liegt auf einem anderen Rechner, oft weit weg. Dein Rechner muss sie holen. [Die ganze Reise ansehen](?mode=reise&st=1)

Das Programm dafür heißt **Browser**. Er fragt, und der andere Rechner antwortet.

| Begriff | Bedeutung |
|---|---|
| **Browser (Client)** | das Programm, das fragt und die Seite anzeigt |
| **Server** | ein Rechner, der auf Anfragen wartet und antwortet |
| **Heimrouter** | das Gerät zu Hause, das dein Heimnetz mit dem Provider verbindet |
| **Provider** | die Firma, die deinen Anschluss mit dem Internet verbindet |
| **Router** | ein Gerät, das Daten an die nächste Station weitergibt |
| **DNS** | ein Verzeichnis, das zu einem Namen die IP-Adresse nennt |
| **IP-Adresse** | die Nummer eines Anschlusses oder Geräts im Netz |
| **Port** | eine Nummer für einen Dienst an einer IP-Adresse |
| **URL** | die ganze Webadresse, zum Beispiel `https://www.schule.example/` |
| **HTTP** | die Regeln, nach denen Browser und Webserver miteinander reden |

## Internet, WWW und WLAN sind nicht dasselbe

Das **Internet** ist das große Netz aus Geräten und Leitungen. Viele Netze sind darin miteinander verbunden.

Das **WWW** (World Wide Web) sind die Webseiten. Es ist nur **ein Dienst**, der das Internet benutzt. E-Mail und Videoanrufe sind andere Dienste.

Das **WLAN** ist nur die Funkstrecke zu Hause. Es reicht vom Handy bis zum Heimrouter. Danach geht es über Leitungen weiter. Du kannst WLAN haben und trotzdem kein Internet, wenn die Leitung zum Provider gestört ist. [Heimrouter fällt aus](?mode=netz&zi=a&aus=h)

## Die ganze Reise

Die Simulation zeigt die Reise in zehn Schritten.

- **1 und 2.** Du tippst den Namen ein. Die Seite ist noch nicht bei dir. Der Browser fragt den DNS-Server: Welche IP-Adresse gehört zum Namen?
- **3 und 4.** Der DNS-Server antwortet mit der IP-Adresse. Der Browser baut eine Verbindung zum Webserver auf. Bei https wird dabei auch die Verschlüsselung vereinbart.
- **5 und 6.** Der Browser fragt: „Bitte schick mir die Startseite.“ Der Webserver sucht die Datei.
- **7 und 8.** Die Antwort kommt: eine **HTML**-Datei mit Text und Aufbau. Der Browser zeigt sie schon, aber noch ohne Farben und Bilder. [Die erste Antwort](?mode=reise&st=7) Der Browser fragt nach der Gestaltung (**CSS**) und nach dem Bild.
- **9 und 10.** Der Server schickt beide. Große Dateien werden in viele kleine **Pakete** geteilt. Der Browser setzt alles zusammen. Die Seite ist fertig.

## Netz und Umwege

Im Internet gibt es **keinen Zentralrechner**. Die Daten laufen über viele Router. Oft gibt es mehr als einen Weg.

An jeder Leitung steht in der Simulation eine **Laufzeit** in Millisekunden (ms). 1000 ms sind eine Sekunde. Der Weg der Daten ist der mit der **kleinsten Summe** der Laufzeiten.

Mit allen Geräten geht es zu Server A so:

Rechner → Heimrouter → Provider → R1 → R3 → R4 → Server A

2 + 5 + 4 + 5 + 5 + 2 = **23 ms** [Alle Geräte laufen](?mode=netz&zi=a)

**R3 fällt aus.** Dann geht es über die Leitung von R1 direkt zu R4. Das sind 2 + 5 + 4 + 12 + 2 = **25 ms**. Die Seite kommt trotzdem, nur etwas später. [R3 ausschalten](?mode=netz&zi=a&aus=3)

**Stellen ohne Ersatz.** Manche Geräte kann niemand vertreten: Heimrouter und Provider für beide Server, R4 für Server A und R5 für Server B. [R5 fällt aus](?mode=netz&zi=b&aus=5)

Fällt nur der DNS-Server aus, ist der Weg zum Server noch da. Aber der Browser erfährt die IP-Adresse nicht. [DNS-Server ausschalten](?mode=netz&zi=a&aus=d)

**Grenze des Modells.** Die Simulation kennt das ganze Netz und sucht den besten Weg. Echte Router kennen nicht den ganzen Weg. Jeder entscheidet nur, welche **nächste Station** ein Paket bekommt.

## Eine Webadresse lesen

Eine Webadresse (URL) hat feste Teile. Nimm dieses Beispiel:

`https://www.schule.example:8443/klassen/7b.html?tag=montag#mittag`

| Teil | Im Beispiel | Aufgabe |
|---|---|---|
| **Protokoll** | https | die Sprache von Browser und Server |
| **Host** | `www.schule.example` | der Name des Servers |
| **Port** | 8443 | der Dienst an diesem Server |
| **Pfad** | /klassen/7b.html | der Weg zur Datei |
| **Anfrage (Query)** | ?tag=montag | zusätzliche Angaben für den Server |
| **Sprungmarke** | #mittag | eine Stelle auf der Seite, bleibt im Browser |

[Alle sechs Teile](?mode=url&ad=https%3A%2F%2Fwww.schule.example%3A8443%2Fklassen%2F7b.html%3Ftag%3Dmontag%23mittag&te=host)

Meist steht kein Port da. Dann nimmt der Browser 443 bei https und 80 bei http.

**Den Namen von rechts lesen.** Ganz rechts steht die **Endung**. Zusammen mit dem Teil davor bildet sie die **Domain**. Sie sagt, wem die Adresse gehört.

- `www.schule.example` gehört zu **schule.example**.
- `www.schule.example.gewinn.test` gehört zu **gewinn.test**. Das „schule.example“ links davon darf sich jeder ausdenken, dem gewinn.test gehört.

[Wem gehört diese Adresse?](?mode=url&ad=https%3A%2F%2Fwww.schule.example.gewinn.test%2Fanmelden&te=host)

**https heißt verschlüsselt, nicht „ehrlich“.** Unterwegs kann niemand einfach mitlesen. Auch eine Betrugsseite kann aber https benutzen.

**Grenze.** Manche Endungen bestehen aus zwei Teilen, zum Beispiel „.co.uk“. Dann gehören drei Teile zur Domain. Diesen Fall kennt die Simulation nicht.

## Namen auflösen mit DNS

Router brauchen Nummern, keine Namen. Darum muss der Browser zuerst die IP-Adresse erfragen. Das Verzeichnis dafür heißt **DNS** (Domain Name System). Es ist auf viele Server verteilt.

1. Der Browser fragt einen **DNS-Helfer** (Resolver), oft beim Provider.
2. Der Helfer fragt einen **Root-Server**. Der kennt nur, wer für die Endungen zuständig ist.
3. Er fragt den Server für die **Endung**, zum Beispiel „.example“.
4. Er fragt den **Namensserver** der Domain. Der kennt die IP-Adresse.
5. Der Helfer gibt die Antwort an den Browser.

Jede Frage und jede Antwort zählt als **Nachricht**.

| Fall | Nachrichten |
|---|---|
| nichts ist gespeichert | **8** |
| der Helfer kennt die Antwort | **2** |
| der Browser kennt die Antwort | **0** |

[Nichts gespeichert](?mode=dns&hn=schule&ca=leer&st=1), [der Helfer weiß es](?mode=dns&hn=schule&ca=helfer&st=1)

Ein **Zwischenspeicher** merkt sich Antworten eine Zeit lang. So geht es beim nächsten Mal schneller. Die Server weiter oben haben weniger zu tun.

**Tippfehler.** Wer `www.schuhle.example` eintippt, bekommt nach **6** Nachrichten die Meldung: Gibt es nicht. Ein Webserver wird gar nicht gefragt. [Tippfehler](?mode=dns&hn=tipp&ca=leer&st=1)

## Anfrage und Antwort

Browser und Webserver sprechen **HTTP**. Der Browser schickt eine **Anfrage**, der Server eine **Antwort**. Die wichtigste Anfrage heißt **GET**, auf Deutsch „gib mir“.

Eine Anfrage sieht so aus:

`GET / HTTP/1.1` und darunter `Host: www.schule.example`

Die Antwort beginnt mit einem **Statuscode**:

| Code | Bedeutung |
|---|---|
| **200** | alles in Ordnung, der Inhalt folgt |
| **301** | dauerhaft umgezogen, die neue Adresse steht dabei |
| **304** | nicht geändert, nimm deine gespeicherte Kopie |
| **404** | diese Seite gibt es hier nicht |

Die erste Ziffer sagt die Gruppe: **2xx** Erfolg, **3xx** nimm etwas anderes, **4xx** Fehler in der Anfrage, **5xx** Fehler beim Server.

[Eine Seite laden](?mode=http&ht=ablauf&pg=start&st=1): drei Anfragen für Text, Gestaltung und Bild.

Die Simulation zeigt HTTP/1.1 als lesbaren Text. Neuere Fassungen übertragen im Kern dasselbe, aber **binär**, also nicht als Text.

## Woraus besteht die Ladezeit?

Zwei Dinge kosten Zeit:

- **Warten.** Eine Nachricht muss zum Server und zurück. Diese Zeit heißt **Umlaufzeit** oder Ping.
- **Übertragen.** Die Daten müssen durch die Leitung. Wie viel pro Sekunde passt, sagt die **Datenrate** in Mbit/s.

Das Modell rechnet so:

**Ladezeit = 2 Umläufe für die Verbindung + je Datei 1 Umlauf + Datenmenge : Datenrate**

Die Dateien kommen nacheinander. Die Seite hat HTML (20 kB), CSS (10 kB) und Bilder zu je 300 kB. Dabei gilt 1 kB = 1000 Byte.

**Bit und Byte.** 1 Byte sind 8 Bit. Die Datenmenge steht in Byte, die Datenrate in Bit. Darum rechnet man mal 8.

**Beispiel:** Ping 40 ms, 50 Mbit/s, 2 Bilder. Das sind 4 Dateien.

| Teil | Rechnung | Zeit |
|---|---|---|
| Warten | (2 + 4) · 40 ms | 240 ms |
| Datenmenge | 20 + 10 + 2 · 300 = 630 kB | |
| Übertragen | 630 · 8 : 50 | 100,8 ms |
| zusammen | 240 + 100,8 | **340,8 ms** |

50 Mbit/s sind 50 kbit in jeder Millisekunde. [Das Beispiel](?mode=http&ht=zeit&pi=40&bw=50&bi=2)

**Ist der Server weit weg, hilft mehr Datenrate wenig.** Bei 200 ms Ping und 100 Mbit/s besteht die Zeit fast nur aus Warten. [Ferner Server](?mode=http&ht=zeit&pi=200&bw=100&bi=4) Ist die Leitung langsam, bremst dagegen das Übertragen. [Langsame Leitung](?mode=http&ht=zeit&pi=20&bw=5&bi=4)

**Grenze des Modells.** Echte Browser laden mehrere Dateien gleichzeitig. Dadurch ist die Wartezeit oft kürzer. Auch die DNS-Abfrage ist hier nicht mitgerechnet.

## Absender und Ports

Zu Hause hat jedes Gerät eine **private** IP-Adresse. Sie gilt nur im Heimnetz. Nach außen hat der Heimrouter eine **öffentliche** Adresse.

Der Heimrouter tauscht beim Senden den Absender aus. Er schreibt in eine **Merkliste**, wer gefragt hat. So findet die Antwort zurück. Das heißt **NAT** (Network Address Translation).

| Gerät | im Heimnetz | nach außen |
|---|---|---|
| Laptop | 192.168.0.11:50001 | 198.51.100.7:40001 |
| Handy | 192.168.0.12:50001 | 198.51.100.7:40002 |
| Tablet | 192.168.0.13:50007 | 198.51.100.7:40003 |

Die Zahl hinter dem Doppelpunkt ist der **Port**. [Der Laptop fragt](?mode=adressen&ge=1&so=web&st=1)

Für die meisten Dienste gibt es übliche Ports am Server: 443 für Webseiten mit https, 993 zum Abrufen von E-Mail, 53 für DNS.

Für private Netze reserviert sind 10.0.0.0 bis 10.255.255.255, 172.16.0.0 bis 172.31.255.255 und 192.168.0.0 bis 192.168.255.255.

**Eine IP-Adresse ist keine Person.** Von außen sehen alle Geräte zu Hause gleich aus. Der Server weiß nicht, wer am Gerät sitzt.

Die Adressen oben sind **IPv4**-Adressen. Davon gibt es zu wenige. Mit den längeren **IPv6**-Adressen ist diese Umsetzung oft nicht nötig.

## Häufige Irrtümer

| Irrtum | Richtig ist | Widerlegt in |
|---|---|---|
| „Die Webseite ist schon in meinem WLAN.“ | Sie liegt auf einem Server. Der Browser muss sie holen. | [Schritt 1](?mode=reise&st=1) |
| „Die Daten gehen direkt zum Server.“ | Sie laufen über viele Stationen. | [Die Stationen](?mode=netz&zi=a) |
| „Das Internet hat eine Zentrale.“ | Es gibt keine. R1, R2 oder R3 darf einzeln ausfallen. | [R1 fällt aus](?mode=netz&zi=a&aus=1) |
| „Wo schule drinsteht, ist die Schule drin.“ | Entscheidend ist der Name von rechts. | [Trickadresse](?mode=url&ad=https%3A%2F%2Fwww.schule.example.gewinn.test%2Fanmelden&te=host) |
| „Eine IP-Adresse gehört zu einer Person.“ | Viele Geräte teilen sich eine öffentliche Adresse. | [Drei Geräte](?mode=adressen&ge=3&st=4) |
| „Eine schnelle Leitung macht jede Seite schnell.“ | Bei langer Laufzeit zählt das Warten. | [200 ms Ping](?mode=http&ht=zeit&pi=200&bw=200&bi=4) |

## So benutzt du die Simulation

Wähle oben bei **Ansicht** ein Thema. In den Abläufen gehst du mit „Nächster Schritt“, „Zurück“, „Anfang“ und „Ende“ weiter oder spielst sie ab.

- **Die ganze Reise:** Verfolge die zehn Schritte und das Browserfenster.
- **Netz und Umwege:** Wähle Server A oder B. Tippe ein Gerät an, dann fällt es aus. „Alles einschalten“ setzt zurück.
- **Adresse zerlegen:** Tippe einen Teil an oder gib eine eigene Adresse ein. Sie wird nur zerlegt, nicht aufgerufen.
- **Namen auflösen (DNS):** Wähle den Namen und wer die Antwort schon kennt.
- **Anfrage und Antwort:** Bei „Ablauf“ wählst du, was passiert. Bei „Ladezeit“ stellst du Ping, Datenrate und Bilder ein.
- **Absender und Ports:** Tippe ein Gerät an und wähle den Dienst.
- **Üben:** 12 Aufgabenarten auf zwei Niveaus. Antworte und tippe auf „Prüfen“.

## Ausprobieren

1. [Zwei Router aus](?mode=netz&zi=a&aus=13): Wie groß ist der Umweg?
2. [Ein anderer Name](?mode=dns&hn=radio&ca=leer&st=1): Welche Endung wird gefragt?
3. [Zweiter Besuch](?mode=http&ht=ablauf&pg=wieder&st=1): Was schickt der Server nicht noch einmal?
4. [Üben: 12 Aufgabenarten](?mode=ueben&qn=1): sechs auf Grundniveau, sechs auf erhöhtem Niveau.

## Aufgaben

Überlege oder rechne zuerst. Öffne dann den Link, stelle den Fall aus der Aufgabe selbst ein und tippe unter „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Was zuerst erscheint.** In welchem der zehn Schritte zeigt der Browser zum ersten Mal etwas von der Seite? Was fehlt dann noch? Geh zum Prüfen die Schritte durch. [Zur Kontrolle](?mode=reise&st=1&_hide=1)

<details>
<summary>Lösung</summary>

In **Schritt 7**. Die HTML-Datei ist angekommen. Der Text ist zu sehen, aber **Farben und Bilder fehlen** noch.
</details>

**2. Wem gehört die Adresse?** Zu welcher Domain gehört `https://www.zoo.example.karten.test/start`? [Zur Kontrolle](?mode=url&ad=https%3A%2F%2Fwww.zoo.example.karten.test%2Fstart&_hide=1)

<details>
<summary>Lösung</summary>

Zu **karten.test**. Von rechts gelesen ist „test“ die Endung, davor steht „karten“. Mit dem Zoo hat die Adresse nichts zu tun.
</details>

**3. Erst vorhersagen, dann prüfen.** Zu Server A braucht die Nachricht 23 ms. Nun fällt R1 aus. Wie lange dauert der schnellste Weg? Schreibe zuerst deine Schätzung auf. [Zur Kontrolle](?mode=netz&zi=a&_hide=1)

<details>
<summary>Lösung</summary>

Rechner → Heimrouter → Provider → R2 → R3 → R4 → Server A: 2 + 5 + 6 + 4 + 5 + 2 = **24 ms**. Das ist nur 1 ms mehr.
</details>

**4. Stellen ohne Ersatz.** Welche Geräte auf dem Weg zu Server B darf man auf keinen Fall verlieren? Dein Rechner und der Server zählen nicht. [Zur Kontrolle](?mode=netz&zi=b&_hide=1)

<details>
<summary>Lösung</summary>

**Heimrouter, Provider und R5.** Alle Wege zu Server B laufen durch diese drei Geräte. Jeden anderen Router kann man einzeln ausschalten.
</details>

**5. Der Helfer weiß es schon.** Der DNS-Helfer hat die Adresse von `www.schule.example` gespeichert, der Browser nicht. Wie viele Nachrichten werden verschickt? [Zur Kontrolle](?mode=dns&hn=schule&ca=leer&_hide=1)

<details>
<summary>Lösung</summary>

**2 Nachrichten:** eine Frage vom Browser und eine Antwort vom Helfer. Root-Server, Endungs-Server und Namensserver werden nicht gefragt.
</details>

**6. Gelöschte Seite.** Du klickst auf einen Link zu einer Seite, die gelöscht wurde. Welchen Statuscode erwartest du? Ist der Server ausgefallen? [Zur Kontrolle](?mode=http&ht=ablauf&pg=start&_hide=1)

<details>
<summary>Lösung</summary>

**404 Not Found.** Der Server ist **nicht** ausgefallen. Er antwortet ja. Nur die Datei gibt es nicht.
</details>

**Erhöhtes Niveau**

**7. Adresse zerlegen.** Zerlege `http://blog.radio.test:8080/musik/liste.html?seite=4#refrain` in seine Teile. Welcher Teil geht nicht an den Server? Ist die Übertragung verschlüsselt? Gib die Adresse danach im Feld „Webadresse“ ein. [Zur Kontrolle](?mode=url&_hide=1)

<details>
<summary>Lösung</summary>

Protokoll **http**, Host **blog.radio.test**, Port **8080**, Pfad **/musik/liste.html**, Anfrage **?seite=4**, Sprungmarke **#refrain**. Die Sprungmarke bleibt im Browser. Die Übertragung ist **nicht verschlüsselt**, denn es ist http und nicht https.
</details>

**8. Erst vorhersagen, dann prüfen.** R2 und R3 fallen aus. Welchen Weg nehmen die Daten zu Server B, und wie viele Millisekunden braucht er? [Zur Kontrolle](?mode=netz&zi=b&_hide=1)

<details>
<summary>Lösung</summary>

Rechner → Heimrouter → Provider → R1 → R4 → R5 → Server B: 2 + 5 + 4 + 12 + 7 + 2 = **32 ms**. Vorher waren es 23 ms. Die Daten laufen sogar durch R4, den Router vor Server A.
</details>

**9. Falsch getippt.** Jemand tippt `www.schuhle.example`. Nichts ist gespeichert. Wie viele Nachrichten werden verschickt? Warum erfährt kein Webserver davon? [Zur Kontrolle](?mode=dns&hn=schule&ca=leer&_hide=1)

<details>
<summary>Lösung</summary>

**6 Nachrichten:** Browser und Helfer 2, Root-Server 2, Server für „.example“ 2. Dieser meldet, dass schuhle.example nicht eingetragen ist. Ohne IP-Adresse kann der Browser keinem Webserver etwas schicken.
</details>

**10. Erst vorhersagen, dann prüfen.** Eine Seite hat 2 Bilder. Der Ping ist 200 ms, die Datenrate 10 Mbit/s. Was bringt mehr: die doppelte Datenrate oder der halbe Ping? Rechne alle drei Fälle. [Zur Kontrolle](?mode=http&ht=zeit&_hide=1)

<details>
<summary>Lösung</summary>

Datenmenge 630 kB, also 5040 kbit. Es gibt 6 Umläufe.

| Fall | Rechnung | Ladezeit |
|---|---|---|
| Ausgang | 6 · 200 + 5040 : 10 | 1704 ms |
| 20 Mbit/s | 1200 + 252 | 1452 ms |
| Ping 100 ms | 600 + 504 | **1104 ms** |

Der halbe Ping spart 600 ms, die doppelte Datenrate nur 252 ms.
</details>

**11. Zweiter Besuch.** Du öffnest die Startseite noch einmal. Sie wurde nicht geändert. Welchen Code schickt der Server? Wie viele Byte HTML spart das gegenüber dem ersten Besuch? [Zur Kontrolle](?mode=http&ht=ablauf&pg=start&_hide=1)

<details>
<summary>Lösung</summary>

**304 Not Modified.** Der Browser schickt das Kennzeichen seiner Kopie mit. Der Server sendet keinen Inhalt. Beim ersten Besuch waren es **20 000 Byte** HTML, die jetzt nicht noch einmal kommen.
</details>

**12. Gleicher Port, zwei Geräte.** Laptop (192.168.0.11) und Handy (192.168.0.12) benutzen beide den Absender-Port 50001. Welchen Absender sieht der Server beim Laptop? Warum verwechselt der Heimrouter die Antworten nicht? [Zur Kontrolle](?mode=adressen&ge=1&so=web&st=1&_hide=1)

<details>
<summary>Lösung</summary>

Der Server sieht **198.51.100.7:40001**. Der Router gibt jedem Gerät außen einen **eigenen Port**: Laptop 40001, Handy 40002. Er schreibt das in seine Merkliste. Kommt eine Antwort an Port 40001, schickt er sie an 192.168.0.11:50001.
</details>

## Unplugged: Briefe durchs Netz

Kinder sind Rechner, Router, DNS-Server und Webserver, Schnüre sind die Leitungen. Der „Browser“ fragt erst beim „DNS-Server“ nach der Nummer. Dann schreibt er Absender und Ziel auf einen Umschlag. Jeder Router gibt ihn nur an einen Nachbarn weiter. Setzt sich ein Router hin, ist er ausgefallen: Findet die Klasse einen anderen Weg?

## Für Lehrkräfte

**Einsatz:** „Die ganze Reise“ und „Netz und Umwege“ eignen sich ab Klasse 5. Adresse, DNS und HTTP passen in die Sekundarstufe I. Ladezeit, Ports und die erhöhten Aufgaben eignen sich für höhere Klassen.

**Bezug zu Bildungsstandards (Entwurf, noch zu prüfen):** Die Simulation fördert das Beschreiben und Modellieren von Abläufen in Netzen, das Lesen technischer Darstellungen, das Argumentieren über Ausfälle und das Beurteilen von Adressen und Datenschutz.

**Verlauf:** Einstieg mit der Frage „Wo ist die Seite, bevor du sie öffnest?“ (Aufgabe 1). Dann Stationen und Umwege (Aufgaben 3, 4, 8), Adresse und DNS (2, 5, 7, 9), HTTP, Ladezeit und Ports (6, 10 bis 12). Zum Schluss Irrtümer besprechen und „Üben“.

**Grenzen der Simulation:** Das Netz ist klein und erfunden. Alle Namen und Adressen sind Beispiele. Echte Router wählen nur die nächste Station. Antworten bestehen aus vielen Paketen, und Browser laden gleichzeitig. Die Verschlüsselung bei https wird genannt, aber nicht gezeigt.

**Differenzierung:** Die Aufgaben 1 bis 6 sind Grundniveau, 7 bis 12 erhöhtes Niveau. Zur Unterstützung dient die Liste der zehn Schritte. Stärkere Gruppen planen ein Netz, in dem jedes Gerät ersetzbar ist, oder rechnen eigene Ladezeiten. Die Links tragen die Einstellungen und lassen sich direkt verteilen.
