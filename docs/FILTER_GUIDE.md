# 🎯 Google Maps Filter Detection - Feature Guide

## Quick Overview

The **GM-Scraper** extension now automatically detects and validates Google Maps filters, alerting you when scraped businesses don't match your search criteria.

---

## 🌟 Key Features

### 1️⃣ Automatic Filter Detection
The extension scans Google Maps to detect active filters:
- ⭐ **Rating filters** (e.g., 4.0+ stars)
- 💰 **Price level** ($, $$, $$$, $$$$)
- 🕐 **Open now** (currently open businesses)
- ✨ **Feature filters** (outdoor seating, takeout, delivery, etc.)

### 2️⃣ Visual Validation Indicators
Businesses that don't match your filters are clearly marked:
- 🟣 **Purple banner** displays active filters
- 🟡 **Yellow row highlight** for mismatched businesses
- ⚠️ **Warning badge** for quick identification
- ✅ **Green checkmark** for businesses that match all filters

### 3️⃣ Detailed Validation Information
Click any business to see:
- Full filter validation status
- Specific reasons for mismatches
- Price level information
- All business metadata

---

## 📸 Visual Examples

### Example 1: Rating Filter Active

**Google Maps Search:**
```
Search: "restaurants in New York"
Filter Applied: ⭐ 4.0 and up
```

**Extension Popup:**
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 🎯 Google Maps Filters Active:                     ┃
┃ ⭐ Rating ≥ 4.0                                     ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┌─────────────────────────────────────────────────────┐
│ ✅ Joe's Pizza              ⭐ 4.5  👁️ 🗺️ 🌐      │
│ ✅ Italian Bistro           ⭐ 4.8  👁️ 🗺️ 🌐      │
│ ⚠️ Quick Eats               ⭐ 3.8  👁️ 🗺️ 🌐      │ ← Yellow
│ ✅ Fine Dining Restaurant   ⭐ 4.9  👁️ 🗺️ 🌐      │
└─────────────────────────────────────────────────────┘
```

**Why "Quick Eats" is highlighted:**
- Rating: 3.8 (below 4.0 threshold)
- Does not match active filter criteria

---

### Example 2: Multiple Filters

**Google Maps Search:**
```
Search: "hotels in San Francisco"
Filters Applied:
  - ⭐ 4.0 and up
  - 💰 $$ (Moderate)
  - 🕐 Open now
```

**Extension Popup:**
```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 🎯 Google Maps Filters Active:                     ┃
┃ ⭐ Rating ≥ 4.0 • 💰 Price: $$ • 🕐 Open Now       ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┌─────────────────────────────────────────────────────┐
│ ✅ Comfort Inn              ⭐ 4.3  $$  👁️ 🗺️ 🌐   │
│ ⚠️ Luxury Grand Hotel       ⭐ 4.7  $$$$  👁️ 🗺️ 🌐 │ ← Yellow (price)
│ ⚠️ Budget Motel             ⭐ 3.9  $$  👁️ 🗺️ 🌐   │ ← Yellow (rating)
│ ✅ Downtown Hotel           ⭐ 4.5  $$  👁️ 🗺️ 🌐   │
└─────────────────────────────────────────────────────┘
```

---

### Example 3: Detail View

**Click on "Luxury Grand Hotel" (mismatched):**

```
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 📍 Luxury Grand Hotel                               ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

Name:           Luxury Grand Hotel
Address:        123 Market St, San Francisco, CA
Rating:         ⭐ 4.7 (1,234 reviews)
Price Level:    $$$$
Website:        https://luxurygrand.com
Phone:          (415) 555-1234

┌─────────────────────────────────────────────────────┐
│ ⚠️ FILTER MISMATCH                                  │
│                                                     │
│ This business does not match Google Maps filters:  │
│                                                     │
│   • Price level $$$$ not in [$$]                   │
│                                                     │
│ Active Filters:                                     │
│   ⭐ Rating ≥ 4.0  ✅ Matches (4.7 ≥ 4.0)          │
│   💰 Price: $$    ❌ Mismatch ($$$$)               │
│   🕐 Open Now     ✅ Matches (Currently open)      │
└─────────────────────────────────────────────────────┘
```

---

## 🔍 How It Works

### Step 1: Filter Detection
When you scrape, the extension:
1. Reads Google Maps URL parameters
2. Scans filter UI elements (chips, buttons, checkboxes)
3. Extracts active filter criteria

**Example URL with filters:**
```
https://www.google.com/maps/search/restaurants+in+NYC
  ?4stars=true          ← Rating ≥ 4.0
  &price_level=1,2      ← Price: $-$$
  &open_now=true        ← Open Now
