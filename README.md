# hbd-birthday

Birthday greeting web prototype (Phase 1). A 2D first-person scene: the
birthday person sits at the head of a table, colleagues stand on the far side.
Desktop first, mobile second.

- `/b/<id>`: birthday person's page. Letter on the table -> opens as a card ->
  cake (tinted with their favorite color, layers from cake reactions) -> click
  to blow the candle -> confetti (congrats reactions) -> POV hugs with names
  (hug reactions) -> HR ticket -> save as PNG.
- `/w/<id>`: colleagues' page (cake / congrats / hug, optional name).
- Try `/b/demo` and `/w/demo`. Phase 1 uses sample data in `src/data.js`
  (reactions saved in localStorage); Google Sheet + Apps Script comes next.

## Run

```
npm install
npm run dev
```

## Notes

- The scene is plain HTML/CSS/SVG on a 1600x900 stage (`src/Stage.jsx`), scaled to
  the window. People are glossy white faceless figures drawn in SVG (`src/Person.jsx`); no image assets needed.
- Song: put a royalty-free Happy Birthday file at `public/music/hbd.mp3` (not included).
  It starts muted and stops after 30 seconds.
- Scene rules (cake layer cap, max huggers) are in `RULES` in `src/data.js`.
- `public/_redirects` sends every path to `index.html` on Netlify / Cloudflare Pages.
