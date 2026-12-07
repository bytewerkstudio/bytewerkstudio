# Bytewerk Studio — Website

Statische Website für [bytewerkstudio.com](https://bytewerkstudio.com/), direkt über GitHub Pages aus `main` veröffentlicht. Kein Build-Schritt, keine Frameworks, kein Tracking.

## Aufbau

- **Design-System:** Eine einzelne Stylesheet-Datei (`styles.css`) im reduzierten Schweizer Minimalismus mit Liquid-Glass-Oberflächen (`#ffffff` / `#0a0a0a`, klare Typografie, transluzente Glaskapseln).
- **Komponenten:** `components.js` liefert den schwebenden Liquid-Glass-Header (inkl. Developer), Footer und die DE/EN-Umschaltung für alle Seiten.
- **Interaktion:** `main.js` steuert das mobile Menü, Shop-Suche & Filter, Arbeiten-Filter, Kontaktformular (`mailto:`) und Toasts; `services.js` steuert den interaktiven Projektablauf, Zeitrahmen-Rechner und Stack-Vergleich unter Leistungen; `developer.js` betreibt den anmeldefreien Developer-Bereich mit lokalen Browser-Werkzeugen.
- **Seiten:** `index.html`, `arbeiten.html`, `shop.html`, `developer.html`, `studio.html`, `kontakt.html`, `softwareentwicklung-ludwigshafen.html`, neun Produktseiten, `impressum.html`, `datenschutz.html`, `agb.html`, `404.html` sowie das Browserspiel unter `neon-horde/`.
