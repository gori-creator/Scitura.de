---
description: "Hybride Verschlüsselung und HTTPS: Sitzungsschlüssel, Zeitvergleich, Zertifikat, wer was sieht, Transport- gegen Ende-zu-Ende-Verschlüsselung, Übungsaufgaben."
---

## Worum geht es?

Alice will Bob eine lange Nachricht geheim schicken. Zwei Arten der Verschlüsselung stehen zur Wahl:

- **Symmetrisch:** Ein Schlüssel verschlüsselt und entschlüsselt. Das ist schnell, aber beide müssen den Schlüssel vorher haben.
- **Asymmetrisch:** Ein öffentlicher Schlüssel verschlüsselt, nur der private entschlüsselt. Der Austausch ist gelöst, doch das Rechnen ist langsam.

Das **hybride Verfahren** nimmt von beiden das Beste: Alice wählt zufällig einen **Sitzungsschlüssel**, verpackt ihn asymmetrisch und verschlüsselt die Nachricht symmetrisch mit diesem Schlüssel.

| Begriff | Bedeutung |
|---|---|
| **Sitzungsschlüssel** | zufälliger, kurzlebiger symmetrischer Schlüssel für eine Verbindung |
| **öffentlicher Schlüssel** | darf jede Person kennen; damit wird verpackt |
| **privater Schlüssel** | bleibt beim Empfänger; damit wird ausgepackt |
| **Zertifikat** | unterschriebene Aussage, welcher öffentliche Schlüssel zu welchem Namen gehört |
| **HTTPS** | Webseiten über eine verschlüsselte Verbindung (mit dem Verfahren TLS) |
| **Metadaten** | Angaben über eine Nachricht: wer, an wen, wann, wie viel |

**Achtung, Lernmodell.** Die Zahlen sind winzig, der Schlüsselstrom ist ein einfacher Rechenschritt und nichts wird aufgefüllt. Das ist **nicht sicher**. Echte Programme nutzen geprüfte Verfahren mit sehr großen Zahlen.

## Das hybride Prinzip

1. Bob hat ein Schlüsselpaar und gibt den öffentlichen Teil (n, e) bekannt.
2. Alice wählt den Sitzungsschlüssel K zufällig.
3. Alice verpackt ihn: c = K^e mod n.
4. Alice verschlüsselt die Nachricht Byte für Byte mit XOR und einem Schlüsselstrom, der aus K entsteht.
5. Unterwegs sind nur das Paket c und der Geheimtext.
6. Bob packt aus: K = c^d mod n.
7. Bob rechnet denselben Schlüsselstrom und entschlüsselt mit XOR.

[Schritt für Schritt](?mode=prinzip&kp=a&sd=1&msg=Hallo%20Bob&st=1) oder [das Ende mit einem größeren Schlüsselpaar](?mode=prinzip&kp=d&sd=5&msg=Treffpunkt%3A%20Aula&st=7)

In der letzten Ansicht rät Eve einen falschen Schlüssel. Sie bekommt nur Zeichensalat. Ein neuer Verbindungsaufbau erzeugt mit „Neue Sitzung“ einen neuen Sitzungsschlüssel.

Das XOR und seine Regeln zeigt „XOR und One-Time-Pad“, das Rechnen mit Schlüsselpaaren „RSA am kleinen Beispiel“.

## Warum hybrid?

Asymmetrisch zu rechnen kostet je Datenmenge viel mehr Zeit als symmetrisch. Die Simulation arbeitet mit sichtbaren **Annahmen** (Größenordnungen, keine Messwerte):

- symmetrisch 100 MB pro Sekunde,
- asymmetrisch 100-, 1000- oder 10 000-mal langsamer,
- das Verpacken eines Schlüssels 1 ms.

Bei 100 kB und Faktor 1000 braucht „nur asymmetrisch“ 1 s, hybrid 2 ms. Bei ganz kleinen Daten ist das anders: Unter etwa 100 B lohnt sich das Verpacken noch nicht. [Vergleich bei 10 MB](?mode=warum&wt=zeit&sz=6&fk=1000) oder [sehr kleine Daten](?mode=warum&wt=zeit&sz=1&fk=1000)

