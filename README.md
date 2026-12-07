# My Portfolio

Dark, cinematic one-page portfolio in plain HTML, CSS and JavaScript. It has no build step and no dependencies.

**What's in it:** a loader, a hero with a staggered name reveal and scroll parallax, eased smooth scrolling, a full-screen wipe between sections, side navigation dots, a "Play Intro" sequence, a 3D profile card, a **Live Lab** console (packet stream, speed gauge, TDMA slots and radio link chart, all simulated), a skills marquee, project cards with a detail view, a timeline, certifications, a contact form, and three accent colours (Crimson, Ember, Cobalt) to pick from in the nav.

## Edit it
- **All text is in `data.js`.** Years of experience, the project count and the year fill in automatically from `careerStart`, so they never go stale. The placeholders are `{exp}`, `{expShort}`, `{expLong}`, `{projects}` and `{year}`.
- **Photo:** `assets/me.webp`. This is a cleaned cut-out with the edge halo removed. `assets/me.png` is the original.
- **Resume:** not on the site on purpose; it is shared on request. Resume files in `assets/` are kept out of git (see `.gitignore`).
- **Project screenshots:** put images in `assets/projects/` and list them under the project's `shots` in `data.js`. The first image appears on the card, and all of them appear in the detail view with a full-size viewer.
- **Links:** fill in `contact.linkedin` and `contact.github` in `data.js`.

## Run it
Open `index.html` in a browser.

## Online (GitHub Pages)
Live at **https://tvinoth07.github.io/**. It's published from the `main` branch of the repo `tvinoth07/tvinoth07.github.io`. Every push to `main` updates the site within a minute or two.
