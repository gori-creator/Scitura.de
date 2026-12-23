---
description: "Phishing erkennen und Schutzziele verstehen: erfundene Webadressen und Nachrichten untersuchen, richtig handeln, Schadprogramme einordnen, Backup nach der 3-2-1-Regel, Übungsaufgaben."
---

## Worum geht es?

**Phishing** heißt: Jemand gibt sich als vertraute Stelle aus, um an Passwörter, Geld oder Codes zu kommen. Das Wort erinnert an *fishing*, also Angeln. Der Köder ist eine Nachricht, eine Webadresse oder ein QR-Code.

In dieser Simulation lernst du nur, wie man sich schützt. Alle Anbieter, Adressen und Nachrichten sind **erfunden**. Die Domains enden auf `.example` oder `.test`, die niemand wirklich benutzen kann. Nichts ist anklickbar, und du musst nirgends Daten eingeben.

Danach lernst du die **vier Schutzziele** kennen, ordnest Schadprogramme ein und siehst, welche Datensicherung nach einem Unglück noch hilft.

## Adressen prüfen

Eine Webadresse hat feste Teile. Am Beispiel `https://kurse.stadtbuecherei.example:8443/musterbank`:

| Teil | im Beispiel | Bedeutung |
|---|---|---|
| **Protokoll** | `https` | Art der Verbindung |
| **Unterdomain** | `kurse` | frei wählbar vom Besitzer der Domain |
| **Domain** | `stadtbuecherei.example` | sagt, wem der Rechner gehört |
| **Endung** | `.example` | Teil der Domain |
| **Port** | `8443` | Nummer des Dienstes |
| **Pfad** | `/musterbank` | Ort auf dem Rechner |

**So findest du die Domain:**

1. Suche den ersten **einzelnen Schrägstrich** nach `//`. Alles davor ist der Rechnerteil.
2. Streiche, was vor einem `@` steht, und den Port hinter dem Doppelpunkt.
3. Lies den Rest **von rechts**: Endung, dann der Name davor. Beides zusammen ist die Domain.

Das Modell nimmt als Domain die letzten zwei Teile. In Wirklichkeit gibt es auch Endungen aus zwei Teilen; Browser benutzen dafür eine Liste.

**Die Tricks:**

- Der bekannte Name steht als **Unterdomain** links: [Beispiel laden](?mode=adressen&ak=web&ad=2)
- Der bekannte Name steht nur im **Pfad**: [Beispiel laden](?mode=adressen&ak=web&ad=3)
- **Ähnliche Zeichen** wie `rn` statt `m`: [Beispiel laden](?mode=adressen&ak=web&ad=4)
- **Bindestrich** und Zusatz: [Beispiel laden](?mode=adressen&ak=web&ad=6)
- Das Zeichen **@**: [Beispiel laden](?mode=adressen&ak=web&ad=7)
- **Andere Endung**: [Beispiel laden](?mode=adressen&ak=web&ad=8)
- **Zahlen** statt Name: [Beispiel laden](?mode=adressen&ak=web&ad=11)

Ein echtes Beispiel mit Unterdomain zeigt, dass nicht jede Unterdomain verdächtig ist: [login.schulportal.example](?mode=adressen&ak=web&ad=9)

**Schloss und https** heißen nur: Die Verbindung ist verschlüsselt, niemand liest unterwegs mit. Sie sagen nicht, wem die Seite gehört. Auch Betrugsseiten haben oft ein Schloss.

### E-Mail-Absender

Ein Absender hat einen **Anzeigenamen** und eine **Adresse**. Den Namen kann der Absender frei wählen. Entscheidend ist der Teil **hinter dem @**. Auch eine passende Adresse beweist allein nichts, denn Absender lassen sich fälschen.

[Absender prüfen](?mode=adressen&ak=post&sn=1&st=1)

## Nachricht untersuchen

Tippe an, was dir verdächtig vorkommt. Erst danach entscheidest du: Betrug oder echt?

Typische **Warnzeichen**:

