# FakeOMattic - Test Data Form Filler

A Chrome extension that automatically fills form inputs with realistic test data for testing and development purposes.

**Created by Matt Wright** | Built with Claude AI

## Features

- **Intelligent Field Detection**: Automatically detects field types and fills with appropriate data
- **Multiple Input Types Supported**:
  - Text fields (names, addresses, usernames)
  - Email addresses
  - Phone numbers
  - URLs
  - Numbers (respects min/max attributes)
  - Dates and times
  - Passwords
  - Textareas
  - Select dropdowns
  - Checkboxes and radio buttons
- **Context-Aware**: Analyzes field names to provide relevant data (e.g., "firstName" gets a first name)
- **Visual Feedback**: Shows notification when fields are filled
- **Multiple Trigger Methods**:
  - Browser extension popup
  - Right-click context menu
- **Clean Interface**: Modern, user-friendly popup design

## Installation

### Loading the Extension in Chrome

1. **Open Chrome Extensions Page**
   - Navigate to `chrome://extensions/`
   - Or click the three-dot menu > More Tools > Extensions

2. **Enable Developer Mode**
   - Toggle the "Developer mode" switch in the top-right corner

3. **Load the Extension**
   - Click "Load unpacked" button
   - Navigate to the `C:\git\FakeOMattic` directory
   - Select the folder and click "Select Folder"

4. **Verify Installation**
   - You should see "FakeOMattic" in your extensions list
   - The extension icon will appear in your browser toolbar

### Creating Icon Files (Required)

Since SVG icons aren't directly supported by Chrome extensions, you'll need to create PNG icons:

**Option 1: Use an online converter**
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `icons/icon.svg`
3. Convert to PNG at these sizes:
   - 16x16 pixels → save as `icon16.png`
   - 48x48 pixels → save as `icon48.png`
   - 128x128 pixels → save as `icon128.png`
4. Save all three files in the `icons/` directory

**Option 2: Use ImageMagick (if installed)**
```bash
cd /c/git/FakeOMattic/icons
magick icon.svg -resize 16x16 icon16.png
magick icon.svg -resize 48x48 icon48.png
magick icon.svg -resize 128x128 icon128.png
```

**Option 3: Use placeholder icons temporarily**
- You can find free icon placeholders at https://placeholder.com/
- Or use simple colored squares as temporary icons for testing

## Usage

### Method 1: Extension Popup

1. Click the FakeOMattic icon in your browser toolbar
2. Click "Fill All Inputs" button
3. All form fields on the current page will be filled with test data
4. Use "Clear All" to remove the filled data

### Method 2: Context Menu

1. Right-click anywhere on a web page
2. Select "Fill All Inputs with Test Data" from the context menu
3. All form fields will be filled automatically

### Keyboard Shortcuts (in popup)

- `Ctrl/Cmd + Enter` - Fill all inputs
- `Ctrl/Cmd + Backspace` - Clear all inputs

## Supported Field Types

The extension intelligently detects and fills various field types:

| Field Type | Example Data |
|------------|-------------|
| **Name** | John Smith, Mary Johnson |
| **First Name** | James, Patricia |
| **Last Name** | Williams, Brown |
| **Email** | john.smith@example.com |
| **Phone** | (555) 123-4567 |
| **Username** | john_smith, james123 |
| **Password** | aB3$xY9!mK2pL |
| **Street Address** | 1234 Main St |
| **City** | New York, Los Angeles |
| **State** | CA, NY, TX |
| **ZIP Code** | 90210, 10001 |
| **Company** | Tech Corp, Global Industries |
| **URL** | https://www.example.com |
| **Date** | 1990-05-15 |
| **Time** | 14:30 |
| **Number** | 42 (respects min/max) |
| **Textarea** | Lorem ipsum dolor sit amet... |

## How It Works

1. **Content Script Injection**: When triggered, the extension injects a content script into the active page
2. **Field Discovery**: The script finds all `<input>`, `<textarea>`, and `<select>` elements
3. **Type Analysis**: Each field is analyzed based on:
   - HTML5 input type attribute
   - Field name/id attributes
   - Placeholder text
   - Other contextual clues
4. **Data Generation**: Appropriate test data is generated for each field
5. **Event Triggering**: Input, change, and blur events are triggered to ensure frameworks (React, Vue, etc.) detect the changes
6. **Visual Feedback**: A notification appears showing how many fields were filled

## Technical Details

### Architecture

- **Manifest V3**: Uses latest Chrome extension standards
- **Service Worker**: Background script handles lifecycle and context menus
- **Content Scripts**: Injected dynamically to fill forms
- **Popup Interface**: HTML/CSS/JS for user interaction

### File Structure

