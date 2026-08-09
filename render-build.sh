#!/bin/bash
echo "🚀 Installing Puppeteer with built-in Chrome..."

# Puppeteer install with Chrome download
npm install puppeteer

# Chrome download ensure karo
npx puppeteer browsers install chrome

echo "✅ Puppeteer installed successfully!"