<template>
  <q-page class="pa">
    <div class="pa-intro">
      <img
        src="/img/web/paulabras-gatito.webp"
        alt=""
        width="480"
        height="425"
        class="pa-gatito"
      />
      <header class="pa-cabecera">
        <h1 class="pa-h1">{{ t('paulabras.titulo') }}</h1>
        <p class="pa-subtitulo">{{ t('paulabras.subtitulo') }}</p>
        <p class="pa-explica">{{ t('paulabras.explica') }}</p>
      </header>
    </div>

    <section
      v-if="!error && datos?.ultima"
      class="pa-semana"
      :aria-label="t('paulabras.ultima')"
    >
      <div class="pa-ultima">
        <p class="pa-ultima__rotulo">{{ t('paulabras.ultima') }}</p>
        <EntradaPaulabra :entrada="datos.ultima" con-quiz enlace />
      </div>
    </section>

    <div class="pa-contenedor">
      <div v-if="error" class="pa-aviso" role="alert">
        <p>{{ t('paulabras.error') }}</p>
        <q-btn
          outline
          no-caps
          color="primary"
          :label="t('paulabras.reintentar')"
          @click="recargar"
        />
      </div>
      <div v-else-if="!datos" class="pa-aviso"><q-spinner size="32px" color="primary" /></div>
      <p v-else-if="!datos.ultima" class="pa-aviso">{{ t('paulabras.vacio') }}</p>

      <template v-else>
        <section class="pa-indice">
          <h2 class="pa-h2">{{ t('paulabras.todas') }}</h2>
          <div class="pa-filtros">
            <q-input
              v-model="busqueda"
              outlined
              dense
              clearable
              type="search"
              class="pa-buscar"
              :label="t('paulabras.buscar')"
            >
              <template #prepend><q-icon name="search" /></template>
            </q-input>
            <q-btn-toggle
              v-model="tipo"
              no-caps
              unelevated
              toggle-color="primary"
              color="white"
              text-color="dark"
              class="pa-tipos"
              :options="[
                { label: t('paulabras.todo'), value: 'todas' },
                { label: t('paulabras.palabras'), value: 'palabra' },
                { label: t('paulabras.expresiones'), value: 'expresion' },
              ]"
            />
          </div>

          <p v-if="!grupos.length" class="pa-aviso">{{ t('paulabras.sinResultados') }}</p>
          <div v-for="g in grupos" :key="g.letra" class="pa-grupo">
            <h3 class="pa-letra">{{ g.letra }}</h3>
            <ul class="pa-lista">
              <li v-for="e in g.entradas" :key="e.id">
                <router-link :to="`/Paulabras/${e.slug}`" class="pa-fila">
                  <span class="pa-fila__titulo" lang="es">{{ e.titulo }}</span>
                  <NivelPaulabra v-if="e.nivel" :nivel="e.nivel" />
                </router-link>
              </li>
            </ul>
          </div>
        </section>
      </template>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import EntradaPaulabra from 'src/components/EntradaPaulabra.vue';
import NivelPaulabra from 'src/components/NivelPaulabra.vue';
import { useDatosSsr } from 'src/composables/useDatosSsr';
import {
  cargarIndice,
  cargarPaulabra,
  letraInicial,
  paraBuscar,
  type Paulabra,
  type ResumenPaulabra,
  type TipoPaulabra,
} from 'src/utils/paulabras';

const { t } = useI18n();

const { datos, error, recargar } = useDatosSsr<{
  indice: ResumenPaulabra[];
  ultima: Paulabra | null;
}>({
  clave: () => 'paulabras',
  cargar: async () => {
    const [indice, ultima] = await Promise.all([cargarIndice(), cargarPaulabra()]);
    return { indice, ultima };
  },
  meta: (d) => {
    const titulo = `${t('paulabras.titulo')} | SpanishNook`;
    const descripcion = t('paulabras.metaDescripcion');
    return {
      title: titulo,
      meta: {
        description: { name: 'description', content: descripcion },
        ogTitle: { property: 'og:title', content: titulo },
        ogDescription: { property: 'og:description', content: descripcion },
        twitterTitle: { name: 'twitter:title', content: titulo },
        twitterDescription: { name: 'twitter:description', content: descripcion },
        // Sin entradas no hay nada que enseñar en los buscadores
        ...(d && !d.ultima ? { robots: { name: 'robots', content: 'noindex,follow' } } : {}),
      },
    };
  },
});

