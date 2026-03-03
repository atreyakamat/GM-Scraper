# 🗺️ GM-Scraper - Google Maps Data Extractor Pro

**A powerful Chrome Extension (Manifest V3) for extracting comprehensive business metadata from Google Maps, including AirBnB links, social media profiles, and complete business intelligence.**

---

## 🎯 Features

### Data Extraction (Ultimate Fields)
- **Basic Info**: Name, full address, street, municipality, categories
- **Contact**: Primary phone, all phone numbers, email addresses
- **Web Presence**: Website, domain, social media (Facebook, Instagram, Twitter, LinkedIn, YouTube, Yelp, **AirBnB**, WhatsApp)
- **Reviews & Ratings**: Average rating, review count, review URL
- **Location Data**: Latitude/longitude, Plus Code, full Google Maps URL
- **Metadata**: CID, Place ID, KGMID (Knowledge Graph ID), featured images
- **Business Status**: Claimed/unclaimed, opening hours
- **Session Tracking**: Scrape timestamp, source type, session ID

### Smart Scraping
- ✅ **Bulk Scrape mode** - Scrape ALL results with infinite scroll (automated scrolling through search results)
- ✅ **Auto-scrape mode** with MutationObserver for real-time data collection
- ✅ **Manual scraping** of current page (detail or search results)
- ✅ **Intelligent deduplication** based on Place ID, CID, or Maps URL
- ✅ **Smart merge** updates existing records with new non-null values
- ✅ **Multi-tier extraction** with fallback strategies for maximum accuracy
- 🎯 **Google Maps filter detection** - Automatically detects and validates against active filters (rating, price level, open now, features)
- ⚠️ **Filter validation alerts** - Visual indicators for businesses that don't match your Google Maps filter criteria

### Powerful UI Dashboard
- 🔍 **Fuzzy search** across all fields (name, address, phone, category, domain)
- 🚀 **Bulk Scrape Results** button for high-volume automated data collection
- 🎛️ **Advanced filters**: Category, city, rating range, status flags (website, phone, claimed, AirBnB)
- 🏨 **Special No Website Filter**: Quick toggle to find Hotels, Restaurants, and Cafes without websites
- 📊 **Sortable table view** with pagination (10 items per page)
- 👁️ **Detail drawer** for full business metadata view
- 📈 **Live statistics**: Total places, last scraped time, quick stats

### Export & Data Management
- 📥 **CSV Export** with all 36+ fields
- 📄 **JSON Export** for programmatic use
- ☑️ **Batch export** selected records only
- 🗑️ **Clear all data** with confirmation
- 💾 **Persistent storage** using `chrome.storage.local`

---

## 📦 Installation

### Option 1: Load Unpacked (Development)

1. **Clone or download** this repository:
   ```bash
   git clone https://github.com/atreyakamat/GM-Scraper.git
   cd GM-Scraper
   ```

2. **Open Chrome** and navigate to:
   ```
   chrome://extensions/
   ```

3. **Enable "Developer mode"** (toggle in top-right corner)

4. **Click "Load unpacked"** and select the `GM-Scraper` folder

5. **Done!** The extension icon should appear in your toolbar

### Option 2: Chrome Web Store (Coming Soon)
_This extension will be published to the Chrome Web Store after beta testing._

---

## 🚀 Usage

### Quick Start

1. **Navigate to Google Maps**:
   ```
   https://www.google.com/maps/
   ```

2. **Search for businesses**:
   - Example: "Restaurants in Vasco da Gama"
   - Example: "Hotels near Goa Airport"

3. **Click the GM-Scraper icon** in your Chrome toolbar

4. **Choose scraping mode**:
   - **Manual**: Click "⚡ Scrape Current" to scrape visible results
   - **Auto**: Toggle "🔄 Auto: OFF" to enable automatic scraping

5. **View your data**:
   - Search and filter results in the popup
   - Click 👁️ to view full details
   - Click 🗺️ to open in Google Maps
   - Click 🌐 to visit website
   - Click 🏠 to view AirBnB listing (if available)

6. **Export your data**:
   - Select specific rows (optional)
   - Click "📊 CSV" or "📄 JSON"
   - Choose save location

### Auto-Scrape Mode

When **Auto-Scrape** is enabled:
- Extension monitors DOM changes on Google Maps
- Automatically extracts data when new results/panels appear
- Works while you browse search results or click on businesses
- Respects ethical throttling (1-2 second delays)

### 🎯 Google Maps Filter Detection

**GM-Scraper** automatically detects and validates against filters you've applied on Google Maps:

#### Supported Filters:
- ⭐ **Rating** (e.g., 4.0+ stars)
- 💰 **Price Level** ($, $$, $$$, $$$$)
- 🕐 **Open Now** (only show currently open businesses)
- ✨ **Features** (outdoor seating, takeout, delivery, etc.)

