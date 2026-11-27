# Oak Grove Christian Church App

A free, installable phone app (PWA) for Oak Grove Christian Church. It has:

- **Sermons:** the latest message with audio or video, plus your notes below it
- **Prayer Request form**
- **Prayer List**
- **Events:** past events hide themselves, and each event has an "Add to My Calendar" button
- **Give:** opens your Church Center giving pop-up

What's new in the redesign:

- **A download page.** The address people visit (like app.ogcctn.church) opens a page that shows the app and walks them through installing it on iPhone, Android or a computer, with an Install button where the browser supports one and a QR code for computers. The app itself lives at `app.html`, and the installed app opens straight into it.

- **Animated intro.** The orange OG draws itself as one continuous stroke, "Oak Grove" rises in, and an orange curtain lifts to show the app. It plays once each time someone opens the app (tap to skip). On phones set to "Reduce motion" it shows the logo briefly instead.
- **Live countdown on Home** to the next gathering. It switches to "Happening now" while a service is going on.
- **Custom sermon player.** Skip back 15 seconds or forward 30, change speed, and pick up where you left off.
- **Fill-in-the-blank notes.** Any `________` in your notes becomes a box people can type in. Answers save on their phone.
- **Text size buttons** on sermon notes, and **"I prayed"** and **"Amen"** buttons on the prayer list. All are saved only on that phone.
- **Praises have their own section** on the prayer list, below the prayer requests.
- **Events from ogcctn.church show up automatically.** Every morning GitHub copies upcoming events from the website's Upcoming Events page into the app (see section 5).

**Cost: $0.** The app is hosted on GitHub Pages and prayer requests go to a Google Form. There is no server, database or monthly bill.

---

## 1. Put it online (one time, about 10 minutes)

1. Sign in to GitHub and create a new repository named **`ogcc-app`**. Make it **Public**, because free GitHub Pages needs a public repository.
   - **Using a church account instead of your personal one:** first create a free organization (your profile picture → **Your organizations** → **New organization** → **Free**), for example `oakgrovecc`. When you create the repository, choose that organization in the **Owner** menu. You sign in with your own GitHub login, and you can add other staff to the organization later.
2. Upload the files:
   - **Easiest:** on the new repository page, click **"uploading an existing file"** and drag in *everything inside* this folder. Include the `.nojekyll` file; on a Mac, press `Cmd+Shift+.` in Finder to see hidden files.
   - **Or in VS Code:** open this folder, then go to Source Control → **Publish to GitHub**.
3. In the repository, go to **Settings → Pages**. Under "Branch", choose **`main`** and **`/ (root)`**, then click **Save**.
4. After about a minute the app is live at `https://YOUR-GITHUB-NAME.github.io/ogcc-app/` (or `https://YOUR-ORGANIZATION.github.io/ogcc-app/`).

**Optional: use your own address**, like `app.ogcctn.church`:
1. In **Settings → Pages → Custom domain**, enter `app.ogcctn.church`.
2. Wherever your domain's DNS is managed, add a **CNAME** record: name `app`, value `YOUR-GITHUB-NAME.github.io`.

Both steps are free.

## 2. How people install it

Share the link (bulletin, Facebook, a QR code on a slide).

- **iPhone:** open the link in **Safari**, tap **Share**, then **Add to Home Screen**.
- **Android:** open it in **Chrome** and tap **Install** in the banner, or use ⋮ → **Add to Home screen**.

It opens full-screen with your icon, like any other app. When you publish a change, people get it the next time they open the app.

---

## 3. Weekly updates

You can edit files two ways:

- **On your computer:** edit in VS Code, then Commit and Push.
- **On your phone:** open the file on github.com, tap ✏️, then **Commit changes**.

Either way, changes go live in about a minute.

### Add a sermon

1. Open **`content/sermons.json`**.
2. Copy the block between `{` and `}`, paste it at the top of the list, and add a comma between blocks:

```json
{
  "id": "2026-11-08",
  "title": "Sermon Title",
  "date": "2026-11-08",
  "speaker": "Pastor Name",
  "scripture": "John 3:16-21",
  "series": "",
  "audio": "https://archive.org/download/ogcc-2026-11-08/sermon.mp3",
  "youtube": "",
  "notesFile": "content/notes/2026-11-08.md"
},
```

