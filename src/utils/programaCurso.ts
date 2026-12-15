/**
 * Programa de curso: la ficha común de varios grupos (horarios) del mismo curso.
 * Tabla programas_curso; los grupos son cursos de cursos_grupales con su programa_id.
 *
 * Se escribe en español; la traducción opcional va en textos_en. En inglés se usa la
 * traducción de cada campo si tiene texto; si no, el español.
 */
import { htmlConTexto } from 'src/utils/htmlSeguro';

export interface SemanaPrograma {
  titulo: string;
  html: string;
}

export interface TextosEnPrograma {
  titulo?: string;
  intro_html?: string;
  notas_html?: string;
  semanas?: SemanaPrograma[];
}

export interface ProgramaCurso {
  id: number;
  titulo: string;
  intro_html: string;
  semanas: SemanaPrograma[];
  notas_html: string;
  minimo_alumnos: number | null;
  pdf_url: string | null;
  textos_en: TextosEnPrograma;
}

export const COLUMNAS_PROGRAMA =
  'id, titulo, intro_html, semanas, notas_html, minimo_alumnos, pdf_url, textos_en';

function lista(valor: unknown): SemanaPrograma[] {
  if (!Array.isArray(valor)) return [];
  return valor.map((s: { titulo?: unknown; html?: unknown } | null) => ({
    titulo: typeof s?.titulo === 'string' ? s.titulo : '',
    html: typeof s?.html === 'string' ? s.html : '',
  }));
}

const texto = (v: unknown): string => (typeof v === 'string' ? v : '');

/** Normaliza una fila de la BD (jsonb puede venir vacío o mal formado). */
export function programaDesdeFila(fila: Record<string, unknown>): ProgramaCurso {
  const en = (fila.textos_en && typeof fila.textos_en === 'object' ? fila.textos_en : {}) as Record<
    string,
    unknown
  >;
  return {
    id: Number(fila.id),
    titulo: texto(fila.titulo),
    intro_html: texto(fila.intro_html),
    semanas: lista(fila.semanas),
    notas_html: texto(fila.notas_html),
    minimo_alumnos: fila.minimo_alumnos == null ? null : Number(fila.minimo_alumnos),
    pdf_url: typeof fila.pdf_url === 'string' && fila.pdf_url ? fila.pdf_url : null,
    textos_en: {
      titulo: texto(en.titulo),
      intro_html: texto(en.intro_html),
      notas_html: texto(en.notas_html),
      semanas: lista(en.semanas),
    },
  };
}

const enIngles = (locale: string) => locale.startsWith('en');

export function tituloPrograma(p: ProgramaCurso, locale: string): string {
  return (enIngles(locale) && p.textos_en.titulo?.trim()) || p.titulo;
}

export function introPrograma(p: ProgramaCurso, locale: string): string {
  return enIngles(locale) && htmlConTexto(p.textos_en.intro_html)
    ? p.textos_en.intro_html!
    : p.intro_html;
}

export function notasPrograma(p: ProgramaCurso, locale: string): string {
  return enIngles(locale) && htmlConTexto(p.textos_en.notas_html)
    ? p.textos_en.notas_html!
    : p.notas_html;
}

/** Temario en el idioma de la web, semana a semana (cada campo cae al español si falta). */
export function semanasPrograma(p: ProgramaCurso, locale: string): SemanaPrograma[] {
  return p.semanas
    .map((s, i) => {
      const en = enIngles(locale) ? p.textos_en.semanas?.[i] : undefined;
      return {
        titulo: en?.titulo?.trim() || s.titulo,
        html: en && htmlConTexto(en.html) ? en.html : s.html,
      };
    })
    .filter((s) => s.titulo.trim() || htmlConTexto(s.html));
}
