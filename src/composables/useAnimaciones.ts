/**
 * Animaciones al hacer scroll con GSAP + ScrollTrigger.
 *
 * Se marcan en la plantilla con atributos y este composable las monta al cargar la página
 * y las deshace al salir (gsap.context). GSAP se carga solo en las páginas que lo usan.
 *
 *   data-anim-hero          entra al cargar la página, en cascada (cabeceras)
 *   data-anim="titulo"      el texto sube desde detrás de una máscara (titulares)
 *   data-anim="subir"       aparece subiendo un poco
 *   data-anim="revelar"     imagen que se abre desde el centro (máscara + zoom suave)
 *   data-anim="escala"      aparece creciendo un poco
 *   data-anim="izquierda"   entra desde la izquierda ("derecha" desde la derecha)
 *   data-anim="sello"       se posa como un sello de lacre
 *   data-anim-grupo         sus hijos aparecen en cascada
 *   data-anim-parallax="0.15"  se desplaza más despacio que el scroll
 *
 * Lo que llega después de montar (datos de Supabase) se anima llamando a refrescar().
 * Con "reducir movimiento" no se anima nada y todo se ve desde el principio.
 */
import { onBeforeUnmount, onMounted } from 'vue';
import type { gsap as GsapNs } from 'gsap';
import type { ScrollTrigger as ScrollTriggerNs } from 'gsap/ScrollTrigger';
import { conLenis } from 'src/boot/movimiento';

type Gsap = typeof GsapNs;
type ScrollTriggerT = typeof ScrollTriggerNs;
type Extra = (gsap: Gsap, st: ScrollTriggerT, raiz: HTMLElement) => void;

const ENTRADA = 'top 88%';
const CURVA = 'expo.out';
const LISTO = 'animListo';

function sinMovimiento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Quita la ocultación previa de las cabeceras (ver index.html). */
function mostrarCabeceras() {
  document.documentElement.classList.remove('sn-anima');
}

/** Marca el elemento como animado; devuelve false si ya lo estaba. */
function primeraVez(n: HTMLElement): boolean {
  if (n.dataset[LISTO]) return false;
  n.dataset[LISTO] = '1';
  return true;
}

