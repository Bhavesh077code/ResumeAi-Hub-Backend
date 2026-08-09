#!/bin/bash

echo "🚀 Installing Chrome for Puppeteer..."

# Update packages
apt-get update

# Install Chrome dependencies
apt-get install -y \
    curl \
    wget \
    gnupg \
    unzip \
    xvfb \
    libx11-xcb1 \
    libxcb1 \
    libxcomposite1 \
    libxcursor1 \
    libxdamage1 \
    libxi6 \
    libxtst6 \
    libnss3 \
    libxrandr2 \
    libasound2 \
    libatk-bridge2.0-0 \
    libgtk-3-0 \
    libgbm1 \
    libxshmfence1 \
    fonts-liberation \
    libappindicator1 \
    libindicator7 \
    xdg-utils

# Install Chrome
wget -q -O - https://dl-ssl.google.com/linux/linux_signing_key.pub | apt-key add -
echo "deb [arch=amd64] http://dl.google.com/linux/chrome/deb/ stable main" >> /etc/apt/sources.list.d/google.list
apt-get update
apt-get install -y google-chrome-stable

# Verify installation
google-chrome-stable --version
echo "✅ Chrome installed successfully!"

# Install Puppeteer browser
npx puppeteer browsers install chrome