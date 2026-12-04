# Climb Trainer

An installable web app for climbing training. No build step, no server; data stays on your device.

## Put it on GitHub Pages
1. Create a new repository, e.g. `climb-trainer` (Pages on a free account needs it to be public).
2. Put every file from this folder in the repository root:

       git init -b main
       git add .
       git commit -m "Climb Trainer"
       git remote add origin https://github.com/YOUR-USERNAME/climb-trainer.git
       git push -u origin main

3. On GitHub: Settings > Pages > Deploy from a branch > `main`, folder `/ (root)` > Save.
4. After a minute or two, open `https://YOUR-USERNAME.github.io/climb-trainer/` in Safari on your iPhone.
5. Share > Add to Home Screen. Use the home screen icon from then on (its data is separate from the Safari tab).

## Updating
Edit the files, raise the version number (`climb-v2` to `climb-v3`) in `sw.js`, commit and push. Close and reopen the app (twice if needed).

## Files
- `data.js` - your exercises and session templates
- `art.js` - the exercise drawings
- `*.woff2` - Big Shoulders Display and Archivo fonts (SIL Open Font License)
- `rehab.js` - injury areas and rehab exercises
- `app.js` - app logic. `REP_IDS` lists exercises measured in reps (others are seconds); `TEMPLATE_PICKS` sets which exercises each template starts with
- `index.html`, `styles.css` - page and styling
- `sw.js`, `manifest.webmanifest`, icons - offline and home screen support

## iPhone notes
- The timer pauses if you switch apps or lock the phone, so hangs you didn't do aren't logged.
- If you hear no beeps, check the silent switch and volume.
- Export a backup from Settings now and then; clearing website data erases the log.
