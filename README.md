# Radio Christian

Christian radio from around the world on a map: worship, gospel, hymns and the Word. Built with **Vite**, **React 19** and **TypeScript**. The interface is one phone-wide column, also on a desktop screen.

**Live:** [https://pcjwoo.github.io/radio-christian](https://pcjwoo.github.io/radio-christian)

**Original:** the app is made from [iwjong/radio-klassik](https://github.com/iwjong/radio-klassik) by [iwjong](https://github.com/iwjong), used under its MIT license. This edition is green, finds Christian stations, and has a map that needs no Google key.

## Stations

The stations come live from [Radio Browser](https://www.radio-browser.info/), an open directory that anyone can add to. New stations appear by themselves. A station in the app is not an endorsement of what it teaches.

- **`src/lib/christianFilter.ts`** decides what is Christian radio, from the names and tags in many languages. To let a station in, add its name to `FAITH_NAMES`. To keep one out, add a word from its name to `UNWANTED`. The cases in `christianFilter.test.ts` show what each list is for.
- **`SEARCHES`** in `src/lib/radioBrowser.ts` is what the app asks the directory for.
- **`src/lib/curatedStations.ts`** holds the well-known stations: their name, a line about them and their place. `START_STATION_ID` is the station the app opens with the first time (CBS JOY4U, Seoul). After that it opens with the one heard last.
- A station without a place in the directory is drawn in its state or country.
- Only stations with a secure (https) stream are shown, because a secure page may not play the others. FEBC Korea is one that is missing for this reason.
- When the app opens, the browser checks whether the 300 best-known streams answer. The button in About checks all of them.

## Features

- **Map**: a flat line map in two colours. Each station is a square: solid is on air, empty is not checked yet, small is off air. Drawn from [Natural Earth](https://www.naturalearthdata.com/) data that ships with the site, and moved by [Leaflet](https://leafletjs.com/) (`src/components/map/lineMap.ts`).
- **Player**: play or pause, previous and next. Tap the station name for details, volume and the station website. HLS streams play through [hls.js](https://github.com/video-dev/hls.js) where the browser cannot play them. Lock screen and headset buttons work.
- **Inside another website**: in a Google Sites page the app fits itself to the part of its frame that is on the screen, so the tabs show without a scroll. The map gives up the height (`src/lib/fitToView.ts`).
- **Stations**: search by name, country, language or tag; recently played; all stations by country. What you played is kept in the browser under `radio-christian-v1`.
- **About**: credits, settings, keyboard shortcuts and a Bible verse (King James Version, `src/lib/verses.ts`).
- **Design rules**: one stylesheet, `src/index.css`. Two colours (white on green, `#007a2e`), 1 px lines, square corners, one typeface (Schibsted Grotesk, SIL OFL 1.1).

## Work on it

```bash
npm install
npm run dev
```

| Command | Description |
| ------- | ----------- |
| `npm run dev` | Dev server |
| `npm run build` | Typecheck and production build into `dist/` |
| `npm run test` | Vitest |
| `npm run lint` | ESLint |

A push to `main` publishes the site through [`.github/workflows/deploy-pages.yml`](.github/workflows/deploy-pages.yml). In Settings → Pages, set Source to **GitHub Actions** once.

To use Google Maps in place of the free map, set `VITE_GOOGLE_MAPS_API_KEY` in `.env.local` and as a repository secret.

## License

MIT, see [LICENSE](LICENSE). Original by [iwjong](https://github.com/iwjong). Radio Browser and each broadcaster’s streams remain under their respective terms.
