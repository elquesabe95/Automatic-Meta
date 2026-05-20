const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');
const path = require('path');
const fs = require('fs');

async function testChrome() {
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');
    
    console.log('Checking lockfile status...');
    const lockPath = path.join(chromeProfilePath, 'lockfile');
    if (fs.existsSync(lockPath)) {
        console.log('lockfile exists. Trying to rename it (test for lock)...');
        try {
            const tmpPath = lockPath + '.tmp';
            fs.renameSync(lockPath, tmpPath);
            fs.renameSync(tmpPath, lockPath);
            console.log('lockfile is NOT locked by another process.');
        } catch (e) {
            console.log('lockfile IS LOCKED: ' + e.message);
        }
    }

    console.log('Testing Chrome initialization with --remote-debugging-port=9222 + real profile...');
    const options = new chrome.Options();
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
