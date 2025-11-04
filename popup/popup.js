/**
 * Popup script - Handles user interactions in the extension popup
 */

document.addEventListener('DOMContentLoaded', async () => {
  const fillBtn = document.getElementById('fillBtn');
  const clearBtn = document.getElementById('clearBtn');
  const statusDiv = document.getElementById('status');
  const statusText = statusDiv.querySelector('.status-text');
  const settingsLink = document.getElementById('settingsLink');
  const helpLink = document.getElementById('helpLink');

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

  /**
   * Get the active tab
   */
  async function getActiveTab() {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    return tab;
  }

  /**
   * Inject content script if not already injected
   */
  async function ensureContentScript(tabId) {
    try {
      // Try to ping the content script
      const response = await chrome.tabs.sendMessage(tabId, { action: 'ping' });
      if (response && response.success) {
        return true;
      }
    } catch (error) {
      // Content script not loaded, inject it
      try {
        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['lib/fake-data-generator.js']
        });

        await chrome.scripting.executeScript({
          target: { tabId: tabId },
          files: ['content/content-script.js']
        });

        // Wait a bit for the script to initialize
        await new Promise(resolve => setTimeout(resolve, 100));
        return true;
      } catch (injectError) {
        console.error('Failed to inject content script:', injectError);
        return false;
      }
    }
    return true;
  }

  /**
   * Handle Fill All Inputs button click
   */
  fillBtn.addEventListener('click', async () => {
    try {
      fillBtn.disabled = true;
      fillBtn.textContent = 'Filling...';

      const tab = await getActiveTab();

      if (!tab || !tab.id) {
        showStatus('No active tab found', true);
        return;
      }

      // Check if we can inject scripts on this page
      if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') ||
          tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
        showStatus('Cannot run on browser system pages', true);
        return;
      }

      // Ensure content script is loaded
      const scriptReady = await ensureContentScript(tab.id);
      if (!scriptReady) {
        showStatus('Failed to initialize on this page', true);
        return;
      }

      // Send message to fill inputs
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'fillInputs' });

      if (response && response.success) {
        const results = response.results;
        const message = `Successfully filled ${results.success} field${results.success !== 1 ? 's' : ''}`;
        showStatus(message);
      } else {
        showStatus('Failed to fill inputs: ' + (response?.error || 'Unknown error'), true);
      }

    } catch (error) {
      console.error('Error:', error);
      showStatus('Error: ' + error.message, true);
    } finally {
      fillBtn.disabled = false;
      fillBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M10 4v12m-6-6h12" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        Fill All Inputs
      `;
    }
  });

  /**
   * Handle Clear All button click
   */
  clearBtn.addEventListener('click', async () => {
    try {
      clearBtn.disabled = true;
      clearBtn.textContent = 'Clearing...';

      const tab = await getActiveTab();

      if (!tab || !tab.id) {
        showStatus('No active tab found', true);
        return;
      }

      // Ensure content script is loaded
      const scriptReady = await ensureContentScript(tab.id);
      if (!scriptReady) {
        showStatus('Failed to initialize on this page', true);
        return;
      }

      // Send message to clear inputs
      const response = await chrome.tabs.sendMessage(tab.id, { action: 'clearInputs' });

      if (response && response.success) {
        const message = `Cleared ${response.results.cleared} field${response.results.cleared !== 1 ? 's' : ''}`;
        showStatus(message);
      } else {
        showStatus('Failed to clear inputs: ' + (response?.error || 'Unknown error'), true);
      }

    } catch (error) {
      console.error('Error:', error);
      showStatus('Error: ' + error.message, true);
    } finally {
      clearBtn.disabled = false;
      clearBtn.innerHTML = `
        <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
          <path d="M4 4l12 12M4 16L16 4" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
        </svg>
        Clear All
      `;
    }
  });

  /**
   * Handle Settings link click
   */
  settingsLink.addEventListener('click', (e) => {
    e.preventDefault();
    // Open the options page in a new tab
    chrome.runtime.openOptionsPage();
  });

  /**
   * Handle Help link click
   */
  helpLink.addEventListener('click', (e) => {
    e.preventDefault();
    // TODO: Open help page or documentation
    showStatus('Click "Fill All Inputs" to automatically populate form fields with test data');
  });

  // Add keyboard shortcut hint (optional)
  document.addEventListener('keydown', (e) => {
    // Ctrl/Cmd + Enter to fill
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      fillBtn.click();
    }
    // Ctrl/Cmd + Backspace to clear
    if ((e.ctrlKey || e.metaKey) && e.key === 'Backspace') {
      clearBtn.click();
    }
  });
});
