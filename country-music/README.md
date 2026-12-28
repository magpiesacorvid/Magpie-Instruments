# Country music folders

Add MP3 files to the folder for the matching country. The website automatically plays them on that country's page, in a small player in the top right corner.

Folder names use the two-letter country code from `instruments.js` (the same codes used on the map).

Example:
- `country-music/GR/rebetiko.mp3`
- `country-music/TR/saz-taksim.mp3`

Only `.mp3`, `.ogg`, `.wav` and `.m4a` files are used. Files play in alphabetical order; add a number prefix (`1-intro.mp3`, `2-song.mp3`) if you want a specific order. You do not need to edit any HTML or JavaScript when adding files.

## Album art (optional)

Add a `.png`, `.jpg`, `.jpeg`, `.webp` or `.gif` image with the same name as a track to use it as that track's cover, e.g. `1-intro.mp3` + `1-intro.jpg`. A file named `cover.*` (any of those extensions) is used as the picture for every track in the folder that doesn't have its own match. If neither exists, a plain music-note icon is shown instead.
