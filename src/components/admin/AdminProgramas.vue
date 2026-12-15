<template>
  <div class="adm">
    <div class="adm-cabecera">
      <q-btn
        color="primary"
        unelevated
        no-caps
        icon="add"
        :label="t('adminProgramas.nuevo')"
        @click="abrir()"
      />
      <q-btn flat round icon="refresh" :aria-label="t('adminProgramas.recargar')" @click="cargar" />
    </div>

    <p class="adm-explica">{{ t('adminProgramas.explica') }}</p>

    <div v-if="cargando" class="adm-vacio"><q-spinner size="32px" color="primary" /></div>
    <div v-else-if="!programas.length" class="adm-vacio">{{ t('adminProgramas.vacio') }}</div>

    <ul v-else class="adm-lista">
      <li v-for="p in programas" :key="p.id" class="adm-item">
        <div class="adm-item__cab">
          <strong class="adm-item__nombre">{{ p.titulo }}</strong>
          <span v-if="p.minimo_alumnos" class="adm-item__dato">
            {{ t('adminProgramas.minimoCorto', { n: p.minimo_alumnos }) }}
          </span>
          <span v-if="p.pdf_url" class="adm-item__dato"><q-icon name="picture_as_pdf" /> PDF</span>
        </div>

        <div v-if="!gruposDe(p.id).length" class="ap-sin-grupos">
          {{ t('adminProgramas.sinGrupos') }}
        </div>
        <ul v-else class="ap-grupos">
          <li v-for="c in gruposDe(p.id)" :key="c.id" class="ap-grupo">
            <span class="ap-grupo__nombre">{{ c.nombre_curso }}</span>
            <span class="ap-grupo__dato">{{ horarioCurso(c) }}</span>
            <span class="ap-grupo__dato">{{ c.estado_curso }}</span>
            <q-chip
              dense
              square
              :color="colorMinimo(p, c)"
              text-color="white"
              :icon="llegaMinimo(p, c) ? 'check' : 'warning'"
            >
              {{ t('adminProgramas.inscritos', { n: ocupacion[c.id] ?? 0 }) }}
              <template v-if="p.minimo_alumnos">/ {{ p.minimo_alumnos }}</template>
            </q-chip>
          </li>
        </ul>

        <div class="adm-item__acciones">
          <q-btn
            outline
            no-caps
            color="primary"
            icon="edit"
            :label="t('adminProgramas.editar')"
            @click="abrir(p)"
          />
          <q-btn
            flat
            no-caps
            color="primary"
            icon="visibility"
            :label="t('adminProgramas.verEnWeb')"
            :href="`/ReservasCursos?programa=${p.id}`"
            target="_blank"
          />
          <q-btn
            flat
            no-caps
            color="negative"
            icon="delete"
            :label="t('adminProgramas.borrar')"
            @click="borrar(p)"
          />
        </div>
      </li>
    </ul>

    <!-- Editor del programa -->
    <q-dialog v-model="dialogo" persistent :maximized="$q.screen.lt.md">
      <q-card class="ap-dialogo">
        <q-card-section class="row items-center no-wrap">
          <div class="text-h6">
            {{ form.id ? t('adminProgramas.editarTitulo') : t('adminProgramas.nuevoTitulo') }}
          </div>
          <q-space />
          <q-btn flat round icon="close" :aria-label="t('adminProgramas.cerrar')" v-close-popup />
        </q-card-section>

        <q-tabs v-model="idioma" dense no-caps align="left" class="q-px-md" active-color="primary">
          <q-tab name="es" :label="t('adminProgramas.espanol')" />
          <q-tab name="en" :label="t('adminProgramas.ingles')" />
        </q-tabs>
        <q-separator />

        <q-card-section class="ap-cuerpo">
          <!-- Español -->
          <template v-if="idioma === 'es'">
            <q-input
              v-model="form.titulo"
              filled
              :label="t('adminProgramas.titulo') + ' *'"
              class="q-mb-md"
            />

            <p class="ap-etiqueta">{{ t('adminProgramas.presentacion') }}</p>
            <q-editor
              v-model="form.intro_html"
              :toolbar="BARRA"
              :definitions="DEFINICIONES"
              min-height="10rem"
              class="q-mb-lg"
            />

            <p class="ap-etiqueta">{{ t('adminProgramas.temario') }}</p>
            <p class="ap-ayuda">{{ t('adminProgramas.temarioAyuda') }}</p>
            <div v-for="(s, i) in form.semanas" :key="i" class="ap-semana">
              <div class="row items-center q-gutter-sm q-mb-sm">
                <q-input
                  v-model="s.titulo"
                  filled
                  dense
                  class="col"
                  :label="t('adminProgramas.tituloSemana', { n: i + 1 })"
                />
                <q-btn
                  flat
                  round
                  dense
                  icon="arrow_upward"
                  :disable="i === 0"
                  :aria-label="t('adminProgramas.subir')"
                  @click="mover(i, -1)"
                />
                <q-btn
                  flat
                  round
                  dense
                  icon="arrow_downward"
                  :disable="i === form.semanas.length - 1"
                  :aria-label="t('adminProgramas.bajar')"
                  @click="mover(i, 1)"
                />
                <q-btn
                  flat
                  round
                  dense
                  color="negative"
                  icon="delete"
                  :aria-label="t('adminProgramas.quitarSemana')"
                  @click="quitarSemana(i)"
                />
              </div>
              <q-editor
                v-model="s.html"
                :toolbar="BARRA"
                :definitions="DEFINICIONES"
                min-height="5rem"
              />
            </div>
            <q-btn
              outline
              no-caps
              color="primary"
              icon="add"
              class="q-mb-lg"
              :label="t('adminProgramas.anadirSemana')"
              @click="anadirSemana"
            />

            <p class="ap-etiqueta">{{ t('adminProgramas.notas') }}</p>
            <p class="ap-ayuda">{{ t('adminProgramas.notasAyuda') }}</p>
            <q-editor
              v-model="form.notas_html"
              :toolbar="BARRA_CORTA"
              :definitions="DEFINICIONES"
              min-height="4rem"
              class="q-mb-lg"
            />
          </template>

          <!-- Inglés -->
          <template v-else>
            <p class="ap-ayuda">{{ t('adminProgramas.inglesAyuda') }}</p>
            <q-input
              v-model="form.textos_en.titulo"
              filled
              :label="t('adminProgramas.titulo')"
              :hint="form.titulo"
              class="q-mb-md"
            />

            <p class="ap-etiqueta">{{ t('adminProgramas.presentacion') }}</p>
            <q-editor
              v-model="form.textos_en.intro_html"
              :toolbar="BARRA"
              :definitions="DEFINICIONES"
              min-height="10rem"
              class="q-mb-lg"
            />

            <p class="ap-etiqueta">{{ t('adminProgramas.temario') }}</p>
            <div v-for="(s, i) in form.semanas" :key="i" class="ap-semana">
              <q-input
                v-model="semanasEn[i]!.titulo"
                filled
                dense
                class="q-mb-sm"
                :label="t('adminProgramas.tituloSemana', { n: i + 1 })"
                :hint="s.titulo"
              />
              <q-editor
                v-model="semanasEn[i]!.html"
                :toolbar="BARRA"
                :definitions="DEFINICIONES"
                min-height="5rem"
              />
            </div>
            <p v-if="!form.semanas.length" class="ap-ayuda">
              {{ t('adminProgramas.sinSemanas') }}
            </p>

            <p class="ap-etiqueta">{{ t('adminProgramas.notas') }}</p>
            <q-editor
              v-model="form.textos_en.notas_html"
              :toolbar="BARRA_CORTA"
              :definitions="DEFINICIONES"
              min-height="4rem"
              class="q-mb-lg"
            />
          </template>

          <q-separator class="q-my-lg" />

          <!-- Común a los dos idiomas -->
          <div class="row q-col-gutter-md">
            <div class="col-12 col-sm-5">
              <q-input
                v-model.number="form.minimo_alumnos"
                type="number"
                min="1"
                max="100"
                filled
                clearable
                :label="t('adminProgramas.minimo')"
                :hint="t('adminProgramas.minimoAyuda')"
              />
            </div>
            <div class="col-12 col-sm-7">
              <p class="ap-etiqueta">{{ t('adminProgramas.pdf') }}</p>
              <div class="row items-center q-gutter-sm">
                <q-btn
                  color="primary"
                  unelevated
                  no-caps
                  icon="upload_file"
                  :loading="subiendoPdf"
                  :label="
                    form.pdf_url ? t('adminProgramas.cambiarPdf') : t('adminProgramas.subirPdf')
                  "
                  @click="inputPdf?.click()"
                />
                <template v-if="form.pdf_url">
                  <q-btn
                    flat
                    no-caps
                    color="primary"
                    icon="open_in_new"
                    :label="t('adminProgramas.verPdf')"
                    :href="form.pdf_url"
                    target="_blank"
                  />
                  <q-btn
                    flat
                    no-caps
                    color="negative"
                    icon="delete"
                    :label="t('adminProgramas.quitarPdf')"
                    @click="form.pdf_url = null"
                  />
                </template>
              </div>
              <input
                ref="inputPdf"
                type="file"
                accept="application/pdf"
                class="hidden"
                @change="subirPdf"
              />
            </div>

            <div class="col-12">
              <q-select
                v-model="form.grupos"
                :options="opcionesGrupos"
                multiple
                emit-value
                map-options
                use-chips
                filled
                :label="t('adminProgramas.grupos')"
                :hint="t('adminProgramas.gruposAyuda')"
              />
            </div>
          </div>
        </q-card-section>

        <q-card-actions align="right" class="q-pa-md">
          <q-btn flat no-caps :label="t('adminProgramas.cancelar')" v-close-popup />
          <q-btn
            color="primary"
            unelevated
            no-caps
            icon="save"
            :label="t('adminProgramas.guardar')"
            :loading="guardando"
            @click="guardar"
          />
        </q-card-actions>
      </q-card>
    </q-dialog>
  </div>
