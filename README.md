# Madani STEM Lab · মাদানী স্টেম ল্যাব

3D science lessons, hands-on projects, coding games and science films for Playgroup to Class 5,
made for **Madani School of Excellence**. Bangla first, English second. Every lesson ends with a
verse from the Quran (Arabic, Bangla and English) and a picture quiz.

- Website: **https://stem.madanischool.com** (school's Hostinger VPS)
- Android app: **https://stem.madanischool.com/madani-stem-lab.apk**

## What's inside (`web/`)
| Page | What it is |
|---|---|
| `index.html` | Home: choose class → choose a world. Stars earned are saved on the device. |
| `apps/sky.html` | Sky Explorer — solar system, day & night with salah times, Moon phases & Hijri months, stars |
| `apps/geo.html` | World Explorer — continents & oceans (qibla), landforms, rivers of Bangladesh, six seasons |
| `apps/stars.html` | Star Map — real night sky over Bangladesh, Orion, Pole Star, Sirius, Arabic star names |
| `apps/force.html` | Force Lab — push & pull, falling on Earth & Moon, friction, seesaw, float or sink |
| `apps/makers.html` | Little Makers — 325 hands-on projects with animations |
| `apps/coders.html` | Little Coders — block coding with 12 puzzles |
| `films/` | 9 short science films |

Everything works **offline** after the first visit (`sw.js`), except the films.
three.js and the fonts (Baloo Da 2, Amiri) are kept in `web/vendor` and `web/fonts`, so nothing loads from outside.

## Change something
Plain HTML/JS, no build step. Edit a file in `web/`, then run the check and push:

```
python3 tools/check.py      # every link, picture and offline file exists
git push                    # the VPS takes the new version within 5 minutes
```
When files are added or removed, update the list in `web/sw.js` (the check tells you).

## Rules for content
- Every ayah card is checked by the Head of Islamic Affairs before release.
- Humans in animations are faceless; no music (natural sounds only).
- Verse texts come from the Uthmani text (QuranEnc), Bangla by Muhiuddin Khan, English by Saheeh International.

See `HANDOVER.md` for hosting, the Android build and what comes next.
