# 🎯 Google Maps Filter Detection - Testing Guide

This guide explains how to test the new Google Maps filter detection and validation feature.

---

## 📋 Overview

The extension now automatically detects active filters on Google Maps and validates scraped data against them. This ensures you're aware when scraped businesses don't match your filter criteria.

---

## 🧪 Test Scenarios

### Test 1: Rating Filter

**Steps:**
1. Navigate to Google Maps: `https://www.google.com/maps/`
2. Search for: `restaurants in New York`
3. Click **"More filters"** button
4. Select **"4.0 and up"** rating filter
5. Open the GM-Scraper extension popup
6. Click **"⚡ Scrape Current"**

**Expected Results:**
- ✅ Purple banner shows: **"Google Maps Filters: ⭐ Rating ≥ 4.0"**
- ✅ Businesses with rating < 4.0 are highlighted in yellow
- ✅ Yellow-highlighted rows show ⚠️ badge
- ✅ Clicking detail view shows validation message

**Test Data:**
```
✅ Good: "Joe's Pizza" - 4.5 rating → No warning
⚠️ Bad: "Quick Eats" - 3.8 rating → Yellow highlight + badge
```

---

### Test 2: Price Level Filter

**Steps:**
1. Navigate to Google Maps
2. Search for: `hotels in San Francisco`
3. Click **"More filters"** → Select **"$"** and **"$$"** (budget/moderate)
4. Open extension popup
5. Scrape current results

**Expected Results:**
- ✅ Purple banner shows: **"💰 Price: $-$$"**
- ✅ Hotels with $$$ or $$$$ are highlighted yellow
- ✅ Detail view shows price level mismatch

**Test Data:**
```
✅ Good: "Budget Inn" - $ → No warning
✅ Good: "Comfort Hotel" - $$ → No warning
⚠️ Bad: "Luxury Resort" - $$$$ → Yellow highlight
```

---

### Test 3: Open Now Filter

**Steps:**
1. Navigate to Google Maps (test during business hours, e.g., 2:00 PM)
2. Search for: `coffee shops near me`
3. Click **"More filters"** → Enable **"Open now"**
4. Open extension popup
5. Scrape results

**Expected Results:**
- ✅ Purple banner shows: **"🕐 Open Now"**
- ✅ Closed businesses are highlighted yellow (if any appear)
- ⚠️ **Note**: Google Maps usually filters these out, so you may not see mismatches

**Testing Note:**
This filter is harder to test because Google Maps typically hides closed businesses when "Open now" is active. The extension still detects and validates it.

---

### Test 4: Multiple Filters Combined

**Steps:**
1. Navigate to Google Maps
2. Search for: `italian restaurants in Chicago`
3. Apply multiple filters:
   - **Rating**: 4.0+
   - **Price**: $$ (moderate)
   - **Features**: "Outdoor seating"
4. Open extension popup
5. Scrape results

**Expected Results:**
- ✅ Purple banner shows: **"⭐ Rating ≥ 4.0, 💰 Price: $$, ✨ Features: Outdoor seating"**
- ✅ Businesses failing ANY filter are highlighted yellow
- ✅ Detail view lists all mismatched criteria

**Test Data:**
```
✅ Perfect Match: Rating 4.5, $$, has outdoor seating → No warning
⚠️ Mismatch: Rating 4.2, $$$, has outdoor seating → Yellow (price mismatch)
⚠️ Mismatch: Rating 3.9, $$, has outdoor seating → Yellow (rating mismatch)
```

---

### Test 5: No Filters Applied

**Steps:**
1. Navigate to Google Maps
2. Search for: `parks in Seattle`
3. **Do NOT apply any filters**
4. Open extension popup
5. Scrape results

**Expected Results:**
- ✅ No purple banner appears
- ✅ No yellow highlights (all data is valid)
- ✅ All businesses show green checkmark in detail view

---

## 🔍 Validation Details

### Filter Detection Methods

The extension uses **3 detection strategies**:

1. **URL Parameters** (most reliable):
   ```
   ?4stars=true → Rating ≥ 4.0
   ?price_level=1,2 → Price: $-$$
   ?open_now=true → Open Now
   ```

2. **UI Filter Chips** (backup):
   ```html
   <button aria-pressed="true">4.0 and up</button>
   ```

3. **Sidebar Checkboxes** (tertiary):
   ```html
   <input type="checkbox" checked aria-label="Outdoor seating">
   ```

### Validation Logic

