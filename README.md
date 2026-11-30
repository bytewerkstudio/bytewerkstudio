# Bytewerk Studio — Website

Statische Website für [bytewerkstudio.com](https://bytewerkstudio.com/), direkt über GitHub Pages aus `main` veröffentlicht. Kein Build-Schritt, keine Frameworks, kein Tracking.

## Aufbau

- **Design-System:** Eine einzelne Stylesheet-Datei (`styles.css`) im reduzierten Schweizer Minimalismus (`#ffffff` / `#0a0a0a`, klare Typografie, 1px-Raster).
- **Komponenten:** `components.js` liefert Header, Footer und die DE/EN-Umschaltung für alle Seiten.
- **Interaktion:** `main.js` steuert das mobile Menü, Shop-Suche & Filter, Arbeiten-Filter, Kontaktformular (`mailto:`) und Toasts.
- **Seiten:** `index.html`, `arbeiten.html`, `shop.html`, `studio.html`, `kontakt.html`, `softwareentwicklung-ludwigshafen.html`, zehn Produktseiten, `impressum.html`, `datenschutz.html`, `agb.html`, `404.html` sowie das Browserspiel unter `neon-horde/`.
