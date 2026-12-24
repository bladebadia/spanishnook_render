<template>
  <q-layout view="lHh Lpr fff">
    <!-- Inicio  -->
    <q-header elevated ref="headerRef">
      <!-- Inicio barra superior -->
      <q-bar>
        <q-space></q-space>
        <!-- Elementos condicionales envueltos en q-no-ssr para evitar mismatch de hidratación -->
        <q-no-ssr>
          <span style="display: contents">
            <q-btn to="/AreaPersonal" v-if="user" flat class="text-white btn-nav-superior">
              {{ t('areaPersonal') }}
            </q-btn>
            <q-btn to="/Acceder" v-if="!user" flat class="text-white btn-nav-superior">
              {{ t('acceder') }}
            </q-btn>

            <q-btn v-if="user" flat class="text-white btn-nav-superior" @click="cerrarSesion">
              {{ t('cerrarSesion') }}
            </q-btn>

            <q-btn
              to="/CarritoCompra"
              v-if="user"
              class="text-white carro-btn"
              icon="shopping_cart"
              flat
            >
              <q-badge
                v-if="carritoCount > 0"
                color="red"
                floating
                rounded
                class="badge-notification"
              >
                {{ carritoCount }}
              </q-badge>
            </q-btn>
          </span>
        </q-no-ssr>

        <!-- Selector de idioma con banderas -->
        <div class="row items-center q-gutter-xs flag-switcher">
          <q-btn
            :class="locale === 'es-ES' ? 'flag-selected' : 'flag-unselected'"
            @click="changeLang('es-ES')"
            class="flag-btn flag-es"
          >
            <img
              src="/img/banderas/es.png"
              alt="Español"
              width="24"
              height="16"
              style="display: block; object-fit: cover"
            />
          </q-btn>
          <q-btn
            :class="locale === 'en-US' ? 'flag-selected' : 'flag-unselected'"
            @click="changeLang('en-US')"
            class="flag-btn flag-en"
          >
            <img
              src="/img/banderas/gb.png"
              alt="English"
              width="24"
              height="16"
              style="display: block; object-fit: cover; border-radius: 2px"
            />
          </q-btn>
        </div>
      </q-bar>

      <q-toolbar>
        <!-- Botón menú hamburguesa - Siempre visible en DOM, oculto con CSS -->
        <q-no-ssr>
          <q-btn
            v-if="showMenuButton"
            flat
            round
            icon="menu"
            :aria-label="t('menu')"
            @click="toggleLeftDrawer"
            style="font-size: 1rem"
          />
        </q-no-ssr>
        <router-link to="/" class="sn-marca">
          <img src="/img/Logotexto_500.png" alt="" class="logo-responsivo" />
          <q-toolbar-title class="spanishnook-titl"> SpanishNook </q-toolbar-title>
        </router-link>

        <!-- Navegación desktop - Siempre visible en DOM, oculto con CSS -->
        <div class="nav-container" v-if="showDesktopNav">
          <q-btn
            flat
            :to="'/'"
            exact
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'inicio' }"
          >
            {{ t('inicio') }}
          </q-btn>

          <q-btn
            flat
            :to="'/Clases'"
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'clases' }"
            :label="t('clases')"
          />

          <q-btn
            flat
            :to="'/TestNivel'"
            exact
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'testNivel' }"
          >
            {{ t('testNivel') }}
          </q-btn>

          <q-btn
            flat
            :to="'/Materiales'"
            exact
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'materiales' }"
          >
            {{ t('cuadernos') }}
          </q-btn>

          <q-btn
            flat
            :to="'/Paulabras'"
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'paulabras' }"
          >
            {{ t('paulabras.menu') }}
          </q-btn>

          <q-btn
            flat
            :to="'/SobreSpanish'"
            exact
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'sobreSpanish' }"
          >
            {{ t('sobre') }}
          </q-btn>

          <q-btn
            flat
            :to="'/Contacto'"
            exact
            class="nave-btn"
            :class="{ 'nave-btn-active': activeButton === 'contacto' }"
          >
            {{ t('contacto') }}
          </q-btn>
        </div>

        <BotonReservar />
      </q-toolbar>
    </q-header>

    <q-drawer v-model="leftDrawerOpen" :width="300" class="sn-menu-lateral">
      <MenuLateral />
    </q-drawer>

    <q-page-container>
      <AvisoCookies />

      <!-- Pasar la altura calculada a las páginas -->
      <router-view />
    </q-page-container>

    <q-page-sticky v-if="mostrarWhatsapp" position="bottom-right" :offset="[10, 10]">
      <q-btn
        class="whatsapp-sticky-btn enlarged-touch"
        round
        color="green-7"
        :icon="iconoWhatsapp"
        size="lg"
        href="https://wa.me/34694280178"
        target="_blank"
        rel="noopener"
        aria-label="WhatsApp"
      />
    </q-page-sticky>

    <q-footer class="sn-pie text-white">
      <div class="row flex q-pa-md">
        <div class="col-12 col-md-3 flex column items-center align-center q-pt-lg">
          <q-img src="/img/Logotexto_500.png" class="img-responsiv" />
          <p class="text-bold items-center footer-titulo q-pa-none q-ma-none">SpanishNook</p>
        </div>

        <!-- Footer condicional con v-show -->
        <q-no-ssr>
          <div
            v-if="showFooterDesktop"
            class="col-12 col-md-3 flex column items-center q-pa-none q-ma-none"
          >
            <p class="text-bold footer-titulo q-py-none q-mt-none q-mb-md">SpanishNook</p>
            <p class="q-mx-md text-body2">{{ t('footerSpanishnookEs') }}</p>
            <div class="">
              <p class="text-bold footer-titulo items-center q-pa-none q-my-none">
                {{ t('footerRedes') }}
              </p>
              <q-btn
                :icon="iconosRedes.youtube"
                aria-label="YouTube"
                size="lg"
                flat
                class="text-white underline-btn"
                href="https://www.youtube.com/@SpanishNook"
              />
              <q-btn
                :icon="iconosRedes.instagram"
                aria-label="Instagram"
                size="lg"
                flat
                class="text-white underline-btn"
                href="https://www.instagram.com/spanishnook?igsh=MWo2OTJhd2MzM3dmeQ%3D%3D&utm_source=qr"
              />
              <q-btn
                :icon="iconosRedes.tiktok"
                aria-label="TikTok"
                size="lg"
                flat
                class="text-white underline-btn"
                href="https://www.tiktok.com/@spanishnook1?_r=1&_t=ZN-91QVahgEyBP"
              />
            </div>
          </div>
        </q-no-ssr>

        <!-- Columna Mapa del sitio -->
        <div class="col-12 col-md-3 flex column items-center">
          <div class="text-bold q-mx-xs">
            <p class="text-bold footer-titulo items-center">{{ t('footerMapa') }}</p>
          </div>
          <div class="text-center">
            <div class="text-center">
              <router-link to="/" class="foot-link">{{ t('inicio') }}</router-link>
            </div>
            <div class="text-center">
              <router-link to="/Clases" class="foot-link">{{ t('clases') }}</router-link>
            </div>
            <div class="text-center">
              <router-link to="/TestNivel" class="foot-link">{{ t('testNivel') }}</router-link>
            </div>
            <div class="text-center">
              <router-link to="/Paulabras" class="foot-link">{{ t('paulabras.menu') }}</router-link>
            </div>
            <div class="text-center">
              <router-link to="/SobreSpanish" class="foot-link">{{ t('sobre') }}</router-link>
            </div>
            <div class="text-center">
              <router-link to="/Contacto" class="foot-link">{{ t('contacto') }}</router-link>
            </div>
          </div>
        </div>

        <!-- Columna Enlaces de interés con v-show -->
        <q-no-ssr>
          <div v-if="showFooterDesktop" class="col-12 col-md-3 flex column items-center">
            <div class="text-bold q-mx-xs">
              <p class="text-bold items-center footer-titulo">
                {{ t('footerEnlacesInteres') }}
              </p>
            </div>
            <div class="text-center">
              <div class="text-center">
                <a
                  href="https://www.cervantes.es/"
                  target="_blank"
                  rel="noopener"
                  class="foot-link q-mt-md"
                >
                  {{ t('footerInstitutoCervantes') }}
                </a>
              </div>
              <div class="text-center">
                <a href="https://www.rae.es/" target="_blank" rel="noopener" class="foot-link">
                  RAE
                </a>
              </div>
              <div class="text-center">
                <a href="https://www.dele.org/" target="_blank" rel="noopener" class="foot-link">
                  DELE
                </a>
              </div>
            </div>
          </div>
        </q-no-ssr>
      </div>

      <div class="footer-legal-bar">
        <div class="footer-legal-text">
          {{ t('footerDerechosReservados', { anio: new Date().getFullYear() }) }}
        </div>
        <div class="footer-legal-links">
          <router-link to="/Aviso" class="foot-link">{{ t('footerAvisoLegal') }}</router-link>
          <router-link to="/Privacidad" class="foot-link">{{ t('footerPrivacidad') }}</router-link>
          <router-link to="/Cookies" class="foot-link">{{ t('footerCookies') }}</router-link>
          <router-link to="/Condiciones" class="foot-link">{{
            t('footerCondiciones')
          }}</router-link>
        </div>
      </div>
    </q-footer>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, watch, computed } from 'vue';
