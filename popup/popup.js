/**
 * GM-Scraper - Popup UI Logic
 * Handles all UI interactions, filtering, searching, and exporting
 */

// State
let allPlaces = [];
let filteredPlaces = [];
let currentPage = 1;
const itemsPerPage = 10;
let isAutoScrapeEnabled = false;
let selectedPlaces = new Set();

// DOM Elements
const elements = {
  totalBadge: document.getElementById('totalBadge'),
  lastScraped: document.getElementById('lastScraped'),
  pageType: document.getElementById('pageType'),
  scrapeBtn: document.getElementById('scrapeBtn'),
  toggleAutoBtn: document.getElementById('toggleAutoBtn'),
  autoText: document.getElementById('autoText'),
  bulkScrapeBtn: document.getElementById('bulkScrapeBtn'),
  bulkText: document.getElementById('bulkText'),
  bulkProgress: document.getElementById('bulkProgress'),
  progressBar: document.getElementById('progressBar'),
  progressText: document.getElementById('progressText'),
  stopBulkBtn: document.getElementById('stopBulkBtn'),
  searchInput: document.getElementById('searchInput'),
  clearSearchBtn: document.getElementById('clearSearchBtn'),
  toggleFiltersBtn: document.getElementById('toggleFiltersBtn'),
  filterPanel: document.getElementById('filterPanel'),
  filterIcon: document.getElementById('filterIcon'),
  applyFiltersBtn: document.getElementById('applyFiltersBtn'),
  clearFiltersBtn: document.getElementById('clearFiltersBtn'),
  resultCount: document.getElementById('resultCount'),
  exportCsvBtn: document.getElementById('exportCsvBtn'),
  exportJsonBtn: document.getElementById('exportJsonBtn'),
  clearDataBtn: document.getElementById('clearDataBtn'),
  loadingMsg: document.getElementById('loadingMsg'),
  emptyMsg: document.getElementById('emptyMsg'),
  tableContainer: document.getElementById('tableContainer'),
  tableBody: document.getElementById('tableBody'),
  pagination: document.getElementById('pagination'),
  pageInfo: document.getElementById('pageInfo'),
  prevPageBtn: document.getElementById('prevPageBtn'),
  nextPageBtn: document.getElementById('nextPageBtn'),
  selectAll: document.getElementById('selectAll'),
  detailDrawer: document.getElementById('detailDrawer'),
  detailName: document.getElementById('detailName'),
  detailBody: document.getElementById('detailBody'),
  closeDrawerBtn: document.getElementById('closeDrawerBtn')
};

/**
 * Initialize popup
 */
async function init() {
  console.log('GM-Scraper Popup: Initializing...');
  
  // Load data
  await loadData();
  
  // Setup event listeners
  setupEventListeners();
  
  // Get page info from active tab
  await updatePageInfo();
  
  // Check auto-scrape status
  await checkAutoScrapeStatus();
}

/**
 * Setup all event listeners
 */
function setupEventListeners() {
  // Controls
  elements.scrapeBtn.addEventListener('click', handleScrape);
  elements.toggleAutoBtn.addEventListener('click', handleToggleAutoScrape);
  elements.bulkScrapeBtn.addEventListener('click', handleBulkScrape);
  elements.stopBulkBtn.addEventListener('click', handleStopBulkScrape);
  
  // Search
  elements.searchInput.addEventListener('input', handleSearch);
  elements.clearSearchBtn.addEventListener('click', () => {
    elements.searchInput.value = '';
    handleSearch();
  });
  
  // Filters
  elements.toggleFiltersBtn.addEventListener('click', toggleFilters);
  elements.applyFiltersBtn.addEventListener('click', applyFilters);
  elements.clearFiltersBtn.addEventListener('click', clearFilters);
  
  // Export
  elements.exportCsvBtn.addEventListener('click', () => exportData('csv'));
  elements.exportJsonBtn.addEventListener('click', () => exportData('json'));
  elements.clearDataBtn.addEventListener('click', clearAllData);
  
  // Pagination
  elements.prevPageBtn.addEventListener('click', () => changePage(-1));
  elements.nextPageBtn.addEventListener('click', () => changePage(1));
  
  // Select all
  elements.selectAll.addEventListener('change', handleSelectAll);
  
  // Detail drawer
  elements.closeDrawerBtn.addEventListener('click', closeDrawer);
  elements.detailDrawer.addEventListener('click', (e) => {
    if (e.target === elements.detailDrawer) closeDrawer();
  });
}

