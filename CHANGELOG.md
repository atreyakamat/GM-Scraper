# Changelog

All notable changes to the GM-Scraper project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

---

## [1.1.0] - 2025-01-XX - Filter Detection Update

### 🎯 Added
- **Google Maps Filter Detection**: Automatically detects active Google Maps filters (rating, price level, open now, features)
- **Filter Validation System**: Validates scraped data against detected filters and flags mismatches
- **Price Level Extraction**: Extracts price level ($-$$$$) from business listings
- **Visual Filter Indicators**: 
  - Purple gradient banner showing active filters
  - Yellow row highlighting for mismatched businesses
  - ⚠️ Warning badges for quick identification
  - Detailed validation in detail drawer
- **Filter-Aware Exports**: CSV and JSON exports now include "Price Level" and "Filter Mismatch" fields
- **Comprehensive Documentation**:
  - `FILTER_GUIDE.md` - Complete feature guide with examples
  - `FILTER_TESTING.md` - Detailed testing instructions
  - `IMPLEMENTATION_SUMMARY.md` - Technical implementation details

### 🔧 Changed
- Updated `mapsParser.js` with filter detection and validation methods
- Enhanced `extractors.js` with price level extraction function
- Modified popup UI to display filter status and validation results
- Updated CSV export to include 38 fields (was 36)
- Improved README.md with filter detection section

### 📊 Data Fields
- Added `priceLevel` field (1-4 representing $ to $$$$)
- Added `filterMismatch` boolean flag
- Added `filterValidation` object with validation details

### 🎨 UI Improvements
- New purple gradient status banner for active filters
- Yellow background highlighting for mismatched rows
- Animated warning badges (⚠️) for visual alerts
- Filter validation section in detail drawer

### 📝 Known Limitations
- Price level detection requires data from Google Maps (not available for all businesses)
- "Open now" validation is detection-only (time-based validation pending)
- Feature filter validation is limited (some features not extractable from DOM)

---

## [1.0.0] - 2025-01-XX - Initial Release

### 🚀 Features
- **Comprehensive Data Extraction**: 36+ fields including name, address, contact info, ratings, coordinates, IDs, and social media links
- **Smart Scraping Modes**:
  - Auto-scrape with MutationObserver
  - Manual scrape of current page
  - Intelligent deduplication and smart merge
- **Powerful UI Dashboard**:
  - Fuzzy search across all fields
  - Advanced filtering (category, city, rating, status flags)
  - Sortable table with pagination
  - Detail drawer for full metadata view
  - Live statistics display
- **Export Capabilities**:
  - CSV export with all fields
  - JSON export for programmatic use
  - Batch export selected records
  - Persistent chrome.storage.local
- **Special Features**:
  - AirBnB link extraction (unique feature)
  - 8 social media platforms supported
  - Google Knowledge Graph integration
  - Multi-tier extraction with fallbacks

### 📁 Project Structure
- Manifest V3 Chrome Extension
- Content scripts for DOM extraction
- Background service worker for export
- Popup dashboard UI
- Comprehensive documentation (7 guides)

### 🎯 Data Fields Extracted
Basic: name, address, street, municipality, categories  
Contact: phone(s), email  
Web: website, domain, social media (Facebook, Instagram, Twitter, LinkedIn, YouTube, Yelp, AirBnB, WhatsApp)  
Reviews: rating, count, URL  
Location: lat/lng, Plus Code, Maps URL  
Metadata: CID, Place ID, KGMID, images, hours  
Tracking: timestamp, source, session ID

### 📚 Documentation
- README.md - Complete overview
- QUICKSTART.md - 5-minute setup guide
- INSTALLATION.md - Detailed installation
- ROADMAP.md - Future plans
- CONTRIBUTING.md - Contribution guidelines
- CHECKLIST.md - Development tracker

---

## Versioning Strategy

- **Major (X.0.0)**: Breaking changes, major feature additions, architecture changes
- **Minor (1.X.0)**: New features, enhancements, non-breaking changes
- **Patch (1.0.X)**: Bug fixes, documentation updates, minor tweaks

---

## Roadmap Highlights

### Upcoming Features (v1.2.0)
- [ ] Filter toggle to show/hide mismatched results
- [ ] Export only matched/mismatched businesses
- [ ] Filter statistics dashboard
- [ ] Custom filter rules

### Future Enhancements (v2.0.0)
- [ ] IndexedDB for larger datasets (1000+ places)
- [ ] Google Sheets API auto-sync
- [ ] Background scheduler
- [ ] Visual map dashboard
- [ ] AI-powered category detection

---

**For full details on changes, see individual commit messages and pull requests.**

**Contributing**: See [CONTRIBUTING.md](docs/CONTRIBUTING.md) for guidelines.
