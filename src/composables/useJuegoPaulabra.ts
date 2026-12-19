/**
 * Partidas del juego de Paulabras: qué ha contestado la persona en cada entrada.
 * Solo en memoria: vale al pasar de una página a otra y se olvida al recargar. No se guarda
 * nada en el navegador, así que no afecta a la política de cookies.
 * Solo se escribe al pulsar, nunca en el servidor (allí se compartiría entre visitantes).
 */
import { reactive } from 'vue';
import type { JuegoPaulabra, OpcionesQuiz } from 'src/utils/paulabras';

/** elegida: posición de la opción. null: ha pedido ver la respuesta sin jugar. */
export const partidas = reactive(new Map<number, { elegida: number | null }>());

export function resolver(id: number, elegida: number | null): void {
  partidas.set(id, { elegida });
}

/**
 * Coloca la correcta según el id: cambia de una entrada a otra, pero es la misma posición
 * en el servidor, en la web y en los dos idiomas.
 */
export function opcionesJuego(id: number, quiz: OpcionesQuiz) {
  const lista = quiz.falsas.map((texto) => ({ texto, buena: false }));
  lista.splice((Math.imul(id, 2654435761) >>> 16) % 3, 0, { texto: quiz.correcta, buena: true });
  return lista;
}

/** En la web en inglés, las opciones en inglés si están escritas. */
export function quizEnIdioma(juego: JuegoPaulabra, locale: string) {
  return locale.startsWith('en') && juego.en
    ? { lang: 'en', quiz: juego.en }
    : { lang: 'es', quiz: juego as OpcionesQuiz };
}
