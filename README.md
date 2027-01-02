# Bin’s Tết Clean-Up · Tết Lab 2027

Open [index.html](index.html) to play. For a self-contained classroom edition, run `python build_offline.py` and open `Bin-Tet-Clean-Up.html`. It includes the 3D engine, font, music and five activities. No server, installation or internet connection is required to play. If WebGL is unavailable, the start button goes straight to BinOS.

[Printable player guide and answer key](Game-Manual.pdf) · [Editable manual](manual.html)

Music starts on the title screen, or on the first click, tap or keypress if the browser blocks autoplay. The speaker button controls both music and effects. The classroom HTML embeds the full soundtrack.

The soundtrack uses Git LFS. After cloning, run `git lfs pull` if `audio/background_music.mp3` is a small text file. The full MP3 is about 126 MB. The Pages workflow downloads it before publishing.

## Classroom flow

Allow five minutes to introduce digital clean-up, five minutes to choose a role and meet Bin, about 40 minutes to explore the apps, and ten minutes to compare safety habits. This is the intended schedule. Individual completion times will vary.

- Ages 6–8 get a ready-made IF block, four messages, card-based password practice and grouped photo clues. Underlines appear after 15 seconds in Messages and circles after 20 seconds in Photo album.
- Ages 9+ add a second coding lesson, three optional expert puzzles, double-extension downloads, six messages, a typed practice password, a sharing question and separate photo clues.
- Choose the age band and role before opening **Grown-up settings** to use the teacher demo. Authenticate, select **Open teacher demo**, then open any app. **Skip** advances the current activity, card or round. Reload to exit demo mode.
- The grown-up lock is a classroom aid. Its initial value is defined in `js/guard.js`. Change it in settings on each device. Age band, role, language and grown-up settings use local browser storage when available. The nickname and game progress are session-only. The practice password never changes a real account.

## Project map

The editable [index.html](index.html) uses classic scripts and relative paths so it also runs directly from disk. Keep the folders beside it. After changing sources, run `python build_offline.py` to regenerate the classroom edition. Print `manual.html` on A4 with background graphics and no browser headers or footers to refresh the PDF.

| Path | Purpose |
| --- | --- |
| `css/` | Shared theme, individual screens and compact touch layout |
| `js/lang.js` | English and Vietnamese interface, instructions and dialogue |
| `js/lab.js` | Player setup, desktop navigation, progress and role bonuses |
| `js/quests.js` | Manual sorting, timed rounds, message clues, vault and photo decisions |
| `js/album.js` | Original SVG illustrations, focusable details and sharing answers |
| `js/logic.js` | Bilingual filenames, file sets, block evaluation and reference programs |
| `js/coder.js` | Drag and tap editor, execution feedback and code review |
| `js/guard.js` | Grown-up settings, hints and teacher demo access |
| `js/world.js` | 3D room, characters, tools and earned decorations |
| `js/game.js` | Room controls, music, dialogue and ending |
| `js/fireworks.js` | Canvas fireworks and reduced-motion support |
| `audio/` | Background music in MP3 format, stored with Git LFS. |
| `vendor/` | Local Three.js r128 and Baloo 2 variable font with license notices |