</template>

<script setup lang="ts">
/**
 * Programas de curso: una ficha común para varios grupos (horarios) del mismo curso.
 * Cada grupo es un curso de la sección Cursos; aquí se escribe el contenido de la
 * página (presentación, temario por semanas, PDF, notas bajo el precio, mínimo de
 * alumnos) y se eligen sus grupos. Ver supabase/migrations/20261216090000_programas_curso.sql
 */
import { computed, onMounted, ref } from 'vue';
import { useQuasar } from 'quasar';
import { useI18n } from 'vue-i18n';
import { supabase } from 'src/supabaseClient';
import { escaparHtml } from 'src/utils/html';
import {
  COLUMNAS_PROGRAMA,
  programaDesdeFila,
  type ProgramaCurso,
  type SemanaPrograma,
} from 'src/utils/programaCurso';
import './admin-listas.css';

interface CursoAdmin {
  id: number;
  nombre_curso: string;
  estado_curso: string;
  dias_semana: string[] | null;
  horarios_curso: string[] | null;
  programa_id: number | null;
}

interface Formulario {
  id: number | null;
  titulo: string;
  intro_html: string;
  semanas: SemanaPrograma[];
  notas_html: string;
  minimo_alumnos: number | null;
  pdf_url: string | null;
  textos_en: { titulo: string; intro_html: string; notas_html: string };
  grupos: number[];
}

