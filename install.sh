#!/bin/bash
echo "============================================"
echo "  Meta Studio Pro v3.0 - Instalador"
echo "============================================"
echo ""

echo "[1/3] Instalando dependencias de Node.js..."
npm install
if [ $? -ne 0 ]; then
    echo "ERROR: Fallo npm install"
    exit 1
fi

echo ""
echo "[2/3] Verificando Python y edge-tts (TTS nativo)..."
if command -v python3 &> /dev/null; then
    echo "Python3 encontrado. Instalando edge-tts..."
    pip3 install edge-tts 2>/dev/null || pip install edge-tts 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "edge-tts instalado correctamente!"
    else
        echo "ADVERTENCIA: edge-tts no se pudo instalar. Intenta: pip3 install edge-tts"
    fi
elif command -v python &> /dev/null; then
    echo "Python encontrado. Instalando edge-tts..."
    pip install edge-tts 2>/dev/null
    if [ $? -eq 0 ]; then
        echo "edge-tts instalado correctamente!"
    else
        echo "ADVERTENCIA: edge-tts no se pudo instalar."
    fi
else
    echo "ADVERTENCIA: Python no encontrado. TTS nativo no estara disponible."
    echo "Instala Python y luego ejecuta: pip install edge-tts"
fi

echo ""
echo "[3/3] Verificando FFmpeg..."
if command -v ffmpeg &> /dev/null; then
    echo "FFmpeg del sistema encontrado."
else
    echo "FFmpeg del sistema no encontrado. Se usara ffmpeg-static (incluido con npm)."
    echo "Para mejor rendimiento, instala FFmpeg: sudo apt install ffmpeg"
fi

echo ""
echo "============================================"
echo "  Instalacion completada!"
echo "  Ejecuta: npm start"
echo "============================================"
