---
description: "Attribute, Datensätze und Datentypen erkennen, mit UND und ODER suchen, sortieren, einen Primärschlüssel wählen und doppelte Daten vermeiden."
---

## Wie findet man etwas in vielen Daten?

In einer Bücherei stehen tausende Bücher. Du suchst alle, die nach 2010 erschienen sind und gerade da sind. Ein Stapel loser Zettel hilft dir nicht. Du brauchst Ordnung.

Eine **Datenbank** speichert Daten geordnet, meist in **Tabellen**. Jede Zeile ist ein **Datensatz**, also alles zu einem Eintrag. Ein Datensatz gleicht einer Karteikarte.

Jede Spalte ist ein **Attribut**, also eine Eigenschaft wie „Titel“ oder „Jahr“. In einem einzelnen Feld steht ein **Attributwert**, zum Beispiel 2019.

Jedes Attribut hat einen **Datentyp**. Er legt fest, was in die Spalte passt: **Zahl**, **Text** oder **Ja/Nein**.

[Karte und Tabelle](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4) · [Suchen](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=aus&fh=0&fr=1) · [Sortieren](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=0&sz=8) · [Schlüssel](?mode=schluessel&yk=23&yn=0) · [Doppelte Daten](?mode=redundanz&rb=ausleihe&rt=eine) · [Üben](?mode=ueben&qn=1)

## Die sechs Ansichten

- **Karte und Tabelle:** Tippe ein Feld an. Wähle bei „Markieren“ Feld, Zeile, Spalte oder alles. Bei „Tabelle“ gibt es Bücher, Tiere und Räder.
- **Suchen:** Tippe einen Spaltenkopf an. Stelle „Vergleich“ und „Suchwert“ ein. Unter „Zweite Bedingung“ wählst du UND oder ODER. „Nur Treffer zeigen (filtern)“ blendet den Rest aus.
- **Sortieren:** Tippe einen Spaltenkopf an. Zweimal antippen dreht die Richtung um. „Bei Gleichstand Spalte“ entscheidet bei gleichen Werten. „Zahlen als Text speichern“ ändert den Datentyp.
- **Schlüssel:** Tippe Spaltenköpfe an. Sind die Datensätze damit unterscheidbar? „Person aufnehmen“ fügt neue Personen hinzu.
- **Doppelte Daten:** Eine Angabe ändert sich. Tippe die Zeilen an, die du ändern musst. Vergleiche „einer Tabelle“ und „zwei Tabellen“.
- **Üben:** Zwölf Arten von Aufgaben auf zwei Niveaus. Antippen oder bei „Deine Antwort“ eine Zahl eintragen, dann „Prüfen“.

## Karte und Tabelle

Die Tabelle „Bücher“ hat fünf Attribute und acht Datensätze.

| Begriff | Wo du ihn siehst | Beispiel |
|---|---|---|
| Tabelle | alle Zeilen und Spalten | Bücher |
| Datensatz | eine Zeile | alles zum Buch „Nachtzug“ |
| Attribut | eine Spalte | Jahr |
| Attributwert | ein Feld | 2019 |
| Datentyp | gilt für eine ganze Spalte | Zahl |

Verwechsle nicht **Attribut** und **Attributwert**. „Farbe“ ist ein Attribut. „rot“ ist ein Wert dieses Attributs.

[Ein Feld](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4) · [Eine Zeile](?mode=karte&kt=tiere&kw=datensatz&kr=5&kc=2) · [Eine Spalte](?mode=karte&kt=raeder&kw=attribut&kr=1&kc=2) · [Die ganze Tabelle](?mode=karte&kt=buecher&kw=tabelle&kr=1&kc=1)

## Suchen und Filtern

Beim Suchen stellst du eine **Bedingung** auf, zum Beispiel „Jahr > 2010“. Jeder Datensatz wird **für sich** geprüft. Passt er, ist er ein **Treffer**.

Es gibt fünf Vergleiche: gleich (=), ungleich (≠), kleiner (<), größer (>) und „enthält“. Groß- und Kleinschreibung spielt keine Rolle. Bei Texten heißt „kleiner“: im Alphabet weiter vorn.

Zwei Bedingungen verbindest du mit **UND** oder mit **ODER**.

| Verknüpfung | Wann passt ein Datensatz? | Treffer bei „Jahr > 2010“ und „da = ja“ |
|---|---|---|
| nur „Jahr > 2010“ | die eine Bedingung gilt | 5 |
| UND | beide Bedingungen gelten | 4 |
| ODER | mindestens eine gilt, auch beide | 6 |

