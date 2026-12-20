# Scrl Studio

A browser-based editor for seamless Instagram carousels. Compose a continuous canvas, then download individual slides or a numbered ZIP. The app runs entirely in the browser, with no API keys, analytics, or server-side photo storage.

## Quick start on Windows

Double-click **Start-Scrl.cmd** in the extracted project folder. Python 3 must be installed. The launcher opens a browser and serves only the app files on your computer. Close the terminal or press Ctrl+C to stop.

In PowerShell with Git configured for your private repository, run

```powershell
git clone git@github.com:naman-cell-eng/scrl-app.git
Set-Location scrl-app
py -3 launch.py
```

Already cloned? From the repository folder run `git pull --ff-only` and `py -3 launch.py`. No pip or npm installation is needed.

## Try the paper demo

Open the project title menu and choose **Paper demo**. The demo has a separate browser draft. Try Templates → Paper → After hours, Scrapbook or 35 mm diary. Click a photo and use Replace to swap media while keeping the frame. Use Edit → Frame to apply a torn edge to any image. Paper and gradient backgrounds are under Canvas.

## Other ways to run locally

From the repository root on Windows, run `py -m http.server 8080 --bind 127.0.0.1 --directory dist`. On macOS or Linux use `python3` in place of `py`. Open [localhost:8080](http://localhost:8080). A local web server enables reliable browser storage and canvas export. For hosting, serve the contents of `dist/` from a static HTTPS host.

## Make a post

1. Choose a template or use the project title menu to start a new carousel.
2. Set the ratio and slide count (1–20). For a portrait carousel use 4:5, which exports at 1080 × 1350.
3. Drop in photos or use Photos → Upload photos. Select a photo and use Replace to keep its frame, fill the slide or span the whole carousel. Edit adjusts cropping and framing.
4. Drag, resize or rotate layers. Add text, stickers and a background color. Layers lets you reach and unlock covered items. When moving or deleting a slide, its layers are determined by their center points. Review overlaps afterwards.
5. Preview, then export JPEG or PNG. Unzip and select images in numerical order in Instagram.

## Save your work

The latest draft and uploaded images are stored locally in IndexedDB. Download a project from the title menu to move to another device or keep multiple drafts. The .scrl file contains layout data and uploaded images used in the design. Treat it as private. Clearing site data removes browser drafts. Import supports JPEG, PNG, WebP, browser-decodable AVIF and MP4/WebM clips up to 32 MB each. Preview plays clips on a loop. Video export records in real time without audio. The available container depends on browser support. Keep the page visible while recording. JPEG and PNG capture stills. Images are resized to a maximum long edge of 3200 px.

## Shortcuts

V selects, H pans, arrow keys nudge, Shift increases the step, Delete removes, Ctrl/Command + D duplicates, Ctrl/Command + Z undoes, Ctrl/Command + Shift + Z redoes and Ctrl/Command + S saves a project file.

## Source

- `dist/editor.js` implements the document model, canvas renderer, tools, local persistence and export.
- `dist/paper.js` contains procedural frame masks and handmade collage layouts.
- `dist/media.js` handles clip recording, filters, gradients and grid layouts.
- `dist/zip.js` writes uncompressed ZIP entries with CRC-32 checksums.
- `dist/assets/` includes generated paper textures and travel photography and DM Sans, Bodoni Moda and Caveat fonts, each with its SIL Open Font License.
- Run `node --test` with Node.js 20+ to check export and project behavior.

An independent carousel editor. No affiliation with Instagram or SCRL.
