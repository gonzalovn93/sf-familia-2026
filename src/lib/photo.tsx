import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

/** Default couple photo shipped with the app (cropped from the family album). */
export const DEFAULT_PHOTO = `${import.meta.env.BASE_URL}assets/gonza-anita.jpg`;

interface PhotoCtx {
  /** Photo URL to show, or null → use the illustrated cartoon fallback. */
  src: string | null;
  isCustom: boolean;
  setFromFile: (file: File) => Promise<void>;
  reset: () => void;
}

const Ctx = createContext<PhotoCtx>({ src: null, isCustom: false, setFromFile: async () => {}, reset: () => {} });

export function PhotoProvider({ children }: { children: ReactNode }) {
  const [custom, setCustom] = useLocalStorage<string | null>('sfv-photo', null);
  const [defaultOk, setDefaultOk] = useState<boolean | null>(null);

  useEffect(() => {
    const img = new Image();
    img.onload = () => setDefaultOk(true);
    img.onerror = () => setDefaultOk(false);
    img.src = DEFAULT_PHOTO;
  }, []);

  const setFromFile = useCallback(
    async (file: File) => {
      const dataUrl = await squareCrop(file, 400);
      setCustom(dataUrl);
    },
    [setCustom],
  );

  const value = useMemo<PhotoCtx>(
    () => ({
      src: custom ?? (defaultOk ? DEFAULT_PHOTO : null),
      isCustom: !!custom,
      setFromFile,
      reset: () => setCustom(null),
    }),
    [custom, defaultOk, setFromFile, setCustom],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const usePhoto = () => useContext(Ctx);

/** Center-crops any image to a small square JPEG data URL (fits in localStorage). */
async function squareCrop(file: File, size: number): Promise<string> {
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const i = new Image();
      i.onload = () => resolve(i);
      i.onerror = () => reject(new Error('No pudimos leer esa foto'));
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const sx = (img.naturalWidth - side) / 2;
    // Faces are usually in the upper part of a portrait photo.
    const sy = img.naturalHeight > img.naturalWidth ? (img.naturalHeight - side) * 0.3 : (img.naturalHeight - side) / 2;
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = size;
    const ctx = canvas.getContext('2d')!;
    ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
    return canvas.toDataURL('image/jpeg', 0.85);
  } finally {
    URL.revokeObjectURL(url);
  }
}