Das ODER ist kein „entweder oder“. Ein Buch, für das beides gilt, ist auch ein Treffer.

**Filtern** heißt: Nur die Treffer werden gezeigt. Die anderen sind ausgeblendet, nicht gelöscht.

[Neuer als 2010](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=aus&fh=0&fr=1) · [Mit UND](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=und&fb=5&fp=eq&fx=ja&fh=0&fr=5) · [Mit ODER](?mode=suche&fd=buecher&fa=3&fo=gt&fw=2010&fv=oder&fb=5&fp=eq&fx=ja&fh=0&fr=4) · [Räder mit Licht, gefiltert](?mode=suche&fd=raeder&fa=5&fo=eq&fw=ja&fv=aus&fh=1&fr=1)

## Sortieren

Sortieren ändert nur die **Reihenfolge**. Jeder Datensatz wandert als Ganzes. Links außen steht seine alte Zeilennummer.

Es geht **aufsteigend** (klein nach groß) oder **absteigend**. Haben zwei Datensätze denselben Wert, bleibt ihre alte Reihenfolge. Ein **zweites Attribut** kann stattdessen entscheiden.

Der Datentyp ist wichtig. Sortiere die Bücher aufsteigend nach Seiten:

| Gespeichert als | Reihenfolge |
|---|---|
| Zahl | 64, 96, 152, 188, 212, 212, 340, 1020 |
| Text | 1020, 152, 188, 212, 212, 340, 64, 96 |

Texte werden **Zeichen für Zeichen** verglichen. „1020“ beginnt mit 1, „64“ beginnt mit 6. Darum kommt 1020 zuerst. Zahlen, mit denen du vergleichst oder rechnest, speicherst du deshalb als Zahl.

Eine Telefonnummer ist dagegen ein Text. Als Zahl ginge die 0 am Anfang verloren.

[Nach Seiten](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=0&sz=8) · [Zahlen als Text](?mode=sortieren&sd=buecher&sa=4&sr=auf&sb=0&st=1&sz=8) · [Gleichstand: zweites Attribut](?mode=sortieren&sd=tiere&sa=3&sr=auf&sb=2&st=0&sz=7)

## Schlüssel

Wie findest du genau **einen** Datensatz? Dafür gibt es den **Primärschlüssel**. Das ist ein Attribut oder eine Kombination von Attributen. Sein Wert kommt nie doppelt vor und darf nicht fehlen.

Er muss auch für **spätere** Datensätze eindeutig sein. „Bei den jetzigen Daten eindeutig“ reicht nicht.

| Auswahl | 6 Personen | 8 Personen |
|---|---|---|
| Vorname + Name | nicht eindeutig | nicht eindeutig |
| Vorname + Name + Klasse | eindeutig | nicht eindeutig |
| Name + geboren | eindeutig | nicht eindeutig |
| Nr | eindeutig | eindeutig |

Darum vergibt man oft eine eigene Nummer, etwa eine Ausweisnummer. In den meisten Ansichten ist die Überschrift „Nr“ unterstrichen. So zeigt man oft den Primärschlüssel.

[Name als Schlüssel?](?mode=schluessel&yk=23&yn=0) · [Zufällig eindeutig](?mode=schluessel&yk=234&yn=0) · [Nummer als Schlüssel](?mode=schluessel&yk=1&yn=2)

## Doppelte Daten

Mia Koch hat drei Bücher ausgeliehen. Steht alles in **einer** Tabelle, steht ihre Adresse dreimal da. Dieselbe Angabe mehrfach zu speichern heißt **Redundanz**.

Zieht Mia um, musst du alle drei Stellen ändern. Vergisst du eine, gibt es einen **Widerspruch**: Niemand weiß, welche Adresse stimmt.

Besser sind **zwei** Tabellen. In „Personen“ steht jede Adresse nur einmal. In „Ausleihe“ steht nur die Nummer der Person. Diese Nummer heißt **Fremdschlüssel**. Sie verweist auf den Primärschlüssel der anderen Tabelle.

| Aufbau | Adresse von Mia Koch steht | Änderungen beim Umzug |
|---|---|---|
| eine Tabelle | 3-mal | 3 |
| zwei Tabellen | 1-mal | 1 |

[Widerspruch nach dem Umzug](?mode=redundanz&rb=ausleihe&rt=eine&rc=1) · [Zwei Tabellen](?mode=redundanz&rb=ausleihe&rt=zwei&rr=3) · [Neuer Raum für die AG](?mode=redundanz&rb=ag&rt=eine)

