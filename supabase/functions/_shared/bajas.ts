/**
 * Baja de un alumno en un curso: se le quita del evento de Google y de cursos_grupales.usuarios.
 * Nunca lanza: si algo falla devuelve false, para poder avisar a Paula.
 *
 * No hace nada si el alumno sigue teniendo plaza por otro pago (por ejemplo, pagó dos veces
 * y solo se le devuelve el repetido) o por una suscripción activa.
 */
import { clienteAdmin } from "./auth.ts";
import { quitarAsistentes, tokenGoogle } from "./google.ts";

export async function sacarDelCurso(cursoId: number, userId: string | null, emails: Array<string | null | undefined>): Promise<boolean> {
  try {
    const supabase = clienteAdmin();
    if (userId) {
      const [inscripcion, suscripcion] = await Promise.all([
        supabase.from("inscripciones_curso").select("curso_id").eq("curso_id", cursoId).eq("user_id", userId).eq("estado", "pagada").limit(1),
        supabase.from("user_subscriptions").select("id").eq("course_id", cursoId).eq("user_id", userId).in("estado", ["active", "trialing", "past_due"]).limit(1),
      ]);
      if (inscripcion.error) throw inscripcion.error;
      if (suscripcion.error) throw suscripcion.error;
      if (inscripcion.data.length > 0 || suscripcion.data.length > 0) return true;
    }

    const { data: curso, error } = await supabase
      .from("cursos_grupales")
      .select("google_event_id, usuarios")
      .eq("id", cursoId)
      .maybeSingle();
    if (error) throw error;
    if (!curso) return true;

    const usuarios = (curso.usuarios ?? []).map(String);
    if (userId && usuarios.includes(userId)) {
      const { error: errUpd } = await supabase
        .from("cursos_grupales")
        .update({ usuarios: usuarios.filter((u: string) => u !== userId) })
        .eq("id", cursoId);
      if (errUpd) throw errUpd;
    }

    if (curso.google_event_id) {
      const token = await tokenGoogle();
      if (!token) return false;
      await quitarAsistentes(token, curso.google_event_id, emails);
    }
    return true;
  } catch (e) {
    console.error(`[bajas] No se pudo sacar al alumno del curso ${cursoId}:`, e instanceof Error ? e.message : String(e));
    return false;
  }
}
