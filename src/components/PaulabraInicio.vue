<template>
  <!-- Solo aparece cuando hay alguna entrada publicada -->
  <section v-if="entrada" class="pi">
    <div class="sn-contenedor">
      <div class="pi-tarjeta">
        <p class="pi-rotulo">{{ t('paulabras.titulo') }}</p>
        <h2 class="pi-titulo" lang="es">{{ entrada.titulo }}</h2>
        <p v-if="entrada.traduccion" class="pi-en" lang="en">{{ entrada.traduccion }}</p>
        <p class="pi-texto" lang="es">{{ entrada.explicacion_texto }}</p>
        <div class="pi-botones">
          <q-btn
            unelevated
            no-caps
            color="primary"
            :to="`/Paulabras/${entrada.slug}`"
            :label="t('paulabras.verEntrada')"
          />
          <q-btn flat no-caps color="primary" to="/Paulabras" :label="t('paulabras.verTodas')" />
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
/** Última entrada de Paulabras en la página de inicio. */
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
.pi-tarjeta {
  max-width: 760px;
  margin-inline: auto;
  background: var(--sn-hoja);
  border: 1px solid var(--sn-borde);
  border-radius: var(--sn-r-tarjeta);
  box-shadow: var(--sn-sombra);
  padding: clamp(20px, 4vw, 36px);
}
.pi p {
  margin: 0;
}
.pi-rotulo {
  font-weight: 600;
  color: var(--sn-tinta-suave);
}
.pi-titulo {
  font-family: var(--sn-fuente-titulos);
  font-size: var(--sn-t-h2);
  font-weight: 700;
  line-height: 1.15;
  color: var(--sn-burdeos);
  margin: 8px 0 4px;
}
.pi-en {
  font-size: 0.9375rem;
  color: var(--sn-tinta-suave);
}
.pi .pi-texto {
  margin-top: 14px;
  line-height: 1.6;
  display: -webkit-box;
  -webkit-box-orient: vertical;
  -webkit-line-clamp: 3;
  line-clamp: 3;
  overflow: hidden;
}
.pi-botones {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 20px;
}
</style>
