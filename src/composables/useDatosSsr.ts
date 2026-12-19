/**
 * Datos que el servidor carga y pinta en el HTML (lo que leen Google y las vistas previas de
 * las redes) y que el navegador reutiliza sin volver a pedirlos, para que al hidratar salga
 * exactamente lo mismo.
 *
 * Viajan en un <script type="application/json"> de la cabecera, puesto con useMeta. Si el
 * servidor tarda más de 3 s o falla, la página sale en «cargando» y los pide el navegador.
 */
import { onMounted, onServerPrefetch, ref, useSSRContext, type Ref } from 'vue';
import { useMeta, type MetaOptions } from 'quasar';

const ESPERA_SERVIDOR_MS = 3000;

export function useDatosSsr<T>(opciones: {
  /** Identifica los datos (incluye el slug: cada entrada tiene los suyos). */
  clave: () => string;
  cargar: () => Promise<T>;
  /** Cabecera de la página. Recibe null mientras no hay datos. */
  meta: (datos: T | null) => MetaOptions;
  /** Código HTTP de la respuesta (404 si no existe). */
  estado?: (datos: T) => number;
}): { datos: Ref<T | null>; error: Ref<boolean>; recargar: () => Promise<void> } {
  const datos = ref(null) as Ref<T | null>;
  const error = ref(false);

  if (process.env.SERVER) {
    // En el servidor useMeta guarda el objeto tal cual: se completa cuando llegan los datos
    const cabecera: MetaOptions = {};
    useMeta(cabecera);
    const ctx = useSSRContext<{ res?: { statusCode: number } }>();
    onServerPrefetch(async () => {
      let reloj: ReturnType<typeof setTimeout> | undefined;
      let leidos: T | null = null;
      try {
        leidos = await Promise.race([
          opciones.cargar(),
          new Promise<never>((_, no) => {
            reloj = setTimeout(() => no(new Error('tiempo agotado')), ESPERA_SERVIDOR_MS);
          }),
        ]);
        datos.value = leidos;
        if (ctx?.res && opciones.estado) ctx.res.statusCode = opciones.estado(leidos);
      } catch (e) {
        console.error(`Datos de ${opciones.clave()}:`, e);
      } finally {
        clearTimeout(reloj);
      }
      Object.assign(cabecera, opciones.meta(leidos));
      if (leidos !== null) {
        const json = JSON.stringify({ clave: opciones.clave(), datos: leidos });
        cabecera.script = {
          datosSsr: { type: 'application/json', innerHTML: json.replace(/</g, '\\u003c') },
        };
      }
    });
    return { datos, error, recargar: () => Promise.resolve() };
  }

  const previo = document.querySelector('script[data-qmeta="datosSsr"]')?.textContent;
  if (previo) {
    try {
      const leido = JSON.parse(previo) as { clave: string; datos: T };
      if (leido.clave === opciones.clave()) datos.value = leido.datos;
    } catch {
      // JSON roto: se piden de nuevo
    }
  }

  useMeta(() => opciones.meta(datos.value));

  let turno = 0;
  async function recargar() {
    const mio = ++turno;
    error.value = false;
    datos.value = null;
    try {
      const nuevos = await opciones.cargar();
      if (mio === turno) datos.value = nuevos;
    } catch (e) {
      console.error(`Datos de ${opciones.clave()}:`, e);
      if (mio === turno) error.value = true;
    }
  }
  onMounted(() => {
    if (datos.value === null) void recargar();
  });

  return { datos, error, recargar };
}
