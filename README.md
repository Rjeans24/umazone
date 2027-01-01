# UmaZone

A small web library for Uma Musume: check which inherited acceleration uniques are worth it on all 118 courses, and compare courses for a draft.

- **Track Inherits:** maps, stat thresholds and inherited acceleration skills for every course
- **Check by Unique:** every course one unique works on
- **Draft Builder:** set picks and bans to see which acceleration uniques the courses share
- **Glossary:** what the terms mean

Plain HTML, CSS and JavaScript. There is nothing to install or build.

## Put it online with GitHub Pages

1. In this repo, open **Settings > Pages**.
2. Under **Source**, choose **Deploy from a branch**.
3. Choose the **main** branch and the **/ (root)** folder, then **Save**.

## Files

| File | What it holds |
|---|---|
| `skills.js` | The uniques, which ones each course lists, and the ones left out |
| `courses.js` | The courses, their stat thresholds and image sizes |
| `topics.js` | The racetracks and the three boxes on the home page |
| `glossary.js` | The Glossary, and the "?" meanings in the tables |
| `draft.js`, `lookup.js` | Draft Builder and Check by Unique |
| `pictures.js` | The drawings on the home page |
| `changelog.js` | The changelog under the disclaimer. Add new updates at the top |
| `app.js` | Pages, links and the track pages |
| `theme.js`, `style.css` | Light and dark mode, and the look |
| `count.js`, `counter.js` | The visitor counter: GoatCounter's own script, and which page to count |
| `images/`, `fonts/` | Course images and the Poppins font |

## Editing a file by hand

`index.html` links each script and stylesheet with a code, such as `changelog.js?v=1a2b3c4d`. After you edit a file, change its code there to anything new, so visitors' browsers get the new file right away instead of a saved copy.

## Privacy and security

There are no accounts or cookies. Visits to each page are counted with [GoatCounter](https://www.goatcounter.com/), which records things like the browser, screen size, country and the site a visitor came from. It doesn't get the draft. The draft and the light / dark choice are saved only in the visitor's own browser. A Content Security Policy in `index.html` lets the page load only its own files, send only to the visitor counter, and blocks everything else, so if you ever add a script, font or image from another site, allow it there first.

## Credits

- Course maps and skill data: [GameTora](https://gametora.com/umamusume)
- Flat course charts: [Umalator by alpha123](https://alpha123.github.io/uma-tools/umalator-global/), hill data fix by [mikumifa](https://github.com/mikumifa/uma-tools)
- Font: [Poppins](https://github.com/itfoundry/Poppins), SIL Open Font License (`fonts/LICENSE.txt`)
- Visitor counter: [GoatCounter](https://www.goatcounter.com/), ISC license

This is an unofficial fan site. It is not affiliated with or endorsed by Cygames. Uma Musume: Pretty Derby and its images belong to Cygames, Inc.
