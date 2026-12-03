# snoozly

The Snoozly website, laid out as one night, in seven languages. A centered hero has the sleepy creature and a fan of three real screens. Below it, a timeline runs from the afternoon plan at 4:20 PM to the Sleep Score at 7:31 AM, and the sky warms as you scroll. After the night come the mornings (a wall of Sleep screens), your week, the unlock games (all eight ride past as you scroll), crystals, Snoozly Pro, inviting friends, the FAQ, the beta sign-up and a sunrise footer.

## Languages and the build

Every page is generated. Don't edit the `.html` files by hand. Change the text or the builder, then rebuild:

```sh
python3 tools/build.py
```

No dependencies, only Python 3. It writes 5 pages × 7 languages and `sitemap.xml`.

To preview while you work:

```sh
python3 tools/serve.py
```

It serves the site at http://localhost:8000 and prints an address for your phone on the same Wi-Fi. It rebuilds when `i18n/` or `tools/` change, and open tabs reload by themselves (CSS changes swap in without losing your place).

| Language | Folder | Text |
| --- | --- | --- |
| English | `/` (site root) | `i18n/en.json` (the master) |
| French | `fr/` | `i18n/fr.json` |
| German | `de/` | `i18n/de.json` |
| Spanish | `es/` | `i18n/es.json` |
| Italian | `it/` | `i18n/it.json` |
| Japanese | `ja/` | `i18n/ja.json` |
| Simplified Chinese | `zh-hans/` | `i18n/zh-Hans.json` |

- **Changing text.** Change `i18n/en.json`, then make the same change in the other six files. Every file has the same keys in the same order. Keep HTML tags and `{support}`, `{privacy}` and `{en_page}` placeholders as they are.
- **Terms.** The translations use the app's own terms from `Localizable.xcstrings` (Bedtime Lock, Sleep Score, Skip tonight and so on), so the site and the app match.
- **Choosing a language.**
  - Visitors pick one from the globe menu in the bar, the phone menu or the footer, and the choice is remembered.
  - The first time someone opens an English page with French, German, Spanish, Italian, Japanese or Simplified Chinese as their browser's language, they're sent to that version once.
  - Every page lists the others with `hreflang`, and `sitemap.xml` does too.
- **Legal pages.** The translated privacy policy and terms say that the English version applies if they differ.

## Files

| Path | What it is |
| --- | --- |
| `tools/build.py` | Builds every page from the templates in this file and the text in `i18n/` |
| `tools/serve.py` | Live preview: serves the site, rebuilds and reloads as you edit |
| `tools/partials/critter.svg` | The hero creature, inlined into the home page |
| `i18n/*.json` | All text, one file per language |
| `index.html`, `support.html`, `privacy.html`, `terms.html` (and the same in each language folder) | Generated pages |
| `assets/css/site.css` | All styles |
| `assets/js/core.js` | Every page: smooth scroll, the bar and its phone menu, languages, the starry sky, the dawn, App Store links |
| `invite/index.html` (and the same in each language folder) | Where a friend's invite link leads: their code and 30 days of Pro. Not in the sitemap |
| `assets/js/home.js` | The hero fan, the night timeline, the mornings and games rails, the beta form and the FAQ animation |
| `assets/js/invite.js` | The invite page: the code, copy, "Open in Snoozly" and the tilting card |
| `assets/js/doc.js` | Support and legal pages: smooth jumps to a section, and reveals |
| `assets/img/shots/<lang>/` | Real app screenshots in each language (780 × 1696 JPEG) |
| `assets/img/icon.svg`, `creature.svg` | App icon and the sleepy creature |
| `assets/img/og.png` | Link preview image (1200 × 630) |

## Screenshots

The screenshots come from Snoozly 1.8 in the iOS Simulator (iPhone 18 Pro), retaken on December 3, 2026 (the unlock games are from November 27 and still look the same). They were taken in each of the seven languages, from a scratch copy of the app with demo data. Your app repo wasn't changed.

- **Demo data:**
  - 23 nights of history, with Apple Health sleep stages and Bedtime Lock nights
  - Pro unlocked, and permissions shown as allowed
  - a local name in each language: Alex, Camille, Lena, Lucía, Giulia, ゆい, 小雨
- **This week:** two late nights (Monday and Wednesday), so the week has real sleep debt and the debt card shows its way back.
- **Clock:** the app's clock was set to Thursday, November 26, 2026 (4:20 PM, 10:07 PM and 11:52 PM) and to Friday morning at 7:31 AM. The status bar shows the same time in the local format.
- **Phone at night:** this card is drawn by Apple's Screen Time, which doesn't render in the Simulator, so the scratch copy drew it from the app's own report view with sample data.

