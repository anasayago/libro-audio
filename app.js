let textoPaginas = [];
let textoPendiente = "";

const camara = document.getElementById("camara");
const preview = document.getElementById("preview");
const ocrStatus = document.getElementById("ocr-status");
const textoActual = document.getElementById("texto-actual");
const textoActualContenido = document.getElementById("texto-actual-contenido");
const libroCompleto = document.getElementById("libro-completo");
const libroTexto = document.getElementById("libro-texto");
const acciones = document.getElementById("acciones");
const paginasCount = document.getElementById("paginas-count");
const palabrasCount = document.getElementById("palabras-count");

// Preprocesar imagen para mejorar OCR
function preprocesarImagen(archivo) {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(archivo);

    img.onload = () => {
      const canvas = document.createElement("canvas");
      canvas.width = img.width;
      canvas.height = img.height;

      const ctx = canvas.getContext("2d");

      // Dibujar imagen original
      ctx.drawImage(img, 0, 0);

      // Obtener píxeles
      const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const data = imageData.data;

      for (let i = 0; i < data.length; i += 4) {
        // Convertir a escala de grises
        const gris = 0.299 * data[i] + 0.587 * data[i+1] + 0.114 * data[i+2];

        // Aumentar contraste
        const contraste = 1.8;
        const ajuste = ((gris - 128) * contraste) + 128;

        // Umbralización (blanco o negro puro)
        const umbral = ajuste > 140 ? 255 : 0;

        data[i] = umbral;
        data[i+1] = umbral;
        data[i+2] = umbral;
      }

      ctx.putImageData(imageData, 0, 0);

      // Devolver como blob
      canvas.toBlob((blob) => resolve(blob), "image/png");
    };

    img.src = url;
  });
}
// Cuando se toma una foto
camara.addEventListener("change", async (e) => {
  const archivo = e.target.files[0];
  if (!archivo) return;

  // Mostrar preview
  const url = URL.createObjectURL(archivo);
  preview.src = url;
  preview.hidden = false;

  // Iniciar OCR
  textoActual.hidden = true;
  ocrStatus.hidden = false;
  ocrStatus.textContent = "🔍 Analizando imagen...";

  try {
    const imagenProcesada = await preprocesarImagen(archivo);
    const resultado = await Tesseract.recognize(imagenProcesada, "spa", {
      logger: (m) => {
        if (m.status === "recognizing text") {
          const pct = Math.round(m.progress * 100);
          ocrStatus.textContent = `🔍 Procesando... ${pct}%`;
        }
      }
    });

    textoPendiente = resultado.data.text.trim();
    ocrStatus.hidden = true;

    // Mostrar texto para confirmar
    textoActualContenido.value = textoPendiente;
    textoActual.hidden = false;

   } catch (err) {
     ocrStatus.hidden = false;
     ocrStatus.textContent = "❌ Error: " + err.message;
     console.error("Error completo:", err);
   }

  // Limpiar input para poder repetir
  camara.value = "";
});

// Confirmar página y añadir al libro
function confirmarPagina() {
   textoPendiente = textoActualContenido.value.trim(); 
   if (!textoPendiente) return;

  textoPaginas.push(textoPendiente);
  actualizarLibro();

  textoActual.hidden = true;
  preview.hidden = true;
  textoPendiente = "";
}

// Descartar página
function descartarPagina() {
  textoActual.hidden = true;
  preview.hidden = true;
  textoPendiente = "";
}

// Actualizar el texto acumulado
function actualizarLibro() {
  const textoCompleto = textoPaginas.join("\n\n");
  libroTexto.value = textoCompleto;
  libroCompleto.hidden = false;
  acciones.hidden = false;

  // Actualizar estadísticas
  paginasCount.textContent = `${textoPaginas.length} páginas`;
  const palabras = textoCompleto.split(/\s+/).filter(Boolean).length;
  palabrasCount.textContent = `${palabras} palabras`;
}

// Descargar texto
function descargarTexto() {
  const texto = libroTexto.value;
  const blob = new Blob([texto], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "libro.txt";
  a.click();
}

// Reproducir audio
let reproduciendoAudio = false;

function toggleAudio() {
  const btn = document.getElementById("btn-audio");

  if (reproduciendoAudio) {
    // Pausar
    window.speechSynthesis.pause();
    reproduciendoAudio = false;
    btn.textContent = "▶️ Continuar";
  } else {
    if (window.speechSynthesis.paused) {
      // Continuar desde donde estaba
      window.speechSynthesis.resume();
    } else {
      // Empezar desde el principio
      window.speechSynthesis.cancel();
      const texto = libroTexto.value;
      if (!texto) return;

      const utterance = new SpeechSynthesisUtterance(texto);

      // Buscar voz en español
      const voces = window.speechSynthesis.getVoices();
      const vozEspanol = voces.find(v => v.lang.startsWith("es"));
      if (vozEspanol) utterance.voice = vozEspanol;

      utterance.lang = "es-ES";
      utterance.rate = 0.9;

      // Cuando termina
      utterance.onend = () => {
        reproduciendoAudio = false;
        btn.textContent = "▶️ Escuchar";
      };

      window.speechSynthesis.speak(utterance);
    }

    reproduciendoAudio = true;
    btn.textContent = "⏸️ Pausar";
  }
}

// Descargar audio (usando MediaRecorder)
function descargarAudio() {
  alert("Para descargar el audio, usa la función 'Escuchar' y graba el audio del sistema. En la próxima versión añadiremos exportación directa.");
}