import BotonReservar from 'src/components/BotonReservar.vue';
import MenuLateral from 'components/MenuLateral.vue';
import AvisoCookies from 'components/AvisoCookies.vue';
import { mdiInstagram, mdiMusicNote, mdiWhatsapp, mdiYoutube } from '@quasar/extras/mdi-v6';
import { useI18n } from 'vue-i18n';
import { useIdioma } from 'src/utils/idioma';
import { useAuth } from 'src/stores/auth';
import { useRoute, useRouter } from 'vue-router';
import { supabase } from 'src/supabaseClient';
import { useQuasar } from 'quasar';

const { user } = useAuth();
const { locale, t } = useI18n();
const { cambiarIdioma } = useIdioma();
const iconoWhatsapp = mdiWhatsapp;
const iconosRedes = { youtube: mdiYoutube, instagram: mdiInstagram, tiktok: mdiMusicNote };
const router = useRouter();
const { logout } = useAuth();
const headerRef = ref<HTMLElement | null>(null);

// Quasar solo en cliente
const $q = typeof window !== 'undefined' ? useQuasar() : undefined;

// Estado para controlar elementos condicionales
const showMenuButton = ref(false);
const showDesktopNav = ref(false);
const showFooterDesktop = ref(false);
const headerHeight = ref(50); // Altura por defecto para servidor

