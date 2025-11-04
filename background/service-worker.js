/**
 * Background Service Worker - Handles extension lifecycle and context menu
 */

// Extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('FakeOMattic installed:', details.reason);

  // Create context menu items
  chrome.contextMenus.create({
    id: 'fillInputs',
    title: 'Fill All Inputs with Test Data',
    contexts: ['page', 'editable']
  });

  chrome.contextMenus.create({
    id: 'clearInputs',
    title: 'Clear All Inputs',
    contexts: ['page', 'editable']
  });

  // Show welcome notification on first install
  if (details.reason === 'install') {
    console.log('FakeOMattic installed successfully!');
  }
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  if (!tab || !tab.id) {
    console.error('No valid tab found');
    return;
  }

  // Check if we can inject scripts on this page
  if (tab.url.startsWith('chrome://') || tab.url.startsWith('chrome-extension://') ||
      tab.url.startsWith('edge://') || tab.url.startsWith('about:')) {
    console.error('Cannot run on browser system pages');
    return;
  }

  try {
    // Inject content script if needed
    await ensureContentScript(tab.id);

    // Send appropriate message based on context menu item
    if (info.menuItemId === 'fillInputs') {
      await chrome.tabs.sendMessage(tab.id, { action: 'fillInputs' });
    } else if (info.menuItemId === 'clearInputs') {
      await chrome.tabs.sendMessage(tab.id, { action: 'clearInputs' });
    }
  } catch (error) {
    console.error('Error handling context menu click:', error);
  }
});

/**
 * Ensure content script is injected in the tab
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

// Handle messages from content scripts or popup
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log('Background received message:', request);

  if (request.action === 'getSettings') {
    // TODO: Retrieve settings from storage
    chrome.storage.sync.get(['settings'], (result) => {
      sendResponse({ settings: result.settings || {} });
    });
    return true; // Required for async response
  }

  if (request.action === 'saveSettings') {
    // TODO: Save settings to storage
    chrome.storage.sync.set({ settings: request.settings }, () => {
      sendResponse({ success: true });
    });
    return true;
  }

  return false;
});

// Listen for extension icon click (optional - popup is default)
chrome.action.onClicked.addListener(async (tab) => {
  // This won't fire if popup is set, but kept for reference
  console.log('Extension icon clicked', tab);
});

// Service worker keep-alive (optional, for long-running tasks)
let keepAliveInterval;

function keepAlive() {
  keepAliveInterval = setInterval(() => {
    chrome.runtime.getPlatformInfo(() => {
      // Just to keep service worker alive if needed
    });
  }, 20000); // Every 20 seconds
}

// Uncomment if you need to keep service worker alive
// keepAlive();

console.log('FakeOMattic background service worker loaded');
