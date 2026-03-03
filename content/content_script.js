/**
 * GM-Scraper - Content Script
 * Main orchestrator that monitors Google Maps and extracts data
 */

// Initialize parser
const parser = new MapsParser();
let isScrapingActive = false;
let scrapedPlaces = new Set(); // Track scraped URLs to avoid duplicates
let isBulkScraping = false;
let bulkScrapeProgress = { total: 0, scraped: 0, isComplete: false };

console.log('GM-Scraper: Content script loaded on', window.location.href);

/**
 * Save scraped data to storage
 */
async function saveToStorage(data) {
  if (!data || !data.name) {
    console.log('GM-Scraper: Invalid data, not saving');
    return;
  }

  // Create unique key based on Place ID, CID, or URL
  const uniqueKey = data.placeId || data.cid || data.mapsUrl;
  
  if (scrapedPlaces.has(uniqueKey)) {
    console.log('GM-Scraper: Already scraped this place, skipping');
    return;
  }

  try {
    // Get existing data
    const result = await chrome.storage.local.get(['places', 'stats']);
    const places = result.places || [];
    const stats = result.stats || { totalScraped: 0, lastScraped: null };

    // Check for duplicates in storage (by placeId, cid, or mapsUrl)
    const existingIndex = places.findIndex(p => 
      (p.placeId && p.placeId === data.placeId) ||
      (p.cid && p.cid === data.cid) ||
      (p.mapsUrl === data.mapsUrl)
    );

    if (existingIndex >= 0) {
      // Smart merge: update existing with new non-null values
      const existing = places[existingIndex];
      const merged = { ...existing };
      
      for (const key in data) {
        if (data[key] !== null && data[key] !== '' && data[key] !== undefined) {
          // Special handling for arrays and objects
          if (Array.isArray(data[key]) && data[key].length > 0) {
            merged[key] = data[key];
          } else if (typeof data[key] === 'object' && !Array.isArray(data[key])) {
            merged[key] = { ...merged[key], ...data[key] };
          } else {
            merged[key] = data[key];
          }
        }
      }
      
      places[existingIndex] = merged;
      console.log('GM-Scraper: Updated existing place:', merged.name);
    } else {
      // Add new place
      places.push(data);
      stats.totalScraped++;
      console.log('GM-Scraper: Saved new place:', data.name);
    }

    stats.lastScraped = new Date().toISOString();

    // Save back to storage
    await chrome.storage.local.set({ places, stats });
    
    // Mark as scraped in this session
    scrapedPlaces.add(uniqueKey);

    // Notify background script
    chrome.runtime.sendMessage({
      type: 'PLACE_SCRAPED',
      data: data
    });

  } catch (error) {
    console.error('GM-Scraper: Error saving to storage:', error);
  }
}

/**
 * Scrape current detail panel
 */
function scrapeDetailPanel() {
  console.log('GM-Scraper: Attempting to scrape detail panel...');
  
  const data = parser.parseDetailPanel();
  
  if (data) {
    saveToStorage(data);
    return true;
  }
  
  return false;
}

/**
 * Scrape all visible list results
 */
function scrapeListResults() {
  console.log('GM-Scraper: Attempting to scrape list results...');
  
  const results = parser.parseListResults();
  
  console.log(`GM-Scraper: Found ${results.length} results`);
  
  results.forEach(data => {
    saveToStorage(data);
  });
  
  return results.length;
}

/**
 * Auto-scrape based on page type
 */
function autoScrape() {
  if (!isScrapingActive) return;
  
  const pageType = parser.detectPageType();
  
  console.log('GM-Scraper: Auto-scrape triggered, page type:', pageType);
  
  if (pageType === 'detail') {
    // Wait a bit for content to load
    setTimeout(() => {
      scrapeDetailPanel();
    }, 1500);
  } else if (pageType === 'search') {
    setTimeout(() => {
      scrapeListResults();
    }, 2000);
  }
}