// Contador del carrito
const carritoCount = ref(0);

// Cargar carrito desde localStorage
const cargarCarrito = () => {
  let carritoGuardado = null;
  if (typeof window !== 'undefined') {
    carritoGuardado = localStorage.getItem('carritoReservas');
  }
  if (carritoGuardado) {
    const carrito = JSON.parse(carritoGuardado);
    carritoCount.value = carrito.length;
  } else {
    carritoCount.value = 0;
  }
};

// Escuchar cambios en el localStorage (para actualizar en tiempo real)
const setupCarritoListener = () => {
  if (typeof window !== 'undefined') {
    window.addEventListener('storage', (event) => {
      if (event.key === 'carritoReservas') {
        cargarCarrito();
      }
    });
  }
};

// Temporizador para verificar cambios (por si las páginas están en la misma pestaña)
const temporizadorCarrito = ref<number | null>(null);

const iniciarTemporizadorCarrito = () => {
  if (typeof window !== 'undefined') {
    temporizadorCarrito.value = window.setInterval(() => {
      cargarCarrito();
    }, 1000); // Verificar cada segundo
  }
};

const activeButton = ref('');
const route = useRoute();

// Botón flotante de WhatsApp solo donde se decide qué clase elegir;
// en el resto molestaba (tapaba botones de pago). Contacto lo tiene dentro de la página.
const RUTAS_CON_WHATSAPP = ['/', '/Clases'];
const mostrarWhatsapp = computed(() => RUTAS_CON_WHATSAPP.includes(route.path));

