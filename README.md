# Math Adventure 360 · 数学冒险 360

A bilingual (English / 简体中文) maths learning game for ages 6–12: 56 lessons in 11 worlds, 3D models, hands-on manipulatives, randomised practice, mini games and a parent dashboard.

- `index.html` is the installable app (with `manifest.webmanifest`, `sw.js` and the icons).
- `math-adventure-360.html` is the same course as a single file to download.
- Source is in `src/`. Run `python3 build.py` (needs Pillow) to rebuild; it writes the app into `app/`, so copy those files to the root afterwards.
- `node tools/verify.js` checks the answers of every question generator.

Not yet tried on a real phone. Videos, pictures and outside links have not been opened in testing.
