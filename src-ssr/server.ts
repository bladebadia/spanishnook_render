/**
 * More info about this file:
 * https://v2.quasar.dev/quasar-cli-vite/developing-ssr/ssr-webserver
 *
 * Runs in Node context.
 */

/**
 * Make sure to yarn add / npm install (in your project root)
 * anything you import here (except for express and compression).
 */
import type { Server } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import compression from 'compression';
import express from 'express';
import type { Application, Request, Response } from 'express';
import {
  defineSsrCreate,
  defineSsrInjectDevMiddleware,
  defineSsrListen,
  defineSsrClose,
  defineSsrServeStaticContent,
  defineSsrRenderPreloadTag
} from '#q-app/wrappers';
import { sitemapConPaulabras } from './sitemap';

declare module '#q-app' {
  interface SsrDriver {
    app: Application;
    listenResult: Server;
    request: Request;
    response: Response;
  }
}

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Create your webserver and return its instance.
 *
 * Can be async: defineSsrCreate(async ({ ... }) => { ... })
 */
export const create = defineSsrCreate(({ resolve }) => {
  const app = express();

  // attackers can use this header to detect apps running Express
  // and then launch specifically-targeted attacks
  app.disable('x-powered-by');

  // Cabeceras de seguridad (también en los archivos estáticos):
  // - nadie puede incrustar la web en la suya (evita clics engañados en el panel);
  // - el navegador usa siempre https y no adivina tipos de archivo;
  // - los enlaces externos no reciben la ruta en la que estaba el visitante.
  app.use((_req, res, next) => {
    res.setHeader(
      'Content-Security-Policy',
      "frame-ancestors 'self'; base-uri 'self'; object-src 'none'",
    );
    res.setHeader('X-Frame-Options', 'SAMEORIGIN');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (process.env.PROD) {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000');
    }
    next();
  });

  // place here any middlewares that
  // absolutely need to run before anything else
  if (process.env.PROD) {
    app.use(compression());
  }

  // 301 a la capitalización canónica (p. ej. /sobreSpanish -> /SobreSpanish)
  const rutasCanonicas = new Map(
    [
      '/Clases', '/ComprarPacks', '/Reservas', '/ReservasCursos', '/TestNivel',
      '/Materiales', '/SobreSpanish', '/Contacto', '/Aviso', '/Privacidad',
      '/Cookies', '/Condiciones', '/Paulabras',
    ].map((p) => [p.toLowerCase(), p]),
  );
  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next();
    const limpio = req.path.length > 1 ? req.path.replace(/\/+$/, '') : req.path;
    const destino = rutasCanonicas.get(limpio.toLowerCase());
    if (!destino || destino === req.path) return next();
    const i = req.originalUrl.indexOf('?');
    res.redirect(301, destino + (i >= 0 ? req.originalUrl.slice(i) : ''));
  });

  // /ReservasCursos sin curso elegido no enseña nada: a la lista de cursos
  app.get('/ReservasCursos', (req, res, next) => {
    if (req.query.id || req.query.programa) return next();
    res.redirect(301, '/Clases#grupos');
  });

  // Antes que los estáticos: public/sitemap.xml más las Paulabras publicadas
  app.get('/sitemap.xml', (_req, res, next) => {
    sitemapConPaulabras(resolve.public('sitemap.xml'))
      .then((xml) => {
        res.setHeader('Cache-Control', 'public, max-age=3600');
        res.type('application/xml').send(xml);
      })
      .catch(next);
  });

  // ✅ SERVIR ARCHIVOS ESTÁTICOS - CRUCIAL PARA PRODUCCIÓN
  // En producción, los archivos estáticos están en dist/ssr/public
  if (process.env.PROD) {
    // Servir archivos estáticos desde la carpeta public
    const publicPath = path.join(__dirname, '../public');
    app.use(express.static(publicPath));
    
    // También servir específicamente la carpeta img
    const imgPath = path.join(__dirname, '../public/img');
    app.use('/img', express.static(imgPath));
    
    console.log('✅ Servir archivos estáticos desde:', publicPath);
  }

  return app;
});