// Watcher para detectar cambios de ruta
watch(
  () => route.path,
  (newPath) => {
    if (newPath === '/') activeButton.value = 'inicio';
    else if (newPath === '/ClasesIndividuales' || newPath === '/ClasesGrupales')
      activeButton.value = 'clases';
    else if (newPath === '/TestNivel') activeButton.value = 'test';
    else if (newPath === '/SobreSpanish') activeButton.value = 'sobre';
    else if (newPath === '/Contacto') activeButton.value = 'contacto';
    else if (newPath.startsWith('/Paulabras')) activeButton.value = 'paulabras';
    else activeButton.value = '';
  },
  { immediate: true },
);

// Ancho mínimo para la barra completa: con menos, las 7 opciones se partían en
// varias líneas ("Test de nivel", "Sobre SpanishNook") y se usa el menú lateral
const ANCHO_BARRA_COMPLETA = 1280;
const hayBarraCompleta = () =>
  typeof window !== 'undefined' && window.innerWidth >= ANCHO_BARRA_COMPLETA;

onMounted(() => {
  if (typeof window !== 'undefined') {
    // Mostrar elementos que dependen del tamaño de pantalla
    showMenuButton.value = !hayBarraCompleta();
    showDesktopNav.value = hayBarraCompleta();
    showFooterDesktop.value = $q?.screen.gt.sm || false;

    // Medir altura real del header
    if (headerRef.value) {
      headerHeight.value = headerRef.value.offsetHeight;
    }

    // NO eliminar el carrito al montar (comentado)
    // localStorage.removeItem('carritoReservas');

    carritoCount.value = 0;
    cargarCarrito();
    setupCarritoListener();
    iniciarTemporizadorCarrito();

    // Listener para cambios de tamaño de pantalla
    const updateScreenState = () => {
      if ($q) {
        showMenuButton.value = !hayBarraCompleta();
        showDesktopNav.value = hayBarraCompleta();
        showFooterDesktop.value = $q.screen.gt.sm;
      }
    };
    // Ejecutar al montar para asegurar el cálculo inicial correcto
    updateScreenState();
    void import('vue').then(({ nextTick }) => {
      void nextTick(() => {
        updateScreenState();
      });
    });
    window.addEventListener('resize', updateScreenState);

    // Cleanup
    onUnmounted(() => {
      window.removeEventListener('resize', updateScreenState);
    });
  }
});

onUnmounted(() => {
  if (temporizadorCarrito.value !== null) {
    clearInterval(temporizadorCarrito.value);
  }
});

function changeLang(val: string) {
  cambiarIdioma(val);
}

const leftDrawerOpen = ref(false);

function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}

const cerrarSesion = async (): Promise<void> => {
  try {
    await supabase.auth.signOut({ scope: 'global' });
    await logout();
    if (typeof window !== 'undefined') {
      localStorage.removeItem('carritoReservas');
      carritoCount.value = 0;
      void router.replace('/').catch(() => {});
    }
  } catch (e) {
    console.error('Error al cerrar sesión:', e);
  }
};

// Exponer variables necesarias
defineExpose({ $q, t });
</script>

<style lang="scss">
// Botón barra superior
.btn-nav-superior {
  font-size: 0.8rem !important;
  font-weight: 300 !important;
  text-decoration: underline;
  margin-right: 5%;

  @media (min-width: 1024px) {
    font-size: 1rem !important;
  }
}

/* Botón del carrito responsivo */
.carro-btn {
  padding: 2px;
  .q-icon {
    font-size: 2rem !important;
  }

  /* Padding responsivo del botón */
  @media (min-width: 300px) {
    padding: 2px;
    .q-icon {
      font-size: 1.5rem !important;
    }
  }

  @media (min-width: 1920px) {
    .q-icon {
      font-size: 2rem !important;
    }
  }
}

