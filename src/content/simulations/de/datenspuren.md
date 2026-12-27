---
description: "Datenspuren und Datenschutz: Tabellen verknüpfen und vergröbern, Verfolgen über Cookies, ein Profil aus den Spuren eines Tages, Datensparsamkeit, Grundsätze und Aufgaben."
---

## Worum geht es?

Fast alles, was wir mit Geräten tun, hinterlässt **Spuren**: eine Uhrzeit, ein Ort, ein Kauf. Jede Spur allein wirkt harmlos. Zusammen erzählen sie viel. Diese Simulation zeigt das mit **erfundenen** Personen, Seiten und Diensten. Sie fragt **keine** Daten von dir ab und liest nichts aus deinem Gerät.

## Verknüpfen: Ist „ohne Namen“ anonym?

Es gibt zwei Tabellen:

- Eine **Befragung ohne Namen** mit Postleitzahl, Geburtsdatum, Geschlecht, Bildschirmzeit und der Angabe, ob diese Woche ein Arzttermin ansteht.
- Eine **Vereinsliste mit Namen**, in der dieselben Merkmale stehen.

Wer beide kennt, sucht die Zeile mit denselben Merkmalen. Das heißt **Verknüpfen**. Bleibt genau eine Zeile übrig, ist auch die Antwort dieser Person bekannt, obwohl in der Befragung kein Name steht.

| Bekannt ist | passende Zeilen für Amira |
| --- | --- |
| nur die Postleitzahl | 3 |
| nur das Geschlecht | 12 |
| nur das Geburtsdatum | 2 |
| alle drei zusammen | 1 |

Die Postleitzahlen und Personen sind erfunden.

[Drei Angaben: Amira ist gefunden](?mode=link&wo=1&pz=5&gb=d&gs=1) oder [nur die Postleitzahl](?mode=link&wo=1&pz=5&gb=0&gs=0)

## Vergröbern und k-Anonymität

Man kann die Angaben **ungenauer** machen, bevor man eine Tabelle weitergibt: statt des Datums nur das Jahrzehnt, statt der ganzen Postleitzahl nur zwei Stellen. Dann sehen mehrere Zeilen gleich aus.

Die Zahl **k** ist die Größe der kleinsten solchen Gruppe. Eine Tabelle ist **k-anonym**, wenn jede Zeile mindestens wie k − 1 andere aussieht. Hier ergibt sich k = 2, wenn man Jahrzehnt, zwei Stellen und Geschlecht behält.

[Vergröbert: k = 2](?mode=link&wo=1&pz=2&gb=a&gs=1)

**Achtung:** k = 2 reicht nicht immer. Haben alle Zeilen einer Gruppe **dieselbe Antwort**, ist die Antwort auch ohne Namen bekannt. [So ein Fall](?mode=link&wo=10&pz=2&gb=a&gs=1)

## Verfolgen: die Garderobenmarke

Viele Seiten binden Inhalte von anderen Anbietern ein, zum Beispiel Werbung. Hier heißt der erfundene Werbedienst **werbenetz.example**. Beim ersten Mal legt er im Browser ein **Cookie** ab. Das ist wie eine Garderobenmarke: eine Nummer, an der man wiedererkannt wird. Auf allen Seiten, die den Dienst einbinden, sieht er dieselbe Nummer und weiß, welche Seiten zusammengehören.

| Einstellung | Was ändert sich? | Was bleibt sichtbar? |
| --- | --- | --- |
| Cookies Dritter gesperrt | keine Marke beim Werbedienst | die Anfragen selbst, Netzadresse, Browsermerkmale |
| privates Fenster | neue, leere Cookie-Ablage für diese Zeit | Seiten, Dienst und Netzbetreiber sehen die Besuche weiter |
| Cookies löschen | neue Marke danach | Adresse und Merkmale, damit lässt sich vermutlich zusammenführen |
| Werbeblocker | der Dienst wird nicht geladen | die besuchten Seiten selbst |

Dass Adresse und Merkmale reichen, um jemanden wiederzuerkennen, ist **nicht sicher**. Eine Adresse gehört auch nicht zu einer Person: In einem Haushalt teilen sich oft mehrere Menschen dieselbe Adresse.

[Ohne Schutz verfolgen](?mode=verfolgen&ck=1&pv=0&cl=0&bl=0&st=1) · [privates Fenster](?mode=verfolgen&pv=1) · [mit Blocker](?mode=verfolgen&bl=1)