/**
 * Load data from storage
 */
async function loadData() {
  try {
    const result = await chrome.storage.local.get(['places', 'stats']);
    allPlaces = result.places || [];
    filteredPlaces = [...allPlaces];
    
    const stats = result.stats || { totalScraped: 0, lastScraped: null };
    
    // Update UI
    elements.totalBadge.textContent = `${allPlaces.length} places`;
    
    if (stats.lastScraped) {
      const date = new Date(stats.lastScraped);
      elements.lastScraped.textContent = date.toLocaleString();
    } else {
      elements.lastScraped.textContent = 'Never';
    }
    
    // Render table
    renderTable();
    
    console.log(`GM-Scraper: Loaded ${allPlaces.length} places`);
  } catch (error) {
    console.error('Error loading data:', error);
  }
}

/**
 * Render data table
 */
function renderTable() {
  elements.loadingMsg.style.display = 'none';
  
  if (filteredPlaces.length === 0) {
    elements.emptyMsg.style.display = 'block';
    elements.tableContainer.style.display = 'none';
    elements.pagination.style.display = 'none';
    elements.resultCount.textContent = '0 results';
    return;
  }
  
  elements.emptyMsg.style.display = 'none';
  elements.tableContainer.style.display = 'block';
  elements.pagination.style.display = 'flex';
  
  // Calculate pagination
  const totalPages = Math.ceil(filteredPlaces.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredPlaces.length);
  const pageData = filteredPlaces.slice(startIndex, endIndex);
  
  // Update result count
  elements.resultCount.textContent = `${filteredPlaces.length} result${filteredPlaces.length === 1 ? '' : 's'}`;
  
  // Render rows
  elements.tableBody.innerHTML = '';
  
  pageData.forEach((place, index) => {
    const row = createTableRow(place, startIndex + index);
    elements.tableBody.appendChild(row);
  });
  
  // Update pagination
  elements.pageInfo.textContent = `Page ${currentPage} of ${totalPages}`;
  elements.prevPageBtn.disabled = currentPage === 1;
  elements.nextPageBtn.disabled = currentPage === totalPages;
}

/**
 * Create table row
 */
function createTableRow(place, index) {
  const tr = document.createElement('tr');
  
  const isSelected = selectedPlaces.has(index);
  
  // Add class if it doesn't match filters
  if (place.filterMismatch) {
    tr.classList.add('filter-mismatch');
    tr.title = place.filterValidation?.reasons?.join(', ') || 'Does not match Google Maps filters';
  }
  
  tr.innerHTML = `
    <td><input type="checkbox" class="row-select" data-index="${index}" ${isSelected ? 'checked' : ''}></td>
    <td>
      <div class="place-name" title="${escapeHtml(place.name || 'N/A')}">
        ${escapeHtml(place.name || 'N/A')}
        ${place.filterMismatch ? '<span class="mismatch-badge" title="Does not match Google Maps filters">⚠️</span>' : ''}
      </div>
    </td>
    <td>
      <div class="rating">
        ${place.averageRating ? `<span class="rating-value">⭐ ${place.averageRating}</span>` : '-'}
        ${place.reviewCount ? `<span style="font-size: 11px; color: #6c757d;">(${place.reviewCount})</span>` : ''}
        ${place.priceLevel ? `<span style="font-size: 11px; color: #28a745; margin-left: 4px;">${'$'.repeat(place.priceLevel)}</span>` : ''}
      </div>
    </td>
    <td>${place.categories && place.categories.length > 0 ? `<span class="category-tag">${escapeHtml(place.categories[0])}</span>` : '-'}</td>
    <td>${place.phone ? `<a href="tel:${place.phone}" class="phone-link">${escapeHtml(place.phone)}</a>` : '-'}</td>
    <td>${escapeHtml(place.municipality || '-')}</td>
    <td>
      <div class="action-icons">
        <button title="View Details" data-action="view" data-index="${index}">👁️</button>
        <button title="Open in Maps" data-action="maps" data-url="${place.mapsUrl}">🗺️</button>
        ${place.website ? `<button title="Visit Website" data-action="website" data-url="${place.website}">🌐</button>` : ''}
        ${place.socialMedias?.airbnb ? `<button title="AirBnB Link" data-action="airbnb" data-url="${place.socialMedias.airbnb}">🏠</button>` : ''}
      </div>
    </td>
  `;
  
  // Add event listeners to action buttons
  tr.querySelectorAll('[data-action]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const action = e.currentTarget.getAttribute('data-action');
      const btnIndex = e.currentTarget.getAttribute('data-index');
      const url = e.currentTarget.getAttribute('data-url');
      
      if (action === 'view') {
        showDetails(parseInt(btnIndex));
      } else if (action === 'maps' || action === 'website' || action === 'airbnb') {
        chrome.tabs.create({ url });
      }
    });
  });
  
  // Add checkbox listener
  const checkbox = tr.querySelector('.row-select');
  checkbox.addEventListener('change', (e) => {
    const idx = parseInt(e.target.getAttribute('data-index'));
    if (e.target.checked) {
      selectedPlaces.add(idx);
    } else {
      selectedPlaces.delete(idx);
    }
    updateSelectAllState();
  });
  
  return tr;
}

