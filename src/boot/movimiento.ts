/**
 * Scroll suave con Lenis (solo en el navegador).
 *
 * Para comparar con el scroll normal del navegador:
 *   ?suave=0  lo desactiva (se recuerda en este navegador)
 *   ?suave=1  lo vuelve a activar
 * Con "reducir movimiento" activado en el sistema no se usa nunca.
 * En el área personal la rueda va con el scroll normal (decisión de Paula: más sobrio).
 *
 * GSAP ScrollTrigger se sincroniza con Lenis cuando la página carga GSAP
 * (ver src/composables/useAnimaciones.ts).
 */
import { boot } from 'quasar/wrappers';
import type Lenis from 'lenis';

const CLAVE = 'sn-scroll-suave';

/** Rutas donde la rueda del ratón usa el scroll normal del navegador. */
const RUTAS_SCROLL_NORMAL = ['/areapersonal'];

function scrollSuaveEnRuta(path: string): boolean {
  const ruta = path.toLowerCase();
  return !RUTAS_SCROLL_NORMAL.some((r) => ruta === r || ruta.startsWith(`${r}/`));
}

let lenis: Lenis | null = null;
const alListo: Array<(l: Lenis) => void> = [];

/** Instancia de Lenis si está activo (o cuando lo esté). */
export function conLenis(fn: (l: Lenis) => void): void {
  if (lenis) fn(lenis);
  else alListo.push(fn);
}

export function lenisActivo(): Lenis | null {
  return lenis;
}

/**
 * Lleva la página a una altura. Con Lenis activo hay que pedírselo a él: si se mueve el
 * scroll por fuera mientras Lenis aún se desliza (tras girar la rueda), Lenis ignora ese
 * movimiento y devuelve la página a donde iba: el salto «va y vuelve».
 */
export function desplazarA(top: number, opciones: { suave?: boolean } = {}): void {
  if (lenis) {
    lenis.resize(); // la página puede haber crecido (otra página, datos recién cargados)
    lenis.scrollTo(
      top,
      opciones.suave ? { duration: 0.6, force: true } : { immediate: true, force: true },
    );
    return;
  }
  window.scrollTo({ top, left: 0, behavior: opciones.suave ? 'smooth' : 'auto' });
}

function scrollSuaveActivado(): boolean {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false;
  const param = new URLSearchParams(window.location.search).get('suave');
  try {
    if (param === '0' || param === '1') localStorage.setItem(CLAVE, param);
    return (localStorage.getItem(CLAVE) ?? '1') === '1';
  } catch {
    return param !== '0';
  }
}

export default boot(({ router }) => {
  if (typeof window === 'undefined' || !scrollSuaveActivado()) return;

  void import('lenis').then(({ default: LenisClase }) => {
    lenis = new LenisClase({
      duration: 1.1,
      // Menús, diálogos y el menú lateral de Quasar tienen su propio scroll
      prevent: (nodo: HTMLElement) =>
        !!nodo.closest?.('.q-dialog, .q-menu, .q-drawer, [data-lenis-prevent]'),
      smoothWheel: scrollSuaveEnRuta(router.currentRoute.value.path),
    });

    // Bucle propio hasta que una página cargue GSAP (que entonces lleva el ritmo)
    const bucle = (t: number) => {
      if (!lenis || (window as unknown as { __snGsapLenis?: boolean }).__snGsapLenis) return;
      lenis.raf(t);
      requestAnimationFrame(bucle);
    };
    requestAnimationFrame(bucle);

    // Al cambiar de página, el router ya coloca el scroll: Lenis solo recalcula
    // y activa o no el scroll suave según la página
    router.afterEach((to) => {
      if (lenis) lenis.options.smoothWheel = scrollSuaveEnRuta(to.path);
      requestAnimationFrame(() => lenis?.resize());
    });

    alListo.splice(0).forEach((fn) => lenis && fn(lenis));
  });
});