/**
 * Bulk scrape all results with infinite scroll
 * This will scroll through all Google Maps results and scrape everything
 */
async function startBulkScrape() {
  if (isBulkScraping) {
    console.log('GM-Scraper: Bulk scrape already in progress');
    return { success: false, message: 'Bulk scrape already in progress' };
  }
  
  const pageType = parser.detectPageType();
  if (pageType !== 'search') {
    return { success: false, message: 'Bulk scrape only works on search results pages' };
  }
  
  console.log('🚀 GM-Scraper: Starting bulk scrape with infinite scroll...');
  isBulkScraping = true;
  bulkScrapeProgress = { total: 0, scraped: 0, isComplete: false };
  
  // Get the scrollable results container
  const scrollContainer = document.querySelector('[role="feed"]') || 
                         document.querySelector('div[class*="section-scrollbox"]') ||
                         document.querySelector('[aria-label*="Results"]');
  
  if (!scrollContainer) {
    console.error('GM-Scraper: Could not find scrollable results container');
    isBulkScraping = false;
    return { success: false, message: 'Could not find results container' };
  }
  
  let previousHeight = 0;
  let stableCount = 0;
  let totalScraped = 0;
  const MAX_STABLE_CHECKS = 3; // Consider complete after 3 checks with no new results
  
  while (stableCount < MAX_STABLE_CHECKS && isBulkScraping) {
    // Scrape current visible results
    const scrapedCount = scrapeListResults();
    totalScraped += scrapedCount;
    
    console.log(`📊 GM-Scraper: Scraped ${scrapedCount} places (Total: ${totalScraped})`);
    
    // Notify popup of progress
    chrome.runtime.sendMessage({
      type: 'BULK_SCRAPE_PROGRESS',
      data: {
        scraped: totalScraped,
        isScrolling: true
      }
    });
    
    // Scroll to bottom
    const currentHeight = scrollContainer.scrollHeight;
    scrollContainer.scrollTo(0, currentHeight);
    
    // Wait for new content to load
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Check if new content was loaded
    if (scrollContainer.scrollHeight === currentHeight || currentHeight === previousHeight) {
      stableCount++;
      console.log(`⏸️ GM-Scraper: No new results (${stableCount}/${MAX_STABLE_CHECKS})`);
    } else {
      stableCount = 0; // Reset if new content loaded
    }
    
    previousHeight = currentHeight;
    
    // Safety check: Don't scrape forever
    if (totalScraped > 10000) {
      console.warn('GM-Scraper: Reached safety limit of 10,000 results');
      break;
    }
  }
  
  // Final scrape to catch any remaining
  const finalCount = scrapeListResults();
  totalScraped += finalCount;
  
  isBulkScraping = false;
  bulkScrapeProgress = { total: totalScraped, scraped: totalScraped, isComplete: true };
  
  console.log(`✅ GM-Scraper: Bulk scrape complete! Total scraped: ${totalScraped}`);
  
  // Notify popup of completion
  chrome.runtime.sendMessage({
    type: 'BULK_SCRAPE_COMPLETE',
    data: {
      total: totalScraped,
      isComplete: true
    }
  });
  
  return { success: true, total: totalScraped };
}

/**
 * Stop bulk scraping
 */
function stopBulkScrape() {
  console.log('🛑 GM-Scraper: Stopping bulk scrape...');
  isBulkScraping = false;
  return { success: true, message: 'Bulk scrape stopped' };
}

/**
 * Get bulk scrape progress
 */
function getBulkScrapeProgress() {
  return {
    isBulkScraping,
    ...bulkScrapeProgress
  };
}

/**
 * Set up MutationObserver to detect new content
 */
