# Mohammadhossein Maharlooei — Portfolio

Bilingual (EN / فارسی, RTL-aware), light/dark, framework-free (HTML, CSS, vanilla JS).
**No external requests** — fonts and everything else are local, so it loads on any network.

## 1. Add your résumé (the only thing you must do)
Open `js/config.js` and paste your Google Drive link:

```js
window.RESUME_URL = "https://drive.google.com/file/d/XXXXXXXX/view?usp=sharing";
```
In Drive set the file to **Anyone with the link → Viewer**. All "Résumé / Download" buttons then download the PDF directly.

## 2. Run
Open `index.html` in a browser.

## 3. Deploy (GitHub Pages)
Push the folder → Settings → Pages → Deploy from a branch → `main` / root. All paths are relative.
After deploying, edit `og:image` in `index.html` to the absolute URL
(`https://<user>.github.io/<repo>/assets/images/og.png`) so link previews show the card.

## Edit content
`index.html` is generated markup: each text has an English and a Persian twin (`class="en"` / `class="fa"`) next to each other — edit both.
Request-trace scenarios live at the top of the trace section in `js/main.js` (`SCEN`).
Colours/spacing: CSS variables at the top of `css/style.css`.

## Credits
Fonts (SIL OFL): Instrument Serif, Geist, Geist Mono, Vazirmatn — licences in `assets/fonts/`.