/**
 * Show detail drawer
 */
function showDetails(index) {
  const place = filteredPlaces[index];
  if (!place) return;
  
  elements.detailName.textContent = place.name || 'Business Details';
  
  // Build detail HTML
  let html = '';
  
  // Basic Info
  if (place.fullAddress) {
    html += createDetailRow('Full Address', place.fullAddress);
  }
  
  if (place.categories && place.categories.length > 0) {
    html += createDetailRow('Categories', place.categories.join(', '));
  }
  
  // Contact
  if (place.phone) {
    html += createDetailRow('Primary Phone', `<a href="tel:${place.phone}">${place.phone}</a>`);
  }
  
  if (place.phones && place.phones.length > 1) {
    html += createDetailRow('All Phones', place.phones.join(', '));
  }
  
  if (place.email) {
    html += createDetailRow('Email', `<a href="mailto:${place.email}">${place.email}</a>`);
  }
  
  // Web Presence
  if (place.website) {
    html += createDetailRow('Website', `<a href="${place.website}" target="_blank">${place.domain || place.website}</a>`);
  }
  
  // Social Media
  const socials = [];
  if (place.socialMedias) {
    if (place.socialMedias.facebook) socials.push(`<a href="${place.socialMedias.facebook}" class="social-link" target="_blank">📘 Facebook</a>`);
    if (place.socialMedias.instagram) socials.push(`<a href="${place.socialMedias.instagram}" class="social-link" target="_blank">📷 Instagram</a>`);
    if (place.socialMedias.twitter) socials.push(`<a href="${place.socialMedias.twitter}" class="social-link" target="_blank">🐦 Twitter</a>`);
    if (place.socialMedias.linkedin) socials.push(`<a href="${place.socialMedias.linkedin}" class="social-link" target="_blank">💼 LinkedIn</a>`);
    if (place.socialMedias.youtube) socials.push(`<a href="${place.socialMedias.youtube}" class="social-link" target="_blank">📺 YouTube</a>`);
    if (place.socialMedias.yelp) socials.push(`<a href="${place.socialMedias.yelp}" class="social-link" target="_blank">⭐ Yelp</a>`);
    if (place.socialMedias.airbnb) socials.push(`<a href="${place.socialMedias.airbnb}" class="social-link" target="_blank">🏠 AirBnB</a>`);
    if (place.socialMedias.whatsapp) socials.push(`<a href="${place.socialMedias.whatsapp}" class="social-link" target="_blank">💬 WhatsApp</a>`);
  }
  
  if (socials.length > 0) {
    html += `<div class="detail-row"><div class="detail-label">Social Media</div><div class="social-links">${socials.join('')}</div></div>`;
  }
  
  // Rating & Reviews
  if (place.averageRating) {
    html += createDetailRow('Rating', `⭐ ${place.averageRating} (${place.reviewCount || 0} reviews)`);
  }
  
  // Price Level
  if (place.priceLevel) {
    html += createDetailRow('Price Level', '💰 ' + '$'.repeat(place.priceLevel));
  }
  
  // Hours
  if (place.openingHours) {
    html += createDetailRow('Opening Hours', place.openingHours);
  }
  
  // Filter Validation Status
  if (place.filterValidation && place.filterValidation.filters && place.filterValidation.filters.detected) {
    const validationStatus = place.filterValidation.valid 
      ? '✅ Matches Google Maps filters' 
      : `⚠️ Does not match filters: ${place.filterValidation.reasons.join(', ')}`;
    html += createDetailRow('Filter Validation', validationStatus);
  }
  
  // Location
  if (place.latitude && place.longitude) {
    html += createDetailRow('Coordinates', `${place.latitude}, ${place.longitude}`);
  }
  
  if (place.plusCode) {
    html += createDetailRow('Plus Code', place.plusCode);
  }
  
  // IDs
  if (place.cid) {
    html += createDetailRow('CID', place.cid);
  }
  
  if (place.placeId) {
    html += createDetailRow('Place ID', place.placeId);
  }
  
  if (place.kgmid) {
    html += createDetailRow('KGMID', place.kgmid);
  }
  
  // Status
  html += createDetailRow('Claimed', place.claimed ? '✅ Yes' : '❌ No');
  
  // Links
  if (place.mapsUrl) {
    html += createDetailRow('Google Maps', `<a href="${place.mapsUrl}" target="_blank">Open in Maps</a>`);
  }
  
  if (place.knowledgeGraphUrl) {
    html += createDetailRow('Knowledge Graph', `<a href="${place.knowledgeGraphUrl}" target="_blank">View KG</a>`);
  }
  
  // Image
  if (place.featuredImage) {
    html += `<div class="detail-row"><div class="detail-label">Featured Image</div><img src="${place.featuredImage}" class="detail-image" alt="Business image"></div>`;
  }
  
  // Metadata
  html += createDetailRow('Scraped At', new Date(place.scrapedAt).toLocaleString());
  html += createDetailRow('Source Type', place.sourceType);
  
  elements.detailBody.innerHTML = html;
  elements.detailDrawer.style.display = 'flex';
}

