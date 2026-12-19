import type { RouteRecordRaw } from 'vue-router';
import { obtenerSesion, useAuth } from 'src/stores/auth';

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('pages/IndexPage.vue'),
    meta: { requiresAuth: false, layout: 'Main' },
  },
  {
    path: '/AreaPersonal',
    component: () => import('pages/AreaPersonal.vue'),
    meta: { requiresAuth: true, layout: 'empty', ssr: false },
  },
  {
    path: '/Administracion',
    component: () => import('pages/PanelAdministracion.vue'),
    beforeEnter: async () => {
      try {
        const sesion = await obtenerSesion();
        // Si no se pudo leer (AbortError), vale el usuario ya conocido
        const usuario = sesion === undefined ? useAuth().user.value : sesion?.user;

        // Si no hay sesión iniciada, a la página de login
        if (!usuario) {
          return '/Acceder';
        }

        // Miramos directamente dentro de la sesión si tiene la chapa de admin
        const isAdmin = usuario.app_metadata?.is_admin === true;

        if (!isAdmin) {
          console.warn('Acceso denegado: el usuario no es admin.');
          return '/'; // Patada a la portada
        }

        // Si es admin, le dejamos pasar
        return true;
      } catch (error) {
        console.error('Error verificando rol admin en la ruta:', error);
        return '/Acceder';
      }
    },
    meta: { requiresAuth: true, layout: 'empty' },
  },
  {
    path: '/Contacto',
    component: () => import('pages/ContactoForm.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/SobreSpanish',
    component: () => import('pages/SobreSpanish.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/Acceder',
    component: () => import('pages/Acceder.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/RegistroCuenta',
    component: () => import('pages/RegistroCuenta.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/ComprarPacks',
    component: () => import('pages/ComprarPacks.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/AuthCallback',
    component: () => import('pages/AuthCallback.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    // Cuestionario de perfil para quien entra con Google (el registro por correo ya lo pide)
    path: '/CompletarPerfil',
    component: () => import('pages/CompletarPerfil.vue'),
    meta: { requiresAuth: true, layout: 'empty', ssr: false },
  },
  {
    path: '/Cookies',
    component: () => import('pages/legalCookies.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/Privacidad',
    component: () => import('pages/legalPrivacidad.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/Aviso',
    component: () => import('pages/legalAviso.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/Condiciones',
    component: () => import('pages/legalCondicionesVenta.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/ResetPassword',
    component: () => import('pages/ResetPassword.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/CarritoCompra',
    component: () => import('pages/CarritoCompra.vue'),
    meta: { requiresAuth: false, layout: 'empty' },
  },
  {
    path: '/CheckEmail',
    component: () => import('pages/CheckEmail.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/TestNivel',
    component: () => import('pages/TestNivel.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/Reservas',
    component: () => import('pages/ReservasClases.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/Clases',
    component: () => import('pages/NuestrasClases.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/ReservasCursos',
    component: () => import('pages/ReservasCursos.vue'),
    // Sin curso elegido no hay nada que enseñar: a la lista de cursos
    // (en la primera carga lo hace el servidor, src-ssr/server.ts)
    beforeEnter: (to) =>
      to.query.id || to.query.programa ? true : { path: '/Clases', hash: '#grupos' },
    meta: { layout: 'empty' },
  },
  {
    path: '/Materiales',
    component: () => import('pages/MaterialesPage.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/Paulabras',
    component: () => import('pages/PaulabrasPage.vue'),
    meta: { layout: 'empty' },
  },
  {
    path: '/Paulabras/:slug',
    component: () => import('pages/PaulabraPage.vue'),
    meta: { layout: 'empty' },
  },
  // Always leave this as last one,
  // but you can also remove it
  {
    path: '/:catchAll(.*)',
    component: () => import('pages/ErrorNotFound.vue'),
    meta: { layout: 'empty' },
  },
];

export default routes;
