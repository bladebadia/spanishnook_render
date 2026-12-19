/**
 * Partidas del juego de Paulabras: qué ha contestado la persona en cada entrada.
 * Solo en memoria: vale al pasar de una página a otra y se olvida al recargar. No se guarda
 * nada en el navegador, así que no afecta a la política de cookies.
 * Solo se escribe al pulsar, nunca en el servidor (allí se compartiría entre visitantes).
 */
import { reactive } from 'vue';
import type { JuegoPaulabra } from 'src/utils/paulabras';

/** elegida = null: ha pedido ver la respuesta sin jugar. */
export const partidas = reactive(new Map<number, { elegida: string | null }>());

export function resolver(id: number, elegida: string | null): void {
  partidas.set(id, { elegida });
}

/** Coloca la correcta según el id: cambia de una entrada a otra y sale igual en servidor y web. */
export function opcionesJuego(id: number, juego: JuegoPaulabra): string[] {
  const lista = [...juego.falsas];
  lista.splice((Math.imul(id, 2654435761) >>> 16) % 3, 0, juego.correcta);
  return lista;
}
