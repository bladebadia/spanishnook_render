<template>
  <div class="et">
    <q-editor
      ref="editor"
      :model-value="modelValue"
      :toolbar="corto ? BARRA_CORTA : BARRA"
      :definitions="definiciones"
      :min-height="minHeight"
      :placeholder="placeholder"
      class="et-editor"
      @update:model-value="(v: string) => emit('update:modelValue', v)"
    >
      <template #color>
        <q-btn-dropdown
          dense
          no-caps
          no-wrap
          unelevated
          size="sm"
          icon="format_color_text"
          :label="t('adminCursos.editor.color')"
          class="et-boton"
          no-focus
          no-refocus
        >
          <div class="et-paleta" role="list">
            <button
              v-for="c in COLORES_TEXTO"
              :key="c.hex"
              type="button"
              role="listitem"
              class="et-muestra"
              :style="{ background: c.hex }"
              :title="t(`adminCursos.editor.colores.${c.clave}`)"
              :aria-label="t(`adminCursos.editor.colores.${c.clave}`)"
              @mousedown.prevent
              @click="aplicar('foreColor', c.hex)"
            />
          </div>
        </q-btn-dropdown>
      </template>
    </q-editor>
  </div>
</template>

<script setup lang="ts">
/**
 * Editor de texto con formato del panel (descripción, notas, temario).
 *
 * Solo ofrece el formato que deja pasar htmlSeguro(): negrita, cursiva, subrayado,
 * tachado, 4 tamaños, las 2 tipografías de la web, la paleta de colores de la marca,
 * títulos, alineación, listas y enlaces. El HTML se limpia al guardar.
 */
import { computed, onBeforeUnmount, onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import type { QEditor } from 'quasar';
import { COLORES_TEXTO, FUENTES_TEXTO, TAMANOS_TEXTO } from 'src/utils/estiloTexto';

withDefaults(
  defineProps<{
    modelValue: string;
    /** Barra reducida (notas cortas). */
    corto?: boolean;
    minHeight?: string;
    placeholder?: string;
  }>(),
  { corto: false, minHeight: '8rem', placeholder: '' },
);
const emit = defineEmits<{ 'update:modelValue': [valor: string] }>();
const { t } = useI18n();
const editor = ref<QEditor | null>(null);

const BARRA = [
  ['bold', 'italic', 'underline', 'strike'],
  [
    {
      label: t('adminCursos.editor.tamano'),
      icon: 'format_size',
      list: 'no-icons',
      options: TAMANOS_TEXTO.map((x) => `tam${x.valor}`),
    },
    {
      label: t('adminCursos.editor.letra'),
      icon: 'font_download',
      list: 'no-icons',
      options: FUENTES_TEXTO.map((x) => `fuente_${x.clave}`),
    },
    'color',
  ],
  ['h2', 'h3', 'p'],
  ['left', 'center', 'right'],
  ['unordered', 'ordered'],
  ['link', 'removeFormat'],
  ['undo', 'redo'],
];
const BARRA_CORTA = [
  ['bold', 'italic', 'underline'],
  ['color'],
  ['unordered'],
  ['link', 'removeFormat'],
];

// Botones con texto (los iconos de Quasar para h2/h3/p son iguales entre sí)
const definiciones = computed(() => {
  const d: Record<
    string,
    { label: string; icon: string; tip: string; cmd?: string; param?: string }
  > = {
    h2: { label: t('adminCursos.editor.titulo'), icon: '', tip: t('adminCursos.editor.titulo') },
    h3: {
      label: t('adminCursos.editor.subtitulo'),
      icon: '',
      tip: t('adminCursos.editor.subtitulo'),
    },
    p: { label: t('adminCursos.editor.normal'), icon: '', tip: t('adminCursos.editor.normal') },
  };
  for (const x of TAMANOS_TEXTO) {
    const nombre = t(`adminCursos.editor.tamanos.t${x.valor}`);
    d[`tam${x.valor}`] = { label: nombre, icon: '', tip: nombre, cmd: 'fontSize', param: x.valor };
  }
  for (const f of FUENTES_TEXTO) {
    const nombre = t(`adminCursos.editor.fuentes.${f.clave}`);
    d[`fuente_${f.clave}`] = {
      label: nombre,
      icon: '',
      tip: nombre,
      cmd: 'fontName',
      param: f.familia,
    };
  }
  return d;
});

// La paleta se abre sin quitar el foco (no-focus) y las muestras no lo toman al pulsarlas:
// si el foco acaba en la paleta, el navegador no aplica el color. Además se guarda una
// copia de la última selección hecha dentro del editor y se recupera antes de aplicarlo.
let ultimaSeleccion: Range | null = null;

function recordarSeleccion() {
  const contenido = editor.value?.getContentEl();
  const sel = document.getSelection();
  if (!contenido || !sel || sel.rangeCount === 0) return;
  const rango = sel.getRangeAt(0);
  if (contenido.contains(rango.commonAncestorContainer)) ultimaSeleccion = rango.cloneRange();
}

onMounted(() => document.addEventListener('selectionchange', recordarSeleccion));
onBeforeUnmount(() => document.removeEventListener('selectionchange', recordarSeleccion));

function aplicar(cmd: string, valor: string) {
  const e = editor.value;
  const contenido = e?.getContentEl() as HTMLElement | undefined;
  if (!e || !contenido) return;
  const rango = ultimaSeleccion;
  contenido.focus({ preventScroll: true });
  if (rango) e.caret.save(rango.cloneRange());
  e.runCmd(cmd, valor);
}
</script>

<style scoped>
.et-editor {
  border-radius: 10px;
}
.et-editor :deep(.q-editor__content) {
  font-family: var(--sn-fuente-texto);
  line-height: 1.6;
}
.et-editor :deep(.q-editor__content h2),
.et-editor :deep(.q-editor__content h3) {
  font-family: var(--sn-fuente-titulos);
  margin: 12px 0 6px;
  line-height: 1.3;
}
.et-editor :deep(.q-editor__content h2) {
  font-size: 1.35rem;
}
.et-editor :deep(.q-editor__content h3) {
  font-size: 1.15rem;
}
.et-boton {
  margin: 0 2px;
}
.et-paleta {
  display: grid;
  grid-template-columns: repeat(4, 32px);
  gap: 8px;
  padding: 10px;
}
.et-muestra {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: 2px solid #fff;
  box-shadow: 0 0 0 1px rgba(0, 0, 0, 0.2);
  cursor: pointer;
}
.et-muestra:hover,
.et-muestra:focus-visible {
  outline: 3px solid var(--sn-foco, #e0a100);
  outline-offset: 1px;
}
</style>
