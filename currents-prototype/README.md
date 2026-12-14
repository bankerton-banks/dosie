# Dosie (prototype)

A clickable prototype of the final screens (pages 7–16 of `working file/currents.pdf`). It has no backend.

## Open it
- In VS Code, right-click `index.html` and choose "Open with Live Server". Or run `npx serve` or `python3 -m http.server` in this folder and open the address it prints.
- It opens on a fake iPhone 16 lock screen. The Dosie notification comes in, a fake finger taps it, and the app opens on the reminder screen.
- Press **R**, or click **Play notification**, to run it again. Press **H** to outline every tappable area.
- Tap the bar at the bottom of the lock screen to unlock to the home screen. In the app, the bottom bar also goes to the home screen. Tap the Dosie icon there to open the app on Home.
- Jump to a screen with a hash, for example `index.html#home` or `index.html#chat`.

## Where things are
- `assets/screens/*.jpg`: each screen exported at 3× from the PDF. The nav bar is taken out of every screen. One shared nav bar sits on top in the same place on all of them (`.navbar` in the CSS sets its position).
- `assets/nav-icons.svg`: the nav icons from the PDF. The pink circle behind the current tab is drawn in CSS (`.nav-on`).
- Day overview sits 20pt lower than in Figma so its header clears the Dynamic Island (`top: 20` in `SCREENS`).
- `js/app.js`:
  - `SCREENS` lists every screen and its tap areas as `[x0, y0, x1, y1, target]` in Figma points.
  - The home screen apps are in the `apps` list.
  - The intro timing is in `playIntro()`.
- `css/styles.css`: the phone frame, the iOS lock and home screens and the notification styling.

## Medication profile pages
- Swipe sideways (or drag with the mouse, tap the dots, or press ← →) to move between Lamotrigine and Sertraline.
- The pages are listed in `pages:` on the `profile` entry in `SCREENS`. To add another medication, export its frame at 3× (1179 × 2556), save it in `assets/screens/` and add the file name to that list.
- The Sertraline row in Medication Supply on Home opens straight to the Sertraline page.

## Live chat

The Dr. Park chat is typeable. Type in the message field and press Return or Send: your bubble appears, Dr. Park shows typing dots, then replies. Replies are canned. Mentioning a refill or side effects gets a matching answer. Edit `REPLIES` and `replyFor()` in `js/app.js` to change them. Messages reset when the page reloads.

## Common edits
- **Wallpaper:** save an image as `assets/wallpaper.jpg` and it replaces the grey gradient.
- **Notification icon animation:** the pill flips in CSS (`@keyframes pillFlip`). To use your own GIF or MP4, see the comment near the top of `js/app.js`.
- **Updated design:** re-export the page from Figma at 3× and overwrite the jpg with the same name.