## Spuren eines Tages

Die erfundene Person **Kim** hinterlässt an einem Tag acht Spuren: Uhr, Fahrkarte, WLAN, Bezahlen, Foto mit Ortsangabe, Kalender, Kassenbon, Handy am Abend. Aus ihnen entsteht ein **Profil**. Manche Schlüsse sind richtig, manche **falsch**: Wer in einem Schul-WLAN ist, muss nicht zur Schule gehen. Auch falsche Schlüsse können jemandem schaden.

[Ein Tag von Kim](?mode=tag&st=1) · [Welche Schlüsse sind falsch?](?mode=tag&wr=1)

## Datensparsamkeit

**Datensparsamkeit** heißt: nur so viele Daten erheben, wie für den Zweck nötig sind. In der Ansicht probierst du eine Taschenlampen-App, einen Kinokauf, ein Leihrad und einen Newsletter aus. Du schaltest Angaben an und aus und siehst sofort, ob die App noch funktioniert und wie erkennbar du wirst.

Die Zahl der passenden Menschen ist ein **Rechenbeispiel**: 10 000 Menschen, die Anteile werden multipliziert. Dabei wird angenommen, dass die Merkmale nichts miteinander zu tun haben. Name, E-Mail-Adresse, Kontakte und Standort den ganzen Tag gelten als direkt erkennbar.

[Die Taschenlampe will alles](?mode=sparen&sz=lampe) · [Leihrad: nur das Nötige](?mode=sparen&sz=rad&gi=111000&er=1)

## Rechte und Grundsätze

Die Datenschutz-Grundverordnung (DSGVO) gilt in der Europäischen Union. In einfachen Worten:

- **Zweckbindung:** Daten nur für den Zweck nutzen, für den sie erhoben wurden.
- **Datenminimierung:** so wenig wie nötig.
- **Einwilligung:** freiwillig, verständlich, für einen klaren Zweck, jederzeit widerrufbar.
- **Auskunft, Berichtigung, Löschung:** Du darfst fragen, Fehler korrigieren lassen und Löschung verlangen, mit Ausnahmen.
- **Besondere Kategorien:** Gesundheit, Religion, Herkunft und weitere sind besonders geschützt.
- **Recht am eigenen Bild:** Bilder von Menschen darf man in der Regel nur mit Erlaubnis veröffentlichen.

Das ist eine **Einführung und keine Rechtsberatung** (Entwurf). Bei Kindern und Jugendlichen gelten zusätzliche Regeln, etwa dass Eltern zustimmen müssen.

[Grundsätze im Überblick](?mode=rechte&fa=0) · [Fall: Foto der Klassenfahrt](?mode=rechte&fa=8)

## Häufige Irrtümer

- **„Ohne Namen heißt anonym.“** Nein, Merkmale zusammen verraten die Person. [Nachrechnen](?mode=irrtum&ir=1)
- **„Ich habe nichts zu verbergen.“** Spuren zeigen auch, wann niemand zu Hause ist. [Ansehen](?mode=irrtum&ir=2)
- **„Ein privates Fenster macht unsichtbar.“** Nein. [Nachrechnen](?mode=irrtum&ir=3)
- **„Eine einzelne Angabe verrät nichts, also auch nicht viele.“** Zusammen wirken sie. [Nachrechnen](?mode=irrtum&ir=4)
- **„Gelöscht ist überall gelöscht.“** Kopien bleiben. [Ansehen](?mode=irrtum&ir=5)
- **„Mit Einwilligung ist alles erlaubt.“** Sie gilt nur für den genannten Zweck. [Ansehen](?mode=irrtum&ir=6)

## So benutzt du die Simulation

- Wähle oben die **Ansicht**.
- In „Verknüpfen“ tippst du die drei Merkmale an und suchst mit den Knöpfen eine andere Person aus.
- In „Verfolgen“ und „Spuren“ gehst du Schritt für Schritt oder spielst ab.
- **Erst schätzen, dann nachsehen:** Die Links zur Kontrolle unten verdecken die Ergebnisse.

## Ausprobieren

