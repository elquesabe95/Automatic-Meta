# Meta Studio Pro — Versión Escritorio

**Genera, edita y combina videos de Meta AI con FFmpeg nativo.**

Esta aplicación de escritorio reemplaza la extensión de Chrome "Auto Meta Studio Pro", resolviendo los problemas de FFmpeg WASM que causaban timeouts y errores de inicialización.

## Problemas resueltos vs. la extensión de Chrome

| Problema en la Extensión | Solución en Escritorio |
|---|---|
| FFmpeg WASM timeout de 60s | FFmpeg nativo (binario real del sistema) |
| Límite de 64MB en chrome.runtime.sendMessage | Archivos directo al disco, sin límites |
| Offscreen document inestable | Procesamiento nativo en Node.js |
| CORS bloquea descargas de fbcdn.net | Descarga directa sin restricciones |
| Pérdida de calidad por Canvas+MediaRecorder | Descarga directa del video original |
| Extensión bloqueada por Chrome Web Store policies | Aplicación independiente |

## Requisitos

- **Node.js** 18+ (https://nodejs.org/)
- **FFmpeg** (opcional — si no está instalado, se usa ffmpeg-static automáticamente)

## Instalación

### Windows
```bash
# Doble clic en install.bat, o desde la terminal:
install.bat
```

### macOS / Linux
```bash
chmod +x install.sh
./install.sh
```

### Manual
```bash
npm install
```

## Uso

1. **Ejecutar la aplicación:**
   ```bash
   npm start
   ```

2. **Paso 1:** Haz clic en "Abrir Meta AI" e inicia sesión en tu cuenta de Meta.

3. **Paso 2:** Configura tus API keys (OpenAI o Cloudflare para guiones, Gemini para narración TTS).

4. **Paso 3:** Selecciona un estilo visual y nicho, o escribe tus propios prompts.

5. **Paso 4:** Configura las opciones de edición (narración, subtítulos, unir clips).

6. **Iniciar producción:** La aplicación enviará cada prompt a Meta AI, esperará la generación del video, lo descargará, y lo editará con FFmpeg nativo.

## Salida de archivos

Los videos finales se guardan en:
- **Windows:** `C:\Users\TuUsuario\MetaStudio\`
- **macOS/Linux:** `~/MetaStudio/`

## Compilar como ejecutable

Para crear un archivo .exe (Windows), .dmg (macOS) o .AppImage (Linux):

```bash
# Windows
npm run build-win

# macOS
npm run build-mac

# Linux
npm run build-linux
```

Los ejecutables se generarán en la carpeta `dist/`.

## Estructura del proyecto

```
meta-studio-pro/
├── main.js              # Proceso principal de Electron
├── preload.js           # Puente IPC para la ventana principal
├── meta-preload.js      # Puente IPC para la ventana de Meta AI
├── package.json         # Dependencias y configuración
├── renderer/
│   ├── index.html       # Interfaz de usuario
│   ├── app.js           # Lógica de la UI
│   └── styles.css       # Estilos visuales
├── src/
│   ├── ai-engine.js     # Llamadas a OpenAI/Cloudflare/Gemini TTS
│   ├── automation.js    # Automatización de Meta AI via BrowserWindow
│   ├── video-editor.js  # FFmpeg nativo: unir, editar, subtítulos
│   └── styles-data.js   # Estilos visuales y nichos
├── install.bat          # Instalador Windows
└── install.sh           # Instalador macOS/Linux
```

## APIs compatibles

- **OpenAI** (GPT-4o-mini) — Guiones y prompts
- **Cloudflare Workers AI** (Llama 3.3 70B) — Guiones y prompts (gratis)
- **Google Gemini** (TTS) — Narración automática (gratis)

## Licencia

MIT
