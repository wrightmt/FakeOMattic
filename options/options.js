/**
 * Options page script - Handles settings management
 */

// Default settings
const DEFAULT_SETTINGS = {
  phoneFormat: '(###) ###-####',
  customPhoneFormat: ''
};

// DOM elements
let saveBtn, resetBtn, statusDiv, statusText, customFormatContainer, customFormatInput, customPreview;

/**
 * Initialize the options page
 */
document.addEventListener('DOMContentLoaded', async () => {
  // Get DOM elements
  saveBtn = document.getElementById('saveBtn');
  resetBtn = document.getElementById('resetBtn');
  statusDiv = document.getElementById('status');
  statusText = statusDiv.querySelector('.status-text');
  customFormatContainer = document.getElementById('customFormatContainer');
  customFormatInput = document.getElementById('customFormat');
  customPreview = document.getElementById('customPreview');

  // Load saved settings
  await loadSettings();

  // Event listeners
  saveBtn.addEventListener('click', saveSettings);
  resetBtn.addEventListener('click', resetSettings);

  // Handle phone format radio button changes
  const phoneFormatRadios = document.querySelectorAll('input[name="phoneFormat"]');
  phoneFormatRadios.forEach(radio => {
    radio.addEventListener('change', handlePhoneFormatChange);
  });

  // Handle custom format input
  customFormatInput.addEventListener('input', updateCustomPreview);
});

/**
 * Load settings from chrome.storage
 */
async function loadSettings() {
  try {
    const result = await chrome.storage.sync.get(DEFAULT_SETTINGS);
    const settings = result;

    // Set phone format radio button
    const phoneFormatRadio = document.querySelector(`input[name="phoneFormat"][value="${settings.phoneFormat}"]`);
    if (phoneFormatRadio) {
      phoneFormatRadio.checked = true;
    } else if (settings.phoneFormat && settings.phoneFormat !== '') {
      // It's a custom format
      const customRadio = document.querySelector('input[name="phoneFormat"][value="custom"]');
      if (customRadio) {
        customRadio.checked = true;
        customFormatInput.value = settings.phoneFormat;
        customFormatContainer.style.display = 'block';
        updateCustomPreview();
      }
    }

    console.log('Settings loaded:', settings);
  } catch (error) {
    console.error('Error loading settings:', error);
    showStatus('Error loading settings', true);
  }
}

/**
 * Save settings to chrome.storage
 */
async function saveSettings() {
  try {
    saveBtn.disabled = true;
    saveBtn.textContent = 'Saving...';

    const selectedRadio = document.querySelector('input[name="phoneFormat"]:checked');
    let phoneFormat = selectedRadio.value;

    // If custom format is selected, use the custom input value
    if (phoneFormat === 'custom') {
      phoneFormat = customFormatInput.value.trim();
      if (!phoneFormat) {
        showStatus('Please enter a custom format', true);
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Settings';
        return;
      }
      if (!phoneFormat.includes('#')) {
        showStatus('Custom format must include # for digits', true);
        saveBtn.disabled = false;
        saveBtn.textContent = 'Save Settings';
        return;
      }
    }

    const settings = {
      phoneFormat: phoneFormat,
      customPhoneFormat: phoneFormat === 'custom' ? phoneFormat : ''
    };

    await chrome.storage.sync.set(settings);
    console.log('Settings saved:', settings);
    showStatus('Settings saved successfully!');

  } catch (error) {
    console.error('Error saving settings:', error);
    showStatus('Error saving settings: ' + error.message, true);
  } finally {
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save Settings';
  }
}

/**
 * Reset settings to defaults
 */
async function resetSettings() {
  try {
    resetBtn.disabled = true;
    resetBtn.textContent = 'Resetting...';

    await chrome.storage.sync.set(DEFAULT_SETTINGS);

    // Reset UI
    const defaultRadio = document.querySelector(`input[name="phoneFormat"][value="${DEFAULT_SETTINGS.phoneFormat}"]`);
    if (defaultRadio) {
      defaultRadio.checked = true;
    }
    customFormatContainer.style.display = 'none';
    customFormatInput.value = '';
    customPreview.textContent = '';

    showStatus('Settings reset to defaults');
    console.log('Settings reset to defaults');

  } catch (error) {
    console.error('Error resetting settings:', error);
    showStatus('Error resetting settings: ' + error.message, true);
  } finally {
    resetBtn.disabled = false;
    resetBtn.textContent = 'Reset to Defaults';
  }
}

/**
 * Handle phone format radio button change
 */
function handlePhoneFormatChange(event) {
  const value = event.target.value;

  if (value === 'custom') {
    customFormatContainer.style.display = 'block';
    customFormatInput.focus();
    updateCustomPreview();
  } else {
    customFormatContainer.style.display = 'none';
  }
}

/**
 * Update custom format preview
 */
function updateCustomPreview() {
  const pattern = customFormatInput.value;
  if (!pattern) {
    customPreview.textContent = '';
    return;
  }

  try {
    // Generate a sample phone number using the pattern
    const sampleNumber = generatePhoneNumber(pattern);
    customPreview.textContent = `Preview: ${sampleNumber}`;
  } catch (error) {
    customPreview.textContent = 'Invalid pattern';
  }
}

/**
 * Generate a phone number from a pattern
 */
function generatePhoneNumber(pattern) {
  return pattern.replace(/#/g, () => Math.floor(Math.random() * 10));
}

/**
 * Show status message
 */
function showStatus(message, isError = false) {
  statusText.textContent = message;
  statusDiv.classList.remove('hidden');

  if (isError) {
    statusDiv.classList.add('error');
    statusDiv.querySelector('.status-icon').textContent = '✗';
  } else {
    statusDiv.classList.remove('error');
    statusDiv.querySelector('.status-icon').textContent = '✓';
  }

  // Auto-hide after 5 seconds
  setTimeout(() => {
    statusDiv.classList.add('hidden');
  }, 5000);
}