const { t } = useI18n();
const $q = useQuasar();

const BARRA = [
  ['bold', 'italic', 'underline', 'strike'],
  ['h2', 'h3', 'p'],
  ['unordered', 'ordered'],
  ['link', 'removeFormat'],
  ['undo', 'redo'],
];
// Los botones de formato de bloque se ven con texto: los iconos de Quasar son iguales
const DEFINICIONES = {
  h2: { label: 'Título', icon: '', tip: 'Título' },
  h3: { label: 'Subtítulo', icon: '', tip: 'Subtítulo' },
  p: { label: 'Normal', icon: '', tip: 'Texto normal' },
};
const BARRA_CORTA = [['bold', 'italic', 'underline'], ['unordered'], ['link', 'removeFormat']];

const programas = ref<ProgramaCurso[]>([]);
const cursos = ref<CursoAdmin[]>([]);
const ocupacion = ref<Record<number, number>>({});
const cargando = ref(true);
const dialogo = ref(false);
const guardando = ref(false);
const subiendoPdf = ref(false);
const idioma = ref<'es' | 'en'>('es');
const inputPdf = ref<HTMLInputElement | null>(null);

const vacio = (): Formulario => ({
  id: null,
  titulo: '',
  intro_html: '',
  semanas: [],
  notas_html: '',
  minimo_alumnos: null,
  pdf_url: null,
  textos_en: { titulo: '', intro_html: '', notas_html: '' },
  grupos: [],
});
const form = ref<Formulario>(vacio());
// Temario en inglés: una entrada por semana del español (mismo orden)
const semanasEn = ref<SemanaPrograma[]>([]);

const gruposDe = (id: number) => cursos.value.filter((c) => c.programa_id === id);

const horarioCurso = (c: CursoAdmin) =>
  [(c.dias_semana ?? []).join(', '), (c.horarios_curso ?? []).join(', ')]
    .filter(Boolean)
    .join(' · ');

const llegaMinimo = (p: ProgramaCurso, c: CursoAdmin) =>
  !p.minimo_alumnos || (ocupacion.value[c.id] ?? 0) >= p.minimo_alumnos;
const colorMinimo = (p: ProgramaCurso, c: CursoAdmin) =>
  !p.minimo_alumnos ? 'grey-7' : llegaMinimo(p, c) ? 'positive' : 'negative';

