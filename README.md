# Toty — an interactive storybook

## Things you edit (src/config.ts)
- `LETTER` — the final letter (replace the placeholder text).
- `HER_NAME` — the dedication on the closing cover ("Aya").
- `SONG_FILE` — song file name (default `song.mp3`).

## The song
Put your song file next to `index.html` and name it `song.mp3`
(for dev: `public/song.mp3`). Music starts when she opens the book; there is a mute button.

## Run / build
    npm install
    npm run dev           # development
    npm run build         # dist/  (upload the whole folder)
    npm run build:single  # dist-single/index.html (one file; put song.mp3 beside it)

Debug shortcuts: `?c=3` jump into chapter 3, `?s=6` letter page, `?end` closing cover.
