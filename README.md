# Squidward's Hangman

A browser Hangman game for COMP 2132. Guess the hidden word one letter at a
time before Squidward melts down (6 wrong guesses).

## How to play
- A random word and hint are loaded from `json/words.json`.
- Click letters on the on-screen keyboard.
- Correct letters fill into the word; wrong guesses update Squidward's image
  and the counter. 6 wrong guesses = you lose.
- Guess the whole word to win. Use **Play Again** to start a new round.

## Run it
This game uses `fetch()`, so it must be served over HTTP (not opened from the
file system). Place the folder in a local server root (MAMP / WAMP / XAMPP) and
open it via `http://localhost` (or `http://localhost:8888`).

## Built with
- HTML + CSS (compiled from SASS in `scss/`)
- TypeScript (`ts/game.ts`) compiled to `js/game.js`

## Folder structure
- `index.html` — page markup
- `css/` — compiled stylesheet
- `scss/` — SASS source (variables, mixins, normalize, styles)
- `js/` — compiled JavaScript
- `ts/` — TypeScript source
- `json/words.json` — words and hints
- `images/` — Squidward stages, win/lose, background

Yulia Ch | COMP 2132