// En el selector: los cursos libres y los de este programa (un curso solo está en un programa)
const opcionesGrupos = computed(() =>
  cursos.value
    .filter((c) => c.programa_id == null || c.programa_id === form.value.id)
    .map((c) => ({
      label: `${c.nombre_curso}${horarioCurso(c) ? ` (${horarioCurso(c)})` : ''}`,
      value: c.id,
    })),
);

async function cargar() {
  cargando.value = true;
  try {
    const [resProgramas, resCursos] = await Promise.all([
      supabase.from('programas_curso').select(COLUMNAS_PROGRAMA).order('created_at', {
        ascending: false,
      }),
      supabase.rpc('admin_cursos'),
    ]);
    if (resProgramas.error) throw resProgramas.error;
    if (resCursos.error) throw resCursos.error;
    programas.value = (resProgramas.data ?? []).map((f) =>
      programaDesdeFila(f as Record<string, unknown>),
    );
    cursos.value = (resCursos.data ?? []) as CursoAdmin[];

    // Alumnos de cada grupo (suscripciones activas + inscripciones pagadas)
    const conPrograma = cursos.value.filter((c) => c.programa_id != null);
    const cuentas = await Promise.all(
      conPrograma.map((c) => supabase.rpc('get_curso_ocupacion', { curso_id_param: c.id })),
    );
    const mapa: Record<number, number> = {};
    conPrograma.forEach((c, i) => (mapa[c.id] = Number(cuentas[i]?.data) || 0));
    ocupacion.value = mapa;
  } catch (e) {
    console.error('Error cargando programas:', e);
    $q.notify({ type: 'negative', message: t('adminProgramas.errorCargar') });
  } finally {
    cargando.value = false;
  }
}

function abrir(p?: ProgramaCurso) {
  idioma.value = 'es';
  if (!p) {
    form.value = vacio();
    semanasEn.value = [];
  } else {
    form.value = {
      id: p.id,
      titulo: p.titulo,
      intro_html: p.intro_html,
      semanas: p.semanas.map((s) => ({ ...s })),
      notas_html: p.notas_html,
      minimo_alumnos: p.minimo_alumnos,
      pdf_url: p.pdf_url,
      textos_en: {
        titulo: p.textos_en.titulo ?? '',
        intro_html: p.textos_en.intro_html ?? '',
        notas_html: p.textos_en.notas_html ?? '',
      },
      grupos: gruposDe(p.id).map((c) => c.id),
    };
    semanasEn.value = p.semanas.map((_, i) => ({
      titulo: p.textos_en.semanas?.[i]?.titulo ?? '',
      html: p.textos_en.semanas?.[i]?.html ?? '',
    }));
  }
  dialogo.value = true;
}

function anadirSemana() {
  const n = form.value.semanas.length + 1;
  form.value.semanas.push({ titulo: t('adminProgramas.semanaN', { n }), html: '' });
  semanasEn.value.push({ titulo: `Week ${n}`, html: '' });
}

function quitarSemana(i: number) {
  form.value.semanas.splice(i, 1);
  semanasEn.value.splice(i, 1);
}

function mover(i: number, paso: number) {
  const j = i + paso;
  for (const lista of [form.value.semanas, semanasEn.value]) {
    const [s] = lista.splice(i, 1);
    if (s) lista.splice(j, 0, s);
  }
}

