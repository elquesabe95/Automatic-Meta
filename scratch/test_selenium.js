const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');

async function testChrome() {
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile-test');
    
    if (!fs.existsSync(chromeProfilePath)) {
        fs.mkdirSync(chromeProfilePath, { recursive: true });
    }

    console.log('Testing Chrome initialization...');
    const options = new chrome.Options();
    // Simplified options for testing
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-dev-shm-usage');
    options.addArguments(`--user-data-dir=${chromeProfilePath}`);
    
    // Enable verbose logging
    const service = new chrome.ServiceBuilder();
    service.enableVerboseLogging();

    try {
        const driver = await new Builder()
            .forBrowser('chrome')
            .setChromeOptions(options)
            .setChromeService(service)
            .build();
        
        console.log('Success! Chrome started.');
        await driver.get('https://www.google.com');
        console.log('Current URL:', await driver.getCurrentUrl());
        await driver.quit();
    } catch (e) {
        console.error('FAILED to start Chrome:');
        console.error(e);
    }
}

testChrome();
