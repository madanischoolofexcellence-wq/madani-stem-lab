# 3D science films

The 9 classic films (seed-to-plant, day-and-night, sink-or-float, moon-phases, magnets, colours, shadows, sound, states-of-matter), re-made as real 3D scenes with three.js.

- `core.js` — renderer (soft shadows, ACES tone mapping, reflections), faceless child figure, captions (Bangla + English, Baloo Da 2), title and ayah cards (Arabic in Amiri, English: Saheeh International). Every frame is a pure function of time, so frames render one by one.
- `props.js` — field, palms, trees, clouds, sun, water surface, splashes.
- `films/<key>.js` — one film each: a list of shots `{d, scene, camera, update(t), caps, labels}` plus the ayat for the end cards.
- `ayat.js` — verse texts (Uthmani Arabic, Saheeh International English).
- `sfx.py` — synthesized natural sounds (ruler twang, lightning, thunder; no music).
- `render.py <key>` — renders all frames in headless Chromium and encodes `web/films/v/<key>-720p.mp4` (1280×720, 30 fps) plus a poster. `--preview 1,5,9` renders only those seconds to `/tmp/frames/<key>/` for checking.

Ayah cards start right after the last shot; each lasts 7.5 s. The films page (`site/films.html`, `CUE`) pauses 1.3 s into each card for Sheikh al-Husary's recitation.