#### How It Works:
1. The extension scans Google Maps URL parameters and UI elements
2. Detected filters appear in a **purple banner** at the top of the popup
3. Businesses that don't match your filters are highlighted in **yellow** with a ⚠️ badge
4. Filter validation details are shown in the detail drawer

#### Visual Indicators:
- 🟣 **Purple banner**: Shows active Google Maps filters
- 🟡 **Yellow row**: Business doesn't match filter criteria
- ⚠️ **Warning badge**: Quick visual indicator for mismatched data
- ✅ **Green checkmark**: Business matches all active filters

**Note**: Even if a business doesn't match your filters, it's still saved (Google Maps sometimes shows mismatched results). The extension simply alerts you to the mismatch.

### Advanced Filtering

Click **"▼ Advanced Filters"** to access:

| Filter | Description |
|--------|-------------|
| **Category** | Filter by business type (e.g., "Restaurant", "Hotel") |
| **Municipality/City** | Filter by location (e.g., "Vasco da Gama") |
| **Rating** | Min/Max rating range (0-5 stars) |
| **Has Website** | Show only businesses with websites |
| **Has Phone** | Show only businesses with phone numbers |
| **Claimed** | Show only claimed businesses |
| **Has AirBnB** | Show only listings with AirBnB links |

---

## 📁 Project Structure

```
GM-Scraper/
│
├── manifest.json                 # Extension configuration (Manifest V3)
│
├── content/                      # Content scripts (injected into Maps)
│   ├── content_script.js         # Main orchestrator, MutationObserver
│   └── utils/
│       ├── extractors.js         # DOM extraction functions
│       ├── regex.js              # Regex patterns for parsing
│       └── mapsParser.js         # High-level parsing logic
│
├── background/                   # Background service worker
│   └── service_worker.js         # Message handling, export logic
│
├── popup/                        # Extension popup UI
│   ├── popup.html                # Dashboard HTML
│   ├── popup.css                 # Styling (Tailwind-inspired)
│   └── popup.js                  # UI logic, search/filter/export
│
├── assets/                       # Static assets
│   └── icons/                    # Extension icons
│       ├── 16.svg
│       ├── 48.svg
│       └── 128.svg
│
└── README.md                     # This file
```

---

## 🧠 How It Works

### Content Script Architecture

1. **MutationObserver** monitors DOM for new content
2. **Multi-tier extraction** with fallback strategies:
   - **Tier 1**: Structured DOM attributes (`data-item-id`, `role`, `aria-label`)
   - **Tier 2**: Text analysis of visible blocks
   - **Tier 3**: Regex on `innerText` (phones, emails, Plus Codes)
   - **Tier 4**: JSON extraction from `window.APP_INITIALIZATION_STATE`

3. **Smart parsing** detects page type (search results vs. detail page)

4. **Storage layer** deduplicates and merges data automatically

### Data Schema (36+ Fields)

Every scraped business record includes:

```javascript
{
  name: "Business Name",
  fullAddress: "123 Main St, City, State 12345",
  street: "123 Main St",
  municipality: "City Name",
  categories: ["Restaurant", "Cafe"],
  phone: "+1-555-123-4567",
  phones: ["+1-555-123-4567", "+1-555-987-6543"],
  claimed: true,
  reviewCount: 1234,
  averageRating: 4.5,
  reviewUrl: "https://maps.google.com/...",
  mapsUrl: "https://maps.google.com/...",
  latitude: 15.395,
  longitude: 73.812,
  website: "https://example.com",
  domain: "example.com",
  openingHours: "Mon-Fri: 9AM-5PM",
  featuredImage: "https://...",
  cid: "1234567890",
  placeId: "ChIJ...",
  kgmid: "/g/11abc123",
  plusCode: "7JWR+P3",
  knowledgeGraphUrl: "https://google.com/...",
  email: "info@example.com",
  socialMedias: {
    facebook: "https://facebook.com/...",
    instagram: "https://instagram.com/...",
    twitter: "https://twitter.com/...",
    linkedin: "https://linkedin.com/...",
    youtube: "https://youtube.com/...",
    yelp: "https://yelp.com/...",
    airbnb: "https://airbnb.com/...",  // ⭐ Special feature!
    whatsapp: "https://wa.me/..."
  },
  scrapedAt: "2025-11-05T12:34:56.789Z",
  sourceType: "Detail Panel",
  scrapeSessionId: "uuid-v4",
  notes: ""
}
```

---

## 🛡️ Privacy & Ethics

### Compliance
- ⚠️ **For educational/research/internal CRM use only**
- Respects Google Maps Terms of Service
- No automated crawling - scraping only when user interacts
- Data stays **100% local** (stored in browser)
- No external servers or data transmission
- User controls all exports