- `id`: any unique word with no spaces. Using the date is easiest.
- `date`: always `YYYY-MM-DD`. The newest date becomes the "Latest Sermon" block.
- `audio` and `youtube`: fill in one or both. You can paste a full YouTube link into `youtube`.
- `series`: optional. It shows as a small orange label.
- `image`: optional. Add `"image": "https://..."` for a series graphic.

**Where to keep sermon audio for free:**

| Option | How |
|---|---|
| **YouTube** (easiest if you already stream to @ogcctn) | Paste the video link into `"youtube"` and leave `"audio"` empty. |
| **Internet Archive** (archive.org, free, unlimited) | Upload the MP3 at archive.org/upload. Open the item, right-click the **VBR MP3** download link, copy it, and paste it into `"audio"`. |
| **This repository** | Put the MP3 in the `audio/` folder and use `"audio": "audio/2026-11-08.mp3"`. Export it as *mono, 64 kbps* (about 20 MB for 45 minutes); GitHub allows up to 100 MB per file and about 1 GB in total. This works for a while, but Archive is better long-term. |

### Write sermon notes

Create a new file, such as `content/notes/2026-11-08.md`, and type normally. These simple marks add formatting:

```
## Big heading
### Smaller orange heading
**bold**   *italic*
- bullet point
1. numbered point
> A quoted Bible verse
[Link text](https://www.biblegateway.com/...)
```

Leave a blank line between paragraphs. Fill-in-the-blank lines like `________` work too.

### Add an event — `content/events.json`

```json
{
  "title": "Church Picnic",
  "date": "2026-06-14",
  "time": "12:30 PM",
  "endTime": "3:00 PM",
  "location": "Fellowship Hall",
  "description": "Bring a side dish!",
  "image": "",
  "link": "",
  "linkText": ""
},
```

- Events disappear once their date has passed, so you never need to delete old ones (you can if you want).
- For a multi-day event, add `"endDate": "2026-06-16"`.
- `link` can point to a Church Center sign-up form. The button text comes from `linkText`.
- The next upcoming event shows as a "Next Up" block on the home screen.

### Update the prayer list — `content/prayers.json`

`"Praise"` entries show in the Praises section, and `"Prayer"` entries show under Prayer requests.

```json
{ "name": "The Smith Family", "type": "Prayer", "date": "2026-11-03", "request": "Healing after surgery." },
{ "name": "Anonymous", "type": "Praise", "date": "2026-11-01", "request": "A new job!" },
```

`type` is `"Prayer"` or `"Praise"`. Delete entries when they're no longer needed.

> ⚠️ **Privacy:** this file and the app are public. Anyone with the link can read the prayer list, and on a free plan the GitHub repository is public too. Only post requests people chose to share ("Public" or "Anonymous" on the form). Use first names or "family" wording, and leave out sensitive medical details.

---

## 4. Connect the Prayer Request form (one time, about 15 minutes, free)

Requests go into a Google Form you own, and Google can email you each one. Until you finish this, the app sends people to the prayer form on ogcctn.church instead.

1. Go to **forms.google.com** and create a blank form called "OGCC Prayer Requests". Add these questions, spelling the choices **exactly** as shown:

   | Question | Type | Choices |
   |---|---|---|
   | Name | Short answer | |
   | Email | Short answer | |
   | Phone | Short answer | |
   | Share this | Multiple choice | `Public` · `Anonymous` · `Don't Share` |
   | Type | Multiple choice | `Prayer Request` · `Praise Report` |
   | Prayer Request | Paragraph | |

   Don't mark any question as "Required" in Google; the app checks the fields itself. In **Settings → Responses**, make sure sign-in is **not** required.

2. Turn on email alerts: on the **Responses** tab, click ⋮ → **Get email notifications for new responses**.
3. Get the field codes:
   1. Click ⋮ → **Get pre-filled link**.
   2. Type a letter in each text box and pick any choice in each multiple-choice question.
   3. Click **Get link** → **Copy link**, and paste the link into a note.

   It looks like this:
   ```
   https://docs.google.com/forms/d/e/1FAIpQLSe...XYZ/viewform?usp=pp_url&entry.111111=a&entry.222222=b&...
   ```
   - The part between `/d/e/` and `/viewform` is your **form ID**.
   - Each `entry.123456` belongs to one question, in the order you made them.
