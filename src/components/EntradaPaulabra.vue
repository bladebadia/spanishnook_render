<template>
  <article class="pe">
    <div class="pe-fecha">
      <time :datetime="entrada.fecha_publicacion">
        {{ fechaCorta(entrada.fecha_publicacion, locale) }}
      </time>
      <NivelPaulabra v-if="entrada.nivel" :nivel="entrada.nivel" />
    </div>

    <div class="pe-cuerpo">
      <component :is="principal ? 'h1' : 'h2'" class="pe-titulo" lang="es">
        <router-link v-if="enlace" :to="`/Paulabras/${entrada.slug}`">{{
          entrada.titulo
        }}</router-link>
        <template v-else>{{ entrada.titulo }}</template>
      </component>
      <PronunciacionPaulabra :entrada="entrada" />
      <JuegoPaulabra v-if="juego" :entrada="entrada" :juego="juego" />

      <!-- Tapado hasta que se juega, pero siempre en el HTML: es lo que leen los buscadores -->
      <div v-show="!tapada" class="pe-contenido" :class="{ 'pe-contenido--juego': juego }">
        <p v-if="entrada.traduccion" class="pe-en" lang="en">{{ entrada.traduccion }}</p>

        <!-- El servidor pinta el texto sin formato; el formato (limpiado) aparece al cargar -->
        <!-- eslint-disable-next-line vue/no-v-html -->
        <div v-if="html" class="pe-explica" lang="es" v-html="html" />
        <div
          v-else-if="entrada.explicacion_texto"
          class="pe-explica pe-explica--texto"
          lang="es"
          v-text="entrada.explicacion_texto"
        />

        <p v-if="entrada.estructura" class="pe-estructura">
          <span>{{ t('paulabras.estructura') }}:</span>
          <strong lang="es">{{ entrada.estructura }}</strong>
        </p>

        <template v-if="entrada.ejemplos.length">
          <h3 class="pe-h3">{{ t('paulabras.ejemplos') }}</h3>
          <ul class="pe-ejemplos">
            <li v-for="(ej, i) in entrada.ejemplos" :key="i">
              <p class="pe-ejemplo" lang="es">{{ ej.es }}</p>
              <p v-if="ej.en" class="pe-en pe-en--ejemplo" lang="en">{{ ej.en }}</p>
            </li>
          </ul>
        </template>

        <div v-if="entrada.adjuntos.length" class="pe-adjuntos">
          <template v-for="(a, i) in entrada.adjuntos" :key="a.url + i">
            <figure v-if="a.tipo === 'imagen'" class="pe-figura">
              <img :src="a.url" :alt="a.nombre || entrada.titulo" loading="lazy" />
              <figcaption v-if="a.nombre">{{ a.nombre }}</figcaption>
            </figure>

            <figure v-else-if="a.tipo === 'audio'" class="pe-figura">
              <figcaption>{{ a.nombre || t('paulabras.escuchar') }}</figcaption>
              <audio controls preload="none" :src="a.url" />
            </figure>

            <figure v-else-if="a.tipo === 'video'" class="pe-figura">
              <video controls preload="metadata" playsinline :src="a.url" />
              <figcaption v-if="a.nombre">{{ a.nombre }}</figcaption>
            </figure>

            <!-- YouTube no se carga (ni pone cookies) hasta que se pulsa -->
            <figure v-else-if="a.tipo === 'youtube' && idYoutube(a.url)" class="pe-figura">
              <div class="pe-youtube">
                <iframe
                  v-if="vistos.has(a.url)"
                  :src="`https://www.youtube-nocookie.com/embed/${idYoutube(a.url)}?autoplay=1`"
                  :title="a.nombre || entrada.titulo"
                  allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                  allowfullscreen
                />
                <button v-else type="button" class="pe-youtube__boton" @click="vistos.add(a.url)">
                  <q-icon name="play_circle" size="48px" />
                  <span>{{ t('paulabras.verVideo') }}</span>
                </button>
              </div>
              <figcaption v-if="a.nombre">{{ a.nombre }}</figcaption>
            </figure>

            <a
              v-else-if="a.tipo === 'documento'"
              :href="a.url"
              target="_blank"
              rel="noopener"
              class="pe-documento"
            >
              <q-icon name="description" size="20px" />
              <span>{{ a.nombre || t('paulabras.documento') }}</span>
            </a>
          </template>
        </div>
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
/** Una entrada completa: la usan la página, la última entrada y la vista previa del panel. */
import { computed, onMounted, reactive, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import NivelPaulabra from 'src/components/NivelPaulabra.vue';
import PronunciacionPaulabra from 'src/components/PronunciacionPaulabra.vue';
import JuegoPaulabra from 'src/components/JuegoPaulabra.vue';
import { partidas } from 'src/composables/useJuegoPaulabra';
import { htmlConTexto, htmlSeguro } from 'src/utils/htmlSeguro';
import { fechaCorta, idYoutube, juegoDe, type Paulabra } from 'src/utils/paulabras';

const props = defineProps<{
  entrada: Paulabra;
  /** El título es el h1 de la página. */
  principal?: boolean;
  /** El título enlaza a la página de la entrada. */
  enlace?: boolean;
  /** Con el quiz delante: solo en la Paulabra de la semana. */
  conQuiz?: boolean;
  /** Vista previa del panel: la explicación se ve aunque no se haya jugado. */
  previa?: boolean;
}>();
const { t, locale } = useI18n();

const juego = computed(() => (props.conQuiz ? juegoDe(props.entrada) : null));
const tapada = computed(() => !!juego.value && !props.previa && !partidas.has(props.entrada.id));

const vistos = reactive(new Set<string>());
const montado = ref(false);
onMounted(() => (montado.value = true));

const html = computed(() =>
  montado.value && htmlConTexto(props.entrada.explicacion_html)
    ? htmlSeguro(props.entrada.explicacion_html)
    : '',
);
</script>

<style scoped>
.pe {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 4px;
  color: var(--sn-tinta);
  text-align: left;
}
.pe-fecha {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  align-content: start;
  gap: 8px;
  font-size: var(--sn-t-peq);
  line-height: 1.5;
  color: var(--sn-tinta-suave);
}
@media (min-width: 700px) {
  .pe {
    grid-template-columns: 96px minmax(0, 1fr);
    gap: 24px;
  }
  /* La fecha, a la altura del título */
  .pe-fecha {
    padding-top: 0.7rem;
  }
}
.pe p {
  margin: 0;
}
.pe-titulo {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h2);
  font-weight: 700;
  line-height: 1.15;
  color: var(--sn-burdeos);
  margin: 0 0 4px;
  overflow-wrap: anywhere;
}
.pe-titulo a {
  color: inherit;
  text-decoration: none;
}
.pe-titulo a:hover {
  text-decoration: underline;
  text-underline-offset: 4px;
}
.pe .pe-en {
  font-size: 0.9375rem;
  line-height: 1.5;
  color: var(--sn-tinta-suave);
}
.pe .pe-en--ejemplo {
  font-style: italic;
}
.pe-contenido--juego {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid var(--sn-borde);
}
.pe-explica {
  margin-top: 20px;
  line-height: 1.7;
  overflow-wrap: anywhere;
}
.pe-explica--texto {
  white-space: pre-line;
}
.pe-explica :deep(p),
.pe-explica :deep(div) {
  margin: 0 0 10px;
}
.pe-explica :deep(> :last-child) {
  margin-bottom: 0;
}
.pe-explica :deep(h2),
.pe-explica :deep(h3) {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h4);
  font-weight: 700;
  line-height: 1.3;
  margin: 16px 0 6px;
}
.pe-explica :deep(a) {
  color: var(--sn-burdeos);
}
.pe .pe-estructura {
  display: flex;
  flex-wrap: wrap;
  column-gap: 8px;
  margin-top: 20px;
  padding: 10px 14px;
  border-radius: var(--sn-r-campo);
  background: var(--sn-burdeos-tenue);
  overflow-wrap: anywhere;
}
.pe-h3 {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h4);
  font-weight: 700;
  line-height: 1.3;
  margin: 28px 0 12px;
}
.pe-ejemplos {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 14px;
}
.pe-ejemplo {
  line-height: 1.6;
}
.pe-adjuntos {
  display: grid;
  gap: 20px;
  margin-top: 28px;
  justify-items: start;
}
.pe-figura {
  margin: 0;
  width: 100%;
}
.pe-figura img,
.pe-figura video {
  display: block;
  max-width: 100%;
  max-height: 520px;
  height: auto;
  border-radius: var(--sn-r-imagen);
}
.pe-figura audio {
  display: block;
  width: min(100%, 420px);
}
.pe-figura figcaption {
  font-size: var(--sn-t-peq);
  color: var(--sn-tinta-suave);
  margin: 6px 0;
}
.pe-youtube {
  aspect-ratio: 16 / 9;
  width: 100%;
  border-radius: var(--sn-r-imagen);
  overflow: hidden;
  background: var(--sn-burdeos-tenue);
}
.pe-youtube iframe {
  width: 100%;
  height: 100%;
  border: 0;
}
.pe-youtube__boton {
  width: 100%;
  height: 100%;
  border: 0;
  background: none;
  color: var(--sn-burdeos);
  font: inherit;
  font-weight: 600;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 6px;
  cursor: pointer;
}
.pe-documento {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-height: 44px;
  color: var(--sn-burdeos);
  font-weight: 600;
  text-decoration: none;
  overflow-wrap: anywhere;
}
.pe-documento span {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
