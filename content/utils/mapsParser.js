/**
 * GM-Scraper - Maps Parser
 * Orchestrates extraction from Google Maps DOM
 */

class MapsParser {
  constructor() {
    this.sessionId = this.generateUUID();
    this.activeFilters = null;
  }

  /**
   * Generate UUID for session tracking
   */
  generateUUID() {
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
      const r = Math.random() * 16 | 0;
      const v = c === 'x' ? r : (r & 0x3 | 0x8);
      return v.toString(16);
    });
  }

  /**
   * Detect active Google Maps filters from the UI
   */
  detectActiveFilters() {
    const filters = {
      rating: null,
      priceLevel: null,
      openNow: false,
      categories: [],
      features: [],
      detected: false
    };

    try {
      // Check URL parameters for filters
      const urlParams = new URLSearchParams(window.location.search);
      
      // Rating filter (e.g., 4stars=true)
      if (window.location.href.includes('4stars=true')) {
        filters.rating = 4.0;
        filters.detected = true;
      }

      // Open now filter
      if (window.location.href.includes('open_now=true') || 
          document.querySelector('[aria-label*="Open now"]')?.getAttribute('aria-checked') === 'true') {
        filters.openNow = true;
        filters.detected = true;
      }

      // Price level filters ($ - $$$$)
      const priceLevels = [];
      for (let i = 1; i <= 4; i++) {
        if (window.location.href.includes(`price_level=${i}`)) {
          priceLevels.push(i);
          filters.detected = true;
        }
      }
      if (priceLevels.length > 0) {
        filters.priceLevel = priceLevels;
      }

      // Check for active filter chips in the UI
      const filterChips = document.querySelectorAll('[role="button"][aria-pressed="true"]');
      filterChips.forEach(chip => {
        const label = chip.textContent.trim().toLowerCase();
        
        if (label.includes('open now')) {
          filters.openNow = true;
          filters.detected = true;
        } else if (label.includes('rating') || label.includes('star')) {
          const ratingMatch = label.match(/(\d+(?:\.\d+)?)/);
          if (ratingMatch) {
            filters.rating = parseFloat(ratingMatch[1]);
            filters.detected = true;
          }
        } else if (label.includes('$')) {
          const dollarCount = (label.match(/\$/g) || []).length;
          if (!filters.priceLevel) filters.priceLevel = [];
          filters.priceLevel.push(dollarCount);
          filters.detected = true;
        } else {
          // Generic feature/category filter
          if (label.length > 0 && label.length < 50) {
            filters.features.push(label);
            filters.detected = true;
          }
        }
      });

      // Detect from sidebar filters
      const sidebarFilters = document.querySelectorAll('[role="group"] [aria-checked="true"]');
      sidebarFilters.forEach(filter => {
        const label = filter.textContent.trim();
        if (label && !filters.features.includes(label)) {
          filters.features.push(label);
          filters.detected = true;
        }
      });

    } catch (error) {
      console.error('GM-Scraper: Error detecting filters:', error);
    }

    this.activeFilters = filters.detected ? filters : null;
    
    if (filters.detected) {
      console.log('GM-Scraper: Active Google Maps filters detected:', filters);
    }

    return filters;
  }

  /**
   * Validate if scraped data matches active filters
   */
  validateAgainstFilters(data) {
    if (!this.activeFilters || !this.activeFilters.detected) {
      return { valid: true, reason: 'No filters active' };
    }

    const filters = this.activeFilters;
    const reasons = [];

    // Validate rating
    if (filters.rating !== null) {
      if (!data.averageRating || data.averageRating < filters.rating) {
        reasons.push(`Rating ${data.averageRating || 'N/A'} < ${filters.rating}`);
      }
    }

    // Validate open now
    if (filters.openNow) {
      // Check if business has hours and appears open
      const hoursText = data.openingHours?.toLowerCase() || '';
      const isClosed = hoursText.includes('closed') && !hoursText.includes('opens');
      
      if (isClosed) {
        reasons.push('Business is currently closed');
      }
    }

    // Validate price level (if we can extract it)
    if (filters.priceLevel && data.priceLevel) {
      if (!filters.priceLevel.includes(data.priceLevel)) {
        reasons.push(`Price level ${data.priceLevel} not in filter`);
      }
    }

    // Validate features/categories
    if (filters.features.length > 0) {
      const dataCategories = (data.categories || []).map(c => c.toLowerCase());
      const hasMatchingFeature = filters.features.some(feature => 
        dataCategories.some(cat => cat.includes(feature) || feature.includes(cat))
      );
      
      // Don't strictly filter by features as they might be accessibility/amenity filters
      // Just log it for information
      if (!hasMatchingFeature && dataCategories.length > 0) {
        console.log(`GM-Scraper: Note - Categories don't match feature filters: ${dataCategories.join(', ')}`);
      }
    }

    const valid = reasons.length === 0;
    
    if (!valid) {
      console.log(`GM-Scraper: Data validation failed for ${data.name}:`, reasons.join(', '));
    }

    return {
      valid: valid,
      reasons: reasons,
      filters: filters
    };
  }

  /**
   * Parse a single business from detail panel
   */
  parseDetailPanel() {
    // Detect active filters first
    this.detectActiveFilters();
    
    // Main content container for business details
    const container = document.querySelector('[role="main"]') || 
                     document.querySelector('div[class*="container"]');
    
    if (!container) {
      console.log('GM-Scraper: No detail panel found');
      return null;
    }

    const data = this.extractAllFields(container, 'Detail Panel');
    
    // Validate against active filters
    if (data) {
      const validation = this.validateAgainstFilters(data);
      data.filterValidation = validation;
      
      if (!validation.valid) {
        console.warn(`GM-Scraper: ${data.name} does not match active filters:`, validation.reasons);
        data.filterMismatch = true;
      } else {
        data.filterMismatch = false;
      }
    }
    
    console.log('GM-Scraper: Extracted detail panel data:', data);
    return data;
  }

  /**
   * Parse list results (search results cards)
   */
  parseListResults() {
    // Detect active filters first
    this.detectActiveFilters();
    
    const results = [];
    
    // Find all result cards in the list
    const cards = document.querySelectorAll('a[href*="/maps/place/"]');
    
    console.log(`GM-Scraper: Found ${cards.length} result cards`);
    
    cards.forEach((card, index) => {
      try {
        const data = this.extractFromCard(card);
        if (data && data.name) {
          // Validate against active filters
          const validation = this.validateAgainstFilters(data);
          data.filterValidation = validation;
          
          if (!validation.valid) {
            console.log(`GM-Scraper: Skipping ${data.name} - doesn't match filters:`, validation.reasons);
            data.filterMismatch = true;
            // Still add it but mark as mismatch - user can filter in popup
          } else {
            data.filterMismatch = false;
          }
          
          results.push(data);
        }
      } catch (e) {
        console.error(`Error parsing card ${index}:`, e);
      }
    });
    
    const validResults = results.filter(r => !r.filterMismatch);
    console.log(`GM-Scraper: ${validResults.length} of ${results.length} results match active filters`);
    
    return results;
  }

  /**
   * Extract from search result card
   */
  extractFromCard(card) {
    const container = card.closest('div[role="article"], div[class*="card"]') || card;
    
    // Basic extraction from card (limited info)
    const name = container.querySelector('[class*="fontHeadlineSmall"]')?.textContent?.trim() ||
                 card.getAttribute('aria-label')?.split(',')[0]?.trim();
    
    const rating = container.querySelector('[role="img"][aria-label*="star"]')?.getAttribute('aria-label');
    const ratingMatch = rating?.match(/([\d.]+)\s+star/i);
    
    const reviewText = container.innerText;
    const reviewMatch = reviewText.match(/([\d,]+)\s+review/i);
    
    const mapsUrl = card.href;
    const coords = extractCoordinates(mapsUrl);
    const cid = extractCID(mapsUrl);
    const placeId = extractPlaceId(mapsUrl);
    
    return {
      name: name || null,
      fullAddress: null, // Not available in card view
      street: null,
      municipality: null,
      categories: [],
      phone: null,
      phones: [],
      claimed: true, // Assume claimed if in results
      reviewCount: reviewMatch ? parseInt(reviewMatch[1].replace(/,/g, '')) : 0,
      averageRating: ratingMatch ? parseFloat(ratingMatch[1]) : null,
      reviewUrl: mapsUrl,
      mapsUrl: mapsUrl,
      latitude: coords.lat,
      longitude: coords.lng,
      website: null,
      domain: null,
      openingHours: null,
      featuredImage: null,
      cid: cid,
      placeId: placeId,
      kgmid: null,
      plusCode: null,
      knowledgeGraphUrl: null,
      email: null,
      socialMedias: {
        facebook: null,
        instagram: null,
        twitter: null,
        linkedin: null,
        youtube: null,
        yelp: null,
        airbnb: null,
        whatsapp: null
      },
      scrapedAt: new Date().toISOString(),
      sourceType: 'List',
      scrapeSessionId: this.sessionId,
      notes: ''
    };
  }

  /**
   * Extract all fields from detail container
   */
  extractAllFields(container, sourceType = 'Detail Panel') {
    const name = Extractors.getName(container);
    const fullAddress = Extractors.getAddress(container);
    const addressParts = parseAddress(fullAddress);
    const categories = Extractors.getCategories(container);
    const phone = Extractors.getPhone(container);
    const phones = Extractors.getAllPhones(container);
    const claimed = Extractors.isClaimed(container);
    const reviewCount = Extractors.getReviewCount(container);
    const averageRating = Extractors.getRating(container);
    const priceLevel = Extractors.getPriceLevel(container);
    const website = Extractors.getWebsite(container);
    const domain = extractDomain(website);
    const openingHours = Extractors.getOpeningHours(container);
    const featuredImage = Extractors.getFeaturedImage(container);
    const email = Extractors.getEmail(container);
    const socialMedias = Extractors.getSocialMedia(container);
    
    const mapsUrl = Extractors.getMapsUrl();
    const coords = Extractors.getCoordinates();
    const cid = Extractors.getCID();
    const placeId = Extractors.getPlaceId();
    const kgmid = Extractors.getKGMID();
    const plusCode = Extractors.getPlusCode(container);
    
    // Construct Knowledge Graph URL if KGMID exists
    const knowledgeGraphUrl = kgmid ? `https://www.google.com${kgmid}` : null;
    
    return {
      name: name,
      fullAddress: fullAddress,
      street: addressParts.street,
      municipality: addressParts.municipality,
      categories: categories,
      phone: phone,
      phones: phones,
      claimed: claimed,
      reviewCount: reviewCount,
      averageRating: averageRating,
      priceLevel: priceLevel,
      reviewUrl: mapsUrl, // Reviews are on the same page
      mapsUrl: mapsUrl,
      latitude: coords.lat,
      longitude: coords.lng,
      website: website,
      domain: domain,
      openingHours: openingHours,
      featuredImage: featuredImage,
      cid: cid,
      placeId: placeId,
      kgmid: kgmid,
      plusCode: plusCode,
      knowledgeGraphUrl: knowledgeGraphUrl,
      email: email,
      socialMedias: socialMedias,
      scrapedAt: new Date().toISOString(),
      sourceType: sourceType,
      scrapeSessionId: this.sessionId,
      notes: ''
    };
  }

  /**
   * Detect current page type
   */
  detectPageType() {
    const url = window.location.href;
    
    if (url.includes('/maps/place/')) {
      return 'detail';
    } else if (url.includes('/maps/search/')) {
      return 'search';
    }
    
    return 'unknown';
  }
}
