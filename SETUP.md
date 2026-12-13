# Temple Parking Pass — Setup (about 20 minutes, one time)

**How it works:** Devotees enter name, phone and number of people, and get a QR pass. The pass works only on that event's date. Volunteers scan it at the parking entrance. The dashboard shows cars and people expected and arrived.
**Cost:** $0. Data lives in a Google Sheet that the temple owns.

## Files
| File | Who uses it |
|---|---|
| `register.html` | Devotees: get the parking pass (share this link and its QR everywhere) |
| `scan.html` | Parking volunteers: camera scanner |
| `dashboard.html` | Organizers: live counts for food and parking planning |
| `config.js`, `style.css`, `lib/` | Supporting files. Keep them next to the pages. |
| `Code.gs`, `QR.gs` | Backend. Paste both into Google Apps Script as two files. `QR.gs` draws the QR image for emailed passes. |
| `index.html` | Redirects the site root to `register.html` |

## 1. Backend (Google Sheet + Apps Script)
1. Sign in to Google as **info@murugankovilnj.org** (the temple Google Workspace account that owns the live Sheet and backend). Create a new Google Sheet named "Temple Parking Passes".
2. **Extensions → Apps Script.** Delete the sample code, paste all of `Code.gs`, and save. Then click **+ → Script**, name it `QR`, paste all of `QR.gs`, and save.
3. **Project Settings (gear icon) → Script Properties → Add property** twice:
   - `VOLUNTEER_PIN` = a PIN for parking volunteers
   - `ADMIN_PIN` = a PIN for the dashboard (organizers and kitchen)
   (PINs live here, not in the code, so the code can be on public GitHub.)
4. **Project Settings (gear icon)** → Time zone = **(GMT-05:00) Eastern Time - New York**.
5. Select the `setup` function → **Run** → approve the permissions. This creates the **Events**, **Passes** and **History** tabs.
6. **Deploy → New deployment →** type **Web app**. Set Execute as: **Me**. Set Who has access: **Anyone**. Click Deploy, then **copy the URL** (it ends in `/exec`).

## 2. Website (GitHub Pages, free, https)
1. In `config.js`, paste the Web App URL into `API_URL` and check `TEMPLE_NAME`. Commit and push.
2. On GitHub: repo → **Settings → Pages → Source: Deploy from a branch → `main` / root → Save**.
3. After about a minute the site is live at **`https://parking.murugankovilnj.org/`** (custom domain: DNS CNAME `parking` → `murugantemplenj.github.io`, set in repo **Settings → Pages → Custom domain**, with **Enforce HTTPS** on; the `CNAME` file in the repo holds the domain). Old `murugantemplenj.github.io/temple-parking-pass/` links redirect there automatically.
   - Devotees: `https://parking.murugankovilnj.org/` (opens the registration page)
   - Volunteers: `https://parking.murugankovilnj.org/scan.html`
   - Dashboard: `https://parking.murugankovilnj.org/dashboard.html`
4. On the temple website, add a "Get Parking Pass" button linking to the devotee URL.
5. Test it: register for the "Test Event" on one phone, then scan it with `scan.html` on another phone.
6. Delete the Test Event row and its test passes from the sheet.

> Until `API_URL` is set, the pages run in **DEMO mode** (yellow banner). Demo data stays inside each phone's own browser. Demo PINs: volunteer 246810, admin 975310.

## 3. For every event
Add one row in the **Events** tab:

| Event ID | Event Name | Date (YYYY-MM-DD) | Open (YES/NO) | Parking Spots | Arrival Slots |
|---|---|---|---|---|---|
| 2026-11-21-SKANDA | Skanda Sashti | 2026-11-21 | YES | 150 | |
| 2027-01-24-THAIPOOSAM | Thai Poosam | 2027-01-24 | YES | 150 | Between 8AM - 10AM, Between 10AM - 12 Noon, Between 12 Noon - 2 PM, After 2PM |

- **Event ID** must be unique. Using date + name works well.
- Registration stays open from the moment you add the row until the end of the event day. Set Open = NO to close it early.
- **Private event:** set Open = **PRIVATE**. It does not appear on the public registration page. Share the invite link `https://parking.murugankovilnj.org/?event=<Event ID>` only with the invited families; it shows just that event. Scanner, dashboard (marked 🔒 Private) and History work as usual. Use an Event ID that is hard to guess (e.g. `PN-2026-k7q`), because anyone who has the link can register.
- **Multi-day festival:** add one row per day. Each day then gets its own pass.
- **Arrival Slots (optional):** for big events, type the time windows separated by commas. Devotees must then pick one ("What time are you planning to arrive?"). It shows on the pass, the email, the scanner and the dashboard (with a "By arrival time" count table). Leave it blank for normal events.
  - Add the slots **before** registration opens. If you rename a slot later, earlier registrations keep the old wording and the dashboard lists it separately.

## 4. Event day
- **Volunteers:** open `/parking/scan.html` → enter the PIN once (the phone remembers it) → Share → **Add to Home Screen**.
  - **Green** = allow parking. **Amber** = pass already used. **Red** = wrong day or not a valid pass.
  - **Lost or dead phone:** type the 6-character code or the phone number in the box below the camera.
  - **More or fewer people in the car than registered:** on the green (or amber) screen, use **− / +** and tap **Update count**. The dashboard updates. The Sheet keeps the original number in **Registered People**.
