const { execSync } = require('child_process');
const path = require('path');
const os = require('os');

const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
const chromeProfilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');

console.log('Searching for chrome processes with profile:', chromeProfilePath);

try {
    const psCmd = `Get-WmiObject Win32_Process -Filter \\"name='chrome.exe'\\" | Select-Object CommandLine, ProcessId | ConvertTo-Json`;
    const output = execSync(`powershell -Command "${psCmd}"`).toString();
    
    if (!output.trim()) {
        console.log('No chrome processes found.');
        process.exit(0);
    }

    const processes = JSON.parse(output);
    const procList = Array.isArray(processes) ? processes : [processes];

    console.log(`Found ${procList.length} Chrome processes.`);
    
    procList.forEach(p => {
        const cmdLine = p.CommandLine || '';
        if (cmdLine.includes('MetaStudio') || cmdLine.includes('chrome-profile')) {
            console.log(`MATCH: PID ${p.ProcessId} - ${cmdLine.substring(0, 100)}...`);
        } else {
            console.log(`Other: PID ${p.ProcessId} - ${cmdLine.substring(0, 50)}...`);
        }
    });
} catch (e) {
    console.error('Error:', e.message);
}
