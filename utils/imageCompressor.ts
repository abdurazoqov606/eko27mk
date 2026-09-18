/**
 * Rasmlarni avtomatik siqish (compress) va Firestore 1MB limitiga moslashtirish utilitysi
 */

export async function compressImage(
  fileOrDataUrl: File | Blob | string,
  maxWidth = 1080,
  maxHeight = 1080,
  quality = 0.72,
  maxBytes = 550 * 1024 // 550KB maksimum (Firestore 1MB limitidan ancha xavfsiz)
): Promise<string> {
  return new Promise((resolve, reject) => {
    let sourceUrl = '';
    let shouldRevoke = false;

    if (typeof fileOrDataUrl === 'string') {
      sourceUrl = fileOrDataUrl;
    } else {
      sourceUrl = URL.createObjectURL(fileOrDataUrl);
      shouldRevoke = true;
    }

    const img = new Image();
    img.crossOrigin = 'anonymous';

    img.onload = () => {
      if (shouldRevoke) {
        URL.revokeObjectURL(sourceUrl);
      }

      let width = img.naturalWidth || img.width || 800;
      let height = img.naturalHeight || img.height || 600;

      // Proporsiyani saqlagan holda o'lchamlarni qisqartirish
      if (width > maxWidth || height > maxHeight) {
        if (width / height > maxWidth / maxHeight) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        } else {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement('canvas');
      canvas.width = Math.max(width, 1);
      canvas.height = Math.max(height, 1);

      const ctx = canvas.getContext('2d');
      if (!ctx) {
        // Canvas mavjud bo'lmasa xavfsiz qaytarish
        return resolve(typeof fileOrDataUrl === 'string' ? fileOrDataUrl : '');
      }

      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, width, height);

      let currentQuality = quality;
      let result = canvas.toDataURL('image/jpeg', currentQuality);

      // Agar olingan base64 hali ham maxBytes dan katta bo'lsa, bosqichma-bosqich sifat va o'lchamni tushiramiz
      let iterations = 0;
      while (result.length > maxBytes && iterations < 5) {
        iterations++;
        currentQuality = Math.max(0.2, currentQuality - 0.15);

        // Agar sifat tushirilgandan keyin ham katta bo'lsa, o'lchamni 25% qisqartiramiz
        const scale = 0.75;
        const newW = Math.max(1, Math.round(canvas.width * scale));
        const newH = Math.max(1, Math.round(canvas.height * scale));

        const tempCanvas = document.createElement('canvas');
        tempCanvas.width = newW;
        tempCanvas.height = newH;
        const tempCtx = tempCanvas.getContext('2d');
        if (tempCtx) {
          tempCtx.imageSmoothingEnabled = true;
          tempCtx.imageSmoothingQuality = 'high';
          tempCtx.drawImage(canvas, 0, 0, newW, newH);
          result = tempCanvas.toDataURL('image/jpeg', currentQuality);
          // Keyingi qadam uchun canvas o'lchamini yangilaymiz
          canvas.width = newW;
          canvas.height = newH;
          ctx.drawImage(tempCanvas, 0, 0, newW, newH);
        } else {
          result = canvas.toDataURL('image/jpeg', currentQuality);
        }
      }

      resolve(result);
    };

    img.onerror = (err) => {
      if (shouldRevoke) {
        URL.revokeObjectURL(sourceUrl);
      }
      reject(new Error("Rasmni o'qib bo'lmadi yoki format noto'g'ri"));
    };

    img.src = sourceUrl;
  });
}
