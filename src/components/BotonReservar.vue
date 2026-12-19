<template>
  <router-link to="/Reservas" class="br">{{ t('Menu.reservar') }}</router-link>
</template>

<script setup lang="ts">
/** «Reservar» en la cabecera de ordenador. Con el menú lateral, está dentro de él. */
import { useI18n } from 'vue-i18n';

const { t } = useI18n();
</script>

<style scoped>
.br {
  flex: none;
  display: inline-flex;
  align-items: center;
  min-height: 40px;
  margin-left: auto;
  padding-inline: 16px;
  border-radius: var(--sn-r-boton);
  background: var(--sn-papel);
  color: var(--sn-burdeos);
  font-weight: 800;
  text-decoration: none;
}
.br:hover {
  background: var(--sn-burdeos-tenue);
}
/* El mismo ancho que cambia la barra por el menú lateral (ANCHO_BARRA_COMPLETA) */
@media (max-width: 1279px) {
  .br {
    display: none;
  }
}
</style>