/* Contador del carrito: dentro del botón (la barra superior recorta lo que sobresale) */
.badge-notification {
  top: 1px !important;
  right: -2px !important;
  min-width: 16px;
  height: 16px;
  padding: 0 4px;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  justify-content: center;
}

/* Logo y nombre: enlace al inicio */
.sn-marca {
  display: flex;
  align-items: center;
  color: inherit;
  text-decoration: none;
  flex: 0 0 auto;
}
.sn-marca .q-toolbar__title {
  flex: 0 0 auto;
}
.sn-marca:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
  border-radius: 4px;
}
/* Logo responsivo */
.logo-responsivo {
  height: auto;
  margin: 0;
  padding: 0;
  display: inline-block;

  /* Móviles pequeños (xs) */
  width: 50px;

  /* Móviles grandes y tablets (sm) */
  @media (min-width: 600px) and (max-width: 1023px) {
    width: 55px;
  }

  /* Escritorio (md y superior) */
  @media (min-width: 1024px) {
    width: 60px;
  }

  /* Escritorio grande (xl) */
  @media (min-width: 1920px) {
    width: 60px;
  }
}
/* Título Spanishnook responsivo */
.spanishnook-titl {
  font-weight: bold !important;
  margin-left: 8px;
  margin-right: auto;

  /* Móviles pequeños */
  font-size: 1.2rem !important;

  /* Móviles grandes y tablets */
  @media (min-width: 600px) and (max-width: 1023px) {
    font-size: 1.3rem !important;
  }

  /* Escritorio pequeño */
  @media (min-width: 1024px) and (max-width: 1439px) {
    font-size: 1rem !important;
  }
}

/* Botón de navegación con mayor especificidad */
.nave-btn {
  font-weight: 500 !important;
  color: white !important;
  padding: 8px 16px !important;
  transition: all 0.8s ease;

  &:hover {
    background-color: rgba(255, 255, 255, 0.1) !important;
    transform: scale(1.1);
  }

  @media (min-width: 600px) and (max-width: 1023px) {
    font-size: 0.8rem !important;
  }

  @media (min-width: 1024px) {
    font-size: 1rem !important;
  }

  @media (min-width: 1440px) {
    font-size: 1rem !important;
  }
}

.q-btn.nave-btn.nave-btn-active {
  font-weight: 800 !important;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: 2px;
    left: 50%;
    transform: translateX(-50%);
    width: 80%;
    height: 2px;
    background-color: white;
    border-radius: 1px;
  }
}

/* Contenedor de navegación centrado */
.nav-container {
  display: flex !important;
  align-items: center !important;
  justify-content: flex-end;
  margin-left: auto;
  width: 100% !important;
  gap: clamp(0.25rem, 1.2vw, 1.5rem) !important;
  padding: 0 1rem !important;
}
.nav-container .nave-btn {
  white-space: nowrap;
}

/* También para el dropdown de Clases */
.q-btn-dropdown.nav-btn.router-link-active .q-btn__content {
  text-decoration: underline !important;
  text-underline-offset: 4px !important;
}
.q-btn-dropdown {
  .q-btn__content {
    flex-direction: row !important;
    justify-content: space-between;
    min-width: 100px;
  }

  .q-icon {
    font-size: 1.2em;
    margin-left: 4px;
  }
}

.img-responsiv {
  width: 100%;
  height: auto;
  max-width: 150px;
  max-height: 150px;
}

.footer-link {
  color: white !important;
  font-weight: bold;
  text-decoration: none !important;
  display: inline-block;

  &:hover {
    transform: translateX(8px);
  }
}

.footer-bar {
  min-height: 48px;
  font-size: 1.1rem;
  margin-top: 16px;
}

.footer-legal-bar {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  gap: 12px;
  padding: 16px;
  background-color: rgba(0, 0, 0, 0.18);
  color: white;
  width: 100%;
  box-sizing: border-box;
}

.footer-legal-text {
  margin: 0;
  flex-shrink: 0;
  font-size: 0.9rem;
  text-align: center;
  width: 100%;
}

.footer-legal-links {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
  justify-content: center;
  width: 100%;
}

