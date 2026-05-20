const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');

async function testChrome() {
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');
    
    if (!fs.existsSync(chromeProfilePath)) {
        fs.mkdirSync(chromeProfilePath, { recursive: true });
    }

    console.log('Testing Chrome initialization with EXACT app options...');
    const options = new chrome.Options();
    options.addArguments('--no-first-run');
    options.addArguments('--no-default-browser-check');
    options.addArguments('--disable-blink-features=AutomationControlled');
    options.addArguments(`--user-data-dir=${chromeProfilePath}`);
    options.addArguments('--profile-directory=Default');
    options.addArguments('--start-maximized');
    options.addArguments('--lang=es');
    options.excludeSwitches(['enable-automation', 'enable-logging']);
    options.addArguments('--disable-automation');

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
        console.error(e.stack);
    }
}

testChrome();
