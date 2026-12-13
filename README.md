# CivilQuest

A gamified learning platform for civil engineering.

- **Student app** (free): choose "I'm a student", join a class with a code and your name, pick a course, open a chapter and play its levels. Results go to the instructor's class automatically. Works in any phone browser, installs to the home screen, and is ready to wrap as an Android/iPhone app.
- **Instructor portal** (`portal.html`): create an account, start a free trial with an invite code, create classes, share the class code or QR code, and watch live results. Paid subscriptions plug in later (see the end).
- **Free launch offer**: every instructor can create classes and build courses free until 30 June 2027 (`freeUntil` in `config.js` and `freePeriod()` in `firestore.rules`; change both together).
- **Course builder** (portal → Your courses → Build a course): instructors write their own courses (chapters, levels, calculation / multiple-choice / select-all questions, hints and feedback for common wrong answers), try them as a student, and create classes with them. Stored in `customCourses`; `custom-course.js` turns them into the same shape as the built-in course files.
- **Student feedback**: "Send feedback" in the app (footer, chapter page, level result), tagged by course and level. Saved in `feedback` (admin-only; portal → Student feedback, with a course filter and CSV) and also sent to the Google Apps Script web app in `feedbackHook` (`config.js`), which emails it to info@convironment.com and logs it in a "CivilQuest feedback" Google Sheet. The script is in `scripts/feedback-apps-script.gs`.
- **Courses**: one file per course in `courses/`. The first is **Air Quality Engineering**, with 6 chapters and 18 levels: adsorption warm-up, oxidation, condensation, biological treatment, choosing a technology, and a review. The content is generic: no institution, slide or syllabus references.

"CivilQuest" is a working name. To rename, change `appName` in `config.js`, the names in `manifest.webmanifest`, and the `<title>` in `index.html` and `portal.html`.

## Web address

The website is served from the Convironment site at **https://convironment.com/civilquest/** (repository `convironment/convironment.github.io`, folder `civilquest/`). This repository stays the source and builds the Android app. After changing web files here, run `scripts/publish-web.sh /path/to/convironment.github.io` and push that repository. The old GitHub Pages address forwards visitors to the new one.

## Files

| File | What it is |
|---|---|
| `index.html`, `app.js`, `styles.css` | Student app |
| `portal.html`, `portal.js` | Instructor portal |
| `courses/air-quality.js` | Air Quality course content |
| `config.js` | Settings: app name, addresses, admin account, Firebase |
| `firestore.rules` | Security rules (also keeps the original Condenser Lab working) |
| `manifest.webmanifest`, `sw.js`, `icon-*.png`, `apple-touch-icon.png` | Install-to-home-screen and offline support |
| `privacy.html`, `terms.html` | Privacy policy and terms of use (Convironment, LLC) |
| `package.json`, `capacitor.config.json`, `scripts/`, `assets/`, `.github/workflows/android.yml` | Phone-app packaging and the automatic Android build |

## Setup

It uses the same Firebase project as Condenser Lab, in separate collections, so nothing new needs creating in Firebase.

1. **Publish the new security rules.** Firebase console → Firestore Database → Rules → replace everything with `firestore.rules` → Publish. These rules include the Condenser Lab rules, so the original game keeps working.
2. **Create the GitHub repository.** github.com → New repository → name `civilquest` → Public → Create. Click **uploading an existing file**, drag in **everything from this folder, including the `courses` folder**, and click Commit. Then go to Settings → Pages → Deploy from a branch → `main` / root → Save.
3. **Open the portal** at `https://convironment.com/civilquest/portal.html`. Sign in with your existing lecturer email and password, and complete your profile. Your account is the administrator.
4. **Invite colleagues.** Portal → Manage invite codes → create a code per colleague, with a trial length and a note. Send them the portal link and their code. Each code works once.
5. **Create a class.** Portal → New class. Students join with the class code, or by scanning the QR code on the class page, which opens the app with the code already filled in.

## How access works

| Who | Access |
|---|---|
| Students | Free. No account. Class code plus name. Without a code they can still practise; results then stay on the phone. |
| Instructors with an invite code | Free trial for the number of days on the code |
| Instructors without a code | Account is created, but they can't create classes until they subscribe |
| You (admin, set in `config.js` and `firestore.rules`) | Full access, plus invite codes |