/* Pantallas grandes (>= 1025px): una sola fila */
@media (min-width: 1025px) {
  .footer-legal-bar {
    flex-direction: row;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 12px 16px;
  }

  .footer-legal-text {
    text-align: left;
    width: auto;
  }

  .footer-legal-links {
    gap: 80px;
    justify-content: flex-end;
    width: auto;
  }
}

.whatsapp-sticky-btn {
  .enlarged-touch {
    min-width: 72px;
    min-height: 72px;
    padding: 12px !important;
    box-sizing: content-box;
  }
}

/* Estilos para las banderas */
.flag-selected {
  background-color: rgba(255, 255, 255, 0.2);
  border: 2px solid #fff;
}

.flag-unselected {
  opacity: 0.7;
  border: 2px solid transparent;

  &:hover {
    opacity: 1;
    background-color: rgba(255, 255, 255, 0.1);
  }
}

.carrito {
  position: relative;
}

/* Contenedor de banderas responsivo */
.flags-container {
  gap: 4px;

  @media (min-width: 600px) {
    gap: 8px;
  }

  @media (min-width: 1024px) {
    gap: 12px;
  }
}

/* Botones de banderas responsivos */
.flag-btn {
  margin: 0 2px;

  @media (max-width: 599px) {
    margin: 0 4px;
    padding: 2px;
  }

  @media (min-width: 600px) and (max-width: 1023px) {
    margin: 0 8px;
    padding: 4px;
  }

  @media (min-width: 1024px) {
    margin: 0 12px;
    padding: 6px;
  }

  @media (min-width: 1920px) {
    margin: 0 16px;
    padding: 8px;
  }
}

.flag-es {
  @media (max-width: 599px) {
    margin-left: 8px;
  }

  @media (min-width: 600px) {
    margin-left: 16px;
  }

  @media (min-width: 1024px) {
    margin-left: 24px;
  }
}

.flag-en {
  @media (max-width: 599px) {
    margin-right: 8px;
  }

  @media (min-width: 600px) {
    margin-right: 16px;
  }

  @media (min-width: 1024px) {
    margin-right: 24px;
  }
}

.flag-switcher {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 8px;

  @media (max-width: 599px) {
    gap: 4px;

    .flag-btn {
      padding: 4px 6px;
      min-width: auto;
    }
  }
}

/* Móviles muy estrechos (320-399 px): la barra no cabía y las banderas se salían */
@media (max-width: 399px) {
  .q-bar .btn-nav-superior {
    margin-right: 2px;
    padding-inline: 4px;
  }
  .flag-switcher {
    gap: 0;
  }
  .flag-switcher .flag-btn,
  .flag-switcher .flag-es,
  .flag-switcher .flag-en {
    margin: 0 1px;
    padding: 2px 4px;
  }
}

.footer-titulo {
  font-weight: bold !important;
  font-size: 1rem !important;

  @media (max-width: 599px) {
    font-size: 1rem !important;
    margin-top: 20px;
  }

  @media (min-width: 600px) and (max-width: 1023px) {
    font-size: 1rem !important;
  }

  @media (min-width: 1024px) {
    font-size: 1rem !important;
  }
}

/* Contenedor de links del footer */
.footer-links-container {
  display: flex;
  flex-direction: column;
  gap: 8px;
  width: 100%;
  max-width: 300px;

  /* Móviles */
  @media (max-width: 599px) {
    gap: 6px;

    .footer-link {
      font-size: 0.9rem !important;
      padding: 4px 8px;
    }
  }
}

.foot-link {
  color: white !important;
  font-weight: bold;
  text-decoration: none !important;
  display: inline-block;
  transition: all 0.3s ease;
  border-radius: 4px;
  font-size: 0.8rem !important;
  padding: 0px 0px;
  margin: 0px 0;

  &:hover {
    transform: translateX(8px);
  }

  /* Responsivo */
  @media (max-width: 599px) {
    font-size: 0.8rem !important;
    &:hover {
      transform: scale(1.05); /* En móvil, solo escalar en lugar de mover */
    }
  }
}
</style>
