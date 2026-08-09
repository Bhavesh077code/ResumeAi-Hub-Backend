#!/bin/bash
echo "🚀 Installing Puppeteer with built-in Chrome..."

# Install puppeteer with Chrome download
npm install puppeteer

# Tell puppeteer to download Chrome
PUPPETEER_DOWNLOAD_HOST=https://storage.googleapis.com npm install puppeteer

echo "✅ Puppeteer installed successfully!"