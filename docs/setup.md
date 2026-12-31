# Setup

How the app reaches <https://levkobe.github.io/notinger/>, and how to turn on the Google Drive backup. You do each part once.

## 1. Deployment

A push to `main` runs the tests, builds the app and publishes it (`.github/workflows/deploy.yml`).

It installs the library from GitHub Packages, so the package has to let this repository in: open [the package's settings](https://github.com/users/LevkoBe/packages/npm/c7one-dev/settings) → *Manage Actions access* → *Add repository* → `notinger`, role *Read*. Without it, the step "Install app deps" fails.

To run it again: *Actions* → *Deploy Notinger to GitHub Pages* → *Run workflow*.

## 2. Google Drive backup

Without these steps the app works, and the Drive part doesn't show.

1. In the [Google Cloud Console](https://console.cloud.google.com/), create a **new project** called Notinger. Don't reuse the one of Reward System: apps in one project see each other's files.
2. *APIs & Services* → *Library* → **Google Drive API** → *Enable*.
3. *Google Auth Platform* → *Get started*: app name `Notinger`, your email, audience **External**.
4. *Branding*: home page `https://levkobe.github.io/notinger/`, privacy policy `https://levkobe.github.io/notinger/privacy.html`.
5. *Data access* → *Add or remove scopes*: `openid`, `.../auth/userinfo.email`, `.../auth/drive.file`. None of them is sensitive.
6. *Audience* → **Publish app**. Otherwise only the test users you list can sign in.
7. *Clients* → *Create client* → type **Web application**. *Authorized JavaScript origins*, exactly these two:
   - `https://levkobe.github.io`
   - `http://localhost:7412`

   Redirect URIs stay empty.
8. Copy the **client ID** (it ends with `.apps.googleusercontent.com`). It isn't a secret: every visitor's browser sees it. The client *secret* isn't needed; don't copy it anywhere.
9. In this repository on GitHub: *Settings* → *Secrets and variables* → *Actions* → the **Variables** tab → *New repository variable*: name `VITE_GOOGLE_CLIENT_ID`, value the client ID. Then run the workflow again.
10. For the local version, put the same line into `notinger/.env`, which git ignores: `VITE_GOOGLE_CLIENT_ID=….apps.googleusercontent.com`. Then build again.

**Check:** open *Storage and backup* (the disk icon) → *Sign in with Google*. It says "Everything is saved", and a folder `Notinger` with one file is in your Drive.

A new origin can take a few minutes, sometimes hours, to work. Until then Google shows `origin_mismatch`.

## What it costs

Nothing. Limits per minute, all far away for one person:

| | Limit | What Notinger uses |
| --- | --- | --- |
| Drive API, per person | 325,000 quota units a minute | about 200 per save |
| Drive storage | 15 GB, shared with Gmail and Photos | up to 14 files per device, each about 1.2 MB per 1,000 notes, plus the copies kept before replacing |
| GitHub Pages | 1 GB site, about 100 GB of traffic a month | a few MB per first visit |

The page *Storage and backup* shows the first two as they are now.