- **Zeitdruck** und **Drohung**
- **Gewinn** oder Geschenk
- **Geldforderung** oder Bitte um Guthabenkarten
- **Bitte um Geheimhaltung**
- **Absender** oder **Link** passen nicht
- **Anhang**, den man nicht erwartet (etwa eine `.exe`-Datei)
- **Frage nach Code oder Passwort**

Nicht jede Nachricht ist Betrug. Echte Nachrichten haben oft auch eine Frist oder einen Tippfehler. Entscheidend ist, was verlangt wird und wohin ein Link führt.

[Nachricht „Konto gesperrt“](?mode=nachricht&ms=1) · [Echte Nachricht mit Tippfehler](?mode=nachricht&ms=9) · [QR-Code am Schwarzen Brett](?mode=nachricht&ms=4)

## Was tun?

Wähle eine Lage, etwa „Passwort eingegeben“ oder „Anhang geöffnet“, und gehe den Weg Schritt für Schritt. Grundregeln:

- Nicht klicken, sondern **selbst auf bekanntem Weg** prüfen.
- **Melden**, damit andere gewarnt sind.
- Wenn schon etwas passiert ist: schnell handeln, Passwort ändern oder Konto sperren lassen, Erwachsene oder die Schule informieren.

Jede Person kann hereinfallen. Darüber zu reden ist richtig, Schweigen aus Scham macht es schlimmer.

[Was tun bei eingegebenem Passwort?](?mode=tun&sz=3&st=1)

## Schutzziele

| Ziel | Frage | Beispiel für eine Verletzung |
|---|---|---|
| **Vertraulichkeit** | Lesen nur Berechtigte? | Fremde lesen mit |
| **Integrität** | Ist alles unverändert? | eine Note wird geändert |
| **Verfügbarkeit** | Ist es da, wenn man es braucht? | ein Server fällt aus |
| **Authentizität** | Stammt es vom genannten Absender? | jemand gibt sich als Schulleitung aus |

Ein Vorfall kann **mehrere** Ziele verletzen. Manche Darstellungen nennen nur die ersten drei und zählen Authentizität zur Integrität.

[Erpressungsprogramm zuordnen](?mode=ziele&in=5)

## Schadprogramme und Backup

- **Virus:** hängt sich an Dateien oder Programme und verbreitet sich, wenn man sie ausführt.
- **Wurm:** verbreitet sich selbstständig über Netze.
- **Trojaner:** wirkt nützlich, tut im Verborgenen etwas anderes.
- **Erpressungsprogramm:** verschlüsselt Dateien und verlangt Geld.

Die Arten überschneiden sich, ein Erpressungsprogramm kann zum Beispiel als Trojaner kommen.

Die **3-2-1-Regel**: **3** Kopien der Daten (das Original zählt mit), auf **2** verschiedenen Speichern, **1** davon **außer Haus**. Im Kalender siehst du, was nach einem Vorfall noch da ist. Eine Festplatte, die immer angeschlossen bleibt, wird mitverschlüsselt.

Im Modell entsteht jeden Tag eine neue Datei, gesichert wird abends, und der Vorfall passiert morgens. Die Online-Sicherung behält frühere Versionen und ist nicht als Laufwerk eingebunden. Das sind Annahmen: Eine Synchronisation, die Änderungen sofort überschreibt, ist keine Sicherung.

[Festplatte immer angeschlossen](?mode=backup&bx=sicher&bk=dauer&ev=erpresser&d=10) · [3-2-1 bei Brand](?mode=backup&bx=sicher&bk=drei&ev=brand&d=10) · [Schadprogramme](?mode=backup&bx=schad&sk=3)

## Ausprobieren

1. Wechsle in **Adressen prüfen** durch alle zwölf Beispiele. Welche sind echt?
2. Prüfe in **Nachricht untersuchen** alle Nachrichten ohne Hinweise. Wie viele Urteile stimmen?
3. Ändere im **Backup-Kalender** den Tag des Vorfalls von 2 bis 14. Wann ist die Sicherung „nur sonntags“ am schlechtesten?
4. Gehe die sechs **Irrtümer** durch und erkläre jedes Gegenbeispiel.