4. Open **`js/config.js`** and fill in the values:
   ```js
   prayerForm: {
     googleFormId: "1FAIpQLSe...XYZ",
     fields: {
       name:    "entry.111111",
       email:   "entry.222222",
       phone:   "entry.333333",
       share:   "entry.444444",
       type:    "entry.555555",
       request: "entry.666666"
     },
   ```
5. Push the change, send yourself a test request from the app, and check the **Responses** tab.

To move requests onto the Prayer List, copy the ones marked Public or Anonymous into `content/prayers.json`.

---

## 5. Events from the website (automatic)

The file `.github/workflows/website-events.yml` tells GitHub to run `tools/import_website_events.py` every morning. It reads every event page on ogcctn.church (from the site's event list, even events the Upcoming Events page doesn't show) and saves the upcoming ones to `content/events-website.json`. The app shows them next to the events you add yourself in `content/events.json`. If both lists have an event with the same name on the same day, yours wins.

- **Turn it on:** upload the `.github` and `tools` folders with everything else. On the repository's **Actions** tab, click **Enable workflows** if GitHub asks.
- **Run it now:** **Actions** → **Copy events from the website** → **Run workflow**.
- **Using a Church Center calendar instead:** paste its public calendar feed link (ends in `.ics`) into `ICS_URL` in the workflow file.
- **Don't edit `content/events-website.json`.** It's replaced on every run.
- GitHub pauses scheduled jobs in a repository with no commits for 60 days. Any update you make (or a run from the Actions tab) wakes it up.

## 6. Customize

Everything is in **`js/config.js`**:

- **Church info:** name, service times, address and links. Each service has a `day` number (0 = Sunday, 3 = Wednesday) that drives the countdown on Home.
- **Photos:** `heroImage`, `sermonImage` and `findUsImage` point to files in `images/`. Save a new photo there (about 1400px wide) and change the file name.
- **Home-screen blocks:** reorder, add or remove them in the `tiles` list. Each block has:
  - `style`: `orange`, `dark`, `gray` or `light`
  - `size`: `"wide"` for a full-width block (an odd last block goes wide on its own)
  - `link`: a page in the app such as `#/events`, any `https://` link, `give`, or `maps`
  - `image`: optional, puts a photo behind the block
- **Logo:** `images/og-orange.png` (used by the intro) and `images/og-white.png` (top bar). Both come from your OG_PNG files.
- **App icon:** the files in `icons/` are your orange OG on charcoal. To change them, keep the same sizes and file names: 192×192, 512×512, a 512×512 "maskable" version with extra padding, and 180×180 for iPhone.
- **Church Center calendar:** if you start using Planning Center Calendar, put the public calendar link in `calendarUrl` and a "Full Church Calendar" button appears.

Colors (orange `#eb4825` and the charcoal family) and fonts (Bebas Neue and Inter) match ogcctn.church. They're set at the top of `css/styles.css`.

**Seeing the intro again while testing:** it plays once per visit. Close the tab and reopen it, or open the app in a private window.

## Preview on your computer

In VS Code, install the **Live Server** extension, right-click `index.html`, and choose **Open with Live Server**. Opening the file directly by double-clicking won't load the content.

## Files

```
index.html             download page (what people see first)
app.html               the app itself
css/site.css  js/site.js   download page styles and script
screens/               app screenshots for the download page and install screen
js/config.js           ← your settings and home-screen blocks
js/intro.js            opening animation (no need to edit)
js/app.js              app logic (no need to edit)
css/styles.css         colors and layout
content/sermons.json   ← sermons
content/notes/*.md     ← sermon notes
content/events.json    ← events you add
content/events-website.json  events copied from ogcctn.church (automatic, don't edit)
content/prayers.json   ← prayer list
manifest.webmanifest   app name and icon for installing
sw.js                  offline support
tools/                 the website events importer
.github/workflows/     the daily job that runs it
icons/                 app icons
images/                photos and logos used by the app
audio/                 optional sermon audio you host yourself
```