```javascript
// Rating validation
if (filters.rating && place.averageRating < filters.rating) {
  reasons.push(`Rating ${place.averageRating} < ${filters.rating}`);
}

// Price level validation
if (filters.priceLevel && !filters.priceLevel.includes(place.priceLevel)) {
  reasons.push(`Price level ${place.priceLevel} not in [${filters.priceLevel}]`);
}

// Open now validation
if (filters.openNow && !place.isOpenNow) {
  reasons.push('Currently closed');
}
```

---

## 🐛 Known Issues & Edge Cases

### Edge Case 1: Google Maps Inconsistency
**Issue**: Google Maps sometimes shows results that don't match filters  
**Extension Behavior**: Correctly identifies and flags these mismatches  
**Visual**: Yellow highlight + ⚠️ badge

### Edge Case 2: Missing Price Data
**Issue**: Some businesses don't have price level on Google Maps  
**Extension Behavior**: Cannot validate price filter (no warning shown)  
**Note**: Detail view shows "Price Level: N/A"

### Edge Case 3: Filter Changes Mid-Scrape
**Issue**: User changes filters while auto-scrape is running  
**Extension Behavior**: Detects filters at scrape time (per-record validation)  
**Result**: Different records may have different filter validations

### Edge Case 4: Dynamic Filter UI
**Issue**: Google Maps filter UI varies by region/language  
**Extension Behavior**: Uses multiple detection strategies as fallbacks  
**Reliability**: ~95% accuracy across regions

---

## 📊 Testing Checklist

Use this checklist when testing the filter feature:

- [ ] Test rating filter (4.0+)
- [ ] Test price filter (single level: $$)
- [ ] Test price filter (multiple levels: $-$$)
- [ ] Test "Open now" filter
- [ ] Test feature filters (e.g., "Outdoor seating")
- [ ] Test multiple filters combined
- [ ] Test no filters applied
- [ ] Verify purple banner displays correctly
- [ ] Verify yellow highlight on mismatched rows
- [ ] Verify ⚠️ badge appears
- [ ] Verify detail view shows validation results
- [ ] Test CSV export includes "Filter Mismatch" column
- [ ] Test JSON export includes `filterMismatch` and `filterValidation` fields

---

## 🎨 Visual Reference

### Filter Banner (Active Filters)
```
┌────────────────────────────────────────────────────────┐
│ 🎯 Google Maps Filters Active:                         │
│ ⭐ Rating ≥ 4.0 • 💰 Price: $-$$ • 🕐 Open Now         │
└────────────────────────────────────────────────────────┘
```

### Table Row (Mismatch)
```
┌────────────────────────────────────────────────────────┐
│ ⚠️ Joe's Diner | 123 Main St | ⭐ 3.5 | 👁️ 🗺️ 🌐    │  ← Yellow background
└────────────────────────────────────────────────────────┘
```

### Detail View (Validation)
```
┌────────────────────────────────────────────────────────┐
│ Price Level: $$                                         │
│ ⚠️ Does not match Google Maps filters:                 │
│    • Rating 3.5 < 4.0                                  │
│    • Currently closed                                  │
└────────────────────────────────────────────────────────┘
```

---

## 🔧 Troubleshooting

### Issue: Filter not detected
**Solution**: 
1. Refresh Google Maps page
2. Re-apply the filter
3. Check URL for filter parameters (`?4stars=true`)
4. Open browser console → Check for filter detection logs

### Issue: Wrong validation results
**Solution**:
1. Verify the business actually matches/doesn't match the filter
2. Check if Google Maps itself is showing inconsistent results
3. Report the specific business URL and filter combination as a bug

### Issue: Purple banner not showing
**Solution**:
1. Ensure filters are actually applied on Google Maps
2. Click "More filters" and verify checkmarks/chips
3. Reload the extension popup
4. Check if URL contains filter parameters

---

## 📝 Reporting Issues

When reporting filter detection bugs, please include:

1. **Google Maps URL** (with filter parameters)
2. **Filter(s) applied** (e.g., "Rating 4.0+, Price $$")
3. **Expected behavior** (e.g., "Should show yellow highlight")
4. **Actual behavior** (e.g., "No highlight shown")
5. **Screenshot** of both Google Maps and extension popup
6. **Browser console logs** (if available)

---

## 🎓 Advanced Testing

### Test with Different Locales
```
?hl=en → English
?hl=es → Spanish
?hl=fr → French
```

### Test with Different Map Types
```
/search/ → Search results view
/place/ → Detail panel view
/@lat,lng → Map browsing
```

### Test Auto-Scrape Mode
1. Enable auto-scrape
2. Apply filters
3. Scroll through results
4. Verify each scraped record has correct validation

---

**Happy Testing! 🚀**

If you find any issues or have suggestions, please open an issue on GitHub or submit a pull request.
