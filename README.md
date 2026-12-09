# hbd-birthday

Birthday greeting web prototype (Phase 1). A 2D first-person scene: the
birthday person sits at the head of a table, colleagues stand on the far side.
Desktop first, mobile second.

- `/b/<id>`: birthday person's (BDG) page. Letter on the table -> opens as a card
  with the HR greeting (template from `/admin`) -> cake (tinted with their favorite
  color, layers from cake reactions) -> click to blow the candle -> confetti
  (congrats reactions) -> side-view hugs in the room (hug reactions) -> the
  💌 button opens the messages friends wrote.
- `/w/<id>`: colleagues' page (cake / congrats / hug, optional name and message).
- `/admin`: HR back office with four tabs:
  - Calendar: who has a birthday on which day, their template and automatic dates.
  - Template: write greetings (`{ชื่อ}` = nickname), grouped as general / formal.
  - Who gets which: a rule per level (staff, manager, C-level): random from a
    group (stable per person per year) or one fixed template; per-person override.
  - Schedule & email: one-time setup. The system opens the wish link N days
    before, opens the birthday page on the day at the set time, and expires both
    links after N days by itself (the demo stays open). Emails start with Apps
    Script in Phase 2.
- Try `/b/demo`, `/w/demo` and `/admin`. Phase 1 uses sample data in `src/data.js`
  (reactions and templates saved in localStorage; names are placeholders A, B, C …).
  Google Sheet + Apps Script comes next; `hbd-data-sample.xlsx` shows the sheet layout.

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