| File | Screen |
| --- | --- |
| `day.jpg` | Tonight in the afternoon: bedtime countdown and tonight's timeline |
| `winddown.jpg` | Tonight at wind-down: countdown and the wind-down routine |
| `locked.jpg` | Bedtime Lock running |
| `unlock.jpg` | Why do you need your phone? (unlock reasons) |
| `g-stroop.jpg`, `g-math.jpg`, `g-memory.jpg`, `g-words.jpg`, `g-average.jpg`, `g-battle.jpg`, `g-pairs.jpg`, `g-connect.jpg` | The eight unlock games: Colors, Quick Math, Memory, Words, Averages, Math Battle, Pairs and Connect. Words isn't offered in Japanese or Chinese, so those folders have seven and their pages say seven. |
| `sounds.jpg` | Sleep Sounds |
| `checkin.jpg` | Morning check-in |
| `morning.jpg` | Tonight in the morning: the Sleep Score |
| `highlights.jpg` | Score detail: highlights (Pro) |
| `lockreport.jpg` | Lock Report (Pro) |
| `sleep.jpg`, `phone.jpg`, `debt.jpg` | Sleep tab: last night and the week, phone at night, sleep debt |
| `month.jpg` | Your month (Pro) |
| `schedule.jpg`, `shift.jpg` | Schedule and gradual shift |
| `you.jpg`, `crystals.jpg` | You tab and the crystals grid |

To replace one, export the screen at 1206 × 2622 and convert it, for example `sips -s format jpeg -s formatOptions 80 -z 1696 780 in.png --out assets/img/shots/en/name.jpg`. Do it for every language folder.

Simulator screenshots don't include the Dynamic Island, so the site draws it on top. Real device screenshots already include it. If you use those, remove the `.ph-s::after` rule in `site.css`.

## How it behaves

- **Motion.**
  - GSAP, ScrollTrigger, SplitText and Lenis, pinned versions from cdnjs and unpkg.
  - A moon rides the tip of the night's timeline (CSS sticky) and turns into the sun at wake-up. The sleeping creature wakes up in the footer.
  - Reveals are short (under a second). The FAQ rows, the feature list and the legal and support text don't move at all.
  - Headlines use SplitText `autoSplit`, so they re-split cleanly when a phone rotates, a window resizes or the web font arrives.
  - The hero is hidden from the first paint until its intro starts, so it never flashes. If the scripts can't load, a CSS failsafe shows it after 2.5 seconds.
  - The unlock games section sticks, and scrolling carries the row of games sideways, header first. On phones the mornings do the same. Each phone swings upright as it arrives, and a counter follows along.
  - With Reduce Motion on, or without the scripts, it's a plain scrolling page, and the FAQ still works as native disclosures.
- **Phones.**
  - On phones the timeline runs down the left edge, with each time on one line.
  - The mornings and the unlock games ride past as you scroll, and a sideways swipe moves them too. Held sideways, or with Reduce Motion on, they're plain rows you swipe. The phone pairs stack under their text.
  - The bar is a near-solid capsule, and the menu includes the language list.
- **Colors.** The canvas matches the redesign: near-black `#050608` with the app's lavender glow `#7C6CDC`. The accents come from the asset catalog: Lavender `#C4B5FD`, Dream Purple `#A78BFA`, Starlight Gold `#F5D78E`, Restful Mint `#7EE0B8`, Moonlight Blue `#8BD5F6` and Dream Coral `#F28C9B`.
- **Type.** SF Pro Rounded on Apple devices (`ui-rounded`), and Nunito from Google Fonts everywhere else. Japanese and Chinese pages use the system's CJK fonts, with no negative letter spacing and with breaks at phrases.

## Before launch

- **Domain.** `CNAME` points GitHub Pages at `www.snoozly.tech`. Canonical links, `og:url`, absolute `og:image`, `hreflang` and `sitemap.xml` are in place.
- **Beta sign-up.** The form at the bottom of the home page sends a name and email to Formspree. The address is `BETA_FORM` in `tools/build.py`.
- **Support contact.** App Review expects the support page to offer a way to reach you. Add a contact email or form to `support` in the `i18n` files.
- **App Store link.** `https://apps.apple.com/app/id6822070712`, set in `tools/build.py` (`APP_ID`) and `APP_STORE_URL` in `assets/js/core.js`.
- **Legal.** The privacy policy and terms were updated on December 3, 2026 from the app's code: iCloud sync, optional Sign in with Apple, invite codes in a shared CloudKit database, and the Formspree beta form. Have them reviewed if you need legal certainty.

## Keeping the site in step with the app

- The Pro list matches `ProFeatureList.swift` and the gates in the code. The FAQ, support steps and captions match `Localizable.xcstrings`. Retake the screenshots when a screen changes.
- Pricing isn't on the site. The App Store shows each region's price and any free trial.
- Invite rewards (30 days for the friend, a month per friend, a year at 5) come from `ReferralPro` and `ReferralMilestone` in `ReferralCard.swift`. If they change, update `gift_*` and `invite` in every `i18n` file.
- If the app starts sending data anywhere new (analytics, a sync service, a server), update the privacy policy in every `i18n` file before that version ships.