const busqueda = ref<string | null>('');
const tipo = ref<'todas' | TipoPaulabra>('todas');

const grupos = computed(() => {
  const q = paraBuscar(busqueda.value ?? '');
  const visibles = (datos.value?.indice ?? [])
    .filter(
      (e) =>
        (tipo.value === 'todas' || e.tipo === tipo.value) &&
        (!q || paraBuscar(`${e.titulo} ${e.traduccion}`).includes(q)),
    )
    .map((e) => ({ ...e, letra: letraInicial(e.titulo) }))
    .sort((a, b) => a.letra.localeCompare(b.letra, 'es') || a.titulo.localeCompare(b.titulo, 'es'));
  const r: { letra: string; entradas: ResumenPaulabra[] }[] = [];
  for (const e of visibles) {
    const ultimo = r[r.length - 1];
    if (ultimo?.letra === e.letra) ultimo.entradas.push(e);
    else r.push({ letra: e.letra, entradas: [e] });
  }
  return r;
});
</script>

<style scoped>
.pa {
  background: var(--sn-papel);
  color: var(--sn-tinta);
}
.pa-contenedor {
  max-width: 860px;
  margin-inline: auto;
  padding: 56px var(--sn-margen) var(--sn-seccion);
}
/* El gatito, en la esquina y separado de las rayas. Es solo trazo, sin fondo */
.pa-intro {
  position: relative;
  padding: 20px var(--sn-margen) 28px;
}
.pa-gatito {
  display: block;
  width: clamp(88px, 27vw, 120px);
  height: auto;
  margin: 0 0 4px auto;
}
@media (min-width: 1100px) {
  .pa-intro {
    padding-block: 56px;
  }
  .pa-gatito {
    position: absolute;
    right: clamp(16px, 3vw, 64px);
    /* Centrado en altura con el texto */
    top: 50%;
    transform: translateY(-50%);
    width: clamp(110px, 8.5vw, 200px);
    margin: 0;
  }
}
.pa-cabecera {
  max-width: 660px;
  margin-inline: auto;
  text-align: center;
}
.pa-semana {
  border-block: 2px solid var(--sn-tinta);
  padding: clamp(32px, 6vw, 72px) var(--sn-margen);
  background: #f3e9e6 url('/img/web/paulabras-rayas.svg') center top / 428px 788px;
}
.pa p {
  margin: 0;
}
.pa-h1 {
  font-family: var(--sn-fuente-titulos);
  font-size: clamp(2.25rem, 1.3rem + 4.2vw, 4rem);
  font-weight: 800;
  line-height: 1.05;
  color: var(--sn-burdeos);
  margin: 0 0 10px;
}
.pa-subtitulo {
  font-size: var(--sn-t-entrada);
  font-weight: 600;
}
.pa .pa-explica {
  color: var(--sn-tinta-suave);
  max-width: 60ch;
  margin: 10px auto 0;
}
.pa-aviso {
  padding: 32px 0;
  color: var(--sn-tinta-suave);
}
.pa-aviso .q-btn {
  margin-top: 12px;
}
.pa-ultima {
  max-width: 860px;
  margin-inline: auto;
  background: var(--sn-hoja);
  border: 1px solid var(--sn-borde);
  border-radius: var(--sn-r-tarjeta);
  box-shadow: var(--sn-sombra);
  padding: clamp(20px, 4vw, 36px);
}
.pa .pa-ultima__rotulo {
  font-weight: 600;
  margin-bottom: 18px;
}
.pa-h2 {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h2);
  font-weight: 700;
  line-height: 1.15;
  margin: 0 0 20px;
}
.pa-filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
}
.pa-buscar {
  flex: 1 1 260px;
}
.pa-tipos {
  border: 1px solid var(--sn-borde);
}
.pa-grupo {
  display: grid;
  grid-template-columns: 44px minmax(0, 1fr);
  border-top: 1px solid var(--sn-borde);
  padding: 12px 0;
}
.pa-letra {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h3);
  font-weight: 700;
  line-height: 44px;
  color: var(--sn-burdeos);
  margin: 0;
}
.pa-lista {
  list-style: none;
  margin: 0;
  padding: 0;
}
.pa-fila {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
  column-gap: 12px;
  min-height: 44px;
  padding: 9px 0;
  color: var(--sn-tinta);
  text-decoration: none;
}
.pa-fila__titulo {
  font-weight: 600;
}
.pa-fila:hover .pa-fila__titulo {
  color: var(--sn-burdeos);
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
