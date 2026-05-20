const fs = require('fs');
let code = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js', 'utf8');

const target = `options.addArguments('--start-maximized');`;
const replacement = `  try {
    const { screen } = require('electron');
    const primaryDisplay = screen.getPrimaryDisplay();
    const { width, height } = primaryDisplay.workAreaSize;
    const halfWidth = Math.floor(width / 2);
    options.addArguments(\`--window-size=\${halfWidth},\${height}\`);
    options.addArguments(\`--window-position=\${halfWidth},0\`);
  } catch(e) {
    options.addArguments('--start-maximized');
  }`;

if(code.includes(target)) {
    code = code.replace(target, replacement);
    fs.writeFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js', code);
    console.log('automation.js updated!');
} else {
    console.log('Target not found in automation.js');
}

let mainCode = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/main.js', 'utf8');
const mainTarget = `  mainWindow = new BrowserWindow({
    width: 1200, height: 900,
    backgroundColor: '#0f172a',
    title: 'Meta Studio Pro v5.0',`;
const mainReplacement = `  const primaryDisplay = require('electron').screen.getPrimaryDisplay();
  const { width, height } = primaryDisplay.workAreaSize;
  const halfWidth = Math.floor(width / 2);
  
  mainWindow = new BrowserWindow({
    width: halfWidth, 
    height: height,
    x: 0,
    y: 0,
    backgroundColor: '#0f172a',
    title: 'Meta Studio Pro v5.0',`;

if(mainCode.includes(mainTarget)) {
    mainCode = mainCode.replace(mainTarget, mainReplacement);
    fs.writeFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/main.js', mainCode);
    console.log('main.js updated!');
} else {
    console.log('Target not found in main.js');
}
