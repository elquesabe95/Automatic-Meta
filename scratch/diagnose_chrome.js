const { execSync } = require('child_process');
const path = require('path');
const os = require('os');
const fs = require('fs');

async function diagnose() {
    console.log('--- DIAGNÓSTICO DE CHROME ---');
    
    // 1. Verificar versiones
    try {
        const chromeVersion = execSync('reg query "HKEY_CURRENT_USER\\Software\\Google\\Chrome\\BLBeacon" /v version').toString();
        console.log('Chrome Version:', chromeVersion.trim());
    } catch (e) {
        console.log('Error detectando versión de Chrome:', e.message);
    }

    try {
        const cdVersion = execSync('chromedriver --version').toString();
        console.log('ChromeDriver Version:', cdVersion.trim());
    } catch (e) {
        console.log('ChromeDriver no está en el PATH o falló:', e.message);
    }

    // 2. Verificar carpeta de perfil
    const homeDir = process.env.HOME || process.env.USERPROFILE || process.env.HOMEPATH;
    const profilePath = path.join(homeDir, 'MetaStudio', 'chrome-profile');
    console.log('Profile Path:', profilePath);
    
    if (fs.existsSync(profilePath)) {
        const files = fs.readdirSync(profilePath);
        console.log('Archivos en perfil:', files.filter(f => f.includes('Lock') || f.includes('lock') || f.includes('Socket')));
        
        // Intentar borrar lock files
        ['SingletonLock', 'SingletonSocket', 'lockfile'].forEach(f => {
            const p = path.join(profilePath, f);
            if (fs.existsSync(p)) {
                try {
                    fs.unlinkSync(p);
                    console.log(`BORRADO EXITOSO: ${f}`);
                } catch (e) {
                    console.log(`FALLÓ BORRADO de ${f}: ${e.message} (Probablemente en uso)`);
                }
            }
        });
    } else {
        console.log('La carpeta de perfil no existe.');
    }

    // 3. Buscar procesos bloqueantes con una técnica alternativa
    console.log('Buscando procesos bloqueantes...');
    try {
        const psCmd = `Get-CimInstance Win32_Process -Filter "Name = 'chrome.exe'" | Select-Object ProcessId, CommandLine | ConvertTo-Json`;
        const output = execSync(`powershell -Command "${psCmd.replace(/"/g, '\"')}"`).toString();
        if (output.trim()) {
            const procs = JSON.parse(output);
            const list = Array.isArray(procs) ? procs : [procs];
            list.forEach(p => {
                if (p.CommandLine && p.CommandLine.includes('chrome-profile')) {
                    console.log(`BLOQUEADOR ENCONTRADO: PID ${p.ProcessId}`);
                    console.log(`CMD: ${p.CommandLine}`);
                }
            });
        } else {
            console.log('No se encontraron procesos de Chrome con este perfil.');
        }
    } catch (e) {
        console.log('Error buscando procesos:', e.message);
    }
}

diagnose();
