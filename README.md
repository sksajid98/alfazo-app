# Alfazo: guide for the team

Alfazo runs completely on your own Mac. Your videos are never uploaded. Anyone with the link can install it, no account needed.
Nothing about you, your Mac or your videos is sent to anyone.

## What you need

- A Mac with an Apple chip (M1 or newer) and macOS 14 or newer
- An administrator account on that Mac
- 30 GB of free space and a good internet connection

## Try it first, without installing

Open the **Terminal** app on your Mac, paste this line and press Return:

    curl -fsSL https://github.com/sksajid98/alfazo-app/releases/download/installer-1/try.sh | bash

Alfazo opens in your browser and runs only on your Mac. No password is needed. The first time takes several minutes and needs
15 GB of free space; the first captions also download the speech model (3 GB). To open it again, paste the same line.
To stop it, press Control-C in Terminal. To remove it, delete the folder **AlfazoTry** in your home folder.

## Install (once, 30 to 60 minutes, mostly downloads)

1. Open the **Terminal** app on your Mac (press Command-Space, type Terminal, press Return).
2. Paste this line and press Return:

    curl -fsSL https://github.com/sksajid98/alfazo-app/releases/download/installer-1/install.sh | bash

3. It may ask for the password of your Mac (nothing appears while you type; that is normal).
4. Keep the Mac plugged in and the lid open. Alfazo opens in the browser when it is ready, and is in your **Applications** folder.

If it stops half way, paste the same line again. It continues where it stopped.

**"Alfazo" Not Opened, Apple could not verify…** This message only comes with the app from **Alfazo.zip**, because the browser marks
it as downloaded. Click **Done** (not Move to Bin) and use the line above instead. Or open **System Settings > Privacy & Security**,
scroll down, and click **Open Anyway** next to Alfazo.

## Premiere Pro and After Effects plugin

**You do not have to copy or paste anything.** Alfazo puts the plugin in the right folder by itself, for both programs, and
keeps it up to date.

1. Install Alfazo first (above). Then quit Premiere Pro or After Effects completely and open it again.
2. Choose **Window > Extensions > Alfazo**.
3. A green dot at the top means it is connected. If it says Alfazo isn't running, click **Start Alfazo**.

The plugin has three tabs:

- **Captions:** select a clip in the timeline, click **Use selected clip**, choose the language and style, switch on what you
  need, then **Make captions**. When it is ready, click **Import**: the captions land on the track above your clip.
- **Whole sequence or composition:** open it, then click **Use whole sequence** (After Effects: **Use whole comp**).
  Alfazo first makes a video of it, and the program does not react until that is done. The captions go on top, in that same sequence.
  Set In and Out points (After Effects: the work area) to caption only that part.
- **My projects:** captions you edited in Alfazo. Select the clip in the timeline, choose the project, click **Import captions**.
- **Clips:** makes short clips from a long video.

The plugin is not in the menu? In Alfazo, click **Updates** at the bottom left, then **Install the panel**, and restart the program.

To check that it is there: in Finder choose **Go > Go to Folder** and paste

    ~/Library/Application Support/Adobe/CEP/extensions/Alfazo

This one folder serves both Premiere Pro and After Effects. Please do not copy the folder from another Mac: it holds a key
that only fits the Mac it was made on. Use **Install the panel** instead.

## Every day

Open Alfazo from Applications. It opens in your browser.

## Caption a video

1. Open **Captioner** and drop your video. **Prepare your video** opens.
2. Choose the language that is spoken. For Hindi and other Indian languages, also choose the letters: their own, or English letters (Roman).
3. If you need it, switch on **Translate**, **Clean up the sound** or **Add emojis**, or add your own `.srt` or `.vtt` transcript.
4. Click **Generate captions**. The editor opens when they are ready.
5. Under **Styles**, pick a style.

**Change one word:** click it, in the list, on the timeline or on the video. The **Text** panel opens on the right.
**Word** changes that word, **Caption** the whole caption, **All** every caption. You can set font, weight, size (20 to 300 %),
colour, shadow, border and glow, and also emphasize, spotlight, emoji, entrance and time. Press Esc to close it.

**Change everything at once:** open **Edit** at the top of **Words**. Choose **All words**, **Emphasized** or **Normal**. Captions
too big? Make **Size** smaller there; the lines fit themselves again. Switching off shadow, border or glow there takes it away
from all those words. A setting made for one word wins over a setting for all words.

**Emphasize:** click a word and press E. **Emphasize for me** picks words by itself.

## Export

Click **Export** and switch on only what you need; nothing else is made. The size of each file is shown before you start.
**Replace my last export** deletes the older files of this project after the new ones are ready, so they do not fill your Mac.

## One project for each video

All changes stay in one project. When you add a video you already have, Alfazo offers **Open my project** or **Make a copy**.
A copy uses the same video, so it takes almost no space. The three dots on a project have **Rename**, **Make a copy**,
**Clear exported files** and **Delete**.

## Best captions

- Choose the spoken language yourself instead of **Auto detect**. Use **Hinglish** when Hindi and English are mixed.
- Leave the speech model on **Best for this language**.
- For Reels, TikTok or Shorts, choose the app under **Safe zone**. A warning shows when its buttons would cover a caption.
- Read the captions once before you export. English, Hindi and Hinglish need few corrections; Tamil, Telugu and fast Bengali need more.

## Your files

A video you drop into Alfazo is kept with its results, in `Alfazo/out/<project name>/source` in your home folder.
A video you pick from the Premiere Pro or After Effects panel stays where it is.

**Delete old projects:** open **Projects**, click the three dots on a project, then **Delete**. For several, click **Select**, choose them
(or **Select all**), then **Delete**. They go to the Trash of your Mac, so you can bring them back until you empty it.
Empty the Trash to get the space back.

## Updates

When there is a new version, a bar appears at the bottom of Alfazo and of the Premiere Pro / After Effects panel:
for example **Alfazo v1.4 is ready**. Click **Update**. Alfazo gets the new version, checks it and starts again by itself, and the panel
is updated with it.

If you do nothing, Alfazo installs updates when it starts and after 15 minutes without use, never while a video is running.
Your projects, styles, fonts, brand kit, B-roll and music are kept. If a new version does not work on your Mac, the old one is
put back.

Your number is at the bottom left in Alfazo and next to the name in the panel.

## Safety

- Alfazo answers only the Mac it runs on. Nobody on your network or the internet can open it, and other websites are refused.
- Every version is signed by its owner. A version that somebody else made or changed is refused, also if it is on GitHub.
- Program files that were changed or damaged on your Mac are put back from the signed version when Alfazo starts.

## If something goes wrong

| What you see | What to do |
|---|---|
| "Not installed from GitHub" or "no link to GitHub" on the Updates page | Paste the line you started with (try or install) in Terminal once. After that, updates arrive by themselves |
| "GitHub refused access" on the Updates page | You have an older, private copy. Tell the person who looks after Alfazo |
| "not signed by" the owner | The version was refused for your safety. Tell the person who looks after Alfazo |
| Alfazo did not start | Send the file Alfazo.log from the folder Library/Logs |
| "An older Alfazo is still running" or "not found: /api/sequence" in the panel | Close every Terminal window that runs Alfazo, or restart the Mac. Then open Alfazo again |
| The panel is not in the Extensions menu | In Alfazo: **Updates** > **Install the panel**. Then quit the program completely and open it again |
