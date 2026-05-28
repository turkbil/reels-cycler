# Changelog

All notable changes to this project will be documented here.
Format loosely follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/).

## [1.7.5] — 2026-05-28

### Fixed
- **Tab focus stealing**: cross-site cycle no longer triggers automatically when a video ends. It used to steal focus while the user was working in another tab/window. Cross-site cycling now happens *only* when the user clicks "Switch now →" in the popup.
- **PiP becoming orphaned**: when a video ends while in Picture-in-Picture, the PiP window now exits cleanly instead of staying frozen on the old video while the main tab moves on. Re-opening PiP on the new reel still requires a manual click (Chrome user-activation policy).

## [1.7.4]

### Fixed
- Removed `stopImmediatePropagation` from the ended-event listener — it was blocking YouTube's own autoplay-next handler in addition to the loop behavior. The loop-attribute removal alone is enough to let YouTube's native autoplay-next work.

## [1.7.3]

### Added
- PiP transfer logic in MediaSession wrapper — when the user presses ⏭ in PiP, the new reel inherits the floating window (user-activation propagated from the PiP button click).

## [1.7.2]

### Changed
- Auto-advance now triggers only on the real `ended` event, no longer on polling-based prediction (`duration - currentTime < 0.25`). User seeking the video forward used to trigger false advancement.

## [1.7.1]

### Fixed
- YouTube 2026 DOM no longer uses `is-active` attribute on `<ytd-reel-video-renderer>`. Updated `findCurrent` to detect the currently playing video by visibility + playing state.

## [1.7.0]

### Added
- Aggressive `loop` attribute removal on every video (CPT-Dawn pattern). YouTube re-applies `loop` so we strip it on a 250 ms interval.
- Polling fallback for `ended` detection (`duration - currentTime < 0.25`) — later reverted in 1.7.2.

## [1.6.0]

### Added
- `scrollIntoView` on the next sibling reel container (Tyson3101 pattern). Replaces the earlier `scrollBy` approach which YouTube's snap layout rejected.

## [1.5.x]

### Changed
- MediaSession handler architecture: site's own `nexttrack`/`previoustrack` handlers are captured and wrapped, so PiP's prev/next buttons can run the site's privileged navigation code.
- Auto-tab-opening disabled by default. Cycling only happens between *already open* cycle-site tabs unless the user opts in.

## [1.4.x]

### Added
- Two-world content script: ISOLATED `content.js` (chrome APIs) + MAIN `inject.js` (page access).
- Initial MediaSession integration for PiP prev/next buttons.

## [1.3.x]

### Added
- Twitter / X.com support.
- Auto-PiP when Chrome loses focus (optional).

## [1.2.x]

### Added
- 10-language i18n (TR, EN, ES, FR, DE, IT, PT-BR, RU, AR, JA).
- Plain-language hints under every popup setting.

## [1.1.x]

### Added
- Draggable hover PiP button on videos. Position persisted in `chrome.storage.local`.
- Event-based advancement: when current video ends, switch to next site's tab.

## [1.0.0]

### Added
- Initial release: cycle between YouTube Shorts, TikTok, Instagram Reels, Facebook Watch tabs on a timer.
- Manual "switch now" button in popup.
- Picture-in-Picture toggle.
