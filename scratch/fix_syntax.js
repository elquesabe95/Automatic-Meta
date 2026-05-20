const fs = require('fs');
const file = 'c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js';
let lines = fs.readFileSync(file, 'utf8').split('\n');

// Line 450 is index 449 (0-based)
// Let's replace the block from 444 to 476 with clean code
// Line 444 is index 443
lines[443] = "    // Solo navegar a Meta AI si no estamos ya ahi (primera vez)";
lines[444] = "    const currentUrl = await driver.getCurrentUrl();";
lines[445] = "    if (!currentUrl.includes('meta.ai')) {";
lines[446] = "      await driver.get('https://www.meta.ai/');";
lines[447] = "      await driver.sleep(4000);";
lines[448] = "      await applyStealth();";
lines[449] = "    } else {";
lines[450] = "      log('Continuando en la misma pagina (sin refrescar)...');";
lines[451] = "    }";

for (let i = 452; i <= 475; i++) {
  lines[i] = "";
}

fs.writeFileSync(file, lines.join('\n'));
console.log('Fixed syntax error in automation.js');
