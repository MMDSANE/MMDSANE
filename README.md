# Mohammadhossein Maharlooei — Portfolio ("System Map")

A non-scrolling portfolio: six stations on a map, a camera flies between them. Vanilla HTML/CSS/JS, no external requests (fonts bundled), EN/FA (RTL), light/dark.

## Set your résumé link
Open `js/config.js` and paste your Google Drive share link:
`window.RESUME_URL = "https://drive.google.com/file/d/XXXX/view?usp=sharing";`
(The file must be shared as "Anyone with the link". It is converted to a direct download automatically.)

## Navigation
Wheel / swipe / arrow keys / PageUp-PageDown / Home / End · `M` = map overview · `Esc` = exit overview · deep links: `#work #trace #about #experience #contact`.

## Deploy (GitHub Pages)
Push the folder contents to a repo → Settings → Pages → deploy from branch. After deploy, make the `og:image` / `og:url` tags in `index.html` absolute URLs.

## Editing content
`index.html` is generated; edit text directly in it (EN in `.en` elements, FA in `.fa`). The request-trace scenarios are in `js/main.js` (`SCEN`) and are illustrative — adjust to match reality.

Fonts: Instrument Serif, Geist, Geist Mono, Vazirmatn (OFL licenses in `assets/fonts`).
