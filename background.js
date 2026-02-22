// ============================================
// EXTENSION: Save Image As Type
// FILE: background.js
// 
// Creates context menu items for images and
// handles conversion requests by messaging
// the content script.
// ============================================

// Create context menu items when extension is installed
chrome.runtime.onInstalled.addListener(() => {
  // Parent menu item
  chrome.contextMenus.create({
    id: 'save-image-as',
    title: 'Save image as...',
    contexts: ['image']
  });

  // Submenu items for each format
  chrome.contextMenus.create({
    id: 'save-as-png',
    parentId: 'save-image-as',
    title: 'PNG (lossless)',
    contexts: ['image']
  });

  chrome.contextMenus.create({
    id: 'save-as-webp',
    parentId: 'save-image-as',
    title: 'WEBP (modern)',
    contexts: ['image']
  });

  chrome.contextMenus.create({
    id: 'save-as-jpeg',
    parentId: 'save-image-as',
    title: 'JPEG (compatible)',
    contexts: ['image']
  });
});

// Handle context menu clicks
chrome.contextMenus.onClicked.addListener(async (info, tab) => {
  // Extract format from menu item ID
  const format = info.menuItemId.replace('save-as-', '');
  
  // Only process our menu items
  if (!['png', 'webp', 'jpeg'].includes(format)) {
    return;
  }

  try {
    // Inject content script into the active tab
    await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      files: ['content.js']
    });

    // Send message to content script with image URL and desired format
    chrome.tabs.sendMessage(tab.id, {
      action: 'convertImage',
      imageUrl: info.srcUrl,
      format: format,
      pageUrl: info.pageUrl
    });
  } catch (error) {
    console.error('Failed to inject content script:', error);
  }
});

// Handle download requests from content script
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.action === 'download') {
    chrome.downloads.download({
      url: message.url,
      filename: message.filename,
      saveAs: false
    })
    .then((downloadId) => {
      sendResponse({ success: true, downloadId });
    })
    .catch((error) => {
      console.error('Download failed:', error);
      sendResponse({ success: false, error: error.message });
    });
    
    return true; // Keep message channel open for async response
  }
});