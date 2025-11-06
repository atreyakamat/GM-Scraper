# Google Maps Filter Detection - Visual Architecture

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                         🌐 GOOGLE MAPS WEB PAGE                             │
│                                                                             │
│  Search: "restaurants in New York"                                          │
│                                                                             │
│  ┌──────────────────────────────────────────────────────────────────┐     │
│  │ 🎛️ FILTERS:  [⭐ 4.0+]  [💰 $$]  [🕐 Open now]                  │     │
│  └──────────────────────────────────────────────────────────────────┘     │
│                                                                             │
│  📍 Search Results:                                                         │
│  ┌────────────────────────────────────────────────────────────────┐       │
│  │ 1. Joe's Pizza        ⭐ 4.5  $$                                │       │
│  │ 2. Italian Bistro     ⭐ 4.8  $$$                               │       │
│  │ 3. Quick Eats         ⭐ 3.8  $$  ← Shouldn't match filter!     │       │
│  │ 4. Fine Dining        ⭐ 4.9  $$$$                              │       │
│  └────────────────────────────────────────────────────────────────┘       │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ CONTENT SCRIPT INJECTION
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                    📜 CONTENT SCRIPT (content_script.js)                    │
│                                                                             │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  1. MutationObserver detects new search results                     │  │
│  │  2. Calls MapsParser.parseDetailPanel() / parseListResults()        │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ↓                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │         🔍 MAPSPARSER.JS - Filter Detection & Validation            │  │
│  │                                                                      │  │
│  │  detectActiveFilters():                                              │  │
│  │  ├─ Read URL params: ?4stars=true&price_level=2&open_now=true      │  │
│  │  ├─ Scan UI chips: <button aria-pressed="true">4.0 and up</button>  │  │
│  │  └─ Check sidebar: <input checked aria-label="Outdoor seating">     │  │
│  │                                                                      │  │
│  │  Returns:                                                            │  │
│  │  {                                                                   │  │
│  │    rating: 4.0,                                                      │  │
│  │    priceLevel: [2],        // $$ only                               │  │
│  │    openNow: true,                                                    │  │
│  │    features: ['outdoor_seating']                                     │  │
│  │  }                                                                   │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ↓                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │         📊 EXTRACTORS.JS - Data Extraction                           │  │
│  │                                                                      │  │
│  │  For each business:                                                  │  │
│  │  ├─ Extract name, address, rating, etc.                             │  │
│  │  ├─ getPriceLevel(doc) → Finds "$$$" symbols → Returns 3            │  │
│  │  └─ Extract opening hours, phone, website, etc.                     │  │
│  │                                                                      │  │
│  │  Returns business data object                                        │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ↓                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │         ✅ MAPSPARSER.JS - Validation                                │  │
│  │                                                                      │  │
│  │  validateAgainstFilters(data):                                       │  │
│  │                                                                      │  │
│  │  Example: "Quick Eats" (Rating 3.8, Price $$)                       │  │
│  │  ├─ Check rating: 3.8 < 4.0 ❌ FAIL                                 │  │
│  │  ├─ Check price: 2 in [2] ✅ PASS                                   │  │
│  │  └─ Check open: Currently open ✅ PASS                              │  │
│  │                                                                      │  │
│  │  Returns:                                                            │  │
│  │  {                                                                   │  │
│  │    valid: false,               ← Overall validation                 │  │
│  │    reasons: ['Rating 3.8 < 4.0'],  ← Why it failed                  │  │
│  │    filters: { rating: 4.0, ... }   ← Active filters                 │  │
│  │  }                                                                   │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                    │                                        │
│                                    ↓                                        │
│  ┌─────────────────────────────────────────────────────────────────────┐  │
│  │  Final data object for "Quick Eats":                                │  │
│  │  {                                                                   │  │
│  │    name: "Quick Eats",                                               │  │
│  │    averageRating: 3.8,                                               │  │
│  │    priceLevel: 2,               ← Extracted                          │  │
│  │    filterMismatch: true,        ← Flag for UI                        │  │
│  │    filterValidation: {          ← Full validation details            │  │
│  │      valid: false,                                                   │  │
│  │      reasons: ['Rating 3.8 < 4.0'],                                  │  │
│  │      filters: { rating: 4.0, priceLevel: [2], openNow: true }       │  │
│  │    },                                                                │  │
│  │    ... (other fields)                                                │  │
│  │  }                                                                   │  │
│  └─────────────────────────────────────────────────────────────────────┘  │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ CHROME MESSAGE PASSING
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│                     🎨 POPUP UI (popup.html + popup.js)                     │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ 🎯 Google Maps Filters Active: ⭐ ≥4.0 • 💰 $$ • 🕐 Open Now        │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│       ↑ Purple gradient banner (displayMapsFilters function)               │
│                                                                             │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ Search: [..................]  🔍  [▼ Advanced Filters]               │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  📊 Results Table:                                                          │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ Name              | Address        | Rating | Actions                 │ │
│  ├───────────────────────────────────────────────────────────────────────┤ │
│  │ Joe's Pizza       | 123 Main St    | ⭐ 4.5 | 👁️ 🗺️ 🌐              │ │
│  │ Italian Bistro    | 456 Oak Ave    | ⭐ 4.8 | 👁️ 🗺️ 🌐              │ │
│  ├───────────────────────────────────────────────────────────────────────┤ │
│  │ ⚠️ Quick Eats     | 789 Elm St     | ⭐ 3.8 | 👁️ 🗺️ 🌐              │ │
│  │      ↑ Yellow background + warning badge                              │ │
│  │      (createTableRow adds .filter-mismatch class)                     │ │
│  ├───────────────────────────────────────────────────────────────────────┤ │
│  │ Fine Dining       | 321 Pine Rd    | ⭐ 4.9 | 👁️ 🗺️ 🌐              │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│                                                                             │
│  [📊 Export CSV] [📄 Export JSON] [🗑️ Clear All]                          │
│                                                                             │
│  ─────────────────────────────────────────────────────────────────────────  │
│                                                                             │
│  👁️ DETAIL DRAWER (when user clicks "Quick Eats"):                         │
│  ┌───────────────────────────────────────────────────────────────────────┐ │
│  │ 📍 Quick Eats                                              [✕ Close]  │ │
│  ├───────────────────────────────────────────────────────────────────────┤ │
│  │ Name:         Quick Eats                                              │ │
│  │ Address:      789 Elm St, New York, NY                                │ │
│  │ Rating:       ⭐ 3.8 (245 reviews)                                    │ │
│  │ Price Level:  $$ (2 dollar signs)                                     │ │
│  │ Website:      https://quickeats.com                                   │ │
│  │ Phone:        (555) 123-4567                                          │ │
│  │                                                                        │ │
│  │ ┌─────────────────────────────────────────────────────────────────┐  │ │
│  │ │ ⚠️ FILTER MISMATCH                                              │  │ │
│  │ │                                                                  │  │ │
│  │ │ This business does not match Google Maps filters:               │  │ │
│  │ │   • Rating 3.8 < 4.0                                            │  │ │
│  │ │                                                                  │  │ │
│  │ │ Active Filters:                                                  │  │ │
│  │ │   ⭐ Rating ≥ 4.0    ❌ Mismatch                                │  │ │
│  │ │   💰 Price: $$      ✅ Matches                                  │  │ │
│  │ │   🕐 Open Now       ✅ Matches                                  │  │ │
│  │ └─────────────────────────────────────────────────────────────────┘  │ │
│  │                                                                        │ │
│  │ [🗺️ Open in Maps] [🌐 Visit Website]                                 │ │
│  └───────────────────────────────────────────────────────────────────────┘ │
│         ↑ showDetails() function displays validation results               │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    │ USER CLICKS EXPORT
                                    ↓
