# Sheet music folders

Each instrument has its own folder here. Put PDF files in the matching folder.

## Updating the website

After adding, replacing, or deleting PDFs:

1. Double-click `Update Sheet Music Index.bat` in the main website folder.
2. The script scans every instrument folder and updates `music-index.json`.
3. Upload the changed `music-index.json` and your added, replaced, or deleted PDF files along with the website.

The website reads `music-index.json`. It does not contact GitHub, so the same files work on GitHub Pages or another static web host.

Node.js must be installed to run the index updater. It uses no extra packages.

PDFs in subfolders are included too. File names with spaces are supported.
