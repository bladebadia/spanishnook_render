<template>
  <div class="jp">
    <p :id="`jp-${entrada.id}`" class="jp-pregunta">{{ t('paulabras.juegoPregunta') }}</p>

    <div v-if="!partida" role="group" :aria-labelledby="`jp-${entrada.id}`" class="jp-opciones">
      <button
        v-for="(o, i) in opciones"
        :key="i"
        type="button"
        class="jp-opcion"
        :lang="idioma.lang"
        @click="resolver(entrada.id, i)"
      >
        {{ o.texto }}
      </button>
    </div>
    <ul v-else class="jp-opciones">
      <li
        v-for="(o, i) in opciones"
        :key="i"
        class="jp-opcion jp-opcion--fija"
        :class="{
          'jp-opcion--bien': o.buena,
          'jp-opcion--mal': i === partida.elegida && !o.buena,
        }"
      >
        <span :lang="idioma.lang">{{ o.texto }}</span>
        <q-icon v-if="o.buena" name="check_circle" size="22px" />
        <q-icon v-else-if="i === partida.elegida" name="cancel" size="22px" />
      </li>
    </ul>

    <!-- Siempre en la página: así los lectores de pantalla anuncian el resultado -->
    <p role="status" class="jp-resultado">{{ resultado }}</p>
    <q-btn
      v-if="!partida"
      flat
      no-caps
      color="primary"
      class="jp-ver"
      :label="t('paulabras.juegoVer')"
      @click="resolver(entrada.id, null)"
    />
  </div>
</template>

<script setup lang="ts">
/** Adivinar el significado entre tres. Al responder, EntradaPaulabra destapa la explicación. */
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';
import { opcionesJuego, partidas, quizEnIdioma, resolver } from 'src/composables/useJuegoPaulabra';
import type { JuegoPaulabra, Paulabra } from 'src/utils/paulabras';

const props = defineProps<{ entrada: Paulabra; juego: JuegoPaulabra }>();
const { t, locale } = useI18n();

const idioma = computed(() => quizEnIdioma(props.juego, locale.value));
const opciones = computed(() => opcionesJuego(props.entrada.id, idioma.value.quiz));
const partida = computed(() => partidas.get(props.entrada.id));
const resultado = computed(() => {
  const p = partida.value;
  if (!p || p.elegida === null) return '';
  return opciones.value[p.elegida]?.buena
    ? t('paulabras.juegoAcierto')
    : t('paulabras.juegoFallo', { correcta: idioma.value.quiz.correcta });
});
</script>

<style scoped>
.jp {
  margin-top: 20px;
}
.jp p {
  margin: 0;
}
.jp .jp-pregunta {
  font-size: var(--sn-t-entrada);
  font-weight: 600;
  margin-bottom: 12px;
}
.jp-opciones {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.jp-opcion {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  width: 100%;
  min-height: 52px;
  padding: 12px 16px;
  border: 1px solid var(--sn-borde);
  border-radius: var(--sn-r-campo);
  background: var(--sn-papel);
  color: var(--sn-tinta);
  font: inherit;
  line-height: 1.4;
  text-align: left;
  overflow-wrap: anywhere;
}
button.jp-opcion {
  cursor: pointer;
  transition:
    border-color 0.15s,
    background-color 0.15s;
}
button.jp-opcion:hover {
  border-color: var(--sn-burdeos);
  background: var(--sn-burdeos-tenue);
}
.jp-opcion--fija {
  color: var(--sn-tinta-suave);
}
.jp-opcion--bien {
  border-color: var(--sn-oliva);
  color: var(--sn-tinta);
  font-weight: 600;
}
.jp-opcion--bien .q-icon {
  color: var(--sn-oliva);
}
.jp-opcion--mal {
  border-color: var(--sn-burdeos);
}
.jp-opcion--mal .q-icon {
  color: var(--sn-burdeos);
}
.jp .jp-resultado:not(:empty) {
  margin-top: 14px;
  font-weight: 600;
}
.jp-ver {
  margin-top: 8px;
  min-height: 44px;
}
</style>
