/**
 * GM-Scraper - Background Service Worker
 * Handles messaging, data processing, and export operations
 */

console.log('GM-Scraper: Service worker initialized');

// Track active tabs and their scraping status
const activeTabs = new Map();

/**
 * Listen for messages from content scripts and popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('GM-Scraper Service Worker: Received message:', message.type);
  
  switch (message.type) {
    case 'CONTENT_SCRIPT_READY':
      if (sender.tab) {
        activeTabs.set(sender.tab.id, { ready: true, url: sender.tab.url });
        console.log(`Tab ${sender.tab.id} is ready for scraping`);
      }
      sendResponse({ success: true });
      break;
      
    case 'PLACE_SCRAPED':
      // Could be used for real-time notifications or external sync
      console.log('Place scraped:', message.data?.name);
      
      // Update badge with total count
      updateBadge();
      
      sendResponse({ success: true });
      break;
      
    case 'EXPORT_CSV':
      try {
        exportAsCSV(message.data, message.filename || 'gm-scraper-export.csv');
        sendResponse({ success: true });
      } catch (error) {
        console.error('CSV export error:', error);
        sendResponse({ success: false, error: error.message });
      }
      break;
      
    case 'EXPORT_JSON':
      try {
        exportAsJSON(message.data, message.filename || 'gm-scraper-export.json');
        sendResponse({ success: true });
      } catch (error) {
        console.error('JSON export error:', error);
        sendResponse({ success: false, error: error.message });
      }
      break;
      
    case 'GET_STATS':
      getStats().then(stats => sendResponse(stats));
      return true; // Keep channel open for async
      
    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
  
  return true;
});

/**
 * Update extension badge with total count
 */
async function updateBadge() {
  try {
    const result = await chrome.storage.local.get(['stats']);
    const stats = result.stats || { totalScraped: 0 };
    
    chrome.action.setBadgeText({ 
      text: stats.totalScraped > 0 ? stats.totalScraped.toString() : '' 
    });
    chrome.action.setBadgeBackgroundColor({ color: '#4CAF50' });
  } catch (error) {
    console.error('Error updating badge:', error);
  }
}

/**
 * Get statistics
 */
async function getStats() {
  const result = await chrome.storage.local.get(['places', 'stats']);
  const places = result.places || [];
  const stats = result.stats || { totalScraped: 0, lastScraped: null };
  
  return {
    totalPlaces: places.length,
    totalScraped: stats.totalScraped,
    lastScraped: stats.lastScraped,
    withWebsite: places.filter(p => p.website).length,
    withPhone: places.filter(p => p.phone).length,
    withAirBnB: places.filter(p => p.socialMedias?.airbnb).length,
    claimed: places.filter(p => p.claimed).length
  };
}

/**
 * Export data as CSV
 */
function exportAsCSV(data, filename) {
  try {
    // Define CSV headers
    const headers = [
      'Name', 'Full Address', 'Street', 'Municipality', 'Categories', 
      'Phone', 'All Phones', 'Claimed', 'Review Count', 'Average Rating',
      'Review URL', 'Maps URL', 'Latitude', 'Longitude', 'Website', 'Domain',
      'Opening Hours', 'Price Level', 'Featured Image', 'CID', 'Place ID', 'KGMID',
      'Plus Code', 'Knowledge Graph URL', 'Email',
      'Facebook', 'Instagram', 'Twitter', 'LinkedIn', 'YouTube', 'Yelp', 'AirBnB', 'WhatsApp',
      'Scraped At', 'Source Type', 'Session ID', 'Filter Mismatch', 'Notes'
    ];
    
    // Build CSV content
    let csv = headers.join(',') + '\n';
    
    data.forEach(place => {
      const row = [
        escapeCSV(place.name),
        escapeCSV(place.fullAddress),
        escapeCSV(place.street),
        escapeCSV(place.municipality),
        escapeCSV(place.categories?.join('; ')),
        escapeCSV(place.phone),
        escapeCSV(place.phones?.join('; ')),
        place.claimed ? 'Yes' : 'No',
        place.reviewCount || 0,
        place.averageRating || '',
        escapeCSV(place.reviewUrl),
        escapeCSV(place.mapsUrl),
        place.latitude || '',
        place.longitude || '',
        escapeCSV(place.website),
        escapeCSV(place.domain),
        escapeCSV(place.openingHours),
        place.priceLevel || '',
        escapeCSV(place.featuredImage),
        escapeCSV(place.cid),
        escapeCSV(place.placeId),
        escapeCSV(place.kgmid),
        escapeCSV(place.plusCode),
        escapeCSV(place.knowledgeGraphUrl),
        escapeCSV(place.email),
        escapeCSV(place.socialMedias?.facebook),
        escapeCSV(place.socialMedias?.instagram),
        escapeCSV(place.socialMedias?.twitter),
        escapeCSV(place.socialMedias?.linkedin),
        escapeCSV(place.socialMedias?.youtube),
        escapeCSV(place.socialMedias?.yelp),
        escapeCSV(place.socialMedias?.airbnb),
        escapeCSV(place.socialMedias?.whatsapp),
        escapeCSV(place.scrapedAt),
        escapeCSV(place.sourceType),
        escapeCSV(place.scrapeSessionId),
        place.filterMismatch ? 'Yes' : 'No',
        escapeCSV(place.notes)
      ];
      
      csv += row.join(',') + '\n';
    });
    
    // Trigger download
    downloadFile(csv, filename, 'text/csv');
    
    console.log('GM-Scraper: CSV export completed');
  } catch (error) {
    console.error('Error exporting CSV:', error);
  }
}

/**
 * Export data as JSON
 */
function exportAsJSON(data, filename) {
  try {
    const json = JSON.stringify(data, null, 2);
    downloadFile(json, filename, 'application/json');
    console.log('GM-Scraper: JSON export completed');
  } catch (error) {
    console.error('Error exporting JSON:', error);
  }
}

/**
 * Trigger file download
 */
function downloadFile(content, filename, mimeType) {
  try {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    
    console.log(`Attempting to download: ${filename} (${blob.size} bytes)`);
    
    chrome.downloads.download({
      url: url,
      filename: filename,
      saveAs: true,
      conflictAction: 'uniquify'
    }, (downloadId) => {
      if (chrome.runtime.lastError) {
        console.error('Download error:', chrome.runtime.lastError);
        throw new Error(chrome.runtime.lastError.message);
      } else {
        console.log('✅ Download started successfully:', downloadId);
        // Clean up the blob URL after a delay
        setTimeout(() => URL.revokeObjectURL(url), 5000);
      }
    });
  } catch (error) {
    console.error('Error in downloadFile:', error);
    throw error;
  }
}

/**
 * Escape CSV field
 */
function escapeCSV(value) {
  if (value === null || value === undefined) return '';
  
  const stringValue = String(value);
  
  // If contains comma, quote, or newline, wrap in quotes and escape quotes
  if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
    return `"${stringValue.replace(/"/g, '""')}"`;
  }
  
  return stringValue;
}

/**
 * Initialize badge on startup
 */
updateBadge();

console.log('GM-Scraper: Service worker ready');
