# Saksham Sharma's portfolio

**[saksharma.tech](https://saksharma.tech)**

[![The building goes up as the address is typed, then a run through the projects](docs/portfolio.gif)](https://saksharma.tech)

A pixel-art building with five rooms: Research, Projects, Experience, Writing and Contact. Clicking a room zooms into it. The sky follows the visitor's clock.

It is a plain static site. Nothing runs on a server, nothing is loaded from other sites, and there is no tracking.

## Look at it

    npm install
    npm run dev

Then open http://localhost:4321. It builds again whenever a file changes; reload the page to see it.

## Email address and resume

Both are set in `src/site.mjs`. For a new resume, replace `public/Saksham-Sharma-Resume.pdf`.

## Change something

| What | Where |
| --- | --- |
| Texts of a room | `src/rooms/<room>/<room>.html` |
| Text on the front page | `src/home.html` |
| Titles, search and preview texts, links | `src/site.mjs` |
| What a room does when you touch things | `src/rooms/<room>/<room>.js` |
| Lamps, candles and matches | `src/scripts/lamp.js` |
| Sky, planes, animals, day and night | `src/scripts/sky.js` |
| The zoom, addresses, back and forward | `src/scripts/building.js` |
| Colours by day and by night | `src/styles/colours.css` |
| Pictures | `src/pictures/` |

`{{name}}` in the markup is filled in by `vals()` of the room's script, or of `building.js`. `src/scripts/live.js` keeps it up to date.

After changing the front page, `npm run preview` takes a new picture for link previews.

## Check it

    npm test                 # the built pages: nothing missing, no dead links inside the site
    npm run test:browser     # in Chrome: addresses, back and forward, night, slow network, no scripts

The second one needs Google Chrome. If it is not in the usual place on Windows, set `CHROME` to its path.

## Put it online

`npm run build` writes the site into `dist/`. `vercel.json` tells Vercel how to build and serve it.

## Credits

The 1926 map is a Survey of India sheet, scan on Zenodo (CC BY 4.0, doi 10.5281/zenodo.8388121). Today's map is © OpenStreetMap contributors. The hat tiling was made with hatviz by Craig S. Kaplan, the wire rabbit starts from a DNAforge model. The fonts are Gabarito and Jersey 10, both under the SIL Open Font License.
