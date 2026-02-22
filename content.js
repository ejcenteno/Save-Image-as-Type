// ============================================
// EXTENSION: Save Image As Type
// FILE: content.js
//
// Injected into pages to handle image conversion
// and downloading. Receives messages from
// background script with conversion requests.
// ============================================

// Guard to prevent multiple listener registrations
if (typeof window.imageConverterInstalled === 'undefined') {
  window.imageConverterInstalled = true;

  // Listen for messages from background script
  chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
    if (message.action === 'convertImage') {
      handleImageConversion(message.imageUrl, message.format, message.pageUrl);
    }
  });
}

/**
 * Converts and downloads an image in the specified format
 * @param {string} imageUrl - URL of the image to convert
 * @param {string} format - Target format (png, webp, jpeg)
 * @param {string} pageUrl - URL of the page (for relative URL resolution)
 */
async function handleImageConversion(imageUrl, format, pageUrl) {
  try {
    // Resolve relative URLs
    const absoluteUrl = new URL(imageUrl, pageUrl).href;
    
    // Load and convert the image
    const blob = await convertImage(absoluteUrl, format);
    
    // Generate filename
    const filename = generateFilename(absoluteUrl, format);
    
    // Download the converted image
    await downloadImage(blob, filename);
    
    // Show success notification
    showNotification('✓ Image saved as ' + format.toUpperCase(), 'success');
  } catch (error) {
    console.error('Image conversion failed:', error);
    showNotification('✗ Failed to convert image: ' + error.message, 'error');
  }
}

/**
 * Converts an image to the specified format using Canvas API
 * @param {string} imageUrl - URL of the image
 * @param {string} format - Target format (png, webp, jpeg)
 * @returns {Promise<Blob>} - Converted image blob
 */
function convertImage(imageUrl, format) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    
    // Enable CORS for cross-origin images
    img.crossOrigin = 'anonymous';
    
    img.onload = () => {
      try {
        // Create canvas with image dimensions
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || img.width;
        canvas.height = img.naturalHeight || img.height;
        
        // Draw image to canvas
        const ctx = canvas.getContext('2d');
        
        // For JPEG, fill with white background (JPEG doesn't support transparency)
        if (format === 'jpeg') {
          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, canvas.width, canvas.height);
        }
        
        ctx.drawImage(img, 0, 0);
        
        // Convert to desired format
        const mimeType = `image/${format === 'jpeg' ? 'jpeg' : format}`;
        const quality = format === 'jpeg' ? 0.92 : 0.95; // High quality
        
        canvas.toBlob(
          (blob) => {
            if (blob) {
              resolve(blob);
            } else {
              reject(new Error('Canvas conversion failed'));
            }
          },
          mimeType,
          quality
        );
      } catch (error) {
        reject(new Error('Canvas drawing failed: ' + error.message));
      }
    };
    
    img.onerror = () => {
      reject(new Error('Failed to load image. It may be blocked by CORS policy.'));
    };
    
    // Load the image
    img.src = imageUrl;
  });
}

/**
 * Generates a filename for the converted image
 * @param {string} imageUrl - Original image URL
 * @param {string} format - Target format
 * @returns {string} - Filename with new extension
 */
function generateFilename(imageUrl, format) {
  try {
    // Extract filename from URL
    const url = new URL(imageUrl);
    const pathname = url.pathname;
    const filename = pathname.split('/').pop() || 'image';
    
    // Remove existing extension
    const nameWithoutExt = filename.replace(/\.[^.]+$/, '');
    
    // Add new extension
    return `${nameWithoutExt}.${format}`;
  } catch (error) {
    // Fallback for invalid URLs
    return `image-${Date.now()}.${format}`;
  }
}

/**
 * Downloads a blob as a file
 * @param {Blob} blob - File blob
 * @param {string} filename - Desired filename
 */
async function downloadImage(blob, filename) {
  // Create blob URL
  const blobUrl = URL.createObjectURL(blob);
  
  try {
    // Send download request to background script
    const response = await chrome.runtime.sendMessage({
      action: 'download',
      url: blobUrl,
      filename: filename
    });
    
    if (!response || !response.success) {
      throw new Error(response?.error || 'Download failed');
    }
    
    // Clean up blob URL after successful download
    setTimeout(() => {
      URL.revokeObjectURL(blobUrl);
    }, 1000);
  } catch (error) {
    console.error('Download via API failed:', error);
    // Clean up on error too
    URL.revokeObjectURL(blobUrl);
    throw error; // Re-throw so handleImageConversion shows error notification
  }
}

/**
 * Shows a temporary notification to the user
 * @param {string} message - Notification message
 * @param {string} type - Notification type (success, error)
 */
function showNotification(message, type) {
  // Check if notification already exists
  let notification = document.getElementById('save-image-notification');
  
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'save-image-notification';
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      padding: 12px 20px;
      border-radius: 6px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      font-size: 14px;
      font-weight: 500;
      box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
      z-index: 2147483647;
      transition: opacity 0.3s ease;
      pointer-events: none;
    `;
    document.body.appendChild(notification);
  }
  
  // Set colors based on type
  if (type === 'success') {
    notification.style.background = '#10b981';
    notification.style.color = '#ffffff';
  } else {
    notification.style.background = '#ef4444';
    notification.style.color = '#ffffff';
  }
  
  // Set message
  notification.textContent = message;
  notification.style.opacity = '1';
  
  // Auto-hide after 3 seconds
  setTimeout(() => {
    notification.style.opacity = '0';
    setTimeout(() => {
      if (notification.parentNode) {
        notification.parentNode.removeChild(notification);
      }
    }, 300);
  }, 3000);
}