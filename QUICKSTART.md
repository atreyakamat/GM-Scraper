# 🚀 Quick Start Guide - GM-Scraper

## Installation (5 Minutes)

### Step 1: Download/Clone
```bash
git clone https://github.com/atreyakamat/GM-Scraper.git
cd GM-Scraper
```

### Step 2: Create Icon PNGs (Required)

**Option A: Online Converter (Easiest)**
1. Go to https://cloudconvert.com/svg-to-png
2. Upload `assets/icons/128.svg`
3. Convert to PNG at these sizes:
   - 16×16 → Save as `assets/icons/16.png`
   - 48×48 → Save as `assets/icons/48.png`
   - 128×128 → Save as `assets/icons/128.png`

**Option B: ImageMagick (If Installed)**
```powershell
cd assets/icons
magick convert -background none -density 300 128.svg -resize 16x16 16.png
magick convert -background none -density 300 128.svg -resize 48x48 48.png
magick convert -background none -density 300 128.svg 128.png
```

**Option C: Use Temporary Placeholder**
Copy any small PNG image (16×16, 48×48, 128×128) as placeholders for testing.

### Step 3: Load Extension in Chrome
1. Open Chrome and go to: `chrome://extensions/`
2. Enable **"Developer mode"** (top-right toggle)
3. Click **"Load unpacked"**
4. Select the `GM-Scraper` folder
5. ✅ Extension should appear in your toolbar!

---

## First Scrape (2 Minutes)

### 1. Navigate to Google Maps
```
https://www.google.com/maps/
```

### 2. Search for Something
Examples:
- "Restaurants in New York"
- "Hotels near me"
- "Coffee shops in San Francisco"

### 3. Open GM-Scraper
- Click the extension icon in Chrome toolbar
- You should see the popup dashboard

### 4. Scrape Data

**Manual Mode:**
- Click **"⚡ Scrape Current"**
- Wait 1-2 seconds
- Data appears in the table!

**Auto Mode:**
- Toggle **"🔄 Auto: OFF"** to **ON**
- Browse Google Maps normally
- Extension auto-scrapes as you click/scroll
- Data accumulates automatically

### 5. View & Export
- **Search**: Type in search bar (e.g., "restaurant")
- **Filter**: Click "▼ Advanced Filters" for more options
- **View Details**: Click 👁️ on any row
- **Export**: Click "📊 CSV" or "📄 JSON"

---

## Common Use Cases

### Use Case 1: Local Business Research
1. Search "Restaurants in [City]"
2. Enable Auto-Scrape
3. Click through 20-30 businesses
4. Export CSV with all contact info
5. Use for marketing outreach

### Use Case 2: AirBnB Host Discovery
1. Search "Hotels in [Tourist Area]"
2. Apply filter: **Has AirBnB** ✅
3. Scrape results
4. Export list of properties with AirBnB links

### Use Case 3: Competitor Analysis
1. Search your business category + location
2. Scrape all competitors
3. Filter by rating > 4.0
4. Analyze: websites, social media, reviews

### Use Case 4: Lead Generation
1. Search target business type
2. Filter: **Has Website** ✅ + **Has Phone** ✅
3. Export CSV
4. Import to CRM for outreach

---

## Tips & Tricks

### Maximize Data Quality
- Always scrape from **detail pages** (click on business)
- Detail pages have more fields than search results
- Use Auto-Scrape and browse slowly (let pages load)

### Manage Large Datasets
- Export regularly (every 100-200 places)
- Clear data after export to keep popup fast
- Use filters to narrow down before export

### Ethical Scraping
- Don't run 24/7 automated scraping
- Respect rate limits (built-in 1-2s delays)
- Use for research/personal CRM only
- Don't redistribute scraped data commercially

---

## Troubleshooting

### "Extension not loading"
- Check all files are present in folder
- Ensure PNG icons exist (16, 48, 128)
- Try disabling other extensions
- Check Chrome DevTools for errors

### "No data scraped"
- Verify you're on `google.com/maps`
- Wait for page to fully load before scraping
- Try manual scrape first before auto mode
- Check browser console (F12) for errors

### "Export not working"
- Check Chrome download permissions
- Ensure you have data in table
- Try exporting just 1 selected row first

### "Slow performance"
- Clear data if you have 500+ places
- Export and reimport smaller batches
- Close other Chrome tabs

---

## Next Steps

1. ✅ Read full [README.md](README.md) for all features
2. ✅ Check [ROADMAP.md](ROADMAP.md) for upcoming features
3. ✅ Report bugs or suggest features on GitHub Issues
4. ✅ Customize extraction logic in `content/utils/extractors.js`
5. ✅ Build your own features and contribute!

---

## Support

**Need help?** 
- GitHub Issues: https://github.com/atreyakamat/GM-Scraper/issues
- Email: atreyakamat@example.com

**Love the tool?**
- ⭐ Star the repo on GitHub
- Share with friends and colleagues
- Contribute improvements

---

**Happy Scraping! 🗺️**
