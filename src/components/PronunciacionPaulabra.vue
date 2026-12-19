<template>
  <div v-if="entrada.fonetica || audio" class="pp">
    <span v-if="entrada.fonetica" class="pp-fonetica" lang="es">{{ entrada.fonetica }}</span>
    <button
      v-if="audio"
      type="button"
      class="pp-boton"
      :aria-label="t('paulabras.escucharTitulo', { titulo: entrada.titulo })"
      @click="alternar"
    >
      <q-icon :name="sonando ? 'stop' : 'volume_up'" size="20px" />
      {{ t('paulabras.escucharla') }}
    </button>
  </div>
</template>

<script setup lang="ts">
/** Cómo se pronuncia: fonética y audio de Paula. Cada cosa sale solo si la entrada la tiene. */
import { computed, onBeforeUnmount, ref, watch } from 'vue';
import { useI18n } from 'vue-i18n';
import type { Paulabra } from 'src/utils/paulabras';

const props = defineProps<{ entrada: Paulabra }>();
const { t } = useI18n();

const audio = computed(() => props.entrada.pronunciacion?.url ?? '');
const sonando = ref(false);
// Se crea al pulsar: hasta entonces no se descarga nada
let sonido: HTMLAudioElement | null = null;

function parar() {
  sonido?.pause();
  sonido = null;
  sonando.value = false;
}

async function alternar() {
  if (sonando.value) return parar();
  const nuevo = new Audio(audio.value);
  sonido = nuevo;
  sonando.value = true;
  const fin = () => {
    if (sonido === nuevo) parar();
  };
  nuevo.addEventListener('ended', fin);
  nuevo.addEventListener('error', fin);
  try {
    await nuevo.play();
  } catch (e) {
    console.error('No se ha podido reproducir la pronunciación:', e);
    fin();
  }
}

watch(audio, parar);
onBeforeUnmount(parar);
</script>

<style scoped>
.pp {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: inherit;
  gap: 4px 14px;
  margin-bottom: 4px;
}
.pp-fonetica {
  font-size: 1.0625rem;
  color: var(--sn-tinta-suave);
  overflow-wrap: anywhere;
}
.pp-boton {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  padding: 0;
  border: 0;
  background: none;
  color: var(--sn-burdeos);
  font: inherit;
  font-weight: 700;
  cursor: pointer;
}
.pp-boton:hover {
  text-decoration: underline;
  text-underline-offset: 3px;
}
</style>
