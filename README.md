# estherkadosh.github.io

Personal site of Esther Kadosh: AI engineer and instructor. Live at https://estherkadosh.github.io

Plain HTML, CSS and vanilla JS. No framework, no build step.

- `js/content.js` holds all text in English and Hebrew. Edit content there only.
- `js/main.js` renders it and handles the HE | EN toggle (saved in `localStorage`, defaults to the browser language, `?lang=he` or `?lang=en` forces one).
- `css/style.css` holds the design tokens, light and dark themes.
- `assets/esther-kadosh.jpg` is the portrait. To use a higher-resolution photo, replace this file and keep the name.

Run locally: `python -m http.server` in this folder, then open http://localhost:8000