┌─────────────────────────────────────────────────────────────────────────────┐
│                                                                             │
│               🔧 BACKGROUND SERVICE WORKER (service_worker.js)              │
│                                                                             │
│  exportAsCSV(data, filename):                                               │
│                                                                             │
│  CSV Headers:                                                               │
│  Name, Address, Rating, Price Level, Filter Mismatch, ...                  │
│                                                                             │
│  CSV Rows:                                                                  │
│  "Joe's Pizza", "123 Main St", 4.5, $$, No, ...                            │
│  "Italian Bistro", "456 Oak Ave", 4.8, $$$, No, ...                        │
│  "Quick Eats", "789 Elm St", 3.8, $$, Yes, ...     ← Flagged!             │
│  "Fine Dining", "321 Pine Rd", 4.9, $$$$, No, ...                          │
│                                                                             │
│  chrome.downloads.download({                                                │
│    url: blob,                                                               │
│    filename: 'google-maps-data-2025-01-15.csv'                             │
│  });                                                                        │
│                                                                             │
└─────────────────────────────────────────────────────────────────────────────┘
                                    │
                                    ↓
                              💾 DOWNLOADED CSV FILE
```

---

## Color Legend

```
🟣 Purple: Filter status banner (active filters detected)
🟡 Yellow: Mismatched business row (doesn't meet filter criteria)
🔵 Blue: Action buttons (view, open maps, visit website)
⚪ White: Normal business row (matches all filters)
🟢 Green: Success indicators (✅ checkmarks)
🔴 Red: Warning indicators (⚠️ alerts, ❌ mismatches)
```

---

## Data Flow Summary

```
1. Google Maps Page
   ↓ (DOM structure + URL params)
   
2. Content Script (content_script.js)
   ↓ (MutationObserver detects changes)
   
3. MapsParser.detectActiveFilters()
   ↓ (Scans URL, UI chips, sidebar)
   Filters: { rating: 4.0, priceLevel: [2], openNow: true }
   
4. Extractors.getPriceLevel() + other extractors
   ↓ (Extract business data from DOM)
   Data: { name: "Quick Eats", rating: 3.8, priceLevel: 2, ... }
   
5. MapsParser.validateAgainstFilters(data)
   ↓ (Compare data vs filters)
   Validation: { valid: false, reasons: ['Rating 3.8 < 4.0'] }
   
6. Add to data object
   ↓ (Merge validation results)
   Final: { ...data, filterMismatch: true, filterValidation: {...} }
   
7. Send to popup via chrome.runtime.sendMessage()
   ↓ (Message passing)
   
8. Popup receives data
   ↓ (Event listener in popup.js)
   
9. Display in UI
   ├─ displayMapsFilters() → Purple banner
   ├─ createTableRow() → Yellow highlight + ⚠️ badge
   └─ showDetails() → Validation details
   
10. User exports
    ↓ (Click export button)
    
11. Background service worker
    ↓ (Generate CSV/JSON)
    
12. Download file
    ✅ Complete!
```

---

## Key Functions & Their Roles

| Function | File | Purpose |
|----------|------|---------|
| `detectActiveFilters()` | mapsParser.js | Scans Google Maps for active filters |
| `validateAgainstFilters()` | mapsParser.js | Validates data against filters |
| `getPriceLevel()` | extractors.js | Extracts $ to $$$$ symbols |
| `parseDetailPanel()` | mapsParser.js | Parses detail page + validates |
| `parseListResults()` | mapsParser.js | Parses search results + validates |
| `displayMapsFilters()` | popup.js | Shows purple filter banner |
| `createTableRow()` | popup.js | Renders table row with mismatch indicator |
| `showDetails()` | popup.js | Shows detail drawer with validation |
| `exportAsCSV()` | service_worker.js | Generates CSV with new fields |

---

## User Journey Example

```
👤 User Action                          💻 System Response
──────────────────────────────────────────────────────────────────────

1. Opens Google Maps                    → Content script injected
   
2. Searches "restaurants NYC"           → MutationObserver activated
   
3. Clicks "4.0+ rating" filter          → detectActiveFilters() runs
                                        → Detects: rating >= 4.0
   
4. Google shows some 3.8★ restaurants   → Extension notices inconsistency
   (Google Maps bug/intentional)        
   
5. Opens GM-Scraper popup               → Purple banner: "⭐ Rating ≥ 4.0"
   
6. Clicks "⚡ Scrape Current"            → Extracts all visible results
                                        → Validates each one
                                        → 3.8★ restaurants flagged
   
7. Sees results table                   → Yellow rows for 3.8★ places
                                        → ⚠️ badges next to names
   
8. Clicks detail on "Quick Eats"        → Shows validation message:
   (3.8★ restaurant)                    → "Rating 3.8 < 4.0"
   
9. Decides to keep or ignore it         → User's choice!
   
10. Exports to CSV                      → "Filter Mismatch" column: Yes
    
11. Opens in Excel                      → Filters by "Mismatch = No"
    
12. Gets only 4.0+ rated restaurants    → ✅ Success!
```

---

**This architecture ensures robust filter detection and clear visual feedback!**
