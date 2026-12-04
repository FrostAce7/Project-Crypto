# Visual Cryptography System

An interactive web-based implementation of **Naor–Shamir Visual Cryptography** built with pure HTML5, CSS3, and Vanilla JavaScript. It encrypts text, hand-drawn scribbles, logos, and full-color photos into random-looking cryptographic shares that can be decoded optically without complex decryption math.

## Features & Pages

* **`index.html` (Main Encryptor & Decoder):** Type secret text, scribble freehand, or upload an image/logo, convert it via B&W thresholding, split it into two 2×2 subpixel shares, and export transparent PNGs.
* **`decoder.html` (Standalone Share Decoder):** Upload two previously downloaded Share PNGs and align them along the X and Y axes to reveal the hidden secret.
* **`color-crypto.html` (RGB Color & Halftone Dithering):** Encrypts Red, Green, and Blue channels independently with optional Floyd-Steinberg dithering for detailed grayscale and color photographs.
* **`threshold-crypto.html` ((2, 3)-Threshold Sharing):** Splits a secret into 3 shares where stacking **any 2 of the 3 shares** reveals the message, providing backup tolerance.
* **`print-scribble.html` (Pro Scribbler & Print Alignment Guides):** Adds brush sizing, an eraser, one-step undo, and corner alignment crosshairs (`+`) for printing shares onto physical clear transparency sheets.

## How It Works

1. **Pixel Binarization / Dithering:** Converts input graphics into binary subpixel states.
2. **Subpixel Expansion:** Each pixel expands into a balanced block of black and white subpixels so individual shares appear as uniform 50% static noise.
3. **Optical Stacking:** Overlapping the shares combines complementary subpixel patterns (`multiply` blend mode), allowing the human eye to read the secret immediately.

## How to Run Locally or Online

* **Live Demo:** Enable **GitHub Pages** under **Settings → Pages → Branch (`main`)** to host all pages live.
* **Local Setup:** Download or clone this repository and open `index.html` in any modern web browser—no servers or external dependencies required.
