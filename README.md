# Kasrat

A workout log for the phone. There are no fixed gym days: Today shows the next session in your plan, and you can switch to another or build your own by muscle area. A plan may name its gym days; then Today has the session on those days and the walk on the others. Every exercise has an animated demo (the person on the right machine, in slow motion if you like), form tips, common mistakes and a YouTube video.

Open **https://suvagiyaabhi111-tech.github.io/Kasrat/** in Safari on the iPhone, then Share › Add to Home Screen.

- **Make it yours** (Plan tab, or You tab): session length, the areas you want to grow, anything to go easy on, and cardio. The plan reshapes itself. Your choices are saved only on your phone (or in your synced log), never in this repo.
- **Looks**: clothes that suit your build and colouring, a skin care routine you tick off, hair, make-up, beard and posture. The routine shows where each thing goes, can take you through it one step at a time, and has a week table whose days you can move. A plan can leave parts out, and it says which figure to draw. The plan and the photos behind it are a private file you import in You; nothing personal is in this repo.
- **Routine first** (only if your plan asks for it): a plan can choose its own tabs. The app then opens on Routine, with the part that matters most, the night for example, on top all day. Today gives way to Routine and Food, and Progress moves into You.
- **Food** (only if your plan has one): a week of meals with their times and pictures, one tick each, water by the glass, seeds by the day of your cycle, portions and the plan's own rules. The app only shows what the private plan file says.
- **Posture**: exercises marked for posture sit under their own heading at the end of a session and never get cut from a short one.
- **A joint to look after** (only if your plan has one): Today asks how it feels, and the moves that load it change to a gentle version. What your physio has cleared is a tick in the app.
- **A training partner** (only if your plan has one): each session shows both people's moves side by side.
- **The Studio** (Plan tab): an optional list of short reformer Pilates classes, kept apart from the gym sessions. A class never counts as a gym day or as cardio minutes.
- Works offline once it has been opened, so it works in a gym with no signal.
- It comes with the training plan from `src/plan.json`. A newer plan there, or a newer plan file imported in You, replaces the old one; logged sessions stay. A plan made for one person carries their name: the built-in plan never replaces it, and a file made for someone else asks first.
- Sessions are saved on the phone only. Use You › Download a full backup now and then.
- To bring your plan and history over from the Claude version: first add Kasrat to the Home Screen and open it from the icon (a Safari tab keeps a separate log). Then download a backup in the Claude version (You › Download a full backup) and import it in the home-screen app (You › Import a backup).

## Changing it

Edit the files in `src/`, then run `python3 build.py` to rebuild `index.html`, bump `CACHE` in `sw.js`, and run `node tests/demos.test.js`.

- `src/moves.js`: the exercise demos (the animated person, machines, how-to text).
- `src/guide.js`: form help for each exercise: common mistakes, YouTube videos, ready-made workouts, the gym basics and the Studio list.
- `src/wear.js`, `src/wearw.js`: the drawn man and woman and their clothes in Looks.
- `src/looks.js`: the Looks tab, the Routine tab and the skin care card on Today. It reads one private plan, `looks`.
- `src/food.js`: the Food tab. It reads `food` in the same private plan.
- `src/app.js`: the app.
- `src/style.css`: the look.

## What a private plan can add

All of this is optional. A plan without it looks the way it always did.

- `training.tabs`: the tabs at the bottom, in order, out of `today`, `care`, `food`, `train`, `looks`, `progress` and `you`.
- `looks.care.main`: the id of the part that stays on top. That part can have `when` ("Tonight") and `minutes`.
- `looks.care.places`: a picture for each place on the body, used instead of the drawings.
- `needs` on a step (`"part.step"`): it is only due on days that other step was ticked. `needsWait` is what it says until then.
- `looks.photos[name].cut`: 1 for a picture that was cut out, so it keeps its whole shape.
- `looks.food`: `start` (the date of a day 1), `slots` (the times of the day), `days` (what is on the plate at each slot), and if you like `water`, `seeds`, `prep`, `portions`, `rules` and `week`. A slot with `care: "part.step"` shares its tick with that step of the routine.

Font: Teko, under the SIL Open Font License (see `fonts/`).
