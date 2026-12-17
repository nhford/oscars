# Noah Oscars

[Public site](https://oscars-noah.vercel.app/)

Noah Ford’s film archive contains 115 films watched in 2023–2025 and 215 earlier films. The year of viewing determines award eligibility. Each ceremony honors Best Supporting Actor, Best Actor, Best Scene, Best Ending and Best Movie.

## Running locally

Use Node 22 and npm. Run `npm ci` once, then `npm run dev`. Run `npm test` for a Next.js production build and checks against its generated pages, grades, nominations, images and chart matches.

## Pages

- `/` opens the newest awards. Each year has a permalink such as `/awards/2025`.
- `/reveal/2025` starts with the nominees. Use the arrow keys, on-screen buttons or autoplay. Changing the year in the URL selects another ceremony.
- `/films` and `/films/2025` offer posters, a table and a ratings CSV of the current selection. The export includes title, release year, numeric score and displayed grade. It never sends data to an account.
- `/actors` ranks acting nominees. The selected additional credits in `src/app/explore.tsx` supplement the nomination records. Averages use the listed films’ numeric ratings rounded to the nearest grade.
- `/collections` and `/consensus` use the [August 6, 2026 IMDb Top 250 snapshot](https://obpai.com/en/blog/imdb-top250-guide) in `src/app/assets/top250.json`. Array order sets the rank. Unlogged films may have been seen outside the archive.
- `/game` draws ten distinct graded films per game.

## Pre-awards library

Edit `src/app/assets/pre-awards.csv` to update `/films/pre-awards`. The site imports this file directly. The year filters for ceremonies come only from `movies.json`. The CSV contains public film data from the viewing log, with release years, IMDb IDs, collection names and selected acting credits added for the site. Actor names are separated by a vertical bar. Posters load from MetaHub with the NO logo as a fallback.

The original First column supplies the viewing year. The Devil Wears Prada and Office Space have blank years and appear as unknown. The original Grade column supplies the letter, and Scale supplies the numeric value. Asterisks are added for display and CSV export. A blank or N/A grade counts as watched but never contributes to averages, comparisons or the game. Older C- grades use 2 and Avatar uses 0 for F, so the game checks letters directly.

## Adding another ceremony

1. Append the new watch records to `src/app/assets/movies.json` using the existing schema. Keep film IDs unique. The spreadsheet workflow is in `convert-sheet.ipynb`. Preserve all earlier years when regenerating the JSON.
2. Keep names, IDs, scene titles and results aligned by array index. Use one Winner and one Second per category. The other entries use Nominee.
3. Add images under `public/<year>/`. Posters use `film/<ID>.jpg`. Use lowercase IDs for `actor/<actorid>_<id>.png`, `supp/<suppid>_<id>.png` and `scene/<id><index>.png`. Scene indices start at zero.
4. Optionally choose an opening scene in `src/app/awards.tsx` and update the selected cast credits and film collections in `src/app/explore.tsx`.
5. Run `npm test`. The build derives navigation, award years, film pages and ceremony links from the archive.

The data loader in `src/app/archive.ts` corrects the release years for The Bourne Identity, Lawrence of Arabia and The Real Bros of Simi Valley without changing the source sheet or the viewing years.
