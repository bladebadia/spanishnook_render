const LADO_MAXIMO = 1200;

/** Reduce la imagen a LADO_MAXIMO y la pasa a WebP. Si algo falla, devuelve la original. */
export async function optimizarImagen(archivo: File): Promise<{ blob: Blob; extension: string }> {
  const original = {
    blob: archivo as Blob,
    extension: archivo.name.split('.').pop()?.toLowerCase() || 'jpg',
  };
  if (archivo.type === 'image/gif') return original; // conservar animación
  try {
    const bitmap = await createImageBitmap(archivo);
    const escala = Math.min(1, LADO_MAXIMO / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(bitmap.width * escala);
    canvas.height = Math.round(bitmap.height * escala);
    canvas.getContext('2d')?.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((ok) => canvas.toBlob(ok, 'image/webp', 0.85));
    if (!blob || blob.type !== 'image/webp' || blob.size >= archivo.size) return original;
    return { blob, extension: 'webp' };
  } catch {
    return original;
  }
}