/**
 * Create detail row
 */
function createDetailRow(label, value) {
  return `
    <div class="detail-row">
      <div class="detail-label">${label}</div>
      <div class="detail-value">${value}</div>
    </div>
  `;
}

/**
 * Close detail drawer
 */
function closeDrawer() {
  elements.detailDrawer.style.display = 'none';
}

/**
 * Handle search
 */
function handleSearch() {
  const query = elements.searchInput.value.toLowerCase().trim();
  
  if (!query) {
    filteredPlaces = [...allPlaces];
  } else {
    filteredPlaces = allPlaces.filter(place => {
      return (
        place.name?.toLowerCase().includes(query) ||
        place.fullAddress?.toLowerCase().includes(query) ||
        place.municipality?.toLowerCase().includes(query) ||
        place.phone?.includes(query) ||
        place.categories?.some(cat => cat.toLowerCase().includes(query)) ||
        place.domain?.toLowerCase().includes(query)
      );
    });
  }
  
  currentPage = 1;
  renderTable();
}

/**
 * Toggle filter panel
 */
function toggleFilters() {
  const isHidden = elements.filterPanel.style.display === 'none';
  elements.filterPanel.style.display = isHidden ? 'block' : 'none';
  elements.filterIcon.textContent = isHidden ? '▲' : '▼';
}

/**
 * Apply filters
 */