### Ethical Usage Guidelines
1. **Manual interaction required** - no background automation
2. **Respect rate limits** - built-in throttling (1-2s delays)
3. **Personal use only** - do not sell or redistribute scraped data
4. **Check local laws** - ensure compliance with data protection regulations
5. **Attribution** - if using data publicly, credit the source

---

## 🔧 Development

### Prerequisites
- Chrome/Chromium browser (v88+)
- Basic understanding of JavaScript, Chrome Extensions
- Text editor (VS Code recommended)

### Local Development

1. Make changes to source files
2. Reload extension in `chrome://extensions/`
3. Test on Google Maps

### Debugging

**Content Script:**
```javascript
// Open DevTools on Google Maps page
// Check Console for logs prefixed with "GM-Scraper:"
```

**Popup:**
```javascript
// Right-click extension icon → Inspect popup
// View console logs
```

**Background Service Worker:**
```javascript
// Go to chrome://extensions/
// Click "Inspect views: service worker"
```

### Key Files to Customize

| File | Purpose |
|------|---------|
| `content/utils/extractors.js` | Add new extraction functions |
| `content/utils/regex.js` | Add new regex patterns |
| `popup/popup.css` | Customize UI styling |
| `manifest.json` | Change permissions, name, version |

---

## 📊 CSV Export Format

Exported CSV includes these columns:

```
Name, Full Address, Street, Municipality, Categories, Phone, All Phones, 
Claimed, Review Count, Average Rating, Review URL, Maps URL, Latitude, 
Longitude, Website, Domain, Opening Hours, Price Level, Featured Image, CID, 
Place ID, KGMID, Plus Code, Knowledge Graph URL, Email, Facebook, Instagram, 
Twitter, LinkedIn, YouTube, Yelp, AirBnB, WhatsApp, Scraped At, Source Type, 
Session ID, Filter Mismatch, Notes
```

**New Fields**:
- **Price Level**: Number of dollar signs (1-4) or empty if not available
- **Filter Mismatch**: Boolean flag indicating if the business doesn't match Google Maps filters

---

## 🚀 Future Enhancements

### Planned Features
- [ ] **IndexedDB** support for larger datasets (1000+ places)
- [ ] **Google Sheets API** auto-sync
- [ ] **OpenCage/Geocoding API** for better address parsing
- [ ] **Background scheduler** (scrape every X minutes)
- [ ] **Multi-tab orchestrator** for high-volume collection
- [ ] **Visual dashboard** with charts (like Airtable)
- [ ] **AI-powered category detection** using NLP
- [ ] **Map visualization** using Leaflet.js
- [ ] **Chrome Sync** for cross-device data access

### Contribution Ideas
- Add support for other languages/regions
- Improve extraction accuracy for specific fields
- Add new export formats (Excel, Google Sheets)
- Build a standalone web dashboard
- Add unit tests for extractors

---

## 🤝 Contributing

Contributions are welcome! Please:

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📜 License

**MIT License**

Copyright (c) 2025 GM-Scraper

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

---

## 🆘 Troubleshooting

### Extension not working?
1. Ensure you're on `https://www.google.com/maps/*`
2. Check DevTools console for errors
3. Try reloading the extension
4. Clear browser cache and restart Chrome

### Not scraping data?
1. Make sure content is visible on the page
2. Try manual scrape first (`⚡ Scrape Current`)
3. Check if page has loaded completely
4. Try clicking on a business to load detail panel

### Export not working?
1. Check Chrome download permissions
2. Ensure you have data to export
3. Try a smaller dataset first
4. Check background service worker console

### Data quality issues?
- Google Maps frequently changes its DOM structure
- Some fields may not be available for all businesses
- Report specific issues on GitHub

---

## 📞 Support

- **Issues**: [GitHub Issues](https://github.com/atreyakamat/GM-Scraper/issues)
- **Email**: atreyakamat@example.com
- **Documentation**: See guides below

### 📚 Documentation Guides

- **[README.md](README.md)** - Complete feature overview and installation
- **[QUICKSTART.md](docs/QUICKSTART.md)** - Get started in 5 minutes
- **[INSTALLATION.md](docs/INSTALLATION.md)** - Detailed installation instructions
- **[FILTER_GUIDE.md](docs/FILTER_GUIDE.md)** - 🆕 Google Maps filter detection feature
- **[FILTER_TESTING.md](docs/FILTER_TESTING.md)** - 🆕 Testing guide for filter validation
- **[ROADMAP.md](docs/ROADMAP.md)** - Future features and development plan
- **[CONTRIBUTING.md](docs/CONTRIBUTING.md)** - How to contribute to the project
- **[CHECKLIST.md](docs/CHECKLIST.md)** - Development progress tracker

---

## 🌟 Acknowledgments

- Inspired by the need for better local business research tools
- Built with ❤️ for researchers, developers, and data enthusiasts
- Special thanks to the Chrome Extensions community

---

**⚡ Happy Scraping! Remember to use responsibly and ethically. ⚡**
