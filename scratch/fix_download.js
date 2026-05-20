const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'automation.js');
const content = fs.readFileSync(filePath, 'utf8');

// Find old function boundaries
const oldFuncMarker = 'async function downloadFlowImage(imgUrl, outputPath, log) {';
const nextFuncMarker = '\nasync function executeFlowGeneration(';

// Find comment line before the function (could be corrupted encoding)
const oldFuncStart = content.indexOf(oldFuncMarker);
// Go back to the comment line before it
const commentStart = content.lastIndexOf('\n', oldFuncStart - 1);
const commentStart2 = content.lastIndexOf('\n', commentStart - 1);

const cutFrom = commentStart2 + 1; // Start from the comment line
const cutTo = content.indexOf(nextFuncMarker);

if (cutFrom < 0 || cutTo < 0) {
  console.error('ERROR: no se encontraron los marcadores. cutFrom:', cutFrom, 'cutTo:', cutTo);
  process.exit(1);
}

console.log('Reemplazando lineas', cutFrom, 'a', cutTo);
console.log('Fragmento original:');
console.log(content.substring(cutFrom, cutFrom + 200));

const newFunc = `// Descarga imagen de Flow en ALTA CALIDAD - prioriza descarga HTTPS directa del recurso real.
// element.takeScreenshot() solo como ultimo recurso (captura resolucion de pantalla = baja calidad).
async function downloadFlowImage(imgUrl, outputPath, log) {
  // Metodo 1 (PRIMARIO): HTTPS directo con cookies de sesion - calidad original
  try {
    const allCookies = await driver.manage().getCookies();
    const cookieStr = allCookies.map(c => ` + "`" + `${c.name}=${c.value}` + "`" + `).join('; ');

    const bytes = await new Promise((resolve, reject) => {
      const urlObj = new URL(imgUrl);
      const req = https.get({
        hostname: urlObj.hostname,
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
          'Cookie': cookieStr,
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',
          'Referer': 'https://labs.google/',
          'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',
          'Accept-Encoding': 'identity',
          'sec-fetch-dest': 'image',
          'sec-fetch-mode': 'no-cors',
          'sec-fetch-site': 'cross-site',
        }
      }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          res.resume();
          return downloadFlowImage(res.headers.location, outputPath, log).then(resolve).catch(reject);
        }
        if (res.statusCode !== 200) {
          res.resume();
          return reject(new Error(` + "`" + `HTTP ${res.statusCode}` + "`" + `));
        }
        const chunks = [];
        res.on('data', chunk => chunks.push(chunk));
        res.on('end', () => {
          const buf = Buffer.concat(chunks);
          fs.writeFileSync(outputPath, buf);
          resolve(buf.length);
        });
      });
      req.on('error', reject);
      req.setTimeout(60000, () => { req.destroy(); reject(new Error('Timeout descarga')); });
    });

    if (bytes >= 5000) {
      log(` + "`" + `  (descargada via HTTPS directo - ${Math.round(bytes / 1024)}KB, calidad original)` + "`" + `);
      return bytes;
    }
    log(` + "`" + `  HTTPS devolvio ${bytes}B (muy pequeno), intentando fallback screenshot...` + "`" + `);
  } catch (e) {
    log(` + "`" + `  HTTPS directo fallo: ${e.message} - intentando element screenshot...` + "`" + `);
  }

  // Metodo 2 (FALLBACK): element screenshot - resolucion de pantalla
  try {
    const allImgs = await driver.findElements(By.css('img'));
    let targetEl = null;
    for (const el of allImgs) {
      const src = await el.getAttribute('src');
      if (src === imgUrl) { targetEl = el; break; }
    }
    if (targetEl) {
      await driver.executeScript("arguments[0].scrollIntoView({block:'center'})", targetEl);
      await driver.sleep(300);
      const b64 = await targetEl.takeScreenshot();
      const buf = Buffer.from(b64, 'base64');
      if (buf.length > 5000) {
        fs.writeFileSync(outputPath, buf);
        log(` + "`" + `  Fallback screenshot - resolucion de pantalla, calidad reducida` + "`" + `);
        return buf.length;
      }
    }
  } catch (e) {
    log(` + "`" + `  element.takeScreenshot tambien fallo: ${e.message}` + "`" + `);
  }

  throw new Error('No se pudo descargar la imagen por ningun metodo');
}
`;

const before = content.substring(0, cutFrom);
const after = content.substring(cutTo);
const newContent = before + newFunc + after;

fs.writeFileSync(filePath, newContent, 'utf8');
console.log('OK: downloadFlowImage reemplazada correctamente.');
console.log('Nuevo archivo tiene', newContent.split('\n').length, 'lineas');
