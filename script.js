const scribbleCanvas = document.getElementById('scribbleCanvas');
const sCtx = scribbleCanvas.getContext('2d');
const share1Canvas = document.getElementById('share1Canvas');
const share2Canvas = document.getElementById('share2Canvas');
const decodeShare1 = document.getElementById('decodeShare1');
const decodeShare2 = document.getElementById('decodeShare2');
const imageUpload = document.getElementById('imageUpload');

let isDrawing = false;
let threshold = 128;

// Clear input canvas to white
function clearScribble() {
  sCtx.fillStyle = '#ffffff';
  sCtx.fillRect(0, 0, scribbleCanvas.width, scribbleCanvas.height);
}

// Stamp typed text onto input canvas
function renderTextToCanvas() {
  clearScribble();
  const text = document.getElementById('secretText').value.trim() || 'SECRET';
  sCtx.fillStyle = '#000000';
  sCtx.font = 'bold 28px monospace';
  sCtx.textAlign = 'center';
  sCtx.textBaseline = 'middle';
  sCtx.fillText(text, scribbleCanvas.width / 2, scribbleCanvas.height / 2);
}

// Handle Image/Logo file upload
imageUpload.addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    const img = new Image();
    img.onload = () => {
      clearScribble();
      const scale = Math.min(
        scribbleCanvas.width / img.width,
        scribbleCanvas.height / img.height
      );
      const drawW = img.width * scale;
      const drawH = img.height * scale;
      const offsetX = (scribbleCanvas.width - drawW) / 2;
      const offsetY = (scribbleCanvas.height - drawH) / 2;

      sCtx.drawImage(img, offsetX, offsetY, drawW, drawH);
      encryptCanvas();
    };
    img.src = event.target.result;
  };
  reader.readAsDataURL(file);
});

// Update B&W threshold for uploaded images
function updateThreshold(val) {
  threshold = Number(val);
  document.getElementById('thresholdVal').textContent = val;
  encryptCanvas();
}

// Freehand scribbler coordinates & pointer events
function getCoords(e) {
  const rect = scribbleCanvas.getBoundingClientRect();
  return {
    x: ((e.clientX - rect.left) / rect.width) * scribbleCanvas.width,
    y: ((e.clientY - rect.top) / rect.height) * scribbleCanvas.height
  };
}

scribbleCanvas.addEventListener('pointerdown', (e) => {
  isDrawing = true;
  const { x, y } = getCoords(e);
  sCtx.beginPath();
  sCtx.moveTo(x, y);
});

scribbleCanvas.addEventListener('pointermove', (e) => {
  if (!isDrawing) return;
  const { x, y } = getCoords(e);
  sCtx.lineWidth = 4;
  sCtx.lineCap = 'round';
  sCtx.strokeStyle = '#000000';
  sCtx.lineTo(x, y);
  sCtx.stroke();
});

window.addEventListener('pointerup', () => {
  isDrawing = false;
});

// Core (2,2) Visual Cryptography Encryption
function encryptCanvas() {
  const w = scribbleCanvas.width;
  const h = scribbleCanvas.height;
  const imgData = sCtx.getImageData(0, 0, w, h).data;

  const ctx1 = share1Canvas.getContext('2d');
  const ctx2 = share2Canvas.getContext('2d');
  const out1 = ctx1.createImageData(w * 2, h * 2);
  const out2 = ctx2.createImageData(w * 2, h * 2);

  const patterns = [
    [[0, 1], [1, 0]],
    [[1, 0], [0, 1]],
    [[0, 0], [1, 1]],
    [[1, 1], [0, 0]],
    [[0, 1], [0, 1]],
    [[1, 0], [1, 0]]
  ];

  function setSubpixel(imageData, x, y, isBlack) {
    const idx = (y * (w * 2) + x) * 4;
    const val = isBlack ? 0 : 255;
    imageData.data[idx] = val;
    imageData.data[idx + 1] = val;
    imageData.data[idx + 2] = val;
    imageData.data[idx + 3] = 255;
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4;
      const alpha = imgData[i + 3] / 255;
      const r = imgData[i] * alpha + 255 * (1 - alpha);
      const g = imgData[i + 1] * alpha + 255 * (1 - alpha);
      const b = imgData[i + 2] * alpha + 255 * (1 - alpha);

      const brightness = (r + g + b) / 3;
      const isSecretBlack = brightness < threshold;

      const basePattern = patterns[Math.floor(Math.random() * patterns.length)];

      for (let dy = 0; dy < 2; dy++) {
        for (let dx = 0; dx < 2; dx++) {
          const p1 = basePattern[dy][dx];
          const p2 = isSecretBlack ? (1 - p1) : p1;

          setSubpixel(out1, x * 2 + dx, y * 2 + dy, p1 === 1);
          setSubpixel(out2, x * 2 + dx, y * 2 + dy, p2 === 1);
        }
      }
    }
  }

  ctx1.putImageData(out1, 0, 0);
  ctx2.putImageData(out2, 0, 0);

  decodeShare1.getContext('2d').putImageData(out1, 0, 0);
  decodeShare2.getContext('2d').putImageData(out2, 0, 0);
  updateAlignment(60);
}

// Slide Share 2 horizontally over Share 1
function updateAlignment(val) {
  document.getElementById('offsetSlider').value = val;
  document.getElementById('offsetVal').textContent = `${val}px`;
  decodeShare2.style.left = `${val}px`;
}

// Export individual share as transparent PNG
function downloadSharePNG(canvasId, filename, makeWhiteTransparent = true) {
  const sourceCanvas = document.getElementById(canvasId);
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = sourceCanvas.width;
  exportCanvas.height = sourceCanvas.height;

  const eCtx = exportCanvas.getContext('2d');
  eCtx.drawImage(sourceCanvas, 0, 0);

  if (makeWhiteTransparent) {
    const imgData = eCtx.getImageData(0, 0, exportCanvas.width, exportCanvas.height);
    const data = imgData.data;
    for (let i = 0; i < data.length; i += 4) {
      if (data[i] > 200 && data[i + 1] > 200 && data[i + 2] > 200) {
        data[i + 3] = 0;
      }
    }
    eCtx.putImageData(imgData, 0, 0);
  }

  triggerDownload(exportCanvas.toDataURL('image/png'), filename);
}

// Export stacked decoded view as PNG
function downloadDecodedPNG() {
  const exportCanvas = document.createElement('canvas');
  exportCanvas.width = decodeShare1.width;
  exportCanvas.height = decodeShare1.height;

  const eCtx = exportCanvas.getContext('2d');
  eCtx.fillStyle = '#ffffff';
  eCtx.fillRect(0, 0, exportCanvas.width, exportCanvas.height);

  const offset = Number(document.getElementById('offsetSlider').value);
  eCtx.globalCompositeOperation = 'multiply';
  eCtx.drawImage(decodeShare1, 0, 0);
  eCtx.drawImage(decodeShare2, offset, 0);

  triggerDownload(exportCanvas.toDataURL('image/png'), 'decoded-secret.png');
}

function triggerDownload(dataUrl, filename) {
  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Initialize on page load
renderTextToCanvas();
encryptCanvas();
