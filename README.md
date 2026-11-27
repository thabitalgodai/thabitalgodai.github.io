# Thabit Algodai — Portfolio

A single-page personal portfolio website for Thabit Algodai, a self-taught Android developer from Yemen.

## Features

- Arabic by default (RTL) with a full Arabic / English language toggle
- Light theme by default, with a light / dark toggle saved in localStorage
- Responsive, smooth-scrolling, modern clean design
- Sections: Hero, About, Skills, Projects, Goals, Contact
- Six featured projects, each linked to its GitHub repository
- Contact is via GitHub and LinkedIn only — no email or phone number is shown

## Files

- `index.html` — the portfolio page
- `styles.css` — all styling, including the light and dark themes
- `script.js` — language dictionary, language toggle, and theme toggle
- `.nojekyll` — required for GitHub Pages

## Local preview

Open `index.html` in a browser, or serve the folder with any static server, for example:

```bash
python3 -m http.server 8000
```

Then open `http://localhost:8000/`.

## GitHub Pages

Publish this folder as a GitHub Pages site. The recommended repository name is `thabitalgodai.github.io`, which serves the site at `https://thabitalgodai.github.io/`.
