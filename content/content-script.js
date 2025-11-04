/**
 * Content Script - Runs on web pages to fill form inputs with test data
 */

// Import the fake data generator
const script = document.createElement('script');
script.src = chrome.runtime.getURL('lib/fake-data-generator.js');
(document.head || document.documentElement).appendChild(script);

let generator = null;
let settingsLoaded = false;

// Initialize generator when script loads
setTimeout(async () => {
  generator = new FakeDataGenerator();
  await generator.loadSettings();
  settingsLoaded = true;
}, 100);

/**
 * Fill all input fields on the page with test data
 */
async function fillAllInputs() {
  // Always ensure generator exists and settings are loaded
  if (!generator) {
    generator = new FakeDataGenerator();
  }

  // Always reload settings to ensure we have the latest format
  // This also handles the race condition on first load
  await generator.loadSettings();
  settingsLoaded = true;

  let filledCount = 0;
  const results = {
    success: 0,
    skipped: 0,
    errors: 0,
    fields: []
  };

  // Find all input elements
  const inputs = document.querySelectorAll('input, textarea, select');

  inputs.forEach(input => {
    try {
      // Skip if input is disabled, readonly, or hidden
      if (input.disabled || input.readOnly || input.type === 'hidden') {
        results.skipped++;
        return;
      }

      // Skip submit, button, reset, image types
      if (['submit', 'button', 'reset', 'image', 'file'].includes(input.type)) {
        results.skipped++;
        return;
      }

      let value = '';

      // Handle SELECT elements
      if (input.tagName === 'SELECT') {
        const options = Array.from(input.options).filter(opt => opt.value !== '');
        if (options.length > 0) {
          const randomOption = options[Math.floor(Math.random() * options.length)];
          input.value = randomOption.value;
          value = randomOption.value;
          results.success++;
          results.fields.push({
            name: input.name || input.id || 'unnamed',
            type: 'select',
            value: value
          });
        }
        return;
      }

      // Handle TEXTAREA
      if (input.tagName === 'TEXTAREA') {
        value = generator.text(30);
        input.value = value;
        results.success++;
        results.fields.push({
          name: input.name || input.id || 'unnamed',
          type: 'textarea',
          value: value
        });
        // Trigger input event
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
        return;
      }

      // Handle checkbox and radio
      if (input.type === 'checkbox' || input.type === 'radio') {
        // Randomly check/uncheck
        if (Math.random() > 0.5) {
          input.checked = true;
          results.success++;
          results.fields.push({
            name: input.name || input.id || 'unnamed',
            type: input.type,
            value: 'checked'
          });
        }
        return;
      }

      // Get field attributes for context
      const attributes = {
        min: input.getAttribute('min'),
        max: input.getAttribute('max'),
        maxlength: input.getAttribute('maxlength'),
        pattern: input.getAttribute('pattern'),
        placeholder: input.getAttribute('placeholder')
      };

      // Generate appropriate data based on input type and name
      const fieldName = input.name || input.id || input.placeholder || '';
      value = generator.generateForField(input.type, fieldName, attributes);

      // Apply maxlength constraint if present
      if (attributes.maxlength) {
        const maxLen = parseInt(attributes.maxlength);
        if (value.length > maxLen) {
          value = value.substring(0, maxLen);
        }
      }

      // Set the value
      input.value = value;
      filledCount++;
      results.success++;
      results.fields.push({
        name: fieldName || 'unnamed',
        type: input.type,
        value: value
      });

      // Trigger events to ensure frameworks detect the change
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('blur', { bubbles: true }));

    } catch (error) {
      console.error('Error filling input:', error);
      results.errors++;
    }
  });

  // Show visual feedback
  showNotification(results);

  return results;
}

/**
 * Show visual notification of filled fields
 */
function showNotification(results) {
  // Remove existing notification if present
  const existing = document.getElementById('fakeomatic-notification');
  if (existing) {
    existing.remove();
  }

  // Create notification element
  const notification = document.createElement('div');
  notification.id = 'fakeomatic-notification';
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    color: white;
    padding: 16px 24px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
    z-index: 999999;
    font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
    font-size: 14px;
    animation: fakeomatic-slide-in 0.3s ease-out;
  `;

  notification.innerHTML = `
    <div style="display: flex; align-items: center; gap: 12px;">
      <div style="font-size: 24px;">✓</div>
      <div>
        <div style="font-weight: bold; margin-bottom: 4px;">FakeOMattic</div>
        <div style="opacity: 0.9;">
          Filled ${results.success} field${results.success !== 1 ? 's' : ''}
          ${results.skipped > 0 ? ` (skipped ${results.skipped})` : ''}
        </div>
      </div>
    </div>
  `;

  // Add animation keyframes
  if (!document.getElementById('fakeomatic-styles')) {
    const style = document.createElement('style');
    style.id = 'fakeomatic-styles';
    style.textContent = `
      @keyframes fakeomatic-slide-in {
        from {
          transform: translateX(400px);
          opacity: 0;
        }
        to {
          transform: translateX(0);
          opacity: 1;
        }
      }
      @keyframes fakeomatic-slide-out {
        from {
          transform: translateX(0);
          opacity: 1;
        }
        to {
          transform: translateX(400px);
          opacity: 0;
        }
      }
    `;
    document.head.appendChild(style);
  }

  document.body.appendChild(notification);

  // Auto-remove after 3 seconds
  setTimeout(() => {
    notification.style.animation = 'fakeomatic-slide-out 0.3s ease-out';
    setTimeout(() => notification.remove(), 300);
  }, 3000);
}

/**
 * Clear all filled inputs
 */
function clearAllInputs() {
  const inputs = document.querySelectorAll('input, textarea, select');
  let clearedCount = 0;

  inputs.forEach(input => {
    if (input.disabled || input.readOnly || input.type === 'hidden') {
      return;
    }

    if (['submit', 'button', 'reset', 'image', 'file'].includes(input.type)) {
      return;
    }

    if (input.type === 'checkbox' || input.type === 'radio') {
      input.checked = false;
    } else {
      input.value = '';
    }

    clearedCount++;

    // Trigger events
    input.dispatchEvent(new Event('input', { bubbles: true }));
    input.dispatchEvent(new Event('change', { bubbles: true }));
  });

  return { cleared: clearedCount };
}

// Listen for messages from popup or background script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  (async () => {
    try {
      if (request.action === 'fillInputs') {
        const results = await fillAllInputs();
        sendResponse({ success: true, results: results });
      } else if (request.action === 'clearInputs') {
        const results = clearAllInputs();
        sendResponse({ success: true, results: results });
      } else if (request.action === 'ping') {
        sendResponse({ success: true, ready: !!generator });
      }
    } catch (error) {
      console.error('FakeOMattic error:', error);
      sendResponse({ success: false, error: error.message });
    }
  })();

  return true; // Required for async sendResponse
});

// Log that content script is loaded
console.log('FakeOMattic content script loaded');
