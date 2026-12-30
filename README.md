# Prism Lab

A lightweight, standalone photo editor for desktop and mobile browsers. It runs entirely on your device — no account, upload, advertisements, watermark, or subscription required.

## Quick start

Download `index.html` and open it in a modern browser. No installation, build system, dependencies, or server required. Choose **Open photo**, or try the built-in sample.

**iPhone/iPad:** Open the hosted editor in Safari, tap Share, then Add to Home Screen, and enable Open as Web App if prompted. Open the icon once while connected and wait for the Offline ready status. Subsequent launches and editing can run offline, including import/export of photos already stored on the device. The browser can evict cached data, so keep the standalone HTML as a backup. Use the browser’s download or share controls to retrieve exported images.

## Features

- 40 adjustment sliders covering exposure, highlights, shadows, curves, white balance, color grading, selective saturation, sharpening, grain, vignette, and more
- 112 original preset looks with previews of the loaded photo, organized by category and searchable
- Adjustable, sequential preset layers: preview, apply, cancel, reorder, remove, and adjust intensity independently
- Live RGB/luminance histogram, before/after split view, full original and previous-edit comparison, and press-and-hold original
- Crop, exact aspect ratios, 90° rotation and flip
- Undo, redo, and history navigation
- Save and reuse named recipes, with favorites and recent looks stored locally
- JPEG, PNG and WebP export, including original cropped resolution or smaller sizes
- Live desktop/mobile UI; image processing remains in the browser

Photos are never transmitted by the editor. Export creates a new image rather than altering the original, and does not retain source metadata. Browser support and memory limits may affect very large files and specific encodings. RAW is not supported.

## Verification

Version 1.1.1 passed 26 Chromium browser regression groups, including phone viewport layouts from 320 to 430 px, landscape orientation, all slider groups, color and alpha preservation, preset layering and cancellation, history, recipes, file imports, and JPEG/PNG/WebP exports. A 12-megapixel JPEG export using two active looks also passed. This was browser-based testing, not a claim of exhaustive physical iPhone or Safari validation.

Run the dependency-free pixel checks:

```sh
node tests/pixel-regression.cjs
```

To run the browser suite, use a local static server in the repository root:

```sh
python -m http.server 8080
```

Open `http://localhost:8080/tests/browser-regression.html`. The test page opens the editor in sample-sized frames and exercises it automatically with synthetic photos. It writes test favorites/recipes to the local browser origin.

## Release notes

### 1.1.1
- Expanded regression coverage.
- Fixed extremely small crop rounding and kept original state pinned in history.
- Reduced memory use for normal photo import.
- Improved narrow-screen layout, larger touch targets, and export handling.
- Kept a clean preset pixel-exact.

### 1.1.2
- Installable home-screen web app with a dedicated icon and standalone layout.
- Offline application cache; photos are not cached or uploaded.