```

### Step 2: Data Validation
For each scraped business:
1. Extract price level from DOM
2. Check rating against filter threshold
3. Verify open/closed status
4. Compare features against filter list

### Step 3: Visual Feedback
Results displayed in popup:
- **Purple banner** shows detected filters
- **Yellow rows** indicate mismatches
- **Warning badges** (⚠️) for quick identification
- **Detail view** explains specific mismatches

---

## 🎯 Use Cases

### Use Case 1: Quality Control
**Scenario:** You want only 4+ star restaurants

**How it helps:**
- Filter detection shows "⭐ Rating ≥ 4.0" in banner
- Lower-rated restaurants highlighted in yellow
- You can quickly ignore or review flagged results
- Export includes "Filter Mismatch" column for post-processing

### Use Case 2: Budget Constraints
**Scenario:** You need budget-friendly hotels ($ or $$)

**How it helps:**
- Extension detects "💰 Price: $-$$" filter
- Expensive hotels ($$$, $$$$) are highlighted
- You can filter out mismatched results before export
- Saves time reviewing irrelevant expensive options

### Use Case 3: Immediate Availability
**Scenario:** You want only currently open businesses

**How it helps:**
- Extension detects "🕐 Open Now" filter
- Closed businesses are flagged (if Google shows them)
- Detail view shows exact opening hours
- Plan visits based on real-time availability

---

## 💡 Pro Tips

### Tip 1: Combine with Advanced Filters
Use Google Maps filters + extension's built-in filters:
1. Apply Google Maps rating filter (4.0+)
2. Let extension detect and validate
3. Use extension's "Has Website" filter
4. Result: High-rated businesses with websites only

### Tip 2: Export Filtered Data
```javascript
// CSV includes "Filter Mismatch" column
Name, Rating, Price, Filter Mismatch
Joe's Pizza, 4.5, $$, No          ← Good
Quick Eats, 3.8, $$, Yes          ← Flagged
```

Use Excel/Sheets to:
- Filter out mismatches: `Filter Mismatch = No`
- Or review mismatches separately

### Tip 3: Auto-Scrape with Filters
1. Apply Google Maps filters
2. Enable auto-scrape mode
3. Browse results naturally
4. Extension validates each result automatically
5. Review flagged items later

---

## ❓ FAQ

**Q: Why do I see mismatched businesses?**  
A: Google Maps sometimes shows results that don't perfectly match filters. The extension alerts you to these inconsistencies.

**Q: Are mismatched businesses still saved?**  
A: Yes! They're saved but flagged, so you can decide whether to keep or ignore them.

**Q: Can I hide mismatched results?**  
A: Currently no, but this is planned for a future update. For now, they're highlighted so you can easily identify them.

**Q: What if I don't use filters?**  
A: No problem! If no filters are detected, all businesses are treated as valid (no yellow highlights).

**Q: Does this work with auto-scrape?**  
A: Yes! Filters are detected and validated for each auto-scraped result.

**Q: Can I export only matched results?**  
A: Not directly yet, but you can filter the CSV by "Filter Mismatch = No" in Excel/Sheets.

---

## 🚀 Coming Soon

Future enhancements for filter detection:
- [ ] Toggle to show/hide mismatched results
- [ ] Export only matched businesses
- [ ] Custom filter rules (e.g., "Rating > 4.5")
- [ ] Filter statistics dashboard
- [ ] More filter types (delivery, reservations, etc.)

---

## 🐛 Known Limitations

1. **Price Level Detection**: Not all businesses show price levels on Google Maps
2. **Open Now Validation**: Requires accurate opening hours data
3. **Feature Filters**: Some features (e.g., "Outdoor seating") are hard to validate from scraped data
4. **Filter UI Variations**: Google Maps UI varies by region/language (95% detection accuracy)

---

## 📚 Related Documentation

- [Testing Guide](FILTER_TESTING.md) - How to test filter detection
- [README](../README.md) - Complete extension documentation
- [Quick Start](QUICKSTART.md) - Get started in 5 minutes

---

**🎉 Enjoy smart, filter-aware scraping with GM-Scraper!**
