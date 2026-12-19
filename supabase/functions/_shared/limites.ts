/**
 * Límites de uso (tabla limites_uso, función consumir_limite). Solo en el servidor.
 *
 * Si la comprobación falla por un error técnico se deja pasar: es preferible un mensaje
 * de más a que un alumno no pueda escribir.
 */
import { claveServicio, clienteAdmin } from "./auth.ts";

/** Apunta un uso. true si aún cabe en el máximo de la ventana. */
export async function cabeUnoMas(clave: string, max: number, segundos: number): Promise<boolean> {
  const { data, error } = await clienteAdmin().rpc("consumir_limite", {
    p_clave: clave,
    p_max: max,
    p_segundos: segundos,
  });
  if (error) {
    console.error("[limites] No se pudo comprobar el límite:", error.message);
    return true;
  }
  return data !== false;
}

/** Huella con clave (HMAC-SHA-256) para no guardar IP ni emails en claro. */
export async function huella(valor: string): Promise<string> {
  const enc = new TextEncoder();
  const clave = await crypto.subtle.importKey("raw", enc.encode(claveServicio()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const firma = new Uint8Array(await crypto.subtle.sign("HMAC", clave, enc.encode(valor)));
  return [...firma.slice(0, 16)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/** IP del visitante según la pasarela. Es orientativa: por eso hay además un tope global. */
export function ipDe(req: Request): string {
  return req.headers.get("cf-connecting-ip")?.trim() ||
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    "desconocida";
}
