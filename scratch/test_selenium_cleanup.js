const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');

async function testChrome() {
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');
    
    console.log('Cleaning up profile before test...');
    const filesToClean = ['lockfile', 'SingletonLock', 'Local State'];
    filesToClean.forEach(f => {
        const p = path.join(chromeProfilePath, f);
        if (fs.existsSync(p)) {
            console.log(`Deleting ${f}`);
            try { fs.unlinkSync(p); } catch(e) { console.error(`Could not delete ${f}: ${e.message}`); }
        }
    });

    console.log('Testing Chrome initialization WITHOUT port but WITH cleanup...');
    const options = new chrome.Options();
    options.addArguments('--no-sandbox');
    options.addArguments('--disable-gpu');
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
