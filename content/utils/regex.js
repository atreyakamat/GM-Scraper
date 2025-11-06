/**
 * GM-Scraper - Regex Utilities
 * Contains all regex patterns for extracting data from Google Maps
 */

const RegexPatterns = {
  // Email detection
  email: /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g,
  
  // Phone number detection (international formats)
  phone: /(\+?\d{1,4}[\s-]?)?(\(?\d{1,4}\)?[\s-]?)?[\d\s-]{7,}/g,
  
  // Google Maps CID (Customer ID)
  cid: /cid=(\d+)/i,
  
  // Place ID from URL
  placeId: /!1s([A-Za-z0-9_-]+)/,
  
  // Knowledge Graph ID (KGMID)
  kgmid: /\/(g|m)\/([A-Za-z0-9_-]+)/,
  
  // Google Plus Code
  plusCode: /\b([A-Z0-9]{4,8}\+[A-Z0-9]{2,3})\b/,
  
  // Coordinates from URL
  coordinates: /@(-?\d+\.\d+),(-?\d+\.\d+),(\d+(?:\.\d+)?z)/,
  
  // Social media patterns
  social: {
    facebook: /(?:https?:\/\/)?(?:www\.)?facebook\.com\/[A-Za-z0-9._-]+/gi,
    instagram: /(?:https?:\/\/)?(?:www\.)?instagram\.com\/[A-Za-z0-9._-]+/gi,
    twitter: /(?:https?:\/\/)?(?:www\.)?(?:twitter|x)\.com\/[A-Za-z0-9._-]+/gi,
    linkedin: /(?:https?:\/\/)?(?:www\.)?linkedin\.com\/(?:company|in)\/[A-Za-z0-9._-]+/gi,
    youtube: /(?:https?:\/\/)?(?:www\.)?youtube\.com\/(?:c\/|channel\/|user\/)?[A-Za-z0-9._-]+/gi,
    yelp: /(?:https?:\/\/)?(?:www\.)?yelp\.com\/biz\/[A-Za-z0-9._-]+/gi,
    airbnb: /(?:https?:\/\/)?(?:www\.)?airbnb\.com\/(?:rooms|users|experiences)\/[A-Za-z0-9._-]+/gi,
    whatsapp: /(?:https?:\/\/)?(?:wa\.me|api\.whatsapp\.com)\/[0-9]+/gi
  },
  
  // Address parsing
  address: {
    street: /^([^,]+)/,
    city: /,\s*([^,]+),\s*[A-Z]{2}/,
    state: /,\s*([A-Z]{2})\s+\d{5}/,
    zipCode: /\b\d{5}(?:-\d{4})?\b/
  }
};

/**
 * Extract all emails from text
 */
function extractEmails(text) {
  if (!text) return [];
  const matches = text.match(RegexPatterns.email);
  return matches ? [...new Set(matches)] : [];
}

/**
 * Extract all phone numbers from text
 */
function extractPhones(text) {
  if (!text) return [];
  const matches = text.match(RegexPatterns.phone);
  return matches ? [...new Set(matches.map(p => p.trim()).filter(p => p.length >= 7))] : [];
}

/**
 * Extract CID from URL or text
 */
function extractCID(text) {
  if (!text) return null;
  const match = text.match(RegexPatterns.cid);
  return match ? match[1] : null;
}

/**
 * Extract Place ID from URL or text
 */
function extractPlaceId(text) {
  if (!text) return null;
  const match = text.match(RegexPatterns.placeId);
  return match ? match[1] : null;
}

/**
 * Extract KGMID (Knowledge Graph ID)
 */
function extractKGMID(text) {
  if (!text) return null;
  const match = text.match(RegexPatterns.kgmid);
  return match ? `/${match[1]}/${match[2]}` : null;
}

/**
 * Extract Plus Code
 */
function extractPlusCode(text) {
  if (!text) return null;
  const match = text.match(RegexPatterns.plusCode);
  return match ? match[1] : null;
}

/**
 * Extract coordinates from Maps URL
 */
function extractCoordinates(url) {
  if (!url) return { lat: null, lng: null };
  const match = url.match(RegexPatterns.coordinates);
  if (match) {
    return {
      lat: parseFloat(match[1]),
      lng: parseFloat(match[2])
    };
  }
  return { lat: null, lng: null };
}

/**
 * Extract all social media links from HTML
 */
function extractSocialMedia(html) {
  const socials = {
    facebook: null,
    instagram: null,
    twitter: null,
    linkedin: null,
    youtube: null,
    yelp: null,
    airbnb: null,
    whatsapp: null
  };
  
  for (const [platform, pattern] of Object.entries(RegexPatterns.social)) {
    const matches = html.match(pattern);
    if (matches && matches.length > 0) {
      socials[platform] = matches[0];
    }
  }
  
  return socials;
}

/**
 * Extract domain from URL
 */
function extractDomain(url) {
  if (!url) return null;
  try {
    const urlObj = new URL(url);
    return urlObj.hostname.replace('www.', '');
  } catch (e) {
    return null;
  }
}

/**
 * Parse address into components
 */
function parseAddress(fullAddress) {
  if (!fullAddress) return {};
  
  return {
    street: fullAddress.match(RegexPatterns.address.street)?.[1]?.trim() || null,
    city: fullAddress.match(RegexPatterns.address.city)?.[1]?.trim() || null,
    municipality: fullAddress.match(RegexPatterns.address.city)?.[1]?.trim() || null
  };
}
