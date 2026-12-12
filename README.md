# THE ARCHIVE

Personal portfolio of Ahmed Maraoui: a classified underground facility, opened to the public.
Visitors descend through six levels around a central archive core, in real-time 3D (three.js).
Plain HTML, CSS and JavaScript. No build step. three.js loads from a CDN after the content is on screen.

The 3D is an extra layer. All text lives in normal HTML panels, so the site stays readable on slow
devices, without WebGL (a flat fallback is shown) and with reduced motion turned on.

## Edit the content

Everything you can read on the site lives in **`content.js`**.

- Bilingual text is written as `{ en: "...", fr: "..." }`.
- Placeholders are written in square brackets, e.g. `"[LINKEDIN URL]"`.
  - A **link** that is still a placeholder is hidden (CV, LinkedIn, project links and repos).
  - A **text** placeholder shows on the site as *"Not yet released"*.
- Replace the brackets with real content and it appears.

Common tasks:

| To… | Do this |
|---|---|
| Add your CV | Put the PDF at `assets/cv.pdf`, then set `contact.cv: "assets/cv.pdf"` |
| Add LinkedIn | Set `contact.linkedin.url` |
| Add a project image | Put it in `assets/projects/`, set the operation's `image` and `imageAlt` |
| Add a repo / demo link | Set the operation's `repo` / `link` |
| Say what you're looking for | Set `identity.seeking` (shown in Level 01) |
| Change a CTF flag | See the comment at the top of `js/extras/ctf.js` |

After editing, run `node scripts/prerender.js` (optional but recommended). It writes the English
content into `index.html` so the page is complete even without JavaScript and for search engines.
If you skip it, the site still works: JavaScript renders the content on load.

## Run locally

Any static server works. From this folder:

```
python -m http.server 8080
```

Then open http://localhost:8080. Use a server: the 3D scene is loaded as an ES module, which
browsers block when you double-click `index.html` (the text content still shows, without 3D).

To see the opening scene again, open the browser console and run `sessionStorage.clear()`, then reload.

## Deploy to GitHub Pages

1. Create a repository (for example `the-archive`) and push this folder's contents to it.
2. On GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, folder `/ (root)`.
3. Your site appears at `https://<username>.github.io/the-archive/`.
   For `https://<username>.github.io/` instead, name the repository `<username>.github.io`.
4. Replace `[SITE URL]` in `content.js` and in the `<head>` of `index.html` with that address.

The empty `.nojekyll` file tells GitHub Pages to serve files as they are.

## Files

```
index.html            page shell, meta tags, Open Graph, structured data
content.js            ALL content (edit this)
css/tokens.css        colours, type scale, spacing, motion
css/main.css          layout and components
js/render.js          turns content.js into HTML (also used by the prerender script)
js/main.js            navigation, opening scene, exhibit examination, language, email, lazy-loading
js/scene/             the 3D facility (loaded after the page)
  scene.js            renderer, camera path, labels, examination, quality tiers
  world.js            every 3D object, built from code: core, chamber, stations, exhibits
js/extras/            loaded only when needed
  intercept.js        CabinGuard SecOC simulation
  ctf.js              "Recovered evidence" challenge
  terminal.js         terminal with a numbered menu (bottom-right button)
  sound.js            optional sound, off by default
scripts/prerender.js  bakes content into index.html
assets/               photo, favicon, cv.pdf (to add), project images
```

## Change the 3D

- Camera positions for each level: `KEYS` in `js/scene/scene.js`.
- Station layout (angle around the shaft, depth per level): `LAYOUT` in `js/scene/world.js`.
- Exhibit models: `buildVehicle`, `buildLayers`, `buildRobot` in `js/scene/world.js`.
  Labels on the models come from each project's `annotations` in `content.js`.
- The three.js version is pinned in the import map in `index.html`.
