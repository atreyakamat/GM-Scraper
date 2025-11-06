/**
 * GM-Scraper - DOM Extractors
 * Multi-tiered extraction functions for Google Maps data
 */

const Extractors = {
  /**
   * Extract business name
   */
  getName(container) {
    // Tier 1: Main heading
    const h1 = container.querySelector('h1');
    if (h1?.textContent) return h1.textContent.trim();
    
    // Tier 2: ARIA label
    const ariaLabel = container.querySelector('[aria-label*="heading"]');
    if (ariaLabel?.textContent) return ariaLabel.textContent.trim();
    
    // Tier 3: Title attribute
    const titleElem = container.querySelector('[title]');
    if (titleElem?.title) return titleElem.title.trim();
    
    return null;
  },

  /**
   * Extract full address
   */
  getAddress(container) {
    // Tier 1: data-item-id
    const addressElem = container.querySelector('[data-item-id="address"]');
    if (addressElem?.textContent) return addressElem.textContent.trim();
    
    // Tier 2: Button with address class
    const addressBtn = container.querySelector('button[data-item-id="address"]');
    if (addressBtn?.getAttribute('aria-label')) {
      return addressBtn.getAttribute('aria-label').replace('Address: ', '').trim();
    }
    
    // Tier 3: Search for address pattern in text
    const allText = container.innerText;
    const addressMatch = allText.match(/Address[:\s]+([^\n]+)/i);
    if (addressMatch) return addressMatch[1].trim();
    
    return null;
  },

  /**
   * Extract categories/tags
   */
  getCategories(container) {
    const categories = [];
    
    // Look for category buttons or spans
    const categoryElements = container.querySelectorAll('button[jsaction*="category"], span[class*="category"]');
    categoryElements.forEach(elem => {
      const text = elem.textContent.trim();
      if (text && text.length < 50) categories.push(text);
    });
    
    // Alternative: Look near rating for category info
    const ratingParent = container.querySelector('[role="img"][aria-label*="star"]')?.parentElement;
    if (ratingParent) {
      const categoryText = ratingParent.querySelector('span:not([aria-hidden])')?.textContent;
      if (categoryText && !categories.includes(categoryText)) {
        categories.push(categoryText.trim());
      }
    }
    
    return [...new Set(categories)];
  },

  /**
   * Extract primary phone number
   */
  getPhone(container) {
    // Tier 1: Phone button with data-item-id
    const phoneBtn = container.querySelector('[data-item-id*="phone"]');
    if (phoneBtn) {
      const ariaLabel = phoneBtn.getAttribute('aria-label');
      if (ariaLabel) {
        const phoneMatch = ariaLabel.match(/[\d\s\(\)\+\-]+/);
        if (phoneMatch) return phoneMatch[0].trim();
      }
    }
    
    // Tier 2: Link with tel: protocol
    const telLink = container.querySelector('a[href^="tel:"]');
    if (telLink) {
      return telLink.href.replace('tel:', '').trim();
    }
    
    // Tier 3: Use regex on visible text
    const phones = extractPhones(container.innerText);
    return phones.length > 0 ? phones[0] : null;
  },

  /**
   * Extract all phone numbers
   */
  getAllPhones(container) {
    const phones = new Set();
    
    // Check all tel: links
    container.querySelectorAll('a[href^="tel:"]').forEach(link => {
      phones.add(link.href.replace('tel:', '').trim());
    });
    
    // Use regex on all text
    const regexPhones = extractPhones(container.innerText);
    regexPhones.forEach(p => phones.add(p));
    
    return Array.from(phones);
  },

  /**
   * Check if business is claimed
   */
  isClaimed(container) {
    // If "Claim this business" button exists, it's NOT claimed
    const claimButton = container.querySelector('button[aria-label*="Claim"]');
    return !claimButton; // Inverse logic
  },

  /**
   * Extract review count
   */
  getReviewCount(container) {
    // Look for reviews text
    const reviewElements = container.querySelectorAll('[aria-label*="review"], [aria-label*="Review"]');
    for (const elem of reviewElements) {
      const label = elem.getAttribute('aria-label');
      const match = label?.match(/([\d,]+)\s+review/i);
      if (match) {
        return parseInt(match[1].replace(/,/g, ''));
      }
    }
    
    // Alternative: Look in text
    const text = container.innerText;
    const match = text.match(/([\d,]+)\s+review/i);
    if (match) {
      return parseInt(match[1].replace(/,/g, ''));
    }
    
    return 0;
  },

  /**
   * Extract average rating
   */
  getRating(container) {
    // Look for star rating
    const ratingElem = container.querySelector('[role="img"][aria-label*="star"]');
    if (ratingElem) {
      const label = ratingElem.getAttribute('aria-label');
      const match = label?.match(/([\d.]+)\s+star/i);
      if (match) {
        return parseFloat(match[1]);
      }
    }
    
    return null;
  },

  /**
   * Extract price level ($ to $$$$)
   */
  getPriceLevel(container) {
    // Look for price level indicator
    const priceElements = container.querySelectorAll('[aria-label*="Price"], [aria-label*="price"]');
    for (const elem of priceElements) {
      const label = elem.getAttribute('aria-label');
      const dollarMatch = label?.match(/\$+/);
      if (dollarMatch) {
        return dollarMatch[0].length; // Number of $ signs (1-4)
      }
    }
    
    // Alternative: Look in text for dollar signs pattern
    const text = container.innerText;
    const priceMatch = text.match(/Price:\s*(\$+)/i);
    if (priceMatch) {
      return priceMatch[1].length;
    }
    
    // Look for dollar signs near "price" or standalone
    const lines = text.split('\n');
    for (const line of lines) {
      if (line.includes('$') && line.length < 20) {
        const dollarMatch = line.match(/\$+/);
        if (dollarMatch && dollarMatch[0].length <= 4) {
          return dollarMatch[0].length;
        }
      }
    }
    
    return null;
  },

  /**
   * Extract website URL
   */
  getWebsite(container) {
    // Look for website button or link
    const websiteBtn = container.querySelector('[data-item-id="authority"]');
    if (websiteBtn?.href) return websiteBtn.href;
    
    // Look for external links (not google.com)
    const links = container.querySelectorAll('a[href]');
    for (const link of links) {
      const href = link.href;
      if (href && 
          !href.includes('google.com') && 
          !href.includes('gstatic.com') &&
          !href.startsWith('mailto:') &&
          !href.startsWith('tel:') &&
          href.startsWith('http')) {
        // Filter out social media to get actual website
        const socialDomains = ['facebook.com', 'instagram.com', 'twitter.com', 'linkedin.com', 'youtube.com', 'yelp.com', 'airbnb.com'];
        if (!socialDomains.some(domain => href.includes(domain))) {
          return href;
        }
      }
    }
    
    return null;
  },

  /**
   * Extract opening hours
   */
  getOpeningHours(container) {
    const hours = [];
    
    // Look for hours table/list
    const hoursContainer = container.querySelector('[aria-label*="Hours"]');
    if (hoursContainer) {
      const rows = hoursContainer.querySelectorAll('tr, div[class*="row"]');
      rows.forEach(row => {
        const text = row.textContent.trim();
        if (text) hours.push(text);
      });
    }
    
    // Alternative: Look for "Open" or "Closed" text
    if (hours.length === 0) {
      const statusMatch = container.innerText.match(/(Open|Closed)(\s+⋅\s+[^\n]+)?/i);
      if (statusMatch) {
        return statusMatch[0].trim();
      }
    }
    
    return hours.length > 0 ? hours.join(' | ') : null;
  },

  /**
   * Extract featured/main image
   */
  getFeaturedImage(container) {
    // Look for main image in gallery or header
    const img = container.querySelector('img[src*="googleusercontent"], img[src*="gstatic"]');
    if (img?.src && !img.src.includes('icon')) {
      return img.src;
    }
    
    // Look in button with image background
    const imgBtn = container.querySelector('button[aria-label*="Photo"]');
    if (imgBtn) {
      const bgImage = window.getComputedStyle(imgBtn).backgroundImage;
      const urlMatch = bgImage.match(/url\(["']?([^"')]+)["']?\)/);
      if (urlMatch) return urlMatch[1];
    }
    
    return null;
  },

  /**
   * Extract email from visible text
   */
  getEmail(container) {
    const emails = extractEmails(container.innerText);
    return emails.length > 0 ? emails[0] : null;
  },

  /**
   * Extract all social media links
   */
  getSocialMedia(container) {
    const html = container.innerHTML;
    return extractSocialMedia(html);
  },

  /**
   * Extract Google Maps URL
   */
  getMapsUrl() {
    return window.location.href;
  },

  /**
   * Extract coordinates from current URL
   */
  getCoordinates() {
    return extractCoordinates(window.location.href);
  },

  /**
   * Extract CID from current URL or page data
   */
  getCID() {
    return extractCID(window.location.href) || extractCID(document.body.innerHTML);
  },

  /**
   * Extract Place ID
   */
  getPlaceId() {
    return extractPlaceId(window.location.href) || extractPlaceId(document.body.innerHTML);
  },

  /**
   * Extract KGMID
   */
  getKGMID() {
    return extractKGMID(document.body.innerHTML);
  },

  /**
   * Extract Plus Code
   */
  getPlusCode(container) {
    return extractPlusCode(container.innerText);
  },

  /**
   * Try to extract data from JSON in page
   */
  getAppInitializationState() {
    try {
      const scripts = document.querySelectorAll('script');
      for (const script of scripts) {
        if (script.textContent.includes('APP_INITIALIZATION_STATE')) {
          const match = script.textContent.match(/window\.APP_INITIALIZATION_STATE\s*=\s*(\[.+?\]);/s);
          if (match) {
            return JSON.parse(match[1]);
          }
        }
      }
    } catch (e) {
      console.error('Error parsing APP_INITIALIZATION_STATE:', e);
    }
    return null;
  }
};
