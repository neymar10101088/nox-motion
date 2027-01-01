# Nox Motion · 夜喵动效

[MIT · 代码 / Code](LICENSE) · [品牌与素材 / Brand & media](BRAND-RIGHTS.md)

[中文说明](./README.md) · [Local editor](http://127.0.0.1:3211/) · [Landscape frames](./docs/notes-en.jpg) · [Portrait frames](./docs/notes-en-vertical.jpg)

![Nox, a black cat in lavender headphones, next to the words Motion in rhythm](./docs/nox-en.jpg)

Nox Motion turns [script.json](./script.json) into a 60 fps video. The six scene types reflow for 1920 × 1080 landscape and 1080 × 1920 portrait. The editor, Remotion Studio and the command-line renderer all use the same React film.

## Start here

**Just watching?** Extract the full `Nox-Motion.zip` and open `Nox-Preview.html` in your browser. The offline playlist switches languages and aspect ratios. It needs the neighboring `docs/`, `public/` and `out/` folders. The smaller source archive omits the rendered videos.

Install [Node.js](https://nodejs.org/en/download/) 22.14 or later with npm. Node 24 works well. Extract the project and open a terminal next to `package.json`.

```sh
npm ci
npm run dev -- --open
```

Windows users can double-click [Nox-Motion.cmd](./Nox-Motion.cmd) after installing dependencies. If PowerShell blocks `npm.ps1`, use `npm.cmd`. To launch without opening a browser, run `npm run dev`. The server listens on [127.0.0.1 port 3211](http://127.0.0.1:3211/). Set `NOX_PORT` to use another port. Press Ctrl+C in its terminal to stop it after rendering.

1. **Choose EN** in the upper right. The interface starts in Simplified Chinese and remembers the last choice in this browser. The untouched Nox demo switches between [English](./presets/nox.en.json) and [Chinese](./presets/nox.zh.json) as you switch languages. Imported stories and edited copy stay as written. Choose **中文** to switch back.
2. **Open a template** using the project name in the header. There are five, including the two editions of *Nox’s Motion Notes*, two narrated Mandarin explainers and a flexible [30-second starter](./starter.json). You can also import a local JSON script.
3. **Design** sets the aspect ratio, theme, captions and branding. Choose Nox Violet, Apple Dark, Editorial Warm or Cyber Clean. The original [character portrait](./public/brand/nox.png) is stored locally. An SVG outline shapes the opening artwork and a separate headphone-cat mark appears in the header and outro.
4. **Text** edits a scene. Click a scene to jump to it, double-click to edit it, or use its menu to move, duplicate or remove it. Set **Artwork** in the opening scene. **Project & brand** changes the title, channel, series, episode and logo. Use `**emphasis**` for accented words. Click outside a text field to apply changes.
5. **Audio** selects the music, narration, fades and effect levels. Put your own tracks in `public/audio/`, then reload. The two 38-second stories use a shared synthetic Mandarin voice and a new recording for the words “关注夜喵”. Their speech is prerecorded. Wording changes do not create a new recording.
6. **Save** lets you download JSON or write to `script.json`. Drafts are local to your browser and project directory. Previous file contents are backed up to `.cache/nox-history/`. When the disk copy changes during an edit, download the draft before reloading the file. An idle editor with no pending draft follows changes to the file.
7. **Export** renders the current edit to a unique directory under `out/nox/`. You can keep editing the next version while a snapshot renders. Select **Both formats** to render twice. Turn off **Burn in captions** to keep the image clean. Each captioned video also gets an SRT. The camera button saves the current frame as PNG.

Press Space to toggle playback, use the arrow keys to step a frame, or hold Shift to jump one second. Ctrl+S opens Save. Ctrl+Z and Ctrl+Y undo and redo. Use Command on macOS.

## Scripts and rendering

For an English project, copy the [English preset](./presets/nox.en.json) to the root as `script.json`, change `$schema` to `./script.schema.json`, then edit the text. The UI’s Save command handles this path automatically. The CLI reads the on-disk script. Browser drafts only affect the editor’s Export button until saved.

| Task | Command |
| --- | --- |
| Render the saved script in both formats | `npm run render:both` |
| Render one format | `npm run render:vertical` or `npm run render:horizontal` |
| Render the English and Chinese Nox demos in both formats | `npm run render:nox` |
| Render both Mandarin explainers | `npm run render:examples` |
| Render the starter in both formats | `npm run render:starter` |
| Export two cover images | `npm run still -- --at 1.7 --format both --no-subtitles` |
| Make a half-size preview with no narration | `npm run render -- --draft --no-voice` |
| Batch render a folder of scripts | `npm run render -- --dir season --format both --out out/season` |
| Open the native Remotion Studio interface | `npm run studio` |
| Check types, run tests and validate scripts | `npm run check` |
| Build the editor and Remotion bundle | `npm run build` |

CLI output defaults to `out/`. The starter and Mandarin example commands use `out/episodes/`. Use `--out out/version2` to keep earlier renders. The CLI replaces matching filenames. H.264 video uses BT.709 with AAC audio at 48 kHz. To render on another machine, allow Remotion to download a browser on first use or set `REMOTION_BROWSER_EXECUTABLE` to a compatible local executable.

### What belongs in a script?

- Choose `format` from `horizontal` or `vertical`. Theme IDs are `nox-violet`, `apple-dark`, `editorial-warm` and `cyber-clean`. Set `logo` to `nox`, `iris` or `none`. A scene’s `art` can be `nox`, `chip`, `coin` or `orbit`.
- Sequence `title`, `stat`, `compare`, `timeline`, `quote` and `outro` in any order. Repeat as needed. The [JSON Schema](./script.schema.json) lists the fields for each type. Use the editor’s **Edit script JSON** for full control.
- Set root `duration` to 30, 45 or 60 to divide time between flexible scenes. A scene with an explicit duration keeps that duration. If all scenes have a fixed duration, omit the total or make it equal the sum.
- Use an array of strings for automatic caption timing. Include `\n` for a deliberate line break. Use `{"start":0.3,"end":2.6,"text":"Find the beat."}` in a scene’s `captions` array for exact local timing. A top-level caption array uses absolute seconds and takes precedence over scene captions.
- Audio paths are relative to `public/`. Set `audio.voiceover` or `audio.music` to `null` to remove the corresponding track. Set `audio.sfx` to 0 to disable the built-in whoosh and pop.

The [native Studio](http://localhost:3210/Film) keeps Remotion’s own controls. The bilingual editor uses [Player](https://www.remotion.dev/docs/player/player) and [Thumbnail](https://www.remotion.dev/docs/player/thumbnail). See the [Chinese guide](./README.md) for complete examples, data notes, font details and maintenance commands. Review the [Remotion license](https://www.remotion.dev/license) and rights to third-party media before distributing work.

## NOX brand and copyright notice

Click the black cat or **Nox Motion** in the upper-left corner of the editor to open **About Nox Motion** and read this notice.

© 2026–2027 NOX. This original work is part of the NOX personal brand series. You may not repackage it under the NOX name or distribute it commercially without permission.


The notice above applies to branding and media, not the MIT-licensed code. See [scope](BRAND-RIGHTS.md).
