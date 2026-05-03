# 📚 Libro a Audio

App web progresiva (PWA) para convertir libros físicos en audiolibros.
Funciona offline desde el móvil sin necesidad de instalar nada.

## ✨ Funcionalidades

- 📸 Fotografía páginas del libro con la cámara del móvil
- 🔍 OCR automático con Tesseract.js (sin internet tras la primera carga)
- ✏️ Edición del texto extraído antes de confirmar
- 📖 Acumulación de páginas con contador de palabras
- 🔊 Lectura en voz alta con control de voz, velocidad y tono
- ⏸️ Play / Pausa del audio
- 💾 Descarga del texto completo en .txt
- 📱 Instalable como app en Android

## 🚀 Uso local

### Requisitos
- Node.js (recomendado instalar con [nvm](https://github.com/nvm-sh/nvm))
- `serve` instalado globalmente

### Instalación

```bash
# Instalar servidor
npm install -g serve

# Descargar Tesseract localmente (para modo offline)
curl -o tesseract.min.js https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js

# Arrancar
serve .
```

### Abrir en Android
1. Conecta el móvil a la misma red WiFi que tu PC
2. Obtén la IP de tu PC: `ipconfig getifaddr en0` (Mac) o `hostname -I` (Linux)
3. Abre Chrome en Android y ve a `http://TU_IP:3000`
4. Pulsa **"Añadir a pantalla de inicio"** para instalarla como app

## 🛠️ Tecnologías

- [Tesseract.js](https://github.com/naptha/tesseract.js) — OCR en el navegador
- Web Speech API — Texto a voz nativo
- Service Worker — Funcionamiento offline
- PWA — Instalable en Android

## 📄 Licencia

MIT © [anasayago](https://github.com/anasayago)
