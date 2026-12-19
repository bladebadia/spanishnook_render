<template>
  <div>
    <PaginaLegal pagina="cookies" />
    <div class="sn-legal cookies-cambiar">
      <q-btn
        outline
        color="primary"
        no-caps
        :label="t('avisoCookies.cambiar')"
        @click="revisarConsentimiento"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { useI18n } from 'vue-i18n';
import PaginaLegal from 'src/components/PaginaLegal.vue';
import { revisarConsentimiento } from 'src/composables/useConsentimientoCookies';

const { t } = useI18n();
</script>

<style scoped>
.cookies-cambiar {
  padding-top: 0;
}
</style>
