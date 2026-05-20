@echo off
echo ============================================
echo   Meta Studio Pro v3.0 - Instalador
echo ============================================
echo.

echo [1/3] Instalando dependencias de Node.js...
call npm install
if errorlevel 1 (
    echo ERROR: Fallo npm install
    pause
    exit /b 1
)

echo.
echo [2/3] Verificando Python y edge-tts (TTS nativo)...
python --version >nul 2>&1
if errorlevel 1 (
    echo ADVERTENCIA: Python no encontrado. TTS nativo no estara disponible.
    echo Puedes instalar Python desde https://www.python.org/downloads/
    echo Despues ejecuta: pip install edge-tts
) else (
    echo Python encontrado. Instalando edge-tts...
    pip install edge-tts
    if errorlevel 1 (
        echo ADVERTENCIA: edge-tts no se pudo instalar. TTS nativo usara fallback del sistema.
    ) else (
        echo edge-tts instalado correctamente!
    )
)

echo.
echo [3/3] Verificando FFmpeg...
where ffmpeg >nul 2>&1
if errorlevel 1 (
    echo FFmpeg del sistema no encontrado. Se usara ffmpeg-static (incluido con npm).
) else (
    echo FFmpeg del sistema encontrado.
)

echo.
echo ============================================
echo   Instalacion completada!
echo   Ejecuta: npm start
echo ============================================
pause
