/**
 * Animaciones al hacer scroll con GSAP + ScrollTrigger.
 *
 * Se marcan en la plantilla con atributos y este composable las monta al cargar la página
 * y las deshace al salir (gsap.context). GSAP se carga solo en las páginas que lo usan.
 *
 *   data-anim-hero          entra al cargar la página, en cascada (cabeceras)
 *   data-anim="subir"       aparece subiendo al entrar en pantalla
 *   data-anim="escala"      aparece creciendo un poco
 *   data-anim="izquierda"   entra desde la izquierda ("derecha" desde la derecha)
 *   data-anim="sello"       cae como un sello de lacre (grande y girado → su sitio)
 *   data-anim-grupo         sus hijos aparecen en cascada
 *   data-anim-parallax="0.15"  se desplaza más despacio que el scroll
 *
 * Con "reducir movimiento" no se anima nada y todo se ve desde el principio.
 */
import { onBeforeUnmount, onMounted } from 'vue';
import { conLenis } from 'src/boot/movimiento';

import type { gsap as GsapNs } from 'gsap';
import type { ScrollTrigger as ScrollTriggerNs } from 'gsap/ScrollTrigger';

type Gsap = typeof GsapNs;
type ScrollTriggerT = typeof ScrollTriggerNs;
type Extra = (gsap: Gsap, st: ScrollTriggerT, raiz: HTMLElement) => void;

const ENTRADA = 'top 85%';

function sinMovimiento(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/** Quita la ocultación previa de las cabeceras (ver index.html). */
function mostrarCabeceras() {
  document.documentElement.classList.remove('sn-anima');
}

export function useAnimaciones(raiz: () => HTMLElement | null, extra?: Extra) {
  let ctx: { revert: () => void } | null = null;
  let desmontado = false;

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
      const q = <T extends Element = HTMLElement>(sel: string) => gsap.utils.toArray<T>(sel, el);

      // Cabeceras: en cascada al cargar
      const hero = q('[data-anim-hero]');
      if (hero.length) {
        gsap.fromTo(
          hero,
          { autoAlpha: 0, y: 36 },
          { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.12, delay: 0.1 },
        );
      }
      mostrarCabeceras();

      const alEntrar = (trigger: Element) => ({ trigger, start: ENTRADA, once: true });

      q('[data-anim="subir"]').forEach((n) => {
        gsap.from(n, {
          autoAlpha: 0,
          y: 50,
          duration: 0.9,
          ease: 'power3.out',
          scrollTrigger: alEntrar(n),
        });
      });
      q('[data-anim="escala"]').forEach((n) => {
        gsap.from(n, {
          autoAlpha: 0,
          scale: 0.86,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: alEntrar(n),
        });
      });
      q('[data-anim="izquierda"], [data-anim="derecha"]').forEach((n) => {
        gsap.from(n, {
          autoAlpha: 0,
          x: n.dataset.anim === 'izquierda' ? -70 : 70,
          duration: 1,
          ease: 'power3.out',
          scrollTrigger: alEntrar(n),
        });
      });
      q('[data-anim="sello"]').forEach((n, i) => {
        gsap.from(n, {
          autoAlpha: 0,
          scale: 1.7,
          rotation: i % 2 ? 14 : -14,
          duration: 0.7,
          delay: i * 0.15,
          ease: 'back.out(1.6)',
          scrollTrigger: alEntrar(n),
        });
      });
      q('[data-anim-grupo]').forEach((grupo) => {
        const hijos = Array.from(grupo.children);
        if (!hijos.length) return;
        gsap.from(hijos, {
          autoAlpha: 0,
          y: 40,
          duration: 0.8,
          ease: 'power3.out',
          stagger: 0.12,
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

      extra?.(gsap, ScrollTrigger, el);
    }, el);

    // Las imágenes con carga diferida cambian la altura de la página: recalcular
    const recalcular = () => ScrollTrigger.refresh();
    window.addEventListener('load', recalcular, { once: true });
    setTimeout(recalcular, 1200);
  });

  onBeforeUnmount(() => {
    desmontado = true;
    ctx?.revert();
    ctx = null;
  });
}