async function subirPdf(ev: Event) {
  const input = ev.target as HTMLInputElement;
  const archivo = input.files?.[0];
  input.value = '';
  if (!archivo) return;
  if (archivo.type !== 'application/pdf') {
    $q.notify({ type: 'warning', message: t('adminProgramas.soloPdf') });
    return;
  }
  if (archivo.size > 20 * 1024 * 1024) {
    $q.notify({ type: 'warning', message: t('adminProgramas.pdfGrande') });
    return;
  }
  subiendoPdf.value = true;
  try {
    const base =
      archivo.name
        .replace(/\.pdf$/i, '')
        .normalize('NFD')
        .replace(/[̀-ͯ]/g, '')
        .replace(/[^a-zA-Z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .toLowerCase() || 'programa';
    const ruta = `${Date.now()}-${base}.pdf`;
    const { error } = await supabase.storage
      .from('programas')
      .upload(ruta, archivo, { contentType: 'application/pdf', upsert: false });
    if (error) throw error;
    form.value.pdf_url = supabase.storage.from('programas').getPublicUrl(ruta).data.publicUrl;
  } catch (e) {
    console.error('Error subiendo el PDF:', e);
    $q.notify({ type: 'negative', message: t('adminProgramas.errorPdf') });
  } finally {
    subiendoPdf.value = false;
  }
}

async function guardar() {
  const f = form.value;
  if (!f.titulo.trim()) {
    $q.notify({ type: 'warning', message: t('adminProgramas.faltaTitulo') });
    idioma.value = 'es';
    return;
  }
  const minimo = Number(f.minimo_alumnos);
  guardando.value = true;
  try {
    const fila = {
      titulo: f.titulo.trim(),
      intro_html: f.intro_html,
      semanas: f.semanas.map((s) => ({ titulo: s.titulo.trim(), html: s.html })),
      notas_html: f.notas_html,
      minimo_alumnos: Number.isInteger(minimo) && minimo >= 1 && minimo <= 100 ? minimo : null,
      pdf_url: f.pdf_url,
      textos_en: {
        titulo: f.textos_en.titulo.trim(),
        intro_html: f.textos_en.intro_html,
        notas_html: f.textos_en.notas_html,
        semanas: f.semanas.map((_, i) => ({
          titulo: semanasEn.value[i]?.titulo.trim() ?? '',
          html: semanasEn.value[i]?.html ?? '',
        })),
      },
      updated_at: new Date().toISOString(),
    };

    let id = f.id;
    if (id) {
      const { error } = await supabase.from('programas_curso').update(fila).eq('id', id);
      if (error) throw error;
    } else {
      const { data, error } = await supabase
        .from('programas_curso')
        .insert(fila)
        .select('id')
        .single();
      if (error) throw error;
      id = Number(data.id);
    }

    // Grupos: los elegidos pasan a este programa; los que se quitaron quedan sueltos
    const antes = cursos.value.filter((c) => c.programa_id === id).map((c) => c.id);
    const quitar = antes.filter((c) => !f.grupos.includes(c));
    const poner = f.grupos.filter((c) => !antes.includes(c));
    if (quitar.length) {
      const { error } = await supabase
        .from('cursos_grupales')
        .update({ programa_id: null })
        .in('id', quitar);
      if (error) throw error;
    }
    if (poner.length) {
      const { error } = await supabase
        .from('cursos_grupales')
        .update({ programa_id: id })
        .in('id', poner);
      if (error) throw error;
    }

    $q.notify({ type: 'positive', message: t('adminProgramas.guardado') });
    dialogo.value = false;
    await cargar();
  } catch (e) {
    console.error('Error guardando el programa:', e);
    $q.notify({ type: 'negative', message: t('adminProgramas.errorGuardar') });
  } finally {
    guardando.value = false;
  }
}

function borrar(p: ProgramaCurso) {
  $q.dialog({
    title: t('adminProgramas.borrarTitulo'),
    message: t('adminProgramas.borrarTexto', { titulo: escaparHtml(p.titulo) }),
    html: true,
    cancel: { label: t('adminProgramas.cancelar'), flat: true, noCaps: true },
    ok: { label: t('adminProgramas.borrar'), color: 'negative', unelevated: true, noCaps: true },
    persistent: true,
  }).onOk(() => {
    void (async () => {
      // Los grupos se quedan como cursos sueltos (on delete set null)
      const { error } = await supabase.from('programas_curso').delete().eq('id', p.id);
      if (error) {
        $q.notify({ type: 'negative', message: t('adminProgramas.errorGuardar') });
        return;
      }
      await cargar();
    })();
  });
}

onMounted(cargar);
</script>

<style scoped>
.ap-dialogo {
  width: 100%;
  max-width: 900px;
}
.ap-cuerpo {
  max-height: 72vh;
  overflow-y: auto;
}
:global(.q-dialog__inner--maximized) .ap-cuerpo {
  max-height: none;
}
.ap-etiqueta {
  margin: 0 0 6px;
  font-weight: 700;
}
.ap-ayuda {
  margin: -2px 0 10px;
  font-size: 0.875rem;
  color: var(--sn-tinta-suave, #67585a);
}
.ap-semana {
  padding: 12px;
  margin-bottom: 12px;
  border: 1px solid var(--sn-borde, #eadfd5);
  border-radius: 12px;
  background: var(--sn-papel, #fffdf8);
}
.ap-grupos {
  list-style: none;
  margin: 8px 0 12px;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ap-grupo {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 12px;
}
.ap-grupo__nombre {
  font-weight: 700;
}
.ap-grupo__dato {
  color: var(--sn-tinta-suave, #67585a);
  font-size: 0.875rem;
}
.ap-sin-grupos {
  margin: 8px 0 12px;
  color: var(--sn-tinta-suave, #67585a);
}
</style>
