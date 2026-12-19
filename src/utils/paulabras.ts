/**
 * Paulabras: palabras y expresiones del español (tabla public.paulabras).
 * Tipos, consultas públicas y utilidades compartidas por la web y el panel.
 */
import { supabase } from 'src/supabaseClient';
import { hoyMadridISO } from 'src/utils/zonaHoraria';

export const BUCKET_PAULABRAS = 'paulabras';
/** Lo que enseñan WhatsApp y las redes si la entrada no tiene imagen: el gatito. */
export const IMAGEN_COMPARTIR = 'https://www.spanishnook.com/img/web/paulabras-compartir.jpg';

export type TipoPaulabra = 'palabra' | 'expresion';
export const NIVELES = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;
export type Nivel = (typeof NIVELES)[number];
export type TipoAdjunto = 'imagen' | 'audio' | 'video' | 'documento' | 'youtube';

export interface EjemploPaulabra {
  es: string;
  en: string;
}

export interface AdjuntoPaulabra {
  tipo: TipoAdjunto;
  url: string;
  /** Fichero dentro del bucket; vacío en los enlaces de YouTube. */
  ruta: string;
  /** Pie de foto, título del audio o nombre del documento. */
  nombre: string;
}

/** Audio de Paula diciendo la palabra. */
export interface Pronunciacion {
  url: string;
  /** Fichero dentro del bucket. */
  ruta: string;
}

export interface OpcionesQuiz {
  correcta: string;
  falsas: string[];
}

/** Quiz: adivinar el significado entre tres. En inglés es opcional y sale en la web en inglés. */
export interface JuegoPaulabra extends OpcionesQuiz {
  en?: OpcionesQuiz;
}

export interface ResumenPaulabra {
  id: number;
  slug: string;
  titulo: string;
  tipo: TipoPaulabra;
  traduccion: string;
  fecha_publicacion: string;
  /** null = sin nivel. */
  nivel?: Nivel | null;
}

export interface Paulabra extends ResumenPaulabra {
  explicacion_html: string;
  explicacion_texto: string;
  /** Cómo se construye: «acabar de + infinitivo». Vacía si no hace falta. */
  estructura: string;
  ejemplos: EjemploPaulabra[];
  adjuntos: AdjuntoPaulabra[];
  /** Transcripción que se lee junto al título. Vacía = no sale. */
  fonetica?: string;
  /** null = sin botón de escuchar. */
  pronunciacion?: Pronunciacion | null;
  /** null = sin juego. No llega si falta la migración 20261219120000. */
  juego?: JuegoPaulabra | null;
  publicada: boolean;
}

const COLUMNAS_RESUMEN = 'id,slug,titulo,tipo,traduccion,fecha_publicacion,nivel';
// Todas: así la web y el panel funcionan también mientras falte alguna columna nueva
export const COLUMNAS_PAULABRA = '*';

// La base de datos ya oculta borradores y programadas a los visitantes. El filtro se repite
// aquí porque la administradora sí puede leerlas y en la web tiene que ver lo mismo que todos.
export async function cargarIndice(): Promise<ResumenPaulabra[]> {
  const { data, error } = await supabase
    .from('paulabras')
    .select(COLUMNAS_RESUMEN)
    .eq('publicada', true)
    .lte('fecha_publicacion', hoyMadridISO())
    .order('fecha_publicacion', { ascending: false })
    .order('id', { ascending: false });
  if (error) throw error;
  return (data ?? []) as ResumenPaulabra[];
}

/** Una entrada publicada por su dirección; sin dirección, la más reciente. */
export async function cargarPaulabra(slug?: string): Promise<Paulabra | null> {
  let consulta = supabase
    .from('paulabras')
    .select(COLUMNAS_PAULABRA)
    .eq('publicada', true)
    .lte('fecha_publicacion', hoyMadridISO());
  if (slug) consulta = consulta.eq('slug', slug);
  const { data, error } = await consulta
    .order('fecha_publicacion', { ascending: false })
    .order('id', { ascending: false })
    .limit(1);
  if (error) throw error;
  return ((data ?? [])[0] as Paulabra | undefined) ?? null;
}

const quizCompleto = (j?: OpcionesQuiz | null): boolean =>
  !!j?.correcta && j.falsas?.length === 2 && j.falsas.every(Boolean);

/** El quiz de la entrada, solo si está completo. */
export function juegoDe(entrada: Pick<Paulabra, 'juego'>): JuegoPaulabra | null {
  const j = entrada.juego;
  return j && quizCompleto(j) ? j : null;
}

const quitarTildes = (texto: string) => texto.normalize('NFD').replace(/[\u0300-\u036f]/g, '');

/** 'Estar en las nubes' → 'estar-en-las-nubes' */
export function aSlug(texto: string): string {
  return quitarTildes(texto)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .slice(0, 80)
    .replace(/^-+|-+$/g, '');
}

/** Letra del índice: la primera del título, sin tildes ni signos ('¡Ánimo!' → 'A'). */
export function letraInicial(titulo: string): string {
  const letra = titulo
    .replace(/^[^\p{L}\p{N}]+/u, '')
    .charAt(0)
    .toUpperCase();
  if (letra === 'Ñ') return letra;
  const base = quitarTildes(letra);
  return /[A-Z]/.test(base) ? base : '#';
}

/** Para buscar sin que importen tildes ni mayúsculas. */
export const paraBuscar = (texto: string): string => quitarTildes(texto).toLowerCase().trim();

/** Id del vídeo (youtu.be, watch?v=, shorts, embed) o null si el enlace no es de YouTube. */
export function idYoutube(enlace: string): string | null {
  try {
    const url = new URL(enlace.trim());
    const host = url.hostname.replace(/^(www|m)\./, '');
    let id: string | null = null;
    if (host === 'youtu.be') id = url.pathname.slice(1);
    else if (host === 'youtube.com') {
      id =
        url.searchParams.get('v') ?? /^\/(?:shorts|embed)\/([^/]+)/.exec(url.pathname)?.[1] ?? null;
    }
    return id && /^[\w-]{11}$/.test(id) ? id : null;
  } catch {
    return null;
  }
}

/** '2027-01-12' → '12 ene 2027' en el idioma de la web. */
export function fechaCorta(iso: string, idioma: string): string {
  const [a, m, d] = iso.split('-').map(Number);
  if (!a || !m || !d) return '';
  return new Intl.DateTimeFormat(idioma, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(new Date(Date.UTC(a, m - 1, d)));
}
