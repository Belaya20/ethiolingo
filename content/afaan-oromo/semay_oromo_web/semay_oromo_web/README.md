# SEMAY Oromo: Afaan Oromoo alphabet (web version)
Open `index.html` (double-click). Works offline; no server or internet needed.

```
index.html               page shell
css/style.css            styling (light and dark, mobile safe areas)
js/app.js                landing, alphabet, flashcards, "Play all", routing
data/content.js          GENERATED from the JSON below. Do not edit by hand.
data/source/oromo_letters.json   editable data: 31 letters, words, voices, review flags
data/source/original_audio/      your original recordings + the Qubee / QubeeEnglish text files, untouched
assets/audio/oromo/letters|words processed recordings (one per letter, one per word; named by letter id)
assets/img/              oromo-flag-button.png (round start button), oromo-flag.png (flag without Q and label)
tools/prepare_audio.py   original recordings -> processed audio + oromo_letters.json (needs ffmpeg)
tools/build_content.py   JSON -> data/content.js, and checks every file exists
```
## Edit flow
- Replace a recording: put the new MP3 in `data/source/original_audio/` under the same name, run `python3 tools/prepare_audio.py`, then `python3 tools/build_content.py`.
- Add a word meaning or fix a word: edit `data/source/oromo_letters.json` (`word`, `word_meaning_en`, `reviewed`), then run `python3 tools/build_content.py`.

## How the audio was processed
Mono, 44.1 kHz; leading and trailing silence trimmed; loudness matched (mean -18 dB, peaks below -1.5 dB); short fades; MP3 64 kbps.
Before: loudness varied by 9.1 dB, 20 of 62 files reached the clipping ceiling, median 0.25 s of silence before the sound. After: spread 0.1 dB, highest peak -3.2 dB, no leading silence.
Any distortion already present in the originals (clipping at 0 dB) cannot be undone: re-record those if they sound harsh.

## Open items (need a native speaker)
- Listen to all 62 recordings: the page assumes each file says what its file name says. `reviewed` is false for every letter.
- Voices are mixed: 17 letters male (dhiira) and 14 female (durba); for 11 letters the letter voice differs from the word voice. Decide whether to keep it or re-record with one voice.
- Word meanings (`word_meaning_en`) are empty; fill them after confirmation.
- `english_alphabet_word` holds the QubeeEnglish list (A to Z only, no audio) for a possible English-alphabet mode.
