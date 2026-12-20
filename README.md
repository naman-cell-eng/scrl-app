# Scrl Studio

Design a single post or a seamless carousel with up to 20 slides. Arrange photos, short clips, torn paper, text and stickers on one canvas, then download full-resolution files in order.

[Open the editor](https://scrl-studio.nicedaffodil16.chatgpt.site) · [Try the paper demo](https://scrl-studio.nicedaffodil16.chatgpt.site/?demo=paper) · [Export guide](#export-guide) · [Troubleshooting](#troubleshooting)

## Run locally

Use a current browser and Python 3. No API keys, npm packages or Python dependencies are required.

**Windows** — Open the folder containing `launch.py` and double-click **Start-Scrl.cmd**. The launcher opens your browser. Keep the terminal open while editing. Press **Ctrl+C** to stop.

**Already cloned?** Open the current folder in File Explorer, type `powershell` in the address bar and press Enter. To update, stop any previous server and run these commands.

```powershell
git pull --ff-only
py -3 launch.py
```

For a regular launch, only the second line is needed. If you moved the folder, open PowerShell in its new location. A ZIP download has no Git history. Extract a fresh ZIP into a separate folder to update it.

**First clone** — With SSH configured and access to the repository, run

```powershell
git clone git@github.com:naman-cell-eng/scrl-app.git
Set-Location scrl-app
py -3 launch.py
```

**macOS and Linux** — From the project folder, run `python3 launch.py`. The launcher serves only `dist/` on the loopback interface. It tries ports 8080 through 8090 and prints the URL it chose.

## Make your first post

1. Click the size above the canvas. Pick **Portrait · 4:5** for an Instagram feed post or **Full screen · 9:16** for a Story.
2. Choose **1 slide** for a single post or select 2–20 for a carousel. The count picker rearranges layers. **+** adds a blank slide. Existing drafts keep their saved count.
3. Open **Templates** and try **Paper → Ripped paper**, or use the project title menu → **New post** to start blank. Confirming a template replaces the layout. Undo restores it.
4. In **Photos**, upload media or tick thumbnails. **Clear** frees unlocked frames and keeps your gallery. Tick photos in the order you want. The bar shows how many frames are filled.
5. Double-click a photo to adjust the crop and frame. Drag corners to resize and use the round handle to rotate. Select **Layers** to reach an item behind another. The check mark finishes selection.
6. Choose **Preview** and swipe or use the arrow keys to check edges. Then choose **Export**. From Preview, the current slide is selected first. From the main toolbar, a carousel defaults to all slides.

The moon or sun in the header switches the workspace theme. The app starts with your device preference and remembers your choice in that browser. Theme changes leave the artwork and downloads unchanged.

### Swapping photos

- Untick a thumbnail and tick another to fill its place. Unticking clears all unlocked copies. To change just one, select it on the canvas and choose **Replace photo**.
- Uploads fill open frames before replacing sample pictures. When every frame is filled, a new selection can split a large unlocked frame. Removing the extra picture restores that frame if its tiles are still in place.
- Drag a photo directly onto the canvas for free placement. **Canvas** changes the background across all slides. **Guides** shows boundaries in multi-slide projects.
- Changing size can alter crops. Extra slides may contain only the background. Check the preview after changing size or moving slides. Moving and deleting slides assigns layers by their center point.

## Export guide

| Use | Size | Recommended download |
| --- | --- | --- |
| Instagram portrait feed or carousel | 4:5 · 1080 × 1350 | JPEG |
| Square feed post | 1:1 · 1080 × 1080 | JPEG |
| Taller Instagram photos | 3:4 · 1080 × 1440 | JPEG |
| Wide feed photo | Approx. 1.91:1 · 1080 × 566 | JPEG |
| Story image | 9:16 · 1080 × 1920 | JPEG or PNG |
| Reels, TikTok or Shorts | 9:16 · 1080 × 1920 | H.264 MP4 when available |

**Images** — JPEG is the default for photos. PNG preserves sharp graphics at a larger file size. Both capture a single frame of a video. Empty frame guides disappear from exports. Background-only slides are flagged and remain in the download.

**Carousels** — All slides share one size. Choose **All slides (.zip)**, extract the ZIP, then select the numbered files in ascending order in the social app. Select an individual slide for a direct download. Check the platform's crop preview, especially if submitting through a scheduling service.

**Video** — Add a clip to enable video export in supported browsers. Choose 3, 5, 10 or 15 seconds per slide. Clips loop and record without audio in real time. Keep the tab visible. Add sound in the destination app. Each slide is a separate video. For a mixed photo/video carousel, download each slide in the desired format. A video export of all slides renders every slide as video.

The browser requests H.264 MP4 first. Available encoders vary. If only WebM is offered, convert to H.264 MP4 before uploading to Instagram. With FFmpeg installed, a local conversion is

```sh
ffmpeg -i clip.webm -an -c:v libx264 -pix_fmt yuv420p -r 30 -movflags +faststart clip.mp4
```

Scrl Studio downloads files locally. You choose when and where to publish. Services can crop or recompress uploads. Keep important text away from the edges and check the post in the destination app.

[Instagram photo resolution](https://help.instagram.com/1631821640426723) · [Instagram placement sizes](https://buffer.com/resources/instagram-image-size/) · [YouTube Shorts](https://support.google.com/youtube/answer/15424877)

## Saving and privacy

- The latest draft and gallery live in this browser's IndexedDB. The paper demo has a separate draft. The editor processes media locally and has no analytics or server-side media storage.
- Click the project name → **Download project** to keep an editable `.scrl` backup. Use **Open project** to restore it. The file includes media used in the design. Unused gallery items stay in the browser. Keep original files and treat project files as private.
- Hosted and local drafts are separate. Browser profile, host and port must match to see the same local draft. Clearing site data can erase it. Download a backup before changing devices or clearing storage.
- Import up to 30 files per batch. Images support JPEG, PNG, WebP and browser-decodable AVIF. The longest edge is limited to 3200 px. MP4 and WebM clips must be decodable by the browser and at most 32 MB each.

## Keyboard shortcuts

| Action | Shortcut |
| --- | --- |
| Select or pan | V or H |
| Nudge a layer | Arrows, hold Shift for a larger step |
| Duplicate or delete | Ctrl/Cmd+D or Delete |
| Undo or redo | Ctrl/Cmd+Z or Ctrl/Cmd+Shift+Z |
| Download an editable project | Ctrl/Cmd+S |
| Dismiss a menu or selection | Esc |

## Troubleshooting

| Problem | What to try |
| --- | --- |
| Windows cannot find the folder | Open the folder containing `launch.py` first. Use `Get-Location` to confirm the path in PowerShell. |
| Git cannot find the repository | Run `git status` in the clone. Check whether you opened an extracted ZIP instead. |
| The browser shows an older UI | Stop the old launcher, update, restart and press Ctrl+F5. Check the URL printed by the launcher. |
| Photos or drafts seem missing | Reopen the original browser profile and URL, including the port, or import your backup. |
| Export is slow or fails | Keep the tab visible, export one slide at a time or try JPEG. Video depends on browser codec support. |
| The local save warning appears | Download a project backup immediately. Check browser storage permissions and available space. |

## Development

The app uses plain JavaScript and Canvas. Serve the contents of `dist/` from a static HTTPS host or use the local launcher. There is no build step.

| File | Role |
| --- | --- |
| `dist/editor.js` | Editing, templates, history, theme, storage, rendering and downloads |
| `dist/paper.js` | Handmade layouts and frame masks |
| `dist/media.js` | Video recording, filters, gradients and grids |
| `dist/zip.js` | ZIP writer and CRC-32 checksums |
| `dist/style.css` | Responsive light and dark interfaces |
| `editor.test.js` | Node regression suite |

Run `node --test` with Node.js 20 or newer. For a browser smoke test, switch themes, reload, change a paper layout from 1 to 2 to 20 slides, try Undo, and inspect a JPEG, PNG, numbered ZIP and short video. Verify pixel dimensions and playback before distributing a release.

The bundled travel imagery and paper textures are generated assets. DM Sans, Bodoni Moda and Caveat include their SIL Open Font License files in `dist/assets/`.

Scrl Studio is an independent project with no affiliation with Instagram or SCRL.