```
FakeOMattic/
├── manifest.json                 # Extension configuration
├── background/
│   └── service-worker.js        # Background service worker
├── content/
│   └── content-script.js        # Content script for page interaction
├── popup/
│   ├── popup.html               # Popup interface
│   ├── popup.css                # Popup styling
│   └── popup.js                 # Popup logic
├── lib/
│   └── fake-data-generator.js   # Data generation library
├── icons/
│   ├── icon.svg                 # Source icon
│   ├── icon16.png               # 16x16 icon (create from SVG)
│   ├── icon48.png               # 48x48 icon (create from SVG)
│   └── icon128.png              # 128x128 icon (create from SVG)
└── README.md                    # This file
```

### Permissions

- **activeTab**: Access the current tab when extension is invoked
- **storage**: Store user preferences (future feature)
- **contextMenus**: Add right-click menu options

## Testing

### Test on Sample Forms

1. **HTML5 Form Demo**: https://www.w3schools.com/html/html_forms.asp
2. **Complex Forms**: https://www.jotform.com/form-templates/
3. **Create Your Own Test Page**: See `test-form.html` (create this for testing)

### Test Form Example

Create a file `test-form.html` to test the extension:

```html
<!DOCTYPE html>
<html>
<head>
  <title>FakeOMattic Test Form</title>
  <style>
    body { font-family: Arial; max-width: 600px; margin: 50px auto; }
    input, select, textarea { width: 100%; margin: 10px 0; padding: 8px; }
    label { font-weight: bold; }
  </style>
</head>
<body>
  <h1>Test Form for FakeOMattic</h1>
  <form>
    <label>First Name:</label>
    <input type="text" name="firstName" />

    <label>Last Name:</label>
    <input type="text" name="lastName" />

    <label>Email:</label>
    <input type="email" name="email" />

    <label>Phone:</label>
    <input type="tel" name="phone" />

    <label>Date of Birth:</label>
    <input type="date" name="dob" />

    <label>Age:</label>
    <input type="number" name="age" min="18" max="100" />

    <label>Website:</label>
    <input type="url" name="website" />

    <label>Password:</label>
    <input type="password" name="password" />

    <label>Address:</label>
    <input type="text" name="street" />

    <label>City:</label>
    <input type="text" name="city" />

    <label>State:</label>
    <select name="state">
      <option value="">Select...</option>
      <option value="CA">California</option>
      <option value="NY">New York</option>
      <option value="TX">Texas</option>
    </select>

    <label>ZIP Code:</label>
    <input type="text" name="zipCode" />

    <label>Comments:</label>
    <textarea name="comments" rows="4"></textarea>

    <label>
      <input type="checkbox" name="subscribe" /> Subscribe to newsletter
    </label>

    <button type="submit">Submit</button>
  </form>
</body>
</html>
```

## Troubleshooting

### Extension Not Working

1. **Check if content script is injected**:
   - Open DevTools (F12)
   - Look for console message: "FakeOMattic content script loaded"

2. **Verify extension is enabled**:
   - Go to `chrome://extensions/`
   - Ensure FakeOMattic is enabled (toggle is blue)

3. **Check for errors**:
   - Click "Details" on the extension
   - Click "Inspect views: service worker" to see background script console
   - Check page console for content script errors

### Fields Not Filling

1. **Protected pages**: Extension cannot run on `chrome://`, `edge://`, or extension pages
2. **Dynamic forms**: Some frameworks may require additional event triggering
3. **Hidden fields**: Extension skips `hidden`, `disabled`, and `readonly` fields

### Performance Issues

- If page has hundreds of fields, filling may take a moment
- Extension processes fields synchronously to ensure proper event triggering

## Privacy & Security

- **No Data Collection**: Extension does not collect, transmit, or store any personal data
- **Local Execution**: All data generation happens locally in your browser
- **No External Requests**: Extension works completely offline
- **Temporary Data**: Generated data is fake and for testing purposes only

## Future Enhancements

- [ ] Custom data templates
- [ ] Save/load field mappings
- [ ] Support for custom field types
- [ ] Internationalization (multiple languages)
- [ ] Settings page for customization
- [ ] Keyboard shortcuts
- [ ] Export/import configurations

## Browser Compatibility

- **Chrome**: Fully supported (Manifest V3)
- **Edge**: Fully supported (Chromium-based)
- **Brave**: Fully supported (Chromium-based)
- **Opera**: Should work (Chromium-based)
- **Firefox**: Not yet supported (requires Manifest V2 version)

## Credits

**FakeOMattic** is created and maintained by **Matt Wright**.

Built with assistance from Claude AI (Anthropic), showcasing the power of AI-assisted development for rapid prototyping and Chrome extension creation.

## License

This extension is provided as-is for testing and development purposes.

## Support

For issues, questions, or feature requests, please check the browser console for error messages and verify the extension is properly loaded.

---

**Version**: 1.0.0
**Author**: Matt Wright
**Manifest Version**: 3
**Last Updated**: November 2024
**Built with**: Claude AI
