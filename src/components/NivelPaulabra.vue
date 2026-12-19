<template>
  <span class="np">{{ t('paulabras.nivel') }} {{ nivel }}</span>
</template>

<script setup lang="ts">
/** Etiqueta con el nivel (A1 a C2) de una Paulabra. */
import { useI18n } from 'vue-i18n';
import type { Nivel } from 'src/utils/paulabras';

defineProps<{ nivel: Nivel }>();
const { t } = useI18n();
</script>

<style scoped>
.np {
  display: inline-block;
  padding: 2px 8px;
  border-radius: 999px;
  background: var(--sn-burdeos-tenue);
  color: var(--sn-burdeos);
  font-size: 0.8125rem;
  font-weight: 700;
  line-height: 1.4;
}
</style>