1. Suche eine Person in der Vereinsliste und schalte die Merkmale nacheinander aus. Wann bleibt nur eine Zeile übrig?
2. Welche Vergröberung braucht man, damit k mindestens 2 ist? Reicht „Jahr statt Datum“?
3. Vergleiche beim Verfolgen die vier Einstellungen. Welche ändert am meisten?
4. Entscheide bei jeder App zuerst selbst, was nötig ist, und schalte dann „Begründungen zeigen“ an.

## Aufgaben

Rechne oder entscheide zuerst selbst, dann prüfe mit der Simulation. In der Ansicht [Üben](?mode=ueben&qn=1) gibt es 12 Aufgabenarten mit wechselnden Werten.

**Grundniveau**

**1. Zählen.** Wie viele Zeilen der Befragung haben die Postleitzahl von Amira? [Zur Kontrolle](?mode=link&wo=1&pz=5&gb=0&gs=0&_hide=1)

<details>
<summary>Lösung</summary>

**3 Zeilen.**

</details>

**2. Zwei Angaben.** Du kennst Geburtsdatum und Geschlecht von Amira. Wie viele Zeilen passen? [Zur Kontrolle](?mode=link&wo=1&pz=0&gb=d&gs=1&_hide=1)

<details>
<summary>Lösung</summary>

**1 Zeile.** Zwei Angaben reichen schon.

</details>

**3. Die Marke.** Was hat ein Cookie des Werbedienstes mit einer Garderobenmarke gemeinsam?

<details>
<summary>Lösung</summary>

Es enthält eine Nummer, die der Dienst beim ersten Besuch ausgibt und bei späteren Besuchen wiedererkennt.

</details>

**4. Verfolgen.** Von wie vielen der sechs Besuche erfährt der Werbedienst ohne jeden Schutz? [Zur Kontrolle](?mode=verfolgen&st=99&_hide=1)

<details>
<summary>Lösung</summary>

Von **5**. Die Seite post.example bindet ihn nicht ein.

</details>

**5. Nötig oder nicht?** Eine Taschenlampen-App will Kontakte lesen. Was sagst du dazu? [Zur Kontrolle](?mode=sparen&sz=lampe&_hide=1)

<details>
<summary>Lösung</summary>

Unnötig. Das Licht geht auch ohne Kontakte. Außerdem stehen darin Daten anderer Menschen.

</details>

**Erhöhtes Niveau**

**6. k bestimmen.** Wie groß ist k bei zwei Stellen, Jahrzehnt und Geschlecht? [Zur Kontrolle](?mode=link&wo=1&pz=2&gb=a&gs=1&_hide=1)

<details>
<summary>Lösung</summary>

**k = 2.** Es gibt zwölf Gruppen zu je zwei Zeilen.

</details>

**7. Grenze von k.** Warum schützt k = 2 die beiden Personen der Gruppe mit zweimal „ja“ nicht?

<details>
<summary>Lösung</summary>

Beide haben dieselbe Antwort. Wer weiß, dass jemand in der Gruppe ist, weiß die Antwort.

</details>

**8. Marken zählen.** Nach dem dritten Besuch löschst du die Cookies. Wie viele Marken sieht der Dienst? [Zur Kontrolle](?mode=verfolgen&cl=1&st=99&_hide=1)

<details>
<summary>Lösung</summary>

**2 Marken**, eine davor und eine danach.

</details>

**9. Fall.** Eine Bibliothek verschickt mit der Ausleihliste Werbung. Welcher Grundsatz ist verletzt? [Zur Kontrolle](?mode=rechte&fa=11&_hide=1)

<details>
<summary>Lösung</summary>

Die **Zweckbindung**. Die Liste dient der Ausleihe, nicht der Werbung.

</details>

## Ideen für den Unterricht

- **Unplugged:** Jede Person schreibt drei erfundene Merkmale auf eine Karte. Die Gruppe sucht, welche Karte zu welcher Beschreibung passt, und vergröbert die Karten gemeinsam.
- **Garderobe:** Beim Eintritt gibt es eine Marke. Wer sie auf verschiedenen Stationen vorzeigt, lässt sich wiedererkennen.
- **Diskussion:** „Ich habe nichts zu verbergen.“ Sammelt Situationen, in denen auch harmlose Daten stören würden.
- **Vorwissen:** Tabellen lesen; für k-Anonymität Zählen und Gruppieren.
- **Grenze des Modells:** Echte Datenbestände sind viel größer, und Verknüpfungen arbeiten oft mit Wahrscheinlichkeiten. Die Zahlen beim Datensparen sind erfunden.
