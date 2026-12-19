<template>
  <!-- Solo aparece cuando hay alguna entrada publicada -->
  <section v-if="entrada" class="pi">
    <div class="sn-contenedor">
      <div class="pi-panel">
        <p class="pi-rotulo">{{ t('paulabras.ultima') }}</p>
        <h2 class="pi-titulo" lang="es">{{ entrada.titulo }}</h2>
        <p class="pi-pregunta">{{ t('paulabras.sabes') }}</p>
        <q-btn
          unelevated
          no-caps
          color="primary"
          class="pi-boton"
          :to="`/Paulabras/${entrada.slug}`"
          :label="t('paulabras.descubrir')"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/** La última Paulabra en la página de inicio: solo la palabra, sin desvelar qué significa. */
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { cargarPaulabra, type Paulabra } from 'src/utils/paulabras';

const { t } = useI18n();
const entrada = ref<Paulabra | null>(null);

onMounted(async () => {
  try {
    entrada.value = await cargarPaulabra();
  } catch (e) {
    console.error('Paulabra de inicio:', e);
  }
});
</script>

<style scoped>
.pi {
  padding-top: var(--sn-seccion);
}
.pi-panel {
  padding: clamp(32px, 6vw, 64px) clamp(16px, 4vw, 40px);
  border-radius: var(--sn-r-tarjeta);
  background: var(--sn-burdeos-tenue);
  color: var(--sn-tinta);
  text-align: center;
}
.pi p {
  margin: 0;
}
.pi .pi-rotulo {
  font-weight: 600;
}
.pi-titulo {
  font-family: var(--sn-fuente-titulos);
  font-size: clamp(2.25rem, 1.2rem + 5vw, 4.5rem);
  font-weight: 800;
  line-height: 1.05;
  color: var(--sn-burdeos);
  margin: 12px 0 16px;
  overflow-wrap: anywhere;
}
.pi .pi-pregunta {
  font-size: var(--sn-t-entrada);
}
.pi-boton {
  min-height: 44px;
  margin-top: 20px;
}
</style>
