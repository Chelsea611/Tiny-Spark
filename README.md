# Tiny Spark

**Every small step counts.**

Tiny Spark is a gentle, ADHD-friendly personal space for getting started, noticing effort, learning, and reflecting. It helps you turn an overwhelming task into a small action, use a familiar starting ritual, focus for a manageable time, and recognize what you have already done. Rest and everyday joy do not need to be earned.

This folder contains the complete English local edition. The interface, prompts, default tasks, templates, messages, accessibility labels, dates, and backup filenames are in English. It runs entirely in your browser, with no account, backend, API key, paid service, build step, or package installation required. All app assets are included; it does not fetch online fonts or other external assets.

## What you can do

- **Check in with yourself:** notice your mood and physical needs, and choose a little joy for the day. Every step can be skipped.
- **Today’s Steps:** add or edit small tasks, use editable templates, choose your energy level, and collect sparks when tasks are completed. Unfinished tasks carry over to the next day.
- **Done list:** record things you have already done, including actions that were never on your task list.
- **Starting Ritual:** choose three simple preparation actions and begin a short focus session.
- **Focus timer:** choose 2, 5, 15, or 25 minutes; pause or resume; stop when you need to; and leave a starting point for next time. Sessions never automatically start another round.
- **Rewards and sound:** set a small daily challenge, enjoy an optional reward break, and turn locally generated rain sounds or completion chimes on or off.
- **Learning Lab:** explore a topic by writing, drawing, and explaining it. Notes and drawings save locally.
- **Thinking toolkit:** use four questions to separate facts from guesses and turn a next experiment into a task.
- **Reflect & Appreciate:** save encouragement, a short reflection, gratitude, and a text card you can choose to share.
- **My Garden:** see completed steps and focus time, and save a personal reason and habit cue. There is no streak penalty for resting.
- **Preferences & Data:** use Simple Mode, adjust motion and sound, and export or import a backup.

Tiny Spark is a personal planning and journaling tool. It does not provide diagnosis or treatment.

## Open locally

### Quick preview: open the HTML file

Double-click `index.html`, or right-click it and choose **Open With → your web browser**. Keep `app.js`, `care.js`, and `styles.css` beside it.

The app is buildless and can load from a local file. Browser policies for storage and clipboard access under `file://` vary. For regular use and reliable testing, use the local server below.

### Recommended: start the local server

You need **Python 3**, with no additional Python packages. Check it in Terminal:

```sh
python3 --version
```

On this Mac, open Terminal and run:

```sh
cd "$HOME/Desktop/微光"
python3 serve.py
```

The script serves this folder at **http://127.0.0.1:4177/** and opens it in your default browser. Keep Terminal open while using the site. Press **Control+C** in Terminal to stop the server. Stopping it does not erase saved records.

You can also double-click **Start Tiny Spark.command** in Finder. If macOS does not allow the launcher to run, use the Terminal commands above.

To start without opening a browser automatically:

```sh
python3 serve.py --no-browser
```

An equivalent command, using Python’s built-in server directly:

```sh
python3 -m http.server 4177 --bind 127.0.0.1
```

Then open **http://127.0.0.1:4177/** yourself. The server only listens on this computer; an internet connection is not needed.

If the port is already in use, stop the earlier server or run:

```sh
python3 serve.py --port 4178
```

Use the same browser, profile, address, and port each time to return to the same records. `localhost`, `127.0.0.1`, a different port, the hosted site, and `file://` are separate storage locations. Changing the address can make records appear absent; export/import moves them between locations.

## A simple daily flow

1. Open the site and check in, or choose **Skip for now**.
2. Add one small step, or choose a **List template** and edit it.
3. Start a ritual or a short timer. You can stop at any time.
4. Mark the step complete, or add an unplanned action to the Done list.
5. Wrap up the session and optionally leave an easy place to begin next time.
6. Save one kind observation or reflection. Rest when you need to.

## Where records are stored

Records are saved in **this browser’s localStorage**, under `tiny-spark-v1`. They are not written into this folder, uploaded, or automatically synchronized. Copying the website folder to another computer does not copy your records. Private browsing may discard records when closed, and clearing site data removes them.

Use **Preferences & Data → Export backup** to download a JSON backup. Use **Import backup** to restore it. Restoring replaces the records at the current browser address, so export first if you want to keep them. Backups larger than 8 MB are rejected. Import resets the active timer; review it before starting another session.

