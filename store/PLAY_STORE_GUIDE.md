# Publishing CalcHub on Google Play: step by step

CalcHub is **free**, has **no login**, **no ads**, **no in-app purchases**, and **collects no data**.
Anyone can install it. The answers below match that.

What to upload (all in this repository):
- `dist/CalcHub-v2.1.aab`: the app bundle you upload to Play
- `store/icon-512.png`, `store/feature-graphic.png`, `store/screenshots/*.png`: graphics
- `store/listing.md`: name, short and full description
- `store/privacy-policy.md` / `.html`: privacy policy (you need to put it at a public web address, step 3)

---

## 1. Create a developer account (one time)
1. Go to <https://play.google.com/console> and sign in with your Google account.
2. Choose **Personal** (for yourself) and pay the **US $25** one-time fee.
3. Complete **identity verification** (government ID) and verify your phone. This can take a few days.

> New personal accounts must run a **closed test with at least 12 testers for 14 days** before they can publish publicly (step 7). Start finding 12 Android users (friends, family) now.

## 2. Create the app
Play Console → **Create app**:
| Field | Answer |
|---|---|
| App name | `CalcHub: 108 Calculators` |
| Default language | English (India) – en-IN |
| App or game | **App** |
| Free or paid | **Free** *(this can never be changed to paid later)* |
| Declarations | Tick both: Developer Program Policies and US export laws |

## 3. Host the privacy policy (needs a public link)
Your GitHub repository is private, so use one of these free options:
- **GitHub Gist (easiest):** go to <https://gist.github.com>, file name `privacy-policy.md`, paste the contents of `store/privacy-policy.md`, then click **Create public gist**. Use that gist's URL.
- **Google Sites:** create a page, paste the text and publish it.

**Before publishing, replace `YOUR-EMAIL@example.com` with your contact email.**

## 4. Set up your app (Dashboard → "Set up your app")
| Section | Answer |
|---|---|
| **Privacy policy** | Paste the public URL from step 3 |
| **App access** | *All functionality is available without any access restrictions* |
| **Ads** | **No**, my app does not contain ads |
| **Content rating** | Start the questionnaire. Category: **All Other App Types** (Utility/Productivity). Answer **No** to every question (violence, sexual content, language, drugs, gambling, user interaction, sharing location, purchases). Result: **Everyone / 3+** |
| **Target audience** | Tick **13–15**, **16–17** and **18 and over**. Don't tick the under-13 groups: those add the extra Families-policy rules for children's apps. With the "Everyone" content rating, anyone can still find and install CalcHub. When asked whether the app could unintentionally appeal to children, answer **No**. |
| **News app** | No |
| **COVID-19 tracing/status** | My app is not a publicly available COVID-19 contact tracing or status app |
| **Data safety** | *Does your app collect or share any of the required user data types?* → **No**. Then save. (The app has no internet permission and stores data only on the device.) |
| **Government app** | No |
| **Financial features** | *My app doesn't provide any financial features* (it only calculates; it doesn't lend, bank, trade or take payments) |
| **Health apps** | Tick **Activity & fitness**, **Nutrition & weight management** and **Period tracking / reproductive health** (for BMI, calories, pace, ovulation and due date). Confirm it is **not a medical device**. |

## 5. Store listing
**Grow → Store presence → Main store listing**: copy the texts from `store/listing.md` and upload:
- App icon → `store/icon-512.png`
- Feature graphic → `store/feature-graphic.png`
- Phone screenshots → all 6 files in `store/screenshots/`

Store settings → **Category: Tools**. Add your contact email.

## 6. App signing (first upload)
When you first upload the bundle, Play asks about **Play App Signing**. Choose **"Use a Google-generated key"** (recommended).
Your `calchub-release.jks` then becomes your **upload key**: keep it and `keystore.properties` safe. If you ever lose it, Google can reset the upload key, but that's a slow process.

## 7. Closed testing (required for new personal accounts)
1. **Test and release → Testing → Closed testing → Create track**.
2. Upload `dist/CalcHub-v2.1.aab`, release name `2.1`, release notes:
   ```
   First release: 108 free offline calculators and converters.
   ```
3. **Testers:** create an email list with at least **12** Gmail addresses, then save.
4. Send the testers the opt-in link. Each must accept and **install the app**, then keep it installed for **14 days**.
5. After 14 days: **Dashboard → Apply for production**. Answer the short questions about your test (what testers did and the feedback you got).

## 8. Production release
Once approved: **Production → Create new release**, reuse the same bundle (or a newer one), choose **countries: all** (or India first), then **Review release → Start rollout**.
Google's review usually takes from a few hours to a few days.

---

## Releasing updates later
1. Change the app (or ask Claude to).
2. Increase `versionCode` (for example 4 → 5) and `versionName` in `app/build.gradle`.
3. Make sure `keystore/calchub-release.jks` and `keystore/keystore.properties` are in place, then run:
   ```
   ./gradlew bundleRelease
   ```
4. Upload `app/build/outputs/bundle/release/app-release.aab` as a new release.

## Checklist
- [ ] Developer account verified
- [ ] Privacy policy at a public URL, with your email filled in
- [ ] All "Set up your app" sections done
- [ ] Store listing texts, icon, feature graphic and screenshots added
- [ ] Closed test: 12+ testers, 14 days
- [ ] Production access approved → rollout
