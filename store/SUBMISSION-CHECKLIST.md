# Chrome Web Store Submission Checklist

Use this checklist when submitting Reels Cycler to the Chrome Web Store. URL: https://chrome.google.com/webstore/devconsole

## Required assets (all in this folder)

| Asset | Required size | File |
|---|---|---|
| Store icon | 128×128 PNG | `../icons/icon-128.png` |
| Small promo tile | 440×280 PNG | `promo-440x280.png` |
| Marquee promo tile | 1400×560 PNG | `marquee-1400x560.png` |
| Screenshots (1–5) | 1280×800 or 640×400 PNG | **TODO**: capture from real usage |

You still need to capture **at least 1 screenshot** at 1280×800. Suggested 5:
1. Popup open over a YouTube Shorts page
2. PiP mini-window floating over another app (Slack/VS Code)
3. TikTok with the hover PiP button visible
4. Instagram Reels with auto-next showing the next reel sliding in
5. Popup showing the 5 site checkboxes and language

Use **Cmd+Shift+4** then drag a 1280×800 area, or use a Chrome extension like "Awesome Screenshot" to capture at exact size.

## Listing fields

- **Name**: `Reels & Shorts Otomatik Geçişi` (TR is the default_locale)
- **Summary** (132 chars): see `listings-other-languages.md`
- **Detailed description**: copy from `listing-en.md` or `listing-tr.md`
- **Category**: Productivity
- **Language**: Turkish (primary). Add the other 9 from the locale dropdown.

## Privacy & permissions

- **Single purpose**: see "Single purpose justification" section in `listing-en.md`
- **Permissions justifications** (in CWS form):
  - `tabs`: needed to switch between cycle-site tabs when user clicks "Switch now →"
  - `scripting`: inject content script and trigger Picture-in-Picture from the popup button
  - `storage`: persist user settings (which sites in rotation, PiP button position, etc.)
  - `alarms`: schedule the safety timeout for cycle (if a tab stalls)
  - `windows`: read tab/window state when cycling
- **Host permissions** (`youtube.com`, `tiktok.com`, `instagram.com`, `facebook.com`, `x.com`, `twitter.com`): required to detect reels videos and inject the PiP button on those sites — and only those sites.
- **Data usage disclosure**: select "This extension does not collect or use any user data."

## Pre-submission tests (do these before clicking Submit)

- [ ] Reload extension on chrome://extensions, version reads as 1.7.5+
- [ ] Open YouTube Shorts → video plays → on natural end, next reel opens
- [ ] Open TikTok → same test
- [ ] Open Instagram Reels → same test (best-effort; may rely on site's own autoplay)
- [ ] Click PiP hover button on a video → mini-window opens
- [ ] Drag the PiP hover button → position is remembered after page reload
- [ ] Press ⏭ inside PiP → reel advances and PiP follows
- [ ] Open popup → all 6 setting cards render text correctly
- [ ] Switch Chrome to a different UI language (Settings → Languages) → reload extension → popup text appears in the new language

## Packaging

```bash
cd /Users/nurullah/chrome-social-cycler
# Remove any dev artifacts
zip -r reels-cycler.zip . -x ".git/*" -x ".github/*" -x "store/*" -x "*.zip" -x "*.DS_Store" -x "KURULUM.md"
```

Upload `reels-cycler.zip` to the developer dashboard.

## After submission

- Review typically takes 1–5 business days for a new extension
- If rejected, the email tells you exactly which policy section. Common issues:
  - Permissions broader than needed (we're tight — only the 5 sites)
  - Missing screenshots (you must have at least 1)
  - "Excessive use of keywords" in description (we don't)
- Once approved, the GitHub README's "Install" section should point to the store URL.