## Daten von Menschen

Namen, Adressen und Geburtstage sind **personenbezogene Daten**. Speichere sie nur, wenn du sie wirklich brauchst. Das heißt **Datensparsamkeit**. Frage bei jeder Spalte: Wofür ist sie da? Wer darf sie lesen? Wann wird sie gelöscht? Alle Personen in dieser Simulation sind erfunden. Mehr dazu in [Datenspuren und Datenschutz](../../informatik-und-gesellschaft/datenspuren/).

## Grenzen und Vertiefung

**Kleine Tabellen.** Hier sind es acht Datensätze. Echte Datenbanken haben oft Millionen. Sie prüfen dann nicht jeden Datensatz, sondern nutzen ein **Verzeichnis**, den Index. Es gibt hier nur drei Datentypen. Echte Datenbanken kennen mehr, zum Beispiel Datum. Leere Felder kommen nicht vor. Wie genau Texte verglichen werden, ist je nach Programm verschieden (Entwurf).

**Weiterlesen:** Abfragen schreibst du in [Datenbanken abfragen mit SQL](../datenbanken-abfragen-mit-sql/). Tabellen planst du mit dem [ER-Modell](../er-modell/). Doppelte Daten beseitigst du systematisch mit [Normalformen](../normalisierung/). Rechnen mit Tabellen zeigt die [Tabellenkalkulation](../tabellenkalkulation-formeln-zellbezuege/). Wie UND und ODER genau arbeiten, steht bei der [Aussagenlogik](../../technische-informatik/aussagenlogik-wahrheitstafeln/). Außerdem: [Sortierverfahren](../../datenstrukturen-algorithmen/sortieren/) und [Linear Search und Binary Search](../../datenstrukturen-algorithmen/lineare-binaere-suche/).

### Für Ältere: In Python nachbauen

Jeder Datensatz ist ein **Wörterbuch**, die Tabelle ist eine Liste davon. Das Programm filtert mit `and` und `or`. Danach sortiert es die Seiten einmal als Zahl und einmal als Text.

```python
buecher = [
    {"titel": "Nachtzug", "jahr": 2019, "seiten": 212, "da": True},
    {"titel": "Eisvogel", "jahr": 2008, "seiten": 96, "da": False},
    {"titel": "Das rote Boot", "jahr": 2021, "seiten": 340, "da": True},
    {"titel": "Sturmtage", "jahr": 2008, "seiten": 188, "da": True},
    {"titel": "Kuchen für alle", "jahr": 2015, "seiten": 64, "da": False},
    {"titel": "Mondlicht", "jahr": 2021, "seiten": 212, "da": True},
    {"titel": "Rätselhaus", "jahr": 1999, "seiten": 152, "da": False},
    {"titel": "Inselwinter", "jahr": 2015, "seiten": 1020, "da": True},
]

# Filtern: Jeder Datensatz wird für sich geprüft
beide = [b["titel"] for b in buecher if b["jahr"] > 2010 and b["da"]]
eine = [b["titel"] for b in buecher if b["jahr"] > 2010 or b["da"]]
print("UND: ", len(beide), beide)
print("ODER:", len(eine), eine)

# Sortieren: einmal als Zahl, einmal als Text
als_zahl = sorted(buecher, key=lambda b: b["seiten"])
als_text = sorted(buecher, key=lambda b: str(b["seiten"]))
print("Zahl:", [b["seiten"] for b in als_zahl])
print("Text:", [b["seiten"] for b in als_text])
```

```text
UND:  4 ['Nachtzug', 'Das rote Boot', 'Mondlicht', 'Inselwinter']
ODER: 6 ['Nachtzug', 'Das rote Boot', 'Sturmtage', 'Kuchen für alle', 'Mondlicht', 'Inselwinter']
Zahl: [64, 96, 152, 188, 212, 212, 340, 1020]
Text: [1020, 152, 188, 212, 212, 340, 64, 96]
```

## Typische Fehler

