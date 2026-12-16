/**
 * Limpia el HTML del editor del panel. Se usa al guardar (lo que llega a la base de datos
 * ya está limpio) y otra vez antes de mostrarlo con v-html.
 *
 * Solo deja una lista corta de etiquetas de texto (títulos, negritas, cursivas, listas,
 * enlaces) sin atributos ni eventos. Lo demás se desenvuelve (queda su texto) o, si es
 * peligroso (script, iframe...), se quita entero. Los enlaces solo pueden ir a
 * http(s) o mailto y se abren en otra pestaña.
 *
 * Formato permitido (src/utils/estiloTexto.ts), siempre como style de un <span> o de un
 * bloque: color de la paleta de la marca, 4 tamaños, las 2 tipografías de la web y la
 * alineación de los párrafos. Las etiquetas <font> del editor se convierten en <span>.
 * Cualquier otro estilo se descarta.
 *
 * Usa el DOM del navegador: en el servidor (SSR) devuelve una cadena vacía. La página
 * pinta entonces el texto plano del curso y el formato aparece al cargar en el cliente.
 */
import { ALINEACIONES, colorPermitido, fuentePermitida, tamanoPermitido } from './estiloTexto';

const PERMITIDAS = new Set([
  'P',
  'BR',
  'DIV',
  'SPAN',
  'B',
  'STRONG',
  'I',
  'EM',
  'U',
  'S',
  'H2',
  'H3',
  'H4',
  'UL',
  'OL',
  'LI',
  'A',
  'BLOCKQUOTE',
  'HR',
]);
const ELIMINAR = new Set([
  'SCRIPT',
  'STYLE',
  'IFRAME',
  'OBJECT',
  'EMBED',
  'FORM',
  'INPUT',
  'BUTTON',
  'TEXTAREA',
  'SELECT',
  'TEMPLATE',
  'NOSCRIPT',
  'SVG',
  'MATH',
  'LINK',
  'META',
]);
// El editor puede generar h1: en la página ya hay un h1, así que baja a h2.
// <font> (color, tamaño y tipografía del editor) pasa a <span> con style.
const RENOMBRAR: Record<string, string> = {
  H1: 'H2',
  H5: 'H4',
  H6: 'H4',
  STRIKE: 'S',
  FONT: 'SPAN',
};
const ALINEABLES = new Set(['P', 'DIV', 'H2', 'H3', 'H4', 'LI', 'BLOCKQUOTE']);

function enlaceSeguro(href: string | null): string | null {
  if (!href) return null;
  try {
    const url = new URL(href, 'https://www.spanishnook.com');
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
}

/** style permitido para el elemento (cadena vacía si no queda nada). */
function estiloPermitido(el: Element, etiqueta: string): string {
  const css = (el as HTMLElement).style;
  const esFont = el.tagName === 'FONT';
  const partes: string[] = [];

  if (etiqueta === 'SPAN') {
    const color =
      colorPermitido(esFont ? el.getAttribute('color') : null) ?? colorPermitido(css?.color);
    if (color) partes.push(`color: ${color}`);
    const tamano =
      (esFont ? tamanoPermitido(el.getAttribute('size'), true) : null) ??
      tamanoPermitido(css?.fontSize, false);
    if (tamano) partes.push(`font-size: ${tamano}`);
    const fuente =
      (esFont ? fuentePermitida(el.getAttribute('face')) : null) ??
      fuentePermitida(css?.fontFamily);
    if (fuente) partes.push(`font-family: ${fuente}`);
  }
  if (ALINEABLES.has(etiqueta)) {
    const alineacion = (css?.textAlign || el.getAttribute('align') || '').toLowerCase();
    if (ALINEACIONES.has(alineacion) && alineacion !== 'left') {
      partes.push(`text-align: ${alineacion}`);
    }
  }
  return partes.join('; ');
}

function limpiarNodo(origen: Node, destino: Node, doc: Document): void {
  for (const hijo of Array.from(origen.childNodes)) {
    if (hijo.nodeType === Node.TEXT_NODE) {
      destino.appendChild(doc.createTextNode(hijo.textContent ?? ''));
      continue;
    }
    if (hijo.nodeType !== Node.ELEMENT_NODE) continue;

    const el = hijo as Element;
    const etiqueta = RENOMBRAR[el.tagName] ?? el.tagName;
    if (ELIMINAR.has(etiqueta)) continue;

    if (!PERMITIDAS.has(etiqueta)) {
      // Etiqueta desconocida: se queda su contenido
      limpiarNodo(el, destino, doc);
      continue;
    }

    const estilo = estiloPermitido(el, etiqueta);
    // Un <span> sin formato permitido no aporta nada: se queda solo su contenido
    if (etiqueta === 'SPAN' && !estilo) {
      limpiarNodo(el, destino, doc);
      continue;
    }

    const nuevo = doc.createElement(etiqueta.toLowerCase());
    if (estilo) nuevo.setAttribute('style', estilo);
    if (etiqueta === 'A') {
      const href = enlaceSeguro(el.getAttribute('href'));
      if (href) {
        nuevo.setAttribute('href', href);
        nuevo.setAttribute('target', '_blank');
        nuevo.setAttribute('rel', 'noopener noreferrer');
      }
    }
    limpiarNodo(el, nuevo, doc);
    destino.appendChild(nuevo);
  }
}

export function htmlSeguro(html: string | null | undefined): string {
  if (!html || typeof window === 'undefined' || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const salida = document.implementation.createHTMLDocument('');
  const raiz = salida.createElement('div');
  limpiarNodo(doc.body, raiz, salida);
  return raiz.innerHTML;
}

/** true si el HTML del editor tiene texto de verdad (no solo etiquetas vacías). */
export function htmlConTexto(html: string | null | undefined): boolean {
  return (
    !!html &&
    html
      .replace(/<[^>]*>/g, '')
      .replace(/&nbsp;/g, ' ')
      .trim().length > 0
  );
}

/**
 * Texto plano del HTML (párrafos separados por una línea en blanco). Se guarda como
 * descripción simple del curso: es lo que pinta el servidor antes de que cargue el formato.
 */
export function htmlATexto(html: string | null | undefined): string {
  if (!html || typeof DOMParser === 'undefined') return '';
  const doc = new DOMParser().parseFromString(
    html.replace(/<br\s*\/?>/gi, '\n').replace(/<\/(p|div|h[1-6]|li|blockquote)>/gi, '$&\n\n'),
    'text/html',
  );
  return (doc.body.textContent ?? '')
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+\n/g, '\n')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}
