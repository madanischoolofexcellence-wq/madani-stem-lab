# Madani STEM Lab · মাদানী স্টেম ল্যাব

3D science lessons, hands-on projects, coding games and science films for Playgroup to Class 5,
made for **Madani School of Excellence**. Bangla first, English second. Every lesson ends with a
verse from the Quran (Arabic, Bangla and English) and a picture quiz.

- Website: **https://stem.madanischool.com** (school's Hostinger VPS)
- Android app: **https://stem.madanischool.com/madani-stem-lab.apk**

## How the repo is laid out
| Folder | What it is |
|---|---|
| `app/` | **Source of the 3D apps** — Vite + TypeScript project. `src/engine/` is the shared 3D engine, info cards (`info.ts`, typed) and camera helpers; `src/apps/` has one file per app; `shell.html` + `scripts/apps.json` make each app's page. |
| `site/` | Home page, films page, offline template (`sw.js`), and older pages kept as they are (`legacy/makers.html`, `legacy/coders.html`). |
| `web/` | **The built website** (what the VPS serves). Don't edit it by hand — it is rebuilt by `tools/build.py`. Films live in `web/films/v/`. |
| `tools/` | `build.py` (build everything), `check.py` (links and offline list), `tests/` (click through every lesson, solve every coding puzzle). |
| `android/`, `deploy/` | Android app wrapper and VPS setup. |

### The apps
| Page | What it is |
|---|---|
| `apps/sky.html` | Sky Explorer — moving solar system (easy view, real sizes, real distances, Sun- or Earth-centred), day & night with salah times, Moon phases & Hijri months, stars |
| `apps/geo.html` | World Explorer — continents & oceans (qibla), latitude & longitude, time zones, how land is made, landforms, a river's journey, six seasons |
| `apps/cosmos.html` | Cosmos — Milky Way, star birth, life of a star, black holes, inside the Sun, the Moon's one face, rockets & orbits |
| `apps/life.html` | Life Lab — seed to tree, parts of a plant, how leaves make food, life cycles, Sundarbans food chain |
| `apps/stars.html` | Star Map — real night sky over Bangladesh, Orion, Pole Star, Sirius, Arabic star names |
| `apps/force.html` | Force Lab — push & pull, falling on Earth & Moon, friction, seesaw, float or sink |
| `apps/code.html` | Little Coders 3D — guide the Little Madanian with code blocks, 13 puzzles + free play |
| `apps/makers.html` | Little Makers — 325 hands-on projects with animations |
| `films/` | 9 short science films |

Everything works **offline** after the first visit (`sw.js`), except the films. three.js is bundled by Vite and the fonts
(Baloo Da 2, Amiri) are in `app/public/fonts`, so nothing loads from outside.

## Change something
Needs Node 22 and Python 3.
```
cd app && npm ci            # first time only
npm run check               # type check (TypeScript) + lint (catches missing or doubled names)
npm run dev                 # live preview at http://localhost:5173/apps/geo.html
cd .. && python3 tools/build.py   # builds everything into web/ and writes the offline list
python3 tools/check.py      # every link, picture and offline file exists
python3 tools/tests/smoke.py      # opens every lesson step, reports any page error (needs Playwright)
git add -A && git commit -m "…" && git push   # the VPS takes the new version within 5 minutes
```
New code can be written in TypeScript (`.ts`) straight away; the older app files are JavaScript and are checked by
the linter, and can be moved to TypeScript one by one.

## Rules for content
- Every ayah card is checked by the Head of Islamic Affairs before release.
- Humans in animations are faceless; no music (natural sounds only).
- Verse texts come from the Uthmani text (QuranEnc), Bangla by Muhiuddin Khan, English by Saheeh International.

See `HANDOVER.md` for hosting, the Android build and what comes next.

## Maths films (Manim)
`tools/films/films.py` draws the four maths/science films (How Big Is It?, Light from the Past, al-Biruni, al-Khwarizmi's balance) with [Manim](https://www.manim.community/). Render with `manim -qm films.py SizeScale LightTravel Biruni Algebra` (needs the Baloo Da 2 and Amiri fonts installed), then copy each film to `web/films/v/<key>-720p.mp4`. `cues.json` gives the second each ayah card appears; the films page pauses there for the recitation.

## Recitation
Ayah cards in every app, and the films, play the recitation of Sheikh Mahmoud Khalil al-Husary (murattal), streamed verse by verse from everyayah.com (`app/src/engine/recite.ts`). It needs internet; offline, the card says so and the lesson carries on.
