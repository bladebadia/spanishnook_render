/**
 * Animaciones con GSAP (ScrollTrigger + SplitText).
 *
 * Se marcan en la plantilla con atributos; este composable las monta al cargar la página
 * y las deshace al salir (gsap.context). GSAP solo se carga en las páginas que lo usan.
 *
 *   data-anim-hero          cabecera: entra al cargar (los titulares, palabra a palabra)
 *   data-anim="titulo"      titular: sus palabras suben desde detrás de una máscara
 *   data-anim="subir"       aparece subiendo un poco
 *   data-anim="revelar"     imagen que se abre de abajo arriba (cortina) con zoom suave
 *   data-anim="sello"       se posa como un sello de lacre
 *   data-anim-grupo         sus hijos aparecen en cascada
 *   data-anim-imagen        la imagen de dentro se desplaza en su marco al hacer scroll
 *   data-anim-cinta         cinta de texto infinita que acelera y cambia de sentido con el scroll
 *
 * Lo que llega después de montar (datos de Supabase) se anima llamando a refrescar().
 * Con "reducir movimiento" no se anima nada y todo se ve desde el principio.
 */
import { onBeforeUnmount, onMounted } from 'vue';
import type { gsap as GsapNs } from 'gsap';
import type { ScrollTrigger as ScrollTriggerNs } from 'gsap/ScrollTrigger';
import type { SplitText as SplitTextNs } from 'gsap/SplitText';
import { conLenis } from 'src/boot/movimiento';

type Gsap = typeof GsapNs;
type ScrollTriggerT = typeof ScrollTriggerNs;
type SplitTextT = typeof SplitTextNs;
interface Herramientas {
  gsap: Gsap;
  ScrollTrigger: ScrollTriggerT;
  SplitText: SplitTextT;
}
type Extra = (h: Herramientas, raiz: HTMLElement) => void;

const ENTRADA = 'top 86%';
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

/**
 * Divide un titular de texto puro en palabras con máscara y, al terminar, lo deja como
 * texto normal. Vue actualiza estos titulares escribiendo el textContent del elemento:
 * si cambia el idioma a mitad de animación, Vue ya ha puesto el texto nuevo y no se toca.
 */
function enPalabras(SplitText: SplitTextT, n: HTMLElement) {
  const texto = n.textContent ?? '';
  const aria = n.getAttribute('aria-label');
  const partes = SplitText.create(n, { type: 'words', mask: 'words', wordsClass: 'sn-palabra' });
  const restaurar = () => {
    if (n.querySelector('.sn-palabra')) n.textContent = texto;
    if (aria === null) n.removeAttribute('aria-label');
    else n.setAttribute('aria-label', aria);
  };
  return { palabras: partes.words as HTMLElement[], restaurar };
}

function soloTexto(n: HTMLElement): boolean {
  return Array.from(n.childNodes).every((c) => c.nodeType === Node.TEXT_NODE);
}

function titular(h: Herramientas, n: HTMLElement, scrollTrigger?: object) {
  const { gsap, SplitText } = h;
  // Con etiquetas dentro (negritas, enlaces) no se divide: entra subiendo
  if (!soloTexto(n)) {
    return gsap.fromTo(
      n,
      { autoAlpha: 0, y: 24 },
      {
        autoAlpha: 1,
        y: 0,
        duration: 1.2,
        ease: CURVA,
        ...(scrollTrigger ? { scrollTrigger } : {}),
      },
    );
  }
  const { palabras, restaurar } = enPalabras(SplitText, n);
  gsap.set(n, { autoAlpha: 1 });
  return gsap.from(palabras, {
    yPercent: 110,
    rotation: 3,
    duration: 1.25,
    ease: CURVA,
    stagger: 0.06,
    onComplete: restaurar,
    ...(scrollTrigger ? { scrollTrigger } : {}),
  });
}

