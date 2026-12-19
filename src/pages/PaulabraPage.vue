<template>
  <q-page class="pu">
    <div class="pu-contenedor">
      <router-link to="/Paulabras" class="pu-volver">
        <q-icon name="arrow_back" size="18px" />
        {{ t('paulabras.volver') }}
      </router-link>

      <div v-if="error" class="pu-aviso" role="alert">
        <p>{{ t('paulabras.error') }}</p>
        <q-btn
          outline
          no-caps
          color="primary"
          :label="t('paulabras.reintentar')"
          @click="recargar"
        />
      </div>
      <div v-else-if="!datos" class="pu-aviso"><q-spinner size="32px" color="primary" /></div>
      <p v-else-if="!datos.entrada" class="pu-aviso">{{ t('paulabras.noExiste') }}</p>
    </div>

    <div v-if="!error && datos?.entrada" class="pu-rayas sn-rayas">
      <div class="pu-tarjeta sn-rayas__tarjeta">
        <EntradaPaulabra
          :key="datos.entrada.id"
          :entrada="datos.entrada"
          :con-quiz="datos.esLaUltima"
          principal
        />
        <div class="pu-pie">
          <q-btn
            outline
            no-caps
            color="primary"
            icon="share"
            :label="t('paulabras.compartir')"
            @click="compartir(datos.entrada)"
          />
          <q-btn
            unelevated
            no-caps
            color="primary"
            to="/Clases"
            :label="t('paulabras.verClases')"
          />
        </div>
      </div>
    </div>
  </q-page>
</template>

<script setup lang="ts">
import { computed, watch } from 'vue';
import { useRoute } from 'vue-router';
import { useI18n } from 'vue-i18n';
import { copyToClipboard, useQuasar } from 'quasar';
import EntradaPaulabra from 'src/components/EntradaPaulabra.vue';
import { useDatosSsr } from 'src/composables/useDatosSsr';
import { cargarPaulabra, IMAGEN_COMPARTIR, type Paulabra } from 'src/utils/paulabras';

const { t } = useI18n();
const $q = useQuasar();
const route = useRoute();
const slug = computed(() => {
  const s = route.params.slug;
  return (Array.isArray(s) ? s[0] : s) ?? '';
});

const { datos, error, recargar } = useDatosSsr<{
  entrada: Paulabra | null;
  esLaUltima: boolean;
}>({
  clave: () => `paulabra:${slug.value}`,
  cargar: async () => {
    const [entrada, ultima] = await Promise.all([cargarPaulabra(slug.value), cargarPaulabra()]);
    return { entrada, esLaUltima: !!entrada && entrada.id === ultima?.id };
  },
  estado: (d) => (d.entrada ? 200 : 404),
  meta: (d) => {
    const e = d?.entrada;
    if (!e) {
      return {
        title: `${t('paulabras.titulo')} | SpanishNook`,
        ...(d ? { meta: { robots: { name: 'robots', content: 'noindex,follow' } } } : {}),
      };
    }
    const titulo = `${e.titulo}: ${t('paulabras.significado')} | SpanishNook`;
    const texto = [e.traduccion, e.explicacion_texto]
      .filter(Boolean)
      .join('. ')
      .replace(/\s+/g, ' ');
    const descripcion = texto.length > 155 ? `${texto.slice(0, 154).trimEnd()}…` : texto;
    const imagen = e.adjuntos.find((a) => a.tipo === 'imagen')?.url ?? IMAGEN_COMPARTIR;
    return {
      title: titulo,
      meta: {
        description: { name: 'description', content: descripcion },
        ogType: { property: 'og:type', content: 'article' },
        ogTitle: { property: 'og:title', content: titulo },
        ogDescription: { property: 'og:description', content: descripcion },
        twitterTitle: { name: 'twitter:title', content: titulo },
        twitterDescription: { name: 'twitter:description', content: descripcion },
        ogImage: { property: 'og:image', content: imagen },
        twitterImage: { name: 'twitter:image', content: imagen },
      },
    };
  },
});

watch(slug, (nuevo) => {
  if (nuevo) void recargar();
});

async function compartir(e: Paulabra) {
  const url = `https://www.spanishnook.com/Paulabras/${e.slug}`;
  if (typeof navigator.share === 'function') {
    // Si la persona cierra el menú de compartir no hay nada que avisar
    await navigator.share({ title: e.titulo, url }).catch(() => undefined);
    return;
  }
  try {
    await copyToClipboard(url);
    $q.notify({ type: 'positive', message: t('paulabras.enlaceCopiado') });
  } catch {
    $q.notify({ type: 'negative', message: t('paulabras.errorCopiar') });
  }
}
</script>

<style scoped>
.pu {
  display: flex;
  flex-direction: column;
  background: var(--sn-papel);
  color: var(--sn-tinta);
}
.pu-contenedor {
  width: 100%;
  max-width: calc(860px + 2 * var(--sn-margen));
  margin-inline: auto;
  padding: 12px var(--sn-margen);
}
/* Las rayas llegan hasta el pie aunque la entrada sea corta */
.pu-rayas {
  flex: 1 0 auto;
  border-block: 2px solid var(--sn-tinta);
  padding: clamp(32px, 6vw, 72px) var(--sn-margen);
}
.pu-tarjeta {
  max-width: 860px;
  margin-inline: auto;
  padding: clamp(20px, 4vw, 36px);
}
.pu-volver {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  min-height: 44px;
  color: var(--sn-burdeos);
  font-weight: 600;
  text-decoration: none;
}
.pu-aviso {
  padding: 32px 0;
  color: var(--sn-tinta-suave);
}
.pu-pie {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 40px;
  padding-top: 24px;
  border-top: 1px solid var(--sn-borde);
}
</style>