| Fehler | Richtig ist |
|---|---|
| „Attribut und Attributwert sind dasselbe.“ | Das Attribut ist die Spalte, der Wert steht in einem Feld. |
| „ODER heißt entweder das eine oder das andere.“ | Gilt beides, ist es auch ein Treffer. |
| „Filtern löscht Datensätze.“ | Filtern blendet sie nur aus. |
| „Beim Sortieren wird nur eine Spalte umgestellt.“ | Der ganze Datensatz wandert. |
| „1020 kommt immer nach 96.“ | Als Text steht 1020 vor 96. |
| „Der Name ist ein guter Schlüssel.“ | Namen kommen mehrfach vor. |
| „Jetzt eindeutig, also guter Schlüssel.“ | Er muss auch später eindeutig bleiben. |
| „Doppelt gespeichert ist sicherer.“ | Vergisst du eine Stelle, widersprechen sich die Daten. |

## Aufgaben

Überlege zuerst. Dann öffne den Link. Sind die Ergebnisse verdeckt, tippe bei „Ergebnisse“ auf „Aufdecken“.

**Grundniveau**

**1. Erst vorhersagen.** Wie heißt das Markierte in der Fachsprache? Welchen Datentyp hat es? [Zur Aufgabe](?mode=karte&kt=tiere&kw=attribut&kr=1&kc=3&_hide=1)

<details><summary>Lösung</summary>

Markiert ist die Spalte „Art“, also ein **Attribut**. Der Datentyp ist **Text**.

</details>

**2. Ein Feld.** Nenne das Fachwort für das markierte Feld. Zu welchem Attribut gehört es? [Zur Aufgabe](?mode=karte&kt=buecher&kw=wert&kr=3&kc=4&_hide=1)

<details><summary>Lösung</summary>

340 ist ein **Attributwert** des Attributs **Seiten**. Er gehört zum Datensatz „Das rote Boot“.

</details>

**3. Erst vorhersagen.** Gesucht sind alle Bücher mit mehr als 200 Seiten. Wie viele sind es, und welche? [Zur Aufgabe](?mode=suche&fd=buecher&fa=4&fo=gt&fw=200&fv=aus&fh=0&fr=1&_hide=1)

<details><summary>Lösung</summary>

**4 Treffer:** Nachtzug, Das rote Boot, Mondlicht und Inselwinter.

</details>

**4. Leicht und schwer.** Die Tiere werden aufsteigend nach kg sortiert. Welches Tier steht oben, welches unten? [Zur Aufgabe](?mode=sortieren&sd=tiere&sa=5&sr=auf&sb=0&st=0&sz=1&_hide=1)

<details><summary>Lösung</summary>

Oben steht **Krümel** (0,1 kg), unten **Rex** (31 kg).

</details>

**5. Gleiche Namen.** Kennzeichnet „Vorname + Name“ jede Person eindeutig? [Zur Aufgabe](?mode=schluessel&yk=23&yn=0&_hide=1)

<details><summary>Lösung</summary>

**Nein.** Nr 101 und Nr 106 heißen beide Mia Koch.

</details>

**6. Neuer Raum.** Die AG Robotik zieht um. Alles steht in einer Tabelle. An wie vielen Stellen musst du den Raum ändern? [Zur Aufgabe](?mode=redundanz&rb=ag&rt=eine&_hide=1)

<details><summary>Lösung</summary>

An **3 Stellen**, in den Zeilen 1, 3 und 5.

</details>

**Erhöhtes Niveau**

**7. Erst vorhersagen.** Gesucht sind Räder mit Farbe „rot“ ODER mehr als 20 Gängen. Wie viele passen? [Zur Aufgabe](?mode=suche&fd=raeder&fa=2&fo=eq&fw=rot&fv=oder&fb=4&fp=gt&fx=20&fh=0&fr=1&_hide=1)

<details><summary>Lösung</summary>

**5 Räder:** Nr 1, 2, 4, 6 und 8. Rad 4 erfüllt beide Bedingungen und zählt nur einmal.

</details>

**8. Zahl als Text.** Das Gewicht ist als Text gespeichert. Sortiert wird aufsteigend. Welches Tier steht unten? [Zur Aufgabe](?mode=sortieren&sd=tiere&sa=5&sr=auf&sb=0&st=1&sz=4&_hide=1)

<details><summary>Lösung</summary>

Unten steht **Paula** (9 kg), denn die 9 ist als erstes Zeichen am größten. Rex mit 31 kg steht weiter oben, weil 3 vor 4, 5, 6 und 9 kommt.

</details>

**9. Zwei Attribute.** Die Räder werden nach Zoll sortiert, bei Gleichstand nach Gängen, beides aufsteigend. In welcher Reihenfolge stehen die Nummern? [Zur Aufgabe](?mode=sortieren&sd=raeder&sa=3&sr=auf&sb=4&st=0&sz=1&_hide=1)

<details><summary>Lösung</summary>

