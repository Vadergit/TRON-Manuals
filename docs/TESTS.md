# Prüfbericht zur Vorabversion 0.1.0

## Physische SpaceMouse Wireless

Windows 11 ARM64 in Parallels. Die mit Micro-USB angeschlossene Maus wurde direkt an Windows weitergereicht. Nach dem Neustart des virtuellen USB-Controllers erkannte Windows sowohl USB als auch HID mit VID 256F und PID C62E. Der gelesene USB-HID-Deskriptor nennt die Desktop-Usage 08, sechs vorzeichenbehaftete 16-Bit-Werte im Bereich −350 bis +350 und zwei Tastenzustände.

| Prüfung | Ergebnis |
|---|---|
| Report 01 | 1.646 Bewegungsberichte mit je sechs Little-Endian-Werten |
| Gleichzeitige Bewegung | Alle sechs Rohwerte in 563 Berichten gleichzeitig ungleich null |
| Beobachtete Werte X, Y, Z | −258 bis 224, −318 bis 335, −27 bis 328 |
| Beobachtete Werte RX, RY, RZ | −350 bis 285, −314 bis 350, −350 bis 346 |
| Report 03 | Tastenmasken 0, 1, 2 und 3 empfangen |
| Ruhe | Nach dem Loslassen dreimal hintereinander sechs Nullwerte |
| Zeit zwischen Meldungen | Median 16 ms laut Windows TickCount, keine Messung der Ende-zu-Ende-Latenz |
| Wiederverbindung | Nach Windows-PnP-Neustart der angeschlossenen Maus meldete der Leser Verbindungsverlust und verband sich selbständig erneut |
| Laufzeit | Manager laut IsWow64Process2 nativ auf ARM64. Einzelmessung rund 90 MiB Arbeitssatz nach Start |

Die Messung erfolgte mit dem HID-Leser aus src/Hid.cs und src/Probe.cs. Der Mitschnitt bleibt lokal. Der App-Start mit angeschlossener Maus wurde zusätzlich geprüft. Der PnP-Neustart ist kein physischer Kabelabzug während einer Bewegung.

## Automatisierte Tests

- 17 Prüfungen mit synthetischen Eingaben und simuliertem Inventor-Modell. Enthalten sind Vorzeichen, Invertierung, Totzone, Kalibrierung, Bewegungsausfall nach 120 ms, Tastenkombination, Rotationsstabilität, perspektivische und orthografische Kamera, Dokumenttypen und Datenaustausch.
- Zusätzliche lokale Wiedergabe des Hardwaremitschnitts durch dieselbe Bewegungsverarbeitung. Alle sechs Achsen wurden aktiv und alle Tastenzustände erkannt. Keine ungültigen Berichte.
- Separater Test der registrierungsfreien COM-Aktivierung und des Interfaces ApplicationAddInServer. Dieser Test startet kein Inventor.
- Installation, Start und Deinstallation beider Pakete in der ARM-VM und auf einem Windows-x64-Runner. Die x64-Installationsroutine läuft in der ARM-VM emuliert.

## Noch zu prüfen

Auf einem Rechner mit Inventor das automatische Laden, die Verbindung im Vordergrund, das Drehen um den Kamerazielpunkt, die beiden Tasten sowie den Perspektivwechsel mit einer IPT- und einer IAM-Datei testen. Die Kamerasteuerung wurde bisher nur an einem Testmodell geprüft. Offen sind die Bedienung grosser Baugruppen, die Reaktionszeit bis zum sichtbaren Bild, ein längerer Stabilitätstest und die Verwendung am physischen Intel-Zielrechner. Für Funk wurde kein kompatibler Empfänger getestet.
