/**
 * Compresses an image File in the browser using HTML5 Canvas.
 * Max width: 800px, JPEG quality: 0.75 (reduces further if > 150KB).
 * Returns a lightweight Base64 data URL (< 150KB) for Firestore storage.
 */
export async function compressImageToBase64(file: File): Promise<string> {
  const MAX_WIDTH = 800;
  const MAX_BYTES = 150 * 1024; // 150KB

  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("Erro ao ler o ficheiro de imagem."));
    reader.readAsDataURL(file);
  });

  const img = await new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error("Erro ao carregar a imagem."));
    image.src = dataUrl;
  });

  const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
  const targetWidth = Math.round(img.width * scale);
  const targetHeight = Math.round(img.height * scale);

  const canvas = document.createElement("canvas");
  canvas.width = targetWidth;
  canvas.height = targetHeight;

  const ctx = canvas.getContext("2d");
  if (!ctx) {
    throw new Error("Não foi possível inicializar o contexto Canvas.");
  }

  ctx.fillStyle = "#FAF6F2";
  ctx.fillRect(0, 0, targetWidth, targetHeight);
  ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

  let quality = 0.75;
  let result = canvas.toDataURL("image/jpeg", quality);

  // Estimate Base64 byte size and step down quality if over 150KB
  while (getBase64ByteLength(result) > MAX_BYTES && quality > 0.35) {
    quality -= 0.1;
    result = canvas.toDataURL("image/jpeg", quality);
  }

  // If still above 150KB, scale down dimensions slightly
  if (getBase64ByteLength(result) > MAX_BYTES) {
    const smallerCanvas = document.createElement("canvas");
    smallerCanvas.width = Math.round(targetWidth * 0.75);
    smallerCanvas.height = Math.round(targetHeight * 0.75);
    const sCtx = smallerCanvas.getContext("2d");
    if (sCtx) {
      sCtx.fillStyle = "#FAF6F2";
      sCtx.fillRect(0, 0, smallerCanvas.width, smallerCanvas.height);
      sCtx.drawImage(img, 0, 0, smallerCanvas.width, smallerCanvas.height);
      result = smallerCanvas.toDataURL("image/jpeg", 0.65);
    }
  }

  return result;
}

export function getBase64ByteLength(dataUrl: string): number {
  const base64 = dataUrl.split(",")[1] || dataUrl;
  return Math.ceil((base64.length * 3) / 4);
}

export function dataUrlToBlob(dataUrl: string): Blob {
  const [header, base64] = dataUrl.split(",");
  const mimeMatch = header.match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : "image/jpeg";
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new Blob([bytes], { type: mime });
}