function applyFilters() {
  const category = document.getElementById('filterCategory').value.toLowerCase().trim();
  const city = document.getElementById('filterCity').value.toLowerCase().trim();
  const ratingMin = parseFloat(document.getElementById('filterRatingMin').value) || 0;
  const ratingMax = parseFloat(document.getElementById('filterRatingMax').value) || 5;
  const hasWebsite = document.getElementById('filterHasWebsite').checked;
  const hasPhone = document.getElementById('filterHasPhone').checked;
  const claimed = document.getElementById('filterClaimed').checked;
  const hasAirBnB = document.getElementById('filterHasAirBnB').checked;
  const noWebsiteSpecial = document.getElementById('filterNoWebsiteSpecial').checked;
  
  const specialKeywords = ['hotel', 'restaurant', 'cafe', 'coffee shop', 'inn', 'lodging', 'resort', 'diner', 'eatery', 'bistro'];

  filteredPlaces = allPlaces.filter(place => {
    // Category filter
    if (category && !place.categories?.some(cat => cat.toLowerCase().includes(category))) {
      return false;
    }
    
    // City filter
    if (city && !place.municipality?.toLowerCase().includes(city)) {
      return false;
    }
    
    // Rating filter
    if (place.averageRating && (place.averageRating < ratingMin || place.averageRating > ratingMax)) {
      return false;
    }
    
    // Status filters
    if (hasWebsite && !place.website) return false;
    if (hasPhone && !place.phone) return false;
    if (claimed && !place.claimed) return false;
    if (hasAirBnB && !place.socialMedias?.airbnb) return false;

    // Special Filter: No Website (Hotels/Restaurants/Cafes)
    if (noWebsiteSpecial) {
      const hasSpecialCategory = place.categories?.some(cat => 
        specialKeywords.some(keyword => cat.toLowerCase().includes(keyword))
      );
      if (place.website || !hasSpecialCategory) {
        return false;
      }
    }
    
    return true;
  });
  
  currentPage = 1;
  renderTable();
}

/**
 * Clear all filters
 */
function clearFilters() {
  document.getElementById('filterCategory').value = '';
  document.getElementById('filterCity').value = '';
  document.getElementById('filterRatingMin').value = '';
  document.getElementById('filterRatingMax').value = '';
  document.getElementById('filterHasWebsite').checked = false;
  document.getElementById('filterHasPhone').checked = false;
  document.getElementById('filterClaimed').checked = false;
  document.getElementById('filterHasAirBnB').checked = false;
  document.getElementById('filterNoWebsiteSpecial').checked = false;
  
  filteredPlaces = [...allPlaces];
  currentPage = 1;
  renderTable();
}

/**
 * Change page
 */
function changePage(delta) {
  const totalPages = Math.ceil(filteredPlaces.length / itemsPerPage);
  currentPage = Math.max(1, Math.min(currentPage + delta, totalPages));
  renderTable();
}

/**
 * Handle select all
 */
function handleSelectAll() {
  const isChecked = elements.selectAll.checked;
  
  if (isChecked) {
    // Select all in current filtered results
    filteredPlaces.forEach((_, index) => selectedPlaces.add(index));
  } else {
    selectedPlaces.clear();
  }
  
  renderTable();
}

/**
 * Update select all state
 */
function updateSelectAllState() {
  const visibleCount = filteredPlaces.length;
  const selectedCount = Array.from(selectedPlaces).filter(idx => idx < visibleCount).length;
  
  elements.selectAll.checked = selectedCount > 0 && selectedCount === visibleCount;
  elements.selectAll.indeterminate = selectedCount > 0 && selectedCount < visibleCount;
}

/**
 * Handle scrape button
 */
async function handleScrape() {
  elements.scrapeBtn.disabled = true;
  elements.scrapeBtn.innerHTML = '<span class="icon">⏳</span> Scraping...';
  
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    const response = await chrome.tabs.sendMessage(tab.id, { type: 'SCRAPE_CURRENT' });
    
    if (response.success) {
      console.log(`Scraped ${response.count} places`);
      
      // Reload data
      setTimeout(() => loadData(), 500);
    }
  } catch (error) {
    console.error('Error scraping:', error);
    alert('Error: Make sure you are on a Google Maps page.');
  } finally {
    elements.scrapeBtn.disabled = false;
    elements.scrapeBtn.innerHTML = '<span class="icon">⚡</span> Scrape Current';
  }
}

/**
 * Handle toggle auto-scrape
 */
async function handleToggleAutoScrape() {
  isAutoScrapeEnabled = !isAutoScrapeEnabled;
  
  // Save to storage
  await chrome.storage.local.set({ autoScrapeEnabled: isAutoScrapeEnabled });
  
  // Update UI
  updateAutoScrapeUI();
  
  // Send message to content script
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { 
      type: 'TOGGLE_AUTO_SCRAPE', 
      enabled: isAutoScrapeEnabled 
    });
  } catch (error) {
    console.error('Error toggling auto-scrape:', error);
  }
}