function montar(gsap: Gsap, raiz: HTMLElement) {
  const q = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, raiz).filter(primeraVez);
  const alEntrar = (trigger: Element) => ({ trigger, start: ENTRADA, once: true });

  // Cabeceras: en cascada al cargar; los titulares, con máscara
  const hero = q('[data-anim-hero]');
  if (hero.length) {
    const tl = gsap.timeline({ delay: 0.1, defaults: { ease: CURVA, duration: 1.3 } });
    hero.forEach((n, i) => {
      const enMascara = /^H[1-3]$/.test(n.tagName);
      tl.fromTo(
        n,
        enMascara
          ? { autoAlpha: 0, y: 28, clipPath: 'inset(0% 0% 100% 0%)' }
          : { autoAlpha: 0, y: 18 },
        enMascara
          ? { autoAlpha: 1, y: 0, clipPath: 'inset(0% 0% -20% 0%)', clearProps: 'clipPath' }
          : { autoAlpha: 1, y: 0 },
        i === 0 ? 0 : '-=1.1',
      );
    });
  }
  mostrarCabeceras();

  q('[data-anim="titulo"]').forEach((n) => {
    gsap.fromTo(
      n,
      { autoAlpha: 0, y: 24, clipPath: 'inset(0% 0% 100% 0%)' },
      {
        autoAlpha: 1,
        y: 0,
        clipPath: 'inset(0% 0% -20% 0%)',
        clearProps: 'clipPath',
        duration: 1.2,
        ease: CURVA,
        scrollTrigger: alEntrar(n),
      },
    );
  });
  q('[data-anim="subir"]').forEach((n) => {
    gsap.from(n, { autoAlpha: 0, y: 28, duration: 1.2, ease: CURVA, scrollTrigger: alEntrar(n) });
  });
  q('[data-anim="revelar"]').forEach((n) => {
    gsap.fromTo(
      n,
      { autoAlpha: 0, scale: 1.06, clipPath: 'inset(12% 12% 12% 12%)' },
      {
        autoAlpha: 1,
        scale: 1,
        clipPath: 'inset(0% 0% 0% 0%)',
        clearProps: 'clipPath',
        duration: 1.5,
        ease: CURVA,
        scrollTrigger: alEntrar(n),
      },
    );
  });
  q('[data-anim="escala"]').forEach((n) => {
    gsap.from(n, {
      autoAlpha: 0,
      scale: 0.95,
      duration: 1.3,
      ease: CURVA,
      scrollTrigger: alEntrar(n),
    });
  });
  q('[data-anim="izquierda"], [data-anim="derecha"]').forEach((n) => {
    gsap.from(n, {
      autoAlpha: 0,
      x: n.dataset.anim === 'izquierda' ? -40 : 40,
      duration: 1.4,
      ease: CURVA,
      scrollTrigger: alEntrar(n),
    });
  });
  q('[data-anim="sello"]').forEach((n, i) => {
    gsap.from(n, {
      autoAlpha: 0,
      scale: 1.22,
      rotation: i % 2 ? 6 : -6,
      duration: 1,
      delay: i * 0.12,
      ease: 'back.out(1.4)',
      scrollTrigger: alEntrar(n),
    });
  });
  gsap.utils.toArray<HTMLElement>('[data-anim-grupo]', raiz).forEach((grupo) => {
    const hijos = (Array.from(grupo.children) as HTMLElement[]).filter(primeraVez);
    if (!hijos.length) return;
    gsap.from(hijos, {
      autoAlpha: 0,
      y: 24,
      duration: 1.1,
      ease: CURVA,
      stagger: 0.08,
      scrollTrigger: alEntrar(grupo),
    });
  });
  q('[data-anim-parallax]').forEach((n) => {
    const f = Number(n.dataset.animParallax) || 0.15;
    gsap.fromTo(
      n,
      { yPercent: -f * 50 },
      {
        yPercent: f * 50,
        ease: 'none',
        scrollTrigger: { trigger: n, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });
}

export function useAnimaciones(raiz: () => HTMLElement | null, extra?: Extra) {
  let ctx: ReturnType<Gsap['context']> | null = null;
  let gsapRef: Gsap | null = null;
  let stRef: ScrollTriggerT | null = null;
  let desmontado = false;
  let pendiente = false;

  /** Anima lo que se haya añadido después de montar (p. ej. tarjetas de Supabase). */
  function refrescar() {
    const el = raiz();
    if (!ctx || !gsapRef || !stRef || !el) {
      pendiente = true;
      return;
    }
    const g = gsapRef;
    const st = stRef;
    requestAnimationFrame(() => {
      ctx?.add(() => montar(g, el));
      st.refresh();
    });
  }

  onMounted(async () => {
    const el = raiz();
    if (!el || sinMovimiento()) {
      mostrarCabeceras();
      return;
    }

    let gsap: Gsap;
    let ScrollTrigger: ScrollTriggerT;
    try {
      [{ gsap }, { ScrollTrigger }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
      ]);
    } catch {
      mostrarCabeceras();
      return;
    }
    if (desmontado) return;
    gsap.registerPlugin(ScrollTrigger);
    gsapRef = gsap;
    stRef = ScrollTrigger;

    // Una sola vez: GSAP lleva el ritmo de Lenis para que ScrollTrigger vaya sincronizado
    conLenis((lenis) => {
      const w = window as unknown as { __snGsapLenis?: boolean };
      if (w.__snGsapLenis) return;
      w.__snGsapLenis = true;
      lenis.on('scroll', () => ScrollTrigger.update());
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    });

    ctx = gsap.context(() => {
      montar(gsap, el);
      extra?.(gsap, ScrollTrigger, el);
    }, el);

    if (pendiente) {
      pendiente = false;
      refrescar();
    }

    // Las imágenes con carga diferida cambian la altura de la página: recalcular
    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener('load', recalcular, { once: true });
    setTimeout(recalcular, 1200);
  });

  onBeforeUnmount(() => {
    desmontado = true;
    ctx?.revert();
    ctx = null;
    // Al volver a la página se anima de nuevo
    raiz()
      ?.querySelectorAll<HTMLElement>('[data-anim-listo]')
      .forEach((n) => delete n.dataset[LISTO]);
  });

  return { refrescar };
}