## Aufgaben

**Aufgabe 1.** Zu welcher Domain gehört `https://sonnenpost.example.lieferung-pruefen.test/paket`?

<details><summary>Lösung anzeigen</summary>

Zur Domain `lieferung-pruefen.test`. `sonnenpost.example` steht nur als Unterdomain davor.

</details>

**Aufgabe 2.** [Aufgabe laden](?mode=adressen&ak=web&ad=7&st=1&_hide=1): Wem gehört diese Adresse? Zerlege sie Schritt für Schritt und entscheide selbst.

<details><summary>Lösung anzeigen</summary>

Der Teil vor dem `@` ist nur eine Benutzerangabe. Der Rechner heißt `konto-hilfe.test` und gehört nicht zur Musterbank.

</details>

**Aufgabe 3.** [Aufgabe laden](?mode=nachricht&ms=2&_hide=1): Markiere die Warnzeichen der SMS.

<details><summary>Lösung anzeigen</summary>

Fremde Handynummer, Geldforderung, Zeitdruck und ein Link auf `sonnenp0st.example` mit einer Null. Es ist Betrug. Der Schreibfehler „Gebür“ ist auffällig, beweist aber nichts allein.

</details>

**Aufgabe 4.** [Aufgabe laden](?mode=ziele&in=10&_hide=1): Welche Schutzziele verletzt die nachgemachte Anmeldeseite?

<details><summary>Lösung anzeigen</summary>

Vertraulichkeit (die Passwörter gelangen an Fremde) und Authentizität (die Seite gibt sich als Schulportal aus). Das echte Portal bleibt unverändert und erreichbar.

</details>

**Aufgabe 5.** [Aufgabe laden](?mode=backup&bx=sicher&bk=woche&ev=erpresser&d=12&st=1&_hide=1): Wie viele Dateien sind an Tag 12 nach dem Angriff noch da, wenn die Festplatte nur sonntags angeschlossen wird?

<details><summary>Lösung anzeigen</summary>

Am Morgen von Tag 12 gibt es 11 Dateien. Die letzte Sicherung war am Sonntag, Tag 7. Die abgezogene Festplatte bleibt unberührt: **7** Dateien bleiben, 4 gehen verloren.

</details>

**Aufgabe 6.** Du hast auf einer fremden Seite dein Passwort eingegeben. Ordne: Passwort ändern, Erwachsene informieren, abwarten.

<details><summary>Lösung anzeigen</summary>

Zuerst das Passwort über den echten Weg ändern (überall, wo dasselbe benutzt wird), dann andere Anmeldungen beenden und eine erwachsene Person informieren. Abwarten ist keine gute Wahl.

</details>

## Ideen für den Unterricht

- **Stationen:** Eine Gruppe zerlegt Adressen, eine sucht Warnzeichen, eine ordnet Schutzziele zu.
- **Unplugged:** Aus Papierstreifen eine Adresse legen (Protokoll, Unterdomain, Domain, Pfad) und Teile vertauschen. Dabei nur erfundene Namen benutzen.
- **Gespräch:** Warum fällt man leicht auf Nachrichten herein, die zur Erwartung passen? Was hilft, dass man davon erzählt?
- **Rollen:** Wen informiert man an der eigenen Schule? Sammelt Ansprechpersonen.
- **Verknüpfen:** Mehr zu Passwörtern und zweiter Bestätigung in der Simulation „Sichere Passwörter“, zu Echtheit und Signaturen in „Hashwerte und digitale Signatur“.

**Für Lehrkräfte – typische Fehlvorstellungen:** „Betrug erkennt man an Rechtschreibfehlern.“ „Ein Schloss im Browser heißt sichere Seite.“ „Der Absendername beweist, wer schreibt.“ „Mir passiert das nicht.“ „Ein Backup auf der angeschlossenen Festplatte reicht.“ „Antivirus hält alles auf.“ Die Ansicht **Irrtümer** zeigt zu jeder ein Gegenbeispiel. Bitte Fälle von Lernenden nie vorführen oder bewerten.
