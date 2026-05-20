const fs = require('fs');
let code = fs.readFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js', 'utf8');

const target1 = `    const currentUrl = await driver.getCurrentUrl();
    if (!currentUrl.includes('meta.ai')) {`;

const replace1 = `    const currentUrl = await driver.getCurrentUrl();
    if (!currentUrl.includes('meta.ai')) {
      await driver.get('https://www.meta.ai/');
      await driver.sleep(4000);
      await applyStealth();
    } else {
      log('Refrescando pagina para limpiar input... (Evitar prompts duplicados)');
      await driver.navigate().refresh();
      await driver.sleep(4000);
      await applyStealth();
    }
    if (false) {`;

const target2 = `    const inputEl = await findInputField();
    if (!inputEl) throw new Error('No se encontro el campo de entrada');

    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'}); arguments[0].focus();", inputEl);
    try { await inputEl.click(); } catch (_) {}
    await driver.sleep(500);
    await inputEl.sendKeys(safeAnimPrompt);
    await driver.sleep(300);
    await inputEl.sendKeys(Key.ENTER);`;

const replace2 = `    const inputEl = await findInputField();
    if (!inputEl) throw new Error('No se encontro el campo de entrada');

    await driver.executeScript("arguments[0].scrollIntoView({block: 'center'}); arguments[0].focus();", inputEl);
    try { await inputEl.click(); } catch (_) {}
    await driver.sleep(500);
    
    // Novedad: Limpiar campo primero
    await inputEl.sendKeys(Key.CONTROL, 'a');
    await inputEl.sendKeys(Key.BACK_SPACE);
    await driver.sleep(200);

    await inputEl.sendKeys(safeAnimPrompt);
    await driver.sleep(500);
    await inputEl.sendKeys(Key.ENTER);
    
    // Boton enviar explicito
    try {
      const btn = await driver.findElement(By.css('button[aria-label*="Send" i], button[aria-label*="Enviar" i]'));
      await btn.click();
    } catch (e) {}`;

// Normalize line endings for replacement mapping
code = code.replace(/\r\n/g, '\n');

if (code.includes(target1)) {
    code = code.replace(target1, replace1);
    console.log('Replaced target 1 (Refresh logic)');
} else {
    console.log('Target 1 not found!');
}

if (code.includes(target2)) {
    code = code.replace(target2, replace2);
    console.log('Replaced target 2 (Send button logic)');
} else {
    console.log('Target 2 not found!');
}

// Convert back to CRLF if needed (or just leave as LF, JS runtime handles it fine)
code = code.replace(/\n/g, '\r\n');

fs.writeFileSync('c:/Users/Pablo/Desktop/meta-studio-pro/src/automation.js', code);
console.log('File written.');
