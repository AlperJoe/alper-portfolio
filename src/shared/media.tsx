import { useEffect, useState } from "react";

const CREAM = [242, 238, 230] as const;

function fileName(src: string) {
  return src.split("/").pop() ?? src;
}

/** An image that shows its file name in a gray box when the file is missing. */
export function Asset({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const [missing, setMissing] = useState(false);
  if (missing) {
    return (
      <div className={`placeholder ${className ?? ""}`} role="img" aria-label={fileName(src)}>
        {fileName(src)}
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      className={className}
      draggable={false}
      onError={() => setMissing(true)}
    />
  );
}

/** School marks as one light color. Light parts of the artwork drop out, so the drawing stays. */
export function PlainLogo({ src }: { src: string }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    let cancel = false;
    const image = new Image();
    image.onload = () => {
      if (cancel) return;
      const scale = Math.min(1, 720 / Math.max(1, image.naturalWidth));
      const canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
      canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
      const context = canvas.getContext("2d", { willReadFrequently: true });
      if (!context) return;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      const pixels = context.getImageData(0, 0, canvas.width, canvas.height);
      const data = pixels.data;
      for (let index = 0; index < data.length; index += 4) {
        const alpha = data[index + 3];
        if (alpha < 12) {
          data[index + 3] = 0;
          continue;
        }
        const lum = data[index] * 0.2126 + data[index + 1] * 0.7152 + data[index + 2] * 0.0722;
        data[index] = CREAM[0];
        data[index + 1] = CREAM[1];
        data[index + 2] = CREAM[2];
        if (lum > 188) data[index + 3] = 0;
        else if (lum > 150) data[index + 3] = Math.round(alpha * ((188 - lum) / 38));
      }
      context.putImageData(pixels, 0, 0);
      setUrl(canvas.toDataURL("image/png"));
    };
    image.src = src;
    return () => {
      cancel = true;
    };
  }, [src]);
  return <img src={url ?? src} alt="" className={url ? "is-plain" : undefined} draggable={false} />;
}