## Phone apps (Android and iPhone)

The same app is packaged for the stores with Capacitor (`capacitor.config.json`, app ID `com.convironment.civilquest`). The game files and Firebase SDK are bundled inside the app, so it opens offline. Inside the store apps, the instructor screen tells instructors to use the portal in a web browser but has no sign-up or payment link (store rules), there's no install banner, and the Android back button moves back one screen. Feedback records which app it came from (`web`, `android` or `ios`).

**Automatic Android builds:** every change pushed to `main` runs the **Android app** workflow (GitHub → Actions tab). Each run produces:

- **CivilQuest-test-apk**: download it from the run page, unzip it, and open the `.apk` on an Android phone to install it for testing (allow "install unknown apps" when asked). It uses the same Firebase, so classes and results work.
- **CivilQuest-play-bundle**: the signed `.aab` for Google Play. This appears only once the signing secrets are added: under Settings → Secrets and variables → Actions, add `ANDROID_KEYSTORE_BASE64`, `ANDROID_KEYSTORE_PASSWORD`, `ANDROID_KEY_ALIAS` and `ANDROID_KEY_PASSWORD`. Keep the keystore file and passwords safe: every future update must be signed with the same key.

The app targets Android 16 (API 36), as Google Play requires for new apps.

**Automatic iPhone builds:** the **iPhone app** workflow (`.github/workflows/ios.yml`) runs on a GitHub Mac with Xcode 26, which Apple requires for uploads. The iPhone project is created during the build (like the Android one), set to iPhone only, with the export-compliance answer "no special encryption" filled in.

- On every change pushed to `main`, it checks that the iPhone app still builds. Nothing is signed or uploaded.
- When you press **Run workflow** (Actions tab → iPhone app), it signs the app and uploads it to App Store Connect, where it appears under TestFlight. This needs:
  1. Membership of the Apple Developer Program (Convironment, LLC).
  2. The app created in App Store Connect with the bundle ID `com.convironment.civilquest`.
  3. An App Store Connect API key with the Admin role (App Store Connect → Users and Access → Integrations → Team Keys). Download the `.p8` file once and keep it safe.
  4. Four repository secrets (Settings → Secrets and variables → Actions): `APPLE_TEAM_ID` (Membership details page), `ASC_KEY_ID` and `ASC_ISSUER_ID` (shown with the key), and `ASC_KEY_P8_BASE64` (the `.p8` file as base64, for example `base64 -i AuthKey_XXXX.p8 | pbcopy` on a Mac).

  Each upload gets version `1.0.<run number>`. Signing certificates and profiles are created automatically with the API key.

To build on your own Mac instead: `npm install`, `npm run build:www`, `npx cap add ios` (first time only), `npx cap sync ios`, then `npx cap open ios`, choose your team under Signing & Capabilities, and use Product → Archive.

**Store listing basics:** category Education; audience 13+; privacy policy URL `https://convironment.com/civilquest/privacy.html`; data collected: name (entered by the user), app activity (level results), device or other IDs (anonymous sign-in ID); no ads; data encrypted in transit; deletion on request.

## Adding paid subscriptions later

1. Upgrade the Firebase project to the **Blaze** (pay-as-you-go) plan. Small usage typically stays within the free allowance, but Google requires a billing account for extensions.
2. Install the **Run Payments with Stripe** Firebase extension and connect your Stripe account.
3. In Stripe, create an "Instructor" subscription product and add the metadata `firebaseRole: instructor`. The extension then marks subscribed accounts, and the security rules already accept that mark.
4. Put the checkout link in `subscribeUrl` in `config.js`.

Instructors pay on the website, not inside the app, which avoids app-store purchase rules and commissions.

## Adding a new course

Copy `courses/air-quality.js`, give it a new `id`, title, chapters and levels, and add a `<script>` line for it in `index.html` and `portal.html`. Level types available: calculation (`num`), multiple choice (`choice`), select all that apply (`multi`), and matching (`match`). Each wrong answer can carry a `lab`, the description instructors see.

## Notes

- Student names are typed by the students, so check them against your roster. Results with the same name (ignoring capitals) are combined.
- Results recorded offline are kept on the phone and sent when it reconnects.
- Plant cases are hypothetical teaching exercises. Property data and equipment limits are simplified for learning, not design.
