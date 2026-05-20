$file = 'src\automation.js'
$content = [System.IO.File]::ReadAllText($file, [System.Text.Encoding]::UTF8)

# Find positions - use a known unique string
$startMarker = 'async function downloadFlowImage(imgUrl, outputPath, log) {'

# Find the comment before this function (go back 2 newlines)
$funcIdx = $content.IndexOf($startMarker)
if ($funcIdx -lt 0) {
  Write-Host 'ERROR: funcion no encontrada'
  exit 1
}
# Go back to find the comment line start
$lineStart = $content.LastIndexOf([char]10, $funcIdx - 2) + 1

$endMarker = 'async function executeFlowGeneration('
$endIdx = $content.IndexOf($endMarker)
if ($endIdx -lt 0) {
  Write-Host 'ERROR: fin no encontrado'
  exit 1
}

Write-Host "Encontrado: lineStart=$lineStart, funcIdx=$funcIdx, endIdx=$endIdx"
Write-Host "Fragmento a reemplazar:"
Write-Host $content.Substring($lineStart, [Math]::Min(200, $endIdx - $lineStart))

$newFunc = "// Descarga imagen de Flow en ALTA CALIDAD - prioriza descarga HTTPS directa del recurso real.`n// element.takeScreenshot() solo como ultimo recurso (captura resolucion de pantalla = baja calidad).`nasync function downloadFlowImage(imgUrl, outputPath, log) {`n  // Metodo 1 (PRIMARIO): HTTPS directo con cookies de sesion - calidad original`n  try {`n    const allCookies = await driver.manage().getCookies();`n    const cookieStr = allCookies.map(c => c.name + '=' + c.value).join('; ');`n`n    const bytes = await new Promise((resolve, reject) => {`n      const urlObj = new URL(imgUrl);`n      const req = https.get({`n        hostname: urlObj.hostname,`n        path: urlObj.pathname + urlObj.search,`n        method: 'GET',`n        headers: {`n          'Cookie': cookieStr,`n          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/136.0.0.0 Safari/537.36',`n          'Referer': 'https://labs.google/',`n          'Accept': 'image/avif,image/webp,image/apng,image/*,*/*;q=0.8',`n          'Accept-Encoding': 'identity',`n          'sec-fetch-dest': 'image',`n          'sec-fetch-mode': 'no-cors',`n          'sec-fetch-site': 'cross-site',`n        }`n      }, (res) => {`n        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {`n          res.resume();`n          return downloadFlowImage(res.headers.location, outputPath, log).then(resolve).catch(reject);`n        }`n        if (res.statusCode !== 200) {`n          res.resume();`n          return reject(new Error('HTTP ' + res.statusCode));`n        }`n        const chunks = [];`n        res.on('data', chunk => chunks.push(chunk));`n        res.on('end', () => {`n          const buf = Buffer.concat(chunks);`n          fs.writeFileSync(outputPath, buf);`n          resolve(buf.length);`n        });`n      });`n      req.on('error', reject);`n      req.setTimeout(60000, () => { req.destroy(); reject(new Error('Timeout descarga')); });`n    });`n`n    if (bytes >= MIN_IMAGE_BYTES) {`n      log('  (descargada via HTTPS directo - ' + Math.round(bytes / 1024) + 'KB, calidad original)');`n      return bytes;`n    }`n    log('  HTTPS devolvio ' + bytes + 'B (muy pequeno), intentando fallback screenshot...');`n  } catch (e) {`n    log('  HTTPS directo fallo: ' + e.message + ' - intentando element screenshot...');`n  }`n`n  // Metodo 2 (FALLBACK): element screenshot - resolucion de pantalla`n  try {`n    const allImgs = await driver.findElements(By.css('img'));`n    let targetEl = null;`n    for (const el of allImgs) {`n      const src = await el.getAttribute('src');`n      if (src === imgUrl) { targetEl = el; break; }`n    }`n    if (targetEl) {`n      await driver.executeScript(`"arguments[0].scrollIntoView({block:'center'})`", targetEl);`n      await driver.sleep(300);`n      const b64 = await targetEl.takeScreenshot();`n      const buf = Buffer.from(b64, 'base64');`n      if (buf.length > 5000) {`n        fs.writeFileSync(outputPath, buf);`n        log('  Fallback screenshot - resolucion de pantalla, calidad reducida');`n        return buf.length;`n      }`n    }`n  } catch (e) {`n    log('  element.takeScreenshot tambien fallo: ' + e.message);`n  }`n`n  throw new Error('No se pudo descargar la imagen por ningun metodo');`n}`n"

$before = $content.Substring(0, $lineStart)
$after = $content.Substring($endIdx)
$newContent = $before + $newFunc + $after

[System.IO.File]::WriteAllText($file, $newContent, [System.Text.Encoding]::UTF8)
Write-Host ('OK: archivo guardado. Lineas: ' + $newContent.Split([char]10).Length)