**8, 3, 1, 5, 2, 4, 7, 6.** Die Räder 1 und 5 (ebenso 2 und 4) sind in beiden Werten gleich. Sie behalten ihre alte Reihenfolge.

</details>

**10. Erst vorhersagen.** Ist „Vorname + Name + Klasse“ eindeutig? Ist das ein guter Primärschlüssel? Prüfe danach mit „Person aufnehmen“. [Zur Aufgabe](?mode=schluessel&yk=234&yn=0&_hide=1)

<details><summary>Lösung</summary>

Bei sechs Personen ist die Auswahl eindeutig. **Gut ist sie trotzdem nicht:** Die erste neue Person heißt wieder Mia Koch und geht in die 7a. Dann gibt es zwei gleiche.

</details>

**11. Zwei Tabellen.** Welche Adresse gehört zu Ausleihe 4? Und wie viele Stellen musst du ändern, wenn Mia Koch umzieht? [Zur Aufgabe](?mode=redundanz&rb=ausleihe&rt=zwei&rr=4&_hide=1)

<details><summary>Lösung</summary>

In Zeile 4 steht die Personennummer 3. Person 3 ist Lea Yilmaz, Adresse **Parkweg 5**. Für Mias Umzug änderst du **1 Stelle**.

</details>

**12. Zweimal prüfen.** Gesucht sind Tiere, deren Art nicht „Hund“ ist UND die jünger als 3 sind. Welche sind es? [Zur Aufgabe](?mode=suche&fd=tiere&fa=3&fo=ne&fw=Hund&fv=und&fb=4&fp=lt&fx=3&fh=0&fr=1&_hide=1)

<details><summary>Lösung</summary>

**Momo, Flocke und Krümel.** Paula ist zwar jünger als 3, aber ein Hund.

</details>

Weitere Aufgaben: [Grundniveau starten](?mode=ueben&qn=1) · [Erhöhtes Niveau starten](?mode=ueben&qn=7)

## Wozu braucht man das?

Datenbanken stecken in Büchereien, Shops, Vereinen und in der Schulverwaltung. Verstehst du sie, findest du Daten schnell. Du erkennst auch, warum Angaben sich widersprechen können. Und du kannst nachfragen, welche Daten über dich gespeichert werden.

## Unplugged

**Lebende Datenbank:** Jede Person schreibt eine Karteikarte über ein erfundenes Haustier mit Nummer, Name, Art und Alter. Legt die Karten aus. Ruft Bedingungen auf, etwa „Katze UND älter als 5“. Danach sortiert ihr die Karten nach Alter.

**Schlüsselsuche:** Sammelt erfundene Personen mit Vorname und Klasse. Sucht Kombinationen, die eindeutig sind. Dann bringt jemand eine neue Karte, die alles kaputt macht.

## Für Lehrkräfte

**Einsatz (Entwurf):** Gedacht für die Klassen 7 bis 10. Vorwissen: Tabellen lesen. Die Simulation bereitet Abfragen mit SQL, das ER-Modell und die Normalformen vor.

**Lernziele:** Tabelle, Attribut, Datensatz, Attributwert und Datentyp benennen. Datensätze mit Bedingungen suchen, auch mit UND und ODER. Sortieren und die Rolle des Datentyps erklären. Einen Primärschlüssel wählen und begründen. Widersprüche durch doppelte Daten zeigen und zwei Tabellen mit Fremdschlüssel lesen.

**Stundenverlauf (Entwurf, 90 Minuten):** (1) Einstieg (15 min): lebende Datenbank, dann Aufgaben 1 und 2. (2) Suchen (20 min): Aufgaben 3, 7 und 12. (3) Sortieren (15 min): Aufgaben 4, 8 und 9. (4) Schlüssel (15 min): Aufgaben 5 und 10. (5) Doppelte Daten (15 min): Aufgaben 6 und 11. (6) Abschluss (10 min): Üben.

**Differenzierung:** Wer wenig Vorwissen hat, bleibt bei Aufgaben 1 bis 6. Schnelle Gruppen erweitern das Python-Programm um eine zweite Tabelle. **Typische Schwierigkeiten:** Attribut und Attributwert werden verwechselt. ODER wird als „entweder oder“ gelesen.

**Hinweis zum Modell (Entwurf):** Alle Namen, Titel und Adressen sind erfunden. Datentypen, Vergleiche und Sortierregeln sind vereinfacht. Echte Datenbanksysteme verhalten sich im Detail unterschiedlich.
