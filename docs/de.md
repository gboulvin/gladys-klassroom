# Klassroom

Digitales Mitteilungsheft der Grundschule: zeigt in Gladys die ungelesenen Nachrichten und ausstehenden Unterschriften jedes Kindes.

## Installation

Öffne in Gladys **Integrationen**, dann den Store für externe Integrationen, suche **Klassroom** und klicke auf **Installieren**. Warte, bis der Container gestartet ist.

## Konfiguration

Gib E-Mail und Passwort deines Elternkontos ein (wie in der Klassroom-App) und speichere. Die Schaltfläche **Verbindung testen** prüft sie. Das Aktualisierungsintervall beträgt standardmäßig 10 Minuten. Die Zugangsdaten bleiben in Gladys und gehen nur an Klassroom.

## Verwendung

Klicke auf **Scannen**, um pro Kind ein Gerät mit zwei Zählern anzulegen: _Ungelesene Nachrichten_ und _Ausstehende Unterschriften_.

## Szenen und Dashboards

**Auslöser**: _Neue Nachricht_ und _Unterschrift erforderlich_ (Variablen: Kind, Anzahl, Titel). **Aktion**: _Klassroom aktualisieren_ (Ausgaben: children, unread_messages, pending_signatures). **Widget**: _Klassroom-Übersicht_ zeigt die Zähler pro Kind mit einer Schaltfläche Aktualisieren.

## Einschränkungen

Klassroom hat keine dokumentierte öffentliche API: die Anfragen sind eine Annahme und müssen ggf. angepasst werden. Nur Cloud, weltweit verfügbar.

## Hilfe

Fragen oder Probleme? Frag im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffne ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-klassroom/issues).