function setupObserver() {
  const observer = new MutationObserver((mutations) => {
    if (!isScrapingActive) return;
    
    // Check if significant content was added
    let shouldScrape = false;
    
    for (const mutation of mutations) {
      if (mutation.addedNodes.length > 0) {
        mutation.addedNodes.forEach(node => {
          if (node.nodeType === 1) { // Element node
            // Check if it's a result card or detail panel
            if (node.querySelector?.('[href*="/maps/place/"]') || 
                node.querySelector?.('[role="main"]')) {
              shouldScrape = true;
            }
          }
        });
      }
    }
    
    if (shouldScrape) {
      console.log('GM-Scraper: New content detected, triggering scrape...');
      // Debounce: wait for DOM to settle
      clearTimeout(window.gmScraperTimeout);
      window.gmScraperTimeout = setTimeout(() => {
        autoScrape();
      }, 1000);
    }
  });
  
  // Observe the main content area
  const targetNode = document.querySelector('#content-container') || document.body;
  
  observer.observe(targetNode, {
    childList: true,
    subtree: true
  });
  
  console.log('GM-Scraper: MutationObserver initialized');
}

/**
 * Listen for messages from popup
 */
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  console.log('GM-Scraper: Received message:', message.type);
  
  switch (message.type) {
    case 'SCRAPE_CURRENT':
      const pageType = parser.detectPageType();
      let count = 0;
      
      if (pageType === 'detail') {
        const success = scrapeDetailPanel();
        count = success ? 1 : 0;
      } else if (pageType === 'search') {
        count = scrapeListResults();
      }
      
      sendResponse({ success: true, count, pageType });
      break;
      
    case 'START_BULK_SCRAPE':
      // Start bulk scraping (async)
      startBulkScrape().then(result => {
        sendResponse(result);
      }).catch(error => {
        sendResponse({ success: false, error: error.message });
      });
      return true; // Keep channel open for async
      
    case 'STOP_BULK_SCRAPE':
      const stopResult = stopBulkScrape();
      sendResponse(stopResult);
      break;
      
    case 'GET_BULK_SCRAPE_PROGRESS':
      const progress = getBulkScrapeProgress();
      sendResponse(progress);
      break;
      
    case 'TOGGLE_AUTO_SCRAPE':
      isScrapingActive = message.enabled;
      console.log('GM-Scraper: Auto-scrape', isScrapingActive ? 'enabled' : 'disabled');
      
      if (isScrapingActive) {
        autoScrape(); // Trigger immediate scrape
      }
      
      sendResponse({ success: true, enabled: isScrapingActive });
      break;
      
    case 'GET_PAGE_INFO':
      // Detect filters before sending response
      const filters = parser.detectActiveFilters();
      
      sendResponse({
        pageType: parser.detectPageType(),
        url: window.location.href,
        isActive: isScrapingActive,
        filters: filters
      });
      break;
      
    default:
      sendResponse({ success: false, error: 'Unknown message type' });
  }
  
  return true; // Keep channel open for async response
});

/**
 * Initialize on load
 */
function init() {
  console.log('GM-Scraper: Initializing...');
  
  // Set up observer
  setupObserver();
  
  // Check if auto-scrape should be enabled (from storage)
  chrome.storage.local.get(['autoScrapeEnabled'], (result) => {
    if (result.autoScrapeEnabled) {
      isScrapingActive = true;
      console.log('GM-Scraper: Auto-scrape enabled from storage');
      autoScrape();
    }
  });
  
  // Notify that content script is ready
  chrome.runtime.sendMessage({ type: 'CONTENT_SCRIPT_READY' });
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}

// Handle navigation within Google Maps (SPA behavior)
let lastUrl = window.location.href;
setInterval(() => {
  if (window.location.href !== lastUrl) {
    lastUrl = window.location.href;
    console.log('GM-Scraper: URL changed, triggering scrape...');
    
    // Reset session tracking for new navigation
    scrapedPlaces.clear();
    
    if (isScrapingActive) {
      autoScrape();
    }
  }
}, 1000);

console.log('GM-Scraper: Content script fully initialized');
