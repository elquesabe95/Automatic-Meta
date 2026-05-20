const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');

async function testChrome() {
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');
    
    console.log('Testing Chrome initialization with GPU/Sandbox disabled + real profile...');
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments('--disable-gpu');
    options.addArguments('--remote-debugging-port=9222');
    options.addArguments(`--user-data-dir=${chromeProfilePath}`);

    try {
        const driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .build();
        
        console.log('Success! Chrome started.');
        await driver.get('https://www.google.com');
        console.log('Current URL:', await driver.getCurrentUrl());
        await driver.quit();
    } catch (e) {
        console.error('FAILED to start Chrome:');
        console.error(e.message);
    }
}

testChrome();
