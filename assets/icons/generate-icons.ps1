# GM-Scraper Icon Generation Script
# This creates PNG icons from SVG for Chrome Extension
# Note: Requires Inkscape or ImageMagick to convert SVG to PNG

# For Windows users with ImageMagick installed:
# magick convert -background none -density 300 128.svg -resize 16x16 16.png
# magick convert -background none -density 300 128.svg -resize 48x48 48.png
# magick convert -background none -density 300 128.svg 128.png

# For online conversion, use:
# - https://cloudconvert.com/svg-to-png
# - https://convertio.co/svg-png/

# Manual steps (if tools not available):
# 1. Open 128.svg in a browser
# 2. Take screenshot at different sizes
# 3. Crop and save as PNG files

Write-Host "Icon generation instructions:"
Write-Host "1. Install ImageMagick: https://imagemagick.org/script/download.php"
Write-Host "2. Run these commands in PowerShell:"
Write-Host ""
Write-Host "   magick convert -background none -density 300 assets/icons/128.svg -resize 16x16 assets/icons/16.png"
Write-Host "   magick convert -background none -density 300 assets/icons/128.svg -resize 48x48 assets/icons/48.png"
Write-Host "   magick convert -background none -density 300 assets/icons/128.svg assets/icons/128.png"
Write-Host ""
Write-Host "OR use online converter: https://cloudconvert.com/svg-to-png"
