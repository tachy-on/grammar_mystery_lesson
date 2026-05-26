# Grammar Mystery Lesson

An interactive B2/C1 English lesson contrasting the **Past Perfect** and **Past Perfect Progressive** tenses, paired with a detective game where students apply the grammar to solve a murder mystery at Sterling Manor.

> Originally vibe-coded with [Google Antigravity](https://antigravity.google) using Gemini 3.5 Flash High.

🌐 **Live site:** <https://tachy-on.github.io/grammar_mystery_lesson/>

## Contents

- **`index.html`** — The main lesson site. Three modes: Class Slideshow, Teacher Prep Notes, and a printable Student Handout.
- **`game.html`** — The Sterling Manor Mystery deduction game. Students interview suspects, gather clues, and type grammar sentences (Past Perfect Simple vs. Progressive) to make accusations.
- **`mystery_design.md`** — Design document for the game: plot, suspects, clues, grammar integrations, and solution.
- **`style.css` / `app.js`** — Styling and behaviour for the lesson site.
- **`game.css` / `game.js`** — Styling and behaviour for the detective game.

## Running

It's a static site. Open `index.html` in a browser, or serve the folder locally:

```bash
python3 -m http.server 8000
```

Then visit <http://localhost:8000>.