Das asymmetrische Verfahren löst außerdem das Schlüsselproblem. Bei n Personen braucht man symmetrisch n · (n − 1) : 2 Schlüssel, mit Schlüsselpaaren nur 2 · n. [20 Personen](?mode=warum&wt=anzahl&np=20) Mehr dazu steht in „Asymmetrische Verschlüsselung“.

## Eine gesicherte Verbindung

Stark vereinfacht läuft eine HTTPS-Verbindung so ab:

1. **Begrüßung:** Der Browser nennt den gewünschten Namen und die Verfahren, die er kann.
2. **Antwort und Zertifikat:** Der Server wählt ein Verfahren und schickt sein Zertifikat.
3. **Prüfen:** Der Browser prüft Name, Gültigkeit und Aussteller.
4. **Schlüssel vereinbaren:** Heute meist mit einem Diffie-Hellman-Verfahren. Der Server unterschreibt seinen Wert, das Zertifikat bestätigt die Echtheit.
5. **Sitzungsschlüssel:** Beide berechnen ihn selbst, er wird nicht verschickt.
6. **Gesicherte Daten:** Ab jetzt wird symmetrisch verschlüsselt.

[Ablauf mit Diffie-Hellman](?mode=ablauf&ke=dh&st=1) oder [die ältere Art mit RSA](?mode=ablauf&ke=rsa&st=4)

In alten Versionen verpackte der Browser den Schlüssel mit dem Zertifikatsschlüssel. Wer später den privaten Schlüssel bekam, konnte gespeicherte Gespräche öffnen. Mit Diffie-Hellman und jedes Mal neuen Zufallszahlen geht das nicht. Die Rechnung dazu zeigt „Schlüsseltausch nach Diffie-Hellman“.

## Zertifikat prüfen

Der Browser warnt, wenn **ein** Prüfpunkt nicht stimmt:

- der Name im Zertifikat passt nicht zur Adresse,
- das Zertifikat ist abgelaufen,
- der Aussteller ist unbekannt.

[Alles in Ordnung](?mode=zertifikat&nm=1&vl=1&ie=1&bt=0) · [Zertifikat abgelaufen](?mode=zertifikat&nm=1&vl=0&ie=1&bt=0) · [Betrugsseite mit Schloss](?mode=zertifikat&nm=1&vl=1&ie=1&bt=1)

Eine Warnung klickt man nicht einfach weg. Umgekehrt ist ein Schloss kein Gütesiegel: Auch eine Betrugsseite kann ein gültiges Zertifikat für ihren eigenen Namen haben. Zertifikatsketten erklärt „Hashwerte und digitale Signatur“.

## Wer sieht was?

| bei https | WLAN | Anbieter | Server |
|---|---|---|---|
| IP-Adressen, Zeitpunkt, Datenmenge | ja | ja | ja |
| Name des Servers | meist | meist | ja |
| Seitenpfad und Inhalt | nein | nein | ja |

Bei **http** ist alles offen, wie auf einer Postkarte. Der Name des Servers ist auch bei https oft erkennbar, weil er bei der Namensauflösung oder beim Verbindungsaufbau unverschlüsselt vorkommen kann.

[http im WLAN](?mode=sicht&pr=http&ob=wlan) oder [https im WLAN](?mode=sicht&pr=https&ob=wlan)

## Transport oder Ende-zu-Ende

Bei der **Transportverschlüsselung** ist jede Teilstrecke verschlüsselt, aber der Server entschlüsselt dazwischen. Bei der **Ende-zu-Ende-Verschlüsselung** kann nur das Gerät der anderen Person entschlüsseln. In beiden Fällen sieht der Server die Metadaten.

[Transport: Der Server liest mit](?mode=e2e&en=transport&st=3) oder [Ende-zu-Ende](?mode=e2e&en=e2e&st=5)

Ende-zu-Ende hilft nur, wenn die öffentlichen Schlüssel echt sind. Sonst kann sich jemand dazwischenschieben. Deshalb zeigen manche Programme einen Prüfcode zum Vergleichen.

## Ausprobieren