/**
 * Handle bulk scrape - scrapes ALL results with infinite scroll
 */
async function handleBulkScrape() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (!tab.url?.includes('google.com/maps')) {
      alert('Please navigate to Google Maps first.');
      return;
    }
    
    // Show progress UI
    elements.bulkProgress.style.display = 'block';
    elements.bulkScrapeBtn.disabled = true;
    elements.bulkText.textContent = 'Scraping...';
    elements.progressBar.style.width = '0%';
    elements.progressText.textContent = 'Starting bulk scrape...';
    
    // Start bulk scraping
    const response = await chrome.tabs.sendMessage(tab.id, { 
      type: 'START_BULK_SCRAPE'
    });
    
    if (response.success) {
      // Poll for progress
      startProgressPolling(tab.id);
    } else {
      alert(response.message || 'Failed to start bulk scrape');
      resetBulkUI();
    }
    
  } catch (error) {
    console.error('Error starting bulk scrape:', error);
    alert('Error starting bulk scrape. Make sure you\'re on a Google Maps search results page.');
    resetBulkUI();
  }
}

/**
 * Handle stop bulk scrape
 */
async function handleStopBulkScrape() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    await chrome.tabs.sendMessage(tab.id, { type: 'STOP_BULK_SCRAPE' });
    resetBulkUI();
    showNotification('Bulk scrape stopped');
  } catch (error) {
    console.error('Error stopping bulk scrape:', error);
  }
}

/**
 * Start polling for bulk scrape progress
 */
function startProgressPolling(tabId) {
  const pollInterval = setInterval(async () => {
    try {
      const response = await chrome.tabs.sendMessage(tabId, { 
        type: 'GET_BULK_SCRAPE_PROGRESS' 
      });
      
      if (response.isBulkScraping) {
        // Update progress
        elements.progressText.textContent = `Scraped ${response.scraped} places...`;
        // Indeterminate progress (we don't know total until complete)
        elements.progressBar.style.width = '100%';
        elements.progressBar.style.animation = 'pulse 1.5s infinite';
      } else if (response.isComplete) {
        // Complete
        clearInterval(pollInterval);
        elements.progressText.textContent = `✅ Complete! Scraped ${response.total} places`;
        elements.progressBar.style.width = '100%';
        elements.progressBar.style.animation = 'none';
        
        // Reload data
        await loadData();
        
        // Hide progress after delay
        setTimeout(() => {
          resetBulkUI();
          showNotification(`🎉 Bulk scrape complete! ${response.total} places scraped`);
        }, 3000);
      }
    } catch (error) {
      console.error('Error polling progress:', error);
      clearInterval(pollInterval);
      resetBulkUI();
    }
  }, 1000);
}

/**
 * Reset bulk scraping UI
 */
function resetBulkUI() {
  elements.bulkProgress.style.display = 'none';
  elements.bulkScrapeBtn.disabled = false;
  elements.bulkText.textContent = 'Scrape All Results';
  elements.progressBar.style.width = '0%';
}

/**
 * Check auto-scrape status
 */
async function checkAutoScrapeStatus() {
  const result = await chrome.storage.local.get(['autoScrapeEnabled']);
  isAutoScrapeEnabled = result.autoScrapeEnabled || false;
  updateAutoScrapeUI();
}

/**
 * Update auto-scrape UI
 */
function updateAutoScrapeUI() {
  elements.autoText.textContent = isAutoScrapeEnabled ? 'Auto: ON' : 'Auto: OFF';
  
  if (isAutoScrapeEnabled) {
    elements.toggleAutoBtn.classList.add('active');
  } else {
    elements.toggleAutoBtn.classList.remove('active');
  }
}

/**
 * Update page info and detect Google Maps filters
 */
async function updatePageInfo() {
  try {
    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    
    if (tab.url?.includes('google.com/maps')) {
      const response = await chrome.tabs.sendMessage(tab.id, { type: 'GET_PAGE_INFO' });
      
      if (response.pageType === 'detail') {
        elements.pageType.textContent = 'Detail Page';
      } else if (response.pageType === 'search') {
        elements.pageType.textContent = 'Search Results';
      } else {
        elements.pageType.textContent = 'Maps';
      }
      
      // Display Google Maps filter status if available
      if (response.filters && response.filters.detected) {
        displayMapsFilters(response.filters);
      }
    } else {
      elements.pageType.textContent = 'Not on Maps';
      elements.scrapeBtn.disabled = true;
    }
  } catch (error) {
    elements.pageType.textContent = 'Unknown';
  }
}

