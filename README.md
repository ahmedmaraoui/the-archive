# THE ARCHIVE

> *Every system has a story. Every operation leaves a trace.*

**Live site: [ahmedmaraoui.github.io/the-archive](https://ahmedmaraoui.github.io/the-archive/)**

THE ARCHIVE is the portfolio of **Ahmed Maraoui**, an ICT student at ENET'Com Sfax (Tunisia) working on cybersecurity, embedded systems and web development.

The site is built as a classified underground facility that has just been opened to the public. You enter through a containment chamber holding a mechanical archive core, then go down level by level. Each level is a different room of the facility, and each room holds part of the file.

## The levels

| Level | Room | What you'll find |
|---|---|---|
| 00 | Containment chamber | The archive core, and who Ahmed is in one screen |
| 01 | Identity records | About Ahmed: studies, focus areas, languages |
| 02 | Containment gallery | Projects, each shown as an evidence exhibit with its own 3D model |
| 03 | Diagnostic station | Skills, grouped into connected subsystems |
| 04 | Archival wall | Awards, competitions, training, affiliations, and a small CTF |
| 05 | Transmission station | Contact: email, GitHub, LinkedIn, CV |

As you scroll, the camera moves down the facility and the core unlocks one compartment for each level you visit. The last view pulls back to show the whole facility around the core.

## The exhibits

Select **Examine project** on an exhibit: the camera moves in, its parts separate and get labels, and a side panel shows the full details.

- **CabinGuard**: automotive cybersecurity for the TSYP14 technical challenge (IEEE EMBS chapter). CAN FD, AUTOSAR SecOC, STM32 and security gateways, shown as a transparent vehicle. The panel includes a small simulation: send a forged CAN frame with SecOC on, then off, and see what gets through.
- **Vita Care**: a healthcare web app that connects patients and doctors and manages medical documents. Shown as stacked layers: users, access control, documents, AI.
- **Robotics and embedded systems**: ESP32 emotional robots (EmoBot, 1st place at the Nexusus Workshop on EmoBots), all-terrain and line-following robots, solar energy and MQTT. Shown as an articulated robot.

## Things to try

- **Terminal**: the button in the bottom-right corner opens a terminal with a numbered menu. Type a number or click: jump to a level, open a project, find links, or get in touch.
- **Recovered evidence**: a three-flag CTF hidden in the archive (recon, crypto, and prompt injection against a rule-based "archivist" bot). Start it from Level 04 or from the terminal.
- **Soundtrack**: off by default. Turn it on with the button in the bottom-right corner or with **Enter with sound** on the opening screen.
- **English / Français**: switch language at any time from the top bar.

## Built to be read

The 3D is an extra layer on top of a normal page. All the text sits on plain HTML panels, so:

- every section is reachable from the levels menu and works with a keyboard alone;
- reduced-motion settings are respected (camera cuts instead of moves, no intro);
- on phones the scene is simplified and the layout is designed for touch;
- without WebGL, or if 3D fails to load, a flat background is shown and the content stays the same;
- the content is written into the HTML ahead of time, so it shows up even without JavaScript and for search engines.

## Built with

Plain HTML, CSS and JavaScript, with no framework and no build step. The 3D facility is drawn live with [three.js](https://threejs.org/), and every object in it is built from code, so there are no model files to download. three.js only loads after the text is on screen. The soundtrack's fallback synth loop is generated in the browser with the Web Audio API. Hosted on GitHub Pages.

## Contact

- Email: ahmedmaraoui16@gmail.com
- GitHub: [@ahmedmaraoui](https://github.com/ahmedmaraoui)
- LinkedIn: [Ahmed Maraoui](https://www.linkedin.com/in/ahmed-maraoui-04a503297/)
- CV: [download it from the site](https://ahmedmaraoui.github.io/the-archive/assets/cv.pdf)

---

<details>
<summary><strong>Run it locally and edit it</strong></summary>

### Run locally

From the repository folder:

```
python -m http.server 8080
```

Then open http://localhost:8080. Use a server rather than double-clicking `index.html`: browsers block the 3D module when a page is opened from a file. To see the opening scene again, run `sessionStorage.clear()` in the browser console and reload.

### Edit the content

Everything you can read on the site lives in `content.js`. Text is written as `{ en: "...", fr: "..." }`. Anything still in square brackets, like `"[DATE]"`, is a placeholder: a placeholder link is hidden, and placeholder text isn't shown.

After editing, run `node scripts/prerender.js` to write the English content into `index.html`, then commit and push. GitHub Pages republishes in a minute or two.

### Files

```
index.html            page shell and meta tags
content.js            all content (edit this)
css/                  colours, type, layout
js/main.js            navigation, opening scene, exhibits, language
js/render.js          turns content.js into HTML
js/scene/             the 3D facility (scene.js: camera and rendering; world.js: every 3D object)
js/extras/            loaded only when needed: terminal, CTF, CabinGuard simulation, sound
scripts/prerender.js  writes the content into index.html
assets/               photo, favicon, CV
```

To use your own soundtrack, put an audio file at `assets/audio/soundtrack.mp3`. Only use music you have the rights to publish. If no file is there, the site plays its built-in synth loop.

</details>