To bring records from the original hosted Tiny Spark site into this local edition, export there first, open the local edition, then import the JSON file. The version-1 backup format is retained. Your own saved words remain as written, including any Chinese entries; translating the app does not rewrite personal notes.

The source package contains app defaults and no personal browser records.

## Test the app

### Manual browser smoke test

Use a separate browser profile or private window for disposable test data. Do not replace your normal records with a test backup.

| Check | Action | Expected result |
| --- | --- | --- |
| Check-in | Choose a mood, continue through the three steps, add a little joy, and save | The home page shows your check-in and joy; skipping also works |
| Tasks | Add a task, edit its title/category/duration, then mark it complete | The task updates, the count increases once, and a celebration appears |
| Templates | Add a template twice | New items are added once; duplicates are skipped |
| Done list | Add an unplanned completed action | It appears in the Done list and reflections |
| Timer | Start 2 minutes, pause, resume, then choose Stop for now | The countdown pauses, resumes, and opens a wrap-up; focus time is retained |
| Timer expiry | Let a 2-minute timer finish | It stops at zero and offers a wrap-up; it does not start another session |
| Wrap-up | Write a next starting point, close the dialog, reopen it, then save | The draft is retained, and the saved cue appears on the home page |
| Rewards | Complete the challenge target and claim the reward | The reward can be enjoyed with or without a break timer |
| Learning | Write a topic and notes, draw on the canvas, navigate away and return | Notes, checkboxes, and drawing remain |
| Reflection | Save appreciation, reflection, and gratitude | The entries appear in your personal notes |
| Reload | Refresh, skip the check-in, and inspect your records | Tasks, notes, and preferences remain at the same browser address |
| Backup | Export; in a separate test profile, import that file and confirm restore | Saved records reappear; a malformed file leaves current records unchanged |
| Small screen | Narrow the browser to around 390 px and open each page and dialog | Text wraps, controls remain reachable, and the page has no horizontal overflow |
| Offline assets | After starting the local server, disconnect from the internet and refresh | The app and all local assets still load |

After changing source files, refresh the browser. If it shows an old version, use a hard refresh (**Command+Shift+R** on Mac browsers).

### Automated core checks (optional)

You only need **Node.js 18 or newer** for these checks. Node is not needed to use the app, and no npm install is required. From this folder, run:

```sh
node --check app.js
node --check care.js
node tests/core.cjs
```

A successful run exits with code 0 and prints `PASS`. The tests use an isolated in-memory browser stub and a simulated clock. They do not open your browser, wait for real timers, or change your personal records.

Coverage includes pause/resume, exact and overdue timer expiry, no double-counted focus time, break timers, single task completion credit, reward state, next-day task carryover, cross-day check-ins and wrap-ups, draft recovery, duplicate Done notes, backup validation, and escaped user input. Static checks also verify English source text, metadata, and local assets. Browser smoke testing is still needed for layout, canvas, audio, clipboard permissions, and actual downloads.

## Files and editing

```text
index.html                 App shell, navigation, metadata, and local asset links
styles.css                 Original visual design, responsive layout, English copy adjustments
app.js                     Tasks, timers, learning, reflections, garden, settings, backups
care.js                    Check-ins, daily joy, Done list, and session wrap-up
serve.py                   Optional Python local server and browser launcher
Start Tiny Spark.command   Optional Mac launcher
tests/core.cjs             Dependency-free automated behavior and source checks
README.md                  This guide
```

Edit the files directly, save, and refresh. There is no compilation step. Keep the four website files together if you move or share the app. No deployment configuration or hosting credentials are needed for this local edition.

## Troubleshooting

- **Blank page:** confirm the four website files are together, use the local server, and check the browser developer console for errors.
- **Records appear missing:** check the browser profile, hostname, and port before importing a backup. Website source files do not contain your records.
- **Storage warning:** export a backup before closing. Check whether storage is disabled or full; large drawings may use more browser storage.
- **No sound:** rain sounds and chimes are optional. Interact with a button first and check browser/system audio settings.
- **Copy card unavailable:** the app offers text you can select and copy manually.
- **Timer while the browser is closed:** there is no background notification service. On returning, an overdue timer settles and stops; the next round does not start by itself.
- **No Python:** opening `index.html` is the quickest preview. Install Python 3 from its official distribution if you want the server workflow.
