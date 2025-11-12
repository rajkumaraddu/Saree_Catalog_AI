
export const fileToBase64 = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = () => {
      const result = reader.result as string;
      // remove the data:image/...;base64, prefix
      resolve(result.split(',')[1]);
    };
    reader.onerror = (error) => reject(error);
  });
};

export const applyWatermark = (
  base64Image: string,
  watermarkText: string
): Promise<string> => {
  return new Promise((resolve) => {
    const img = new Image();
    img.src = `data:image/png;base64,${base64Image}`;
    img.onload = () => {
      const canvas = document.createElement('canvas');
      canvas.width = img.width;
      canvas.height = img.height;
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(`data:image/png;base64,${base64Image}`);
        return;
      }

      ctx.drawImage(img, 0, 0);
      
      const fontSize = Math.max(24, Math.floor(img.width / 50));
      ctx.font = `bold ${fontSize}px Arial`;
      ctx.fillStyle = 'rgba(255, 255, 255, 0.5)';
      ctx.textAlign = 'right';
      ctx.textBaseline = 'bottom';
      
      ctx.fillText(watermarkText, canvas.width - 20, canvas.height - 20);
      
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
       resolve(`data:image/png;base64,${base64Image}`);
    }
  });
};