// El resto de tus funciones (injectDevMiddleware, listen, etc.) se mantienen igual

/**
 * Used by Quasar SSR dev server to inject middleware into the webserver.
 * It uses it to handle Vite dev server, handle public paths, etc.
 * The given middleware is compatible with `node:http`'s Server, Express, Connect, etc.
 *
 * Can be async: defineSsrInjectDevMiddleware(async ({ app }) => { ... })
 */
export const injectDevMiddleware = defineSsrInjectDevMiddleware(({ app }) => {
  return (middleware) => {
    app.use(middleware);
  };
});

/**
 * You need to make the server listen to the indicated port
 * and return the listening instance or whatever you need to
 * close the server with.
 *
 * The "listenResult" param for the "close()" definition below
 * is what you return here.
 *
 * For production, you can instead export your
 * handler for serverless use or whatever else fits your needs.
 *
 * Can be async: defineSsrListen(async ({ app, devHttpsApp, port }) => { ... })
 */
export const listen = defineSsrListen(({ app, devHttpsApp, port }) => {
  const server = devHttpsApp || app;
  return server.listen(port, () => {
    if (process.env.PROD) {
      console.log('Server listening at port ' + port);
    }
  });
});

/**
 * Should close the server and free up any resources.
 * Will be used on development only when the server needs
 * to be rebooted.
 *
 * Should you need the result of the "listen()" call above,
 * you can use the "listenResult" param.
 *
 * Can be async: defineSsrClose(async ({ listenResult }) => { ... }))
 */
export const close = defineSsrClose(({ listenResult }) => {
  return listenResult.close();
});

const maxAge = process.env.DEV ? 0 : 1000 * 60 * 60 * 24 * 30;

/**
 * Should return a function that will be used to configure the webserver
 * to serve static content at "urlPath" from "pathToServe" folder/file.
 *
 * Notice resolve.urlPath(urlPath) and resolve.public(pathToServe) usages.
 *
 * Can be async: defineSsrServeStaticContent(async ({ app, resolve }) => {
 * Can return an async function: return async ({ urlPath = '/', pathToServe = '.', opts = {} }) => {
 */
export const serveStaticContent = defineSsrServeStaticContent(({ app, resolve }) => {
  return ({ urlPath = '/', pathToServe = '.', opts = {} }) => {
    const serveFn = express.static(resolve.public(pathToServe), { maxAge, ...opts });
    app.use(resolve.urlPath(urlPath), serveFn);
  };
});

const jsRE = /\.js$/;
const cssRE = /\.css$/;
const woffRE = /\.woff$/;
const woff2RE = /\.woff2$/;
const gifRE = /\.gif$/;
const jpgRE = /\.jpe?g$/;
const pngRE = /\.png$/;

/**
 * Should return a String with HTML output
 * (if any) for preloading indicated file
 */
export const renderPreloadTag = defineSsrRenderPreloadTag((file/* , { ssrContext } */) => {
  if (jsRE.test(file) === true) {
    return `<link rel="modulepreload" href="${file}" crossorigin>`;
  }

  if (cssRE.test(file) === true) {
    return `<link rel="stylesheet" href="${file}" crossorigin>`;
  }

  if (woffRE.test(file) === true) {
    // Sin precarga: el único .woff que llega aquí es la copia antigua de la fuente de
    // iconos, que ya se precarga en woff2 (161 KB de más en cada primera visita)
    return '';
  }

  if (woff2RE.test(file) === true) {
    return `<link rel="preload" href="${file}" as="font" type="font/woff2" crossorigin>`;
  }

  if (gifRE.test(file) === true) {
    return `<link rel="preload" href="${file}" as="image" type="image/gif" crossorigin>`;
  }

  if (jpgRE.test(file) === true) {
    return `<link rel="preload" href="${file}" as="image" type="image/jpeg" crossorigin>`;
  }

  if (pngRE.test(file) === true) {
    return `<link rel="preload" href="${file}" as="image" type="image/png" crossorigin>`;
  }

  return '';
});
