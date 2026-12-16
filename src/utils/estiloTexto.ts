/**
 * Formato permitido en los textos con estilo del panel (descripción de cursos, notas,
 * temario). El editor solo ofrece estas opciones y htmlSeguro() solo deja pasar estas:
 * cualquier otro color, tamaño o tipografía (p. ej. al pegar de otra web) se quita.
 */

/** Colores de la marca (src/css/app.scss). Su nombre está en i18n: adminCursos.editor.colores. */
export const COLORES_TEXTO: ReadonlyArray<{ hex: string; clave: string }> = [
  { hex: '#851319', clave: 'burdeos' },
  { hex: '#5c0e13', clave: 'burdeosOscuro' },
  { hex: '#2b1d1f', clave: 'tinta' },
  { hex: '#67585a', clave: 'gris' },
  { hex: '#2f6e9f', clave: 'azul' },
  { hex: '#7b4f96', clave: 'morado' },
  { hex: '#557a16', clave: 'verde' },
  { hex: '#b26b00', clave: 'ambar' },
];

/** Tamaños: valor de execCommand('fontSize') → tamaño CSS (el 3 es el normal). */
export const TAMANOS_TEXTO: ReadonlyArray<{ valor: string; css: string | null }> = [
  { valor: '2', css: '0.875em' },
  { valor: '3', css: null },
  { valor: '5', css: '1.25em' },
  { valor: '6', css: '1.5em' },
];

/** Tipografías: las dos que ya carga la web. */
export const FUENTES_TEXTO: ReadonlyArray<{ clave: string; css: string; familia: string }> = [
  { clave: 'montserrat', css: 'Montserrat, sans-serif', familia: 'Montserrat' },
  { clave: 'nunito', css: "'Nunito Sans', sans-serif", familia: 'Nunito Sans' },
];

export const ALINEACIONES = new Set(['left', 'center', 'right', 'justify']);

/** '#ABC', '#aabbcc' o 'rgb(170, 187, 204)' → '#aabbcc', o null si no es un color. */
export function normalizarColor(valor: string | null | undefined): string | null {
  if (!valor) return null;
  const v = valor.trim().toLowerCase();
  const corto = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(v);
  if (corto) return `#${corto[1]}${corto[1]}${corto[2]}${corto[2]}${corto[3]}${corto[3]}`;
  if (/^#[0-9a-f]{6}$/.test(v)) return v;
  const rgb = /^rgba?\(\s*(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\s*(?:,\s*[\d.]+\s*)?\)$/.exec(
    v,
  );
  if (rgb) {
    const hex = rgb
      .slice(1, 4)
      .map((n) => Math.min(255, Number(n)).toString(16).padStart(2, '0'))
      .join('');
    return `#${hex}`;
  }
  return null;
}

const COLORES_PERMITIDOS = new Set(COLORES_TEXTO.map((c) => c.hex));

export function colorPermitido(valor: string | null | undefined): string | null {
  const c = normalizarColor(valor);
  return c && COLORES_PERMITIDOS.has(c) ? c : null;
}

/** Tamaño de <font size> o de un font-size en CSS → tamaño CSS permitido, o null. */
export function tamanoPermitido(
  valor: string | null | undefined,
  esAtributo: boolean,
): string | null {
  if (!valor) return null;
  const v = valor.trim().toLowerCase();
  const t = TAMANOS_TEXTO.find((x) => (esAtributo ? x.valor === v : x.css === v));
  return t?.css ?? null;
}

/** face="Montserrat" o font-family: "Nunito Sans", ... → familia CSS permitida, o null. */
export function fuentePermitida(valor: string | null | undefined): string | null {
  if (!valor) return null;
  const v = valor.toLowerCase();
  return FUENTES_TEXTO.find((f) => v.includes(f.clave))?.css ?? null;
}