- Ändere die Nachricht und die Sitzung. Welche Bytes ändern sich?
- Vergleiche bei 1 GB und Faktor 10 000 die drei Balken.
- Stelle in „Zertifikat prüfen“ einen Fehler nach dem anderen ein.
- Schau dir in „Wer sieht was?“ die Beispielanfrage bei beiden Protokollen an.

## Aufgaben

1. Bob hat n = 323 und e = 5. Alice verpackt K = 2. Berechne c. [Zum Laden](?mode=prinzip&kp=a&sd=327&st=3&_hide=1)

<details><summary>Lösung anzeigen</summary>

c = 2^5 mod 323 = 32 mod 323 = **32**.

</details>

2. Wie lange braucht „nur asymmetrisch“ bei 10 MB, wenn es 100 kB pro Sekunde schafft? [Zum Laden](?mode=warum&wt=zeit&sz=6&fk=1000&_hide=1)

<details><summary>Lösung anzeigen</summary>

10 MB = 10 000 kB. 10 000 kB : 100 kB/s = **100 s**. Hybrid braucht dagegen 1 ms + 100 ms = 101 ms.

</details>

3. 12 Personen wollen paarweise geheim schreiben. Wie viele Schlüssel braucht man symmetrisch, wie viele Schlüsselpaare asymmetrisch? [Zum Laden](?mode=warum&wt=anzahl&np=12&_hide=1)

<details><summary>Lösung anzeigen</summary>

Symmetrisch: 12 · 11 : 2 = **66**. Asymmetrisch: 12 Paare, also **24** Schlüssel.

</details>

4. Du siehst eine Warnung, weil das Zertifikat für einen anderen Namen ausgestellt ist. Was tust du? [Zum Laden](?mode=zertifikat&nm=0&vl=1&ie=1&bt=0&_hide=1)

<details><summary>Lösung anzeigen</summary>

Nicht weiterklicken. Die Seite verlassen und die Adresse prüfen. Der Browser weiß nicht, ob er mit der richtigen Stelle spricht.

</details>

5. Welche Angaben sieht dein Anbieter bei https, welche nicht? [Zum Laden](?mode=sicht&pr=https&ob=isp&_hide=1)

<details><summary>Lösung anzeigen</summary>

Sichtbar sind IP-Adressen, Zeitpunkt, Datenmenge und meist der Name des Servers. Seitenpfad und Inhalt sind verborgen.

</details>

6. Wo liegt bei reiner Transportverschlüsselung die Nachricht lesbar vor? [Zum Laden](?mode=e2e&en=transport&st=5&_hide=1)

<details><summary>Lösung anzeigen</summary>

Auf Alices Gerät, auf dem Server und auf Bobs Gerät.

</details>

7. Zwölf Aufgabenarten auf zwei Niveaus warten im Modus „Üben“. [Üben](?mode=ueben&qn=1)

## Ideen für den Unterricht

**Zum Einstieg** eignet sich eine Schachtel mit Vorhängeschloss: Wer den kleinen Schlüssel für die große Truhe verschicken will, legt ihn in eine Schachtel, die nur die Empfängerin öffnen kann.

**Unplugged:** Gruppen spielen Alice, Bob und eine Mitleserin. Sie verpacken einen Zahlenschlüssel mit kleinen RSA-Zahlen und verschlüsseln dann ein kurzes Wort mit einer Verschiebung.

**Typische Fehlvorstellungen:**

- Das Schloss im Browser heißt, die Seite sei ehrlich.
- Bei HTTPS werde alles mit RSA verschlüsselt.
- Verschlüsselung verstecke auch, mit wem man spricht.
- Transportverschlüsselung sei dasselbe wie Ende-zu-Ende.
- Ein Sitzungsschlüssel gelte für immer.
- Zertifikatswarnungen könne man wegklicken.

Die Ansicht „Irrtümer“ zeigt zu jedem die Widerlegung: [Irrtum 1](?mode=irrtum&ir=1), [Irrtum 2](?mode=irrtum&ir=2), [Irrtum 4](?mode=irrtum&ir=4).

**Diskussion:** Welche Metadaten fallen bei einem Messenger an? Wem sollte man sie anvertrauen?

**Sicherheit:** Die Simulation zeigt nur, was geschützt ist und was nicht. Sie enthält keine Anleitung zum Mitlesen.
