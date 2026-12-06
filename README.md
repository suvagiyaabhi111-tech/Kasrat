# Kasrat

A workout log for the phone: today's session from your training plan, every set and rep, rest timer, strength trend, and an animated demo for each exercise showing how to do it and on which machine.

Open **https://suvagiyaabhi111-tech.github.io/Kasrat/** in Safari on the iPhone, then Share › Add to Home Screen.

- Works offline once it has been opened, so it works in a gym with no signal.
- It comes with the training plan from `src/plan.json`. A newer plan there, or a newer plan file imported in You, replaces the old one; logged sessions stay.
- Sessions are saved on the phone only. Use You › Download a full backup now and then.
- To bring your plan and history over from the Claude version: first add Kasrat to the Home Screen and open it from the icon (a Safari tab keeps a separate log). Then download a backup in the Claude version (You › Download a full backup) and import it in the home-screen app (You › Import a backup).

## Changing it

Edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`, bump `CACHE` in `sw.js`, and run `node tests/demos.test.js`.

- `src/moves.js`: the exercise demos (figure, machines, how-to text).
- `src/app.js`: the app.
- `src/style.css`: the look.

Font: Teko, under the SIL Open Font License (see `fonts/`).
