/**
 * Limpia el HTML del editor del panel antes de mostrarlo con v-html.
 *
 * Solo deja una lista corta de etiquetas de texto (títulos, negritas, cursivas, listas,
 * enlaces) sin estilos ni eventos. Lo demás se desenvuelve (queda su texto) o, si es
 * peligroso (script, iframe...), se quita entero. Los enlaces solo pueden ir a
 * http(s) o mailto y se abren en otra pestaña.
 *
 * Usa el DOM del navegador: en el servidor (SSR) devuelve una cadena vacía, y el
 * contenido se pinta al cargar en el cliente.
 */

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
  'STRIKE',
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
// El editor puede generar h1: en la página ya hay un h1, así que baja a h2
const RENOMBRAR: Record<string, string> = { H1: 'H2', H5: 'H4', H6: 'H4' };

function enlaceSeguro(href: string | null): string | null {
  if (!href) return null;
  try {
    const url = new URL(href, 'https://www.spanishnook.com');
    return ['http:', 'https:', 'mailto:'].includes(url.protocol) ? url.href : null;
  } catch {
    return null;
  }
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

    const nuevo = doc.createElement(etiqueta.toLowerCase());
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
