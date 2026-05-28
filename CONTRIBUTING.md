# Contributing to Reels Cycler

Thanks for being here! This project is small and welcoming.

## Where help matters most

1. **Selectors for new sites or DOM changes.** YouTube/TikTok/Insta change their HTML quietly. If auto-next stops working on a site, the most useful fix is updating the selectors in `inject.js` (`SITE_CONFIG`) or `content.js` (`NAV_CONFIG`). When a site adds a new "next reel" button or renames a class, that's where to put it.
2. **Instagram Reels & Facebook Watch.** Auto-advance on these is currently best-effort scrollIntoView fallback — both sites are heavier SPAs and I haven't found a reliable trigger. If you reverse-engineer one, that's gold.
3. **Translations.** Add a new folder under `_locales/<lang>/` with `messages.json`. Copy any existing language file as a template and translate the strings.
4. **Bug reports.** Include the site URL (or at least which platform), your Chrome version, what you expected, what happened. Console logs from DevTools help a lot.

## How to set up

```bash
git clone https://github.com/turkbil/reels-cycler.git
cd reels-cycler
# Open chrome://extensions, enable Developer mode, "Load unpacked", select this folder
```

After editing files, reload the extension card on `chrome://extensions` and Cmd/Ctrl-R any open reels pages.

## Code conventions

- **Vanilla JS only.** No bundler, no build step. The whole thing is meant to be readable in a single file.
- **Two worlds, two responsibilities:**
  - `inject.js` runs in MAIN world. Has access to page's `navigator.mediaSession` and video event internals. Can't use `chrome.*` APIs.
  - `content.js` runs in ISOLATED world. Has access to `chrome.runtime`, `chrome.storage`. Can't reach page-level objects.
  - They communicate via `window.postMessage` if needed (rarely).
- **Don't fight Chrome's security model.** Programmatic `click()`, `KeyboardEvent.dispatch`, etc. are rejected by reels sites — they require trusted user input. The trick is to (a) remove the `loop` attribute so native `ended` fires, and (b) wrap the site's own MediaSession handler so it runs in its privileged context.
- **Comments in Turkish or English are both fine.** Single-line above the tricky bit.
- **No analytics, no remote calls, no telemetry.** Ever.

## Testing your change

There's no test framework — the surface area is small enough that manual checks are practical:

1. Reload extension
2. Reload the relevant site
3. Open DevTools console, watch for `[ReelsCycler]` warnings
4. Let a video play to its natural end → next reel should appear
5. Click the hover PiP button → mini-window should open
6. Use ⏭ in PiP → reel should advance and PiP should follow (if site supports MediaSession nexttrack)

If you change `inject.js` and your edit doesn't show up after reload, do a hard reload of the page (Cmd-Shift-R) — MAIN-world scripts cache aggressively.

## PR checklist

- [ ] Tested manually on the affected site
- [ ] Updated `manifest.json` version (`x.y.Z` where Z bumps for bug fixes)
- [ ] Added an entry to `CHANGELOG.md` under "Unreleased"
- [ ] If you added strings, updated at least the `en/` and `tr/` locale files
- [ ] No console errors after reload

## Tone

This extension intentionally has no monetization, no donate buttons, no popups. Keep PRs in that spirit — if you want to add something, ask yourself "would a user thank me for this, or would they sigh?"

Thanks for contributing.
