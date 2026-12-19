/**
 * lista-espera — Apunta a un visitante SIN sesión a la lista de espera de un curso.
 * (Con sesión, la web usa el RPC add_to_waitlist, que siempre apunta al propio usuario.)
 *
 * Responde lo mismo si el email ya estaba: así nadie puede averiguar quién está apuntado.
 * Límites: 5 altas por IP cada hora y 100 al día en total.
 *
 * Petición: POST { cursoId: number, email: string, web? }
 * Respuesta: { ok: true }
 */
import { clienteAdmin, enteroPositivo, errores, json, leerJson, preflight } from "../_shared/auth.ts";
import { cabeUnoMas, huella, ipDe } from "../_shared/limites.ts";

const HORA = 3600;

Deno.serve(async (req) => {
  const pre = preflight(req);
  if (pre) return pre;
  if (req.method !== "POST") return errores.metodo();

  try {
    const body = await leerJson(req);
    if (!body) return errores.entrada();
    // Campo trampa para bots
    if (typeof body.web === "string" && body.web.trim() !== "") return json({ ok: true });

    const cursoId = enteroPositivo(body.cursoId);
    const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
    if (!cursoId || email.length > 254 || !/^[^\s@<>]+@[^\s@<>]+\.[^\s@<>]+$/.test(email)) {
      return errores.entrada("Revisa el email.");
    }

    const ip = await huella(ipDe(req));
    if (!(await cabeUnoMas(`espera:ip:${ip}`, 5, HORA)) || !(await cabeUnoMas("espera:total", 100, 24 * HORA))) {
      return json({ error: "Demasiadas solicitudes seguidas. Inténtalo más tarde." }, 429);
    }

    const { data, error } = await clienteAdmin().rpc("apuntar_lista_espera", { p_course_id: cursoId, p_valor: email });
    if (error) throw error;
    if (data !== true) return errores.conflicto("Este curso no admite lista de espera ahora mismo.");
    return json({ ok: true });
  } catch (e) {
    console.error("[lista-espera] Error:", e instanceof Error ? e.message : String(e));
    return errores.interno();
  }
});