/**
 * Display detected Google Maps filters
 */
function displayMapsFilters(filters) {
  const statusDiv = document.getElementById('mapsFilterStatus');
  const detailsSpan = document.getElementById('mapsFilterDetails');
  
  if (!statusDiv || !detailsSpan) return;
  
  const filterParts = [];
  
  if (filters.rating) {
    filterParts.push(`⭐ ${filters.rating}+`);
  }
  
  if (filters.priceLevel && filters.priceLevel.length > 0) {
    filterParts.push(`💰 ${filters.priceLevel.map(p => '$'.repeat(p)).join(', ')}`);
  }
  
  if (filters.openNow) {
    filterParts.push('🕐 Open now');
  }
  
  if (filters.features && filters.features.length > 0) {
    filterParts.push(`🏷️ ${filters.features.slice(0, 2).join(', ')}`);
  }
  
  if (filterParts.length > 0) {
    detailsSpan.textContent = filterParts.join(' • ');
    statusDiv.style.display = 'flex';
  } else {
    statusDiv.style.display = 'none';
  }
}

/**
 * Export data
 */
async function exportData(format) {
  const dataToExport = selectedPlaces.size > 0 
    ? Array.from(selectedPlaces).map(idx => filteredPlaces[idx])
    : filteredPlaces;
  
  if (dataToExport.length === 0) {
    alert('No data to export. Please scrape some data first.');
    return;
  }
  
  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  const filename = `gm-scraper-${timestamp}.${format}`;
  
  console.log(`Exporting ${dataToExport.length} places as ${format.toUpperCase()}...`);
  
  try {
    const response = await chrome.runtime.sendMessage({
      type: format === 'csv' ? 'EXPORT_CSV' : 'EXPORT_JSON',
      data: dataToExport,
      filename
    });
    
    if (response && response.success) {
      console.log(`✅ Successfully exported ${dataToExport.length} places as ${format.toUpperCase()}`);
      // Show success message
      showNotification(`✅ Exported ${dataToExport.length} places as ${format.toUpperCase()}`);
    } else {
      throw new Error(response?.error || 'Export failed');
    }
  } catch (error) {
    console.error('Export error:', error);
    alert(`Export failed: ${error.message}. Check the console for details.`);
  }
}

/**
 * Show notification message
 */
function showNotification(message) {
  // Create notification element if it doesn't exist
  let notification = document.getElementById('notification');
  if (!notification) {
    notification = document.createElement('div');
    notification.id = 'notification';
    notification.style.cssText = `
      position: fixed;
      top: 10px;
      right: 10px;
      background: #4CAF50;
      color: white;
      padding: 12px 20px;
      border-radius: 4px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      z-index: 10000;
      font-size: 14px;
      animation: slideIn 0.3s ease-out;
    `;
    document.body.appendChild(notification);
  }
  
  notification.textContent = message;
  notification.style.display = 'block';
  
  // Hide after 3 seconds
  setTimeout(() => {
    notification.style.display = 'none';
  }, 3000);
}

/**
 * Clear all data
 */
async function clearAllData() {
  if (!confirm('Are you sure you want to delete all scraped data? This cannot be undone.')) {
    return;
  }
  
  try {
    await chrome.storage.local.set({ 
      places: [], 
      stats: { totalScraped: 0, lastScraped: null } 
    });
    
    allPlaces = [];
    filteredPlaces = [];
    selectedPlaces.clear();
    
    await loadData();
    
    console.log('All data cleared');
  } catch (error) {
    console.error('Error clearing data:', error);
  }
}

/**
 * Escape HTML
 */
function escapeHtml(text) {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

// Initialize on load
document.addEventListener('DOMContentLoaded', init);

// Listen for storage changes (real-time updates)
chrome.storage.onChanged.addListener((changes, namespace) => {
  if (namespace === 'local' && (changes.places || changes.stats)) {
    console.log('Storage changed, reloading data...');
    loadData();
  }
});
