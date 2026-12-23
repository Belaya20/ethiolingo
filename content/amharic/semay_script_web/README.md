# SEMAY Script - web version (Ge'ez letters and numerals)
Open `index.html` (double-click). Works offline; no server or internet needed.

```
index.html            page shell
css/style.css         all styling (light/dark, mobile safe areas)
js/app.js             screens, routing, audio, "Play all" checker
data/content.js       GENERATED content used by the page
data/source/*.json    editable source: letters, numerals, original app texts
assets/audio/ethiopic letters (named by Unicode hex, e.g. 1200.mp3) and numerals (by value)
assets/img/           home background and the two round buttons
tools/build_content.py  rebuilds data/content.js and verifies every file exists
```
Edit flow: change `data/source/*.json` (or replace an audio file with the same name), then run `python3 tools/build_content.py`.

Status values in `ethiopic_letters.json`: `ok`, `needs_recording` (audio null: shows an orange dot), `needs_listening_check` (blue dot).
Numerals with a `review` note show "To verify" until a Ge'ez expert confirms them.
Open items: record the 9 missing letters; verify ቊ/ቍ by listening; verify numeral names; normalize audio formats.
