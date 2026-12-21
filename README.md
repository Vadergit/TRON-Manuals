# SpaceMouse Manager für Windows

SpaceMouse Manager soll die 3Dconnexion SpaceMouse Wireless per USB direkt mit Autodesk Inventor verbinden. Ziel ist die Navigation in Bauteilen und Baugruppen ohne den offiziellen 3Dconnexion-Treiber.

**Projektstand** – Das Repository ist eingerichtet. Es gibt noch keine installierbare Version.

## Geplante Funktionen

- Die Windows-App erkennt die SpaceMouse über USB-HID und zeigt alle sechs Achsen und beide Seitentasten live an.
- Ein 3D-Testwürfel macht die Wirkung von Kalibrierung, Totzone, Empfindlichkeit und Achseninvertierung auch ohne Inventor sichtbar.
- Ein Inventor-Add-in ermöglicht gleichzeitiges Drehen, Verschieben und Zoomen. Die Seitentasten lassen sich etwa mit „Alles anzeigen“ und „Isometrische Ansicht“ belegen.

## Entwicklung und Tests

Die erste Version ist für die kabelgebundene SpaceMouse Wireless (3DX-600044) vorgesehen. Windows x64 und Windows 11 ARM64 sind die Zielplattformen. Die Funkverbindung ist eine spätere Erweiterung.

Für die USB-Implementierung müssen Gerätekennung und HID-Reports am angeschlossenen Gerät geprüft werden. Simulationsläufe, Hardwaretests und Tests in Inventor werden getrennt dokumentiert.

Dieses Projekt ist unabhängig von 3Dconnexion und Autodesk.
