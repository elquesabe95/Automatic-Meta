const fs = require('fs');
const file = 'c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js';
let lines = fs.readFileSync(file, 'utf8').split('\n');

for (let i = 450; i <= 474; i++) {
  lines[i] = '';
}
lines[450] = "      log('Continuando en la misma pagina (sin refrescar)...');";

fs.writeFileSync(file, lines.join('\n'));
console.log('Removed F5 from automation.js');
