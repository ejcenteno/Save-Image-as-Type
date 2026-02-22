# 🖼️ Save Image As Type

> Right-click any image on the web and save it in your preferred format with instant conversion

## Features

✨ **One-Click Conversion** — Right-click → Choose format → Done  
🎨 **Multiple Formats** — PNG (lossless), WEBP (modern), JPEG (compatible)  
⚡ **Instant Processing** — Converts in milliseconds using Canvas API  
🔒 **100% Offline** — No data ever leaves your browser  
🎯 **Smart Filenames** — Preserves original name with new extension  
📱 **Works Everywhere** — Any image on any website

## Supported Image Sources

- `<img>` elements
- Images in `<picture>` elements
- Direct image URLs
- Data URIs
- (Future: CSS background images, inline SVGs)

## How It Works

1. **Right-click** any image on a webpage
2. **Hover** over "Save image as..."
3. **Select** your preferred format:
   - **PNG (lossless)** — Perfect quality, larger files, supports transparency
   - **WEBP (modern)** — Great quality-to-size ratio, smaller files
   - **JPEG (compatible)** — Universal compatibility, smaller files, no transparency
4. **Download starts** automatically with the converted image

## Installation

### Chrome / Edge / Brave

1. Download or clone this repository
2. Open `chrome://extensions`
3. Enable "Developer mode" (top-right toggle)
4. Click "Load unpacked"
5. Select the extension folder

### Firefox

1. Download or clone this repository
2. Open `about:debugging#/runtime/this-firefox`
3. Click "Load Temporary Add-on"
4. Select the `manifest.json` file

## Permissions Explained

This extension requires the following permissions:

- **`contextMenus`** — Adds "Save image as..." to the right-click menu
- **`activeTab`** — Accesses the current page to read the image you clicked
- **`downloads`** — Triggers the browser's download manager to save converted files
- **`<all_urls>`** — Required to convert images from any website (images are processed locally)

**Privacy:** No data is collected, transmitted, or stored. All conversions happen entirely in your browser.

## Technical Details

- Uses Canvas API for format conversion
- Handles CORS with `crossOrigin = "anonymous"`
- High-quality encoding (92% for JPEG, 95% for WEBP)
- Automatic white background for JPEG (no transparency support)
- Preserves original image dimensions

## Limitations

- **CORS-protected images** may fail to convert if the server blocks cross-origin requests
- **Animated images** (GIFs, APNG) are converted to static images (first frame only)
- **CSS background images** and **inline SVGs** are not yet supported (planned for future release)

## Future Enhancements

- 🎨 CSS background image support
- 📐 Inline SVG support
- 🎬 Animated GIF frame preservation
- ⚙️ Custom quality settings
- 📏 Resize during conversion
- 🖼️ Batch conversion of multiple images

## Support the Developer

If this extension saved you time, consider supporting its development:

☕ **[Buy Me a Coffee](https://buymeacoffee.com/ejcenteno)**  
💖 **[GitHub Sponsors](https://github.com/sponsors/ejcenteno)**  
🍵 **[Ko-fi](https://ko-fi.com/ejcenteno)**  
💸 **[PayPal](https://paypal.me/ejcenteno)**

## License

MIT License — Free to use, modify, and distribute.

## Changelog

### v1.0.0 (2024)
- Initial release
- PNG, WEBP, JPEG conversion
- Context menu integration
- Automatic filename handling
- On-page notifications

---

**Built with ❤️ for developers who need quick image conversions**