function montar(h: Herramientas, raiz: HTMLElement) {
  const { gsap } = h;
  const q = (sel: string) => gsap.utils.toArray<HTMLElement>(sel, raiz).filter(primeraVez);
  const alEntrar = (trigger: Element) => ({ trigger, start: ENTRADA, once: true });

  // Cabecera: titulares palabra a palabra y el resto subiendo, todo encadenado
  const hero = q('[data-anim-hero]');
  if (hero.length) {
    const tl = gsap.timeline({ delay: 0.15 });
    hero.forEach((n, i) => {
      const pos = i === 0 ? 0 : '-=0.95';
      if (/^H[1-3]$/.test(n.tagName)) tl.add(titular(h, n), pos);
      else
        tl.fromTo(
          n,
          { autoAlpha: 0, y: 20 },
          { autoAlpha: 1, y: 0, duration: 1.2, ease: CURVA },
          pos,
        );
    });
  }
  mostrarCabeceras();

  q('[data-anim="titulo"]').forEach((n) => {
    titular(h, n, alEntrar(n));
  });

  q('[data-anim="subir"]').forEach((n) => {
    gsap.from(n, { autoAlpha: 0, y: 30, duration: 1.2, ease: CURVA, scrollTrigger: alEntrar(n) });
  });

  q('[data-anim="revelar"]').forEach((n) => {
    gsap.fromTo(
      n,
      { clipPath: 'inset(100% 0% 0% 0%)', scale: 1.08 },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        scale: 1,
        duration: 1.6,
        ease: 'expo.inOut',
        clearProps: 'clipPath',
        scrollTrigger: alEntrar(n),
      },
    );
  });

  q('[data-anim="sello"]').forEach((n, i) => {
    gsap.from(n, {
      autoAlpha: 0,
      scale: 1.25,
      rotation: i % 2 ? 7 : -7,
      duration: 0.9,
      delay: 0.2 + i * 0.15,
      ease: 'back.out(1.5)',
      scrollTrigger: alEntrar(n),
    });
  });

  gsap.utils.toArray<HTMLElement>('[data-anim-grupo]', raiz).forEach((grupo) => {
    const hijos = (Array.from(grupo.children) as HTMLElement[]).filter(primeraVez);
    if (!hijos.length) return;
    gsap.from(hijos, {
      autoAlpha: 0,
      y: 36,
      duration: 1.2,
      ease: CURVA,
      stagger: 0.1,
      scrollTrigger: alEntrar(grupo),
    });
  });

  // Imagen que se mueve dentro de su marco (el marco recorta)
  q('[data-anim-imagen]').forEach((marco) => {
    const img = marco.querySelector<HTMLElement>('.q-img__container') ?? marco.querySelector('img');
    if (!img) return;
    gsap.fromTo(
      img,
      { yPercent: -6, scale: 1.14 },
      {
        yPercent: 6,
        scale: 1.14,
        ease: 'none',
        scrollTrigger: { trigger: marco, start: 'top bottom', end: 'bottom top', scrub: true },
      },
    );
  });

  // Cinta infinita: la pista contiene el texto dos veces y se desplaza la mitad
  q('[data-anim-cinta]').forEach((cinta) => {
    const pista = cinta.firstElementChild as HTMLElement | null;
    if (!pista) return;
    const bucle = gsap.to(pista, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
    let sentido = 1;
    h.ScrollTrigger.create({
      trigger: cinta,
      start: 'top bottom',
      end: 'bottom top',
      onUpdate: (st) => {
        if (st.direction !== sentido) sentido = st.direction;
        const empuje = Math.min(Math.abs(st.getVelocity()) / 250, 6);
        gsap.to(bucle, {
          timeScale: sentido * (1 + empuje),
          duration: 0.3,
          overwrite: true,
          onComplete: () => {
            gsap.to(bucle, { timeScale: sentido, duration: 1.2, ease: 'power2.out' });
          },
        });
      },
    });
  });
}

export function useAnimaciones(raiz: () => HTMLElement | null, extra?: Extra) {
  let ctx: ReturnType<Gsap['context']> | null = null;
  let herramientas: Herramientas | null = null;
  let desmontado = false;
  let pendiente = false;

  /** Anima lo que se haya añadido después de montar (p. ej. tarjetas de Supabase). */
  function refrescar() {
    const el = raiz();
    if (!ctx || !herramientas || !el) {
      pendiente = true;
      return;
    }
    const h = herramientas;
    requestAnimationFrame(() => {
      ctx?.add(() => montar(h, el));
      h.ScrollTrigger.refresh();
    });
  }

  onMounted(async () => {
    const el = raiz();
    if (!el || sinMovimiento()) {
      mostrarCabeceras();
      return;
    }

    try {
      const [{ gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([
        import('gsap'),
        import('gsap/ScrollTrigger'),
        import('gsap/SplitText'),
      ]);
      gsap.registerPlugin(ScrollTrigger, SplitText);
      herramientas = { gsap, ScrollTrigger, SplitText };
    } catch {
      mostrarCabeceras();
      return;
    }
    if (desmontado) return;
    const h = herramientas;
    const { gsap, ScrollTrigger } = h;

    // Una sola vez: GSAP lleva el ritmo de Lenis para que ScrollTrigger vaya sincronizado
    conLenis((lenis) => {
      const w = window as unknown as { __snGsapLenis?: boolean };
      if (w.__snGsapLenis) return;
      w.__snGsapLenis = true;
      lenis.on('scroll', () => ScrollTrigger.update());
      gsap.ticker.add((t) => lenis.raf(t * 1000));
      gsap.ticker.lagSmoothing(0);
    });

    // Las fuentes cambian el ancho de las palabras: dividir cuando ya están cargadas
    await document.fonts?.ready;
    if (desmontado) return;

    ctx = gsap.context(() => {
      montar(h, el);
      extra?.(h, el);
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
  });

  return { refrescar };
}
