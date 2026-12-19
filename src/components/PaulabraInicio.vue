<template>
  <!-- Solo aparece cuando hay alguna entrada publicada -->
  <section v-if="entrada" class="pi">
    <div class="sn-contenedor">
      <div class="pi-panel sn-rayas">
        <div class="pi-tarjeta sn-rayas__tarjeta">
          <p class="pi-rotulo">{{ t('paulabras.ultima') }}</p>
          <h2 class="pi-titulo" lang="es">{{ entrada.titulo }}</h2>
          <PronunciacionPaulabra :entrada="entrada" />
          <JuegoPaulabra v-if="juego" :entrada="entrada" :juego="juego" class="pi-quiz" />
          <p v-else class="pi-pregunta">{{ t('paulabras.sabes') }}</p>
          <q-btn
            v-if="!juego || partidas.has(entrada.id)"
            unelevated
            no-caps
            color="primary"
            class="pi-boton"
            :to="`/Paulabras/${entrada.slug}`"
            :label="juego ? t('paulabras.verExplicacion') : t('paulabras.descubrir')"
          />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/** La Paulabra de la semana en inicio: la palabra y su quiz, sin la explicación. */
import { computed, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import PronunciacionPaulabra from 'src/components/PronunciacionPaulabra.vue';
import JuegoPaulabra from 'src/components/JuegoPaulabra.vue';
import { partidas } from 'src/composables/useJuegoPaulabra';
import { cargarPaulabra, juegoDe, type Paulabra } from 'src/utils/paulabras';

const { t } = useI18n();
const entrada = ref<Paulabra | null>(null);
const juego = computed(() => (entrada.value ? juegoDe(entrada.value) : null));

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
  padding: clamp(20px, 5vw, 56px) clamp(16px, 5vw, 56px);
  border-radius: var(--sn-r-tarjeta);
}
.pi-tarjeta {
  max-width: 720px;
  margin-inline: auto;
  padding: clamp(28px, 5vw, 48px) clamp(16px, 4vw, 40px);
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
.pi-quiz {
  max-width: 560px;
  margin-inline: auto;
}
.pi-boton {
  min-height: 44px;
  margin-top: 20px;
}
</style>
