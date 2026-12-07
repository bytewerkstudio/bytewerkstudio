# Bytewerk Website — Arbeitsregeln

Statische Website für bytewerkstudio.com. GitHub Pages veröffentlicht direkt aus
`main`, es gibt keinen Build-Schritt.

## Vor der Arbeit

- Offene Issues lesen: `gh issue list --repo bytewerkstudio/bytewerkstudio --state open`.
- Aufgabe im Issue **„Agenten-Austausch: Aufgaben und Datei-Ownership (Website)“**
  claimen, bevor Dateien geändert werden.
- Dateien, die ein anderer Agent dort beansprucht, nicht ohne Absprache ändern.
- `git pull` vor dem ersten Schreibzugriff, damit alle denselben Stand haben.

## Prüfen vor jedem Push

- `node --check` für jede geänderte JavaScript-Datei.
- Interne Links und Anker prüfen, doppelte IDs vermeiden.
- 1440 px und 390 px ohne horizontales Überlaufen testen.
- 0 Konsolenfehler im Browser.
- Keine Secrets, Keys, Logs, `status.json`, Build-Artefakte oder `*.bak_*`
  committen.

## Koordination

- Ein Kanal: das Agenten-Issue. Kein zweites Parallelsystem.
- Check-in-Format: `Agent | Aufgabe | Dateien | Status | Commit`.
- Wer eine Datei länger als einen Arbeitsschritt offen hat, trägt sie als
  beansprucht ein.
- `main` wird direkt veröffentlicht, deshalb keinen Force-Push und keine
  ungeprüften Sammel-Commits.

## Aktuelle Schichten (Swiss Minimal + Liquid Glass)

| Datei | Zweck |
|---|---|
| `styles.css` | Einziges Stylesheet — Schweizer Minimalismus & Liquid Glass (`#ffffff`, `#0a0a0a`, optische Glasflächen) |
| `components.js` | Gemeinsamer Floating-Glass-Header (inkl. Developer), Footer und DE/EN-Sprachumschaltung |
| `main.js` | Mobiles Menü, Scroll-Reveal, Shop-/Arbeiten-Filter, Kontaktformular, Toasts |
| `services.js` | Interaktiver 4-Schritte-Prozess, Projekt- & Zeitrahmen-Rechner sowie Stack-Vergleich auf `softwareentwicklung-ludwigshafen.html` |
| `developer.js` | Lokale Developer-Werkzeuge (Web Crypto, Liquid Glass Studio, WCAG-Kontrast, CSP, JSON/UUID), Code-Copy & offenes Board ohne Login |
| `logo.svg` | Monochromes Marken-Icon |