- **Arrivals without a pass:** put a poster at the entrance with a QR code linking to `register.html`. They register in 30 seconds, and the volunteer scans the new pass.
- **Organizers and kitchen:** open `dashboard.html`. The big number at the top is people registered, so cook for that many. Below it is every registration (name, phone, people, code, arrived time), with search and **Download CSV**. It refreshes every minute.

## Rules built in
- **One pass = one car.** Registering again with the same phone for the same event returns the **same pass** and updates the number of people. People can use this to "find my pass" again.
- **Passes work only on their event date.** A pass from a previous event shows red.
- **Each pass can be checked in once.** A second scan shows "already used".
- **Cancelling:** a devotee registers again with the same phone and chooses **0 people**. The pass then shows as *cancelled* on the dashboard and is not counted. Registering again with 1 or more people brings it back. A pass that was already scanned cannot be cancelled. If a cancelled car turns up anyway, the scanner lets it in and asks the volunteer to set the number of people.
- **Passes are saved on the devotee's phone.** Reopening `register.html` shows "Your parking passes".
- **History:** the **History** tab gets one line for every registration, change, cancellation, check-in and gate count change: time, pass, who did it (Devotee or Volunteer), people before and after, arrival time, and what changed. Use the filter (Data → Create a filter) on the Code or Phone column to see one pass's story. Re-registering with nothing changed and second scans are not logged.

## Check-in kiosk (tablet + barcode scanner)
For an unattended entrance: devotees scan their own pass. Page: **https://parking.murugankovilnj.org/kiosk.html**
- **Hardware:** an Android tablet (e.g. Samsung), a 2D QR barcode scanner that works as a USB keyboard ("HID" mode) and reads phone screens, a USB-C adapter (or USB-C hub with charging pass-through), a tablet stand, Wi-Fi or a hotspot. (The tablet camera is not used: it was not reliable.)
- **Setup (once per tablet):** open the kiosk link in Chrome (optionally Chrome menu → **Add to Home screen** first and open it from that icon). Type the **volunteer PIN on the kiosk's own number pad** (works in full screen and with the scanner plugged in) → **Start kiosk (full screen)**. The PIN is checked straight away. Plug in the scanner and test with a pass.
- **Tablet settings:** Settings → Display → Screen timeout = longest (the page also tries to keep the screen on); keep the tablet charging; optionally **Pin windows / App pinning** (Settings → Security) so devotees can't leave the page.
- **Volunteer menu:** tap **⚙ Volunteer** (bottom-right corner) or the temple logo 5 times → enter the PIN → **Back to kiosk**, **Full screen / Exit full screen**, or **Sign out** (removes the PIN from the tablet and leaves full screen; use this to change the PIN or to put the tablet away). The menu closes by itself after a minute.
- **What devotees see:** green = checked in (first name + last initial, people, arrival time); amber = already checked in; red = pass for another day or not found → "register using the next board". Each result clears by itself after 5 seconds. The same pass held under the scanner is ignored for 8 seconds.
- **Forgot the QR code?** The button on the kiosk opens an on-screen pad: type the **phone number** used to register, or the **6-character pass code** (shown under the QR on the pass and in the email). It goes back to the start by itself after 45 seconds of no use.
- **Next board:** put a registration poster (QR to `https://parking.murugankovilnj.org/`) right next to the kiosk.
- Kiosk check-ins appear on the dashboard and in History like volunteer scans. Head counts can't be changed at the kiosk; a volunteer can fix them with the scanner.

## Admin pages and PINs
- **Dashboard (admin):** https://parking.murugankovilnj.org/dashboard.html — uses the **ADMIN_PIN**.
- **Scanner (volunteers):** https://parking.murugankovilnj.org/scan.html — uses the **VOLUNTEER_PIN**.
- **To change a PIN:** Apps Script → **Project Settings (gear)** → **Script Properties** → **Edit script properties** → change the value → **Save**. It takes effect immediately; no redeploy. Phones signed in with the old PIN are asked for the new one on their next scan or refresh.

## Emailed passes
- Email is optional on the registration form. When given, the pass (QR, code, name, phone, people) is emailed from the Google account that owns the script.
- **Daily limit:** the temple Google Workspace account can send about **1,500 emails per day** (a regular @gmail.com account only about 100). After that, devotees still get their pass on screen and are told to take a screenshot.
- Run `setup` once after updating the code, so Google asks for the "send email" permission.

## Changing the code later
1. Paste the new `Code.gs` (and `QR.gs` if it changed) into Apps Script and save.
2. If the update notes say so, run `setup` again (safe to repeat). (The Dec 2 2026 update added the **Registered People** column. The Dec 6 2026 update adds **Arrival Slots** to Events, **Arrival Time** to Passes and the **History** tab. Run `setup` once after each. The Dec 7 2026 update adds **Open = PRIVATE**; no `setup` needed.)
3. **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**. The URL stays the same.
